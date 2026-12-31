/* Sidekick game shell: balloonzoo. Balloon Zoo. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Every animal is made of balloons, and a pump makes it bigger or smaller. The child gets the zoo ready BEFORE the pump runs. Then: pop, or it fits.
     roof: [5, 4]                 the animal is 4 puffs tall, times 5/4. Slide the roof to where it will just fit.       trap: any roof lower than now
     snake: 20, by: [3, 2]        a snake 20 long, times 3/2. Slide the hoop to where its nose will be: 30.              trap: any place shorter than 20
                                  by: [3, 5] works too: he gets shorter, 12. Mix both, so that "always longer" does not win.  trap: any place longer than 20
     parade: [[3, 5], [4, 4], [5, 4]], trap: [0, 2, 1]     all the same size now. Lead them to the gates, small to big. trap: one that grows stands before the 4/4 one
   Times a part (what stays, not what goes):
     dog: 10, by: [1, 5]          a long balloon dog of 10 puffs. Let air out until it is 1/5 times as long: 2.           trap: 8, 1/5 let out
     bunch: 12, by: [1, 3]        12 balloons lift the mouse. Let go until 1/3 times as many are there: 4.               trap: 8
     tall: 9, by: [1, 3]          an elephant 9 feet tall. Press it down to 1/3 times as tall: 3.                        trap: 6
     dog or tall with done: true  somebody else let the air out and took 1/4 AWAY. The child mends it. Tell who in the ask.
   dog up to 14, bunch and tall up to 24.
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag. dog, bunch and tall need a fraction under 1 that is not 1/2.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), treats (six emoji), sky ('day' or 'evening'), rounds (3 to 6). */
(function () {
  'use strict';
  var taps = function (id, n) { var o = []; for (; n > 0; n -= 20) o.push({ tap: id, times: Math.min(20, n) }); return o; };   // one step taps 20 times at most
  var sky = 'day', S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#22384a';
  var HUES = ['#ff5d73', '#ffb52e', '#38b6ff', '#58c96b', '#b36bf0', '#ff7ac0', '#19c3b2'];
  var frac = function (a, b) { return '{' + a + '/' + b + '}'; }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, isF = function (q) { return Array.isArray(q) && q.length === 2 && whole(q[1], 2, 12) && whole(q[0], 1, 18); };

  // -------------------------------------------------------------- things made of balloons
  var puff = function (x, y, rx, ry, c, more) { var g = P.grad([P.light(c, 0.55), c, P.dark(c, 0.24)], 'ball'); return '<g ' + (more || '') + '>' + g.def + D.oval(x, y, rx, ry, g.url) + D.oval(x - rx * 0.36, y - ry * 0.42, rx * 0.22, ry * 0.26, '#ffffff', 'opacity=".8" transform="rotate(-25 ' + (x - rx * 0.36).toFixed(2) + ' ' + (y - ry * 0.42).toFixed(2) + ')"') + '</g>'; };
  var eyes = function (x, y, k, mood) { var up = mood === 'wow'; return [-1, 1].map(function (e) { return mood === 'yay' ? D.path('M' + (x + e * 2.300 * k - 1.100 * k) + ' ' + (y + 0.4 * k) + 'q' + 1.100 * k + ' ' + -1.800 * k + ' ' + 2.200 * k + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + 0.7 * k + '"') : D.circ(x + e * 2.300 * k, y, (up ? 1.600 : 1.250) * k, '#fff') + D.circ(x + e * 2.300 * k, y, (up ? 0.6 : 0.8) * k, INK); }).join('') + (up ? D.oval(x, y + 3 * k, 1 * k, 1.300 * k, '#8a2f4a') : D.path('M' + (x - 1.500 * k) + ' ' + (y + 2.200 * k) + 'q' + 1.500 * k + ' ' + 1.800 * k + ' ' + 3 * k + ' 0', 'none', 'stroke="' + INK + '" stroke-width="' + 0.6 * k + '"')); };
  // an animal of n puffs, one on top of the other. It stands on y, every puff is h tall, and the face is on the top one. o: c, ears, mood, from (puffs from here on are new)
  var tower = function (x, y, n, h, o) {
    var w = Math.min(h * 0.72, 9), s = D.oval(x, y + 0.6, w * 1.300, 1.500, 'rgba(20,40,50,.25)') + puff(x - w * 0.62, y - 1.400, w * 0.56, 1.700, P.dark(o.c, 0.12)) + puff(x + w * 0.62, y - 1.400, w * 0.56, 1.700, P.dark(o.c, 0.12)), i, k = Math.min(1, w / 7.500), ty = y - (n - 0.5) * h;
    s += o.ears === 'horn' ? [-1, 1].map(function (e) { return D.line(x + e * w * 0.5, ty - h * 0.3, x + e * w * 0.92, ty - h * 0.44, P.dark(o.c, 0.3), 1) + D.circ(x + e * w * 0.98, ty - h * 0.44, 1.100, P.dark(o.c, 0.45)); }).join('') : [-1, 1].map(function (e) { return puff(x + e * w * 1.050, ty - h * 0.1, w * 0.36, h * 0.36, o.c); }).join('');
    for (i = 0; i < n; i++) s += puff(x, y - (i + 0.5) * h, w * (i === n - 1 ? 1.080 : 1), h * 0.52, o.from != null && i >= o.from ? P.light(o.c, 0.4) : o.c, o.from != null && i >= o.from && !fx.calm ? 'class="k-pop" style="animation-delay:' + (i - o.from) * 0.18 + 's"' : '') + (i < n - 1 && i % 1 === 0 && o.ears === 'horn' ? D.circ(x + w * 0.35, y - (i + 0.4) * h, w * 0.18, P.dark(o.c, 0.35), 'opacity=".6"') + D.circ(x - w * 0.3, y - (i + 0.65) * h, w * 0.14, P.dark(o.c, 0.35), 'opacity=".6"') : '');
    return s + eyes(x, ty - h * 0.06, k, o.mood);
  };
  // the balloon dog everybody knows. It stands on x, y and is 17 tall at size 1
  var pup = function (x, y, s, c, mood) { var d = P.dark(c, 0.1); return P.at(x, y, s, D.oval(0, 0.5, 9, 1.300, 'rgba(20,40,50,.25)') + puff(-6.200, -3.400, 1.900, 3.500, d) + puff(3.200, -3.400, 1.900, 3.500, d) + puff(-3.600, -3.400, 1.900, 3.500, c) + puff(5.800, -3.400, 1.900, 3.500, c) + puff(-0.4, -7.600, 5.600, 2.500, c) + puff(-7.600, -10.600, 1.300, 2.800, c, 'transform="rotate(-24 -7.600 -10.600)"') + puff(5.200, -10.600, 1.900, 2.700, c) + puff(4.200, -14.600, 1.500, 2.600, d) + puff(6.800, -14.400, 1.500, 2.600, c) + puff(9.200, -12.200, 3.200, 2.100, c) + D.circ(12.200, -12.600, 0.7, INK) + (mood === 'yay' ? D.path('M7.200 -12.900q.9 -1.300 1.800 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : D.circ(8.200, -13, mood === 'wow' ? 1.200 : 0.9, '#fff') + D.circ(8.400, -13, 0.5, INK))); };
  // a balloon elephant, 20 tall at size 1
  var eleph = function (x, y, s, c, mood) { var d = P.dark(c, 0.1); return P.at(x, y, s, D.oval(0, 0.6, 11, 1.500, 'rgba(20,40,50,.25)') + puff(-6, -4, 2.700, 4.200, d) + puff(5.500, -4, 2.700, 4.200, d) + puff(-1.500, -9, 9.500, 6.500, c) + puff(-10.500, -11, 1, 2.600, d, 'transform="rotate(28 -10.500 -11)"') + puff(9.500, -13.800, 5.800, 5.800, c) + puff(4.800, -14.200, 3.600, 5.200, P.light(c, 0.2)) + puff(14.800, -10.600, 1.900, 3, d, 'transform="rotate(-24 14.800 -10.600)"') + puff(17, -6.600, 1.600, 2.500, c, 'transform="rotate(-14 17 -6.600)"') + (mood === 'yay' ? D.path('M9.800 -14.800q1.200 -1.800 2.400 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') : D.circ(11, -15, mood === 'wow' ? 1.800 : 1.400, '#fff') + D.circ(11.400, -15, 0.8, INK))); };
  // the pump with its number: times a over b
  var pump = function (x, y, a, b, on) { var g = P.grad(['#ff8a9a', '#e8385a', '#a81f44']); return P.at(x, y, 1, g.def + D.oval(0, 0.6, 9, 1.400, 'rgba(20,40,50,.25)') + D.rect(-7, -2.600, 14, 3, '#3d4a63', 1.200) + D.rect(-4.600, -14, 9.200, 11.600, g.url, 1.400) + '<g ' + (on && !fx.calm ? 'class="k-bob"' : '') + '>' + D.rect(-0.9, -19, 1.800, 6, '#cfd6e6') + D.rect(-6, -21, 12, 2.600, '#3d4a63', 1.300) + '</g>' + D.path('M4.600 -5q7 0 8 4', 'none', 'stroke="#3d4a63" stroke-width="1.300"')) + timesTag(x, y - 28, 1, a, b); };
  var timesTag = function (x, y, k, a, b) { return P.at(x, y, k, D.rect(-8, -6.500, 16, 13, '#fffdf4', 3, 'stroke="#e8385a" stroke-width=".9"') + K.txt(-3.800, 2.200, '×', 6.500, '#e8385a') + D.frac(3, -0.2, a, b, 5, INK)); };
  var FACE = function (mood) { return (puff(24, 34, 12, 23, '#ff9f1c', 'transform="rotate(-18 24 34)"') + puff(76, 34, 12, 23, '#ff9f1c', 'transform="rotate(18 76 34)"') + puff(50, 56, 32, 31, '#ffb52e') + eyes(50, 50, 4.600, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : '') + puff(50, 60, 6, 4.500, '#ff5d73')); };

  K.look('balloonzoo', { world: 'sky|none|0||bubble|4', host: '🎈', fx: 'whoosh', face: FACE, art: function (p) {
    var ev = sky === 'evening', T = p.T, y = p.top + 60, g = P.grad(ev ? ['#4a3b8f', '#c0679f', '#ffb38a', '#ffe0b0'] : ['#48b7f2', '#a5e2fb', '#eafaff', '#ffffff']), h = P.grad(ev ? ['#6a9a5a', '#3f6f4f'] : ['#8fdc6a', '#56b25a']), s = g.def + h.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i;
    s += ev ? P.moon(84, p.top - 9, 4.200) : P.sun(84, p.top - 9, 4.600); s += P.cloud(20, p.top - 12, 1.100, '#ffffff', 'opacity=".85"') + P.cloud(56, p.top - 16, 0.8, '#ffffff', 'opacity=".75"') + P.cloud(8, p.top + 18, 0.9, '#ffffff', 'opacity=".6"') + P.cloud(94, p.top + 24, 1.100, '#ffffff', 'opacity=".6"');
    s += D.path('M0 ' + (y - 2) + 'Q20 ' + (y - 14) + ' 44 ' + (y - 4) + 'T100 ' + (y - 8) + 'V' + T + 'H0Z', ev ? '#8a6a9a' : '#b9e8a0'); [[6, 1.100], [16, 0.8], [90, 1.150], [97, 0.8]].forEach(function (t, k) { s += P.tree(t[0], y + 1, t[1], ev ? '#5a8a6a' : k % 2 ? '#5fc06a' : '#46ad6a'); });
    // striped zoo tents far away, and a fence
    s += P.tent(30, y - 1, 0.75, '#ff5d73') + P.tent(72, y - 2, 0.62, '#38b6ff') + D.path('M0 ' + y + 'Q30 ' + (y - 3) + ' 60 ' + (y + 1) + 'T100 ' + (y - 1) + 'V' + T + 'H0Z', h.url); for (i = 0; i < 17; i++) s += D.rect(i * 6.200 - 0.5, y - 3, 1.600, 7.500, '#fffaf0', 0.6); s += D.rect(0, y - 1.200, 100, 1.300, '#fffaf0') + D.rect(0, y + 1.600, 100, 1.300, '#fffaf0');
    for (i = 0; i < 9; i++) s += P.flower(4 + i * 12, T - 3 - (i * 7) % 6, 0.55, HUES[i % 7]); return s + P.grass(0, T - 1, 100, ev ? '#3a6a4a' : '#4aa352', 40);
  } });

  // the balloons that stay in the sky: three more after every round
  var party = function (X, from) { var n = X.memo.party || 0, s = '', i; for (i = 0; i < n; i++) { var x = (from || 4) + i * (from ? 5.200 : 6.600), y = 29 + (i % 3) * 1.300; s += D.path('M' + x + ' ' + (y + 2) + 'q-.8 1.600 .2 3.200', 'none', 'stroke="#8d7b9b" stroke-width=".25"') + puff(x, y, 1.700, 2.100, HUES[i % 7]); } return s; };
  var cheer = function (X, x, y) { X.memo.party = Math.min(15, (X.memo.party || 0) + 3); fx.boom(X.stage, 'confetti', x || 50, y || 60, { n: 26, size: 0.8 }); if (X.index === X.total - 1) fx.finale(X, HUES); };
  var soon = function (X, ms, fn) { X.later(ms || 5400, function () { if (fn) fn(); X.say(X.askFor()); }); };
  var bangAt = function (X, x, y, c) { sound('chop'); fx.flash(X.stage, 'rgba(255,255,255,.7)'); fx.shake(X.stage, 1.100); fx.boom(X.stage, 'confetti', x, y, { n: 34, size: 0.8, colors: [c, P.light(c, 0.5), '#ffffff'] }); fx.note(X.stage, x, y, 'POP!', '#ffffff'); };
  var MODES = {}, live = function (X) { return function () { return X.started() && !X.won(); }; };

  // -------------------------------------------------------------- the roof goes up or down before the pump runs
  var BEAST = [['Gigi the giraffe', '#ffc42e', 'horn'], ['Bo the bear', '#38b6ff', ''], ['Pim the pig', '#ff7ac0', ''], ['Fay the frog', '#58c96b', ''], ['Leo the lion', '#ff9440', '']];
  MODES.roof = {
    read: function (o, no) { var q = o.roof; if (!isF(q) || q[0] <= q[1] || q[1] < 3 || q[0] > 10) no('needs `roof`: a fraction over 1, such as [5, 4], with at most 10 parts'); return { kind: 'roof', a: q[0], b: q[1], t: 2 * q[1] - q[0] > 0 ? 2 * q[1] - q[0] : 1, N: q[0] + 2 }; },
    data: function (r) { return { h: r.b }; },
    say: function () { return 'Slide the roof first. Then the pump runs, and the animal must just fit!'; },
    ask: function (r) { return 'The pump says ×\u00a0' + frac(r.a, r.b) + '. Where should the roof be?'; }, action: function () { return 'Start the pump!'; },
    win: function (r) { return frac(r.a, r.b) + ' is more than 1, so it grew: from ' + r.b + ' puffs to ' + r.a + '.'; },
    why: function (r) { return frac(r.b, r.b) + ' is all of it. ' + frac(r.a, r.b) + ' is more than that, so it grows.'; },
    tell: function (r, d) { return d.h < r.b ? null : d.h < r.a ? 'It grows more than that. Count ' + r.a + ' puffs.' : 'It grows, but not that much. Count ' + r.a + ' puffs.'; },
    how: function (r) { return ['It is ' + r.b + ' puffs tall now. That is ' + frac(r.b, r.b) + '.', 'Will ' + frac(r.a, r.b) + ' be taller or shorter? Slide the roof there.']; },
    lesson: function (r) { return ['Now it is ' + r.b + ' puffs. One puff is ' + frac(1, r.b) + '.', 'All ' + r.b + ' puffs are ' + frac(r.b, r.b) + ', one whole animal.', { at: r.a - r.b, say: frac(r.a, r.b) + ' is ' + r.a + ' puffs. That is taller than now!' }]; },
    steps: function (r, slip) { var v = (slip ? r.t : r.a) - r.b; return taps(v > 0 ? 'up' : 'down', Math.abs(v)); },
    check: function (r, d) { return d.h === r.a; }, trap: function (r, d) { return d.h < r.b; }, ready: function (r, d) { return d.h !== r.b; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, base = 98, h = 62 / r.N, x = 57, z = X.index % 5, shown = 0, B = BEAST[z], top = function (n) { return base - n * h; };
      var set = function (v) { if (v < 1 || v > r.N) { sound('no'); return; } if (shown) X.wave += 1; shown = 0; d.h = v; d.moved = true; sound('tick'); };
      X.key('down', '▼ roof', 28, 38, false, 'Roof down', function () { set(d.h - 1); }, 4.800, 111, 11); X.key('up', '▲ roof', 72, 38, false, 'Roof up', function () { set(d.h + 1); }, 4.800, 111, 11);
      K.touch(st, { x: 30, y: 28, w: 68, h: 73, z: 12, dir: 'v', on: live(X), at: function () { return [91, top(d.h) - 2]; }, value: function () { return d.h; }, want: function (px, py) { return Math.max(1, Math.min(r.N, Math.round((base - py - 2) / h))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var s = party(X), done = X.won(), i, ry = top(d.h), help = X.teach >= 2 || X.help || done, popped = shown === 2 && d.h < r.a, n = done || (shown === 2 && !popped) ? r.a : shown === 1 ? Math.min(r.a, Math.max(d.h, 1)) : r.b, x0 = x - 21, x1 = x + 21;
          s += D.rect(x0, ry, 42, base - ry, 'rgba(255,250,235,.75)') + D.rect(x0 - 1.500, ry - 1, 3, base - ry + 1, '#d9483b', 1) + D.rect(x1 - 1.500, ry - 1, 3, base - ry + 1, '#d9483b', 1) + D.rect(x0 - 4, base, 50, 2.600, '#b9763f', 1);
          for (i = 1; i <= r.N; i++) s += D.line(x1 + 2, top(i), x1 + 5, top(i), '#fff', 0.8) + ((help && i <= r.b || X.help || done || X.demo) && i !== d.h ? D.rect(x1 + 5.500, top(i) - 3, 6.500, 6.200, 'rgba(255,253,244,.85)', 1) + D.frac(x1 + 8.700, top(i) - 0.300, i, r.b, 2.700, i === r.b ? '#e8385a' : INK) : '');
          if (!popped) s += tower(x, base, n, shown === 1 && d.h < r.b ? h * d.h / Math.max(1, n) : h, { c: B[1], ears: B[2], mood: done ? 'yay' : shown ? 'wow' : '', from: n > r.b ? r.b : null }); else for (i = 0; i < 6; i++) s += D.oval(x - 14 + i * 5.600, base - 1.500 - (i % 2) * 2, 2.800, 1.100, B[1], 'transform="rotate(' + (i * 37 - 60) + ' ' + (x - 14 + i * 5.600) + ' ' + (base - 2) + ')"');
          if (!done && !shown) s += D.line(x0 - 6, top(r.b), x1 + 5, top(r.b), '#e8385a', 0.7, 'stroke-dasharray="1.600 1.200"') + D.rect(x0 - 13, top(r.b) - 3, 10, 6, '#e8385a', 1.500) + K.txt(x0 - 8, top(r.b) + 1.400, 'now', 3.900, '#fff');
          // the roof: a striped awning with a hedgehog asleep under it
          for (i = 0; i < 8; i++) s += D.path('M' + (x0 - 5 + i * 6.500) + ' ' + ry + 'h6.500v-4.200h-6.500z', i % 2 ? '#fffaf0' : '#ff5d73'); s += D.path('M' + (x0 - 5) + ' ' + (ry - 4) + 'L' + x + ' ' + (ry - 9.500) + 'L' + (x1 + 5) + ' ' + (ry - 4) + 'z', '#e8385a') + D.circ(x, ry - 10, 1.500, '#ffd23f'); s += D.pic('🦔', x - 15, ry - 7.200, 7.500);
          for (i = 0; i < 13; i++) s += D.poly([[x0 + 2 + i * 3.200, ry], [x0 + 4 + i * 3.200, ry], [x0 + 3 + i * 3.200, ry + 1.500]], '#a81f44');
          s += pump(14, 98, r.a, r.b, done || shown > 0); V.set(s);
        },
        point: function () { return X.help ? d.h < r.a ? [76, 117] : d.h > r.a ? [32, 117] : null : X.teach >= 1 && !d.moved ? [92, top(d.h) + 2] : null; },
        miss: function () {
          shown = 1; sound('toot'); var pops = d.h < r.a; X.say(pops ? 'Pfff... it grows and grows...' : 'Pfff... it grows.'); X.later(900, function () { shown = 2; if (pops) { bangAt(X, x, top(d.h) + 4, B[1]); X.say('POP! The roof was too low.'); } else X.say('So much room up there! A draft blows in.'); soon(X, 4800, function () { shown = 0; }); });
        },
        win: function () { sound('toot'); X.say('Boop! It grew and just fits.'); cheer(X, x, top(r.a) + 6); }
      };
    }
  };
  // -------------------------------------------------------------- a snake and a hoop
  MODES.snake = {
    read: function (o, no) { var q = o.by, n = o.snake; if (!isF(q) || q[0] === q[1] || !whole(n, 4, 100) || n % q[1]) no('needs `snake`, a length that shares out in the bottom number of `by`, and `by` over or under 1'); return { kind: 'snake', n: n, a: q[0], b: q[1], up: q[0] > q[1], one: n / q[1], ans: n * q[0] / q[1], N: Math.max(q[0], q[1] + (q[0] < q[1] ? 2 : 0)) + 2, t: Math.max(1, 2 * q[1] - q[0]) }; },
    data: function (r) { return { h: r.b }; },
    say: function () { return 'Slide the hoop to where the nose will be. Then the pump runs!'; },
    ask: function (r) { return 'Sid is ' + r.n + ' long. The pump says ×\u00a0' + frac(r.a, r.b) + '. Where will his nose be?'; }, action: function () { return 'Start the pump!'; },
    win: function (r) { return frac(r.a, r.b) + ' × ' + r.n + ' = ' + r.ans + '. Times ' + (r.up ? 'more than 1 makes it longer.' : 'less than 1 makes it shorter.'); },
    why: function (r) { return frac(r.a, r.b) + ' is ' + (r.up ? 'more' : 'less') + ' than 1 whole snake. So Sid gets ' + (r.up ? 'longer' : 'shorter') + ' than ' + r.n + '.'; },
    tell: function (r, d) { return (r.up ? d.h < r.b : d.h > r.b) ? null : (r.up ? 'Longer, yes. ' : 'Shorter, yes. ') + frac(1, r.b) + ' of ' + r.n + ' is ' + r.one + '. Take ' + r.a + ' of those.'; },
    how: function (r) { return ['Sid is ' + r.n + ' now. That is ' + frac(r.b, r.b) + '.', 'Is ' + frac(r.a, r.b) + ' longer or shorter? Slide the hoop there.']; },
    lesson: function (r) { return [r.b + ' parts make Sid. Each part is ' + r.one + ' long.', frac(r.a, r.b) + ' means ' + r.a + ' of those parts.', { at: Math.abs(r.a - r.b), say: (r.up ? 'More' : 'Less') + ' than ' + r.b + ' parts, so ' + (r.up ? 'longer' : 'shorter') + ': ' + r.ans + '!' }]; },
    steps: function (r, slip) { var v = (slip ? r.t : r.a) - r.b; return taps(v > 0 ? 'on' : 'back', Math.abs(v)); },
    check: function (r, d) { return d.h === r.a; }, trap: function (r, d) { return r.up ? d.h < r.b : d.h > r.b; }, ready: function (r, d) { return d.h !== r.b; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, x0 = 6, u = 86 / r.N, Y = 74, shown = 0, set = function (v) { if (v < 1 || v > r.N) { sound('no'); return; } if (shown) X.wave += 1; shown = 0; d.h = v; d.moved = true; sound('tick'); };
      X.key('back', '◀ hoop', 28, 38, false, 'Hoop to the left', function () { set(d.h - 1); }, 4.800, 111, 11); X.key('on', 'hoop ▶', 72, 38, false, 'Hoop to the right', function () { set(d.h + 1); }, 4.800, 111, 11);
      K.touch(st, { x: 0, y: 52, w: 100, h: 48, z: 12, dir: 'h', on: live(X), at: function () { return [x0 + d.h * u, Y + 17]; }, value: function () { return d.h; }, want: function (px) { return Math.max(1, Math.min(r.N, Math.round((px - x0) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var s = party(X, 24), done = X.won(), go = done || shown, i, n = go ? r.a : r.b, c = '#58c96b', hx = x0 + d.h * u, help = X.teach >= 1 || X.help || done, ry = Math.min(5.600, u * 0.42);
          s += D.rect(0, Y + 7, 100, 5, '#e9cf9a') + D.rect(0, Y + 7, 100, 1, '#fff3d0'); for (i = 0; i <= r.N; i++) s += D.line(x0 + i * u, Y + 7, x0 + i * u, Y + 12, '#a87b3f', 0.6) + ((help || i === 0 || i === r.b) && !(X.d.h === i && !go) || go ? K.txt(x0 + i * u, Y + 17.500, i * r.one, Math.min(5, u * 0.42), i === r.b ? '#e8385a' : INK) : '');
          s += D.line(x0 + r.b * u, Y - 15, x0 + r.b * u, Y + 7, '#e8385a', 0.7, 'stroke-dasharray="1.600 1.200"') + D.rect(x0 + r.b * u - 5, Y - 20, 10, 6, '#e8385a', 1.500) + K.txt(x0 + r.b * u, Y - 15.600, 'now', 3.900, '#fff');
          var ring = function (part) { return D.path('M' + hx + ' ' + (Y - 10) + 'a4 10 0 0 ' + part + ' 0 20', 'none', 'stroke="#ffb52e" stroke-width="2.200"') + D.path('M' + hx + ' ' + (Y - 10) + 'a4 10 0 0 ' + part + ' 0 20', 'none', 'stroke="#fff3c4" stroke-width=".7"'); };
          s += ring(1); for (i = 0; i < n; i++) s += puff(x0 + (i + 0.5) * u, Y + (i % 2 ? 0.8 : -0.8), u * 0.53, i === 0 ? ry * 0.72 : ry, i >= r.b ? '#a6ef8f' : c, i >= r.b && !fx.calm ? 'class="k-pop" style="animation-delay:' + (i - r.b) * 0.2 + 's"' : '') + (i < n - 1 ? D.poly([[x0 + (i + 0.5) * u - 1.500, Y - 1], [x0 + (i + 0.5) * u + 1.500, Y - 1], [x0 + (i + 0.5) * u, Y + 2]], '#ffe45c', 'opacity=".8"') : '');
          var nx = x0 + n * u; s += D.circ(nx - u * 0.32, Y - 2, 1.600, '#fff') + D.circ(nx - u * 0.32 + 0.4, Y - 2, 0.8, INK) + D.path('M' + (nx - 0.4) + ' ' + (Y + 0.4) + 'h3l1.400 -1.200m-1.400 1.200l1.400 1.200', 'none', 'stroke="#e8385a" stroke-width=".7"') + ring(0);
          s += P.at(12, 58.500, 0.74, pump(0, 0, r.a, r.b, go)); if (shown && d.h < r.a) s += D.pic(X.pick(), Math.min(94, nx + 5), Y - 9, 9, fx.calm ? '' : 'class="k-bob"') + K.txt(Math.min(86, nx + 2), Y - 17, 'yum!', 4, INK);
          V.set(s);
        },
        point: function () { return X.help ? d.h < r.a ? [76, 117] : d.h > r.a ? [32, 117] : null : X.teach >= 1 && !d.moved ? [x0 + d.h * u + 1, Y + 20] : null; },
        miss: function () { shown = 1; sound('toot'); fx.shake(st, 0.6); X.say(d.h < r.a ? 'Whoosh! Right through the hoop, and Sid eats your snack!' : 'Sid stretches, but his nose does not reach the hoop.'); soon(X, 5600, function () { shown = 0; }); },
        win: function () { sound('toot'); X.say('Boop! His nose is right in the hoop.'); cheer(X, x0 + r.a * u, Y); }
      };
    }
  };
  // -------------------------------------------------------------- the parade: who will be small, who will be big?
  MODES.parade = {
    read: function (o, no) {
      var q = o.parade; if (!Array.isArray(q) || q.length < 3 || q.length > 4 || !q.every(isF)) no('needs `parade`: 3 or 4 fractions'); var v = q.map(function (a) { return a[0] / a[1]; }), order = q.map(function (a, i) { return i; }).sort(function (i, j) { return v[i] - v[j]; }), same = v.indexOf(1);
      if (same < 0 || Math.max.apply(0, v) <= 1 || Math.max.apply(0, v) > 1.75 || Math.min.apply(0, v) < 0.3 || order.some(function (i, k) { return k && v[i] - v[order[k - 1]] < 0.12; })) no('needs one that is 1, such as [4, 4], one over 1 (up to 1 3/4), and sizes that can be told apart');
      var t = o.trap, slip = function (p) { return p.length === q.length && p.some(function (i) { return v[i] > 1 && p.indexOf(i) < p.indexOf(same); }); }; if (!Array.isArray(t) || t.slice().sort().join() !== q.map(function (a, i) { return i; }).join() || !slip(t)) no('needs `trap`: an order where one that grows stands before the one that stays'); return { kind: 'parade', q: q, v: v, order: order, t: t, slip: slip };
    },
    data: function () { return { g: [] }; },
    say: function () { return 'All are the same size now. Lead them to the gates, small to big!'; },
    ask: function () { return 'Who will be small and who will be big after the pump?'; }, action: function () { return 'Start the pump!'; },
    win: function (r) { return 'Under 1 shrinks, ' + frac(r.q[r.v.indexOf(1)][0], r.q[r.v.indexOf(1)][1]) + ' stays, and over 1 grows.'; },
    why: function (r) { var i = r.v.indexOf(Math.max.apply(0, r.v)); return frac(r.q[i][0], r.q[i][1]) + ' is more than 1. That one gets bigger than it was.'; },
    how: function () { return ['Every pup has its own pump number.', 'Drag each pup to a gate. The smallest goes left.']; },
    lesson: function (r) { return ['Look at the top and the bottom number.', 'Top is smaller: it shrinks. Top is the same: it stays.', { at: r.q.length - 1, say: 'Top is bigger: more than 1, so it grows!' }]; },
    steps: function (r, slip) { return (slip ? r.t : r.order).map(function (i, k) { return { drag: 'm' + i, to: 'g' + k }; }); },
    check: function (r, d) { return d.g.length === r.q.length && d.g.every(function (i, k) { return i === r.order[k]; }); }, trap: function (r, d) { return d.g.length === r.q.length && d.g.every(function (i) { return i >= 0; }) && r.slip(d.g); }, ready: function (r, d) { return d.g.length === r.q.length && d.g.every(function (i) { return i >= 0; }); },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, n = r.q.length, W = 96 / n, shown = false, U = n === 4 ? 0.98 : 1.150, sp = [], zs = [], phase = '', H0 = 17 * U;
      var svg = function (i, k, mood) { var w = W - 2, h = 34; return '<svg viewBox="' + -w / 2 + ' -31 ' + w + ' 34" style="width:100%;height:100%;overflow:visible">' + pup(-2 * k + (k > 1.300 ? -1.500 : 0), 1, U * k, HUES[(i * 2 + X.index) % 7], mood) + timesTag(-1, k > 1.200 ? -H0 * k - 7 : -H0 * Math.max(k, 0.9) - 7, 0.72, r.q[i][0], r.q[i][1]) + '</svg>'; };
      r.order.forEach(function (i, k) { zs.push(st.zone({ id: 'g' + k, x: 2 + k * W, y: 64, w: W, h: 38, look: 'ghost', align: 'end', capacity: 1, swap: true, accepts: 'pup', showLabel: false, label: 'Gate ' + (k + 1), z: 5, onDrop: function (p) { p.pop(); sound('pop'); } })); });
      r.q.forEach(function (q, i) { sp.push(X.g(st.sprite({ id: 'm' + i, html: svg(i, 1, ''), w: W - 2, h: 34, x: 2 + (i + 0.5) * W, y: 45, z: 14, drag: true, kind: 'pup', label: 'A pup, times ' + q[0] + '/' + q[1] }))); });
      st.on('change', function () { if (X.won() || !X.started()) return; var g = zs.map(function (z) { return z.sprites.length ? +z.sprites[0].id.slice(1) : -1; }); if (g.join() !== d.g.join()) { if (shown) X.wave += 1; shown = false; d.g = g; d.moved = g.some(function (v) { return v >= 0; }); X.say(X.askFor()); X.draw(); } });
      return {
        draw: function () {
          var s = party(X), done = X.won(), go = done || shown, k; s += D.rect(0, 101, 100, 4, '#e9cf9a') + D.rect(0, 101, 100, 1, '#fff3d0');
          for (k = 0; k < n; k++) { var x = 2 + (k + 0.5) * W, h = H0 * r.v[r.order[k]] + 3, w = W * 0.44, c = ['#ffd23f', '#ff9440', '#ff5d73', '#b36bf0'][k]; s += D.path('M' + (x - w) + ' 101v' + -(h - 6) + 'q0 -6 6 -6h' + (w * 2 - 12) + 'q6 0 6 6v' + (h - 6), 'rgba(255,253,244,.6)', 'stroke="' + c + '" stroke-width="2.400"'); for (var j = 0; j < 4; j++) s += D.circ(x - w + j * w * 2 / 3, 101 - h + (j % 3 ? 0 : 3), 1.500, HUES[(j + k) % 7]); s += D.rect(x - 9, 105.500, 18, 6.600, c, 2) + K.txt(x, 110.300, k === 0 ? 'smallest' : k === n - 1 ? 'biggest' : k + 1, k === 0 || k === n - 1 ? 3.500 : 4.500, INK); }
          var now = go ? (done ? 'done' : 'shown') : ''; if (now !== phase) { phase = now; sp.forEach(function (p, i) { var gate = d.g.indexOf(i), tight = go && gate >= 0 && r.v[i] > r.v[r.order[gate]] + 0.01; p.set({ html: svg(i, go ? r.v[i] : 1, done ? 'yay' : tight ? 'wow' : ''), w: W - 2, h: 34 }); if (tight) p.shake(); }); }
          V.set(s);
        },
        point: function () { if (!X.help) return X.teach >= 1 && !d.moved ? [sp[0].x + 2, sp[0].y + 6] : null; for (var k = 0; k < n; k++) if (d.g[k] !== r.order[k]) return [sp[r.order[k]].x + 2, sp[r.order[k]].y + 6]; return null; },
        miss: function () { shown = true; sound('toot'); var i = d.g.filter(function (m, k) { return r.v[m] > r.v[r.order[k]] + 0.01; })[0], k = d.g.indexOf(i); fx.shake(st, 0.9); X.say('Squeak! The ×\u00a0' + frac(r.q[i][0], r.q[i][1]) + ' pup is stuck in its gate.'); fx.boom(st, 'star', 2 + (k + 0.5) * W, 84, { n: 12 }); soon(X, 6200, function () { shown = false; }); },
        win: function () { sound('toot'); X.say('What a parade! Everybody fits.'); cheer(X, 50, 84); }
      };
    }
  };
  // -------------------------------------------------------------- times a part: what is still there, not what goes
  var part = function (o, n, no, top) { if (o.done && o.bunch) no('uses `done` with dog or tall'); var q = o.by, a = isF(q) ? n * q[0] / q[1] : 0; if (!isF(q) || q[0] >= q[1] || !whole(n, 3, top) || a % 1 || a * 2 === n) no('needs a whole number up to ' + top + ' and `by`, a fraction under 1 (not a half) that gives a whole number'); return { n: n, a: q[0], b: q[1], ans: a, t: n - a, from: o.done ? n - a : n, one: n / q[1] }; };
  var whyPart = function (r) { return (r.from < r.n ? 'They let ' : 'You let ') + frac(r.a, r.b) + ' go. Times ' + frac(r.a, r.b) + ' means ' + frac(r.a, r.b) + ' is what stays.'; };
  var lessonPart = function (thing) { return function (r) { return [r.n + ' ' + thing + ' in ' + r.b + ' equal parts: ' + r.one + ' in each part.', 'Times ' + frac(r.a, r.b) + ' keeps ' + (r.a === 1 ? 'just 1 part' : r.a + ' parts') + '. The rest goes.', { at: r.from - r.ans, say: r.ans + ' stay. Less than ' + r.n + ', because ' + frac(r.a, r.b) + ' is under 1.' }]; }; };
  var signs = function (r) { return { check: function (q, d) { return d.n === q.ans; }, trap: function (q, d) { return d.n === q.t; }, ready: function (q, d) { return q.from < q.n || d.n !== q.n; }, data: function (q) { return { n: q.from }; } }; }, mixin = function (m) { var b = signs(), k; for (k in b) if (!m[k]) m[k] = b[k]; return m; };
  var win = function (r) { return frac(r.a, r.b) + ' × ' + r.n + ' = ' + r.ans + '. Only ' + frac(r.a, r.b) + ' of it is still there.'; };
  var tellPart = function (r, d) { return d.n === r.t || d.n === r.ans ? null : d.n > r.ans ? 'Still more than ' + frac(r.a, r.b) + ' of ' + r.n + '. One part of ' + r.b + ' is ' + r.one + '.' : 'Now it is less than ' + frac(r.a, r.b) + ' of ' + r.n + '. One part of ' + r.b + ' is ' + r.one + '.'; };

  // the taps. When somebody already took the part away, leaving it like that is the slip: one out, one in
  var mend = function (r, slip, out, back) { return slip && r.from === r.t ? [{ tap: out }, { tap: back }] : taps(out, r.from - (slip ? r.t : r.ans)); };

  // a long balloon dog. The air goes out at the tail
  MODES.dog = mixin({
    read: function (o, no) { var r = part(o, o.dog, no, 14); r.kind = 'dog'; return r; },
    say: function () { return 'Push the tail in to let the air out. Then the dog tries its new bed!'; },
    ask: function (r) { return 'This dog is ' + r.n + ' puffs long. Make it ' + frac(r.a, r.b) + ' times as long.'; }, action: function () { return 'Into bed!'; }, win: win, why: whyPart, tell: tellPart, lesson: lessonPart('puffs'),
    how: function (r) { return ['Push the tail. Every time, one puff of air goes out.', 'Stop when only ' + frac(r.a, r.b) + ' of the dog is there.']; },
    steps: function (r, slip) { return mend(r, slip, 'out', 'in'); },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, x1 = 88, u = 78 / r.n, Y = 63, Y0 = 41, shown = false, set = function (v) { if (v < 1 || v > r.n) { sound('no'); return; } if (shown) X.wave += 1; shown = false; if (v < d.n) fx.boom(st, 'smoke', x1 - v * u - 3, Y, { n: 6, size: 0.5 }); sound(v < d.n ? 'air' : 'pop'); d.n = v; d.moved = true; };
      X.key('out', 'air out', 28, 38, X.teach > 0, 'Let one puff of air out', function () { set(d.n - 1); }, 4.800, 111, 11); X.key('in', 'pump', 72, 38, false, 'Pump one puff back in', function () { set(d.n + 1); }, 4.800, 111, 11);
      K.touch(st, { x: 0, y: 52, w: 97, h: 27, z: 12, dir: 'h', on: live(X), at: function () { return [x1 - d.n * u - 2.500, Y + 8]; }, value: function () { return d.n; }, want: function (x) { return Math.max(1, Math.min(r.n, Math.round((x1 - x) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var s = party(X), done = X.won(), go = done || shown, help = X.teach >= 1 || X.help || done, i, c = '#ff9440', big = d.n > r.ans, L = d.n * u, by = 92, y = go ? by - 5.500 : Y, ry = Math.min(4.600, u * 0.55), x0 = x1 - L;
          // the dog as it was: a dashed shadow, in equal parts while there is help
          s += K.txt(x1 - r.n * u, Y0 + 8.200, 'it was ' + r.n + ' puffs', 3.700, INK, 'start') + timesTag(88, 33.500, 0.82, r.a, r.b); for (i = 0; i < r.n; i++) { var g = Math.floor((r.n - 1 - i) / r.one); s += D.oval(x1 - (r.n - i - 0.5) * u, Y0, u * 0.5, 3, help ? HUES[g % 7] : '#ffffff', 'opacity="' + (help ? 0.55 : 0.6) + '" stroke="#fff" stroke-width=".4"'); } if (help) for (i = 0; i <= r.b; i++) s += D.line(x1 - i * r.one * u, Y0 - 4.200, x1 - i * r.one * u, Y0 + 4.200, '#e8385a', 0.7);
          // the bed: just as long as it should be
          if (go) s += D.rect(x1 - r.ans * u - 1.500, by - 1.500, r.ans * u + 3, 5.500, '#8a5a34', 1.500) + D.rect(x1 - r.ans * u - 0.8, by - 3, r.ans * u + 1.600, 3, '#fff3d0', 1.200) + D.rect(x1 - r.ans * u - 3.200, by - 9, 2.400, 13, '#6f4527', 1) + D.rect(x1 + 0.8, by - 9, 2.400, 13, '#6f4527', 1); else s += K.txt(50, 92, X.teach >= 1 || X.help ? d.n + (d.n === 1 ? ' puff now' : ' puffs now') : '', 5, '#ffffff');
          var dog = D.path('M' + (x0 + 0.5) + ' ' + y + 'q-4 -1 -4.500 -5', 'none', 'stroke="' + P.dark(c, 0.15) + '" stroke-width="1.700"'); [x0 + u * 0.4, x0 + u * 0.4 + 2.400, x1 - u * 0.5 - 2.400, x1 - u * 0.5].forEach(function (lx, k) { dog += puff(Math.max(x0 + 0.5, lx), y + ry + 1.200, 1.200, 2.600, k % 2 ? c : P.dark(c, 0.12)); }); for (i = 0; i < d.n; i++) dog += puff(x1 - (i + 0.5) * u, y, u * 0.53, ry, i % 2 ? c : '#ffa75e');
          dog += puff(x1 + 2, y - ry - 1.600, 3.600, 3.200, c) + puff(x1 - 0.8, y - ry - 1.200, 1.300, 3, P.dark(c, 0.2)) + puff(x1 + 6, y - ry - 0.8, 2.200, 1.600, '#ffa75e') + D.circ(x1 + 8, y - ry - 1.300, 0.8, INK) + (done ? D.path('M' + (x1 + 2.200) + ' ' + (y - ry - 1.900) + 'q1 -1.300 2 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : D.circ(x1 + 3.200, y - ry - 2.200, shown ? 1.300 : 1, '#fff') + D.circ(x1 + 3.500, y - ry - 2.200, 0.55, INK));
          s += '<g ' + (shown && big && !fx.calm ? 'class="k-shake"' : '') + '>' + dog + '</g>'; if (shown && big) s += D.arrow(x0 + 1, by + 6, x1 - r.ans * u - 3, by + 6, '#e8385a', 0.9) + D.arrow(x1 - r.ans * u - 3, by + 6, x0 + 1, by + 6, '#e8385a', 0.9); V.set(s);
        },
        point: function () { return X.help || (X.teach >= 1 && !d.moved) ? d.n > r.ans ? [33, 117] : d.n < r.ans ? [76, 117] : null : null; },
        miss: function () { shown = true; sound('toot'); fx.shake(st, 0.6); X.say(d.n > r.ans ? 'Bonk! The dog hangs out of its bed.' : 'So tiny! The dog got lost in its bed.'); soon(X, 5400, function () { shown = false; }); },
        win: function () { X.say('Snug! ' + r.ans + ' puffs, and it fits.'); cheer(X, 70, 84); }
      };
    }
  });
  // balloons that lift a mouse to its window
  MODES.bunch = mixin({
    read: function (o, no) { var r = part(o, o.bunch, no, 24); r.kind = 'bunch'; return r; },
    say: function () { return 'Tap or swipe balloons, and they fly away. Keep just enough for the mouse!'; },
    ask: function (r) { return 'Milo holds ' + r.n + ' balloons. He needs ' + frac(r.a, r.b) + ' times as many.'; }, action: function () { return 'Lift off!'; }, win: win, why: whyPart, tell: tellPart, lesson: lessonPart('balloons'),
    how: function (r) { return ['Tap a balloon or swipe over a few, and they fly away.', 'Stop when only ' + frac(r.a, r.b) + ' of them are there.']; },
    steps: function (r, slip) { var o = [], i, k = r.n - (slip ? r.t : r.ans); for (i = 0; i < k; i++) o.push({ tap: 'p' + (r.n - 1 - i) }); return o; },
    data: function (r) { return { n: r.n, off: [] }; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, cols = r.n > 21 ? 8 : r.n > 15 ? 7 : 6, rows = Math.ceil(r.n / cols), shown = false, rise = 0, at = function (i) { var row = Math.floor(i / cols), n = Math.min(cols, r.n - row * cols); return [50 + (i % cols - (n - 1) / 2) * [13.600, 12.400, 11.700][cols - 6], 39 + row * 12.600 + (i % cols % 2 ? 1 : -0.6)]; }, help = function () { return X.teach >= 1 || X.help; }, hue = function (i) { return help() || X.won() ? HUES[Math.floor(i / r.one) % 7] : '#ff5d73'; };
      var i; for (i = 0; i < r.n; i++) (function (i) { var p = at(i); K.hot(X, 'p' + i, p[0], p[1], 11, 11.500, 'Balloon ' + (i + 1), function () { if (d.off.indexOf(i) >= 0) return; if (d.n <= 1) { sound('no'); X.say('Milo needs at least one!'); return; } if (shown) X.wave += 1; shown = false; rise = 0; d.off.push(i); d.n = r.n - d.off.length; d.moved = true; sound('pop'); fx.fly(st, '', p, [p[0] + (i % 2 ? 9 : -9), -8], { html: '<svg viewBox="-8 -9 16 18" style="width:100%">' + puff(0, 0, 5.500, 6.500, hue(i)) + '</svg>', size: 13, ms: 900, high: 0 }); if (help()) fx.note(st, 50, 92, d.n, '#ffffff'); }); })(i);
      // a finger that swipes over the balloons lets every one go that it meets
      K.touch(st, { x: 1, y: 31, w: 98, h: rows * 12.600 + 3, z: 12, on: live(X), value: function () { return -1; }, want: function (x, y) { for (var j = 0; j < r.n; j++) { var p = at(j); if (d.off.indexOf(j) < 0 && Math.abs(p[0] - x) < 5.600 && Math.abs(p[1] - y) < 6.200) return j; } return NaN; }, set: function (j) { var sp = st.sprites['p' + j]; if (sp) sp.el.click(); } });
      X.key('back', 'one back', 78, 36, false, 'Get one balloon back', function () { if (!d.off.length) { sound('no'); return; } if (shown) X.wave += 1; shown = false; rise = 0; d.off.pop(); d.n = r.n - d.off.length; d.moved = d.off.length > 0; sound('tick'); }, 4.600, 111, 11);
      return {
        draw: function () {
          var s = '', done = X.won(), i, lift = done ? 17 * rise : shown ? (d.n > r.ans ? 34 : -1) * rise : 0, mx = 50, my = 103 - Math.max(0, lift), gone = shown && d.n > r.ans && rise === 1;
          // the little house with the window that is just right
          s += D.rect(80, 74, 18, 26, '#fff3d0', 1) + D.poly([[77.500, 75], [89, 66], [100.500, 75]], '#e8385a') + D.rect(84.500, 80, 9, 8, '#6fc3ee', 1, 'stroke="#fff" stroke-width="1"') + D.line(89, 80, 89, 88, '#fff', 0.7) + D.rect(83.500, 88, 11, 1.600, '#b9763f', 0.6);
          for (i = 0; i < r.n; i++) if (d.off.indexOf(i) < 0) { var p = at(i), py = p[1] - (done ? lift * 0.4 : Math.max(0, lift)); s += D.path('M' + p[0] + ' ' + (py + 6) + 'Q' + (p[0] * 0.4 + mx * 0.6) + ' ' + (py + 24) + ' ' + mx + ' ' + (my - 9), 'none', 'stroke="#7a8aa0" stroke-width=".35"'); } for (i = 0; i < r.n; i++) { var q = at(i); if (d.off.indexOf(i) < 0) { var qy = q[1] - (done ? lift * 0.4 : Math.max(0, lift)); s += D.poly([[q[0], qy + 5], [q[0] - 1, qy + 6.800], [q[0] + 1, qy + 6.800]], P.dark(hue(i), 0.25)) + puff(q[0], qy, 4.900, 5.700, hue(i)); } else s += D.oval(q[0], q[1], 4.900, 5.700, 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.300 1.200" opacity=".7"'); }
          s += D.pic('🐭', mx, my - 4, 14, (done || (shown && !fx.calm)) ? 'class="k-bob"' : ''); if (gone) s += '<g class="k-pop">' + D.rect(18, 76, 30, 9, '#ffffff', 3.500) + K.txt(33, 82, 'Too hiiigh!', 4.200, INK) + '</g>'; if (shown && d.n < r.ans) s += '<g class="k-pop">' + D.rect(12, 82, 30, 9, '#ffffff', 3.500) + K.txt(27, 88, 'I am stuck.', 4.200, INK) + '</g>';
          s += timesTag(11, 96, 0.95, r.a, r.b) + K.txt(24, 97.500, help() || done ? 'of ' + r.n : '', 4.200, '#fff', 'start'); V.set(s);
        },
        point: function () { if (!(X.help || (X.teach >= 1 && !d.moved))) return null; if (d.n < r.ans) return [82, 117]; if (d.n === r.ans) return null; for (var i = r.n - 1; i >= 0; i--) if (d.off.indexOf(i) < 0) return [at(i)[0] + 1, at(i)[1] + 6]; return null; },
        miss: function () { shown = true; rise = fx.calm ? 1 : 0; var mine = X.wave, k; for (k = 1; k <= 14; k++) (function (k) { X.sk.after(k * 50, function () { if (mine !== X.wave || !shown) return; rise = k / 14; X.draw(); }); })(k); sound('toot'); X.say(d.n > r.ans ? 'Whoa! ' + d.n + ' balloons, and Milo flies past his window!' : 'Only ' + d.n + '? Milo does not leave the ground.'); soon(X, 5800, function () { shown = false; rise = 0; }); },
        win: function () { rise = 1; X.say('Up he goes, right to his window!'); cheer(X, 50, 60); }
      };
    }
  });
  // an elephant that gets small when you press it down
  MODES.tall = mixin({
    read: function (o, no) { var r = part(o, o.tall, no, 24); r.kind = 'tall'; return r; },
    say: function () { return 'Press the elephant down until it is the right height. Then open the door!'; },
    ask: function (r) { return 'Ella is ' + r.n + ' feet tall. Make her ' + frac(r.a, r.b) + ' times as tall.'; }, action: function () { return 'Open the door!'; }, win: win, why: whyPart, tell: tellPart, lesson: lessonPart('feet'),
    how: function (r) { return ['Pull down to press the air out.', 'Stop when Ella is ' + frac(r.a, r.b) + ' times as tall as before.']; },
    steps: function (r, slip) { return mend(r, slip, 'less', 'more'); },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, base = 99, u = 66 / r.n, shown = false, y = function (v) { return base - v * u; }, set = function (v) { if (v < 1 || v > r.n) { sound('no'); return; } if (shown) X.wave += 1; shown = false; if (v < d.n) fx.boom(st, 'smoke', 40, y(v), { n: 5, size: 0.5 }); sound(v < d.n ? 'air' : 'pop'); d.n = v; d.moved = true; };
      X.key('less', '▼ press', 28, 38, X.teach > 0, 'Press her down one foot', function () { set(d.n - 1); }, 4.800, 111, 11); X.key('more', '▲ pump', 72, 38, false, 'Pump her up one foot', function () { set(d.n + 1); }, 4.800, 111, 11);
      K.touch(st, { x: 12, y: 29, w: 60, h: 73, z: 12, dir: 'v', on: live(X), at: function () { return [66, y(d.n)]; }, value: function () { return d.n; }, want: function (x, py) { return Math.max(1, Math.min(r.n, Math.round((base - py) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var s = party(X), done = X.won(), go = done || shown, help = X.teach >= 1 || X.help || done, i, H = d.n * u, k = H / 20, dh = r.ans * u, wide = Math.min(k, 2.100);
          // the ruler, in equal parts while there is help
          s += D.rect(3, y(r.n) - 1, 8.500, r.n * u + 1, '#fff3d0', 1, 'stroke="#b9763f" stroke-width=".6"'); for (i = 0; i <= r.n; i++) { if (help && i < r.n && i % r.one === 0) s += D.rect(11.800, y(i + r.one) + 0.4, 2.400, r.one * u - 0.8, HUES[(i / r.one) % 7], 0.6); s += D.line(8.500, y(i), 11.500, y(i), '#8a5a34', 0.5); if (i && (r.n <= 12 || i % 2 === 0)) s += K.txt(5.800, y(i) + 1.400, i, 3.500, INK); }
          s += D.line(12, y(r.n), 66, y(r.n), '#e8385a', 0.7, 'stroke-dasharray="1.600 1.200"') + D.rect(15, y(r.n) - 3, 19, 6, '#e8385a', 1.500) + K.txt(24.500, y(r.n) + 1.400, 'she was ' + r.n, 3.500, '#fff');
          // her new house. The door is closed until she tries it
          s += D.rect(72, base - 60, 27, 60, '#cfe9ff', 1.500, 'stroke="#5a8ab0" stroke-width=".8"') + D.poly([[69, base - 60], [85.500, base - 70], [102, base - 60]], '#4b7fd0') + (go ? '' : timesTag(85.500, 50, 0.95, r.a, r.b)); if (go) s += D.path('M76 ' + base + 'v' + -(dh - 3) + 'q0 -3 3 -3h13q3 0 3 3v' + (dh - 3) + 'z', '#22384a', 'stroke="#ffd23f" stroke-width="1"'); else s += D.rect(75, base - 24, 21, 24, '#8fb8dc', 1.500) + K.txt(85.500, base - 9, '?', 11, '#fff');
          if (go && !done && d.n > r.ans) s += D.line(13, y(r.ans), 76, y(r.ans), '#ffd23f', 0.8, 'stroke-dasharray="1.600 1.200"');
          s += P.at(done ? 58 : 39, base, 1, '<g transform="scale(' + wide.toFixed(3) + ' ' + k.toFixed(3) + ')">' + eleph(-1, 0, 1, '#b79cf5', done ? 'yay' : shown ? 'wow' : '') + '</g>'); if (!go && help) s += D.text(62, y(d.n) + (d.n === r.n ? 9 : -3), d.n + ' feet', 4.400, '#fff', 'middle', INK); V.set(s);
        },
        point: function () { return X.help || (X.teach >= 1 && !d.moved) ? d.n > r.ans ? [33, 117] : d.n < r.ans ? [76, 117] : null : null; },
        miss: function () { shown = true; sound('thud'); if (d.n > r.ans) { fx.shake(st, 1.100); fx.boom(st, 'star', 72, y(r.ans) - 2, { n: 12 }); } X.say(d.n > r.ans ? 'Bonk! Ella is ' + d.n + ' feet. The door is not that tall!' : 'Ella is so small now, the mice are taller.'); soon(X, 5400, function () { shown = false; }); },
        win: function () { X.say('She walks right in. ' + r.ans + ' feet tall!'); cheer(X, 60, 84); }
      };
    }
  });
  S.shell.add('balloonzoo', function (spec) {
    sky = spec.sky === 'evening' ? 'evening' : 'day'; var m = function (r) { return MODES[r.kind]; }, call = function (k) { return function (G, x) { return m(G.r)[k](G.r, x); }; };
    return K.build('balloonzoo', spec, {
      picks: ['🍦', '🍭', '🍿', '🍓', '🍩', '🍉'], pickKey: 'treats', pickLabel: 'Take this snack to the zoo', lines: ['Pick a snack for the zoo!', 'Blow up a balloon! Tap 3 times.'], intro: 'Pick a snack for the zoo. Then blow up a balloon!', host: '🎈', hostLabel: 'Puff the balloon bear', emoji: '🎈', done: 'The zoo is full of air and happy!', last: 'Last animals of the day. You can do it!', askSize: 4.200, cheerAt: [50, 32],
      like: function (r) { return r.kind; },
      read: function (o, name) { var no = function (t) { fail('balloonzoo', name + ' ' + t); }, k = ['roof', 'snake', 'parade', 'dog', 'bunch', 'tall'].filter(function (q) { return o[q]; })[0]; if (!k || !MODES[k]) no('needs `roof`, `snake`, `parade`, `dog`, `bunch` or `tall`'); return MODES[k].read(o, no); },
      data: function (G) { return m(G.r).data(G.r); }, say: call('say'), ask: call('ask'), action: call('action'), win: call('win'), why: call('why'), how: call('how'), lesson: call('lesson'), steps: call('steps'),
      tell: function (G, d) { return m(G.r).tell ? m(G.r).tell(G.r, d) : null; }, check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { return MODES[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 25, 100, 92), one = function (n) { var k = 0.5 + n * 0.22; return '<svg viewBox="-24 -30 48 60" style="width:100%;height:100%;overflow:visible">' + D.path('M0 ' + 20 * k + 'q-3 6 1 14', 'none', 'stroke="#7a8aa0" stroke-width=".9"') + D.poly([[0, 18 * k], [-3, 18 * k + 4], [3, 18 * k + 4]], '#c22a48') + puff(0, 0, 17 * k, 19 * k, '#ff5d73') + eyes(0, -2, 2.200 * k, n === 2 ? 'wow' : n > 2 ? 'yay' : '') + '</svg>'; };
        X.play({ html: one(0), w: 48, h: 60, x: 50, y: 66, label: 'A balloon', hand: [56, 78], onTap: function (n, sp) { sp.set({ html: one(n), w: 48, h: 60 }); sound('toot'); if (n === 3) { fx.boom(X.stage, 'confetti', 50, 60, { n: 40 }); } } });
        // while the child picks: two animals wait for the snack
        var hello = K.view(X, 0, 25, 100, 92, 3, true), sc = MODES[X.r.kind].scene(X, V), draw = sc.draw;
        sc.draw = function () { hello.set(X.step() === 0 ? tower(24, 94, 4, 12, { c: '#ffc42e', ears: 'horn', mood: '' }) + eleph(66, 94, 1.700, '#b79cf5', 'wow') + D.pic(X.pick(), 41, 76, 12, fx.calm ? '' : 'class="k-bob"') : ''); draw(); }; return sc;
      }
    });
  });
})();
