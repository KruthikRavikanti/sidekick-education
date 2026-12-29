/* Sidekick game shell: coldfront. Cold Front, the winter weather desk (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Order (which is lower) and distance from 0 (which is bigger in size) are two different questions. Every round kind keeps them apart in the picture:
     pair: [-7, -3], trap: '>'                 set two thermometers, then the sign. A snowball rolls from the higher one: it only gets through a sign that opens to it.
     front: [-3, -12, 4, -7], trap: [...]      drag the cold front through the cities, coldest first. The ticker writes -12 < -7 < -3 < 4.       trap: the values in the slip's order
     news: [-5, -12], say2: 'warmer'           two cities on air: put number, sign, number on the ticker. Both true ways are fine.
     ring: [-8], trap: -8                      grow a radar ring from the tower at 0 until it reaches the city: |-8| = 8. Two cities: reach the farther one.
     spots: 5                                  |x| = 5: grow the ring and plant a flag on every place that is 5 away. The slip plants only one.
     tags: [-30, -20, 10], as: 'money', ask2: ['high', 'far']     hang two tags: highest or lowest, and farthest from 0 or closest to 0.
   Round keys: the ones above, names (city names), teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), passes (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RED = '#e0313f', BLUE = '#2b6fd6', NAVY = '#17305c';
  var T = K.look('coldfront', { sound: 'bell|-3', fx: 'whoosh', sleek: { light: true, bg: ['#bcd6f6', '#f7dfe0'], acc: RED, acc2: BLUE, pattern: 'none', crew: { style: 'fade', gear: 'glasses', skin: '#8d5a3b', hair: '#1d1a22', top: '#2b6fd6' } }, art: function (p) {
    var y = p.top + 97, T1 = p.T, g = P.grad(['#86b2ea', '#bfd9f7', '#ffe6da', '#ffcbbb']), w = P.grad(['#ffffff', '#e3edfb', '#c9dbf3']), s = g.def + w.def, i;
    s += '<rect width="100" height="' + (y + 2) + '" fill="' + g.url + '"/>' + P.glow(70, y - 30, 44, '#fff3cf', 0.85) + D.circ(70, y - 34, 5, '#fffbe9');
    s += P.mountain(8, y, 66, 47, '#b9c8ea') + P.mountain(94, y, 70, 54, '#aebfe6') + P.mountain(48, y, 62, 32, '#c6d3f0') + P.mountain(24, y, 40, 24, '#a7badf') + P.mountain(76, y, 44, 26, '#a2b6dd');
    s += D.path('M0 ' + (y - 4) + 'q14 -7 30 -2t34 0 36 -3V' + T1 + 'H0Z', '#f0f6ff');
    [[3, 1], [8.6, 0.8], [36, 0.7], [41, 0.9], [60, 0.8], [64.6, 0.6], [92, 0.9], [97, 1.1]].forEach(function (q) { s += P.pine(q[0], y + 1, q[1], '#5d84a6'); });
    [[13, 0.62, '#ffd9b3'], [87, 0.6, '#f9c9c0'], [50.5, 0.6, '#ffe2b8'], [70, 0.52, '#d9e2f7']].forEach(function (q) { s += P.house(q[0], y + 2, q[1], q[2], '#fafdff', true); });
    s += D.path('M0 ' + (y + 1) + 'q20 -5 42 0t58 -1V' + T1 + 'H0Z', w.url); for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, y + 5 + p.rnd() * (T1 - y - 6), 0.2 + p.rnd() * 0.35, '#ffffff'); return s;
  } });
  var calm = fx.calm, move = function (sec, how) { return 'style="transition:transform ' + (calm ? 0 : sec) + 's ' + (how || 'cubic-bezier(.45,.05,.3,1)') + '"'; };
  var put = function (el, x, y, more) { if (el) el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)' + (more || ''); };
  var num = function (v) { return (v < 0 ? '−' : '') + Math.abs(K.nice(v)); }, deg = function (v) { return num(v) + '°'; }, cash = function (v) { return (v < 0 ? '−$' : '$') + Math.abs(v); };
  var tone = function (v) { return v < 0 ? BLUE : v > 0 ? RED : '#6b7a94'; }, SIGN = ['<', '>', '='], sgn = function (a, b) { return a < b ? '<' : a > b ? '>' : '='; }, esc = function (t) { return t === '<' ? '&lt;' : t === '>' ? '&gt;' : t; };
  var NAMES = ['Chillton', 'Mildham', 'Frosby', 'Thawley', 'Brrton'];
  var card = function (x, y, w, h, more) { return D.rect(x, y + 0.6, w, h, 'rgba(23,48,92,.22)', 2.2) + D.rect(x, y, w, h, '#ffffff', 2.2, more || 'stroke="#b8cbe8" stroke-width=".4"'); };
  // the sign: two planks. The wide side faces the greater number
  var funnel = function (x, y, s, k, c) { return P.at(x, y, k || 1, D.circ(0, 0, 8, '#ffffff', 'stroke="' + (c || NAVY) + '" stroke-width=".7"' + (s ? '' : ' stroke-dasharray="1.6 1.4"')) + (s === '<' ? D.path('M4 -4.4L-4 0L4 4.4', 'none', 'stroke="' + (c || NAVY) + '" stroke-width="2.2"') : s === '>' ? D.path('M-4 -4.4L4 0L-4 4.4', 'none', 'stroke="' + (c || NAVY) + '" stroke-width="2.2"') : s === '=' ? D.path('M-4 -2.4H4M-4 2.4H4', 'none', 'stroke="' + (c || NAVY) + '" stroke-width="2.2"') : K.txt(0, 2.6, '?', 7.4, '#8a99b5'))); };
  // the snowman on the desk's front lawn. One part a win: he ends up better dressed than the presenter
  var snowman = function (x, y, n, s) { var g = P.grad(['#ffffff', '#dbe8fa'], 'ball'), o = g.def; if (n < 1) return ''; o += D.oval(0, 0.3, 6, 1, 'rgba(23,48,92,.2)') + D.circ(0, -4.4, 4.8, g.url); if (n > 1) o += D.circ(0, -11, 3.7, g.url) + D.circ(0, -10, 0.5, NAVY) + D.circ(0, -12, 0.5, NAVY); if (n > 2) o += D.circ(0, -16.4, 2.9, g.url) + D.poly([[0.4, -16.6], [4.4, -15.8], [0.4, -15.4]], '#ff8a3c') + (n > 3 ? '' : D.circ(-1, -17.2, 0.45, NAVY) + D.circ(1, -17.2, 0.45, NAVY)); if (n > 3) o += D.path('M-3 -14.2q3 1.6 6 0l.4 1.6q-3.4 1.6 -6.800 0z', RED) + D.rect(-2.6, -18, 2.3, 1.6, NAVY, 0.6) + D.rect(0.2, -18, 2.3, 1.6, NAVY, 0.6) + D.line(-2.6, -17.6, 2.4, -17.6, NAVY, 0.4) + D.line(-3.4, -11.6, -7, -14, '#7a5230', 0.6) + D.line(3.4, -11.6, 7, -14, '#7a5230', 0.6); if (n > 4) o += D.rect(-3.4, -20, 6.8, 1.1, NAVY, 0.4) + D.rect(-2.2, -24, 4.4, 4.2, NAVY, 0.5) + D.rect(-2.2, -21, 4.4, 1, RED); return P.at(x, y, s || 1, o); };
  function end(X, x, y) { if (X.index !== X.total - 1) return; X.sk.after(500, function () { fx.finale(X, [RED, BLUE, '#ffd166', '#ffffff']); fx.weather(X.stage, 'snow', { rate: 3 }); }); }
  // quiet snow of its own, painted under the words so nothing covers them
  var air = function (X) { var o = '<style>@keyframes cfsnow{from{transform:translate(0,-8px)}to{transform:translate(9px,132px)}}</style>', i, F = K.view(X, 0, 0, 100, 124, 1, true); if (calm) return; for (i = 0; i < 30; i++) o += '<g style="animation:cfsnow ' + (8 + (i * 7) % 9) + 's linear -' + ((i * 37) % 17) + 's infinite">' + D.circ((i * 41 + 7) % 100, 0, 0.35 + (i % 4) * 0.16, '#ffffff', 'opacity=".9"') + '</g>'; F.set(o); };
  var men = function (X) { return X.memo.wins; };

  /* ================================================================ two thermometers and a sign; a snowball rolls from the higher one */
  function pair(X) {
    var r = X.r, st = X.stage, d = X.d, HI = 4, LO = -10, U = 60 / 14, Y = function (v) { return 31 + (HI - v) * U; }, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 6, true), cx = [21, 79], key = ['a', 'b'], side = 0, taps = 0, rolled = '';
    Mv.set('<g class="ball" style="opacity:0"><g class="skin">' + D.circ(0, 0.6, 4, 'rgba(23,48,92,.25)') + D.circ(0, 0, 4, '#ffffff', 'stroke="#9db9e2" stroke-width=".7"') + D.path('M-2 -1.6q1.600 -1.400 3 -.6M-1 1.600q1.200 .9 2.400 0', 'none', 'stroke="#b9cfee" stroke-width=".7"') + '</g></g>'); var ball = Mv.sprite.el.querySelector('.ball');
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 40, x: 50, y: 62, label: 'The snowball', hand: [54, 66], onTap: function (n) { taps = n; fx.boom(st, 'smoke', 50, 74, { n: 8 + n * 6, size: 0.7 }); } });
    var bump = function (k, dv) { return function () { var v = d[key[k]] + dv; if (v > HI || v < LO) { sound('no'); return; } d[key[k]] = v; d.moved = true; hide(); sound('tick'); }; }, hide = function () { ball.style.opacity = 0; rolled = ''; };
    var cyc = function () { d.s = SIGN[(SIGN.indexOf(d.s) + 1) % 3]; d.moved = true; hide(); sound('pop'); };
    X.key('aDn', '▼', 10, 15, false, 'Left city one colder', bump(0, -1), 5.4, 112.5, 11); X.key('aUp', '▲', 27, 15, false, 'Left city one warmer', bump(0, 1), 5.4, 112.5, 11);
    X.key('sign', '&lt; &gt; =', 50, 26, true, 'Turn the sign', cyc, 5, 112.5, 11);
    X.key('bDn', '▼', 73, 15, false, 'Right city one colder', bump(1, -1), 5.4, 112.5, 11); X.key('bUp', '▲', 90, 15, false, 'Right city one warmer', bump(1, 1), 5.4, 112.5, 11);
    K.touch(st, { x: 2, y: 26, w: 96, h: 79, z: 9, on: function () { return X.started() && !X.won(); }, start: function (q) { side = q[0] < 36 ? 0 : q[0] > 64 ? 1 : -1; if (side < 0 && Math.hypot(q[0] - 50, q[1] - ((Y(d.a) + Y(d.b)) / 2 - 1)) < 11) { cyc(); X.say(X.askFor()); X.draw(); st.changed(); } }, value: function () { return side < 0 ? 0 : d[key[side]]; }, want: function (x, y) { return side < 0 ? 0 : Math.max(LO, Math.min(HI, Math.round(HI - (y - 31) / U))); }, set: function (v) { d[key[side]] = v; d.moved = true; hide(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    var L = function () { return [28, Y(d.a)]; }, R = function () { return [72, Y(d.b)]; };
    var roll = function () {
      var hi = d.a > d.b ? L() : R(), lo = d.a > d.b ? R() : L(), mid = [50, (hi[1] + lo[1]) / 2], ok = d.s === sgn(d.a, d.b), flat = d.a === d.b;
      ball.style.transition = 'none'; ball.style.opacity = 1; put(ball, hi[0], hi[1] - 5); if (flat) return;
      X.sk.after(60, function () { ball.style.transition = 'transform ' + (calm ? 0 : 0.8) + 's ease-in'; put(ball, ok ? mid[0] : mid[0] + (hi[0] > 50 ? 9 : -9), ok ? mid[1] - 2 : mid[1] + (hi[1] - mid[1]) * 0.4 - 4); });
      X.sk.after(900, function () { if (ok) { ball.style.transition = 'transform ' + (calm ? 0 : 0.7) + 's ease-out'; put(ball, lo[0], lo[1] - 6.6, ' scale(1.75)'); sound('pop'); X.sk.after(700, function () { sound('chop'); fx.boom(st, 'smoke', lo[0], lo[1] - 3, { n: 22, colors: ['#ffffff', '#dcebff'] }); }); } else { rolled = 'bonk'; sound('chop'); fx.boom(st, 'smoke', mid[0] + (hi[0] > 50 ? 9 : -9), mid[1] - 3, { n: 16, size: 0.7 }); fx.shake(st, 0.8); X.draw(); if (calm) { ball.style.opacity = 0; return; } ball.style.transition = 'transform .62s cubic-bezier(.3,-.5,.7,1)'; put(ball, 11, 15.5, ' scale(1.5)'); X.sk.after(620, function () { ball.style.opacity = 0; sound('toot'); fx.boom(st, 'smoke', 11, 15.5, { n: 26, colors: ['#ffffff', '#dcebff'] }); X.host.shake(); }); } });
    };
    air(X);
    return {
      draw: function () {
        var s = snowman(50, 105, men(X), 0.72), i, l = L(), q = R();
        if (!X.started()) { s += P.at(50, 80 - taps * 3, 1.2 + taps * 0.45, D.oval(0, 8, 9, 1.4, 'rgba(23,48,92,.18)') + '<g class="k-bob">' + D.circ(0, 0, 8, '#ffffff', 'stroke="#9db9e2" stroke-width=".6"') + D.circ(-2.6, -2.4, 2, '#e3eefc') + D.path('M1 4q3 -.6 4 -3', 'none', 'stroke="#c5d8f2" stroke-width=".9"') + '</g>'); V.set(s); return; }
        s += D.line(16, Y(0), 84, Y(0), NAVY, 0.5, 'stroke-dasharray="1.6 1.6"') + D.text(50, 29.4, 'warmer', 4, '#a3202c');
        // the snow bridge between the two levels
        s += D.line(l[0], l[1], q[0], q[1], '#8fb0de', 3.6) + D.line(l[0], l[1] - 0.6, q[0], q[1] - 0.6, '#ffffff', 2.4);
        [0, 1].forEach(function (k) {
          var x = cx[k], v = d[key[k]], c = tone(v), goal = r.pair[k], out = k ? 1 : -1;
          s += K.txt(x, 27.4, r.names[k], 4.4, NAVY) + D.rect(x - 4.6, 28.8, 9.2, 70, '#ffffff', 4.6, 'stroke="' + NAVY + '" stroke-width=".7"') + D.rect(x - 2.7, Y(v), 5.4, 100 - Y(v), c, 1.4) + D.circ(x, 99, 7, c, 'stroke="' + NAVY + '" stroke-width=".7"') + K.txt(x, 101, deg(goal), 5.8, '#ffffff');
          for (i = LO; i <= HI; i++) { s += D.line(x + out * 4.6, Y(i), x + out * (i % 2 ? 6 : 7), Y(i), NAVY, i ? 0.35 : 0.9); if (i % 2 === 0) s += D.text(x + out * 8, Y(i) + 1.5, num(i), 4.1, i ? NAVY : RED, k ? 'start' : 'end'); }
          s += D.poly([[x - out * 5.4, Y(v)], [x - out * 8, Y(v) - 2], [x - out * 8, Y(v) + 2]], c);
        });
        s += funnel(50, (l[1] + q[1]) / 2 - 1, d.s, 1, rolled ? RED : NAVY); V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var g = r.pair; return d.a !== g[0] ? [d.a > g[0] ? 10 : 27, 117] : d.b !== g[1] ? [d.b > g[1] ? 73 : 90, 117] : d.s !== r.ans ? [51, 117] : null; },
      miss: function () { var k = d.a !== r.pair[0] ? 0 : d.b !== r.pair[1] ? 1 : -1; if (k < 0) roll(); X.say(k >= 0 ? r.names[k] + ' should read ' + deg(r.pair[k]) + '. Count from 0.' : 'Bonk! It hit the closed side. Then it hit me.'); X.later(5200, function () { hide(); X.say(X.askFor()); }); },
      win: function () { roll(); X.say(sgn(d.a, d.b) === '=' ? 'Level. The snowball stays put.' : 'Straight through the wide side.'); X.sk.after(1500, function () { fx.boom(st, 'star', d.a > d.b ? 72 : 28, Math.max(Y(d.a), Y(d.b)) - 5, { colors: ['#ffffff', '#ffd166', BLUE] }); }); end(X); }
    };
  }

  /* ================================================================ the cold front: a line through the cities, coldest first */
  var SPOTS = { 3: [[22, 42], [77, 50], [38, 82]], 4: [[20, 38], [74, 40], [27, 82], [80, 72]], 5: [[20, 37], [75, 35], [50, 60], [82, 78], [22, 84]], 6: [[20, 36], [73, 34], [46, 56], [80, 64], [21, 78], [62, 90]] };
  var chart = function () { var g = P.grad(['#8dbcec', '#6fa3dc']), s = g.def + D.rect(1, 25, 98, 74, g.url, 3), i; s += '<clipPath id="cfmap"><rect x="1" y="25" width="98" height="74" rx="3"/></clipPath><g clip-path="url(#cfmap)">' + D.path('M-2 40q10 -14 26 -12t28 -5 26 4 26 2v44q-10 6 -8 16t-16 12 -30 2 -30 0 -22 -8z', '#5f94d2') + D.path('M-2 38q10 -14 26 -12t28 -5 26 4 26 2v44q-10 6 -8 15t-16 11 -30 2 -30 0 -22 -8z', '#f3f8ff'); [[33, 44, 0.6], [57, 72, 0.7], [36, 70, 0.5], [90, 48, 0.55]].forEach(function (q) { s += P.mountain(q[0], q[1], 18 * q[2] * 1.6, 13 * q[2] * 1.3, '#a9bde2'); }); [[8, 58], [12, 60], [62, 47], [66, 49], [41, 84], [92, 82]].forEach(function (q) { s += P.pine(q[0], q[1], 0.42, '#6f94b4'); }); for (i = 0; i < 5; i++) s += D.path('M' + (-6 + i * 5) + ' ' + (104 - i * 4) + 'q' + (30 + i * 5) + ' -14 ' + (44 + i * 4) + ' -44t60 -40', 'none', 'stroke="#2b6fd6" stroke-width=".3" opacity=".28"'); return s + '</g>' + D.rect(1, 25, 98, 74, 'none', 3, 'stroke="#ffffff" stroke-width=".9"'); };
  function front(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), n = r.front.length, taps = 0, shown = -1, at = function (i) { return SPOTS[n][i]; };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 40, x: 50, y: 62, label: 'The weather map', hand: [54, 64], onTap: function (k) { taps = k; fx.boom(st, 'smoke', 24 + k * 18, 56, { n: 14 }); } });
    var add = function (i) { if (d.path.indexOf(i) >= 0) { sound('no'); return; } d.path.push(i); d.moved = true; shown = -1; sound('pop'); fx.boom(st, 'ring', at(i)[0], at(i)[1], { colors: [BLUE], size: 0.8 }); };
    r.front.forEach(function (v, i) { K.hot(X, 'city' + i, at(i)[0], at(i)[1], 23, 15, r.names[i] + ', ' + deg(v), function () { add(i); }, 8); });
    X.key('undo', '↩ Undo', 84, 28, false, 'Take the last city off', function () { if (!d.path.length) { sound('no'); return; } d.path.pop(); shown = -1; sound('tick'); }, 4.6, 116, 11);
    K.touch(st, { x: 2, y: 26, w: 96, h: 72, z: 9, on: function () { return X.started() && !X.won(); }, value: function () { return d.path.length ? d.path[d.path.length - 1] : -1; }, want: function (x, y) { var hit = -1; r.front.forEach(function (v, i) { if (Math.abs(at(i)[0] - x) < 12 && Math.abs(at(i)[1] - y) < 8) hit = i; }); return hit < 0 || d.path.indexOf(hit) >= 0 ? this.value() : hit; }, set: function (i) { add(i); X.say(X.askFor()); X.draw(); st.changed(); } });
    air(X);
    return {
      draw: function () {
        var s = chart(), i, a, b, L, k, ux, uy, m, tick = '', x;
        if (!X.started()) { s += P.glow(50, 60, 30, '#ffffff', 0.9) + D.path('M14 74q16 -26 36 -14t36 -20', 'none', 'stroke="' + BLUE + '" stroke-width="2.4" class="k-glow"') + D.pic('🌨', 50, 58, 22 + taps * 5, 'class="k-bob"'); V.set(s); return; }
        d.path.forEach(function (c) { s += P.glow(at(c)[0], at(c)[1], 21, tone(r.front[c]), 0.38); });
        for (i = 1; i < d.path.length; i++) {
          a = at(d.path[i - 1]); b = at(d.path[i]); L = Math.hypot(b[0] - a[0], b[1] - a[1]); ux = (b[0] - a[0]) / L; uy = (b[1] - a[1]) / L; k = shown >= 0 && i === shown ? RED : BLUE;
          s += D.line(a[0], a[1], b[0], b[1], '#ffffff', 3.4) + D.line(a[0], a[1], b[0], b[1], k, 1.7); for (m = 14; m < L - 12; m += 6) { x = [a[0] + ux * m, a[1] + uy * m]; s += D.poly([[x[0], x[1]], [x[0] + ux * 4.4, x[1] + uy * 4.4], [x[0] + ux * 2.2 + uy * 3.6, x[1] + uy * 2.2 - ux * 3.6]], k); }
        }
        r.front.forEach(function (v, j) { var q = at(j), o = d.path.indexOf(j), c = o >= 0 ? tone(v) : '#ffffff'; s += D.rect(q[0] - 11, q[1] - 6.6, 22, 14.2, 'rgba(23,48,92,.25)', 2.6) + D.rect(q[0] - 11, q[1] - 7.2, 22, 14.2, c, 2.6, 'stroke="' + (o >= 0 ? '#ffffff' : NAVY) + '" stroke-width=".7"') + K.txt(q[0], q[1] + 0.2, deg(v), 6.6, o >= 0 ? '#ffffff' : NAVY) + K.txt(q[0], q[1] + 5.2, r.names[j], 3.9, o >= 0 ? '#ffffff' : '#4a5b7c') + (o >= 0 ? D.circ(q[0] + 10.6, q[1] - 7, 3.2, NAVY, 'stroke="#fff" stroke-width=".5"') + K.txt(q[0] + 10.6, q[1] - 5.5, o + 1, 4.2, '#ffffff') : ''); });
        // the ticker writes the sentence the front is making
        for (i = 0; i < n; i++) tick += (i ? ' &lt; ' : '') + (i < d.path.length ? deg(r.front[d.path[i]]) : '▢'); tick = tick.replace(/▢/g, '__');
        s += D.rect(1, 100.6, 98, 9, NAVY, 1.6) + D.rect(1, 100.6, 15, 9, RED, 1.6) + K.txt(8.5, 106.7, 'LIVE', 4.3, '#ffffff') + K.txt(57, 107, tick, n > 4 ? 4.6 : 5.4, '#ffffff') + D.text(4, 117.6, 'coldest first', 4.6, NAVY, 'start') + D.arrow(33, 116, 62, 116, BLUE, 0.9);
        V.set(s);
      },
      point: function () { if (d.path.length >= n) return null; var i, ok = d.path.every(function (v, k) { return v === r.ans[k]; }); if (!ok) return X.teach ? [86, 119] : null; if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; i = at(r.ans[d.path.length]); return [i[0] + 2, i[1] + 4]; },
      miss: function () { var i, j = 0, p = d.path; for (i = 1; i < p.length; i++) if (!j && r.front[p[i - 1]] > r.front[p[i]]) j = i; shown = j; fx.shake(st, 0.8); X.say(j ? deg(r.front[p[j]]) + ' is colder than ' + deg(r.front[p[j - 1]]) + '. It sits lower.' : 'Some city is still waiting for its snow.'); X.later(5200, function () { shown = -1; X.say(X.askFor()); }); },
      win: function () { d.path.forEach(function (c, i) { X.sk.after(200 + i * 300, function () { fx.boom(st, 'smoke', at(c)[0], at(c)[1] - 9, { n: 8, size: 0.7, colors: ['#ffffff', '#dcebff'] }); sound('pop'); fx.punch(st, at(c)[0], at(c)[1], 1.02); }); }); X.say('The front rolls in, coldest to warmest.'); end(X); }
    };
  }

  /* ================================================================ the ticker: number, sign, number, by hand */
  function news(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), bad = false, tile = function (t, isSign, w) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:2.4cqw;background:' + (isSign ? RED : NAVY) + ';color:#fff;border:.5cqw solid #fff;box-shadow:0 .9cqw 1.6cqw rgba(23,48,92,.4);font:700 ' + (isSign ? 7.4 : 6) + 'cqw/1 Lexend,Fredoka,sans-serif">' + esc(t) + '</div>'; };
    if (X.gate) fail('coldfront', 'a `news` round cannot be the first round');
    [0, 1, 2].forEach(function (i) { st.zone({ id: 'slot' + i, x: 18.5 + i * 27, y: 79, w: 25, h: 15, look: 'ghost', label: ['First number', 'Sign', 'Second number'][i], showLabel: false, capacity: 1, swap: true, z: 5 }); });
    r.tiles.forEach(function (t, i) { st.sprite({ id: 'tile' + i, html: tile(t, SIGN.indexOf(t) >= 0), w: 18.4, h: 13, x: 10.6 + i * 19.7, y: 109, z: 12, drag: true, kind: 'tile', label: t, data: { t: t } }); });
    var read = function () { var v = [0, 1, 2].map(function (i) { var z = st.zones['slot' + i].sprites[0]; return z ? z.data.t : ''; }), was = d.line.join(); if (v.join() === was) return; d.line = v; d.moved = v[0] !== '' && v[1] !== '' && v[2] !== ''; bad = false; sound('pop'); X.say(X.askFor()); X.draw(); }; st.on('change', read);
    air(X);
    var town = function (x, k) { var v = r.news[k], c = tone(v), Y = function (t) { return 34 + (r.hi - t) * 32 / (r.hi - r.lo); }, g = P.grad(v < -9 ? ['#27478a', '#7fa6dd'] : v < 0 ? ['#7fb0ea', '#dcebfb'] : ['#ffb38a', '#ffe9cf']), s = g.def + D.rect(x, 26, 45, 46, g.url, 2.6, 'stroke="#ffffff" stroke-width="1"'), i;
      s += D.path('M' + (x + 0.5) + ' 66q12 -5 24 -1t20.500 -1v5.500q0 2 -2 2h-40.500q-2 0 -2 -2z', '#ffffff') + P.house(x + 33, 67, 0.82, '#ffd9b3', v < 0 ? '#fafdff' : '#c9624f', true) + P.pine(x + 41.500, 68, 0.6, '#5d84a6') + D.rect(x + 5, 30, 6, 38, '#ffffff', 3, 'stroke="' + NAVY + '" stroke-width=".6"') + D.rect(x + 6.6, Y(v), 2.8, 67 - Y(v), c, 1.2) + D.circ(x + 8, 67, 3.6, c, 'stroke="' + NAVY + '" stroke-width=".6"');
      s += D.line(x + 11, Y(0), x + 14, Y(0), NAVY, 0.7) + D.text(x + 15, Y(0) + 1.5, '0', 4.2, NAVY, 'start') + D.rect(x + 19, 30, 24.500, 16, 'rgba(255,255,255,.94)', 2) + K.txt(x + 31.2, 37.8, deg(v), 7, c) + K.txt(x + 31.2, 43.4, r.names[k], 4.3, NAVY); if (v < -9) for (i = 0; i < 7; i++) s += D.circ(x + 14 + i * 4.300, 50 + (i * 7) % 13, 0.6, '#ffffff'); return s; };
    return {
      draw: function () { V.set(town(3.5, 0) + town(51.500, 1) + D.rect(1, 76, 98, 21, NAVY, 2.4) + D.rect(1, 76, 15, 21, RED, 2.4) + K.txt(8.5, 85.500, 'ON', 4.6, '#ffffff') + K.txt(8.5, 91, 'AIR', 4.6, '#ffffff') + ['number', 'sign', 'number'].map(function (t, i) { return D.rect(18.5 + i * 27, 79, 25, 15, 'rgba(255,255,255,.13)', 2.4, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.8 1.4"') + (d.line[i] ? '' : K.txt(31 + i * 27, 88, t, 4.4, '#cfe0fb')); }).join('') + (bad ? D.rect(17.5, 78, 81, 17, 'none', 3, 'stroke="' + '#ff8d95' + '" stroke-width="1.2" class="k-glow"') : '')); },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.line.join('') !== '') return null; return [13, 113]; },
      miss: function () { bad = true; var full = d.line.every(function (t) { return t; }); fx.shake(st, 0.8); X.say(d.t2 === 1 ? 'Viewers call in: ' + r.names[r.cold] + ' is the frozen one.' : full ? 'The ticker needs a number, a sign, a number.' : 'Fill all three places.'); X.later(5200, function () { bad = false; X.say(X.askFor()); }); },
      win: function () { fx.flash(st, 'rgba(255,255,255,.8)'); fx.boom(st, 'confetti', 50, 80, { n: 46, colors: [RED, BLUE, '#ffffff', '#ffd166'] }); X.say('That headline is true. On air!'); end(X); }
    };
  }

  /* ================================================================ the radar ring: how far from the tower at 0? */
  function ring(X) {
    var r = X.r, st = X.stage, d = X.d, U = 4.1, cx = 50, cy = 62, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 5, true), taps = 0, folded = false, spots = r.kind === 'spots', XX = function (v) { return cx + v * U; }, sign = K.readout(X, 50, 101.2, 40, 9);
    Mv.set('<g class="wave" ' + move(0.25) + '><circle r="10" fill="rgba(255,209,102,.2)" stroke="#ffd166" stroke-width=".9" vector-effect="non-scaling-stroke" style="stroke-width:3px"/></g>'); var wv = Mv.sprite.el.querySelector('.wave');
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 50, x: 50, y: 62, label: 'The radar', hand: [54, 66], onTap: function (n) { taps = n; fx.boom(st, 'ring', cx, cy, { colors: ['#ffd166'], size: 0.8 + n * 0.7 }); } });
    var bump = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 10) { sound('no'); return; } d.n = v; d.moved = true; folded = false; sound('tick'); }; };
    if (spots) { X.key('flagL', '🚩 left', 14, 25, false, 'Flag on the left', function () { d.L = !d.L; d.moved = true; sound('pop'); }, 4.4, 113.5, 11); X.key('flagR', '🚩 right', 86, 25, false, 'Flag on the right', function () { d.R = !d.R; d.moved = true; sound('pop'); }, 4.4, 113.5, 11); X.key('less', '− 1', 39, 20, false, 'Ring one smaller', bump(-1), 5, 113.5, 11); X.key('more', '+ 1', 61, 20, false, 'Ring one bigger', bump(1), 5, 113.5, 11); }
    else { X.key('less', '− 1', 18, 28, false, 'Ring one smaller', bump(-1), 5, 113.5, 11); X.key('sign', '+ / −', 50, 28, false, 'Change the sign of the reading', function () { d.s = -d.s; d.moved = true; folded = false; sound('pop'); }, 5, 113.5, 11); X.key('more', '+ 1', 82, 28, false, 'Ring one bigger', bump(1), 5, 113.5, 11); }
    K.touch(st, { x: 6, y: 25, w: 88, h: 70, z: 9, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { return Math.min(10, Math.round(Math.hypot(x - cx, y - cy) / U)); }, set: function (v) { d.n = v; d.moved = true; folded = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    air(X);
    return {
      draw: function () {
        var s = '', i, n = d.n, help = X.teach >= 2 || X.help || X.won(), far = r.ans, g = P.grad(['#1b4a86', '#0f2a57', '#0a1c3f'], 'ball'), rx = 36.6;
        s += g.def + D.rect(1, 25, 98, 74, 'rgba(255,255,255,.35)', 3) + D.circ(cx, cy + 1, rx + 1.4, 'rgba(23,48,92,.35)') + D.circ(cx, cy, rx + 1.2, '#dfe9f8') + D.circ(cx, cy, rx, g.url);
        [2.5, 5, 7.5].forEach(function (k) { s += D.circ(cx, cy, k * U * 0.93, 'none', 'stroke="#6fa8e8" stroke-width=".25" opacity=".55"'); });
        s += '<g class="k-spin" style="transform-box:view-box;transform-origin:' + cx + 'px ' + cy + 'px;animation-duration:7s">' + D.path('M' + cx + ' ' + cy + 'L' + (cx + rx) + ' ' + cy + 'A' + rx + ' ' + rx + ' 0 0 0 ' + (cx + rx * 0.8).toFixed(1) + ' ' + (cy - rx * 0.6).toFixed(1) + 'Z', '#7fe4ff', 'opacity=".14"') + '</g>';
        // the road through the tower, one mark for every kilometer
        s += D.rect(cx - 10 * U - 3, cy - 1, 20 * U + 6, 2, '#ffffff', 1) ; for (i = -10; i <= 10; i++) { s += D.line(XX(i), cy - 1.6, XX(i), cy + 1.6, i ? '#ffffff' : '#ffd166', 0.5); if (i % 5 === 0 && i) s += D.circ(XX(i), cy + 6, 3.5, '#0a1c3f', 'opacity=".75"') + K.txt(XX(i), cy + 7.6, num(i), 4.2, '#ffffff'); }
        put(wv, cx, cy, ' scale(' + (X.started() ? (d.s < 0 && folded ? 0.12 : Math.max(0.001, n * U / 10)) : taps * 1.1 + 0.4) + ')');
        s += P.at(cx, cy + 1, 0.72, D.path('M-3 0L0 -13L3 0M-2.200 -4h4.400M-1.400 -8h2.800', 'none', 'stroke="#ffffff" stroke-width="1.1"') + D.circ(0, -13.6, 1.6, RED, 'class="k-glow"')) + D.rect(cx - 4, cy + 3, 8, 6, '#ffd166', 1.6) + K.txt(cx, cy + 7.6, '0', 5, NAVY);
        if (X.started()) {
          (r.ring || []).forEach(function (v, k) { var up = k ? 1 : -1, y = cy + (up < 0 ? -17 : 17), lit = Math.abs(v) <= n; s += D.line(XX(v), cy, XX(v), y, '#ffd166', 0.5) + D.circ(XX(v), cy, 1.9, lit ? '#ffd166' : tone(v), 'stroke="#fff" stroke-width=".6"') + card(XX(v) - 10, y - 6.5, 20, 13, 'stroke="' + (lit ? '#ffd166' : '#ffffff') + '" stroke-width=".9"') + K.txt(XX(v), y - 0.4, num(v), 6, tone(v)) + K.txt(XX(v), y + 4.4, r.names[k], 3.8, NAVY); });
          if (n > 0 && !(folded && d.s < 0)) { var dir = r.ring ? (r.ring[0] < 0 ? -1 : 1) : 1; s += D.arrow(cx, cy - 3.6, XX(n * dir), cy - 3.6, '#ffd166', 0.9) + (spots ? D.arrow(cx, cy - 3.6, XX(-n * dir), cy - 3.6, '#ffd166', 0.9) : ''); }
          if (spots) [-1, 1].forEach(function (m) { if (!(m < 0 ? d.L : d.R)) return; s += '<g class="k-pop">' + P.flag(XX(m * n), cy, 0.95, RED) + D.rect(XX(m * n) - 5.5, cy - 22, 11, 7.4, '#ffffff', 2) + K.txt(XX(m * n), cy - 16.3, num(m * n), 5.6, m < 0 ? BLUE : RED) + '</g>'; });
          if (folded && d.s < 0) s += D.path('M46 58l3 -4 1.500 3 3 -2 -1 4 4 1 -4 2 1 4 -3.500 -2 -2 3 -1 -4 -4 0z', '#ffd166', 'class="k-shake"');
        }
        V.set(s); sign.set(spots ? 'ring: ' + n + ' km' : (r.ring.length > 1 ? 'ring: ' : '|' + num(r.ring[0]) + '| = ') + (d.moved ? (d.s < 0 ? '−' : '') + n : '?') + (r.ring.length > 1 ? ' km' : ''), '', 5.4);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var up = d.n < r.ans; if (d.n !== r.ans) return spots ? [up ? 62 : 40, 118] : [up ? 84 : 20, 118]; if (spots) return !d.L ? [15, 118] : !d.R ? [87, 118] : null; return d.s < 0 ? [51, 118] : null; },
      miss: function () { folded = d.s < 0; if (folded) { fx.boom(st, 'smoke', cx, cy, { n: 16 }); sound('toot'); } else fx.shake(st, 0.7); X.say(folded ? 'A ring −' + d.n + ' km wide? It folded up.' : spots ? (d.n !== r.ans ? 'The ring is not ' + r.ans + ' km out yet.' : 'One flag is lonely. Look on the other side of 0.') : r.ring.length > 1 && d.n < r.ans && d.n > 0 ? 'That reaches one city. The other is farther out.' : d.n < r.ans ? 'The ring stops short of the city.' : 'The ring went past the city.'); X.later(5000, function () { folded = false; X.say(X.askFor()); }); },
      win: function () { [0, 260, 520].forEach(function (ms, i) { X.sk.after(ms, function () { fx.boom(st, 'ring', cx, cy, { colors: ['#ffd166'], size: r.ans * U / 14 * (0.8 + i * 0.2) }); }); }); X.sk.after(500, function () { (r.ring || [r.ans, -r.ans]).forEach(function (v) { fx.boom(st, 'spark', XX(v), cy, { n: 18, colors: ['#ffd166', '#ffffff'] }); }); }); X.say(spots ? 'Two places, same distance.' : 'Signal received.'); end(X); }
    };
  }

  /* ================================================================ two questions about the same three numbers */
  var TAG = { temp: { high: 'Warmest', low: 'Coldest', far: 'Farthest from 0', near: 'Closest to 0' }, money: { high: 'Highest balance', low: 'Lowest balance', far: 'Biggest debt', near: 'Closest to $0' } };
  // an icicle that hangs from the 0 line: its tip is exactly at the number. Lines across it are fifths of the longest one
  var icicle = function (x, z, len, step) {
    var g = P.grad(['#e4f2ff', '#8fc0f5', '#2b6fd6']), s = g.def, y, w, f = function (v) { return v.toFixed(2); };
    s += D.path('M' + (x - 10) + ' ' + z + 'h20C' + f(x + 6.4) + ' ' + f(z + len * 0.2) + ' ' + f(x + 6) + ' ' + f(z + len * 0.5) + ' ' + f(x) + ' ' + f(z + len) + 'C' + f(x - 5) + ' ' + f(z + len * 0.5) + ' ' + f(x - 7) + ' ' + f(z + len * 0.25) + ' ' + f(x - 10) + ' ' + z + 'z', g.url, 'stroke="#ffffff" stroke-width=".7"');
    for (y = step; y < len - 0.6; y += step) { w = 7.4 * (1 - y / len) + 0.8; s += D.line(x - w, z + y, x + w, z + y, 'rgba(255,255,255,.75)', 0.4); }
    return s + D.path('M' + (x - 6.4) + ' ' + (z + 1) + 'q2 ' + f(len * 0.2) + ' 3.800 ' + f(len * 0.42), 'none', 'stroke="#ffffff" stroke-width="1.100" opacity=".85"');
  };
  function tags(X) {
    var r = X.r, st = X.stage, d = X.d, xs = [19, 50, 81], Z = 63.5, max = Math.max.apply(null, r.tags.map(Math.abs)), U = 17.5 / max, V = K.view(X, 0, 0, 100, 124, 2, true), taps = 0, shown = false, f = r.as === 'money' ? cash : deg, W = TAG[r.as];
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 80, h: 44, x: 50, y: 62, label: 'The board', hand: [54, 66], onTap: function (n) { taps = n; fx.boom(st, 'spark', xs[n - 1], 62, { colors: [RED, BLUE], n: 14 }); } });
    var face = function (t, c) { var w = t.split(' '), a = w[0], b = w.slice(1).join(' '); return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.7cqw;padding-left:3.4cqw;border-radius:5.8cqw 1.8cqw 1.8cqw 5.8cqw;background:' + c + ';color:#fff;border:.5cqw solid #fff;box-shadow:0 .9cqw 1.6cqw rgba(23,48,92,.4);font:700 4.3cqw/1 Lexend,Fredoka,sans-serif"><i style="position:absolute;left:1.9cqw;top:50%;width:2.1cqw;height:2.1cqw;margin-top:-1.05cqw;box-sizing:border-box;border-radius:50%;background:#dfeaf8;border:.4cqw solid #fff"></i><span>' + a + '</span>' + (b ? '<span style="font-size:3.9cqw">' + b + '</span>' : '') + '</div>'; };
    var low = r.ask2[0] === 'low', home = function (id) { return (id === 'tagA') !== low ? 32 : 95.4; };   // the tag for the lowest hangs at the bottom
    xs.forEach(function (x, i) { st.zone({ id: 'col' + i, x: x - 14.4, y: 25, w: 28.8, h: 77, look: 'ghost', label: r.names[i], showLabel: false, layout: 'free', z: 5, onDrop: function (sp) { sp.moveTo(x, home(sp.id)); } }); });
    ['A', 'B'].forEach(function (k, j) { X.g(st.sprite({ id: 'tag' + k, html: face(W[r.ask2[j]], j ? BLUE : RED), w: 27, h: 11.6, x: j ? 73 : 27, y: 111, z: 12, drag: true, kind: 'tag', label: W[r.ask2[j]] })); });
    var read = function () { var a = d.A, b = d.B, at = function (id) { var z = st.sprites[id] && st.sprites[id].zone; return z ? +z.slice(3) : -1; }; d.A = at('tagA'); d.B = at('tagB'); if (a === d.A && b === d.B) return; d.moved = d.A >= 0 && d.B >= 0; shown = false; sound('pop'); X.say(X.askFor()); X.draw(); }; st.on('change', read);
    air(X);
    return {
      draw: function () {
        var s = card(1, 25, 98, 77, 'stroke="#ffffff" stroke-width=".9" opacity=".72"') + D.rect(1.6, 25.6, 96.8, Z - 25.6, 'rgba(255,214,196,.55)', 2) + D.rect(1.6, Z, 96.8, 101.4 - Z, 'rgba(160,198,248,.5)', 2), i, live = X.won() || shown, help = X.teach >= 2 || live, tot = r.tags;
        s += snowman(50, 123.500, men(X), 0.62);
        if (live) { s += D.rect(3, Z - max * U, 94, max * U * 2, 'rgba(255,209,102,.18)', 1.4); }
        tot.forEach(function (v, k) {
          var x = xs[k], h = X.started() ? Math.abs(v) * U : 4 + ((taps * 7 + k * 5) % 14), c = tone(v), y = v > 0 ? Z - h : Z, g = P.grad(v > 0 ? ['#ff8d7a', RED] : ['#5b9bf0', '#1f4fa8']);
          if (v < 0 && X.started()) s += icicle(x, Z, h, max * U / 5); else s += g.def + (v > 0 ? P.glow(x, y, 15, '#ffb46b', 0.7) : '') + D.rect(x - 7, y, 14, h, g.url, 1.2, 'stroke="#ffffff" stroke-width=".5"');
          if (v > 0) for (i = 1; i < h / (max * U / 5) + 0.01 && X.started(); i++) if (i * max * U / 5 < h - 0.6) s += D.line(x - 7, Z + (v > 0 ? -1 : 1) * i * max * U / 5, x + 7, Z + (v > 0 ? -1 : 1) * i * max * U / 5, 'rgba(255,255,255,.5)', 0.35);
          if (X.started()) { var end0 = v > 0 ? Z - h : Z + h, cy0 = v > 0 ? end0 - 8.2 : end0 + 0.6; s += D.rect(x - 9.500, cy0, 19, 7.6, '#ffffff', 2.2, 'stroke="' + c + '" stroke-width=".8"') + K.txt(x, cy0 + 5.8, f(v), 5.6, c) + D.text(x, v > 0 ? Z + 5.6 : Z - 2.6, r.names[k], 4.2, NAVY); if (live) s += D.text(x, v > 0 ? Z + 11 : Z - 8, (r.as === 'money' ? '$' : '') + Math.abs(v) + (r.as === 'money' ? '' : '°') + ' from 0', 4, '#7a3d00'); }
        });
        s += D.line(3, Z, 97, Z, NAVY, 0.8) + D.circ(50, Z, 0, NAVY) + D.rect(1.6, Z - 3, 7, 6, NAVY, 1.4) + K.txt(5.1, Z + 1.800, r.as === 'money' ? '$0' : '0°', 3.9, '#ffffff'); V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.A < 0 ? [29, 114] : d.B < 0 ? [75, 114] : null; },
      // a tag hung in another place slides along its bar and shows where that number really sits
      miss: function () { shown = true; fx.shake(st, 0.8); var a = r.tags[d.A], hi = r.ask2[0] === 'high', tg = st.sprites.tagA; if (d.A !== r.ans[0] && d.A >= 0) X.sk.after(500, function () { if (shown && d.A >= 0) { tg.moveTo(xs[d.A], a > 0 ? Math.max(32, Z - a * U - 14.2) : Math.min(95.4, Z - a * U + 14.6)); if (d.B === d.A) st.sprites.tagB.moveTo(xs[d.B], a > 0 ? 95.4 : 32); sound('tick'); } }); X.say(d.A !== r.ans[0] ? (d.A === r.trap[0] ? f(a) + (hi ? ' is the lowest one here. Look how deep it goes.' : ' is close to 0, but others go lower.') : 'Order goes by height. Look who is ' + (hi ? 'on top.' : 'at the bottom.')) : 'Measure from 0, up or down. Which bar is ' + (r.ask2[1] === 'far' ? 'longest?' : 'shortest?')); X.later(5600, function () { shown = false; if (d.A >= 0) tg.moveTo(xs[d.A], home('tagA')); if (d.B >= 0) st.sprites.tagB.moveTo(xs[d.B], home('tagB')); X.say(X.askFor()); }); },
      win: function () { fx.boom(st, 'confetti', xs[d.A], 34, { n: 30, colors: [RED, '#ffffff', '#ffd166'] }); X.sk.after(420, function () { fx.boom(st, 'confetti', xs[d.B], 88, { n: 30, colors: [BLUE, '#ffffff', '#ffd166'] }); sound('ding'); }); X.say('Two questions, two answers.'); end(X); }
    };
  }
  var KIND = { pair: pair, front: front, news: news, ring: ring, spots: ring, tags: tags };

  S.shell.add('coldfront', function (spec) {
    var times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, big = function (l, fn) { var k = 0; l.forEach(function (v, i) { if (fn(v) > fn(l[k])) k = i; }); return k; }, neg = function (v) { return -v; }, abs = Math.abs, nab = function (v) { return -Math.abs(v); };
    // what a finished ticker says: 0 not a sentence about these two cities, 1 it is untrue, 2 it is true
    var truth = function (r, l) { var i = r.tiles.indexOf(l[0]), j = r.tiles.indexOf(l[2]), a = r.vals[i], b = r.vals[j]; if (a == null || b == null || SIGN.indexOf(l[1]) < 0 || r.news.indexOf(a) < 0 || r.news.indexOf(b) < 0 || a === b) return 0; return l[1] === sgn(a, b) ? 2 : 1; };
    return K.build('coldfront', spec, {
      picks: ['❄', '🧣', '🌨', '⛄', '☕', '⛷'], pickKey: 'passes', pickLabel: 'Take this press pass', lines: ['Pick a press pass.', 'Warm up the studio. Tap 3 times.'], intro: 'Pick a press pass. Then warm up the studio.', emoji: '❄', hostLabel: 'The weather presenter', done: 'And that is the weather.', last: 'Last report tonight. No help this time.', askSize: 4.3, cheerAt: [50, 30],
      read: function (o, name) {
        var kind = ['pair', 'front', 'news', 'ring', 'spots', 'tags'].filter(function (k) { return o[k] != null; })[0], ok = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r = { kind: kind, names: o.names || NAMES };
        if (!kind) fail('coldfront', name + ' needs one of pair, front, news, ring, spots, tags');
        if (kind === 'pair') { r.pair = o.pair; if (o.pair.length !== 2 || !o.pair.every(function (v) { return ok(v, -10, 4); }) || SIGN.indexOf(o.trap) < 0 || o.trap === sgn(o.pair[0], o.pair[1])) fail('coldfront', name + ': `pair` is two numbers from -10 to 4 and `trap` the other sign'); r.ans = sgn(o.pair[0], o.pair[1]); r.trap = o.trap; }
        if (kind === 'front') { var ix = o.front.map(function (v, i) { return i; }); r.front = o.front; if (o.front.length < 3 || o.front.length > 6 || !Array.isArray(o.trap) || o.trap.length !== o.front.length) fail('coldfront', name + ': `front` is 3 to 6 different numbers and `trap` the same numbers in another order'); r.ans = ix.slice().sort(function (a, b) { return o.front[a] - o.front[b]; }); r.trap = o.trap.map(function (v) { return o.front.indexOf(v); }); if (r.trap.indexOf(-1) >= 0 || r.trap.join() === r.ans.join()) fail('coldfront', name + ': `trap` must be the same numbers in another order'); }
        if (kind === 'news') { r.news = o.news; r.hi = Math.max(5, o.news[0], o.news[1]); r.lo = Math.min(-15, o.news[0], o.news[1]); r.cold = o.news[0] < o.news[1] ? 0 : 1; r.vals = [o.news[0], null, o.news[1], null, null]; r.tiles = [deg(o.news[0]), '<', deg(o.news[1]), '>', '=']; if (o.news.length !== 2 || o.news[0] === o.news[1]) fail('coldfront', name + ': `news` is two different numbers'); r.ans = [r.tiles[0], sgn(o.news[0], o.news[1]), r.tiles[2]]; r.trap = [r.tiles[0], sgn(o.news[1], o.news[0]), r.tiles[2]]; }
        if (kind === 'ring') { r.ring = o.ring; r.ans = abs(o.ring[big(o.ring, abs)]); r.trap = o.trap; if (!o.ring.every(function (v) { return ok(v, -10, 10) && v; }) || !ok(o.trap, -10, 10) || o.trap === r.ans) fail('coldfront', name + ': `ring` is one or two numbers from -10 to 10 and `trap` another reading'); }
        if (kind === 'spots') { r.ans = o.spots; if (!ok(o.spots, 1, 9)) fail('coldfront', name + ': `spots` is a distance from 1 to 9'); }
        if (kind === 'tags') { r.tags = o.tags; r.as = o.as === 'money' ? 'money' : 'temp'; r.ask2 = o.ask2 || ['high', 'far']; var pickBy = { high: Number, low: neg, far: abs, near: nab }; r.ans = r.ask2.map(function (k) { return big(o.tags, pickBy[k]); }); r.trap = [big(o.tags, r.ask2[0] === 'high' ? abs : nab), r.ans[1]]; if (r.as === 'money' && r.ask2[1] === 'far' && o.tags[r.ans[1]] > 0) fail('coldfront', name + ': in money the number farthest from 0 must be a debt'); if (o.tags.length !== 3 || r.trap[0] === r.ans[0]) fail('coldfront', name + ': `tags` is three numbers where size and order do not agree'); }
        return r;
      },
      data: function (G) { return { pair: { a: 0, b: 0, s: '' }, front: { path: [] }, news: { line: ['', '', ''] }, ring: { n: 0, s: 1 }, spots: { n: 0, s: 1, L: false, R: false }, tags: { A: -1, B: -1 } }[G.r.kind]; },
      say: function (G) { return { pair: 'Drag each thermometer to its number. Then turn the sign.', front: 'Drag the cold front from city to city, coldest first.', news: 'Drag tiles onto the ticker: number, sign, number.', ring: 'Drag the radar ring outward from the tower.', spots: 'Set the ring. Then plant a flag at every fitting place.', tags: 'Drag each tag to a bar.' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return r.kind === 'pair' ? 'Set ' + num(r.pair[0]) + ' and ' + num(r.pair[1]) + '. Which sign lets the snowball through?' : r.kind === 'front' ? 'Which city gets snow first? Go from coldest to warmest.' : r.kind === 'news' ? r.names[r.cold ? 0 : 1] + ' is warmer than ' + r.names[r.cold] + '. Write it on the ticker.' : r.kind === 'ring' ? (r.ring.length > 1 ? 'One signal for both cities. How big must the ring be?' : 'How far must the signal go to reach ' + r.names[0] + '? |' + num(r.ring[0]) + '| = ?') : r.kind === 'spots' ? 'A skier is ' + r.ans + ' km from the tower: |x| = ' + r.ans + '. Flag every place to look.' : 'On air in 5! ' + TAG[r.as][r.ask2[0]] + '? ' + TAG[r.as][r.ask2[1]] + '? Hang both tags.'; },
      action: function (G) { return { pair: 'Roll the snowball', front: 'Send the front', news: 'Go on air', ring: 'Send the signal', spots: 'Send the signal', tags: 'Read the report' }[G.r.kind]; },
      win: function (G) { var r = G.r, f = r.as === 'money' ? cash : deg, a, b; if (r.kind === 'pair') return num(r.pair[0]) + ' ' + r.ans + ' ' + num(r.pair[1]) + '. ' + (r.ans === '=' ? 'Same level.' : num(Math.min(r.pair[0], r.pair[1])) + ' is lower on the line.'); if (r.kind === 'front') return 'Coldest to warmest: ' + r.ans.map(function (i) { return deg(r.front[i]); }).join(' < ') + '.'; if (r.kind === 'news') return r.ans.join(' ') + '. Warmer means higher on the thermometer.'; if (r.kind === 'ring') return r.ring.map(function (v) { return '|' + num(v) + '| = ' + abs(v); }).join(' and ') + '. Distance from 0 is never minus.'; if (r.kind === 'spots') return 'x can be ' + r.ans + ' or −' + r.ans + '. Both are ' + r.ans + ' from 0.'; a = r.tags[r.ans[0]]; b = r.tags[r.ans[1]]; return f(a) + ' is ' + TAG[r.as][r.ask2[0]].toLowerCase() + '. ' + f(b) + ' is ' + (r.ask2[1] === 'far' ? 'farthest from 0.' : 'closest to 0.'); },
      why: function (G) { var r = G.r; return { pair: 'Do not compare the sizes. The number that sits lower on the line is less.', front: 'With minus temperatures, a bigger size means colder.', news: 'The warmer city sits higher. The wide side of the sign faces it.', ring: r.ring && r.ring.length > 1 ? 'Farther does not mean greater. Measure from the tower to each side.' : 'A distance is counted: 1, 2, 3 and so on. It is never minus.', spots: 'You can go ' + r.ans + ' to the right, or ' + r.ans + ' to the left.', tags: 'Order and size are two questions. The longest bar below 0 is the lowest number.' }[r.kind]; },
      how: function (G) {
        var r = G.r; return { pair: r.pair && ['Set ' + r.names[0] + ' to ' + num(r.pair[0]) + ' and ' + r.names[1] + ' to ' + num(r.pair[1]) + '.', { at: abs(r.pair[0]) + abs(r.pair[1]), say: 'Now turn the sign. Its open side faces the higher one.' }], front: ['Start with the coldest city.', 'Then go to the next one up.'], news: ['Drag a number, a sign and a number.'], ring: ['Grow the ring from the tower.', G.r.ring && G.r.ring.length > 1 ? 'Stop when it reaches both cities.' : 'Stop when it touches the city.'], spots: ['Set the size of the ring first.', 'Then flag both sides.'], tags: ['The red tag asks: who is ' + (r.ask2 && r.ask2[0] === 'low' ? 'at the bottom?' : 'on top?'), 'The blue tag asks: how far from 0?'] }[r.kind];
      },
      lesson: function (G) {
        var r = G.r, a, b, f = r.as === 'money' ? cash : deg, lo, hi;
        if (r.kind === 'pair') { a = r.pair[0]; b = r.pair[1]; lo = Math.min(a, b); hi = Math.max(a, b); return ['First set both numbers. Look how high they sit.', num(hi) + ' sits higher than ' + num(lo) + ', so ' + num(hi) + ' is greater.', 'The open side of the sign faces the higher one.']; }
        if (r.kind === 'front') { a = r.ans.map(function (i) { return r.front[i]; }); return ['Think of a thermometer. Colder means lower.', 'The lowest one here is ' + num(a[0]) + ', far under 0.', 'Now climb: ' + a.slice(1).map(num).join(', then ') + '.']; }
        if (r.kind === 'news') { lo = Math.min(r.news[0], r.news[1]); hi = Math.max(r.news[0], r.news[1]); return ['Look at the levels. ' + num(hi) + ' is higher than ' + num(lo) + '.', 'Warmer means greater.', 'Write both numbers. The open side faces ' + num(hi) + '.']; }
        if (r.kind === 'ring') return r.ring.length > 1 ? ['How far is each city from the tower at 0?', num(r.ring[0]) + ' is ' + abs(r.ring[0]) + ' away. ' + num(r.ring[1]) + ' is ' + abs(r.ring[1]) + ' away.', 'The farther one needs a ring of ' + r.ans + '.'] : ['The two bars ask: how far from 0?', 'Count the steps from the tower: 1, 2, 3, up to ' + r.ans + '.', 'A distance never has a minus. It is ' + r.ans + '.'];
        if (r.kind === 'spots') return ['The bars mean: x is ' + r.ans + ' steps from 0.', 'Go ' + r.ans + ' to the right: ' + r.ans + '. Flag it.', 'Go ' + r.ans + ' to the left: −' + r.ans + '. Flag that too.'];
        a = r.tags[r.ans[0]]; b = r.tags[r.ans[1]]; return ['Red tag: who is ' + (r.ask2[0] === 'high' ? 'on top' : 'at the very bottom') + '? That is ' + f(a) + '.', 'Blue tag: measure each bar from 0.', f(b) + ' is ' + abs(b) + ' away from 0. That is the ' + (r.ask2[1] === 'far' ? 'longest' : 'shortest') + ' bar.'];
      },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = G.gate ? [{ wait: 220 }] : [];
        if (r.kind === 'pair') { r.pair.forEach(function (g, k) { out = out.concat(times('ab'[k] + (g > 0 ? 'Up' : 'Dn'), abs(g))); }); return out.concat(times('sign', SIGN.indexOf(v) + 1)); }
        if (r.kind === 'front') return out.concat(v.map(function (i) { return { tap: 'city' + i }; }));
        if (r.kind === 'news') return v.map(function (t, i) { return { drag: 'tile' + r.tiles.indexOf(t), to: 'slot' + i }; });
        if (r.kind === 'ring') return out.concat(times('more', abs(v)), v < 0 ? [{ tap: 'sign' }] : []);
        if (r.kind === 'spots') return times('more', r.ans).concat([{ tap: 'flagR' }], slip ? [] : [{ tap: 'flagL' }]);
        return out.concat([{ drag: 'tagA', to: 'col' + v[0] }, { drag: 'tagB', to: 'col' + v[1] }]);
      },
      check: function (r, d) { return r.kind === 'pair' ? d.a === r.pair[0] && d.b === r.pair[1] && d.s === r.ans : r.kind === 'front' ? d.path.join() === r.ans.join() : r.kind === 'news' ? (d.t2 = truth(r, d.line)) === 2 : r.kind === 'ring' ? d.n * d.s === r.ans : r.kind === 'spots' ? d.n === r.ans && !!d.L && !!d.R : d.A === r.ans[0] && d.B === r.ans[1]; },
      trap: function (r, d) { return r.kind === 'pair' ? d.a === r.pair[0] && d.b === r.pair[1] && d.s === r.trap : r.kind === 'front' ? d.path.join() === r.trap.join() : r.kind === 'news' ? truth(r, d.line) === 1 : r.kind === 'ring' ? d.n * d.s === r.trap : r.kind === 'spots' ? d.n === r.ans && !!d.R !== !!d.L : d.A === r.trap[0] && d.B === r.trap[1]; },
      ready: function (r, d) { return r.kind === 'pair' ? !!d.s : r.kind === 'front' ? d.path.length === r.front.length : d.moved; },
      scene: function (X) { return KIND[X.r.kind](X); }
    });
  });
})();
