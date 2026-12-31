/* Sidekick game shell: hipposleepover. Hippo Sleepover: hippos of all sizes and one night on the river. It sits on core.js, look.js, pieces.js.
   Everybody is drawn to scale: ten times as heavy is ten times as much hippo in the picture. When one is ten times another, ten of the little ones
   hop into the big yawn and fill the belly to the last corner.
     kind: 'pull', big: 4000, name: 'Pip'       Mo weighs 4,000, 10 times as much as Pip. Pull Pip up or push her down until she weighs 400. trap: 40,000 (she is so
                                                huge that Mo sleeps inside her)
     kind: 'pull', small: 30, name: 'Lulu'      Mo weighs 30. Lulu weighs 10 times as much: 300. trap: 3
     kind: 'pull', digits: [2663, 1]            Two hippos wear the two sixes of 2,663. The left 6 is worth 600, what is the 6 to its right worth? 60. trap: 6,000
     kind: 'pull', mid: 500, name: 'Pip', two: 'Dot'    Mo weighs 10 times as much as Pip, and Pip 10 times as much as Dot. Set both. trap: the two the other way round
     kind: 'fill', big: 700, kid: 70            700 ÷ 70. Flick little ones into the yawn, one at a time, until they fill the belly. trap: 1 (7 ÷ 7)
     kind: 'fill', big: 5000, kid: 50           a hundred of them. Rafts bring ten at a time
     kind: 'boats', big: 6000, kid: 600         6,000 pounds of hippos want to go to the beach, one boat carries 600. Pull out boats on a rope. trap: 1 boat
   Round keys: kind, big, small, digits, mid, kid, name, two; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), caps (six colors as emoji), river ('night' | 'dawn'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2b2550', RIVER = 'night', heads = 0, R10 = Math.sqrt(10);
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, com = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }, lb = function (n) { return com(n) + (n === 1 ? ' pound' : ' pounds'); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var SKIN = { mo: '#8f86c9', a: '#ef8fb0', b: '#6fc0b4', kid: '#f2a07b' }, CAPS = { '🍓': '#ff5d73', '🫐': '#4f7df0', '🍋': '#ffc93c', '🥝': '#5dbb63', '🍇': '#a066e0', '🍊': '#ff9242' };

  var star = function (x, y, r) { var p = [], i; for (i = 0; i < 10; i++) p.push([x + Math.sin(i * Math.PI / 5) * (i % 2 ? r * 0.480 : r), y - Math.cos(i * Math.PI / 5) * (i % 2 ? r * 0.480 : r)]); return D.poly(p, '#ffe27a', 'stroke="#ffe27a" stroke-width=".5"'); };
  // ---- a hippo from the side, looking right. (x, y) is the middle under the feet, w how wide it is. open: how far the mouth is open (0 to 1)
  var hippo = function (x, y, w, c, o) {
    o = o || {}; var s = w / 44, d = P.dark(c, 0.2), g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.14)]), t = g.def, op = o.open || 0, up = op * 24, dn = op * 20, cap = o.cap;
    t += D.oval(-1, 0.300, 20, 1.500, 'rgba(10,8,40,.28)') + D.path('M-19.500 -15q-3.500 1 -3 4.500', 'none', 'stroke="' + d + '" stroke-width="1.200"');
    t += D.rect(-13.500, -8, 5.500, 8, d, 2) + D.rect(3.500, -8, 5.500, 8, d, 2) + D.oval(-4.500, -14.500, 16.500, 12, g.url) + D.rect(-17, -9, 6, 9, g.url, 2.400) + D.rect(0.500, -9, 6, 9, g.url, 2.400);
    [-15, -13, 2.500, 4.500].forEach(function (q) { t += D.oval(q, -0.700, 0.900, 0.700, '#fff4e8'); });
    if (o.belly) t += '<g>' + D.oval(-7.800, -14.500, 12.400, 10, '#ffe9d2') + D.oval(-7.800, -14.500, 12.400, 10, 'none', 'stroke="#ffffff" stroke-width=".8"') + o.belly + '</g>';
    // the lower jaw swings down, the head and the snout swing up
    t += '<g transform="rotate(' + dn.toFixed(1) + ' 8 -14)">' + D.path('M6 -16h13q5 .5 4.500 4.500 -.6 4.500 -6 4.500h-7q-6 -1 -6 -6z', d) + (op > 0.1 ? D.oval(15, -14.800, 7, 2, '#ff8fa3') + D.rect(18.500, -18.300, 1.800, 3.200, '#ffffff', 0.600) + D.rect(12.500, -18, 1.600, 2.800, '#ffffff', 0.600) : '') + '</g>';
    if (op > 0.1) t += D.path('M7 -18l11 ' + (-up * 0.330).toFixed(1) + 'l3 ' + (up * 0.330 + dn * 0.330).toFixed(1) + 'l-13 2z', '#8f2f4d');
    t += '<g transform="rotate(' + (-up).toFixed(1) + ' 7 -17)">' + D.oval(4.500, -28.500, 2.300, 2.600, d) + D.oval(4.800, -28.300, 1.200, 1.500, '#ffb9c9') + D.oval(8, -20.500, 8.200, 8, g.url) + D.path('M7 -24q8 -1.500 13 1 5 2.500 4 6.500 -1 3.500 -7 3.300l-10 -.8z', g.url) + D.oval(20.800, -21.400, 1, 0.700, d) + D.oval(17.800, -22, 0.900, 0.600, d) + D.oval(13, -16.700, 2, 1.100, '#ff8fa3', 'opacity=".55"');
    if (o.mood === 'sleep') t += D.path('M7.800 -23.200q1.900 1.800 3.800 0', 'none', 'stroke="' + INK + '" stroke-width=".9"'); else t += D.circ(9.700, -24, o.mood === 'wow' ? 2.600 : 2.100, '#ffffff') + D.circ(10.300, -23.900, o.mood === 'wow' ? 1 : 1.250, INK) + D.circ(9.900, -24.400, 0.400, '#ffffff');
    if (cap) { var c2 = P.light(cap, 0.550); t += D.path('M1.800 -26q1 -8 6 -8 5 .6 5.400 5.600z', cap) + D.path('M6 -33.700q-6.500 -4 -11.500 3.500l2.200 1.200q2.500 -3 5 -1.700z', cap) + D.path('M4.200 -33.300l-1.300 6.800M8.900 -33.700l1.200 5.200M-1.500 -34.600l1.700 2.600', 'none', 'stroke="' + c2 + '" stroke-width="1.300"') + star(-4.900, -29, 2.300) + D.path('M1.300 -26.200l12.300 -2.800', 'none', 'stroke="' + c2 + '" stroke-width="2"'); }
    t += '</g>'; if (o.zz) t += K.txt(20, -31, 'z', 5, '#ffffff') + K.txt(24.500, -36, 'z', 7, '#ffffff');
    return P.at(x, y, 1, '<g transform="scale(' + ((o.left ? -1 : 1) * s).toFixed(4) + ' ' + s.toFixed(4) + ')">' + t + '</g>').replace(/^/, '<g ' + (o.more || '') + '>') + '</g>';   // around it: a moving class on the g with the place would carry the hippo off to the corner
  };
  // how a sleeping crowd lies in a belly: n of them, `room` fit. Drawn as little curled up hippos in even rows, inside the belly of hippo()
  var crowd = function (n, room, c) {
    var cols = room >= 100 ? 13 : room >= 10 ? 4 : 1, rows = room >= 100 ? [6, 9, 11, 12, 12, 12, 12, 11, 9, 6] : room >= 10 ? [3, 4, 3] : [1], dy = 18 / rows.length, k = 0, s = '', z = room >= 100 ? 0.920 : room >= 10 ? 2.700 : 8;
    if (n === 1 && room > 1) return bean(-7.800, -7.800, z, c);
    rows.forEach(function (m, r) { for (var i = 0; i < m && k < n; i++, k++) s += bean(-7.800 + (i - (m - 1) / 2) * z * 2.050, -23.500 + dy * (r + 0.500), z, c); }); return s;
  };
  var bean = function (x, y, z, c) { return D.oval(x, y, z, z * 0.800, c) + (z > 2 ? D.oval(x + z * 0.500, y + z * 0.100, z * 0.450, z * 0.360, P.light(c, 0.300)) + D.path('M' + (x + z * 0.050) + ' ' + (y - z * 0.200) + 'q' + z * 0.150 + ' ' + z * 0.150 + ' ' + z * 0.300 + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + z * 0.090 + '"') + D.path('M' + (x - z * 0.500) + ' ' + (y - z * 0.550) + 'q' + z * 0.400 + ' ' + -z * 0.600 + ' ' + z * 0.800 + ' 0z', '#ffffff') : ''); };
  var plank = function (x, y, w, a, b, hot) { return D.rect(x - w / 2, y + 0.800, w, 11, 'rgba(10,8,40,.3)', 2) + D.rect(x - w / 2, y, w, 11, hot ? '#fff6d6' : '#ffffff', 2, 'stroke="' + (hot ? '#ffb02e' : '#b9b3e6') + '" stroke-width=".8"') + K.txt(x, y + 4.100, a, 3.500, '#6b64a8') + K.txt(x, y + 9.500, b, 5.200, INK); };
  var sum = function (r) { var t = com(r.big) + ' ÷ ' + com(r.kid), w = t.length * 2.700 + 6; return D.rect(98 - w, 26.500, w, 9, 'rgba(20,18,70,.78)', 2.500) + K.txt(98 - w / 2, 32.800, t, 4.600, '#ffffff'); };
  var reeds = function (x, y, n) { var s = '', i; for (i = 0; i < n; i++) s += D.line(x + i * 1.900, y, x + i * 1.900 + (i % 2 ? 1 : -0.600), y - 9 - i * 2 % 5, '#3f8f78', 0.700) + D.oval(x + i * 1.900 + (i % 2 ? 1 : -0.600), y - 10 - i * 2 % 5, 0.800, 2.200, '#9a6238'); return s; };

  K.look('hipposleepover', { world: 'none|none|0||wood|-4', host: '🦛', fx: 'thud', face: function (mood) { var id = 'hsf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#3b4590"/><g clip-path="url(#' + id + ')">' + P.moon(78, 24, 7) + hippo(38, 96, 98, SKIN.mo, { cap: '#ff5d73', open: mood === 'yay' ? 0.900 : mood === 'oh' ? 0.350 : 0, mood: mood === 'oh' ? 'wow' : 'calm' }) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, dawn = RIVER === 'dawn', g = P.grad(dawn ? ['#4f5aa8', '#a884c4', '#f7b7a8'] : ['#1b1f57', '#2f3b85', '#5566ad']), w = P.grad(dawn ? ['#8f86c4', '#5f73b5'] : ['#35489a', '#232e70']), b = P.grad(dawn ? ['#8fcb8a', '#4f9474'] : ['#3f8a74', '#245a5c']), s = g.def + w.def + b.def + D.rect(0, 0, 100, T, g.url), i;
    for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 26), 0.150 + p.rnd() * 0.400, '#ffffff', 'opacity="' + (0.400 + p.rnd() * 0.600) + '"');
    s += P.glow(64, 13, 18, '#fff3cf', 0.400) + P.moon(64, 11, 6) + D.path('M0 ' + (t + 24) + 'Q20 ' + (t + 14) + ' 42 ' + (t + 22) + 'T100 ' + (t + 17) + 'V' + (t + 40) + 'H0z', dawn ? '#7a78b0' : '#28306f');
    s += D.rect(0, t + 33, 100, 26, w.url); for (i = 0; i < 9; i++) s += D.line((i * 31) % 92, t + 36 + (i * 7) % 20, (i * 31) % 92 + 7, t + 36 + (i * 7) % 20, '#ffffff', 0.400, 'opacity=".25"'); s += D.oval(64, t + 40, 7, 0.700, '#fff3cf', 'opacity=".55"') + D.oval(64, t + 43, 4, 0.500, '#fff3cf', 'opacity=".4"');
    return s + D.path('M0 ' + (t + 57) + 'Q30 ' + (t + 52) + ' 60 ' + (t + 56) + 'T100 ' + (t + 54) + 'V' + T + 'H0z', b.url) + reeds(1, t + 60, 4) + reeds(92, t + 59, 4) + P.grass(0, T - 1, 100, '#1f5a50', 40);
  } });
  var spots = function (X, y) { return (X.memo.sleep || []).map(function (c, i) { return hippo(8 + i * 9, y, 8, c, { mood: 'sleep', cap: ['#ff5d73', '#ffc93c', '#4f7df0', '#5dbb63', '#a066e0'][i % 5] }); }).join(''); };

  var KIND = {
    // ------------------------------------------------------------------ pull a hippo to the right weight
    pull: {
      read: function (o, no) {
        var r = { names: [o.name || 'Pip', o.two || 'Dot'] }, ok = function (v) { return int(v, 1, 100000); };
        if (o.mid != null) { if (!ok(o.mid) || o.mid < 20 || o.mid % 10) no('needs `mid`: a full ten from 20'); r.sort = 'both'; r.known = o.mid; r.want = [1, -1]; r.trap = [-1, 1]; }
        else if (o.digits) { var n = String(o.digits[0]), i = o.digits[1]; if (!int(o.digits[0], 11, 999999) || !int(i, 0, n.length - 2) || n[i] !== n[i + 1] || n[i] === '0') no('needs `digits`: [a number, the place of the first of two equal digits side by side], like [2663, 1]'); r.sort = 'digits'; r.n = o.digits[0]; r.i = i; r.g = +n[i]; r.up = !!o.up; r.known = r.g * Math.pow(10, n.length - 1 - i - (r.up ? 1 : 0)); r.want = [r.up ? 1 : -1]; r.trap = [r.up ? -1 : 1]; }
        else if (o.big != null) { if (!ok(o.big) || o.big % 10) no('needs `big`: a full ten'); r.sort = 'small'; r.known = o.big; r.want = [-1]; r.trap = [1]; }
        else { if (!ok(o.small) || o.small % 10) no('needs `big`, `small` (a full ten), `digits` or `mid`'); r.sort = 'big'; r.known = o.small; r.want = [1]; r.trap = [-1]; }
        r.low = -1; if (r.known % 100 === 0) r.low = -2; if (r.want.concat(r.trap).indexOf(-1) >= 0 && r.known % 10) no('needs a full ten to be ten times smaller'); return r;
      },
      data: function (r) { return { v: r.want.map(function () { return 0; }) }; }, height: 120, action: 'Good night!',
      val: function (r, l) { return l < 0 ? r.known / Math.pow(10, -l) : r.known * Math.pow(10, l); },
      say: function (r) { return r.want.length > 1 ? 'Pull a hippo up or push it down to change its weight.' : 'Pull the pink hippo up, or push her down.'; },
      ask: function (r) { var a = r.names[0], b = r.names[1], k = com(r.known); return r.sort === 'both' ? 'Mo weighs 10 times as much as ' + a + '. ' + a + ' weighs 10 times as much as ' + b + '.' : r.sort === 'digits' ? 'In ' + com(r.n) + ' the ' + (r.up ? 'right ' : 'left ') + r.g + ' is worth ' + k + '. What is the ' + (r.up ? 'left ' : 'right ') + r.g + ' worth?' : r.sort === 'small' ? 'Mo weighs ' + k + '. That is 10 times as much as ' + a + '. How heavy is ' + a + '?' : 'Mo weighs ' + k + '. ' + a + ' weighs 10 times as much. How heavy is ' + a + '?'; },
      win: function (r) { var v = KIND.pull.val; return r.sort === 'both' ? com(v(r, 1)) + ' is 10 times ' + com(r.known) + ', and ' + com(r.known) + ' is 10 times ' + com(v(r, -1)) + '.' : r.want[0] < 0 ? com(r.known) + ' is 10 times as much as ' + com(v(r, -1)) + '.' : com(v(r, 1)) + ' is 10 times as much as ' + com(r.known) + '.'; },
      why: function (r) { var v = KIND.pull.val, a = r.names[0]; return r.sort === 'both' ? com(r.known) + ' has to be 10 times ' + r.names[1] + '. So ' + r.names[1] + ' is the small one!' : r.sort === 'digits' ? (r.up ? 'One place to the left is 10 times as much, so ' : 'One place to the right is 10 times less, so ') + com(v(r, r.want[0])) + '.' : r.want[0] < 0 ? 'Who is 10 times as much? Mo is! So ' + a + ' is the little one.' : 'Who is 10 times as much? ' + a + ' is! So she is the big one.'; },
      tell: function (r, d) { return d.v.join() === r.trap.join() ? null : d.v.some(function (q) { return Math.abs(q) > 1; }) ? 'That is ten times ten. One step is enough!' : 'Ten little ones have to weigh just as much as the big one.'; },
      how: function (r) { return r.sort === 'both' ? ['Mo is the biggest here. Pull him up.', { at: 1, say: 'And ' + r.names[1] + ' is the smallest. Push down.' }] : r.sort === 'digits' ? [(r.up ? 'One place to the left: 10 times as much.' : 'One place to the right: 10 times less.')] : r.want[0] < 0 ? ['Mo is the heavy one here. ' + r.names[0] + ' has to get smaller.'] : [r.names[0] + ' is the heavy one here. She has to grow.']; },
      lesson: function (r) { var v = KIND.pull.val, a = r.names[0]; return r.sort === 'both' ? ['Mo is ten times ' + com(r.known) + ': ' + com(v(r, 1)) + '.', { at: 1, say: 'Ten of ' + r.names[1] + ' are ' + com(r.known) + '. One is ' + com(v(r, -1)) + '.' }] : r.sort === 'digits' ? ['Each place is 10 times the one to its right.', { at: 1, say: com(Math.max(r.known, v(r, r.want[0]))) + ' is 10 times ' + com(Math.min(r.known, v(r, r.want[0]))) + '.' }] : r.want[0] < 0 ? ['Ten of ' + a + ' weigh as much as one Mo.', { at: 1, say: '10 × ' + com(v(r, -1)) + ' = ' + com(r.known) + '. So ' + a + ' weighs ' + com(v(r, -1)) + '.' }] : ['Ten of Mo weigh as much as one ' + a + '.', { at: 1, say: '10 × ' + com(r.known) + ' = ' + com(v(r, 1)) + '. So ' + a + ' weighs ' + com(v(r, 1)) + '.' }]; },
      steps: function (r, slip) { return (slip ? r.trap : r.want).map(function (l, i) { return { tap: (l > 0 ? 'up' : 'dn') + i, times: Math.abs(l) }; }); },
      check: function (r, d) { return d.v.join() === r.want.join(); }, trap: function (r, d) { return d.v.join() === r.trap.join(); }, ready: function (r, d) { return d.moved && d.v.every(function (q) { return q !== 0; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, both = r.sort === 'both', val = function (l) { return KIND.pull.val(r, l); }, GY = 84, out = null, mood = 'calm', open = 0, cap = CAPS[X.pick()] || '#ff5d73';
        var base = both ? 15 : r.want[0] > 0 ? 14 : 44, shown = d.v.map(function () { return base; }), at = both ? [21, 79] : [72], KX = both ? 50 : r.want[0] > 0 ? 20 : 26, run = 0;
        var back = function () { out = null; mood = 'calm'; open = 0; }, W = function (l) { return base * Math.pow(R10, l); };
        var step = function (i, dl) { var n = d.v[i] + dl; if (n < r.low || n > 2) { sound('no'); X.say(n > 2 ? 'Stop! She breaks the river!' : 'Smaller than that is only a mosquito.'); return; } if (out) back(); d.v[i] = n; d.moved = true; sound(dl > 0 ? 'toot' : 'tick'); var from = shown[i], to = W(n), me = run += 1; if (dl > 0 && n > 0) fx.shake(st, n * 0.700); fx.boom(st, 'dust', at[i], GY, { n: 10 + n * 4 }); if (X.teach >= 1 || X.help) fx.note(st, at[i], GY - 26, dl > 0 ? '× 10' : '÷ 10', '#ffffff'); tween(X, 260, function (k) { if (me !== run && k < 1) return; shown[i] = from + (to - from) * k; paint(); }); };
        at.forEach(function (x, i) { X.key('dn' + i, '▼', x - 10, 18, false, (both ? ['Mo', r.names[1]][i] : 'The pink hippo') + ' ten times less', function () { step(i, -1); }, 5, 111, 11); X.key('up' + i, '▲', x + 10, 18, false, (both ? ['Mo', r.names[1]][i] : 'The pink hippo') + ' ten times as much', function () { step(i, 1); }, 5, 111, 11);
          var y0 = 0, l0 = 0; K.touch(st, { x: x - 17, y: 28, w: 34, h: 62, z: 12, dir: 'v', relative: true, on: function () { return X.started() && !X.won(); }, start: function (p) { y0 = p[1]; l0 = d.v[i]; }, value: function () { return d.v[i]; }, want: function (px, py) { return Math.max(r.low, Math.min(2, l0 + Math.round((y0 - py) / 15))); }, inc: 'up' + i, dec: 'dn' + i, at: function () { return [x + (both ? 0 : 1), Math.max(45, GY - Math.min(46, shown[i] * 0.700) - 5)]; } }); });
        var who = function (i) { return both ? (i ? r.names[1] : 'Mo') : r.sort === 'digits' ? (r.up ? 'left ' : 'right ') + r.g : r.names[0]; }, skin = function (i) { return both ? (i ? SKIN.b : SKIN.mo) : SKIN.a; };
        var paint = function () {
          var s = '<defs><linearGradient id="hsg" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="27"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="hsm" maskUnits="userSpaceOnUse" x="-120" y="-10" width="340" height="140"><rect x="-120" y="-10" width="340" height="140" fill="url(#hsg)"/></mask></defs>', done = out || X.won(), list = [], help = X.teach >= 1 || X.help;
          // the known one, and what the child made of the other. The bigger one stands at the back, and a huge one goes on far outside the picture
          list.push({ w: base, x: KX, c: both ? SKIN.a : SKIN.mo, cap: both ? '#ffc93c' : cap, known: true }); d.v.forEach(function (l, i) { list.push({ w: shown[i], x: at[i], c: skin(i), cap: both ? (i ? '#ff9242' : cap) : '#ffc93c', i: i }); }); list.sort(function (a, b) { return b.w - a.w; });
          list.forEach(function (h, k) { var big = h.w > 60, x = big ? (h.x < 50 ? Math.min(50, h.w * 0.560 - 8) : Math.max(50, 108 - h.w * 0.560)) : h.x, o = { cap: h.cap, mood: done && k > 0 ? 'sleep' : mood, left: h.x > 50, open: done && k === 0 ? open : 0 };
            if (done && k > 0) { if (open > 0.050) return; if (h.known && !X.won()) return; if (X.won()) return; }
            if (done && k === 0 && open < 0.050) { var n = 10, room = 10; o.mood = 'sleep'; o.zz = !!X.won(); o.belly = X.won() ? crowd(10, 10, list[1].c) : crowd(out.n, out.room, list[1].c); }
            var one = hippo(x, GY + (big ? 3 : 0), h.w, h.c, o); s += big ? '<g mask="url(#hsm)">' + one + '</g>' : one; });
          if (!both) { s += plank(KX, 90, 34, r.sort === 'digits' ? (r.up ? 'right ' : 'left ') + r.g : 'Mo', com(r.known)) + plank(at[0], 90, 36, who(0), com(val(d.v[0])), true); } else s += plank(50, 90, 23, r.names[0], com(r.known)) + plank(at[0], 90, 28, 'Mo', com(val(d.v[0])), true) + plank(at[1], 90, 28, r.names[1], com(val(d.v[1])), true);
          if (r.sort === 'digits') { var str = String(r.n), n0 = str.length, wd = 8.500, x0 = 50 - (n0 - 1) * wd / 2; s += D.rect(x0 - 7, 27, (n0 - 1) * wd + 14, 11.500, 'rgba(20,18,70,.72)', 3); str.split('').forEach(function (c, j) { var kn = j === r.i + (r.up ? 1 : 0), un = j === r.i + (r.up ? 0 : 1); s += K.txt(x0 + j * wd, 36, c, 9, kn ? '#c4bcff' : un ? '#ffa3c0' : 'rgba(255,255,255,.55)'); if ((n0 - j) % 3 === 1 && j < n0 - 1) s += K.txt(x0 + (j + 0.500) * wd, 36, ',', 7, 'rgba(255,255,255,.55)'); }); }
          if (!both) s += X.won() || !(X.memo.sleep || []).length ? '' : spots(X, 119.500).replace(/^/, '<g transform="translate(-2 0) scale(1)">') + '</g>'; V.set(s);
        };
        // ten of the smaller one hop into the bigger one
        var night = function (o, then) { var list = [{ x: KX, l: 0, c: both ? SKIN.a : SKIN.mo }].concat(d.v.map(function (l, i) { return { x: at[i], l: l, c: skin(i) }; })).sort(function (a, b) { return b.l - a.l; }), big = list[0], small = list[1]; out = o; var bw = W(big.l), sw = Math.max(5, Math.min(26, W(small.l))), left = big.x > 50, mx = bw > 60 ? 50 + (left ? -10 : 10) : big.x + (left ? -1 : 1) * bw * 0.400, my = GY - Math.min(44, bw * 0.420), i;
          tween(X, 300, function (k) { open = k; paint(); }, function () { for (i = 0; i < o.n; i++) (function (i) { X.sk.after(i * 110, function () { sound('pop'); fx.fly(st, '', [small.x + (i % 3 - 1) * 4, GY - 4], [mx, my], { html: '<svg viewBox="-24 -40 48 42" style="width:100%">' + hippo(0, 0, 44, small.c, { cap: '#ffc93c', left: left }) + '</svg>', size: sw + 2, ms: 520, high: 16, spin: i % 2 ? 360 : 0 }); }); })(i); X.sk.after(o.n * 110 + 560, function () { tween(X, 250, function (k) { open = 1 - k; paint(); }, function () { open = 0; sound('chop'); paint(); if (then) then(mx, my); }); }); }); };
        return { draw: paint, point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [at[0] + 4, 72] : null; for (var i = 0; i < d.v.length; i++) if (d.v[i] !== r.want[i]) return [at[i] + (d.v[i] < r.want[i] ? 14 : -8), 114]; return null; },
          miss: function () { var l = d.v[0], a = both ? 'Mo' : r.sort === 'digits' ? 'This ' + r.g : r.names[0], w = com(val(l)); mood = 'wow';
            if (both && d.v[0] < 0 && d.v[1] > 0) { X.say('Mo weighs only ' + w + ' and ' + r.names[1] + ' ' + com(val(d.v[1])) + '? Now they all sleep in ' + r.names[1] + '!'); night({ n: 10, room: 10 }); }
            else if (both) { X.say(d.v[0] <= d.v[1] ? 'Mo is not the biggest one. Who sleeps in whom?' : 'Nearly! Each one has to be 10 times the next.'); out = { n: 1, room: 10 }; fx.shake(st, 0.600); }
            else if (l === r.trap[0]) { X.say(l > 0 ? w + (r.sort === 'digits' ? '? Now ten of the other ' + r.g + ' fit in here!' : '? Now Mo has to sleep inside ' + a + '!') : w + '? Now ' + (r.sort === 'digits' ? 'the other ' + r.g : 'Mo') + ' is 10 times as much!'); night({ n: 10, room: 10 }); }
            else { X.say(l < 0 === r.want[0] < 0 ? 'Ten of them? The belly still echoes. Not ten times, a hundred times!' : 'Oh! That is a hundred times as much, and the other way round.'); night({ n: 10, room: 100 }); }
            X.later(6600, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; night({ n: 10, room: 10 }, function (x, y) { fx.boom(st, 'star', x, y, { n: 16 }); sound('ding'); }); } };
      }
    },
    // ------------------------------------------------------------------ how many little ones fill the big one?
    fill: {
      read: function (o, no) { if (!int(o.big, 10, 100000) || !int(o.kid, 1, 10000) || [10, 100].indexOf(o.big / o.kid) < 0) no('needs `big` and `kid` with big ÷ kid = 10 or 100'); return { big: o.big, kid: o.kid, ans: o.big / o.kid, sort: o.big / o.kid === 10 ? 'ten' : 'hundred' }; },
      data: function () { return { c: 0 }; }, height: 122, action: 'Good night!',
      say: function (r) { return r.ans > 10 ? 'Flick hippos up into the yawn. A raft brings ten.' : 'Flick little hippos up into the yawn, one at a time.'; },
      ask: function (r) { return 'Mo weighs ' + com(r.big) + '. A little one weighs ' + com(r.kid) + '. How many are as heavy as Mo?'; },
      win: function (r) { return com(r.big) + ' ÷ ' + com(r.kid) + ' = ' + r.ans + '. ' + (r.ans === 10 ? 'One place apart: 10 times.' : 'Two places apart: 10 times 10.'); },
      why: function (r) { return 'One ' + com(r.kid) + ' is not ' + com(r.big) + '! ' + r.ans + ' of them are: ' + r.ans + ' × ' + com(r.kid) + ' = ' + com(r.big) + '.'; },
      tell: function (r, d) { return d.c === 1 ? null : d.c < r.ans ? 'Together they weigh ' + com(d.c * r.kid) + '. Mo weighs ' + com(r.big) + '.' : 'Together they weigh ' + com(d.c * r.kid) + '. That is more than ' + com(r.big) + '!'; },
      how: function (r) { return r.ans === 10 ? ['Little hippos hop in until they weigh as much as Mo.', { at: 2, say: com(r.kid) + ', ' + com(2 * r.kid) + ', ' + com(3 * r.kid) + ' ... stop at ' + com(r.big) + '.' }] : ['One raft is ten little ones: ' + com(10 * r.kid) + '.', { at: 2, say: com(20 * r.kid) + ', ' + com(30 * r.kid) + ' ... stop at ' + com(r.big) + '.' }]; },
      lesson: function (r) { return r.ans === 10 ? [com(r.kid) + ' and ' + com(r.big) + ' are one place apart.', { at: 3, say: 'Ten of the small one make the big one.' }, { at: 10, say: '10 × ' + com(r.kid) + ' = ' + com(r.big) + '. So the answer is 10.' }] : ['Ten little ones weigh ' + com(10 * r.kid) + '.', { at: 3, say: 'Ten rafts like that weigh ' + com(r.big) + '.' }, { at: 10, say: '10 times 10 is 100 little hippos.' }]; },
      steps: function (r, slip) { return [slip ? { tap: 'kid', times: 1 } : r.ans === 10 ? { tap: 'kid', times: 10 } : { tap: 'raft', times: 10 }]; },
      check: function (r, d) { return d.c === r.ans; }, trap: function (r, d) { return d.c === 1; }, ready: function (r, d) { return d.c > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, W = 62, GY = 80, MX = 34, w = W / Math.sqrt(r.ans), hund = r.ans === 100, cap = CAPS[X.pick()] || '#ff5d73', open = 1, out = false, mood = 'calm', gulp = 0, mouth = [66, 52], cx = hund ? 18 : 50, back = function () { out = false; open = 1; mood = 'calm'; };
        var add = function (n, x) { if (out) back(); if (d.c + n > (hund ? 150 : 15)) { sound('no'); X.say('No more room in the mouth!'); return; } d.c += n; d.moved = true; sound('pop'); for (var i = 0; i < (n > 1 ? 5 : 1); i++) (function (i) { X.sk.after(i * 50, function () { fx.fly(st, '', [x + i * 3, 96], mouth, { html: '<svg viewBox="-24 -40 48 42" style="width:100%">' + hippo(0, 0, 44, SKIN.kid, { cap: ['#ffc93c', '#5dbb63', '#4f7df0'][(d.c + i) % 3] }) + '</svg>', size: Math.max(6, w), ms: 420, high: 18, spin: d.c % 2 ? 360 : -360 }); }); })(i); gulp = 1; X.sk.after(420, function () { gulp = 0; paint(); }); if (X.demo || X.help) fx.note(st, mouth[0] + 8, mouth[1] - 12, com(d.c * r.kid), '#ffffff'); };
        K.hot(X, 'kid', cx, 101, hund ? 18 : 30, 17, 'One little hippo hops in', function () { add(1, cx); }); if (hund) K.hot(X, 'raft', 65, 101, 46, 18, 'A raft with ten little hippos hops in', function () { add(10, 58); });
        K.hot(X, 'burp', 84, 73, 26, 13, 'Everybody out again', function () { if (!d.c) { sound('no'); return; } if (out) back(); sound('toot'); d.c = 0; d.moved = false; fx.boom(st, 'bubble', mouth[0], mouth[1], { n: 24 }); }, 13);
        K.touch(st, { x: 2, y: 88, w: 96, h: 24, z: 12, on: function () { return X.started() && !X.won(); }, up: 'kid', tap: function (x, y) { return Math.abs(x - cx) < 15 ? 'kid' : hund && Math.abs(x - 65) < 24 ? 'raft' : null; } });
        if (hund) K.touch(st, { x: 41, y: 89, w: 48, h: 22, z: 13, on: function () { return X.started() && !X.won(); }, up: 'raft', tap: 'raft' });
        var paint = function () {
          var s = '', i, done = out || X.won(), help = X.demo || X.help;
          s += hippo(MX, GY, W, SKIN.mo, { cap: cap, open: done ? open : 0.900 + gulp * 0.250, mood: done && open < 0.050 ? (X.won() ? 'sleep' : 'wow') : mood, belly: done && open < 0.050 ? crowd(Math.min(d.c, r.ans), r.ans, SKIN.kid) : '', zz: X.won() && open < 0.050 });
          s += plank(MX - 12, 83, 26, 'Mo', com(r.big)) + D.rect(71, 67.500, 26, 13, '#ffffff', 2.500, 'stroke="#ffb02e" stroke-width=".8"') + K.txt(84, 74.200, d.c, 7, INK) + K.txt(84, 78.900, d.c ? 'inside · let out' : 'inside', 2.900, '#6b64a8');
          if (help && d.c && !done) s += D.rect(69, 82.500, 29, 6, 'rgba(20,18,70,.75)', 2.500) + K.txt(83.500, 86.900, com(d.c * r.kid) + ' in all', 3.600, '#ffffff');
          s += sum(r);
          // the queue on the bank, to scale
          if (!hund) { for (i = 4; i >= 1; i--) s += hippo(cx + 20 * (i % 2 ? 1 : -1) * Math.ceil(i / 2), 109, w, SKIN.kid, { cap: ['#5dbb63', '#4f7df0', '#ff5d73', '#ffc93c'][i - 1], left: i % 2 === 0, more: 'opacity=".7"' }); s += D.oval(cx, 109, 12, 3, '#fff3a0', 'opacity=".35"') + hippo(cx, 109, w, SKIN.kid, { cap: '#ffc93c', more: done ? '' : 'class="k-bob"' }); }
          else { s += D.oval(cx, 105, 8, 2.500, '#fff3a0', 'opacity=".35"') + hippo(cx, 105, w, SKIN.kid, { cap: '#ffc93c', more: done ? '' : 'class="k-bob"' }) + D.rect(43, 104, 44, 5, '#b5703c', 2.500) + D.line(45, 106.500, 85, 106.500, '#8a5228', 0.500); for (i = 0; i < 10; i++) s += hippo(48.500 + (i % 5) * 8.200 + (i < 5 ? 2 : 0), i < 5 ? 100.500 : 104.500, w, SKIN.kid, { cap: ['#5dbb63', '#4f7df0', '#ff5d73', '#ffc93c', '#a066e0'][i % 5] }); }
          s += D.rect(cx - 11, 112.500, 22, 7, '#ffffff', 2, 'stroke="#b9b3e6" stroke-width=".6"') + K.txt(cx, 117.500, com(r.kid), 4.600, INK) + (hund ? D.rect(53, 112.500, 24, 7, '#ffffff', 2, 'stroke="#b9b3e6" stroke-width=".6"') + K.txt(65, 117.500, '10 of them', 3.900, INK) : '');
          V.set(s);
        };
        var shut = function (then) { tween(X, 380, function (k) { open = (1 - k) * 0.900; paint(); }, function () { open = 0; sound('chop'); paint(); if (then) then(); }); };
        return { draw: paint, point: function () { if (!X.help && !X.demo && (!X.teach || d.moved)) return null; return d.c < r.ans ? [hund ? 68 : cx + 3, 108] : d.c > r.ans ? [88, 80] : null; },
          miss: function () { var n = d.c, m = com(n * r.kid); out = true; mood = 'wow'; if (n > r.ans) { X.say(n + ' weigh ' + m + '. Too full! Burp!'); tween(X, 350, function (k) { open = 0.900 * (1 - k); paint(); }, function () { open = 0; paint(); X.sk.after(500, function () { if (!out) return; open = 1; mood = 'wow'; paint(); sound('toot'); fx.shake(st, 1.100); for (var i = 0; i < Math.min(9, n - r.ans + 3); i++) fx.fly(st, '', mouth, [104 + i * 3, 20 + i * 9], { html: '<svg viewBox="-24 -40 48 42" style="width:100%">' + hippo(0, 0, 44, SKIN.kid, { cap: '#ffc93c', mood: 'wow' }) + '</svg>', size: Math.max(7, w), ms: 700 + i * 90, high: 20, spin: 500 }); }); }); }
            else { X.say(n === 1 ? 'Hello? ... hello ... hello ... Only ' + m + ' in there. It echoes!' : 'Only ' + m + ' in there. It still echoes!'); shut(function () { for (var i = 0; i < 3; i++) (function (i) { X.sk.after(300 + i * 500, function () { sound('tick'); fx.boom(st, 'ring', 28, 60, { size: 0.900 + i * 0.300 }); }); })(i); }); } X.later(6400, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; shut(function () { fx.boom(st, 'star', 28, 58, { n: 22 }); sound('ding'); }); } };
      }
    },
    // ------------------------------------------------------------------ how many boats of 600 for 6,000 pounds?
    boats: {
      read: function (o, no) { if (!int(o.big, 10, 100000) || !int(o.kid, 1, 10000) || o.big / o.kid !== 10) no('needs `big` and `kid` with big ÷ kid = 10'); return { big: o.big, kid: o.kid, ans: 10, sort: 'boats' }; },
      data: function () { return { c: 0 }; }, height: 119, action: 'All aboard!',
      say: function () { return 'Pull the rope. The farther you pull, the more boats come.'; },
      ask: function (r) { return com(r.big) + ' pounds of hippos! One boat carries ' + com(r.kid) + '. How many boats?'; },
      win: function (r) { return com(r.big) + ' ÷ ' + com(r.kid) + ' = 10. Ten boats, and nobody gets wet.'; },
      why: function (r) { return 'One boat carries ' + com(r.kid) + ', not ' + com(r.big) + '. Ten boats carry ' + com(r.big) + '!'; },
      tell: function (r, d) { return d.c === 1 ? null : d.c + ' boats carry ' + com(d.c * r.kid) + '. The hippos weigh ' + com(r.big) + '.'; },
      how: function (r) { return ['Every boat carries ' + com(r.kid) + ' more.', { at: 3, say: 'Pull until they carry ' + com(r.big) + '.' }]; },
      lesson: function (r) { return ['One boat carries ' + com(r.kid) + '. Two carry ' + com(2 * r.kid) + '.', { at: 4, say: com(r.kid) + ' is one place smaller than ' + com(r.big) + '.' }, { at: 10, say: 'So it takes ten: 10 × ' + com(r.kid) + ' = ' + com(r.big) + '.' }]; },
      steps: function (r, slip) { return [{ tap: 'pullin', times: slip ? 1 : 10 }]; },
      check: function (r, d) { return d.c === 10; }, trap: function (r, d) { return d.c === 1; }, ready: function (r, d) { return d.c > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, cap = CAPS[X.pick()] || '#ff5d73', out = false, sink = 0, go = 0, mood = 'calm', BW = 15.200, back = function () { out = false; sink = 0; go = 0; mood = 'calm'; };
        var spot = function (i) { return [12 + (i % 6) * BW, i < 6 ? 66 : 82]; }, set = function (n) { if (n < 0 || n > 12) { sound('no'); return; } if (out) back(); var up = n > d.c; d.c = n; d.moved = n > 0; sound('tick'); if (up) { var q = spot(n - 1); fx.boom(st, 'splash', q[0], q[1], { n: 6 }); if (X.demo || X.help) fx.note(st, q[0], q[1] - 10, com(n * r.kid), '#ffffff'); } };
        X.key('letgo', '◀', 13, 18, false, 'One boat less', function () { set(d.c - 1); }, 5, 110, 11); X.key('pullin', '▶', 87, 18, false, 'Pull in one more boat', function () { set(d.c + 1); }, 5, 110, 11);
        var kx = function () { return 27 + d.c * 3.850; }; K.touch(st, { x: 23, y: 102, w: 54, h: 16, z: 12, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.c; }, want: function (x) { return Math.max(0, Math.min(12, Math.round((x - 27) / 3.850))); }, inc: 'pullin', dec: 'letgo', at: function () { return [kx(), 110]; } });
        var boat = function (x, y, i, on) { var dip = on ? sink * 13 : 0; return '<g opacity="' + (1 - sink * 0.350) + '" transform="translate(' + (x + go * 130).toFixed(1) + ' ' + (y + dip).toFixed(1) + ') rotate(' + (sink * -9) + ')">' + (on ? hippo(0, -1.500, 11, [SKIN.a, SKIN.b, SKIN.kid][i % 3], { cap: ['#ffc93c', '#ff5d73', '#4f7df0', '#5dbb63'][i % 4], mood: sink ? 'wow' : 'calm' }) : '') + D.path('M-7 -3.500h14l-2 5.500q-5 1.200 -10 0z', '#e4572e', 'stroke="#a83a1c" stroke-width=".4"') + D.rect(-7.300, -4.200, 14.600, 1.700, '#ffffff', 0.800) + (i === 0 || X.teach >= 1 || X.help ? K.txt(0, 1.300, com(r.kid), 3.200, '#ffffff') : '') + '</g>'; };
        var paint = function () {
          var s = D.rect(0, 57, 100, 33, RIVER === 'dawn' ? '#6f7fc0' : '#2f3f8c') + D.path('M0 57q12.500 -2 25 0t25 0 25 0 25 0v3h-100z', '#ffffff', 'opacity=".18"'), i, q, done = out || X.won();
          if (!done) for (i = 0; i < 10; i++) s += hippo(8.500 + i * 7.300 + (i % 2) * 1.500, 53 - (i % 3) * 2.200, 11, [SKIN.a, SKIN.b, SKIN.kid][i % 3], { cap: ['#ffc93c', '#ff5d73', '#4f7df0', '#5dbb63'][i % 4], more: i % 3 ? '' : 'class="k-bob"' });
          s += D.rect(0, 53.500, 80, 4, '#b5703c', 1) + D.rect(4, 57, 2, 6, '#8a5228') + D.rect(72, 57, 2, 6, '#8a5228') + plank(26, 26.500, 44, 'all the hippos', lb(r.big));
          for (i = 0; i < Math.max(d.c, 0); i++) { q = spot(i); if (i % 6 && !done) s += D.line(q[0] - BW + 7, q[1] - 2, q[0] - 7, q[1] - 2, '#ffe3a8', 0.600); s += boat(q[0], q[1], i, done); }
          if (out && d.c < 10 && sink > 0.700) for (i = 0; i < 10; i++) s += D.line(10 + i * 8.800, 90, 10 + i * 8.800, 84, '#ffb02e', 1.300) + D.path('M' + (10 + i * 8.800) + ' 84q0 -1.500 1.800 -1.500', 'none', 'stroke="#ff5d73" stroke-width="1.300"') + D.circ(12.500 + i * 8.800, 88 + i % 2, 0.900, '#ffffff', 'opacity=".7"');
          s += D.rect(24, 109, 52, 2.400, '#8a5228', 1.200) + D.rect(24, 109, Math.max(0, kx() - 24), 2.400, '#ffe3a8', 1.200) + sum(r);
          s += D.rect(36, 92.500, 28, 8.500, '#ffffff', 2.500, 'stroke="#ffb02e" stroke-width=".8"') + K.txt(50, 98.900, d.c + (d.c === 1 ? ' boat' : ' boats'), 5, INK); if ((X.demo || X.help) && d.c) s += K.txt(83, 98.500, com(d.c * r.kid) + ' in all', 3.900, '#ffffff'); V.set(s);
        };
        return { draw: paint, point: function () { if (!X.help && !X.demo && (!X.teach || d.moved)) return null; return d.c < 10 ? [90, 113] : d.c > 10 ? [16, 113] : null; },
          miss: function () { out = true; mood = 'wow'; if (d.c < 10) { X.say((d.c === 1 ? 'One boat for ' + com(r.big) + ' pounds of hippo?' : d.c + ' boats carry only ' + com(d.c * r.kid) + '.') + ' Glub, glub!'); tween(X, 1100, function (k) { sink = k; paint(); }, function () { fx.boom(st, 'bubble', 50, 80, { n: 30 }); }); sound('toot'); fx.shake(st, 0.900); } else { X.say(d.c - 10 === 1 ? 'One boat too many. It goes to the beach all alone!' : d.c - 10 + ' boats go to the beach with nobody in them!'); } X.draw(); X.later(6000, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; for (var i = 0; i < 10; i++) (function (i) { X.sk.after(80 + i * 90, function () { sound('pop'); fx.boom(st, 'splash', spot(i)[0], spot(i)[1], { n: 6 }); }); })(i); X.sk.after(1500, function () { tween(X, 1600, function (k) { go = k * k; paint(); }); }); } };
      }
    }
  };

  S.shell.add('hipposleepover', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }; RIVER = spec.river || 'night';
    return K.build('hipposleepover', spec, {
      picks: ['🍓', '🫐', '🍋', '🥝', '🍇', '🍊'], pickKey: 'caps', pickLabel: 'Mo wears a night cap in this color', lines: ['Pick a color for Mo\'s night cap!', 'Mo is sleepy. Tap him 3 times!'], intro: 'Pick a night cap. Then make Mo yawn!',
      host: '🦛', hostLabel: 'Mo', emoji: '🦛', done: 'Everybody sleeps. Good night!', last: 'Last one. You can do it!', askSize: 4.050, cheerAt: [50, 50],
      read: function (o, nm) { var no = function (t) { fail('hipposleepover', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: pull, fill or boats'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, col = function () { return CAPS[X.pick()] || '#ff5d73'; }, toy = function (o, m) { return '<svg viewBox="-24 -42 50 44" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + hippo(0, 0, 44, SKIN.mo, { cap: col(), open: o, mood: m, zz: m === 'sleep' }) + '</svg>'; };
        X.play({ html: toy(0, 'calm'), w: 72, h: 63, x: 48, y: 72, label: 'Mo the hippo', hand: [60, 70], onTap: function (k, s) { X.sk.after(10, function () { s.set({ html: toy([0, 0.350, 0.700, 1][k], k < 3 ? 'calm' : 'sleep'), w: 72, h: 63 }); }); sound(k < 3 ? 'toot' : 'ding'); fx.boom(X.stage, 'bubble', 70, 62, { n: 4 + k * 4 }); fx.punch(X.stage, 50, 70, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? hippo(47, 92, 66, SKIN.mo, { cap: col() }) : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0, 'calm'), w: 72, h: 63 }); };
        H.win = function () { win(); if (!X.demo) X.memo.sleep = (X.memo.sleep || []).concat([[SKIN.a, SKIN.b, SKIN.kid][(X.memo.sleep || []).length % 3]]).slice(0, 5); if (X.solo) X.sk.after(1500, function () { fx.finale(X, ['#ffc93c', '#c4bcff', '#ffa3c0', '#6fc0b4']); }); };
        return H;
      }
    });
  });
})();
