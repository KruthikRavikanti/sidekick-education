/* Sidekick game shell: stiffupperlip. Stiff Upper Lip: a barber shop for moustaches that are waxed until they are one straight bar (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The nose is 0. Along the bar are places: 1, 2, 3 on one side, −1, −2, −3 on the other. What place 1 does, place k does k times, and on the other side of the nose it goes the other way.
     kind: 'bar', at: -3, one: 8        the barber holds place 1 at height 8, under a hot towel. Pull the end, at place −3, to its height: −3 × 8 = −24. Then the towel comes off.
                                        at: −8 to 8, not −1, 0 or 1. one: up to 12 in steps of 0.5. The answer a whole number, no more than 96 up or down (the pole grows with it), so −7 × 6 and 5 × (−12) fit.
                                        The trap makes itself, the sign the other way: both ends up is a smile (CRACK), both ends down a walrus, down and up on one side a noodle.
     kind: 'two', at: [-2, -3], one: 4  two men nose to nose: the end of the first moustache (place −3) holds place 1 of the second. −2 × (−3) × 4 = 24.
     kind: 'sign', at: -2, chew: [3, -4]        he signs with the inked end while he chews: place 1 goes 3 up, then 4 down. Draw both strokes of the pen: −6, then +8. −2(3 − 4) = 2.
     kind: 'sign', at: -3, chew: [2, 0.5], mixed: true     −3 × 2 1/2 as −6 and −1 1/2
     kind: 'sign', div: -2, chew: [8, -6]       (8 − 6) ÷ (−2), the pen sits at place −1/2
                                        The trap makes itself: the first stroke goes through the moustache, the second is copied from his jaw as it is. He has just bought a goat.
                                        Strokes in steps of 0.5, the pen never more than 14 up or down, also in the trap.
   Round keys: kind, at, one, chew, mixed, div; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RED = '#c4262e', NAVY = '#1f3f77', INK = '#20242e', CREAM = '#fffaf0', BRASS = '#c9963b', PENCIL = '#e0407b', serial = 0;
  var f2 = function (v) { return Math.round(v * 100) / 100; }, N = function (v) { v = f2(v); var a = Math.abs(v), w = Math.floor(a), h = a - w === 0.5; return (v < 0 ? '−' : '') + (h ? (w || '') + '½' : a); }, B = function (v) { return v < 0 ? '(' + N(v) + ')' : N(v); };
  var W = function (v) { return N(v).replace(/(\d)½/, '$1 {1/2}').replace('½', '{1/2}'); }, WB = function (v) { return v < 0 ? '(' + W(v) + ')' : W(v); };   // for words on cards, with a stacked half
  var half = function (v) { return typeof v === 'number' && Math.abs(v * 2 - Math.round(v * 2)) < 1e-9; }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clip(k, 0, 1); return k * k * (3 - 2 * k); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  K.look('stiffupperlip', { sound: 'wood|1', fx: 'zing', sleek: { bg: ['#f2f8ee', '#c9dfca'], acc: RED, acc2: NAVY, light: true, pattern: 'none', crew: { style: 'bun', gear: 'glasses', skin: '#8d5a3b', hair: '#1d1a22', top: '#ffffff' } }, art: function (p) {
    var t = p.top, H = p.T, i, j, s = '', w = P.grad(['#f6fbf2', '#e2efdc']), c = P.grad(['#a9cdb0', '#7fb08c']); s += w.def + c.def + D.rect(0, 0, 100, H, w.url);
    for (i = 0; i < 11; i++) for (j = 0; j < 14; j++) s += D.rect(i * 10 - (j % 2) * 5 + 0.3, j * 5.500 + 0.3, 9.400, 4.900, '#ffffff', 0.500, 'opacity=".5"');
    s += D.rect(0, t + 52, 100, H, c.url) + D.rect(0, t + 51, 100, 1.800, '#ffffff') + D.rect(0, t + 52.600, 100, 0.700, RED); for (i = 0; i < 17; i++) s += D.line(i * 6 + 2, t + 55, i * 6 + 2, H, '#ffffff', 0.4, 'opacity=".45"');
    // the big mirror with bulbs, and a barber pole on each side
    s += D.rect(22, t - 1, 56, 60, BRASS, 20) + D.rect(24, t + 1, 52, 56, '#dff1f2', 18) + D.path('M31 ' + (t + 22) + 'l16 -17M34 ' + (t + 31) + 'l25 -27', 'none', 'stroke="#ffffff" stroke-width="2.500" opacity=".7"');
    return s;
  } });

  // the shop people, one a round: skin, hair, what sits on the eye
  var MEN = [['#f0c3a0', '#2b1a12', 'mono'], ['#8d5a3b', '#17131a', 'specs'], ['#f3c7a5', '#b5521f', 'none'], ['#c68a5e', '#4b4552', 'mono'], ['#eab58e', '#6b3f1f', 'specs'], ['#5e3a26', '#8d8894', 'none']];
  var who = function (i) { return MEN[i % MEN.length]; };
  // a head with its nose at 0, 0. It is 30 wide and about 40 tall. mood: calm, wow, proud, chew
  var head = function (m, mood, hat, o) {
    o = o || {}; var sk = m[0], dk = P.dark(sk, 0.18), g = P.grad([P.light(sk, 0.18), sk, dk]), s = g.def, q, jaw = o.jaw || 0;
    s += D.path('M-24 33q2 -14 14 -16h20q12 2 14 16z', '#ffffff') + [-17, -8, 1, 10].map(function (x) { return D.path('M' + (x + 1) + ' 33l' + (x < -4 ? 3 : x < 4 ? 0 : -3) + ' -15.500h3.200l' + (x < -4 ? -1 : x < 4 ? 1.500 : 3) + ' 15.500z', RED, 'opacity=".85"'); }).join('') + D.rect(-6, 10, 12, 9, dk, 3) + D.rect(-8, 15.500, 16, 3.600, CREAM, 1.800);
    s += D.oval(-13.800, -4, 2.800, 3.900, dk) + D.oval(13.800, -4, 2.800, 3.900, dk) + '<path d="M-13.500 -8q0 -14 13.500 -14t13.500 14q.4 10 -3 ' + (16 + jaw) + '-3.600 6.500 -10.500 6.500t-10.500 -6.500q-3.400 -6 -3 -16z" fill="' + g.url + '"/>';
    s += D.path('M-14 -6q-1.200 -13 5 -15.500q9 -4 18 0q6.200 2.500 5 15.500q-1.600 -1 -2 -5q-1 -4.500 -4 -5.500q-7 2 -15 0q-4 1 -5 5.500q-.4 4 -2 5z', m[1]);
    for (q = -1; q < 2; q += 2) {
      if (mood === 'wow') s += D.circ(q * 5.200, -7.200, 2.800, '#ffffff') + D.circ(q * 5.200, -7.200, 1.200, INK) + D.path('M' + (q * 5.200 - 3) + ' -12.200q3 -2 6 0', 'none', 'stroke="' + m[1] + '" stroke-width="1.300"');
      else if (mood === 'proud') s += D.path('M' + (q * 5.200 - 2.600) + ' -7q2.600 2 5.200 0', 'none', 'stroke="' + INK + '" stroke-width=".9"') + D.path('M' + (q * 5.200 - 3) + ' -11q3 -1.700 6 0', 'none', 'stroke="' + m[1] + '" stroke-width="1.300"');
      else s += D.circ(q * 5.200, -7, 2.300, '#ffffff') + D.circ(q * 5.200 + (o.look || 0), -6.500, 1.150, INK) + D.rect(q * 5.200 - 2.600, -9.700, 5.200, 2.400, sk) + D.line(q * 5.200 - 2.500, -7.300, q * 5.200 + 2.500, -7.300, dk, 0.7) + D.path('M' + (q * 5.200 - 3) + ' -10.600h6', 'none', 'stroke="' + m[1] + '" stroke-width="1.300"');
    }
    if (m[2] === 'mono' && mood !== 'wow') s += D.circ(5.200, -7, 3.700, 'rgba(255,255,255,.25)', 'stroke="' + BRASS + '" stroke-width=".7"') + D.path('M8.700 -5.500q3 6 1.500 14', 'none', 'stroke="' + BRASS + '" stroke-width=".35"');
    if (m[2] === 'mono' && mood === 'wow') s += D.circ(11.500, 11, 3.300, 'rgba(255,255,255,.4)', 'stroke="' + BRASS + '" stroke-width=".7"');
    if (m[2] === 'specs') s += D.circ(-5.200, -7, 3.600, 'none', 'stroke="' + NAVY + '" stroke-width=".7"') + D.circ(5.200, -7, 3.600, 'none', 'stroke="' + NAVY + '" stroke-width=".7"') + D.line(-1.600, -7.300, 1.600, -7.300, NAVY, 0.7);
    s += mood === 'wow' ? D.oval(0, 9, 2.200, 2.700, '#7a1f2c') : D.path('M-3.200 ' + (7.600 + jaw * 0.6) + 'q3.200 ' + (mood === 'proud' ? 2 : 0.3) + ' 6.400 0', 'none', 'stroke="#8a3a3a" stroke-width=".9"');
    if (hat) s += D.pic(hat, 0, -25.500, 15);
    return s;
  };
  var nose = function (m) { return D.oval(0, -1.300, 3, 3.500, P.dark(m[0], 0.07)) + D.oval(-0.900, -2.500, 0.900, 1.200, '#ffffff', 'opacity=".45"'); };
  // one straight stretch of waxed moustache from a to b, wa and wb wide. curl: a rolled end that looks up
  var wax = function (a, b, wa, wb, c, curl) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, s; if (ny > 0) { nx = -nx; ny = -ny; }
    s = D.path('M' + f2(a[0] + nx * wa) + ' ' + f2(a[1] + ny * wa) + 'L' + f2(b[0] + nx * wb) + ' ' + f2(b[1] + ny * wb) + 'L' + f2(b[0] - nx * wb) + ' ' + f2(b[1] - ny * wb) + 'L' + f2(a[0] - nx * wa) + ' ' + f2(a[1] - ny * wa) + 'z', c, 'stroke="' + c + '" stroke-width=".6"');
    s += D.line(a[0] + nx * wa * 0.500, a[1] + ny * wa * 0.500, b[0] + nx * wb * 0.400, b[1] + ny * wb * 0.400, '#ffffff', 0.6, 'opacity=".5"') + D.line(a[0] - nx * wa * 0.200, a[1] - ny * wa * 0.200, b[0], b[1], '#ffffff', 0.25, 'opacity=".35"');
    if (curl) { var q = dx < 0 ? -1 : 1; s += D.path('M' + f2(b[0]) + ' ' + f2(b[1]) + 'q' + q * 3.200 + ' .3 ' + q * 2.900 + ' -2.700q-.6 -2.300 ' + -q * 2.600 + ' -1.500', 'none', 'stroke="' + c + '" stroke-width="1.700"'); }
    return s;
  };
  var pill = function (x, y, t, c, sz) { sz = sz || 5; var w = Math.max(8, t.length * sz * 0.600 + 3.600); x = clip(x, w / 2 + 1, 99 - w / 2); return D.rect(x - w / 2, y - sz * 0.720, w, sz * 1.440, c, sz * 0.720, 'stroke="#ffffff" stroke-width=".6"') + K.txt(x, y + sz * 0.360, t, sz, '#ffffff'); };
  var towel = function (x0, x1, y0, y1, up) {
    var g = P.grad(['#ffffff', '#e9eef2']), w = x1 - x0, i, s = g.def, a = up || 0; s += D.path('M' + x0 + ' ' + (y0 + 3) + 'q' + w * 0.250 + ' -5 ' + w * 0.500 + ' -2t' + w * 0.500 + ' -1l1.500 ' + (y1 - y0) + 'q' + -w * 0.250 + ' 4 ' + -w * 0.500 + ' 1.500t' + (-w * 0.500 - 3) + ' .500z', g.url, 'stroke="#c4ced6" stroke-width=".6"');
    s += D.path('M' + (x0 - 0.800) + ' ' + (y1 - 6) + 'q' + (w * 0.250) + ' 2.500 ' + (w * 0.500 + 0.800) + ' .500t' + (w * 0.500 + 0.600) + ' -.500v2.500q' + -w * 0.250 + ' 2.500 ' + -w * 0.500 + ' .500t' + -(w * 0.500 + 0.800) + ' .500z', RED, 'opacity=".85"'); for (i = 1; i < 5; i++) s += D.path('M' + (x0 + w * i / 5) + ' ' + (y0 + 3) + 'q1.500 ' + (y1 - y0) * 0.400 + ' -.500 ' + (y1 - y0 - 10), 'none', 'stroke="#d3dbe2" stroke-width=".7"');
    if (!a) for (i = 0; i < 3; i++) s += D.path('M' + (x0 + w * (0.250 + i * 0.250)) + ' ' + (y0 - 1) + 'q-2 -3 0 -5t0 -5', 'none', 'stroke="#ffffff" stroke-width="1.400" opacity=".85" class="k-bob" style="animation-delay:-' + i * 0.500 + 's"'); return s;
  };
  // the wall of fame: everybody who was straight
  var wall = function (X, x0, y) { var i, n = Math.min(4, X.memo.wall || 0), s = ''; for (i = 0; i < n; i++) { var m = who(i), x = x0 + (i % 4) * 7.600, h = i % 2 ? 6 : -6; s += D.rect(x - 3.300, y - 4, 6.600, 8, BRASS, 0.500) + D.rect(x - 2.700, y - 3.400, 5.400, 6.800, '#f7efe0') + D.circ(x, y - 0.300, 1.800, m[0]) + D.path('M' + (x - 1.800) + ' ' + (y - 0.500) + 'q0 -1.900 1.800 -1.900t1.800 1.900q-1.800 -1.100 -3.600 0z', m[1]) + D.line(x - 2.400, y + h * 0.120 + 0.300, x + 2.400, y - h * 0.120 + 0.300, m[1], 0.800); } return s; };
  var goats = function (X) { var i, n = Math.min(4, X.memo.goats || 0), s = ''; for (i = 0; i < n; i++) s += D.pic('🐐', 92 - i * 9.500, 88.500 - (i % 2) * 1.200, 11); return s; };
  var good = function (X) { if (!X.demo) X.memo.wall = (X.memo.wall || 0) + 1; };

  /* ================================================================ the bar: where does the end come out? */
  var TRUE = function (r) { return r.at.reduce(function (a, b) { return a * b; }, r.one); }, eq = function (r, w) { var f = r.at.concat([r.one]); return f.map(function (v, i) { return i ? (w ? WB(v) : B(v)) : (w ? W(v) : N(v)); }).join('\u00a0×\u00a0'); };
  var KIND = {
    bar: {
      height: 118, action: 'Towel off!',
      read: function (o, no, two) {
        var at = two ? o.at : [o.at]; if (!Array.isArray(at) || at.length !== (two ? 2 : 1) || !at.every(function (v) { return typeof v === 'number' && v % 1 === 0 && Math.abs(v) >= 2 && Math.abs(v) <= (two ? 4 : 8); })) no(two ? 'needs `at`, two places like [-2, -3]' : 'needs `at`, a place from -8 to 8, not -1, 0 or 1');
        if (two && (at[0] > 0 || at[1] > 0 || at[0] < -2 - (at[1] < -2 ? 0 : 1) || at[1] < -3)) no('needs `at` like [-2, -3], [-2, -2] or [-3, -2]'); if (!half(o.one) || !o.one || Math.abs(o.one) > 12) no('needs `one`, a height up to 12 in steps of 0.5, not 0');
        var r = { kind: two ? 'two' : 'bar', at: at, k: at[0], one: o.one }; r.ans = TRUE(r); r.trap = -r.ans; r.minus = at.concat([o.one]).filter(function (v) { return v < 0; }).length; if (r.ans % 1 || Math.abs(r.ans) > (two ? 24 : 96)) no('needs a whole answer from ' + (two ? '-24 to 24' : '-96 to 96') + ', this is ' + r.ans); r.M = Math.abs(r.ans) > 48 ? 96 : Math.abs(r.ans) > 24 ? 48 : 24; r.big = r.M > 48 ? 10 : 5; if (two && Math.abs(at[1] * o.one) > 24) no('goes too high in the middle'); return r;
      },
      like: function (r) { return r.kind === 'two' ? 'two' : r.minus === 2 ? 'both' : r.k < 0 ? 'other side' : 'same side'; },
      data: function () { return { n: 0 }; },
      say: function (r) { return 'Pull the end of the moustache to its height. The nose is 0.'; },
      ask: function (r) { return r.kind === 'two' ? 'Two men, nose to nose. Pull the last end! ' + eq(r, 1) + '\u00a0=\u00a0?' : 'Place 1 is at ' + W(r.one) + '. Where is place\u00a0' + N(r.k) + '? ' + eq(r, 1) + '\u00a0=\u00a0?'; },
      win: function (r) { return eq(r, 1) + ' = ' + N(r.ans) + '. ' + (r.kind === 'two' ? 'Two noses turn it around twice.' : r.minus === 2 ? 'The other side of down is up.' : r.k < 0 ? 'The other side of up is down.' : 'Same side, so it goes the same way.'); },
      why: function (r) { return r.kind === 'two' ? (r.minus === 2 ? 'It turns around at both noses. Turned twice, it goes the first way again.' : 'Three minus signs: it is turned around one more time.') : r.minus === 2 ? 'Place 1 goes down, so the other side goes up. Two minus signs turn it around twice.' : r.k < 0 ? 'Place 1 goes up, so the other side goes down. One minus sign turns it around once.' : 'Place 1 is at ' + W(r.one) + '. On the same side it goes on down: ' + W(r.one) + ', ' + r.k + ' times.'; },
      tell: function (r, d) { if (KIND.bar.trap(r, d)) return null; return d.n * r.ans > 0 ? 'The right way. Now the height: place ' + (r.kind === 'two' ? 'by place, each one is as big as place 1.' : '1 is at ' + W(r.one) + ', and every place adds as much again.') : 'Look at the other side of the nose first. Then count the places.'; },
      how: function (r) { return ['Which way does this end go? Up or down?', { at: 0, say: 'Then how far. Pull it there!' }]; },
      lesson: function (r) {
        var n = KIND.bar.steps(r).reduce(function (a, q) { return a + q.times; }, 0), i, l = []; if (r.kind === 'two') return ['First man: ' + N(r.at[1]) + ' × ' + B(r.one) + ' = ' + N(r.at[1] * r.one) + '. His end is there.', { at: 0, say: 'It holds place 1 of the second man, so again: ' + N(r.at[0]) + ' × ' + B(r.at[1] * r.one) + '.' }, { at: n, say: 'That is ' + N(r.ans) + '. Turned around twice.' }];
        for (i = 1; i <= Math.abs(r.k); i++) l.push(N(r.one * i * (r.k < 0 ? -1 : 1))); return [r.k < 0 ? 'It is one straight bar. ' + (r.one > 0 ? 'Up' : 'Down') + ' on one side is ' + (r.one > 0 ? 'down' : 'up') + ' on the other.' : 'It is one straight bar. On this side everything goes ' + (r.one > 0 ? 'up' : 'down') + '.', { at: 0, say: 'Place by place: ' + l.join(', ') + '.' }, { at: n, say: 'So ' + eq(r, 1) + ' = ' + N(r.ans) + '.' }];
      },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, a = Math.abs(v), w = v > 0 ? 'up' : 'dn', o = []; if (a >= r.big) o.push({ tap: w + '5', times: Math.floor(a / r.big) }); if (a % r.big) o.push({ tap: w + '1', times: a % r.big }); return o; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return Math.abs(d.n - r.trap) <= Math.max(1, Math.abs(r.ans) * 0.150); },   // a finger that stops at 44 for 42 still went the other way
      ready: function (r, d) { return d.n !== 0; },
      scene: function (X) { return bar(X); }
    },
    sign: {
      height: 118, action: 'Sign!',
      read: function (o, no) {
        var c = o.chew, k = o.div ? 1 / o.div : o.at; if (!Array.isArray(c) || c.length !== 2 || !c.every(function (v) { return half(v) && v; })) no('needs `chew`, two moves like [3, -4]'); if (o.div ? o.div !== -2 : [-2, -3, -4].indexOf(k) < 0) no('needs `at`: -2, -3 or -4, or div: -2'); if (o.mixed && (c[1] !== 0.5 || c[0] % 1 || c[0] < 1)) no('with `mixed` needs chew: [a whole number, 0.5]');
        var r = { kind: 'sign', k: k, div: o.div || 0, c: c, mixed: !!o.mixed, a: k * c[0], b: k * c[1] }; r.slip = r.mixed ? -c[1] : c[1]; r.ans = r.a + r.b; r.st = [r.a, r.b, r.slip].every(function (v) { return v % 1 === 0; }) ? 1 : 0.5; if (![r.a, r.b].every(half) || [r.a, r.ans, r.a + r.slip].some(function (v) { return Math.abs(v) > 14; }) || r.slip === r.b) no('lets the pen run off the paper'); return r;
      },
      like: function (r) { return r.div ? 'share' : r.mixed ? 'mixed' : 'sign'; },
      data: function () { return { a: 0, b: 0 }; },
      text: function (r, w) { var q = w ? W : N, c = r.c, sum = q(c[0]) + (c[1] < 0 ? ' − ' : ' + ') + q(Math.abs(c[1])); return r.div ? '(' + sum + ') ÷ (−2)' : r.mixed ? N(r.k) + ' × ' + (w ? c[0] + ' {1/2}' : c[0] + '½') : N(r.k) + '(' + sum + ')'; },
      say: function (r) { return 'Draw what the pen will write: drag the first dot, then the second.'; },
      ask: function (r) { return 'Chewing moves place 1 by ' + W(r.c[0]) + ', then ' + W(r.c[1]) + '. ' + (r.div ? 'And the pen? ' : 'And place\u00a0' + N(r.k) + '? ') + KIND.sign.text(r, 1).replace(/ /g, r.mixed ? ' ' : '\u00a0') + '\u00a0=\u00a0?'; },
      win: function (r) { return KIND.sign.text(r, 1) + ' = ' + W(r.a) + (r.b < 0 ? ' − ' : ' + ') + W(Math.abs(r.b)) + ' = ' + W(r.ans) + '. Both parts went through.'; },
      why: function (r) { return 'The second chew goes through the moustache too. ' + (r.div ? W(r.c[1]) + ' ÷ (−2) = ' : W(r.k) + ' × ' + WB(r.c[1]) + ' = ') + W(r.b) + ', not ' + W(r.slip) + '.'; },
      tell: function (r, d) { if (KIND.sign.trap(r, d)) return null; if (d.a !== r.a) return d.a === -r.a ? 'The pen is on the other side of the nose. It goes the other way.' : 'First stroke: ' + (r.div ? W(r.c[0]) + ' ÷ (−2).' : W(r.k) + ' × ' + WB(r.c[0]) + '.') + ' Which way, and how far?'; return d.b === -r.b ? 'The second stroke has the right length. But which way does it go?' : 'The first stroke is right. The second one: ' + (r.div ? W(r.c[1]) + ' ÷ (−2).' : W(r.k) + ' × ' + WB(r.c[1]) + '.'); },
      how: function (r) { return ['First chew, first stroke. Drag the first dot.', { at: Math.abs(r.a) / r.st, say: 'Second chew, second stroke. Then he signs.' }]; },
      lesson: function (r) { var n = Math.abs(r.a) / r.st, op = function (v) { return r.div ? W(v) + ' ÷ (−2)' : W(r.k) + ' × ' + WB(v); }; return [(r.mixed ? W(r.c[0]) + ' {1/2}' + ' is 2 parts: ' + r.c[0] + ' and {1/2}. ' : 'There are 2 parts in there. ') + 'Each one goes through the moustache.', 'First part: ' + op(r.c[0]) + ' = ' + W(r.a) + '.', { at: n, say: 'Second part: ' + op(r.c[1]) + ' = ' + W(r.b) + '.' }, { at: n + Math.abs(r.b) / r.st, say: 'Together: ' + W(r.ans) + '.' }].slice(r.mixed ? 0 : 0); },
      steps: function (r, slip) { var b = slip ? r.slip : r.b; return [{ tap: r.a > 0 ? 'au' : 'ad', times: Math.abs(r.a) / r.st }, { tap: b > 0 ? 'bu' : 'bd', times: Math.abs(b) / r.st }]; },
      check: function (r, d) { return d.a === r.a && d.b === r.b; }, trap: function (r, d) { return d.a === r.a && (d.b === r.slip || d.b === r.c[1]) && d.b !== r.b; }, ready: function (r, d) { return d.a !== 0 && d.b !== 0; },
      scene: function (X) { return sign(X); }
    }
  };
  KIND.two = Object.assign({}, KIND.bar, { read: function (o, no) { return KIND.bar.read(o, no, true); } });
  var of = function (r) { return KIND[r.kind]; };

  function bar(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 94, 3), two = r.kind === 'two', Y0 = 64, M = r.M, T5 = M / 24 * 5, u = 1.400 * 24 / M, show = null, run = 0, mood = 'calm', eye = 0;
    // every man: where his nose is, how wide a place is, which place is held for the next one (or is the end)
    var q = two ? 38 / (1 - r.at[1]) : Math.abs(r.k) > 4 ? 42 / Math.abs(r.k) : 10.500, men = two ? [{ x: 68, U: q, k: r.at[1], h: r.one, m: who(X.index) }, { x: 30, U: q, k: r.at[0], h: r.at[1] * r.one, m: who(X.index + 1) }] : [{ x: 50, U: q, k: r.k, h: r.one, m: who(X.index) }], z = two ? 0.620 : 0.920, L = men[men.length - 1], TX = L.x + L.k * L.U, side = L.k < 0 ? -1 : 1;
    var y = function (v) { return Y0 - v * u; }, home = function () { if (show) { run += 1; show = null; mood = 'calm'; } }, set = function (v) { home(); v = clip(v, -M, M); if (v === d.n) { sound('no'); return; } sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = v !== 0; };
    [['dn5', '▼ ' + r.big, -r.big, 13], ['dn1', '▼ 1', -1, 37.500], ['up1', '▲ 1', 1, 62.500], ['up5', '▲ ' + r.big, r.big, 87]].forEach(function (b) { X.key(b[0], b[1], b[3], 22, false, (b[2] > 0 ? 'Up ' : 'Down ') + Math.abs(b[2]), function () { set(d.n + b[2]); }, 5, 111.500, 11); });
    if (!two) K.hot(X, 'face', L.x, 48, 20, 14, 'Tap him on the head', function () { eye += 1; sound('tick'); mood = 'wow'; X.say(['“Do not touch the customer.”', '“I felt that.”', '“I am a serious man.”'][eye % 3]); X.later(1600, function () { mood = 'calm'; X.say(X.askFor()); }); }, 7);
    K.touch(st, { x: side < 0 ? 0.500 : 66, y: 27, w: side < 0 ? Math.min(33.500, TX + 14) : 33.500, h: 71.500, z: 11, on: function () { return X.started() && !X.won() && !show; }, value: function () { return d.n; }, want: function (x, py) { return clip(Math.round((Y0 - py) / u), -M, M); }, set: function (v) { X.wave += 1; set(v); X.say(X.askFor()); X.draw(); st.changed(); } });

    function ruler() {      // the pole the end slides along
      var s = D.rect(TX - 0.900, y(M * 25 / 24), 1.800, M * 50 / 24 * u, BRASS, 0.900), i, o = two || Math.abs(r.k) >= 4 ? -side : side; for (i = -24; i <= 24; i++) { var iv = i * M / 24; if (M < 96 || i % 5 === 0 || i % 5 === 2) s += D.line(TX - (i % 5 ? 1.300 : 2.600), y(iv), TX + (i % 5 ? 1.300 : 2.600), y(iv), i % 5 ? '#8a6424' : INK, i % 5 ? 0.250 : 0.500); }
      [-4, -2, 0, 2, 4].forEach(function (v) { v *= T5; s += D.text(TX + o * 6.400, y(v) + 1.500, N(v), 4, v ? INK : RED, o < 0 ? 'end' : 'start', '#ffffff'); }); return s;
    }
    function places() { var s = D.rect(1, 99.500, 98, 4.600, '#ffffff', 1.200, 'stroke="' + BRASS + '" stroke-width=".5"'); men.forEach(function (m, j) { var i, a = two ? (j ? m.k : m.k) : -Math.max(4, Math.abs(m.k)), b = two ? 1 : Math.max(4, Math.abs(m.k)); for (i = a; i <= b; i++) { if (two && j && i === 1) continue; var x = m.x + i * m.U, me = (j === men.length - 1 && i === m.k), one = !j && i === 1; s += D.circ(x, 101.800, me || one ? 2.700 : 0, me ? RED : NAVY) + K.txt(x, 103.200, N(i), 3.900, me || one ? '#ffffff' : i ? '#6b7280' : RED); } }); return s; }
    function paint() {
      var s = '', k = show ? show.k : 0, off = ease(k * 3), ok = d.n === r.ans, i, out = show && k > 0.330, j2 = clip((k - 0.330) / 0.250, 0, 1), fall = !ok && show ? clip((k - 0.620) / 0.300, 0, 1) : 0;
      s += wall(X, side < 0 ? 73 : 5, 31.500);
      s += ruler();
      men.forEach(function (m, j) { s += '<g transform="translate(' + m.x + ' ' + Y0 + ') scale(' + z + ')">' + head(m.m, !show ? mood : k < 0.550 ? 'calm' : ok ? 'proud' : 'wow', X.pick(), { look: side * 0.700 }) + '</g>'; });
      // each bar: before the towel is off only the end that sticks out can be seen
      men.forEach(function (m, j) {
        var lastOne = j === men.length - 1, c = m.m[1], sd = m.k < 0 ? -1 : 1, dir = m.h, E = [m.x + m.k * m.U, y(m.k * m.h)], C = [m.x, Y0], kid = [TX, y(d.n)], w1 = 2.900 * (two ? 0.750 : 1), w2 = 1;
        if (!lastOne) { if (show) s += wax(C, E, w1, w2, c) + wax(C, [m.x + 1.300 * m.U, y(1.300 * m.h)], w1, 1.300, c, true); return; }
        if (!show) { s += wax(C, kid, w1, w2, c, true); return; }
        var otherEnd = two ? 1 : 1 + (Math.abs(m.k) * 0.900 - 1) * ease(j2); s += wax(C, [m.x - sd * otherEnd * m.U * (sd < 0 ? 1 : 1), y(-sd * otherEnd * m.h)], w1, 1.100, c, !two && j2 > 0.900);
        if (sd > 0 && !ok) s += '';
        if (ok) { s += wax(C, kid, w1, w2, c, true); if (k > 0.550) { var g = clip((k - 0.550) / 0.350, 0, 1), gx = m.x + (TX - m.x) * g, gy = Y0 + (kid[1] - Y0) * g; if (g < 1) s += D.pic('✨', gx, gy, 9); } }
        else { // the part near the nose obeys the barber, the rest does what the child wanted: it cannot hold
          var J = sd > 0 ? 1.150 : 0.500, joint = [m.x + sd * J * m.U, y(sd * J * m.h)], lie = -Math.atan((kid[1] - joint[1]) / (kid[0] - joint[0])) * 180 / Math.PI - sd * 4; s += wax(C, joint, w1, w1 * 0.800, c);
          s += '<g transform="translate(' + f2(-sd * 5 * fall) + ' ' + f2((93 - (joint[1] + kid[1]) / 2) * fall * fall) + ') rotate(' + f2(lie * fall) + ' ' + f2((joint[0] + kid[0]) / 2) + ' ' + f2((joint[1] + kid[1]) / 2) + ')">' + wax(joint, kid, w1 * 0.800, w2, c, true) + '</g>';
          if (k > 0.480 && fall < 0.300) s += D.poly([[0, -6], [1.500, -2], [5.500, -3], [2.500, 0.500], [4.500, 4.500], [0.500, 2.500], [-3, 5.500], [-2, 1], [-6, -0.500], [-2, -2]].map(function (p) { return [joint[0] + p[0] * 1.200, joint[1] + p[1] * 1.200]; }), '#ffd23f', 'stroke="' + RED + '" stroke-width=".6"');
          if (fall > 0.800) s += D.line(C[0], C[1], m.x + sd * 2 * m.U, y(sd * 2 * m.h), NAVY, 0.8, 'stroke-dasharray="1.600 1.600" class="k-pop"');
        }
      });
      men.forEach(function (m) { s += '<g transform="translate(' + m.x + ' ' + Y0 + ') scale(' + z + ')">' + nose(m.m) + '</g>'; });
      // the barber's hand at place 1
      var hx1 = men[0].x + men[0].U, hy = y(r.one); [['#aeb9c4', 7.900, ''], ['#ffffff', 7, ''], [NAVY, 7, 'stroke-dasharray="1.400 1.800"']].forEach(function (c) { s += '<path d="M' + f2(hx1 + 7) + ' 23Q' + f2(hx1 + 7) + ' ' + f2(hy - 12) + ' ' + f2(hx1 + 0.800) + ' ' + f2(hy - 3) + '" fill="none" stroke="' + c[0] + '" stroke-width="' + c[1] + '" ' + c[2] + '/>'; });
      if (off < 1) { var x0 = two ? 21.500 : 50 - (side < 0 ? 13 : 19), x1 = two ? 84 : 50 + (side < 0 ? 19 : 15.500), top = Math.min(y(r.one) - 1, 55) - 1; if (two) top = 52; s += '<g opacity="' + f2(1 - off * 0.900) + '" transform="translate(0 ' + f2(-46 * off) + ') rotate(' + f2(-14 * off) + ' 50 60)">' + towel(x0, x1, top, two ? 80 : Math.max(82, y(r.one) + 5), show) + '</g>'; }
      s += D.oval(hx1, hy, 3.400, 2.800, '#ffffff', 'stroke="#b9c2ca" stroke-width=".5"') + [-1.700, 0, 1.700].map(function (a) { return D.rect(hx1 + a - 0.700, hy - 0.500, 1.400, 4.200, '#ffffff', 0.700, 'stroke="#b9c2ca" stroke-width=".35"'); }).join('') + pill(hx1 + (side > 0 ? -8 : 7.500), hy + (r.one > 0 ? 6.500 : 5.500), N(r.one), NAVY, 5);
      if (!show && X.help && !two && X.step() === 2) { var m0 = L, n = Math.min(Math.abs(m0.k) - 1, X.memo.tries > 1 ? 3 : 1), hv; for (i = 1; i <= n; i++) { var hx = m0.x + side * i * m0.U; hv = m0.h * i * side; if (side < 0 || n === 1 || i > 1) s += D.line(hx, Y0, hx, y(hv), NAVY, 0.700, 'stroke-dasharray="1.500 1.500"') + pill(hx, y(hv), N(hv), NAVY, 3.800); } }
      if (two && !show && X.help) s += pill(men[1].x + men[1].U, 86, N(men[1].h), NAVY, 4.600);
      s += places(); if (X.step() === 2) s += fall ? '' : pill(TX + (two ? 0 : 0), clip(y(d.n) + (d.n < 0 ? 7.500 : -8.500), 28.500, 95), d.n ? N(d.n) : '?', RED, 5.400);
      if (!show && !d.moved && X.step() === 2) s += D.path('M' + (TX - side * 0) + ' ' + (Y0 - 14) + 'v-5m-2 2l2 -2 2 2M' + TX + ' ' + (Y0 + 8) + 'v5m-2 -2l2 2 2 -2', 'none', 'stroke="' + RED + '" stroke-width="1.100" class="k-glow"');
      V.set(s);
    }
    var off = function (then) { var me = run += 1, was = 0; show = { k: 0 }; sound('whoosh'); paint(); fx.boom(st, 'smoke', L.x, 56, { n: 16 }); tween(X, 2300, function (k) { if (me !== run || !show) return; if (was < 0.480 && k >= 0.480 && d.n !== r.ans) { sound('chop'); fx.shake(st, 1.200); fx.boom(st, 'dust', L.x + side * 6, Y0, { n: 18, colors: [L.m[1], '#e9d8bf'] }); } was = k; show.k = k; paint(); }, function () { if (me !== run) return; show.k = 1; paint(); then(); }); };
    warmup(X);
    return {
      draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
      point: function () { if (show) return null; if (X.help) return d.n === r.ans ? null : [clip(TX + 4, 6, 92), y(d.n) + 6]; return X.teach >= 2 && !d.moved ? [clip(TX + 4, 6, 92), Y0 + 6] : null; },
      miss: function () { X.memo.tries = (X.memo.tries || 0) + 1; off(function () { sound('no'); var a = d.n > 0, b = L.h > 0; X.say(d.n * r.ans > 0 ? 'The right way, but bent. Half of it is on the floor.' : side < 0 ? (a && b ? 'Both sides up? That is a smile. He never smiles.' : 'Both sides down? That is a walrus.') : a ? 'Down and then up? That is a noodle.' : 'Up and then down? That is a noodle.'); X.later(6500, function () { home(); X.say(X.askFor()); }); }); },
      win: function () { X.memo.tries = 0; X.say('One, two, off with the towel!'); off(function () { cheerUp(X, ['“Straight. I may cry later, at home.”', 'A fly landed on it and slid off.', '“At last. Now I can go through doors sideways.”', 'You could hang a wet coat on that.', 'The whole street stands at the window. Straight!'], [TX, y(d.n)]); }); }
    };
  }
  function cheerUp(X, lines, at) { var st = X.stage; good(X); X.draw(); sound('ding'); fx.boom(st, 'star', at[0], at[1], { n: 18, size: 1.100 }); fx.boom(st, 'confetti', 50, 90, { n: 50, colors: [RED, NAVY, '#ffffff', '#ffd23f'] }); [0, 1, 2].forEach(function (i) { X.sk.after(i * 160, function () { fx.fly(st, '🌹', [6 + i * 40, 118], [30 + i * 18, 88], { size: 8, high: 26, ms: 760, spin: 240 }); }); }); X.say(lines[X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) fx.finale(X, [RED, NAVY, '#ffd23f', '#ffffff']); }

  /* ================================================================ he signs with the end of it, while he chews */
  function sign(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 94, 3), m = who(X.index + 2), hf = !!r.div, NX = hf ? 64 : 66, U = hf ? 20 : 9, Y0 = 61, u = 2.150, TX = NX + r.k * U, w = Math.min(16.500, (TX - 9.500) / 2), P1 = TX - w, P0 = TX - 2 * w, X1 = NX + U, w2 = Math.min(8.500, (95.500 - X1) / 2), show = null, run = 0, z = hf ? 0.700 : 0.780;
    var y = function (v) { return Y0 - v * u; }, home = function () { if (show) { run += 1; show = null; } };
    var set = function (k, v) { home(); v = Math.round(v / r.st) * r.st; if (k === 'a') { v = clip(v, -14, 14); if (Math.abs(v + d.b) > 14) d.b = clip(d.b, -14 - v, 14 - v); } else v = clip(v, -14 - d.a, 14 - d.a); if (v === d[k]) { sound('no'); return; } sound(v > d[k] ? 'pop' : 'tick'); d[k] = v; d.moved = true; };
    [['ad', '1st ▼', 'a', -1, 13, 'First stroke down'], ['au', '1st ▲', 'a', 1, 35, 'First stroke up'], ['bd', '2nd ▼', 'b', -1, 65, 'Second stroke down'], ['bu', '2nd ▲', 'b', 1, 87, 'Second stroke up']].forEach(function (b) { X.key(b[0], b[1], b[4], 20, false, b[5], function () { set(b[2], d[b[2]] + b[3] * r.st); }, 4.600, 111.500, 11); });
    var area = function (k, x0, x1) { K.touch(st, { x: x0, y: 27, w: x1 - x0, h: 68, z: 11, on: function () { return X.started() && !X.won() && !show; }, value: function () { return d[k]; }, want: function (x, py) { var v = Math.round((Y0 - py) / u / r.st) * r.st; return clip(v, -14, 14) - (k === 'b' ? d.a : 0); }, set: function (v) { X.wave += 1; set(k, v); X.say(X.askFor()); X.draw(); st.changed(); } }); };
    area('a', 1, (P1 + TX) / 2 - 0.3); area('b', (P1 + TX) / 2 + 0.3, TX + 7);
    // what place 1 does at time t from 0 to 2
    var jaw = function (t) { return t <= 1 ? r.c[0] * ease(t) : r.c[0] + r.c[1] * ease(t - 1); };
    function paint() {
      var s = '', k = show ? show.k : 0, i, slide = show ? (k < 0.120 ? ease(k / 0.120) * 2 : k < 0.900 ? 2 - clip((k - 0.140) / 0.740, 0, 1) * 2 : 0) : 0, t = show ? clip((k - 0.140) / 0.740, 0, 1) * 2 : 0, ox = slide * w, one = show ? jaw(t) : 0, ok = d.a === r.a && d.b === r.b, id = 'sul' + (serial += 1), end = [TX, y(r.k * one)], x0 = Math.max(1, P0 - 5.500), x1 = TX + 3.500;
      s += wall(X, 73, 31.500);
      s += '<g transform="translate(' + NX + ' ' + Y0 + ') scale(' + z + ')">' + head(m, show && k >= 0.950 ? (ok ? 'proud' : 'wow') : 'calm', X.pick(), { look: -0.900, jaw: show && k < 0.9 ? Math.abs(Math.sin(t * 9)) * 2 : 0 }) + '</g>';
      // the contract
      s += D.rect(x0 + 0.8, 28.300, x1 - x0, 66.500, 'rgba(30,40,60,.2)', 1) + D.rect(x0, 27.500, x1 - x0, 66.500, '#fffdf6', 1, 'stroke="#d8cfb8" stroke-width=".5"'); for (i = -14; i <= 14; i++) s += D.line(x0, y(i), x1, y(i), i ? '#cfdced' : RED, i % 5 ? 0.200 : 0.450); for (i = -10; i <= 10; i += 5) s += K.txt(x0 + 0.800, y(i) - 0.600, N(i), 3, i ? '#7c8aa0' : RED, 'start');
      s += '<clipPath id="' + id + '"><rect x="' + f2(x0) + '" y="27.500" width="' + f2(x1 - x0) + '" height="66.500"/></clipPath><g clip-path="url(#' + id + ')"><g transform="translate(' + f2(ox) + ' 0)">';
      s += D.line(P1, 28, P1, 93.500, '#e6dcc4', 0.4, 'stroke-dasharray="1.500 1.500"') + D.line(P0, Y0, P1, y(d.a), PENCIL, 1.600, 'opacity="' + (show ? 0.55 : 1) + '"') + D.line(P1, y(d.a), TX, y(d.a + d.b), PENCIL, 1.600, 'opacity="' + (show ? 0.55 : d.a || d.b ? 1 : 0.4) + '"') + D.circ(P0, Y0, 1.500, INK);
      if (show && k > 0.140) { var pts = [], n = Math.round(t * 14); for (i = 0; i <= n; i++) { var q = i / 14; if (q > t) q = t; pts.push(f2(P0 + q * w) + ' ' + f2(y(r.k * (q <= 1 ? r.c[0] * q : r.c[0] + r.c[1] * (q - 1))))); } end = [TX, y(r.k * (t <= 1 ? r.c[0] * t : r.c[0] + r.c[1] * (t - 1)))]; pts.push(f2(P0 + t * w) + ' ' + f2(end[1])); one = t <= 1 ? r.c[0] * t : r.c[0] + r.c[1] * (t - 1); s += D.path('M' + pts.join('L'), 'none', 'stroke="' + NAVY + '" stroke-width="1.500"'); }
      s += '</g></g>';
      if (d.a && (!show || k >= 1)) s += pill(P1 - 0.300 * w, clip(y(d.a) + (d.a > 0 ? -7 : 7), 31, 91.500), (d.a > 0 ? '+' : '') + N(d.a), PENCIL, 4.400); if (d.b && (!show || k >= 1)) s += pill(TX - 0.350 * w - 1, clip(y(d.a + d.b) + (d.b > 0 ? -7 : 7), 31, 91.500), (d.b > 0 ? '+' : '') + N(d.b), PENCIL, 4.400);
      // his moustache with the pen, and the hand of his jaw at place 1
      var a = [NX, Y0]; s += wax(a, [X1 + 0.200 * U, y(one * 1.200)], 2.500, 1.100, m[1], true); if (show || !d.moved) s += wax(a, [TX + 0.6, y(r.k * one)], 2.500, 1, m[1]) + D.poly([[TX - 1.600, end[1] - 1.300], [TX + 2.200, end[1] - 1.300], [TX - 0.200, end[1] + 2.600]], INK) + D.line(TX, end[1] - 1, TX, end[1] + 1.500, '#ffffff', 0.300); else s += wax(a, [x1 + 1.500, Y0], 2.500, 1.600, m[1]);
      if (!show) { s += D.circ(P1, y(d.a), 3.300, PENCIL, 'stroke="#ffffff" stroke-width=".8"') + D.circ(TX, y(d.a + d.b), 3.300, PENCIL, 'stroke="#ffffff" stroke-width=".8"') + K.txt(P1, y(d.a) + 1.500, '1', 4, '#ffffff') + K.txt(TX, y(d.a + d.b) + 1.500, '2', 4, '#ffffff'); }
      s += '<g transform="translate(' + NX + ' ' + Y0 + ') scale(' + z + ')">' + nose(m) + '</g>';
      // what his jaw does to place 1, to the same scale
      var up1 = r.c[0] > 0, a1 = X1 + 3 + w2 * 0.300, a2 = a1 + w2; s += D.line(X1, Y0, 98.500, Y0, RED, 0.3) + D.line(a1, Y0, a1, y(r.c[0]), NAVY, 0.200) + D.arrow(a1, Y0, a1, y(r.c[0]), NAVY, 1.100) + D.line(a1, y(r.c[0]), a2, y(r.c[0]), NAVY, 0.4, 'stroke-dasharray="1 1"') + D.arrow(a2, y(r.c[0]), a2, y(r.c[0] + r.c[1]), NAVY, 1.100);
      s += pill(a1 - 0.500, up1 === (r.c[1] > 0) ? Y0 + (up1 ? 5 : -5) : y(r.c[0]) + (up1 ? -5 : 5), N(r.c[0]), NAVY, 4.200) + pill(a2 + 1, y(r.c[0] + r.c[1]) + (r.c[1] > 0 ? -5 : 5), N(r.c[1]), NAVY, 4.200) + pill(X1, 96.300, 'place 1', NAVY, 3) + pill(hf ? TX - 1 : TX, 96.300, 'place ' + N(r.k), RED, 3) + D.line(X1, Y0 + 2, X1, 95, NAVY, 0.250, 'stroke-dasharray="1 1.500"');
      var hi = Math.max(0, r.a, r.ans, d.a, d.a + d.b), lo = Math.min(0, r.a, r.ans, d.a, d.a + d.b), SY = 14 - hi > 14 + lo ? 34 : 88; if (show && k >= 1) s += ok ? '<g transform="translate(' + (P1 - 2) + ' ' + SY + ') rotate(-9)"><g class="k-pop">' + D.rect(-12, -4.500, 24, 9, 'rgba(255,255,255,.8)', 1.500, 'stroke="#2f8f5f" stroke-width="1"') + K.txt(0, 2, 'REAL', 5.800, '#2f8f5f') + '</g></g>' : '<g transform="translate(' + (P1 - 2) + ' ' + SY + ') rotate(-9)"><g class="k-pop">' + D.rect(-14, -4.500, 28, 9, 'rgba(255,255,255,.85)', 1.500, 'stroke="' + RED + '" stroke-width="1"') + K.txt(0, 2, '1 GOAT', 5.800, RED) + '</g></g>';
      var A = d.a || show ? N(d.a) : '?', E = d.b || show ? (d.b < 0 ? ' − ' : ' + ') + N(Math.abs(d.b)) : ' + ?'; s += D.rect(14, 100, 72, 5.800, '#ffffff', 2, 'stroke="' + BRASS + '" stroke-width=".5"') + K.txt(50, 104.500, KIND.sign.text(r) + ' = ' + A + E + (show && k >= 1 ? ' = ' + N(d.a + d.b) : ''), 4.400, INK); V.set(s + goats(X));
    }
    var go = function (then) { var me = run += 1, was = 0; show = { k: 0 }; sound('toot'); paint(); tween(X, 3000, function (k) { if (me !== run || !show) return; [0.150, 0.300, 0.500, 0.650, 0.800].forEach(function (q) { if (was < q && k >= q) sound('tick'); }); was = k; show.k = k; paint(); }, function () { if (me !== run) return; show.k = 1; paint(); then(); }); };
    warmup(X);
    return {
      draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
      point: function () { if (show) return null; if (X.help) return d.a !== r.a ? [P1 + 3, y(d.a) + 6] : d.b !== r.b ? [TX + 3, y(d.a + d.b) + 6] : null; return X.teach >= 2 && !d.moved ? [P1 + 3, Y0 + 6] : null; },
      miss: function () { go(function () { if (!X.demo) X.memo.goats = (X.memo.goats || 0) + 1; var n = X.memo.goats || 1; sound('no'); fx.shake(st, 0.800); fx.boom(st, 'splash', TX, y(r.ans), { n: 22, colors: [NAVY, '#3c5fa0'] }); paint(); X.say(n === 1 ? 'That is not his signature. He has just bought a goat.' : n === 2 ? 'Goat number 2. They have met.' : 'Another goat. They are voting on something.'); X.later(6800, function () { home(); X.say(X.askFor()); }); }); },
      win: function () { X.say('Pen down. He chews.'); go(function () { cheerUp(X, ['“Yes. That is me.” The bank believes him.', 'Signed. He now owns a very small island.', 'Signed. The toffee is finally gone, too.', 'Signed. Nobody touched the pen.', 'Signed! The museum wants to frame his face.'], [TX, y(r.ans)]); }); }
    };
  }

  /* ================================================================ before the shop opens: wax, wax, wax */
  function toy(n, hat) { var a = [64, 38, 16, 0][n] * Math.PI / 180, l = [11, 15, 20, 26][n], m = who(0), e = function (q) { return [q * Math.cos(a) * l, Math.sin(a) * l + 1]; }; return '<svg viewBox="-30 -36 60 72" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + head(m, n > 2 ? 'proud' : 'calm', hat) + wax([0, 1], e(-1), 3.200, n ? 1.100 : 2.200, m[1], n > 1) + wax([0, 1], e(1), 3.200, n ? 1.100 : 2.200, m[1], n > 1) + nose(m) + '</svg>'; }
  function warmup(X) {
    X.play({ html: toy(0, ''), w: 64, h: 74, x: 50, y: 66, label: 'Wax his moustache', hand: [60, 72], onTap: function (n, sp) { sp.set({ html: toy(Math.min(3, n), X.pick()), w: 64, h: 74 }); sound(n > 2 ? 'ding' : 'pop'); fx.boom(X.stage, 'spark', 40, 68, { n: 9, colors: ['#ffd23f', '#ffffff'] }); fx.boom(X.stage, 'spark', 60, 68, { n: 9, colors: ['#ffd23f', '#ffffff'] }); } });
    if (!X.gate) return; var V0 = K.view(X, 0, 24, 100, 74, 2, true); X.hall = function () { V0.set(X.step() === 0 ? [[22, 66, 0, 26], [50, 66, 1, 0], [78, 66, 2, -20]].map(function (q) { var a = q[3] * Math.PI / 180, m = who(q[2]); return P.at(q[0], q[1], 0.780, head(m, 'calm', '') + wax([0, 1], [-15 * Math.cos(a), 1 - 15 * Math.sin(a)], 3, 1.100, m[1], true) + wax([0, 1], [15 * Math.cos(a), 1 + 15 * Math.sin(a)], 3, 1.100, m[1], true) + nose(m)); }).join('') : ''); }; X.hall();
  }

  S.shell.add('stiffupperlip', function (spec) {
    return K.build('stiffupperlip', spec, {
      picks: ['🎩', '👑', '🎓', '🧢', '🎀', '🫖'], pickKey: 'hats', pickLabel: 'This hat', lines: ['What do they wear on their heads today?', 'Tap 3 times. Wax makes it stiff!'], intro: 'Pick a hat for the gentlemen.', emoji: '💈', host: '💈', done: 'The shop closes. The moustaches need two doors.', last: 'The last customer. The whole street is watching.', askSize: 4.1,
      height: function (G) { return of(G.r).height; }, action: function (G) { return of(G.r).action; },
      read: function (o, name) { var no = function (m) { fail('stiffupperlip', name + ' ' + m); }; if (!KIND[o.kind]) no("needs `kind`: 'bar', 'two' or 'sign'"); return KIND[o.kind].read(o, no); },
      like: function (r) { return of(r).like(r); },
      data: function (G) { return of(G.r).data(G.r); }, say: function (G) { return of(G.r).say(G.r); }, ask: function (G) { return of(G.r).ask(G.r); }, win: function (G) { return of(G.r).win(G.r); }, why: function (G) { return of(G.r).why(G.r); }, tell: function (G, d) { return of(G.r).tell(G.r, d); },
      how: function (G) { return of(G.r).how(G.r); }, lesson: function (G) { return of(G.r).lesson(G.r); }, steps: function (G, slip) { return of(G.r).steps(G.r, slip); }, check: function (r, d) { return of(r).check(r, d); }, trap: function (r, d) { return of(r).trap(r, d); }, ready: function (r, d) { return of(r).ready(r, d); },
      scene: function (X) { return of(X.r).scene(X); }
    });
  });
})();
