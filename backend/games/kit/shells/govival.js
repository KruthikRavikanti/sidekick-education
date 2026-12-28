/* Sidekick game shell: govival. Go Viral, one silly post and a whole golden city of phones (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   A power is a wave of sharing: everyone who has the post tells `base` others, again and again. Kinds of round:
     grow: [3, 4]                       make 3^4. "Everyone shares" multiplies by 3, "Only I share" adds 3.           trap: 12 comes from only adding
     write: [5, 3]                      5 × 5 × 5 is told; set the big number and the small number.                   trap: [3, 5]
     half: 3                            (1/2)^3: half of the screen, half of that, half of that.                      trap: three halves
     expr: [2, '+', [3, 2], '×', 4]     2 + 3^2 × 4. Tap the step to do next; tiles melt together.    order: [2, 3, 1], slip: [1, 2, 3]  (places in the list)
     join: [3, 2, 4]                    3^2 × 3^4: pull the film strip as long as all the waves together.             trap: [3, 8]
     over: [5, 6, 2]                    5^6 ÷ 5^2: undone waves come off the strip.                                   trap: [5, 3]
     back: [3, -2], from: 2             rewind from 3^2 to 3^-2: every step back divides by 3.                        trap: -9  (or 0)
   Round keys: the ones above, teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), posts (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, HOT = '#ff2d6f', TEAL = '#0a8f95', INK = '#2b1424', GOLD = '#ffb300';
  var T = K.look('govival', { sound: 'pluck|4', fx: 'zing', sleek: { light: true, bg: ['#ffe2ad', '#ffc3a0'], acc: HOT, acc2: TEAL, pattern: 'none', crew: { style: 'braids', gear: 'none', skin: '#5e3a26', hair: '#1d1a22', top: '#0a8f95' } }, art: function (p) {
    var T1 = p.T, y = p.top + 100, g = P.grad(['#ffcf86', '#ffb27c', '#ff9583', '#f77f8c']), s = g.def + '<rect width="100" height="' + T1 + '" fill="' + g.url + '"/>', i, x, h;
    s += P.glow(50, y - 28, 58, '#fff4cf', 0.95) + D.circ(50, y - 26, 15, '#fff1c4') + P.cloud(16, p.top + 34, 1.1, '#ffe3c4') + P.cloud(86, p.top + 46, 0.9, '#ffe3c4');
    for (i = 0; i < 16; i++) { x = i * 6.8; h = 22 + ((i * 47) % 21); s += D.rect(x - 3.6, y - h, 7.4, h + 60, '#f7a08a'); }
    for (i = 0; i < 13; i++) { x = i * 8.4; h = 10 + ((i * 59) % 23); s += D.rect(x - 4.4, y - h + 4, 8.6, h + 60, '#df7481'); if (i % 3 === 1) s += D.line(x, y - h + 4, x, y - h - 2, '#df7481', 0.7); }
    for (i = 0; i < 11; i++) { x = i * 10; h = 4 + ((i * 31) % 15); s += P.tower(x, T1, 9.8, T1 - y + h, '#8b3a5c', 0.5, 7 + i * 9); }
    return s;
  } });
  var calm = fx.calm, serial = 0, num = function (v) { return (v < 0 ? '−' : '') + Math.abs(v); }, big = function (v) { return num(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }, move = function (sec) { return 'style="transition:transform ' + (calm ? 0 : sec) + 's cubic-bezier(.4,.05,.25,1)"'; };
  var put = function (el, x, y, more) { if (el) el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)' + (more || ''); };
  // a power in running text: 3 and a small raised 4
  var UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', up = function (b, e) { return b + String(e).replace('-', '⁻').replace(/\d/g, function (c) { return UP.charAt(+c); }); };
  // the question card can raise a whole number (3^4), which is bigger and easier to read. The line under the button cannot
  var lift = function (t) { return t.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (m) { return '^' + m.split('').map(function (c) { return c === '⁻' ? '−' : UP.indexOf(c); }).join(''); }); };
  // a power as svg text: the small number stands up high
  var sup = function (b, e, size) { return b + '<tspan dy="' + (-size * 0.42).toFixed(2) + '" font-size="' + (size * 0.66).toFixed(2) + '">' + num(e) + '</tspan>'; };
  var glass = function (o) { return D.rect(1.5, 25, 97, 73.5, 'rgba(255,255,255,' + (o || 0.62) + ')', 3.4, 'stroke="#ffffff" stroke-width=".6"'); };
  // one phone, centered on x, y. e: the picture of the post, only on big phones
  var phone = function (x, y, w, c, e, more) { var h = w * 1.62; return '<g ' + (more || '') + '>' + D.rect(x - w / 2, y - h / 2, w, h, INK, w * 0.17) + D.rect(x - w * 0.42, y - h * 0.43, w * 0.84, h * 0.86, c || HOT, w * 0.1) + (e && w > 4.6 ? D.pic(e, x, y - h * 0.04, w * 0.7) : '') + (w > 9 ? D.path('M' + (x - w * 0.12) + ' ' + (y + h * 0.33) + 'q' + -w * 0.1 + ' ' + -w * 0.12 + ' 0 ' + -w * 0.12 + 'q' + w * 0.06 + ' 0 ' + w * 0.1 + ' ' + w * 0.06 + 'q' + w * 0.04 + ' ' + -w * 0.06 + ' ' + w * 0.1 + ' ' + -w * 0.06 + 'q' + w * 0.1 + ' 0 0 ' + w * 0.12 + 'l' + -w * 0.1 + ' ' + w * 0.1 + 'z', '#ffffff') : '') + '</g>'; };
  // the power that is asked for, big, in the corner of the picture
  var goal = function (b, e) { return D.rect(3.4, 26.8, 19, 12, '#ffffff', 2.6, 'stroke="' + HOT + '" stroke-width=".8"') + K.txt(12.9, 36, sup(b, e, b > 9 ? 7 : 8.6), b > 9 ? 7 : 8.6, HOT); };
  var VIEWS = ['0 views', '64 views', '2,048 views', '59,049 views', '1,048,576 views', '9,765,625 views'];
  // the number of views at the top grows with every win, by powers of course
  var views = function (X) { return D.rect(23, 0.2, 43, 6.4, 'rgba(255,255,255,.75)', 3.2) + D.pic('👀', 27.4, 3.4, 4.4) + K.txt(31, 5, VIEWS[Math.min(5, X.memo.wins)], 4.2, INK, 'start'); };
  function end(X) { if (X.index !== X.total - 1) return; var st = X.stage, W = K.view(X, 0, 0, 100, 124, 1, true), o = '', i; for (i = 0; i < 90; i++) o += D.rect((i * 37 + 5) % 100, 100 + (i * 23) % 24, 1.5, 2, i % 3 ? '#fff3a8' : HOT, 0.3, 'class="k-pop" style="animation-delay:' + (i % 30) * 0.05 + 's"'); W.set(o); X.sk.after(500, function () { fx.finale(X, [HOT, GOLD, TEAL, '#ffffff']); fx.weather(st, 'confetti', { rate: 1.4, colors: [HOT, GOLD, TEAL, '#ffffff'] }); }); }
  // what the world says about the post after a win: one line for every round, so nothing is said twice
  var buzz = function (X, list) { X.say(list[X.index % list.length]); };
  var toy = function (X, fn) { X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 46, x: 50, y: 60, label: 'The post', hand: [56, 66], onTap: fn }); };
  // before the first round: a phone and the post, liked three times
  var post = function (X, n) { var s = '', i; for (i = 0; i < n * 3; i++) s += D.pic('💗', 50 + Math.cos(i * 2.3) * (17 + i), 58 + Math.sin(i * 2.3) * (15 + i), 7, 'class="k-pop"'); return P.glow(50, 60, 40, '#ffffff', 0.9) + '<g class="k-bob">' + phone(50, 61, 25 + n * 2, '#ffe9f1', X.step() ? X.pick() : '💬') + '</g>' + s; };

  /* ================================================================ sharing: a tree of phones. rows: how many in each wave; far: people only the first phone told */
  function grow(X) {
    var r = X.r, st = X.stage, d = X.d, b = r.b, V = K.view(X, 0, 0, 100, 124, 2, true), taps = 0, half = r.kind === 'half', lit = false, last = '';
    toy(X, function (n) { taps = n; fx.boom(st, 'spark', 50, 58, { n: 10 + n * 8, colors: [HOT, GOLD, '#ffffff'] }); });
    var value = function () { return d.m.reduce(function (v, c) { return c === 'x' ? v * b : v + b; }, b); };
    var act = function (c) { return function () { if (d.m.length >= 6 || (!half && value() * (c === 'x' ? b : 1) > 260)) { sound('no'); X.say(half ? 'That is small enough to see.' : 'The wall is full. Take a step back.'); return; } d.m.push(c); d.moved = true; last = c; lit = false; sound(c === 'x' ? 'ding' : 'pop'); if (c === 'x') { fx.punch(st, 50, 60, 1.03); fx.boom(st, 'spark', 50, 84, { n: 10 + d.m.length * 8, colors: [HOT, GOLD] }); } }; };
    X.key('undo', '↩', 10.5, 15, false, 'Take the last step back', function () { if (!d.m.length) { sound('no'); return; } d.m.pop(); last = ''; d.moved = d.m.length > 0; lit = false; sound('tick'); }, 6, 111, 14);
    X.key('all', '<span style="font-size:.72em">' + (half ? 'Half of that' : 'Everyone shares') + '</span><br>× ' + (half ? '½' : b), 40, 40, true, half ? 'Keep half of what is lit' : 'Everyone tells ' + b + ' more', act('x'), 5.4, 111, 14);
    X.key('me', '<span style="font-size:.72em">' + (half ? 'One more half' : 'Only I share') + '</span><br>+ ' + (half ? '½' : b), 81, 34, false, half ? 'Add one more half' : 'Only the first phone tells ' + b + ' more', act('+'), 5.4, 111, 14);
    // a tap has to land on something: on a phone of the last wave (they all share), on the first phone (only you share), or on the lit part of the screen
    var hit = function (x, y) {
      var n = d.m.length + 1, i, a, wide = true; if (half) { if (d.m.indexOf('+') >= 0) return null; a = [29, 28, 42, 48]; for (i = 0; i < n; i++) { if (wide) a[2] /= 2; else a[3] /= 2; wide = !wide; } return x > a[0] - 2 && x < a[0] + a[2] + 2 && y > a[1] - 2 && y < a[1] + a[3] + 2 ? 'all' : null; }
      var dep = 1 + d.m.filter(function (c) { return c === 'x'; }).length, ly = 33 + dep * Math.min(19, 45 / dep); return Math.hypot(x - 50, y - 33) < 8 ? 'me' : Math.abs(y - ly) < 7 && x > 3 && x < 97 ? 'all' : null;
    };
    K.touch(st, { x: 2, y: 26, w: 96, h: 60, z: 8, on: function () { return X.started() && !X.won(); }, tap: hit });
    var tree = function () {
      var s = '', rows = [{ n: 1, up: [] }], cur, i, k, dep, y0 = 33, gap, X0 = function (n, j) { return 50 + (j + 0.5 - n / 2) * (92 / Math.max(n, 3.2)); }, YY = function (k2) { return y0 + k2 * gap; }, w, c = [HOT, '#f0672f', TEAL, '#7a4fd0', '#d9258f', '#1c7fd6', HOT];
      cur = { n: b, up: [] }; for (i = 0; i < b; i++) cur.up.push(0); rows.push(cur);
      d.m.forEach(function (m) { var o, q; if (m === 'x') { o = { n: cur.n * b, up: [] }; for (q = 0; q < o.n; q++) o.up.push(Math.floor(q / b)); rows.push(o); cur = o; } else { for (q = 0; q < b; q++) cur.up.push(-1); cur.n += b; } });
      dep = rows.length - 1; gap = Math.min(19, 45 / dep);
      for (k = 1; k <= dep; k++) for (i = 0; i < rows[k].n; i++) { var u = rows[k].up[i], ux = u < 0 || k === 1 ? 50 : X0(rows[k - 1].n, u), uy = u < 0 ? y0 : YY(k - 1); s += D.line(ux, uy + 1, X0(rows[k].n, i), YY(k) - 1, u < 0 ? '#b98a3a' : c[k - 1], Math.max(0.14, 0.7 - rows[k].n / 160), 'opacity="' + (u < 0 ? 0.85 : 0.5) + '"'); }
      for (k = 0; k <= dep; k++) { w = k ? Math.min(8.4, 92 / Math.max(rows[k].n, 3.2) * 0.74, gap * 0.42) : 8.4; for (i = 0; i < rows[k].n; i++) s += w > 2 ? phone(k ? X0(rows[k].n, i) : 50, YY(k), w, k ? (rows[k].up[i] < 0 ? GOLD : c[k - 1]) : '#ffffff', w > 5.4 ? X.pick() : '', k === dep && last ? 'class="k-pop" style="animation-delay:' + (i / rows[k].n * 0.35).toFixed(2) + 's"' : '') : D.rect(X0(rows[k].n, i) - w / 2, YY(k) - w * 1.1, w, w * 2.2, rows[k].up[i] < 0 ? GOLD : c[k - 1], w * 0.2); }
      s += D.text(61, y0 + 1.6, 'you', 4.6, INK, 'start', '#ffffff'); if (X.teach >= 1 || X.help) for (k = 1; k <= dep; k++) s += D.text(3, Math.max(43, YY(k) - gap / 2 + 1.4), 'wave ' + k, 4, '#8a3a52', 'start', '#ffffff'); return s;
    };
    // the screen of one phone: what is still lit
    var screen = function () {
      var s = '', x = 29, y = 28, w = 42, h = 48, i, a = [x, y, w, h], v = value(), n = d.m.filter(function (c) { return c === '+'; }).length, wide;
      if (n) { var u = Math.min(28, 90 / (Math.ceil(v) + 0.2)); for (i = 0; i < Math.ceil(v - 1e-9); i++) { var lx = 50 + (i + 0.5 - Math.ceil(v) / 2) * u * 1.1, k = Math.min(1, v - i); s += D.rect(lx - u * 0.42, 34, u * 0.84, 40, INK, 3) + D.rect(lx - u * 0.36, 36, u * 0.72, 36, '#5a3a4c', 2) + D.rect(lx - u * 0.36, 36 + 36 * (1 - k), u * 0.72, 36 * k, HOT, 2); if (k === 1) s += D.line(lx - u * 0.36, 54, lx + u * 0.36, 54, '#ffffff', 0.5); } return s + D.text(50, 32, 'more than one whole screen', 4.4, INK, 'middle', '#ffffff'); }
      s += D.rect(x - 2.6, y - 2.6, w + 5.2, h + 5.2, INK, 5) + D.rect(x, y, w, h, '#5a3a4c', 2.4); wide = true; for (i = 0; i <= d.m.length; i++) { if (wide) a[2] /= 2; else a[3] /= 2; wide = !wide; }
      s += D.rect(a[0], a[1], a[2], a[3], HOT, 1.6, last ? 'class="k-pop"' : '') + D.pic(X.pick(), a[0] + a[2] / 2, a[1] + a[3] / 2, Math.min(a[2], a[3]) * 0.72); if (X.teach >= 1 || X.help || X.won()) { var c = [x, y, w, h]; wide = true; for (i = 0; i <= d.m.length; i++) { if (wide) { c[2] /= 2; for (var q = 1; q < Math.pow(2, Math.ceil((i + 1) / 2)); q++) s += D.line(x + q * c[2], y, x + q * c[2], y + h, 'rgba(255,255,255,.55)', 0.35); } else { c[3] /= 2; for (q = 1; q < Math.pow(2, Math.ceil(i / 2)); q++) s += D.line(x, y + q * c[3], x + w, y + q * c[3], 'rgba(255,255,255,.55)', 0.35); } wide = !wide; } } return s;
    };
    return {
      draw: function () {
        var s = views(X), v = value(), ch, one = half ? '½' : b, f = half ? (function () { var n = Math.pow(2, d.m.length + 1), t = d.m.filter(function (c) { return c === '+'; }).length ? K.nice(v) * n : 1, g = function (p, q) { return q ? g(q, p % q) : p; }, z = g(Math.round(t), n); return [Math.round(t) / z, n / z]; })() : null;
        if (!X.started()) { V.set(s + post(X, taps)); return; }
        s += glass() + (half ? screen() : tree() + goal(b, r.e)); ch = d.m.reduce(function (t, c) { return t + (c === 'x' ? ' × ' : ' + ') + one; }, String(one));
        s += D.rect(4, 87.6, 92, 9.8, '#ffffff', 2.6, 'stroke="' + HOT + '" stroke-width=".7"'); if (half) s += K.txt(47, 94.4, ch + ' =', d.m.length > 3 ? 4.2 : 5.2, INK, 'end') + D.frac(53.4, 91.8, f[0], f[1], 4.2, HOT) + K.txt(60, 94.2, 'of the screen', 4.4, INK, 'start'); else s += K.txt(50, 94.6, (d.m.length ? ch + ' = ' : 'wave 1: ') + '<tspan fill="' + HOT + '">' + big(v) + '</tspan>' + (d.m.length < 3 ? ' phones' : ''), d.m.length > 4 ? 4.7 : 5.6, INK);
        V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.m.indexOf('+') >= 0 || d.m.length > r.e - 1) return [11, 117]; return d.m.length < r.e - 1 ? [42, 117] : null; },
      miss: function () { var plus = d.m.indexOf('+') >= 0; fx.shake(st, 0.8); X.say(half ? (plus ? 'More than one screen? Halves of halves get smaller.' : 'Count the halves: the small 3 asks for ' + r.e + ' of them.') : plus ? 'Only you did the sharing. In a power, everyone shares.' : d.m.length + 1 < r.e ? 'It stops at wave ' + (d.m.length + 1) + '. The small number asks for more.' : 'That is one wave too many.'); X.later(5200, function () { X.say(X.askFor()); }); },
      win: function () { [0, 1, 2].forEach(function (i) { X.sk.after(150 + i * 260, function () { fx.boom(st, 'firework', [26, 74, 50][i], [50, 56, 40][i], { size: 0.8, colors: [HOT, GOLD, '#ffffff'] }); }); }); if (half) X.say('Tiny, but still on the screen.'); else buzz(X, ['Your neighbor just showed it to you.', 'Your dentist liked it. Twice.', 'It is on a T-shirt now.', 'Someone put it on a cake.', 'It is on the news. They called you Bob.']); end(X); }
    };
  }

  /* ================================================================ write the power: a big number and a small one */
  function write(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), shown = false;
    if (X.gate) fail('govival', 'a `write` round cannot be the first round');
    var turn = function (k, dv, lo, hi) { return function () { var v = d[k] + dv; if (v < lo || v > hi) { sound('no'); return; } d[k] = v; d.moved = true; shown = false; sound('tick'); }; };
    X.key('bDn', '▼', 13, 20, false, 'Big number down', turn('b', -1, 1, 10), 6, 108, 13); X.key('bUp', '▲', 35, 20, true, 'Big number up', turn('b', 1, 1, 10), 6, 108, 13); X.key('eDn', '▼', 65, 20, false, 'Small number down', turn('e', -1, 1, 9), 6, 108, 13); X.key('eUp', '▲', 87, 20, true, 'Small number up', turn('e', 1, 1, 9), 6, 108, 13);
    K.touch(st, { x: 20, y: 48, w: 34, h: 38, z: 9, on: function () { return X.started() && !X.won(); }, scrub: { y: ['bDn', 'bUp'] }, per: 6, tap: 'bUp' }); K.touch(st, { x: 55, y: 42, w: 28, h: 32, z: 9, on: function () { return X.started() && !X.won(); }, scrub: { y: ['eDn', 'eUp'] }, per: 6, tap: 'eUp' });
    return {
      draw: function () {
        var s = views(X) + glass(), i, n = r.e, w = Math.min(15, 90 / n), help = X.teach >= 1 || X.help || X.won(), c = [HOT, '#f0672f', TEAL, '#7a4fd0', '#d9258f', '#1c7fd6'], line = '';
        for (i = 0; i < n; i++) { var x = 50 + (i + 0.5 - n / 2) * w; s += D.rect(x - w * 0.36, 28, w * 0.72, 11, c[i % 6], 2.2) + K.txt(x, 35.8, r.b, 6.4, '#ffffff') + (i ? K.txt(x - w / 2, 35.6, '×', 5.4, INK) : ''); if (help) s += D.text(x, 43.4, n > 3 ? i + 1 : 'wave ' + (i + 1), n > 3 ? 4.2 : 4, '#8a3a52', 'middle', '#ffffff'); }
        s += D.rect(22, 50, 31, 34, '#ffffff', 4, 'stroke="' + INK + '" stroke-width=".8"') + K.txt(37.5, 76, d.b, 25, INK) + D.rect(57, 45, 22, 24, '#ffffff', 3.4, 'stroke="' + HOT + '" stroke-width="1"') + K.txt(68, 62.4, d.e, 16, HOT);
        s += D.text(37.5, 88.6, 'the number', 4.2, INK, 'middle', '#ffffff') + D.text(75, 74, 'how many times', 4.2, HOT, 'middle', '#ffffff');
        if (shown) { for (i = 0; i < d.e; i++) line += (i ? ' × ' : '') + d.b; s += D.rect(4, 89.8, 92, 8, '#fff0d6', 2) + K.txt(50, 95.4, 'You wrote ' + line, d.e > 6 ? 4 : 4.8, INK); } V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.b !== r.b ? [d.b < r.b ? 37 : 15, 113] : d.e !== r.e ? [d.e < r.e ? 89 : 67, 113] : null; },
      miss: function () { shown = true; fx.shake(st, 0.8); X.say(d.b === r.e && d.e === r.b ? 'Swapped. The big one is the number you multiply.' : d.b !== r.b ? 'Which number is multiplied each time?' : 'Count how many times ' + r.b + ' is there.'); X.later(5600, function () { shown = false; X.say(X.askFor()); }); },
      win: function () { fx.boom(st, 'confetti', 50, 66, { n: 50, colors: [HOT, GOLD, TEAL, '#ffffff'] }); buzz(X, ['Short, sharp, shareable.', 'Two numbers. Zero scrolling.', 'Short, sharp, shareable.', 'Shorter than any comment by Grandpa.', 'Two numbers. Zero scrolling.']); end(X); }
    };
  }

  /* ================================================================ which step first? Tiles melt together. A small number belongs only to the number it sits on */
  function expr(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), taps = 0, hots = [], hist = [], hurt = false; d.t = JSON.parse(JSON.stringify(r.toks));
    toy(X, function (n) { taps = n; fx.boom(st, 'spark', 50, 58, { n: 10 + n * 8, colors: [HOT, GOLD, '#ffffff'] }); });
    var isOp = function (t) { return typeof t.v === 'string'; }, at = function (id) { for (var i = 0; i < d.t.length; i++) if (d.t[i].id === id) return i; return -1; };
    var show = function (t) { return t.e ? num(t.v) + '^' + t.e : big(t.v); }, calc = function (a, o, b) { return o === '+' ? a + b : o === '−' ? a - b : a * b; };
    var tap = function (id) { return function () {
      var i = at(id), t = d.t[i], a, b, q, line; if (!t) return; hurt = false;
      if (!isOp(t)) { if (!t.e) { sound('no'); return; } q = Math.pow(t.v, t.e); d.log.push({ f: show(t) + ' = ' + (t.e < 5 ? Array(t.e + 1).join(' × ' + num(t.v)).slice(3) + ' = ' : '') + big(q) }); t.v = q; t.e = 0; sound('ding'); }
      else { a = d.t[i - 1]; b = d.t[i + 1]; line = show(a) + ' ' + t.v + ' ' + show(b); q = { id: b.e ? b.id : a.e ? a.id : a.id, v: calc(a.v, t.v, b.v), e: b.e || a.e || 0 }; if (a.e || b.e) d.bad = true; d.log.push({ f: line + ' → ' + show(q) }); d.t.splice(i - 1, 3, q); sound('pop'); }
      d.moved = true; fx.boom(st, 'spark', 50, 43, { n: 16, colors: [HOT, GOLD] }); fx.punch(st, 50, 43, 1.03);
    }; };
    r.toks.forEach(function (t) { if (isOp(t) || t.e) hots.push([K.hot(X, 'k' + t.id, 50, 56, 13, 15, isOp(t) ? 'Do this step: ' + t.v : 'Work out this power', tap(t.id), 10), t.id]); });
    // the views themselves: one block for the power, as many blocks as it is taken, and the loose ones
    var wall = function () {
      var t = r.toks, k = 0, b, e, times = 1, loose = 0, less = 0, q, i, j, u, w, s = '', x, n; t.forEach(function (a, i2) { if (a.e) k = i2; }); b = t[k].v; e = t[k].e; q = Math.pow(b, e);
      t.forEach(function (a, i2) { if (a.v === '×') times = t[i2 - 1].e ? t[i2 + 1].v : t[i2 - 1].v; if (a.v === '+') loose = t[i2 - 1].e || i2 > 1 ? t[i2 + 1].v : t[i2 - 1].v; if (a.v === '−') less = t[i2 + 1].v; });
      w = q / b; u = Math.min(15 / b, 86 / (times * (w + 0.8) + (loose ? Math.ceil(loose / 2) + 1 : 0))); x = 50 - (times * (w + 0.8) - 0.8 + (loose ? Math.ceil(loose / 2) + 1 : 0)) * u / 2; n = q * times - less;
      for (i = 0; i < times; i++) { s += D.rect(x - 0.4, 80.6, w * u + 0.8, b * u + 0.8, 'rgba(255,255,255,.8)', 0.8); for (j = 0; j < q; j++) s += D.rect(x + (j % w) * u + u * 0.1, 81 + Math.floor(j / w) * u + u * 0.1, u * 0.8, u * 0.8, i * q + j < n ? HOT : 'none', u * 0.16, i * q + j < n ? '' : 'stroke="' + HOT + '" stroke-width=".3" stroke-dasharray=".8 .6"'); x += (w + 0.8) * u; }
      for (j = 0; j < loose; j++) s += D.rect(x + 0.2 * u + Math.floor(j / 2) * u + u * 0.1, 81 + (j % 2) * u + u * 0.1, u * 0.8, u * 0.8, TEAL, u * 0.16); return s;
    };
    X.key('redo', '↩ Start over', 50, 44, false, 'Start over', function () { d.t = JSON.parse(JSON.stringify(r.toks)); d.log = []; d.bad = false; d.moved = false; hurt = false; sound('tick'); }, 4.8, 109, 12);
    var W = function (t) { return isOp(t) ? 10.5 : Math.max(13, String(big(t.v)).length * 4.6 + 5) + (t.e ? 5 : 0); };
    return {
      draw: function () {
        var s = views(X), x, i, tot, pos = {}; if (!X.started()) { hots.forEach(function (h) { h[0].hide(); }); V.set(s + post(X, taps)); return; }
        s += glass(); tot = d.t.reduce(function (a, t) { return a + W(t) + 1.6; }, -1.6); x = 50 - tot / 2;
        d.t.forEach(function (t) {
          var w = W(t), c = x + w / 2, g; pos[t.id] = c;
          if (isOp(t)) s += D.circ(c, 43, 5.6, '#ffffff', 'stroke="' + TEAL + '" stroke-width=".9"') + K.txt(c, 45.6, t.v, 7.6, TEAL);
          else { g = P.grad(t.e ? ['#ff6c97', HOT] : ['#ffffff', '#ffeede']); s += g.def + D.rect(x, 35, w, 16.6, 'rgba(43,20,36,.2)', 3) + D.rect(x, 34, w, 16.6, g.url, 3, 'stroke="' + (t.e ? '#ffffff' : INK) + '" stroke-width=".7"') + K.txt(c - (t.e ? 0.4 : 0), 46, t.e ? sup(num(t.v), t.e, 9.4) : big(t.v), t.e ? 9.4 : 8.6, t.e ? '#ffffff' : INK); }
          x += w + 1.6;
        });
        if (d.t.length > 1) s += D.text(50, 31, 'Tap the step you want to do next', 4.6, INK, 'middle', '#ffffff'); else s += D.text(50, 31, d.t[0].e ? 'One more step' : 'Views today', 4.6, INK, 'middle', '#ffffff');
        // what has been done so far, like subtitles
        for (i = 0; i < r.order.length; i++) s += D.rect(8, 54 + i * 8.4, 84, 7.4, d.log[i] ? (i === d.log.length - 1 ? '#fff0d6' : 'rgba(255,255,255,.75)') : 'none', 2, d.log[i] ? '' : 'stroke="#c98a94" stroke-width=".4" stroke-dasharray="1.4 1.2"') + (d.log[i] ? '' : K.txt(12, 59.4 + i * 8.4, i + 1 + '.', 4.4, '#b0707e', 'start'));
        d.log.slice(0, 3).forEach(function (l, i) { s += K.txt(50, 59.4 + i * 8.4, (i + 1) + '.  ' + l.f.replace(/\^(\d)/g, function (m, e) { return '<tspan dy="-1.8" font-size="3.4">' + e + '</tspan><tspan dy="1.8" font-size="1.6">\u00a0</tspan>'; }), 5, INK); });
        if (X.teach >= 1 || X.help || X.won()) s += wall(); V.set(s); hots.forEach(function (h) { if (pos[h[1]] == null) { h[0].hide(); return; } var t = d.t[at(h[1])]; if (!isOp(t) && !t.e) { h[0].hide(); return; } h[0].show(); h[0].moveTo(pos[h[1]], 42.5, { jump: true }); });
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.log.length >= r.order.length) return null; if (d.log.length && d.t.length > 1 && d.off) return [52, 115]; var id = r.order[d.log.length], i = at(id), k, x; if (i < 0) return [52, 115]; x = 50 - (d.t.reduce(function (a, t) { return a + W(t) + 1.6; }, -1.6)) / 2; for (k = 0; k < i; k++) x += W(d.t[k]) + 1.6; return [x + W(d.t[i]) / 2 + 1, 47]; },
      miss: function () { hurt = true; fx.shake(st, 0.9); X.say(d.t.length > 1 || d.t[0].e ? 'Not finished yet. Tap until one number is left.' : d.bad ? 'The small number got a bigger partner. It only belongs to ' + r.toks.filter(function (t) { return t.e; })[0].v + '.' : 'Powers first, then times, then plus and minus.'); X.later(5600, function () { hurt = false; X.say(X.askFor()); }); },
      win: function () { fx.boom(st, 'confetti', 50, 48, { n: 50, colors: [HOT, GOLD, TEAL, '#ffffff'] }); fx.punch(st, 50, 46, 1.08); buzz(X, ['Counted right. The post is climbing.', 'Grandpa commented: “What is this?”', 'Your dentist wants a selfie.', 'Grandpa shared it. By accident.', 'Grandpa commented: “HOW DO I TURN THIS OFF”']); end(X); }
    };
  }

  /* ================================================================ film strips: one frame for every wave. Join them, or undo some */
  function join(X) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 0, 100, 124, 2, true), Mv = K.view(X, 0, 0, 100, 124, 5, true), taps = 0, on = false, F = 7.2, x0 = 7, over = r.kind === 'over', A = r.a, B = r.c, id = 'gv' + (serial += 1);
    toy(X, function (n) { taps = n; fx.boom(st, 'spark', 50, 58, { n: 10 + n * 8, colors: [HOT, GOLD, '#ffffff'] }); });
    var strip = function (n, b, c, sign) { var s = D.rect(-0.6, 0, n * F + 1.2, 11, INK, 1.4), i; for (i = 0; i < n; i++) s += D.rect(i * F + 0.3, 2, F - 0.6, 7, c, 0.8) + K.txt((i + 0.5) * F, 7.1, sign + b, b > 9 ? 3.1 : 4, '#ffffff'); for (i = 0; i < n * 2; i++) s += D.rect(i * F / 2 + 0.9, 0.5, 1.5, 0.9, '#ffe2ad', 0.2) + D.rect(i * F / 2 + 0.9, 9.6, 1.5, 0.9, '#ffe2ad', 0.2); return s; };
    Mv.set('<g class="sa" ' + move(0.9) + '>' + strip(A, r.b, TEAL, '×') + '</g><g class="sb" ' + move(0.9) + '>' + strip(B, r.b, over ? '#e2502f' : '#d9258f', over ? '÷' : '×') + '</g>'); var sa = Mv.sprite.el.querySelector('.sa'), sb = Mv.sprite.el.querySelector('.sb');
    var home = function () { on = false; put(sa, x0, 31); put(sb, x0, 48.5); sb.style.opacity = 1; }, gone = function () { sa.style.opacity = X.started() ? 1 : 0; sb.style.opacity = X.started() ? 1 : 0; };
    var go = function () { on = true; put(sa, x0, 60.5); put(sb, over ? x0 + (A - B) * F : x0 + A * F, over ? 57 : 60.5); X.sk.after(950, function () { sound(over ? 'chop' : 'ding'); if (over) fx.boom(st, 'smoke', x0 + (A - B / 2) * F, 65, { n: 14, size: 0.7 }); }); };
    var bump = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 12) { sound('no'); return; } d.n = v; d.moved = true; home(); sound('tick'); }; };
    X.key('less', '− 1 wave', 18, 30, false, 'One wave shorter', bump(-1), 4.6, 110.5, 12.5); X.key('more', '+ 1 wave', 82, 30, false, 'One wave longer', bump(1), 4.6, 110.5, 12.5);
    var bk = X.key('base', '', 50, 30, true, 'Change the big number', function () { d.b = d.b === r.b ? r.alt : r.b; d.moved = true; home(); sound('pop'); }, 4.6, 110.5, 12.5);
    K.touch(st, { x: 2, y: 78, w: 96, h: 20, z: 9, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [Math.min(95, Math.max(x0 + 1, x0 + d.n * F)), 86.4]; }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(12, Math.round((x - x0) / F))); }, set: function (v) { d.n = v; d.moved = true; home(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    home();
    return {
      draw: function () {
        var s = views(X), ok = X.won(), k; gone(); if (!X.started()) { V.set(s + post(X, taps)); return; }
        s += glass(0.7) + K.txt(x0, 29.8, sup(r.b, A, 5), 5, TEAL, 'start') + D.text(x0 + 10, 29.8, A === 1 ? 'one wave' : A + ' waves', 4.2, INK, 'start', '#ffffff') + K.txt(x0, 47.4, sup((over ? '÷ ' : '× ') + r.b, B, 5), 5, over ? '#c43d1f' : '#b01a72', 'start') + D.text(x0 + 15, 47.4, over ? 'undo ' + B + (B === 1 ? ' wave' : ' waves') : B === 1 ? 'one more wave' : B + ' more waves', 4.2, INK, 'start', '#ffffff');
        if (!on) { put(sa, x0, 31); put(sb, x0, 48.5); }
        s += D.rect(x0 - 1.4, 80.4, 12 * F + 2.8, 12, 'rgba(43,20,36,.12)', 1.8, 'stroke="' + INK + '" stroke-width=".4" stroke-dasharray="1.6 1.2"') + '<g transform="translate(' + x0 + ' 81)">' + (d.n ? strip(d.n, d.b, HOT, '×') : '') + '</g>';
        s += D.text(x0, 78.4, 'your strip: ', 4.6, INK, 'start', '#ffffff') + K.txt(x0 + 28, 78.6, d.moved ? sup(d.b, d.n, 6.4) : '?', 6.4, HOT, 'start');
        if (on || ok) for (k = 0; k <= (over ? A - B : A + B) && k <= 12; k += over ? A - B : A + B) s += D.line(x0 + k * F, 59, x0 + k * F, 95, TEAL, 0.7, 'stroke-dasharray="1.4 1.2"');
        V.set(s); bk.set({ html: K.tile('base ' + d.b, true, 5), w: 30, h: 12.5 });
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || on) return null; return d.b !== r.b ? [51, 116] : d.n === r.ans[1] ? null : d.n < r.ans[1] ? [84, 116] : [20, 116]; },
      miss: function () { go(); fx.shake(st, 0.6); X.say(d.b !== r.b ? 'Every frame still says ' + 'times ' + r.b + '. The base stays.' : d.n > r.ans[1] ? 'Your strip is longer than ' + (over ? 'what is left.' : 'all the waves together.') : 'Some waves do not fit on your strip.'); X.later(5600, function () { home(); X.say(X.askFor()); }); },
      win: function () { go(); X.sk.after(1000, function () { fx.boom(st, 'confetti', x0 + r.ans[1] * F, 80, { n: 46, colors: [HOT, GOLD, TEAL, '#ffffff'] }); }); buzz(X, over ? ['Undone waves are gone. The rest stays.', 'Undone waves are gone. The rest stays.', 'Good cut. Shorter is funnier.', 'One frame left. The shortest movie ever.', 'Good cut. Shorter is funnier.'] : ['Frame by frame, it fits.', 'Frame by frame, it fits.', 'One extra frame. Somebody blinked in it.', 'Frame by frame, it fits.', 'The full movie. Grandpa fell asleep.']); end(X); }
    };
  }

  /* ================================================================ rewind: every step back divides, past the first post and on into the screen */
  function back(X) {
    var r = X.r, st = X.stage, d = X.d, b = r.b, V = K.view(X, 0, 0, 100, 124, 2, true), taps = 0, dir = 0, step = 0;
    toy(X, function (n) { taps = n; fx.boom(st, 'spark', 50, 58, { n: 10 + n * 8, colors: [HOT, GOLD, '#ffffff'] }); });
    var go = function (dv) { return function () { var k = d.k + dv; if (d.z || k > r.hi || k < r.lo) { if (d.z) { d.z = 0; sound('tick'); return; } sound('no'); return; } d.k = k; d.moved = true; dir = dv; step += 1; sound(dv < 0 ? 'tick' : 'pop'); }; };
    X.key('rew', '◀◀<br><span style="font-size:.74em">÷ ' + b + '</span>', 15, 24, true, 'Rewind one wave: divide by ' + b, go(-1), 5.2, 111, 14); X.key('fwd', '▶▶<br><span style="font-size:.74em">× ' + b + '</span>', 41, 24, false, 'Play one wave: times ' + b, go(1), 5.2, 111, 14);
    X.key('sign', '+ / −', 66, 21, false, 'Change the sign', function () { d.s = -d.s; d.z = 0; d.moved = true; dir = 0; sound('pop'); }, 5, 111, 14); X.key('del', 'Delete<br><span style="font-size:.74em">0</span>', 88.5, 20, false, 'Delete the post: 0', function () { d.z = d.z ? 0 : 1; d.moved = true; dir = 0; sound('chop'); }, 4.4, 111, 14);
    K.touch(st, { x: 3, y: 26, w: 94, h: 60, z: 8, on: function () { return X.started() && !X.won(); }, scrub: { x: ['rew', 'fwd'] }, per: 13 });
    var grid = function (n) { var c = n === 1 ? 1 : Math.ceil(Math.sqrt(n * 1.5)); if (n === b * b) c = b; if (n === b) c = b; if (b === 10 && n === 100) c = 10; return [c, Math.ceil(n / c)]; };
    return {
      draw: function () {
        var s = views(X), n = Math.pow(b, Math.abs(d.k)), g, i, w, z, x, y, q, ghost = d.s < 0, kf = 'gvz' + (step % 2), help = X.teach >= 1 || X.help || X.won(), lab; if (!X.started()) { V.set(s + post(X, taps)); return; }
        s += glass(0.7) + '<style>@keyframes ' + kf + '{from{transform:scale(' + (dir < 0 ? 0.45 : 1.9) + ');opacity:.2}}</style><g style="transform-box:view-box;transform-origin:50px 56px;' + (dir ? 'animation:' + kf + ' .6s cubic-bezier(.2,.8,.3,1)' : '') + '">';
        if (d.z) s += D.rect(35, 30, 30, 48, INK, 5) + D.rect(38, 34, 24, 40, '#f1e4e8', 2.4) + K.txt(50, 50, '404', 8, '#b08a9a') + K.txt(50, 58, 'post not', 4.2, '#8a5a6c') + K.txt(50, 63, 'found', 4.2, '#8a5a6c');
        else if (d.k >= 0) { g = grid(n); w = Math.min(28, 88 / g[0] * 0.8, 50 / g[1] / 1.62 * 0.86); z = [Math.min(88 / g[0], w * 1.7), Math.min(51 / g[1], w * 2.1)]; for (i = 0; i < n; i++) { x = 50 + (i % g[0] + 0.5 - g[0] / 2) * z[0]; y = 55 + (Math.floor(i / g[0]) + 0.5 - g[1] / 2) * z[1]; s += ghost ? D.rect(x - w / 2, y - w * 0.81, w, w * 1.62, 'none', w * 0.17, 'stroke="#8a5a6c" stroke-width=".5" stroke-dasharray="1.2 .9"') + (w > 5 ? D.pic('👻', x, y, w * 0.8) : '') : phone(x, y, w, HOT, X.pick()); } }
        else { g = b === 10 ? [Math.pow(10, Math.floor(-d.k / 2)), Math.pow(10, Math.ceil(-d.k / 2))] : [Math.pow(b, Math.floor(-d.k / 2)), Math.pow(b, Math.ceil(-d.k / 2))]; q = [30, 48]; s += D.rect(50 - q[0] / 2 - 2.6, 31 - 2.600, q[0] + 5.2, q[1] + 5.2, INK, 5) + D.rect(50 - q[0] / 2, 31, q[0], q[1], '#ffe4ec', 1); for (i = 1; i < g[0]; i++) s += D.line(50 - q[0] / 2 + i * q[0] / g[0], 31, 50 - q[0] / 2 + i * q[0] / g[0], 31 + q[1], '#d58aa2', Math.min(0.5, 3 / g[0])); for (i = 1; i < g[1]; i++) s += D.line(50 - q[0] / 2, 31 + i * q[1] / g[1], 50 + q[0] / 2, 31 + i * q[1] / g[1], '#d58aa2', Math.min(0.5, 3 / g[1])); s += D.rect(50 - q[0] / 2, 31, q[0] / g[0], q[1] / g[1], ghost ? 'none' : HOT, 0.4, ghost ? 'stroke="#8a5a6c" stroke-width=".7" stroke-dasharray="1.2 .9"' : ''); s += D.text(71, 35 + q[1] / g[1] / 2, '1 of ' + n, 4.8, HOT, 'start', '#ffffff') + D.text(71, 40.5 + q[1] / g[1] / 2, 'parts', 4.4, INK, 'start', '#ffffff'); }
        s += '</g>' + goal(b, r.e);
        // the timeline: one frame for every wave, the first post in the middle
        z = Math.min(12, 90 / (r.hi - r.lo + 1)); for (i = r.lo; i <= r.hi; i++) { x = 50 + (i - (r.hi + r.lo) / 2) * z; q = i === d.k && !d.z; lab = X.teach >= 2 || X.help || X.won() || (help && i > 0); s += D.rect(x - z / 2 + 0.4, 87, z - 0.8, 10, q ? HOT : '#ffffff', 1.6, 'stroke="' + (i ? '#d9a5b5' : INK) + '" stroke-width="' + (i ? 0.5 : 0.9) + '"') + K.txt(x - 0.4, 93.8, lab ? sup(b, i, 5) : i ? '' : '•', 5, q ? '#ffffff' : INK); }
        q = d.z ? '0' : (ghost ? '−' : '') + (d.k >= 0 ? big(n) : ''); s += D.rect(25, 79.6, 50, 6.6, INK, 3.3) + (d.z || d.k >= 0 ? K.txt(50, 84.6, q + (d.z ? ' phones' : n === 1 && !ghost ? ' phone' : ' phones'), 4.8, '#ffffff') : K.txt(50, 84.6, (ghost ? '−' : '') + '1/' + n + ' of a screen', 4.8, '#ffffff')); V.set(s);
      },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.z ? [90, 117] : d.s < 0 ? [67, 117] : d.k > r.e ? [17, 117] : d.k < r.e ? [43, 117] : null; },
      miss: function () { fx.shake(st, 0.8); X.say(d.z ? 'Deleted? Rewind to the start: one phone still has it.' : d.s < 0 ? num(-Math.pow(b, Math.abs(d.k))).slice(0, 5) + ' phones? Those are ghosts. Rewinding divides.' : d.k > r.e ? 'Not back far enough. Rewind more.' : 'Too far back.'); X.later(5600, function () { X.say(X.askFor()); }); },
      win: function () { fx.boom(st, 'firework', 50, 52, { size: 1, colors: [HOT, GOLD, '#ffffff'] }); fx.boom(st, 'ring', 50, 54, { colors: [HOT], size: 1.6 }); buzz(X, [r.e === 0 ? 'Before any sharing there is one: yours.' : 'So small, and still more than nothing.', 'So small, and still more than nothing.', 'You need glasses for that. But it is there.', 'Small, but not minus. No ghosts here.', 'The internet has never been this quiet.']); end(X); }
    };
  }
  var KIND = { grow: grow, half: grow, write: write, expr: expr, join: join, over: join, back: back };

  S.shell.add('govival', function (spec) {
    var times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
    var plain = function (t) { return t.map(function (x) { return Array.isArray(x) ? up(x[0], x[1]) : x; }).join(' '); }, val = function (r) { var p = Math.pow(r.b, r.e); return r.e < 0 ? '{1/' + Math.pow(r.b, -r.e) + '}' : String(p); };
    return K.build('govival', spec, {
      picks: ['🐦', '🌮', '🧦', '🪩', '🛹', '🦖'], pickKey: 'posts', pickLabel: 'Post this', lines: ['Pick what your post is about.', 'Post it. Tap 3 times.'], intro: 'Pick what your post is about. Then post it.', emoji: '💗', hostLabel: 'The one who posted it', done: 'Everybody has seen it. Everybody.', last: 'Last wave. No help this time.', askSize: 4.4, cheerAt: [50, 30],
      read: function (o, name) {
        var kind = ['grow', 'write', 'half', 'expr', 'join', 'over', 'back'].filter(function (k) { return o[k] != null; })[0], r = { kind: kind };
        if (!kind) fail('govival', name + ' needs one of grow, write, half, expr, join, over, back');
        if (kind === 'grow') { r.b = o.grow[0]; r.e = o.grow[1]; if (!whole(r.b, 2, 9) || !whole(r.e, 2, 6) || Math.pow(r.b, r.e) > 260) fail('govival', name + ': `grow` is [2 to 9, 2 to 6], at most 260 phones'); }
        if (kind === 'half') { r.b = 0.5; r.e = o.half; if (!whole(r.e, 2, 5)) fail('govival', name + ': `half` is 2 to 5'); }
        if (kind === 'write') { r.b = o.write[0]; r.e = o.write[1]; r.trap = o.trap || [r.e, r.b]; if (!whole(r.b, 2, 10) || !whole(r.e, 2, 6) || (r.trap[0] === r.b && r.trap[1] === r.e) || !whole(r.trap[0], 1, 10) || !whole(r.trap[1], 1, 9)) fail('govival', name + ': `write` is [2 to 10, 2 to 6] and `trap` another pair'); }
        if (kind === 'expr') {
          r.toks = o.expr.map(function (t, i) { return Array.isArray(t) ? { id: i, v: t[0], e: t[1] } : { id: i, v: t, e: 0 }; }); r.order = o.order; r.slip = o.slip; r.text = plain(o.expr);
          var run = function (list) { var t = JSON.parse(JSON.stringify(r.toks)); list.forEach(function (id) { var i = -1; t.forEach(function (x, k) { if (x.id === id) i = k; }); if (i < 0) fail('govival', name + ': no step ' + id); var x = t[i]; if (typeof x.v !== 'string') { x.v = Math.pow(x.v, x.e); x.e = 0; } else { var a = t[i - 1], b = t[i + 1]; t.splice(i - 1, 3, { id: b.e ? b.id : a.id, v: x.v === '+' ? a.v + b.v : x.v === '−' ? a.v - b.v : a.v * b.v, e: b.e || a.e || 0 }); } }); return t.length === 1 && !t[0].e ? t[0].v : null; };
          r.ans = run(o.order); r.trap = run(o.slip); if (r.ans == null || r.trap == null || r.ans === r.trap || r.ans !== o.is) fail('govival', name + ': `order` must give `is`, `slip` something else');
        }
        if (kind === 'join' || kind === 'over') { var q = o[kind]; r.b = q[0]; r.a = q[1]; r.c = q[2]; r.ans = [r.b, kind === 'join' ? r.a + r.c : r.a - r.c]; r.trap = o.trap; r.alt = kind === 'join' ? r.b * r.b : 1; if (!whole(r.ans[1], 1, 12) || !Array.isArray(o.trap) || (o.trap[0] === r.b && o.trap[1] === r.ans[1]) || !whole(o.trap[1], 0, 12) || (o.trap[0] !== r.b && o.trap[0] !== r.alt)) fail('govival', name + ': `' + kind + '` is [big number, waves, waves] and `trap` [big number, waves up to 12]'); }
        if (kind === 'back') { r.b = o.back[0]; r.e = o.back[1]; r.from = o.from == null ? 2 : o.from; r.trap = o.trap; r.hi = Math.max(r.from, -r.e, 2); r.lo = Math.min(r.e - 1, -2); if (!whole(r.b, 2, 10) || !whole(r.e, -4, 0) || Math.pow(r.b, r.hi) > 130 || (o.trap !== 0 && o.trap !== -Math.pow(r.b, -r.e))) fail('govival', name + ': `back` is [2 to 10, -4 to 0]; `trap` is 0 or minus the power'); }
        return r;
      },
      data: function (G) { var r = G.r; return { grow: { m: [] }, half: { m: [] }, write: { b: 1, e: 1 }, expr: { t: [], log: [], bad: false }, join: { n: 0, b: r.b }, over: { n: 0, b: r.b }, back: { k: r.from, s: 1, z: 0 } }[r.kind]; },
      say: function (G) { return { grow: 'Send the post out in waves. The small number counts the waves.', half: 'Keep half of what is lit, again and again.', write: 'Set the big number. Then set the small one.', expr: 'Tap the step to do next. The tiles melt together.', join: 'Pull your strip. Make it hold all the waves.', over: 'Pull your strip. Make it hold what is left.', back: 'Rewind the post. Each step back divides.' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return lift({ grow: 'Everyone tells ' + r.b + ' friends. How big is wave ' + r.e + '? Show ' + up(r.b, r.e) + '.', half: 'Low battery! Only ({1/2})' + up('', r.e) + ' of the screen stays lit.', write: 'This caption is way too long! Write it as a power.', expr: 'Views today: ' + r.text + '. How many?', join: 'There is room for one power only. Shorten ' + up(r.b, r.a) + ' × ' + (r.c === 1 ? r.b : up(r.b, r.c)) + '.', over: 'There is room for one power only. Shorten ' + up(r.b, r.a) + ' ÷ ' + (r.c === 1 ? r.b : up(r.b, r.c)) + '.', back: r.e ? 'Rewind right past the first phone, until you see ' + up(r.b, r.e) + '.' : 'Where did it all begin? Rewind until you see ' + up(r.b, r.e) + '.' }[r.kind]); },
      action: function (G) { return { grow: 'Post it', half: 'Post it', write: 'Post it', expr: 'Post the number', join: 'Join the waves', over: 'Undo the waves', back: 'Pause here' }[G.r.kind]; },
      win: function (G) { var r = G.r, m = Array(Math.max(1, r.e || 1) + 1).join(' × ' + r.b).slice(3); return { grow: up(r.b, r.e) + ' = ' + m + ' = ' + val(r) + '. Every wave multiplies by ' + r.b + '.', half: 'Half of a half of a half is {1/' + Math.pow(2, r.e || 1) + '} of the screen.', write: m + ' = ' + up(r.b, r.e) + '. The small number counts the ' + r.b + 's.', expr: r.text + ' = ' + r.ans + '. The power comes first.', join: r.ans && up(r.b, r.a) + ' × ' + (r.c === 1 ? r.b : up(r.b, r.c)) + ' = ' + up(r.b, r.ans[1]) + '. ' + r.a + (r.a === 1 ? ' wave' : ' waves') + ' and ' + r.c + ' more.', over: r.ans && up(r.b, r.a) + ' ÷ ' + (r.c === 1 ? r.b : up(r.b, r.c)) + ' = ' + up(r.b, r.ans[1]) + '. ' + r.c + ' of the ' + r.a + ' waves are undone.', back: up(r.b, r.e) + ' = ' + val(r) + '. Each step back divides by ' + r.b + '.' }[r.kind]; },
      why: function (G) { var r = G.r; return { grow: up(r.b, r.e) + ' is not ' + r.b + ' × ' + r.e + '. It is ' + r.e + ' waves, and each one multiplies by ' + r.b + '.', half: 'It is a half of a half of a half. It gets smaller each time.', write: 'The big number is what you multiply. The small one says how many times.', expr: 'The small number belongs only to the number it sits on. Do the power first.', join: 'Count the frames: ' + r.a + ' and ' + r.c + ' more. Add the exponents.', over: r.c + ' waves come off the ' + r.a + '. Subtract the exponents, do not divide them.', back: r.e === 0 ? 'Rewind to the start and one phone still has the post. So it is 1.' : 'A minus exponent steps back past 1: a small part of one phone.' }[r.kind]; },
      how: function (G) {
        var r = G.r; return { grow: ['You told ' + r.b + ' friends. Now everyone shares.', 'Each wave multiplies the phones.'], half: ['Keep half of what is lit.', 'Then half of that.'], write: ['Set the big number first.', 'The small one counts how many.'], expr: ['The pink tile is a power. Do that step first.', 'Then melt the rest together.'], join: ['Pull your strip: one frame for every wave.', 'Count the waves in both strips above.'], over: ['Pull your strip: one frame for every wave.', 'Leave out the undone ones.'], back: ['Press rewind. Each step divides by ' + r.b + '.', r.e === 0 ? 'Stop when one phone is left.' : 'Keep going past the first phone.'] }[r.kind];
      },
      lesson: function (G) {
        var r = G.r, p = Math.pow(r.b, Math.abs(r.e || 0));
        if (r.kind === 'grow') return ['You told ' + r.b + ' friends. That is wave 1.', 'Now everyone tells ' + r.b + '. So we multiply by ' + r.b + '.', { at: r.e - 1, say: r.e + ' waves: ' + Array(r.e + 1).join(' times ' + r.b).slice(7) + ' is ' + p + '.' }];
        if (r.kind === 'half') return ['Start with half of the screen.', 'Now take half of that half. It gets smaller.', { at: r.e - 1, say: r.e + ' halvings leave 1 of ' + Math.pow(2, r.e) + ' equal parts.' }];
        if (r.kind === 'write') return ['Which number is multiplied? ' + r.b + '. That is the big one.', 'How many times is it there? Count: ' + r.e + '.', 'So the small number is ' + r.e + '.'];
        if (r.kind === 'expr') { var q = r.toks.filter(function (t) { return t.e; })[0]; return ['The small ' + q.e + ' belongs only to the ' + q.v + '. Do that first: ' + Math.pow(q.v, q.e) + '.', r.toks.some(function (t) { return t.v === '×'; }) ? 'Next comes times.' : 'Then the rest is easy.', 'Plus and minus wait for the end. That makes ' + r.ans + '.']; }
        if (r.kind === 'join') return ['The first strip is ' + r.a + ' waves of times ' + r.b + '.', 'Then ' + r.c + (r.c === 1 ? ' more wave comes' : ' more waves come') + ' after it.', r.a + ' and ' + r.c + ' is ' + r.ans[1] + ' waves in all.'];
        if (r.kind === 'over') return ['The first strip is ' + r.a + ' waves of times ' + r.b + '.', 'Dividing undoes waves. ' + r.c + ' of them go away.', r.a + ' take away ' + r.c + ' leaves ' + r.ans[1] + '.'];
        return ['Every step back divides by ' + r.b + '.', { at: r.from, say: 'Back at the start there is 1 phone. That is the power 0.' }].concat(r.e < 0 ? [{ at: r.from - r.e, say: 'Keep going back: 1 part of ' + p + '. Small, but not minus.' }] : []);
      },
      steps: function (G, slip) {
        var r = G.r, out = G.gate ? [{ wait: 220 }] : [], v;
        if (r.kind === 'grow' || r.kind === 'half') return out.concat(times(slip ? 'me' : 'all', r.e - 1));
        if (r.kind === 'write') { v = slip ? r.trap : [r.b, r.e]; return out.concat(times('bUp', v[0] - 1), times('eUp', v[1] - 1)); }
        if (r.kind === 'expr') return out.concat((slip ? r.slip : r.order).map(function (id) { return { tap: 'k' + id }; }));
        if (r.kind === 'join' || r.kind === 'over') { v = slip ? r.trap : r.ans; return out.concat(v[0] !== r.b ? [{ tap: 'base' }] : [], times('more', v[1])); }
        return out.concat(slip ? (r.trap === 0 ? [{ tap: 'del' }] : times(-r.e > r.from ? 'fwd' : 'rew', Math.abs(-r.e - r.from)).concat([{ tap: 'sign' }])) : times('rew', r.from - r.e));
      },
      check: function (r, d) { return r.kind === 'grow' || r.kind === 'half' ? d.m.length === r.e - 1 && d.m.indexOf('+') < 0 : r.kind === 'write' ? d.b === r.b && d.e === r.e : r.kind === 'expr' ? d.t.length === 1 && !d.t[0].e && d.t[0].v === r.ans : r.kind === 'back' ? !d.z && d.s > 0 && d.k === r.e : d.b === r.b && d.n === r.ans[1]; },
      trap: function (r, d) { return r.kind === 'grow' || r.kind === 'half' ? d.m.length === r.e - 1 && d.m.indexOf('x') < 0 : r.kind === 'write' ? d.b === r.trap[0] && d.e === r.trap[1] : r.kind === 'expr' ? d.t.length === 1 && !d.t[0].e && d.t[0].v === r.trap : r.kind === 'back' ? (r.trap === 0 ? !!d.z : !d.z && d.s < 0 && d.k === -r.e) : d.b === r.trap[0] && d.n === r.trap[1]; },
      ready: function (r, d) { return r.kind === 'expr' ? d.t.length === 1 && !d.t[0].e : d.moved; },
      scene: function (X) { return KIND[X.r.kind](X); }
    });
  });
})();
