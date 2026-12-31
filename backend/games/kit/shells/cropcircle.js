/* Sidekick game shell: cropcircle. Crop Circle Crew: two aliens on the night shift press patterns into a wheat field, and the cows give them points (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   A slide, a turn or a flip moves a thing and never changes it. But a thing that is dragged leaves a mark, and the MARK is longer or wider than the thing. That is the slip: the move is added on.
     kind: 'plank', len: 5, at: [2, 3], up: false      a plank, 5 tiles long, its first end at column 2, row 3 of the field (16 by 8). up: true, it stands along a column
       moves: [{ slide: 3 }, { turn: 90 }, { flip: 4 }]     slide along itself (3 or -3), turn round its first end, flip over the road between rows (y = 4)
                    Push it through the wheat, then pull the stretch limo saucer until the plank fits in. trap: len + every slide (the shell makes it)
     kind: 'legs', deg: 40, from: 200, at: [8, 4]      Zork has two long legs, 40 degrees apart. from: where his first leg points (0 is right, it goes on clockwise, 90 is down)
       moves: [{ turn: 90 }, { flip: true }, { slide: 6 }]  turn on his heel (tens), flip left to right, hop 6 columns along the row
                    Spin him, then pull his new trousers open. trap: deg + every turn
     each: 5        plank only: one tile of the field counts as 5, for bigger numbers: len: 15, moves: [{ slide: 20 }], each: 5. All numbers of the round are multiples of it
     hide: true     the thing is gone and only the mark is left: one slide or one turn. The child takes the move away from the mark
   Limits (in tiles): plank 1 to 12 (halves like 7.5 only with hide), together with its slides at most 14. With each that is up to 140. legs 10 to 170 in fives, together with the turns at most 180.
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji for the pilot), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI, clips = 0;
  var LIME = '#b6f24a', GOLD = '#ffd45e', INK = '#0e211c', FLAT = '#ffe9a3';
  K.look('cropcircle', { sound: 'bubble|-6', fx: 'whoosh', sleek: { bg: ['#0c1f26', '#1f4a38'], acc: LIME, acc2: '#ff9f6b', pattern: 'none', crew: { style: 'cap', gear: 'glasses', skin: '#c68a5e', hair: '#5a2e1b', top: '#3a6ea5' } }, art: function (p) {
    var t = p.top, H = p.T, i, s = '', sky = P.grad(['#0a1730', '#173a52', '#2f6a5e']), g = P.grad(['#1c4a35', '#0f2c22']), road = P.grad(['#2c3540', '#1b222b']);
    s += sky.def + g.def + road.def + D.rect(0, 0, 100, t + 30, sky.url); for (i = 0; i < 50; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 4), 0.12 + p.rnd() * 0.3, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"');
    s += P.moon(84, t - 14, 5) + D.path('M0 ' + (t + 6) + 'Q20 ' + (t - 6) + ' 44 ' + (t + 3) + 'T100 ' + (t - 2) + 'V' + (t + 40) + 'H0Z', '#143b34') + D.path('M0 ' + (t + 10) + 'Q30 ' + (t + 1) + ' 60 ' + (t + 9) + 'T100 ' + (t + 6) + 'V' + H + 'H0Z', g.url);
    // a barn with one light on
    s += D.rect(9, t - 3, 11, 8, '#8f3030') + D.poly([[7.6, t - 2.6], [14.5, t - 9], [21.4, t - 2.6]], '#5c1f24') + D.rect(12.5, t + 0.6, 4, 4.4, '#ffe08a') + D.line(14.5, t + 0.6, 14.5, t + 5, '#5c1f24', 0.3) + P.pine(27, t + 5, 0.55, '#1f5a48') + P.pine(31, t + 5, 0.42, '#1f5a48') + P.pine(94, t + 4, 0.5, '#1f5a48');
    // the farm road at the bottom
    return s + D.rect(0, t + 79, 100, 27.500, road.url) + D.rect(0, t + 78.400, 100, 0.8, '#6f7d86') + D.path('M0 ' + (t + 104) + 'H100', 'none', 'stroke="#e9d9a0" stroke-width=".7" stroke-dasharray="5 4" opacity=".7"') + D.rect(0, t + 106.400, 100, H, '#0c1f1a');
  } });

  /* ---- numbers and words */
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r2 = function (v) { return Math.round(v * 100) / 100; }, sum = function (a) { return a.reduce(function (p, q) { return p + q; }, 0); };
  var run = function (id, n) { var out = []; while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } return out; };
  var rad = function (a) { return a * PI / 180; }, polar = function (h, a, r) { return [h[0] + Math.cos(rad(a)) * r, h[1] + Math.sin(rad(a)) * r]; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  var list = function (a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };

  /* ---- the field: 16 by 8 tiles, 6 units each */
  var U = 6, FX = 2, FY = 26.500, X_ = function (c) { return FX + c * U; }, Y_ = function (r) { return FY + r * U; }, R = 19;
  var field = function (road) {
    var g = P.grad(['#b98f2c', '#a27a22', '#8d681c']), s = g.def + D.rect(FX - 0.8, FY - 0.8, 97.6, 49.6, '#4f3a10', 2.4) + D.rect(FX, FY, 96, 48, g.url, 1.8), i, j;
    for (j = 0; j < 16; j++) for (i = 0; i < 24; i++) { var x = FX + 1.4 + i * 4 + (j % 2) * 2, y = FY + 2.6 + j * 3; if (x < 97) s += '<path d="M' + r2(x) + ' ' + r2(y) + 'v-1.500M' + r2(x) + ' ' + r2(y - 0.6) + 'l-.6 -.6M' + r2(x) + ' ' + r2(y - 0.6) + 'l.6 -.6" stroke="#e0b64c" stroke-width=".3" opacity=".6"/>'; }
    for (i = 1; i < 16; i++) s += D.line(X_(i), FY, X_(i), FY + 48, '#4f3a10', 0.2, 'opacity=".5"'); for (j = 1; j < 8; j++) s += D.line(FX, Y_(j), FX + 96, Y_(j), '#4f3a10', 0.2, 'opacity=".5"');
    if (road != null) s += D.rect(FX, Y_(road) - 1.5, 96, 3, '#5d4a2c') + D.line(FX + 1, Y_(road), FX + 95, Y_(road), '#d8c48c', 0.4, 'stroke-dasharray="3 2"'); return s;
  };
  var tag = function (x, y, t, c, size) { size = size || 4.2; var w = t.length * size * 0.58 + 3; return D.rect(x - w / 2, y - size * 0.8, w, size * 1.5, c || '#ffffff', size * 0.4, 'stroke="rgba(14,33,28,.5)" stroke-width=".3"') + K.txt(x, y + size * 0.33, t, size, INK); };
  // what the crew wants done, as little road signs over the field. on: the one that is being done
  var plan = function (r, now, hide, y) { y = y || 77.100; var n = r.moves.length, w = Math.min(31, 96 / n - 2), s = ''; r.moves.forEach(function (m, i) { var x = 50 + (i - (n - 1) / 2) * (w + 2), on = i === now, done = now > i || hide; s += D.rect(x - w / 2, y, w, 7, on ? LIME : done ? '#dfe7da' : '#eef4ea', 2, 'stroke="' + (on ? '#ffffff' : '#8aa396') + '" stroke-width=".6"') + K.txt(x, y + 5, m.word, 4.1, INK); }); return s; };

  /* ---- the crew and the jury. Zork's head: 0, 0 is the middle of it */
  var head = function (mood, hat) {
    var g = P.grad(['#d6ff8a', '#8fe04a', '#4fa83a'], 'ball'), wow = mood === 'wow', yay = mood === 'yay', s = g.def;
    s += D.path('M-2.400 -3.600Q-4 -6 -3.400 -7.200M2.400 -3.600Q4 -6 3.400 -7.200', 'none', 'stroke="#6fc23e" stroke-width=".7"') + D.circ(-3.4, -7.4, 0.8, '#ff9f6b') + D.circ(3.4, -7.4, 0.8, '#ff9f6b') + D.path('M0 4.600Q-5.400 2 -4.800 -1.600Q-4 -4.800 0 -4.800T4.800 -1.600Q5.400 2 0 4.600Z', g.url);
    s += [-1, 1].map(function (q) { return yay ? D.path('M' + (q * 2.1 - 1.2) + ' -.4q1.200 -1.700 2.400 0', 'none', 'stroke="#10231a" stroke-width=".7"') : D.oval(q * 2.1, -0.6, wow ? 1.7 : 1.5, wow ? 2 : 1.7, '#10231a', 'transform="rotate(' + q * 18 + ' ' + q * 2.1 + ' -.6)"') + D.circ(q * 2.1 - 0.4, -1.2, 0.5, '#ffffff'); }).join('');
    s += wow ? D.oval(0, 2.6, 0.8, 0.9, '#3a5a1c') : D.path('M-1.100 2.300q1.100 1 2.200 0', 'none', 'stroke="#2f5a1c" stroke-width=".5"'); return s + (hat ? D.pic(hat, 0, -6.4, 6) : '');
  };
  var saucer = function (x, y, s, hat, mood) { var g = P.grad(['#e8f1f5', '#9db4c4', '#5d7488']); return P.at(x, y, s, g.def + P.at(0, -2.4, 0.62, head(mood || 'calm', hat)) + D.path('M-5 -1q0 -6.600 5 -6.600t5 6.600z', 'rgba(190,240,255,.35)', 'stroke="#ffffff" stroke-width=".3"') + D.oval(0, 0, 10, 2.8, g.url, 'stroke="#3f5364" stroke-width=".3"') + [-6, -2, 2, 6].map(function (q, i) { return D.circ(q, 0.8 - Math.abs(q) * 0.06, 0.7, i % 2 ? LIME : '#ff9f6b'); }).join('')); };
  // the cows: one more after every round. Their cards say what they think
  var cows = function (X, spots, card) { var n = Math.min(spots.length, 1 + (X.memo.wins || 0)), s = '', i; for (i = 0; i < n; i++) { var x = spots[i][0], y = spots[i][1]; s += D.oval(x, y + 4, 3.8, 0.8, 'rgba(0,0,0,.35)') + D.pic('🐄', x, y, 8.4, card === '10' ? 'class="k-bob" style="animation-delay:-' + i * 0.2 + 's"' : ''); if (card) s += '<g>' + D.line(x + 1, y - 3, x + 1, y - 6, '#c98f57', 0.6) + D.rect(x - 2.6, y - 11.5, 7.2, 6, '#ffffff', 0.8, 'stroke="' + INK + '" stroke-width=".4"') + K.txt(x + 1, y - 7, card, 4.4, card === '10' ? '#1f8a3a' : '#c2410c') + '</g>'; } return s; };

  /* ---- moves. t runs from 0 to r.n, one for every push */
  var setMoves = function (o, r, no, per) {
    if (!Array.isArray(o.moves) || !o.moves.length || o.moves.length > 3) no('needs `moves`: 1 to 3 of them'); r.moves = o.moves.map(per); r.n = sum(r.moves.map(function (m) { return m.n; })); r.hide = !!o.hide; if (r.hide && r.moves.length !== 1) no('with `hide` takes one move only');
  };
  // which move is on at t, and how far it is: [index, 0 to 1]
  var where = function (r, t) { var i = 0; while (i < r.moves.length - 1 && t >= r.moves[i].n) { t -= r.moves[i].n; i += 1; } return [i, Math.min(1, t / r.moves[i].n)]; }, before = function (r, i) { return sum(r.moves.slice(0, i).map(function (m) { return m.n; })); };
  var did = function (r) { return r.moves.map(function (m) { return m.past; }); };

  var KIND = {
    /* ============================================================ the plank and the stretch limo */
    plank: {
      unit: '', max: 14, by: 1, first: 1,
      read: function (o, no) {
        var e = o.each || 1; if (!int(e, 1, 10)) no('needs `each` from 1 to 10'); if (e > 1) { if (o.len % e || (o.moves || []).some(function (m) { return m.slide % e; })) no('needs a length and slides that are multiples of `each`'); o = Object.assign({}, o, { len: o.len / e, moves: o.moves.map(function (m) { return m.slide ? { slide: m.slide / e } : m; }) }); }
        var r = { len: o.len, up: !!o.up, at: o.at, e: e }; if (!int(o.len * 2, 2, 24) || o.len % 1 && !o.hide) no('needs `len` from 1 to 12 (halves only with `hide`)'); if (!Array.isArray(o.at)) no('needs `at`: [column, row]');
        setMoves(o, r, no, function (m) { if (m.slide) { if (!int(Math.abs(m.slide) * 2, 2, 24) || m.slide % 1 && !o.hide) no('has a slide that is not 1 to 12 (halves only with `hide`)'); return { k: 'slide', v: m.slide, n: Math.abs(m.slide), word: 'Slide ' + Math.abs(m.slide) * e, past: 'slid' }; } if (m.turn) { if (Math.abs(m.turn) % 90 || Math.abs(m.turn) > 180) no('turns a plank by 90 or 180'); return { k: 'turn', v: m.turn, n: Math.abs(m.turn) / 15, word: 'Turn ' + Math.abs(m.turn) + '°', past: 'turned' }; } if (int(m.flip, 1, 7)) return { k: 'flip', v: m.flip, n: 1, word: 'Flip over', past: 'flipped' }; no('has a move that is not a slide, a turn or a flip'); });
        r.by = r.len % 1 || o.moves.some(function (m) { return m.slide % 1; }) ? 0.5 : 1; r.ans = r.len; r.far = sum(r.moves.map(function (m) { return m.k === 'slide' ? m.n : 0; })); r.trap = r.len + r.far; if (!r.far || r.trap > 14) no('needs a slide, and plank and slides together at most 14'); if (r.hide && r.moves[0].k !== 'slide') no('with `hide` needs a slide');
        r.road = r.moves.filter(function (m) { return m.k === 'flip'; }).map(function (m) { return m.v; })[0]; var i, q; for (i = 0; i <= r.n; i++) { q = KIND.plank.pose(r, i); if ([q.a, q.b].some(function (p) { return p[0] < -0.01 || p[0] > 16.01 || p[1] < 0.3 || p[1] > 7.7; })) no('pushes the plank out of the field'); } return r;
      },
      // ends a and b, in tiles
      pose: function (r, t) {
        var a = [r.at[0], r.at[1] + (r.up ? 0 : 0.5)], b = r.up ? [r.at[0] + 0.5, r.at[1] + r.len] : [r.at[0] + r.len, a[1]], w = where(r, t), i; if (r.up) a[0] += 0.5;
        for (i = 0; i <= w[0]; i++) { var m = r.moves[i], k = i < w[0] ? 1 : w[1], dx = (b[0] - a[0]) / r.len, dy = (b[1] - a[1]) / r.len, c, s, f; if (m.k === 'slide') { a = [a[0] + dx * m.v * k, a[1] + dy * m.v * k]; b = [b[0] + dx * m.v * k, b[1] + dy * m.v * k]; } else if (m.k === 'turn') { c = Math.cos(rad(m.v * k)); s = Math.sin(rad(m.v * k)); f = [b[0] - a[0], b[1] - a[1]]; b = [a[0] + f[0] * c - f[1] * s, a[1] + f[0] * s + f[1] * c]; } else { c = Math.cos(PI * k); a = [a[0], m.v + (a[1] - m.v) * c]; b = [b[0], m.v + (b[1] - m.v) * c]; } }
        return { a: a, b: b, air: r.moves[w[0]].k === 'flip' ? Math.sin(PI * w[1]) : 0 };
      },
      grip: function (r, t) { var q = KIND.plank.pose(r, t), m = r.moves[where(r, t)[0]], e = m.k === 'turn' ? q.b : [(q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2]; return [X_(e[0]), Y_(e[1])]; },
      mark: function (r, t) {
        var s = '', i, u, q, n = r.moves.length, line = function (q) { s += 'M' + r2(X_(q.a[0])) + ' ' + r2(Y_(q.a[1])) + 'L' + r2(X_(q.b[0])) + ' ' + r2(Y_(q.b[1])); }; for (i = 0; i < n; i++) { var m = r.moves[i], t0 = before(r, i), step = m.k === 'turn' ? 0.2 : 1; if (t < t0) break; if (m.k === 'flip') { if (t >= t0 + 1) line(KIND.plank.pose(r, t0 + 1)); continue; } for (u = t0; u < Math.min(t, t0 + m.n) + 1e-9; u += step) line(KIND.plank.pose(r, Math.min(u, t0 + m.n - 1e-6))); line(KIND.plank.pose(r, Math.min(t, t0 + m.n - 1e-6))); }
        return '<path d="' + s + '" fill="none" stroke="#6d4f14" stroke-width="5.4"/><path d="' + s + '" fill="none" stroke="' + FLAT + '" stroke-width="4.4"/><path d="' + s + '" fill="none" stroke="#e8c868" stroke-width=".5" stroke-dasharray="2.4 1.2"/>';
      },
      // how long the last straight mark is, with a bracket under it
      size: function (r) { var i = r.moves.length - 1; while (r.moves[i].k !== 'slide') i -= 1; var q = KIND.plank.pose(r, before(r, i)), z = KIND.plank.pose(r, before(r, i) + r.moves[i].n - 1e-6), xs = [q.a, q.b, z.a, z.b], lo = xs.slice().sort(function (p, u) { return p[0] - u[0] || p[1] - u[1]; }), a = lo[0], b = lo[3], n = r.len + r.moves[i].n, side = Math.abs(a[1] - b[1]) < 0.01; if (!side) return tag(X_(a[0]) + 9, Y_((a[1] + b[1]) / 2), 'mark ' + n * r.e, GOLD); var y = Y_(a[1]) + (a[1] > 5 ? -5 : 5); return D.line(X_(a[0]), y, X_(b[0]), y, '#ffffff', 0.6) + D.line(X_(a[0]), y - 1.4, X_(a[0]), y + 1.4, '#ffffff', 0.6) + D.line(X_(b[0]), y - 1.4, X_(b[0]), y + 1.4, '#ffffff', 0.6) + tag(X_((a[0] + b[0]) / 2), y + 0.8, 'mark ' + n * r.e, GOLD); },
      board: function (a, b, n) { var dx = b[0] - a[0], dy = b[1] - a[1], w = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / PI, g = P.grad(['#ffb27a', '#f07f45', '#c65a28']), s = g.def + D.rect(0, -2, w, 4, g.url, 0.5, 'stroke="#7a2f10" stroke-width=".5"'), i, k = Math.max(1, Math.round(w / U)); for (i = 1; i < k; i++) s += D.line(i * w / k, -2, i * w / k, 2, '#7a2f10', 0.35); return '<g transform="translate(' + r2(a[0]) + ' ' + r2(a[1]) + ') rotate(' + r2(ang) + ')">' + s + '</g>' + (n ? tag((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, String(n), '#fff8ea', 4) : ''); },
      thing: function (r, t, X) { var q = KIND.plank.pose(r, t), a = [X_(q.a[0]), Y_(q.a[1]) - q.air * 6], b = [X_(q.b[0]), Y_(q.b[1]) - q.air * 6], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], top = m[1] > 40 ? -9 : 11; return (q.air ? D.line(a[0], a[1] + 7, b[0], b[1] + 7, 'rgba(0,0,0,.3)', 3) : '') + D.poly([[m[0] - 3, m[1] + top], [m[0] + 3, m[1] + top], [b[0], b[1]], [a[0], a[1]]], LIME, 'opacity=".26"') + KIND.plank.board(a, b, r.len * r.e) + saucer(m[0], m[1] + top + (top > 0 ? 3 : 0), 0.74, X.pick()); },
      // the stretch limo saucer. n tiles of room, x0 is the left end of the room
      limo: function (x0, y, n, o) {
        var w = n * U, g = P.grad(['#f2f7fa', '#a9c0cf', '#647d92']), s = g.def, i; s += D.oval(x0 + w / 2, y + 8.6, w / 2 + 6, 1.3, 'rgba(0,0,0,.4)');
        if (!o.gone) s += D.path('M' + (x0 - 4.6) + ' ' + (y + 1) + 'Q' + (x0 - 5) + ' ' + (y - 6.4) + ' ' + (x0 + 1) + ' ' + (y - 6.6) + 'H' + (x0 + w - 1) + 'Q' + (x0 + w + 5) + ' ' + (y - 6.4) + ' ' + (x0 + w + 4.6) + ' ' + (y + 1) + 'Z', 'rgba(190,240,255,.22)', 'stroke="#ffffff" stroke-width=".35"') + (o.inside || '');
        s += P.at(x0 + w + 2.2, y - 3.4, 0.6, head(o.mood || 'calm', o.hat)) + D.path('M' + (x0 - 6.4) + ' ' + (y + 3) + 'Q' + (x0 - 5) + ' ' + y + ' ' + x0 + ' ' + y + 'H' + (x0 + w) + 'Q' + (x0 + w + 5) + ' ' + y + ' ' + (x0 + w + 6.4) + ' ' + (y + 3) + 'Q' + (x0 + w + 4) + ' ' + (y + 6.6) + ' ' + (x0 + w) + ' ' + (y + 6.6) + 'H' + x0 + 'Q' + (x0 - 4) + ' ' + (y + 6.6) + ' ' + (x0 - 6.4) + ' ' + (y + 3) + 'Z', g.url, 'stroke="#3f5364" stroke-width=".4"');
        for (i = 0; i < n; i++) s += D.line(x0 + i * U, y + 0.2, x0 + i * U, y + 2.4, '#3f5364', 0.35) + (i + 1 > n ? '' : D.circ(x0 + (i + 0.5) * U, y + 4.4, 0.9, i % 2 ? LIME : '#ff9f6b')); return s + D.line(x0 + w, y + 0.2, x0 + w, y + 2.4, '#3f5364', 0.35);
      },
      say: function (r) { return r.hide ? 'Pull the limo until the plank will fit.' : 'Push the plank along the plan. Then pull the limo until it fits.'; },
      ask: function (r) { return r.hide ? 'The plank is gone! Its mark is ' + r.trap * r.e + ' long. It slid ' + r.far * r.e + '. How long is the plank?' : 'This plank is ' + r.len * r.e + ' long. Push it, then pull the limo just as long.'; },
      action: 'Load it!',
      win: function (r) { return r.hide ? r.trap * r.e + ' is the mark and ' + r.far * r.e + ' is the slide. ' + r.trap * r.e + ' − ' + r.far * r.e + ' = ' + r.len * r.e + ', the plank.' : 'It ' + list(did(r)) + ', and it is still ' + r.len * r.e + ' long.'; },
      why: function (r) { return 'You counted the ' + (r.moves.filter(function (m) { return m.k === 'slide'; }).length > 1 ? 'slides' : 'slide') + ' too. That is how far it went, not how long it is.'; },
      tell: function (r, n) { return n === r.trap ? null : n > r.len ? 'There is room for ' + (n - r.len) * r.e + ' more. The plank did not grow on the way.' : (r.len - n) * r.e + ' of it sticks out. The plank did not shrink on the way.'; },
      lesson: function (r, L) { return r.hide ? ['The mark is ' + r.trap * r.e + ' long. The plank and its slide made it together.', { at: Math.min(2, L), say: 'Take the slide away: ' + r.trap * r.e + ' − ' + r.far * r.e + ' = ' + r.len * r.e + '.' }, { at: L, say: 'Sliding does not change a plank. It is ' + r.len * r.e + ' long.' }] : ['Before the move the plank is ' + r.len * r.e + ' long.', { at: Math.min(2, r.n), say: 'Every part of it moves the same way. Nothing stretches.' }, { at: r.n + 1, say: 'The mark is longer, but the plank is still ' + r.len * r.e + '.' }]; }
    },
    /* ============================================================ Zork's legs and his trousers */
    legs: {
      unit: '°', max: 180, by: 10, first: 10,
      read: function (o, no) {
        var r = { deg: o.deg, from: o.from || 0, at: o.at || [8, 4] }; if (!int(o.deg, 10, 170) || o.deg % 5) no('needs `deg`: 10 to 170 in fives'); r.by = o.deg % 10 || o.moves.some(function (m) { return m.turn % 10; }) ? 5 : 10;
        setMoves(o, r, no, function (m) { if (m.turn) { if (m.turn % 5 || Math.abs(m.turn) > 170) no('turns in fives'); return { k: 'turn', v: m.turn, n: Math.ceil(Math.abs(m.turn) / 10), word: 'Turn ' + Math.abs(m.turn) + '°', past: 'turned' }; } if (m.slide) { if (!int(Math.abs(m.slide), 1, 10)) no('hops 1 to 10 columns'); return { k: 'slide', v: m.slide, n: 3, word: 'Slide ' + Math.abs(m.slide), past: 'slid' }; } if (m.flip) return { k: 'flip', n: 1, word: 'Flip', past: 'flipped' }; no('has a move that is not a slide, a turn or a flip'); });
        r.ans = r.deg; r.far = sum(r.moves.map(function (m) { return m.k === 'turn' ? Math.abs(m.v) : 0; })); r.trap = r.deg + r.far; if (!r.far || r.trap > 180) no('needs a turn, and legs and turns together at most 180'); if (r.hide && r.moves[0].k !== 'turn') no('with `hide` needs a turn');
        var i, h; for (i = 0; i <= r.n; i++) { h = KIND.legs.pose(r, i).h; if (h[0] < 3.4 || h[0] > 12.6) no('hops out of the field: keep him between columns 3.5 and 12.5'); } return r;
      },
      // hub in tiles, the first leg at s, the other at s + deg. sx: squeezed while he flips
      pose: function (r, t) { var h = r.at.slice(), s = r.from, sx = 1, air = 0, w = where(r, t), i; for (i = 0; i <= w[0]; i++) { var m = r.moves[i], k = i < w[0] ? 1 : w[1]; if (m.k === 'turn') s += m.v * k; else if (m.k === 'slide') { h[0] += m.v * k; if (i === w[0]) air = Math.sin(PI * k); } else if (k >= 0.5) { s = 180 - s - r.deg; sx = i === w[0] ? -Math.cos(PI * k) : 1; if (i === w[0]) air = Math.sin(PI * k); } else { sx = Math.cos(PI * k); air = Math.sin(PI * k); } } return { h: h, s: s, sx: sx, air: air }; },
      grip: function (r, t) { var q = KIND.legs.pose(r, t), m = r.moves[where(r, t)[0]], h = [X_(q.h[0]), Y_(q.h[1])]; return m.k === 'turn' ? polar(h, m.v > 0 ? q.s + r.deg : q.s, R) : h; },
      wedge: function (h, a, b, rr) { var p = polar(h, a, rr), q = polar(h, b, rr); return 'M' + r2(h[0]) + ' ' + r2(h[1]) + 'L' + r2(p[0]) + ' ' + r2(p[1]) + 'A' + rr + ' ' + rr + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + r2(q[0]) + ' ' + r2(q[1]) + 'Z'; },
      // everything between his boots is pressed flat
      parts: function (r, t) { var out = [], i; for (i = 0; i < r.moves.length; i++) { var t0 = before(r, i), m = r.moves[i], q, z; if (t < t0 && i) break; q = KIND.legs.pose(r, t0 + (i && r.moves[i - 1] ? 1e-6 : 0)); if (m.k === 'turn') { z = q.s + m.v * Math.max(0, Math.min(1, (t - t0) / m.n)); out.push([q.h, Math.min(q.s, z), Math.max(q.s, z) + r.deg]); } else { if (!i) out.push([q.h, q.s, q.s + r.deg]); if (t >= t0 + m.n) { z = KIND.legs.pose(r, t0 + m.n - 1e-7); out.push([z.h, z.s, z.s + r.deg]); } } } return out; },
      mark: function (r, t) { return KIND.legs.parts(r, t).map(function (q) { var h = [X_(q[0][0]), Y_(q[0][1])], s = D.path(KIND.legs.wedge(h, q[1], q[2], R), FLAT, 'stroke="#6d4f14" stroke-width=".6"'), k, a, e, z; [6, 9.500, 13, 16.500].forEach(function (rr) { e = polar(h, q[1], rr); z = polar(h, q[2], rr); s += D.path('M' + r2(e[0]) + ' ' + r2(e[1]) + 'A' + rr + ' ' + rr + ' 0 ' + (q[2] - q[1] > 180 ? 1 : 0) + ' 1 ' + r2(z[0]) + ' ' + r2(z[1]), 'none', 'stroke="#e0bd5a" stroke-width=".5" stroke-dasharray="2 1.2"'); }); for (a = q[1]; a <= q[2] + 0.01; a += 10) { e = polar(h, a, R); z = polar(h, a, R - 1.6); s += D.line(e[0], e[1], z[0], z[1], '#8a651a', 0.4); } return s; }).join(''); },
      size: function (r) { var i = r.moves.length - 1; while (r.moves[i].k !== 'turn') i -= 1; var q = KIND.legs.pose(r, before(r, i) + 1e-6), m = r.moves[i], h = [X_(q.h[0]), Y_(q.h[1])], a = Math.min(q.s, q.s + m.v), b = Math.max(q.s, q.s + m.v) + r.deg, e = polar(h, a, R + 1.6), z = polar(h, b, R + 1.6), c = polar(h, (a + b) / 2, R - 6); return D.path('M' + r2(e[0]) + ' ' + r2(e[1]) + 'A' + (R + 1.6) + ' ' + (R + 1.6) + ' 0 0 1 ' + r2(z[0]) + ' ' + r2(z[1]), 'none', 'stroke="#ffffff" stroke-width=".8"') + tag(c[0], c[1], 'mark ' + (r.deg + Math.abs(m.v)) + '°', GOLD); },
      leg: function (h, a, len, c) { var e = polar(h, a, len), s = D.line(h[0], h[1], e[0], e[1], '#3f8f2f', 3) + D.line(h[0], h[1], e[0], e[1], c || '#8fe04a', 2.2); return s + '<g transform="translate(' + r2(e[0]) + ' ' + r2(e[1]) + ') rotate(' + r2(a) + ')">' + D.rect(-2.6, -1.7, 3.6, 3.4, '#8a4b2a', 0.8) + D.rect(-0.4, -1.7, 1.6, 4.6, '#6d3518', 0.8) + '</g>'; },
      thing: function (r, t, X) { var q = KIND.legs.pose(r, t), h = [X_(q.h[0]), Y_(q.h[1]) - q.air * 5], c = polar([0, 0], q.s + r.deg / 2, 10.500), s = '<g transform="translate(' + r2(h[0]) + ' ' + r2(h[1]) + ') scale(' + r2(Math.max(0.05, Math.abs(q.sx))) + ' 1)">' + D.path(KIND.legs.wedge([0, 0], q.s, q.s + r.deg, R - 1), LIME, 'opacity=".22"') + KIND.legs.leg([0, 0], q.s, R) + KIND.legs.leg([0, 0], q.s + r.deg, R) + '</g>'; return s + (q.air < 0.1 ? tag(h[0] + c[0], h[1] + c[1], r.deg + '°', '#fff8ea', 4) : '') + P.at(h[0], h[1] - 1, 0.95, head(q.air > 0.3 ? 'wow' : 'calm', X.pick())); },
      // the trousers, open n degrees, hanging down from the belt
      wear: function (h, n, o) { var len = 17, a = 90 - n / 2, b = 90 + n / 2, s = '', g = P.grad(['#7fb2ff', '#3f6fe0', '#2a4bb0']), L = function (q) { var e = polar([0, 0], q, len), c = polar([0, 0], q + 90, 3.1), f = polar([0, 0], q + 90, 3.7); return D.poly([[c[0], c[1]], [e[0] + f[0], e[1] + f[1]], [e[0] - f[0], e[1] - f[1]], [-c[0], -c[1]]], g.url, 'stroke="#1c2f78" stroke-width=".5"') + D.line(e[0] + f[0] * 0.9, e[1] + f[1] * 0.9, e[0] - f[0] * 0.9, e[1] - f[1] * 0.9, '#cfe0ff', 1); }; s += g.def; if (o.cloth) s += D.path(KIND.legs.wedge([0, 0], a, b, len - 2), '#5d8cf0', 'opacity=".75" stroke="#1c2f78" stroke-width=".4"'); s += L(a) + L(b) + D.circ(0, 0, 3.2, '#3f6fe0') + D.rect(-4.2, -3.4, 8.4, 2.4, '#8a4b2a', 0.6) + D.rect(-1.1, -3.6, 2.2, 2.8, GOLD, 0.4); return P.at(h[0], h[1], 1, o.turn ? '<g transform="rotate(' + r2(o.turn) + ')">' + s + '</g>' : s); },
      say: function (r) { return r.hide ? 'Pull his new trousers open, just as wide as his step.' : 'Push Zork along the plan. Then pull his trousers open.'; },
      ask: function (r) { return r.hide ? 'Zork ran off! His mark is ' + r.trap + '° wide. He turned ' + r.far + '°. How wide is his step?' : 'His step is ' + r.deg + '° wide. Move him, then open his trousers just as wide.'; },
      action: 'Put them on!',
      win: function (r) { return r.hide ? r.trap + '° is the mark and ' + r.far + '° is the turn. ' + r.trap + '° − ' + r.far + '° = ' + r.deg + '°, his step.' : 'He ' + list(did(r)) + ', and his step is still ' + r.deg + '° wide.'; },
      why: function (r) { return 'You counted the ' + (r.moves.filter(function (m) { return m.k === 'turn'; }).length > 1 ? 'turns' : 'turn') + ' too. That is how far he spun, not how wide his step is.'; },
      tell: function (r, n) { return n === r.trap ? null : n > r.deg ? 'That is ' + (n - r.deg) + '° too wide. His step did not open on the way.' : 'That is ' + (r.deg - n) + '° too narrow. His step did not close on the way.'; },
      lesson: function (r, L) { return r.hide ? ['The mark is ' + r.trap + '° wide. His step and his turn made it together.', { at: Math.min(2, L), say: 'Take the turn away: ' + r.trap + '° − ' + r.far + '° = ' + r.deg + '°.' }, { at: L, say: 'Turning does not open an angle. It is ' + r.deg + '°.' }] : ['Before the move his legs are ' + r.deg + '° apart.', { at: Math.min(3, r.n), say: 'Both legs move together, so the angle stays.' }, { at: r.n + 1, say: 'The mark is wider, but his step is still ' + r.deg + '°.' }]; }
    }
  };

  S.shell.add('cropcircle', function (spec) {
    var kd = function (r) { return KIND[r.kind]; }, of = function (key) { return function (G) { var v = kd(G.r)[key]; return typeof v === 'function' ? v(G.r) : v; }; }, pulls = function (r) { return Math.round((r.ans - kd(r).first) / (r.by || kd(r).by)); };
    return K.build('cropcircle', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🪖', '🎧'], pickKey: 'hats', pickLabel: 'The pilot wears this', lines: ['What does the pilot wear tonight?', 'Start the engine! Tap 3 times.'], intro: 'Pick a hat for the pilot. Then start the engine.', host: '👨‍🌾', hostLabel: 'The farmer, who knows everything', emoji: '🛸', done: 'By morning it is all over the news.', last: 'Last pattern before sunrise. No help.', askSize: 3.9, cheerAt: [50, 40],
      like: function (r) { return r.kind + (r.hide ? 'hide' : r.moves.map(function (m) { return m.k; }).join('')); },
      read: function (o, name) { var no = function (t) { fail('cropcircle', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: plank or legs'); var r = KIND[o.kind].read(o, no); r.kind = o.kind; if (r.ans === KIND[o.kind].first) no('needs a bigger ' + o.kind); return r; },
      data: function (G) { return { go: G.r.hide ? G.r.n : 0, n: kd(G.r).first, pulled: false }; }, say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), tell: function (G, d) { return kd(G.r).tell(G.r, d.n); },
      how: function (G) { var r = G.r, p = r.kind === 'plank'; return r.hide ? ['Only the mark is left. ' + (p ? 'The plank' : 'His step') + ' and the ' + (p ? 'slide' : 'turn') + ' made it together.', { at: 1, say: 'Pull the ' + (p ? 'limo' : 'trousers') + ' to the size of the ' + (p ? 'plank' : 'step') + ' alone.' }] : [p ? 'Push the plank through the wheat, like the plan says.' : 'Push his boot round. He spins on his heel.', { at: r.n, say: p ? 'Now pull the limo as long as the plank.' : 'Now open the trousers as wide as his step.' }]; },
      lesson: function (G) { return kd(G.r).lesson(G.r, pulls(G.r)); },
      steps: function (G, slip) { var r = G.r, k = kd(r); return (r.hide ? [] : run('push', r.n)).concat(run('more', Math.round(((slip ? r.trap : r.ans) - k.first) / (r.by || k.by)))); },
      check: function (r, d) { return d.go >= r.n && d.n === r.ans; }, trap: function (r, d) { return d.go >= r.n && d.n === r.trap; }, ready: function (r, d) { return d.go >= r.n && d.pulled; },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, k = kd(r), leggy = r.kind === 'legs', V = K.view(X, 0, 24, 100, 82, 3), V0 = K.view(X, 0, 24, 100, 82, 3, true), t = d.go, stop = null, show = null, X0 = 7, LY = 95.500, BELT = [50, 87.500], glide = null, tuft = null;
        var COWS = leggy ? [[8, 97], [92, 97], [18, 99], [82, 99], [28, 97]] : [[91, 70], [80, 71], [69, 70], [58, 71], [47, 70]];
        var paint = function () {
          var s = field(r.road) + (r.e > 1 ? tag(87, 29, '1 tile = ' + r.e, GOLD, 3) : ''), help = X.teach >= 2 || X.help, now = where(r, t)[0], done = t >= r.n - 1e-6, w = show || {}; s += k.mark(r, t); if (r.hide || (done && (X.help || X.won() || X.demo))) s += k.size(r);
          if (r.hide && !show) s += D.pic('💨', leggy ? 86 : 88, 34, 9);
          // the hand's way: where the next push goes
          if (!done && !show && X.started()) { var a = k.grip(r, t), b = k.grip(r, Math.min(r.n - 1e-6, before(r, now) + r.moves[now].n - 1e-6)); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 4) { if (r.moves[now].k === 'turn') { var h = leggy ? k.pose(r, t).h : k.pose(r, t).a, c = [X_(h[0]), Y_(h[1])], rr = Math.hypot(a[0] - c[0], a[1] - c[1]), cw = r.moves[now].v > 0 ? 1 : 0; s += D.path('M' + r2(a[0]) + ' ' + r2(a[1]) + 'A' + r2(rr) + ' ' + r2(rr) + ' 0 0 ' + cw + ' ' + r2(b[0]) + ' ' + r2(b[1]), 'none', 'stroke="#ffffff" stroke-width=".9" stroke-dasharray="1.6 1.6"') + D.circ(b[0], b[1], 1.8, '#ffffff', 'class="k-glow"'); } else s += D.line(a[0], a[1], b[0], b[1], '#ffffff', 0.9, 'stroke-dasharray="1.6 1.6"') + D.circ(b[0], b[1], 1.8, '#ffffff', 'class="k-glow"'); } }
          if (!r.hide && !w.took) s += k.thing(r, t, X);
          var bar = plan(r, done && !r.hide ? 9 : r.hide ? -1 : now, r.hide, leggy ? 70.500 : 0), card = w.card || '';
          if (leggy) {
            s += bar + cows(X, COWS, card); var at = w.at || BELT, up = w.lift || 0; if (w.took) { var hh = [at[0], at[1] - 2 - up]; if (w.wide) s += k.wear([hh[0], hh[1] + 1.5], d.n, { cloth: true, turn: w.turn }); s += '<g transform="rotate(' + r2(w.turn || 0) + ' ' + r2(hh[0]) + ' ' + r2(hh[1]) + ')">' + k.leg(hh, 90 - r.deg / 2, R - 1) + k.leg(hh, 90 + r.deg / 2, R - 1) + '</g>'; if (!w.wide) s += w.rip ? k.wear([hh[0] - 7 * w.rip, hh[1] + 1.5 + 5 * w.rip], d.n, { turn: 26 * w.rip }) + D.path('M' + (hh[0] - 4) + ' ' + (hh[1] - 1) + 'h8l2.400 6h-4.600l-1.800 -2.400 -1.800 2.400h-4.600z', '#ff9ec4', 'stroke="#b8447a" stroke-width=".4"') + D.circ(hh[0] - 2, hh[1] + 2, 0.7, '#ffffff') + D.circ(hh[0] + 2.2, hh[1] + 1.6, 0.7, '#ffffff') : k.wear([hh[0], hh[1] + 1.5], d.n, {}); s += P.at(hh[0], hh[1] - 5.5, 0.95, head(w.mood || 'calm', X.pick())); }
            else { s += k.wear(BELT, d.n, {}); s += tag(BELT[0], BELT[1] - 3.900, d.n + '°', LIME, 4.4); if (X.step() === 2 && t >= r.n) { var e = polar(BELT, 90 - d.n / 2, 17); s += D.circ(e[0], e[1], 2.2, '#ffffff', 'stroke="' + INK + '" stroke-width=".5" class="k-glow"'); } }
          } else {
            s += bar; if (!w.gone) { var y = LY - (w.lift || 0), ins = ''; if (w.took) ins = k.board([X0 + (w.dx || 0), y - 2.300], [X0 + (w.dx || 0) + r.len * U, y - 2.300], 0); var cow = w.cow ? D.pic('🐄', X0 + (r.len + (d.n - r.len) / 2) * U, y - 4 - (1 - w.cow) * 26, Math.max(8, Math.min(12, (d.n - r.len) * U))) : ''; s += k.limo(X0, y, d.n, { hat: X.pick(), mood: w.mood, inside: ins + cow }); if (w.took && r.len > d.n) s += k.board([X0 + d.n * U + 0.1, y - 2.300], [X0 + r.len * U, y - 2.300], 0) + P.flag(X0 + r.len * U - 1, y - 3, 0.5, '#ff5d73'); if (!show) s += tag(X0 + d.n * U / 2, y - 3, String(d.n * (r.e || 1)), LIME, 4.4) + (X.step() === 2 && t >= r.n ? D.circ(X0 + d.n * U + 6.6, y + 3, 2.2, '#ffffff', 'stroke="' + INK + '" stroke-width=".5" class="k-glow"') : ''); } s += cows(X, COWS, card);
          }
          if (tuft && tuft[1] < 74) s += D.oval(tuft[0], tuft[1], 3.4, 1.8, FLAT, 'opacity=".8"') + [-2, -1, 0, 1, 2].map(function (q) { return D.line(tuft[0] + q * 0.7, tuft[1] + 0.8, tuft[0] + q * 1.9, tuft[1] - 2.2 + Math.abs(q) * 0.7, '#e0b64c', 0.5); }).join('');
          if (w.fly) s += w.fly; V.set(s);
        };
        var home = function () { if (stop) stop(); stop = null; show = null; };
        var seek = function () { if (glide) glide(); var a = t; glide = tween(X, 170, function (q) { t = a + (d.go - a) * q; paint(); }); };
        // ---- hands: push the thing, then pull
        var push = function (n) { if (d.go >= r.n) return false; var was = where(r, d.go)[0]; d.go = Math.min(r.n, d.go + (n || 1)); d.moved = true; var g = k.grip(r, d.go); sound(r.moves[was].k === 'flip' ? 'toot' : 'tick'); fx.boom(st, 'dust', g[0], g[1], { n: 6, colors: ['#ffe9a3', '#e0b64c', '#c9992f'] }); if (d.go >= r.n) { sound('ding'); X.later(300, function () { if (!d.pulled) X.say(leggy ? 'Neat! Now open his trousers as wide as his step.' : 'Neat! Now pull the limo as long as the plank.'); }); } seek(); return true; };
        var pull = function (v) { v = Math.max(k.first, Math.min(k.max, v)); if (v === d.n) return false; d.n = v; d.pulled = d.moved = true; return true; };
        var pk = X.key('push', r.hide ? 'Only a mark left' : 'Push ▶', 24, 44, !r.hide, r.hide ? 'The thing is gone. Look at the mark' : 'Push one step', function () { if (show) home(); if (r.hide) { sound('no'); X.say(leggy ? 'Zork is gone. Work it out from his mark.' : 'The plank is gone. Work it out from the mark.'); return; } if (!push()) { sound('no'); X.say(leggy ? 'All done. Now open the trousers.' : 'All done. Now pull the limo.'); } }, r.hide ? 3.800 : 4.600, 114);
        var pm = [['less', '−', 60, -1], ['more', '+', 85, 1]], lit = null; pm.forEach(function (q) { q[4] = X.key(q[0], q[1], q[2], 23, false, (q[3] < 0 ? 'Smaller' : 'Bigger'), function () { home(); if (d.go < r.n) { sound('no'); X.say('First push. The plan is up there.'); return; } sound(pull(d.n + q[3] * (r.by || k.by)) ? 'tick' : 'no'); }, 6, 114); });
        var mode = '', off = 0; K.touch(st, { x: 1, y: 26, w: 98, h: 79, z: 11, on: function () { return X.started() && !X.won(); },
          start: function (p) { home(); mode = ''; if (d.go < r.n) { var g = k.grip(r, d.go), h = leggy ? [X_(k.pose(r, d.go).h[0]), Y_(k.pose(r, d.go).h[1])] : g; if (p[1] < 76 && (Math.hypot(g[0] - p[0], g[1] - p[1]) < 13 || Math.hypot(h[0] - p[0], h[1] - p[1]) < 12)) { mode = 'push'; if (leggy && r.moves[where(r, d.go)[0]].k === 'flip') { mode = ''; push(1); X.draw(); st.changed(); return; } } } else if (p[1] > 76) { mode = 'pull'; off = leggy ? 0 : X0 + d.n * U - p[0]; } if (!mode) { K.nope(st, p[0], p[1]); tuft = p; X.draw(); X.later(900, function () { tuft = null; }); return; } sound('pop'); X.draw(); },
          value: function () { return mode === 'push' ? d.go : d.n; },
          want: function (x, y) {
            if (!mode) return null; if (mode === 'pull') { if (!leggy) return Math.max(1, Math.min(14, Math.round((x + off - X0) / U / r.by) * r.by)); var a = Math.abs(Math.atan2(x - BELT[0], Math.max(0.01, y - BELT[1])) * 180 / PI); if (y < BELT[1]) a = 90; return Math.max(10, Math.min(180, Math.round(a * 2 / r.by) * r.by)); }
            // the push that is nearest to the finger, never far ahead and never back
            var best = d.go, e = 1e9, i; for (i = d.go; i <= Math.min(r.n, d.go + 3); i++) { var g = k.grip(r, i === before(r, where(r, d.go)[0]) + r.moves[where(r, d.go)[0]].n ? i - 1e-6 : i), q = Math.hypot(g[0] - x, g[1] - y); if (q < e - 0.01) { e = q; best = i; } } return best;
          },
          set: function (v) { if (mode === 'push') { if (v > d.go) push(v - d.go); if (d.go >= r.n) mode = ''; } else if (pull(v)) sound('tick'); X.draw(); st.changed(); } });
        var toy = function (n) { return '<svg viewBox="-17 -20 34 36" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + (n ? D.poly([[-5, 2], [5, 2], [5 + n * 3, 16], [-5 - n * 3, 16]], LIME, 'opacity="' + (0.15 + n * 0.12) + '"') : '') + P.at(0, -n * 1.5, 1.4, saucer(0, 0, 1, X.pick(), n > 2 ? 'yay' : 'calm')) + (n > 1 ? D.pic('🐄', 0, 13 - n * 1.4, 7, 'class="k-bob"') : '') + '</svg>'; };
        X.play({ html: toy(0), w: 62, h: 66, x: 50, y: 66, label: 'The saucer', hand: [58, 78], onTap: function (n, sp) { sp.set({ html: toy(n), w: 62, h: 66 }); fx.boom(st, 'spark', 50, 70, { n: 10 + n * 8, colors: [LIME, '#ffffff'] }); if (n > 2) sound('toot'); } });
        // the thing flies over and goes in, whatever the child has made
        var load = function (good) {
          home(); var from = k.pose(r, r.n - 1e-6), a, b, to, big = d.n > r.ans; show = { mood: 'calm' }; sound('toot');
          var land = function () {
            show.fly = ''; show.took = true; show.card = good ? '10' : big ? '3' : '1'; show.mood = good ? 'yay' : 'wow'; sound(good ? 'yes' : 'chop'); paint();
            if (leggy) {
              if (good) { fx.boom(st, 'star', BELT[0], BELT[1], { n: 24 }); stop = tween(X, 1100, function (q) { show.lift = Math.abs(Math.sin(q * 9.4)) * 4 * (1 - q); show.turn = Math.sin(q * 12) * 5 * (1 - q); paint(); }); return; }
              if (big) { show.wide = true; fx.note(st, 50, 74, 'WHOOSH', '#ffffff'); stop = tween(X, 2300, function (q) { show.lift = q * q * 60; show.at = [BELT[0] + Math.sin(q * 7) * 14 * q, BELT[1]]; show.turn = Math.sin(q * 9) * 16; paint(); }); return; }
              fx.note(st, 50, 74, 'RRRIP', '#ffffff'); fx.boom(st, 'dust', BELT[0], BELT[1], { n: 12, colors: ['#7fb2ff', '#3f6fe0'] }); stop = tween(X, 420, function (q) { show.rip = q; paint(); }); return;
            }
            if (good) { fx.boom(st, 'spark', X0 + r.len * U / 2, LY - 4, { n: 30, colors: [LIME, '#ffffff'] }); stop = tween(X, 700, function () {}, function () { stop = tween(X, 1000, function (q) { show.lift = q * q * 120; paint(); }, function () { show.gone = true; paint(); }); }); return; }
            if (big) { stop = tween(X, 650, function (q) { show.dx = Math.sin(q * 14) * (1 - q) * Math.min(6, (d.n - r.len) * U / 2); paint(); }, function () { show.dx = 0; stop = tween(X, 420, function (q) { show.cow = 0.01 + q * 0.99; paint(); }, function () { fx.shake(st, 0.8); sound('toot'); fx.note(st, X0 + (r.len + d.n) / 2 * U, LY - 15, 'MOO', '#ffffff'); }); }); return; }
            fx.shake(st, 0.9); fx.note(st, X0 + r.len * U, LY - 13, 'CLONK', '#ffffff');
          };
          if (leggy) { var h0 = [X_(from.h[0]), Y_(from.h[1])], s0 = from.s + r.deg / 2, turn = ((90 - s0) % 360 + 540) % 360 - 180; show.took = true; show.fly = ''; var real = show; stop = tween(X, 620, function (q) { real.took = 'no'; var h = [h0[0] + (BELT[0] - h0[0]) * q, h0[1] + (BELT[1] - 2 - h0[1]) * q - Math.sin(q * PI) * 6], m = s0 + turn * q; real.fly = k.leg(h, m - r.deg / 2, R - 1) + k.leg(h, m + r.deg / 2, R - 1) + P.at(h[0], h[1] - 2, 0.95, head('wow', X.pick())); real.took = false; r.hidden = true; paint(); }, function () { r.hidden = false; land(); }); return; }
          a = r.hide ? [80, 20] : [X_(Math.min(from.a[0], from.b[0])), Y_(from.a[1])]; b = r.hide ? [80 + r.len * U * 0.7, 10] : [X_(Math.max(from.a[0], from.b[0])), Y_(from.b[1])]; to = [[X0, LY - 2.300], [X0 + r.len * U, LY - 2.300]];
          stop = tween(X, 620, function (q) { var hop = Math.sin(q * PI) * 5; show.fly = k.board([a[0] + (to[0][0] - a[0]) * q, a[1] + (to[0][1] - a[1]) * q - hop], [b[0] + (to[1][0] - b[0]) * q, b[1] + (to[1][1] - b[1]) * q - hop], 0); r.hidden = true; paint(); }, function () { r.hidden = false; land(); });
        };
        // while it flies it is not in the field any more
        var thing = k.thing; k = Object.assign({}, k, { thing: function (a, b, c) { return r.hidden || show && show.took ? '' : thing(a, b, c); } });
        return {
          draw: function () { var done = d.go >= r.n; if (done !== lit) { lit = done; if (!r.hide) pk.set({ html: K.tile(done ? 'All pushed' : 'Push ▶', !done, done ? 3.800 : 4.600), w: 44, h: 12 }); pm[1][4].set({ html: K.tile('+', done, 6), w: 23, h: 12 }); pm[0][4].set({ html: K.tile('−', done, 6), w: 23, h: 12 }); } if (!glide || fx.calm) t = d.go; V0.set(X.step() === 0 ? D.poly([[42, 62], [58, 62], [72, 92], [28, 92]], LIME, 'opacity=".28"') + P.at(50, 58, 2.4, saucer(0, 0, 1, X.pick(), 'calm')) + D.pic('🐄', 50, 84, 13, 'class="k-bob"') : ''); paint(); },
          point: function () { if (show || !X.teach && !X.help && !X.demo) return null; if (d.go < r.n) { var g = k.grip(r, d.go); return [g[0] + 2, g[1] + 6]; } if (!X.help && !X.demo && d.pulled) return null; return d.n === r.ans ? null : d.n < r.ans ? [87, 119] : [62, 119]; },
          miss: function () { load(false); X.later(6200, function () { home(); }); },
          win: function () { load(true); X.say(leggy ? 'A perfect fit! The cows are speechless.' : 'In it goes, and off they fly. Even the cows clap.'); X.sk.after(900, function () { fx.boom(st, 'star', 80, 66, { n: 18 }); }); if (X.solo) X.sk.after(1700, function () { fx.finale(X, [LIME, GOLD, '#ff9f6b', '#ffffff']); }); },
          begin: function () { X.draw(); }
        };
      }
    });
  });
})();
