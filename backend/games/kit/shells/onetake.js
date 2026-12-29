/* Sidekick game shell: onetake. One Take, a black and white film shot on a hotel wall in the rain (grade 8). It sits on core.js, look.js, pieces.js.
   Two window lifts move up and down at a steady speed, Olive (A, in red) and Basil (B). You set the shot, call Action, and watch the film run once.
     shot: [[2, 1], [-1, 7]]                       A is y = 2x + 1, B is y = -x + 7. Camera on a floor (y), flash at a second (x). The hand-over is only
                                                   on film where both meet: x = 2 AND y = 5.                      trap: the right second, camera left on the ground
     marks: [[3, 1], [4, 2]], as: ['rule', 'table'], t: 2     put both lifts on their starting floors and give the star to the one who starts higher.
                                                   as: rule, table, words, graph.   rows: [null, [1, 2, 3]] gives a table without second 0.     trap: speeds used as starting floors
   Round keys: the ones above, lines (false: the two lines stay hidden until the film has run), teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), props (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RED = '#f0384a', CREAM = '#f6efdd', U = 5.6, GY = 94, GX = 44, V8 = 6.6, LX = [11.5, 27.5];
  var T = K.look('onetake', { sound: 'wood|-4', fx: 'snip', sleek: { bg: ['#0c0d10', '#2b2d34'], acc: RED, acc2: '#c9c3b2', pattern: 'none', crew: { style: 'scarf', gear: 'glasses', skin: '#c68a5e', hair: '#1d1a22', top: '#c9c3b2' } }, art: function (p) {
    var T1 = p.T, y = p.top + 97, g = P.grad(['#0c0d10', '#1b1d23', '#3a3c45', '#54555f']), s = g.def + '<rect width="100" height="' + T1 + '" fill="' + g.url + '"/>', i, x, h;
    s += P.moon(80, p.top + 31, 6).replace(/#fff1c1|#fff6d8/g, '#f1efe6').replace(/#e9d49a/g, '#bdb9ac') + P.glow(80, p.top + 31, 34, '#ffffff', 0.22);
    for (i = 0; i < 12; i++) { x = 38 + i * 5.8; h = 20 + ((i * 47) % 34); s += D.rect(x - 3, y - h, 6, h + 40, '#26282f'); for (var k = 0; k < 6; k++) if ((i * 7 + k * 5) % 4 === 0) s += D.rect(x - 1.6 + (k % 2) * 2, y - h + 3 + k * 4.4, 1, 1.6, '#cfcabb', 0.2, 'opacity=".7"'); }
    s += D.rect(0, y, 100, T1 - y, '#101114') + P.glow(50, y + 4, 50, '#ffffff', 0.12); for (i = 0; i < 9; i++) s += D.oval(p.rnd() * 100, y + 6 + p.rnd() * 22, 4 + p.rnd() * 9, 0.5, '#8f8f98', 'opacity=".25"');
    for (i = 0; i < T1; i += 7) s += D.rect(0.6, i + 1.6, 1.8, 3.4, 'rgba(255,255,255,.13)', 0.5) + D.rect(97.6, i + 1.6, 1.8, 3.4, 'rgba(255,255,255,.13)', 0.5); return s;
  } });
  var calm = fx.calm, Y = function (v) { return GY - v * U; }, TX = function (t) { return GX + t * V8; }, num = function (v) { return (v < 0 ? '−' : '') + Math.abs(K.nice(v)); }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var put = function (el, x, y) { if (el) el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)'; }, NAME = ['Olive', 'Basil'], INKS = [RED, CREAM];
  // y = 2x + 1, the way a grade 8 page writes it
  var rule = function (f) { var m = f[0], b = f[1], a = m === 0 ? '' : (m === 1 ? '' : m === -1 ? '−' : num(m)) + 'x'; return 'y = ' + (a ? a + (b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) : '') : num(b)); };
  var at = function (f, t) { return f[0] * t + f[1]; };
  // a window lift with somebody on it. 0, 0 is the middle of the floor of the lift
  var lift = function (k, prop, mood) {
    var c = INKS[k], coat = k ? '#d9d2bf' : RED, dark = k ? '#8d8775' : '#8f1f2b', s = D.line(-5.6, -4, -5.6, -90, '#8d8f99', 0.25) + D.line(5.6, -4, 5.6, -90, '#8d8f99', 0.25);
    s += D.path(k ? 'M-2.200 0v-5.400q0 -1.800 2.200 -1.800t2.200 1.800v5.400z' : 'M-2.600 0l.9 -5.600q.2 -1.600 1.700 -1.600t1.700 1.600l.9 5.600z', coat) + D.circ(0, -8.6, 1.75, k ? '#c68a5e' : '#f0c3a0') + (k ? D.rect(-2.7, -9.9, 5.4, 0.7, '#3a3b42', 0.3) + D.rect(-1.7, -11.6, 3.4, 1.9, '#3a3b42', 0.5) + D.path('M-.8 -7.900q.8 .5 1.600 0', 'none', 'stroke="#2b1a12" stroke-width=".5"') : D.path('M-1.900 -8.300q-.3 -2.500 1.900 -2.500t1.900 2.500q.5 1.400 -.1 2 -.2 -2.300 -1.800 -2.300t-1.800 2.300q-.6 -.6 -.1 -2z', '#1d1a22')) + D.line(k ? -1.8 : 1.8, -5, k ? -4.2 : 4.2, -5.4, coat, 1) + (prop ? D.pic(prop, k ? -4.6 : 4.6, -6.6, 4) : '');
    return s + D.rect(-6.4, -0.6, 12.8, 1.7, '#4a4c56', 0.5) + D.rect(-6.4, -3.4, 12.8, 0.5, '#8d8f99') + D.line(-6.2, -3.4, -6.2, 0, '#8d8f99', 0.5) + D.line(6.2, -3.4, 6.2, 0, '#8d8f99', 0.5) + D.circ(0, 2.2, 1.9, c) + K.txt(0, 3.3, 'AB'[k], 3, '#14181f');
  };
  // the hotel wall. lit: {floor: [left, right]} windows with a light in them; stars: awards so far
  var hotel = function (wins, spot) {
    var a = P.grad(['#33353e', '#474a55', '#2d2f37'], 'flat'), s = a.def + D.rect(3, Y(10) - 6.6, 33, 11 * U + 9, a.url, 0.8) + D.rect(2, Y(10) - 8, 35, 2, '#5b5e6a', 0.5), v, k, w;
    for (v = 0; v <= 10; v++) { s += D.line(3, Y(v) + 1.1, 36, Y(v) + 1.1, 'rgba(255,255,255,.12)', 0.3); for (k = 0; k < 2; k++) { w = spot && spot[k] === v; s += D.rect(LX[k] - 4.2, Y(v) - 4, 8.4, 4.2, w ? '#fff6d0' : (v * 7 + k * 5) % 6 === 0 ? '#8b8676' : '#1c1d23', 0.4) + (w ? P.glow(LX[k], Y(v) - 2, 10, '#fff6d0', 0.8) : ''); } s += D.text(39.6, Y(v) + 1.2, v, 3.9, CREAM, 'middle'); }
    s += D.rect(18.4, Y(8), 2.2, 32, '#17181c', 0.8, 'stroke="' + RED + '" stroke-width=".35"') + 'HOTEL'.split('').map(function (c, i) { return K.txt(19.5, Y(8) + 5.4 + i * 6, c, 2.900, i < wins || wins > 4 ? '#ff7a86' : '#6b3138'); }).join(''); return s;
  };
  var frame = function (y, on) { var c = on ? '#ffffff' : RED, x = 2.6, w = 33.8, h = 13, t = y - 11.4, k = 3; return D.path('M' + x + ' ' + (t + k) + 'v' + -k + 'h' + k + 'M' + (x + w - k) + ' ' + t + 'h' + k + 'v' + k + 'M' + (x + w) + ' ' + (t + h - k) + 'v' + k + 'h' + -k + 'M' + (x + k) + ' ' + (t + h) + 'h' + -k + 'v' + -k, 'none', 'stroke="' + c + '" stroke-width="1"') + D.rect(x, t, w, h, 'rgba(240,56,74,.10)', 1); };
  var clap = function (n, open) { return '<g transform="translate(50 60)"><g class="k-bob">' + D.rect(-17, -5, 34, 24, '#17181c', 1.6, 'stroke="#ffffff" stroke-width=".6"') + K.txt(0, 5, 'ONE TAKE', 5.2, '#ffffff') + D.line(-14, 8, 14, 8, '#8d8f99', 0.4) + K.txt(0, 14.6, 'take ' + Math.max(1, n), 4.6, '#ffffff') + '<g transform="translate(-17 -6) rotate(' + (open ? -24 : 0) + ')">' + D.rect(0, -5, 34, 5.4, '#ffffff', 0.8) + [0, 1, 2, 3].map(function (i) { return D.poly([[2 + i * 9, -5], [6 + i * 9, -5], [3 + i * 9, 0.4], [-1 + i * 9 + (i ? 0 : 1), 0.4]], '#17181c'); }).join('') + '</g></g></g>'; };
  // rain, painted under the words, so nothing covers them
  var rain = function (X) { if (calm) return; var F = K.view(X, 0, 0, 100, 124, 3, true), o = '<style>@keyframes otrain{to{transform:translate(-9px,140px)}}</style>', i; for (i = 0; i < 26; i++) o += '<g style="animation:otrain ' + (0.9 + (i % 5) * 0.14) + 's linear -' + (i * 0.31).toFixed(2) + 's infinite">' + D.line((i * 37 + 9) % 108, -10, (i * 37 + 9) % 108 - 0.4, -5, 'rgba(235,240,255,.35)', 0.25) + '</g>'; F.set(o); };
  function end(X) { if (X.index !== X.total - 1) return; X.sk.after(2600, function () { fx.finale(X, ['#ffffff', RED, '#ffe9a8']); fx.weather(X.stage, 'confetti', { rate: 1.2, colors: ['#ffffff', RED, '#c9c3b2'] }); }); }

  function scene(X) {
    var r = X.r, st = X.stage, d = X.d, shot = r.kind === 'shot', Bg = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 5, true), Ph = K.view(X, 0, 0, 100, 124, 8, true), taps = 0, ran = false, rolling = 0, FOLK = shot ? r.shot : r.marks, sel = 0;
    Mv.set('<clipPath id="otwall"><rect x="0" y="25" width="100" height="78"/></clipPath><g clip-path="url(#otwall)"><g class="l0"></g><g class="l1"></g></g><g class="now"></g>'); var q = function (c) { return Mv.sprite.el.querySelector(c); }, dress = function (hand) { q('.l0').innerHTML = lift(0, hand ? '' : X.pick()); q('.l1').innerHTML = lift(1, hand ? X.pick() : ''); };
    dress(false);
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 40, x: 50, y: 62, label: 'The clapper board', hand: [56, 66], onTap: function (n) { taps = n; sound('chop'); fx.shake(st, 0.5); } });
    var from = function (k) { return shot ? FOLK[k][1] : d.p[k]; }, home = function () { rolling += 1; [0, 1].forEach(function (k) { var e = q('.l' + k); e.style.transition = 'none'; put(e, LX[k], Y(from(k))); }); q('.now').innerHTML = ''; Ph.set(''); };
    // the film: both lifts move at their own steady speed until second `to`. sec: how long one second of the story takes
    var roll = function (to, then) {
      home(); var mine = rolling, sec = calm ? 0 : 0.62; ran = true; X.draw(); var tr = [0, 1].map(function (k) { return '<line class="t' + k + '" pathLength="1" x1="' + TX(0) + '" y1="' + Y(from(k)) + '" x2="' + TX(to) + '" y2="' + Y(from(k) + FOLK[k][0] * to).toFixed(2) + '" stroke="' + INKS[k] + '" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1" style="transition:stroke-dashoffset ' + sec * to + 's linear"/>'; }).join('');
      if (shot) q('.now').innerHTML = '<clipPath id="otgraph"><rect x="' + GX + '" y="' + (Y(10) - 1) + '" width="54" height="' + (10 * U + 2) + '"/></clipPath><g clip-path="url(#otgraph)">' + tr + '</g>';
      X.sk.after(60, function () { if (mine !== rolling) return; [0, 1].forEach(function (k) { var a = from(k), m = FOLK[k][0], b = clip(a + m * to, 0, 10), t = m ? Math.min(to, Math.abs((b - a) / m)) : 0, e = q('.l' + k), l = q('.t' + k); e.style.transition = 'transform ' + sec * t + 's linear'; put(e, LX[k], Y(b)); if (l) l.style.strokeDashoffset = 0; }); });
      for (var i = 1; i <= to; i++) (function (n) { X.sk.after(60 + sec * n * 1000, function () { if (mine === rolling) sound('tick'); }); })(i);
      X.sk.after(120 + sec * to * 1000, function () { if (mine !== rolling) return; then(); });
    };
    // the picture that comes out of the camera
    var photo = function (good) {
      var y = [0, 1].map(function (k) { return at(FOLK[k], d.t); }), s = '<g class="ph" style="transition:transform ' + (calm ? 0 : 0.7) + 's cubic-bezier(.4,0,.2,1);transform:translate(71px,62px)"><g class="k-pop"><g transform="rotate(-3)">' + D.rect(-21, -20, 42, 42, 'rgba(0,0,0,.45)', 1) + D.rect(-22, -21, 42, 42, '#fbf8ef', 1) + '<clipPath id="otph"><rect x="-19.500" y="-18.500" width="37" height="28"/></clipPath><g clip-path="url(#otph)">' + D.rect(-19.5, -18.5, 37, 28, '#3a3c45') + D.rect(-13, -13, 9, 14, '#23242a', 0.6) + D.rect(3, -13, 9, 14, '#23242a', 0.6), any = false;
      [0, 1].forEach(function (k) { var off = (y[k] - d.c) * U * 1.35; if (Math.abs(y[k] - d.c) < 2.2) { any = true; s += '<g transform="translate(' + (k ? 7 : -8) + ' ' + (6 - off) + ') scale(1.35)">' + lift(k, good ? '' : k ? '' : X.pick()) + '</g>'; } }); if (good) s += D.pic(X.pick(), -0.6, -5, 7) + D.line(-3, 0, -0.6, -3.4, '#ffffff', 0); if (!any) s += D.pic('🐦', 0, 0, 12);
      s += '</g>' + K.txt(-1, 16.6, good ? 'Print it!' : any ? 'only half a story' : 'one pigeon', 4.6, '#17181c') + '</g></g></g>'; Ph.set(s); var mine = rolling; X.sk.after(2300, function () { var e = Ph.sprite.el.querySelector('.ph'); if (e && mine === rolling) e.style.transform = 'translate(' + (d.t > 4 ? 54 : 86) + 'px,49px) scale(.52)'; });   // big first, then it moves aside so the crossing can be seen
    };
    if (shot) {
      var mv = function (k, dv, lo, hi) { return function () { var v = d[k] + dv; if (v < lo || v > hi) { sound('no'); return; } d[k] = v; d.moved = true; if (rolling) home(); sound('tick'); }; };
      X.key('cUp', 'Floor ▲', 13.4, 22, false, 'Camera one floor up', mv('c', 1, 0, 10), 4.5, 112.6, 11.6); X.key('cDn', 'Floor ▼', 37.4, 22, false, 'Camera one floor down', mv('c', -1, 0, 10), 4.5, 112.6, 11.6); X.key('tDn', '◀ Sec', 62.6, 22, false, 'Flash one second earlier', mv('t', -1, 0, 8), 4.5, 112.6, 11.6); X.key('tUp', 'Sec ▶', 86.6, 22, false, 'Flash one second later', mv('t', 1, 0, 8), 4.5, 112.6, 11.6);
      var live = function () { return X.started() && !X.won(); }, setK = function (k) { return function (v) { d[k] = v; d.moved = true; home(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); }; };
      K.touch(st, { x: 1, y: 27, w: 40, h: 70, z: 9, dir: 'v', on: live, at: function () { return [19.5, Y(d.c) - 4.6]; }, value: function () { return d.c; }, want: function (x, y) { return clip(Math.round((GY - y - 3) / U), 0, 10); }, set: setK('c') });
      K.touch(st, { x: 42, y: 60, w: 57, h: 44, z: 9, dir: 'h', on: live, at: function () { return [TX(d.t), 101.6]; }, value: function () { return d.t; }, want: function (x) { return clip(Math.round((x - GX) / V8), 0, 8); }, set: setK('t') });
    } else {
      var up = function (k, dv) { return function () { var v = d.p[k] + dv; if (v < 0 || v > 10) { sound('no'); return; } d.p[k] = v; d.moved = true; ran = false; home(); sound('tick'); }; };
      X.key('aDn', 'A ▼', 10, 17, false, 'Olive one floor down', up(0, -1), 5, 111, 12); X.key('aUp', 'A ▲', 29, 17, false, 'Olive one floor up', up(0, 1), 5, 111, 12); X.key('bDn', 'B ▼', 71, 17, false, 'Basil one floor down', up(1, -1), 5, 111, 12); X.key('bUp', 'B ▲', 90, 17, false, 'Basil one floor up', up(1, 1), 5, 111, 12);
      var starKey = X.key('star', '', 50, 21, true, 'Give the star to the other one', function () { d.star = (d.star + 1) % 3; d.moved = true; ran = false; home(); sound('pop'); }, 4.6, 111, 12);
      K.touch(st, { x: 1, y: 27, w: 39, h: 70, z: 9, dir: 'v', on: function () { return X.started() && !X.won(); }, start: function (p) { sel = p[0] < 19.5 ? 0 : 1; }, at: function () { return [19.5, Y(d.p[sel]) - 3]; }, value: function () { return d.p[sel]; }, want: function (x, y) { return clip(Math.round((GY - y - 2) / U), 0, 10); }, set: function (v) { d.p[sel] = v; d.moved = true; ran = false; home(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    }
    rain(X); home();
    // one page of the script: the same kind of thing said as a rule, a table, words or a graph
    var page = function (k, y) {
      var f = r.marks[k], as = r.as[k], c = INKS[k], help = X.teach >= 2 || X.help || X.won(), s = D.rect(42.5, y, 55.5, 34, '#f6efdd', 1.6) + D.rect(42.5, y, 55.5, 7.4, k ? '#8d8775' : RED, 1.6) + K.txt(45, y + 5.3, 'AB'[k] + '  ' + NAME[k], 4.4, '#ffffff', 'start'), i, rows, gx0, gy0, u;
      if (as === 'rule') { s += K.txt(70, y + 21.6, rule(f), 8.4, '#17181c'); if (help) s += K.txt(70, y + 30, f[1] ? 'x is 0: only the ' + num(f[1]) + ' is left' : 'x is 0: nothing is left', 4, '#a3202c'); }
      if (as === 'words') { r.words[k].forEach(function (t, j) { s += K.txt(45, y + 15 + j * 6.6, t, 4.3, '#17181c', 'start'); }); }
      if (as === 'table') { rows = r.rows[k]; s += K.txt(44.4, y + 13.8, 'second', 4, '#6b6555', 'start') + K.txt(44.4, y + 24, 'floor', 4, '#6b6555', 'start') + D.line(44, y + 17.4, 96, y + 17.4, '#8d8775', 0.4); if (rows[0] > 0 && help) rows = [0].concat(rows); rows.forEach(function (x, j) { var px = 65 + j * (rows.length > 3 ? 9.2 : 11.6), z = x === 0 && help; if (z) s += D.rect(px - 4.6, y + 8.600, 9.2, 19, 'rgba(240,56,74,.2)', 1.4, 'stroke="' + RED + '" stroke-width=".6"'); s += K.txt(px, y + 14.4, x, 5.4, '#17181c') + K.txt(px, y + 24.8, num(at(f, x)), 5.8, z ? '#a3202c' : '#17181c'); }); if (help) s += K.txt(70, y + 32, 'second 0 is the start', 4, '#a3202c'); }
      if (as === 'graph') { gx0 = 52; gy0 = y + 29.6; u = 2.05; for (i = 0; i <= 10; i += 2) s += D.line(gx0, gy0 - i * u, 95, gy0 - i * u, '#cfc6ad', 0.25) + (i % 4 === 0 || i === 10 ? K.txt(gx0 - 1.4, gy0 - i * u + 1.3, i, 3.6, '#6b6555', 'end') : ''); for (i = 1; i <= 4; i++) s += K.txt(gx0 + i * 9.6, gy0 + 3.8, i, 3.6, '#6b6555'); s += D.line(gx0, gy0, 95, gy0, '#17181c', 0.6) + D.line(gx0, gy0 + 0.4, gx0, gy0 - 21, '#17181c', 0.6) + D.line(gx0, gy0 - f[1] * u, gx0 + 4 * 9.6, gy0 - at(f, 4) * u, c === CREAM ? '#5f594a' : c, 1.2); s += K.txt(gx0 + 1.6, gy0 - 19.4, 'floor', 3.6, '#6b6555', 'start') + K.txt(95.6, gy0 - 1.2, 'seconds', 3.6, '#6b6555', 'end'); if (help) s += D.circ(gx0, gy0 - f[1] * u, 1.7, RED, 'stroke="#fff" stroke-width=".5"'); }
      return s;
    };
    return {
      begin: function () { dress(false); home(); },
      picked: function () { dress(false); },
      draw: function () {
        var s = '', i, k, lines = shot && (X.teach >= 1 && r.lines !== false || X.help || X.won()), ok = X.won(), show = X.started(); Mv.sprite.el.style.opacity = show ? 1 : 0;
        if (!show) { Bg.set(D.rect(1.5, 24.6, 97, 78, 'rgba(12,13,16,.55)', 2) + clap(taps, taps % 2 === 0)); return; }
        if (shot) {
          s += hotel(X.memo.wins) + frame(Y(d.c), ok);
          // the shot map: floor going up, seconds going right, level with the wall
          s += D.rect(GX - 1, Y(10) - 4, 55, 10 * U + 8, 'rgba(12,13,16,.72)', 1.6); for (i = 0; i <= 10; i++) s += D.line(GX, Y(i), GX + 8 * V8, Y(i), 'rgba(255,255,255,.14)', 0.25); for (i = 0; i <= 8; i++) s += D.line(TX(i), Y(10), TX(i), Y(0), 'rgba(255,255,255,.14)', 0.25) + D.text(TX(i), 98.6, i, 3.9, CREAM);
          s += D.arrow(GX, Y(0), GX + 8 * V8 + 1.6, Y(0), CREAM, 0.6) + D.arrow(GX, Y(0), GX, Y(10) - 3.4, CREAM, 0.6) + D.text(97.6, 88.8, 'x: seconds', 4, '#b9b5a8', 'end') + D.text(GX + 2, Y(10) - 0.2, 'y: floors', 4, '#b9b5a8', 'start');
          if (lines && !ran) s += '<clipPath id="otg2"><rect x="' + GX + '" y="' + Y(10) + '" width="' + 8 * V8 + '" height="' + 10 * U + '"/></clipPath><g clip-path="url(#otg2)">' + [0, 1].map(function (j) { return D.line(TX(0), Y(at(FOLK[j], 0)), TX(8), Y(at(FOLK[j], 8)), INKS[j], 1.1, 'stroke-dasharray="2 1.6" opacity=".85"'); }).join('') + '</g>';
          s += D.line(37, Y(d.c), TX(d.t), Y(d.c), '#ffd45c', 0.7, 'stroke-dasharray="1.4 1.2"') + D.line(TX(d.t), 96, TX(d.t), Y(d.c), '#ffd45c', 0.7, 'stroke-dasharray="1.4 1.2"') + D.circ(TX(d.t), Y(d.c), 2.2, 'none', 'stroke="#ffd45c" stroke-width="1"');
          [0, 1].forEach(function (j) { var bx = j ? 71 : 42.6; s += D.rect(bx, 25.2, 27.4, 6.8, j ? CREAM : RED, 1.4) + D.circ(bx + 3.2, 28.6, 2.3, j ? '#17181c' : '#ffffff') + K.txt(bx + 3.2, 30, 'AB'[j], 3.8, j ? CREAM : RED) + K.txt(bx + 16.4, 30.1, rule(FOLK[j]), Math.min(3.9, 20 / rule(FOLK[j]).length / 0.56), j ? '#17181c' : '#ffffff'); });
          s += D.rect(9, 100.400, 28, 6, '#17181c', 1.4) + K.txt(23, 104.7, 'floor ' + d.c, 4.4, '#ffd45c') + D.rect(d.t < 4 ? 70 : 40, 100.4, 24, 6, '#17181c', 1.4) + K.txt(d.t < 4 ? 82 : 52, 104.700, 'second ' + d.t, 4.4, '#ffd45c');   // never under the round handle on the axis
        } else {
          s += hotel(X.memo.wins, ran || ok || X.teach >= 2 ? r.spot : null) + page(0, 26) + page(1, 63);
          if (d.star) s += D.pic('⭐', LX[d.star - 1], Y(10) - 6.8, 6.4, 'class="k-pop"'); s += D.rect(3, 98.2, 33, 5.4, '#17181c', 1.4) + K.txt(19.5, 102.2, ran ? 'second ' + r.t : 'second 0', 4.2, '#ffd45c');
          starKey.set({ html: K.tile('⭐ ' + (d.star ? 'to ' + 'AB'[d.star - 1] : 'to ?'), true, 4.6), w: 21, h: 12 });
        }
        Bg.set(s);
      },
      point: function () {
        if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || ran) return null;
        if (shot) return d.t !== r.x ? [d.t < r.x ? 88 : 64, 117] : d.c !== r.y ? [d.c < r.y ? 15 : 39, 117] : null;
        for (var k = 0; k < 2; k++) if (d.p[k] !== r.marks[k][1]) return [(k ? 71 : 10) + (d.p[k] < r.marks[k][1] ? 19 : 0) + 1, 116]; return d.star !== r.star ? [51, 116] : null;
      },
      miss: function () {
        if (shot) {
          var a = at(FOLK[0], d.t), b = at(FOLK[1], d.t), late = d.t > r.x; X.say('Action!');
          roll(d.t, function () { fx.flash(st, '#ffffff'); sound('chop'); photo(false); X.say(d.t === r.x ? 'Right second! They met on floor ' + r.y + '. The camera was on floor ' + d.c + '.' : late ? 'Too late. They passed each other before second ' + d.t + '.' : 'At second ' + d.t + ' they are on floors ' + num(clip(a, 0, 10)) + ' and ' + num(clip(b, 0, 10)) + '.'); });
          X.later(8600, function () { ran = false; home(); X.say(X.askFor()); });
        } else {
          var off = d.p[0] !== r.marks[0][1] ? 0 : d.p[1] !== r.marks[1][1] ? 1 : -1; X.say('Action!');
          roll(r.t, function () { fx.shake(st, 0.6); X.say(off < 0 ? 'Good moves. But who started higher? That one gets the star.' : d.p[off] === Math.abs(r.marks[off][0]) ? NAME[off] + ' misses the light. ' + num(Math.abs(r.marks[off][0])) + ' is the speed, not the start.' : NAME[off] + ' misses the light. Where is second 0?'); });
          X.later(7600, function () { ran = false; home(); X.say(X.askFor()); });
        }
      },
      win: function () {
        var boom = function () { fx.flash(st, '#ffffff'); sound('ding'); };
        if (shot) { X.say('Quiet on set. Action!'); roll(r.x, function () { boom(); dress(true); photo(true); fx.boom(st, 'star', 71, 60, { n: 26, colors: ['#ffffff', RED, '#ffe9a8'] }); X.say('Got it, in one take. Nobody breathe.'); }); }
        else { X.say('Quiet on set. Action!'); roll(r.t, function () { boom(); [0, 1].forEach(function (k) { fx.boom(st, 'spark', LX[k], Y(r.spot[k]) - 3, { n: 22, colors: ['#fff6d0', '#ffffff', INKS[k]] }); }); X.say('Both hit their light. That is a star.'); }); }
        end(X);
      }
    };
  }

  S.shell.add('onetake', function (spec) {
    var times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
    return K.build('onetake', spec, {
      picks: ['🌹', '🍕', '🎻', '🐈', '💼', '🎈'], pickKey: 'props', pickLabel: 'This gets handed over', lines: ['Pick what gets handed over.', 'Clap the board. Tap 3 times.'], intro: 'Pick what gets handed over in the film. Then clap the board.', emoji: '🎬', hostLabel: 'The director', done: 'Cut! The critics are crying.', last: 'Final scene. No help this time.', askSize: 4.2, cheerAt: [50, 30],
      read: function (o, name) {
        var r;
        if (o.shot) {
          var a = o.shot[0], b = o.shot[1], x = (b[1] - a[1]) / (a[0] - b[0]), y = a[0] * x + a[1]; r = { kind: 'shot', shot: o.shot, x: K.nice(x), y: K.nice(y), lines: o.lines };
          if (!whole(r.x, 1, 8) || !whole(r.y, 1, 10) || !whole(a[1], 0, 10) || !whole(b[1], 0, 10)) fail('onetake', name + ': the two lines of `shot` must start on floors 0 to 10 and meet at a whole second (1 to 8) and floor (1 to 10)'); return r;
        }
        if (o.marks) {
          var m = o.marks, as = o.as || ['rule', 'rule']; r = { kind: 'marks', marks: m, as: as, t: o.t || 2, words: o.words || [], rows: [0, 1].map(function (k) { return (o.rows && o.rows[k]) || [0, 1, 2]; }), star: m[0][1] > m[1][1] ? 1 : 2, trap: m.map(function (f) { return Math.abs(f[0]); }) }; r.spot = m.map(function (f) { return at(f, r.t); });
          if (m.length !== 2 || m[0][1] === m[1][1] || !m.every(function (f) { return whole(f[1], 0, 10) && whole(Math.abs(f[0]), 0, 10); }) || !r.spot.every(function (v) { return whole(v, 0, 10); }) || (r.trap[0] === m[0][1] && r.trap[1] === m[1][1]) || as.some(function (k, i) { return k === 'words' && !Array.isArray(r.words[i]); })) fail('onetake', name + ': `marks` is two [speed, start] with different starts, on floors 0 to 10 at second `t`'); return r;
        }
        return fail('onetake', name + ' needs `shot` or `marks`');
      },
      data: function (G) { return G.r.kind === 'shot' ? { c: 0, t: 0 } : { p: [0, 0], star: 0 }; },
      say: function (G) { return G.r.kind === 'shot' ? 'Set the camera floor and the flash second. Then call Action and watch.' : 'Drag both lifts to where they start. Give the star to the one who starts higher.'; },
      how: function (G) { return G.r.kind === 'shot' ? ['The two lines show where the lifts will be. Set the flash to the second they cross.', { at: G.r.x, say: 'Now lift the camera to the floor where they cross.' }] : ['Read each page: where is the lift at second 0? Drag it there.', 'The star goes to the one who starts higher.']; },
      ask: function (G) { return G.r.kind === 'shot' ? 'Olive hands it to Basil as the lifts pass. When, and on which floor?' : 'Places, please! On which floor does each one start?'; },
      action: 'Action!',
      win: function (G) { var r = G.r; return r.kind === 'shot' ? 'x = ' + r.x + ' and y = ' + r.y + '. Only there are both rules true.' : 'Olive starts on ' + r.marks[0][1] + ', Basil on ' + r.marks[1][1] + '. ' + NAME[r.star - 1] + ' starts higher.'; },
      why: function (G) { return G.r.kind === 'shot' ? 'A meeting needs a time and a place. The crossing point gives both, x and y.' : 'The start is the value at x = 0. The number next to x is the speed.'; },
      lesson: function (G) {
        var r = G.r, a, b; if (r.kind === 'shot') { a = r.shot[0]; b = r.shot[1]; return ['Each rule tells one lift where to be.', 'At second ' + r.x + ', A is on ' + num(at(a, r.x)) + ' and B is on ' + num(at(b, r.x)) + '. The same floor!', { at: r.x, say: 'So we need both: second ' + r.x + ' and floor ' + r.y + '.' }]; }
        a = r.marks[0]; b = r.marks[1]; return ['The start is second 0, before anything moves.', 'Olive: put 0 in for x. That leaves ' + a[1] + '.', { at: a[1], say: 'Basil is on ' + b[1] + ' at second 0. ' + NAME[r.star - 1] + ' is higher and gets the star.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = G.gate ? [{ wait: 220 }] : [], v; if (r.kind === 'shot') return out.concat(times('tUp', r.x), slip ? [] : times('cUp', r.y));
        v = slip ? r.trap : [r.marks[0][1], r.marks[1][1]]; return out.concat(times('aUp', v[0]), times('bUp', v[1]), times('star', slip && v[0] !== v[1] ? (v[0] > v[1] ? 1 : 2) : r.star));
      },
      check: function (r, d) { return r.kind === 'shot' ? d.t === r.x && d.c === r.y : d.p[0] === r.marks[0][1] && d.p[1] === r.marks[1][1] && d.star === r.star; },
      trap: function (r, d) { return r.kind === 'shot' ? d.t === r.x && d.c !== r.y : d.p[0] === r.trap[0] && d.p[1] === r.trap[1]; },
      ready: function (r, d) { return r.kind === 'shot' ? d.t > 0 : d.moved && d.star > 0; },
      scene: scene
    });
  });
})();
