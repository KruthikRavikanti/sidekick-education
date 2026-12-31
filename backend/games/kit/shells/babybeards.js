/* Sidekick game shell: babybeards. Baby Beards: photo day on a pirate ship where the whole crew are babies in beards. It sits on core.js, look.js, pieces.js.
   A beard is a bar: ten hairs of it hang between two hair ties, and all beards are drawn to the same scale. Bo is the baby in blue, Ruby the one in red.
     kind: 'longer', a: 23, d: 15       Bo's beard is 23, Ruby's is 15 longer. Squirt beard tonic, ten or one at a time, or pull the beard. trap: 15, just the number beside her name
     kind: 'shorter', a: 52, d: 18      Ruby's is 18 shorter than 52. trap: 18
     kind: 'both', all: 62, a: 35       both beards TOGETHER are 62 long, Bo's is 35. trap: 62 for Ruby alone (another mistake: give the round its own tag)
     kind: 'than', n: 38, d: 15         "Bo's beard is 38 long. That is 15 longer than Ruby's." Hang the tags 38 and ? on the babies and clip a hair piece of 15 onto one of
                                        them, so both hang level: the picture writes ? + 15 = 38. trap: the piece on the one who is longer already, 38 + 15 = ?
     kind: 'under', n: 27, d: 14        "Bo's beard is 27 long. That is 14 shorter than Ruby's." 27 + 14 = ?. trap: ? + 14 = 27
     kind: 'grew', n: 52, d: 20         "Bo's beard grew 20 last night. Now it is 52 long." before and now. ? + 20 = 52. trap: 52 + 20 = ?
     find: true (than, under, grew)     write it AND solve it: when all three hang, the child also makes the number behind the ? with the bottles. Good for the last two rounds
   All beards stay under 100. who: 1 (than, under, grew): the story starts with Ruby.
   Round keys: kind, a, d, all, n, who, find; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji), sky ('day' | 'evening'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33243f', SKY = 'day', NAME = ['Bo', 'Ruby'];
  var HAIR = [['#b5653a', '#7f3f22', '#d98a57'], ['#f0a63a', '#b86f1a', '#ffd07a']], SCARF = ['#3d7fd6', '#e4475b'], SKIN = ['#ffd9bd', '#c98d68'];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, many = function (id, n) { var out = []; for (var i = 0; i < n; i++) out.push({ tap: id }); return out; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- a pirate baby, the middle of the head at (x, y), about 16 wide at size 1. mood: calm, yay, wow, cross. The beard comes on top of the chin
  var baby = function (x, y, s, who, mood, more) {
    var sk = SKIN[who], sh = P.dark(sk, 0.180), c = SCARF[who], eye = function (e) { return mood === 'yay' ? D.path('M' + (e - 1.500) + ' -.4q1.500 -2.200 3 0', 'none', 'stroke="' + INK + '" stroke-width=".9"') : D.oval(e, -0.700, mood === 'wow' ? 2 : 1.700, mood === 'wow' ? 2.300 : 1.900, '#ffffff') + D.circ(e + 0.250, -0.500, mood === 'wow' ? 0.800 : 1.150, INK) + D.circ(e - 0.150, -1, 0.400, '#ffffff'); }, t = '';
    t += D.circ(-7, 0.800, 1.800, sk, 'stroke="' + sh + '" stroke-width=".4"') + D.circ(7, 0.800, 1.800, sk, 'stroke="' + sh + '" stroke-width=".4"') + D.circ(-7.300, 3.200, 1, 'none', 'stroke="#ffc93c" stroke-width=".7"') + D.oval(0, 0, 7.300, 7, sk, 'stroke="' + sh + '" stroke-width=".5"');
    t += D.path('M-7.300 -1.700q.3 -6.800 7.300 -6.800t7.300 6.800q-7.300 -3.600 -14.600 0z', c) + D.path('M-7 -2.600l-3.200 -.6 1 2.400 -1.500 1.900 3.300 -.6z', P.dark(c, 0.200)) + [[-3.500, -5], [0.500, -6.300], [4, -4.600]].map(function (q) { return D.circ(q[0], q[1], 0.700, '#ffffff'); }).join('');
    t += eye(-2.700) + eye(2.900) + (mood === 'cross' ? D.path('M-4.600 -3l3 1.200M4.900 -3l-3 1.200', 'none', 'stroke="' + INK + '" stroke-width=".8"') : '') + D.oval(-4.900, 2, 1.300, 0.900, '#ff8f8f', 'opacity=".65"') + D.oval(5.100, 2, 1.300, 0.900, '#ff8f8f', 'opacity=".65"') + D.oval(0.100, 1.600, 1, 0.750, sh) + (mood === 'wow' ? D.oval(0.100, 4.400, 1.100, 1.300, '#8a2f4a') : mood === 'cross' ? D.path('M-1.500 4.800q1.600 -1.300 3.200 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.path('M-1.700 3.700q1.800 1.900 3.600 0', 'none', 'stroke="' + INK + '" stroke-width=".7"'));
    return (more ? '<g ' + more + '>' : '') + P.at(x, y, s, t) + (more ? '</g>' : '');
  };
  // a beard that blows to the right from (x, y): n hairs long, u wide each. A hair tie after every ten. c: 0 or 1. o: { h, piece, tip }
  var beard = function (x, y, n, u, c, o) {
    o = o || {}; var C = o.colors || HAIR[c], h = o.h || 3.600, s = '', i, a, b, m, last; if (n <= 0) return '';
    for (i = 0; i < Math.ceil(n / 10); i++) {
      a = x + i * 10 * u; b = Math.min(x + n * u, a + 10 * u); m = (a + b) / 2; last = b >= x + n * u - 0.010; var e = last && o.tip !== false && n % 10 ? 0.300 : 1.300, k = Math.max(0.450, Math.min(1, (b - a) / (10 * u) + 0.250)) * h * 1.550;
      s += D.path('M' + f2(a) + ' ' + f2(y - 1.300) + 'Q' + f2(m) + ' ' + f2(y - k) + ' ' + f2(b) + ' ' + f2(y - e) + 'L' + f2(b) + ' ' + f2(y + e) + 'Q' + f2(m) + ' ' + f2(y + k * 1.150) + ' ' + f2(a) + ' ' + f2(y + 1.300) + 'Z', C[0], 'stroke="' + C[1] + '" stroke-width=".55"') + D.path('M' + f2(a + 0.600) + ' ' + f2(y - 0.400) + 'Q' + f2(m) + ' ' + f2(y - k * 0.480) + ' ' + f2(b - 0.600) + ' ' + f2(y - 0.300) + 'M' + f2(a + 0.600) + ' ' + f2(y + 0.500) + 'Q' + f2(m) + ' ' + f2(y + k * 0.560) + ' ' + f2(b - 0.600) + ' ' + f2(y + 0.400), 'none', 'stroke="' + C[2] + '" stroke-width=".5"');
    }
    for (i = 1; i <= Math.floor(n / 10); i++) s += D.rect(x + i * 10 * u - 0.650, y - 1.900, 1.300, 3.800, o.tie || '#ffffff', 0.600, 'stroke="' + C[1] + '" stroke-width=".4"');
    return s;
  };
  var mustache = function (x, y, c) { var C = HAIR[c]; return D.path('M' + x + ' ' + y + 'q-2.600 -1.700 -4.600 .4 -1 1.200 -1.900 .4 .9 2.600 3.500 2.100 2 -.4 3 -1.600 1 1.200 3 1.600 2.600 .5 3.500 -2.100 -.9 .8 -1.900 -.4 -2 -2.100 -4.600 -.4z', C[0], 'stroke="' + C[1] + '" stroke-width=".45"'); };
  // the chin hair that joins the face and the long beard
  var chin = function (x, y, c, on) { var C = HAIR[c]; return on ? D.path('M' + (x - 5.500) + ' ' + (y + 3) + 'q.6 6.400 6 6.200 5 0 8.500 -3.600l0 -3.400q-4 1.600 -7.500 .6 -3.500 1.200 -7 .2z', C[0], 'stroke="' + C[1] + '" stroke-width=".5"') : ''; };
  var CX = 20, U = 0.740, FACE = 10.500, ROW = [37.500, 60.500], by = function (r) { return ROW[r] + 4.200; };
  var pirate = function (r, who, n, mood, o) { o = o || {}; var y = ROW[r]; return baby(FACE, y, 1.050, who, mood, o.bob === false ? '' : 'class="k-bob" style="animation-duration:2.600s;animation-delay:-' + r * 1.100 + 's"') + chin(FACE, y, who, n > 0) + (n > 0 ? beard(CX - 2, by(r), 2 / U, U, who, { h: 2.800 }) : '') + beard(CX, by(r), n, U, who) + (n > 0 ? mustache(FACE + 0.100, y + 2.800, who) : '') + (o.name === false ? '' : P.plank(FACE, y - 9.300, 15, 4.600, o.name || NAME[who], 3.600)); };
  // a rope with a knot every ten hairs
  var rope = function (y, x1) { var s = D.line(CX, y, x1 || CX + 100 * U, y, '#8a5a34', 1) + D.line(CX, y - 0.200, x1 || CX + 100 * U, y - 0.200, '#d9a566', 0.350), i; for (i = 0; i <= 10; i++) s += D.circ(CX + i * 10 * U, y, 1.050, '#c98a4a', 'stroke="#8a5a34" stroke-width=".35"') + (i ? K.txt(CX + i * 10 * U, y + 4.500, i * 10, 3, INK) : ''); return s; };
  // the photos of today
  var photos = function (X, y) { return (X.memo.pics || []).map(function (q, i) { var x = 8.500 + i * 9; return '<g transform="rotate(' + (i % 2 ? 5 : -5) + ' ' + x + ' ' + y + ')">' + D.rect(x - 4, y - 5, 8, 10, '#ffffff', 0.500, 'stroke="#d9cbb8" stroke-width=".3"') + D.rect(x - 3.200, y - 4.200, 6.400, 6.400, '#a9ddf5') + baby(x, y - 1, 0.330, q[0], 'yay') + beard(x - 1, y + 1.300, q[1], 0.042, q[0], { h: 1.300 }) + '</g>'; }).join(''); };
  var parrot = function (x, y, s, tangled) { return D.pic('🦜', x, y, s) + D.pic('📷', x - s * 0.560, y + s * 0.200, s * 0.560) + (tangled ? [0, 1, 2].map(function (i) { return D.path('M' + (x - s * 0.800) + ' ' + f2(y - s * 0.250 + i * s * 0.260) + 'q' + f2(s * 0.700) + ' ' + f2(s * 0.300) + ' ' + f2(s * 1.300) + ' ' + f2(-s * 0.060), 'none', 'stroke="' + HAIR[1][i % 2] + '" stroke-width="' + f2(s * 0.120) + '"'); }).join('') : ''); };
  // a measuring tape from x1 to x2
  var tape = function (x1, x2, y, t) { var a = Math.min(x1, x2), b = Math.max(x1, x2), s = D.rect(a, y - 1.900, b - a, 3.800, '#ffe04a', 0.500, 'stroke="#b88a10" stroke-width=".45"'), i, n = Math.round((b - a) / U / 5); for (i = 1; i < n; i++) s += D.line(a + (b - a) * i / n, y - 1.900, a + (b - a) * i / n, y - (i % 2 ? 0.700 : 0), '#7a5a08', 0.350); var w = String(t).length * 1.750 + 3, mx = b - a > w + 3 ? (a + b) / 2 : b + 1 + w < 97 ? b + 1.200 + w / 2 : a - 1.200 - w / 2; return s + D.rect(mx - w / 2, y - 2.500, w, 5, '#ffffff', 1.800, 'stroke="#b88a10" stroke-width=".5"') + K.txt(mx, y + 1.200, t, 3.400, INK); };

  K.look('babybeards', { world: 'none|none|0||wood|4', host: '👶', fx: 'snip',
    face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#8fd3f5"/>' + baby(50, 42, 4.300, 1, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm') + D.path('M27 58q-2 32 23 35t23 -35q-10 7 -23 3 -13 4 -23 -3z', HAIR[1][0], 'stroke="' + HAIR[1][1] + '" stroke-width="2"') + D.path('M38 68q2 12 6 18M50 68v20M62 68q-2 12 -6 18', 'none', 'stroke="' + HAIR[1][2] + '" stroke-width="2.400"') + P.at(50, 53, 4.300, mustache(0, 0, 1)); },
    art: function (p) {
      var T = p.T, t = p.top, eve = SKY === 'evening', g = P.grad(eve ? ['#6f5bb5', '#f08f7a', '#ffd9a0'] : ['#5bbcf0', '#a9e0f7', '#e9f8ff']), w = P.grad(['#d9a066', '#c4854a']), s = g.def + w.def + D.rect(0, 0, 100, T, g.url), i, y = t + 73;
      s += P.sun(88, 12, 5, eve ? '#ffcf6b' : '#ffd23f') + P.cloud(24, 11, 0.900, eve ? '#ffd0c4' : '#ffffff') + P.cloud(66, 20, 0.650, eve ? '#ffc3b8' : '#ffffff') + P.cloud(86, 56, 0.800, eve ? '#ffd0c4' : '#ffffff', 'opacity=".8"') + P.water(0, t + 60, 100, 20, eve ? '#5a5fb0' : '#2f9fd6');
      s += D.rect(47, -2, 3.500, t + 78, '#9a6238') + D.path('M20 3h57q-5 11 0 22h-57q5 -11 0 -22z', '#fff7e6', 'opacity=".95" stroke="#e0cba6" stroke-width=".6"') + baby(48.500, 13, 0.950, 0, 'yay') + beard(44, 19.500, 12, 0.740, 0, { h: 2.600 }) + D.rect(18, 1.500, 61, 2, '#7a4a2a', 1);
      s += D.path('M0 ' + (t + 66) + 'h100v3h-100z', '#a86a3a') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return D.rect(k * 11 + 1, t + 68, 2.400, 7, '#8a5230', 0.800); }).join('') + D.rect(0, y, 100, T - y, w.url);
      for (i = 0; i < 7; i++) s += D.line(0, y + i * 8, 100, y + i * 8, '#a56a38', 0.500) + D.line((i * 37) % 90 + 5, y + i * 8, (i * 37) % 90 + 5, y + i * 8 + 8, '#a56a38', 0.400);
      return s;
    } });

  // the board the beards are measured on, so that hair, sea and numbers never mix
  var board = function (y0, y1) { return D.rect(1.500, y0, 97, y1 - y0, '#fffaf0', 3, 'opacity=".9" stroke="#e0cba6" stroke-width=".6"'); };
  var KIND = {};
  // ------------------------------------------------------------------ grow a beard
  var growTell = function (r, d) { return d.v === r.t ? null : d.v > r.ans ? 'Too long! Look where the tape ends, and snip.' : 'Too short! Look where the tape ends.'; };
  var grow = function (o) {
    return Object.assign({ data: function () { return { v: 0 }; }, action: 'Say cheese!', say: function () { return 'Squirt tonic on the chin, or pull the beard. Scissors make it shorter.'; }, tell: growTell,
      steps: function (r, slip) { var n = slip ? r.t : r.ans; return many('p10', Math.floor(n / 10)).concat(many('p1', n % 10)); },
      check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.t; }, ready: function (r, d) { return d.v > 0; }, scene: growScene }, o);
  };
  // a bottle (+) or the scissors (−), ten or one at a time
  var toolArt = function (x, y, big, grows) { var s = D.rect(x - 11, y - 8, 22, 16, '#ffffff', 3.500, 'stroke="' + (grows ? '#3f9c94' : '#e4475b') + '" stroke-width=".9"'); s += grows ? D.rect(x - 7.500, y - (big ? 3.500 : 1), big ? 7 : 4.600, big ? 9.500 : 7, '#5fc9b8', 1.200, 'stroke="#2f7a70" stroke-width=".5"') + D.rect(x - (big ? 5.500 : 6.400), y - (big ? 6.500 : 3.400), big ? 3 : 2.400, 3, '#2f7a70', 0.600) + D.circ(x - (big ? 4 : 5.200), y + (big ? 1.500 : 2.500), big ? 1.700 : 1.100, '#ffffff', 'opacity=".8"') : P.at(x - 5.200, y + 0.500, big ? 1 : 0.720, D.path('M-3 -5.500l5 7M3 -5.500l-5 7', 'none', 'stroke="#8f9bb8" stroke-width="1.600"') + D.circ(-2.900, 3.500, 2, 'none', 'stroke="#e4475b" stroke-width="1.200"') + D.circ(2.900, 3.500, 2, 'none', 'stroke="#e4475b" stroke-width="1.200"')); return s + K.txt(x + 4.600, y + 2, (grows ? '+' : '−') + (big ? 10 : 1), 5.400, INK); };
  var growScene = function (X, V) {
    var r = X.r, d = X.d, st = X.stage, end = null, t = 0, squirt = 0, live = function () { return X.started() && !X.won() && !X.busy && !X.demo; }, back = function () { if (end != null) { end = null; t = 0; X.wave += 1; X.say(X.askFor()); } };
    var set = function (v) { back(); v = Math.max(0, Math.min(100, v)); if (v === d.v) { sound('no'); return; } var up = v > d.v, big = Math.abs(v - d.v) >= 10; d.v = v; d.moved = true; sound(up ? big ? 'pop' : 'tick' : 'chop'); fx.boom(st, up ? 'bubble' : 'dust', Math.min(96, CX + v * U), by(1), { n: big ? 12 : 5, colors: up ? null : [HAIR[1][0], HAIR[1][2]] }); };
    var tool = function (x, big, grows) { return toolArt(x, 104.500, big, grows); };
    [['m10', 13, -10, 'Snip off ten'], ['m1', 37.500, -1, 'Snip off one'], ['p1', 62.500, 1, 'Grow one longer'], ['p10', 87, 10, 'Grow ten longer']].forEach(function (q) { K.hot(X, q[0], q[1], 104.500, 21, 15, q[3], function () { set(d.v + q[2]); }, 13); K.touch(st, { x: q[1] - 10.500, y: 97, w: 21, h: 15, z: 14, on: function () { return X.started() && !X.won() && (q[2] > 0 || d.v > 0); }, tap: q[0], up: q[0], down: q[0], left: q[0], right: q[0] }); });   // a bottle or the scissors may be pulled to the beard as well
    K.touch(st, { x: CX - 6, y: 51, w: 84, h: 19, z: 12, dir: 'h', on: live, value: function () { return end != null ? -1 : d.v; }, want: function (x) { var ones = d.v % 10, tens = Math.max(0, Math.min(ones ? 9 : 10, Math.round(((x - CX) / U - ones) / 10))); return tens * 10 + ones; }, set: function (v) { set(v); X.draw(); st.changed(); } });
    var paint = function () {
      var s = board(25, 81.500), on = end != null, k = Math.min(1, t * 1.200), aX = CX + r.a * U, vX = CX + d.v * U, over = on && t >= 1 && d.v > r.ans, short = on && t >= 1 && d.v < r.ans; s += rope(73);
      if (r.kind === 'both' && on) s += beard(aX, by(0), d.v * k, U, 1, {}) + D.rect(aX - 0.900, by(0) - 2.300, 1.800, 4.600, '#ffffff', 0.600, 'stroke="' + INK + '" stroke-width=".4"');
      s += pirate(0, 0, r.a, X.won() ? 'yay' : on && t >= 1 ? 'wow' : 'calm') + sign2(CX + 4, ROW[0] - 5.800, r.a) + pirate(1, 1, d.v, X.won() ? 'yay' : over ? 'wow' : short ? 'cross' : 'calm');
      if ((X.help || X.demo) && !on && r.kind !== 'both') s += D.line(aX, by(0) + 3, aX, 72, '#e4475b', 0.500, 'stroke-dasharray="1.500 1.200"') + tape(aX, CX + r.ans * U, 50.500, r.d + (r.kind === 'longer' ? ' longer' : ' shorter'));
      if ((X.help || X.demo) && !on && r.kind === 'both') s += tape(CX, CX + r.all * U, 50.500, r.all + ' together');
      if (on) { var z = r.kind === 'both' ? CX + r.all * U : CX + r.ans * U, f = r.kind === 'both' ? CX : aX; s += tape(f, f + (z - f) * k, 50.500, r.kind === 'both' ? r.all + ' together' : r.d + (r.kind === 'longer' ? ' longer' : ' shorter')) + D.line(z, 47, z, 73, '#e4475b', 0.600, 'stroke-dasharray="1.500 1.200"'); }
      s += photos(X, 90) + parrot(86, 89, 12, over) + D.rect(46, 84.500, 27, 9, '#ffffff', 3, 'stroke="' + SCARF[1] + '" stroke-width=".7"') + K.txt(59.500, 90.700, 'Ruby: ' + d.v, 4.800, INK);
      [[13, true, false], [37.500, false, false], [62.500, false, true], [87, true, true]].forEach(function (q) { s += tool(q[0], q[1], q[2]); }); V.set(s);
    };
    var play = function (then) { X.busy = true; end = 1; t = 0; tween(X, 900, function (k) { t = k; paint(); }, function () { t = 1; X.busy = false; paint(); if (then) then(); }); };
    return { draw: paint, point: function () { if (end != null) return null; var a = r.ans; if (!X.help) return X.teach >= 1 && !d.moved ? [89, 111] : null; return d.v === a ? null : a - d.v >= 10 ? [89, 111] : a > d.v ? [65, 111] : d.v - a >= 10 ? [15, 111] : [40, 111]; },
      miss: function () { X.say(r.no(d.v)); play(function () { fx.shake(st, 0.600); sound('toot'); if (d.v > r.ans) fx.boom(st, 'petal', 86, 86, { n: 14, colors: ['#ff5d5d', '#4aa8ff', '#ffd45c'] }); }); X.later(6600, function () { end = null; t = 0; X.say(X.askFor()); }); },
      win: function () { play(function () { fx.flash(st, 'rgba(255,255,255,.9)'); sound('ding'); X.memo.pics = (X.memo.pics || []).concat([[1, r.ans]]).slice(-4); fx.boom(st, 'star', 50, 50, { n: 22 }); paint(); }); } };
  };
  var sign2 = function (x, y, t) { var w = String(t).length * 2.900 + 3; return D.rect(x - w / 2, y - 3.200, w, 6.400, '#ffffff', 2, 'stroke="' + SCARF[0] + '" stroke-width=".7"') + K.txt(x, y + 1.700, t, 4.700, INK); };
  KIND.longer = grow({
    read: function (o, no) { if (!int(o.a, 10, 90) || !int(o.d, 5, 60) || o.a + o.d > 95) no('needs `a` and `d`, together at most 95'); return { a: o.a, d: o.d, ans: o.a + o.d, t: o.d, no: function (v) { return v === o.d ? 'Only ' + v + ' long? That is not LONGER than the beard of Bo!' : v < o.a ? v + ' is shorter than the beard of Bo!' : 'Click? No! The tape is ' + o.d + '. It ends somewhere else.'; } }; },
    ask: function (r) { return 'Bo\'s beard is ' + r.a + ' long. Ruby\'s is ' + r.d + ' LONGER. Grow it!'; }, win: function (r) { return r.a + ' + ' + r.d + ' = ' + r.ans + '. As long as Bo\'s, and ' + r.d + ' more!'; },
    why: function (r) { return r.d + ' is only the extra bit. First as long as Bo\'s: ' + r.a + '. Then ' + r.d + ' more!'; },
    how: function () { return ['Squirt the big bottle: ten hairs. The small one: just one.', { at: 1, say: 'First as long as Bo\'s beard. Then the extra bit.' }]; },
    lesson: function (r) { return ['First Ruby\'s beard gets as long as Bo\'s: ' + r.a + '.', { at: 1, say: r.d + ' longer means: all of that, and ' + r.d + ' more.' }, { at: 3, say: r.a + ' + ' + r.d + ' = ' + r.ans + '.' }]; }
  });
  KIND.shorter = grow({
    read: function (o, no) { if (!int(o.a, 20, 95) || !int(o.d, 5, 80) || o.a - o.d < 5 || o.a === 2 * o.d) no('needs `a` and a smaller `d`, and a is not two times d'); return { a: o.a, d: o.d, ans: o.a - o.d, t: o.d, no: function (v) { return v === o.d ? v + ' long is not ' + v + ' SHORTER. Look at the tape!' : v >= o.a ? 'That is not shorter than the beard of Bo!' : 'Click? No! The tape is ' + o.d + '. It ends somewhere else.'; } }; },
    ask: function (r) { return 'Bo\'s beard is ' + r.a + ' long. Ruby\'s is ' + r.d + ' SHORTER. Grow it!'; }, win: function (r) { return r.a + ' − ' + r.d + ' = ' + r.ans + '. Bo\'s beard is ' + r.d + ' longer.'; },
    why: function (r) { return r.d + ' is the bit that is missing. Start at ' + r.a + ' and go back ' + r.d + '!'; },
    how: function () { return ['Squirt the big bottle: ten hairs. The small one: just one.', { at: 1, say: 'Stop before the end of Bo\'s beard.' }]; },
    lesson: function (r) { return ['Bo\'s beard ends at ' + r.a + '. Ruby\'s ends sooner.', { at: 1, say: 'Go back ' + r.d + ' from there.' }, { at: 2, say: r.a + ' − ' + r.d + ' = ' + r.ans + '.' }]; }
  });
  KIND.both = grow({
    read: function (o, no) { if (!int(o.all, 20, 95) || !int(o.a, 10, 90) || o.all - o.a < 5 || o.all + o.a < o.all) no('needs `all` (20 to 95) and a smaller `a`'); return { a: o.a, all: o.all, ans: o.all - o.a, t: o.all, no: function (v) { return v === o.all ? 'Ruby alone has ' + v + ' now! Both TOGETHER should have ' + v + '.' : v + o.a > o.all ? 'Together that is ' + (v + o.a) + '. Too much hair for the photo!' : 'Together that is ' + (v + o.a) + '. The photo still has room!'; } }; },
    tell: function (r, d) { return d.v === r.t ? null : 'Put both beards in one line. How much is still missing?'; },
    ask: function (r) { return 'Both beards TOGETHER are ' + r.all + ' long. Bo\'s is ' + r.a + '. Grow Ruby\'s!'; }, win: function (r) { return r.a + ' and ' + r.ans + ' are ' + r.all + ' together. ' + r.all + ' − ' + r.a + ' = ' + r.ans + '.'; },
    why: function (r) { return r.all + ' is for both babies. Bo\'s ' + r.a + ' is a part of it!'; },
    how: function () { return ['Squirt the big bottle: ten hairs. The small one: just one.', { at: 1, say: 'Bo\'s beard is a part already. Ruby gets the rest.' }]; },
    lesson: function (r) { return ['The long line is ' + r.all + '. Bo\'s ' + r.a + ' is one part of it.', { at: 1, say: 'Ruby gets the other part.' }, { at: 2, say: r.all + ' − ' + r.a + ' = ' + r.ans + '.' }]; }
  });

  // ------------------------------------------------------------------ hang the tags, clip the piece
  var PIECE = ['#7f6fd0', '#4f409c', '#b3a6f0'];
  var clip = function (x, y, d, w) { return beard(x, y, d, w / d, 0, { colors: PIECE, tie: '#ffe04a', h: 3.300 }) + D.rect(x - 1.200, y - 2.600, 2.400, 5.200, '#ffe04a', 0.700, 'stroke="#b88a10" stroke-width=".45"'); };
  var tagOf = function (x, y, t, s) { s = s || 1; return P.at(x, y, s, D.path('M-7 -4.300h11.500l3.500 4.300 -3.500 4.300h-11.500z', t === '?' ? '#ffe9a8' : '#ffffff', 'stroke="' + INK + '" stroke-width=".6"') + D.circ(4.300, 0, 0.900, INK) + K.txt(-1.700, 2.300, t, 6.400, INK)); };
  var hung = function (r, d) { return d['t' + r.k] === 'n' && d['t' + (1 - r.k)] === 'q' && d.p === r.p; };
  var part = function (r) { return r.up ? r.n + ' and ' + r.d + ' together make the ?. So it is more than ' + r.n + '.' : 'The ? and ' + r.d + ' together make ' + r.n + '. So the ? is less than ' + r.n + '.'; };
  var level = function (o) {
    return Object.assign({ data: function () { return { t0: '', t1: '', p: -1, v: 0 }; }, action: 'Say cheese!', say: function (r) { return r.find ? 'Hang all three, then find the number for the ?.' : 'Drag both tags and the hair piece onto the babies.'; },
      read: function (q, no) { var up = o.sum(q.n, q.d); if (!int(q.n, 12, 95) || !int(q.d, 5, 60) || q.n + q.d > 98 || (!up && q.n - q.d < 3) || (up && q.n - q.d < 3)) no('needs `n` and a smaller `d`, together at most 98'); var k = o.now ? 1 : 0, who = q.who === 1 ? 1 : 0; return { n: q.n, d: q.d, who: who, k: k, p: o.piece(k), find: q.find === true, up: up, ans: up ? q.n + q.d : q.n - q.d, slip: up ? q.n - q.d : q.n + q.d, eq: up ? q.n + ' + ' + q.d + ' = ?' : '? + ' + q.d + ' = ' + q.n }; },
      steps: function (r, slip) { return [{ drag: 'known', to: 'row' + r.k }, { drag: 'what', to: 'row' + (1 - r.k) }, { drag: 'piece', to: 'row' + (slip ? 1 - r.p : r.p) }].concat(!r.find ? [] : many('p10', Math.floor((slip ? r.slip : r.ans) / 10)), !r.find ? [] : many('p1', (slip ? r.slip : r.ans) % 10)); },
      check: function (r, d) { return hung(r, d) && (!r.find || d.v === r.ans); }, trap: function (r, d) { return d['t' + r.k] === 'n' && d['t' + (1 - r.k)] === 'q' && d.p === 1 - r.p; }, ready: function (r, d) { return !!d.t0 && !!d.t1 && d.p >= 0 && (!r.find || d.v > 0); },
      how: function (r) { return ['Hang a tag on each beard. The ? is for the one nobody tells us.', { at: 2, say: 'Clip the piece onto one, so both hang LEVEL.' }].concat(r.find ? [{ at: 3, say: 'Now make the number for the ?.' }] : []); }, scene: levelScene }, o);
  };
  var levelScene = function (X, V) {
    var r = X.r, d = X.d, st = X.stage, end = null, t = 0, sp = {}, same = r.kind === 'grew', whoIs = function (row) { return same ? r.who : row === 0 ? r.who : 1 - r.who; }, nm = function (row) { return same ? ['before', 'now'][row] : NAME[whoIs(row)]; }, back = function () { if (end != null) { end = null; t = 0; X.wave += 1; X.say(X.askFor()); } };
    var drop = function (row, q) { back(); d.v = 0; if (q.value === 'p') d.p = row; else { var o = d['t' + (1 - row)], me = d['t' + row]; if (o === q.value) d['t' + (1 - row)] = me; d['t' + row] = q.value; } d.moved = true; sound('pop'); fx.boom(st, 'dust', q.value === 'p' ? 70 : 40, by(row), { n: 8 }); };
    [0, 1].forEach(function (row) { st.zone({ id: 'row' + row, x: 2, y: ROW[row] - 11, w: 96, h: 22.500, look: 'ghost', layout: 'free', label: nm(row), showLabel: false, accepts: 'hang', onDrop: function (q) { q.home(); if (X.won() || !X.started()) return; X.act(function () { drop(row, q); })(); } }).el.style.opacity = 0; });
    // what hangs already can be pulled to the other baby: the piece alone, the two tags change places
    var held = '', from = 0, was = 0, sw = 0, rowAt = function (p) { return p[1] < 49.800 ? 0 : 1; }, full = function () { return !!d.t0 && !!d.t1 && d.p >= 0; }, asks = function () { return r.find && full() && (hung(r, d) || !X.help); };
    K.touch(st, { x: CX - 3, y: 27, w: 77, h: 45, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo && !st.picked && (d.p >= 0 || !!d.t0 || !!d.t1); }, value: function () { return held === 'p' ? d.p : sw; },
      start: function (p) { from = rowAt(p); was = sw; held = p[0] < CX + (end != null ? 17 : 38) ? 't' : 'p'; if (held === 'p' && d.p < 0) held = ''; if (held === 't' && !d['t' + from]) held = ''; },
      want: function (x, y) { var to = rowAt([x, y]); return !held ? null : held === 'p' ? to : to === from ? was : 1 - was; },
      set: function (v) { if (held === 'p') { drop(v, { value: 'p' }); } else { back(); d.v = 0; sw = v; var o = d.t0; d.t0 = d.t1; d.t1 = o; d.moved = true; sound('pop'); } X.say(X.askFor()); X.draw(); st.changed(); } });
    // find: the bottles and the scissors make the number behind the ?
    var tools = !r.find ? [] : [['m10', 13, -10, 'Ten less'], ['m1', 37.500, -1, 'One less'], ['p1', 62.500, 1, 'One more'], ['p10', 87, 10, 'Ten more']].map(function (q) { return K.hot(X, q[0], q[1], 107, 21, 15, q[3], function () { var v = Math.max(0, Math.min(99, d.v + q[2])); if (v === d.v) { sound('no'); return; } back(); d.v = v; d.moved = true; sound(q[2] > 0 ? 'pop' : 'chop'); }, 16); });
    [['known', 'n', 17, 20, 13, '-9 -6 18 12', tagOf(0, 0, r.n)], ['what', 'q', 42, 20, 13, '-9 -6 18 12', tagOf(0, 0, '?')], ['piece', 'p', 76, 36, 13, '-18 -6.500 36 13', clip(-14, 0, r.d, 28) + D.rect(-7, -3.100, 14, 6.200, '#ffffff', 2, 'stroke="' + PIECE[1] + '" stroke-width=".5"') + K.txt(0, 1.700, r.d, 5, INK)]].forEach(function (q) {
      sp[q[1]] = X.g(st.sprite({ id: q[0], html: '<svg viewBox="' + q[5] + '" style="width:100%;height:100%;overflow:visible">' + q[6] + '</svg>', w: q[3], h: q[4], x: q[2], y: 104, z: 15, drag: true, kind: 'hang', value: q[1], label: q[1] === 'p' ? 'A hair piece of ' + r.d : q[1] === 'q' ? 'The tag with the question mark' : 'The tag ' + r.n }));
    });
    var lens = function () { if (r.find && hung(r, d)) { var m = [0, 0]; m[r.k] = r.n; m[1 - r.k] = Math.min(d.v, r.p === r.k ? 99 : 99 - r.d); return m; } var left = d['t' + d.p] === 'n' ? r.n : r.n - r.d, out = [0, 0]; out[d.p] = left; out[1 - d.p] = left + r.d; return out; };
    var box = function (x, tx, c, w) { return D.rect(x - w / 2, 83.300, w, 10, tx ? '#ffffff' : 'rgba(255,255,255,.55)', 2.500, 'stroke="' + c + '" stroke-width=".8"' + (tx ? '' : ' stroke-dasharray="1.800 1.400"')) + (tx ? K.txt(x, 90.900, tx, 7, INK) : ''); };
    var paint = function () {
      var s = board(25, 79.500), on = end != null, L = on ? lens() : null, k = Math.min(1, t * 1.300), val = function (row) { var q = d['t' + row]; return q === 'n' ? String(r.n) : q === 'q' ? r.find && d.v ? String(d.v) : '?' : ''; }, bad = on && t >= 1 && !X.won();
      [0, 1].forEach(function (row) {
        var y = by(row), w = whoIs(row), has = d['t' + row]; if (row) s += D.line(4, 49.800, 96, 49.800, '#e0cba6', 0.600);
        s += pirate(row, w, on ? Math.max(1, L[row] * k) : 0, X.won() ? 'yay' : bad ? (row === r.k ? 'cross' : 'wow') : 'calm', { name: nm(row) });
        if (!on) { s += chin(FACE, ROW[row], w, true) + mustache(FACE + 0.100, ROW[row] + 2.800, w) + D.rect(CX - 3, y - 5.500, 41, 11, '#8fd3f5', 3, 'stroke="#4a9fd0" stroke-width=".6"') + [0, 1, 2, 3, 4].map(function (i) { return D.rect(CX + 2 + i * 8, y - 5.300, 3, 10.600, '#ffffff', 0, 'opacity=".7"'); }).join(''); s += has ? tagOf(CX + 18, y, val(row), 1.150) : D.rect(CX + 8, y - 4.300, 19, 8.600, 'rgba(255,255,255,.75)', 2, 'stroke="' + INK + '" stroke-width=".5" stroke-dasharray="1.600 1.300"'); s += d.p === row ? clip(CX + 40, y, r.d, 30) + D.rect(CX + 48, y - 3.100, 14, 6.200, '#ffffff', 2, 'stroke="' + PIECE[1] + '" stroke-width=".5"') + K.txt(CX + 55, y + 1.700, r.d, 5, INK) : D.rect(CX + 40, y - 3.600, 30, 7.200, 'rgba(127,111,208,.10)', 3, 'stroke="#7f6fd0" stroke-width=".5" stroke-dasharray="1.600 1.300"'); }
        else { if (d.p === row && k > 0.300) s += clip(CX + L[row] * k * U, y, r.d, r.d * U) + K.txt(Math.min(94, CX + (L[row] * k + r.d / 2) * U), y + 7.200, '+' + r.d, 4, PIECE[1]); s += tagOf(CX + 8, y - 8.800, t >= 1 && !(r.find && hung(r, d)) ? L[row] : val(row), 0.800); }
      });
      if (on && t >= 1) { var e = CX + (r.find && hung(r, d) ? L[r.k] + (r.p === r.k ? r.d : 0) : Math.max(L[0], L[1])) * U; s += D.line(e, 27, e, 77, '#e4475b', 0.700, 'stroke-dasharray="1.600 1.300"'); }
      var lt = d.p >= 0 ? val(d.p) : '', rt = d.p >= 0 ? val(1 - d.p) : ''; s += D.rect(9, 81, 82, 14.500, '#fffaf0', 4, 'stroke="#9a6238" stroke-width="1.200"') + box(24, lt, d.p >= 0 ? SCARF[whoIs(d.p)] : '#9a8f86', 17) + K.txt(37, 90.700, '+', 7, INK) + box(50, d.p >= 0 ? String(r.d) : '', PIECE[0], 17) + K.txt(63, 90.700, '=', 7, INK) + box(76, rt, d.p >= 0 ? SCARF[whoIs(1 - d.p)] : '#9a8f86', 17);
      var num = asks() && !on; if (num) { s += D.rect(d['t' + d.p] === 'q' ? 14.500 : 66.500, 82.300, 19, 12, 'none', 3.200, 'class="k-glow" stroke="#ffb703" stroke-width="1.200"') + K.txt(50, 98.900, 'How long is the ?', 3.900, '#ffffff'); [[13, true, false], [37.500, false, false], [62.500, false, true], [87, true, true]].forEach(function (q) { s += toolArt(q[0], 107.500, q[1], q[2]); }); }
      if (X.step() === 2) { tools.forEach(function (q) { if (num) q.show(); else q.hide(); }); ['n', 'q', 'p'].forEach(function (q) { if (num) sp[q].hide(); else sp[q].show(); }); }
      if (on) s += (X.memo.pics && X.memo.pics.length ? photos(X, 106) : '') + parrot(86, 105, 12, bad);
      [['n', d.t0 === 'n' || d.t1 === 'n'], ['q', d.t0 === 'q' || d.t1 === 'q'], ['p', d.p >= 0]].forEach(function (q) { if (sp[q[0]]) sp[q[0]].el.style.opacity = X.step() < 2 ? '' : on || num ? 0 : q[1] ? 0.250 : 1; }); V.set(s);
    };
    var play = function (then) { X.busy = true; end = 1; t = 0; sound('chop'); tween(X, 1000, function (k) { t = k; paint(); }, function () { t = 1; X.busy = false; paint(); if (then) then(); }); };
    return { draw: paint, point: function () { if (end != null || !(X.help || (X.teach >= 1 && !d.moved))) return null; if (!X.help) return [19, 111]; if (r.find && hung(r, d)) { var a = r.ans; return d.v === a ? null : a - d.v >= 10 ? [89, 113] : a > d.v ? [65, 113] : d.v - a >= 10 ? [15, 113] : [40, 113]; } return d['t' + r.k] !== 'n' ? [19, 111] : d['t' + (1 - r.k)] !== 'q' ? [44, 111] : d.p !== r.p ? [78, 111] : null; },
      miss: function () { var L = lens(), tagsOk = d['t' + r.k] === 'n'; X.say(r.find && hung(r, d) ? 'Not level! The ? is too ' + (d.v > r.ans ? 'long' : 'short') + '.' : !tagsOk ? 'The tag ' + r.n + ' hangs on the other one! Read the story again.' : KIND[r.kind].oops(r, L, nm)); play(function () { fx.shake(st, 0.600); sound('toot'); }); X.later(6800, function () { end = null; t = 0; X.say(X.askFor()); }); },
      win: function () { play(function () { fx.flash(st, 'rgba(255,255,255,.9)'); sound('ding'); X.memo.pics = (X.memo.pics || []).concat([[r.who, r.ans]]).slice(-4); fx.boom(st, 'star', 50, 52, { n: 22 }); paint(); }); } };
  };
  var his = function (r, other) { return NAME[other ? 1 - r.who : r.who] + '\'s'; };
  KIND.than = level({ sum: function () { return false; }, piece: function (k) { return 1 - k; },
    ask: function (r) { return his(r) + ' beard is ' + r.n + ' long. That is ' + r.d + ' longer than ' + his(r, 1) + '.'; }, win: function (r) { return 'Level! ' + r.eq + ' and the ? is ' + r.ans + '.'; },
    why: function (r) { return his(r) + ' is the long one already. Give the ' + r.d + ' to ' + NAME[1 - r.who] + ', then they are level.'; }, tell: function (r, d) { return KIND.than.trap(r, d) ? null : hung(r, d) ? part(r) : 'Whose beard is ' + r.n + '? The other one gets the ? tag.'; },
    oops: function (r, L) { return 'Now ' + his(r, 1) + ' beard is ' + L[1] + ', the longer one! The story says ' + his(r) + ' is.'; },
    lesson: function (r) { return [his(r) + ' beard is ' + r.n + '. We do not know ' + his(r, 1) + ', so it gets the ? tag.', { at: 2, say: 'Who is longer? ' + NAME[r.who] + '! So ' + NAME[1 - r.who] + ' needs ' + r.d + ' more.' }, { at: 3, say: r.eq + ' is the same as ' + r.n + ' − ' + r.d + '. That is ' + r.ans + '.' }]; } });
  KIND.under = level({ sum: function () { return true; }, piece: function (k) { return k; },
    ask: function (r) { return his(r) + ' beard is ' + r.n + ' long. That is ' + r.d + ' shorter than ' + his(r, 1) + '.'; }, win: function (r) { return 'Level! ' + r.eq + ' and the ? is ' + r.ans + '.'; },
    why: function (r) { return his(r) + ' is the short one. It needs the ' + r.d + ' to be level!'; }, tell: function (r, d) { return KIND.under.trap(r, d) ? null : hung(r, d) ? part(r) : 'Whose beard is ' + r.n + '? The other one gets the ? tag.'; },
    oops: function (r, L) { return 'Now ' + his(r, 1) + ' beard is ' + L[1] + ', the shorter one! The story says ' + his(r) + ' is.'; },
    lesson: function (r) { return [his(r) + ' beard is ' + r.n + '. We do not know ' + his(r, 1) + ', so it gets the ? tag.', { at: 2, say: 'Who is shorter? ' + NAME[r.who] + '! So ' + NAME[r.who] + ' needs ' + r.d + ' more.' }, { at: 3, say: r.eq + ' and the ? is ' + r.ans + '.' }]; } });
  KIND.grew = level({ now: true, sum: function () { return false; }, piece: function () { return 0; },
    ask: function (r) { return his(r) + ' beard grew ' + r.d + ' last night. Now it is ' + r.n + ' long.'; }, win: function (r) { return 'Level! ' + r.eq + ' and the ? is ' + r.ans + '.'; },
    why: function (r) { return 'The ' + r.d + ' grew onto the OLD beard. ' + r.n + ' has it in already!'; }, tell: function (r, d) { return KIND.grew.trap(r, d) ? null : hung(r, d) ? part(r) : r.n + ' is how long it is NOW. The other tag goes on before.'; },
    oops: function (r, L) { return 'Then it was ' + L[0] + ' before, and got shorter? But it grew!'; },
    lesson: function (r) { return ['It is ' + r.n + ' now. Nobody tells us before, so that gets the ? tag.', { at: 2, say: 'It grew ' + r.d + ' in the night. So before needs ' + r.d + ' more.' }, { at: 3, say: r.eq + ' and the ? is ' + r.ans + '.' }]; } });

  S.shell.add('babybeards', function (spec) {
    SKY = spec.sky === 'evening' ? 'evening' : 'day'; var on = function (key) { return function (G) { var f = KIND[G.r.kind][key]; return typeof f === 'function' ? f(G.r) : f; }; };
    return K.build('babybeards', spec, {
      picks: ['🧸', '🎈', '🦆', '🍪', '🐚', '🍌'], pickKey: 'toys', pickLabel: 'Ruby wants this toy', lines: ['Pick a toy for baby Ruby!', 'She wants a beard! Tap 3 times.'], intro: 'Pick a toy for Ruby. Then give her a beard!',
      host: '👶', hostLabel: 'Ruby, a pirate and a baby', emoji: '👶', done: 'What a crew!', last: 'Last photo. You can do it!', askSize: 4.150, cheerAt: [50, 30], height: 117,
      read: function (o, name) { var no = function (t) { fail('babybeards', name + ' ' + t); }, k = KIND[o.kind]; if (!k) no('needs `kind`: longer, shorter, both, than, under or grew'); var r = k.read(o, no); r.kind = o.kind; return r; },
      data: function (G) { return KIND[G.r.kind].data(G.r); }, like: function (r) { return r.kind; },
      say: on('say'), ask: on('ask'), action: on('action'), win: on('win'), why: on('why'), how: on('how'), lesson: on('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 23, 100, 94), fuzz = 0;
        // the warm-up: a baby, a bottle of beard tonic, and three squirts
        var toy = function () { var s = '<svg viewBox="-30 -30 60 60" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.oval(0, 28, 20, 2.500, 'rgba(50,30,60,.25)') + D.path('M-13 28q-1 -15 13 -15t13 15z', '#ffffff') + D.path('M-12.500 22h25M-11 17.500h22', 'none', 'stroke="#3d7fd6" stroke-width="2"') + baby(0, -4, 2.300, 1, ['calm', 'wow', 'yay', 'yay'][fuzz]), C = HAIR[1]; if (fuzz === 1) s += [-6, -3, 0, 3, 6].map(function (x) { return D.path('M' + x + ' ' + (9 - Math.abs(x) * 0.300) + 'q1 2 0 3.500', 'none', 'stroke="' + C[1] + '" stroke-width="1"'); }).join(''); if (fuzz > 1) s += D.path(fuzz === 2 ? 'M-13 4q-1 16 13 17t13 -17q-6 4 -13 1.500 -7 2.500 -13 -1.500z' : 'M-14 3q-6 14 -3 25h34q3 -11 -3 -25q-6 4 -14 1.500 -8 2.500 -14 -1.500z', C[0], 'stroke="' + C[1] + '" stroke-width=".9"') + D.path(fuzz === 2 ? 'M-6 9q1 6 3 9M0 9v11M6 9q-1 6 -3 9' : 'M-9 9q-2 9 -2 17M-3 9v17M3 9v17M9 9q2 9 2 17', 'none', 'stroke="' + C[2] + '" stroke-width="1.200"') + P.at(0, 2.500, 2.300, mustache(0, 0, 1)); return s + (fuzz === 3 ? D.pic('🦜', 13, 16, 9) : '') + D.pic(X.pick(), 24, 21, 11) + '</svg>'; };
        var rest = K.view(X, 20, 34, 60, 60, 5, true), shown = function () { rest.set(X.step() === 0 ? '<g transform="translate(50 64)">' + toy().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' : ''); }; shown();
        X.play({ html: toy(), w: 60, h: 60, x: 50, y: 64, hand: [58, 78], label: 'Baby Ruby', onTap: function (k, s2) { fuzz = Math.min(3, k); s2.set({ html: toy(), w: 60, h: 60 }); fx.boom(X.stage, 'bubble', 50, 72, { n: 14 }); } });
        var H = KIND[X.r.kind].scene(X, V), was = H.win, toySp = X.stage.sprites.play; H.picked = function () { shown(); if (toySp) toySp.set({ html: toy(), w: 60, h: 60 }); };
        H.win = function () { was(); if (X.index === X.total - 1 && !X.demo) X.sk.after(1900, function () { fx.finale(X, ['#ffd45c', '#e4475b', '#3d7fd6', '#ffffff']); }); }; return H;
      }
    });
  });
})();
