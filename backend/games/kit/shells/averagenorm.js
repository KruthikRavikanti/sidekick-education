/* Sidekick game shell: averagenorm. Perfectly Average: Norm is so average that copies of him can replace any group, and the total stays the same (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   That is all a mean is: the one number that everybody would have, if everybody had the same.
     kind: 'tower', feet: [3, 5, 4]        a troupe of acrobats on each other's shoulders just reaches the trapeze. Pull Norm taller, one foot a step, until as many Norms as there were
                                           acrobats reach just as high. 3 to 6 heights from 1 to 60, at most 150 in all, the mean is whole, no height under a 45th of the total. trap: the whole tower, not shared: 12 feet for every Norm, through the roof
     kind: 'dogs', dogs: [0, 7, 2, 1]      so many dogs had each dog walker. Equal Norms take over: pull the leash until each one has his share, 2.5 dogs here. 4 or 5 whole numbers from 0 to 9,
                                           the mean is not whole and at most 6. trap: rounded to a whole number, because nobody has half a dog
     whole: true      (dogs)                the mean comes out whole here, so a child has to look every time. trap: 1 dog too many for each
     order: true      (both kinds)          the boss has already ordered, and made the very mistake: Norms as tall as the whole tower, or a rounded number of dogs. Fix the order. Dogs: only when the mean is rounded down
   Round keys: kind and its list, order; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), ties (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, DARK = '#1c2b2a', CREAM = '#fff3dc', GOLD = '#ffc145', RED = '#ff6f59', ids = 0;
  var f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }, N = function (v) { return String(K.nice(v)); };
  var T = K.look('averagenorm', { sound: 'wood|-5', fx: 'zing', sleek: { bg: ['#12302d', '#2c6157'], acc: GOLD, acc2: RED, pattern: 'none', crew: { style: 'crop', gear: 'glasses', skin: '#d9a47c', hair: '#4a3222', top: '#b7a88c' } }, art: function (p) {
    var i, s = '', t = p.top; for (i = 0; i < 9; i++) s += D.poly([[50, t - 34], [i * 14 - 12, p.T], [i * 14 - 5, p.T]], '#ffffff', 'opacity=".045"');
    s += D.path('M0 ' + (t + 24) + 'q12.500 7 25 0t25 0 25 0 25 0', 'none', 'stroke="' + GOLD + '" stroke-width=".5" opacity=".5"'); for (i = 0; i < 12; i++) s += D.circ(4 + i * 8.4, t + 25.4 + (i % 3 === 1 ? 2.2 : 1.2), 0.9, i % 2 ? GOLD : CREAM, 'opacity=".8"'); return s;
  } });
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---------------------------------------------------------------- people of any height: feet on (x, y), h high. Heads keep their size, the rest is rubber
  var NORM = { skin: '#d9a47c', hair: '#4a3222', top: '#b7a88c', legs: '#6b6a5c', norm: true }, CREW = [{ skin: '#8d5a3b', hair: '#1d1a22', top: '#ff6f59', legs: '#ff6f59' }, { skin: '#f0c3a0', hair: '#c9622e', top: '#4fb3bf', legs: '#4fb3bf' }, { skin: '#c68a5e', hair: '#2a1b1b', top: '#f2c14e', legs: '#f2c14e' }, { skin: '#5e3a26', hair: '#141118', top: '#c77dd6', legs: '#c77dd6' }, { skin: '#e2ab82', hair: '#e8d6a8', top: '#7fc96b', legs: '#7fc96b' }];
  var man = function (x, y, h, o) {
    var k = clamp(h / 11, 0.16, 1), r = 2.7 * k, w = 5.4 * k, hy = -h + r * 1.15, by = hy + r * 0.9, hip = by + (0 - by) * 0.45, up = o.up, m = o.mood || '', d = P.dark(o.top, 0.25), s = '';
    s += D.line(-w * 0.24, hip, -w * 0.28, -0.5 * k, o.boxers ? o.skin : o.legs, 1.7 * k) + D.line(w * 0.24, hip, w * 0.28, -0.5 * k, o.boxers ? o.skin : o.legs, 1.7 * k) + D.oval(-w * 0.36, -0.45 * k, 1.35 * k, 0.6 * k, DARK) + D.oval(w * 0.36, -0.45 * k, 1.35 * k, 0.6 * k, DARK);
    s += up ? D.path('M' + f2(-w * 0.42) + ' ' + f2(by + 1.4 * k) + 'L' + f2(-w * 0.8) + ' ' + f2(hy - r * 0.6) + 'M' + f2(w * 0.42) + ' ' + f2(by + 1.4 * k) + 'L' + f2(w * 0.8) + ' ' + f2(hy - r * 0.6), 'none', 'stroke="' + d + '" stroke-width="' + f2(1.3 * k) + '"') : D.path('M' + f2(-w * 0.44) + ' ' + f2(by + 1.4 * k) + 'q' + f2(-w * 0.35) + ' ' + f2((hip - by) * 0.5) + ' ' + f2(-w * 0.12) + ' ' + f2((hip - by) * 0.85) + 'M' + f2(w * 0.44) + ' ' + f2(by + 1.4 * k) + (o.hold ? 'l' + f2(-w * 1.1) + ' ' + f2(3 * k) : 'q' + f2(w * 0.35) + ' ' + f2((hip - by) * 0.5) + ' ' + f2(w * 0.12) + ' ' + f2((hip - by) * 0.85)), 'none', 'stroke="' + d + '" stroke-width="' + f2(1.3 * k) + '"');
    s += D.rect(-w / 2, by, w, hip - by + 0.8 * k, o.top, 1.3 * k, 'stroke="' + d + '" stroke-width="' + f2(0.3 * k) + '"'); if (o.boxers) s += D.rect(-w / 2, hip - 0.2 * k, w, 2.6 * k, '#ffffff', 0.6 * k) + D.circ(-w * 0.25, hip + k, 0.4 * k, RED) + D.circ(w * 0.2, hip + 0.7 * k, 0.4 * k, RED) + D.circ(0, hip + 1.7 * k, 0.4 * k, RED);
    if (o.norm) s += D.poly([[-1 * k, by], [1 * k, by], [0, by + 1.6 * k]], '#ffffff') + D.path('M0 ' + f2(by + 0.4 * k) + 'l' + f2(0.7 * k) + ' ' + f2((hip - by) * 0.7) + 'l' + f2(-0.7 * k) + ' ' + f2(0.8 * k) + 'l' + f2(-0.7 * k) + ' ' + f2(-0.8 * k) + 'z', '#7a6a4a'); else s += D.path('M' + f2(-w * 0.4) + ' ' + f2((by + hip) / 2) + 'h' + f2(w * 0.8), 'none', 'stroke="#ffffff" stroke-width="' + f2(0.7 * k) + '" opacity=".6"');
    s += D.circ(0, hy, r, o.skin) + D.path('M' + f2(-r) + ' ' + f2(hy - r * 0.05) + 'q' + f2(-r * 0.1) + ' ' + f2(-r * 1.15) + ' ' + f2(r) + ' ' + f2(-r * 1.15) + 't' + f2(r) + ' ' + f2(r * 1.1) + 'q' + f2(-r * 0.4) + ' ' + f2(-r * 0.6) + ' ' + f2(-r * 1.1) + ' ' + f2(-r * 0.6) + 't' + f2(-r * 0.9) + ' ' + f2(r * 0.65) + 'z', o.hair);
    [-1, 1].forEach(function (q) { s += m === 'yay' ? D.path('M' + f2(q * r * 0.4 - r * 0.2) + ' ' + f2(hy + r * 0.15) + 'q' + f2(r * 0.2) + ' ' + f2(-r * 0.35) + ' ' + f2(r * 0.4) + ' 0', 'none', 'stroke="' + DARK + '" stroke-width="' + f2(0.35 * k) + '"') : D.circ(q * r * 0.4, hy + r * 0.08, r * 0.14, DARK); if (o.norm) s += D.rect(q * r * 0.42 - r * 0.32, hy - r * 0.2, r * 0.64, r * 0.55, 'none', r * 0.15, 'stroke="' + DARK + '" stroke-width="' + f2(0.28 * k) + '"'); }); if (o.norm) s += D.line(-r * 0.1, hy, r * 0.1, hy, DARK, 0.28 * k);
    s += m === 'wow' ? D.oval(0, hy + r * 0.6, r * 0.17, r * 0.22, '#7a2f2a') : D.path('M' + f2(-r * 0.25) + ' ' + f2(hy + r * 0.55) + (o.norm && m !== 'yay' ? 'h' : 'q' + f2(r * 0.25) + ' ' + f2(r * 0.25) + ' ') + f2(r * 0.5) + (o.norm && m !== 'yay' ? '' : ' 0'), 'none', 'stroke="#7a2f2a" stroke-width="' + f2(0.35 * k) + '"');
    return P.at(x, y, 1, s, o.more);
  };
  var norm = function (o) { return Object.assign({}, NORM, o || {}); };
  // a dog, 9.4 long and 7 high, back feet at (x, y), looking right
  var FUR = ['#c98d5e', '#f0ddc0', '#7a5a48', '#e0a040', '#a8adb5', '#5a4a55'], dog = function (x, y, i, o) {
    var c = FUR[i % 6], d = P.dark(c, 0.25), s = ''; o = o || {}; s += D.path('M1.200 -4.400q-1.500 -1.200 -.8 -2.800', 'none', 'stroke="' + c + '" stroke-width="1"') + [1.6, 2.7, 5, 6.1].map(function (q, j) { return D.line(q, -2.4, q + (o.run ? (j % 2 ? 0.8 : -0.8) : 0), -0.4, j % 2 ? c : d, 1); }).join('') + D.rect(0.9, -5, 6.2, 3.1, c, 1.5) + (i % 3 === 1 ? D.oval(3.4, -4, 1.2, 0.8, '#b06a3a') : '') + D.circ(7.4, -5.6, 1.8, c) + D.rect(7.6, -5.6, 2, 1.4, P.light(c, 0.3), 0.6) + D.circ(9.4, -5.3, 0.4, DARK) + D.path('M6.500 -7q-1.300 .2 -1.200 2.400 .9 .3 1.300 -.4z', d) + D.circ(7.9, -6, 0.32, DARK) + D.line(6.2, -4.4, 7, -3.6, RED, 0.7);
    if (o.loot) s += D.path('M9 -4.600h3.400l.6 3.600h-1.300l-.6 -2.200 -.6 2.200h-1.400z', '#e6dcc0'); return P.at(x, y, o.s || 1, s, o.more);
  };
  // the row of dogs on one leash. It ends at x1, the first dog is whole. len: how long, u: one dog, x0: nothing is drawn left of it
  var leash = function (x1, y, v, u, x0, seed, real) {
    var s = '', j, n = Math.ceil(v - 1e-9), id = 'nd' + (ids += 1), id2 = id + 'b', g = '', lim = real == null ? v : real, k = u / 10, left = x1 - v * u; for (j = 0; j < n; j++) { var x = x1 - (j + 1) * u; if (j < lim - 1e-9) s += dog(x + 0.2 * k, y, seed + j, { s: k }); g += D.rect(x + 0.6 * k, y - 7 * k, u - 1.2 * k, 6.6 * k, 'none', 1.6, 'stroke="' + CREAM + '" stroke-width=".5" stroke-dasharray="1.200 1"'); }
    var cut = Math.max(left, x0), c2 = x1 - lim * u; return '<clipPath id="' + id + '"><rect x="' + f2(Math.max(cut, c2)) + '" y="' + f2(y - 12) + '" width="' + f2(Math.max(0, x1 + 1 - Math.max(cut, c2))) + '" height="14"/></clipPath>' + (real != null && real < v ? '<clipPath id="' + id2 + '"><rect x="' + f2(cut) + '" y="' + f2(y - 12) + '" width="' + f2(Math.max(0, c2 - cut)) + '" height="14"/></clipPath><g clip-path="url(#' + id2 + ')">' + g + '</g>' : '') + D.line(cut, y - 4 * k, x1 + 2, y - 4.6 * k, RED, 0.45) + '<g clip-path="url(#' + id + ')">' + s + '</g>';
  };

  // ================================================================ the tower
  var GY = 101, tower = function (X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 79, 3), F = K.view(X, 0, 102, 100, 16, 6), ph = 'build', grow = 0, z = 1, more = r.pump, u = Math.min(4.6, 64 / r.T), top = GY - r.T * u, NX = 66;
    var paint = function () {
      var s = '', i, y = GY, v = d.v, tall = r.n * v * u, out = ph === 'far', hole = r.n * v * u > 80 && ph !== 'build';
      s += '<g transform="translate(' + f2(50 * (1 - z)) + ' ' + f2(GY * (1 - z)) + ') scale(' + f2(z * 1000) / 1000 + ')">';
      if (z < 1 || ph === 'far') { s += D.rect(-900, GY, 1900, 30, '#0c211f') + D.poly([[-26, GY], [-14, GY - 58], [50, GY - 84], [114, GY - 58], [126, GY]], '#a33b2e') + D.poly([[2, GY], [18, GY - 71], [50, GY - 84], [82, GY - 71], [98, GY]], CREAM, 'opacity=".9"') + D.poly([[26, GY], [38, GY - 79], [50, GY - 84], [62, GY - 79], [74, GY]], '#a33b2e') + (hole ? D.poly([[NX - 9, GY - 78], [NX - 3, GY - 86], [NX - 1, GY - 77], [NX + 4, GY - 87], [NX + 9, GY - 74], [NX, GY - 70]], '#12302d') : ''); }
      s += D.rect(-3, GY, 106, 2, '#8a6a3f') + D.rect(-3, GY, 106, 0.7, '#c79a5a');
      // the trapeze hangs exactly where the real acrobats reached
      s += D.line(NX - 6, 20, NX - 6, top - 1, CREAM, 0.4) + D.line(NX + 6, 20, NX + 6, top - 1, CREAM, 0.4) + D.line(NX - 8, top - 0.8, NX + 8, top - 0.8, GOLD, 1.3) + D.line(24, top - 0.2, NX - 9, top - 0.2, GOLD, 0.4, 'stroke-dasharray="1.600 1.400" opacity=".8"');
      for (i = 0; i < r.n; i++) { var h = r.l[i] * u, few = h > 4; s += man(24, y, h, Object.assign({}, CREW[i % 5], { up: true, mood: 'yay' })) + K.txt(12, y - h / 2 + 1.6, r.l[i], Math.min(5, Math.max(3.4, h * 0.7)), CREAM) + D.line(16, y - 0.3, 16, y - h + 0.3, CREAM, 0.4) + D.line(15, y - 0.2, 17, y - 0.2, CREAM, 0.4) + D.line(15, y - h + 0.2, 17, y - h + 0.2, CREAM, few ? 0.4 : 0.25); y -= h; }
      if (X.help || X.won()) s += K.txt(40, (GY + top) / 2 + 1.6, r.T + ' in all', 4, GOLD) + D.line(31, GY - 0.3, 31, top + 0.3, GOLD, 0.5);
      if (ph === 'build') { var sy = clamp(GY - v * u, 33, GY - 9); s += man(NX, GY, v * u, norm({ mood: '' })) + D.rect(NX + 7, sy - 4.6, 17, 7.4, '#fffaf0', 2) + K.txt(NX + 15.5, sy + 0.7, v + (v === 1 ? ' foot' : ' feet'), v > 99 ? 3.8 : 4.2, DARK) + D.path('M' + (NX - 8) + ' ' + f2(GY - v * u + 1.6) + 'l2 -2.400 2 2.400', 'none', 'stroke="' + GOLD + '" stroke-width=".8" class="k-bob"') + D.line(NX + 3, Math.max(28, GY - v * u), NX + 7, sy - 1, CREAM, 0.4); }
      else for (i = 0; i < Math.min(r.n, Math.ceil(grow)); i++) { var hh = v * u * Math.min(1, grow - i); s += man(NX, GY - i * v * u, Math.max(0.6, hh), norm({ up: true, mood: X.won() ? 'yay' : ph === 'far' || ph === 'short' || ph === 'bump' ? 'wow' : '' })); }
      s += '</g>';
      if (out) { var ty = GY - tall * z; s += P.at(50 + (NX - 50) * z + 9, ty + 2, 1, D.rect(-3, -2.4, 6, 4.8, '#cdd6e4', 1) + D.rect(-12, -1.6, 8, 3.2, '#4d7fd1', 0.4) + D.rect(4, -1.6, 8, 3.2, '#4d7fd1', 0.4) + D.circ(-1, -0.5, 0.6, DARK) + D.circ(1.2, -0.5, 0.6, DARK) + D.oval(0, 1.2, 0.7, 0.5, DARK)) + K.txt(50 + (NX - 50) * z + 9, ty - 4, 'Excuse me?', 3.6, CREAM); }
      if (ph === 'build') s += P.at(94, GY, 0.9, D.rect(-5, -3, 10, 3, '#3c4f4d', 1) + D.rect(-1, -9, 2, 6, '#cdd6e4') + D.rect(-4, -10.4, 8, 2, RED, 1) + D.path('M-5 -1.500q-9 1 -24 .6', 'none', 'stroke="#3c4f4d" stroke-width="1"')) + K.txt(94, GY - 11.5, '+' + more, 3.8, CREAM) + P.at(49, GY, 0.9, D.rect(-3.4, -3, 6.8, 3, '#3c4f4d', 1) + D.rect(-0.8, -6, 1.6, 3.4, '#cdd6e4') + D.circ(0, -7, 2.4, 'none', 'stroke="' + RED + '" stroke-width="1.1"') + D.path('M3 -1.500q7 1 15 .6', 'none', 'stroke="#3c4f4d" stroke-width="1"')) + K.txt(49, GY - 11.5, '−' + more, 3.8, CREAM);
      V.set(s);
    };
    var foot = function () { var s = '', i; s += D.rect(3, 104.4, 94, 12.6, '#fffaf0', 2.4) + K.txt(19, 112.4, r.n + ' acrobats', 4.2, DARK) + K.txt(36, 112.6, '→', 5, '#c94a34') + K.txt(56, 112.4, r.n + ' equal Norms', 4.2, DARK); for (i = 0; i < r.n; i++) s += man(77.5 + i * Math.min(4, 15.5 / (r.n - 1)), 115.6, 8, norm()); F.set(s); };
    var draw = function () { paint(); foot(); }, back = function () { ph = 'build'; grow = 0; z = 1; };
    var go = function (then) {
      X.busy = true; ph = 'run'; grow = 0; z = 1; var tall = r.n * d.v * u, zz = Math.min(1, 66 / tall); tween(X, 1500 + (zz < 1 ? 900 : 0), function (k) { grow = r.n * k; z = zz < 1 ? 1 - (1 - zz) * clamp((grow * d.v * u - 50) / Math.max(1, tall - 50), 0, 1) : 1; paint(); }, function () { grow = r.n; z = zz; X.busy = false; then(tall); paint(); });
    };
    return {
      draw: draw,
      miss: function () { go(function () { if (d.v > r.ans && r.n * d.v * u <= 80) { ph = 'bump'; sound('chop'); fx.boom(st, 'star', 66, 40, { n: 12 }); fx.shake(st, 0.7); X.say('Too high! The top Norm bumps right through the trapeze.'); } else if (d.v > r.ans) { ph = 'far'; sound('chop'); fx.boom(st, 'confetti', 66, 60, { n: 24, colors: ['#a33b2e', CREAM] }); fx.shake(st, 1.1); X.say('Through the roof! They have reached a satellite.'); } else { ph = 'short'; sound('no'); fx.boom(st, 'dust', 66, GY - r.n * d.v * u, { n: 10 }); X.say('Too short. The top Norm grabs a handful of air.'); } }); X.later(6600, function () { back(); X.say(X.askFor()); }); },
      win: function () { go(function () { ph = 'done'; sound('ding'); fx.boom(st, 'star', 66, top, { n: 22 }); fx.punch(st, 66, top, 1.05); }); },
      scene: function () {
        var y0 = 0, v0 = 0, MAX = Math.max(r.T + 3, 16), set = function (v) { v = clamp(v, 1, MAX); if (ph !== 'build') { back(); X.wave += 1; X.say(X.askFor()); } if (v === d.v) return; sound(v % 5 ? 'tick' : 'pop'); d.v = v; d.moved = true; };
        K.hot(X, 'five', 94, GY - 6, 11, 13, 'Pump Norm up, ' + more + ' feet', function () { set(d.v + more); }, 13); K.hot(X, 'less', 49, GY - 6, 11, 13, 'Let air out, ' + more + ' feet', function () { set(d.v - more); if (ph === 'build') fx.boom(st, 'smoke', 49, GY - 8, { n: 4 }); }, 13); K.hot(X, 'one', NX, 88, 9.6, 9.6, 'Norm grows one foot', function () { set(d.v + 1); });
        tapToo(X, 'one', K.touch(st, { x: 46, y: 26, w: 54, h: 76, z: 12, dir: 'v', on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, relative: true, start: function (p) { y0 = p[1]; v0 = d.v; sound('tick'); }, value: function () { return ph !== 'build' ? -1 : d.v; }, want: function (x, y) { return clamp(v0 + Math.round((y0 - y) / Math.max(u, 1.8)), 1, MAX); }, set: function (v) { set(v); X.draw(); st.changed(); } }));
      },
      point: function () { return ph === 'build' && X.teach >= 1 && !d.moved ? [NX + 3, GY - 6] : null; }
    };
  };

  // ================================================================ the dogs
  var LY = 80, X0 = 17, DU = 10.2, walkies = function (X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 94, 3), ph = 'build', slide = 1, MAX = 6.8;
    var paint = function () {
      var s = '', i, j, v = d.v / r.n, x, w = 96 / r.n, k;
      // who had how many
      for (i = 0; i < r.n; i++) {
        x = 2 + w * (i + 0.5); s += D.rect(x - w / 2 + 0.7, 26.5, w - 1.4, 25, 'rgba(0,0,0,.22)', 2); if (ph === 'build' || ph === 'run') s += man(x - w * 0.26, 50, 15, Object.assign({}, CREW[i % 5], { mood: r.l[i] ? 'yay' : '' }));
        if (ph === 'build') for (j = 0; j < r.l[i]; j++) s += dog(x - w * 0.02 + (j % 2) * w * 0.22 - (r.l[i] < 2 ? -w * 0.05 : 0), 49.6 - Math.floor(j / 2) * 4, i * 2 + j, { s: 0.52 }); s += K.txt(x - w * 0.26, 32.6, r.l[i], 5.4, GOLD); if (ph === 'build' && !r.l[i]) s += K.txt(x + w * 0.2, 47, 'none', 3.4, '#a9c7bf');
      }
      if (ph === 'build') {
        s += D.rect(0, LY + 0.4, 100, 3.4, '#8a6a3f') + D.rect(0, LY + 0.4, 100, 0.9, '#c79a5a'); x = X0 + v * DU; s += leash(x, LY, v, DU, X0, 1) + man(x + 7, LY + 0.2, 16, norm({ hold: true }));
        s += D.rect(1.5, LY - 15, 15.5, 15.4, '#a33b2e', 1) + D.poly([[-1, LY - 14], [9.2, LY - 23], [19.5, LY - 14]], '#7d2a20') + D.path('M8 ' + (LY + 0.4) + 'v-7a4.500 4.500 0 0 1 9 0v7z', DARK) + K.txt(9.5, LY - 15.5, 'DOGS', 3.2, CREAM);
        s += D.rect(34, 55.2, 34, 8.6, '#fffaf0', 2.4) + K.txt(51, 61.3, N(v) + (v === 1 ? ' dog' : ' dogs'), 5.6, DARK); if (X.help) for (j = 1; j <= 6; j++) s += D.line(X0 + j * DU, LY + 4, X0 + j * DU, LY + 6.4, CREAM, 0.5) + K.txt(X0 + j * DU, LY + 10, j, 3.6, CREAM);
        s += D.rect(3, 93, 94, 23, '#fffaf0', 2.4); if (X.help) s += K.txt(50, 100, r.l.join(' + ') + ' = ' + r.T + ' dogs', 5, DARK) + K.txt(50, 107, 'Everyone gets the same: ' + r.T + ' ÷ ' + r.n, 4.6, '#c94a34') + K.txt(50, 113, r.n + ' equal Norms', 3.8, DARK); else { for (i = 0; i < r.n; i++) s += man(32 + i * 9, 109.5, 14, norm()); s += K.txt(17, 104, r.n + ' equal', 4.4, DARK) + K.txt(17, 109.5, 'Norms', 4.4, DARK) + K.txt(56, 114.4, 'Each one walks just as many dogs.', 3.5, DARK); }
      } else {
        var rh = 62 / r.n, all = v * r.n, u = Math.min(r.n > 4 ? 12 : 15, 68 / Math.max(v, 1)), left = r.T, y; for (i = 0; i < r.n; i++) { y = 53 + rh * (i + 1) - 1; k = clamp(slide * (r.n + 1) - i, 0, 1); var real = Math.min(v, Math.max(0, left)); left -= v; s += D.rect(0, y, 100, 0.9, '#8a6a3f'); x = 8 + v * u + (1 - k) * 90 * -1; s += leash(x, y, v, u, -40, i * 3 + 1, real) + man(x + 6.5, y + 0.2, rh - 1.5, norm({ hold: true, boxers: ph === 'loose', mood: ph === 'happy' ? 'yay' : ph === 'loose' ? 'wow' : '' })); if (ph === 'empty' && real < v) s += K.txt(Math.min(80, x + 11.5), y - 5, '“Good boy.”', 3.6, CREAM, 'start'); }
        if (ph === 'loose') { var rest = r.T - all; for (j = 0; j < Math.min(7, Math.ceil(rest)); j++) s += dog(6 + j * 13.5, 49 - (j % 2) * 5, j + 2, { run: true, loot: true, s: 1.05 }); }
      }
      V.set(s);
    };
    var back = function () { ph = 'build'; slide = 1; };
    var go = function (then) { X.busy = true; ph = 'run'; slide = 0; tween(X, 1900, function (k) { slide = k; paint(); }, function () { slide = 1; X.busy = false; then(d.v - r.T); paint(); }); };
    return {
      draw: paint,
      miss: function () { go(function (more) { if (more < 0) { ph = 'loose'; sound('chop'); fx.shake(st, 0.9); fx.boom(st, 'dust', 50, 48, { n: 18 }); X.say('Some dogs were left over. They have taken the trousers.'); } else { ph = 'empty'; sound('no'); X.say('There are not that many dogs. Norm walks an empty leash.'); } }); X.later(6400, function () { back(); X.say(X.askFor()); }); },
      win: function () { go(function () { ph = 'happy'; sound('ding'); fx.boom(st, 'confetti', 50, 60, { n: 40 }); }); },
      scene: function () {
        var x0 = 0, v0 = 0, su = DU / r.n, top = Math.floor(MAX * r.n), set = function (v) { v = clamp(v, 0, top); if (ph !== 'build') { back(); X.wave += 1; X.say(X.askFor()); } if (v === d.v) return; sound(v % r.n ? 'tick' : 'pop'); d.v = v; d.moved = v > 0; };
        K.hot(X, 'dog', 9.2, LY - 9, 16, 18, 'Whistle: one more whole dog', function () { set(d.v + r.n); }, 13); K.hot(X, 'bit', 50, LY - 4, 9.6, 9.6, 'Pull the leash a little more', function () { set(d.v + 1); });
        tapToo(X, 'bit', K.touch(st, { x: 0, y: LY - 18, w: 100, h: 26, z: 12, dir: 'h', on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, relative: true, start: function (p) { x0 = p[0]; v0 = d.v; sound('tick'); }, value: function () { return ph !== 'build' ? -1 : d.v; }, want: function (x) { return clamp(v0 + Math.round((x - x0) / su), 0, top); }, set: function (v) { set(v); X.draw(); st.changed(); } }));
      },
      point: function () { return ph === 'build' && X.teach >= 1 && !d.moved ? [X0 + 10, LY - 1] : null; }
    };
  };
  // a drag area where a short tap counts too: it presses the key `id`
  var tapToo = function (X, id, el) { var a = null; if (!el) return; el.addEventListener('pointerdown', function (e) { a = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', function (e) { var sp = X.stage.sprites[id]; if (a && sp && Math.hypot(e.clientX - a[0], e.clientY - a[1]) < 5) sp.el.click(); a = null; }); };

  // ================================================================ the rounds
  var many = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, whole = function (l, a, b, lo, hi) { return Array.isArray(l) && l.length >= a && l.length <= b && l.every(function (v) { return typeof v === 'number' && v % 1 === 0 && v >= lo && v <= hi; }); }, list = function (l) { return l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };
  var KIND = {
    tower: { scene: tower, action: 'Hop up!', data: function (r) { return { v: r.order ? r.T : r.from }; },
      read: function (o, no) { if (!whole(o.feet, 3, 6, 1, 60)) no('needs `feet`: 3 to 6 whole heights from 1 to 60'); var t = sum(o.feet), n = o.feet.length; if (t % n || t > 150) no('needs heights with a whole mean, at most 150 in all'); if (Math.min.apply(null, o.feet) * 45 < t) no('has an acrobat who is too small to see next to the others'); return { l: o.feet, n: n, T: t, ans: t / n, trap: t, order: !!o.order, pump: t > 60 ? 10 : 5, from: t > 60 ? 10 : 1 }; },
      say: function () { return 'Pull Norm taller or shorter. All his copies do the same.'; },
      ask: function (r) { return r.order ? 'The acrobats are ' + list(r.l) + ' feet tall. The boss ordered ' + r.n + ' Norms of ' + r.T + ' feet' + (r.n > 5 ? '' : ' each') + '. Fix it!' : 'The acrobats are ' + list(r.l) + ' feet tall. ' + r.n + (r.n > 4 ? ' equal Norms reach as high. How tall is each?' : ' equal Norms must reach just as high. How tall is each Norm?'); },
      win: function (r) { return r.T + ' ÷ ' + r.n + ' = ' + r.ans + '. The mean height is ' + r.ans + ' feet.'; },
      why: function (r) { return r.T + ' feet is the WHOLE tower. Share it among ' + r.n + ' Norms: ' + r.T + ' ÷ ' + r.n + '.'; },
      tell: function (r, d) { return d.v === r.T ? null : r.n + ' Norms of ' + d.v + (d.v === 1 ? ' foot' : ' feet') + ' make ' + r.n * d.v + '. The real tower was ' + r.T + '.'; },
      how: function (r) { return [r.order ? 'Pull Norm down, or let out ' + r.pump + ' feet of air.' : 'Pull Norm up, or tap the pump for ' + r.pump + ' feet.', { at: 1, say: 'His ' + r.n + ' copies will stand on each other. They must reach the gold bar.' }]; },
      lesson: function (r) { return ['Put all the heights together: ' + r.l.join(' + ') + ' = ' + r.T + '.', { at: 1, say: 'Now share that equally among ' + r.n + ' Norms.' }, { at: 2, say: r.T + ' ÷ ' + r.n + ' = ' + r.ans + ' feet each. That is the mean.' }]; },
      steps: function (r, bad) { var p = r.pump, n = (bad ? r.trap : r.ans) - r.from, k = Math.ceil((r.T - r.ans) / p); if (r.order) return bad ? [{ wait: 200 }] : many('less', k).concat(many('one', r.ans - Math.max(1, r.T - k * p))); return many('five', Math.floor(n / p)).concat(many('one', n % p)); }, check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.trap; }, ready: function (r, d) { return r.order || !!d.moved; } },
    dogs: { scene: walkies, action: 'Walkies!', data: function (r) { return { v: r.order ? r.trap * r.n : 0 }; },
      read: function (o, no) { if (!whole(o.dogs, 4, 5, 0, 9)) no('needs `dogs`: 4 or 5 whole numbers from 0 to 9'); var t = sum(o.dogs), n = o.dogs.length, m = t / n; if ((t % n === 0) !== (o.whole === true) || m > 6 || m < 1 || (o.whole && (m > 5 || o.order))) no('needs a mean from 1 to 6 that is not whole (or whole, up to 5, with `whole: true`)'); if (o.order && m % 1 > 0.5) no('with `order` needs a mean that is rounded down'); return { order: !!o.order, l: o.dogs, n: n, T: t, ans: m, whole: o.whole === true, trap: o.whole ? m + 1 : m % 1 > 0.5 ? Math.ceil(m) : Math.floor(m) }; },
      say: function () { return 'Pull the leash. Every Norm gets just as many dogs as this one.'; },
      ask: function (r) { return r.order ? r.n + ' dog walkers have ' + list(r.l) + ' dogs. The boss wants ' + r.trap + (r.trap === 1 ? ' whole dog' : ' whole dogs') + ' for each of ' + r.n + ' Norms. Fix it!' : r.n + ' dog walkers have ' + list(r.l) + ' dogs. ' + r.n + ' equal Norms take over. How many dogs for each?'; },
      win: function (r) { return r.whole ? r.T + ' ÷ ' + r.n + ' = ' + r.ans + '. This time it comes out whole. ' + (r.l.indexOf(r.ans) < 0 ? 'Still nobody had ' + r.ans + '.' : 'The mean can be anything.') : r.T + ' ÷ ' + r.n + ' = ' + N(r.ans) + '. Nobody had ' + N(r.ans) + ' dogs, and it is still the mean.'; },
      why: function (r) { return r.whole ? r.n + ' × ' + r.trap + ' = ' + r.n * r.trap + ', but there are only ' + r.T + ' dogs.' : r.n + ' × ' + r.trap + ' = ' + r.n * r.trap + ', but there are ' + r.T + ' dogs. A mean may be a number that nobody has.'; },
      tell: function (r, d) { return d.v === r.trap * r.n ? null : r.n + ' Norms with ' + N(d.v / r.n) + ' dogs walk ' + d.v + '. There are ' + r.T + '.'; },
      how: function (r) { return [r.order ? 'Pull the leash until all the dogs have a Norm.' : 'Pull the leash, or tap the kennel for one more dog.', { at: 1, say: 'A part of a dog is fine. The other Norms take the rest.' }]; },
      lesson: function (r) { var f = Math.floor(r.ans), rest = r.T - f * r.n; if (r.whole) return ['There are ' + r.l.join(' + ') + ' = ' + r.T + ' dogs for ' + r.n + ' Norms.', { at: 1, say: 'Give each one a dog, then one more, until all are out.' }, { at: f, say: r.T + ' ÷ ' + r.n + ' = ' + r.ans + '. Nothing is left over this time.' }]; return ['There are ' + r.l.join(' + ') + ' = ' + r.T + ' dogs for ' + r.n + ' Norms.', { at: 1, say: f + (f === 1 ? ' whole dog' : ' whole dogs') + ' each uses up ' + f * r.n + '. ' + rest + ' more to share.' }, { at: f + 1, say: rest + ' ÷ ' + r.n + ' = ' + N(rest / r.n) + '. So each one gets ' + N(r.ans) + '.' }]; },
      steps: function (r, bad) { var v = Math.round((bad ? r.trap : r.ans) * r.n) - (r.order ? r.trap * r.n : 0); if (bad && r.order) return [{ wait: 200 }]; return many('dog', Math.floor(v / r.n)).concat(many('bit', v % r.n)); }, check: function (r, d) { return d.v === r.T; }, trap: function (r, d) { return d.v === r.trap * r.n || (r.ans % 1 === 0.5 && d.v === Math.ceil(r.ans) * r.n); }, ready: function (r, d) { return d.v > 0; } }
  };

  S.shell.add('averagenorm', function (spec) {
    var on = function (key) { return function (G) { var f = KIND[G.r.kind][key]; return typeof f === 'function' ? f(G.r) : f; }; };
    return K.build('averagenorm', spec, {
      picks: ['👔', '☕', '📎', '🥪', '🧦', '📅'], pickKey: 'ties', pickLabel: 'The most average thing', lines: ['Pick the most average thing here.', 'Tap Norm 3 times. He is very normal.'], intro: 'Pick the most average thing. Then tap Norm.',
      hostLabel: 'Norm', emoji: '👔', done: 'Norm says it was fine.', last: 'The last job. Norm believes in you, moderately.', askSize: 3.8, cheerAt: [50, 30], height: 118,
      read: function (o, name) { var no = function (t) { fail('averagenorm', name + ' ' + t); }, k = KIND[o.kind]; if (!k) no('needs `kind`: tower or dogs'); var r = k.read(o, no); r.kind = o.kind; return r; },
      data: function (G) { return KIND[G.r.kind].data(G.r); }, like: function (r) { return r.kind; }, action: on('action'),
      say: on('say'), ask: on('ask'), win: on('win'), why: on('why'), how: on('how'), lesson: on('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      steps: function (G, bad) { return KIND[G.r.kind].steps(G.r, bad); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var E = KIND[X.r.kind].scene(X), n = 0;
        // the warm-up: every tap makes one more Norm, and they are all the same
        var toy = function () { var s = '<svg viewBox="-30 -34 60 62" style="width:100%;height:100%;overflow:visible;pointer-events:none">', i, k = n + 1; for (i = 0; i < k; i++) s += man((i - (k - 1) / 2) * 13, 26, 11, norm({ mood: 'x' })).replace('scale(1)', '').replace(/translate\(([^ ]+) ([^)]+)\)/, 'translate($1 $2) scale(3)'); return s + D.pic(X.pick(), 0, -22, 13) + '</svg>'; };
        var wait = K.view(X, 20, 30, 60, 62, 5, true), shown = function () { wait.set(X.step() === 0 ? '<g transform="translate(50 64)">' + toy().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' : ''); }; shown();
        X.play({ html: toy(), w: 60, h: 62, x: 50, y: 62, hand: [56, 80], label: 'Norm', onTap: function (k, sp) { n = Math.min(3, k); sp.set({ html: toy(), w: 60, h: 62 }); fx.boom(X.stage, 'smoke', 50, 74, { n: 10 }); } });
        E.scene(); if (X.r.order) X.sk.after(80, function () { X.draw(); X.stage.changed(); }); var toySp = X.stage.sprites.play;
        return { draw: function () { if (X.step() === 2) E.draw(); }, point: E.point, miss: E.miss, picked: function () { shown(); if (toySp) toySp.set({ html: toy(), w: 60, h: 62 }); }, win: function () { E.win(); if (X.index === X.total - 1 && !X.demo) X.sk.after(3000, function () { fx.finale(X, [GOLD, RED, CREAM, '#4fb3bf']); }); } };
      }
    });
  });
})();
