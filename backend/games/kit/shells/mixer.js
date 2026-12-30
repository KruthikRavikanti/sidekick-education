/* Sidekick game shell: mixer. Paint Shop (grade 6). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Norman the chameleon wants to vanish. He is one color, made from a recipe of two paints. The child lifts a real can, tips it over the
   glass pot (one glug is one scoop), stirs with a finger and paints the wall. The right mix hides him: only his eyes and his hat are left.
   A mix that is off leaves him sitting there in plain sight. Finished walls stay, with his eyes on them.
     recipe: [2, 3], make: { a: 4 }                    scoops of the first and second paint; the new pot must have 4 of the first (or { b: n })
     recipe: [6, 9], make: { a: 2 }                    a smaller pot works too
     recipe: [3, 2], pick: [[6, 4], [5, 4], [6, 5]]    three closed tins with their scoops on them. A tin that is lifted lines its drops up in
                                                       batches; the right one goes on the wall. Exactly one has the ratio of the recipe. Never the last round.
     trap                                              scoops of the OTHER paint in the known slip (default: the same amount added to both), or the number of a tin
   Scoops are 1 to 16.   Round keys: the ones above, teach, ask, why, win, say, hint or hints, tag.
   Teaching fades: teach 2 shows a place for every drop, batch by batch, teach 1 rings every full batch, after that nothing until a miss.
   Game keys: title, emoji, premise, outro, hint or hints, tag, hats (six emoji), play (false: no warm-up), rounds (3 to 6). The last round may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, fail = K.fail, MAX = 16, INK = '#16262b', TEAL = '#0f6f78', CORAL = '#f0532f', uid = 0;
  var gcd = function (x, y) { return y ? gcd(y, x % y) : x; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, n2 = function (v) { return Math.round(v * 100) / 100; };

  // first paint, what the two make half and half, second paint
  var PAIRS = [['red', '#e23b2e', '#ff8a1c', '#ffd238', 'yellow'], ['blue', '#2b74d8', '#35ad62', '#ffd238', 'yellow'], ['red', '#e23b4c', '#9a4cc4', '#3277d8', 'blue'], ['blue', '#2b74d8', '#86bdf2', '#fdfbf4', 'white'], ['red', '#e23b4c', '#f78da4', '#fdfbf4', 'white']];
  var tone = function (pair, f) { return f <= 0.5 ? P.mix(pair[3], pair[2], f * 2) : P.mix(pair[2], pair[1], f * 2 - 1); };

  K.look('mixer', { sound: 'bubble|2', fx: 'splash', host: '🧑‍🎨', sleek: { bg: ['#fbf4e6', '#ecdfc8'], acc: TEAL, acc2: '#ffb347', light: true, pattern: 'none', crew: { style: 'bun', gear: 'none', skin: '#a5683f', hair: '#2a1a18', top: CORAL } }, art: function (p) {
    var H = p.T, t = p.top, g = P.grad(['#fffaf0', '#f3e7d2', '#e9d9bd']), b = P.grad(['#2f8a90', '#1d6a71', '#134c53']), s = g.def + b.def + D.rect(0, 0, 100, H, g.url), i, x, y, r = 5;
    // a white brick wall in the morning sun, with the shadow of a tree
    for (y = 1, i = 0; y < t + 57; y += 5, i++) for (x = i % 2 ? -6 : 0; x < 100; x += 12) { r = (r * 57 + 23) % 211; s += D.rect(x + 0.4, y + 0.4, 11.2, 4.2, r % 5 ? '#ffffff' : '#ead9bb', 0.5, 'opacity="' + (0.16 + (r % 7) * 0.05) + '"'); }
    s += D.poly([[-10, t + 57], [34, 0], [60, 0], [16, t + 57]], '#fffbe0', 'opacity=".4"') + D.poly([[30, t + 57], [74, 0], [82, 0], [38, t + 57]], '#fffbe0', 'opacity=".35"');
    for (i = 0; i < 26; i++) { r = (r * 57 + 23) % 211; x = 70 + (r % 34); r = (r * 57 + 23) % 211; y = 10 + (r % 42); s += '<ellipse cx="' + x + '" cy="' + y + '" rx="4.4" ry="1.7" fill="#7d9a78" opacity=".13" transform="rotate(' + (r % 180) + ' ' + x + ' ' + y + ')"/>'; }
    // paint has been running down this wall for years
    [['#e23b2e', 0, 9, 20], ['#ff8a1c', 9, 8, 25], ['#ffd238', 17, 9, 17], ['#35ad62', 26, 7, 23], ['#2b74d8', 33, 9, 19], ['#9a4cc4', 42, 7, 26], ['#f78da4', 49, 9, 18], ['#e23b2e', 58, 7, 22], ['#ffd238', 65, 9, 25], ['#35ad62', 74, 8, 18], ['#2b74d8', 82, 9, 24], ['#ff8a1c', 91, 9, 19]].forEach(function (q, k) {
      var x0 = q[1], w = q[2], h = q[3], m = x0 + w * (0.3 + (k % 3) * 0.2), e = P.dark(q[0], 0.16);
      s += D.path('M' + x0 + ' 0h' + (w + 0.4) + 'v' + (h - 9) + 'q-.4 2.600 -2 2.400q-1.200 0 -1.400 2.400V' + (h - 1.5) + 'a1.600 1.600 0 0 1 -3.200 0V' + (h - 5) + 'q-.2 -2.400 -1.300 -2.600q-1.700 0 ' + n2(7.9 - w) + ' -3z', q[0]) + D.line(x0 + 1.2, 1, x0 + 1.2, h - 11, '#ffffff', 0.7, 'opacity=".45"') + D.line(x0 + w - 0.1, 0, x0 + w - 0.1, h - 10, e, 0.35, 'opacity=".5"') + (k % 4 === 1 ? D.circ(m, h + 2.6, 0.9, q[0]) : ''); });
    // the bench: old blue wood that has seen every color there is
    s += D.rect(0, t + 55.4, 100, 3, 'rgba(22,38,43,.18)') + D.rect(0, t + 56.4, 100, H, b.url) + D.rect(0, t + 56.4, 100, 1.5, '#7cc6c4') + [t + 78, t + 100, t + 122].map(function (v) { return D.line(0, v, 100, v, '#0d3a40', 0.5, 'opacity=".6"') + D.line(0, v + 0.6, 100, v + 0.6, '#5fb0b0', 0.25, 'opacity=".6"'); }).join('');
    [[5, 62, 2.4, 0], [30, 60.5, 1.4, 2], [70, 61.5, 1.9, 5], [95, 63, 2.6, 4], [97, 88, 2, 1], [3, 91, 1.6, 6], [31, 91, 1.2, 3], [68, 90.5, 1.5, 0]].forEach(function (q, k) { var c = ['#e23b2e', '#ff8a1c', '#ffd238', '#35ad62', '#5aa2f0', '#b06fd6', '#f78da4'][q[3]]; s += D.oval(q[0], t + q[1], q[2] * 1.5, q[2] * 0.7, c) + D.oval(q[0] - q[2] * 0.4, t + q[1] - q[2] * 0.2, q[2] * 0.5, q[2] * 0.16, '#ffffff', 'opacity=".5"') + D.circ(q[0] + q[2] * 1.9, t + q[1] + 0.6 + (k % 2), q[2] * 0.25, c); });
    return s + norman(19, t + 20.2, 0.88, '#ff8a1c', { look: [50, 60] });   // he is on the cover, and hidden (of course) once the game is on
  } });

  /* ------------------------------------------------ Norman. Feet at (x, y), about 26 wide and 13 tall at size 1, looking right.
     o.gone 0 to 1: how much of him is hidden. o.look [x, y]: where his eye points. o.mood: '', 'shut', 'wide'. o.flat: a roller went over him */
  var norman = function (x, y, s, c, o) {
    o = o || {}; var fill = c.charAt(0) === '#' ? P.grad([P.light(c, 0.22), c, P.dark(c, 0.1)]) : { url: c, def: '' }, e = c.charAt(0) === '#' ? P.dark(c, 0.42) : '#3b2a55', show = 1 - (o.gone || 0), ex = 7.6, ey = -9.2, a = o.look ? Math.atan2(o.look[1] - (y + ey * s), o.look[0] - (x + ex * s)) : -0.3, body;
    var sk = 'stroke="' + e + '" stroke-width=".45"', limb = function (d) { return D.path(d, 'none', 'stroke="' + e + '" stroke-width="2.5"') + D.path(d, 'none', 'stroke="' + (c.charAt(0) === '#' ? P.dark(c, 0.08) : c) + '" stroke-width="1.7"'); };
    var tail = 'M-5.600 -4.700C-10 -7.400 -15.400 -5 -14.600 -.9C-14 2.300 -9.300 2.200 -9.200 -.6C-9.200 -2.800 -12 -2.900 -11.900 -1';
    body = limb('M-3 -4L-5.200 -2.200L-3.900 -.5L-2 -.5') + limb('M5 -4.200L3 -2.200L4.600 -.5L6.400 -.5') + D.path(tail, 'none', 'stroke="' + e + '" stroke-width="3.1"') + D.path(tail, 'none', 'stroke="' + fill.url + '" stroke-width="2.300"').replace('url(', 'url(')
      + D.path('M-7 -3.600Q-7.600 -8.400 -2.400 -9.700Q1 -10.500 3.400 -9.400Q3.600 -13 6.800 -14.200Q8.800 -13.600 10 -11.600Q12.900 -9.600 13.700 -7.300Q13.900 -6.200 12.500 -5.900Q9.600 -5.300 7.200 -5.300Q5.600 -3.300 2.400 -2.700Q-2.600 -1.900 -7 -3.600Z', fill.url, sk)
      + D.path('M-5 -8.300l.7 -1.300 .8 .8M-2.700 -9.400l.8 -1.300 .8 1M-.4 -9.900l.9 -1.200 .7 1.200', 'none', sk) + (o.plain ? '' : D.path('M-4.600 -4.100q.6 -2.400 .2 -3.900M-1.700 -3.500q.8 -2.900 .3 -4.900M1.400 -3.500q.7 -2.700 .4 -4.700', 'none', 'stroke="' + e + '" stroke-width=".9" opacity=".34"')) + D.path('M13 -6.700Q10.600 -6 8.600 -6.700', 'none', sk);
    var eye = D.circ(ex, ey, 2.5, c.charAt(0) === '#' ? P.light(c, 0.12) : '#fff2c4', sk + ' opacity="' + show + '"') + D.circ(ex, ey, 1.75, '#ffffff', o.gone ? 'stroke="' + INK + '" stroke-width=".3"' : '') + (o.mood === 'shut' ? D.circ(ex, ey, 1.75, c.charAt(0) === '#' ? P.dark(c, 0.12) : '#c9a45c') + D.line(ex - 1.5, ey + 0.2, ex + 1.5, ey + 0.2, INK, 0.5) : D.circ(ex + Math.cos(a) * 0.75, ey + Math.sin(a) * 0.75, o.mood === 'wide' ? 0.6 : 0.85, INK) + D.circ(ex + Math.cos(a) * 0.75 - 0.25, ey + Math.sin(a) * 0.75 - 0.3, 0.25, '#ffffff'));
    var hat = o.hat ? '<g transform="rotate(10 7 -14)">' + D.pic(o.hat, 6.2, o.hat === '🎀' ? -15 : -17, 7) + '</g>' : '';
    return '<g transform="translate(' + n2(x) + ' ' + n2(y) + ') scale(' + n2(s) + ' ' + n2(s * (1 - 0.55 * (o.flat || 0))) + ')"><g ' + (o.more || '') + '>' + fill.def + (o.gone ? '<g opacity="' + n2(Math.max(0.09, show)) + '">' + body + '</g>' : body) + eye + hat + '</g></g>';
  };
  var drop = function (x, y, r, c, more) { return '<path d="M' + n2(x) + ' ' + n2(y - r * 1.35) + 'c' + n2(r * 0.55) + ' ' + n2(r * 0.8) + ' ' + n2(r) + ' ' + n2(r * 1.05) + ' ' + n2(r) + ' ' + n2(r * 1.55) + 'a' + n2(r) + ' ' + n2(r * 0.95) + ' 0 0 1 ' + n2(-2 * r) + ' 0c0 ' + n2(-r * 0.5) + ' ' + n2(r * 0.45) + ' ' + n2(-r * 0.75) + ' ' + n2(r) + ' ' + n2(-r * 1.55) + 'z" ' + (c ? 'fill="' + c + '" stroke="' + P.dark(c, c === '#fdfbf4' ? 0.5 : 0.3) + '" stroke-width="' + n2(Math.max(0.28, r * 0.14)) + '"' : 'fill="rgba(22,38,43,.06)" stroke="rgba(22,38,43,.6)" stroke-width="' + n2(Math.min(0.4, r * 0.2)) + '" stroke-dasharray="' + n2(r * 0.5) + ' ' + n2(r * 0.36) + '"') + ' ' + (more || '') + '/>'; };
  // a paint can. The turning point is the lip it pours from: side -1 pours to the right, side 1 pours to the left
  var can = function (sx, sy, ang, side, c, name, lid) {
    var m = P.grad(['#aebcc2', '#f5f9fa', '#cfd9dd', '#8d9ca3'], 'flat'), w = 8, h = 15.5;
    return m.def + '<g transform="translate(' + n2(sx) + ' ' + n2(sy) + ') rotate(' + n2(ang) + ') translate(' + n2(side * w) + ' ' + h + ')">' + (ang ? '' : D.oval(0, 0.3, 9, 1.2, 'rgba(6,30,34,.35)') + D.path('M-7.600 -13.500q-3.600 8 7.600 8.500q11.200 -.5 7.600 -8.500', 'none', 'stroke="#73848c" stroke-width=".55"'))
      + D.rect(-w, -h, 2 * w, h, m.url, 1) + D.rect(-w, -h + 4, 2 * w, 8, c) + D.rect(-w, -h + 4, 2 * w, 1, '#ffffff', 0, 'opacity=".35"') + D.rect(-w - 0.4, -h - 0.4, 2 * w + 0.8, 1.7, '#dfe7ea', 0.8, 'stroke="#8d9ca3" stroke-width=".25"') + D.rect(-w, -1.3, 2 * w, 1.3, '#9fafb6', 0.6)
      + (lid ? D.rect(-w + 0.4, -h - 1.6, 2 * w - 0.8, 1.6, '#c4d0d5', 0.6) : D.oval(0, -h, w - 0.9, 0.9, P.dark(c, 0.12)) + D.path('M' + (-side * 4.6 - 1) + ' -' + h + 'q-.2 5.500 1 5.500t1 -5.500z', c)) + K.txt(0, -h + 9.7, name, 4.3, c === '#ffd238' || c === '#fdfbf4' || lid ? INK : '#ffffff') + '</g>';
  };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var batches = function (n) { return n + (n === 1 ? ' batch' : ' batches'); };

  S.shell.add('mixer', function (spec) {
    var TOTAL = Array.isArray(spec.rounds) ? spec.rounds.length : 0, M = { hat: 0, done: [] };   // what the shop keeps: the hat, and the color of every finished wall
    var COLORS = ['red', 'yellow', 'blue', 'white'], pairOf = function (o, i) { var t = [o.ask, o.why, o.win, o.say].join(' ').toLowerCase(), said = COLORS.filter(function (c) { return new RegExp('\\b' + c + '\\b').test(t); }), hit = said.length ? PAIRS.filter(function (p) { return said.every(function (c) { return p[0] === c || p[4] === c; }); })[0] : null; return hit || PAIRS[(i || 0) % PAIRS.length]; };
    var cfg = {
      picks: ['🎩', '🧢', '👑', '🎓', '🎀', '🪖'], pickKey: 'hats', pickLabel: 'This hat for Norman', lines: ['Pick a hat for Norman.', 'Tap Norman 3 times.'], intro: 'Pick a hat for Norman. Tap him three times.',
      host: '🧑‍🎨', hostLabel: 'The painter', emoji: '🎨', done: 'The mural is called Nobody Here.', last: 'Last wall. No help this time.', askSize: 4.1, cheerAt: [50, 62], height: 122, pickY: 108,
      read: function (o, nm) {
        var rc = o.recipe, mk = o.make || {}, no = function (t) { fail('mixer', nm + ' ' + t); }, i = o.wall != null ? o.wall : +(/\d+/.exec(nm) || [TOTAL])[0] - 1; if (/last/.test(nm)) i = TOTAL - 1;
        if (!Array.isArray(rc) || rc.length !== 2 || !(rc[0] >= 1) || !(rc[1] >= 1) || rc[0] % 1 || rc[1] % 1) no('needs `recipe`: [a, b] in whole scoops');
        var base = { a: rc[0], b: rc[1], wall: i, pair: pairOf(o, o.wall != null ? i + 2 : i) };
        if (Array.isArray(o.pick)) {
          if (/last/.test(nm) && o.wall == null) no('cannot be a pick round');
          var same = function (t) { return Array.isArray(t) && t.length === 2 && t[0] >= 1 && t[1] >= 1 && t[0] * rc[1] === t[1] * rc[0]; }, good = o.pick.map(same), ans = good.indexOf(true);
          var add = o.pick.map(function (t, j) { return !good[j] && Array.isArray(t) && t[0] - rc[0] === t[1] - rc[1]; }).indexOf(true), tr = o.trap == null ? add : +o.trap;
          if (o.pick.length !== 3 || good.filter(Boolean).length !== 1 || !(tr >= 0 && tr < 3) || tr === ans || o.pick.some(function (t) { return !Array.isArray(t) || !(t[0] >= 1 && t[1] >= 1 && t[0] <= MAX && t[1] <= MAX); })) no('is a pick round: it needs three tins [a, b], exactly one in the same ratio as the recipe, and a `trap` tin (or one that adds the same to both)');
          return Object.assign(base, { kind: 'pick', pick: true, tins: o.pick, ans: ans, trap: tr, k: o.pick[ans][0] / rc[0], A: o.pick[ans][0], B: o.pick[ans][1], ga: rc[0], gb: rc[1] });
        }
        var onA = mk.a != null, n = +(onA ? mk.a : mk.b), one = onA ? rc[0] : rc[1], other = onA ? rc[1] : rc[0], need = n * other / one;
        if (!(n >= 1) || n % 1 || n === one || need % 1 || n > MAX || need > MAX) no('needs `make` { a: n } or { b: n } that gives whole scoops, up to ' + MAX + ', and is not the recipe itself');
        var trap = o.trap == null ? other + (n - one) : +o.trap;
        if (o.trap == null && trap < 1) trap = need === 1 ? 2 : need - 1;
        if (!(trap >= 1) || trap % 1 || trap > MAX || trap === need) no('needs a `trap` from 1 to ' + MAX + ' that is not the answer (got ' + trap + ')');
        var k = n / one, g = k % 1 === 0 ? 1 : gcd(rc[0], rc[1]);
        return Object.assign(base, { kind: k < 1 ? 'small' : 'big', onA: onA, n: n, need: need, A: onA ? n : need, B: onA ? need : n, tA: onA ? n : trap, tB: onA ? trap : n, k: k, g: g, ga: rc[0] / g, gb: rc[1] / g });
      },
      data: function (G) { return G.r.pick ? { pick: null } : { a: 0, b: 0 }; },
      say: function (G) { return G.r.pick ? 'Lift a tin and look at its batches. Put the right one on the wall.' : G.r.k < 1 ? 'A small pot this time. Same color, fewer scoops.' : 'Tip the cans over the pot. Then stir.'; },
      ask: function (G) { var r = G.r, p = r.pair, A = p[0], B = p[4]; return 'Norman is ' + r.a + ' ' + A + ' for every ' + r.b + ' ' + B + '. ' + (r.pick ? 'Which tin hides him?' : (r.k < 1 ? 'Small pot, only ' : 'This pot gets ') + r.n + ' ' + (r.onA ? A : B) + '.'); },
      action: 'Paint it!',
      win: function (G) { var r = G.r; return 'Norman is gone! ' + (r.k < 1 ? r.A + ' and ' + r.B + ' is the same recipe as ' + r.a + ' and ' + r.b + ', only less.' : r.A + ' and ' + r.B + ' is ' + (r.k % 1 ? 'the same recipe as ' : batches(r.k) + ' of ') + r.a + ' and ' + r.b + '.'); },
      why: function (G) { var r = G.r; return r.pick ? 'Adding the same number to both changes the color. Look for full batches of ' + r.a + ' and ' + r.b + '.' : (r.k < 1 ? 'Taking' : 'Adding') + ' the same number of scoops changes the color. Every batch needs ' + r.ga + ' ' + r.pair[0] + ' and ' + r.gb + ' ' + r.pair[4] + '.'; },
      // "Watch one first!": what to do, and what the parts are
      how: function (G) {
        var r = G.r, one = r.ga + r.gb; if (r.pick) return ['Lift a tin. Its drops line up in batches.', { at: 1, say: 'Full batches, nothing left over. That one!' }];
        return ['Tip a can. One glug is one scoop.', { at: one, say: 'One batch! Stir it: just like Norman.' }].concat(r.A / r.ga > 1 ? [{ at: one + 1, say: 'The same batch again.' }] : []);
      },
      // "Let's do one together": why it works, with this round's numbers
      lesson: function (G) {
        var r = G.r, A = r.pair[0], B = r.pair[4], one = r.ga + r.gb, m = r.A / r.ga;
        if (r.pick) { var t = r.tins[r.trap], x = t[0] - r.a; return [r.A + ' and ' + r.B + ' is ' + batches(r.k) + ' of ' + r.a + ' and ' + r.b + '. Nothing is left over.', { at: 1, say: t[0] + ' and ' + t[1] + ' is not. ' + (x === t[1] - r.b ? 'It adds ' + x + ' to both, and that changes the color.' : 'Its color is off.') }]; }
        if (r.g === 1) return ['This pot gets ' + r.n + ' ' + (r.onA ? A : B) + '. A batch has ' + (r.onA ? r.a : r.b) + ', so make ' + batches(m) + '.', { at: one, say: 'One batch in. Stir it, and the color fits.' }, { at: one + 1, say: 'A whole batch again keeps it. ' + r.A + ' ' + A + ' and ' + r.B + ' ' + B + '.' }];
        return [r.a + ' and ' + r.b + ' is really ' + r.g + ' small batches of ' + r.ga + ' and ' + r.gb + '.', { at: r.ga, say: 'This pot gets ' + r.n + ' ' + (r.onA ? A : B) + '. That is ' + (m === 1 ? 'just 1 small batch.' : m + ' small batches.') }, { at: one, say: 'Stir. A smaller pot, the same color!' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, m; if (r.pick) return [{ drag: 'tin' + (slip ? r.trap : r.ans), to: 'wall' }];
        if (slip) return [{ tap: 'moreA', times: r.tA }, { tap: 'moreB', times: r.tB }]; m = r.A / r.ga;
        if (!G.demo) return [{ tap: 'moreA', times: r.A }, { tap: 'moreB', times: r.B }];
        for (i = 0; i < m; i++) { out.push({ tap: 'moreA', times: r.ga }, { tap: 'moreB', times: r.gb }); if (!i || i === m - 1 && !G.o.quick) out.push({ tap: 'stir', show: [42, 72, 58, 82] }); } return out;
      },
      check: function (r, d) { return r.pick ? d.pick === r.ans : d.a === r.A && d.b === r.B; }, trap: function (r, d) { return r.pick ? d.pick === r.trap : d.a === r.tA && d.b === r.tB; },
      ready: function (r, d) { return r.pick ? d.pick != null : d.a > 0 && d.b > 0; },
      scene: function (X) { return scene(X, M, TOTAL); }
    };
    var def = K.build('mixer', spec, cfg), own = def.demo, asked = (spec.rounds || []).concat((spec.rounds[TOTAL - 1] || {}).alt || []).map(function (q) { return String(q.recipe); });
    // the pot of a lesson: the same job with a recipe this game does not ask
    def.demo = function (i, easy) {
      var o = i < TOTAL - 1 ? spec.rounds[i] : { recipe: [2, 3], make: { a: 4 } }, r = cfg.read(o, 'round ' + (i + 1)), list = r.pick ? [[[1, 2], [[3, 6], [2, 3], [4, 5]]], [[3, 1], [[5, 3], [6, 2], [4, 2]]]] : r.k < 1 ? [[[8, 6], 4], [[6, 4], 3]] : [[[1, 2], 2], [[3, 1], 6], [[1, 4], 2]];
      var v = list.filter(function (q) { return asked.indexOf(String(q[0])) < 0; })[0]; if (!v) return own(i, easy);
      var q = { recipe: v[0], wall: i, hint: 'Make whole batches.', quick: !!easy }; if (r.pick) q.pick = v[1]; else q.make = { a: v[1] };
      return K.build('mixer', Object.assign({}, spec, { rounds: [q, q, q], example: q }), cfg).demo(0, easy);
    };
    return def;
  });

  var WY = 26.6, WH = 25.4, POT = [33, 67, 64, 89], REST = [[23, 73.5], [77, 73.5]], ROW = [100.6, 112.6];
  var scene = function (X, M, total) {
    var r = X.r, st = X.stage, d = X.d, p = r.pair, CA = p[1], CB = p[3], want = r.a / (r.a + r.b), mine = tone(p, want), wall = X.demo ? Math.min(r.wall, total - 1) : X.index, start = function () { return X.started(); };
    var VW = K.view(X, 0, 24, 100, 34, 3, true), VT = K.view(X, 0, 90, 100, 32, 4), VB = K.view(X, 0, 40, 100, 54, 5), taps = 0, look = null, stir = 0, act = null, bad = false, won = false, hold = null, pose = [null, null], paddle = null, swirl = 0, fresh = -1, i;
    var help = function () { return X.teach >= 2 || X.help; }, group = function () { return X.teach >= 1 || X.help || bad || X.won(); };
    var CW = 40, SW = (94 - CW - 1.4 * (total - 1)) / (total - 1), px = function (j) { return 3 + j * (SW + 1.4) + (j > wall ? CW - SW : 0); }, NX = px(wall) + CW / 2 + 0.6, NY = WY + WH - 2.6;
    // the difference is pushed further than real paint would, so a mix that is off can be seen to be off
    var shown = function (a, b) { if (!(a + b)) return want; if (!a || !b) return a ? 1 : 0; var f = a / (a + b), dv = f - want; return Math.abs(dv) < 1e-9 ? want : lim(want + (dv > 0 ? 1 : -1) * Math.max(0.16, Math.abs(dv) * 3.4), 0.03, 0.97); };
    var hue = function () { return r.pick ? tone(p, d.pick == null ? want : shown(r.tins[d.pick][0], r.tins[d.pick][1])) : tone(p, shown(d.a, d.b)); };

    /* ---------- the wall */
    var MOTIF = [function (x, w) { return D.path('M' + (x + 2) + ' 50q' + w * 0.3 + ' -9 ' + w * 0.2 + ' -20M' + (x + w * 0.3) + ' 41q5 -1 6 -6q-5 0 -6 6M' + (x + w * 0.32) + ' 36q-5 -1 -5.500 -6q4.500 .4 5.500 6', 'none'); }, function (x, w) { return D.path('M' + x + ' 47q' + w / 4 + ' -4 ' + w / 2 + ' 0t' + w / 2 + ' 0M' + x + ' 43q' + w / 4 + ' -4 ' + w / 2 + ' 0t' + w / 2 + ' 0M' + x + ' 51q' + w / 4 + ' -4 ' + w / 2 + ' 0t' + w / 2 + ' 0', 'none'); }, function (x, w) { return D.circ(x + w / 2, 33, 3, 'none') + D.path('M' + (x + w / 2) + ' 28.400v-1.200M' + (x + w / 2 + 4.6) + ' 33h1.200M' + (x + w / 2 - 4.6) + ' 33h-1.200M' + (x + w / 2) + ' 37.600v1.200', 'none'); }];
    var finished = function (x, w, c, j) { return D.rect(x, WY, w, WH, c, 1) + D.rect(x, WY, w, 1.2, '#ffffff', 0.6, 'opacity=".3"') + '<g stroke="' + P.dark(c, 0.22) + '" stroke-width=".6" fill="none" opacity=".55">' + MOTIF[j % 3](x, w).replace(/fill="none"/g, '') + '</g>' + norman(x + w / 2 - 1, NY + 0.4, Math.min(0.62, (w - 1) / 18), c, { gone: 1, hat: X.PICKS[M.hat], look: look || [50, 74], mood: (j + swirl) % 5 === 4 ? 'shut' : '' }); };
    var ledge = function (x, w) { return D.rect(x + 1, WY + WH - 2.4, w - 2, 2, '#a96b36', 0.6) + D.rect(x + 1, WY + WH - 2.4, w - 2, 0.6, '#d79a5c', 0.3); };
    var drawWall = function () {
      var s = '', j, x, w, c = mine, x0 = px(wall), k = act ? act.k : 0, cover = act ? act.cover : 0, rx = x0 + CW * cover * k, me = { hat: X.PICKS[M.hat], look: look || (r.pick ? [50, 78] : [50, 80]) };
      for (j = 0; j < total; j++) { x = px(j); w = j === wall ? CW : SW; if (M.done[j] && (j !== wall || X.demo)) { if (j === wall) continue; s += finished(x, w, M.done[j], j); } else if (j !== wall) s += D.rect(x, WY, w, WH, '#ffffff', 1, 'opacity=".72" stroke="#b9a98c" stroke-width=".35" stroke-dasharray="1.6 1.2"') + K.txt(x + w / 2, WY + WH / 2 + 2, j + 1, 5, 'rgba(22,38,43,.28)'); }
      s += D.rect(x0, WY, CW, WH, '#ffffff', 1, 'stroke="' + TEAL + '" stroke-width=".7"');
      if (act) { s += D.rect(x0, WY, CW * cover * k, WH, act.c, 1); for (j = 0; j < 6; j++) if (x0 + 3 + j * 6.6 < rx) s += D.rect(x0 + 2 + j * 6.6, WY + WH - 1, 1.8, k * (2 + (j * 37) % 5), act.c, 0.9); }
      s += ledge(x0, CW);
      if (act) { var over = Math.abs(rx - NX) < 9 && k < 1 ? 1 : 0; if (act.good) { me.gone = act.k >= 1 ? act.g : (rx > NX ? 0.4 : 0); } else if (k >= 1) me.mood = act.shut ? 'shut' : 'wide'; me.flat = over; me.look = act.good && k >= 1 ? [50, 90] : me.look; }
      s += norman(NX, NY, 1.16, c, me);
      if (act && k < 1) s += D.rect(rx - 2.4, WY - 1, 4.8, WH + 2, P.dark(act.c, 0.06), 2.2, 'stroke="' + P.dark(act.c, 0.3) + '" stroke-width=".4"') + D.rect(rx - 1.4, WY, 1, WH, '#ffffff', 0.5, 'opacity=".35"') + D.path('M' + n2(rx) + ' ' + (WY + WH + 1) + 'v3h5v5', 'none', 'stroke="#5d6d73" stroke-width="1"');
      if (r.pick && !act) s += '<g>' + drop(x0 + 4.6, WY + 5.2, 2.9, CA) + drop(x0 + 11.6, WY + 5.2, 2.9, CB) + '</g>' + K.txt(x0 + 4.6, WY + 7.4, r.a, 3.9, INK) + K.txt(x0 + 11.6, WY + 7.4, r.b, 3.9, INK);
      if (X.won() && X.index === total - 1 && !X.demo && act && act.g >= 1) s += D.rect(35, 52.4, 30, 5, '#d8b25a', 0.7, 'stroke="#7a5a1c" stroke-width=".4"') + K.txt(50, 56, 'Nobody Here', 3.4, '#3d2b08');
      VW.set(s);
    };

    /* ---------- the pot and the cans */
    var UNIT = r.pick ? 1 : Math.min(2.2, 21 / Math.max(r.A + r.B, r.tA + r.tB, 1)), level = function () { return POT[3] - 1 - Math.min(22.6, (d.a + d.b) * UNIT); };
    var liquid = function () {
      var n = d.a + d.b; if (!n) return ''; var y = level(), h = POT[3] - 1 - y, x0 = POT[0] + 1.2, w = POT[1] - POT[0] - 2.4, c = hue(), g = P.grad([P.light(c, 0.14), c, P.dark(c, 0.12)]), s = g.def + D.rect(x0, y, w, h, g.url, 1.2), yb = y + h * (d.b / n), q = Math.min(2.4, h * 0.18), k = 1 - stir, sw = swirl % 7;
      if (d.a && d.b && k > 0.02) s += '<g opacity="' + n2(k) + '">' + D.rect(x0, y, w, h, CA, 1.2) + D.path('M' + x0 + ' ' + n2(y) + 'h' + w + 'V' + n2(yb) + 'q-' + w / 8 + ' ' + n2(q) + ' -' + w / 4 + ' 0t-' + w / 4 + ' 0t-' + w / 4 + ' 0t-' + w / 4 + ' 0z', CB) + D.path('M' + (x0 + 4) + ' ' + n2(yb + q * 0.4) + 'q5 ' + n2(-q * 1.6) + ' 9 0t8 ' + n2(-q * 0.8), 'none', 'stroke="' + CA + '" stroke-width="1" opacity=".75"') + D.path('M' + (x0 + 12) + ' ' + n2(yb + q * 1.5) + 'q5 ' + n2(q * 1.4) + ' 10 0t6 ' + n2(q * 0.4), 'none', 'stroke="' + CB + '" stroke-width="1" opacity=".75"') + '</g>';
      if (d.a && d.b && k > 0.02 && k < 1) for (i = 0; i < 3; i++) s += D.path('M' + n2(50 - (10 - i * 3) * Math.cos(sw + i)) + ' ' + n2(y + h / 2 + Math.sin(sw + i) * h * 0.2) + 'q' + (10 - i * 3) + ' ' + n2(h * (i % 2 ? 0.3 : -0.3)) + ' ' + (18 - i * 5) + ' 0', 'none', 'stroke="' + (i % 2 ? CA : CB) + '" stroke-width="1.6" opacity="' + n2(Math.min(0.8, k * 1.2)) + '"');
      return s + D.oval(50, y, w / 2, 1, P.light(k > 0.5 ? (d.b ? CB : CA) : c, 0.25));
    };
    var drawBench = function () {
      if (r.pick || !start()) { VB.set(''); return; } var x0 = POT[0], x1 = POT[1], y0 = POT[2], y1 = POT[3], s = D.oval(50, y1 + 0.6, 19, 1.8, 'rgba(6,30,34,.4)') + D.rect(x0, y0, x1 - x0, y1 - y0, 'rgba(255,255,255,.55)', 2.2) + liquid(), k;
      s += D.path('M' + x0 + ' ' + (y0 - 0.6) + 'V' + (y1 - 2) + 'q0 2 2 2h' + (x1 - x0 - 4) + 'q2 0 2 -2V' + (y0 - 0.6), 'none', 'stroke="#ffffff" stroke-width="1.3"') + D.path('M' + x0 + ' ' + (y0 - 0.6) + 'V' + (y1 - 2) + 'q0 2 2 2h' + (x1 - x0 - 4) + 'q2 0 2 -2V' + (y0 - 0.6), 'none', 'stroke="#7fb0b6" stroke-width=".4"') + D.rect(x0 - 1.4, y0 - 1.6, x1 - x0 + 2.8, 1.6, '#eef8f9', 0.8, 'stroke="#7fb0b6" stroke-width=".35"') + D.rect(x0 + 2, y0 + 2, 1.3, y1 - y0 - 6, '#ffffff', 0.6, 'opacity=".7"');
      // the order, on a strip of tape
      s += '<g transform="rotate(-2 50 70)">' + D.rect(39, 65.6, 22, 9.8, '#fff3bf', 0.5, 'stroke="#d9b64a" stroke-width=".25"') + K.txt(50, 69.6, (r.onA ? r.n : X.won() ? d.a : '?') + ' ' + p[0], 3.7, INK) + K.txt(50, 73.9, (r.onA ? (X.won() ? d.b : '?') : r.n) + ' ' + p[4], 3.7, INK) + '</g>';
      if (paddle) s += D.line(paddle[0], paddle[1], paddle[0] + 5, paddle[1] - 24, '#8a5426', 2) + D.line(paddle[0], paddle[1], paddle[0] + 5, paddle[1] - 24, '#c98d4e', 1.2);
      [0, 1].forEach(function (q) { var o = pose[q] || [REST[q][0], REST[q][1], 0]; if (o[3]) s += D.rect(o[0] - 1.3, o[1], 2.6, Math.max(1, level() - o[1] + 0.6), q ? CB : CA, 1.2) + D.rect(o[0] - 0.8, o[1] + 0.4, 0.6, Math.max(1, level() - o[1] - 0.6), '#ffffff', 0.3, 'opacity=".5"'); });
      [0, 1].forEach(function (q) { var o = pose[q] || [REST[q][0], REST[q][1], 0]; s += can(o[0], o[1], o[2], q ? 1 : -1, q ? CB : CA, q ? p[4] : p[0]); });
      VB.set(s);
    };

    /* ---------- the drops: the recipe, and every scoop that is in the pot, batch by batch. This is the ratio table */
    var ring = function (x, y, w, h, c, dash) { return D.rect(x, y, w, h, c + '1f', 1.6, 'stroke="' + c + '" stroke-width=".55"' + (dash ? ' stroke-dasharray="1.6 1.1"' : '')); };
    var drops = function (o) {   // o: x, w, ya, yb, a, b (drops there), sa, sb (empty places), grouped
      var s = '', per = [r.ga, r.gb], cols = Math.max(Math.ceil(Math.max(o.a, o.sa || 0) / per[0]), Math.ceil(Math.max(o.b, o.sb || 0) / per[1]), 1), big = Math.max(per[0], per[1]), sz, cw, gap = 1.7, c, full = 0;
      if (o.grouped) { sz = Math.min(o.max || 4.4, (o.w - gap * (cols - 1) - cols) / (cols * big)); cw = sz * big + 1; } else sz = Math.min(o.max || 4.4, o.w / Math.max(o.a, o.b, o.sa || 0, o.sb || 0, 1));
      var at = function (q, j) { if (!o.grouped) return o.x + (j + 0.5) * sz; var cc = Math.floor(j / per[q]); return o.x + cc * (cw + gap) + (cw - per[q] * sz) / 2 + (j % per[q] + 0.5) * sz; };
      if (o.grouped) for (c = 0; c < cols; c++) { var ok = o.a >= (c + 1) * per[0] && o.b >= (c + 1) * per[1], some = o.a > c * per[0] || o.b > c * per[1]; if (ok) full += 1; if (ok || (o.show && some)) s += ring(o.x + c * (cw + gap), o.ya - o.up, cw, o.yb - o.ya + o.up * 2, ok ? '#0f8a72' : CORAL, !ok); if (o.num && ok) s += D.circ(o.x + c * (cw + gap) + cw / 2, o.ya - o.up, 1.9, '#0f8a72') + K.txt(o.x + c * (cw + gap) + cw / 2, o.ya - o.up + 1, c + 1, 2.8, '#ffffff'); }
      [[o.a, o.sa || 0, o.ya, CA], [o.b, o.sb || 0, o.yb, CB]].forEach(function (q, z) { for (var j = 0; j < Math.max(q[0], q[1]); j++) s += drop(at(z, j), q[2], Math.min(2, sz * 0.4), j < q[0] ? q[3] : null, fresh === z && j === q[0] - 1 && !fx.calm ? 'class="k-pop"' : ''); });
      return s;
    };
    var pipette = '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5.700" fill="#ffffff" stroke="#b9c8cb" stroke-width=".4"/><g transform="rotate(38 6 6)"><rect x="4.700" y="1.200" width="2.600" height="3" rx="1.200" fill="#f0532f"/><rect x="4" y="3.900" width="4" height=".9" rx=".4" fill="#16262b"/><path d="M5 4.800h2v3.400l-1 2.600 -1 -2.600z" fill="#dff1f3" stroke="#5d6d73" stroke-width=".35"/></g></svg>';
    var drawTable = function () {
      if (!start()) { VT.set(''); return; } var s = '', full = X.won() || help(), e;
      if (r.pick) { order.forEach(function (e, i2) { var x = 3 + i2 * 32, t = r.tins[e], see = seen[e] || X.won() || bad; s += D.rect(x, 91.4, 30, 29.4, '#ffffff', 2.4, d.pick === e ? 'stroke="#ffb347" stroke-width="1"' : 'opacity=".97"') + drop(x + 5, 99.4, 3.5, CA) + drop(x + 5, 112, 3.5, CB) + K.txt(x + 5, 102, t[0], 4.4, INK) + K.txt(x + 5, 114.6, t[1], 4.4, INK) + drops({ x: x + 10, w: 18.6, ya: 100.4, yb: 113, up: 5.4, a: t[0], b: t[1], grouped: see, show: see, max: 3.2 }); }); VT.set(s); return; }
      s += D.rect(3, 91.4, 17, 29.4, '#ffffff', 2.4) + K.txt(11.5, 95, 'Norman', 3, INK) + drop(11.5, ROW[0] + 0.9, 3.7, CA) + drop(11.5, ROW[1] + 0.9, 3.7, CB) + K.txt(11.5, ROW[0] + 3.6, r.a, 4.9, INK) + K.txt(11.5, ROW[1] + 3.6, r.b, 4.9, INK);
      s += D.rect(22, 91.4, 75, 29.4, '#ffffff', 2.4) + K.txt(78, 95, 'your pot', 3, INK);
      var g = group(); s += drops({ x: 25, w: 47, ya: ROW[0] + 0.9, yb: ROW[1] + 0.9, up: 5.6, a: d.a, b: d.b, sa: full || r.onA ? r.A : 0, sb: full || !r.onA ? r.B : 0, grouped: g, show: bad, num: g && r.A / r.ga > 1, max: 4.2 });
      [d.a, d.b].forEach(function (v, q) { var given = r.onA === !q; s += K.txt(78, ROW[q] + 3.2, v || (given ? 0 : '?'), 6.6, bad && !given && v !== r.need || given && v > r.n ? CORAL : INK); }); VT.set(s);
    };
    var draw = function () { drawWall(); drawBench(); drawTable(); fresh = -1; };

    /* ---------- hands */
    var order = r.pick ? K.mix([0, 1, 2], 'tins' + r.tins) : [], seen = {}, tins = {}, keys = {}, col = function (q) { return q ? CB : CA; }, touched = function () { X.wave += 1; act = null; bad = false; X.say(X.askFor()); };
    var glug = function (q) {
      var v = q ? d.b : d.a; if (v >= MAX) { sound('no'); X.say('The can is empty. Sixteen is plenty.'); return false; }
      act = null; bad = false; if (q) d.b += 1; else d.a += 1; d.moved = true; stir *= 0.25; fresh = q; var f0 = group() && d.a && d.b && (q ? d.b % r.gb === 0 && d.a >= d.b / r.gb * r.ga : d.a % r.ga === 0 && d.b >= d.a / r.ga * r.gb);
      sound('pop'); fx.boom(st, 'splash', 50, level(), { n: 7, size: 0.5, colors: [col(q), P.light(col(q), 0.3)] }); if (f0) { sound('ding'); fx.note(st, 50, 88, batches(Math.min(Math.floor(d.a / r.ga), Math.floor(d.b / r.gb))) + '!', '#ffffff'); } return true;
    };
    var pourAt = function (q) { return [q ? 54 : 46, 60.5, q ? -98 : 98, true]; };
    var tip = function (q) { if (!glug(q)) return; if (fx.calm) return; pose[q] = pourAt(q); clearTimeout(tip['t' + q]); tip['t' + q] = setTimeout(function () { if (hold && hold.q === q) return; pose[q] = null; if (st.el.isConnected) draw(); }, 330); };
    var smooth = function () { if (!d.a || !d.b) { sound('no'); X.say(d.a + d.b ? 'Only one color in there. Nothing to stir yet.' : 'The pot is empty. Pour first.'); return; } var w0 = X.wave, s0 = stir; sound('tick'); run(X, 620, function (k) { if (hold) return false; stir = s0 + (1 - s0) * k; swirl += 0.35; paddle = k < 1 ? [50 + Math.cos(k * 14) * 9, level() + 5 + Math.sin(k * 14) * 2] : null; if (X.won()) return false; draw(); }, function () { sound('ding'); X.feel('👀'); if (w0 === X.wave) draw(); }); };
    if (!r.pick) {
      keys.moreA = K.hot(X, 'moreA', 15, 81, 19, 19, 'Tip in one scoop of ' + p[0], function () { tip(0); }); keys.moreB = K.hot(X, 'moreB', 85, 81, 19, 19, 'Tip in one scoop of ' + p[4], function () { tip(1); }); keys.stir = K.hot(X, 'stir', 50, 77, 30, 24, 'Stir the pot', smooth);
      [0, 1].forEach(function (q) { keys['less' + q] = X.g(st.sprite({ id: q ? 'lessB' : 'lessA', html: pipette, w: 10.4, h: 10.4, x: 90, y: ROW[q] + 1, z: 9, label: 'Take one scoop of ' + (q ? p[4] : p[0]) + ' out again', tap: X.act(function () { var v = q ? d.b : d.a; act = null; bad = false; if (!v) { sound('no'); return; } if (q) d.b -= 1; else d.a -= 1; stir *= 0.4; sound('tick'); fx.fly(st, '', [50, level()], [q ? 82 : 18, 74], { html: '<svg viewBox="0 0 10 10">' + drop(5, 5, 2.6, col(q)) + '</svg>', size: 9, ms: 420 }); }) })); });
      // the finger lifts a can by its body. Over the pot it tips, and glugs for as long as it is held there. A finger in the pot stirs
      var el = document.createElement('div'); el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:2cqw;top:54cqw;width:96cqw;height:37cqw;z-index:12'; st.el.appendChild(el);
      var live = function () { return !st.locked && X.started() && !X.won(); }, pt = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, press = function (id) { st.sprites[id].el.click(); };
      var over = function (h) { return Math.abs(h.at[0] + h.off[0] - 50) < 18 && h.at[1] + h.off[1] < 84; };
      var follow = function () { var h = hold; if (!h || h.q == null) return; if (over(h)) { if (!h.on) { h.on = true; touched(); beat(h, 90); } var a = pourAt(h.q); pose[h.q] = [lim(h.at[0] + h.off[0], 43, 57), lim(h.at[1] + h.off[1], 54, 60.5), a[2], (h.q ? d.b : d.a) < MAX]; } else { h.on = false; clearTimeout(h.t); var sx = h.at[0] + h.off[0], near = lim(1 - (Math.abs(sx - 50) - 18) / 14, 0, 1); pose[h.q] = [sx, h.at[1] + h.off[1], (h.q ? -1 : 1) * near * 40, false]; } };
      var beat = function (h, ms) { h.t = setTimeout(function () { if (hold !== h || !h.on || !live() || !st.el.isConnected) return; X.wave += 1; var ok = glug(h.q); h.n += 1; follow(); draw(); st.changed(); if (ok) beat(h, h.n > 5 ? 230 : 340); }, ms); };
      el.addEventListener('pointerdown', function (e) { if (!live() || hold) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } var a = pt(e), q = Math.abs(a[0] - 15) < 11 && a[1] > 68 ? 0 : Math.abs(a[0] - 85) < 11 && a[1] > 68 ? 1 : null; look = a; if (q != null) hold = { q: q, from: a, at: a, off: [REST[q][0] - a[0], REST[q][1] - a[1]], n: 0, id: e.pointerId }; else if (a[0] > POT[0] - 1 && a[0] < POT[1] + 1 && a[1] > POT[2] - 3) hold = { q: null, from: a, at: a, far: 0, id: e.pointerId }; else K.nope(st, a[0], a[1]); });
      el.addEventListener('pointermove', function (e) { var a = pt(e); if (!hold || e.pointerId !== hold.id) return; if (!live()) { drop0(); return; } look = a; var h = hold, step = Math.hypot(a[0] - h.at[0], a[1] - h.at[1]); h.at = a; if (Math.hypot(a[0] - h.from[0], a[1] - h.from[1]) > 2.4) h.moved = true; if (h.q != null) { if (h.moved) follow(); } else if (h.moved) { h.far += step; paddle = [lim(a[0], POT[0] + 3, POT[1] - 3), lim(a[1], Math.min(level() + 2, 86), 87)]; swirl += step * 0.05; if (d.a && d.b) { var was = stir; stir = Math.min(1, stir + step / 70); if (act || bad) touched(); if (was < 1 && stir >= 1) { sound('ding'); X.feel('👀'); } else if (h.far > 9) { h.far = 0; sound('tick'); } } } draw(); });
      var drop0 = function () { var h = hold; hold = null; if (h) clearTimeout(h.t); paddle = null; pose = [null, null]; };
      ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function (e) { var h = hold; if (!h || e.pointerId !== h.id) return; drop0(); if (!live()) return; if (!h.moved && t === 'pointerup') { press(h.q === 0 ? 'moreA' : h.q ? 'moreB' : 'stir'); return; } if (h.q == null && !(d.a && d.b)) { sound('no'); X.say(d.a + d.b ? 'Only one color in there. Nothing to stir yet.' : 'The pot is empty. Pour first.'); } draw(); st.changed(); }); });
      keys.el = el;
    } else {
      var face = function (e) { return '<svg viewBox="-10 -18 20 20" style="overflow:visible;cursor:grab">' + can(8, -15.5, 0, -1, act && act.k >= 1 && d.pick === e || X.won() && e === r.ans ? tone(p, shown(r.tins[e][0], r.tins[e][1])) : '#e8dcc2', act && act.k >= 1 && d.pick === e ? '' : ['A', 'B', 'C'][order.indexOf(e)], !(act && act.k >= 1 && d.pick === e)) + '</svg>'; };
      st.zone({ id: 'wall', x: 3, y: 26, w: 94, h: 27, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: 'The wall', accepts: 'tin', onDrop: function (sp) { if (X.won() || !X.started()) { sp.home(); return; } touched(); d.pick = +sp.id.slice(3); d.moved = true; seen[d.pick] = true; sound('chop'); if (sp.zoneRef) sp.zoneRef._remove(sp); X.draw(); } });
      order.forEach(function (e, i2) { var sp = tins[e] = X.g(st.sprite({ id: 'tin' + e, html: '', w: 19, h: 19, x: 18 + i2 * 32, y: 80, z: 14, drag: true, kind: 'tin', label: 'A tin with ' + r.tins[e][0] + ' ' + p[0] + ' and ' + r.tins[e][1] + ' ' + p[4] })); sp.el.addEventListener('pointerdown', function () { if (seen[e] || !X.started() || X.won() || st.locked) return; seen[e] = true; sound('tick'); X.wave += 1; X.say(X.askFor()); draw(); }); });
    }
    var place = function () { if (keys.el) keys.el.style.pointerEvents = X.started() && !X.won() ? 'auto' : 'none'; if (!r.pick) [d.a, d.b].forEach(function (v, q) { var sp = keys['less' + q]; if (X.started() && !X.won() && v > (X.teach >= 2 && !X.help ? (q ? r.B : r.A) : 0)) sp.show(); else sp.hide(); }); if (!r.pick || !start()) return; order.forEach(function (e, i2) { var sp = tins[e], on = d.pick === e, x = on ? px(wall) + CW / 2 : 18 + i2 * 32, y = on ? 60.6 : 80, z = on ? 14 : 19; sp.set({ html: face(e), w: z, h: z }); if (sp.zoneRef) sp.zoneRef._remove(sp); sp.setHome(x, y); if (!sp.el.classList.contains('sk-held')) sp.moveTo(x, y); }); };

    /* ---------- the warm-up: Norman shows what he can do */
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 76, h: 46, x: 50, y: 66, label: 'Norman', hand: [60, 72], onTap: function (n) { taps = n; fx.boom(st, 'splash', 50, 60, { n: 26, colors: ['#e23b2e', '#ffd238', '#2b74d8', '#35ad62', '#f78da4'] }); fx.note(st, 72, 44, ['Dots?', 'Stripes?', 'Fine.'][n - 1], TEAL); } });
    var warm = function () {
      var dots = '<defs><pattern id="mxd" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#ffd238"/><circle cx="1" cy="1" r=".75" fill="#e23b2e"/><circle cx="2.500" cy="2.500" r=".5" fill="#2b74d8"/></pattern><pattern id="mxs" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><rect width="4" height="4" fill="#f78da4"/><rect width="1.300" height="4" fill="#2b74d8"/><rect x="2.200" width=".9" height="4" fill="#ffd238"/></pattern></defs>', n = X.step() === 1 ? taps : 0;
      VT.set(''); VB.set(''); VW.set(D.oval(50, 91.4, 40, 2.4, 'rgba(22,38,43,.18)') + D.rect(8, 88.6, 84, 3.6, '#a96b36', 1.6) + D.rect(8, 88.6, 84, 1, '#d79a5c', 0.5) + dots + norman(53, 89, 2.7, n === 1 ? 'url(#mxd)' : n === 2 ? 'url(#mxs)' : n === 3 ? '#ff8a1c' : '#9fb58a', { hat: X.step() ? X.PICKS[X.memo.kind] : null, plain: n === 1 || n === 2, look: X.step() ? [80, 60] : [30, 110], mood: n === 3 ? 'shut' : '', more: n ? 'class="k-pop"' : 'class="k-bob"' }));
    };

    /* ---------- paint it: a roller goes over the wall, and over Norman */
    var roll = function (good, then) {
      var c = good ? mine : hue(), small = !r.pick && !good && d.a + d.b < r.A + r.B && Math.abs(shown(d.a, d.b) - want) < 1e-9, w0 = X.wave; if (!r.pick) stir = 1;
      act = { k: 0, g: 0, c: c, good: good, cover: small ? Math.max(0.3, (d.a + d.b) / (r.A + r.B)) : 1 }; sound('chop'); var mineAct = act; for (i = 0; i < 5; i++) fx.fly(st, '', [50, 62], [px(wall) + 5 + i * 7, 36 + i % 3 * 4], { html: '<svg viewBox="0 0 10 10">' + D.circ(5, 5, 2 + i % 2, c) + '</svg>', size: 9, ms: 360 + i * 50 });
      run(X, 900, function (k) { if (act !== mineAct || (!good && w0 !== X.wave)) return false; act.k = k; draw(); }, function () { if (act !== mineAct) return; act.k = 1; fx.boom(st, 'splash', px(wall) + CW - 4, 40, { n: 22, colors: [c, P.light(c, 0.3)] }); if (good) run(X, 600, function (k) { act.g = k; draw(); }, then); else { draw(); then(small); } place(); });
    };
    return {
      picked: function () { M.hat = X.memo.kind; },
      begin: function () { taps = 0; },
      draw: function () { if (X.gate && X.step() > 0) M.hat = X.memo.kind; if (!X.started()) { warm(); place(); return; } draw(); place(); },
      point: function () {
        if (!(X.teach >= 2 || X.help || (X.teach === 1 && !d.moved))) return null; if (hold) return null; if (r.pick) return d.pick === r.ans ? null : [22 + order.indexOf(r.ans) * 32, 82];
        if (d.a === r.A && d.b === r.B) return stir < 1 && X.teach >= 2 ? [52, 80] : null; if (d.a > r.A) return [92, ROW[0] + 4]; if (d.b > r.B) return [92, ROW[1] + 4]; var c = Math.min(Math.floor(d.a / r.ga), Math.floor(d.b / r.gb)); return d.a < (c + 1) * r.ga && d.a < r.A ? [17, 84] : [87, 84];
      },
      miss: function () {
        bad = true; var t = r.pick ? r.tins[d.pick || 0] : [d.a, d.b], more = t[0] / (t[0] + t[1]) > want ? p[0] : p[4]; X.say('Here comes the roller.');
        roll(false, function (small) {
          var ok = !r.pick && Math.abs(shown(d.a, d.b) - want) < 1e-9; act.shut = !small; draw(); sound('toot'); fx.punch(st, NX, 42, 1.08); fx.note(st, lim(NX, 20, 80), 32, small ? 'Brr.' : '?!', CORAL);
          X.say(small ? 'Right color, but it ran out. This pot needs ' + r.n + ' ' + (r.onA ? p[0] : p[4]) + '.' : ok ? 'Right color, but way too much. This pot gets ' + r.n + ' ' + (r.onA ? p[0] : p[4]) + '.' : X.solo ? 'Norman thinks he is hidden. He is not.' : 'Too much ' + more + '. Norman thinks he is hidden.');
        }); X.later(7600, function () { act = null; X.say(X.askFor()); });
      },
      win: function () {
        won = true; bad = false; seen = { 0: 1, 1: 1, 2: 1 }; var last = X.index === total - 1 && !X.demo; X.say('Here comes the roller.');
        roll(true, function () {
          if (!X.demo) M.done[wall] = mine; sound('ding'); fx.boom(st, 'spark', NX, 42, { n: 24, colors: ['#ffffff', P.light(mine, 0.5)] }); fx.punch(st, NX, 42, 1.08); X.say(last ? 'Five walls, no Norman. It is his best work.'.replace('Five', ['', '', '', 'Three', 'Four', 'Five', 'Six'][total] || 'All') : ['Norman is gone. His hat is not.', 'Who said that? There is nobody here.', 'Gone. Please ignore the hat.', 'A perfect hiding spot. With eyes.', 'You see a wall. Norman sees you.'][wall % 5]); draw();
          X.sk.after(900, function () { if (!act) return; swirl += 1; act.shut = true; fx.note(st, lim(NX - 9, 12, 84), 40, 'Shh.', '#ffffff'); draw(); }); if (last) fx.finale(X, ['#e23b2e', '#ffd238', '#2b74d8', '#35ad62']);
        });
      }
    };
  };
})();
