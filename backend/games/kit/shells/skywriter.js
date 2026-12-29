/* Sidekick game shell: skywriter. Sky Writer. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A little red plane, a sunny valley and a crowd on the hill that reads out loud whatever the child puts in the sky.
     n: 17, trap: 71                          write it: fly from dot to dot, the smoke makes the numeral.   trap: '3m' is a backward 3
     n: 12, flags: [1, 2, 5], trap: 21        hang the number flags on the rope. A tap turns a flag, so a 6 becomes a 9
     n: 112, base: 100, puffs: [12, 21, 2]    park a cloud on top of the zeros: 100 and 12 is 112.          trap: '10012'
     tens: 3, ones: 4, trap: 43               geese land on two clouds: flocks of ten and single geese.     first: 'ones' tells the single geese first
   Round keys: one of the four sets above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), pilots (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;

  // Captain Clover, the rabbit in the tower: a leather flying cap, goggles up, and a red scarf
  var bunny = function (m) {
    var f = P.grad(['#ffffff', '#fdeee0', '#efd3bf'], 'ball'), c = P.grad(['#b9713f', '#8a4e2a']), eye = m === 'yay' ? '<path d="M31 63q6 -9 12 0M57 63q6 -9 12 0" fill="none" stroke="#3a2430" stroke-width="3.4" stroke-linecap="round"/>' : D.oval(37, 62, m === 'oh' ? 5.4 : 4.6, m === 'oh' ? 7 : 5.8, '#3a2430') + D.oval(63, 62, m === 'oh' ? 5.4 : 4.6, m === 'oh' ? 7 : 5.8, '#3a2430') + D.circ(38.6, 59.4, 1.8, '#fff') + D.circ(64.6, 59.4, 1.8, '#fff');
    var ear = function (x, r) { return '<g transform="rotate(' + r + ' ' + x + ' 40)">' + D.oval(x, 20, 9.4, 23, '#f7e2d2') + D.oval(x, 21, 9, 22, '#fffaf4') + D.oval(x, 23, 4.4, 15, '#ffb3bf') + '</g>'; };
    return f.def + c.def + ear(35, m === 'oh' ? -40 : -12) + ear(65, m === 'yay' ? 20 : m === 'oh' ? 34 : 10) + '<path d="M26 88q24 12 48 0l3 8q-27 12 -54 0z" fill="#ef4a3c"/><path d="M66 92l14 -2 3 9 -13 1z" fill="#c22f36"/>' + D.oval(50, 62, 33, 29, f.url) + '<path d="M17.6 58Q16 32 50 31.4T82.4 58Q74 47 50 47T17.6 58z" fill="' + c.url + '"/><path d="M17 57q-3 14 4 21 4 -10 2 -22zM83 57q3 14 -4 21 -4 -10 -2 -22z" fill="#8a4e2a"/>' + [38, 62].map(function (x) { return D.circ(x, 41, 9.4, '#f2b73a') + D.circ(x, 41, 7, '#7fd0fa') + '<path d="M' + (x - 4) + ' 43q0 -6 5 -6.6" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>'; }).join('') + D.rect(46, 39.4, 8, 3, '#c9862a', 1.4)
      + eye + D.oval(28, 72, 5, 3.2, '#ff9fb0', 'opacity=".7"') + D.oval(72, 72, 5, 3.2, '#ff9fb0', 'opacity=".7"') + '<path d="M46.4 69.6h7.2l-3.6 4z" fill="#ff7f96"/>' + (m === 'oh' ? D.oval(50, 80, 3.4, 4.4, '#7a2f3e') : m === 'yay' ? '<path d="M41 75.4q9 3 18 0 -1 10 -9 10t-9 -10z" fill="#7a2f3e"/><rect x="46.6" y="76" width="6.8" height="4.4" rx="1" fill="#ffffff"/>' : '<path d="M42 75.6q4 4 8 -.6 4 4.6 8 .6" fill="none" stroke="#3a2430" stroke-width="2.2" stroke-linecap="round"/><rect x="47.4" y="77" width="5.2" height="4" rx="1" fill="#ffffff" stroke="#e6cfc0" stroke-width=".5"/>');
  };
  K.look('skywriter', { world: 'sky|none|0||wood|0', host: '🐰', fx: 'whoosh', face: bunny, art: function (p) {
    var g = P.grad(['#2fa4ea', '#7fd0fa', '#d9f3ff', '#fff3d2']), T = p.T, y = p.top + 82, i, s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', far = P.grad(['#a9dcc8', '#8ccfae']), a = P.grad(['#f7dc7a', '#e9c257']), b = P.grad(['#9ad66b', '#6fbf57']), c = P.grad(['#7ccc5c', '#4ea84b']);
    s += P.sun(15, p.top - 5, 5.2) + P.face(15, p.top - 5.6, 0.62, 'happy', '#8a4b12');
    s += P.cloud(66, p.top + 30, 0.9, '#f3fbff', 'opacity=".55"') + P.cloud(8, p.top + 50, 1.1, '#f3fbff', 'opacity=".5"') + P.cloud(95, p.top + 60, 1.2, '#f3fbff', 'opacity=".5"');
    s += far.def + a.def + b.def + c.def + D.path('M0 ' + (y - 3) + 'Q14 ' + (y - 13) + ' 30 ' + (y - 5) + 'T62 ' + (y - 7) + 'T100 ' + (y - 9) + 'V' + T + 'H0Z', far.url);
    s += D.path('M0 ' + (y + 2) + 'Q22 ' + (y - 8) + ' 46 ' + (y + 1) + 'V' + (y + 20) + 'H0Z', a.url); for (i = 0; i < 6; i++) s += D.path('M' + (2 + i * 7) + ' ' + (y + 12) + 'Q' + (7 + i * 6) + ' ' + (y + 2) + ' ' + (12 + i * 5) + ' ' + (y - 2.4 + Math.abs(i - 2)), 'none', 'stroke="#d3a63c" stroke-width=".5" opacity=".6"');
    s += D.path('M38 ' + (y + 4) + 'Q70 ' + (y - 9) + ' 100 ' + (y - 1) + 'V' + (y + 24) + 'H38Z', b.url) + P.house(83, y + 1.6, 0.66, '#fff1d6', '#e4572e') + P.tree(92, y + 1.4, 0.56) + P.tree(73, y + 0.6, 0.44, '#74c25a') + P.pine(7, y + 1, 0.5, '#4f9f74') + P.pine(12, y, 0.42, '#5cab80');
    s += D.path('M0 ' + (y + 10) + 'Q30 ' + (y + 2) + ' 58 ' + (y + 9) + 'T100 ' + (y + 8) + 'V' + T + 'H0Z', c.url) + P.grass(0, y + 15, 100, '#8ed765', 34); for (i = 0; i < 9; i++) s += P.flower(4 + i * 11.6 + (i % 2) * 2, T - 3 - (i % 3) * 3, 0.42, ['#ff7aa2', '#ffffff', '#ffd23f'][i % 3]);
    return s + P.grass(0, T - 1, 100, '#3f8f41', 44);
  } });

  // ---- numerals drawn with one brush, in a box 10 wide and 16 tall, so they can be made of smoke
  var GLYPH = ['M5 0C1.4 0 0 4 0 8S1.4 16 5 16 10 12 10 8 8.6 0 5 0Z', 'M2.4 3.4L6 0V16', 'M.4 4.2C.6 1.5 2.6 0 5 0 7.8 0 9.6 1.8 9.6 4.4 9.6 8 5 10.6 .2 16H10', 'M.6 2.6C1.6 .9 3 0 5 0 7.8 0 9.4 1.6 9.4 3.8 9.4 6.2 7.4 7.5 4.4 7.5 7.8 7.5 10 9 10 11.6 10 14.4 7.8 16 5 16 2.8 16 1 15 0 13.2', 'M7.6 16V0L0 11H10.4', 'M9 0H1.8L1 7.2C2 6.3 3.4 5.8 5 5.8 8 5.8 10 7.8 10 10.8 10 14 7.8 16 4.8 16 2.6 16 1 15.2 0 13.6', 'M8 0C3 2.4 0 6.6 0 11 0 14.2 2.2 16 5 16S10 14.2 10 11 7.8 6.4 5 6.4 .4 8.2 0 11', 'M0 0H10L3.6 16', 'M5 7.4C2.4 7.4 .8 5.8 .8 3.7S2.4 0 5 0 9.2 1.6 9.2 3.7 7.6 7.4 5 7.4C2 7.4 0 9.2 0 11.7S2 16 5 16 10 14.2 10 11.7 8 7.4 5 7.4Z', 'M10 5C10 1.8 7.8 0 5 0S0 1.8 0 5 2.2 9.6 5 9.6 9.6 7.8 10 5C10 9.4 7 13.6 2 16'];
  var puffy = function (d, c, w) { return D.path(d, 'none', 'stroke="#1d6fa8" stroke-opacity=".28" stroke-width="' + w * 1.28 + '" transform="translate(.3 .7)"') + D.path(d, 'none', 'stroke="' + c + '" stroke-width="' + w + '"') + D.path(d, 'none', 'stroke="' + c + '" stroke-width="' + w * 1.42 + '" stroke-dasharray=".01 ' + w * 1.05 + '"') + D.path(d, 'none', 'stroke="#ffffff" stroke-opacity=".75" stroke-width="' + w * 0.36 + '" transform="translate(-.2 -.3)"'); };
  var smoke = function (n, x, y, h, c, more) { var s = h / 16; return '<g ' + (more || '') + '><g transform="translate(' + (x - 5 * s) + ' ' + (y - 8 * s) + ') scale(' + s + ')">' + puffy(GLYPH[n], c || '#ffffff', 2.2) + '</g></g>'; };
  // six dots make every numeral: 0 1 on top, 2 3 in the middle, 4 5 at the bottom
  var PATHS = [[1, 0, 2, 4, 5, 3, 1], [1, 3, 5], [0, 1, 3, 2, 4, 5], [0, 1, 3, 2, 3, 5, 4], [0, 2, 3, 1, 3, 5], [1, 0, 2, 3, 5, 4], [1, 0, 2, 4, 5, 3, 2], [0, 1, 3, 5], [2, 0, 1, 3, 5, 4, 2, 3], [3, 2, 0, 1, 3, 5]], FLIP = [1, 0, 3, 2, 5, 4];
  var edge = function (a, b) { return Math.min(a, b) + '' + Math.max(a, b); }, between = function (a, b) { return Math.abs(a - b) === 4 ? [edge(a, (a + b) / 2), edge((a + b) / 2, b)] : [edge(a, b)]; };
  var shape = function (path) { var o = {}, i; for (i = 1; i < path.length; i++) between(path[i - 1], path[i]).forEach(function (e) { o[e] = 1; }); return Object.keys(o).sort().join(); };
  var READ = {}; PATHS.forEach(function (p, n) { READ[shape(p.map(function (k) { return FLIP[k]; }))] = 'm' + n; }); PATHS.forEach(function (p, n) { READ[shape(p)] = String(n); });
  READ['02,24'] = '1'; READ['01,14'] = '7'; READ['01,13,34,45'] = '2'; READ['02,23,24,35,45'] = '6'; READ['01,02,13,23,35,45'] = '9'; READ['01,14,45'] = '2';
  var ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '0 0 twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  var word = function (n) { n = Number(n); return n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : n < 1000 ? ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + word(n % 100) : '') : ''; };

  // the plane has a face of its own, and the pilot the child picked. Nose to the right, 22 wide, centered
  var plane = function (face, mood) {
    var r = P.grad(['#ff8a70', '#ef4a3c', '#c22f36']), c = P.grad(['#fff8e4', '#f2d9a4']);
    return '<svg viewBox="-13 -11 26 20" style="width:100%;height:100%;overflow:visible">' + r.def + c.def + '<path d="M-4 -6.4q-4 -2.4 -8 -.6 2.6 .6 3.4 2 2.4 -1 4.6 0z" fill="#ffd23f"/>' + (face ? D.pic(face, -0.6, -6, 8.4) : '') + '<path d="M-10.6 -2.6l-1.6 -5h3.4l3.2 4.4z" fill="' + r.url + '"/><path d="M-11.4 -2.2q5 -1.4 9.4 -1.2h7q5.6 .4 5.8 3.4 -.2 3.4 -5.4 3.8h-6q-6 -.6 -10.8 -6z" fill="' + r.url + '"/><path d="M-9.4 -.4q8 2.4 19.6 .9 -.8 2.8 -4.8 3.3h-6q-5 -.6 -8.8 -4.2z" fill="' + c.url + '" opacity=".95"/><rect x="-5" y="1.6" width="8.6" height="2.2" rx="1.1" fill="#ffd23f" stroke="#e0a52a" stroke-width=".3"/><path d="M0 4v1.8M4 3.8v2" stroke="#6b4a3a" stroke-width=".6"/><circle cx="0" cy="6.4" r="1.3" fill="#4a3459"/><circle cx="4" cy="6.4" r="1.3" fill="#4a3459"/>'
      + P.face(6.6, -1.2, 0.56, mood || 'happy') + '<ellipse cx="11.6" cy="0" rx=".8" ry="1.2" fill="#ffd23f"/><ellipse class="k-glow" style="animation-duration:.25s" cx="12" cy="0" rx=".9" ry="6" fill="#ffffff" opacity=".7"/></svg>';
  };
  var goose = function (x, y, s) { return P.at(x, y, s, '<ellipse cx="0" cy=".3" rx="2.6" ry="1.6" fill="#ffffff"/><path d="M-2.2 0l-1.8 -1 .8 1.8z" fill="#dfe9f2"/><path d="M-1 -.3q1 -2.6 -1.2 -3.8 3.2 -.2 3.4 3z" fill="#dfe9f2"/><path d="M1.6 .2q1.6 -.4 1.5 -2.4" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/><circle cx="3.1" cy="-2.5" r=".95" fill="#ffffff"/><path d="M3.8 -2.8l1.7 .5 -1.7 .5z" fill="#ff9f43"/><circle cx="3.3" cy="-2.7" r=".22" fill="#2b2d42"/>'); };
  // ten geese on one round raft, two rows of five, so ten can be seen at a glance
  var flock = function (x, y, s) { var o = D.rect(-8.6, -5.2, 17.2, 11.4, '#1f5f9c', 4.6) + D.rect(-8.6, -5.8, 17.2, 11.2, '#3f97d8', 4.6) + D.rect(-7.9, -5.3, 15.8, 9.6, '#62b4ea', 4), i; for (i = 0; i < 10; i++) o += goose(-6.2 + (i % 5) * 3.05, (i < 5 ? -1.4 : 2.9), 0.52); return P.at(x, y, s, o); };
  // the geese the number is about, on rafts of ten (two rows of five), so nobody has to read the word. `big`: the numbers past 20, with a 100 raft and 10 rafts
  var many = function (n, x, y, big) {
    var o = [], w = 0, i, put = function (ww, f) { o.push([w, f]); w += ww + 1.2; }, chip = function (t, cw) { return D.rect(-cw / 2, -2.7, cw, 5.4, '#fffdf4', 2.4, 'stroke="#1f5f9c" stroke-width=".5"') + K.txt(0, 1.75, t, 5, '#1f5f9c'); };
    var frame = function (k) { var c = D.rect(0, -4, 19.6, 9, '#1f5f9c', 2.4) + D.rect(0, -4.6, 19.6, 9, k === 10 ? '#3f97d8' : '#62b4ea', 2.4), j; for (j = 0; j < 10; j++) c += j < k ? goose(2.2 + (j % 5) * 3.74, j < 5 ? -1.5 : 2.6, 0.43) : D.oval(2.5 + (j % 5) * 3.74, j < 5 ? -1.9 : 2.2, 1.2, 0.8, 'rgba(255,255,255,.35)'); return c; };
    var raft = function (ww, t, cols, rows) { var c = D.rect(0, -4, ww, 9, '#1f5f9c', 2.4) + D.rect(0, -4.6, ww, 9, '#3f97d8', 2.4), j; for (j = 0; j < cols * rows; j++) c += D.oval(1.6 + (j % cols + 0.5) * (ww - 3.2) / cols, -4 + (Math.floor(j / cols) + 0.5) * 7.8 / rows, 0.62, 0.42, '#ffffff'); return c + '<g transform="translate(' + ww / 2 + ' 0)">' + chip(t, t.length * 3 + 1.8) + '</g>'; };
    if (!big) for (i = 0; i < n || !i; i += 10) put(24, '<g transform="scale(1.22)">' + frame(Math.min(10, n - i)) + '</g>');
    else { if (n > 99) put(22, raft(22, '100', 20, 5)); for (i = 0; i < Math.floor(n % 100 / 10); i++) put(11.4, raft(11.4, '10', 5, 2)); if (n % 10) put(19.6, frame(n % 10)); }
    w -= 1.2; return '<g class="k-bob" style="animation-duration:3.4s">' + o.map(function (q) { return '<g transform="translate(' + (x - w / 2 + q[0]) + ' ' + y + ')">' + q[1] + '</g>'; }).join('') + '</g>';
  };
  // a cloud tile holding digits, one cell each, for the parking game
  var tile = function (t, w, h, c) { var n = t.length, cw = w / n, o = '', i, k = P.grad([c[0], c[1]]); for (i = 0; i <= n * 2; i++) o += D.circ(i * cw / 2, i % 2 ? 1 : 3, h * 0.2, k.url) + D.circ(i * cw / 2, h - (i % 2 ? 1 : 3), h * 0.18, c[1]); o = k.def + '<g stroke="' + c[2] + '" stroke-width="1.6">' + o + D.rect(0, 1.5, w, h - 3, k.url, 4) + '</g>' + o + D.rect(0, 1.5, w, h - 3, k.url, 4); for (i = 0; i < n; i++) o += K.txt((i + 0.5) * cw, h / 2 + h * 0.27, t[i], h * 0.76, c[3]); return o; };
  var CLOUD = ['#ffffff', '#dff1ff', '#9cc9ea', '#2c6ea6'], GOLD = ['#fff4b8', '#ffd45c', '#e79b2d', '#a23a1c'], FLAGS = ['#ef4a3c', '#2f86c9', '#3aa65a', '#8e5bd0'];

  S.shell.add('skywriter', function (spec) {
    return K.build('skywriter', spec, {
      picks: ['🐶', '🐱', '🐰', '🦊', '🐻', '🐷'], pickKey: 'pilots', pickLabel: 'This pilot flies the plane', lines: ['Who flies the plane?', 'Tap 3 times to start it!'], intro: 'Pick a pilot. Then start the plane!', ear: true,
      host: '🐰', hostLabel: 'Captain Clover', emoji: '✈️', done: 'The whole valley can read it!', last: 'Last one. You can do it!', askSize: 4.6, cheerAt: [50, 30],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, kind = o.base != null ? 'park' : o.flags ? 'flags' : o.tens != null ? 'geese' : 'write', r = { kind: kind, n: o.n, trap: String(o.trap) };
        if (kind === 'geese') { if (!int(o.tens, 0, 6) || !int(o.ones, 0, 9) || o.tens + o.ones < 1) fail('skywriter', name + ' needs `tens` (0 to 6) and `ones` (0 to 9)'); r.tens = o.tens; r.ones = o.ones; r.n = o.tens * 10 + o.ones; r.first = o.first === 'ones' ? 'ones' : 'tens'; r.trap = String(o.ones * 10 + o.tens); }
        if (!int(r.n, 0, 120) || o.trap == null && kind !== 'geese' || r.trap === String(r.n)) fail('skywriter', name + ' needs `n` (0 to 120) and a different `trap`');
        if (kind === 'write') { if (r.n > 99) fail('skywriter', name + ': dots write 0 to 99'); r.trap = r.trap.match(/m?\d|\dm/g).map(function (t) { return t.length > 1 ? 'm' + t.replace('m', '') : t; }); r.w = String(r.n).length; if (r.trap.length > r.w) fail('skywriter', name + ': `trap` has too many digits'); }
        if (kind === 'flags') { r.flags = o.flags; if (!Array.isArray(o.flags) || o.flags.length < 2 || o.flags.length > 4) fail('skywriter', name + ' needs 2 to 4 `flags`'); r.plan = [plan(r.flags, String(r.n)), plan(r.flags, r.trap)]; if (!r.plan[0] || !r.plan[1]) fail('skywriter', name + ': these flags cannot make both numbers'); }
        if (kind === 'park') { r.base = String(o.base); r.puffs = (o.puffs || []).map(String); r.at = [null, null]; [String(r.n), r.trap].forEach(function (want, j) { r.puffs.forEach(function (t, k) { for (var at = r.base.length; at >= 1; at--) if (!r.at[j] && over(r.base, t, at) === want) r.at[j] = [k, at]; }); }); if (r.puffs.length !== 3 || !r.at[0] || !r.at[1]) fail('skywriter', name + ' needs `base` and three `puffs` that can make both numbers'); }
        return r;
      },
      data: function (G) { return { got: '', a: [[], []], last: null, k: -1, p: 0, f: [], up: [], tt: 0, to: 0, ot: 0, oo: 0 }; },
      say: function (G) { return { write: 'Fly from dot to dot. The smoke writes the number!', flags: 'Hang flags on the rope. Tap a flag to turn it!', park: 'Pull a gold cloud up. Park it on the zeros!', geese: 'Fly the geese to the clouds. Flocks of ten go together!' }[G.r.kind]; },
      ask: function (G) { var r = G.r, a = r.tens + (r.tens === 1 ? ' flock' : ' flocks') + ' of ten', b = r.ones + (r.ones === 1 ? ' goose' : ' geese'); return r.kind === 'geese' ? (r.first === 'ones' ? b + ' and ' + a + '.' : a + (r.ones ? ' and ' + b + '.' : '. No more.')) + ' Show the number!' : word(r.n).replace(/^./, function (c) { return c.toUpperCase(); }) + (r.n === 1 ? ' goose flies' : ' geese fly') + ' by. ' + (r.kind === 'write' ? 'Write the number!' : r.kind === 'flags' ? 'Hang up the number!' : 'Make the number!'); },
      action: function (G) { return 'Read it!'; },
      win: function (G) { var r = G.r, t = Math.floor(r.n / 10); return r.kind === 'park' ? r.base + ' and ' + r.puffs[r.at[0][0]] + ' make ' + r.n + '.' : r.kind === 'geese' ? t + (t === 1 ? ' ten' : ' tens') + ' and ' + r.ones + (r.ones === 1 ? ' one' : ' ones') + ' is ' + r.n + '.' : r.n > 10 && r.n < 20 ? 'One ten and ' + (r.n - 10) + ' more. That is ' + r.n + '!' : 'Yes, that says ' + r.n + '!'; },
      how: function (G) {
        var r = G.r, w = word(r.n), W = w.charAt(0).toUpperCase() + w.slice(1);
        if (r.kind === 'geese') return ['Each raft is ten geese. Rafts go left, to the tens.', { at: r.tens, say: r.ones ? 'Single geese go right, to the ones.' : 'No single geese this time.' }];
        if (r.kind === 'park') return ['Look for the gold cloud with the ' + r.puffs[r.at[0][0]] + '.', 'Pull it up. Park it on the zeros!'];
        if (r.kind === 'flags') return [W + ' geese. Pull up the flag you need.', r.plan[0].some(function (q) { return q[1]; }) ? { at: r.plan[0].length, say: 'It hangs upside down. Tap it to turn it!' } : 'Hang the next flag after it.'];
        return ['Press the green dot. The plane flies there.', 'Go from dot to dot. The smoke writes ' + w + '!'];
      },
      lesson: function (G) {
        var r = G.r, t = Math.floor(r.n / 10), o = r.n % 10, w = word(r.n), W = w.charAt(0).toUpperCase() + w.slice(1);
        if (r.kind === 'geese') return ['One raft holds ten geese. That is one ten.', r.tens + (r.tens === 1 ? ' raft goes' : ' rafts go') + ' on the left. That says ' + r.tens + ' tens.', { at: r.tens, say: r.ones ? 'Single geese go on the right: ' + r.ones + '. It says ' + r.n + '!' : 'No single geese. The right says 0. It is ' + r.n + '!' }];
        if (r.kind === 'park') return [r.base.length > 2 ? 'One hundred has two zeros. Zeros are parking places.' : 'Forty has a zero. The zero is a parking place.', o && r.n % 100 < 10 || r.base.length < 3 ? o + ' needs one place. It parks on the last zero.' : r.n % 100 + ' needs two places. It parks on both zeros.', 'Now it says ' + w + '.'];
        if (r.n < 10) return r.kind === 'flags' ? ['Look at the circle in the flag.', 'A 9 has its circle on top. A 6 has it below.', 'Turn the flag. Now it says ' + w + '!'] : ['Start at the green dot.', 'Follow the line. That is how ' + w + ' goes.'];
        return t > 1 ? [W + ' is ' + ONES[t] + ' tens. The ' + t + ' comes first.', o ? 'Then the ' + o + '.' : 'No extra ones. So a 0 comes next.'] : [W + ' is one ten and ' + o + ' more.', 'The 1 is the ten. It always comes first!', 'Then the ' + o + '. It says ' + w + '.'];
      },
      why: function (G) { var r = G.r; return r.kind === 'park' ? 'Too long! Park the gold cloud on top of the zeros.' : r.kind === 'geese' ? 'That says ' + r.trap + '. Flocks of ten go on the left.' : r.n > 9 ? 'That says ' + r.trap.toString().replace(/,|m/g, '') + '. ' + word(r.n).replace(/^./, function (c) { return c.toUpperCase(); }) + (r.n < 20 ? ' starts with the 1.' : ' starts with the ' + String(r.n)[0] + '.') : r.kind === 'flags' ? 'That says ' + r.trap + '. Tap the flag to turn it!' : 'It looks turned around. Start at the green dot!'; },
      steps: function (G, slip) {
        var r = G.r, out = [];
        if (r.kind === 'write') (slip ? r.trap : String(r.n).split('')).forEach(function (t, i) { var m = t[0] === 'm'; PATHS[+t[t.length - 1]].forEach(function (k) { out.push({ tap: 's' + i + 'd' + (m ? FLIP[k] : k) }); }); });
        if (r.kind === 'flags') r.plan[slip ? 1 : 0].forEach(function (q, i) { out.push({ drag: 'f' + q[0], to: 'r' + i }); if (q[1]) out.push({ tap: 'f' + q[0] }); });
        if (r.kind === 'park') { var a = r.at[slip ? 1 : 0], L = r.base.length; out.push({ drag: 'p' + a[0], to: 'sky', at: [(50 - (L + 2) * 8 + (a[1] + r.puffs[a[0]].length / 2) * 16 - 2) / 96, 0.5] }); }
        if (r.kind === 'geese') { for (var i = 0; i < r.tens; i++) out.push({ drag: 't' + i, to: slip ? 'one' : 'ten' }); for (i = 0; i < r.ones; i++) out.push({ drag: 'o' + i, to: slip ? 'ten' : 'one' }); }
        return out;
      },
      check: function (r, d) { return r.kind === 'geese' ? d.tt === r.tens && d.oo === r.ones && !d.to && !d.ot : d.got === String(r.n); },
      trap: function (r, d) { return r.kind === 'geese' ? d.ot === r.tens && d.to === r.ones && !d.tt && !d.oo : d.got === (r.kind === 'write' ? r.trap.join('') : r.trap); },
      scene: function (X) { return SCENES[X.r.kind](X); }
    });
  });
  // which flag goes where, and turned or not, to show `want`
  var TURN = { 0: '0', 6: '9', 8: '8', 9: '6' };
  function plan(flags, want) { var used = {}, out = [], ok = true; want.split('').forEach(function (c) { var k = -1, t = 0, i; for (i = 0; i < flags.length && k < 0; i++) if (!used[i] && String(flags[i]) === c) k = i; for (i = 0; i < flags.length && k < 0; i++) if (!used[i] && TURN[flags[i]] === c) { k = i; t = 1; } if (k < 0) ok = false; used[k] = 1; out.push([k, t]); }); return ok ? out : null; }
  function over(base, t, at) { var a = base.split(''), i; for (i = 0; i < t.length; i++) a[at + i] = t[i]; return a.join(''); }

  // what all four games share: the plane, the crowd that grows, the speech bubble, the balloons that stay for every number made
  function common(X, o) {
    var st = X.stage, r = X.r, says = null, up = false, T = {}, B = K.view(X, 0, 26, 100, 90, 49);
    X.memo.made = X.memo.made || []; X.memo.made.length = Math.min(X.memo.made.length, X.index); var pw = o.size || 23;
    var fly = X.g(st.sprite({ html: plane(X.pick(), 'happy'), w: pw, h: pw * 0.77, x: o.px, y: o.py, z: 14, label: 'The plane' })); fly.el.style.pointerEvents = 'none';
    X.play({ html: plane(X.pick(), 'sleep'), w: 46, h: 35.4, x: 50, y: 52, label: 'The sleepy plane', hand: [58, 62], onTap: function (n, sp) { fx.boom(st, 'smoke', 26, 58, { n: 8 + n * 5, size: 1 + n * 0.2 }); fx.shake(st, 0.4 * n); sound(n === 3 ? 'toot' : 'chop'); if (n < 3) sp.set({ html: plane(X.pick(), n === 1 ? 'chew' : 'wow'), w: 46, h: 35.4 }); } });
    // before a pilot is picked, the plane sleeps on the grass
    var nap = X.gate ? K.view(X, 0, 26, 100, 72, 3, true) : null, zzz = function (x, y, c) { return [0, 1, 2].map(function (i) { return '<g class="k-bob" style="animation-delay:-' + i * 0.6 + 's">' + K.txt(x + i * 5, y - i * 5, 'z', 5 + i * 1.6, c) + '</g>'; }).join(''); };
    if (nap && X.step() === 0) nap.set(D.oval(50, 74, 22, 2.4, 'rgba(20,60,30,.25)') + P.at(50, 60, 1.8, plane('', 'sleep').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')) + zzz(70, 48, '#ffffff'));
    T.picked = function () { if (nap) nap.set(''); var q = st.sprites.play; if (q) q.set({ html: plane(X.pick(), 'sleep'), w: 46, h: 35.4 }); };
    T.fly = fly; T.said = function () { return says; };
    T.begin = function () { fly.set({ html: plane(X.pick(), 'happy'), w: pw, h: pw * 0.77 }); };
    T.crowd = function () {
      var s = '', b = '', n = 5 + X.index, y = o.cy;
      X.memo.made.forEach(function (t, k) { s += '<g class="k-bob" style="animation-delay:-' + k * 0.5 + 's">' + P.balloon([8, 92, 18, 82, 50][k], y - 5.4, 0.62, ['#ff7a59', '#8e5bd0', '#ffb520', '#2fa39a', '#ff5d8f'][k], t).replace('class="k-bob"', '') + '</g>'; });
      s += P.crowd(50 - n * 2.9, y, n * 5.8, n, up || X.won(), 5 + X.index);
      if (says != null) { var w = Math.max(16, String(says).length * 4.6 + 9), by = y - 11.4; b = '<g class="k-pop"><g stroke="#2c6ea6" stroke-width="1" stroke-linejoin="round">' + D.rect(50 - w / 2, by - 6, w, 11, '#ffffff', 5) + D.poly([[45, by + 4.4], [49, by + 4.4], [44, by + 8.6]], '#ffffff') + '</g>' + D.rect(50 - w / 2 + 0.4, by - 5.6, w - 0.8, 10.2, '#ffffff', 4.8) + K.txt(50, by + 2.3, says, 7, up ? '#2f8f3f' : '#d9480f') + '</g>'; }
      B.set(b);
      return s;
    };
    T.miss = function (t, line) { says = (/^\d+$/.test(t) ? t : '??') + '?'; if (/^\d{1,3}$/.test(t)) K.speak(word(t) + '?'); fly.shake(); fx.boom(st, 'smoke', fly.x - 9, fly.y + 2, { n: 12, colors: ['#8d98a8', '#aab4c2', '#c9d2dd'] }); X.say(line); X.later(4600, function () { says = null; X.say(X.askFor()); }); };
    T.clear = function () { says = null; };
    T.win = function (boom) {
      up = true; says = r.n + '!'; X.memo.made[X.index] = String(r.n); K.speak(word(r.n)); fly.moveTo(50, 30); fly.spin(); X.sk.after(900, function () { fly.moveTo(118, 22); [0, 1, 2, 3, 4].forEach(function (k) { var dy = Math.ceil(k / 2) * (k % 2 ? 1 : -1) * 6; X.sk.after(120 * Math.abs(dy / 3), function () { fx.fly(st, '🪿', [28, 42 + dy], [124, 26 + dy], { html: '<svg viewBox="-5 -5 11 8" style="width:100%;height:100%;overflow:visible">' + goose(0, 0, 1) + '</svg>', size: 9 }); }); }); });
      [0, 1, 2].forEach(function (k) { X.sk.after(150 + k * 260, function () { fx.boom(st, k === 1 ? 'confetti' : 'star', 24 + k * 26, k === 1 ? 88 : 48, { n: k === 1 ? 46 : 18 }); }); }); fx.punch(st, 50, 50, 1.06);
      X.say(['The crowd reads it: ' + r.n + '!', 'Hooray! They can read it.', 'Loop the loop!'][X.index % 3]); if (X.index === X.total - 1) fx.finale(X, ['#ffffff', '#ffd23f', '#ff7a59', '#7fd0fa']);
    };
    return T;
  }

  var SCENES = {
    // ------------------------------------------------ write with smoke, dot to dot
    write: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 74), C = common(X, { px: 14, py: 111, cy: 98, size: 17 }), w = r.w, cx = w === 1 ? [50] : [28, 72], want = String(r.n).split('').map(Number), hist = [];
      var at = function (i, k) { return [cx[i] + (k % 2 ? 9.6 : -9.6), 42 + Math.floor(k / 2) * 16.4]; }, read = function (i) { return READ[d.a[i].slice().sort().join()] || (d.a[i].length ? '?' : ''); };
      var after = function () { d.got = read(0) + (w > 1 ? read(1) : ''); d.moved = d.a[0].length + d.a[1].length > 0; C.clear(); };
      var go = function (i, k) { var p = at(i, k); C.fly.moveTo(p[0] - 7, p[1] - 5.6); };
      var join = function (i, k) { var L = d.last, was = read(i); if (L && L[0] === i && L[1] !== k) { between(L[1], k).forEach(function (e) { if (d.a[i].indexOf(e) < 0) { d.a[i].push(e); hist.push([i, e]); } }); fx.boom(st, 'smoke', at(i, k)[0], at(i, k)[1], { n: 5, size: 0.7 }); sound('pop'); } else sound('tick'); d.last = [i, k]; go(i, k); after(); if (read(i) !== was && /^\d$/.test(read(i))) { sound('ding'); fx.boom(st, 'ring', cx[i], 58, { size: 1.5 }); } };
      for (var i = 0; i < w; i++) for (var k = 0; k < 6; k++) (function (i, k) { var p = at(i, k); K.hot(X, 's' + i + 'd' + k, p[0], p[1], 15, 15, 'Dot ' + (k + 1) + (w > 1 ? ' of the ' + (i ? 'second' : 'first') + ' number' : ''), function () { if (d.last && d.last[0] === i && d.last[1] === k) { d.last = null; sound('tick'); return; } join(i, k); }); })(i, k);
      // a finger can also draw right through the dots. A new drag lifts the smoke first
      var from = null, drew = false, near = function (x, y) { var best = null, m = 9; for (var i = 0; i < w; i++) for (var k = 0; k < 6; k++) { var p = at(i, k), q = Math.hypot(p[0] - x, p[1] - y); if (q < m) { m = q; best = [i, k]; } } return best; }, code = function (q) { return q ? q[0] * 6 + q[1] : null; }, live = function () { return X.started() && !X.won(); };
      var pad = K.touch(st, { x: 6, y: 34, w: 88, h: 48, z: 12, relative: true, on: live, start: function (p) { from = near(p[0], p[1]); drew = false; }, value: function () { return drew ? code(d.last) : null; }, want: function (x, y) { var q = near(x, y); return q && !(from && !drew && code(q) === code(from)) ? code(q) : null; },
        set: function (v) { X.wave += 1; X.say(X.askFor()); if (!drew && from) { d.last = from; } else if (!drew) d.last = null; drew = true; join(Math.floor(v / 6), v % 6); X.draw(); st.changed(); } });
      if (pad) pad.addEventListener('pointerup', function () { if (!drew && from && live() && !st.locked) st.sprites['s' + from[0] + 'd' + from[1]].el.click(); from = null; });
      X.key('wind', '💨 Blow away', 50, 40, false, 'The wind blows the last number away', function () { var i = d.last && d.a[d.last[0]].length ? d.last[0] : d.a[1].length ? 1 : 0; d.a[i] = []; d.last = null; after(); sound('chop'); fx.boom(st, 'smoke', cx[i], 58, { n: 26, size: 1.4 }); }, 4.2, 112);
      // the next dot on the way, for the green cloud and the hand
      var next = function () { for (var i = 0; i < w; i++) { if (read(i) === String(want[i])) continue; var path = PATHS[want[i]], ok = d.a[i].every(function (e) { return shape(path).split(',').indexOf(e) >= 0; }); if (!ok) return { i: i, wind: true }; if (!d.last || d.last[0] !== i) return { i: i, k: path[0], n: 0 }; for (var n = 1; n < path.length; n++) if (between(path[n - 1], path[n]).some(function (e) { return d.a[i].indexOf(e) < 0; })) return { i: i, k: d.last[1] === path[n - 1] ? path[n] : path[n - 1], n: n }; } return null; };
      return { begin: C.begin, picked: C.picked,
        draw: function () {
          var s = '', i, k, show = X.teach >= 2 || X.help, N = X.won() ? null : next();
          if (!X.started()) { V.set(''); return; }
          for (i = 0; i < w; i++) {
            var got = read(i), good = /^\d$/.test(got);
            s += D.rect(cx[i] - 18, 35.6, 36, 45.4, 'rgba(255,255,255,.2)', 6, 'stroke="#ffffff" stroke-opacity=".75" stroke-width=".6" stroke-dasharray="1.8 1.8"');
            if (show && !X.won() && got !== String(want[i])) s += '<g opacity=".42" transform="translate(' + (cx[i] - 11.2) + ' 42) scale(2.24 2.05)">' + D.path(GLYPH[want[i]], 'none', 'stroke="#ffe45c" stroke-width="2.6"') + '</g>';
            if (good) s += smoke(+got, cx[i], 58.4, 33, X.won() ? '#fff0a0' : '#ffffff', 'class="k-pop"');
            else { var line = d.a[i].map(function (e) { var p = at(i, +e[0]), q = at(i, +e[1]); return 'M' + p[0] + ' ' + p[1] + 'L' + q[0] + ' ' + q[1]; }).join(''); if (line) s += puffy(line, '#ffffff', 4.6); }
            if (!X.won()) for (k = 0; k < 6; k++) { var p = at(i, k), here = d.last && d.last[0] === i && d.last[1] === k, go = N && !N.wind && N.i === i && N.k === k && (X.teach >= 1 || X.help); s += go ? '<g class="k-glow">' + D.circ(p[0], p[1], 5.6, '#3fc65a', 'stroke="#ffffff" stroke-width="1"') + D.poly([[p[0] - 1.6, p[1] - 2.4], [p[0] + 2.6, p[1]], [p[0] - 1.6, p[1] + 2.4]], '#ffffff') + '</g>' : D.circ(p[0], p[1], good ? 1.5 : 3.4, good ? 'rgba(44,110,166,.35)' : '#ffffff', good ? '' : 'stroke="' + (here ? '#ef4a3c' : '#5aa9dc') + '" stroke-width="' + (here ? 1.3 : 0.8) + '"'); }
          }
          V.set(many(r.n, 50, 29.8) + s + C.crowd());
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var N = next(); if (!N) return null; if (N.wind) return [54, 119]; var p = at(N.i, N.k); return [p[0] + 4, p[1] + 7]; },
        miss: function () { var back = /m/.test(d.got); C.miss(d.got, back ? 'Heads tilt. It looks turned around!' : d.got.indexOf('?') >= 0 || !d.got ? 'Hmm? Nobody can read that yet!' : 'They read ' + d.got + '. We want ' + word(r.n) + '!'); },
        win: function () { C.win(); } };
    },
    // ------------------------------------------------ number flags on a rope behind the plane
    flags: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 2), C = common(X, { px: 86, py: 43, cy: 83 }), n = r.flags.length, hx = function (i) { return 50 + (i - (n - 1) / 2) * 24; }, rx = [18, 46], F = [], dropped = false;
      var body = function (i) { var c = FLAGS[i], g = P.grad([P.light(c, 0.2), c]); return '<svg viewBox="0 0 20 24">' + g.def + D.rect(0.6, 1.3, 18.8, 22.4, P.dark(c, 0.35), 2.4) + D.rect(0.6, 0.6, 18.8, 22.4, g.url, 2.4) + D.rect(2.4, 2.4, 15.2, 18.8, 'none', 1.4, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.6 1.2" opacity=".8"') + K.txt(10, 17.6, r.flags[i], 16.6, '#ffffff') + '</svg>'; };
      rx.forEach(function (x, i) { st.zone({ id: 'r' + i, x: x - 12, y: 39, w: 24, h: 28, look: 'ghost', capacity: 1, swap: true, accepts: 'flag', layout: 'grid', cols: 1, rows: 1, pad: 0, showLabel: false, label: i ? 'Second place on the rope' : 'First place on the rope', z: 6 }); });
      r.flags.forEach(function (v, i) { d.up[i] = 1; F[i] = X.g(st.sprite({ id: 'f' + i, html: body(i), w: 20, h: 24, x: hx(i), y: 105, z: 11, drag: true, kind: 'flag', label: 'Flag ' + v, tap: function (sp) { if (dropped || X.won() || !X.started() || !sp.zone) return; st._pick(null); d.up[i] = d.up[i] ? 0 : 1; sp.turn(d.up[i] ? 0 : 180).pop(); sound('chop'); sync(true); } }));
        // the click that ends a drag does not turn the flag
        var from = [0, 0], el = F[i].el; el.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; }); el.addEventListener('click', function (e) { dropped = e.detail > 0 && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 7; }, true); });
      var sync = function (force) { var was = d.f.join(), f = F.map(function (sp) { return sp.zone ? +sp.zone[1] : -1; }), s = ['', '']; if (!force && f.join() === was) return; d.f = f; f.forEach(function (z, i) { if (z < 0) { if (!d.up[i]) { d.up[i] = 1; F[i].turn(0); } return; } s[z] = d.up[i] ? String(r.flags[i]) : TURN[r.flags[i]] || '?'; }); d.got = s.join(''); d.moved = !!d.got; C.clear(); X.wave += 1; X.say(X.askFor()); if (!force) sound('pop'); X.draw(); };
      st.on('change', function () { if (X.started() && !X.won()) sync(false); });
      var next = function () { var q = r.plan[0], i; if (d.got === String(r.n)) return null; for (i = 0; i < q.length; i++) { var k = q[i][0]; if (d.f[k] !== i) return [k, i, 0]; if ((d.up[k] ? 0 : 1) !== q[i][1]) return [k, i, 1]; } return null; };
      return { begin: C.begin, picked: C.picked,
        draw: function () {
          if (!X.started()) { V.set(''); return; }
          var s = many(r.n, 38, 30) + D.path('M4 41Q34 45 60 41T78 45', 'none', 'stroke="#8a5a34" stroke-width="1.1"'), i, N = X.won() ? null : next(), ghost = X.teach >= 2 || X.help, t = String(r.n);
          for (i = 0; i < 2; i++) if (d.f.indexOf(i) < 0 && (i < t.length || !X.won())) s += D.rect(rx[i] - 10, 41.4, 20, 24, 'rgba(255,255,255,.24)', 2.6, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.6"') + (ghost && t[i] ? K.txt(rx[i], 58.6, t[i], 16.6, 'rgba(255,255,255,.72)') : '');
          s += C.crowd() + D.line(7, 122, 7, 91, '#8a5a34', 1.8) + D.line(93, 122, 93, 91, '#8a5a34', 1.8) + D.path('M7 92.4Q50 97 93 92.4', 'none', 'stroke="#f6e7cf" stroke-width=".9"');
          if (N && !N[2] && (X.teach >= 2 || X.help)) s += '<g class="k-glow" opacity=".95">' + D.path('M' + hx(N[0]) + ' 90Q' + (hx(N[0]) + rx[N[1]]) / 2 + ' 78 ' + rx[N[1]] + ' 72', 'none', 'stroke="#ffffff" stroke-width="1.5" stroke-dasharray="3 2.4"') + D.poly([[rx[N[1]] - 2.8, 73], [rx[N[1]] + 2.8, 73], [rx[N[1]], 68.2]], '#ffffff') + '</g>';
          V.set(s);
        },
        point: function () { var N = next(); if (!N || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; return N[2] ? [rx[N[1]] + 5, 63] : [d.f[N[0]] >= 0 ? rx[d.f[N[0]]] + 5 : hx(N[0]) + 5, d.f[N[0]] >= 0 ? 63 : 113]; },
        miss: function () { var up = d.got.indexOf('?') >= 0; C.miss(d.got, up ? 'Heads down, feet up! Tap that flag again.' : d.got ? 'They read ' + d.got + '. We want ' + word(r.n) + '!' : 'The rope is empty!'); F.forEach(function (sp) { if (sp.zone) sp.shake(); }); },
        win: function () { C.win(); F.forEach(function (sp, i) { if (sp.zone) sp.pop(); else sp.hide(); }); } };
    },
    // ------------------------------------------------ park the small number on top of the zeros
    park: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 74, 2), C = common(X, { px: 87, py: 35, cy: 85 }), L = r.base.length, cw = 16, x0 = 50 - (L + 2) * cw / 2, hx = [18, 50, 82], F = [], cy = 52;
      var face = function (t, w, h) { return '<svg viewBox="0 0 ' + t.length * 16 + ' 24" preserveAspectRatio="none">' + tile(t, t.length * 16, 24, GOLD) + '</svg>'; }, rest = function (t) { return [t.length * 12, 18]; };
      st.zone({ id: 'sky', x: 2, y: 34, w: 96, h: 36, look: 'ghost', layout: 'free', capacity: 1, swap: true, label: 'The sky', showLabel: false, z: 6, accepts: function (sp) { sp.data.sx = sp.x; sp.data.via = sp.y > 74; return sp.kind === 'puff'; },
        onDrop: function (sp) { var t = r.puffs[sp.data.k], k = sp.data.via ? L : Math.round((sp.data.sx - x0) / cw - t.length / 2); d.k = sp.data.k; d.p = Math.max(0, Math.min(L, k)); sync(); } });
      var set = function () { F.forEach(function (sp, i) { var t = r.puffs[i], q = rest(t), on = d.k === i; sp.set({ html: face(t), w: on ? t.length * cw : q[0], h: on ? 24 : q[1] }); if (on) sp.moveTo(x0 + (d.p + t.length / 2) * cw, cy); }); };
      var sync = function () { d.got = d.k < 0 ? '' : over(r.base, r.puffs[d.k], d.p); d.moved = d.k >= 0; C.clear(); X.wave += 1; X.say(X.askFor()); set(); if (d.k >= 0) { C.fly.pop(); sound('pop'); fx.boom(st, 'smoke', F[d.k].x, 61, { n: 6 }); } X.draw(); };
      r.puffs.forEach(function (t, i) { var q = rest(t); F[i] = X.g(st.sprite({ id: 'p' + i, html: face(t), w: q[0], h: q[1], x: hx[i], y: 97, z: 11, drag: true, kind: 'puff', data: { k: i }, label: 'Gold cloud ' + t })); });
      st.on('change', function () { if (X.started() && !X.won() && d.k >= 0 && F[d.k].zone !== 'sky') { d.k = -1; sync(); } });
      var slide = function (v) { return function () { if (d.k < 0 || d.p + v < 0 || d.p + v > L) { sound('no'); return; } d.p += v; sync(); sound('tick'); }; };
      X.key('left', '◀', 34, 24, false, 'Slide the gold cloud left', slide(-1), 6, 115, 11); X.key('right', '▶', 66, 24, false, 'Slide the gold cloud right', slide(1), 6, 115, 11);
      return { begin: C.begin, picked: C.picked,
        draw: function () {
          if (!X.started()) { V.set(''); return; }
          var s = many(r.n, 38, 29.4, true), i, show = X.teach >= 2 || X.help, a = r.at[0], t = r.puffs[a[0]];
          s += P.at(x0, cy - 12, 1, tile(r.base, L * cw, 24, CLOUD));
          for (i = 0; i < 2; i++) s += D.rect(x0 + (L + i) * cw + 1, cy - 9, cw - 2, 18, 'rgba(255,255,255,.12)', 4, 'stroke="#ffffff" stroke-opacity=".45" stroke-width=".4" stroke-dasharray="1.4 1.4"');
          // the zeros are parking places
          if (show && !X.won() && d.got !== String(r.n)) s += '<g class="k-glow">' + D.rect(x0 + a[1] * cw + 1, cy - 11.4, t.length * cw - 2, 22.8, 'none', 5, 'stroke="#ff9f1c" stroke-width="1.4" stroke-dasharray="3 1.8"') + '</g>';
          V.set(s + C.crowd());
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) || d.got === String(r.n)) return null; return d.k !== r.at[0][0] ? [hx[r.at[0][0]] + 4, 104] : [d.p > r.at[0][1] ? 38 : 70, 120]; },
        miss: function () { var long = d.got.length > String(r.n).length; if (d.k >= 0) F[d.k].shake(); C.miss(d.got, long ? 'So long! ' + d.got.length + ' numbers fill the whole sky.' : 'They read ' + d.got + '. We want ' + word(r.n) + '!'); },
        win: function () { C.win(); } };
    },
    // ------------------------------------------------ flocks of ten and single geese land on two clouds
    geese: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 98, 2), C = common(X, { px: 50, py: 33, cy: 90 }), F = [], O = [], cx = [26, 74];
      ['ten', 'one'].forEach(function (id, i) { st.zone({ id: id, x: cx[i] - 23, y: 51, w: 46, h: 21, look: 'ghost', layout: 'grid', cols: i ? 3 : 3, rows: 2, pad: 1, label: i ? 'The cloud on the right' : 'The cloud on the left', showLabel: false, z: 6 }); });
      var row = function (n, w, y, list, make) { var i, step = Math.min(w, 94 / n); for (i = 0; i < n; i++) list.push(make(i, 50 + (i - (n - 1) / 2) * step, y)); };
      var tensY = r.first === 'ones' ? 115 : 100, onesY = r.first === 'ones' ? 100 : 115; if (!r.ones) tensY = 107; if (!r.tens) onesY = 107;
      row(r.tens, 16.6, tensY, F, function (i, x, y) { return X.g(st.sprite({ id: 't' + i, html: '<svg viewBox="-8.8 -6 17.6 12.4">' + flock(0, 0, 1) + D.rect(-3.6, -2.9, 7.2, 5.2, '#fffdf4', 2.4, 'stroke="#1f5f9c" stroke-width=".5"') + K.txt(0, 1.4, '10', 5, '#1f5f9c') + '</svg>', w: 16, h: 11.8, x: x, y: y, z: 11, drag: true, kind: 'ten', label: 'A flock of ten geese' })); });
      row(r.ones, 10.8, onesY, O, function (i, x, y) { return X.g(st.sprite({ id: 'o' + i, html: '<svg viewBox="-5.2 -5.2 10.4 10.4">' + D.oval(0, 0.5, 4.9, 4.4, '#1f5f9c') + D.oval(0, 0, 4.9, 4.3, '#3f97d8') + D.oval(0, -0.3, 4.2, 3.6, '#62b4ea') + goose(-0.2, 0.8, 0.98) + '</svg>', w: 10.4, h: 10.4, x: x, y: y, z: 11, drag: true, kind: 'one', label: 'One goose' })); });
      var sync = function () { var A = [d.tt, d.to, d.ot, d.oo].join(), Z = st.zones; d.tt = Z.ten.countOf('ten'); d.to = Z.ten.countOf('one'); d.ot = Z.one.countOf('ten'); d.oo = Z.one.countOf('one'); if ([d.tt, d.to, d.ot, d.oo].join() === A) return; d.moved = d.tt + d.to + d.ot + d.oo > 0; C.clear(); X.wave += 1; X.say(X.askFor()); [Z.ten, Z.one].forEach(function (z, i) { z.cols = z.count > 6 ? 5 : 3; z._layout(); if (z.count) z.sprites[z.count - 1].pop(); }); sound('pop'); X.draw(); };
      st.on('change', function () { if (X.started() && !X.won()) sync(); });
      var left = function () { return F.concat(O).filter(function (sp) { return !sp.zone; }); };
      return { begin: C.begin, picked: C.picked,
        draw: function () {
          if (!X.started()) { V.set(''); return; }
          var s = '', i, L = [d.tt + d.to, d.ot + d.oo];
          s += D.path('M-2 126V94Q24 88 50 91T102 92V126Z', '#5cc0ea') + D.path('M-2 95Q24 89 50 92T102 93', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".8"') + D.path('M8 107q4 -1.4 8 0t8 0M70 106q4 -1.4 8 0t8 0M36 121q4 -1.4 8 0t8 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".6"');
          for (i = 0; i < 2; i++) {
            s += P.cloud(cx[i], 70, 2.9, '#ffffff') + D.rect(cx[i] - 22, 60, 44, 14, '#ffffff', 7);
            s += L[i] || L[1 - i] ? smoke(L[i], cx[i], 38, 21, L[i] ? (X.won() ? '#fff0a0' : '#ffffff') : 'rgba(255,255,255,.5)', 'class="k-pop"') : '';
            s += P.ribbon(cx[i], 75.4, 20, i ? 'ones' : 'tens', i ? '#ff8a3d' : '#2f86c9', 4.4);
          }
          V.set(s + C.crowd());
        },
        point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (d.to) return [cx[0], 68]; if (d.ot) return [cx[1], 68]; var q = left()[0]; return q ? [q.x + 3, q.y + 6] : null; },
        miss: function () { var v = String((d.tt + d.to) * 10 + d.ot + d.oo); C.miss(v, left().length ? 'Some geese still swim. Bring them all!' : 'They read ' + v + '. Flocks of ten go left!'); st.zones.ten.sprites.concat(st.zones.one.sprites).forEach(function (sp) { sp.shake(); }); },
        win: function () { C.win(); } };
    }
  };
})();
