/* Sidekick game shell: aislenine. Aisle Nine, a supermarket after closing time (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Two clerks in socks on a fresh waxed floor. x is one sock slide: how far it goes nobody knows before the lights go out. 1 is one plain step.
   Bev does every move on the note, one by one. Otis wants to get to the very same spot in one go. If his short way is worth the same, they high-five on
   every floor, slippery or not. If not, he hugs a tower of cans.
     route: '4x + 3 − x + 2'       combine like terms. Pull the hook of the bungee so many slides ahead (or back), then walk the boots so many steps.
                                   The slip: the signs stay where they are and only the terms are sorted, so 4x + x − 3 + 2. The shell makes it itself.
     drum: '5 − 2(x + 3)'          expand. The plain number is walked in boots. Every turn of the print drum stamps ALL moves of the brackets, and rolling back
                                   stamps them backward. Then a mop wipes out steps that undo each other. The slip: 5 − 2 = 3 turns forward. The shell makes it itself.
     fix: true                     Otis already tried the slip and it did not work. The child repairs his way. Good for one round in the middle.
   Any letter works. Write 3/2x, 3/4x, 2/3x or 2.5x. Limits: route slides −12 to 12 (halves, thirds, quarters, .5 and .25), plain steps are whole numbers
   from −20 to 20. drum: whole numbers, at most 12 turns, 18 slides and 28 steps on a side, a front number up to 20.
     x: [2, 4]                     how many steps one slide is worth on the two floors (whole numbers from 1 to 9; even with halves, 4 and 8 with quarters, 3 and 6
                                   with thirds: left out, the shell picks them)
   Round keys: route or drum, x, fix; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), towers (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var T = K.look('aislenine', { sound: 'pluck|-2', fx: 'whoosh', sleek: { bg: ['#0c2b33', '#17555a'], acc: '#ffcf4a', acc2: '#ff7a59', pattern: 'none', crew: { style: 'bun', gear: 'glasses', skin: '#e2ab82', hair: '#cfd3da', top: '#2aa17e' } }, art: function (p) {
    var y = p.top + 57, T0 = p.T, s = '', i, j, g = P.grad(['#0b2830', '#12424a']), f = P.grad(['#2f8d86', '#1d6a6b', '#0f3f46']), goods = ['#e4574a', '#f2a541', '#58b98a', '#4d9bd1', '#b77bd6', '#f1e3c4', '#e87fa8', '#8fc94f'];
    s += g.def + f.def + D.rect(0, 0, 100, y, g.url); for (i = 0; i < 4; i++) s += D.rect(6 + i * 25, 1.2, 14, 1.5, '#f4fff9', 0.7) + D.poly([[6 + i * 25, 2.700], [20 + i * 25, 2.700], [30 + i * 25, y], [-4 + i * 25, y]], '#d8fff2', 'opacity=".045"');
    for (j = 0; j < 4; j++) { var sy = p.top + 12 + j * 15; for (i = 0; i < 100;) { var w = 2.4 + p.rnd() * 3.6, h = 5 + p.rnd() * 5.6, c = goods[Math.floor(p.rnd() * 8)], k = p.rnd(); if (p.rnd() > 0.1) s += k < 0.3 ? D.rect(i, sy - h * 0.8, w - 0.4, h * 0.8, c, 0.9) + D.rect(i, sy - h * 0.55, w - 0.4, h * 0.28, '#f7f2e4', 0, 'opacity=".75"') : k < 0.55 ? D.path('M' + i + ' ' + sy + 'v' + (-h * 0.7) + 'q0 -1 .8 -1.200v-1.600h1.200v1.600q.8 .2 .8 1.200v' + h * 0.7 + 'z', c) + D.rect(i + 0.5, sy - h - 1.4, 1.8, 0.8, '#f7f2e4', 0.3) : D.rect(i, sy - h, w - 0.4, h, c, 0.4) + D.circ(i + w / 2 - 0.2, sy - h * 0.55, Math.min(w, h) * 0.27, '#f7f2e4', 'opacity=".7"'); i += w; } s += D.rect(0, sy, 100, 1.3, '#cfe3e0') + D.rect(0, sy + 1.3, 100, 1.5, '#0a2329', 0, 'opacity=".8"'); for (i = 4; i < 100; i += 12) s += D.rect(i, sy - 0.1, 5, 1.6, '#ffcf4a', 0.3); }
    s += D.rect(0, 0, 100, y, 'rgba(8,30,38,.52)') + D.rect(0, y, 100, T0 - y, f.url); for (i = 0; i < 4; i++) s += D.poly([[8 + i * 25, y], [18 + i * 25, y], [22 + i * 25, T0], [2 + i * 25, T0]], '#e6fff7', 'opacity=".07"');
    return s + D.rect(0, y, 100, 0.9, '#bfeee2', 0, 'opacity=".55"');
  } });
  var MID = 50, WAX = 58.5, TILE = 79.5, MINUS = '−';
  var r2 = function (v) { return Math.round(v * 100) / 100; }, abs = Math.abs, sg = function (v) { return v < 0 ? -1 : 1; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---- the algebra: a term is { s: 1 or -1, c: how many, v: the letter or '' } */
  var sn = function (v) { return Math.round(v * 12) / 12; }, den = function (c) { for (var i = 1; i < 12; i++) if (abs(c * i - Math.round(c * i)) < 0.01) return i; return 12; };
  var parse = function (t) { var out = [], m, re = /^\s*([+−-])?\s*(?:(\d+(?:\.\d+)?)(?:\/(\d+))?)?\s*([a-z])?/, s = String(t); while (s.trim()) { m = re.exec(s); if (!m || !(m[2] || m[4])) return null; out.push({ s: /[−-]/.test(m[1] || '') ? -1 : 1, c: m[2] ? sn(+m[2] / (+m[3] || 1)) : 1, v: m[4] || '', d: /\./.test(m[2] || '') }); s = s.slice(m[0].length); } return out; };
  var tally = function (ts) { var a = 0, b = 0; ts.forEach(function (t) { if (t.v) a += t.s * t.c; else b += t.s * t.c; }); return [sn(a), sn(b)]; };
  // the slip: the terms are sorted, but every sign stays on its place
  var stuck = function (ts) { var first = !!ts[0].v, q = ts.filter(function (t) { return !!t.v === first; }).concat(ts.filter(function (t) { return !!t.v !== first; })); return tally(q.map(function (t, i) { return { s: ts[i].s, c: t.c, v: t.v }; })); };
  var num = function (c, dec) { var n = den(c); return n > 1 ? dec ? String(Math.round(c * 100) / 100) : '{' + Math.round(c * n) + '/' + n + '}' : String(Math.round(c)); }, word = function (t, i) { return (i ? (t.s < 0 ? ' ' + MINUS + ' ' : ' + ') : t.s < 0 ? MINUS : '') + (t.v ? (t.c === 1 ? '' : num(t.c, t.d)) + t.v : num(t.c, t.d)); };
  var short = function (a, b, v, dec) { var l = []; if (a) l.push({ s: sg(a), c: abs(a), v: v, d: dec }); if (b || !a) l.push({ s: sg(b), c: abs(b), v: '' }); return l; }, say = function (l) { return l.map(word).join(''); };
  // an expression as a picture, from x to the right. Returns { svg, w, box: [[x, w] of every term] }
  var wide = function (t, i, z) { var n = t.c % 1 && !t.d ? z * 0.72 : t.v && t.c === 1 ? 0 : num(t.c, t.d).length * z * (t.c % 1 ? 0.52 : 0.6); return { sign: i ? z * 1.25 : t.s < 0 ? z * 0.7 : 0, n: n, v: t.v ? z * (/[mw]/.test(t.v) ? 0.95 : 0.58) : 0 }; };
  var ink = function (l, x, y, z, col, signCol) { var s = '', box = [], x0 = x; l.forEach(function (t, i) { var w = wide(t, i, z), a = x; if (w.sign) s += K.txt(x + w.sign / 2, y, t.s < 0 ? MINUS : '+', z, signCol ? signCol(t, i) : col); x += w.sign; if (w.n) s += t.c % 1 && !t.d ? D.frac(x + w.n / 2, y - z * 0.36, Math.round(t.c * den(t.c)), den(t.c), z * 0.62, col) : K.txt(x + w.n / 2, y, num(t.c, t.d), z, col); x += w.n; if (w.v) s += '<g font-style="italic">' + K.txt(x + w.v / 2, y, t.v, z, col) + '</g>'; x += w.v; box.push([a, x - a]); }); return { svg: s, w: x - x0, box: box }; };
  var inkW = function (l, z) { return l.reduce(function (k, t, i) { var w = wide(t, i, z); return k + w.sign + w.n + w.v; }, 0); };

  // where Otis starts: at the marks, or on the slip he already tried (fix)
  var from = function (r) { return r.job === 'route' ? { a: r.fix ? r.ta : 0, b: r.fix ? r.tb : 0 } : { loose: 0, turns: r.fix ? r.slip : 0, mop: 0 }; }, wipes = function (n) { return n > 4 ? Math.ceil(n / 3) : 1; };
  /* ---- the two clerks. Feet on 0, 0, about 18 tall, looking to the right. pose: stand, slide, walk, yay, ouch */
  var LOOK = { bev: { skin: '#e2ab82', shirt: '#f6ead2', apron: '#2aa17e', legs: '#2c4770', sock: '#ff8fb3', band: '#ffffff' }, otis: { skin: '#8d5a3b', shirt: '#dfe9f7', apron: '#ff7a59', legs: '#3a3150', sock: '#ffcf4a', band: '#e4483a' } };
  var clerk = function (who, pose, step) {
    var L = LOOK[who], s = '', slide = pose === 'slide', yay = pose === 'yay', ouch = pose === 'ouch', a = pose === 'walk' ? (step % 2 ? 2.3 : -0.4) : slide ? 3 : 1.3, b = pose === 'walk' ? (step % 2 ? -1.8 : 1) : slide ? 0.4 : -1.3, hip = ouch ? -2.4 : slide ? -5.6 : -6.6;
    var leg = function (x, up) { var y = -0.7 - (up || 0), kx = ouch ? 3.6 : x * 0.6; return D.path('M0 ' + hip + 'Q' + kx + ' ' + r2(hip * 0.5) + ' ' + (ouch ? 6 + x : x) + ' ' + y, 'none', 'stroke="' + L.legs + '" stroke-width="2.100"') + D.path('M' + (ouch ? 5 + x : x * 0.92) + ' ' + (y - 1.3) + 'L' + (ouch ? 6 + x : x) + ' ' + y + 'h1.700', 'none', 'stroke="' + L.sock + '" stroke-width="1.900"') + D.line((ouch ? 5.4 + x : x * 0.96) - 0.7, y - 0.9, (ouch ? 5.4 + x : x * 0.96) + 0.7, y - 0.7, '#ffffff', 0.4); };
    s += D.oval(ouch ? 3 : 0.6, 0.35, ouch ? 7 : 4.4, 0.9, 'rgba(4,20,26,.38)') + leg(b, pose === 'walk' && step % 2 ? 0.6 : 0) + leg(a, pose === 'walk' && !(step % 2) ? 0.6 : 0);
    var arm = function (x1, y1, x2, y2) { return D.path('M0 -11.200Q' + x1 + ' ' + y1 + ' ' + x2 + ' ' + y2, 'none', 'stroke="' + L.shirt + '" stroke-width="1.700"') + D.circ(x2, y2, 0.95, L.skin); };
    var top = (slide ? arm(-3.4, -12.4, -5.2, -14) : yay ? arm(-2.6, -12, -3.4, -17.4) : ouch ? arm(-2.6, -9, -3.4, -6) : arm(-2.6, -9.4, -1.9, -7)) + D.path('M-2.100 -12q2.100 -1 4.200 0l.6 5.600q-2.700 1 -5.400 0z', L.shirt) + D.path('M-1.500 -10.800h3.200l.7 4.900q-2.400 .8 -4.600 0z', L.apron) + D.rect(-0.2, -9.6, 1.5, 0.9, '#ffffff', 0.2)
      + (slide ? arm(3.6, -12.6, 5.6, -11.6) : yay ? arm(3, -12.6, 4.4, -16.8) : ouch ? arm(3, -9, 4, -6.4) : arm(2.4, -9.6, 2.6, -7.2));
    var h = D.circ(0.3, -14.9, 2.5, L.skin), eye = ouch ? D.path('M.5 -15.600l1 1M1.500 -15.600l-1 1', 'none', 'stroke="#17131a" stroke-width=".4"') : D.oval(1.1, -15.1, 0.32, slide ? 0.55 : 0.42, '#17131a') + D.oval(2.1, -15.1, 0.3, slide ? 0.55 : 0.42, '#17131a');
    if (who === 'bev') h = D.circ(-0.7, -18.3, 1.35, '#cfd3da') + h + D.path('M-2.400 -14.600q-.5 -3.600 2.700 -3.500 2 0 2.500 1.700 -2.300 -.8 -3.600 .2 -.4 1.200 -1.600 1.600z', '#e4e7ec') + eye + D.circ(1, -15.1, 0.85, 'none', 'stroke="#c0392b" stroke-width=".28"') + D.circ(2.4, -15.1, 0.6, 'none', 'stroke="#c0392b" stroke-width=".28"');
    else h = D.path('M-2.600 -13q-1.200 -5.800 2.900 -5.900 3.700 0 2.900 3.300l-1.300 -.9 -2.200 .4 -.8 1.600z', '#201a22') + [-2.7, -2, -1.2].map(function (x, i) { return D.line(x, -16, x - 0.7 + (slide ? -1.5 : 0), -12.4 + i * 0.3, '#201a22', 1); }).join('') + h + D.path('M-2.200 -15.900q2.300 -2.600 4.900 -.3l.1 .8q-2.500 -1.400 -5 .3z', '#201a22') + D.path('M-2.200 -16.400q2.400 -1.200 5 .1', 'none', 'stroke="' + L.band + '" stroke-width=".8"') + eye;
    h += yay || slide ? D.path('M.7 -13.900q1.100 .5 2 -.1 -.2 1.500 -1 1.500t-1 -1.400z', '#6e2a26') : ouch ? D.oval(1.4, -13.4, 0.5, 0.4, '#6e2a26') : D.path('M.9 -13.500q.8 .4 1.500 -.1', 'none', 'stroke="#6e2a26" stroke-width=".35"');
    return s + '<g transform="' + (ouch ? 'translate(0 4.200) rotate(-8)' : slide ? 'translate(-.4 1) rotate(-14 0 -6)' : '') + '">' + top + h + '</g>';
  };
  var foot = function (x, y, d, c, k) { k = k || 1; return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(d * k) + ' ' + r2(k) + ')">' + D.path('M-1.500 -.7q1.400 -.9 2.700 -.4 .9 .5 .5 1.200 -.6 .8 -1.700 .7t-1.500 -.1q-.9 -.6 0 -1.400z', c) + D.circ(-2, 0, 0.75, c) + '</g>'; };
  var streak = function (x1, x2, y, c) { var d = sg(x2 - x1), a = x1 + d * 0.5, b = x2 - d * 0.4; return D.line(a, y - 1.1, b - d * 1.6, y - 1.1, c, 0.9) + D.line(a, y + 1.1, b - d * 1.6, y + 1.1, c, 0.9) + D.poly([[b, y], [b - d * 2.4, y - 2.5], [b - d * 2.4, y + 2.5]], c); };
  var FACE = ['bev', 'otis', 'mop', 'melon', 'both'];   // who is Employee of the Month after each round
  // the picture for the wall: only the head and shoulders of a clerk
  var bust = function (who, x, y, z) { var L = LOOK[who], h = who === 'bev' ? D.circ(-0.5, -3.4, 1.2, '#cfd3da') + D.circ(0, 0, 2.3, L.skin) + D.path('M-2.400 -.1q-.3 -2.700 2.400 -2.700t2.400 2.700q-1.200 -1.400 -2.400 -1.400t-2.400 1.400z', '#e4e7ec') + D.path('M-1.700 .2h1.300M.4 .2h1.300', 'none', 'stroke="#c0392b" stroke-width=".9"') : D.path('M-2.900 2q-.8 -5.200 2.900 -5.200t2.900 5.200z', '#201a22') + D.circ(0, 0, 2.2, L.skin) + D.path('M-2.300 -.7q2.300 -1.900 4.600 0l-.3 -1.300q-2 -1.200 -4 0z', L.band) + D.circ(-0.8, 0.1, 0.3, '#17131a') + D.circ(0.8, 0.1, 0.3, '#17131a'); return P.at(x, y, z, D.path('M-3.100 4.600q.3 -2.600 3.100 -2.600t3.100 2.600z', L.apron) + h + D.path('M-.7 1.100q.7 .7 1.400 0', 'none', 'stroke="#6e2a26" stroke-width=".35"')); };
  var portrait = function (n, x, y) { var k = FACE[n % 5]; return D.rect(x - 3.6, y - 3.6, 7.2, 7.2, '#e9b44c', 0.7) + D.rect(x - 2.9, y - 2.9, 5.8, 5.8, '#dff5ee', 0.3) + (k === 'bev' || k === 'otis' ? bust(k, x, y, 0.62) : k === 'both' ? bust('bev', x - 1.3, y + 0.6, 0.45) + bust('otis', x + 1.4, y + 0.6, 0.45) : D.pic(k === 'mop' ? '🧹' : '🍉', x, y, 5)); };

  S.shell.add('aislenine', function (spec) {
    return K.build('aislenine', spec, {
      picks: ['🥫', '🍉', '🧀', '🥚', '🍍', '🍅'], pickKey: 'towers', pickLabel: 'Stack these at the end of the aisle', lines: ['Pick what gets stacked tonight.', 'Stack it high. Tap 3 times.'], intro: 'Pick what gets stacked tonight. Then build the tower.', host: '🧦', hostLabel: 'Bev, the night manager', emoji: '🧦', done: 'Shift over. The mop got a raise.', last: 'Last note of the night. No help this time.', askSize: 4, cheerAt: [50, 40], height: 117,
      like: function (r) { return r.job; },
      read: function (o, name) {
        var no = function (t) { fail('aislenine', name + ' ' + t); }, r = { job: o.route ? 'route' : 'drum', x: o.x || null, fix: !!o.fix }, m, q;
        if (r.x && (!Array.isArray(r.x) || r.x.length !== 2 || r.x[0] === r.x[1] || r.x.some(function (v) { return v % 1 || v < 1 || v > 9; }))) no('needs `x`: two different whole numbers from 1 to 9');
        if (r.job === 'route') {
          r.t = parse(o.route); if (!r.t || r.t.length < 3 || r.t.length > 5) no('needs `route` with 3 to 5 terms, like "4x + 3 − x + 2"'); q = tally(r.t); r.a = q[0]; r.b = q[1]; q = stuck(r.t); r.ta = q[0]; r.tb = q[1]; r.dec = r.t.some(function (t) { return t.d; }); m = 1; r.t.forEach(function (t) { while (m < 12 && abs(t.c * m - Math.round(t.c * m)) > 0.01) m++; }); if (m > 6) no('has parts that are too small: use halves, thirds, quarters, .5 or .25'); r.u = 1 / m; r.x = r.x || (m === 1 || m === 2 ? [2, 4] : m === 4 ? [4, 8] : m === 3 ? [3, 6] : [m, m]); if (r.x.some(function (v) { return v % m; })) no('needs `x` values that ' + m + ' divides, because of the parts');
          if (r.a === r.ta && r.b === r.tb) no('has signs that end up the same way when they stay in place. Move the minus'); q = Math.max(abs(r.a), abs(r.ta)); r.rx = m > 2 && q <= 3 ? 3 : q <= 6 ? 6 : 12; r.rb = Math.max(abs(r.b), abs(r.tb)) <= 10 ? 10 : 20;
          if (q > 12 || [r.b, r.tb].some(function (v) { return abs(v) > 20 || v % 1; })) no('is out of reach: slides up to 12, whole steps up to 20');
        } else {
          m = /^\s*([−-]?\d+)\s*([+−-])\s*(\d*)\s*\(([^)]+)\)\s*$/.exec(String(o.drum || '')); if (!m) no('needs `route` or `drum`, like "5 − 2(x + 3)"'); r.k = +m[1].replace(MINUS, '-'); r.n = +(m[3] || 1); r.one = !m[3]; r.m = (m[2] === '+' ? 1 : -1) * r.n; r.t = parse(m[4]);
          q = r.t && tally(r.t); if (!r.t || r.t.length !== 2 || !q[0] || !q[1]) no('needs two moves in the brackets, one with a letter and one without'); r.p = q; r.slip = r.k + r.m; if (!r.k || !r.slip || r.slip === r.m || abs(r.slip) > 12 || abs(r.m) > 12) no('needs a front number and turns that stay between 1 and 12, also when they are joined'); r.x = r.x || [2, 4]; r.rx = Math.max(abs(r.slip), abs(r.m)) <= 6 ? 6 : 12; r.rb = abs(r.k) <= 10 ? 10 : 20;
          r.a = r.m * q[0]; r.b = r.k + r.m * q[1]; r.ta = r.slip * q[0]; r.tb = r.slip * q[1]; if ([r.a, r.ta].some(function (v) { return abs(v) > 18; }) || abs(r.k) > 20 || [r.m * q[1], r.tb, r.b].some(function (v) { return abs(v) > 28; }) || r.t.some(function (t) { return t.c % 1; })) no('is out of reach: whole numbers, 18 slides or 28 steps on a side'); r.ns = Math.min(3.05, 46 / Math.max(abs(r.k), abs(r.m * q[1]), abs(r.tb), abs(r.b)));
        }
        r.v = (r.t.filter(function (t) { return t.v; })[0] || {}).v; if (!r.v) no('needs a letter'); r.far = r.x.slice().sort(function (p, z) { var g = function (x) { return abs((r.a - r.ta) * x + r.b - r.tb); }; return g(z) - g(p); })[0]; return r;
      },
      data: function (G) { return from(G.r); },
      say: function (G) { if (G.r.fix) return G.r.job === 'route' ? 'Move the hook and the boots until his way fits.' : 'Roll the drum and walk the boots until it fits.'; return G.r.job === 'route' ? 'Hook all the slides, then walk all the steps.' : 'Walk the plain steps, then roll the drum for the brackets.'; },
      ask: function (G) { var r = G.r; if (r.fix) return r.job === 'route' ? 'Otis tried ' + say(short(r.ta, r.tb, r.v, r.dec)) + ' and met the cans. Fix his way.' : 'Otis rolled the drum ' + abs(r.slip) + (abs(r.slip) === 1 ? ' time' : ' times') + ' and met the cans. Fix the floor.'; return r.job === 'route' ? 'Bev does every move on the note. Get Otis there in one go.' : 'One drum turn prints all of the brackets. Print the whole note.'; },
      action: 'Lights out, go!',
      win: function (G) { var r = G.r; return (r.job === 'route' ? r.t.map(word).join('') : num2(r.k) + (r.m < 0 ? ' ' + MINUS + ' ' : ' + ') + (r.one ? '' : r.n) + '(' + say(r.t) + ')' + ' = ' + say([{ s: sg(r.k), c: abs(r.k), v: '' }].concat(r.t.map(function (t) { return { s: sg(r.m) * t.s, c: r.n * t.c, v: t.v }; })))) + ' = ' + say(short(r.a, r.b, r.v, r.dec)) + '. Same spot on every floor.'; },
      why: function (G) { var r = G.r; return r.job === 'route' ? 'The signs stayed put while the moves traded places. A sign always goes with the move after it.' : abs(r.k) + ' is plain steps. Only the ' + (r.one ? 'sign' : r.n) + ' at the brackets turns the drum.'; },
      tell: function (G, d) {
        var r = G.r; if (r.job === 'route') { if (d.a === r.ta && d.b === r.tb) return null; if (d.a === r.a) return 'The slides fit. Now check the plain steps, each with the sign in front of it.'; if (d.b === r.b) return 'The steps fit. Now check the slides, each with the sign in front of it.'; return 'Take one kind at a time. First only the slides, each with its own sign.'; }
        if (d.loose === 0 && d.turns === r.slip) return null; if (d.turns === -r.m) return 'Look at the sign before the brackets. ' + MINUS + ' means the drum rolls back.'; if (d.turns === r.m) return 'The drum fits. The boots should walk ' + num2(r.k) + ' plain steps.'; return 'The drum turns ' + r.n + ' times, once for each copy of the brackets.';
      },
      how: function (G) { var r = G.r; return r.job === 'route' ? ['One ' + r.v + ' is one sock slide. A plain 1 is one step.', 'Pull the hook: all slides together, each with its sign.', { at: Math.round(abs(r.a - from(r).a) / r.u), say: 'Now walk the boots: all plain steps together.' }] : ['First the plain steps, in boots.', { at: abs(r.k), say: 'Now the drum. ' + (r.m < 0 ? 'Minus rolls it back.' : 'Plus rolls it ahead.') }, { at: abs(r.k) + abs(r.m - from(r).turns), say: pairs(r, { loose: r.k, turns: r.m }) ? 'A step ahead and a step back undo each other. Mop!' : 'Everything is on the floor.' }]; },
      lesson: function (G) {
        var r = G.r, pick = function (v) { return r.t.filter(function (t) { return !!t.v === v; }); }, line = function (v) { return pick(v).map(word).join(''); };
        if (r.job === 'route') return ['The sign in front belongs to the move. Move them together.', { at: 0, say: 'Slides: ' + line(true) + ' = ' + say(short(r.a, 0, r.v, r.dec).slice(0, 1)) + '.' }, { at: Math.round(abs(r.a - from(r).a) / r.u), say: 'Steps: ' + line(false) + ' = ' + num2(r.b) + '.' }];
        return [abs(r.k) + ' does not touch the brackets. Just ' + abs(r.k) + (abs(r.k) === 1 ? ' step' : ' steps') + (r.k < 0 ? ' back.' : '.'), { at: abs(r.k), say: (r.one ? 'A lone ' + (r.m < 0 ? MINUS : '+') + ' means 1 turn' : r.n + ' turns') + (r.m < 0 ? ' back' : '') + ': ' + say(short(r.m * r.p[0], 0, r.v).slice(0, 1)) + ' and ' + num2(r.m * r.p[1]) + '.' }, { at: abs(r.k) + abs(r.m - from(r).turns), say: num2(r.k) + (r.m * r.p[1] < 0 ? ' ' + MINUS + ' ' : ' + ') + abs(r.m * r.p[1]) + ' = ' + num2(r.b) + ' steps.' }];
      },
      steps: function (G, slip) {
        var r = G.r, f = from(r), out = [], n, go = function (n, dn, up) { if (n) out.push({ tap: n > 0 ? up : dn, times: abs(n) }); };
        if (slip && r.fix) return r.job === 'route' ? [{ tap: 'bootR' }, { tap: 'bootL' }] : [{ tap: 'drumR' }, { tap: 'drumL' }];
        if (r.job === 'route') { go(Math.round(((slip ? r.ta : r.a) - f.a) / r.u), 'hookL', 'hookR'); go((slip ? r.tb : r.b) - f.b, 'bootL', 'bootR'); if (!out.length) out.push({ tap: 'hookR' }, { tap: 'hookL' }); return out; }
        if (!slip) go(r.k, 'bootL', 'bootR'); go((slip ? r.slip : r.m) - f.turns, 'drumL', 'drumR'); if (!slip) { n = pairs(r, { loose: r.k, turns: r.m }); go(Math.ceil(n / wipes(n)), 'mop', 'mop'); } return out;
      },
      check: function (r, d) { return r.job === 'route' ? d.a === r.a && d.b === r.b : d.loose === r.k && d.turns === r.m && d.mop === pairs(r, d); },
      trap: function (r, d) { return r.job === 'route' ? d.a === r.ta && d.b === r.tb : d.loose === 0 && d.turns === r.slip; },
      ready: function (r, d) { return r.job === 'route' ? d.moved && !!(d.a || d.b) : !!d.turns && d.mop === pairs(r, d) && (!r.fix || !!d.moved); },
      scene: scene
    });
  });
  function num2(v, dec) { return (v < 0 ? MINUS : '') + num(abs(v), dec); }
  function pairs(r, d) { var q = d.turns * r.p[1]; return d.loose * q < 0 ? Math.min(abs(d.loose), abs(q)) : 0; }

  function scene(X) {
    var r = X.r, d = X.d, st = X.stage, route = r.job === 'route', NX = route ? 43.2 / r.rx : 0, NS = 40.5 / r.rb, TX = route ? 0 : 38.4 / r.rx, BIT = route ? { 1: '', 2: '½', 3: '⅓', 4: '¼', 6: '⅙' }[Math.round(1 / r.u)] || '' : '', V = K.view(X, 0, 26, 100, 73, 3), live = function () { return X.started() && !X.won(); }, clock = 0, go = null, shown = {}, demo = null;
    var box = st.sprite({ html: '<svg viewBox="0 26 100 73" style="width:100%;height:100%;overflow:visible"><g data-l="cans"></g><g data-l="back"></g><g data-l="bev"></g><g data-l="otis"></g><g data-l="front"></g></svg>', w: 100, h: 73, x: 50, y: 62.5, z: 6, label: 'The aisle' }), L = {}; box.el.style.pointerEvents = 'none'; X.g(box); Array.prototype.forEach.call(box.el.querySelectorAll('[data-l]'), function (e) { L[e.getAttribute('data-l')] = e; });
    var put = function (e, x, y, s, a, flip) { if (e) e.setAttribute('transform', 'translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(s * (flip ? -1 : 1)) + ' ' + r2(s) + ')' + (a ? ' rotate(' + r2(a) + ')' : '')); }, was = {}, pose = function (who, p, step) { var k = p + (p === 'walk' ? step % 2 : ''); if (was[who] === k) return; was[who] = k; L[who].innerHTML = clerk(who, p, step); };
    // ---- the warm-up: a tower
    var tower = function (n, e) { var s = '', rows = n + 1, i, j; for (j = 0; j < rows; j++) for (i = 0; i < rows - j; i++) s += '<text x="' + r2(50 + (i - (rows - j - 1) / 2) * 11) + '" y="' + r2(47 - j * 9.6) + '" font-size="10.600" text-anchor="middle">' + e + '</text>'; return '<svg viewBox="0 0 100 50" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + D.oval(50, 48.6, rows * 6.4, 1.6, 'rgba(4,20,26,.4)') + s + '</svg>'; };
    X.play({ html: tower(0, X.pick()), w: 76, h: 38, x: 50, y: 76, label: 'The tower', hand: [58, 90], onTap: function (n, sp) { sp.set({ html: tower(n, X.pick()), w: 76, h: 38 }); fx.boom(st, 'dust', 50, 94, { n: 8 + n * 5 }); if (n === 3) fx.shake(st, 0.6); } });

    /* ---- hands */
    var home = function () { if (!go) return; go = null; L.cans.innerHTML = ''; L.front.innerHTML = ''; };
    var set = function (key, v, lo, hi) { if (route) v = sn(v); if (v < lo || v > hi) return false; home(); if (d[key] === v) return false; d[key] = v; if (!route && key !== 'mop') d.mop = 0; d.moved = true; return true; };
    var nudge = function (key, dv, lim, snd) { return function () { if (set(key, d[key] + dv, -lim, lim)) sound(snd); else sound('no'); }; };
    if (route) {
      X.key('hookL', '◀ ' + BIT + r.v, 13, 22.5, false, 'Hook the bungee further back', nudge('a', -r.u, r.rx, 'pop'), 5, 106); X.key('hookR', BIT + r.v + ' ▶', 37.6, 22.5, false, 'Hook the bungee further ahead', nudge('a', r.u, r.rx, 'pop'), 5, 106);
      X.key('bootL', '◀ 1', 62.4, 22.5, false, 'One step back', nudge('b', -1, r.rb, 'tick'), 5, 106); X.key('bootR', '1 ▶', 87, 22.5, false, 'One step ahead', nudge('b', 1, r.rb, 'tick'), 5, 106);
    } else {
      X.key('bootL', '◀ 1', 9.6, 17, false, 'One step back', nudge('loose', -1, r.rb, 'tick'), 4.6, 106); X.key('bootR', '1 ▶', 28, 17, false, 'One step ahead', nudge('loose', 1, r.rb, 'tick'), 4.6, 106);
      X.key('drumL', '↺ Roll', 49, 21, false, 'Roll the drum back one turn', function () { thump(-1); }, 4.2, 106); X.key('drumR', 'Roll ↻', 71.4, 21, false, 'Roll the drum ahead one turn', function () { thump(1); }, 4.2, 106);
      X.key('mop', 'Mop', 91, 14.5, false, 'Mop up steps that undo each other', function () { wipe(wipes(pairs(r, d))); }, 4.2, 106);
    }
    var thump = function (dv) { if (!set('turns', d.turns + dv, -r.rx, r.rx)) { sound('no'); return false; } sound('chop'); fx.boom(st, 'dust', DX(d.turns), WAX, { n: 7, size: 0.6, colors: ['#ffcf4a', '#ffffff'] }); return true; };
    var wipe = function (n) { var all = pairs(r, d); if (!all || d.mop >= all) { sound('no'); return false; } home(); var k = d.mop; d.mop = Math.min(all, k + n); d.moved = true; sound('pop'); fx.boom(st, 'bubble', MID, 88, { n: 6 }); return true; };
    var DX = function (t) { return MID + t * TX; }, bootX = function () { return MID + (route ? d.b : d.loose) * NS2(); }, NS2 = function () { return route ? NS : NSd; }, NSd = r.ns;
    var slideKey = route ? 'a' : 'turns';
    K.touch(st, { x: 1, y: route ? 57 : 44, w: 98, h: route ? 21 : 34, z: 8, dir: 'h', on: live, at: function () { return go ? null : route ? [MID + (d.a ? d.a * NX : 9), 67.4] : [DX(d.turns) + 9.5, 51.5]; }, value: function () { return d[slideKey]; }, want: function (px) { return route ? clamp(Math.round((px - MID) / NX / r.u) * r.u, -r.rx, r.rx) : clamp(Math.round((px - MID) / TX), -r.rx, r.rx); }, set: function (v) { var ok; if (route) { ok = set('a', v, -r.rx, r.rx); if (ok) sound('pop'); } else { ok = thump(v - d.turns); } if (ok) { X.say(X.askFor()); X.draw(); st.changed(); } } });
    K.touch(st, { x: 1, y: 79, w: 98, h: 19, z: 8, dir: 'h', on: live, at: function () { return go ? null : [bootX() + ((route ? d.b : d.loose) < 0 ? -9 : 9), 93.4]; }, value: function () { return route ? d.b : d.loose; }, want: function (px) { return clamp(Math.round((px - MID) / NS2()), -r.rb, r.rb); }, set: function (v) { if (set(route ? 'b' : 'loose', v, -r.rb, r.rb)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    if (!route) { var m0 = 0, mx = 0; K.touch(st, { x: 41, y: 78, w: 18, h: 13, z: 10, relative: true, on: function () { return live() && pairs(r, d) > d.mop; }, start: function (p) { mx = p[0]; m0 = d.mop; }, value: function () { return d.mop; }, want: function (px) { return Math.max(d.mop, Math.min(pairs(r, d), m0 + Math.floor(abs(px - mx) / 3))); }, set: function (v) { if (wipe(v - d.mop)) { X.say(X.askFor()); X.draw(); st.changed(); } } }); }
    // Bev shows one move of the note when its card is tapped
    var Z = 6.2, noteW = route ? inkW(r.t, Z) : 0; if (noteW > 84) { Z *= 84 / noteW; noteW = 84; } var NOTEX = 50 - noteW / 2;
    if (route) ink(r.t, NOTEX, 33, Z, '#000000').box.forEach(function (b, i) { K.hot(X, 'card' + i, b[0] + b[1] / 2, 31.4, b[1] - 0.6, 10, 'Bev shows move ' + (i + 1), function () { home(); shown[i] = true; demo = { t: 0, i: i }; sound('ding'); }); });

    /* ---- the note, Otis's short way, and the wall of fame */
    var paper = function () {
      var s = D.rect(3, 26.6, 94, 10, '#fff4cf', 1.6, 'stroke="#ffcf4a" stroke-width=".7"') + D.circ(6, 31.6, 0.8, '#17555a') + D.circ(94, 31.6, 0.8, '#17555a'), help = X.help || X.demo || X.won(), I = '#1c2a33', i, q;
      if (route) { q = ink(r.t, NOTEX, 33.7, Z, I, function (t, i) { return help || shown[i] ? '#d13b2b' : I; }); q.box.forEach(function (b, i) { if (!(help || shown[i] || (go && go.card === i))) return; s += D.rect(b[0] + 0.3, 27.6, b[1] - 0.2, 8, go && go.card === i ? '#ffcf4a' : r.t[i].v ? '#ffd9cc' : '#cdeee4', 1.6); }); return s + q.svg; }
      var a = [{ s: sg(r.k), c: abs(r.k), v: '' }], wa = inkW(a, Z), wp = inkW(r.t, Z), nw = r.one ? 0 : Z * 0.6, all = wa + Z * 1.3 + nw + Z * 0.7 + wp, x = 50 - all / 2, c = go ? go.card : -1; var x1 = x + wa, x2 = x1 + Z * 1.3 + nw;
      if (help || go) s += D.rect(x - 1.2, 27.6, wa + 2.2, 8, c === 0 ? '#ffcf4a' : '#cdeee4', 1.6) + D.rect(x1 + 1.3, 27.6, x2 - x1 - 1.1, 8, c === 1 ? '#ffcf4a' : '#e3d5ff', 1.6) + D.rect(x2 + 0.3, 27.6, wp + Z * 0.72, 8, c === 1 ? '#ffcf4a' : '#ffd9cc', 1.6);
      return s + ink(a, x, 33.7, Z, I).svg + K.txt(x1 + Z * 0.65, 33.7, r.m < 0 ? MINUS : '+', Z, help ? '#d13b2b' : I) + (r.one ? '' : K.txt(x2 - nw / 2, 33.7, r.n, Z, I)) + K.txt(x2 + Z * 0.2, 33.7, '(', Z, I) + ink(r.t, x2 + Z * 0.36, 33.7, Z, I).svg + K.txt(x2 + Z * 0.55 + wp, 33.7, ')', Z, I);
    };
    var mine = function () { if (route) return short(d.a, d.b, r.v, r.dec); var a = d.turns * r.p[0], q = d.turns * r.p[1], l = []; if (d.mop && d.mop === pairs(r, d)) return short(a, d.loose + q, r.v); if (d.loose) l.push({ s: sg(d.loose), c: abs(d.loose), v: '' }); if (a) l.push({ s: sg(a), c: abs(a), v: r.v }); if (q) l.push({ s: sg(q), c: abs(q), v: '' }); return l.length ? l : [{ s: 1, c: 0, v: '' }]; };
    var wall = function () { var s = D.rect(3, 38.4, 49, 7.6, '#0a1f26', 1.4, 'stroke="#ffcf4a" stroke-width=".4"') + K.txt(5.4, 43.6, route ? 'Otis:' : 'Floor:', 3.7, '#9ed8cd', 'start') + ink(mine(), 17.5, 43.9, 4.9, '#ffcf4a').svg, i; for (i = 0; i < X.total; i++) s += i < X.memo.won ? portrait(i, 62 + i * 8.2, 42.2) : D.rect(58.4 + i * 8.2, 38.6, 7.2, 7.2, 'rgba(255,255,255,.08)', 0.7, 'stroke="rgba(233,180,76,.55)" stroke-width=".5" stroke-dasharray="1.2 .8"'); return s; };

    /* ---- the floor with the child's own marks */
    var lanes = function () {
      var s = '', i, x, w = P.grad(['#dffcf3', '#8fdccb', '#5fb9ab']), n;
      s += w.def + D.rect(1.5, WAX, 97, 18.6, w.url, 2) + D.poly([[14, WAX], [26, WAX], [18, WAX + 18.6], [6, WAX + 18.6]], '#ffffff', 'opacity=".4"') + D.poly([[70, WAX], [75, WAX], [67, WAX + 18.6], [62, WAX + 18.6]], '#ffffff', 'opacity=".35"') + D.rect(1.5, TILE, 97, 18.4, '#f3ead7', 2);
      n = NS2(); for (i = -Math.floor(48 / n); i < 48 / n; i++) if (abs(i) % 2) s += D.rect(MID + i * n, TILE, Math.min(n, 98.5 - MID - i * n), 18.4, '#dccdb0', 0, 'opacity=".6"');
      s += D.line(MID, WAX, MID, WAX + 18.6, '#17555a', 0.6, 'stroke-dasharray="1.4 1"') + D.line(MID, TILE, MID, TILE + 18.4, '#17555a', 0.6, 'stroke-dasharray="1.4 1"') + K.txt(4, WAX + 5, 'slides', 3.5, '#17555a', 'start') + K.txt(4, TILE + 5, 'steps', 3.5, '#6b5a3a', 'start');
      return s;
    };
    var boots = function (n) { var x = bootX() + (n ? sg(n) * 1.6 : 0); return '<g transform="translate(' + r2(x) + ' 0)' + (n < 0 ? ' scale(-1 1)' : '') + '">' + D.pic('🥾', -1.6, 92.3, 6.6) + D.pic('🥾', 1.4, 93.4, 6.6) + '</g>'; };
    var setup = function () {
      var s = lanes(), i, x, y;
      if (route) {
        for (i = -r.rx; i <= r.rx; i++) if (i) s += D.line(MID + i * NX, WAX + 12.6, MID + i * NX, WAX + 14.4, '#17555a', 0.5) + (r.rx < 12 || i % 2 === 0 ? K.txt(MID + i * NX, WAX + 17.8, abs(i), 3.1, '#17555a') : '');
        for (i = 1; i <= abs(d.b); i++) s += foot(MID + sg(d.b) * (i - 0.5) * NS, 85 + (i % 2 ? -1.7 : 1.7), sg(d.b), '#c4552f', r.rb > 10 ? 0.7 : 1.12); s += boots(d.b); if (d.b) s += D.text(clamp(bootX() + sg(d.b) * 5, 5, 95), 86.6, (d.b < 0 ? MINUS : '') + abs(d.b), 4.6, '#7a2c12', 'middle', '#fff8e8');
      } else {
        var a = d.turns * r.p[0], q = d.turns * r.p[1], wx = Math.min(6.4, 47 / Math.max(1, abs(a))), px = sg(r.p[0]), k, off = d.loose * q > 0 ? abs(d.loose) : 0;
        for (i = 0; i < abs(a); i++) { x = MID + sg(a) * i * wx; y = WAX + 8.2; s += streak(x, x + sg(a) * wx, y, Math.floor(i / abs(r.p[0])) % 2 ? '#2f6fd0' : '#1b4c9a'); }
        for (i = d.mop; i < abs(d.loose); i++) s += foot(MID + sg(d.loose) * (i + 0.5) * NSd, 84.6 + (i % 2 ? -1.5 : 1.5), sg(d.loose), '#c4552f', NSd / 3.05);
        if (!d.mop) s += boots(d.loose);
        for (i = d.mop; i < abs(q); i++) { k = i + off; s += foot(MID + sg(q) * (k + 0.5) * NSd, 84.6 + (k % 2 ? -1.5 : 1.5), sg(q), Math.floor(i / abs(r.p[1])) % 2 ? '#2f6fd0' : '#1b4c9a', NSd / 3.05); }
        if (pairs(r, d) > d.mop) s += '<g class="k-bob">' + D.line(MID + 5, 78.6, MID, 87.6, '#8a5a34', 1.3) + D.path('M' + (MID - 4.4) + ' 89.600q4.400 -4.600 8.800 0l-.9 1.400q-3.400 -1.200 -7 0z', '#ffffff', 'stroke="#2f8d86" stroke-width=".7"') + '</g>';
      }
      return s;
    };
    // the print drum: a big roller with everything from the brackets on its rim
    var drum = function (x, turn) { var s = '', i, R = 6.6, y = WAX - R, a, n = 0, all = [], c = Math.max(-1, Math.min(1, 0)); for (i = 0; i < abs(r.p[0]); i++) all.push(['s', sg(r.p[0])]); for (i = 0; i < abs(r.p[1]); i++) all.push(['f', sg(r.p[1])]); s += D.line(x, y, x - 9, y - 0.6, '#cfe3e0', 1.1) + D.circ(x, y, R, '#e4483a') + D.circ(x, y, R - 1.9, '#ffe9c9') + D.circ(x, y, R, 'none', 'stroke="#7d1f17" stroke-width=".5"'); all.forEach(function (q, i) { a = i / all.length * 360 + turn * 360; s += '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(a) + ')"><g transform="translate(0 ' + (-R + 0.95) + ')">' + (q[0] === 's' ? D.arrow(-1.5 * q[1], 0, 1.7 * q[1], 0, '#ffffff', 0.7) : foot(0, 0, q[1], '#ffcf4a', 0.72)) + '</g></g>'; }); var z = r.t[0].c > 9 ? 2.4 : 3, w = inkW(r.t, z); return s + ink(r.t, x - w / 2, y + z * 0.36, z, '#1c2a33').svg; };
    var bungee = function (x1, x2, y) { var n = 16, p = [], i; for (i = 0; i <= n; i++) p.push(r2(x1 + (x2 - x1) * i / n) + ',' + r2(y + (i % 2 ? -0.9 : 0.9) * (i && i < n ? 1 : 0) * Math.max(0.15, 1.4 - abs(x2 - x1) / 30))); return '<polyline points="' + p.join(' ') + '" fill="none" stroke="#e4483a" stroke-width="1.200" stroke-linejoin="round"/>'; };
    var hookX = MID, drumX = MID;

    /* ---- lights out: Bev does the note, Otis does the short way */
    var legsOf = function (list, x, tempo) { var p = 0, t = 0, out = []; list.forEach(function (m) { var dx = m.d * (m.slide ? x : 1), ms = (m.slide ? 0.34 + abs(dx) * 0.035 : 0.12 + abs(dx) * 0.085) * tempo; if (!dx) return; out.push({ a: p, b: p + dx, t: t, e: t + ms, slide: m.slide, n: abs(m.d), card: m.card }); p += dx; t += ms + 0.1 * tempo; }); out.end = p; out.t = Math.max(0, t - 0.1 * tempo); return out; };
    var bevs = function () { var l = []; if (route) { r.t.forEach(function (t, i) { l.push({ d: t.s * t.c, slide: !!t.v, card: i }); }); return l; } l.push({ d: r.k, card: 0 }); for (var i = 0; i < r.n; i++) r.t.forEach(function (t) { l.push({ d: sg(r.m) * t.s * t.c, slide: !!t.v, card: 1 }); }); return l; }, otis = function () { return route ? [{ d: d.a, slide: true }, { d: d.b }] : [{ d: d.turns * r.p[0], slide: true }, { d: d.loose + d.turns * r.p[1] }]; };
    var at = function (legs, t) { var i, q; for (i = 0; i < legs.length; i++) { q = legs[i]; if (t < q.t) return { x: q.a, on: false, card: q.card, dir: sg(q.b - q.a) }; if (t < q.e) { var k = (t - q.t) / (q.e - q.t); return { x: q.a + (q.b - q.a) * (q.slide ? 1 - (1 - k) * (1 - k) : k), on: true, slide: q.slide, dir: sg(q.b - q.a), card: q.card, step: Math.floor(k * q.n) }; } } return { x: legs.end, on: false, done: true, dir: legs.length ? sg(legs[legs.length - 1].b - legs[legs.length - 1].a) : 1 }; };
    var BEVY = 77, OTY = 95.5;
    var brisk = function (list, x, tempo, most) { var q = legsOf(list, x, tempo); return q.t > most ? legsOf(list, x, tempo * most / q.t) : q; };   // long notes are run faster, nobody waits longer than this
    var launch = function (x, good, both) {
      var B = brisk(bevs(), x, both ? 0.55 : X.demo ? 0.7 : 0.9, both ? 1.5 : 2.8), O = brisk(otis(), x, both ? 0.9 : 0.8, both ? 1.1 : 1.5), lo = 0, hi = 0, all = B.map(function (q) { return q.b; }).concat([r.a * x, r.a * x + r.b]), one = O.length ? O[0].b : 0; all.forEach(function (v) { lo = Math.min(lo, v); hi = Math.max(hi, v); }); if (!good) { var e = clamp(O.end, lo - 9, hi + 9), e1 = clamp(one, lo - 9, hi + 9); lo = Math.min(lo, e, e1); hi = Math.max(hi, e, e1); }
      var u = Math.min(4.4, 76 / Math.max(6, hi - lo)); go = { t: 0, x: x, good: good, both: both, B: B, O: O, u: u, ox: 50 - (lo + hi) / 2 * u, wait: both ? Math.max(0, B.t - O.t) : B.t + 0.35, card: -1, cans: [] }; go.X = function (p) { return go.ox + p * go.u; };
      if (!good) { var cx = go.X(O.end) + (O.length && O[0].b < O[0].a && O.end < 0 ? -9 : 9), i, j; if (cx > 2 && cx < 104) { go.tower = cx; for (j = 0; j < 4; j++) for (i = 0; i < 4 - j; i++) go.cans.push({ x: cx + (i - (3 - j) / 2) * 5, y: OTY - 2.4 - j * 4.7, vx: 0, vy: 0, a: 0, va: 0 }); L.cans.innerHTML = go.cans.map(function () { return '<g>' + D.pic(X.pick(), 0, 0, 5.4) + '</g>'; }).join(''); } }
      sound('toot'); X.draw(); if (fx.calm) frame(12);
    };
    var inside = false, frame = function (dt) { if (inside) return; inside = true; try { move(dt); } finally { inside = false; } }, move = function (dt) {
      clock += dt; hookX += (MID + d.a * NX - hookX) * Math.min(1, dt * 16); drumX += (DX(d.turns || 0) - drumX) * Math.min(1, dt * 12); if (!X.started()) return;
      if (!go) {
        var s = Math.sin(clock * 2.2) * 0.12, busy = false; if (demo) { demo.t += dt; var t = r.t[demo.i], w = demo.t < 0.2 ? 0 : demo.t < 0.8 ? (demo.t - 0.2) / 0.6 : 1, dist = Math.min(26, t.c * (t.v ? 9 : 3)) * t.s, bx = MID + dist * w; busy = true; pose('bev', w > 0 && w < 1 ? t.v ? 'slide' : 'walk' : 'stand', Math.floor(w * t.c)); put(L.bev, bx, 57.6, 0.62, 0, t.s < 0); L.back.innerHTML = D.rect(MID - 0.3, 46.6, 0.6, 11, '#ffcf4a', 0.2, 'opacity=".6"') + D.arrow(MID, 48.6, MID + dist, 48.6, '#ffcf4a', 0.9); if (demo.t > 1.9) { demo = null; L.back.innerHTML = ''; } }
        if (route) { if (!busy) { L.back.innerHTML = ''; pose('bev', 'stand', 0); put(L.bev, 9, 57.6 + s, 0.62); } var dir = d.a < 0; pose('otis', abs(d.a) ? 'slide' : 'stand', 0); put(L.otis, MID, WAX + 15 + s, 0.86, 0, dir); L.front.innerHTML = d.a ? bungee(MID + (dir ? -4.8 : 4.8), hookX, 67.4) + D.circ(hookX, 67.4, 1.5, 'none', 'stroke="#7d1f17" stroke-width="1.100"') : ''; }
        else { pose('bev', abs(DX(d.turns) - drumX) > 0.4 ? 'walk' : 'stand', Math.floor(clock * 7)); put(L.bev, drumX - 11.4, 57.6, 0.62); L.otis.innerHTML = ''; was.otis = ''; L.back.innerHTML = drum(drumX, (drumX - MID) / TX); L.front.innerHTML = ''; }
        return;
      }
      go.t += dt; var b = at(go.B, go.t), o = at(go.O, go.t - go.wait), fin = b.done && o.done && go.t > go.wait, ox = go.X(o.x), away = false; if (go.t < go.wait) o.on = false; if (go.card !== b.card) { go.card = b.card == null ? -1 : b.card; X.draw(); }
      if (go.t > go.wait && !go.woosh) { go.woosh = true; sound('pop'); fx.boom(st, 'smoke', go.X(0), OTY - 2, { n: 8, size: 0.7 }); }
      if (fin && !go.fin) { go.fin = go.t; if (go.good) { sound('yes'); fx.boom(st, 'star', go.X(o.x), 74, { n: 18 }); fx.punch(st, go.X(o.x), 80, 1.05); if (go.then) go.then(); } else if (go.tower) { go.hit = true; sound('chop'); fx.shake(st, 1); fx.boom(st, 'dust', go.tower, OTY - 4, { n: 16 }); go.cans.forEach(function (c, i) { c.vx = (go.tower > ox ? 1 : -1) * (8 + (i * 13) % 30); c.vy = -22 - (i * 17) % 30; c.va = (i % 2 ? 1 : -1) * (180 + i * 31); }); } else sound('no'); X.draw(); }
      var since = go.fin ? go.t - go.fin : 0; if (go.hit) go.cans.forEach(function (c, i) { if (c.rest) return; c.vy += 120 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; if (c.y > OTY - 1.5 + i % 3 && c.vy > 0) { c.vy *= -0.32; c.vx *= 0.6; c.va *= 0.5; c.y = OTY - 1.5 + i % 3; if (abs(c.vy) < 5) c.rest = true; } }); go.cans.forEach(function (c, i) { put(L.cans.childNodes[i], c.x, c.y, 1, c.a); });
      // Otis hops over to Bev's side for the high five
      var hop = go.good && go.fin ? Math.min(1, since / 0.3) : 0, oy = OTY + (BEVY - OTY) * hop - Math.sin(hop * Math.PI) * 6, oxx = ox + 4.4 * hop; pose('bev', go.fin ? go.good ? 'yay' : 'stand' : b.on ? b.slide ? 'slide' : 'walk' : 'stand', b.step || 0); put(L.bev, go.X(b.x) - 4.4 * hop, BEVY - (go.good && go.fin ? abs(Math.sin(since * 7)) * 1.4 : 0), 0.94, 0, go.fin ? false : b.dir < 0);
      away = !go.good && go.fin && (ox > 103 || ox < -3); pose('otis', go.fin ? go.good ? 'yay' : 'ouch' : o.on ? o.slide ? 'slide' : 'walk' : 'stand', o.step || 0); L.otis.style.display = away ? 'none' : ''; put(L.otis, oxx, oy - (go.good && go.fin ? abs(Math.sin(since * 7 + 1)) * 1.4 * hop : 0), 0.94, 0, go.fin && go.good ? true : o.dir < 0);
      L.front.innerHTML = away ? D.rect(ox > 50 ? 71 : 3, 85, 26, 8, '#0a1f26', 2) + K.txt(ox > 50 ? 84 : 16, 90.4, 'Out the door!', 3.8, '#ffcf4a') : go.hit && since > 0.5 ? P.at(oxx + (o.dir < 0 ? 0.2 : -0.2), OTY - 15.8, 1, D.pic(X.pick(), 0, 0, 4.6)) : ''; L.back.innerHTML = '';
    };
    var last = 0, tick = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; frame(dt); requestAnimationFrame(tick); }; if (!fx.calm) requestAnimationFrame(tick);
    var race = function () {   // the floor while the two are on their way
      var s = D.rect(1.5, WAX + 6, 97, 14.4, '#a9e6d8', 2) + D.rect(1.5, WAX + 21.6, 97, 17.8, '#8fd3c6', 2), lo = Math.ceil((2 - go.ox) / go.u), hi = Math.floor((98 - go.ox) / go.u), i, z = go.X(0); for (i = lo; i <= hi; i++) s += D.line(go.X(i), WAX + 6, go.X(i), WAX + 6 + (i % 5 ? 1.2 : 2.2), '#17555a', 0.35) + D.line(go.X(i), WAX + 21.6, go.X(i), WAX + 21.6 + (i % 5 ? 1.2 : 2.2), '#17555a', 0.35);
      s += D.line(z, WAX + 6, z, 98, '#17555a', 0.7, 'stroke-dasharray="1.4 1"') + D.rect(22, 48.6, 56, 8.6, '#0a1f26', 2, 'stroke="#ff7a59" stroke-width=".4"') + K.txt(50, 54.3, (go.both ? 'More wax: ' : 'Tonight: ') + r.v + ' = ' + go.x + (go.x > 1 ? ' steps' : ' step'), 4.2, '#ffffff');
      if (go.fin) { var e = go.X(go.B.end), f = go.X(go.O.end); s += D.line(e, WAX + 6, e, 98, go.good ? T.good : '#ffffff', 0.9) + (go.good || f < 0 || f > 100 ? '' : D.arrow(f, OTY + 1.6, e, OTY + 1.6, '#c0392b', 0.8)); } return s;
    };
    return {
      draw: function () { if (X.memo.won == null) X.memo.won = 0; V.set((go ? race() : setup()) + paper() + wall()); if (fx.calm) frame(go ? 0 : 1); },
      point: function () { if (go || !(X.help || X.demo || (route && X.teach >= 2 && !d.moved))) return null; if (route) { if (d.a !== r.a) return [d.a < r.a ? 41 : 16, 112]; if (d.b !== r.b) return [d.b < r.b ? 90 : 66, 112]; return null; } if (d.loose !== r.k) return [d.loose < r.k ? 31 : 12, 112]; if (d.turns !== r.m) return [d.turns < r.m ? 74 : 52, 112]; return pairs(r, d) > d.mop ? [93, 112] : null; },
      miss: function () { demo = null; launch(r.far, false, false); X.later(7600, function () { home(); }); },
      win: function () { demo = null; if (!X.demo) X.memo.won = X.index + 1; launch(r.x[0], true, false); go.then = function () { X.sk.after(1100, function () { launch(r.x[1], true, true); if (X.solo && !X.demo) go.then = function () { fx.finale(X, ['#ffcf4a', '#ff7a59', '#5fe3c0']); }; }); }; },
      begin: function () { X.draw(); }
    };
  }
})();
