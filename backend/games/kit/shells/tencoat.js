/* Sidekick game shell: tencoat. Ten in a Coat: Cafe Giraffe serves tall guests only. So ten meerkats climb on each other's shoulders, put on one long coat,
   and are ONE tall guest. It sits on core.js, look.js, pieces.js. Ten ones are one ten, and you can see it happen.
     kind: 'coat', n: 23                    23 meerkats on the street. Sweep them into the coats (a coat closes by itself at ten), then set the table: a big cake for every
                                            full coat, a cupcake for every little one. 2 and 3. The trap (ten cakes for each coat, 20 and 3) makes itself. n from 10 to 34
     kind: 'coat', n: 25, coats: 1          one coat is full already, 15 meerkats still run around
     kind: 'lift', n: 15                    the lift goes with exactly 15 guests. One tall guest, a ten, is in. Lure the little ones in with a cupcake (5). The trap, 15 more, makes itself.
     kind: 'lift', n: 12, have: 6           6 little ones are in already: lure some in or out. n from 10 to 19, have up to 9
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), place ('street' | 'lift'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2a3f', PLACE = 'street', heads = 0;
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  var some = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); };

  // ---- a meerkat. Stands on (x, y), 10 tall at size 1. Quick to draw: there can be thirty of them
  var face = function (y, mood) { return D.circ(-2.300, y - 1.900, 0.9, '#8a5a38') + D.circ(2.300, y - 1.900, 0.9, '#8a5a38') + D.oval(0, y, 2.900, 2.600, '#e2ab70') + D.oval(-1.200, y - 0.3, 0.95, 1.050, '#6b4630') + D.oval(1.200, y - 0.3, 0.95, 1.050, '#6b4630') + (mood === 'yay' ? D.path('M-1.700 ' + (y - 0.2) + 'q.5 -.8 1 0M.7 ' + (y - 0.2) + 'q.5 -.8 1 0', 'none', 'stroke="#ffffff" stroke-width=".4"') : D.circ(-1.100, y - 0.35, mood === 'wow' ? 0.75 : 0.5, '#ffffff') + D.circ(1.100, y - 0.35, mood === 'wow' ? 0.75 : 0.5, '#ffffff') + D.circ(-1.050, y - 0.3, 0.27, INK) + D.circ(1.150, y - 0.3, 0.27, INK)) + D.oval(0, y + 1, 1.200, 0.8, '#fbe3c0') + D.oval(0, y + 0.55, 0.5, 0.38, INK) + (mood === 'wow' ? D.oval(0, y + 1.700, 0.5, 0.6, '#7a2b3c') : ''); };
  var kat = function (x, y, s, mood, o) { o = o || {}; return P.at(x, y, s, '<g ' + (o.more || '') + '><g ' + (o.turn ? 'transform="rotate(' + o.turn + ' 0 -4)"' : '') + '>' + D.path('M1.500 -1q3.500 .4 3.500 -2.500', 'none', 'stroke="#c98d55" stroke-width=".8"') + D.path('M-2 0q-.9 -5 .6 -6.500h2.800q1.500 1.500 .6 6.500z', '#d79c62') + D.oval(0, -2.600, 1.200, 2.300, '#fbe3c0') + D.path(o.up ? 'M-1.700 -5.200l-2.200 -2.300M1.700 -5.200l2.200 -2.300' : 'M-1.700 -5q-1.200 1.200 -.5 2.400M1.700 -5q1.200 1.200 .5 2.400', 'none', 'stroke="#c98d55" stroke-width=".9"') + face(-7.500, mood) + '</g></g>'); };
  // the coat with m meerkats in it, on (x, y). At ten it closes, and there stands ONE tall guest, 46 tall
  var coat = function (x, y, m, o) {
    o = o || {}; var g = P.grad(['#d9b27c', '#c4935a', '#a87844']), t = g.def, i, h = m * 3.900; t += D.oval(0, 0, m >= 10 ? 9 : 10, 1.500, 'rgba(40,20,60,.28)');
    if (m >= 10) {
      t += D.oval(-3, -0.6, 2.300, 1.100, '#d79c62') + D.oval(3, -0.6, 2.300, 1.100, '#d79c62') + D.path('M-5 -37.500q-5 1.500 -5.500 16l1.500 4.500h2.500l1.500 -14zM5 -37.500q5 1.500 5.500 16l-1.500 4.500h-2.500l-1.500 -14z', '#b5834c') + D.oval(-7.700, -16.500, 1.500, 1.400, '#e2ab70') + D.oval(7.700, -16.500, 1.500, 1.400, '#e2ab70');
      t += D.path('M-5 -38q-3 6 -2.800 18l-1.700 18.600q9.500 1.800 19 0l-1.700 -18.600q.2 -12 -2.800 -18z', g.url, 'stroke="#8d6136" stroke-width=".4"') + D.path('M0 -38v36.500', 'none', 'stroke="#8d6136" stroke-width=".4"') + D.path('M-4.500 -38.500l4.500 8 4.500 -8 1.500 1.500 -3.500 8.500 -2.500 -2 -2.500 2 -3.500 -8.500z', '#c99f68', 'stroke="#8d6136" stroke-width=".3"') + D.rect(-7.900, -20, 15.800, 2.400, '#7a5230', 0.6) + D.rect(-1.500, -20.500, 3, 3.400, '#ffd76a', 0.5);
      for (i = 0; i < 4; i++) t += D.circ(-2.600, [-26, -23, -13, -8][i], 0.6, '#5f3f24') + D.circ(2.600, [-26, -23, -13, -8][i], 0.6, '#5f3f24');
      t += D.oval(0, -10.600, 1.900, 1.100, INK) + D.circ(-0.7, -10.700, 0.5, '#ffffff') + D.circ(0.7, -10.700, 0.5, '#ffffff');   // somebody looks out between the buttons
      t += P.at(0, -41.500, 1.350, face(0, o.mood)) + D.path('M0 -39.600q-3.500 -1.500 -5 1.200 3 1 5 -.4 2 1.400 5 .4 -1.500 -2.700 -5 -1.200z', '#5f3f24') + D.pic(o.hat || '🎩', 0, -47, 8);
      if (o.see) { t += D.rect(-6.600, -37, 13.200, 35.500, 'rgba(255,250,235,.94)', 2, 'stroke="#ffd76a" stroke-width=".7"'); for (i = 0; i < 10; i++) t += P.at(i % 2 ? 3 : -3, -3 - Math.floor(i / 2) * 7, 0.78, face(0, '')); }
    } else if (m) {
      t += D.path('M-4 ' + (-h - 1) + 'Q' + (-7 - (10 - m) * 0.3) + ' ' + (-h * 0.5) + ' ' + (-9 - (10 - m) * 0.25) + ' 0H-2V' + -h + 'zM4 ' + (-h - 1) + 'Q' + (7 + (10 - m) * 0.3) + ' ' + (-h * 0.5) + ' ' + (9 + (10 - m) * 0.25) + ' 0H2V' + -h + 'z', g.url, 'stroke="#8d6136" stroke-width=".4"');
      for (i = 0; i < m; i++) t += D.oval(0, -1.700 - i * 3.900, 2.400, 2.300, '#d79c62') + P.at(0, -2.600 - i * 3.900, 0.86, face(0, i % 3 === 1 ? 'yay' : ''));
      t += D.pic(o.hat || '🎩', 0, -h - 4.400, 7);
    } else t += D.line(0, 0, 0, -40, '#7a5230', 1.200) + D.line(-3.500, -38, 3.500, -38, '#7a5230', 1) + '<g opacity=".72">' + D.path('M-3.500 -37.500q-3.500 3 -4 14l-1 15q8.500 2 17 0l-1 -15q-.5 -11 -4 -14z', g.url, 'stroke="#8d6136" stroke-width=".4"') + D.path('M0 -36v28', 'none', 'stroke="#8d6136" stroke-width=".4"') + D.rect(-5.500, -22, 11, 1.800, '#7a5230', 0.5) + '</g>' + D.pic(o.hat || '🎩', 0, -41, 7);
    return P.at(x, y, o.s || 1, t, o.more);
  };
  // the waiter of Cafe Giraffe. His feet are far below: (x, y) is where his vest ends
  var giraffe = function (x, y, s, mood) { var t = D.path('M-6 0q-1 -10 2.500 -12l.5 -22h6l.5 22q3.500 2 2.500 12z', '#ffcf6b'), spots = [[-1, -30, 1.300], [1.800, -26, 1.400], [-0.8, -21, 1.500], [1.700, -16.500, 1.300]]; spots.forEach(function (q) { t += D.oval(q[0], q[1], q[2], q[2] * 0.85, '#d08a35'); });
    t += D.path('M-6.500 0q-1 -9 2 -12l4.500 5 4.500 -5q3 3 2 12z', '#2f3b66') + D.path('M-3 -12.500l3 2 3 -2v4l-3 -2 -3 2z', '#ff5d73') + D.oval(-5.500, -36.500, 2.600, 1.300, '#ffcf6b', 'transform="rotate(20 -5.500 -36.500)"') + D.oval(5.500, -36.500, 2.600, 1.300, '#ffcf6b', 'transform="rotate(-20 5.500 -36.500)"') + D.line(-1.800, -39.500, -2.300, -43.500, '#e2a844', 1.100) + D.line(1.800, -39.500, 2.300, -43.500, '#e2a844', 1.100) + D.circ(-2.300, -44, 1.100, '#7a5230') + D.circ(2.300, -44, 1.100, '#7a5230');
    t += D.oval(0, -36, 4.400, 4.600, '#ffcf6b') + D.oval(0, -31.500, 3.600, 3, '#fff0cc') + D.circ(-1.100, -31.800, 0.4, INK) + D.circ(1.100, -31.800, 0.4, INK) + [-2.100, 2.100].map(function (e) { return mood === 'yay' ? D.path('M' + (e - 1.200) + ' -36.500q1.200 -1.700 2.400 0', 'none', 'stroke="' + INK + '" stroke-width=".7"') : D.circ(e, -36.800, mood === 'wow' ? 1.700 : 1.350, '#ffffff') + D.circ(e - (mood === 'wow' ? 0 : 0.4), -36.600, 0.7, INK); }).join('');
    return P.at(x, y, s, t + (mood === 'wow' ? D.oval(0, -30, 1, 1.200, '#7a2b3c') : D.path('M-1.700 -30.300q1.700 ' + (mood === 'yay' ? 2 : 0.9) + ' 3.400 0', 'none', 'stroke="' + INK + '" stroke-width=".5"'))); };

  K.look('tencoat', { world: 'none|none|0||pluck|0', host: '🦒', fx: 'press', face: function (mood) { var id = 'tcf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#ffd9b8"/><g clip-path="url(#' + id + ')">' + giraffe(50, 176, 3.500, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm') + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, s, i, g, w;
    if (PLACE === 'lift') {
      g = P.grad(['#ffd9b8', '#ffc39b']); s = g.def + D.rect(0, 0, 100, T, g.url); for (i = 0; i < 13; i++) for (w = 0; w < 9; w++) s += D.path('M' + (w * 12.500 + (i % 2) * 6) + ' ' + (i * 13) + 'l3 4 -3 4 -3 -4z', '#ffffff', 'opacity=".2"');
      return s + D.rect(0, t + 88, 100, T, '#c05b6f') + D.rect(0, t + 87, 100, 2, '#ffe9d2') + D.path('M0 ' + (t + 96) + 'h100M0 ' + (t + 108) + 'h100', 'none', 'stroke="#a8485c" stroke-width="1.200"') + D.pic('🪴', 8, t + 81, 13);
    }
    g = P.grad(['#5b4b9a', '#b26fa8', '#ff9f8c', '#ffd0a0']); w = P.grad(['#c9b7dc', '#a894c4']); s = g.def + w.def + D.rect(0, 0, 100, T, g.url) + P.moon(14, 11, 5); for (i = 0; i < 22; i++) s += D.circ((i * 41 + 7) % 100, (i * 13 + (i % 3) * 5) % 31, 0.35, '#ffffff', 'opacity=".8"');
    for (i = 0; i < 6; i++) s += P.tower(8 + i * 14, t + 62, 11, 26 + (i * 11) % 18, ['#7a5fa8', '#6a5199', '#8a6bb5'][i % 3], true, i + 3);
    // the cafe with its striped awning, and the street
    s += D.rect(73, t + 8, 30, 72, '#2f8f8b') + D.rect(75.500, t + 26, 24, 54, '#1f6b6e', 1) + D.rect(77, t + 28, 21, 50, '#ffe2a0', 0.8) + D.rect(71, t + 3, 32, 7, '#fff3e2', 1.200) + K.txt(87, t + 8, 'Cafe Giraffe', 4, '#2f6b6e'); for (i = 0; i < 6; i++) s += D.path('M' + (72 + i * 5) + ' ' + (t + 12) + 'h5v7q-2.500 3 -5 0z', i % 2 ? '#fff3e2' : '#ff6b6b');
    s += D.rect(0, t + 76, 100, 5, '#e6d8ea') + D.rect(0, t + 80, 100, T, w.url); for (i = 0; i < 9; i++) s += D.line(i * 14 - 4, t + 81, i * 16 - 12, T, '#9a85b8', 0.5, 'opacity=".6"');
    return s + D.line(0, t + 81, 100, t + 81, '#8d78ad', 0.6) + P.lamp(3, t + 78, 1.900, true);
  } });

  var KIND = {
    // ------------------------------------------------------------------ ten of them make ONE tall guest. How many big cakes, how many cupcakes?
    coat: {
      read: function (o, no) { var full = o.coats || 0; if (!int(o.n, 10, 34) || !int(full, 0, 2)) no('needs `n` (10 to 34) and `coats` (0 to 2 that are full already)'); if (full && o.n - full * 10 < 10) no('leaves at least ten meerkats on the street'); var a = Math.floor(o.n / 10), b = o.n % 10; if (a === b) no('needs a different number of tens and ones'); return { n: o.n, tens: a, ones: b, full: full, out: o.n - full * 10, sort: full ? 'packed' : b ? 'mix' : 'round' }; },
      data: function (r) { return { k: r.full * 10, t: 0, o: 0, log: [] }; }, height: 122, action: 'Dinner time!',
      say: function () { return 'Sweep the meerkats into the coats. Then set the table!'; },
      ask: function (r, G, d) { return r.full ? 'One full coat, and ' + r.out + ' meerkats on the street. Sweep them up!' : r.n + ' meerkats want cake. Sweep them into the coats!'; },
      win: function (r) { return r.n + ' ones are ' + some(r.tens, 'ten') + (r.ones ? ' and ' + some(r.ones, 'one') : '') + '.'; },
      why: function (r) { return 'Ten in a coat are 1 tall guest. ' + (r.tens === 1 ? 'That is 1 ten, so 1 big cake.' : 'That is ' + r.tens + ' tens, so ' + r.tens + ' big cakes.'); },
      tell: function (r, d) { return KIND.coat.trap(r, d) ? null : d.t !== r.tens ? 'One big cake for each full coat. Count the coats!' : 'One cupcake for each little one. Count them again!'; },
      how: function (r) { return ['Sweep the meerkats. Ten climb into one coat.', { at: r.out, say: 'Now one big cake for each full coat.' }]; },
      lesson: function (r) { return ['Ten meerkats fill one coat. Ten ones make 1 ten.', { at: r.out, say: some(r.tens, 'full coat') + ', so ' + some(r.tens, 'big cake') + '. Not ten!' }, { at: r.out + r.tens, say: (r.ones ? some(r.ones, 'little one') + ' left. ' : 'Nobody is left. ') + r.n + ' is ' + some(r.tens, 'ten') + ' and ' + r.ones + '.' }]; },
      steps: function (r, slip) { var out = [], add = function (id, n) { for (; n > 0; n -= 10) out.push({ tap: id, times: Math.min(10, n) }); }; add('pack', r.out); add('cake', slip ? r.tens * 10 : r.tens); if (r.ones) out.push({ tap: 'cup', times: r.ones }); return out; },
      check: function (r, d) { return d.k === r.n && d.t === r.tens && d.o === r.ones; }, trap: function (r, d) { return d.k === r.n && d.t === r.tens * 10 && d.o === r.ones; }, ready: function (r, d) { return d.k === r.n && d.t + d.o > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, racks = r.tens + (r.ones ? 1 : 0), CX = racks > 3 ? [10, 27, 44, 61] : racks === 3 ? [12, 34, 56] : racks === 2 ? [20, 47] : [34], BY = 79, box = [3, 82, 94, 24], mood = 'calm', out = false, go = 0, fall = 0, stop = null, last = -1, hat = function () { return X.pick(); };
        var top = function (i) { var c = Math.floor(i / 10), h = i % 10; return [CX[c], BY - 3 - h * 3.900]; }, all = function () { return d.k === r.n; }, back = function () { out = false; fall = 0; mood = 'calm'; if (stop) stop(); };
        K.hot(X, 'pack', 50, 90, 9.600, 9.600, 'A meerkat', function () {
          if (all()) { sound('no'); return; } var i = d.k; d.k += 1; d.moved = true; last = i; sound(i % 10 === 9 ? 'ding' : 'pop'); fx.fly(st, '', F.at || [50, 90], top(i), { html: '<svg viewBox="-5 -11 10 12" style="width:100%;height:100%">' + kat(0, 0, 1, 'yay', { up: true }) + '</svg>', size: 9, ms: 340, high: 9 });
          if (X.teach >= 1 || X.help) fx.note(st, top(i)[0] + 9, top(i)[1], i % 10 + 1, '#ffffff'); if (i % 10 === 9) { fx.boom(st, 'star', top(i)[0], 45, { n: 14 }); fx.punch(st, top(i)[0], 55, 1.030); X.say('Ten! They button up. Now they are 1 tall guest.'); }
          if (all()) X.sk.after(500, function () { if (!X.won()) X.say('Set the table! Big cakes for tall guests, cupcakes for little ones.'); });
        });
        var F = K.flock(X, 'pack', box, 34, { on: function () { return !all(); }, r: 6 });
        var plate = function (f, id, x, e, t, cap) { X.key(id, e, x, 27, true, 'One more ' + t, function () { if (!all()) { sound('no'); X.say('First everybody into the coats!'); return; } if (d[f] >= cap) { sound('no'); X.say('The table is full!'); return; } if (out) back(); d[f] += 1; d.log.push(f); sound('pop'); fx.boom(st, 'petal', x, 100, { n: 5, colors: ['#ffffff', '#ffd1dc'] }); if (X.teach >= 1 || X.help) fx.note(st, x, 96, d[f], '#ff5d73'); }, 7, 114, 12.500); K.touch(st, { x: x - 13.500, y: 107.750, w: 27, h: 12.500, z: 14, on: function () { return X.started() && !X.won() && all(); }, tap: id, up: id, down: id, left: id, right: id }); };   // a cake may be pulled up to the table as well
        plate('t', 'cake', 18, '🎂 +', 'big cake', 30); plate('o', 'cup', 50, '🧁 +', 'cupcake', 20);
        X.key('undo', '↩', 82, 20, false, 'Take the last cake back', function () { var q = d.log.pop(); if (!q) { sound('no'); return; } if (out) back(); d[q] -= 1; sound('tick'); }, 6, 114, 12.500);
        // the cakes on the long table
        var table = function () { var s = D.rect(2, 97.500, 96, 3.500, '#fffaf2', 1.200) + D.path('M2 100h96v5q-4 3 -8 0t-8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0 -8 0z', '#ffd9e2'), i, gap = Math.min(10.500, 58 / Math.max(1, d.t)), g2 = Math.min(6.600, 30 / Math.max(1, d.o)); for (i = 0; i < d.t; i++) s += D.pic('🎂', 8.500 + i * gap, 92.200 - (d.t > 6 && i % 2 ? 5 : 0), 11); for (i = 0; i < d.o; i++) s += D.pic('🧁', 94 - i * g2, 94.200 - (d.o > 5 && i % 2 ? 4 : 0), 7); if (!d.t && !d.o) s += K.txt(50, 94.500, 'Who gets what?', 4.600, '#fffaf2'); return s; };
        var paint = function () {
          var s = '', i, m, cnt = X.help || X.demo || X.won(), dx = go * 60, busy = !all();
          s += giraffe(88, 80, 0.98, mood);
          for (i = 0; i < racks; i++) { m = Math.max(0, Math.min(10, d.k - i * 10)); if (fall && i === 0 && m === 10) { s += coat(CX[0], BY, 0, { hat: hat() }); continue; } s += '<g opacity="' + (go > 0.75 ? (1 - go) * 4 : 1) + '" transform="translate(' + (go ? (88 - CX[i]) * go : 0) + ' ' + (go ? -Math.abs(Math.sin(go * 16 + i)) * 2 : 0) + ')">' + coat(CX[i], BY, m, { hat: hat(), mood: mood, see: (X.help && !X.won() && m === 10) }) + '</g>'; if (all() && cnt && !go) s += P.plank(CX[i], 83, m === 10 ? 15 : 17, 5.200, m === 10 ? '1 ten' : some(m, 'one'), 3.500); }
          if (fall) for (i = 0; i < 10; i++) s += kat(CX[0] - 14 + (i % 5) * 7 + (i > 4 ? 3 : 0), 82 + Math.floor(i / 5) * 6 - (1 - fall) * (40 - i * 3), 0.85, 'wow', { turn: (i * 47) % 90 - 45 });
          if (busy) { F.sync(r.n - d.k); F.list().forEach(function (a) { s += '<g class="k-bob" style="animation-delay:-' + (a[2] * 0.37).toFixed(2) + 's">' + kat(a[0], a[1] + 4.500, 0.92, a[2] % 4 === 1 ? 'yay' : '', { up: a[2] % 3 === 0 }) + '</g>'; }); } else s += table();
          V.set(s);
        };
        // only when everybody is in a coat do the cakes come out
        var shown = null, keys = function () { var on = all(); if (on === shown) return; shown = on; ['cake', 'cup', 'undo'].forEach(function (id) { var q = st.sprites[id]; if (q && X.step() === 2) { q.el.style.opacity = on ? 1 : 0.35; } }); if (X.step() !== 2) shown = null; };
        return { draw: function () { paint(); keys(); },
          point: function () { if (!(X.help || X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (!all()) { var a = F.list()[0]; return a ? [a[0] + 2, a[1] + 4] : null; } if (!X.help && !X.demo) return null; return d.t < r.tens ? [22, 118] : d.t > r.tens || d.o > r.ones ? [85, 118] : d.o < r.ones ? [54, 118] : null; },
          miss: function () {
            var many = d.t > r.tens; out = true; mood = 'wow'; if (many) { X.say(d.t + ' big cakes for ' + some(r.tens, 'tall guest') + '? Splat! They all tumble out.'); fx.shake(st, 1.200); for (var i = 0; i < 6; i++) (function (i) { X.sk.after(i * 80, function () { fx.fly(st, '🎂', [10 + i * 9, 92], [CX[0], 50], { size: 10, ms: 420, high: 16, spin: 1 }); }); })(i); X.sk.after(620, function () { if (X.won() || !out) return; d.t = d.o = 0; d.log = []; X.draw(); st.changed(); fx.boom(st, 'petal', CX[0], 50, { n: 40, colors: ['#ffffff', '#ffe3ea', '#ffd1dc'] }); if (stop) stop(); stop = tween(X, 600, function (k) { fall = Math.max(0.01, k * k); paint(); }); }); }
            else if (d.t < r.tens) X.say(d.t ? 'A tall guest got no cake. His tummy growls. All ten of them!' : 'No big cake? The tall guest looks so sad!'); else X.say(d.o > r.ones ? 'Too many cupcakes! The giraffe has to eat them.' : 'A little one got no cupcake. Sniff!'); X.later(5800, function () { back(); X.say(r.ones ? 'A big cake for a coat, a cupcake for a little one.' : 'A big cake for each full coat.'); });
          },
          win: function () { mood = 'yay'; back(); mood = 'yay'; X.say(r.tens === 1 ? 'One tall guest, please come in!' : r.tens + ' tall guests, please come in!'); X.sk.after(900, function () { tween(X, 1600, function (k) { go = k; paint(); }, function () { fx.boom(st, 'confetti', 86, 50, { n: 40 }); }); }); fx.boom(st, 'star', 40, 50, { n: 16 }); } };
      }
    },
    // ------------------------------------------------------------------ the lift goes with exactly n guests, and ten of them are in the coat
    lift: {
      read: function (o, no) { var have = o.have || 0; if (!int(o.n, 10, 19) || !int(have, 0, 9) || have === o.n - 10) no('needs `n` (10 to 19) and `have` (0 to 9) that is not n less ten'); if (o.n === 10 && !have) no('needs `have` when n is 10'); return { n: o.n, ones: o.n - 10, have: have, sort: have > o.n - 10 ? 'out' : have ? 'have' : 'plain' }; },
      data: function (r) { return { k: r.have }; }, height: 121, action: 'Going up!',
      say: function (r) { return r.have ? 'Pull the cupcake. Little ones follow it in, or out again.' : 'Pull the cupcake to the right. Little ones follow it in.'; },
      ask: function (r) { return 'The lift needs ' + r.n + ' meerkats. Ten are in the coat. How many little ones?'; },
      win: function (r) { return r.n + ' is 1 ten and ' + some(r.ones, 'one') + '.'; },
      why: function (r) { return 'Ten are in the coat already. ' + r.n + ' is ten and ' + r.ones + ' more.'; },
      tell: function (r, d) { return d.k === r.n ? null : d.k > r.ones ? 'Too many! Ten are in the coat already.' : 'Not enough yet. Start at ten and count on.'; },
      how: function () { return ['The tall guest is ten meerkats in a coat.', { at: 1, say: 'Pull the cupcake and count on from ten.' }]; },
      lesson: function (r) { return ['Look into the coat: ten are in there. That is 1 ten.', r.have > r.ones ? { at: 1, say: 'Count on from ten. Some have to go out.' } : { at: 1, say: 'Count on from ten: 11, 12 ...' }, { at: Math.abs(r.ones - r.have), say: r.n + ' is ten and ' + r.ones + '. Stop!' }]; },
      steps: function (r, slip) { var to = slip ? r.n : r.ones; return to >= r.have ? [{ tap: 'in', times: to - r.have }] : [{ tap: 'out', times: r.have - to }]; },
      check: function (r, d) { return d.k === r.ones; }, trap: function (r, d) { return d.k === r.n; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, dy = 0, mood = 'calm', out = false, stop = null, cap = 20, last = -1, px = function (k) { return 24 + k * 3.550; }, seat = function (i) { return [54 + (i % 5) * 9, 82.500 - Math.floor(i / 5) * 12]; };
        var back = function () { out = false; mood = 'calm'; if (stop) stop(); stop = null; dy = 0; }, move = function (k) { return function () { if (d.k + k < 0 || d.k + k > cap) { sound('no'); return; } if (out) back(); d.k += k; d.moved = true; last = k > 0 ? d.k - 1 : -1; sound(k > 0 ? 'pop' : 'tick'); if (X.teach >= 1 || X.help) { var q = seat(Math.max(0, d.k - 1)); fx.note(st, q[0], q[1] - 10, (X.help || X.demo ? 10 : 0) + d.k, '#c23b5a'); } }; };
        X.key('out', '−', 30, 24, false, 'One little one goes out', move(-1), 6.500, 114, 11); X.key('in', '+', 70, 24, true, 'One little one comes in', move(1), 6.500, 114, 11);
        K.touch(st, { x: 12, y: 88, w: 87, h: 19, z: 12, on: function () { return X.started() && !X.won(); }, value: function () { return d.k; }, want: function (x) { return Math.max(0, Math.min(cap, Math.round((x - 24) / 3.550))); }, inc: 'in', dec: 'out' });
        var paint = function () {
          var s = '', i, q, see = X.help || X.demo || X.won(), wood = P.grad(['#8fd0cc', '#5fb0ac']); s += wood.def;
          // the shaft, the number that must ride, and the cabin
          s += D.rect(24, 24, 75, 65, '#4a3a5c', 1.500) + D.line(61, 24, 61, 30 + dy, '#c9b7dc', 0.8) + '<clipPath id="tcs"><rect x="24" y="24" width="75" height="65"/></clipPath><g clip-path="url(#tcs)"><g transform="translate(0 ' + dy + ')">' + D.rect(27, 28, 69, 58, wood.url, 2, 'stroke="#ffe9d2" stroke-width="1.600"') + D.rect(29, 83, 65, 2.600, '#3f8784', 0.6); for (i = 0; i < 5; i++) s += D.line(40 + i * 11, 30, 40 + i * 11, 83, '#ffffff', 0.5, 'opacity=".35"');
          s += coat(39, 83.500, 10, { hat: X.pick(), mood: mood, s: 0.98, see: see && !X.won() }); for (i = 0; i < d.k; i++) { q = seat(i); s += kat(q[0], q[1], 1.050, mood, { up: X.won(), more: i === last && !fx.calm ? 'class="k-pop"' : '' }); } s += '</g></g>';
          if (see && dy <= 0) s += '<g transform="translate(0 ' + dy + ')" opacity="' + (dy < -4 ? 0 : 1) + '">' + P.plank(39, 86.500, 13, 5, '1 ten', 3.500) + (d.k ? P.plank(72, 86.500, 18, 5, some(d.k, 'one'), 3.500) : '') + '</g>';
          s += D.rect(2, 34, 19, 22, '#fffaf2', 2.400, 'stroke="#c05b6f" stroke-width="1.200"') + K.txt(11.500, 40.500, 'only', 3.700, '#8a5a68') + K.txt(11.500, 52, r.n, 11, '#c23b5a') + D.line(11.500, 56, 11.500, 62, '#c05b6f', 1);
          s += K.txt(11.500, 29.500, 'floor ' + (X.memo.floor || 1), 3.800, INK);
          // the cupcake on its string, and those who still wait for it
          s += D.path('M' + (px(d.k) + 2) + ' 98Q' + (px(d.k) + 16) + ' 92 104 96', 'none', 'stroke="#fffaf2" stroke-width=".7"') + D.line(20, 104.500, 97, 104.500, '#ffe9d2', 0.7, 'stroke-dasharray="1.400 1.800"') + (d.k < cap ? kat(px(d.k) - 7, 105, 1, 'yay', { up: true }) + (d.k < cap - 1 ? kat(px(d.k) - 13.500, 105, 0.95, '', {}) : '') : '') + D.circ(px(d.k), 98.500, 5.400, '#ffffff', 'opacity=".55"') + D.pic('🧁', px(d.k), 98.500, 10);
          V.set(s);
        };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? [px(d.k) + 4, 104] : null; return d.k < r.ones ? [px(d.k) + 4, 104] : d.k > r.ones ? [34, 118] : null; },
          miss: function () { out = true; mood = 'wow'; var t = 10 + d.k; if (d.k > r.ones) { X.say('Boing! ' + t + ' meerkats. The lift goes down, not up!'); fx.shake(st, 1.200); sound('chop'); stop = tween(X, 700, function (k) { dy = 34 * k * k; paint(); }, function () { fx.boom(st, 'dust', 61, 88, { n: 26 }); stop = tween(X, 700, function (k) { dy = 34 - Math.abs(Math.sin(k * 9)) * 7 * (1 - k); paint(); }); }); } else { X.say('Only ' + t + ' meerkats. The lift will not move!'); sound('toot'); } X.later(5200, function () { back(); X.say(X.askFor()); }); },
          win: function () { mood = 'yay'; dy = 0; sound('ding'); X.sk.after(500, function () { stop = tween(X, 1300, function (k) { dy = -70 * k * k; paint(); }, function () { X.memo.floor = (X.memo.floor || 1) + 1; fx.boom(st, 'confetti', 61, 40, { n: 40 }); stop = tween(X, 700, function (k) { dy = 60 * (1 - k) * (1 - k); paint(); }); }); }); } };
      }
    }
  };

  S.shell.add('tencoat', function (spec) {
    PLACE = spec.place === 'lift' ? 'lift' : 'street'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('tencoat', spec, {
      picks: ['🎩', '👑', '🧢', '🎀', '🌸', '🪖'], pickKey: 'hats', pickLabel: 'The tall guest wears this', lines: ['Pick a hat for the tall guest!', 'Tickle the coat 3 times!'], intro: 'Pick a hat for the tall guest. Then tickle the coat!',
      host: '🦒', hostLabel: 'The waiter', emoji: '🧥', done: 'What nice tall guests!', last: 'Last one. You can do it!', askSize: 4.100, cheerAt: [50, 46],
      read: function (o, nm) { var no = function (t) { fail('tencoat', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: coat or lift'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, toy = function (see) { return '<svg viewBox="-24 -54 48 57" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + coat(0, 0, 10, { hat: X.pick(), mood: see ? 'wow' : 'calm', see: see }) + '</svg>'; };
        X.play({ html: toy(false), w: 54, h: 64, x: 50, y: 64, label: 'The tall guest', hand: [56, 70], onTap: function (k, s) { if (k < 3) s.set({ html: toy(k % 2 === 1), w: 54, h: 64 }); sound('toot'); fx.boom(X.stage, 'star', 50, 60, { n: 6 + k * 4 }); fx.punch(X.stage, 50, 64, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? coat(50, 93, 10, { hat: '🎩', s: 1.200 }) : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(false), w: 54, h: 64 }); };
        H.win = function () { win(); if (X.solo) fx.finale(X, ['#ffd76a', '#ff8fa0', '#8fd0cc', '#c9b7dc']); };
        return H;
      }
    });
  });
})();
