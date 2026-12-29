/* Sidekick game shell: downhill. Downhill, a ski mountain that IS the graph (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Snow fills everything under the line, so turning the line tilts the mountain, and the skier rides exactly what was drawn.
     kind: 'rate', to: [4, 10], trap: 10, given: true    the flag stands 4 over and 10 up. Raise the pole at 1 until it meets the rope: 2.5. Use this one first.
                                                         without given the child plants the flag first. Only then does the pole come out of the snow.
                                                         x: 'seconds', y: 'm up' name the axes; story: 'The lift climbs 10 m in 4 seconds.'
     kind: 'race', a: {rule: 3}, b: {table: [2, 5]}      two hills, one scale. Tilt each to match its card, then give the medal to the steeper one. words: [4, 10] also works.
                    low: true, x: 'rides', y: '$'        the cheaper one wins, the flatter hill.   The trap is the other medal.
     kind: 'fog', gates: [[1, 1], [2, 3]], x: 4, trap: 5 the next gate stands in fog, straight above 4. Raise it so the slope stays the same: 7. Same scale both ways.
     kind: 'groom', m: 2.5, at: [2, 4], trap: [1, 3]     night: turn the wheels of y = m x + b until the track runs through the gates. trap: [m, b]
     kind: 'hut', m: 2, b: 3, give: 'words'|'rule'|'gates', trap: [3, 2]     slide the start hut up the axis, tilt the run. trap: [m, b], the two swapped
   Round keys also: teach, ask, why, win, say, hint or hints, tag.   Game keys: title, emoji, premise, outro, hint or hints, tag, play (false), jackets (six emoji), rounds. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, nice = K.nice, bad = function (t) { K.fail('downhill', t); };
  var RED = '#f03a2e', BLUE = '#1766d6', NAVY = '#12305c', JACKETS = ['#f03a2e', '#ff8a1f', '#f2b600', '#1fa35b', '#1766d6', '#8a4be0'];
  var T = K.look('downhill', { sound: 'bell|2', fx: 'whoosh', host: '🎿', sleek: { bg: ['#bfe3fb', '#f6fbff'], acc: RED, acc2: BLUE, light: true, pattern: 'none', crew: { style: 'beanie', gear: 'visor', skin: '#e2ab82', top: '#12305c' } }, art: function (p) {
    var T0 = p.T, y = p.top, s = '', a = P.grad(['#6fbdf2', '#b9e0fb', '#ffffff']), b = P.grad(['#ffffff', '#dcecf9']), i; s += a.def + b.def + D.rect(0, 0, 100, T0, a.url);
    var mt = function (x, base, w, h, c) { return D.poly([[x - w / 2, base], [x - w * 0.1, base - h * 0.84], [x, base - h], [x + w * 0.14, base - h * 0.74], [x + w / 2, base]], P.light(c, 0.35)) + D.poly([[x, base - h], [x + w * 0.14, base - h * 0.74], [x + w / 2, base], [x + w * 0.1, base], [x - w * 0.02, base - h * 0.5]], c) + D.poly([[x, base - h], [x + w * 0.1, base - h * 0.81], [x + w * 0.05, base - h * 0.72], [x, base - h * 0.78], [x - w * 0.05, base - h * 0.69], [x - w * 0.085, base - h * 0.82]], '#ffffff'); };
    s += D.circ(84, 21, 13, '#ffffff', 'opacity=".35"') + D.circ(84, 21, 7.5, '#fff6d5') + mt(13, y + 44, 74, 56, '#8dbbe6') + mt(82, y + 46, 84, 50, '#7fb1e0') + mt(48, y + 50, 70, 36, '#9cc7ec');
    s += D.path('M0 ' + (y + 46) + 'Q30 ' + (y + 34) + ' 58 ' + (y + 44) + 'T100 ' + (y + 40) + 'V' + T0 + 'H0Z', b.url) + D.path('M0 ' + (T0 - 22) + 'Q36 ' + (T0 - 29) + ' 70 ' + (T0 - 23) + 'T100 ' + (T0 - 25) + 'V' + T0 + 'H0Z', '#ffffff');
    s += D.path('M0 ' + (T0 - 9) + 'Q40 ' + (T0 - 13) + ' 100 ' + (T0 - 8) + 'V' + T0 + 'H0Z', '#d6e9f8'); for (i = 0; i < 6; i++) s += P.pine([4, 11, 17, 25, 72, 79][i], T0 - 0.6 + i % 2, 0.42 + (i % 3) * 0.1, i % 2 ? '#2e7d6b' : '#256a66'); return s;
  } });

  /* ---------------------------------------------------------------- pictures */
  // a racer in a tuck, skis on (0, 0), looking right; dir -1 looks left; ang in degrees, uphill to the right is negative
  var skier = function (x, y, s, ang, c, dir) {
    var d = P.dark(c, 0.3); return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + ang.toFixed(1) + ') scale(' + (dir < 0 ? -s : s) + ' ' + s + ')">' + D.path('M-7 -.3h12.400q1.600 0 2.200 -1.300', 'none', 'stroke="#14181f" stroke-width="1"') + '<g transform="rotate(' + (-ang * (dir < 0 ? -1 : 1) * 0.6).toFixed(1) + ')">' + D.path('M-1.600 -.8l2.600 -2.800 -2.800 -2.400', 'none', 'stroke="#2b3550" stroke-width="2.100"') + D.path('M-2 -5.800l4.400 -3.600', 'none', 'stroke="' + c + '" stroke-width="4"') + D.path('M4.600 -5.800L-6 -3.400', 'none', 'stroke="#5b6577" stroke-width=".5"') + D.path('M2 -8.800l2.600 3', 'none', 'stroke="' + d + '" stroke-width="1.700"') + D.circ(4.6, -10.8, 2, '#e2ab82') + '<path d="M2.400 -10.800a2.300 2.300 0 0 1 4.400 -.9l-.2 .5 -3.600 .7z" fill="' + c + '" stroke="' + c + '" stroke-width=".5"/>' + D.rect(4.6, -11.5, 2.5, 1.3, '#14181f', 0.6) + '</g></g>';
  };
  // two skis and a boot sticking out of a drift
  var wipe = function (x, y, c) { return P.at(x, y, 1, '<g class="k-pop"><path d="M-2.600 -1l-3 -8.500M1.600 -1l4 -8" stroke="#14181f" stroke-width="1.100" stroke-linecap="round"/><path d="M-3 -2l-.8 -2.400M2.400 -2l1 -2.200" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/><path d="M-7.500 1q1 -4.600 4.600 -4 2.400 -2.800 5 -.4 4.400 -.8 5.400 4.400z" fill="#ffffff" stroke="#b9d3ea" stroke-width=".5"/></g>'); };
  var cabin = function (x, y, c) { return P.at(x, y, 1, D.line(0, -0.4, 0, 2.4, '#5b6577', 0.5) + D.rect(-3.4, 2.2, 6.8, 5.6, c, 1.3) + D.rect(-2.5, 3.1, 2.2, 2.3, '#d8f0ff', 0.4) + D.rect(0.3, 3.1, 2.2, 2.3, '#d8f0ff', 0.4)); };
  var lodge = function (x, y, s) { return P.house(x, y, s || 0.5, '#c98a52', '#7a3b22', true) + D.path('M' + (x - 7.4 * (s || 0.5)) + ' ' + (y - 8.8 * (s || 0.5)) + 'L' + x + ' ' + (y - 15.8 * (s || 0.5)) + 'L' + (x + 7.4 * (s || 0.5)) + ' ' + (y - 8.8 * (s || 0.5)), 'none', 'stroke="#ffffff" stroke-width="1.100"'); };
  // Gary is built one piece a round. In the end he gets skis, and nobody stops him
  var gary = function (x, y, s, n, ang) {
    var b = function (cx, cy, q) { return D.circ(cx, cy, q, '#ffffff', 'stroke="#7fa6cb" stroke-width=".6"') + D.path('M' + (cx - q * 0.5) + ' ' + (cy + q * 0.6) + 'q' + q * 0.6 + ' ' + q * 0.4 + ' ' + q * 1.2 + ' -' + q * 0.3, 'none', 'stroke="#d3e4f3" stroke-width=".7"'); }, o = '';
    if (n > 3) o += D.path('M-7 .4h12.400q1.600 0 2.200 -1.300', 'none', 'stroke="' + RED + '" stroke-width="1"'); if (n > 0) o += b(0, -3.6, 4); if (n > 1) o += D.path('M-2.600 -9l-4 -2.400M2.600 -9l4.200 -1.800', 'none', 'stroke="#7a4a2a" stroke-width=".7"') + b(0, -9, 3) + D.circ(0.6, -9.8, 0.35, '#14181f') + D.circ(0.7, -8.2, 0.35, '#14181f');
    if (n > 2) o += b(0, -13.4, 2.3) + D.circ(0.2, -14, 0.36, '#14181f') + D.circ(1.6, -14, 0.36, '#14181f') + D.poly([[1, -13.4], [4.2, -12.8], [1, -12.6]], '#ff8a1f') + D.path('M0 -12q.9 .5 1.700 0', 'none', 'stroke="#14181f" stroke-width=".35"'); if (n > 3) o += D.rect(-2.2, -11.6, 4.8, 1.2, RED, 0.6) + D.rect(-1.9, -18.6, 3.8, 3.2, '#14181f', 0.4) + D.rect(-3, -15.8, 6, 0.8, '#14181f', 0.4);
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (ang || 0).toFixed(1) + ') scale(' + s + ')">' + o + '</g>';
  };
  var go = function (X, ms, step, then) { if (fx.calm || !window.requestAnimationFrame) { step(1); if (then) then(); return; } var t0 = 0, f = function (t) { if (!X.stage.el.isConnected) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
  var n0 = 0, neg = function (v) { return String(v).replace('-', '−'); };
  // a chart with a mountain in it. o: x0, y0 (of 0, 0), ux, uy (one unit), nx, lo, hi, every (y numbers), xl, yl (names), night
  var chart = function (o) {
    var id = 'dh' + (n0 += 1), X = function (v) { return o.x0 + v * o.ux; }, Y = function (v) { return o.y0 - v * o.uy; }, lo = o.lo || 0, ink = o.night ? '#cfe0ff' : NAVY, C = { X: X, Y: Y };
    C.ang = function (m) { return -Math.atan2(m * o.uy, o.ux) * 180 / Math.PI; };
    C.clip = function (s) { return '<clipPath id="' + id + '"><rect x="' + X(0) + '" y="' + (Y(o.hi) - 1) + '" width="' + (o.nx * o.ux) + '" height="' + ((o.hi - lo) * o.uy + 1) + '"/></clipPath><g clip-path="url(#' + id + ')">' + s + '</g>'; };
    C.back = function () { var g = P.grad(o.night ? ['#0a1840', '#17306b'] : ['#7cc3f3', '#c4e6fb']); return g.def + D.rect(X(0) - 0.6, Y(o.hi) - 1.6, o.nx * o.ux + 1.2, (o.hi - lo) * o.uy + 2.2, g.url, 1.4); };
    C.grid = function () { var s = '', i, c = o.night ? 'rgba(190,215,255,.17)' : 'rgba(18,48,92,.14)'; for (i = 0; i <= o.nx; i++) s += D.line(X(i), Y(o.hi), X(i), Y(lo), c, 0.3); for (i = lo; i <= o.hi; i++) s += D.line(X(0), Y(i), X(o.nx), Y(i), c, i % (o.every || 1) ? 0.18 : 0.34); return s; };
    // the axes, with a name on each
    C.axes = function () { var s = D.line(X(0), Y(0), X(o.nx), Y(0), ink, 0.7) + D.line(X(0), Y(lo), X(0), Y(o.hi), ink, 0.7), i, z = o.size || 3.4; for (i = 0; i <= o.nx; i++) if (i % (o.xevery || 1) === 0 && (i || !lo)) s += (lo ? D.text(X(i), Y(0) + z + 0.8, i, z, ink, 'middle', o.night ? '#0c1c44' : '#ffffff') : K.txt(X(i), Y(0) + z + 0.8, i, z, ink)); for (i = lo; i <= o.hi; i++) if (i % (o.every || 1) === 0 && i) s += K.txt(X(0) - 1.2, Y(i) + z * 0.35, neg(i), z, ink, 'end'); if (lo) s += K.txt(X(0) - 1.2, Y(0) + z * 0.35, 0, z, ink, 'end'); return s + (o.yl ? K.txt(X(0) + 1, Y(o.hi) - 2.4, '▲ ' + o.yl, z, ink, 'start') : '') + (o.xl ? K.txt(X(o.nx), Y(lo) + 2 * z + 1.4, o.xl + ' ▶', z, ink, 'end') : ''); };
    // everything under y = m x + b is snow, with trees that stand on it. from, to: the part to draw
    C.hill = function (m, b, from, to, more) {
      var f = function (x) { return m * x + b; }, a = from || 0, z = to == null ? o.nx : to, g = P.grad(o.night ? ['#7f9fe0', '#3d5aa6', '#22376f'] : ['#ffffff', '#f3f9ff', '#d3e6f6']), s = g.def, i, t = [0.35, 0.9, 1.45, 2.4, 2.75, 3.6, 4.4, 5.2, 5.6, 6.5, 7.3, 8.6, 9.4];
      for (i = 0; i < t.length; i++) if (t[i] > a + 0.1 && t[i] < z - 0.1 && !(o.bare && o.bare(t[i]))) s += P.pine(X(t[i]), Y(f(t[i])) + 0.5, 0.26 + (i % 3) * 0.07, o.night ? '#1f3f66' : i % 2 ? '#2e8a72' : '#24705f');
      return C.clip('<g ' + (more || '') + '>' + s + D.poly([[X(a), Y(f(a))], [X(z), Y(f(z))], [X(z), Y(lo) + 1], [X(a), Y(lo) + 1]], g.url) + D.line(X(a), Y(f(a)), X(z), Y(f(z)), o.night ? '#dce8ff' : '#7fb0dc', 0.9) + '</g>');
    };
    C.rope = function (m, b, c, w, more) { return C.clip(D.line(X(0), Y(b), X(o.nx), Y(m * o.nx + b), c, w || 1, more)); };
    // where the line leaves the chart: the x values between which it can be skied
    C.span = function (m, b) { var a = 0, z = o.nx, cut = function (lim) { return m ? (lim - b) / m : null; }, p = cut(o.hi), q = cut(lo); [p, q].forEach(function (v) { if (v != null && v > 0 && v < o.nx) { if ((m > 0) === (v === p)) z = Math.min(z, v); else a = Math.max(a, v); } }); return [a, z]; };
    return C;
  };
  var up = function (id, n) { return n > 20 ? [{ tap: id, times: 20 }].concat(up(id, n - 20)) : n > 0 ? [{ tap: id, times: n }] : []; }, walk = function (down, more, by) { by = Math.round(by); return up(by > 0 ? more : down, Math.abs(by)); };
  var keys = function (X, list) { var n = list.length, w = (96 - (n - 1) * 1.6) / n; list.forEach(function (k, i) { X.key(k[0], k[1], 2 + w / 2 + i * (w + 1.6), w, false, k[2], k[3], n > 4 ? 3.6 : 4.1, 107); }); return function (i) { return [2 + w / 2 + i * (w + 1.6) + 2, 114]; }; };
  var chip = function (x, y, t, c, size, anchor) { size = size || 3.8; var w = String(t).length * size * 0.56 + 3.2, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2; return D.rect(x0, y - size * 0.95, w, size * 1.75, c, size * 0.6) + K.txt(x0 + w / 2, y + size * 0.27, t, size, '#ffffff'); };
  var half = function (v) { return typeof v === 'number' && v * 2 % 1 === 0; }, pt = function (p) { return Array.isArray(p) && p.length === 2 && half(p[0]) && half(p[1]); };
  var rule = function (m, b) { return m ? 'y = ' + (m === 1 ? '' : m === -1 ? '−' : neg(m)) + 'x' + (b ? (b > 0 ? ' + ' : ' − ') + Math.abs(b) : '') : 'y = ' + neg(b); }, cash = function (v) { return '$' + (v % 1 ? v.toFixed(2) : v); };

  /* ---------------------------------------------------------------- one machine for each kind of round */
  var M = {};

  // 1. how far up in 1: plant the flag, then read the rope at 1 with a pole
  M.rate = {
    read: function (o, name) { var t = o.to; if (!pt(t) || t[0] < 2 || t[0] > 8 || t[1] < 1 || t[1] > 12 || !half(t[1] / t[0])) bad(name + ' needs `to` [over 2 to 8, up 1 to 12] with a unit rate in halves'); var u = t[1] / t[0], trap = o.trap == null ? t[1] : o.trap; if (!half(trap) || trap === u || trap <= 0 || trap > 12) bad(name + ' needs a `trap` height that is not ' + u); return { to: t, u: u, trap: trap, given: !!o.given, x: o.x || 'seconds', y: o.y || 'm up', q: o.q || 'How far in 1 second?', story: o.story || 'The lift goes ' + t[1] + ' m up in ' + t[0] + ' seconds.' }; },
    data: function (r) { return r.given ? { fx: r.to[0], fy: r.to[1], u: 0, set: true } : { fx: 7, fy: 1, u: 0, set: false }; }, action: 'Run the lift',
    say: function (r) { return r.given ? 'Raise the pole at 1 until it meets the rope.' : 'Plant the flag where the story says.'; }, ask: function (r) { return r.story + ' ' + (r.given ? r.q : 'Plant the flag there.'); },
    win: function (r) { return r.to[1] + ' ÷ ' + r.to[0] + ' = ' + r.u + '. That is ' + r.u + ' up for every 1 over: the slope and the unit rate.'; }, why: function (r) { return r.trap === r.to[1] ? r.trap + ' is how far it gets in ' + r.to[0] + '. The pole stands at 1.' : 'The unit rate is the height of the rope above 1.'; },
    steps: function (r, slip) { return (r.given ? [] : walk('fl', 'fr', r.to[0] - 7).concat(walk('fd', 'fu', r.to[1] - 1))).concat(up('pu', (slip ? r.trap : r.u) * 2)); }, check: function (r, d) { return d.fx > 0 && Math.abs(d.fy / d.fx - r.u) < 1e-9 && d.u === r.u; }, trap: function (r, d) { return d.u === r.trap; }, ready: function (r, d) { return d.set ? d.u > 0 : d.moved; },
    scene: function (X, r, d, st, col) {
      var C = chart({ x0: 13, y0: 89, ux: 10.2, uy: 4.5, nx: 8, hi: 12, every: 2, xl: r.x, yl: r.y, bare: function (x) { return x < 1.6; } }), ride = -1, crash = false, live = function () { return X.started() && !X.won(); }, m = function () { return d.fx ? d.fy / d.fx : 0; };
      // one job at a time: while the flag is loose there is no pole. When it stands where the story says it stays put, and the pole pops out at 1
      var line = function () { return d.set && !r.given ? r.story + ' ' + r.q : X.askFor(); }, land = function () { if (d.set || d.fx !== r.to[0] || d.fy !== r.to[1]) return; d.set = true; d.moved = false; sound('ding'); fx.boom(st, 'dust', C.X(d.fx), C.Y(d.fy), { colors: ['#ffffff', '#d9ebfa'], n: 22 }); fx.boom(st, 'spark', C.X(1), C.Y(0), { colors: [BLUE, '#ffffff'], n: 14 }); };
      var mv = function (key, dv, lo, hi) { return function () { var v = d[key] + dv; if (v < lo || v > hi) { sound('no'); return; } d[key] = v; d.moved = true; crash = false; sound(key === 'u' ? 'tick' : 'pop'); if (key !== 'u') land(); X.say(line()); }; };
      var FK = r.given ? [] : [['fl', 'flag ◀', 'Flag one to the left', mv('fx', -1, 1, 8)], ['fr', 'flag ▶', 'Flag one to the right', mv('fx', 1, 1, 8)], ['fd', 'flag ▼', 'Flag one lower', mv('fy', -1, 0, 12)], ['fu', 'flag ▲', 'Flag one higher', mv('fy', 1, 0, 12)]], PK = [['pd', 'pole ▼', 'Pole half a step lower', mv('u', -0.5, 0, 12)], ['pu', 'pole ▲', 'Pole half a step higher', mv('u', 0.5, 0, 12)]];
      var atF = FK.length ? keys(X, FK) : null, atP = keys(X, PK), row = function (list, on) { list.forEach(function (k) { var sp = st.sprites[k[0]]; if (sp) sp[on ? 'show' : 'hide'](); }); };
      var put = function (fn) { return function (v) { fn(v); d.moved = true; crash = false; sound('tick'); X.say(line()); X.draw(); st.changed(); }; };
      if (!r.given) { var pad = K.touch(st, { x: 14, y: 29, w: 85, h: 64, z: 8, dir: 'h', on: function () { return live() && !d.set; }, at: function () { return [C.X(d.fx) + (d.fx > 6 ? -5 : 5), C.Y(d.fy) + (d.fy > 1 ? 4.4 : -4)]; }, value: function () { return d.fx * 100 + d.fy; }, want: function (x, y) { return Math.max(1, Math.min(8, Math.round((x - 13) / 10.2))) * 100 + Math.max(0, Math.min(12, Math.round((89 - y) / 4.5))); }, set: put(function (v) { d.fx = Math.floor(v / 100); d.fy = v % 100; }) });
        if (pad) pad.addEventListener('pointerup', function () { if (d.set || !live()) return; land(); if (d.set) { X.say(line()); X.draw(); st.changed(); } }); }
      K.touch(st, { x: 14, y: 29, w: 85, h: 64, z: 9, dir: 'v', on: function () { return live() && d.set; }, at: function () { return [C.X(1), C.Y(d.u) + (d.u > 10 ? 5.5 : -5.5)]; }, value: function () { return d.u; }, want: function (x, y) { return Math.max(0, Math.min(12, Math.round((89 - y - 1.5) / 2.25) / 2)); }, set: put(function (v) { d.u = v; }) });
      return {
        draw: function () {
          var s = C.back(), k = m(), i, show = X.teach >= 1 || X.help || X.won(), won = X.won(), z = C.span(k, 0)[1]; row(FK, !d.set); row(PK, d.set); s += C.hill(k, 0) + C.grid() + C.rope(k, 0, RED, 0.9);
          if (won) for (i = 0; i < r.to[0]; i++) if (ride >= i + 1 || ride < 0) s += C.clip(D.path('M' + C.X(i) + ' ' + C.Y(r.u * i) + 'H' + C.X(i + 1) + 'V' + C.Y(r.u * (i + 1)), 'rgba(23,102,214,.16)', 'stroke="' + BLUE + '" stroke-width=".7"'));
          s += C.axes() + lodge(C.X(0) - 1.5, C.Y(0) + 0.6, 0.42);
          // the pole at 1. The 1 on the axis wears its color
          if (d.set) s += '<g' + (d.u ? '' : ' class="k-pop"') + '>' + (show && !won ? D.line(C.X(1), C.Y(d.u), C.X(1), C.Y(12), BLUE, 0.35, 'stroke-dasharray="1 1.4" opacity=".6"') : '') + D.circ(C.X(1), C.Y(0) + 3.1, 2.5, BLUE) + K.txt(C.X(1), C.Y(0) + 4.3, 1, 3.4, '#ffffff') + D.line(C.X(1), C.Y(0), C.X(1), C.Y(d.u), BLUE, 1.5) + D.circ(C.X(1), C.Y(d.u), 1.5, '#ffffff', 'stroke="' + BLUE + '" stroke-width=".9"') + chip(C.X(1) + 3, Math.max(d.fy > 9 && d.fx < 6 ? 47 : 35, Math.min(86, C.Y(d.u) + (d.u > 1 ? 4 : -1))), '1 ' + r.x.replace(/s$/, '') + ': ' + (d.u ? r.y === '$' ? cash(d.u) : d.u + ' ' + r.y.split(' ')[0] : '?'), BLUE, 3.7, 'start') + '</g>';
          if (show && d.fx) s += D.line(C.X(0), C.Y(d.fy), C.X(d.fx), C.Y(d.fy), 'rgba(240,58,46,.55)', 0.4, 'stroke-dasharray="1.4 1.2"') + D.line(C.X(d.fx), C.Y(0), C.X(d.fx), C.Y(d.fy), 'rgba(240,58,46,.55)', 0.4, 'stroke-dasharray="1.4 1.2"');
          s += P.flag(C.X(d.fx) + (d.fx ? 0 : 2), C.Y(d.fy), 0.62, RED) + (d.fx ? D.text(C.X(d.fx) + (d.fx > 5 ? -2 : 7), C.Y(d.fy) - (d.fy > 10 ? -6.6 : 9.4), '(' + d.fx + ', ' + d.fy + ')', 3.8, RED, d.fx > 5 ? 'end' : 'start', '#ffffff') : '');
          if (ride >= 0) s += cabin(C.X(Math.min(ride, z)), C.Y(k * Math.min(ride, z)), col()); if (crash) s += wipe(C.X(1), C.Y(0) - 0.5, col()); return s;
        },
        point: function () { return !d.set ? atF(d.fx !== r.to[0] ? (d.fx < r.to[0] ? 1 : 0) : d.fy < r.to[1] ? 3 : 2) : d.u === r.u ? null : atP(d.u < r.u ? 1 : 0); },
        miss: function () { var at = d.set ? 1 : d.fx; crash = d.set; X.say(!d.set ? (Math.abs(m() - r.u) < 1e-9 ? 'Good rope! Now slide the flag along it, to ' + r.to[0] + ' over.' : 'Go over ' + r.to[0] + ' first, then up ' + r.to[1] + '.') : d.u === r.to[1] ? 'That is after ' + r.to[0] + '. How high is the rope after just 1?' : d.u > r.u ? 'The pole sticks out over the rope. Bonk.' : 'The pole does not reach the rope yet.'); fx.shake(st, 1); fx.boom(st, 'dust', C.X(at), C.Y(d.set ? 0 : d.fy), { colors: ['#ffffff', '#d9ebfa'], n: 18 }); X.later(4600, function () { crash = false; X.say(line()); }); },
        // the key moment, one unit at a time
        show: function (paint, then) { var was = 0, n = r.to[0]; ride = 0; go(X, 330 * n, function (k) { ride = k * n; var i = Math.floor(ride + 1e-6); if (i !== was) { was = i; sound('tick'); if (i <= 4) fx.note(st, C.X(i), C.Y(r.u * i) - 5, '+' + r.u, '#ffffff'); } paint(); }, function () { ride = n; paint(); then({ m: r.u, b: 0, C: C, from: n, to: 0 }); }); }
      };
    }
  };

  // 2. two hills on one scale. The steeper one is faster (or costs more)
  M.race = {
    read: function (o, name) { var side = function (q, t) { if (!q) bad(name + ' needs `' + t + '`'); var p = q.table || q.words, u = q.rule != null ? q.rule : p ? p[1] / p[0] : 0; if (!half(u) || u <= 0 || u > 6 || (p && (p[0] > 4 || p[1] > 12))) bad(name + ': `' + t + '` needs rule: 3, table: [2, 5] or words: [4, 10], with a unit rate in halves up to 6'); return { u: u, p: p, form: q.rule != null ? 'rule' : q.table ? 'table' : 'words', n: q.rule != null ? q.rule : p[1] }; }, a = side(o.a, 'a'), b = side(o.b, 'b'), big = a.u > b.u ? 1 : 2; if (a.u === b.u) bad(name + ': the two rates must differ'); return { a: a, b: b, low: !!o.low, best: o.low ? 3 - big : big, x: o.x || 's', y: o.y || 'm', names: o.names || ['Lift A', 'Lift B'] }; },
    data: function () { return { a: 0, b: 0, pick: 0 }; }, action: 'Race', say: function (r) { return 'Tilt each hill to match its card. Then tap the ' + (r.low ? 'cheaper' : 'faster') + ' card.'; }, ask: function (r) { return r.low ? 'Which one costs less for 1 ' + r.x.replace(/s$/, '') + '? Tilt both, then tap the card.' : 'Which one is faster? Tilt both, then tap its card.'; },
    win: function (r) { var w = r.best === 1 ? r.a : r.b, l = r.best === 1 ? r.b : r.a, q = function (v) { return r.y === '$' ? cash(v) : v + ' ' + r.y; }; return 'For 1 ' + r.x.replace(/s$/, r.x.length > 1 ? '' : 's') + ': ' + q(w.u) + ' against ' + q(l.u) + '. ' + r.names[r.best - 1] + (r.low ? ' is cheaper.' : ' is faster.'); },
    why: function () { return 'Those numbers are for different amounts. Find each one for 1 first, then compare.'; },
    steps: function (r, slip) { return (slip ? up('au', 1) : up('au', r.a.u * 2).concat(up('bu', r.b.u * 2))).concat([{ tap: (slip ? 3 - r.best : r.best) === 1 ? 'cardA' : 'cardB' }]); }, check: function (r, d) { return d.a === r.a.u && d.b === r.b.u && d.pick === r.best; }, trap: function (r, d) { return !!d.pick && d.pick !== r.best; }, ready: function (r, d) { return d.pick > 0; },
    scene: function (X, r, d, st, col) {
      var mk = function (x0) { return chart({ x0: x0, y0: 89, ux: 9.2, uy: 3.4, nx: 4, hi: 12, every: 3, size: 3.3, xl: r.x, yl: r.y, bare: function (x) { return Math.abs(x - 1) < 0.5; } }); }, C = [mk(10), mk(60)], q = [r.a, r.b], run = -1, tip = false;
      var mv = function (key, dv) { return function () { var v = d[key] + dv; if (v < 0 || v > 6) { sound('no'); return; } d[key] = v; d.moved = true; tip = false; sound('tick'); }; }, pick = function (i) { return function () { d.pick = i; d.moved = true; tip = false; sound('ding'); fx.boom(st, 'spark', i === 1 ? 27 : 77, 34, { n: 18 }); }; };
      K.hot(X, 'cardA', 26, 33.6, 46, 16, r.names[0], pick(1)); K.hot(X, 'cardB', 75, 33.6, 46, 16, r.names[1], pick(2));
      var at = keys(X, [['ad', 'A flatter', 'First hill flatter', mv('a', -0.5)], ['au', 'A steeper', 'First hill steeper', mv('a', 0.5)], ['bd', 'B flatter', 'Second hill flatter', mv('b', -0.5)], ['bu', 'B steeper', 'Second hill steeper', mv('b', 0.5)]]);
      ['a', 'b'].forEach(function (key, i) { K.touch(st, { x: i ? 53 : 3, y: 46, w: 45, h: 48, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { var over = Math.min(3, 11.5 / Math.max(0.5, d[key])); return [C[i].X(over), C[i].Y(d[key] * over)]; }, value: function () { return d[key]; }, want: function (x, y) { var over = Math.max(0.8, Math.min(4, (x - (i ? 60 : 10)) / 9.2)); return Math.max(0, Math.min(6, Math.round((89 - y) / 3.4 / over * 2) / 2)); }, set: function (v) { d[key] = v; d.moved = true; tip = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); });
      return {
        draw: function () {
          var s = ''; q.forEach(function (w, i) {
            var c = C[i], cx = i ? 75 : 26, u = i ? d.b : d.a, on = d.pick === i + 1, k = i ? BLUE : RED, z;
            s += D.rect(cx - 23, 25.6, 46, 16, '#ffffff', 2.4, 'stroke="' + (on ? '#e0a100' : k) + '" stroke-width="' + (on ? 1.4 : 0.6) + '"') + K.txt(cx - 20.6, 31.2, r.names[i], 3.6, k, 'start') + (on ? D.pic('🥇', cx + 17, 33.6, 9) : D.circ(cx + 17, 33.6, 3.6, 'none', 'stroke="#c4cfdd" stroke-width=".6" stroke-dasharray="1.2 1"'));
            if (w.form === 'rule') s += K.txt(cx - 4, 38.8, 'y = ' + w.u + 'x', 5.4, NAVY); else if (w.form === 'words') s += K.txt(cx - 20.6, 38.4, r.y === '$' ? w.p[0] + ' ' + r.x + ': ' + cash(w.p[1]) : w.p[1] + ' ' + r.y + ' in ' + w.p[0] + ' ' + r.x, 4.2, NAVY, 'start');
            else s += D.line(cx - 20.6, 36.5, cx + 11, 36.5, '#c4cfdd', 0.3) + K.txt(cx - 20.6, 35.4, r.x, 3.4, '#55647c', 'start') + K.txt(cx - 20.6, 40.2, r.y, 3.4, '#55647c', 'start') + (w.p[0] * 2 <= 4 && w.p[1] * 2 <= 12 ? [w.p[0], w.p[0] * 2] : [w.p[0] / 2, w.p[0]]).map(function (v, j) { return half(v * w.u) ? K.txt(cx - 5 + j * 11, 35.5, v, 3.8, NAVY) + K.txt(cx - 5 + j * 11, 40.4, v * w.u, 3.8, NAVY) : ''; }).join('');
            s += c.back() + c.hill(u, 0) + c.grid() + c.rope(u, 0, k, 0.9) + c.axes();
            if (w.p && (X.teach >= 1 || X.help || X.won())) s += D.circ(c.X(w.p[0]), c.Y(w.p[1]), 1.5, '#ffffff', 'stroke="' + k + '" stroke-width=".9"');
            s += D.line(c.X(1), c.Y(0), c.X(1), c.Y(Math.min(12, u)), k, 1.2) + chip(c.X(1) + 0.6, Math.max(53, c.Y(u) - 5), 'for 1: ' + (r.y === '$' ? cash(u) : u), k, 3.4, 'middle');
            if (run >= 0) { z = Math.min(run, c.span(w.u, 0)[1]); s += cabin(c.X(z), c.Y(w.u * z), k); }
          }); return s;
        },
        point: function () { return d.a !== r.a.u ? at(d.a < r.a.u ? 1 : 0) : d.b !== r.b.u ? at(d.b < r.b.u ? 3 : 2) : d.pick !== r.best ? [r.best === 1 ? 28 : 78, 41] : null; },
        miss: function () { var set = d.a === r.a.u && d.b === r.b.u; X.say(!set ? (d.a !== r.a.u ? r.names[0] : r.names[1]) + ' does not match its card yet. How much for 1?' : r.low ? 'The steeper hill costs more. You want the cheaper one.' : 'Look at both hills. Steeper is faster.'); fx.shake(st, 1); X.later(4800, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { run = 0; go(X, 1700, function (k) { run = k * 4; paint(); }, function () { run = 4; paint(); then(null); }); }
      };
    }
  };

  // 3. the next gate is in fog. Same slope between any two gates, big triangle or small
  M.fog = {
    read: function (o, name) { var g = o.gates; if (!Array.isArray(g) || g.length !== 2 || !g.every(pt) || g[1][1] % 1 || !(o.x % 1 === 0) || o.x <= g[1][0] || o.x > 10) bad(name + ' needs `gates` [[x, y], [x, y]] and the `x` of the next gate, up to 10'); var m = (g[1][1] - g[0][1]) / (g[1][0] - g[0][0]), y = nice(g[1][1] + m * (o.x - g[1][0])); if (y % 1 || y < 0 || y > 7 || !(o.trap % 1 === 0) || o.trap === y || o.trap < 0 || o.trap > 7) bad(name + ': the next gate lands at ' + y + '. It and `trap` must be whole, 0 to 7, and different'); return { g: g, x: o.x, m: m, y: y, trap: o.trap }; },
    data: function (r) { return { y: r.g[1][1] }; }, action: 'Lift the fog', say: function () { return 'One straight run. Slide the foggy gate up or down.'; }, ask: function (r) { return 'The run is one straight line. How high is the gate over ' + r.x + '?'; },
    win: function (r) { var a = r.g[0], b = r.g[1], q = function (u, v) { return neg(nice(v[1] - u[1])) + ' ÷ ' + (v[0] - u[0]); }; return q(a, b) + ' and ' + q(b, [r.x, r.y]) + ' are both ' + neg(nice(r.m)) + '. The slope never changes on a line.'; },
    why: function (r) { return 'The next leg is ' + (r.x - r.g[1][0]) + ' over, not ' + (r.g[1][0] - r.g[0][0]) + '. Same steepness, so the climb grows with it.'; },
    steps: function (r, slip) { return walk('gd', 'gu', (slip ? r.trap : r.y) - r.g[1][1]); }, check: function (r, d) { return d.y === r.y; }, trap: function (r, d) { return d.y === r.trap; },
    scene: function (X, r, d, st, col) {
      var C = chart({ x0: 11, y0: 94, ux: 8.3, uy: 8.3, nx: 10, hi: 7, xl: '', yl: '', bare: function (x) { return x > r.g[0][0] && x < r.g[1][0] || Math.abs(x - r.x) < 0.5; } }), a = r.g[0], b = r.g[1], lift = 0, glide = -1, m2 = function () { return (d.y - b[1]) / (r.x - b[0]); };
      var mv = function (dv) { return function () { var v = d.y + dv; if (v < 0 || v > 7) { sound('no'); return; } d.y = v; d.moved = true; sound('pop'); }; }, at = keys(X, [['gd', 'gate ▼', 'Gate one lower', mv(-1)], ['gu', 'gate ▲', 'Gate one higher', mv(1)]]);
      K.touch(st, { x: 11, y: 33, w: 86, h: 63, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return [C.X(r.x) + 5, C.Y(d.y)]; }, value: function () { return d.y; }, want: function (x, y) { return Math.max(0, Math.min(7, Math.round((94 - y) / 8.3))); }, inc: 'gu', dec: 'gd' });
      var gate = function (p, c) { return D.line(C.X(p[0]) - 1.6, C.Y(p[1]) + 0.6, C.X(p[0]) - 1.6, C.Y(p[1]) - 5.6, c, 0.9) + D.line(C.X(p[0]) + 1.6, C.Y(p[1]) + 0.6, C.X(p[0]) + 1.6, C.Y(p[1]) - 5.6, c, 0.9) + D.rect(C.X(p[0]) - 1.6, C.Y(p[1]) - 5.6, 3.2, 2.6, c, 0.3) + D.circ(C.X(p[0]), C.Y(p[1]), 1, '#ffffff', 'stroke="' + c + '" stroke-width=".7"'); };
      // the step triangle between two gates, with a number on each side
      var step = function (p, q, c, o) { var run = q[0] - p[0], rise = q[1] - p[1], x = C.X(q[0]), y = C.Y(p[1]); return D.poly([[C.X(p[0]), C.Y(p[1])], [x, y], [x, C.Y(q[1])]], c, 'opacity="' + (o || 0.3) + '" stroke="' + c + '" stroke-width=".8"') + D.text((C.X(p[0]) + x) / 2, y + (rise < 0 ? -1.6 : 4.4), run, 4.4, c, 'middle', '#ffffff') + (rise ? D.text(x + 2.8, (y + C.Y(q[1])) / 2 + 1.5, Math.abs(rise), 4.4, c, 'start', '#ffffff') : ''); };
      return {
        draw: function () {
          var s = C.back(), won = X.won(), q = [r.x, d.y], i, show = X.teach >= 1 || X.help || won, base = b[1] - r.m * b[0];
          s += C.hill(r.m, base, 0, won ? 10 : b[0]) + C.grid();
          if (!won || lift < 1) { var o = won ? 1 - lift : 1, fxx = C.X(b[0]) + 3, w = C.X(10) - fxx, puff = [39, 46, 53, 60, 67, 74, 81, 88, 42, 57, 71, 85]; s += '<g opacity="' + o.toFixed(2) + '" transform="translate(' + (lift * 34).toFixed(1) + ' 0)">' + D.rect(fxx, C.Y(7) - 1.4, w + 0.6, 7 * 8.3 + 1.4, '#eaf3fa', 3, 'opacity=".93"'); for (i = 0; i < 12; i++) s += P.cloud(i < 8 ? fxx + 1 + (i % 2) * 4 : fxx + w * (0.3 + (i - 8) * 0.17), puff[i], 0.72 + (i % 3) * 0.2, i % 2 ? '#dfebf5' : '#ffffff', 'opacity=".9"'); s += '</g>'; }
          s += C.axes() + step(a, b, BLUE) + step(b, q, '#e4620a');
          s += C.clip(D.line(C.X(0), C.Y(base), C.X(b[0]), C.Y(b[1]), NAVY, 1) + D.line(C.X(b[0]), C.Y(b[1]), C.X(10), C.Y(b[1] + m2() * (10 - b[0])), NAVY, 0.9, won ? '' : 'stroke-dasharray="2 1.6"'));
          // both legs in words, on a strip over the picture
          var f = function (p, z) { var up = z[1] - p[1], over = z[0] - p[0]; return Math.abs(up) + (up < 0 ? ' down' : ' up') + (show ? ' ÷ ' : ', ') + over + ' over' + (show ? ' = ' + neg(Math.round(up / over * 100) / 100) : ''); }; s += D.rect(3, 25.4, 94, 7.4, '#ffffff', 2.2) + K.txt(26, 30.5, f(a, b), 3.7, BLUE) + D.line(50, 26.6, 50, 31.6, '#c4d6e8', 0.4) + K.txt(74, 30.5, f(b, q), 3.7, '#c04f00');
          s += gate(a, BLUE) + gate(b, BLUE) + gate(q, '#e4620a') + D.line(C.X(r.x), C.Y(0), C.X(r.x), C.Y(d.y), '#e4620a', 0.4, 'stroke-dasharray="1 1"');
          // the small triangle slides up the hill and grows until it covers the big one
          if (glide >= 0) { var k1 = Math.min(1, glide * 2), k2 = Math.max(0, glide * 2 - 1), ox = a[0] + (b[0] - a[0]) * k1, oy = a[1] + (b[1] - a[1]) * k1, z = 1 + ((r.x - b[0]) / (b[0] - a[0]) - 1) * k2; s += D.poly([[C.X(ox), C.Y(oy)], [C.X(ox + (b[0] - a[0]) * z), C.Y(oy)], [C.X(ox + (b[0] - a[0]) * z), C.Y(oy + (b[1] - a[1]) * z)]], BLUE, 'opacity=".55" stroke="#ffffff" stroke-width=".9"'); }
          return s;
        },
        point: function () { return d.y === r.y ? null : at(d.y < r.y ? 1 : 0); },
        miss: function () { var s2 = m2(); X.say(d.y - b[1] === b[1] - a[1] ? 'Same climb, but this leg is longer. The run would bend.' : Math.abs(s2) > Math.abs(r.m) ? 'It gets steeper there. A straight run never does.' : 'It gets flatter there. A straight run never does.'); fx.shake(st, 1); fx.boom(st, 'dust', C.X(b[0]), C.Y(b[1]), { colors: ['#ffffff', '#cfe4f7'], n: 22 }); X.later(4800, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { go(X, 700, function (k) { lift = k; paint(); }, function () { lift = 1; go(X, 1500, function (k) { glide = k; paint(); }, function () { glide = fx.calm ? -1 : 1; paint(); X.sk.after(fx.calm ? 10 : 350, function () { glide = -1; then({ m: r.m, b: b[1] - r.m * b[0], C: C }); }); }); }); }
      };
    }
  };

  // 4. night shift: the groomer drives the rule you dial in
  M.groom = {
    read: function (o, name) { var t = o.trap; if (!half(o.m) || o.m <= 0 || o.m > 5) bad(name + ' needs `m` from 0.5 to 5 in halves'); if (!Array.isArray(o.at) || !o.at.every(function (x) { return x % 1 === 0 && x > 0 && x <= 6 && o.m * x <= 12; })) bad(name + ' needs `at`, the x of each gate, inside the chart'); if (!pt(t) || (t[0] === o.m && t[1] === 0) || t[1] < 0 || t[1] > 6 || t[0] < 0 || t[0] > 5) bad(name + ' needs a `trap` [m, b]'); return { m: o.m, at: o.at, trap: t }; },
    data: function () { return { m: 0, b: 0 }; }, action: 'Drive', say: function () { return 'Turn the two wheels. The groomer drives your rule.'; }, ask: function (r) { return 'Start at (0, 0) and pass ' + r.at.map(function (x) { return '(' + x + ', ' + nice(r.m * x) + ')'; }).join(' and ') + '.'; },
    win: function (r) { return 'Every gate is ' + r.m + ' times as high as it is far. So y = ' + r.m + 'x, and nothing is added.'; }, why: function (r) { return r.trap[1] ? 'Adding ' + r.trap[1] + ' lifts the start off (0, 0). This track starts at 0, so only multiply.' : 'Look at 1 over. How far up is the track there?'; },
    steps: function (r, slip) { return slip ? up('mu', r.trap[0] * 2).concat(up('bu', r.trap[1])) : up('mu', r.m * 2); }, check: function (r, d) { return d.m === r.m && d.b === 0; }, trap: function (r, d) { return d.m === r.trap[0] && d.b === r.trap[1]; },
    scene: function (X, r, d, st, col) {
      var C = chart({ x0: 13, y0: 77, ux: 13.4, uy: 3.6, nx: 6, hi: 12, every: 3, xl: '', yl: 'up', night: true, bare: function (x) { return r.at.some(function (v) { return Math.abs(v - x) < 0.35; }); } }), cat = 0, stuck = false, live = function () { return X.started() && !X.won(); };
      var mv = function (key, dv, hi) { return function () { var v = d[key] + dv; if (v < 0 || v > hi) { sound('no'); return; } d[key] = v; d.moved = true; stuck = false; cat = 0; sound('tick'); }; }, at = keys(X, [['md', 'times ▼', 'Multiply by half less', mv('m', -0.5, 5)], ['mu', 'times ▲', 'Multiply by half more', mv('m', 0.5, 5)], ['bd', 'plus ▼', 'Add one less', mv('b', -1, 6)], ['bu', 'plus ▲', 'Add one more', mv('b', 1, 6)]]);
      K.touch(st, { x: 24, y: 82, w: 30, h: 16, z: 8, dir: 'v', on: live, scrub: { y: ['md', 'mu'] }, per: 3.4, tap: 'mu' }); K.touch(st, { x: 64, y: 82, w: 30, h: 16, z: 8, dir: 'v', on: live, scrub: { y: ['bd', 'bu'] }, per: 3.4, tap: 'bu' });
      var wheel = function (x, v, c, step) { var g = P.grad(['#7c8bb0', '#ffffff', '#ffffff', '#7c8bb0']), id = 'dw' + (n0 += 1); return g.def + '<clipPath id="' + id + '"><rect x="' + (x - 9) + '" y="84.500" width="18" height="12" rx="2"/></clipPath>' + D.rect(x - 9, 84.5, 18, 12, g.url, 2, 'stroke="' + c + '" stroke-width="1"') + '<g clip-path="url(#' + id + ')">' + K.txt(x, 92.8, v, 6.6, NAVY) + K.txt(x, 86.4, nice(v + step), 4, 'rgba(18,48,92,.3)') + (v - step >= 0 ? K.txt(x, 99, nice(v - step), 4, 'rgba(18,48,92,.3)') : '') + '</g>'; };
      return {
        draw: function () {
          var s = D.rect(1, 25.4, 98, 73.4, '#0a1636', 4), i, won = X.won(), show = X.teach >= 1 || X.help || won, y0 = d.m * cat + d.b, ang = C.ang(d.m); for (i = 0; i < 30; i++) s += D.circ(4 + (i * 41) % 93, 28 + (i * 17) % 34, 0.18 + (i % 3) * 0.12, '#ffffff', 'opacity=".7"'); s += P.moon(91, 30, 2.7);
          s += C.back() + C.hill(d.m, d.b) + C.grid() + C.rope(d.m, d.b, '#ffd23f', 1.1) + C.axes();
          if (show) s += C.clip(D.path('M' + C.X(0) + ' ' + C.Y(d.b) + 'H' + C.X(1) + 'V' + C.Y(d.b + d.m), 'rgba(255,210,63,.16)', 'stroke="#ffd23f" stroke-width=".5" stroke-dasharray="1.2 1"')) + (d.m ? D.text(C.X(1) + 1.6, C.Y(d.b + d.m / 2) + 1.4, 'up ' + d.m, 3.4, '#ffd23f', 'start', '#0c1c44') : '');
          r.at.forEach(function (x) { var y = r.m * x, hit = Math.abs(d.m * x + d.b - y) < 1e-9, on = hit && (cat >= x || won), c = on ? '#5ee0a0' : '#ff8a5c'; s += (on ? P.glow(C.X(x), C.Y(y) - 3, 7, '#5ee0a0', 0.8) : '') + D.line(C.X(x) - 1.8, C.Y(y), C.X(x) - 1.8, C.Y(y) - 7, c, 0.9) + D.line(C.X(x) + 1.8, C.Y(y), C.X(x) + 1.8, C.Y(y) - 7, c, 0.9) + D.rect(C.X(x) - 1.8, C.Y(y) - 7, 3.6, 2.6, c, 0.3) + D.circ(C.X(x), C.Y(y), 1.1, '#ffffff', 'stroke="' + c + '" stroke-width=".8"') + D.text(C.X(x) - 3, C.Y(y) - 3.4, '(' + x + ', ' + nice(y) + ')', 3.5, '#ffffff', 'end', '#0c1c44'); });
          s += D.circ(C.X(0), C.Y(0), 1.4, '#5ee0a0', 'stroke="#ffffff" stroke-width=".6"');
          // the snow cat with its lights on
          s += '<g transform="translate(' + C.X(cat).toFixed(2) + ' ' + C.Y(y0).toFixed(2) + ') rotate(' + ang.toFixed(1) + ')"><path d="M5 -4l22 -6v12z" fill="#fff3b0" opacity=".3"/><rect x="-5.500" y="-2.200" width="10.500" height="2.400" rx="1.200" fill="#14181f"/><rect x="-5" y="-5" width="9.400" height="3" rx=".6" fill="' + col() + '"/><rect x="-1" y="-8.400" width="4.600" height="3.800" rx=".7" fill="#d8f0ff" stroke="' + col() + '" stroke-width=".7"/><rect x="5" y="-3" width="1" height="3.400" fill="#ffd23f"/><circle class="k-glow" cx="1.200" cy="-9" r=".7" fill="#ff8a1f"/></g>';
          if (stuck) s += D.text(50, 31.4, 'missed the gates', 4, '#ffb59c', 'middle', '#0a1636');
          s += K.txt(18, 92.8, 'y =', 6.6, '#ffffff') + wheel(38, d.m, '#ffd23f', 0.5) + K.txt(52, 92.8, 'x', 6.6, '#ffffff') + K.txt(62, 92.8, '+', 6.6, '#ffffff') + wheel(78, d.b, '#8fb8ff', 1); return s;
        },
        point: function () { return d.m !== r.m ? at(d.m < r.m ? 1 : 0) : d.b ? at(2) : null; },
        miss: function () { stuck = true; go(X, 900, function (k) { if (!stuck) return; cat = k * Math.min(6, C.span(d.m, d.b)[1]); X.draw(); }); X.say(d.b ? 'It never touches (0, 0). Take the added part away.' : d.m > r.m ? 'Too steep. It drives over the gates.' : 'Too flat. It drives under the gates.'); fx.shake(st, 1); X.later(4800, function () { stuck = false; cat = 0; X.say(X.askFor()); }); },
        show: function (paint, then) { var end = C.span(r.m, 0)[1], was = 0; go(X, 2100, function (k) { cat = k * end; var n = r.at.filter(function (x) { return x <= cat; }).length; if (n !== was) { was = n; sound('ding'); fx.boom(st, 'spark', C.X(r.at[n - 1]), C.Y(r.m * r.at[n - 1]), { n: 16, colors: ['#5ee0a0', '#ffffff'] }); } paint(); }, function () { cat = end; paint(); then(null); }); }
      };
    }
  };

  // 5. where it starts and how it tilts: the hut is b, the tilt is m
  M.hut = {
    read: function (o, name) { var t = o.trap, g = o.give || 'words'; if (!half(o.m) || Math.abs(o.m) > 4 || !o.m || !(o.b % 1 === 0) || o.b < -4 || o.b > 9) bad(name + ' needs `m` from -4 to 4 in halves and whole `b` from -4 to 9'); if (!pt(t) || Math.abs(t[0]) > 4 || t[1] % 1 || t[1] < -4 || t[1] > 9 || (t[0] === o.m && t[1] === o.b)) bad(name + ' needs a `trap` [m, b] on the chart'); if (g === 'gates' && !(Array.isArray(o.at) && o.at.length === 2)) bad(name + ' needs `at`, the x of two gates'); return { m: o.m, b: o.b, give: g, at: o.at || [], trap: t }; },
    data: function () { return { m: 0, b: 0 }; }, action: 'Drop in', say: function () { return 'Slide the hut up the axis. Then tilt the run.'; },
    ask: function (r) { return r.give === 'rule' ? 'Build the run for ' + rule(r.m, r.b) + '.' : r.give === 'gates' ? 'Build one run through both gates. Read its rule.' : 'Start at ' + neg(r.b) + ' on the y-axis. Slope ' + neg(r.m) + '. Build it.'; },
    win: function (r) { return rule(r.m, r.b) + '. The start is ' + neg(r.b) + ', the slope is ' + neg(r.m) + '.'; }, why: function (r) { return 'You swapped them. ' + neg(r.b) + ' is where the run starts. ' + neg(r.m) + ' is the change for every 1 over.'; },
    steps: function (r, slip) { var m = slip ? r.trap[0] : r.m, b = slip ? r.trap[1] : r.b; var h = walk('hd', 'hu', b), t = walk('td', 'tu', m * 2); return r.give === 'gates' ? t.concat(h) : h.concat(t); }, check: function (r, d) { return d.m === r.m && d.b === r.b; }, trap: function (r, d) { return d.m === r.trap[0] && d.b === r.trap[1]; }, ready: function (r, d) { return d.m !== 0; },
    scene: function (X, r, d, st, col) {
      var C = chart({ x0: 15, y0: 77, ux: 13.4, uy: 4.1, nx: 6, lo: -4, hi: 10, every: 2, xl: '', yl: 'y', bare: function (x) { return x < 1.2; } }), live = function () { return X.started() && !X.won(); }, off = false;
      var mv = function (key, dv, lo, hi) { return function () { var v = d[key] + dv; if (v < lo || v > hi) { sound('no'); return; } d[key] = v; d.moved = true; off = false; sound(key === 'b' ? 'pop' : 'tick'); }; }, at = keys(X, [['hd', 'hut ▼', 'Hut one lower', mv('b', -1, -4, 9)], ['hu', 'hut ▲', 'Hut one higher', mv('b', 1, -4, 9)], ['td', 'tilt ▼', 'Tilt down', mv('m', -0.5, -4, 4)], ['tu', 'tilt ▲', 'Tilt up', mv('m', 0.5, -4, 4)]]);
      K.touch(st, { x: 2, y: 31, w: 24, h: 64, z: 9, dir: 'v', on: live, at: function () { return [C.X(0) - 8.6, C.Y(d.b) - 2]; }, value: function () { return d.b; }, want: function (x, y) { return Math.max(-4, Math.min(9, Math.round((77 - y - 2) / 4.1))); }, inc: 'hu', dec: 'hd' });
      K.touch(st, { x: 27, y: 31, w: 71, h: 64, z: 8, dir: 'v', on: live, at: function () { var v = d.b + d.m * 2.5; return [C.X(2.5), C.Y(Math.max(-3.6, Math.min(9.6, v)))]; }, value: function () { return d.m; }, want: function (x, y) { var over = Math.max(1, Math.min(6, (x - 15) / 13.4)); return Math.max(-4, Math.min(4, Math.round(((77 - y) / 4.1 - d.b) / over * 2) / 2)); }, inc: 'tu', dec: 'td' });
      return {
        draw: function () {
          var s = C.back(), won = X.won(), show = X.teach >= 1 || X.help || won, i, c = col(), eq = won || r.give !== 'rule'; s += C.clip(D.rect(C.X(0), C.Y(0), 82, 18, '#8fd0f2') + [0, 1, 2, 3].map(function (k) { return D.path('M' + (18 + k * 20) + ' ' + (82 + k % 2 * 6) + 'q3 -1.200 6 0t6 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".8"'); }).join('')) + C.hill(d.m, d.b) + C.grid() + C.rope(d.m, d.b, off ? '#8a94a6' : c, 1) + C.axes();
          if (r.give === 'gates') r.at.forEach(function (x) { var y = r.m * x + r.b; s += D.line(C.X(x) - 1.7, C.Y(y), C.X(x) - 1.7, C.Y(y) - 7, BLUE, 0.9) + D.line(C.X(x) + 1.7, C.Y(y), C.X(x) + 1.7, C.Y(y) - 7, BLUE, 0.9) + D.rect(C.X(x) - 1.7, C.Y(y) - 7, 3.4, 2.8, BLUE, 0.3) + D.circ(C.X(x), C.Y(y), 1.1, '#ffffff', 'stroke="' + BLUE + '" stroke-width=".8"') + D.text(C.X(x) + 3, C.Y(y) + 3.8, '(' + x + ', ' + nice(y) + ')', 3.5, BLUE, 'start', '#ffffff'); });
          // the step: 1 over, m up or down
          if (d.m && (show || r.give !== 'rule')) s += C.clip(D.path('M' + C.X(0) + ' ' + C.Y(d.b) + 'H' + C.X(1) + 'V' + C.Y(d.b + d.m), 'rgba(23,102,214,.14)', 'stroke="' + BLUE + '" stroke-width=".7"')) + chip(C.X(1) + 1.4, Math.max(33, Math.min(90, C.Y(d.b + d.m / 2))), (d.m > 0 ? 'up ' : 'down ') + Math.abs(d.m), BLUE, 3.4, 'start');
          s += lodge(C.X(0), C.Y(d.b) + 0.5, 0.5) + chip(C.X(0) + 5, C.Y(d.b) + (d.m > 0 && d.b > -3 ? 4.6 : -8), 'start ' + neg(d.b), '#7a3b22', 3.4, 'start');
          s += D.rect(56, 24.6, 41, 8, '#ffffff', 2.2, 'stroke="' + NAVY + '" stroke-width=".4"') + K.txt(76.5, 30.3, eq ? rule(d.m, d.b) : 'y = ?', 5, off ? '#8a94a6' : NAVY); return s;
        },
        point: function () { return d.b !== r.b ? at(d.b < r.b ? 1 : 0) : d.m !== r.m ? at(d.m < r.m ? 3 : 2) : null; },
        miss: function () { off = true; X.say(d.m === r.trap[0] && d.b === r.trap[1] ? 'Hut and tilt are swapped. The hut stands where x is 0.' : d.b !== r.b ? 'The hut is not at the start yet. Look at x = 0.' : 'Good start. Now check the change for every 1 over.'); fx.shake(st, 1); fx.boom(st, 'dust', C.X(3), 70, { colors: ['#ffffff', '#cfe4f7'], n: 22 }); X.later(4800, function () { off = false; X.say(X.askFor()); }); },
        show: function (paint, then) { paint(); fx.boom(st, 'spark', C.X(0), C.Y(r.b), { n: 18, colors: [RED, '#ffffff'] }); X.sk.after(fx.calm ? 10 : 500, function () { then({ m: r.m, b: r.b, C: C }); }); }
      };
    }
  };

  /* ---------------------------------------------------------------- "Let's do one together": the idea from zero, in the numbers of the round */
  var LESSON = {
    rate: function (r) { return ['The flag is ' + r.to[0] + ' over and ' + r.to[1] + ' up. The rope runs straight to it.', 'Share the climb over ' + r.to[0] + ' equal steps: ' + r.to[1] + ' ÷ ' + r.to[0] + ' = ' + r.u + '.', 'So above 1, the rope is ' + r.u + ' high. The pole goes up to there.']; },
    race: function (r) { var one = function (q, n) { return n + ': ' + (q.form === 'rule' ? 'y = ' + q.u + 'x gives ' + q.u + ' for 1.' : q.p[1] + ' ÷ ' + q.p[0] + ' = ' + q.u + ' for 1.'); }; return ['The cards are for different amounts. So ask both: how much for 1?', one(r.a, r.names[0]) + ' ' + one(r.b, r.names[1]), r.low ? 'Less for 1 is cheaper. That is ' + r.names[r.best - 1] + '.' : 'More in 1 is faster. That is ' + r.names[r.best - 1] + '.']; },
    fog: function (r) { var a = r.g[0], b = r.g[1], run = r.x - b[0], dn = r.m < 0, s = Math.abs(nice(r.m)); return ['Between the blue gates: ' + Math.abs(b[1] - a[1]) + (dn ? ' down' : ' up') + ' for ' + (b[0] - a[0]) + ' over. That is ' + s + ' for every 1.', 'A straight run never changes that. The next leg is ' + run + ' over.', run + ' × ' + s + ' = ' + Math.abs(r.y - b[1]) + (dn ? ' down' : ' up') + ', so from ' + b[1] + ' it gets to ' + r.y + '.']; },
    groom: function (r) { var x = r.at[r.at.length - 1], y = nice(r.m * x); return ['The track starts at (0, 0). So nothing is added: + 0.', 'This gate is ' + x + ' over and ' + y + ' up. ' + y + ' ÷ ' + x + ' = ' + r.m + '.', 'Every height is ' + r.m + ' times the distance: y = ' + r.m + 'x.']; },
    hut: function (r) { var n = Math.abs(r.m), w = r.m > 0 ? 'up ' : 'down '; if (r.give === 'gates') { var a = r.at[0], b = r.at[1]; return ['From gate to gate: ' + (b - a) + ' over, ' + nice(n * (b - a)) + (r.m > 0 ? ' up' : ' down') + '. So ' + w + n + ' for every 1.', 'Now walk back from (' + a + ', ' + nice(r.m * a + r.b) + ') to where x is 0.', 'It starts at ' + neg(r.b) + '. The hut goes there.']; } return ['The number that stands alone is the start: ' + neg(r.b) + '. The hut goes there.', 'The number with x is the change for every 1 over: ' + w + n + '.', 'Start at ' + neg(r.b) + ', then ' + w + n + ', ' + w + n + ', ' + w + n + '.']; }
  };

  // "Watch one first!": what the hand does, and what the parts are
  var HOW = {
    rate: function (r) { var n = r.given ? 0 : Math.abs(r.to[0] - 7) + Math.abs(r.to[1] - 1), p = { at: n, say: 'The blue pole stands at 1. Raise it until it meets the rope.' }; return r.given ? ['The rope runs up to the flag.', { at: 1, say: p.say }] : ['The flag goes ' + r.to[0] + ' over and ' + r.to[1] + ' up, like the story.', p]; },
    race: function (r) { return ['Each hill has a card. How much is it for just 1?', { at: r.a.u * 2, say: 'Now the second hill, on the same scale.' }, { at: (r.a.u + r.b.u) * 2, say: r.low ? 'The flatter hill costs less. Tap its card.' : 'The steeper hill is faster. Tap its card.' }]; },
    fog: function () { return ['Look at the step between the two blue gates.', 'Slide the orange gate until its step is just as steep.']; },
    groom: function () { return ['The yellow wheel multiplies. The blue wheel adds.', 'Turn the yellow one until the track runs through the gates.']; },
    hut: function (r) { var t = 'Tilt the run: ' + (r.m > 0 ? 'up ' : 'down ') + Math.abs(r.m) + ' for every 1 over.', h = 'The hut is the start. Slide it to ' + neg(r.b) + '.'; return r.give === 'gates' ? [t, { at: Math.abs(r.m) * 2, say: h }] : [h, { at: Math.abs(r.b), say: t }]; }
  };

  S.shell.add('downhill', function (spec) {
    var of = function (key) { return function (G) { var v = M[G.r.kind][key]; v = typeof v === 'function' ? v(G.r, G) : v; return typeof v === 'string' ? v.replace(/\((\S+), (\S+)\)/g, '($1,\u00a0$2)') : v; }; };
    return K.build('downhill', spec, {
      picks: ['❤️', '🧡', '💛', '💚', '💙', '💜'], pickKey: 'jackets', pickLabel: 'Pick this jacket', lines: ['Pick a race jacket.', 'Tap 3 times to push off.'], intro: 'Pick a race jacket. Push off.', host: '🎿', hostLabel: 'The race coach', emoji: '🎿', done: 'The mountain is yours.', last: 'Last run. No help this time.', askSize: 4, cheerAt: [50, 48],
      like: function (r) { return r.kind + (r.given ? ' given' : ''); },   // the example has the same job as the round: with a flag to plant, or without
      read: function (o, name) { var m = M[o.kind], r; if (!m) bad(name + ' needs a `kind`: ' + Object.keys(M).join(', ')); r = m.read(o, name); r.kind = o.kind; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: function (G) { return LESSON[G.r.kind](G.r); }, how: function (G) { return HOW[G.r.kind](G.r); }, steps: function (G, slip) { return M[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return M[r.kind].check(r, d); }, trap: function (r, d) { return M[r.kind].trap(r, d); }, ready: function (r, d) { var f = M[r.kind].ready; return f ? f(r, d) : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, col = function () { return JACKETS[X.memo.kind] || RED; }, B = K.view(X, 0, 98, 100, 26, 2, true), V = K.view(X, 0, 20, 100, 80, 3, true), pushes = 0, rider = '', A = M[r.kind].scene(X, r, d, st, col), n = X.memo.gary || 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 50, x: 50, y: 58, label: 'The skier', hand: [62, 70], onTap: function (k) { pushes = k; fx.boom(st, 'dust', 38, 76, { n: 16 + k * 10, colors: ['#ffffff', '#d5e8f8'], size: 1.5 }); } });
        var paint = function () { V.set(A.draw() + rider); };
        // a run along y = m x + b, always down the hill. who: the racer, or Gary
        var ski = function (q, who, then) { if (!q) { then(); return; } var z = q.C.span(q.m, q.b), a = q.from != null ? q.from : q.m > 0 ? z[1] : z[0], b = q.to != null ? q.to : q.m > 0 ? z[0] : z[1], dir = b > a ? 1 : -1, was = 0; go(X, who ? 1500 : 1100, function (k) { var e = k * k * (2 - k), x = a + (b - a) * e, px = q.C.X(x), py = q.C.Y(q.m * x + q.b), t = q.C.ang(q.m); rider = who ? gary(px, py - 0.4, 0.8, 5, t) : skier(px, py - 0.4, 0.92, t, col(), dir); if (k - was > 0.07) { was = k; fx.boom(st, 'dust', px, py, { n: 5, colors: ['#ffffff', '#d5e8f8'] }); } paint(); }, function () { if (fx.calm) rider = ''; paint(); then(); }); };
        return {
          draw: function () {
            if (!X.started()) { var g = P.grad(['#ffffff', '#cfe3f5']); V.set(g.def + D.path('M0 60Q40 66 62 80T100 88V100H0Z', g.url, 'stroke="#a9cbe8" stroke-width=".6"') + P.pine(10, 63, 0.9, '#2e8a72') + P.pine(88, 88, 1.1, '#24705f') + P.pine(78, 85, 0.7, '#2e8a72') + skier(38 + pushes * 5, 70 + pushes * 2.6, 2.3, 18, X.step() ? col() : '#8a94a6', 1) + [1, 2, 3].map(function (k) { return k <= pushes ? D.line(8 - k, 40 + k * 7, 24 - k * 2 + pushes * 3, 46 + k * 7, '#ffffff', 1) : ''; }).join('')); }
            else paint();
            B.set(X.started() || X.index ? gary(91, 123.4, 0.62, Math.min(4, n), 0) : '');
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? A.point() : null; },
          miss: function () { A.miss(); },
          win: function () {
            var last = X.index === X.total - 1; n = X.memo.gary = Math.min(5, n + 1); X.say(['Clean run. The crew starts a snowman: Gary.', 'Gary has a middle now. He seems pleased.', 'Gary has a head. He looks at the hill.', 'Gary found skis. Nobody helped him.', 'Oh no. There goes Gary.'][Math.min(4, X.index)]);
            A.show(paint, function (q) { sound('go'); ski(q, null, function () { if (last) ski(q || { m: -0.45, b: 0, C: { span: function () { return [0, 100]; }, X: function (x) { return x; }, Y: function (y) { return 40 - y; }, ang: function () { return 24; } } }, 1, function () { fx.boom(st, 'confetti', 50, 60, { n: 40 }); }); }); });
            if (last) X.sk.after(1500, function () { fx.finale(X, [RED, BLUE, '#ffd23f']); });
          }
        };
      }
    });
  });
})();
