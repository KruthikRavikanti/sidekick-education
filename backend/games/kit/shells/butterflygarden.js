/* Sidekick game shell: butterflygarden. Butterfly Garden. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A garden of butterflies as big as your hand. A wing holds ten dots: five on top, five below. Three kinds of play, each with its own hands and its own time of day:
     dots: [6, 7], trap: 12            paint a dot on one wing and the other wing copies it (a double). One gold drop lands on one wing only (a near double).
                                       The tag on her tail counts the double by twos; the child rolls it to the total.        trap: the number on the tag
     bugs: [[9, 6], [7, 7], [8, 8]], homes: [13, 14, 15, 16, 17], trap: [0, 14]
                                       bedtime. Drag every butterfly to the flower with her total. A tap makes one dot hop over, until a wing is a full ten.  trap: [which one, the flower]
     ball: [16, 30, 21]                the ball. Every number sends its dots out to dance in pairs. A ten is always five pairs. Send one extra dancer to every number with a dot left alone.
                                       trap (worked out): the tens digit decides
   Round keys: one of the above; peek (bugs: wings open from the start; ball: a tap on a wing shows its dancers), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), charms (six emoji), garden ('morning' | 'sunset' | 'moon'), rounds (3 to 6).
   Mo the caterpillar grows after every finished painting and hangs up his cocoon; the last win opens it. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b1f4a', garden = 'morning';
  var SKY = { morning: ['#8fdbe8', '#cdf1df', '#fff1c6', '#ffd8bd'], sunset: ['#7a5bb5', '#e0719f', '#ff9f80', '#ffd79f'], moon: ['#101b52', '#20407f', '#2f7a92', '#58b3a4'] };
  var LAND = { morning: ['#8ed06a', '#3f9a58'], sunset: ['#5f9a5a', '#2c5f52'], moon: ['#2b7a66', '#123f4d'] };

  /* ------------------------------------------------------------ Mo, the caterpillar who paints */
  var head = function (x, y, s, mood, bare) {
    var g = P.grad(['#d6f58c', '#8fd14f', '#4f9d3a'], 'ball');
    return P.at(x, y, s, g.def + '<path d="M-3 -8q-2 -5 -5.600 -5.200M3 -8q2 -5 5.600 -5.200" fill="none" stroke="#3f7d32" stroke-width="1.100" stroke-linecap="round"/>' + D.circ(-8.800, -13.200, 1.600, '#ff8a5c') + D.circ(8.800, -13.200, 1.600, '#ff8a5c') + D.circ(0, 0, 9.600, g.url) + P.face(0, -0.6, 1.500, mood) + D.oval(-6.300, 3, 1.500, 1, '#ff7aa2', 'opacity=".6"') + D.oval(6.300, 3, 1.500, 1, '#ff7aa2', 'opacity=".6"')
      + (bare ? '' : '<path d="M-7.600 -6.800Q-9.500 -12 -1 -12.400 8.500 -12.600 9.400 -7.600 3 -9.800 -7.600 -6.800z" fill="#e8467c"/><path d="M-7.600 -6.800Q3 -9.800 9.400 -7.600" fill="none" stroke="#b12a5c" stroke-width="1.200" stroke-linecap="round"/><path d="M0 -12.200l.8 -2" stroke="#b12a5c" stroke-width="1" stroke-linecap="round"/>'));
  };
  // Mo from the side, feet on (x, y), n humps. dip: the paint on the tail
  var mo = function (x, y, s, n, mood, dip) {
    var a = P.grad(['#d6f58c', '#8fd14f', '#4f9d3a'], 'ball'), b = P.grad(['#e9ff9d', '#b4e561', '#6fb53f'], 'ball'), o = a.def + b.def + D.oval(-n * 2, 0.3, n * 3.400 + 6, 1.200, 'rgba(30,20,50,.2)'), i;
    for (i = n; i > 0; i--) o += D.line(-i * 5.200, -1.600, -i * 5.200, 0, '#3f7d32', 1.100) + D.circ(-i * 5.200, -4 - (i % 2) * 1.200, 4 + (i === 1 ? 0.6 : 0), i === n && dip ? dip : (i % 2 ? b : a).url);
    return P.at(x, y, s, o + head(2.400, -9.600, 0.78, mood));
  };

  K.look('butterflygarden', { world: 'sky|none|0||bell|2', host: '🐛', fx: 'whoosh', face: function (m) { var a = P.grad(['#e9ff9d', '#b4e561', '#6fb53f'], 'ball'); return a.def + D.circ(14, 88, 16, a.url) + D.circ(86, 90, 15, a.url) + D.circ(50, 98, 24, a.url) + head(50, 57, 3.350, m === 'yay' ? 'happy' : m === 'oh' ? 'wow' : 'happy') + (m === 'yay' ? '<g fill="#ffd23f"><circle cx="8" cy="26" r="3"/><circle cx="92" cy="24" r="3"/><circle cx="82" cy="8" r="2"/></g>' : ''); }, art: function (p) {
    var c = SKY[garden], l = LAND[garden], T = p.T, y = p.top, g = P.grad(c), h = P.grad(l), h2 = P.grad([P.light(l[0], 0.16), l[1]]), s = g.def + h.def + h2.def + D.rect(0, 0, 100, T, g.url), i, base = T - 30, dim = garden === 'moon', col = garden === 'sunset' ? ['#ffb38a', '#ffd6a0', '#f58fb0'] : dim ? ['#5f7fd0', '#8f6fd0', '#4fa9b8'] : ['#ff9fb8', '#ffc987', '#c4a6f5'];
    if (dim) { for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y + 46), 0.2 + p.rnd() * 0.45, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.65) + '"'); s += P.glow(80, y - 9, 30, '#fff3cf', 0.55) + P.moon(80, y - 9, 7.500); }
    else s += P.glow(garden === 'sunset' ? 50 : 76, garden === 'sunset' ? y + 44 : y - 6, 46, '#fffbe0', 0.85);
    // soft round lights, the way a meadow looks from very near
    for (i = 0; i < 16; i++) s += D.circ(p.rnd() * 100, p.rnd() * T * 0.8, 2 + p.rnd() * 6.500, '#ffffff', 'opacity="' + (dim ? 0.05 : 0.13 + p.rnd() * 0.1) + '"');
    // tall flowers far away, out of the way at the sides
    [[3, 60, 1.900, 0], [15, 36, 1.200, 1], [97, 56, 1.900, 2], [86, 34, 1.200, 0], [27, 22, 0.9, 2], [74, 20, 0.9, 1]].forEach(function (q) { s += D.line(q[0], base + 6, q[0], base - q[1], dim ? '#1f5f63' : '#6fb56a', 1.100 * q[2], 'opacity=".5"') + '<g opacity="' + (dim ? 0.5 : 0.55) + '">' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { var a = k * 0.898; return D.circ(q[0] + Math.cos(a) * 3.400 * q[2], base - q[1] + Math.sin(a) * 3.400 * q[2], 2.300 * q[2], col[q[3]]); }).join('') + D.circ(q[0], base - q[1], 2.500 * q[2], '#ffe9a0') + '</g>'; });
    s += D.path('M0 ' + (base + 6) + 'Q26 ' + (base - 7) + ' 54 ' + (base + 3) + 'T100 ' + (base - 1) + 'V' + T + 'H0Z', h.url, 'opacity=".75"') + D.path('M0 ' + (base + 11) + 'Q34 ' + (base + 2) + ' 62 ' + (base + 8) + 'T100 ' + (base + 6) + 'V' + T + 'H0Z', h2.url) + P.grass(0, base + 11, 100, P.dark(l[0], 0.06), 34);
    // dew
    for (i = 0; i < 9; i++) { var x = 5 + i * 11.300, q = T - 2.500 - (i % 3) * 1.700; s += D.circ(x, q, 1.100, 'rgba(255,255,255,.5)') + D.circ(x - 0.35, q - 0.35, 0.35, '#ffffff'); }
    if (dim) { s += D.path('M0 ' + (y - 3) + 'Q26 ' + (y + 5) + ' 52 ' + (y - 2) + 'T100 ' + (y - 2), 'none', 'stroke="#0d1740" stroke-width=".5"'); for (i = 0; i < 8; i++) { x = 6 + i * 12.600; q = y - 1 + Math.sin(x / 26 * Math.PI) * 3.200; s += D.circ(x, q + 2.200, 4, '#ffd98a', 'opacity=".25"') + D.oval(x, q + 2.200, 1.700, 2.100, ['#ff9f6e', '#ffd36e', '#ff86a8', '#9be07c'][i % 4]) + D.rect(x - 0.8, q - 0.2, 1.600, 0.7, '#5a3a2a', 0.2); } }
    if (p.H < 100) s += P.at(p.H < 100 ? 50 : 0, y + 14, 0.01, '');
    return s;
  } });

  /* ------------------------------------------------------------ the butterflies */
  // colors of a wing: near the body, at the tip, the rim, the dots
  var PAL = [['#ffb59e', '#ff5f7f', '#7a1f4d', '#fff6d8'], ['#a6f0dc', '#22aaa6', '#0d4a5a', '#fff6d8'], ['#d7bcff', '#8058e6', '#34206f', '#fff6d8'], ['#ffe08a', '#ff9238', '#7d3410', '#ffffff'], ['#a5dcff', '#3b84ee', '#163a7d', '#fff6d8'], ['#ffc2e4', '#e4509f', '#6d1550', '#fff6d8']];
  // the ten places on a wing: five on top like on a die, five below. Measured from the middle of the body, for the right wing
  var SPOT = [[17.500, -20.500], [36.500, -20.500], [27, -14], [17.500, -7.500], [36.500, -7.500], [13.500, 7], [29, 7.500], [21.300, 13.300], [13.800, 19.600], [28, 19.600]];
  var UP = 'M2 -4C6 -26 24 -34.500 40 -32 48.500 -30 47.500 -16 44 -8 40 .5 22 2.500 3 1.500Z', LOW = 'M3 1.500C20 2 36 0 38 8 40 18 32 28.500 22 29 12 30 5 20 2 9Z';
  var dot = function (x, y, r, c, o) {
    o = o || {}; var gold = c === 'gold', f = gold ? '#ffd23f' : c;
    return '<g ' + (o.pop && !fx.calm ? 'class="k-pop"' : '') + '>' + (o.lit ? D.circ(x, y, r * 1.550, '#ffffff', 'opacity=".75"') : '') + D.circ(x, y + r * 0.16, r, 'rgba(40,10,50,.28)') + D.circ(x, y, r, f, 'stroke="' + (gold ? '#a85a00' : 'rgba(60,20,70,.45)') + '" stroke-width="' + (gold ? 0.7 : 0.45) + '"') + D.circ(x - r * 0.32, y - r * 0.35, r * 0.26, '#ffffff') + (gold ? D.path('M' + x + ' ' + (y - r * 0.5) + 'l.7 1.500 1.600 .2 -1.200 1.100 .3 1.600 -1.400 -.8 -1.400 .8 .3 -1.600 -1.200 -1.100 1.600 -.2z', '#fffbe0') : '') + '</g>';
  };
  var wing = function (o, side) {
    var c = o.pal, u = P.grad([c[0], c[1]], 'flat'), l = P.grad([c[0], P.mix(c[1], c[2], 0.18)], 'flat'), k = side * (o.flap == null ? 1 : o.flap), s = u.def + l.def, i, have = side < 0 ? o.L || [] : o.R || [], g = side < 0 ? o.gL : o.gR;
    s += D.path(LOW, l.url, 'stroke="' + c[2] + '" stroke-width="2.200"') + D.path(UP, u.url, 'stroke="' + c[2] + '" stroke-width="2.200"');
    s += '<g fill="none" stroke="#ffffff" stroke-width=".5" opacity=".38" stroke-linecap="round"><path d="M4 -3Q18 -14 30 -28M4 -1Q24 -6 42 -14M5 4Q18 10 32 14M5 6Q12 16 16 26"/></g>' + '<g fill="#ffffff" opacity=".85"><circle cx="43.600" cy="-25" r=".8"/><circle cx="45.200" cy="-19.500" r=".8"/><circle cx="44" cy="-13" r=".8"/><circle cx="36.800" cy="11.500" r=".7"/><circle cx="34.700" cy="17" r=".7"/><circle cx="30.500" cy="23.500" r=".7"/></g>';
    if (o.holes) for (i = 0; i < 10; i++) if (have.indexOf(i) < 0 && g !== i) s += D.circ(SPOT[i][0], SPOT[i][1], 3.600, 'rgba(255,255,255,.24)', 'stroke="rgba(255,255,255,.85)" stroke-width=".5" stroke-dasharray="1.300 1.100"');
    have.forEach(function (q) { s += dot(SPOT[q][0], SPOT[q][1], 3.900, c[3], { pop: o.pop === q, lit: o.lit && o.lit(q, side) }); });
    if (g != null && g >= 0) s += dot(SPOT[g][0], SPOT[g][1], 4.100, 'gold', { pop: o.pop === 'g', lit: o.lit && o.lit('g', side) });
    return '<g transform="scale(' + k.toFixed(3) + ' 1)"><g>' + (o.idle && !fx.calm ? '<animateTransform attributeName="transform" type="scale" values="1 1;.955 1;1 1;1 1" keyTimes="0;.22;.44;1" dur="' + o.idle + 's" repeatCount="indefinite"/>' : '') + s + '</g></g>';
  };
  // a whole butterfly around (x, y), 94 wide and 62 tall at s = 1. num: words on the wings instead of dots
  var bfly = function (x, y, s, o) {
    var b = P.grad(['#8a5a78', '#4a2a50']), h = P.grad([P.light(o.pal[0], 0.55), o.pal[0], P.dark(o.pal[0], 0.1)], 'ball'), w = o.num;
    return P.at(x, y, s, '<g transform="rotate(' + (o.tilt || 0) + ')">' + wing(o, -1) + wing(o, 1) + b.def + h.def + D.oval(0, 8, 3.800, 15, b.url) + '<g stroke="#d9a7c4" stroke-width="1.100" stroke-linecap="round" opacity=".75"><path d="M-2.800 9h5.600M-2.800 13.500h5.600M-2.200 18h4.400"/></g>'
      + '<path d="M-2.500 -20Q-5 -30 -10.500 -30.500M2.500 -20Q5 -30 10.500 -30.500" fill="none" stroke="#4a2a50" stroke-width="1.100" stroke-linecap="round"/>' + D.circ(-10.800, -30.500, 1.500, o.pal[1]) + D.circ(10.800, -30.500, 1.500, o.pal[1])
      + D.circ(0, -13.500, 8.400, h.url, 'stroke="' + o.pal[2] + '" stroke-width=".8"') + P.face(0, -14, 1.250, o.mood || 'happy') + D.oval(-5.700, -10.600, 1.300, 0.85, '#ff5f8f', 'opacity=".55"') + D.oval(5.700, -10.600, 1.300, 0.85, '#ff5f8f', 'opacity=".55"') + (o.hat ? D.pic(o.hat, 0, -23.500, 9.500) : '')
      + (w ? [-1, 1].map(function (q, i) { return w[i] === '' ? '' : '<g style="paint-order:stroke" stroke="' + o.pal[2] + '" stroke-width="3" stroke-linejoin="round">' + K.txt(q * 25, 3, w[i], 25, '#ffffff') + '</g>'; }).join('') : '') + '</g>');
  };
  var up = function (n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var bubble = function (x, y, w, t, tx, ty) { w = String(t).length * 2.700 + 5; x = Math.max(w / 2 + 2, Math.min(98 - w / 2, x)); return '<g class="k-pop">' + D.path('M' + (x - 2.500) + ' ' + (y + 2) + 'L' + tx + ' ' + ty + 'L' + (x + 2.500) + ' ' + (y + 2) + 'z', '#ffffff') + D.rect(x - w / 2, y - 4, w, 8, '#ffffff', 3.600) + K.txt(x, y + 1.700, t, 4.600, INK) + '</g>'; };
  // one smooth move: step(k) with k from 0 to 1
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var SEAT = [[12, 30.500], [31, 29], [69, 29], [88, 30.500], [50, 29]];   // where finished friends flutter
  // Mo between the rounds: smaller, bigger, round as a ball, in his cocoon, and out
  var grow = function (n, x, y, wig) {
    var g = P.grad(['#c9f07a', '#6db54a', '#3d8440']), s = '';
    if (n < 3) return D.oval(x, y + 0.6, 10, 1.300, 'rgba(20,50,30,.25)') + '<g class="k-bob">' + mo(x + [1, 2.500, 4][n], y, [0.42, 0.56, 0.72][n], [2, 3, 3][n], n === 2 ? 'chew' : 'happy') + '</g>';
    s += D.path('M' + (x + 12) + ' ' + (y - 14.500) + 'Q' + x + ' ' + (y - 18.500) + ' ' + (x - 9) + ' ' + (y - 15.500), 'none', 'stroke="#7a5230" stroke-width="1.600"') + D.path('M' + (x - 6) + ' ' + (y - 16.500) + 'q-1 -4 -5 -4 0 4 5 4z', '#7cc05a');
    if (n >= 5) return s + '<g opacity=".9">' + D.path('M' + (x - 3) + ' ' + (y - 14) + 'q-2 8 3 13 5 -5 3 -13 -3 4 -6 0z', '#cfeaa0', 'stroke="#6b9a3f" stroke-width=".6"') + '</g>';
    return s + g.def + '<g class="' + (wig ? 'k-shake' : 'k-bob') + '"' + (wig ? ' style="animation-iteration-count:infinite"' : '') + '>' + (n > 3 ? P.glow(x, y - 7, 11, '#fff59d', 0.8) : '') + D.path('M' + x + ' ' + (y - 17) + 'v2', 'none', 'stroke="#fff" stroke-width=".7"') + D.path('M' + x + ' ' + (y - 15.500) + 'q-6 2 -4.600 8 1.400 5 4.600 7.500 3.200 -2.500 4.600 -7.500 1.400 -6 -4.600 -8z', g.url, 'stroke="#2f6b38" stroke-width=".6"') + '<path d="M' + (x - 4.500) + ' ' + (y - 9) + 'q4.500 2.400 9 0M' + (x - 3.800) + ' ' + (y - 5.500) + 'q3.800 2 7.600 0" fill="none" stroke="#f7d768" stroke-width=".7"/>' + P.face(x, y - 11.200, 0.62, n > 3 ? 'happy' : 'sleep') + '</g>';
  };
  // a tap on Mo: he is always eating and always hoping
  var SAYS = ['Munch, munch. Mmm, leaf!', 'One day I will fly too.', 'Is that dot for me?', 'I painted my hat myself.', 'Do I look like a butterfly yet?'], said = 0;
  var chat = function (X) { X.say(SAYS[said++ % SAYS.length]); sound('pop'); X.later(2300, function () { X.say(X.askFor()); }); };
  var fork = function (name) { return function (G, slip) { return MODES[G.r.kind][name](G, slip); }; };
  var MODES = {};

  /* ============================================================ paint: doubles, and doubles with one more */
  MODES.dots = {
    read: function (o, nm) { var v = o.dots; if (!Array.isArray(v) || v.length !== 2 || !int(v[0], 1, 9) || !int(v[1], 1, 9) || Math.abs(v[0] - v[1]) > 1) fail('butterflygarden', nm + ': `dots` is two numbers from 1 to 9, the same or one apart'); var t = v[0] + v[1]; if (!int(o.trap, 0, 20) || o.trap === t) fail('butterflygarden', nm + ' needs a `trap` that is not ' + t); return { a: v[0], b: v[1], lo: Math.min(v[0], v[1]), one: v[0] === v[1] ? '' : v[0] > v[1] ? 'L' : 'R', ans: t, trap: o.trap }; },
    data: function () { return { tw: [], gs: '', gi: -1, tag: 0 }; },
    say: function (G) { return 'Paint one wing, and the other wing copies you!'; },
    ask: function (G) { return 'She wants ' + G.r.a + ' and ' + G.r.b + '. How many dots in all?'; },
    action: 'Fly!',
    win: function (G) { var r = G.r, l = r.lo; return r.one ? r.a + ' + ' + r.b + ' is ' + l + ' + ' + l + ' and 1 more. That is ' + r.ans + '!' : 'Twins! ' + r.a + ' + ' + r.a + ' = ' + r.ans + '.'; },
    why: function (G) { var r = G.r, l = r.lo; return r.one ? l + ' and ' + l + ' is ' + 2 * l + '. One dot more makes ' + r.ans + '.' : 'Both wings are the same here. ' + l + ' and ' + l + ' is ' + r.ans + '.'; },
    how: function (G) { var r = G.r, l = r.lo; return ['Tap one wing. Pop! The other wing copies it.', { at: l, say: 'Look at the tag: ' + l + ' and ' + l + ' is ' + 2 * l + '.' }].concat(r.one ? [{ at: l + 1, say: 'The gold dot has no twin. Make the tag 1 more.' }] : []); },
    lesson: function (G) { var r = G.r, l = r.lo; return r.one ? [r.a + ' and ' + r.b + ' are nearly twins. First paint ' + l + ' and ' + l + '.', { at: l, say: l + ' and ' + l + ' is ' + 2 * l + '. One wing wants 1 more dot.' }, { at: l + 1, say: '1 more than ' + 2 * l + ' is ' + r.ans + '.' }] : ['Both wings want ' + l + '. They are twins!', { at: l, say: l + ' and ' + l + ' is ' + r.ans + '. The gold drop can stay.' }]; },
    steps: function (G, slip) { var r = G.r, out = up(r.lo).map(function () { return { tap: 'dip' }; }), v = slip ? r.trap : r.ans, k; if (r.one || slip) out.push({ drag: 'gold', to: r.one === 'L' ? 'wingL' : 'wingR' }); k = v - 2 * r.lo; if (k) out.push({ tap: k > 0 ? 'more' : 'less', times: Math.abs(k) }); return out; },
    check: function (r, d) { return d.tw.length === r.lo && d.gs === r.one && d.tag === r.ans; }, trap: function (r, d) { return d.tag === r.trap; }, ready: function (r, d) { return d.tw.length > 0; },
    scene: function (X, V) {
      var r = X.r, st = X.stage, d = X.d, cx = 50, cy = 64, k = 0.92, pop = null, A = { flap: 1, x: cx, y: cy, s: k, tilt: 0, lit: 0, sum: 0, out: false, home: false, note: '' }, pal = PAL[X.index % 5], M = X.memo, help = function () { return X.teach >= 1 || X.help; }, born = 0;
      M.flock = M.flock || [];
      var at = function (i, side) { return [cx + side * SPOT[i][0] * k, cy + SPOT[i][1] * k]; }, free = function (i) { return d.tw.indexOf(i) < 0 && d.gi !== i; }, next = function () { for (var i = 0; i < 10; i++) if (free(i)) return i; return -1; };
      var calm = function () { A.lit = 0; A.sum = 0; A.note = ''; A.tilt = 0; };
      var hop = function (i, side) { var p = at(i, side), q = at(i, -side); fx.boom(st, 'spark', p[0], p[1], { n: 6, size: 0.7, colors: ['#ffffff', pal[0]] }); fx.boom(st, 'petal', q[0], q[1], { n: 5, size: 0.7, colors: [pal[3], pal[0]] }); };
      var want = null, wside = -1;
      var dip = K.hot(X, 'dip', 20, 40, 9.600, 9.600, 'Paint a dot. The other wing copies it', function () {
        var i = want != null ? want : next(); if (i < 0 || !free(i) || d.tw.length > 9) { sound('no'); return; } calm(); d.tw.push(i); d.moved = true; pop = i; d.tag = 2 * d.tw.length; sound('pop'); hop(i, want != null ? wside : -1); if (help()) fx.note(st, 50, 84, d.tag, '#ffe082');
      }, 7);
      var wipe = K.hot(X, 'wipe', 20, 40, 9.600, 9.600, 'Wipe this dot and its twin', function () { if (!d.tw.length) return; calm(); var i = want != null ? want : d.tw[d.tw.length - 1], q = d.tw.indexOf(i); if (q >= 0) d.tw.splice(q, 1); d.moved = d.tw.length > 0; d.tag = 2 * d.tw.length; pop = null; sound('tick'); }, 6);
      dip.el.style.transition = wipe.el.style.transition = 'none';   // they stand under the next place at once, for the hand and the keyboard
      var set = function (dv) { return function () { var v = d.tag + dv; if (v < 0 || v > 20) { sound('no'); return; } calm(); d.tag = v; d.moved = true; sound('tick'); }; };
      X.key('less', '−1', 33, 13, false, 'One less on the tag', set(-1), 5, 109, 11); X.key('more', '+1', 71, 13, true, 'One more on the tag', set(1), 5, 109, 11);
      K.touch(st, { x: 41, y: 102, w: 22, h: 15, z: 12, on: function () { return X.started() && !X.won(); }, up: 'more', down: 'less', right: 'more', left: 'less' });
      K.hot(X, 'mo', 89, 107, 14, 15, 'Mo the caterpillar', function () { A.mof = true; chat(X); fx.boom(st, 'spark', 90, 104, { n: 8, size: 0.7 }); X.sk.after(600, function () { A.mof = false; X.draw(); }); });
      // the gold drop: a dot that nobody copies
      var gold = X.g(st.sprite({ id: 'gold', html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible"><g class="k-bob">' + dot(0, 0, 4.300, 'gold') + '</g></svg>', w: 12, h: 12, x: 13, y: 106, z: 14, drag: true, kind: 'gold', label: 'A gold drop. It makes just one dot' }));
      var put = function (s, sp) { var i, best = -1, m = 1e9; for (i = 0; i < 10; i++) if (free(i)) { var q = at(i, s === 'L' ? -1 : 1), e = Math.pow(q[0] - sp.x, 2) + Math.pow(q[1] - sp.y, 2); if (e < m) { m = e; best = i; } } sp.home(); if (best < 0) { sound('no'); return; } calm(); d.gs = s; d.gi = best; d.moved = true; pop = 'g'; sound('ding'); var z = at(best, s === 'L' ? -1 : 1); fx.boom(st, 'star', z[0], z[1], { n: 10, size: 0.8 }); X.draw(); };
      [['wingL', 3], ['wingR', 54]].forEach(function (q, i) { st.zone({ id: q[0], x: q[1], y: 32, w: 43, h: 60, look: 'ghost', accepts: 'gold', layout: 'free', label: i ? 'The right wing' : 'The left wing', showLabel: false, onDrop: function (sp) { if (!X.started() || X.won()) { sp.home(); return; } put(i ? 'R' : 'L', sp); } }).el.style.opacity = 0; });
      // the fingers: a tap or a sweep paints the place it touches, a tap on a painted dot wipes it off
      var el = document.createElement('div'), down = 0, got = 0; el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:3cqw;top:31cqw;width:94cqw;height:62cqw;z-index:11'; st.el.appendChild(el); (X.areas = X.areas || []).push(el); el.style.pointerEvents = X.started() ? 'auto' : 'none';
      var here = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, m = 1e9, f = null; for (var i = 0; i < 10; i++) [-1, 1].forEach(function (s) { var q = at(i, s), v = Math.sqrt(Math.pow(q[0] - x, 2) + Math.pow(q[1] - y, 2)); if (v < m) { m = v; f = [i, s]; } }); return { x: x, y: y, m: m, i: f[0], s: f[1] }; };
      var press = function (id, q) { want = q.i; wside = q.s; var sp = st.sprites[id]; if (sp) sp.el.click(); want = null; };
      el.addEventListener('pointerdown', function (e) { if (st.locked || !X.started() || X.won()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } var q = here(e); down = 1; got = 0; if (q.m > 6.500) return; if (d.gi === q.i && (d.gs === 'L' ? -1 : 1) === q.s) { calm(); got = 1; down = 0; d.gs = ''; d.gi = -1; sound('tick'); X.draw(); st.changed(); return; } if (d.tw.indexOf(q.i) >= 0) { got = 1; down = 0; press('wipe', q); return; } if (!free(q.i)) { sound('no'); return; } got = 1; press('dip', q); });
      el.addEventListener('pointermove', function (e) { if (!down || st.locked || X.won()) return; var q = here(e); if (q.m < 5 && free(q.i)) { got = 1; press('dip', q); } });
      ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function (e) { if (down && !got && t === 'pointerup' && !st.locked && !X.won()) { var q = here(e); K.nope(st, q.x, q.y); } down = 0; }); });
      var count = function (then) { var n = d.tw.length, steps = n + (d.gs ? 1 : 0), i, go = function (i) { X.sk.after(fx.calm ? 0 : 130 + i * 150, function () { A.lit = i; var g = i > n, q = g ? at(d.gi, d.gs === 'L' ? -1 : 1) : null; if (i) { sound('tick'); A.sum = g ? 2 * n + 1 : 2 * i; if (g) fx.boom(st, 'star', q[0], q[1], { n: 8, size: 0.8 }); } if (i === steps && then) then(); X.draw(); }); }; for (i = 1; i <= steps; i++) go(i); };
      var lit = function (q, side) { return A.lit > 0 && (q === 'g' ? A.lit > d.tw.length : d.tw.indexOf(q) < A.lit); };
      return {
        begin: function () { el.style.pointerEvents = 'auto'; },
        draw: function () {
          var on = X.started(), s = '', i, nx = next(), L = d.tw.length + (d.gs === 'L' ? 1 : 0), R = d.tw.length + (d.gs === 'R' ? 1 : 0), n = X.won() ? X.index + 1 : X.index;
          if (nx >= 0) { var p = at(nx, -1); dip.moveTo(p[0], p[1], { jump: true }); } if (d.tw.length) { var w0 = at(d.tw[d.tw.length - 1], 1); wipe.moveTo(w0[0], w0[1], { jump: true }); }
          gold.el.style.opacity = d.gs ? 0 : 1; gold.lock(!!d.gs || X.won());
          M.flock.forEach(function (f, i) { if (f && (i !== X.index || A.home)) { var q = SEAT[i]; if (q) s += '<g class="k-bob" style="animation-delay:-' + i * 0.6 + 's">' + bfly(q[0], q[1], 0.13, { pal: PAL[f[3]], L: up(f[0]), R: up(f[1]), mood: 'happy', idle: 0.5 + i * 0.1 }) + '</g>'; } });
          if (!on) { s += cocoon(50, 70, born); V.set(s); return; }
          if (n < 5 || !A.out) s += grow(n, 90, A.mof ? 112 : 114, X.solo || A.mof);
          else s += grow(5, 90, 114);
          s += D.path('M4 110Q13 117 22 110 17 103 13 103.500 8 103 4 110z', '#5fae5a', 'stroke="#2f7a45" stroke-width=".6"') + D.path('M5 110.300q8 1.500 16 0', 'none', 'stroke="#bfe88f" stroke-width=".5"') + K.txt(13, 120, 'just 1', 4, '#ffffff', 'middle', ' style="paint-order:stroke" stroke="#2f6b43" stroke-width="1"');
          if (!A.home) s += bfly(A.x, A.y, A.s, { pal: pal, L: d.tw, R: d.tw, gL: d.gs === 'L' ? d.gi : -1, gR: d.gs === 'R' ? d.gi : -1, holes: !X.won(), flap: A.flap, tilt: A.tilt, idle: X.won() ? 0 : 2.600, mood: X.won() ? 'happy' : A.note ? 'wow' : 'happy', hat: X.pick(), pop: pop, lit: lit }); pop = null;
          if (!X.won()) [[9, r.a, L], [91, r.b, R]].forEach(function (q) { var ok = q[1] === q[2]; s += D.circ(q[0], 90.600, 7, 'rgba(40,10,50,.22)') + D.circ(q[0], 90, 7, ok ? '#e6ffd0' : '#fffdf4', 'stroke="' + (ok ? '#5dbb46' : pal[2]) + '" stroke-width="1.100"') + K.txt(q[0], 93.300, q[1], 9.500, ok ? '#2f7d2c' : pal[2]); });
          var wait = r.one && d.gs && d.tag === 2 * d.tw.length; s += '<g ' + (wait && help() ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:1.200s"' : '') + '>' + D.path('M45 102.500h14q3 0 3 3v7q0 3 -3 3h-14q-3 0 -3 -3v-7q0 -3 3 -3z', '#fff3cf', 'stroke="#c98a3a" stroke-width="1"') + D.circ(52, 104.600, 0.9, '#c98a3a') + K.txt(52, 113.600, d.tag, 9, INK) + '</g>' + K.txt(52, 120, 'in all', 4, '#ffffff', 'middle', ' style="paint-order:stroke" stroke="#2f6b43" stroke-width="1"');
          // what is painted, as a sum: 6 + 6, and then 6 + 6 + 1
          if (A.sum) s += '<g class="k-pop">' + D.circ(52, 95.500, 6, '#ffffff', 'stroke="#ffb020" stroke-width="1.100"') + K.txt(52, 98.300, A.sum, 7.600, INK) + '</g>'; else if (d.tw.length && !X.won()) s += '<g style="paint-order:stroke" stroke="#ffffff" stroke-width="1.700" stroke-linejoin="round">' + K.txt(52, 99, d.tw.length + ' + ' + d.tw.length + (d.gs ? ' + 1' : ''), 6, INK) + '</g>';
          if (A.home && !A.mo) s += '<g class="k-pop" style="paint-order:stroke" stroke="#ffffff" stroke-width="2.600" stroke-linejoin="round">' + (r.one ? K.txt(50, 60, r.lo + ' + ' + r.lo + ' + 1', 10, '#e8467c') : '') + K.txt(50, 73, r.a + ' + ' + r.b + ' = ' + r.ans, 13, INK) + '</g>';
          if (A.mo) s += P.at(A.mo[0], A.mo[1], A.mo[2], moth());
          if (A.note) s += A.note; V.set(s);
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (d.tw.length < r.lo) { var i = next(), p = at(i, -1); return [p[0] + 3, p[1] + 6]; } if (d.tw.length > r.lo) { var q = at(d.tw[d.tw.length - 1], 1); return [q[0] + 3, q[1] + 6]; } if (r.one && !d.gs) return [17, 113]; if (d.gs !== r.one) { var g = at(d.gi, d.gs === 'L' ? -1 : 1); return [g[0] + 3, g[1] + 6]; } return d.tag < r.ans ? [74, 114] : d.tag > r.ans ? [36, 114] : null; },
        miss: function () {
          var L = d.tw.length + (d.gs === 'L' ? 1 : 0), R = d.tw.length + (d.gs === 'R' ? 1 : 0), t = L + R; fx.shake(st, 0.5);
          if (L !== r.a || R !== r.b) { var lf = L !== r.a, h = lf ? L : R, w = lf ? r.a : r.b; A.tilt = (L > R ? -1 : 1) * 7; A.note = bubble(lf ? 26 : 74, 34, 34, h < w ? 'One is missing!' : 'Too many!', lf ? 40 : 60, 46); if (Math.abs(h - w) > 1 && h < w) A.note = bubble(lf ? 26 : 74, 34, 34, 'More dots here!', lf ? 40 : 60, 46); X.say('This wing has ' + h + '. She wants ' + w + '.'); }
          else count(function () { if (d.tag < t) { var q = d.gs ? at(d.gi, d.gs === 'L' ? -1 : 1) : at(d.tw[d.tw.length - 1], 1); A.note = bubble(q[0] > 50 ? q[0] - 6 : q[0] + 6, q[1] - 11, 34, 'Hey! Count me!', q[0], q[1] - 3); X.say('Oops! The tag says ' + d.tag + '. One dot was left out.'); if (t - d.tag > 1) X.say('The tag says ' + d.tag + '. Some dots were left out.'); } else { A.note = bubble(60, 98, 40, d.tag + '? Where is it?', 54, 104); X.say('The tag says ' + d.tag + '. There are only ' + t + ' dots.'); } });
          X.later(4600, function () { calm(); X.say(X.askFor()); });
        },
        win: function () {
          var fly = function () { fx.boom(st, 'petal', 50, 70, { n: 26, size: 1.200, colors: [pal[0], pal[1], '#ffffff'] }); calm(); run(X, 1700, function (q) { var z = SEAT[X.index] || SEAT[4], e = q * q * (3 - 2 * q); A.flap = 0.62 + 0.38 * Math.cos(q * 50); A.y = cy + (z[1] - cy) * e + 7 * Math.sin(Math.min(1, q * 3.500) * Math.PI); A.x = cx + (z[0] - cx) * e + Math.sin(q * 6.283) * 20; A.s = k + (0.13 - k) * e; A.tilt = Math.sin(q * 6.283) * 14; X.draw(); }, function () { A.home = true; sound('ding'); X.draw(); }); };
          M.flock[X.index] = [r.a, r.b, r.ans, X.index % 5]; X.say(r.a + ' + ' + r.b + ' = ' + r.ans + '. Up she goes!'); count(fly);
          if (X.index === X.total - 1) X.sk.after(1700 + 150 * d.tw.length, function () { A.out = true; sound('ding'); fx.boom(st, 'ring', 90, 104, { size: 2 }); X.say('Mo has wings! Mo can fly!'); fx.finale(X, ['#ffe082', '#ff8fb0', '#a7f0dc']); run(X, 1700, function (q) { var e = 1 - Math.pow(1 - q, 3); A.mo = [90 - 40 * e + Math.sin(q * 6.283) * 14, 104 - 42 * e, 0.12 + 0.62 * e]; X.draw(); }); });
        }
      };
    }
  };
  // Mo with wings
  var moth = function () { var o = { pal: ['#e9ff9d', '#5fc25a', '#1f5f3a', '#ffd23f'], L: up(10), R: up(10), mood: 'happy', idle: 0.7 }; return wing(o, -1) + wing(o, 1) + head(0, -10, 1.100, 'happy') + D.oval(0, 11, 4.500, 12, '#8fd14f', 'stroke="#4f9d3a" stroke-width="1"'); };
  // the warm-up: a cocoon that opens in three taps
  var cocoon = function (x, y, n) {
    var g = P.grad(['#ffe9b0', '#f2a65a', '#b8602f']), s = D.path('M10 ' + (y - 34) + 'Q50 ' + (y - 42) + ' 92 ' + (y - 35), 'none', 'stroke="#7a5230" stroke-width="2.600"') + D.path('M76 ' + (y - 37) + 'q4 -8 13 -6 -3 8 -13 6zM24 ' + (y - 37) + 'q-4 7 -13 4 4 -7 13 -4z', '#7cc05a', 'stroke="#4f8f3f" stroke-width=".5"');
    if (n > 2) return s + '<g class="k-pop">' + bfly(x, y - 2, 0.86, { pal: PAL[0], L: up(5), R: up(5), mood: 'happy', idle: 0.5 }) + '</g>';
    return s + g.def + D.line(x, y - 38, x, y - 28, '#fff7e0', 1) + '<g class="' + (n ? 'k-shake' : 'k-bob') + '">' + P.glow(x, y - 6, 26, '#fff6c9', 0.4 + n * 0.2) + D.path('M' + x + ' ' + (y - 30) + 'q-17 6 -14 24 4 16 14 24 10 -8 14 -24 3 -18 -14 -24z', g.url, 'stroke="#8a4420" stroke-width="1"') + '<g fill="none" stroke="#fff1c9" stroke-width="1.100" opacity=".8"><path d="M' + (x - 13.500) + ' ' + (y - 12) + 'q13.500 7 27 0M' + (x - 13.800) + ' ' + (y - 2) + 'q13.800 7 27.600 0M' + (x - 9.500) + ' ' + (y + 8) + 'q9.500 5 19 0"/></g>' + (n > 1 ? D.path('M' + x + ' ' + (y - 27) + 'l-3 7 5 5 -5 6 4 7', 'none', 'stroke="#5a2a14" stroke-width="1.400"') : '') + P.face(x, y - 19, 1.500, n ? 'wow' : 'sleep') + '</g>';
  };

  /* ============================================================ bedtime: every butterfly flies to the flower with her total */
  // folded wings: asleep, or not looked at yet
  var folded = function (x, y, s, pal, mood) {
    var g = P.grad([pal[1], pal[0]]), h = P.grad([P.light(pal[0], 0.55), pal[0], P.dark(pal[0], 0.1)], 'ball');
    return P.at(x, y, s, g.def + h.def + D.path('M3 2C14 -4 26 -22 16 -30 4 -36 -6 -16 -2 1Z', P.dark(pal[1], 0.12), 'stroke="' + pal[2] + '" stroke-width="2"') + D.path('M1 2C8 -8 14 -28 2 -33 -12 -36 -16 -14 -4 1Z', g.url, 'stroke="' + pal[2] + '" stroke-width="2"') + '<g fill="#ffffff" opacity=".85"><circle cx="-6.500" cy="-26" r="1"/><circle cx="-1" cy="-29" r="1"/><circle cx="4.500" cy="-27.500" r="1"/></g>' + D.oval(4, 3.500, 11, 3.600, '#5c3560') + D.circ(-9, 0, 8, h.url, 'stroke="' + pal[2] + '" stroke-width=".8"') + P.face(-9.500, -0.6, 1.150, mood || 'sleep') + '<path d="M-12 -7.500Q-16 -14 -20 -14M-7 -7.800Q-8 -14.500 -12 -17" fill="none" stroke="#4a2a50" stroke-width="1" stroke-linecap="round"/>');
  };
  // a flower bed. k: 1 open, 0 closed for the night
  var BLOOM = ['#ff8fb0', '#ffb35c', '#b89bff', '#6fd0c8', '#ff9a86', '#8fc3ff'];
  var flower = function (x, y, c, t, k, glow) {
    var i, s = D.path('M' + x + ' ' + (y + 6) + 'q-1.500 10 0 20', 'none', 'stroke="#3f8a4c" stroke-width="2"') + D.path('M' + x + ' ' + (y + 17) + 'q-7 -6 -9.500 -1 4 4.500 9.500 1zM' + x + ' ' + (y + 20) + 'q7 -6 9.500 -1 -4 4.500 -9.500 1z', '#5fb45a'), g = P.grad([P.light(c, 0.45), c, P.dark(c, 0.12)], 'ball');
    if (glow) s = P.glow(x, y, 17, '#fff2a8', 0.9) + s; s += g.def;
    for (i = 0; i < 9; i++) s += '<g transform="rotate(' + i * 40 + ' ' + x + ' ' + y + ')">' + D.oval(x, y - 6.700 * (0.45 + 0.55 * k), 3, 4.300 * (0.6 + 0.4 * k), g.url, 'stroke="' + P.dark(c, 0.25) + '" stroke-width=".35"') + '</g>';
    return s + D.circ(x, y, 6, '#fff4cf', 'stroke="#e0a13a" stroke-width=".8"') + K.txt(x, y + 2.700, t, 7.600, INK);
  };
  var nap = function (x, y, s, c) { return P.at(x, y, s, '<path d="M0 0v7" stroke="#2f6b52" stroke-width="1.200"/><path d="M-3.200 0q-1.200 -6 0 -9 1.400 1.200 1.700 2.600 .4 -2.600 1.500 -4 1.100 1.400 1.500 4 .3 -1.400 1.700 -2.600 1.200 3 0 9 -3.200 2 -6.400 0z" fill="' + c + '"/>' + P.face(0, -2.600, 0.62, 'sleep')); };
  var hops = function (v) { return Math.min(10 - Math.max(v[0], v[1]), Math.min(v[0], v[1])); };
  MODES.bugs = {
    read: function (o, nm) {
      var v = o.bugs, h = o.homes, t = o.trap; if (!Array.isArray(v) || v.length !== 3 || !v.every(function (q) { return Array.isArray(q) && q.length === 2 && int(q[0], 0, 9) && int(q[1], 0, 9); })) fail('butterflygarden', nm + ': `bugs` is three pairs of numbers from 0 to 9');
      if (!Array.isArray(h) || h.length !== 5 || !h.every(function (q, i) { return int(q, 0, 18) && (!i || q > h[i - 1]); }) || !v.every(function (q) { return h.indexOf(q[0] + q[1]) >= 0; })) fail('butterflygarden', nm + ': `homes` is five numbers going up, with every total among them');
      if (!Array.isArray(t) || !int(t[0], 0, 2) || h.indexOf(t[1]) < 0 || t[1] === v[t[0]][0] + v[t[0]][1]) fail('butterflygarden', nm + ' needs a `trap`: [which butterfly, a flower that is not hers]'); return { bugs: v, homes: h, trap: t, peek: !!o.peek };
    },
    data: function (G) { return { at: [-1, -1, -1], f: [0, 0, 0], o: [0, 0, 0] }; },
    say: function () { return 'Tap her to see her dots, then drag her to her flower!'; },
    ask: function () { return 'Time for bed! Which flower has her total?'; },
    action: 'Good night!',
    win: function (G) { return G.r.bugs.map(function (q) { return q[0] + ' + ' + q[1] + ' = ' + (q[0] + q[1]); }).join(',  ') + '. Sleep tight!'; },
    why: function (G) { var r = G.r, q = r.bugs[r.trap[0]], h = hops(q), t = q[0] + q[1]; return h && t > 10 ? q[0] + ' + ' + q[1] + ' is the same as 10 + ' + (t - 10) + '. That is ' + t + '.' : q[0] + ' + ' + q[1] + ' is ' + t + '.'; },
    how: function (G) { var q = G.r.bugs[0], h = hops(q), t = q[0] + q[1], z = G.r.peek ? 0 : 1; return ['Tap her. A dot hops over to fill the other wing.', { at: h + z, say: t > 10 ? 'A full wing is 10. 10 and ' + (t - 10) + ' is ' + t + '. Off to flower ' + t + '!' : 'All in one wing: ' + t + '. Off to flower ' + t + '!' }]; },
    lesson: function (G) { var q = G.r.bugs[0], h = hops(q), t = q[0] + q[1], hi = Math.max(q[0], q[1]), z = G.r.peek ? 0 : 1; return t > 10 ? [hi + ' needs ' + (10 - hi) + ' more to be 10. Let ' + (h === 1 ? 'one dot' : h + ' dots') + ' hop over.', { at: h + z, say: 'No dot came, no dot left. 10 and ' + (t - 10) + ' is ' + t + '.' }, { at: h + z + 1, say: 'Do the same with her sisters.' }] : ['Put all the dots in one wing.', { at: h + z, say: q[0] + ' and ' + q[1] + ' is ' + t + '.' }]; },
    steps: function (G, slip) { var r = G.r, out = []; r.bugs.forEach(function (q, i) { var t = slip && r.trap[0] === i ? r.trap[1] : q[0] + q[1], h = hops(q) + (r.peek ? 0 : 1); if (G.teach >= 2 && h && !slip) out.push({ tap: 'bug' + i, times: h }); out.push({ drag: 'bug' + i, to: 'home' + r.homes.indexOf(t) }); }); return out; },
    check: function (r, d) { return r.bugs.every(function (q, i) { return d.at[i] >= 0 && r.homes[d.at[i]] === q[0] + q[1]; }); }, trap: function (r, d) { return d.at[r.trap[0]] === r.homes.indexOf(r.trap[1]); }, ready: function (r, d) { return d.at.every(function (q) { return q >= 0; }); },
    scene: function (X, V) {
      var r = X.r, st = X.stage, d = X.d, M = X.memo, A = { night: 0, shut: 1, sneeze: -1 }, bugs = [], was = [], HX = [18, 50, 82], HY = 47, FY = 98, fx0 = function (j) { return 10.500 + j * 19.750; }, pal = function (i) { return PAL[(X.index * 2 + i) % 6]; };
      if (r.peek || X.help) d.o = [1, 1, 1];
      var split = function (i) { var q = r.bugs[i], k = d.f[i], a = q[0], b = q[1]; return a >= b ? [a + k, b - k] : [a - k, b + k]; };
      // two in one flower: the second one sits higher
      var seat = function (i) { var j = d.at[i], n = 0, k; for (k = 0; k < i; k++) if (d.at[k] === j) n += 1; return j < 0 ? [HX[i], HY] : [fx0(j), 82 - n * 17]; };
      var pic = function (i) {
        var p = pal(i), q = r.bugs[i], v = split(i), bed = d.at[i] >= 0, t = (d.o[i] && !bed ? v : q).join(' + '), ten = d.o[i] && !bed && Math.max(v[0], v[1]) === 10;
        if (bed) return '<svg viewBox="-9.500 -13 19 21.500" style="width:100%;height:100%;overflow:visible">' + folded(1.200, -0.4, 0.34, p, A.sneeze === i ? 'wow' : 'sleep') + D.rect(-8.600, 1.800, 17.200, 6.200, '#fffdf4', 2.200, 'stroke="' + p[2] + '" stroke-width=".7"') + K.txt(0, 6.600, t, 4.900, p[2]) + '</svg>';
        return '<svg viewBox="-15.500 -12 31 30" style="width:100%;height:100%;overflow:visible"><g class="k-bob" style="animation-delay:-' + i * 0.8 + 's">' + (ten ? P.glow((v[0] === 10 ? -1 : 1) * 9, 0, 14, '#ffe27a', 1) : '') + (d.o[i] ? bfly(0, 0, 0.325, { pal: p, L: up(v[0]), R: up(v[1]), mood: ten ? 'wow' : 'happy', hat: X.pick(), idle: 2.200 + i * 0.4, pop: d.last === i ? (r.bugs[i][0] >= r.bugs[i][1] ? v[0] - 1 : v[1] - 1) : -1 }) : folded(1.500, 7, 0.46, p, 'sleep') + K.txt(-12, -5, 'z', 5, '#ffffff') + K.txt(-9, -9, 'z', 3.800, '#ffffff')) + '</g>' + D.rect(-11.500, 10.200, 23, 7.400, ten ? '#fff0b0' : '#fffdf4', 2.600, 'stroke="' + (ten ? '#e09a1c' : p[2]) + '" stroke-width=".8"') + K.txt(0, 15.900, t, 5.900, p[2]) + '</svg>';
      };
      var wake = function (i) { if (d.at[i] >= 0) { sound('no'); fx.note(st, seat(i)[0], seat(i)[1] - 8, 'z z z', '#ffffff'); return; } A.sneeze = -1; d.last = -1; if (!d.o[i]) { d.o[i] = 1; sound('pop'); return; } var h = hops(r.bugs[i]); if (!h) { sound('ding'); return; } if (d.f[i] >= h) { d.f[i] = 0; sound('tick'); return; } d.f[i] += 1; d.last = i; sound('pop'); if (d.f[i] === h) { var v = split(i); if (Math.max(v[0], v[1]) === 10) { sound('ding'); fx.boom(st, 'star', HX[i] + (v[0] === 10 ? -8 : 8), HY - 3, { n: 12, size: 0.7 }); fx.note(st, HX[i] + (v[0] === 10 ? -8 : 8), HY - 6, 'ten!', '#ffd23f'); } } };
      r.homes.forEach(function (t, j) { st.zone({ id: 'home' + j, x: fx0(j) - 9.600, y: 66, w: 19.200, h: 44, look: 'ghost', accepts: 'bug', layout: 'free', label: 'Flower ' + t, showLabel: false, onDrop: function (sp) { land(sp, j); } }).el.style.opacity = 0; });
      st.zone({ id: 'air', x: 2, y: 28, w: 96, h: 34, look: 'ghost', accepts: 'bug', layout: 'free', label: 'The air', showLabel: false, onDrop: function (sp) { land(sp, -1); } }).el.style.opacity = 0;
      var land = function (sp, j) { var i = sp.value; sp.home(); if (!X.started() || X.won()) return; d.at[i] = j; d.moved = true; A.sneeze = -1; X.wave += 1; X.say(X.askFor()); sound(j < 0 ? 'tick' : 'pop'); if (j >= 0) fx.boom(st, 'petal', fx0(j), 92, { n: 8, size: 0.7, colors: [BLOOM[j], '#ffffff'] }); X.draw(); };
      [0, 1, 2].forEach(function (i) {
        var slid = false, dn = null, sp = X.g(st.sprite({ id: 'bug' + i, html: pic(i), w: 31, h: 30, x: HX[i], y: HY, z: 14 + i, drag: true, kind: 'bug', value: i, label: 'Butterfly ' + r.bugs[i].join(' and '), tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); wake(i); X.draw(); } })); bugs.push(sp); was.push('');
        sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; }); sp.el.addEventListener('pointerup', function () { dn = null; });
      });
      K.hot(X, 'mo', 90, 117, 14, 11, 'Mo the caterpillar', function () { chat(X); });
      return {
        draw: function () {
          var s = '', i, n = X.index, o = Math.min(0.62, n * 0.1 + A.night * 0.42);
          // the evening: a little darker every round, the moon climbs, and more friends are asleep
          s += '<defs><linearGradient id="btdusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1650" stop-opacity="0"/><stop offset=".26" stop-color="#1c1650"/><stop offset="1" stop-color="#1c1650"/></linearGradient></defs>' + D.rect(-1, 0, 102, 125, 'url(#btdusk)', 0, 'opacity="' + o.toFixed(2) + '"'); if (n > 0 || A.night) { for (i = 0; i < 6 + n * 5; i++) s += D.circ((i * 37 + 9) % 97 + 1.500, 28 + (i * 23) % 40, 0.3 + (i % 3) * 0.15, '#ffffff', 'opacity="' + Math.min(1, 0.25 + o) + '"'); }
          s += P.moon(91, 62 - n * 5 - A.night * 3, 4.200);
          for (i = 0; i < Math.min(15, n * 3 + (A.night ? 3 : 0)); i++) s += '<g opacity=".95">' + nap(7 + (i * 6.150), 76 - (i % 2) * 2.400, 0.62, BLOOM[i % 6]) + '</g>';
          r.homes.forEach(function (t, j) { var here = d.at.indexOf(j) >= 0; var ah = A.sneeze >= 0 && d.at[A.sneeze] === j; s += (ah ? '<g class="k-shake" style="animation-iteration-count:3">' : '<g>') + flower(fx0(j), FY, BLOOM[j], t, A.night && here ? 1 - 0.45 * A.night : ah ? 0.7 : 1, A.night && here) + '</g>'; });
          s += '<g class="k-bob">' + mo(91, 121, 0.46, 3, A.night ? 'sleep' : 'happy') + '</g>';
          V.set(s); if (X.go) X.go(d.at.every(function (q) { return q >= 0; }) && A.sneeze < 0 ? [50, 44, 62, 15] : null, 'Good night!');   // everybody is in bed: the button waits in the empty sky
          bugs.forEach(function (sp, i) { var p = seat(i), k = pic(i), bed = d.at[i] >= 0; if (was[i] !== k) { was[i] = k; sp.set({ html: k, w: bed ? 19 : 31, h: bed ? 21.500 : 30 }); } if (sp.x !== p[0] || sp.y !== p[1]) { sp.moveTo(p[0], p[1]); sp.setHome(p[0], p[1]); } });
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; for (var i = 0; i < 3; i++) if (d.at[i] < 0) { var h = hops(r.bugs[i]), t = r.bugs[i][0] + r.bugs[i][1]; return !d.o[i] || d.f[i] < h ? [HX[i] + 4, HY + 8] : [fx0(r.homes.indexOf(t)) + 3, FY + 6]; } return null; },
        miss: function () {
          var bad = [0, 1, 2].filter(function (i) { return r.homes[d.at[i]] !== r.bugs[i][0] + r.bugs[i][1]; }), i = bad[0], j = d.at[i], q = r.bugs[i], t = q[0] + q[1]; if (i == null || j < 0) return;
          A.sneeze = i; X.say('Ah... ah... ACHOO! Flower ' + r.homes[j] + ' is not her bed.'); bugs[i].shake(); fx.boom(st, 'smoke', fx0(j), 90, { n: 10, size: 0.8, colors: ['#fff3a8', '#ffe27a', '#ffffff'] });
          X.sk.after(950, function () { if (X.won()) return; A.sneeze = -1; fx.shake(st, 0.6); sound('no'); bad.forEach(function (b) { fx.boom(st, 'dust', fx0(d.at[b]), 88, { n: 12, colors: ['#fff3a8', '#ffe27a'] }); d.at[b] = -1; d.o[b] = 1; d.f[b] = hops(r.bugs[b]); }); X.draw(); st.changed(); });
          X.sk.after(2100, function () { if (X.won() || d.at[i] >= 0) return; X.say(t > 10 ? q[0] + ' + ' + q[1] + ' is as many as 10 + ' + (t - 10) + '. Where does she go?' : 'All her dots are in one wing now. Where does she go?'); });
        },
        win: function () {
          X.say('Shh... good night!'); fx.weather(st, 'stars', { rate: 1.400 }); run(X, 900, function (q) { A.night = q; X.draw(); }, function () { d.at.forEach(function (j, i) { X.sk.after(160 + i * 340, function () { sound('ding'); fx.boom(st, 'star', fx0(j), 84, { n: 12, size: 0.8 }); fx.note(st, fx0(j), 78, r.homes[j], '#ffe27a'); }); }); });
          if (X.index === X.total - 1) X.sk.after(2300, function () { X.say('Fifteen butterflies are asleep. So is Mo!'); fx.finale(X, ['#ffe082', '#ff8fb0', '#a7f0dc']); });
        }
      };
    }
  };

  /* ============================================================ the ball: dots dance in pairs. Even or odd? */
  var dancer = function (x, y, r, c) { return D.circ(x, y, r, c, 'stroke="rgba(20,10,50,.55)" stroke-width="' + (r * 0.16).toFixed(2) + '"') + D.circ(x - r * 0.36, y - r * 0.15, r * 0.24, '#fff') + D.circ(x + r * 0.36, y - r * 0.15, r * 0.24, '#fff') + (r > 1.200 ? D.circ(x - r * 0.34, y - r * 0.12, r * 0.12, INK) + D.circ(x + r * 0.38, y - r * 0.12, r * 0.12, INK) + D.path('M' + (x - r * 0.25) + ' ' + (y + r * 0.35) + 'q' + r * 0.25 + ' ' + r * 0.25 + ' ' + r * 0.5 + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + r * 0.13 + '"') : ''); };
  var PINK = '#ff7f9f', BLUE = '#62b6ff', GOLD = '#ffd23f';
  var partner = function (r) { return dancer(0, 0, r, GOLD) + '<path d="M' + -r * 0.62 + ' ' + r * 0.72 + 'l' + r * 0.6 + ' ' + r * 0.25 + 'l' + r * 0.6 + ' ' + -r * 0.25 + 'v' + r * 0.55 + 'l' + -r * 0.6 + ' ' + -r * 0.2 + 'l' + -r * 0.6 + ' ' + r * 0.2 + 'z" fill="#e8467c"/>'; };
  MODES.ball = {
    read: function (o, nm) { var v = o.ball; if (!Array.isArray(v) || v.length < 2 || v.length > 4 || !v.every(function (q) { return int(q, 10, 69); })) fail('butterflygarden', nm + ': `ball` is two to four numbers from 10 to 69'); if (!v.some(function (q) { return q % 2; }) || !v.some(function (q) { return Math.floor(q / 10) % 2 !== q % 2; })) fail('butterflygarden', nm + ': one number must be odd, and one must have a tens digit that points the other way'); return { ball: v, trap: v.map(function (q) { return Math.floor(q / 10) % 2; }), peek: !!o.peek }; },
    data: function (G) { return { go: G.r.ball.map(function () { return 0; }), a: G.r.ball.map(function () { return 0; }), b: G.r.ball.map(function () { return 0; }), who: G.r.ball.map(function () { return -1; }) }; },
    say: function (G) { return 'Send a gold partner to every odd number.' + (G.r.peek ? ' Tap a wing to see its dots!' : ''); },
    ask: function () { return 'Odd means one dot dances alone. Who needs a partner?'; },
    action: 'Music!',
    win: function (G) { return G.r.ball.map(function (q) { return q + ' is ' + (q % 2 ? 'odd' : 'even'); }).join(', ') + '. The ones digit tells!'; },
    why: function (G) { var q = G.r.ball.filter(function (q) { return Math.floor(q / 10) % 2 !== q % 2; })[0]; return 'A ten is always five pairs. For ' + q + ', look at the ' + q % 10 + '.'; },
    how: function (G) { var q = G.r.ball[0], o = q % 10; return ['Tap the tens wing. Ten dots are five pairs. Nobody is alone.', { at: 1, say: 'Now the ones wing. ' + (q % 2 ? o + ' dots: one is alone!' : o ? o + ' dots: all in pairs.' : 'No dots at all.') }, { at: 2, say: 'An odd number needs a gold partner.' }]; },
    lesson: function (G) { var q = G.r.ball[0], o = q % 10; return ['Every ten is five pairs. Tens never leave a dot alone.', { at: 1, say: 'So only the ones matter. ' + (q % 2 ? o + ' leaves one alone. ' + q + ' is odd.' : o ? o + ' makes pairs. ' + q + ' is even.' : '0 ones, nobody is alone. ' + q + ' is even.') }, { at: 2, say: '1, 3, 5, 7, 9 are odd. 0, 2, 4, 6, 8 are even.' }]; },
    steps: function (G, slip) { var r = G.r, out = [], j = 0; r.ball.forEach(function (q, i) { if (G.teach >= 2 && !slip) { if (!i) out.push({ tap: 'tens' + i }); out.push({ tap: 'ones' + i }); } if (slip ? r.trap[i] : q % 2) { out.push({ drag: 'gold' + j, to: 'floor' + i }); j += 1; } }); return out; },
    check: function (r, d) { return r.ball.every(function (q, i) { return d.go[i] === q % 2; }); }, trap: function (r, d) { return r.ball.every(function (q, i) { return d.go[i] === r.trap[i]; }); }, ready: function (r, d) { return d.moved; },
    scene: function (X, V) {
      var r = X.r, st = X.stage, d = X.d, N = r.ball.length, H = [0, 0, 33, 23.800, 18.200][N], y0 = (N === 2 ? 29 : 27) + H / 2, fh = [0, 0, 24, 19, 15.400][N], big = N === 2 ? 1.250 : 1, A = { on: 0, shown: false }, gold = [], WX = 15.500, FX = 31, k = [0, 0, 0.32, 0.3, 0.265][N], see = function () { return r.peek || X.help || X.demo; }, ry = function (i) { return y0 + i * H; };
      // where the ones stand: columns of two, after the tens
      var pit = [4.600, [0, 0, 6.600, 5.600, 5][N]], R1 = [0, 0, 2.500, 2.250, 2.050][N], ox = function (i) { return FX + 4 + tw * tensMax; }, tensMax = Math.max.apply(null, r.ball.map(function (q) { return Math.floor(q / 10); }).concat(2)), tw = Math.min(13, 38 / tensMax);
      var spotOf = function (i, n) { return [ox(i) + 2.400 + Math.floor(n / 2) * pit[0], ry(i) + (n % 2 ? 0.5 : -0.5) * pit[1]]; };
      r.ball.forEach(function (q, i) {
        K.hot(X, 'tens' + i, WX - 7, ry(i), 13, Math.min(17, H - 1), 'The tens wing of ' + q, function () { peek('a', i); }); K.hot(X, 'ones' + i, WX + 7, ry(i), 13, Math.min(17, H - 1), 'The ones wing of ' + q, function () { peek('b', i); });
        st.zone({ id: 'floor' + i, x: FX, y: ry(i) - H / 2 + 0.6, w: 67, h: H - 1.200, look: 'ghost', accepts: 'partner', layout: 'free', label: 'The dance floor of ' + q, showLabel: false, onDrop: function (sp) { send(sp, i); } }).el.style.opacity = 0;
      });
      st.zone({ id: 'bench', x: 4, y: 100, w: 92, h: 20, look: 'ghost', accepts: 'partner', layout: 'free', label: 'The bench', showLabel: false, onDrop: function (sp) { send(sp, -1); } }).el.style.opacity = 0;
      var peek = function (f, i) { if (!see()) { sound('no'); X.say('Shh! No peeking before the music.'); X.later(1900, function () { X.say(X.askFor()); }); return; } A.shown = false; d[f][i] = d[f][i] ? 0 : 1; sound(d[f][i] ? 'pop' : 'tick'); if (d[f][i]) fx.boom(st, 'spark', f === 'a' ? FX + 10 : ox(i) + 8, ry(i), { n: 10, size: 0.7 }); };
      var send = function (sp, i) { var j = sp.value, was = d.who.indexOf(j); sp.home(); if (!X.started() || X.won()) return; if (i >= 0 && d.who[i] >= 0 && d.who[i] !== j) { sound('no'); X.say('One partner is enough there.'); return; } if (was >= 0) { d.who[was] = -1; d.go[was] = 0; } if (i >= 0) { d.who[i] = j; d.go[i] = 1; } d.moved = true; A.shown = false; X.wave += 1; X.say(X.askFor()); sound(i < 0 ? 'tick' : 'pop'); X.draw(); };
      r.ball.forEach(function (q, j) { var x = 50 + (j - (N - 1) / 2) * 13.500; gold.push(X.g(st.sprite({ id: 'gold' + j, html: '<svg viewBox="-4 -4 8 8" style="width:100%;height:100%;overflow:visible"><g class="k-bob" style="animation-delay:-' + j * 0.5 + 's">' + partner(3.200) + '</g></svg>', w: 11, h: 11, x: x, y: 109, z: 14 + j, drag: true, kind: 'partner', value: j, label: 'A gold partner' }))); });
      var home = function (j) { var i = d.who.indexOf(j), q; if (i < 0) return [50 + (j - (N - 1) / 2) * 13.500, 109.500]; if (!(A.on || d.b[i])) return [91.500, ry(i)]; q = r.ball[i] % 10; return spotOf(i, q % 2 ? q : q + 1 + (q ? 0 : 0)); };
      return {
        draw: function () {
          var s = '', i, j, all = A.on || X.won(), M = Math.min(5, X.index + (X.won() ? 1 : 0));
          // the band: one more player every round
          for (i = 0; i < M; i++) { var bx0 = [8, 92, 20, 80, 50][i], by0 = [116, 116, 112, 112, 117.500][i]; s += '<g class="k-bob" style="animation-delay:-' + i * 0.45 + 's;animation-duration:' + (all ? 0.5 : 2.400) + 's">' + D.line(bx0 - 1.500, by0 - 3.500, bx0 - 4, by0 - 7.500, '#2f6b52', 0.6) + D.line(bx0 + 1.500, by0 - 3.500, bx0 + 4, by0 - 7.500, '#2f6b52', 0.6) + dancer(bx0, by0, 4.300, ['#8fdc6a', '#c9a0ff', '#ffb35c', '#6fd0c8', '#8fdc6a'][i]) + D.pic(['🎻', '🥁', '🎺', '🔔', '🎻'][i], bx0 + 2.600, by0 + 3, 6.600) + '</g>'; }
          s += D.oval(50, 122, N * 8 + 6, 1.400, 'rgba(6,14,50,.35)') + P.plank(50, 118.200, N * 13.500 + 6, 6, 'partners', 4);
          var talk = r.ball.map(function (q, i) { return d.go[i] !== q % 2; }).indexOf(true);
          r.ball.forEach(function (q, i) {
            var y = ry(i), t = Math.floor(q / 10), o = q % 10, lit = all || d.a[i] || d.b[i], n, c, need = q % 2 === 1, lone = all && need && !d.go[i], silly = all && !need && d.go[i];
            s += D.rect(FX, y - fh / 2 + 0.9, 67.500, fh, 'rgba(6,14,50,.35)', 7) + D.rect(FX, y - fh / 2, 67.500, fh, lit ? '#6cc583' : '#23695f', 7, 'stroke="' + (lit ? '#e6ffc0' : '#4fa58c') + '" stroke-width=".9"') + D.path('M' + (FX + 3) + ' ' + y + 'H95M' + (FX + 14) + ' ' + y + 'l5 ' + -fh * 0.36 + 'M' + (FX + 14) + ' ' + y + 'l5 ' + fh * 0.36 + 'M' + (FX + 34) + ' ' + y + 'l5 ' + -fh * 0.36 + 'M' + (FX + 34) + ' ' + y + 'l5 ' + fh * 0.36, 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".22"');
            for (n = 0; n < 11; n++) s += D.circ(FX + 6 + n * 5.550, y - fh / 2, all ? 1.050 : 0.8, all ? ['#fff3a8', '#ff9fc0', '#9fe0ff'][n % 3] : '#3f8f80', all ? 'class="k-glow" style="animation-delay:-' + n * 0.2 + 's"' : '');
            if (lit) s += P.glow(64, y, 24, '#fffbd0', 0.4);
            if (all || d.a[i]) for (n = 0; n < t; n++) { var bx = FX + 3 + n * tw, w = tw - 1.100, dr = Math.min(1.500, w * 0.094), sh = dr * 4.200 + 1.800; s += '<g class="k-pop" style="animation-delay:' + n * 0.06 + 's">' + D.rect(bx, y - sh / 2, w, sh, 'rgba(255,255,255,.62)', 1.800, 'stroke="#ffffff" stroke-width=".5"'); for (c = 0; c < 5; c++) s += '<g ' + (all ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:.9s;animation-delay:-' + c * 0.17 + 's"' : '') + '>' + dancer(bx + w * (c + 0.5) / 5, y - dr * 1.030, dr, PINK) + dancer(bx + w * (c + 0.5) / 5, y + dr * 1.030, dr, BLUE) + '</g>'; s += K.txt(bx + w / 2, y + sh / 2 + 2.900, '10', 3.200, '#ffffff', 'middle', ' style="paint-order:stroke" stroke="#17554f" stroke-width=".9"') + '</g>'; }
            if (all || d.b[i]) for (n = 0; n < o; n += 2) { var a = spotOf(i, n), b = spotOf(i, n + 1), two = n + 1 < o; s += '<g class="k-pop" style="animation-delay:' + n * 0.05 + 's"><g ' + (all && (two || d.go[i]) ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:.8s;animation-delay:-' + n * 0.11 + 's"' : '') + '>' + (two || d.go[i] ? D.line(a[0], a[1], b[0], b[1], '#ffffff', 1) : D.circ(b[0], b[1], R1, 'rgba(255,255,255,.35)', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1 .8"')) + dancer(a[0], a[1], R1, PINK) + (two ? dancer(b[0], b[1], R1, BLUE) : '') + '</g></g>'; }
            if ((all || d.b[i]) && !o && !d.go[i]) s += K.txt(ox(i) + 11, y + 1.600, '0 ones', 4.200, '#ffffff', 'middle', ' style="paint-order:stroke" stroke="#17554f" stroke-width=".9"');
            if (!lit) s += K.txt(58, y + 4, q, 11, 'rgba(255,255,255,.28)'); if (!(all || d.b[i])) s += D.circ(91.500, y, 5, 'rgba(255,255,255,.12)', 'stroke="#ffe27a" stroke-width=".6" stroke-dasharray="1.400 1.100"') + (d.go[i] ? '' : K.txt(91.500, y + 1.800, '?', 5, '#ffe27a'));
            s += bfly(WX, y + (N > 3 ? 0.5 : 0), k, { pal: PAL[(X.index + i * 2 + 4) % 6], num: [t, all || (see() && d.b[i]) ? '' : o], mood: lone || silly ? 'wow' : 'happy', idle: 3 + i * 0.3, hat: X.pick() });
            if (all || (see() && d.b[i])) s += P.glow(WX + 7.200, y, 8, '#fff2a8', 0.95) + '<g style="paint-order:stroke" stroke="#6b3a00" stroke-width="1" stroke-linejoin="round">' + K.txt(WX + 25 * k, y + 1 + 3 * k, o, 25 * k + 1, GOLD) + '</g>';
            if (X.teach >= 2 || X.help) s += K.txt(WX - 25 * k, y + 32 * k, 'tens', 3, '#ffffff', 'middle', ' style="paint-order:stroke" stroke="#123f4d" stroke-width=".9"') + K.txt(WX + 25 * k, y + 32 * k, 'ones', 3, '#ffe27a', 'middle', ' style="paint-order:stroke" stroke="#123f4d" stroke-width=".9"');
            if (X.won()) s += '<g class="k-pop">' + P.plank(90, y + fh / 2 - 0.6, 15, 5.600, need ? 'odd' : 'even', 4.200) + '</g>';
            if (lone && i === talk) { var l = spotOf(i, o - 1); s += bubble(l[0] + 8, y - fh / 2 - 1, 20, 'Who, me?', l[0] + 0.6, l[1] - R1 * 0.6); } if (silly && i === talk) { var u = home(d.who[i]); s += bubble(u[0] + 6, y - fh / 2 - 1, 20, 'Just me?', u[0], u[1] - 1.500); }
          });
          V.set(s);
          gold.forEach(function (sp, j) { var p = home(j), small = d.who.indexOf(j) >= 0 && (A.on || d.b[d.who.indexOf(j)]), z = small ? 9.700 : 11; if (sp.small !== small) { sp.small = small; sp.set({ html: '<svg viewBox="-4 -4 8 8" style="width:100%;height:100%;overflow:visible"><g class="' + (small ? 'k-shake' : 'k-bob') + '"' + (small ? ' style="animation-iteration-count:infinite;animation-duration:.8s"' : '') + '>' + partner(small ? R1 * 0.82 : 3.200) + '</g></svg>', w: z, h: z }); } if (sp.x !== p[0] || sp.y !== p[1]) { sp.moveTo(p[0], p[1]); sp.setHome(p[0], p[1]); } });
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (X.teach >= 2 && !d.a[0]) return [WX - 4, ry(0) + 7]; for (var i = 0; i < N; i++) { if (X.teach >= 2 && !d.b[i]) return [WX + 10, ry(i) + 7]; if (r.ball[i] % 2 && !d.go[i]) { for (var j = 0; j < N; j++) if (d.who.indexOf(j) < 0) { var p = home(j); return [p[0] + 3, p[1] + 6]; } } if (!(r.ball[i] % 2) && d.go[i]) { var q = home(d.who[i]); return [q[0] + 3, q[1] + 6]; } } return null; },
        miss: function () { A.on = 1; var i = 0; while (i < N && d.go[i] === r.ball[i] % 2) i += 1; var q = r.ball[i]; if (q == null) return; X.say(q % 2 ? q + ' has one dot left alone!' : 'All dots of ' + q + ' have a partner. One is too many!'); fx.boom(st, 'smoke', q % 2 ? 80 : 86, ry(i), { n: 6, size: 0.6 }); X.sk.after(2300, function () { if (!X.won() && A.on) X.say('Tens always pair up. Look at the ' + q % 10 + ' in ' + q + '.'); }); X.later(5200, function () { A.on = 0; d.a = d.a.map(function () { return 1; }); d.b = d.b.map(function () { return 1; }); X.say(X.askFor()); }); },
        win: function () { A.on = 1; X.say('Everybody dances!'); fx.weather(st, 'confetti', { rate: 0.5 }); r.ball.forEach(function (q, i) { X.sk.after(200 + i * 300, function () { sound(q % 2 ? 'ding' : 'pop'); fx.boom(st, 'star', 64, ry(i), { n: 14 }); }); }); if (X.index === X.total - 1) X.sk.after(1300, function () { fx.finale(X, ['#ffe082', '#ff8fb0', '#a7f0dc']); }); }
      };
    }
  };

  S.shell.add('butterflygarden', function (spec) {
    garden = SKY[spec.garden] ? spec.garden : 'morning';
    var KIND = ['dots', 'bugs', 'ball'], one = (spec.rounds || [])[0] || {}, play = one.bugs ? 1 : one.ball ? 2 : 0, cfg = {
      picks: ['👑', '🌸', '🎀', '🎩', '⭐', '🍓'], pickKey: 'charms', pickLabel: 'She wears this', lines: ['What should she wear?', 'Knock, knock! Tap the cocoon 3 times.'], intro: 'Pick something for her to wear. Then wake her up!',
      host: '🐛', hostLabel: 'Mo the caterpillar', emoji: '🦋', done: ['Mo has wings now!', 'Good night, everybody!', 'What a ball!'][play], last: ['Last butterfly! You can do it.', 'Last bedtime! You can do it.', 'Last dance! You can do it.'][play], finale: 3600, askSize: 4.700, cheerAt: [50, 46],
      read: function (o, nm) { var k = KIND.filter(function (q) { return o[q] != null; })[0]; if (!k || !MODES[k]) fail('butterflygarden', nm + ' needs one of `dots`, `bugs`, `ball`'); var r = MODES[k].read(o, nm); r.kind = k; return r; },
      action: function (G) { return MODES[G.r.kind].action; }, check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { return MODES[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 26, 100, 98, 3, true), st = X.stage, h, born = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 34, h: 58, x: 50, y: 64, label: 'A cocoon', hand: [58, 72], onTap: function (k) { born = k; fx.boom(st, k > 2 ? 'petal' : 'spark', 50, 62, { n: 8 + k * 8 }); if (k > 2) fx.boom(st, 'ring', 50, 64, { size: 2 }); X.say(['Mmm? Who is there?', 'Crick, crack...', 'Surprise!'][k - 1]); } });
        h = MODES[X.r.kind].scene(X, V); var draw = h.draw; h.draw = function () { if (!X.started()) { V.set(cocoon(50, 72, born)); return; } draw(); }; return h;
      }
    };
    ['data', 'say', 'ask', 'win', 'why', 'steps', 'lesson', 'how'].forEach(function (k) { cfg[k] = fork(k); });
    return K.build('butterflygarden', spec, cfg);
  });
})();
