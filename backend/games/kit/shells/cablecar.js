/* Sidekick game shell: cablecar. Cable Car. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A gondola shaped like fruit rides a number line over snowy mountains. Betty the yeti runs the big wheel. Five kinds of ride:
     at: [5, 4], to: 2                 the line goes from 0 to `to` (2 or 3), with a peak at every whole number. A rubber ruler is one whole, cut in fourths.
                                       Stretch it from 0 to where the whole ends (1!), then turn the wheel: one part a turn. Get out at 5/4.
                                       Slip: the ruler goes over the whole line, and the car rides off the end.
     jump: [7, 4], to: 3               (not 9/4: the slip would land right) the rider jumps out at 7/4. Put the snow pile in the right valley: 0 to 1, 1 to 2 or 2 to 3.     Slip: 7/4 of the whole line.
     turns: 3, step: 4, posts: 8       Betty turns the wheel 3 times, one turn is 1/4, and little posts stand every 1/8. Put the hut where the car will stop: post 6.
                                       Slip: post 3, one post for each turn.           to: 2 makes the line go to 2.
     reach: [4, 5], posts: 10          the hut stands at 4/5 already. Wind the wheel as often as it takes: 4 turns of 1/5.              Slip: one turn for each post.
                                       hide: true does not say the fraction (it is the number of turns!): look and count the hops.
     decimal: 0.5                      a line from 0 to 10, folded up small. Pull the right space open, ten tenths are inside. Put the bus stop at 0.5.
                                       Slip: the space after the digit behind the point, 5 to 6. Tenths, or hundredths that end in 5 (0.25).
   Every other slip is made by itself. Round keys: the ones above, who (the rider, an emoji), name (what to call the rider); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), cabins (six emoji), sky ('day', 'sunset' or 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, root = typeof window !== 'undefined' ? window : globalThis, sky = 'day';
  var X0 = 8, W = 84, CAB = 46, fr = function (a, b) { return '{' + a + '/' + b + '}'; }, INKY = '#2b3358';
  var FRUIT = [['#ff5d6c', '#ffd9dc'], ['#ffd23f', '#fff4c4'], ['#8ccf4d', '#e6f7cf'], ['#6b8cff', '#dde5ff'], ['#ff9f43', '#ffe8cc'], ['#a66be0', '#ecdcff']], BAND = [['#ff7a59', '#ffc13d'], ['#23b5a8', '#8be0b4'], ['#8a6cf0', '#ff93c9']];
  var iron = function () { return sky === 'night' ? '#b7c6ee' : '#5b668f'; };
  var whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };

  // ---- Betty the yeti: a round heap of white fur with a blue face. She stands on 0, 0, about 18 wide and 20 tall
  var betty = function (x, y, s, mood, more) {
    var a = P.grad(['#ffffff', '#e6f1ff', '#b9cff0'], 'ball'), yay = mood === 'yay', oh = mood === 'oh', eye = function (ex) { return yay ? D.path('M' + (ex - 1.100) + ' -12.300q1.100 -1.500 2.200 0', 'none', 'stroke="#22315c" stroke-width=".700"') : D.oval(ex, -12.500, 1, oh ? 1.500 : 1.200, '#22315c') + D.circ(ex + 0.350, -13, 0.350, '#ffffff'); };
    return P.at(x, y, s, '<g ' + (more || '') + '>' + a.def + D.oval(0, 0.300, 9, 1.300, 'rgba(30,50,100,.2)') + D.path('M-6 -16q-3 -1 -3 -4 2.500 .500 4.500 2.500zM6 -16q3 -1 3 -4 -2.500 .500 -4.500 2.500z', '#f2c98a')
      + D.path('M-8 0l-1.500 -2 .500 -2 -1.500 -2 1 -2 -1 -2.500 1.800 -1.500 .200 -2.500 2.500 -.500 1.500 -2 2.300 .500 2.200 -1.300 2.200 1.300 2.300 -.500 1.500 2 2.500 .500 .200 2.500 1.800 1.500 -1 2.500 1 2 -1.500 2 .500 2 -1.500 2 -3 -.600 -2.500 .800 -2.500 -.800 -2.500 .800 -2.500 -.800z', a.url)
      + D.path('M-5 -11q0 -4.500 5 -4.500t5 4.500 -5 5 -5 -5z', '#8fc3f5') + eye(-2) + eye(2) + (oh ? D.oval(0, -8.400, 1.100, 1.400, '#22315c') : D.path('M-2 -9.200q2 2.200 4 0z', '#22315c') + D.path('M-1.300 -9.200l.500 1 .500 -1zM.500 -9.200l.500 1 .500 -1z', '#ffffff')) + D.oval(-3.700, -9.900, 0.900, 0.600, '#ff9ab8', 'opacity=".7"') + D.oval(3.700, -9.900, 0.900, 0.600, '#ff9ab8', 'opacity=".7"')
      + D.path('M-6.500 -5.300q6.500 3 13 0l.300 1.800q-6.800 3 -13.600 0z', '#ff5d6c') + D.path('M4 -4l2.500 4.500 -2.600 .300 -1.700 -4z', '#e0445a') + '</g>');
  };
  // ---- the gondola. 0, 0 is the wheel on the cable
  var gondola = function (c, fruit, who) {
    var a = P.grad([P.light(c[0], 0.3), c[0], P.dark(c[0], 0.18)]); return a.def + D.path('M0 0v4.500M-4 4.700q4 -2 8 0', 'none', 'stroke="' + iron() + '" stroke-width="1"') + D.circ(-1.300, 0, 1.100, iron()) + D.circ(1.300, 0, 1.100, iron()) + D.rect(-7, 4.700, 14, 12.600, a.url, 4) + D.rect(-5.300, 6.300, 10.600, 6.300, '#e9f8ff', 1.800, 'stroke="#ffffff" stroke-width=".600"') + (who ? '<g data-l="who">' + D.pic(who, 0, 9.600, 6.600) + '</g>' : '') + D.path('M-5.300 8.300v-.300q0 -1.700 1.800 -1.700h2.200l-3 6.300q-1 -.200 -1 -1.700z', '#ffffff', 'opacity=".5"') + D.rect(-7, 13, 14, 1.100, c[1], 0) + D.pic(fruit, 0, 15.300, 3.600);
  };
  var wheel = function (x, y, r, turn) { var i, s = D.circ(x, y + 0.800, r, 'rgba(30,40,90,.22)') + D.circ(x, y, r, '#4a5378') + D.circ(x, y, r * 0.840, '#ffcf4a') + D.circ(x, y, r * 0.660, '#7480ad'), a; for (i = 0; i < 4; i++) { a = turn + i * Math.PI / 2; s += D.line(x, y, x + Math.cos(a) * r * 0.800, y + Math.sin(a) * r * 0.800, '#ffcf4a', r * 0.130); } a = turn - Math.PI / 2; return s + D.circ(x, y, r * 0.200, '#4a5378') + D.circ(x + Math.cos(a) * r * 0.760, y + Math.sin(a) * r * 0.760, r * 0.270, '#ff5d6c', 'stroke="#ffffff" stroke-width=".700"'); };

  var SKIES = { day: ['#4db4f5', '#a9e0ff', '#eefaff', '#b9d3f2', '#dcebfb', '#ffffff', '#e3eefb'], sunset: ['#7a5bd0', '#ff93b0', '#ffe0b0', '#b28fd6', '#e6bfe0', '#fff6fb', '#f1dcf0'], night: ['#0f1745', '#27407f', '#4f77a8', '#39508c', '#5f7bb5', '#dfe9ff', '#b6c7ea'] };
  K.look('cablecar', { world: 'none|none|0||bell|4', host: '🚠', fx: 'bell', face: function (mood) { return betty(50, 92, 4.500, mood); }, art: function (p) {
    var c = SKIES[sky] || SKIES.day, T = p.T, t = p.top, g = P.grad([c[0], c[1], c[2]]), sn = P.grad([c[5], c[6]]), i, s = g.def + sn.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
    if (sky === 'night') { for (i = 0; i < 60; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 40), 0.150 + p.rnd() * 0.400, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"'); ['#5ff0c0', '#8a7bff', '#5fd8ff'].forEach(function (k, j) { s += D.path('M-5 ' + (t + 12 + j * 5) + 'Q20 ' + (t - 14 + j * 6) + ' 48 ' + (t + 6 + j * 4) + 'T105 ' + (t - 4 + j * 6), 'none', 'stroke="' + k + '" stroke-width="7" opacity=".16"'); }); s += P.moon(16, t - 8, 4.600); }
    else s += P.sun(18, t - 8, 4.600, sky === 'sunset' ? '#ffb35c' : '#ffd23f') + P.cloud(72, t - 6, 0.600, '#ffffff', 'opacity=".8"') + P.cloud(34, t + 1, 0.600, '#ffffff', 'opacity=".7"');
    s += P.mountain(20, t + 92, 84, 64, c[3]) + P.mountain(78, t + 92, 90, 70, c[3]) + P.mountain(50, t + 92, 78, 50, c[4]);
    s += D.path('M0 ' + (t + 98) + 'Q24 ' + (t + 91) + ' 50 ' + (t + 95) + 'T100 ' + (t + 92) + 'V' + T + 'H0Z', sn.url); for (i = 0; i < 14; i++) s += D.oval((i * 37 + 5) % 100, t + 102 + (i * 13) % (T - t - 104), 1.600, 0.350, c[3], 'opacity=".45"');
    return s + P.pine(5, t + 101, 0.850, sky === 'night' ? '#2c5a78' : '#3aa07f') + P.pine(96, t + 100, 0.750, sky === 'night' ? '#2c5a78' : '#3aa07f');
  } });

  // ---- things that move, drawn again on every frame. car: where the gondola is. tick(dt) is the scene's own clock
  var stageLife = function (X, who, tick) {
    var st = X.stage, sp = st.sprite({ html: '', w: 100, h: 74, x: 50, y: 61, z: 5, label: 'The cable car' }), last = 0, me = { car: { x: X0, y: CAB, tilt: 0, show: true }, clock: 0, fly: null, L: {} }; sp.el.style.pointerEvents = 'none'; X.g(sp);
    me.dress = function () { var k = X.memo.kind; if (me.L.car) { me.L.car.innerHTML = '<g>' + gondola(FRUIT[k] || FRUIT[0], X.pick(), who) + '</g>'; me.in = me.L.car.querySelector('[data-l=who]'); } };
    sp.set({ html: '<svg viewBox="0 24 100 74" style="width:100%;height:100%;overflow:visible"><g data-l="under"></g><g data-l="car"></g><g data-l="over"></g><g data-l="rider">' + D.pic(who, 0, 0, 8) + '</g></svg>', w: 100, h: 74 });
    var svg = sp.el.querySelector('svg'); if (svg) Array.prototype.forEach.call(svg.querySelectorAll('[data-l]'), function (e) { me.L[e.getAttribute('data-l')] = e; }); me.dress();
    // the rider leaves the car and flies in an arc to [x, y]; upside: it lands on its head
    me.out = function (to, o) { o = o || {}; me.fly = { t: 0, ms: o.ms || 0.7, x: me.car.x, y: me.car.y + 9, to: to, high: o.high == null ? 10 : o.high, turn: o.turn || 0, s: o.s || 1, then: o.then }; if (fx.calm) me.fly.t = 9; }; me.back = function () { me.fly = null; };
    me.paint = function (dt) {
      me.clock += dt; if (tick) tick(dt); var c = me.car, L = me.L, f = me.fly, k; if (!L.car) return; L.car.setAttribute('transform', 'translate(' + c.x.toFixed(2) + ' ' + c.y.toFixed(2) + ') rotate(' + (c.tilt + Math.sin(me.clock * 2) * 1.500).toFixed(2) + ')'); L.car.style.display = c.show ? '' : 'none';
      if (me.in) me.in.style.display = f ? 'none' : ''; L.rider.style.display = f ? '' : 'none'; if (f) { f.t += dt; k = Math.min(1, f.t / f.ms); L.rider.setAttribute('transform', 'translate(' + (f.x + (f.to[0] - f.x) * k).toFixed(2) + ' ' + (f.y + (f.to[1] - f.y) * k - Math.sin(k * Math.PI) * f.high).toFixed(2) + ') rotate(' + (f.turn * k).toFixed(1) + ') scale(' + f.s + ')'); if (k >= 1 && f.then) { var go = f.then; f.then = null; go(); } }
    };
    var raf = root.requestAnimationFrame, loop = function (t) { if (!sp.el.isConnected) return; var dt = last ? Math.min(0.050, (t - last) / 1000) : 0.016; last = t; me.paint(dt); raf(loop); }; if (raf && !fx.calm) raf(loop); return me;
  };
  var settle = function (car, tx, ty, tilt, dt, rate) { var e = fx.calm ? 1 : Math.min(1, dt * (rate || 9)), v = tx - car.x; car.x += v * e; car.y += (ty - car.y) * e; car.tilt += (tilt - Math.max(-14, Math.min(14, v * 1.400)) - car.tilt) * e; };
  // a thing carried by hand: the last place that was seen counts, then `done` puts it where it belongs
  var carry = function (X, sp, o) {
    var me = { held: false, x: sp.x, y: sp.y }; sp.el.style.touchAction = 'none'; sp.el.addEventListener('pointermove', function () { if (!sp.el.classList.contains('sk-held')) return; if (!me.held) { me.held = true; sound('pop'); if (o.up) o.up(); } me.x = sp.x; me.y = sp.y; if (o.move) o.move(); });
    ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (!me.held) return; me.held = false; o.done(); X.draw(); X.stage.changed(); }); }); return me;
  };
  var sign = function (x, y, t, on) { return D.rect(x - 0.500, y, 1, 7, '#8a5a30') + P.plank(x, y, Math.max(7, String(t).length * 3.300 + 3), 7, t, 5.600) + (on ? D.rect(x - 4, y - 4, 8, 8, 'none', 2, 'stroke="#ff5d6c" stroke-width="1" class="k-glow"') : ''); };
  var tower = function (x, y, foot, k) { k = k || 1; return D.path('M' + (x - 1.700 * k) + ' ' + foot + 'L' + x + ' ' + y + 'L' + (x + 1.700 * k) + ' ' + foot + 'M' + (x - 1 * k) + ' ' + (y + (foot - y) * 0.6) + 'h' + 2 * k, 'none', 'stroke="' + iron() + '" stroke-width="' + 0.900 * k + '"') + D.line(x - 2.600 * k, y, x + 2.600 * k, y, iron(), 1.100 * k); };
  var tag = function (x, y, a, b) { return D.rect(x - 4, y, 8, 11.500, '#ffffff', 1.700, 'stroke="#ff5d6c" stroke-width=".700"') + D.frac(x, y + 5.300, a, b, 4.400, INKY); };
  // everybody who has arrived sits by the wheel with a cup of cocoa
  var guests = function (X, xs) { return (X.memo.here || []).slice(0, 4).map(function (e, i) { var x = xs[i]; return D.oval(x, 122, 3.800, 0.800, 'rgba(40,60,110,.18)') + D.pic(e, x, 118.300, 6.800) + D.pic('☕', x + 3.200, 120.500, 3.600); }).join(''); };
  var bettyAt = [30, 113.500], front = function () { var c = SKIES[sky], g = P.grad([c[5], c[6]]); return g.def + D.path('M0 96Q24 91.500 50 94.500T100 92.500V126H0Z', g.url) + D.path('M0 96Q24 91.500 50 94.500T100 92.500', 'none', 'stroke="#ffffff" stroke-width=".900"') + D.path('M6 119h5M41 121h4M58 98h5M72 120h6M92 104h4M15 100h4', 'none', 'stroke="' + c[3] + '" stroke-width=".600" opacity=".6"'); };
  // the wheel a child can really turn: once round, or a tap, is one press of `go`. me.part: how far it is on the way to the next one
  var crank = function (X, cx, cy, r, on) {
    var st = X.stage, was = null, sum = 0, all = 0, me = { part: 0 }, ONE = 5.900, press = function (id) { var sp = st.sprites[id]; if (sp && !sp.el.classList.contains('sk-hidden')) sp.el.click(); }, ang = function (x, y) { return Math.atan2(y - cy, x - cx); };
    var el = K.touch(st, { x: cx - r - 2, y: cy - r - 2, w: r * 2 + 4, h: r * 2 + 4, z: 11, on: on, start: function (p) { was = ang(p[0], p[1]); sum = all = 0; }, value: function () { return 0; }, want: function (x, y) { if (was == null) return 0; var a = ang(x, y), dv = a - was; if (dv > Math.PI) dv -= Math.PI * 2; if (dv < -Math.PI) dv += Math.PI * 2; was = a; sum += dv; all += Math.abs(dv); if (sum > ONE) { sum -= Math.PI * 2; press('go'); } else if (sum < -ONE) { sum += Math.PI * 2; press('back'); } me.part = sum; return 0; } });
    if (el) ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (t === 'pointerup' && was != null && all < 0.5) press('go'); was = null; me.part = 0; }); }); return me;
  };
  var oops = function (st, x, y) { fx.boom(st, 'smoke', x, y, { n: 18, size: 1.100 }); fx.shake(st, 0.700); sound('no'); };

  /* ------------------------------------------------------------------ 5/4 on a line from 0 to 2: where does the whole end? */
  var hills = function (to) { var u = W / to, ter = function (v) { return 60 + 24 * Math.pow(Math.abs(Math.sin(Math.PI * Math.max(0, Math.min(to, v)))), 0.850); }; return { u: u, x: function (v) { return X0 + v * u; }, ter: ter, svg: function (glow) {
    var c = SKIES[sky] || SKIES.day, g = P.grad([c[5], c[6], P.mix(c[4], c[3], 0.4)]), d = 'M-2 100V' + (ter(0) + 5), i, s = '', n = 40 * to; for (i = 0; i <= n; i++) d += 'L' + (X0 + W * i / n).toFixed(2) + ' ' + ter(to * i / n).toFixed(2); d += 'L102 ' + (ter(to) + 5) + 'V100Z'; s += g.def + D.path(d, g.url, 'stroke="#ffffff" stroke-width=".800"');
    for (i = 0; i < to; i++) s += P.pine(X0 + (i + 0.400) * u, ter(i + 0.400) + 6, 0.500, '#3aa07f') + P.pine(X0 + (i + 0.620) * u, ter(i + 0.620) + 7, 0.420, '#2f8f8b'); for (i = 0; i <= to; i++) s += tower(X0 + i * u, CAB, ter(i) + 3) + sign(X0 + i * u, 69, i, glow === i);
    return s + D.line(0, CAB, X0 + W, CAB, iron(), 0.900) + D.line(X0 + W, CAB, X0 + W + 5, CAB + 5, iron(), 0.900); } }; };
  var WHOLE = {
    read: function (o, no) { var a = o.at[0], b = o.at[1], to = o.to || 2; if (!whole(to, 2, 3) || !whole(a, 1, 23) || !whole(b, 2, 8) || a > to * b || a === b) no('needs `at`: [top, bottom] on a line `to` 2 or 3, not 1 itself'); return { kind: 'whole', a: a, b: b, to: to }; },
    data: function () { return { h: 0, k: 0 }; }, say: function () { return 'Stretch the ruler over one whole. Then turn the wheel.'; }, action: 'All out!',
    ask: function (r, n) { return n + ' gets out at ' + fr(r.a, r.b) + '. Where is that?'; },
    win: function (r) { var w = Math.floor(r.a / r.b), k = r.a - w * r.b; return w ? fr(r.a, r.b) + ' is ' + w + ' whole and ' + fr(k, r.b) + ' more. It is past ' + w + '.' : fr(r.a, r.b) + ' is less than 1. One whole ends at 1!'; },
    why: function (r) { return 'One whole is only from 0 to 1. The line goes on to ' + r.to + '.'; }, tell: function (r, d) { return d.h !== 1 && d.h !== r.to && d.h ? 'One whole ends at the sign that says 1.' : d.h === 1 ? 'The ruler is right! Now count: ' + r.a + ' parts.' : null; },
    how: function (r) { return ['This ruler is one whole. Pull it from 0 to 1.', { at: 1, say: 'It has ' + r.b + ' parts. One turn rides one part.' }, { at: 1 + Math.max(1, r.a - 1), say: r.a + ' parts, and out!' }]; },
    lesson: function (r) { return ['The line goes to ' + r.to + ', but one whole ends at 1.', { at: 1, say: 'The bottom number cuts it in ' + r.b + '. Ride ' + r.a + ' parts.' }, r.a > r.b ? { at: 1 + r.b, say: r.b + ' parts bring us to 1. We ride on!' } : { at: 1 + r.a, say: r.a + ' parts are not a whole yet. We stop before 1.' }]; },
    steps: function (r, slip) { var u = W / r.to; return [{ drag: 'whole', toXY: [X0 + (slip ? r.to : 1) * u, 33] }, { tap: 'go', times: slip ? Math.min(r.a, r.b + 1) : r.a }]; },
    ready: function (r, d) { return d.h > 0 && d.k > 0; }, check: function (r, d) { return d.h * d.k === r.a; }, trap: function (r, d) { return d.h === r.to && d.k > 0 && d.h * d.k !== r.a; },
    scene: function (X, who) {
      var r = X.r, d = X.d, st = X.stage, H = hills(r.to), V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, 24, 100, 74, 4), end = '', ruler = null;
      var turn = 0, grip = null, W2 = K.view(X, 37, 97, 26, 26, 5), L = stageLife(X, who, function (dt) { turn += (d.k * Math.PI * 2 + (grip ? grip.part : 0) - turn) * (fx.calm ? 1 : Math.min(1, dt * 12)); W2.set(wheel(50, 110, 11, turn)); var v = d.h * d.k / r.b, off = v > r.to + 0.001; settle(L.car, off ? X0 + W + 3.500 : H.x(v), off ? CAB + 14 : CAB, off ? 42 : 0, dt); });
      var calm = function () { end = ''; L.back(); };
      var hook = X.g(st.sprite({ id: 'whole', html: '<svg viewBox="-9 -6 18 12" style="width:100%;height:100%;overflow:visible">' + D.rect(-8.500, -4.200, 17, 9, 'rgba(40,50,100,.25)', 4.500) + D.rect(-8.500, -5, 17, 9, '#ffffff', 4.500, 'stroke="#ff5d6c" stroke-width="1"') + K.txt(0, 1.200, '1 whole', 4.100, '#c22b45') + '</svg>', w: 18, h: 12, x: 26, y: 33, z: 14, drag: 'free', label: 'The end of the ruler' }));
      var home = function () { hook.moveTo(Math.min(90.500, d.h ? H.x(d.h) : 27), 33, { jump: true }); };
      ruler = carry(X, hook, { up: function () { calm(); d.k = 0; X.say(X.askFor()); }, move: function () { band(); }, done: function () { var v = (ruler.x - X0) / H.u; d.h = v < 0.350 ? 0 : Math.max(1, Math.min(r.to, Math.round(v))); d.k = 0; d.moved = true; home(); if (d.h) { sound('ding'); fx.boom(st, 'spark', H.x(d.h), 36, { n: 14 }); } } });
      // the ruler from 0 to the hook, and the same one again in other colors when the car rides on
      var band = function () { var far = ruler && ruler.held ? Math.max(8, ruler.x - X0) : d.h ? d.h * H.u : 14, w = far / r.b, s = '', i, n = d.h && !ruler.held ? Math.max(r.b, d.k) : r.b; for (i = 0; i < n && X0 + (i + 1) * w < 101; i++) { var c = BAND[Math.floor(i / r.b) % 3], ridden = i < d.k; s += D.rect(X0 + i * w + 0.150, 37.500, w - 0.300, 5.500, c[i % 2], 1, 'opacity="' + (ridden || !d.k ? 1 : 0.5) + '" stroke="#ffffff" stroke-width=".400"') + (w > 5 ? K.txt(X0 + (i + 0.500) * w, 41.700, ridden ? i + 1 : '', 4, '#ffffff') : ''); }
        F.set(s + D.line(X0 + far, 36, X0 + far, 46, '#ff5d6c', 0.800)); };
      K.hot(X, 'go', 50, 110, 22, 22, 'Turn the wheel', function () { calm(); if (!d.h) { sound('no'); X.say('First pull the ruler over one whole.'); X.later(2400, function () { X.say(X.askFor()); }); return; } if (d.h * d.k / r.b > r.to || d.k >= r.to * r.b + 1) { sound('no'); X.say('That is the end of the cable!'); return; } d.k += 1; d.moved = true; sound(d.k % r.b ? 'tick' : 'ding'); if (d.h * d.k / r.b > r.to + 0.001) { sound('no'); X.say('Whoops! No cable here!'); } }); grip = crank(X, 50, 110, 11, function () { return X.started() && !X.won(); });
      X.key('back', '↩', 77, 13, false, 'Turn back', function () { calm(); if (!d.k) { sound('no'); return; } d.k -= 1; sound('tick'); }, 5, 110);
      return {
        L: L, draw: function () { home(); L.dress(); band(); var help = X.help || X.demo, s = H.svg(help && !d.h ? 1 : null) + front() + guests(X, [6.500, 15.500, 88.500, 96]) + betty(bettyAt[0], bettyAt[1] + 7, 0.900, X.won() ? 'yay' : ''); if (X.help && !X.won()) s += D.path('M' + H.x(0) + ' 86v3H' + H.x(1) + 'v-3', 'none', 'stroke="#ff5d6c" stroke-width="1"') + D.text(H.x(0.5), 95, 'one whole', 4.600, '#c22b45', 'middle', '#ffffff'); V.set(s + end); if (fx.calm) L.paint(0.100); },
        point: function () { return !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || end ? null : d.h !== 1 ? [hook.x + 2, 36] : d.k < r.a ? [58, 106] : d.k > r.a ? [79, 114] : null; },
        miss: function () { var v = d.h * d.k / r.b, off = v > r.to + 0.001, x = L.car.x; if (off) { X.say(d.h === r.to ? 'Off the end! That ruler was not one whole.' : 'Off the end! Too many turns.'); L.out([50, 94], { high: 34, ms: 1.100, turn: 360, then: function () { oops(st, 50, 97); } }); } else { X.say('Plop! That is not ' + fr(r.a, r.b) + '.'); L.out([x, H.ter(v) + 2], { high: 7, turn: 180, then: function () { oops(st, x, H.ter(v)); } }); } X.later(5600, function () { calm(); X.say(X.askFor()); }); },
        win: function () { var v = r.a / r.b, x = H.x(v), y = H.ter(v); hook.hide(); end = '<g class="k-pop">' + P.house(x, y + 9, 0.900, '#ffe3b8', '#e4572e', true) + '</g>' + tag(x, 24.500, r.a, r.b); L.out([x + (x > 80 ? -9 : 9), y + 5], { high: 9, then: function () { sound('ding'); fx.boom(st, 'star', x, y, { n: 14 }); } }); }
      };
    }
  };

  /* ------------------------------------------------------------------ the jump: between which peaks is 7/4? */
  var JUMP = {
    read: function (o, no) { var a = o.jump[0], b = o.jump[1], to = o.to || 3, v = a / b; if (!whole(to, 2, 3) || !whole(a, 1, 23) || !whole(b, 2, 8) || v >= to || a % b === 0) no('needs `jump`: [top, bottom] inside a line `to` 2 or 3, and not a whole number'); var ans = Math.floor(v), t = Math.min(to - 1, Math.floor(v * to)); if (t === ans) no('has a slip that lands in the right valley'); return { kind: 'jump', a: a, b: b, to: to, ans: ans, t: t }; },
    data: function () { return { p: null }; }, say: function () { return 'Drag the snow pile to the right valley.'; }, action: 'Jump!', ask: function (r, n) { return n + ' jumps out at ' + fr(r.a, r.b) + '. Where will ' + n + ' land?'; },
    win: function (r) { return fr(r.a, r.b) + ' is ' + (r.ans ? 'more than ' + r.ans : 'less than 1') + (r.ans ? ' and less than ' + (r.ans + 1) : '') + '. Soft landing!'; }, why: function (r) { return 'The whole line is not 1. It goes to ' + r.to + '. One whole is ' + fr(r.b, r.b) + '.'; }, tell: function (r, d) { return d.p === r.t ? null : 'Count the parts: ' + r.b + ' of them make one whole.'; },
    how: function (r) { return ['Every ' + r.b + ' parts bring the car to the next peak.', 'Carry the snow pile to that valley.']; }, lesson: function (r) { return [fr(r.b, r.b) + ' is one whole. That is peak 1.', r.ans ? fr(r.a, r.b) + ' is more than ' + r.ans + '. Go past peak ' + r.ans + '.' : fr(r.a, r.b) + ' does not reach peak 1.', 'So the pile goes between ' + r.ans + ' and ' + (r.ans + 1) + '.']; },
    steps: function (r, slip) { return [{ drag: 'pile', toXY: [X0 + ((slip ? r.t : r.ans) + 0.5) * W / r.to, 84] }]; }, ready: function (r, d) { return d.p != null; }, check: function (r, d) { return d.p === r.ans; }, trap: function (r, d) { return d.p === r.t; },
    scene: function (X, who) {
      var r = X.r, d = X.d, st = X.stage, H = hills(r.to), V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, 24, 100, 74, 4), ride = null, end = '', shown = -1;
      var L = stageLife(X, who, function (dt) { if (ride) { ride.v = Math.min(r.a / r.b, ride.v + dt * (r.a / r.b) / 1.300); if (fx.calm) ride.v = r.a / r.b; L.car.x = H.x(ride.v); L.car.tilt = -8; parts(Math.floor(ride.v * r.b + 0.001)); if (ride.v >= r.a / r.b && !ride.done) { ride.done = true; ride.go(); } } else settle(L.car, H.x(0), CAB, 0, dt); });
      var parts = function (n) { if (n === shown) return; shown = n; var s = '', i, w = H.u / r.b; for (i = 0; i < n; i++) s += D.rect(X0 + i * w + 0.150, 37.500, w - 0.300, 5.500, BAND[Math.floor(i / r.b) % 3][i % 2], 1, 'stroke="#ffffff" stroke-width=".400"') + (w > 4.500 ? K.txt(X0 + (i + 0.500) * w, 41.600, i % r.b + 1, 3.600, '#ffffff') : ''); F.set(s); if (n > 0) sound(n % r.b ? 'tick' : 'ding'); };
      var calm = function () { ride = null; end = ''; shown = -1; parts(0); L.back(); }, pile = X.g(st.sprite({ id: 'pile', html: '<svg viewBox="0 0 26 13" style="width:100%;height:100%;overflow:visible">' + D.path('M0 12.500q1 -6 6 -6 1.500 -6 7 -6 6 0 7 6 5 0 6 6z', '#ffffff', 'stroke="#9fc0ea" stroke-width=".700"') + D.path('M5 10q3 -2 6 0M14 6q3 -1.500 5 .500', 'none', 'stroke="#bcd5f5" stroke-width=".800"') + '</svg>', w: 26, h: 13, x: 50, y: 106, z: 12, drag: 'free', label: 'The snow pile' }));
      var home = function () { if (d.p == null) pile.moveTo(50, 106); else pile.moveTo(H.x(d.p + 0.5), 83, { jump: true }); }, hand = carry(X, pile, { up: function () { calm(); X.say(X.askFor()); }, done: function () { d.p = hand.y > 97 ? null : Math.max(0, Math.min(r.to - 1, Math.floor((hand.x - X0) / H.u))); d.moved = true; home(); sound('chop'); if (d.p != null) fx.boom(st, 'smoke', pile.x, 88, { n: 10 }); } });
      return {
        L: L, draw: function () { home(); L.dress(); var s = H.svg(X.help && !X.won() ? 1 : null) + front() + guests(X, [6.500, 15.500, 88.500, 96]) + betty(bettyAt[0], bettyAt[1] + 7, 0.900, X.won() ? 'yay' : '') + (d.p == null ? '' : wheel(50, 111, 9, L.clock)); V.set(s + end); if (fx.calm) L.paint(0.100); },
        point: function () { return (X.teach >= 2 || X.teach >= 1 && !d.moved) && d.p == null ? [53, 110] : null; },
        miss: function () { calm(); var v = r.a / r.b, x = H.x(v), y = H.ter(v); X.say('Here comes the jump...'); ride = { v: 0, go: function () { L.out([x, y + 2], { high: 5, turn: 540, ms: 0.6, then: function () { oops(st, x, y); X.say('Bonk! No snow pile here at ' + fr(r.a, r.b) + '.'); } }); } }; X.later(7000, function () { calm(); X.say(X.askFor()); }); },
        win: function () { calm(); var x = H.x(r.a / r.b); ride = { v: 0, go: function () { end = tag(x, 24.500, r.a, r.b); X.draw(); L.out([pile.x, 80], { high: 6, turn: 360, ms: 0.7, then: function () { sound('ding'); fx.boom(st, 'smoke', pile.x, 82, { n: 30, size: 1.300 }); } }); } }; }
      };
    }
  };

  /* ------------------------------------------------------------------ one turn is 1/4, the posts stand every 1/8 */
  var LAND = 80, ridge = function (r) {   // the long ridge with its little posts
    var c = SKIES[sky] || SKIES.day, g = P.grad([c[5], c[6], P.mix(c[4], c[3], 0.4)]), n = r.posts * r.to, i, s = g.def + D.path('M-2 ' + (LAND + 3) + 'Q24 ' + (LAND - 3) + ' 50 ' + LAND + 'T102 ' + LAND + 'V100H-2Z', g.url, 'stroke="#ffffff" stroke-width=".800"'), x; s += D.line(0, CAB, X0 + W, CAB, iron(), 0.900);
    for (i = 0; i <= n; i++) { x = X0 + W * i / n; if (i % r.posts) s += D.line(x, LAND + 1, x, LAND - 9, '#7c88b5', 0.800) + D.circ(x, LAND - 9.500, 1.200, '#ffcf4a', 'stroke="#ffffff" stroke-width=".400"'); else s += tower(x, CAB, LAND + 1, 1) + sign(x, LAND + 7, i / r.posts); } return s; };
  // hops over the cable: one for every turn, so everybody sees how many posts a turn goes over
  var hops = function (r, n, dim) { var w = W / (r.b * r.to), s = '', i; for (i = 0; i < n; i++) { var x = X0 + i * w; if (x + w > 101) break; s += D.path('M' + x + ' ' + (CAB - 2) + 'q' + w / 2 + ' -11 ' + w + ' 0', 'none', 'stroke="' + (dim ? '#ffffff' : BAND[Math.floor(i / r.b) % 3][0]) + '" stroke-width="1.300"' + (dim ? ' stroke-dasharray="1.600 1.700"' : '')) + (dim ? '' : D.circ(x + w / 2, CAB - 7.500, 2.700, '#ffffff', 'stroke="#ff7a59" stroke-width=".500"') + K.txt(x + w / 2, CAB - 6, i + 1, 4, INKY)); } return s; };
  var gear = function (r) { return D.rect(63, 101.500, 33, 13, '#ffffff', 3, 'stroke="#ffcf4a" stroke-width="1"') + K.txt(76.500, 110, '1 turn =', 4.900, INKY) + D.frac(90.500, 107.600, 1, r.b, 4.900, '#c22b45'); };
  var posts = function (o, b, no) { var m = o.posts, to = o.to || 1; if (!whole(b, 2, 10) || !whole(to, 1, 2) || !whole(m, 4, 20) || m % b || m <= b || m * to > 20) no('needs `posts` (up to 20 on the line): 2 or more little posts for every step'); return { posts: m, to: to, b: b, each: m / b }; };
  // the car rides turn by turn and then the rider gets out
  var runner = function (X, r, L, onTurn, done) { var w = W / (r.b * r.to), me = { n: 0, of: 0, t: 0, on: false }; me.go = function (n) { me.of = n; me.n = 0; me.t = 0; me.on = true; me.end = false; }; me.stop = function () { me.on = false; };
    me.move = function (dt) { if (!me.on) return false; var last = Math.min(me.of, r.b * r.to + 1), pace = Math.min(0.420, 2.100 / Math.max(1, last)); if (fx.calm) me.t = 99; me.t += dt; var k = Math.min(last, me.t / pace), whole2 = Math.floor(k), f = k - whole2, v = whole2 + f * f * (3 - 2 * f), x = X0 + v * w, off = v > r.b * r.to + 0.001; if (off) { L.car.x = Math.min(x, X0 + W + 4); L.car.y = CAB + (v - r.b * r.to) * 14; L.car.tilt = (v - r.b * r.to) * 42; } else { L.car.x = x; L.car.y = CAB; L.car.tilt = f ? -Math.sin(f * Math.PI) * 9 : 0; } me.angle = v * Math.PI * 2; if (whole2 !== me.n) { me.n = whole2; onTurn(whole2, off); } if (k >= last && !me.end) { me.end = true; done(off); } return true; }; return me; };
  var TURNS = {
    read: function (o, no) { var r = posts(o, o.step, no); if (!whole(o.turns, 1, r.b * r.to)) no('needs `turns` that stay on the line'); r.kind = 'turns'; r.a = o.turns; r.ans = r.a * r.each; r.t = r.a; return r; }, data: function () { return { p: null }; },
    say: function () { return 'Drag the hut to the post where the car will stop.'; }, action: 'Turn the wheel!', ask: function (r) { return 'Betty turns ' + r.a + (r.a === 1 ? ' time' : ' times') + '. Each turn is ' + fr(1, r.b) + '. Where does it stop?'; },
    win: function (r) { return r.a + ' turns of ' + fr(1, r.b) + ' make ' + fr(r.a, r.b) + '. So ' + fr(r.a, r.b) + ' = ' + r.a + ' × ' + fr(1, r.b) + '.'; }, why: function (r) { return 'One turn is ' + fr(1, r.b) + '. That is ' + r.each + ' posts, not 1.'; }, tell: function (r, d) { return d.p === r.t ? null : 'One turn is ' + r.each + ' posts. Hop ' + r.a + ' times.'; },
    how: function (r) { return ['The dotted hop is one turn: ' + fr(1, r.b) + '. It goes over ' + r.each + ' posts.', 'Hop ' + r.a + ' times. Carry the hut there.']; }, lesson: function (r) { return ['It is ' + r.posts + ' small steps from 0 to 1. ' + fr(1, r.b) + ' of them is ' + r.each + '.', { at: 1, say: 'One turn: ' + r.each + ' posts. ' + r.a + ' turns: ' + r.a + ' × ' + r.each + ' = ' + r.ans + '.' }]; },
    steps: function (r, slip) { return [{ drag: 'hut', toXY: [X0 + W * (slip ? r.t : r.ans) / (r.posts * r.to), 74] }]; }, ready: function (r, d) { return d.p != null; }, check: function (r, d) { return d.p === r.ans; }, trap: function (r, d) { return d.p === r.t; },
    scene: function (X, who) {
      var r = X.r, d = X.d, st = X.stage, n = r.posts * r.to, V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, 24, 100, 74, 7), end = '', px = function (i) { return X0 + W * i / n; };
      var L = stageLife(X, who, function (dt) { if (!R.move(dt)) settle(L.car, X0, CAB, 0, dt); else whl(); }), W2 = K.view(X, 37, 97, 26, 26, 5), whl = function () { W2.set(wheel(50, 110, 11, R.on ? R.angle || 0 : 0)); };
      var hut = X.g(st.sprite({ id: 'hut', html: '<svg viewBox="-7 -14 14 16" style="width:100%;height:100%;overflow:visible">' + P.house(0, 0, 0.850, '#ffe3b8', '#e4572e', true) + '</svg>', w: 14, h: 16, x: 14, y: 110, z: 12, drag: 'free', label: 'The hut' }));
      var home = function () { if (d.p == null) hut.moveTo(14, 110); else hut.moveTo(px(d.p), 74, { jump: true }); }, calm = function () { R.stop(); L.back(); end = ''; whl(); F.set(X.teach >= 2 || X.help ? hops(r, 1, true) : ''); };
      var hand = carry(X, hut, { up: function () { calm(); X.say(X.askFor()); }, done: function () { d.p = hand.y > 97 ? null : Math.max(1, Math.min(n, Math.round((hand.x - X0) / W * n))); d.moved = true; home(); sound('ding'); } });
      K.hot(X, 'wheel', 50, 110, 22, 22, 'The wheel', function () { sound('tick'); X.say(d.p == null ? 'First put the hut where the car will stop.' : 'Hut is ready? Press the big button!'); X.later(2600, function () { X.say(X.askFor()); }); });
      var R = runner(X, r, L, function (k) { sound('tick'); F.set(hops(r, k)); }, function () { var x = L.car.x, good = d.p === r.ans; if (good) { L.out([x + (x > 82 ? -9 : 9), 77], { high: 8, then: function () { sound('ding'); fx.boom(st, 'star', x, 72, { n: 16 }); } }); } else L.out([x, 82], { high: 6, turn: 180, then: function () { oops(st, x, 82); } }); });
      return {
        L: L, draw: function () { home(); L.dress(); V.set(ridge(r) + front() + guests(X, [66, 74.500, 83, 91.500]) + betty(35, 121, 0.800, X.won() ? 'yay' : '') + gear(r) + end); if (!R.on) { whl(); F.set(X.teach >= 2 || X.help ? hops(r, 1, true) : ''); } if (fx.calm) L.paint(0.100); },
        point: function () { return !R.on && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) && d.p !== r.ans ? [hut.x + 2, hut.y + 3] : null; },
        miss: function () { X.say('Round and round it goes...'); R.go(r.a); X.later(2900, function () { X.say(d.p < r.ans ? '"Hey! My hut is back there!"' : '"Hey! My hut is over there!"'); }); X.later(7600, function () { calm(); X.say(X.askFor()); }); },
        win: function () { R.go(r.a); X.sk.after(1500, function () { end = tag(px(r.ans), 24.500, r.a, r.b); X.draw(); }); }
      };
    }
  };
  var REACH = {
    read: function (o, no) { var r = posts(o, o.reach[1], no); r.a = o.reach[0]; if (!whole(r.a, 1, r.b * r.to)) no('needs `reach` on the line'); r.kind = 'reach'; r.hide = !!o.hide; r.ans = r.a * r.each; r.t = r.ans; if (r.t > 16) no('needs a hut at post 16 or before'); return r; }, data: function () { return { k: 0 }; },
    say: function () { return 'Wind the wheel. How many turns to the hut?'; }, action: 'Let it go!', ask: function (r, n) { return r.hide ? n + ' lives in that hut. How many ' + fr(1, r.b) + ' turns to the door?' : n + ' lives at ' + fr(r.a, r.b) + '. How many ' + fr(1, r.b) + ' turns?'; }, win: TURNS_WIN, why: function (r) { return 'That is one turn for every post. But one turn goes over ' + r.each + ' posts!'; }, tell: function (r, d) { return d.k === r.t ? null : 'One turn goes over ' + r.each + ' posts. Count the hops.'; },
    how: function (r) { return ['One turn is ' + fr(1, r.b) + '. See the dotted hop.', { at: 1, say: 'Count hops to the hut, not posts.' }]; }, lesson: function (r) { return ['The hut is at post ' + r.ans + '. One turn goes over ' + r.each + '.', { at: 1, say: 'Count by turns, not by posts.' }, { at: r.a, say: r.a + ' turns. ' + fr(r.a, r.b) + ' = ' + r.a + ' × ' + fr(1, r.b) + '.' }]; },
    steps: function (r, slip) { return [{ tap: 'go', times: slip ? r.t : r.a }]; }, ready: function (r, d) { return d.k > 0; }, check: function (r, d) { return d.k === r.a; }, trap: function (r, d) { return d.k === r.t; },
    scene: function (X, who) {
      var r = X.r, d = X.d, st = X.stage, n = r.posts * r.to, V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, 24, 100, 74, 7), end = '', hx = X0 + W * r.ans / n, turn = 0, grip = null;
      var L = stageLife(X, who, function (dt) { if (!R.move(dt)) { settle(L.car, X0, CAB, 0, dt); turn += (d.k * Math.PI * 2 + (grip ? grip.part : 0) - turn) * (fx.calm ? 1 : Math.min(1, dt * 12)); } whl(); }), W2 = K.view(X, 37, 97, 26, 26, 5), whl = function () { W2.set(wheel(50, 110, 11, R.on ? turn - (R.angle || 0) : turn) + D.circ(50, 110, 5.200, INKY, 'stroke="#ffcf4a" stroke-width=".900"') + K.txt(50, 112.600, d.k, 7.200, '#ffe27a')); }, calm = function () { R.stop(); L.back(); end = ''; };
      K.hot(X, 'go', 50, 110, 22, 22, 'Turn the wheel once', function () { calm(); if (d.k >= 16) { sound('no'); X.say('The spring is full!'); return; } d.k += 1; d.moved = true; sound('tick'); fx.note(st, 50, 98, d.k, '#ffffff'); }); grip = crank(X, 50, 110, 11, function () { return X.started() && !X.won(); });
      X.key('back', '↩', 14, 13, false, 'One turn back', function () { calm(); if (!d.k) { sound('no'); return; } d.k -= 1; d.moved = d.k > 0; sound('pop'); }, 5, 110);
      var R = runner(X, r, L, function (k, off) { sound(off ? 'no' : 'tick'); F.set(hops(r, k)); }, function (off) { var x = L.car.x; if (d.k === r.a) L.out([hx + (hx > 82 ? -9 : 9), 77], { high: 8, then: function () { sound('ding'); fx.boom(st, 'star', hx, 72, { n: 16 }); } }); else if (off) L.out([35, 96], { high: 34, ms: 1.100, turn: 360, then: function () { oops(st, 35, 98); X.say('Off the end, right onto Betty!'); } }); else L.out([x, 82], { high: 6, turn: 180, then: function () { oops(st, x, 82); X.say('Plop! The hut is ' + (d.k < r.a ? 'further on.' : 'back there.')); } }); });
      return {
        L: L, draw: function () { L.dress(); V.set(ridge(r) + P.house(hx, LAND + 1, 0.850, '#ffe3b8', '#e4572e', true) + front() + guests(X, [66, 74.500, 83, 91.500]) + betty(35, 121, 0.800, X.won() ? 'yay' : '') + gear(r) + end); if (!R.on) F.set(X.teach >= 2 || X.help ? hops(r, 1, true) : ''); if (fx.calm) L.paint(0.100); },
        point: function () { return !R.on && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? d.k < r.a ? [58, 106] : d.k > r.a ? [16, 114] : null : null; },
        miss: function () { X.say('Here it goes...'); R.go(d.k); X.later(7600, function () { calm(); X.say(X.askFor()); }); },
        win: function () { R.go(d.k); X.sk.after(1500, function () { end = tag(hx, 24.500, r.a, r.b); X.draw(); }); }
      };
    }
  };
  // a pull counts like a tap: who reads "Turn the wheel" pulls first
  function pull(sp) { var from = null, seen = 0, el = sp && sp.el; if (!el) return; el.addEventListener('click', function () { seen = Date.now(); }); el.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', function (e) { var far = from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 20, t = Date.now(); from = null; if (far) setTimeout(function () { if (seen < t && el.isConnected) el.click(); }, 30); }); }
  function TURNS_WIN(r) { return TURNS.win(r).replace(' turns of ', ' turns, each ').replace(' make ', ', reach '); }

  /* ------------------------------------------------------------------ 0.5 on a line from 0 to 10: pull a space open, ten tenths are inside */
  var FOLD = {
    read: function (o, no) { var v = o.decimal, h = Math.round(v * 100), s; if (!(v > 0 && v < 10) || Math.abs(h - v * 100) > 1e-6 || h % 5 || h % 100 === 0) no('needs `decimal`: under 10, with tenths, or hundredths that end in 5'); s = Math.floor(h / 100); var t = Math.floor(h % 100 / 10); if (t === s) no('has a slip that lands in the right space'); return { kind: 'decimal', v: h / 100, h: h, s: s, t: t, fine: h % 10 !== 0 }; },
    data: function () { return { s: null, h: null }; }, say: function () { return 'Pull a space open. Then put the bus stop in it.'; }, action: 'Ride there!', ask: function (r, n) { return n + ' lives at ' + r.v + '. Put the bus stop there!'; },
    win: function (r) { return r.v + ' is ' + (r.s ? 'more than ' + r.s + ' and less than ' + (r.s + 1) : 'less than 1. It comes before the first post') + '.'; }, why: function (r) { return 'That is ' + r.t + ' and a bit. The number before the point says ' + r.s + '.'; },
    tell: function (r, d) { var t = Math.floor(r.h % 100 / 10); return d.s === r.t ? null : d.s === r.s ? 'Yes, this is the space! Now ' + (r.fine ? 'half a mark past ' + t + ' tenths.' : 'count ' + t + (t === 1 ? ' tenth.' : ' tenths.')) : 'Look before the point: ' + r.s + '. Start there.'; },
    how: function (r) { return [r.s ? 'Before the point is ' + r.s + '. So pull open the space after ' + r.s + '.' : 'Before the point is 0. So it is not even 1 yet.', { at: 1, say: 'Ten tenths are inside! Put the stop at ' + r.v + '.' }]; },
    lesson: function (r) { var t = Math.floor(r.h % 100 / 10); return ['Read the part before the point: ' + r.s + '. ' + r.v + ' is after ' + r.s + ' and before ' + (r.s + 1) + '.', { at: 1, say: 'Every space hides ten tenths.' }, { at: 1, say: 'Go ' + t + (t === 1 ? ' tenth' : ' tenths') + (r.fine ? ' and half of the next.' : '.') + ' That is ' + r.v + '.' }]; },
    steps: function (r, slip) { var s = slip ? r.t : r.s, h = slip ? (r.fine ? 50 : r.h % 100) : r.h % 100; return [{ tap: 's' + s }, { drag: 'stop', toXY: [FOLD.x(s, s + h / 100), 76] }]; },
    ready: function (r, d) { return d.h != null; }, check: function (r, d) { return d.h === r.h; }, trap: function (r, d) { return d.h != null && Math.floor(d.h / 100) === r.t; },
    // where a number is while space s is open (w: how far, 0 to 1)
    x: function (s, v, w) { w = w == null ? 1 : w; var one = 8.400, big = one + (58.800 - one) * w, small = (W - big) / 9; if (s == null) return X0 + v * one; return X0 + Math.min(v, s) * small + Math.max(0, Math.min(1, v - s)) * big + Math.max(0, v - s - 1) * small; },
    scene: function (X, who) {
      var r = X.r, d = X.d, st = X.stage, F = K.view(X, 0, 24, 100, 74, 4), open = d.s, w = 0, pull = null, end = '', ride = null, was = '', i, tub = false, top = K.view(X, 0, 24, 100, 74, 13);
      var at = function (v) { return FOLD.x(open, v, w); }, L = stageLife(X, who, function (dt) {
        var to = pull ? pull.w : d.s == null ? 0 : 1; if (!pull && d.s != null && open !== d.s) { open = d.s; w = 0; } w += (to - w) * (fx.calm ? 1 : Math.min(1, dt * 10)); if (w < 0.004 && to === 0) { w = 0; if (d.s == null && !pull) open = null; } line();
        if (ride) { ride.v = Math.min(ride.to, ride.v + dt * Math.max(2.500, ride.to) / 1.300); if (fx.calm) ride.v = ride.to; L.car.x = at(ride.v); L.car.y = CAB; L.car.tilt = -7; if (ride.v >= ride.to && !ride.done) { ride.done = true; ride.go(); } } else settle(L.car, X0, CAB, 0, dt);
      });
      // the folded land: every space is a fold in the snow. An open one shows its ten tenths
      var line = function () {
        var c = SKIES[sky] || SKIES.day, s = '', j, x, x2, lab = X.teach >= 2 || X.help || X.won(), key = [open, w.toFixed(3), lab, end.length, X.won()].join(); if (key === was) return; was = key;
        for (j = 0; j < 10; j++) { x = at(j); x2 = at(j + 1); var wide = x2 - x > 12, up = Math.max(0, 7 - (x2 - x) * 0.5); s += D.path('M' + x + ' ' + LAND + 'L' + (x + x2) / 2 + ' ' + (LAND - up) + 'L' + x2 + ' ' + LAND + 'V98H' + x + 'Z', j === open && w > 0.05 ? '#fff3c9' : j % 2 ? c[5] : c[6], 'stroke="#a9c3ea" stroke-width=".300"'); }
        s += D.line(0, CAB, X0 + W, CAB, iron(), 0.900);
        for (j = 0; j <= 10; j++) { x = at(j); var near = open == null || w < 0.3 || j === open || j === open + 1; s += tower(x, CAB, LAND + 1, near ? 0.850 : 0.450); if (near || (j === 0 && at(open) - X0 > 9) || (j === 10 && X0 + W - at(open + 1) > 9)) s += K.txt(x, LAND + 11, j, near ? 6.400 : 4.600, INKY); }
        if (open != null && w > 0.35) for (j = 1; j < 10; j++) { x = at(open + j / 10); s += D.line(x, LAND + 1, x, LAND - (j === 5 ? 9 : 6), '#ff7a59', j === 5 ? 1.100 : 0.800) + (lab && w > 0.8 ? K.txt(x, LAND + (j % 2 ? 5 : 9.500), open + '.' + j, 4, '#c2410c') : ''); if (r.fine && w > 0.8) for (j = 0; j < 10; j++) { x = at(open + j / 10 + 0.050); s += D.line(x, LAND + 1, x, LAND - 2.500, '#ff7a59', 0.450); } }
        s += front();
        F.set(s);
      };
      var calm = function () { ride = null; end = ''; tub = false; L.back(); }, shut = function () { d.s = null; d.h = null; };
      var pick = function (j) { return function () { calm(); if (d.s === j) return; if (d.s != null) { shut(); sound('chop'); return; } d.s = j; d.h = null; d.moved = true; open = j; sound('whoosh'); sound('pop'); fx.boom(st, 'smoke', FOLD.x(null, j + 0.5), 78, { n: 10 }); if (X.teach >= 1 || X.help) X.say('Between ' + j + ' and ' + (j + 1) + ' are ten tenths.'); }; };
      for (i = 0; i < 10; i++) K.hot(X, 's' + i, X0 + (i + 0.5) * 8.400, 72, 9.600, 30, 'The space from ' + i + ' to ' + (i + 1), pick(i));
      X.key('shut', 'Fold it up', 82, 28, false, 'Fold the space up again', function () { calm(); if (d.s == null) { sound('no'); return; } shut(); sound('chop'); }, 4.300, 110);
      // pull a space open with the finger, as far as you like. Let go early and it folds up again
      var spot = function (x) { return Math.max(0, Math.min(9, Math.floor((x - X0) / 8.400))); }, area = K.touch(st, { x: 4, y: 52, w: 92, h: 42, z: 11, on: function () { return X.started() && !X.won() && d.s == null; }, start: function (p) { calm(); pull = { j: spot(p[0]), x: p[0], w: 0 }; open = pull.j; }, value: function () { return 0; }, want: function (x) { if (pull) { pull.w = Math.min(1, Math.abs(x - pull.x) / 24); if (fx.calm) L.paint(0); } return 0; } });
      if (area) ['pointerup', 'pointercancel'].forEach(function (t) { area.addEventListener(t, function () { if (!pull) return; var q = pull; pull = null; if (t === 'pointerup' && (q.w > 0.3 || q.w < 0.06)) { st.sprites['s' + q.j].el.click(); } else sound('tick'); }); });
      var HOME = [50, 109], stop = X.g(st.sprite({ id: 'stop', html: '<svg viewBox="-6 -14 12 16" style="width:100%;height:100%;overflow:visible">' + D.line(0, 2, 0, -8, '#4a5378', 1.200) + D.circ(0, -8.600, 5.200, '#ffffff') + D.circ(0, -8.600, 4.600, '#ff5d6c') + D.pic('🚏', 0, -8.600, 0.010) + K.txt(0, -7.200, 'STOP', 3.100, '#ffffff') + D.oval(0, 1.800, 3, 0.700, 'rgba(40,60,110,.3)') + '</svg>', w: 13, h: 17, x: HOME[0], y: HOME[1], z: 14, drag: 'free', label: 'The bus stop sign' }));
      var home = function () { if (d.h == null) stop.moveTo(HOME[0], HOME[1]); else stop.moveTo(FOLD.x(d.s, d.h / 100), 74, { jump: true }); };
      var hand = carry(X, stop, { up: function () { calm(); X.say(X.askFor()); }, done: function () { if (hand.y > 97) d.h = null; else if (d.s == null) { sound('no'); X.say('Pull a space open first. There is room inside!'); } else { var q = r.fine ? 5 : 10, v = (hand.x - FOLD.x(d.s, d.s)) / 58.800 * 100; d.h = d.s * 100 + Math.max(0, Math.min(100, Math.round(v / q) * q)); d.moved = true; sound('ding'); } home(); } });
      return {
        L: L, draw: function () { home(); L.dress(); for (var j = 0; j < 10; j++) if (X.started()) { if (d.s == null) st.sprites['s' + j].show(); else st.sprites['s' + j].hide(); } if (d.s == null || X.won()) st.sprites.shut.hide(); else if (X.started()) st.sprites.shut.show();  was = ''; if (fx.calm) L.paint(0.100); top.set((tub ? '' : betty(10, 121, 0.800, X.won() ? 'yay' : '')) + guests(X, [23, 31.500, 40, 61]) + end); },
        point: function () { if (ride || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; if (X.help && d.s !== r.s) return d.s == null ? [FOLD.x(null, r.s + 0.5) - 1.500, 71] : [84, 114]; return d.s != null && d.h == null ? [53, 112] : null; },
        miss: function () { calm(); var v = d.h / 100, right = d.s === r.s, x = FOLD.x(d.s, v); ride = { v: 0, to: v, go: function () { sound('no'); tub = true; end = D.rect(x - 7, 27, 14, 8, '#ffffff', 2.500, 'stroke="#ff5d6c" stroke-width=".800"') + K.txt(x, 33, K.nice(v), 5.600, '#c22b45') + '<g class="' + (fx.calm ? '' : 'k-pop') + '">' + D.pic('🛁', x, 78, 17) + betty(x, 77, 0.560, 'oh') + D.oval(x - 4, 73, 2, 1.500, '#ffffff') + D.oval(x + 3, 72.500, 2.400, 1.700, '#ffffff') + D.oval(x, 73.600, 2.200, 1.500, '#ffffff') + '</g>'; X.draw(); X.say(right ? 'Close! But this is ' + K.nice(v) + '. Betty is in the tub!' : 'This is ' + K.nice(v) + '! And Betty is in the tub!'); fx.boom(st, 'bubble', x, 70, { n: 16 }); } }; X.say('Off we go...'); X.later(6800, function () { calm(); X.draw(); X.say(X.askFor()); }); },
        win: function () { calm(); var x = FOLD.x(d.s, r.v); ride = { v: 0, to: r.v, go: function () { end = D.rect(x - 7, 27, 14, 8, '#ffffff', 2.500, 'stroke="#23b5a8" stroke-width=".800"') + K.txt(x, 33, r.v, 5.600, '#12806f') + '<g class="' + (fx.calm ? '' : 'k-pop') + '">' + P.house(x + (x > 70 ? -14 : 14), 82, 0.900, '#ffe3b8', '#e4572e', true) + '</g>'; X.draw(); L.out([x + (x > 70 ? -6 : 6), 77], { high: 8, then: function () { sound('ding'); fx.boom(st, 'star', x, 72, { n: 16 }); } }); } }; }
      };
    }
  };

  var KIND = { whole: WHOLE, jump: JUMP, turns: TURNS, reach: REACH, decimal: FOLD }, PEOPLE = [['🐧', 'Penguin'], ['🐻', 'Bear'], ['🦊', 'Fox'], ['🐨', 'Koala'], ['🐼', 'Panda'], ['🦝', 'Raccoon'], ['🐯', 'Tiger'], ['🐵', 'Monkey']];
  S.shell.add('cablecar', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'day'; var M = function (G) { return KIND[G.r.kind]; };
    // who rides: named in the round, or the next one in line
    var rider = function (G) { if (G.o.who) return [G.o.who, G.o.name || (PEOPLE.filter(function (p) { return p[0] === G.o.who; })[0] || ['', 'Our guest'])[1]]; return PEOPLE[G.demo ? 7 : G.index % 7]; }, call = function (k) { return function (G, a) { return M(G)[k](G.r, a); }; }, rd = function (k) { return function (r, d) { return KIND[r.kind][k](r, d); }; };
    return K.build('cablecar', spec, {
      picks: ['🍓', '🍋', '🥝', '🫐', '🍊', '🍇'], pickKey: 'cabins', pickLabel: 'Ride in this one', lines: ['Pick a cabin!', 'Tap the wheel 3 times!'], intro: 'Pick a cabin. Then turn the wheel!', host: '🚠', hostLabel: 'Betty the yeti', emoji: '🚠', done: 'Everybody is up the mountain!', last: 'Last ride. You can do it!', askSize: 4.300, cheerAt: [50, 34], finale: 3400,
      read: function (o, name) { var no = function (t) { fail('cablecar', name + ' ' + t); }; if (o.decimal != null) return FOLD.read(o, no); if (o.jump) return JUMP.read(o, no); if (o.turns) return TURNS.read(o, no); if (o.reach) return REACH.read(o, no); if (o.at) return WHOLE.read(o, no); no('needs `at`, `jump`, `turns`, `reach` or `decimal`'); },
      data: call('data'), say: call('say'), ask: function (G) { return M(G).ask(G.r, rider(G)[1]); }, action: function (G) { return M(G).action; }, win: call('win'), why: call('why'), tell: call('tell'), how: call('how'), lesson: call('lesson'), steps: call('steps'), check: rd('check'), trap: rd('trap'), ready: rd('ready'),
      scene: function (X) {
        var st = X.stage, who = rider(X.G), taps = 0, turn = 0, W0 = K.view(X, 0, 24, 100, 100, 6, true); var H = M(X.G).scene(X, who[0]);
        pull(X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 40, x: 50, y: 84, label: 'The big wheel', hand: [60, 92], onTap: function (n) { taps = n; turn = n * 2.200; sound(n === 3 ? 'toot' : 'tick'); fx.boom(st, 'spark', 50, 84, { n: 14 }); } }));
        var base = H.draw, won = H.win; H.draw = function () { if (X.started()) { W0.set(''); base(); return; } W0.set(D.line(-2, 62, 102, 34, '#4a5378', 1) + '<g class="k-bob">' + P.at(18 + taps * 20, 56.500 - taps * 5.600, 1.250, gondola(FRUIT[X.memo.kind], X.pick(), who[0])) + '</g>' + (X.step() ? betty(22, 112, 1.500, taps === 3 ? 'yay' : '') + wheel(50, 84, 17, turn) : betty(50, 97, 1.500, 'yay'))); };
        H.win = function () { won(); X.memo.here = (X.memo.here || []).concat([who[0]]); var end = X.index === X.total - 1; X.say(end ? 'All up here! Cocoa for everybody!' : ['Ding! Thank you, Betty!', 'Right at the door. Fancy!', 'Best ride ever. Again!', 'Betty takes a tiny bow.'][X.index % 4]); if (end) X.sk.after(2700, function () { fx.finale(X, ['#ff5d6c', '#ffd23f', '#6b8cff', '#8ccf4d']); }); };
        if (sky !== 'sunset') fx.weather(st, 'snow', { rate: 0.450, z: 4 }); return H;
      }
    });
  });
})();
