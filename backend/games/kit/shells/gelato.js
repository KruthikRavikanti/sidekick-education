/* Sidekick game shell: gelato. Gelato Lab (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Glass, tubes and gelato. The child measures out an amount by hand, opens the valve, and the gelato runs through a glass tube into a real vessel.
   Too much floods the counter, too little leaves it hollow. All amounts are in π, all vessels are drawn to scale and fill by true volume.
     fill: 'cone', r: 3, h: 4            drag the gelato in the measuring cup (same width and height) down to what the cone holds: 12π.   trap: 36
     fill: 'ball', r: 3                  stretch a block with a 3 by 3 base until it holds as much as the ball: 4 layers, 36π.             trap: 12
     fill: 'half', r: 6                  the same for half a ball (a scoop): 144π.                                                       trap: 24
     count: 'cone', r: 3, h: 4, cup: 8   line up how many cones fill a cup that is 3 across the middle and 8 tall: 6.                     trap: 2
     count: 'ball', r: 3                 how many small balls melt into one that is twice as wide: 8.                                     trap: 4
     stretch: 18, r: 3                   18π of gelato. Pull the tip down until the cone holds all of it: height 6.                       trap: 2
   Round keys: one of fill, count, stretch; r, h, cup, step (the small key, in π), across (true: the ask gives the diameter), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), flavors (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var T = K.look('gelato', { sound: 'bubble|2', fx: 'splash', sleek: { bg: ['#fff4ea', '#d8f3ea'], acc: '#ff4f86', acc2: '#19b39a', light: true, pattern: 'none', crew: { style: 'cap', gear: 'glasses', skin: '#8d5a3b', hair: '#1d1a22', top: '#ffffff' } }, art: function (p) {
    var y = p.top + 90, w = P.grad(['#eafaf5', '#cfeee4']), c = P.grad(['#ffffff', '#e9dcd2']), s = w.def + c.def, i, j;
    for (j = 0; j < 7; j++) for (i = 0; i < 9; i++) s += D.rect(i * 12.5 - (j % 2) * 6.25 + 0.4, p.top + 24 + j * 9.6, 11.8, 9, w.url, 1.2, 'opacity=".55"');
    var aw = P.grad(['#ff7ea3', '#ff4f86']), aw2 = P.grad(['#ffffff', '#ffe6ec']); s += aw.def + aw2.def; for (i = 0; i < 10; i++) s += D.path('M' + i * 10 + ' 0h10v' + (p.top - 6) + 'a5 4.6 0 0 1 -10 0z', i % 2 ? aw2.url : aw.url); s += D.rect(0, p.top - 6.4, 100, 0.8, 'rgba(90,20,50,.14)');
    s += D.rect(0, y - 1, 100, 3, c.url) + D.rect(0, y + 2, 100, p.T - y, '#f7d3dc') + D.rect(0, y + 2, 100, 1, 'rgba(60,20,40,.12)');
    for (i = 0; i < 15; i++) s += D.rect(i * 7 - 1, y + 13, 3.4, p.T, 'rgba(255,255,255,.45)');
    return s;
  } });
  var FL = [['#ff6f91', '#ffd0db'], ['#ffd447', '#fff3bf'], ['#8f7be0', '#ded6ff'], ['#ff9f45', '#ffe1c2'], ['#8a5a44', '#d9b8a6'], ['#8ecb5a', '#e0f3cb']], INK = '#23424d', GL = '#6f97a3', PI = 'π';
  var pi = function (v) { v = K.nice(v); var w = Math.floor(v + 1e-6), f = Math.round((v - w) * 3); if (f === 3) { w += 1; f = 0; } return (f ? (w || '') + (f === 1 ? '⅓' : '⅔') : w) + PI; };
  // vessels, seen from the front. rad: how wide at height t (0 bottom, 1 top), vol: how full (0 to 1) when filled up to t
  var V = {
    cup: { rad: function () { return 1; }, vol: function (t) { return t; } }, cone: { rad: function (t) { return t; }, vol: function (t) { return t * t * t; } },
    ball: { rad: function (t) { return 2 * Math.sqrt(Math.max(0, t * (1 - t))); }, vol: function (t) { return t * t * (3 - 2 * t); } }, half: { rad: function (t) { return Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t))); }, vol: function (t) { return t * t * (3 - t) / 2; } }
  };
  var level = function (k, f) { if (f >= 1) return 1; if (f <= 0) return 0; var a = 0, b = 1, i, m; for (i = 0; i < 22; i++) { m = (a + b) / 2; if (V[k].vol(m) < f) a = m; else b = m; } return a; };
  var outline = function (k, x, y, R, H, t) { var l = [], r = [], i, q, w; for (i = 0; i <= 26; i++) { q = k === 'cup' ? (i ? t : 0) : t * i / 26; w = R * V[k].rad(q); l.push([x - w, y - H * q]); r.unshift([x + w, y - H * q]); } return l.concat(r); };
  // a glass vessel standing with its lowest point on y. f: how full (0 to 1)
  var vessel = function (k, x, y, R, H, f, c, more) {
    var t = level(k, f), e = 0.17, g = P.grad([P.light(c[0], 0.22), c[0], P.dark(c[0], 0.12)], 'flat'), w = R * V[k].rad(t), ly = y - H * t, open = k !== 'ball', s = g.def + '<g ' + (more || '') + '>';
    if (k === 'cup') s += D.oval(x, y, R, R * e, 'rgba(255,255,255,.5)', 'stroke="' + GL + '" stroke-width=".5"'); if (open) s += D.oval(x, y - H, R, R * e, 'rgba(255,255,255,.35)', 'stroke="' + GL + '" stroke-width=".5"');
    s += D.poly(outline(k, x, y, R, H, 1), 'rgba(255,255,255,.42)');
    if (t > 0.005) s += (k === 'cup' ? D.oval(x, y, R, R * e, P.dark(c[0], 0.12)) : '') + D.poly(outline(k, x, y, R, H, t), g.url) + D.oval(x, ly, w, w * e, P.light(c[0], 0.42)) + D.oval(x - w * 0.2, ly, w * 0.5, w * e * 0.45, '#ffffff', 'opacity=".35"');
    if (k === 'cup') s += D.line(x - R, y, x - R, y - H, GL, 0.9) + D.line(x + R, y, x + R, y - H, GL, 0.9) + D.path('M' + (x - R) + ' ' + y + 'A' + R + ' ' + R * e + ' 0 0 0 ' + (x + R) + ' ' + y, 'none', 'stroke="' + GL + '" stroke-width=".9"'); else if (k === 'cone') s += D.path('M' + (x - R) + ' ' + (y - H) + 'L' + x + ' ' + y + 'L' + (x + R) + ' ' + (y - H), 'none', 'stroke="' + GL + '" stroke-width=".9"'); else s += D.poly(outline(k, x, y, R, H, 1), 'none', 'stroke="' + GL + '" stroke-width=".9"');
    if (open) s += D.path('M' + (x - R) + ' ' + (y - H) + 'A' + R + ' ' + R * e + ' 0 0 0 ' + (x + R) + ' ' + (y - H), 'none', 'stroke="' + GL + '" stroke-width=".9"');
    var hx = R * V[k].rad(0.72) * 0.72, hy = R * V[k].rad(0.46) * 0.72; return s + D.line(x - hx, y - H * 0.72, x - hy, y - H * 0.46, '#ffffff', 1.3, 'opacity=".75"') + '</g>';
  };
  // a block of gelato in 3D: r by r at the bottom, L layers high, one little cube is 1π
  var block = function (x, y, r, L, u, c, ghost) {
    var ax = 0.87 * u, ay = 0.42 * u, i, s = '', p = function (a, b, h) { return [x + (a - b) * ax, y - (a + b) * ay - h * u]; }, ln = function (a, b, w, o) { return D.line(a[0], a[1], b[0], b[1], ghost ? T.acc2 : '#ffffff', w, ghost ? 'stroke-dasharray="1.6 1.4"' : 'opacity="' + o + '"'); };
    if (ghost) return ln(p(0, 0, L), p(r, 0, L), 0.7) + ln(p(0, 0, L), p(0, r, L), 0.7) + ln(p(r, 0, L), p(r, r, L), 0.7) + ln(p(0, r, L), p(r, r, L), 0.7) + ln(p(r, 0, 0), p(r, 0, L), 0.7) + ln(p(0, r, 0), p(0, r, L), 0.7) + ln(p(0, 0, 0), p(0, 0, L), 0.7) + ln(p(0, 0, 0), p(r, 0, 0), 0.7) + ln(p(0, 0, 0), p(0, r, 0), 0.7);
    s += D.poly([p(0, 0, 0), p(r, 0, 0), p(r, r, 0), p(0, r, 0)], 'rgba(255,255,255,.55)', 'stroke="' + GL + '" stroke-width=".5"'); if (L <= 0) { for (i = 1; i < r; i++) s += D.line(p(i, 0, 0)[0], p(i, 0, 0)[1], p(i, r, 0)[0], p(i, r, 0)[1], GL, 0.25) + D.line(p(0, i, 0)[0], p(0, i, 0)[1], p(r, i, 0)[0], p(r, i, 0)[1], GL, 0.25); return s; }
    s += D.poly([p(0, 0, 0), p(r, 0, 0), p(r, 0, L), p(0, 0, L)], c[0]) + D.poly([p(0, 0, 0), p(0, r, 0), p(0, r, L), p(0, 0, L)], P.dark(c[0], 0.16)) + D.poly([p(0, 0, L), p(r, 0, L), p(r, r, L), p(0, r, L)], P.light(c[0], 0.45));
    for (i = 1; i < r; i++) s += ln(p(i, 0, 0), p(i, 0, L), 0.35, 0.5) + ln(p(0, i, 0), p(0, i, L), 0.35, 0.4) + ln(p(i, 0, L), p(i, r, L), 0.35, 0.7) + ln(p(0, i, L), p(r, i, L), 0.35, 0.7);
    for (i = 1; i < L; i++) s += ln(p(0, 0, i), p(r, 0, i), 0.35, 0.5) + ln(p(0, 0, i), p(0, r, i), 0.35, 0.4); return s;
  };
  var swirl = function (x, y, w, c) { var g = P.grad([P.light(c[0], 0.4), c[0], P.dark(c[0], 0.1)], 'flat'), s = g.def, i; for (i = 0; i < 4; i++) s += D.oval(x, y - i * w * 0.34 - w * 0.12, w * (1 - i * 0.24), w * 0.27, g.url); return s + D.path('M' + (x - w * 0.24) + ' ' + (y - w * 1.18) + 'q' + w * 0.1 + ' ' + -w * 0.5 + ' ' + w * 0.36 + ' ' + -w * 0.42 + 'q-' + w * 0.1 + ' ' + w * 0.1 + ' ' + w * 0.12 + ' ' + w * 0.42 + 'z', P.light(c[0], 0.2)); };
  var tag = function (x, y, t, w) { return D.rect(x - w / 2, y - 3, w, 5.4, '#ffffff', 1.6, 'stroke="' + T.line + '" stroke-width=".4"') + K.txt(x, y + 1, t, 3.2, INK); };
  var tween = function (X, ms, fn, then) { var t0 = 0, live = true; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (!live || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(go); else if (then) then(); }; requestAnimationFrame(go); return function () { live = false; }; };

  S.shell.add('gelato', function (spec) {
    var ballGame = /ball|half/.test(((spec.rounds || [])[0] || {}).fill || '');
    return K.build('gelato', spec, {
      picks: ['🍓', '🍋', '🫐', '🥭', '🍫', '🥝'], pickKey: 'flavors', pickLabel: 'Pick this flavor', lines: ['Pick a flavor.', ballGame ? 'Pour cones into the ball. Tap 4 times.' : 'Pour cones into the cup. Tap 3 times.'], playTaps: ballGame ? 4 : undefined,
      intro: 'Pick a flavor. Then pour a few cones.', host: '🍨', hostLabel: 'The head of the lab', emoji: '🍨', done: 'Science is delicious.', last: 'Last order. The lab trusts you.', askSize: 4, cheerAt: [50, 118],
      read: function (o, name) {
        var bad = function (t) { fail('gelato', name + ': ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r = o.r, ans, top, small, big, mode = o.fill ? 'fill' : o.count ? 'count' : 'stretch';
        if (!int(r, 1, 9)) bad('needs `r` from 1 to 9');
        if (mode === 'fill') { if (!/^(cone|ball|half)$/.test(o.fill)) bad('`fill` is cone, ball or half'); if (o.fill === 'cone' && !int(o.h, 2, 12)) bad('needs `h`'); big = r * r; ans = o.fill === 'cone' ? r * r * o.h / 3 : (o.fill === 'ball' ? 4 : 2) * r * r * r / 3; top = o.fill === 'cone' ? r * r * o.h : 2 * r * r * r; small = o.step || (o.fill === 'cone' ? 1 : r * r / 3); }
        else if (mode === 'count') { if (o.count === 'cone' && !(int(o.h, 1, 12) && int(o.cup, 1, 12))) bad('needs `h` and `cup`'); ans = o.count === 'cone' ? 3 * o.cup / o.h : 8; top = 12; small = big = 1; }
        else { ans = 3 * o.stretch / (r * r); top = 12; small = big = 1; }
        var ok = function (v) { return typeof v === 'number' && v > 0 && v <= top && Math.abs(v / small - Math.round(v / small)) < 1e-6; }, tr = o.trap;
        if (mode === 'fill' && o.fill !== 'cone') tr = K.nice(tr); if (!ok(ans) || !ok(tr) || Math.abs(tr - ans) < 1e-6) bad('the answer ' + ans + ' and `trap` must be steps of ' + small + ' up to ' + top);
        return { mode: mode, kind: o.fill || o.count || 'cone', r: r, h: o.fill === 'ball' ? 2 * r : o.fill === 'half' ? r : o.h, cup: o.cup, vol: o.stretch, ans: ans, trap: tr, top: top, small: small, big: big, across: !!o.across };
      },
      data: function (G) { return { n: G.r.mode === 'stretch' ? 1 : 0 }; },
      say: function (G) { var r = G.r; return r.mode === 'count' ? 'Line up the right number, then pour them all.' : r.mode === 'stretch' ? 'Pull the tip of the cone down.' : r.kind === 'cone' ? 'Drag the gelato in the cup up to the right amount.' : 'Pull the block of gelato up to the right size.'; },
      ask: function (G) {
        var r = G.r, wide = r.across ? 2 * r.r + ' across' : 'radius ' + r.r;
        var who = ['mayor', 'goalie', 'dentist', 'bus driver', 'drummer'][G.index % 5];
        return r.mode === 'count' ? (r.kind === 'cone' ? 'Party cup for the ' + who + '. How many of these cones fill it?' : 'The ' + who + ' wants a giant. How many small balls make it?') : r.mode === 'stretch' ? pi(r.vol) + ' of gelato is left. Make one cone that holds all of it.' : r.kind === 'cone' ? 'The ' + who + ' wants a cone: ' + wide + ', height ' + r.h + '. How much gelato?' : (r.kind === 'ball' ? 'A ball' : 'Half a ball') + ' for the ' + who + ', ' + wide + '. How much?';
      },
<<<<<<< Updated upstream
      how: function (G) { var r = G.r; return r.mode === 'count' ? ['Put them on the rack at the top.', 'They all pour in at once.'] : r.mode === 'stretch' ? ['Pull the tip down to make the cone taller.', 'All the gelato has to fit.'] : r.kind === 'cone' ? ['This cup is as wide and as tall as the cone.', 'Drag the gelato up to what the cone holds. Then open the valve.'] : ['The dashed box is ' + r.r + ' × ' + r.r + ' × ' + r.r + '. Each small cube is 1' + PI + '.', r.kind === 'ball' ? 'A ball holds that box and a third more. Pull the block up to there.' : 'A whole ball holds that box and a third more. This is half of it.']; },
=======
      like: function (r) { return r.mode + ' ' + r.kind; },   // pouring, counting and stretching are different jobs, and so are a ball and half a ball: an example always shows the job at hand
      how: function (G) { var r = G.r; return r.mode === 'count' ? ['Put them on the rack at the top.', 'They all pour in at once.'] : r.mode === 'stretch' ? ['Pull the tip down to make the cone taller.', 'All the gelato has to fit.'] : r.kind === 'cone' ? ['This cup is as wide and as tall as the cone.', 'Drag the gelato up to what the cone holds. Then open the valve.'] : ['One small cube is 1' + PI + ' of gelato.', 'Pull the block up to what the ball holds. Then open the valve.']; },
>>>>>>> Stashed changes
      action: 'Open the valve',
      win: function (G) { var r = G.r, c = r.r + ' × ' + r.r; return r.mode === 'count' ? (r.kind === 'cone' ? 'Same width, so ' + r.ans + ' cones. Three for each cone height.' : 'Twice as wide, twice as deep, twice as tall: 2 × 2 × 2 = 8.') : r.mode === 'stretch' ? '⅓ × ' + PI + ' × ' + c + ' × ' + r.ans + ' = ' + pi(r.vol) + '.' : r.kind === 'cone' ? '⅓ × ' + PI + ' × ' + c + ' × ' + r.h + ' = ' + pi(r.ans) + '.' : (r.kind === 'ball' ? '4/3' : 'Half of 4/3') + ' × ' + PI + ' × ' + c + ' × ' + r.r + ' = ' + pi(r.ans) + '.'; },
      why: function (G) { var r = G.r; return r.mode === 'count' ? (r.kind === 'cone' ? 'One cup of the same height takes 3 cones, not 1.' : 'Twice as wide is also twice as deep and twice as tall.') : r.mode === 'stretch' ? 'That height is for a cup. A cone holds only a third, so it must be taller.' : r.kind === 'cone' ? 'That fills the whole cup. A cone holds one third of it.' : r.r + ' × ' + r.r + ' is only one flat layer. A ball needs ' + r.r + ' × ' + r.r + ' × ' + r.r + '.'; },
      lesson: function (G) {
        var r = G.r, q = r.r * r.r; if (r.mode === 'count') return r.kind === 'cone' ? ['3 cones fill a cup as tall as the cone.', 'This cup is ' + K.nice(r.cup / r.h) + ' cones tall.', '3 × ' + K.nice(r.cup / r.h) + ' = ' + r.ans + ' cones.'] : ['The big ball is twice as wide: 2.', 'It is also twice as deep and twice as tall.', '2 × 2 × 2 = 8 small balls.'];
        if (r.mode === 'stretch') return ['In a cup this wide, ' + pi(r.vol) + ' stands ' + K.nice(r.vol / q) + ' tall.', 'A cone holds only a third of that cup.', 'So make it 3 times as tall: ' + r.ans + '.'];
        return r.kind === 'cone' ? ['Same width and height: the full cup holds ' + pi(r.top) + '.', 'Three cones fill that cup.', 'So one cone is ' + pi(r.top) + ' ÷ 3 = ' + pi(r.ans) + '.'] : ['A cube of the radius: ' + r.r + ' × ' + r.r + ' × ' + r.r + ' = ' + q * r.r + '.', 'A ball holds a third more: ' + q * r.r + ' + ' + pi(q * r.r / 3).slice(0, -1) + ' = ' + pi(4 * q * r.r / 3).slice(0, -1) + '.', r.kind === 'ball' ? 'So pull the block up to ' + pi(r.ans) + '.' : 'This is half a ball, so ' + pi(r.ans) + '.'];
      },
      steps: function (G, slip) { var r = G.r, v = (slip ? r.trap : r.ans) - (r.mode === 'stretch' ? 1 : 0), out = [], k = Math.floor(v / r.big + 1e-6); if (r.mode !== 'fill') return [{ tap: 'more', times: v }]; if (k) out.push({ tap: 'moreBig', times: k }); k = Math.round((v - k * r.big) / r.small); if (k) out.push({ tap: 'more', times: k }); return out; },
      check: function (r, d) { return Math.abs(d.n - r.ans) < 1e-6; }, trap: function (r, d) { return Math.abs(d.n - r.trap) < 1e-6; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, W = K.view(X, 0, 26, 100, 73, 3, true), isBall = r.kind !== 'cone', run = 0, stop = null, poured = 0, sweet = X.memo.sweet || (X.memo.sweet = []), Y0 = 88, sg = K.readout(X, 25, 31.6, 30, 9.4);
        var help = function () { return X.teach >= 2 || X.help || X.won(); }, col = function () { return FL[X.memo.kind]; };
        // everything to scale: one unit of length is u
        var u = r.mode === 'fill' ? (isBall ? 19 / r.r : Math.min(38 / r.h, 15.5 / r.r)) : r.mode === 'stretch' ? Math.min(3.9, 14 / r.r) : r.kind === 'cone' ? Math.min(34 / Math.max(r.cup, r.h), 14 / r.r) : 17.4 / (2 * r.r), vu = isBall && r.mode === 'fill' ? 17 / r.r : u;
        var warm = !X.started();
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 56, x: 50, y: 62, label: 'The cone', hand: [30, 60], onTap: function (n) { tween(X, 520, function (k) { poured = n - 1 + k; draw(); }); fx.boom(st, 'splash', 66, 52, { n: 10, colors: col() }); } });
        var settle = function () { run = 0; if (stop) { stop(); stop = null; } }, step = function (dv) { return function () { settle(); var v = K.nice(d.n + dv); if (Math.abs(v * 3 - Math.round(v * 3)) < 1e-3) v = Math.round(v * 3) / 3; if (v < (r.mode === 'stretch' ? 1 : 0) - 1e-6 || v > r.top + 1e-6) { sound('no'); return; } d.n = v; d.moved = true; sound(Math.abs(dv) > r.small ? 'pop' : 'tick'); }; };
        if (r.mode === 'fill') { [['lessBig', '− ', -r.big], ['less', '− ', -r.small], ['more', '+ ', r.small], ['moreBig', '+ ', r.big]].forEach(function (a, i) { X.key(a[0], a[1] + pi(Math.abs(a[2])), 13 + i * 24.7, 22.5, false, (a[2] < 0 ? 'Less: ' : 'More: ') + pi(Math.abs(a[2])), step(a[2]), 4, 107); }); }
        else { var nm = r.mode === 'stretch' ? ['Shorter', 'Taller'] : r.kind === 'cone' ? ['− 1 cone', '+ 1 cone'] : ['− 1 ball', '+ 1 ball']; X.key('less', nm[0], 28, 40, false, nm[0], step(-1), 4.4, 107); X.key('more', nm[1], 72, 40, false, nm[1], step(1), 4.4, 107); }
        var live = function () { return X.started() && !X.won(); }, put = function (v) { settle(); d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); }, SX = 25, near = function (v) { return Math.round(Math.max(0, Math.min(r.top, v)) / r.small) * r.small; };
        if (r.mode === 'fill') K.touch(st, { x: 2, y: 38, w: 48, h: 54, z: 8, dir: 'v', on: live, at: function () { return run ? null : [SX + (isBall ? 0 : r.r * u), isBall ? Y0 - d.n / r.big * u - r.r * 0.84 * u * 0.5 : Y0 - d.n / r.big * u]; }, value: function () { return d.n; }, want: function (x, y) { return near((Y0 - y - (isBall ? r.r * 0.42 * u : 0)) / u * r.big); }, set: put });
        else if (r.mode === 'stretch') K.touch(st, { x: 52, y: 38, w: 46, h: 58, z: 8, dir: 'v', on: live, at: function () { return run ? null : [74, 40 + d.n * u]; }, value: function () { return d.n; }, want: function (x, y) { return Math.max(1, Math.min(12, Math.round((y - 40) / u))); }, set: put });
        else K.touch(st, { x: 3, y: 28, w: 94, h: 17, z: 8, on: live, scrub: { x: ['less', 'more'] }, per: 8, tap: function (x, y) { var i = Math.round((x - 9) / 7.5); return y < 34 || Math.abs(x - 9 - i * 7.5) > 3.7 ? null : i === d.n ? 'more' : i === d.n - 1 ? 'less' : null; } });

        // the glass tube from the measure to the vessel, and the gelato in it
        var tube = function (x1, x2, top, k, c) { var p = 'M' + x1 + ' 86H46.500q4 0 4 -4V' + (top + 4) + 'q0 -4 4 -4H' + (x2 - 4) + 'q4 0 4 4v3.500'; return D.path(p, 'none', 'stroke="' + GL + '" stroke-width="4.2" opacity=".75"') + D.path(p, 'none', 'stroke="#f4fffc" stroke-width="3.1"') + (k > 0 && k < 1 ? D.path(p, 'none', 'stroke="' + c[0] + '" stroke-width="2.6" pathLength="100" stroke-dasharray="' + (k < 0.2 ? k * 500 : 100) + ' 200" stroke-dashoffset="' + (k > 0.8 ? -(k - 0.8) * 500 : 0) + '"') : ''); };
        var flood = function (x, over, c) { if (over <= 0) return ''; var q = Math.min(1, over / 2), w = 14 + 40 * q, h = 1.6 + 5 * q, s = D.path('M' + (x - w) + ' 91q' + w * 0.2 + ' ' + -h * 1.6 + ' ' + w * 0.7 + ' ' + -h + 't' + w * 0.6 + ' ' + -h * 0.3 + 't' + w * 0.7 + ' ' + h * 1.3 + 'z', c[0]), i; for (i = 0; i < 3 + q * 6; i++) s += D.rect(x - w * 0.8 + i * w * 1.5 / (3 + q * 6), 89.6, 3, 3 + ((i * 7) % 5) * (0.5 + q), c[0], 1.5); return s; };
        var spill = function (x, top, bottom, R, over, c) { return over <= 0 ? '' : D.path('M' + (x - R * 0.9) + ' ' + top + 'q' + R * 0.9 + ' ' + -(3 + over * 3) + ' ' + R * 1.8 + ' 0z', P.light(c[0], 0.2)) + [-0.95, -0.4, 0.3, 0.92].map(function (a, i) { return D.rect(x + a * R - 1.3, top - 0.6, 2.6, Math.min(bottom - top + 3, 6 + over * (12 + i * 5 % 9)), c[0], 1.3); }).join(''); };
        var dim = function (x1, y1, x2, y2, t, tx, ty) { return D.line(x1, y1, x2, y2, INK, 0.45) + D.circ(x1, y1, 0.6, INK) + D.circ(x2, y2, 0.6, INK) + D.text(tx, ty, t, 3.6, INK, 'middle', '#f3fbf8'); };
        var draw = function () {
          var c = col(), s = '', i, k = run, f, R, H, x, y, over, show = help(), ease = Math.max(0, Math.min(1, (k - 0.2) / 0.8)), out = Math.min(1, k / 0.8);
          // the display case under the counter
          for (i = 0; i < X.total; i++) { x = 24 + i * 13; s += D.rect(x - 5.4, 92.4, 10.8, 6.6, 'rgba(255,255,255,.66)', 1.2, 'stroke="rgba(120,60,80,.25)" stroke-width=".35"'); if (sweet[i]) s += (sweet[i][1] ? D.circ(x, 95.8, 2.5, FL[sweet[i][0]][0]) + D.circ(x - 0.8, 95, 0.7, '#ffffff', 'opacity=".7"') : D.poly([[x - 1.9, 95.4], [x + 1.9, 95.4], [x, 98.8]], '#e0a458') + D.circ(x, 94.8, 2.1, FL[sweet[i][0]][0])); }
          if (!X.started()) {   // the warm-up: cones into a cup of the same width and height, or into a ball
            var N = isBall ? 4 : 3, q = Math.min(N, poured), z = q - Math.floor(q), full = Math.floor(q), pour = z > 0 && z < 1, cu = 13;
            s += tag(28, 41, 'cone', 14) + '<g transform="rotate(' + (pour ? Math.sin(z * 3.14) * 34 : 0).toFixed(1) + ' 28 60)">' + vessel('cone', 28, 60 + cu, cu, isBall ? cu : cu * 2, X.step() === 1 && q < N ? 1 - z : 0, c) + '</g>';
            s += tag(70, 41, isBall ? 'ball' : 'cup', 14) + vessel(isBall ? 'ball' : 'cup', 70, 86, cu, cu * 2, q / N, c) + (pour ? D.path('M41 58Q56 50 69 ' + (86 - 26 * level(isBall ? 'ball' : 'cup', q / N)).toFixed(1), 'none', 'stroke="' + c[0] + '" stroke-width="2.4"') : '');
            if (X.step() === 1) s += D.text(70, 36, full + ' of ' + N, 5, INK, 'middle', '#ffffff') + D.text(28, 84, isBall ? 'as tall as the radius' : 'same width, same height', 3, INK, 'middle', '#f3fbf8'); W.set(s); return;
          }
          if (r.mode === 'fill') {
            f = d.n / r.ans; over = f * ease - 1; x = 75; R = r.r * vu; H = r.h * vu; y = r.kind === 'cone' ? Y0 - 2 : Y0 - 1; var vtop = y - H;
            s += tube(SX + (isBall ? 8 : r.r * u - 1), x, vtop - 9, k, c);
            if (isBall) { s += block(SX, Y0, r.r, d.n / r.big * (1 - out), u, c) + (show ? block(SX, Y0, r.r, r.r, u, c, true) + D.line(5.6, Y0 - r.r * 0.42 * u, 5.6, Y0 - r.r * 1.42 * u, '#0c7f6d', 0.7) + D.text(3.4, Y0 - r.r * 0.92 * u + 1.2, r.r, 3.8, '#0c7f6d', 'middle', '#ffffff') + (r.kind === 'ball' ? D.line(5.6, Y0 - r.r * 1.46 * u, 5.6, Y0 - r.r * 1.753 * u, T.acc, 1.1) + D.text(5, Y0 - r.r * 1.62 * u - 4.4, '+ ⅓', 3.8, T.acc, 'middle', '#ffffff') : D.line(3.6, Y0 - r.r * 1.0867 * u, 9.6, Y0 - r.r * 1.0867 * u, T.acc, 0.9)) : '') + D.text(SX - r.r * 0.6 * u, Y0 + 0.6, r.r, 3.6, INK, 'middle', '#ffffff') + D.text(SX + r.r * 0.6 * u, Y0 + 0.6, r.r, 3.6, INK, 'middle', '#ffffff'); }
            else {
              s += vessel('cup', SX, Y0, r.r * u, r.h * u, d.n / r.top * (1 - out), c); for (i = 1; i < r.h; i++) s += D.line(SX - r.r * u, Y0 - i * u, SX - r.r * u + 3, Y0 - i * u, INK, 0.45);
              if (show) { s += D.poly([[SX - r.r * u, Y0 - r.h * u], [SX, Y0], [SX + r.r * u, Y0 - r.h * u]], 'none', 'stroke="' + INK + '" stroke-width=".6" stroke-dasharray="1.8 1.4" opacity=".7"'); for (i = 1; i < 3; i++) s += D.line(SX - r.r * u, Y0 - r.h * u * i / 3, SX + r.r * u, Y0 - r.h * u * i / 3, '#0c7f6d', 0.6, 'stroke-dasharray="1 1.2"') + D.text(SX - r.r * u - 3.6, Y0 - r.h * u * i / 3 + 1.2, i === 1 ? '⅓' : '⅔', 4, '#0c7f6d', 'middle', '#ffffff'); }
              s += tag(SX, Y0 - r.h * u - 5.6 - r.r * u * 0.17, X.teach >= 1 || show ? 'full cup ' + pi(r.top) : 'cup', X.teach >= 1 || show ? 25 : 12);
            }
            s += vessel(r.kind, x, y, R, H, f * ease, c) + spill(x, vtop + (r.kind === 'ball' ? 1.5 : 0), y, r.kind === 'ball' ? R * 0.42 : R, Math.min(2, over), c) + flood(x, over, c);
            if (r.kind !== 'cone') s += D.poly([[x - 5, 89.400], [x + 5, 89.400], [x + 3, 86.600], [x - 3, 86.600]], GL);
            // the sizes are written on the vessel
            var cy = r.kind === 'ball' ? y - H / 2 : vtop; if (over <= 0.02) s += (r.across ? dim(x - R, cy, x + R, cy, 2 * r.r + ' across', x, cy - 1.6 - (r.kind === 'ball' ? 0 : R * 0.15)) : dim(x, cy, x + R, cy, 'r = ' + r.r, x + R / 2, cy - 1.6 - (r.kind === 'ball' ? 0 : R * 0.15))) + (r.kind === 'cone' ? dim(x + R + 2, y, x + R + 2, vtop, 'h = ' + r.h, Math.min(93, x + R + 2), (y + vtop) / 2 + 1.4) : '');
            if (!X.won()) s += tag(x, Math.max(33, vtop - 16), r.kind === 'cone' ? 'cone' : r.kind === 'ball' ? 'ball' : 'half a ball', r.kind === 'half' ? 21 : 13); if (X.won() && k >= 1) s += r.kind === 'ball' ? '' : '<g class="k-pop">' + swirl(x, vtop + 1, R * 0.92, c) + '</g>';
          } else if (r.mode === 'stretch') {
            y = 40; H = d.n * u; R = r.r * u; f = r.vol / (r.r * r.r * d.n / 3); over = f * ease - 1; var L = r.vol / (r.r * r.r);
            s += tube(SX + R - 1, 74, 31, k, c) + vessel('cup', SX, Y0, R, 8 * u, L / 8 * (1 - out), c) + tag(SX, Y0 - 8 * u - 8, 'cup ' + pi(r.vol), 21) + dim(SX - R, Y0 - 8 * u, SX, Y0 - 8 * u, r.r, SX - R / 2, Y0 - 8 * u - 1.4);
            for (i = 0; i <= 12; i++) s += D.line(94, 40 + i * u, i % 2 ? 95.6 : 97, 40 + i * u, INK, 0.4) + (i % 4 === 0 ? K.txt(91.4, 41.2 + i * u, i, 3, INK) : '');
            s += vessel('cone', 74, 40 + H, R, H, f * ease, c) + spill(74, 40, 40 + H, R, Math.min(2, over), c) + flood(74, over, c) + dim(74, 40, 74 + R, 40, 'r = ' + r.r, 74 + R / 2, 36.9);
            if (show && !k) s += D.rect(SX - R - 4.6, Y0 - L * u, 1.6, L * u, T.acc2, 0.6) + D.text(SX - R - 6.6, Y0 - L * u / 2 + 1.4, K.nice(L), 4, '#0c7f6d', 'middle', '#ffffff');
            if (X.won() && k >= 1) s += '<g class="k-pop">' + swirl(74, 41, R * 0.76, c) + '</g>';
          } else {   // count: the rack above, the cone or ball and the big vessel below
            var kk = Math.min(d.n, k * (d.n + 0.6)), sent = Math.floor(kk), rr = isBall ? 2 * r.r : r.r, hh = isBall ? 4 * r.r : r.cup, cap = r.ans; f = Math.min(sent, d.n) / cap; if (k >= 1) f = d.n / cap; over = f - 1;
            s += tag(50, 31, (k ? 'pouring ' : 'on the rack: ') + d.n, 34) + D.rect(3, 42.6, 94, 1.8, GL, 0.9); for (i = 0; i < d.n; i++) { x = 9 + i * 7.5; if (k > 0 && i < sent) { if (k < 1) continue; else continue; } s += '<g' + (k > 0 && i === sent ? ' transform="translate(0 ' + ((kk - sent) * 5).toFixed(1) + ')"' : '') + '>' + (isBall ? D.circ(x, 39, 3.3, c[0]) + D.circ(x - 1, 38, 0.9, '#ffffff', 'opacity=".7"') : D.poly([[x - 3, 37], [x + 3, 37], [x, 43.4]], '#e0a458') + D.oval(x, 37, 3, 2.2, c[0])) + '</g>'; }
            if (!k && !X.won() && d.n < 12) { x = 9 + d.n * 7.5; s += D.circ(x, 38.6, 3.3, 'rgba(255,255,255,.7)', 'stroke="' + T.acc + '" stroke-width=".6" stroke-dasharray="1.3 1"') + D.line(x - 1.3, 38.6, x + 1.3, 38.6, T.acc, 0.7) + D.line(x, 37.3, x, 39.900, T.acc, 0.7); }
            y = Y0 - 1; s += vessel(isBall ? 'ball' : 'cup', 64, isBall ? y : Y0, rr * u, hh * u, f, c) + (isBall ? D.poly([[59, 89.400], [69, 89.400], [67, 86.800], [61, 86.800]], GL) : '') + spill(64, Y0 - hh * u + (isBall ? 1.5 : 0), Y0, isBall ? 7 : rr * u, Math.min(2, over), c) + flood(64, over, c);
            s += vessel(isBall ? 'ball' : 'cone', 24, Y0 - 1, r.r * u, (isBall ? 2 * r.r : r.h) * u, 1, c) + tag(24, Y0 - (isBall ? 2 * r.r : r.h) * u - (isBall ? 7 : 9), isBall ? 'small ball' : 'one cone', 21) + tag(isBall ? 64 : 54, Y0 - hh * u - (isBall ? 4 : 4.6), isBall ? 'big ball' : 'cup', isBall ? 18 : 12);
            var ct = Y0 - (isBall ? y - Y0 + r.r * u : r.h * u) - 1, bt = isBall ? y - 2 * r.r * u : Y0 - hh * u; s += dim(24, isBall ? y - r.r * u : ct, 24 + r.r * u, isBall ? y - r.r * u : ct, 'r = ' + r.r, 24 + r.r * u / 2, (isBall ? y - r.r * u : ct - 1.2) - 1.4) + dim(64, bt, 64 + rr * u, bt, 'r = ' + rr, 64 + rr * u / 2, (isBall ? bt : bt - 1) - 1.4);
            if (!isBall) s += dim(24 + r.r * u + 3, Y0 - 1, 24 + r.r * u + 3, Y0 - 1 - r.h * u, 'h = ' + r.h, 24 + r.r * u + 3, Y0 - r.h * u / 2) + dim(64 + rr * u + 3, Y0, 64 + rr * u + 3, Y0 - hh * u, 'h = ' + r.cup, 64 + rr * u + 3, Y0 - hh * u / 2 + 1);
            if (show) for (i = 1; i < cap; i++) { var t = level(isBall ? 'ball' : 'cup', i / cap), wt = rr * u * V[isBall ? 'ball' : 'cup'].rad(t); s += D.line(64 - wt, Y0 - hh * u * t - (isBall ? 1 : 0), 64 - wt * 0.6, Y0 - hh * u * t - (isBall ? 1 : 0), '#0c7f6d', 0.6); }
          }
          W.set(s);
          sg.set(r.mode === 'fill' ? pi(d.n) : r.mode === 'stretch' ? 'height ' + d.n : d.n, r.mode === 'fill' && (X.teach >= 1 || show) ? (isBall ? '1 small cube = 1' + PI : '1 mark = ' + pi(r.big)) : '', r.mode === 'fill' && (X.teach >= 1 || show) ? 4.2 : 5); if (r.mode === 'count') sg.sprite.hide();
        };
        var open = function (then) { settle(); fx.boom(st, 'bubble', 50, 70, { n: 10 }); stop = tween(X, r.mode === 'count' ? 260 * (d.n + 1) + 300 : 1500, function (k) { run = Math.max(0.001, k); draw(); }, then); };
        return {
          draw: draw,
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || run || Math.abs(d.n - r.ans) < 1e-6) return null; var up = d.n < r.ans; if (r.mode !== 'fill') return [up ? 76 : 32, 113]; var far = Math.abs(d.n - r.ans) >= r.big - 1e-6; return [13 + (up ? (far ? 3 : 2) : far ? 0 : 1) * 24.7 + 3, 113]; },
          miss: function () {
            var much = r.mode === 'stretch' ? d.n < r.ans : d.n > r.ans, hit = Math.abs(d.n - r.trap) < 1e-6;
            X.say(much ? (hit && r.kind === 'cone' && r.mode === 'fill' ? 'That was a full cup. The cone took a third.' : 'Way too much. Somebody get the mop.') : hit ? (isBall ? 'Barely a puddle. A ball is deep, not flat.' : 'Still hollow. The cup needs more cones.') : r.mode === 'stretch' ? 'Too long. The bottom is full of air.' : 'Not full yet. It needs more.'); open(function () { if (much) { fx.shake(st, 1.4); fx.boom(st, 'splash', r.mode === 'count' ? 64 : 74, 80, { n: 40, colors: col(), size: 1.3 }); sound('no'); } });
            X.later(r.mode === 'count' ? 6200 : 5200, function () { settle(); X.say(X.askFor()); });
          },
          win: function () {
            var last = X.index === X.total - 1; sweet[X.index] = [X.memo.kind, isBall]; X.say(last ? 'The case is full. Open the doors.' : ['Exact. Not a drop on the floor.', 'Smooth pour. Next order.', 'The lab manager just nodded.', 'Perfect. That one goes in the case.'][X.index % 4]);
            open(function () { var x = r.mode === 'count' ? 64 : 74; fx.punch(st, x, 60, 1.07); fx.boom(st, 'confetti', x, 62, { n: 44, colors: [col()[0], '#ffffff', T.acc2, '#ffd447'] }); if (last) fx.finale(X, [col()[0], '#ffd447', T.acc2]); });
          }
        };
      }
    });
  });
})();
