/* Sidekick game shell: rhinopea. Rhino and the Pea: a rhino princess can not sleep, because she feels a pea. It sits on core.js, look.js, pieces.js.
   Her bed grows to scale: a mattress is exactly as high as ten pillows.
     kind: 'jump', a: 36, b: 27            the bed is 36 high, 27 more are waiting. Pull the mattresses to the mattresses and the pillows to the pillows, then pull
                                           the princess up and let go: BOING, ten pillows are one mattress. Then roll the number for her ladder.
                                           The ones must make 10 or more, the sum at most 91. The trap makes itself: both ones digits stay in one place, 5 and 13: 513
     kind: 'jump', a: 45, b: 38, fix: true      everything lies on the bed and Bodo has ordered the ladder already: 713 rungs. Bounce, and put his number right
     kind: 'jump', a: 34, b: 23, flat: true     the look-alike: only 7 ones, so no new mattress. She lands softly. trap: a ten that is not there, 67
     kind: 'back', a: 52, b: 17, says: 35  Bodo the butler took 17 away and says 35 are left. Is it true? Put back what belongs together: 35 and 17 reach the old
                                           line at 52. If the bed ends too high or too low, his number is 10 off: take one mattress off or put one on.
                                           says: right, 10 too many or 10 too few. The trap makes itself: 52 and 17, the photo of the whole bed and the part
   Round keys: kind, a, b, says, fix, flat; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), room ('rose' or 'mint'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3d2a55', U = 0.620, FLOOR = 97, room = 'rose';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var ROOM = { rose: ['#6a4a9c', '#a86bb0', '#f0b7c4', '#c9557f', '#8e3a68'], mint: ['#1f5f7a', '#3f98a0', '#bfe6cf', '#e08a4a', '#a85a2c'] };
  var SETS = [['#ff8fb1', '#f7709b'], ['#7fc4f2', '#58a8e4'], ['#ffd166', '#f5b63a'], ['#b9d98a', '#9cc566']], PIL = ['#ffffff', '#ff9dbf', '#ffffff', '#ff9dbf', '#ffffff', '#6fbcf2', '#ffffff', '#6fbcf2', '#ffffff', '#6fbcf2'];

  // ---- the princess, 15 wide and 14 high, sitting on (x, y)
  var rhino = function (x, y, s, mood, more) {
    var b = P.grad(['#d6d2ea', '#aaa3cc', '#857cae'], 'ball'), g = P.grad(['#ffb3d1', '#f27aa8']), t = b.def + g.def, wow = mood === 'wow', yay = mood === 'yay', nap = mood === 'sleep';
    t += D.oval(-4.500, -0.900, 2.600, 1.400, '#857cae') + D.oval(4.500, -0.900, 2.600, 1.400, '#857cae') + D.path('M-6.400 -.8q-.8 -6 3.400 -7.200h6q4.200 1.200 3.400 7.200 -3.200 1.300 -6.400 1.300t-6.400 -1.300z', g.url) + D.path('M-6.300 -1.300q1 1 2.100 0 1 1 2.100 0 1 1 2.100 0 1 1 2.100 0 1 1 2.100 0 1 1 2.100 0', 'none', 'stroke="#ffffff" stroke-width=".7"');
    t += yay || wow ? D.path('M-5 -6l-4.200 -4.600M5 -6l4.200 -4.600', 'none', 'stroke="#aaa3cc" stroke-width="2.200"') : D.path('M-5 -6q-3 1.600 -2.600 4M5 -6q3 1.600 2.600 4', 'none', 'stroke="#aaa3cc" stroke-width="2.200"');
    t += D.poly([[-5.300, -13.600], [-4.500, -16.200], [-2.700, -14.500]], '#aaa3cc') + D.poly([[5.300, -13.600], [4.500, -16.200], [2.700, -14.500]], '#aaa3cc') + D.oval(0, -11, 6, 4.600, b.url) + D.oval(0, -8.600, 4.300, 2.900, '#c3bddd') + D.path('M-1.300 -9.800Q-.6 -13 .2 -14.600 .8 -12.600 1.300 -9.800z', '#fffaf0', 'stroke="#c9b98f" stroke-width=".3"') + D.circ(-1.900, -8.700, 0.400, '#6d648f') + D.circ(1.900, -8.700, 0.400, '#6d648f');
    [-3.300, 3.300].forEach(function (e) { t += nap || yay ? D.path('M' + (e - 1) + ' -11.700q1 ' + (nap ? 1.100 : -1.300) + ' 2 0', 'none', 'stroke="#2f2547" stroke-width=".55"') : D.circ(e, -11.800, wow ? 1.300 : 1, '#ffffff') + D.circ(e + 0.150, -11.700, wow ? 0.500 : 0.650, '#2f2547'); });
    t += wow ? D.oval(0, -7.100, 0.800, 0.900, '#7a2f55') : D.path('M-1.400 -7.300q1.400 1.200 2.800 0', yay ? '#7a2f55' : 'none', 'stroke="#7a2f55" stroke-width=".45"') + '';
    t += D.circ(-4.700, -10, 0.800, '#ff9fc0', 'opacity=".7"') + D.circ(4.700, -10, 0.800, '#ff9fc0', 'opacity=".7"') + D.path('M-2.900 -14.900l-.5 -3.200 1.800 1.500 1.600 -2.200 1.600 2.200 1.800 -1.500 -.5 3.200z', '#ffd23f', 'stroke="#c98a17" stroke-width=".3"') + D.circ(0, -15.900, 0.450, '#ff5d73');
    return P.at(x, y, s, '<g ' + (more || '') + '>' + t + '</g>');
  };
  var pea = function (x, y, r, more) { var g = P.grad(['#cff58a', '#8fd14f', '#5da12f'], 'ball'); return P.at(x, y, r / 3, '<g ' + (more || '') + '>' + g.def + D.circ(0, 0, 3, g.url) + D.circ(-1, -0.700, 0.420, '#23401a') + D.circ(1, -0.700, 0.420, '#23401a') + D.path('M-1.200 .5q1.200 1.500 2.400 0z', '#23401a') + '</g>'); };
  var bodo = function (x, y, s, more) { return P.at(x, y, s, '<g ' + (more || '') + '>' + D.path('M-6 0q-1 -9 6 -9t6 9z', '#2f3350') + D.poly([[-1.800, -9], [1.800, -9], [0, -2.500]], '#ffffff') + D.poly([[-2.200, -8.800], [-2.200, -6.600], [2.200, -8.800], [2.200, -6.600]], '#e0325a') + D.pic('🐻', 0, -13, 11.500) + '</g>'); };
  // ---- a stack: mattresses first, pillows on top. Returns the drawing; its height is (10 × tens + ones) × U
  var mats = function (x, y, w, n, c, old) { var s = '', i, k, h = 10 * U, y0; for (i = 0; i < n; i++) { y0 = y - (i + 1) * h; var col = old ? '#c9ab7c' : SETS[c][i % 2]; s += D.rect(x - w / 2, y0 + 0.150, w, h - 0.300, col, 1.700, 'stroke="' + P.dark(col, 0.280) + '" stroke-width=".35"') + D.rect(x - w / 2 + 1, y0 + 0.900, w - 2, 0.900, '#ffffff', 0.450, 'opacity=".5"'); if (w > 13) for (k = 0; k < Math.floor(w / 7); k++) s += D.circ(x - w / 2 + 4 + k * (w - 8) / (Math.floor(w / 7) - 1), y0 + h * 0.560, 0.500, '#ffffff', 'opacity=".85"'); } return s; };
  var pils = function (x, y, w, n, old) { var s = '', i; for (i = 0; i < n; i++) s += D.rect(x - w * 0.430 + ((i * 7) % 5 - 2) * 0.350, y - (i + 1) * U + 0.030, w * 0.860, U - 0.060, old ? (i % 2 ? '#ecd9b4' : '#dcc497') : PIL[i % 10], 0.300, 'stroke="' + (old ? '#a98d5e' : '#9a86b0') + '" stroke-width=".07"'); return s; };
  var stack = function (x, y, w, n, c, old) { var t = Math.floor(n / 10); return mats(x, y, w, t, c, old) + pils(x, y - t * 10 * U, w, n % 10, old); };
  var tag = function (x, y, t, c, size) { var w = String(t).length * (size || 4.600) * 0.600 + 4; return D.rect(x - w / 2, y - 3.300, w, 6.600, '#fffdf2', 2, 'stroke="' + (c || INK) + '" stroke-width=".7"') + K.txt(x, y + (size || 4.600) * 0.360, t, size || 4.600, INK); };
  var frame = function (w) { return D.rect(50 - w / 2 - 1.500, FLOOR - 1.200, w + 3, 2.400, '#8a5a34', 1) + D.circ(50 - w / 2 - 1, FLOOR + 1.600, 1.300, '#ffd23f') + D.circ(50 + w / 2 + 1, FLOOR + 1.600, 1.300, '#ffd23f'); };

  K.look('rhinopea', { world: 'none|none|0||bell|-1', host: '🦏', fx: 'whoosh', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + ROOM[room][2] + '"/>' + P.at(50, 86, 4.300, rhino(0, 0, 1, mood === 'oh' ? 'wow' : mood === 'yay' ? 'yay' : 'happy')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, c = ROOM[room], g = P.grad([c[0], c[1], c[2]]), n = P.grad(['#141c4a', '#3b4a96']), f = P.grad([c[3], c[4]]), s = g.def + n.def + f.def + D.rect(0, 0, 100, T, g.url), i, j;
    for (i = 0; i < 9; i++) for (j = 0; j < 9; j++) s += D.path('M' + (i * 12 + (j % 2) * 6) + ' ' + (j * 13 + 6) + 'q2 -3 0 -4 -2 1 0 4z', '#ffffff', 'opacity=".13"');
    // two tall windows with the night outside, curtains, a chandelier
    [14, 86].forEach(function (x, k) { s += D.path('M' + (x - 11) + ' ' + (t + 52) + 'V' + (t + 10) + 'q0 -13 11 -13t11 13V' + (t + 52) + 'z', '#fff0c9') + D.path('M' + (x - 9.500) + ' ' + (t + 50.500) + 'V' + (t + 10) + 'q0 -11.500 9.500 -11.500t9.500 11.500V' + (t + 50.500) + 'z', n.url) + (k ? P.moon(x + 2, t + 14, 4) : D.circ(x - 3, t + 12, 0.500, '#ffffff') + D.circ(x + 4, t + 20, 0.600, '#ffffff') + D.circ(x - 1, t + 30, 0.400, '#ffffff')) + D.line(x, t - 1, x, t + 50, '#fff0c9', 0.800) + D.line(x - 9, t + 24, x + 9, t + 24, '#fff0c9', 0.800); });
    s += P.bunting(0, 22, 100, 11, ['#ffd23f', '#ff8fb1', '#7fc4f2']) + D.rect(0, t + FLOOR + 2.600, 100, T, f.url) + D.oval(50, t + FLOOR + 4, 46, 3, '#ffffff', 'opacity=".22"'); return s;
  } });

  var KIND = {}, num = function (d) { return +(String(d.a) + String(d.b)); };
  // -------------------------------------------------------------------- 36 + 27 = 63, not 513
  KIND.jump = {
    read: function (r, o, no) { var t = Math.floor(o.a / 10) + Math.floor(o.b / 10), u = o.a % 10 + o.b % 10; if (!int(o.a, 11, 80) || !int(o.b, 11, 80) || (u < 10) !== (o.flat === true) || u < 1 || o.a + o.b > (o.flat ? 81 : 91)) no('needs `a` and `b` from 11 to 80 whose ones make 10 or more, with a sum up to 91 (or 1 to 9 ones, with `flat: true` and a sum up to 81)'); r.ans = o.a + o.b; r.t = t; r.u = u; r.flat = o.flat === true; r.trap = r.flat ? r.ans + 10 : +(String(t) + u); r.fix = o.fix === true && !r.flat; },
    data: function (r) { return r.fix ? { m: r.t, p: r.u, inM: true, inP: true, j: 0, a: r.t, b: r.u } : { m: Math.floor(r.a / 10), p: r.a % 10, inM: false, inP: false, j: 0, a: 0, b: 0 }; },
    say: function (r) { return r.fix ? 'She loves to bounce! Then roll the number for her ladder.' : 'Pull both parts onto the bed. She loves to bounce! Then roll the number for her ladder.'; }, ask: function (r) { return r.fix ? r.a + ' high, and ' + r.b + ' more. Bodo wants a ladder with ' + r.trap + ' rungs. Fix it!' : 'The bed is ' + r.a + ' high. She still feels the pea! ' + r.b + ' more.'; }, action: 'Down the ladder!',
    win: function (r) { return r.flat ? r.a + ' + ' + r.b + ' = ' + r.ans + '. Only ' + r.u + (r.u === 1 ? ' pillow' : ' pillows') + ', so no new ten.' : r.a + ' + ' + r.b + ' = ' + r.ans + '. ' + r.u + ' pillows are 1 ten and ' + r.u % 10 + '.'; }, why: function (r) { return r.flat ? 'Only ' + r.u + (r.u === 1 ? ' pillow.' : ' pillows.') + ' That makes no new mattress. Count the mattresses again!' : r.u + ' ones do not fit in one place. Jump ten of them into a mattress!'; },
    tell: function (r, d) { var v = num(d), o = v - r.ans; return v === r.trap ? null : 'The bed is ' + (o < 0 ? 'higher' : 'lower') + ' than ' + v + '. Count mattresses, then pillows.'; },
    how: function () { return ['Mattresses go to mattresses, pillows to pillows.', { at: 2, say: 'Ten pillows? Pull her up and let go. Boing!' }, { at: 3, say: 'Now roll the number of the bed.' }]; },
    lesson: function (r) { return r.flat ? [{ at: 2, say: r.a % 10 + ' and ' + r.b % 10 + ' pillows are ' + r.u + '. Are there ten? No!' }, { at: 3, say: 'So they stay pillows. ' + r.t + ' tens.' }, { at: 2 + r.t + r.u, say: 'And ' + r.u + (r.u === 1 ? ' one: ' : ' ones: ') + r.ans + '.' }] : r.fix ? [r.u + ' pillows are over 9. Two digits do not fit in one place!', { at: 1, say: 'Ten of them make 1 mattress. So ' + (r.t + 1) + ' tens.' }, { at: 12, say: (r.u % 10 ? 'And ' + r.u % 10 + ' in the ones place: ' : 'And no ones: ') + r.ans + '.' }] : [{ at: 2, say: r.a % 10 + ' and ' + r.b % 10 + ' pillows are ' + r.u + '. That is over 9.' }, { at: 3, say: 'Ten of them make 1 mattress. So ' + (r.t + 1) + ' tens.' }, { at: 4 + r.t, say: r.u % 10 ? 'And ' + r.u % 10 + (r.u % 10 === 1 ? ' pillow stays' : ' pillows stay') + ': ' + r.ans + '.' : 'No pillow stays: ' + r.ans + '.' }]; },
    steps: function (r, slip) { if (r.fix) return slip ? [{ wait: 200 }] : [{ tap: 'jump' }, { tap: 'upA' }, { tap: 'dnB', times: 10 }]; var a = !!slip === r.flat ? r.t + 1 : r.t, b = slip ? r.u : r.u % 10, out = [{ drag: 'mats', to: 'bed' }, { drag: 'pils', to: 'bed' }]; if (!slip && !r.flat) out.push({ tap: 'jump' }); if (a) out.push({ tap: 'upA', times: a }); if (b) out.push({ tap: 'upB', times: b }); return out; },
    check: function (r, d) { return d.inM && d.inP && num(d) === r.ans; }, trap: function (r, d) { return d.inM && d.inP && num(d) === r.trap; }, ready: function (r, d) { return d.inM && d.inP && d.a > 0; }
  };
  // -------------------------------------------------------------------- is 52 − 17 = 35 true? Put 35 and 17 back together
  KIND.back = {
    read: function (r, o, no) { r.ans = o.a - o.b; r.says = o.says; r.off = o.says - r.ans; if (!int(o.a, 30, 95) || !int(o.b, 11, 60) || r.ans < 11 || [0, 10, -10].indexOf(r.off) < 0 || o.says < 10) no('needs `a` (30 to 95), `b` (11 to 60) and `says`: right, or 10 off'); },
    data: function () { return { at: [], fix: 0 }; },
    say: 'Put two parts on the bed. Do they reach the old line?', ask: function (r) { return 'The bed was ' + r.a + ' high. Bodo took ' + r.b + ' away and says: ' + r.says + ' are left. True?'; }, action: 'That is the check!',
    win: function (r) { return r.ans + ' + ' + r.b + ' = ' + r.a + (r.off ? '. So ' + r.a + ' − ' + r.b + ' is ' + r.ans + ', not ' + r.says + '.' : '. So Bodo is right!'); }, why: function (r) { return r.a + ' is the whole bed already. Put back what is left and what was taken.'; },
    tell: function (r, d) { var k = d.at.slice().sort().join(); if (k === 'photo,took') return null; if (k === 'now,photo') return 'The photo is the whole bed. Which two parts did it have?'; return (r.says + d.fix) + ' + ' + r.b + ' is ' + (r.says + d.fix + r.b) + '. The line is at ' + r.a + '. One mattress ' + (r.says + d.fix > r.ans ? 'off!' : 'more!'); },
    how: function () { return ['Put back what was taken, on what is left.', { at: 2, say: 'Does the bed reach the old line again?' }]; },
    lesson: function (r) { return ['Left and taken: those two were the whole bed.', { at: 2, say: r.says + ' + ' + r.b + ' = ' + (r.says + r.b) + '. The bed was ' + r.a + '.' }].concat(r.off ? [{ at: 3, say: 'Not the same. One ten ' + (r.off > 0 ? 'off' : 'more') + ': ' + r.ans + ' are left.' }] : [{ at: 2, say: 'The same! So his ' + r.says + ' is true.' }]); },
    steps: function (r, slip) { var out = [{ drag: slip ? 'photo' : 'now', to: 'bed' }, { drag: 'took', to: 'bed' }]; if (!slip && r.off) out.push({ tap: r.off > 0 ? 'off' : 'on' }); return out; },
    check: function (r, d) { return d.at.slice().sort().join() === 'now,took' && r.says + d.fix === r.ans; }, trap: function (r, d) { return d.at.slice().sort().join() === 'photo,took'; }, ready: function (r, d) { return d.at.length === 2; }
  };

  S.shell.add('rhinopea', function (spec) {
    room = ROOM[spec.room] ? spec.room : 'rose'; var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('rhinopea', spec, {
      picks: ['🍰', '🥐', '🧁', '🍕', '🍌', '🍩'], pickKey: 'snacks', pickLabel: 'Her midnight snack', lines: ['Pick her midnight snack!', 'Bounce her! Tap 3 times.'], intro: 'Pick her midnight snack. Then test the bed!', pickY: 106,
      host: '🦏', hostLabel: 'The princess', emoji: '🫛', done: 'The princess sleeps at last!', last: 'Last one. You can do it!', askSize: 4.150, cheerAt: [50, 36],
      read: function (o, nm) { var no = function (t) { fail('rhinopea', nm + ' ' + t); }, r = { kind: o.kind, a: o.a, b: o.b }; if (!KIND[o.kind]) no('needs `kind`: jump or back'); KIND[o.kind].read(r, o, no); return r; },
      like: function (r) { return r.kind + (r.kind === 'jump' ? (r.flat ? 'flat' : r.fix ? 'fix' : '') : r.off ? 'no' : 'yes'); }, height: 123, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var toy = function (k) { var h = [0, 5, 10, 0][k], n = [12, 12, 12, 2][k]; return '<svg viewBox="-24 -40 48 48" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + mats(0, 6, 34, k === 3 ? 2 : 1, 0) + P.at(0, 6 - (k === 3 ? 12.400 : 6.200), 1, pils(0, 0, 34, n)) + rhino(0, 6 - 6.200 - 7.400 - h + (k === 3 ? 1 : 0), 1.300, k === 3 ? 'yay' : k ? 'wow' : 'happy') + '</svg>'; };
        X.play({ html: toy(0), w: 60, h: 60, x: 50, y: 66, label: 'The princess', hand: [58, 72], onTap: function (k, sp) { sp.set({ html: toy(k), w: 60, h: 60 }); sound(k < 3 ? 'pop' : 'toot'); fx.boom(X.stage, 'petal', 50, 80, { n: 8 + k * 8, colors: ['#ffffff', '#ffe3ee'] }); } });
        var V0 = K.view(X, 0, 24, 100, 98, 3, true), sc = X.r.kind === 'jump' ? jump(X) : back(X), draw = sc.draw;
        if (X.r.fix) X.sk.after(80, function () { X.draw(); X.stage.changed(); });
        sc.draw = function () { V0.set(X.step() === 0 ? frame(44) + stack(50, FLOOR - 1.200, 40, 34, 1) + rhino(50, FLOOR - 1.200 - 34 * U, 1.600, 'happy') + pea(12, FLOOR - 1, 4, 'class="k-bob"') : ''); if (X.step() === 2) draw(); }; return sc;
      }
    });
  });

  // the peas she had already, in a row on the carpet
  var peas = function (X) { var s = '', i; for (i = 0; i < (X.memo.peas || 0); i++) s += pea(4.500 + i * 6, FLOOR + 1.500, 2.500); return s; };
  var svg = function (w, h, body) { return '<svg viewBox="0 0 ' + f2(w) + ' ' + f2(h) + '" style="width:100%;height:100%;overflow:visible">' + body + '</svg>'; };

  // ==================================================================== jump
  function jump(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 78, 3), R = K.view(X, 0, 24, 100, 78, 7), Q = K.view(X, 0, 98, 100, 25, 4), BASE = FLOOR - 1.200, W = 36, lift = 0, held = false, vy = 0, going = false, land = 0, out = false, mood = 'happy', BM = Math.floor(r.b / 10), BP = r.b % 10, A0 = Math.floor(r.a / 10);
    var top = function () { return BASE - (d.m * 10 + d.p) * U; }, tidy = function () { out = false; mood = 'happy'; }, both = function () { return d.inM && d.inP; };
    var put = function (what) { return function () { tidy(); if (what === 'm') { if (d.inM) return; d.inM = true; d.m += BM; } else { if (d.inP) return; d.inP = true; d.p += BP; } d.moved = true; sound('chop'); lift = 6; vy = 0; fall(); fx.boom(st, 'petal', 50, top() + 4, { n: 10, colors: ['#ffffff', '#ffe3ee'] }); X.say(X.askFor()); X.draw(); }; };
    st.zone({ id: 'bed', x: 30, y: 30, w: 40, h: 68, look: 'ghost', layout: 'free', label: 'The bed', showLabel: false, onDrop: function (sp) { sp.home(); put(sp.value)(); } });
    // what the maids brought: mattresses left, pillows right
    var mh = Math.max(10, BM * 10 * U + 2), sm = X.g(st.sprite({ id: 'mats', html: svg(26, mh, mats(13, mh - 1, 24, BM, 1)), w: 26, h: mh, x: 14, y: FLOOR - mh / 2 + 0.500, z: 14, drag: true, value: 'm', kind: 'part', label: BM + (BM === 1 ? ' mattress' : ' mattresses'), tap: X.act(put('m')) })), sp = X.g(st.sprite({ id: 'pils', html: svg(26, 10, pils(13, 9.500, 26, BP)), w: 26, h: 10, x: 86, y: FLOOR - 4.500, z: 14, drag: true, value: 'p', kind: 'part', label: BP + (BP === 1 ? ' pillow' : ' pillows'), tap: X.act(put('p')) }));
    // the jump
    var boing = function () {
      tidy(); if (!both()) { sound('no'); X.say('First pull everything onto the bed.'); return; } if (d.p < 10) { sound('pop'); lift = 5; vy = 0; fall(); X.say('Boing! ' + d.p + (d.p === 1 ? ' pillow is' : ' pillows are') + ' not enough. It takes ten.'); return; }
      if (!lift) lift = 9; vy = 0; land = 1; fall();
    };
    var squash = function () { if (!land) return; land = 0; if (d.p < 10) return; d.p -= 10; d.m += 1; d.j += 1; d.moved = true; sound('toot'); fx.shake(st, 1.200); fx.boom(st, 'petal', 50, top() + 6, { n: 40, colors: ['#ffffff', '#ffe3ee', '#fff0c2'], size: 1.200 }); fx.note(st, 76, top() + 6, '10 = 1', '#ffe27a'); st.changed(); };
    var fall = function () { if (fx.calm) { lift = 0; squash(); return; } if (going) return; going = true; var last = 0; window.requestAnimationFrame(function go(t) { if (!st.el.isConnected) { going = false; return; } var dt = last ? Math.min(0.040, (t - last) / 1000) : 0.016; last = t; if (!held) { vy += 150 * dt; lift -= vy * dt; if (lift <= 0) { lift = 0; vy = 0; going = false; if (land) { squash(); X.draw(); } paintR(); return; } } paintR(); window.requestAnimationFrame(go); }); };
    K.hot(X, 'jump', 50, 40, 20, 14, 'Bounce the princess', boing, 9);
    var y0 = 0, area = K.touch(st, { x: 32, y: 25, w: 36, h: 34, z: 9, on: function () { return X.started() && !X.won() && both(); }, tap: function (x, y) { return held || y < top() + 14 ? 'jump' : null; } });
    if (area) { area.addEventListener('pointerdown', function (e) { if (X.won() || !both()) return; y0 = st.toUnits(e.clientX, e.clientY).y; if (y0 < top() + 8) held = true; }); area.addEventListener('pointermove', function (e) { if (!held) return; lift = Math.max(0, Math.min(16, y0 - st.toUnits(e.clientX, e.clientY).y)); mood = lift > 5 ? 'wow' : 'happy'; paintR(); }); ['pointerup', 'pointercancel'].forEach(function (n) { area.addEventListener(n, function () { held = false; mood = 'happy'; fall(); }); }); }
    // two number rolls: up and down
    var roll = function (k, dv, n) { return function () { tidy(); d[k] = (d[k] + dv + n) % n; d.moved = true; sound('tick'); }; }, RX = { a: 45, b: 65 };
    [['a', 'upA', 'dnA', 10], ['b', 'upB', 'dnB', 20]].forEach(function (q) { K.hot(X, q[1], RX[q[0]], 105.500, 17, 9.800, q[0] === 'a' ? 'One ten more' : 'One more', roll(q[0], 1, q[3])); K.hot(X, q[2], RX[q[0]], 116, 17, 9.800, q[0] === 'a' ? 'One ten less' : 'One less', roll(q[0], -1, q[3])); K.touch(st, { x: RX[q[0]] - 8.500, y: 100.600, w: 17, h: 20.400, z: 12, on: function () { return X.started() && !X.won() && both(); }, scrub: { y: [q[2], q[1]] }, per: 4, tap: function (x, y) { return y < 110.700 ? q[1] : q[2]; } }); });

    function paintR() {
      if (X.step() < 2) { R.set(''); return; } var y = top(), v = num(d), won = X.won(), s = '';
      if (out && !won) {
        if (v * U > 66) s += D.path('M66 24q3 7 10 8 4 6 9 1 6 1 9 -9z', '#141c4a') + D.circ(73, 27, 0.500, '#ffffff') + D.circ(90, 26, 0.500, '#ffffff') + D.pic('🌙', 90, 29, 6) + rhino(78, 36, 0.620, 'wow', 'class="k-shake"');
        else if (v < r.ans) s += rhino(80, FLOOR + 1, 0.900, 'wow', 'class="k-shake"') + D.pic(X.pick(), 80, FLOOR - 15, 8) + D.text(88, FLOOR - 21, 'Plop!', 5, INK); else s += rhino(76, FLOOR - v * U + 2, 0.850, 'wow', 'class="k-shake"');
      } else if (won) s += rhino(76, FLOOR + 1, 0.950, 'yay', 'class="k-bob"') + D.pic(X.pick(), 88, FLOOR - 4, 9, 'class="k-bob"'); else s += rhino(50, y - lift, 1, lift > 5 ? 'wow' : mood);
      R.set(s);
    }
    return {
      draw: function () {
        var s = peas(X), help = X.teach >= 1 || X.help || X.won(), y = BASE, v = num(d), lad = out || X.won(), i, own = d.inM ? BM : 0, ten = d.m - A0 - own, hi, q = '';
        s += frame(W); s += mats(50, y, W, A0, 0); y -= A0 * 10 * U; s += mats(50, y, W, own, 1); y -= own * 10 * U; if (ten) { s += '<g class="k-pop">' + mats(50, y, W, ten, 2) + '</g>'; y -= ten * 10 * U; } s += pils(50, y, W, d.p);
        if (!both() && X.teach >= 1) s += tag(14, FLOOR - mh - 4, BM + (BM === 1 ? ' ten' : ' tens'), '#58a8e4') + tag(86, FLOOR - 14, BP + (BP === 1 ? ' one' : ' ones'), '#b394b8');
        if ((X.demo || X.help || X.won() || help && d.p > 9) && both()) { hi = d.m * 10 * U; s += D.path('M29.500 ' + f2(BASE - 0.500) + 'h-2V' + f2(BASE - hi + 0.500) + 'h2', 'none', 'stroke="#fffdf2" stroke-width=".8"') + tag(23, BASE - hi / 2, d.m, '#f7709b', 5.400); if (d.p) { s += D.path('M70.500 ' + f2(y - 0.200) + 'h2V' + f2(y - d.p * U + 0.200) + 'h-2', 'none', 'stroke="#fffdf2" stroke-width=".8"'); if (d.p > 9 && !lad && (X.demo || X.help)) s += D.rect(50 - W / 2, y - 10 * U - 0.300, W, 10 * U + 0.600, 'none', 1, 'stroke="#ffd23f" stroke-width="1" stroke-dasharray="2 1.200" class="k-glow"') + tag(26, y - 5 * U, 'ten!', '#ff9d2e', 4); if (!lad) s += tag(79, y - d.p * U / 2, d.p, d.p > 9 ? '#ff9d2e' : '#b394b8', 5.400); } }
        if (lad && v) { var tall = v * U > 66 ? 74 : v * U; s += D.line(71, FLOOR + 1, 71, FLOOR + 1 - tall, '#8a5a34', 1.300) + D.line(81, FLOOR + 1, 81, FLOOR + 1 - tall, '#8a5a34', 1.300); for (i = 1; i * U * 5 <= tall; i++) s += D.line(71, FLOOR + 1 - i * U * 5, 81, FLOOR + 1 - i * U * 5, '#c98a4a', 0.900); s += tag(85, v * U > 66 ? 60 : Math.max(32, FLOOR - tall - 4), v + ' rungs', '#8a5a34', 4.200); }
        if (X.won()) s += pea(37, BASE - 2.500, 3, 'class="k-bob"') + D.text(10.5, BASE - 9, 'Hihihi!', 4.600, '#3f7a1f');
        V.set(s); paintR();
        // the order for the ladder
        if (!both()) q = D.rect(20, 103, 60, 14, 'rgba(255,253,242,.9)', 3) + K.txt(50, 111.600, 'Everything on the bed!', 4.600, INK);
        else { q = D.rect(13, 100, 74, 21.400, '#fffdf2', 3, 'stroke="#8a5a34" stroke-width=".8"') + K.txt(24.500, 109.500, 'Her', 4.300, INK) + K.txt(24.500, 114.800, 'ladder', 4.300, INK); ['a', 'b'].forEach(function (k) { var x = RX[k]; q += D.rect(x - 8.200, 101, 16.400, 19.400, '#6a4a9c', 2.600) + D.rect(x - 7, 105.700, 14, 10, '#ffffff', 1.600) + D.path('M' + (x - 2.400) + ' 104.400l2.400 -2.200 2.400 2.200zM' + (x - 2.400) + ' 117l2.400 2.200 2.400 -2.200z', '#ffd23f') + K.txt(x, 113.900, d[k], 8.600, INK); }); }
        Q.set(q); if (d.inM) sm.hide(); if (d.inP) sp.hide(); var jy = Math.max(32, top() - 7); if (st.sprites.jump.y !== jy) st.sprites.jump.moveTo(50, jy, { jump: true });
        ['upA', 'dnA', 'upB', 'dnB', 'jump'].forEach(function (k) { if (both() && !X.won()) st.sprites[k].show(); else st.sprites[k].hide(); });
      },
      point: function () { if (!X.help && !X.demo && !X.teach) return null; if (!d.inM) return [16, FLOOR - 4]; if (!d.inP) return [88, FLOOR]; if (!X.help && !X.demo) return null; if (d.p > 9) return [54, top() - 4]; if (d.a !== r.t + 1) return [RX.a + 3, d.a > r.t + 1 ? 119 : 108]; if (d.b !== r.u % 10) return [RX.b + 3, d.b > r.u % 10 ? 119 : 108]; return null; },
      miss: function () { var v = num(d); out = true; X.say(v * U > 66 ? v + ' rungs? Hello, moon!' : v < r.ans ? 'Only ' + v + ' rungs. Plop, into the cake!' : v + ' rungs? She climbs past the end!'); if (v * U > 66) { fx.shake(st, 1.500); fx.boom(st, 'smoke', 78, 32, { n: 20 }); } else fx.boom(st, 'dust', 80, FLOOR, { n: 16 }); sound('toot'); X.later(6000, function () { tidy(); X.say(X.askFor()); }); },
      win: function () { tidy(); if (!X.demo) X.memo.peas = (X.memo.peas || 0) + 1; X.say(['Down she goes! But who giggles there?', 'Snack time! The pea is still in the bed.', 'So high, and she still feels it!'][X.index % 3]); fx.boom(st, 'star', 76, 60, { n: 22 }); X.sk.after(350, function () { sound('ding'); fx.boom(st, 'petal', 50, top(), { n: 24, colors: ['#ffffff', '#ffe3ee'] }); }); if (X.solo) fx.finale(X, ['#ffd23f', '#ff8fb1', '#8fd14f', '#7fc4f2']); }
    };
  }

  // ==================================================================== back: does it fit together again?
  function back(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 78, 3), Q = K.view(X, 0, 98, 100, 25, 4), BASE = FLOOR - 1.200, W = 34, out = false, mood = 'happy', sprites = {};
    var tidy = function () { out = false; mood = 'happy'; }, size = function (k) { return k === 'took' ? r.b : k === 'photo' ? r.a : r.says + d.fix; }, high = function () { return d.at.reduce(function (n, k) { return n + size(k); }, 0); }, line = BASE - r.a * U;
    var put = function (k) { return function () { tidy(); if (d.at.indexOf(k) >= 0) return; if (d.at.length > 1) { sound('no'); X.say('Two parts are enough. Send them back with ↩.'); return; } d.at = d.at.concat([k]); d.moved = true; sound('chop'); fx.boom(st, 'petal', 50, Math.max(34, BASE - high() * U), { n: 14, colors: ['#ffffff', '#ffe3ee'] }); if (high() > r.a) fx.shake(st, 0.700); X.say(X.askFor()); X.draw(); }; };
    st.zone({ id: 'bed', x: 32, y: 28, w: 36, h: 70, look: 'ghost', layout: 'free', label: 'The bed', showLabel: false, onDrop: function (sp) { sp.home(); put(sp.value)(); } });
    var part = function (id, x, y, w, h, html, label) { sprites[id] = X.g(st.sprite({ id: id, html: html, w: w, h: h, x: x, y: y, z: 14, drag: true, value: id, kind: 'part', label: label, tap: X.act(put(id)) })); };
    var hT = Math.max(12, r.b * U + 2), hN = Math.max(12, r.says * U + 2);
    part('took', 14, FLOOR - hT / 2 + 0.500, 25, hT, svg(25, hT, stack(12.500, hT - 1, 22, r.b, 3)), r.b + ' high, taken away'); part('now', 86, FLOOR - hN / 2 + 0.500, 25, hN, svg(25, hN, stack(12.500, hN - 1, 22, r.says, 0)), r.says + ' high, left now');
    part('photo', 86, 39.500, 22, 23, svg(22, 23, D.rect(1, 0.500, 20, 22, '#fffdf2', 1, 'stroke="#c98a17" stroke-width="1"') + D.rect(3, 2.500, 16, 14, '#efdcb4') + mats(11, 16.300, 9, 2, 0, true) + P.at(11, 4.400, 0.250, rhino(0, 0, 1, 'happy')) + K.txt(11, 21.300, r.a, 4.600, INK)), 'A photo of the whole bed, ' + r.a + ' high');
    X.key('undo', '↩', 8.500, 13, false, 'Clear the bed', function () { tidy(); if (!d.at.length) { sound('no'); return; } d.at = []; d.fix = 0; d.moved = false; sound('tick'); }, 5, 111, 13);
    var fix = function (v) { return function () { tidy(); if (d.at.indexOf('now') < 0) { sound('no'); X.say(d.at.length ? 'Bodo\'s part is not on the bed.' : 'First put two parts on the bed.'); return; } if (Math.abs(d.fix + v) > 10 || r.says + d.fix + v < 1) { sound('no'); X.say('One mattress is enough.'); return; } d.fix += v; d.moved = true; sound(v > 0 ? 'chop' : 'pop'); fx.boom(st, 'petal', 50, Math.max(34, BASE - high() * U), { n: 10, colors: ['#ffffff', '#ffe3ee'] }); if (v < 0) fx.fly(st, '', [50, BASE - high() * U], [112, 60], { html: svg(20, 8, mats(10, 7, 18, 1, 0)), size: 20, ms: 560, high: 12 }); }; };
    var KO = X.key('off', '− 10', 71, 18, false, 'Take one mattress off', fix(-10), 5, 111, 13); var KP = X.key('on', '+ 10', 90.500, 18, false, 'Put one mattress on', fix(10), 5, 111, 13);
    return {
      draw: function () {
        var s = peas(X), y = BASE, h = high(), show = X.won() || out, help = X.demo || X.help || X.won(), two = d.at.length === 2, q, t = BASE - h * U, roof = t < 38;
        s += frame(W) + bodo(14, 58, 0.900, X.won() && !r.off ? 'class="k-bob"' : '') + (X.won() && r.off ? D.oval(10.800, 47.800, 1.200, 0.800, '#ff6f91') + D.oval(17.200, 47.800, 1.200, 0.800, '#ff6f91') : '');
        s += D.path('M25 26.500h1q3 0 3 3v4q0 3 -3 3h-20q-3 0 -3 -3v-4q0 -3 3 -3z', '#fffdf2', 'stroke="' + INK + '" stroke-width=".4"') + D.path('M12 36.400l2 3 2 -3z', '#fffdf2') + K.txt(16, 33.300, r.says + d.fix + ' left!', 5, d.fix ? '#c8501a' : INK);
        d.at.forEach(function (k) { var n = size(k), hh = n * U; if (k === 'photo') s += D.rect(50 - W / 2 - 1, y - hh, W + 2, hh, '#fffdf2', 1, 'stroke="#c98a17" stroke-width=".8"') + stack(50, y - 0.300, W - 5, n, 0, true); else s += stack(50, y, W, n, k === 'took' ? 3 : 0); s += tag(50, y - hh / 2, n, k === 'photo' ? '#c98a17' : k === 'took' ? '#7ba845' : '#f7709b', 5.400); y -= hh; });
        // how high the bed was
        s += D.line(27, line, 73, line, '#ffd23f', 0.900, 'stroke-dasharray="2 1.500"') + (X.won() ? D.circ(28, line, 4.200, '#ffd23f', 'class="k-glow" opacity=".5"') : '') + tag(28, line, r.a, '#ffb300', 5);
        s += rhino(50, roof ? 40 : t, roof ? 0.850 : 0.950, X.won() ? 'sleep' : out || roof ? 'wow' : mood, out ? 'class="k-shake"' : ''); if (roof) s += D.rect(28, 24.500, 44, 2.600, '#8a5a34', 0.600) + D.text(68, 33, 'Bonk!', 5.600, '#c8501a');
        if (X.won()) for (var i = 0; i < 3; i++) s += D.text(60 + i * 4, t - 14 - i * 3, 'z', 4 + i, '#ffffff', 'middle', '#6a4a9c'); if (X.won()) s += pea(38, BASE - 2.500, 3, 'class="k-bob"');
        if (d.at.indexOf('took') < 0) s += tag(14, FLOOR - hT - 3.600, r.b + ' taken', '#7ba845', 4); if (d.at.indexOf('now') < 0) s += tag(86, FLOOR - hN - 3.600, r.says + ' left?', '#f7709b', 4);
        V.set(s);
        q = D.rect(17, 104, 43, 14.500, '#fffdf2', 2.600, 'stroke="#8a5a34" stroke-width=".7"') + (d.at.length ? K.txt(38.500, 113.300, d.at.map(size).join(' + ') + (two ? ' = ' + (help || show ? h : '?') : ' + ?'), 5.800, INK) : K.txt(38.500, 113, r.a + ' − ' + r.b + ' = ' + r.says + '?', 5.400, '#7a6a92')) + (two && d.at.indexOf('now') >= 0 && !X.won() ? K.txt(81, 103, 'one mattress', 3.600, '#ffffff') : ''); Q.set(q); [KO, KP].forEach(function (k) { if (two && d.at.indexOf('now') >= 0 && !X.won()) k.show(); else k.hide(); });
        ['took', 'now', 'photo'].forEach(function (k) { if (d.at.indexOf(k) >= 0 || X.won()) sprites[k].hide(); else sprites[k].show(); });
      },
      point: function () { if (!X.help && !X.demo) return X.teach && !d.at.length ? [16, FLOOR - 4] : null; if (d.at.indexOf('photo') >= 0) return [12, 117]; if (d.at.indexOf('now') < 0) return [88, FLOOR - 4]; if (d.at.indexOf('took') < 0) return [16, FLOOR - 4]; return r.says + d.fix > r.ans ? [74, 117] : r.says + d.fix < r.ans ? [94, 117] : null; },
      miss: function () { var h = high(); out = true; mood = 'wow'; X.say(h > r.a ? (d.at.indexOf('photo') >= 0 ? h + ' high? It never was that high!' : h + ' high. That is over the old line!') : 'Only ' + h + '. The old line is up there!'); fx.shake(st, 1.200); sound('toot'); fx.boom(st, 'petal', 50, 40, { n: 26, colors: ['#ffffff', '#ffe3ee'] }); X.later(6000, function () { tidy(); if (d.at.indexOf('photo') >= 0) { d.at = []; d.fix = 0; } X.say(X.askFor()); }); },
      win: function () { tidy(); if (!X.demo) X.memo.peas = (X.memo.peas || 0) + 1; X.say(r.off ? ['Bodo blushes. He forgot a ten!', 'Oops, says Bodo. Thank you!', 'Now it fits. Good night!'][X.index % 3] : 'It fits to the line. Bodo was right!'); fx.boom(st, 'star', 50, line, { n: 26 }); X.sk.after(350, function () { sound('ding'); }); if (X.solo) fx.finale(X, ['#ffd23f', '#ff8fb1', '#8fd14f', '#7fc4f2']); }
    };
  }
})();
