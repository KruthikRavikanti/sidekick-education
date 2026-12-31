/* Sidekick game shell: awakewim. Wide Awake Wim: a giant who cannot sleep until just enough sheep have jumped over his bed. It sits on core.js, look.js, pieces.js.
   He always knows where he is ("8 ...") and where he falls asleep (at 10). The job is always the part that is still missing: 8 + ? = 10, and that is 10 - 8.
     kind: 'jump', a: 8, c: 10      8 sheep have jumped, Wim falls asleep at 10. Pull the line of sheep along the winding rug, then they leap and he counts on.
                                    trap: 8 + 10 = 18 more. He sleeps at 10 and then 16 sheep land on his belly.
     kind: 'caps', a: 7, c: 12      12 sheep sleep in this room, 7 lie on the bed, the others hide under it. Pull up a stack of sleepy caps, one for each hidden sheep.
                                    trap: 7 + 12 = 19 caps. The caps too many go onto Wim's own head. A sheep without a cap sneezes him awake.
   a: 2 to 9, c: a + 2 to a + 9, up to 18, and a + c up to 27.
     from: 24                       optional, for both kinds: Grandma did it already and added the two numbers. The child checks her line and mends it. from may also be just right
   Round keys: kind, a, c, from; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hugs (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2c2350', MAX = 30, COL = ['#ff7a90', '#ffc24d', '#6cc9f0', '#8fd47a', '#c79bff'];
  var r2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  function film(X, fn) { var t0 = 0, dead = false; if (fx.calm) { fn(99); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; if (!fn((t - t0) / 1000)) window.requestAnimationFrame(go); }; window.requestAnimationFrame(go); return function () { dead = true; }; }

  // ---- a sheep, (x, y) is the middle under her feet, w her width. o: num on her wool, cap (a color), mood sleep or wow, up (the legs fly), turn, left (looks the other way)
  function sheep(x, y, w, o) {
    o = o || {}; var s = '', f = o.left ? -1 : 1, up = o.up;
    s += D.path(up ? 'M-3 -2.500l-3 1.500M-1 -2l-2 2M2.500 -2l2.500 1.800M1 -2l1.500 2.200' : 'M-2.800 -2.500v2.500M-1 -2.500v2.500M1.600 -2.500v2.500M3 -2.500v2.500', 'none', 'stroke="#4a3f63" stroke-width="1"');
    s += D.path('M-3.300 -4.200h.01M3 -4.200h.01M-2.500 -6.200h.01M.3 -6.700h.01M2.600 -6h.01M0 -4h.01', 'none', 'stroke="#d9cfe8" stroke-width="4.200"') + D.path('M-3.300 -4.500h.01M3 -4.500h.01M-2.500 -6.400h.01M.3 -6.900h.01M2.600 -6.200h.01M0 -4.300h.01', 'none', 'stroke="#ffffff" stroke-width="3.700"');
    var hx = 4.900 * f; s += D.oval(hx - 2 * f, -7.900, 1.300, 0.600, '#4a3f63', 'transform="rotate(' + 24 * f + ' ' + (hx - 2 * f) + ' -7.900)"') + D.oval(hx, -6.200, 1.900, 2.300, '#5b4e78');
    s += o.mood === 'sleep' ? D.path('M' + (hx - 1.100) + ' -6.500q.5 .6 1 0M' + (hx + 0.200) + ' -6.500q.5 .6 1 0', 'none', 'stroke="#ffffff" stroke-width=".35"') : D.circ(hx - 0.550, -6.800, o.mood === 'wow' ? 0.900 : 0.650, '#ffffff') + D.circ(hx + 0.850, -6.800, o.mood === 'wow' ? 0.900 : 0.650, '#ffffff') + D.circ(hx - 0.450, -6.700, 0.320, INK) + D.circ(hx + 0.950, -6.700, 0.320, INK);
    if (o.cap) s += D.path('M' + (hx - 2.300) + ' -8q2.300 -1.400 4.600 0l-' + (f > 0 ? 4 : 1) + ' -4.200z', o.cap) + D.path('M' + (hx - 2.300) + ' -8q2.300 -1.400 4.600 0', 'none', 'stroke="#ffffff" stroke-width=".9"') + D.circ(hx - 1.700 * f, -12.300, 0.900, '#ffffff'); else s += D.path('M' + (hx - 0.900) + ' -8.500h.01M' + (hx + 0.500) + ' -8.700h.01', 'none', 'stroke="#ffffff" stroke-width="1.600"');
    if (o.num != null) s += K.txt(-0.700, -3.400, o.num, 4.300, '#7a3fc0');
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(w / 11) + ') rotate(' + r2(o.turn || 0) + ')">' + (o.more ? '<g ' + o.more + '>' + s + '</g>' : s) + '</g>';
  }
  // ---- Wim's head on his pillow. (x, y) is the middle of his face, about 26 wide at size 1. mood: awake, sleep, wow, hm. o.caps: how many sleepy caps he wears on top of his own
  function wim(x, y, s, mood, o) {
    o = o || {}; var t = '', i, big = mood === 'wow', zz = mood === 'sleep', half = mood === 'hm', skin = P.grad(['#ffd9b8', '#f2b48a']);
    t += skin.def + D.oval(-12, 1, 2.600, 3.500, '#f2b48a') + D.oval(12, 1, 2.600, 3.500, '#f2b48a') + D.path('M-12 1Q-13 17 0 18T12 1z', '#e8803a') + D.path('M-9 13q2 4 3 1.500q1.500 4.500 3 2q1.500 4 3 0q1.500 4 3 0q1.500 2 3 -2q1.200 1.500 3 -1.500', '#e8803a') + D.oval(0, 0, 12, 10.500, skin.url);
    t += D.path('M-12 3Q-11 8 -5 6.500Q0 4.800 5 6.500Q11 8 12 3Q12 15 0 15.500T-12 3z', '#f2924a');
    // the cap
    t += D.path('M-11.800 -4.500Q-11 -14 1 -15Q12 -15 19 -8Q14 -9.500 11.800 -4.500z', '#6a7be0') + D.path('M-7 -12.300l3 7.500h4l-1.500 -9.700zM4 -14.800l1.500 10h4.200l1 -8.200z', '#ffffff', 'opacity=".55"') + D.rect(-12.500, -6.600, 25, 3.700, '#ffffff', 1.800) + D.circ(19.500, -7.200, 2.300, '#ffffff');
    [-4.700, 4.700].forEach(function (e) {
      if (zz) { t += D.path('M' + (e - 3) + ' 0q3 2.600 6 0', 'none', 'stroke="' + INK + '" stroke-width="1.100"'); return; }
      t += D.oval(e, 3.300, 3.600, 1.700, '#d99aa5', 'opacity=".75"') + D.circ(e, 0, big ? 4.300 : 3.900, '#ffffff', 'stroke="#e7a9a0" stroke-width=".4"') + D.path('M' + (e - 3.500) + ' .4l1.600 -.5M' + (e + 3.500) + ' -.6l-1.600 .6M' + (e - 1.500) + ' 3.300l.5 -1.300', 'none', 'stroke="#f08a8a" stroke-width=".4"') + D.circ(e + (o.look || 0), big ? 0 : -0.300, big ? 1.100 : 1.700, INK) + D.circ(e + (o.look || 0) - 0.500, -0.900, 0.500, '#ffffff'); if (half) t += D.path('M' + (e - 4) + ' -.6a4 4 0 0 1 8 0z', '#f2b48a');
    });
    t += D.oval(0, 4.300, 3, 2.300, '#f08f7a') + D.circ(-0.900, 3.600, 0.600, '#ffffff', 'opacity=".7"');
    t += zz ? D.oval(0, 9.600, 2, 1.700, '#8a3040') + (o.t ? D.circ(4 + Math.sin(o.t * 3) * 0.500, 6 - Math.abs(Math.sin(o.t * 2)) * 0.500, 1.500 + Math.abs(Math.sin(o.t * 2)) * 1.800, '#d8f1ff', 'opacity=".8" stroke="#ffffff" stroke-width=".3"') : '') : big ? D.oval(0, 10.200, 3, 2.700, '#8a3040') : D.path(half ? 'M-3 10h6' : 'M-3.500 10.500q3.500 -2 7 0', 'none', 'stroke="#8a3040" stroke-width="1.100"');
    for (i = 0; i < (o.caps || 0); i++) { var sw = Math.sin((o.t || 0) * 4 + i * 0.300) * i * 0.120; t += D.path('M' + r2(-5.500 + sw) + ' ' + r2(-13 - i * 2.100) + 'q5.500 -2.400 11 0l-3.500 -4.600q-2 -1.200 -4 0z', COL[i % 5]) + D.path('M' + r2(-5.500 + sw) + ' ' + r2(-13 - i * 2.100) + 'q5.500 -2.400 11 0', 'none', 'stroke="#ffffff" stroke-width="1"'); }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + s + ')">' + (o.more ? '<g ' + o.more + '>' + t + '</g>' : t) + '</g>';
  }
  var cloud = function (x, y, t, big) { return D.path('M' + (x - 7) + ' ' + (y + 5) + 'h.01M' + (x + 7) + ' ' + (y + 5) + 'h.01M' + (x - 4) + ' ' + (y - 2) + 'h.01M' + (x + 4) + ' ' + (y - 2) + 'h.01M' + x + ' ' + (y + 3) + 'h.01', 'none', 'stroke="#ffffff" stroke-width="11"') + D.circ(x + 11, y + 11, 1.700, '#ffffff') + D.circ(x + 14, y + 14.500, 1, '#ffffff') + K.txt(x, y + 5.300, t, big || 10, INK); };
  var slate = function (x, y, a, b) { return D.rect(x - 21, y - 4.900, 42, b ? 16.500 : 10, '#8a5a34', 2) + D.rect(x - 19.800, y - 3.700, 39.600, b ? 14.100 : 7.600, '#2f5145', 1.200) + K.txt(x, y + 2.100, a, 6, '#ffffff') + (b ? K.txt(x, y + 8.800, b, 6, '#ffe08a') : ''); };
  // the bed from the side: the giant under his quilt, head on the right. y is where the mattress ends
  function bed(X, mood, o) {
    o = o || {}; var g = P.grad(['#8f7be8', '#6a58c9']), h = o.hem || 70, s = g.def, i, b = zzz(mood) ? Math.sin((o.t || 0) * 2.500) * 1.300 : 0;
    s += D.rect(92, 34, 6, h - 30, '#7a4a2e', 2) + D.circ(95, 34, 2.600, '#a86a40') + D.rect(2, 47, 5.500, h - 43, '#7a4a2e', 2) + D.circ(4.700, 47, 2.600, '#a86a40') + D.rect(4, 63, 92, 6, '#a86a40', 1.500) + D.path('M62 63Q60 50 74 49T94 54V63z', '#fffaf0') + D.path('M66 58q12 -5 26 -1', 'none', 'stroke="#e2d8ee" stroke-width=".7"');
    s += wim(79, 50, 0.860, mood, { look: o.look, t: o.t, caps: o.caps });
    s += D.path('M7 66Q6 ' + (53 - b * 0.300) + ' 14 ' + (50 - b * 0.400) + 'Q22 ' + (46 - b) + ' 30 ' + (47 - b) + 'Q48 ' + (42 - b * 1.600) + ' 62 ' + (54 - b * 0.500) + 'Q68 58 67 66V' + h + 'H7z', g.url);
    [[16, 57, 1], [27, 53, 0], [38, 58, 2], [49, 52, 3], [57, 60, 1], [24, 64, 3], [46, 65, 0]].forEach(function (q) { s += D.rect(q[0] - 3.200, q[1] - 3.200 - b * 0.500, 6.400, 6.400, COL[(q[2] + 1) % 5], 1.400, 'opacity=".42"'); });
    for (i = 0; i < 9; i++) s += D.path('M' + (7 + i * 6.670) + ' ' + h + 'q3.330 3.400 6.670 0z', '#6a58c9');
    // a hand on the quilt that holds what the child has picked
    s += D.pic(X.pick(), 64.500, 60.500, 8.500) + D.path('M57 63.500q6 -3 10 -.5q1 3 -4 3.500q-5 .5 -6 -3z', '#ffd9b8', 'stroke="#e0a37c" stroke-width=".5"');
    return s;
  }
  var zzz = function (m) { return m === 'sleep'; };
  var snore = function (t, y, up) {   // rises between the thought cloud and his cap
     var s = ''; for (var i = 0; i < 3; i++) { var k = (t * 0.600 + i / 3) % 1; s += '<g opacity="' + r2(1 - k) + '">' + K.txt(68 - k * 6 + i * 2, (y || 42) - k * (up || 9), 'Z', 5 + k * 5, '#ffffff') + '</g>'; } return s; };
  var dozers = function (X) { var n = (X.memo.come || 0), s = n ? D.rect(2, 6.200, 4 + n * 9.500, 1.300, '#a86a40', 0.600) : ''; for (var i = 0; i < n; i++) s += sheep(7 + i * 9.500, 6.300, 8, { mood: 'sleep', cap: COL[i % 5] }); return s; };

  K.look('awakewim', { world: 'none|none|0||bell|-5', host: '🐑', fx: 'whoosh', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#4a4fa8"/>' + wim(49, 50, 2.700, mood === 'yay' ? 'sleep' : mood === 'oh' ? 'wow' : 'awake', {}) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffe08a" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(['#2b2f73', '#4a4fa8', '#7d6fc9']), f = P.grad(['#c98f5e', '#8f5c38']), s = g.def + f.def + D.rect(0, 0, 100, T, g.url), i, j;
    for (i = 0; i < 8; i++) for (j = 0; j < 7; j++) s += D.path('M' + (6 + i * 13 + (j % 2) * 6.5) + ' ' + (t + 6 + j * 10) + 'l.7 1.500 1.600 .2 -1.200 1.100 .3 1.600 -1.400 -.8 -1.400 .8 .3 -1.600 -1.200 -1.100 1.600 -.2z', '#ffffff', 'opacity=".09"');
    s += D.rect(0, t + 69, 100, T, f.url) + D.rect(0, t + 68, 100, 1.800, '#e2b184'); for (i = 0; i < 5; i++) s += D.line(0, t + 76 + i * 9.500, 100, t + 76 + i * 9.500, '#7a4a2e', 0.400);
    return s + D.rect(0, 0, 100, 1.500, '#1f2259');
  } });

  // the rug: ten places in a row, then it winds down
  var SX = function (i) { var r = Math.floor(i / 10), k = i % 10; return 8.300 + (r % 2 ? 9 - k : k) * 9.260; }, SY = function (i) { return 81.500 + Math.floor(i / 10) * 11.300; };
  var rug = function () { var d = 'M4 77.800H92A5.650 5.650 0 0 1 92 89.100H8A5.650 5.650 0 0 0 8 100.400H96'; return D.path(d, 'none', 'stroke="#7a2f55" stroke-width="10"') + D.path(d, 'none', 'stroke="#d8577f" stroke-width="8.600"') + D.path(d, 'none', 'stroke="#ffd7a8" stroke-width=".5" stroke-dasharray="1.600 1.600"'); };
  var tally = function (n, what) { return D.rect(37, 108, 26, 11, '#fffaf0', 3, 'stroke="#e2b184" stroke-width=".7"') + K.txt(50, 115.300, n + ' ' + what, 5.400, INK); };
  var live = function (X) { return X.started() && !X.won(); };
  // keys and a finger for one number, d.n
  var counter = function (X, C, less, more) {
    var d = X.d, set = function (n) { n = clamp(n, 1, MAX); if (n === d.n) return false; C.home(); d.n = n; d.moved = true; sound(n % 5 ? 'pop' : 'tick'); return true; };
    X.key('less', '−1', 19, 32, false, less, function () { if (!set(d.n - 1)) sound('no'); }, 6, 113.500, 11); X.key('more', '+1', 81, 32, false, more, function () { if (!set(d.n + 1)) sound('no'); }, 6, 113.500, 11);
    return function (n) { if (set(n)) { X.say(X.askFor()); X.draw(); X.stage.changed(); } };
  };
  var base = {
    height: 122,
    read: function (o, no) { var a = o.a, c = o.c, w = function (v) { return typeof v === 'number' && v % 1 === 0; }; if (!w(a) || !w(c) || a < 2 || a > 9 || c - a < 2 || c - a > 9 || c > 18 || a + c > 27) no('needs `a` (2 to 9) and `c` (a + 2 to a + 9, up to 18), and a + c up to 27'); if (o.from != null && (!w(o.from) || o.from < 1 || o.from > 27)) no('needs `from` from 1 to 27'); return { a: a, c: c, ans: c - a, t: a + c, from: o.from || 0 }; },
    data: function (r) { return { n: r.from || 1 }; },
    win: function (r) { return r.a + ' + ' + r.ans + ' = ' + r.c + '. So ' + r.c + ' − ' + r.a + ' = ' + r.ans + '.'; },
    steps: function (r, slip) { var n = (slip ? r.t : r.ans) - (r.from || 1), k = n < 0 ? 'less' : 'more', l = []; n = Math.abs(n); if (!n) return [{ tap: 'more' }, { tap: 'less' }]; while (n > 0) { l.push({ tap: k, times: Math.min(15, n) }); n -= 15; } return l; },
    check: function (r, d) { return d.n === r.ans && (r.from !== r.ans || !!(d.moved || d.went)); }, trap: function (r, d) { return d.n === r.t; }, ready: function (r, d) { return !!d.moved || r.from > 0; }
  };
  var mix = function (a, b) { return Object.assign({}, a, b); };

  var KIND = {
    // ------------------------------------------------------------------ how many more sheep until he sleeps?
    jump: mix(base, {
      action: 'Jump!', say: function (r) { return r.from ? 'Check Grandma’s line. Pull it longer or shorter.' : 'Pull the line of sheep longer.'; },
      ask: function (r) { return r.from ? 'Grandma lined up ' + r.from + '. ' + r.a + ' have jumped, he sleeps at ' + r.c + '. Right?' : 'Wim falls asleep at ' + r.c + ' sheep. ' + r.a + ' have jumped. Line up the rest!'; },
      why: function (r) { return r.c + ' is all the sheep he needs. ' + r.a + ' of them jumped already.'; },
      tell: function (r, d) { return d.n === r.t ? null : d.n === r.c ? 'That is ' + r.c + ' new ones. But ' + r.a + ' jumped already!' : 'Start at ' + r.a + '. Count on until you say ' + r.c + '.'; },
      how: function (r) { return ['Wim is at ' + r.a + '. He counts on from there.', { at: Math.max(1, r.ans - 2), say: 'Stop the line when he says ' + r.c + '.' }]; },
      lesson: function (r) { var l = [], i; for (i = r.a + 1; i <= r.c; i++) l.push(i); return ['Wim is at ' + r.a + '. He sleeps at ' + r.c + '.', 'Count on: ' + l.join(', ') + '!', { at: r.ans - 1, say: 'That is ' + r.ans + ' more. So ' + r.c + ' − ' + r.a + ' is ' + r.ans + '.' }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, stop = null, run = null, C = { home: function () { if (stop) stop(); stop = null; run = null; } }, put = counter(X, C, 'One sheep less', 'One more sheep');
        K.touch(st, { x: 0, y: 71, w: 100, h: 35, z: 12, on: function () { return live(X); }, at: function () { return run ? null : [clamp(SX(d.n - 1) + (Math.floor((d.n - 1) / 10) % 2 ? -8 : 8), 4, 96), SY(d.n - 1) - 3.700]; }, value: function () { return d.n; }, want: function (x, y) { var row = clamp(Math.round((y - 78) / 11.300), 0, 2), k = clamp(Math.round((x - 8.300) / 9.260), 0, 9); return row * 10 + (row % 2 ? 9 - k : k) + 1; }, set: put });
        var pile = function (j) { return [18 + (j * 7.300) % 38 + Math.floor(j / 5) % 2 * 3, 53.500 - Math.floor(j / 5) * 5.500]; };
        var go = function () {
          C.home(); var n = d.n, dt = clamp(4.200 / n, 0.170, 0.450), end = 0.300 + (n - 1) * dt + 0.900, seen = 0; run = { t: 0, dt: dt, n: n, over: 0, count: 0 };
          stop = film(X, function (t) {
            run.t = t; run.count = clamp(Math.floor((t - 0.300 - 0.450) / dt) + 1, 0, n); if (t < 0.750) run.count = 0; run.over = Math.max(0, run.count - r.ans);
            while (seen < run.count) { seen += 1; if (!fx.calm) { sound(seen <= r.ans ? 'pop' : 'toot'); if (seen > r.ans) { fx.boom(st, 'smoke', pile(seen - r.ans - 1)[0], 48, { n: 5, size: 0.700 }); if (seen === r.ans + 1) fx.shake(st, 1.200); } } if (seen === r.ans) { sound('ding'); if (n === r.ans) { fx.boom(st, 'star', 60, 40, { n: 16 }); fx.shake(st, 0.700); if (X.solo) fx.finale(X, COL); } } }
            run.done = t > end; paint(); return t > end + (n === r.ans ? 7 : 1.500);
          });
        };
        var paint = function () {
          var s = '', i, help = X.help || X.demo || X.won(), q = run, g = q ? q.count : 0, mood = 'awake', n = d.n, show = X.teach >= 1 || help;
          if (q) { if (g === r.ans) mood = 'sleep'; else if (g > r.ans) mood = 'wow'; else if (q.done) mood = 'hm'; } else if (X.won()) mood = 'sleep';
          s += rug() + slate(22, 31, r.c + ' − ' + r.a + ' = ' + (X.won() ? r.ans : '?'), show ? r.a + ' + ' + (X.won() ? r.ans : '?') + ' = ' + r.c : null) + bed(X, mood, { t: q ? q.t : 0, look: q && mood === 'awake' ? Math.sin(q.t * 6) * 1.200 : -1.200 });
          s += D.circ(36, 58, 7.200, '#ffe08a') + D.circ(33, 55.500, 1, '#f2c860') + K.txt(36, 60.800, r.c, 8, INK); 
          if (q) for (i = 0; i < q.over; i++) { var p = pile(i); s += sheep(p[0], p[1], 9.500, { left: i % 2, turn: (i * 37) % 30 - 15, mood: 'wow' }); }
          s += cloud(54.500, 32.500, (r.a + g) + '', 9); if (mood === 'sleep') s += snore(q ? q.t : 0.500);
          for (i = 0; i < n; i++) {
            if (!q) { s += sheep(SX(i), SY(i), 9.600, { left: Math.floor(i / 10) % 2 === 0, num: help ? r.a + 1 + i : null, more: i === n - 1 && d.moved && !fx.calm ? 'class="k-pop"' : '' }); continue; }
            var t0 = 0.300 + i * q.dt, k = (q.t - t0) / 0.900; if (k >= 1 || (i >= r.ans && k > 0.500)) continue;
            if (k > 0) { var ex = i >= r.ans ? pile(i - r.ans) : null, x = 6 + k * 100, y = 79 - Math.sin(Math.min(1, k * 0.950 + 0.050) * Math.PI) * 40 + k * -14; if (ex) { x = 6 + (ex[0] - 6) * k * 2; y = 79 - Math.sin(k * 2 * Math.PI * 0.620) * 42; } s += sheep(x, y, 9.600, { up: true, turn: -20 + k * 45, num: help ? r.a + 1 + i : null }); }
            else { var a0 = Math.max(0, i - Math.max(0, Math.floor((q.t - 0.300) / q.dt) + 1)), fr = clamp(((q.t - 0.300) / q.dt) % 1, 0, 1), was = Math.min(i, a0 + 1), u = q.t < 0.300 ? 1 : ease(fr * 2), from = q.t < 0.300 ? i : was, to = q.t < 0.300 ? i : a0; s += sheep(SX(from) + (SX(to) - SX(from)) * u, SY(from) + (SY(to) - SY(from)) * u - Math.abs(Math.sin(u * Math.PI)) * 1.500, 9.600, { left: Math.floor(to / 10) % 2 === 0, num: help ? r.a + 1 + i : null }); }
          }
          s += tally(n, 'more');
          V.set(s);
        };
        return { draw: paint,
          point: function () { if (X.help || X.demo) return d.n < r.ans ? [86, 119] : d.n > r.ans ? [24, 119] : null; return X.teach && !d.moved ? [SX(0) + 12, SY(0) + 2] : null; },
          miss: function () { var n = d.n, total = r.a + n; go(); X.say(n < r.ans ? 'He counts to ' + total + '. And then? Wim is still wide awake!' : 'He slept at ' + r.c + '! Then ' + (n - r.ans) + ' more ' + (n - r.ans === 1 ? 'sheep lands' : 'sheep land') + ' on him. BAA!'); X.later(9500, function () { C.home(); X.say(X.askFor()); }); },
          win: go };
      }
    }),
    // ------------------------------------------------------------------ how many sheep are under the bed?
    caps: mix(base, {
      action: 'Come out!', say: function (r) { return r.from ? 'Check Grandma’s stack. Pull it up or down.' : 'Pull up the stack of sleepy caps.'; },
      ask: function (r) { return r.from ? 'Grandma made ' + r.from + ' caps. ' + r.c + ' sheep in all, you see ' + r.a + '. Right?' : r.c + ' sheep sleep here. You see ' + r.a + '. Bring caps for the hidden ones!'; },
      why: function (r) { return r.c + ' is all the sheep in the room. You can see ' + r.a + ' of them.'; },
      tell: function (r, d) { return d.n === r.t ? null : d.n === r.c ? 'That is a cap for every sheep. But ' + r.a + ' have one!' : 'Start at ' + r.a + '. Count on until you say ' + r.c + '.'; },
      how: function (r) { return ['You see ' + r.a + ' sheep. All together there are ' + r.c + '.', { at: Math.max(1, r.ans - 2), say: 'Count on from ' + r.a + ' to ' + r.c + '. That many hide!' }]; },
      lesson: function (r) { var l = [], i; for (i = r.a + 1; i <= r.c; i++) l.push(i); return ['You see ' + r.a + '. There are ' + r.c + ' in all.', 'Count on: ' + l.join(', ') + '!', { at: r.ans - 1, say: r.ans + ' are hiding. So ' + r.c + ' − ' + r.a + ' is ' + r.ans + '.' }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, stop = null, run = null, C = { home: function () { if (stop) stop(); stop = null; run = null; } }, put = counter(X, C, 'One cap less', 'One more cap'), H = 1.800, B = 105, CX = 86;
        K.touch(st, { x: 72, y: 34, w: 28, h: 73, z: 12, dir: 'v', on: function () { return live(X); }, at: function () { return run ? null : [CX, B - d.n * H - 6]; }, value: function () { return d.n; }, want: function (x, y) { return clamp(Math.round((B - 3 - y) / H), 1, MAX); }, set: put });
        var spot = function (i) { return [9 + (i % 5) * 13, i < 5 ? 93.500 : 105]; }, on = function (i) { return [15 + (i % 5) * 9.800 + (i > 4 ? 4 : 0), i < 5 ? 50.500 - Math.sin((i % 5 + 0.500) / 5 * Math.PI) * 3 : 39]; };
        var go = function () {
          C.home(); var n = d.n, dt = 0.330, seen = 0, end = 0.600 + r.ans * dt + 0.400; run = { t: 0, n: n, out: 0 };
          stop = film(X, function (t) {
            run.t = t; run.out = clamp(Math.floor((t - 0.500) / dt) + 1, 0, r.ans); if (t < 0.500) run.out = 0; while (seen < run.out) { seen += 1; if (!fx.calm) sound('pop'); } run.after = t - end;
            if (run.after > 0 && !run.told) { run.told = true; if (n === r.ans) { sound('ding'); fx.boom(st, 'star', 40, 86, { n: 18 }); if (X.solo) fx.finale(X, COL); } else if (n < r.ans) { sound('toot'); fx.shake(st, 1.300); var p = spot(n); fx.boom(st, 'splash', p[0] + 5, p[1] - 7, { n: 16, size: 0.700 }); } else { sound('toot'); fx.boom(st, 'smoke', 79, 36, { n: 10 }); } }
            paint(); return t > end + (n === r.ans ? 5 : 2.500);
          });
        };
        var paint = function () {
          var s = '', i, help = X.help || X.demo || X.won(), q = run, n = d.n, out = q ? q.out : X.won() ? r.ans : 0, late = q && q.after > 0, few = n < r.ans, spare = late && n > r.ans ? Math.min(n - r.ans, Math.ceil(q.after * 14)) : 0, left = q ? Math.max(0, n - Math.min(out, n) - spare) : n, mood = late && few ? 'wow' : spare > 1 ? 'hm' : 'sleep', show = X.teach >= 1 || help;
          s += slate(23, 31, r.c + ' − ' + r.a + ' = ' + (X.won() ? r.ans : '?')) + (show ? slate(67, 31, r.a + ' + ' + (X.won() ? r.ans : '?') + ' = ' + r.c) : '') + '<g transform="translate(0 6)">' + bed(X, mood, { hem: 76, t: q ? q.t : 0, caps: spare });
          for (i = r.a - 1; i >= 0; i--) s += sheep(on(i)[0], on(i)[1] + (i > 4 ? 1.500 : 0), 9.600, { cap: COL[i % 5], mood: late && few ? 'wow' : 'sleep', num: help ? i + 1 : null }); s += '</g>';
          // the dark under the bed, with a tail or two in it
          s += D.oval(36, 85.500, 28, 2, 'rgba(30,15,40,.35)') + D.path('M20 84.500h.01M41 84.800h.01', 'none', 'stroke="#ffffff" stroke-width="2.200"');
          for (i = 0; i < out; i++) { var p = spot(i), k = q ? ease((q.t - 0.500 - i * 0.330) / 0.400) : 1, sad = late && i >= n; s += sheep(p[0], 85 + (p[1] - 85) * k, 9 + 1.800 * k, { cap: i < n && (k > 0.900 || !q) ? COL[i % 5] : null, mood: sad ? 'wow' : i < n && late ? 'sleep' : '', num: help ? r.a + 1 + i : null, more: sad ? 'class="k-shake"' : '' }); if (q && i < n && k < 1) s += D.path('M' + r2(CX + (p[0] - CX) * k - 3) + ' ' + r2(70 + (p[1] - 82) * k) + 'q3 -1.600 6 0l-4 -5z', COL[i % 5]); if (sad && i === n) s += D.rect(70, 90, 27, 9, '#ffffff', 4) + D.path('M73 97.500l-5 4 8 -3z', '#ffffff') + K.txt(83.500, 96.300, 'ACHOO!', 5.200, INK); }
          // the stack of caps
          s += D.oval(CX, B, 11, 1.800, 'rgba(30,15,40,.35)') + D.rect(CX - 10, B - 2, 20, 2.600, '#fff0d8', 1.200, 'stroke="#e2b184" stroke-width=".5"');
          for (i = 0; i < left; i++) { var y = B - 2 - i * H; s += D.path('M' + (CX - 7) + ' ' + r2(y) + 'q7 2.200 14 0l-1 -' + H + 'q-6 1.600 -12 0z', COL[i % 5]) + D.path('M' + (CX - 7) + ' ' + r2(y) + 'q7 2.200 14 0', 'none', 'stroke="#ffffff" stroke-width=".7"'); if (i === left - 1) s += D.path('M' + (CX - 6) + ' ' + r2(y - H) + 'q6 1.600 12 0q-3 -5.500 -9.500 -6z', COL[i % 5]) + D.circ(CX - 4, y - H - 6, 1.300, '#ffffff'); }
          s += tally(n, n === 1 ? 'cap' : 'caps');
          if (mood === 'sleep') s += snore(q ? q.t : 0.300, 50, 8);
          V.set(s);
        };
        return { draw: paint,
          point: function () { if (X.help || X.demo) return d.n < r.ans ? [86, 119] : d.n > r.ans ? [24, 119] : null; return X.teach && !d.moved ? [CX + 4, B - 6] : null; },
          miss: function () { var n = d.n; go(); X.say(n < r.ans ? (r.ans - n === 1 ? 'One sheep has' : r.ans - n + ' sheep have') + ' no cap. ACHOO! Now Wim is awake!' : 'Only ' + r.ans + ' were hiding. Wim wears the other ' + (n - r.ans === 1 ? 'cap!' : n - r.ans + ' caps!')); X.later(8000, function () { C.home(); X.say(X.askFor()); }); },
          win: go };
      }
    })
  };

  S.shell.add('awakewim', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('awakewim', spec, {
      picks: ['🧸', '🦆', '🥕', '🦄', '🍌', '🐙'], pickKey: 'hugs', pickLabel: 'Wim hugs this one', lines: ['What does Wim hug tonight?', 'Sing for Wim. Tap him 3 times!'], intro: 'Pick something to hug. Then sing for Wim: tap him 3 times!',
      host: '🐑', hostLabel: 'Wim, the giant who is wide awake', emoji: '🐑', done: 'Good night, Wim!', last: 'Last night. You can do it!', askSize: 4.150, cheerAt: [50, 50],
      read: function (o, nm) { var no = function (t) { fail('awakewim', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: ' + Object.keys(KIND).join(', ')); r = k.read(o, no); r.kind = o.kind; return r; }, like: function (r) { return r.kind; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) { if (X.r.from === X.r.ans && !X.demo) { var D0 = X.d, see = function (e) { if (!X.stage.el.isConnected) { document.removeEventListener('click', see, true); return; } if (e.target.closest && e.target.closest('.sk-check')) D0.went = true; }; document.addEventListener('click', see, true); }
        var V0 = K.view(X, 0, 0, 100, 122, 3, true), V = K.view(X, 0, 24, 100, 98, 3), H = KIND[X.r.kind].scene(X, V), draw = H.draw, win = H.win;
        var toy = function (n) { return '<svg viewBox="-30 -30 60 60" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g class="' + (n ? 'k-pop' : 'k-bob') + '">' + D.oval(0, 14, 27, 13, '#fffaf0') + wim(0, 0, 1.500, ['awake', 'hm', 'awake', 'wow'][n], { look: [0, 0, 1.2, 0][n] }) + '</g>' + (n ? K.txt([0, -20, 20, 0][n], -25, ['', 'La la', 'la la', 'LA!'][n], 7, '#ffe08a') : '') + '</svg>'; };
        X.play({ html: toy(0), w: 66, h: 66, x: 50, y: 66, label: 'Wim, wide awake', hand: [60, 72], onTap: function (n, sp) { sp.set({ html: toy(n), w: 66, h: 66 }); sound(n < 3 ? 'ding' : 'toot'); fx.boom(X.stage, 'star', 50, 45, { n: 8 + n * 4 }); } });
        var awake = false; H.draw = function () { if (X.r.from && !awake && X.started()) { awake = true; X.sk.after(40, function () { X.stage.changed(); }); } V0.set(dozers(X) + (X.step() === 0 ? D.oval(50, 88, 38, 12, '#fffaf0') + wim(50, 68, 1.900, 'awake', {}) : '')); draw(); };
        H.win = function () { win(); if (!X.demo) X.memo.come = Math.min(5, (X.memo.come || 0) + 1); };
        return H;
      }
    });
  });
})();
