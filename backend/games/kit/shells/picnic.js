/* Sidekick game shell: picnic. Bug Picnic, a meadow where every bug gets one of everything (kindergarten). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Very little to read: one short line at a time, and the second job only shows up when the first is done.

     count: n        n bugs sit on the blanket. First every bug gets one treat: drag the basket over them, or tap them. A bug that had one is full, so no
                     bug is counted twice or skipped. Then Wiggle the caterpillar crawls in, and the child pulls him long: one seat for each bug.
                     Too short: somebody stands there with a suitcase. Too long: an elephant sits down on the empty seat.
                     as: 'ring' puts the bugs around a cake (5 to 14). Else (as: 'rows') up to ten are scattered and more than ten stand in rows of five.
     match: [a, b]   the bug dance. On the top blanket a bugs wait, spread out wide. On the lower one b bugs stand close together. The child leads each one to a
                     partner, sends the extra ones home to the hill, or fetches more from there. Nobody to dance with? Then it is a broom, or a cactus.

   Round keys: count n (1 to 20) or match [a, b] (1 to 10 each, not equal), trap (the number in the known slip), as, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no bug to pick), rounds (3 to 6), bugs (six emoji), treats (emoji).
   The last round is the solo one and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PI = Math.PI, INK = '#3a2413';
  var f2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { return k * k * (3 - 2 * k); }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var BUGS = ['🐜', '🐞', '🐝', '🐛', '🐌', '🦋'], TREATS = ['🍓', '🧀', '🍉', '🍪', '🍇', '🧁'];

  K.look('picnic', { world: 'sky|none|0||wood|0', host: '🐿️', fx: 'chomp', art: function (p) {
    var t = p.top, H = p.T, a = P.grad(['#6cc6f2', '#c3ebfb', '#fdf6dc']), b = P.grad(['#b6e08a', '#8fce69', '#6db554']), s = a.def + b.def + D.rect(0, 0, 100, H, a.url), i, x, y, r = 7;
    s += P.sun(87, 15, 6.5) + P.cloud(20, 17, 1.2) + P.cloud(56, 11, 0.8) + D.oval(18, t + 16, 34, 12, '#b9e39a') + D.oval(76, t + 15, 40, 13, '#a7da88') + P.tree(8, t + 8, 0.8, '#57a94d') + P.tree(17, t + 7, 0.55, '#69b85a') + P.house(58, t + 5, 0.62, '#fff0d8', '#e4572e') + P.pine(68, t + 5, 0.6) + D.path('M0 ' + (t + 12) + 'Q30 ' + (t + 5) + ' 60 ' + (t + 9) + 'T100 ' + (t + 9) + 'V' + H + 'H0z', b.url);
    for (i = 0; i < 46; i++) { r = (r * 73 + 41) % 997; x = r % 100; y = t + 14 + (r * 7) % (H - t - 14); s += D.path('M' + x + ' ' + y + 'l.7 -2 .6 2 .8 -1.700 .3 1.700', 'none', 'stroke="' + (i % 3 ? '#5fa648' : '#d3f0a6') + '" stroke-width=".5" opacity=".55"'); }
    [[3, 30, '#ff7aa2'], [97, 34, '#ffd23f'], [2.5, 62, '#b388eb'], [97.5, 70, '#ff7aa2'], [3, 91, '#ffd23f'], [98, 92, '#ffffff'], [46, 123, '#ff9f43']].forEach(function (q) { if (t + q[1] < H) s += P.flower(q[0], t + q[1], 0.62, q[2]); });
    return s;
  } });

  // a checked blanket, lying in the grass: a little narrower at the far end
  var cloth = function (x, y, w, h, c) {
    var i, j, n = 12, m = Math.max(3, Math.round(h / 8)), inn = 4, s = D.path('M' + (x + 1) + ' ' + (y + h + 1.6) + 'h' + (w - 2) + 'l' + -inn + ' ' + -h + 'h' + (2 * inn - w + 2) + 'z', 'rgba(30,60,10,.22)'), px = function (u, v) { var k = inn * (1 - v); return f2(x + k + (w - 2 * k) * u) + ' ' + f2(y + h * v); };
    for (i = 0; i < 24; i++) s += D.line(x + 1 + i * (w - 2) / 23, y + h, x + 1 + i * (w - 2) / 23, y + h + 1.7, i % 2 ? c : '#ffffff', 0.8);
    s += D.path('M' + px(0, 0) + 'L' + px(1, 0) + 'L' + px(1, 1) + 'L' + px(0, 1) + 'z', '#fffdf8', 'stroke="' + P.dark(c, 0.12) + '" stroke-width=".8"');
    for (i = 0; i < n; i++) if (i % 2) s += D.path('M' + px(i / n, 0) + 'L' + px((i + 1) / n, 0) + 'L' + px((i + 1) / n, 1) + 'L' + px(i / n, 1) + 'z', c, 'opacity=".42"');
    for (j = 0; j < m; j++) if (j % 2) s += D.path('M' + px(0, j / m) + 'L' + px(1, j / m) + 'L' + px(1, (j + 1) / m) + 'L' + px(0, (j + 1) / m) + 'z', c, 'opacity=".42"');
    return s;
  };
  // little paper lanterns over the meadow: one more is lit after every round
  var lamps = function (n) { var i, s = D.path('M0 25.500Q50 32 100 25.500', 'none', 'stroke="#8a6a4a" stroke-width=".4"'), c = ['#ff5d73', '#ffb02e', '#3bceac', '#4d9de0', '#b388eb']; for (i = 0; i < 5; i++) { var x = 12 + i * 19, y = 26 + 6.5 * (0.25 - Math.pow((x - 50) / 100, 2)) * 1.9, on = i < n; s += (on ? P.glow(x, y + 2.4, 6.5, '#fff0a8', 0.8) : '') + D.oval(x, y + 2.2, 2.3, 2.1, on ? c[i] : '#d9d2c2', 'opacity="' + (on ? 1 : 0.75) + '"') + D.rect(x - 1.1, y - 0.2, 2.2, 0.7, '#8a6a4a', 0.2) + D.rect(x - 1.1, y + 4, 2.2, 0.7, '#8a6a4a', 0.2); } return s; };

  /* ---------------------------------------------------------------- Wiggle the caterpillar: seat number u sits at way(u), the head at way(0) */
  var way = function (u) { if (u <= 10) return [9.5 + 8.25 * u, 95]; if (u < 11) return [92 + 5 * Math.sin((u - 10) * PI), 95 + 16.5 * (u - 10)]; return [92 - 8.25 * (u - 11), 111.5]; };
  var wiggle = function (n, o) { // o: num (numbers on the seats), t, wave, mood, squash (seat number), x (how far he still has to crawl in), cool
    var s = '', i, q, g = P.grad(['#d5f59a', '#8ed152', '#5fa83a'], 'ball'), h = P.grad(['#ffd9a0', '#ff9f43', '#d9701f'], 'ball'), up = function (u) { return o.wave ? Math.sin(u * 0.9 - o.t * 9) * 1.5 * o.wave : 0; }; s = g.def + h.def;
    q = way(n + 0.8); s += D.oval(q[0], q[1] + 1 + up(n + 0.8), 2.8, 2.6, '#5fa83a') + D.circ(q[0] + (n < 10 ? 2.6 : n < 11 ? 0.8 : -2.6), q[1] - 0.4 + up(n + 0.8), 1.2, '#ff5d73');
    for (i = n; i >= 1; i--) { q = way(i); var y = q[1] + up(i), k = o.squash === i ? o.sq : 0, five = i % 5 === 0; s += D.oval(q[0], q[1] + 5.4, 4.2, 0.9, 'rgba(30,60,10,.25)') + D.oval(q[0] - 1.9, q[1] + 4.7, 1.5, 1, '#c8452f') + D.oval(q[0] + 1.9, q[1] + 4.7, 1.5, 1, '#c8452f') + D.oval(q[0], y + k * 2.4, 4.7 + k * 1.8, 4.6 - k * 2.6, five ? h.url : g.url) + D.path('M' + f2(q[0] - 3) + ' ' + f2(y - 3 + k * 4) + 'q3 -2.300 6 0q-.8 1.700 -3 1.700t-3 -1.700z', '#ff5d73') + (o.num ? K.txt(f2(q[0]), f2(y + 2.6 + k * 2), i, 3.7, INK) : ''); }
    var x = 9.5, hy = 93 + up(0), sad = o.mood === 'sad', wow = o.mood === 'wow'; s += D.oval(x, 100.4, 6, 1, 'rgba(30,60,10,.25)') + D.path('M' + (x - 2.6) + ' ' + (hy - 6) + 'q-1.400 -4.500 -4 -5M' + (x + 2.6) + ' ' + (hy - 6) + 'q1.400 -4.500 4 -5', 'none', 'stroke="#4f8f2f" stroke-width="1"') + D.circ(x - 6.6, hy - 11, 1.3, '#ff5d73') + D.circ(x + 6.6, hy - 11, 1.3, '#ff5d73') + D.circ(x, hy, 7.4, g.url);
    if (o.cool) s += D.rect(x - 5.6, hy - 2.8, 5, 3.4, '#22202c', 1.4) + D.rect(x + 0.6, hy - 2.8, 5, 3.4, '#22202c', 1.4) + D.line(x - 1, hy - 2, x + 1, hy - 2, '#22202c', 0.7) + D.line(x - 4.8, hy - 2, x - 3.4, hy - 2, '#ffffff', 0.5);
    else s += D.circ(x - 2.7, hy - 1.4, 2.1, '#ffffff') + D.circ(x + 2.7, hy - 1.4, 2.1, '#ffffff') + D.circ(x - 2.4 + (wow ? 0 : 0.4), hy - 1.2, wow ? 0.7 : 1.1, INK) + D.circ(x + 3 + (wow ? 0 : 0.4), hy - 1.2, wow ? 0.7 : 1.1, INK);
    s += D.circ(x - 5, hy + 2, 1.2, '#ff9fae', 'opacity=".8"') + D.circ(x + 5, hy + 2, 1.2, '#ff9fae', 'opacity=".8"') + (wow ? D.oval(x, hy + 3.7, 1.5, 1.7, '#8a2f22') : sad ? D.path('M' + (x - 2) + ' ' + (hy + 4.4) + 'q2 -1.800 4 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') : D.path('M' + (x - 2.6) + ' ' + (hy + 2.4) + 'q2.600 3.600 5.200 0z', '#8a2f22'));
    return '<g transform="translate(' + f2(-(o.x || 0)) + ' 0)">' + s + '</g>';
  };
  // the last picnic: he has eaten enough, and look what he was all the time
  var butterfly = function (k, t) {
    var fl = 0.82 + 0.18 * Math.cos(t * 7), y = 98 - 36 * ease(k), g = P.grad(['#ff9fc6', '#ff5d8f', '#b23a8e']), g2 = P.grad(['#ffe08a', '#ffb02e']), wing = D.path('M1 -4C8 -34 46 -38 44 -14C43 0 20 4 1 2z', g.url, 'stroke="#7a2464" stroke-width="1"') + D.path('M1 1C18 0 38 6 32 20C26 32 8 22 1 6z', g2.url, 'stroke="#c97a12" stroke-width="1"') + D.circ(33, -20, 4, '#fff3b0', 'opacity=".9"') + D.circ(22, 13, 3, '#ff5d8f', 'opacity=".8"');
    return '<g transform="translate(50 ' + f2(y) + ') scale(' + f2(0.3 + 0.7 * ease(k)) + ')">' + g.def + g2.def + '<g transform="scale(' + f2(fl) + ' 1)">' + wing + '</g><g transform="scale(' + f2(-fl) + ' 1)">' + wing + '</g>' + D.oval(0, 2, 3.4, 15, '#8ed152') + D.path('M-2.600 -3h5.200M-3 2h6M-2.800 7h5.600M-2.200 11.500h4.400', 'none', 'stroke="#5fa83a" stroke-width="1.200"') + D.path('M-2 -17q-2 -8 -7 -9M2 -17q2 -8 7 -9', 'none', 'stroke="#4f8f2f" stroke-width="1.100"') + D.circ(-9, -26, 1.5, '#ff5d73') + D.circ(9, -26, 1.5, '#ff5d73') + D.circ(0, -13, 6.4, '#a5e06a') + D.circ(-2.3, -14, 1.8, '#ffffff') + D.circ(2.3, -14, 1.8, '#ffffff') + D.circ(-2, -13.8, 0.9, INK) + D.circ(2.6, -13.8, 0.9, INK) + D.path('M-2.200 -10.800q2.200 3 4.400 0z', '#8a2f22') + '</g>';
  };
  var perch = function (j, k, t) { var side = j % 2 ? 1 : -1, i = Math.floor(j / 2), fl = 0.82 + 0.18 * Math.cos(t * 7), at = [[15, -12], [27, -16], [38, -14], [14, 3], [25, 2], [36, -4], [12, 14], [23, 15], [32, -26], [20, -25]][i % 10], s = 0.3 + 0.7 * ease(k); return [50 + side * at[0] * fl * s, 98 - 36 * ease(k) + at[1] * s]; };

  // ---- tools: a clock for small scenes, and a finger on the picture
  var play = function (X, E, ms, step, done) { var mine = (E.tok += 1); if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (mine !== E.tok || !X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); X.paint(); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var pad = function (X, o) { var fresh = false, on = false, last = null, el = K.touch(X.stage, { x: o.x, y: o.y, w: o.w, h: o.h, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return null; }, start: function () { fresh = true; on = true; }, want: function (x, y) { last = [x, y]; if (fresh) { fresh = false; o.down(last); } else if (on) o.move(last); return null; } }); ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (!on) return; on = false; o.up(last); }); }); return el; };
  var put = function (sp, x, y) { sp.x = x; sp.y = y; sp.el.classList.add('sk-nomove'); sp.el.style.setProperty('--x', x.toFixed(2)); sp.el.style.setProperty('--y', y.toFixed(2)); }, far = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  var tapN = function (id, n) { var out = []; while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } return out; };

  // an example starts with some pairs already dancing, so it stays short
  var early = function (r) { return Math.max(0, Math.min(r.ans, r.start) - 2); };
  // where the bugs sit
  var seats = function (r, key) {
    var n = r.ans, i, cells = [], c, row; if (r.ring) { for (i = 0; i < n; i++) cells.push([50 + 36 * Math.sin(i * 2 * PI / n), 57 - 18.5 * Math.cos(i * 2 * PI / n)]); return cells; }
    for (row = 0; row < (n > 10 ? 4 : 3); row++) for (c = 0; c < 5; c++) cells.push([14 + c * 18, (n > 10 ? 39.5 : 42) + row * (n > 10 ? 11.8 : 15.5)]); if (n > 10) return cells.slice(0, n);
    return K.mix(cells, key).slice(0, n).map(function (p, j) { return [p[0] + ((j * 7) % 5) - 2, p[1] + ((j * 5) % 5) - 2]; });
  };

  S.shell.add('picnic', function (spec) {
    var treats = K.themed(spec.treats, TREATS);
    return K.build('picnic', spec, {
      picks: BUGS, pickKey: 'bugs', pickLabel: 'Pick this bug', lines: (spec.rounds || []).length && spec.rounds[0].match ? ['Pick your bug!', 'Play the drum. Tap 3 times!'] : ['Pick your bug!', 'Wake up Wiggle. Tap 3 times!'], intro: 'Pick your bug.', host: '🐿️', hostLabel: 'The squirrel', emoji: '🐜', done: 'Best picnic ever!', last: 'Last picnic. You can do it!', askSize: 4.7, cheerAt: [50, 32], finale: 5200,
      read: function (o, name) {
        var bad = function (t) { K.fail('picnic', name + ' ' + t); }, r;
        if (o.count != null) { if (!whole(o.count, 1, 20)) bad('needs `count`: 1 to 20 bugs'); if (o.as === 'ring' && !whole(o.count, 5, 14)) bad('with `as: "ring"` needs 5 to 14 bugs'); r = { kind: 'count', count: true, ring: o.as === 'ring', ans: o.count, start: 0, max: 20 }; }
        else if (Array.isArray(o.match) && o.match.length === 2) { if (!whole(o.match[0], 1, 10) || !whole(o.match[1], 1, 10) || o.match[0] === o.match[1]) bad('needs `match`: [bugs, your bugs], 1 to 10 each and not the same'); r = { kind: 'match', count: false, ans: o.match[0], start: o.match[1], max: 10 }; }
        else bad('needs `count`: a number or `match`: [bugs, your bugs]');
        if (!whole(o.trap, 1, r.max) || o.trap === r.ans || o.trap === r.start) bad('needs a `trap` from 1 to ' + r.max + ' that is not the answer'); r.trap = o.trap; return r;
      },
      like: function (r) { return r.count ? 'count' : r.ans > r.start ? 'more' : 'less'; },
      data: function (G) { return G.r.count ? { n: 0, fed: [] } : { n: G.r.start }; },
      say: function (G) { return G.r.count ? 'One treat for every bug!' : G.r.start > G.r.ans ? 'Give everyone a partner. Extra bugs go home!' : 'Give everyone a partner. More bugs live in the hill!'; },
      ask: function (G) { return G.line ? G.line() : G.r.count ? 'One ' + treats[G.index % treats.length] + ' for each bug!' : 'Dance time! Everybody needs one partner.'; },
      action: function (G) { return G.r.count ? 'All aboard!' : 'Music!'; },
      win: function (G) { var r = G.r; return r.count ? 'Yes! ' + r.ans + ' bugs, ' + r.ans + ' seats.' : 'Yes! ' + r.ans + ' and ' + r.ans + '. The same!'; },
      why: function (G) { return G.r.count ? 'Every bug gets one number. The last number is how many.' : 'Do not look at the space. Who has no partner?'; },
      how: function (G) { var r = G.r; return r.count ? ['Give every bug one treat.', { at: r.ans, say: 'Now pull Wiggle long. One seat for each bug!' }] : ['Drag each bug to a partner.', { at: Math.min(r.ans, r.start) - early(r), say: r.start > r.ans ? 'No partner left? Then it goes home.' : 'Still alone? Get more from the hill.' }]; },
      lesson: function (G) {
        var r = G.r, a = r.ans, b = r.start; return r.count ? ['One bug, one number.', { at: a > 10 ? 5 : 2, say: a > 10 ? (r.ring ? 'It has a treat? Then it is done. No seconds!' : 'The row is done. On to the next row!') : 'It has a treat? Then it is done. No seconds!' }, { at: a, say: 'The last number was ' + a + '. So ' + a + ' seats!' }]
          : ['Do not look at the space. Make pairs!', { at: Math.min(a, b) - early(r), say: b > a ? (b - a) + ' left over. That was too many.' : (a - b) + ' still alone. We need more.' }, { at: 99, say: a + ' and ' + a + '. Now it is the same.' }];
      },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = [], i, p;
        if (r.count) { if (G.demo) { out = tapN('next', r.ans); if (v > 10) out.push({ drag: 'tail', toXY: way(10.8) }); p = way(v + 0.8); out.push({ drag: 'tail', toXY: p }); return out; } for (i = 1; i <= r.ans; i++) out.push({ tap: 'bug' + i }); return out.concat(tapN('more', v)); }
        if (G.demo) for (i = early(r) + 1; i <= Math.min(r.ans, r.start); i++) out.push({ drag: 'ant' + i, to: 'p' + i });
        for (i = r.start; i > v; i--) out.push({ drag: 'ant' + i, to: 'hill' }); for (i = r.start; i < v; i++) out.push({ drag: 'ant' + (r.max - (i - r.start)), to: G.demo ? 'p' + (i + 1) : 'mat' }); return out;
      },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return !!d.moved && d.n > 0; },
      scene: function (X) { return X.r.count ? feast(X, treats[X.index % treats.length]) : dance(X); }
    });
  });

  /* ---------------------------------------------------------------- count: feed them all, then pull out the seats */
  var feast = function (X, treat) {
    var r = X.r, d = X.d, st = X.stage, n = r.ans, V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 12, true), at = seats(r, 'picnic' + n + ':' + X.index), bugs = [], HOME = [50, 103], E = { t: 0, tok: 0, out: null, taps: 0, yawn: 0, come: 1, bk: null, k: 0, wave: 0 }, hold = false, moved = false, head = false;
    var help = function () { return X.teach >= 1 || X.help; }, all = function () { return d.fed.length >= n; };
    X.G.line = function () { return !all() ? 'One ' + treat + ' for each bug!' : X.teach >= 2 || X.help ? n + ' bugs. Pull Wiggle long: ' + n + ' seats!' : 'How many bugs? Pull out one seat for each!'; };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 50, x: 50, y: 66, label: 'Wiggle the caterpillar', hand: [60, 78], onTap: function (k) { E.taps = k; play(X, E, 380, function (q) { E.yawn = Math.sin(q * PI); }); } });
    var rest = function () { E.tok += 1; if (all()) E.come = 0; if (!E.out && !E.go) { E.wave = 0; return; } E.out = null; E.go = false; E.wave = 0; E.fly = 0; bugs.forEach(function (b, i) { b.float(false); b.el.classList.remove('sk-nomove'); b.moveTo(at[i][0], at[i][1]); }); };
    // a treat for bug i. A second one it will not take
    var feed = function (i, quiet) {
      if (all() && d.fed.indexOf(i) >= 0 && !E.out) { sound('tick'); bugs[i].pop(); return; }
      if (d.fed.indexOf(i) >= 0) { if (!quiet) { sound('no'); bugs[i].shake(); X.say('Full! It had one already.'); } return; }
      X.wave += 1; d.fed.push(i); sound('pop'); bugs[i].pop(); X.say(X.G.line());
      if (all()) { E.come = 1; E.bk = null; sound('ding'); play(X, E, 700, function (k) { E.t = k * 1.4; E.come = 1 - ease(k); E.wave = 1 - k; }, function () { E.wave = 0; X.draw(); }); }
      X.draw(); st.changed();
    };
    at.forEach(function (p, i) { var b = X.g(st.sprite({ id: 'bug' + (i + 1), emoji: X.pick(), size: 8.4, x: p[0], y: p[1], z: 6, label: 'A bug', tap: function () { if (X.won() || !X.started()) return; feed(i); } })); bugs.push(b); });
    var next = X.g(st.sprite({ id: 'next', html: '<div class="lk-hot"></div>', w: 9.6, h: 9.6, x: at[0][0], y: at[0][1], z: 5, label: 'The next bug', tap: function () { if (X.won() || !X.started()) return; for (var i = 0; i < n; i++) if (d.fed.indexOf(i) < 0) { feed(i); return; } } })); next.el.style.pointerEvents = 'none';
    var near = function (p, R) { var b = -1, m = R; at.forEach(function (q, i) { var e = far(p, q); if (e < m) { m = e; b = i; } }); return b; };
    var serve = { down: function (p) { var i = near(p, 7.4); E.seen = true; if (i >= 0) feed(i); else if (far(p, HOME) > 14) K.nope(st, p[0], p[1]); if (!all()) E.bk = p; X.draw(); }, move: function (p) { if (all()) return; E.bk = p; var i = near(p, 5.6); if (i >= 0 && d.fed.indexOf(i) < 0) feed(i, true); X.paint(); }, up: function () { E.bk = null; X.draw(); } };
    // pulling the tail: how many seats end where the finger is
    var setN = function (v) { v = lim(v, 0, r.max); if (v === d.n) return; rest(); X.wave += 1; sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = v > 0; X.say(X.G.line()); X.draw(); st.changed(); };
    var seatAt = function (p) { var a = lim(Math.round((p[0] - 9.5) / 8.25 - 0.55), 0, 10), b = lim(Math.round(11 + (92 - p[0]) / 8.25 - 0.55), 10, 20), low = p[1] > 103.5; if (d.n <= 9 && !(low && p[0] > 82)) return a; if (d.n >= 12 && !(p[1] < 98 && p[0] > 78)) return Math.max(11, b); return low ? b : a; };
    var tug = { down: function (p) { var i = near(p, 6); if (p[1] < 84) { if (i >= 0) feed(i); else K.nope(st, p[0], p[1]); hold = false; return; } rest(); X.wave += 1; moved = false; head = far(p, [9.5, 93]) < 10 && d.n > 0 || far(p, [9.5, 93]) < 8; hold = head || far(p, way(d.n + 0.8)) < 15; if (!hold) K.nope(st, p[0], p[1]); X.draw(); }, move: function (p) { if (!hold) return; if (!moved && head && far(p, [9.5, 93]) < 9) return; moved = true; setN(seatAt(p)); }, up: function () { if (hold && head && !moved) { setN(d.n + 1); } hold = false; X.draw(); } };
    // one layer for both jobs, so the first tap on Wiggle is never lost
    var job = serve; pad(X, { x: 0, y: 26, w: 100, h: 97, down: function (p) { job = all() ? tug : serve; job.down(p); }, move: function (p) { job.move(p); }, up: function () { job.up(); } });
    K.hot(X, 'more', 9.5, 94, 14, 14, 'One more seat', function () { if (all()) setN(d.n + 1); }); K.hot(X, 'fewer', 9.5, 113, 12, 11, 'One seat less', function () { if (all()) setN(d.n - 1); });
    var tail = X.g(st.sprite({ id: 'tail', html: '<div class="lk-hot"></div>', w: 11, h: 11, x: 16, y: 95, z: 9, drag: 'free', label: 'The tail of the caterpillar' })), held = false; tail.el.style.pointerEvents = 'none';
    tail.el.addEventListener('pointerdown', function () { held = all() && !X.won() && !st.locked; if (held) { rest(); } }); tail.el.addEventListener('pointermove', function () { if (held) setN(seatAt([tail.x, tail.y])); }); ['pointerup', 'pointercancel'].forEach(function (t) { tail.el.addEventListener(t, function () { held = false; X.sk.after(20, function () { X.draw(); }); }); });

    X.paint = function () {
      if (!X.started()) { var y = 1 + 0.1 * E.yawn, tp = X.step() === 1 ? E.taps : 0; V.set(cloth(4, 30, 92, 54, '#e8483f') + '<g transform="translate(' + f2(28 - tp * 6) + ' ' + f2(-62) + ') scale(1.500 ' + f2(1.42 * y) + ')">' + wiggle(tp, { num: true, t: 0, mood: E.yawn > 0.2 ? 'wow' : '' }) + '</g>' + (tp ? '' : D.text(56, 58, 'z', 8, '#5b7fa3') + D.text(63, 50, 'z', 6, '#5b7fa3'))); F.set(''); return; }
      var z = '', i, h = '', ride = E.go;
      z += cloth(3, 31.5, 94, 50, '#e8483f') + lamps(X.index + (X.won() ? 1 : 0)) + (r.ring ? D.oval(50, 59, 13, 7.6, '#ffffff', 'stroke="#d8c9ae" stroke-width=".6"') + D.pic('🎂', 50, 54, 17) : '');
      if (E.fly) z += butterfly(E.fly, E.t); else if (all()) z += wiggle(d.n, { num: true, t: E.t, wave: E.wave, x: E.come * 110, mood: E.out === 'few' ? 'sad' : E.out === 'many' && E.k > 0.45 ? 'wow' : hold && !head ? 'wow' : '', cool: E.out === 'win', squash: E.out === 'many' ? n + 1 : 0, sq: E.k > 0.45 ? 1 : 0 });
      if (all() && !E.go && !E.come) { var q = way(d.n + 0.8), rt = d.n < 10; if (d.n) h += D.rect(lim(q[0] + (rt ? 4 : -4), 8, 93.5) - 5.5, q[1] - 13.4, 11, 8.6, INK, 2.4) + K.txt(lim(q[0] + (rt ? 4 : -4), 8, 93.5), q[1] - 6.9, d.n, 6.6, '#ffd45c'); if (help() ? d.n !== n && !hold : !d.n) h += '<g class="k-glow">' + (d.n < n ? (d.n === 10 ? D.arrow(q[0], q[1] + 5, q[0], q[1] + 15, '#ff7a1f', 2) : D.arrow(q[0] + (rt ? 6 : -6), q[1] + 1, q[0] + (rt ? 17 : -17), q[1] + 1, '#ff7a1f', 2)) : '') + '</g>'; }
      if (!all()) { var b = E.bk ? [E.bk[0], E.bk[1] - 9] : HOME, bs = E.bk ? 13 : 19; h += (E.bk ? '' : D.oval(HOME[0], HOME[1] + 9, 10, 1.6, 'rgba(30,60,10,.25)')) + D.pic('🧺', b[0], b[1], bs) + D.pic(treat, b[0] - bs * 0.16, b[1] - bs * 0.17, bs * 0.42) + D.pic(treat, b[0] + bs * 0.17, b[1] - bs * 0.15, bs * 0.42) + D.pic(treat, b[0], b[1] - bs * 0.25, bs * 0.42) + (E.bk ? D.pic(treat, E.bk[0], E.bk[1], 6) : ''); if (!E.bk && !E.seen) h += '<g class="k-glow">' + D.arrow(HOME[0] - 14, 100, HOME[0] - 18, 88, '#ffffff', 1.8) + D.arrow(HOME[0] + 14, 100, HOME[0] + 18, 88, '#ffffff', 1.8) + '</g>'; }
      if (!ride) d.fed.forEach(function (i, j) { h += D.pic(treat, at[i][0] - 4.4, at[i][1] + 3, 4.8); if (help()) h += D.circ(at[i][0] + 4.4, at[i][1] - 4, 3.1, '#ffffff', 'stroke="#21a366" stroke-width=".7"') + K.txt(f2(at[i][0] + 4.4), f2(at[i][1] - 2.7), j + 1, 3.7, '#17623f'); });
      if (E.out === 'few') d.fed.slice(d.n).forEach(function (i) { h += D.pic('🧳', at[i][0] + 6, at[i][1] + 2, 6) + D.text(at[i][0] + 4, at[i][1] - 5, '?', 6, '#d8443a', 'middle', '#ffffff'); });
      if (E.out === 'many') { var e = way(n + 1), ek = Math.min(1, E.k / 0.45), up = n + 1 > 10 ? 9 : 10; h += D.pic('🐘', lim(e[0], 12, 88), -10 + (e[1] - up + 10) * ek * ek, 23, E.k > 0.45 ? 'class="k-pop"' : ''); }
      V.set(z); F.set(h); if (!held) { var tq = way(d.n + 0.8); tail.moveTo(tq[0], tq[1], { jump: true }); } for (i = 0; i < n; i++) if (d.fed.indexOf(i) < 0) { if (next.x !== at[i][0] || next.y !== at[i][1]) next.moveTo(at[i][0], at[i][1], { jump: true }); break; }
    };
    // everybody hops on, one bug to a seat
    var spot = function (j) { var q = way(j + 1); return [q[0], q[1] - 7.4 + (E.wave ? Math.sin((j + 1) * 0.9 - E.t * 9) * 1.5 * E.wave : 0)]; };
    var board = function (then) {
      E.go = true; E.come = 0; E.wave = 0; var m = Math.min(d.n, n), who = d.fed.slice(0, m), T = m * 75 + 360, last = -1; bugs.forEach(function (b) { b.el.classList.add('sk-nomove'); });
      play(X, E, T, function (k) { who.forEach(function (i, j) { var q = lim((k * T - j * 75) / 360, 0, 1), to = spot(j); put(bugs[i], at[i][0] + (to[0] - at[i][0]) * q, at[i][1] + (to[1] - at[i][1]) * q - Math.sin(q * PI) * 14); if (q >= 1 && j > last) { last = j; sound('pop'); } }); }, function () { then(m, who); X.draw(); });
    };
    return {
      draw: function () { X.paint(); }, picked: function () { bugs.forEach(function (b) { b.set({ emoji: X.pick() }); }); }, begin: function () { bugs.forEach(function (b, i) { X.sk.after(45 * i, function () { b.pop(); }); }); },
      point: function () { if (E.go || hold) return null; if (!all()) { if (X.teach < 1 && d.fed.length) return null; for (var i = 0; i < n; i++) if (d.fed.indexOf(i) < 0) return at[i]; } if (!help() || (X.teach === 1 && !X.help && d.n > 0) || d.n === n) return null; var q = way(d.n + 0.8); return [q[0], q[1]]; },
      miss: function () {
        var few = d.n < n; X.say('All aboard!');
        board(function (m, who) {
          E.out = few ? 'few' : 'many'; E.k = 0; var bang = false;
          if (few) { sound('no'); d.fed.slice(m).forEach(function (i) { bugs[i].float(true); }); X.say(X.solo ? 'Oh! Somebody has no seat.' : (n - m) + (n - m === 1 ? ' bug has' : ' bugs have') + ' no seat! Pull more.'); }
          else play(X, E, 1100, function (k) { E.k = k; if (k > 0.45) { if (!bang) { bang = true; sound('chop'); fx.shake(st, 1.4); var e = way(n + 1); fx.boom(st, 'dust', e[0], e[1] + 4, { n: 16 }); } who.forEach(function (i, j) { var to = spot(j); put(bugs[i], to[0], to[1] - Math.abs(Math.sin((k - 0.45) * 8)) * 9 * (1 - k)); }); } }, function () { X.draw(); });
          if (!few) X.say(X.solo ? 'An empty seat? Elephant sits down!' : (d.n - n) + ' too many! Elephant takes the empty seat.');
        });
        if (!fx.calm) X.later(8200, function () { rest(); X.say(X.G.line()); });
      },
      win: function () {
        X.say('All aboard!'); var end = X.index === X.total - 1 && !X.demo;
        board(function (m, who) {
          E.out = 'win'; X.say(n + ' bugs, ' + n + ' seats. Off we go!'); fx.boom(st, 'confetti', 50, 92, { n: 44 }); sound('yes');
          play(X, E, end ? 1300 : 3600, function (k) { E.t = k * (end ? 1.3 : 3.6); E.wave = fx.calm ? 0 : Math.min(1, (1 - k) * 4); who.forEach(function (i, j) { var to = spot(j); put(bugs[i], to[0], to[1]); }); }, function () {
            if (!end) { X.draw(); return; } fx.boom(st, 'star', 50, 98, { n: 30 }); fx.flash(st, '#fff6d8'); X.say('Look! Wiggle is a butterfly!'); sound('ding'); fx.finale(X, ['#ff5d8f', '#ffd23f', '#8ed152', '#ffffff']);
            play(X, E, 5200, function (k) { E.fly = Math.max(0.02, Math.min(1, k * 4)); E.t = fx.calm ? 0 : k * 5.2; who.forEach(function (i, j) { var p = perch(j, E.fly, E.t); put(bugs[i], p[0], p[1]); }); }, function () { X.draw(); });
          });
        });
      }
    };
  };

  /* ---------------------------------------------------------------- match: the bug dance */
  var BAND = ['🥁', '🎻', '🎺', '🎷', '🎸'];
  var dance = function (X) {
    var r = X.r, d = X.d, st = X.stage, a = r.ans, b = r.start, V = K.view(X, 0, 24, 100, 100, 3, true), F = K.view(X, 0, 24, 100, 100, 5, true), E = { t: 0, tok: 0, taps: 0, hit: 0, out: null }, ants = [], ladies = [], i, xs = [], beat = 0;
    var other = function () { return X.PICKS[(X.memo.kind + 1) % X.PICKS.length]; }, help = function () { return X.teach >= 1 || X.help; };
    for (i = 0; i < a; i++) xs.push(a === 1 ? 50 : 11 + i * 78 / (a - 1));
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 46, x: 50, y: 66, label: 'The drum', hand: [60, 74], onTap: function (k) { E.taps = k; sound('chop'); fx.boom(st, 'star', 50, 56, { n: 8 + k * 4 }); play(X, E, 300, function (q) { E.hit = Math.sin(q * PI); }); } });
    var hill = st.zone({ id: 'hill', x: 64, y: 93, w: 33, h: 28, look: 'ghost', layout: 'stack', accepts: 'ant', label: 'The hill where the bugs live', showLabel: false, onDrop: function (sp) { landed(sp, 'Bye bye! Home it goes.'); } });
    var mat = st.zone({ id: 'mat', x: 5, y: 70, w: 90, h: 18, look: 'ghost', layout: 'row', accepts: 'ant', label: 'Your blanket', showLabel: false, onDrop: function (sp) { landed(sp); } });
    var spots = xs.map(function (x, j) { return st.zone({ id: 'p' + (j + 1), x: x - 4.9, y: 45.2, w: 9.8, h: 15, look: 'ghost', layout: 'stack', accepts: 'ant', capacity: 1, label: 'Partner ' + (j + 1), showLabel: false, onDrop: function (sp) { landed(sp); fx.boom(st, 'petal', x, 48, { n: 8 }); fx.fly(st, '🎵', [x, 40], [x + 5, 26], { size: 7, high: 2, ms: 620 }); sound('ding'); ladies[j].pop(); } }); });
    xs.forEach(function (x, j) { ladies.push(X.g(st.sprite({ id: 'lady' + (j + 1), emoji: other(), size: 8.4, x: x, y: 41, z: 6, label: 'A bug that wants to dance' }))); });
    var sync = function () { d.n = r.max - hill.count; hill.sprites.forEach(function (s, k) { s.el.style.opacity = k === hill.count - 1 ? '' : 0; }); ants.forEach(function (s) { if (s.zone !== 'hill') s.el.style.opacity = ''; }); };
    var landed = function (sp, t) { rest(); X.wave += 1; d.moved = true; sync(); X.say(t || X.askFor()); if (!t) sound('pop'); else sound('tick'); X.draw(); };
    for (i = 1; i <= r.max; i++) (function (k) { ants.push(X.g(st.sprite({ id: 'ant' + k, emoji: X.pick(), size: 8.4, kind: 'ant', drag: true, zone: X.demo && k <= early(r) ? 'p' + k : k <= b ? 'mat' : 'hill', z: 8, label: 'A dancing bug' }))); })(i);
    var lone = function () { return spots.map(function (z, j) { return z.count ? -1 : j; }).filter(function (j) { return j >= 0; }); };
    var rest = function () { E.tok += 1; beat += 1; if (!E.out) return; E.out = null; ants.concat(ladies).forEach(function (s) { s.turn(0); }); };
    // everybody turns to the music, n beats long
    var groove = function (n, who) { var mine = (beat += 1); if (fx.calm) return; for (var q = 0; q <= n; q++) (function (q) { X.sk.after(q * 250, function () { if (mine !== beat) return; who.forEach(function (s, j) { s.turn(q === n ? 0 : (q + (j % 2)) % 2 ? 16 : -16); }); if (q < n && q % 2 === 0) sound(q % 4 ? 'tick' : 'pop'); }); })(q); };
    X.paint = function () {
      if (!X.started()) { V.set(P.glow(50, 62, 40, '#fff6c9', 0.7) + '<g transform="translate(50 ' + f2(66 + E.hit * 2) + ') scale(' + f2(1 + E.hit * 0.1) + ' ' + f2(1 - E.hit * 0.1) + ')">' + D.pic('🥁', 0, 0, 38) + '</g>' + (X.step() === 1 && E.taps ? D.pic('🎵', 22, 46 - E.taps * 2, 11, 'class="k-pop"') + (E.taps > 1 ? D.pic('🎵', 79, 42, 14, 'class="k-pop"') : '') : '')); F.set(''); return; }
      var z = '', j, h = '', won = X.won(), g = P.grad(['#c98f58', '#a56c3a', '#86542b']), free = lone(), wins = X.index + (won ? 1 : 0), spare = mat.sprites;
      z += cloth(3, 31.5, 94, 31, '#3f8fd6') + cloth(3, 68, 94, 20.5, '#e8483f') + lamps(X.index + (won ? 1 : 0));
      // an empty dancing spot under everybody who still waits
      xs.forEach(function (x, k) { if (!spots[k].count) z += D.oval(x, 53.2, 4.6, 4.6, 'rgba(255,255,255,.75)', 'stroke="#e5247a" stroke-width=".7" stroke-dasharray="1.600 1.200"') + (help() && !E.out ? K.txt(f2(x), 55.3, '?', 5.6, '#e5247a') : ''); else z += D.line(x - 2.4, 45, x - 2.4, 49.2, '#7a4a2a', 0.8) + D.line(x + 2.4, 45, x + 2.4, 49.2, '#7a4a2a', 0.8); });
      // the hill with its little door
      z += g.def + D.oval(80.5, 119.5, 18, 2.4, 'rgba(30,60,10,.28)') + D.path('M62.500 119.500Q66 93 80.500 92.500T98.500 119.500z', g.url) + D.path('M69 108q2 -1 4 0M88 103q2 -1 4 0M90 112q2 -1 4 0M76 97q2 -1 4 0', 'none', 'stroke="#6f4220" stroke-width=".7"') + D.path('M73.500 119.300v-9.500a7 7.500 0 0 1 14 0v9.500z', '#4a2a14') + P.flag(80.5, 93.5, 0.62, '#ff5d73');
      // the band: one more plays after every round
      z += D.rect(3, 113, 56, 6, '#a86c42', 1.4) + D.rect(3, 113, 56, 1.6, '#d9a06c', 0.8); for (j = 0; j < 5; j++) if (j < wins) z += '<g ' + (won || E.out ? 'class="k-bob" style="animation-duration:.45s"' : '') + '>' + D.pic(['🐌', '🐛', '🐝', '🐞', '🦋'][j], 8.4 + j * 11.2, 106, 11) + D.pic(BAND[j], 12 + j * 11.2, 109.2, 8) + '</g>';
      if (X.teach >= 2 || X.help || won) { var tag = function (y, n, c) { return D.rect(43.5, y - 4, 13, 7.6, c, 3.8, 'stroke="#ffffff" stroke-width=".7"') + K.txt(50, y + 1.9, n, 5.8, '#ffffff'); }; h += tag(33, a, '#2268c4') + (won ? '' : tag(67.6, d.n, d.n === a ? '#21a366' : '#d8443a')); }
      if (E.out === 'broom') free.forEach(function (k) { h += D.pic('🧹', xs[k] + 1, 52, 13, 'class="k-shake"'); }); if (E.out === 'cactus') spare.forEach(function (s) { h += D.pic('🌵', s.x + 5.2, s.y - 1, 9.5, 'class="k-shake"'); });
      if (E.out === 'party') h += P.glow(50, 78, 16, '#ffffff', 0.8) + D.pic('🪩', 50, 78, 17, 'class="k-bob"');
      V.set(z); F.set(h);
    };
    var pairUp = function () { mat.sprites.slice().forEach(function (s) { var f = lone()[0]; if (f != null) s.place('p' + (f + 1)); }); sync(); };
    st.on('change', function () { sync(); }); sync();
    return {
      draw: function () { X.paint(); }, picked: function () { ants.forEach(function (s) { s.set({ emoji: X.pick() }); }); ladies.forEach(function (s) { s.set({ emoji: other() }); }); }, begin: function () { sync(); mat._layout(); hill._layout(); ladies.concat(ants).forEach(function (s, k) { if (s.zone !== 'hill') X.sk.after(40 * k, function () { s.pop(); }); }); },
      point: function () { if (E.out || !help() || (X.teach === 1 && d.moved && !X.help)) return null; var s = mat.sprites[0], f = lone(); if (s && f.length) return [s.x, s.y + 1]; if (s) { s = mat.sprites[mat.count - 1]; return [s.x, s.y + 1]; } return f.length ? [80.5, 113] : null; },
      miss: function () { pairUp(); var few = d.n < a, k = Math.abs(d.n - a); E.out = few ? 'broom' : 'cactus'; groove(10, few ? ladies.concat(ants.filter(function (s) { return /^p/.test(s.zone || ''); })) : ladies.concat(ants.filter(function (s) { return s.zone !== 'hill'; }))); X.say(few ? (X.solo ? 'Nobody to dance with? Then a broom!' : k + (k === 1 ? ' has no partner. It dances with a broom!' : ' have no partner. They dance with a broom!')) : X.solo ? 'Ouch! Somebody dances with a cactus.' : k + (k === 1 ? ' too many. It dances with a cactus. Ouch!' : ' too many. They dance with a cactus. Ouch!')); if (!fx.calm) X.later(6500, function () { rest(); X.say(X.askFor()); }); },
      win: function () { pairUp(); E.out = 'party'; X.say(a + ' and ' + a + '. Everybody dances!'); groove(16, ladies.concat(ants.filter(function (s) { return s.zone !== 'hill'; }))); xs.forEach(function (x, j) { X.sk.after(90 * j, function () { fx.boom(st, 'petal', x, 46, { n: 7 }); }); }); fx.boom(st, 'confetti', 50, 70, { n: 40 }); if (X.index === X.total - 1 && !X.demo) fx.finale(X, ['#ff5d73', '#ffd23f', '#4d9de0', '#ffffff']); }
    };
  };
})();
