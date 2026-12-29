/* Sidekick game shell: towers. Level the Towers. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   For the mean as a fair share and the median as the middle one. Beavers in hard hats carry towers of blocks on their heads. All drawn to scale.

       towers: [2, 6, 4]              not fair! The child takes blocks off the tall towers and puts them on the short ones until every beaver carries the same (4).
                                      Dumpy the dumpster sleeps in the corner. He eats every block he gets, and burps them out again: they were for the beavers.
                                      trap: 6 (or the height the known slip makes: everybody at 2 and the rest for Dumpy)
       towers: [...], call: true      say it first. The blocks stay where they are, and the child pulls a laser line to the height that every tower will have.
                                      Then the blocks above the line fly into the holes under it. Too low: some are left over. Too high: some holes stay empty.
       line: [5, 2, 8, 3, 6]          the beavers stand in a jumble. The child carries them into a line, shortest to tallest, and puts the crown on the middle one.
                                      Then the ends sit down in pairs, the shortest with the tallest, until one is left: the median.
                                      The slip is fixed: crowning the one in the middle of the jumble. They line up, and the crown leaves with the wrong one.

     Round keys: towers (3 to 6 heights from 0 to 9 with a whole-number mean) and trap, and call (true: the laser line); or line (3, 5 or 7
                 different heights from 1 to 9, not already in order); teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), blocks (six emoji), sky ('morning' | 'sunset' | 'parade'). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2417', sky = 'morning';
  var HEX = ['#f2605a', '#3f9fe8', '#45b86a', '#f7c12f', '#9a74ea', '#ff9a3c', '#ec79b0', '#35bcb0'];

  /* ------------------------------------------------------------ a beaver. Feet on 0, 0, the flat top of the hat at y -11.6 */
  var beaver = function (hat, mood, arms, bare) {
    var f = P.grad(['#d79c6d', '#b0744a', '#8a5534'], 'ball'), dk = '#6e452c', hd = P.dark(hat, 0.22), s = f.def, ln = function (d, w) { return D.path(d, 'none', 'stroke="' + INK + '" stroke-width="' + (w || 0.5) + '"'); }, up = arms !== false;
    s += bare ? '' : D.oval(0, 0.1, 5.4, 0.9, 'rgba(50,25,10,.28)') + '<g transform="rotate(-32 4.400 -2)">' + D.oval(6.4, -2, 3, 1.5, '#7a5038') + D.path('M4.600 -2.600l3.400 1.200M5.400 -3.200l3 1.100M4.400 -1.600l3 1.100', 'none', 'stroke="#5a3826" stroke-width=".3"') + '</g>';
    s += D.oval(-2.3, -0.5, 2, 0.9, dk) + D.oval(2.3, -0.5, 2, 0.9, dk) + D.oval(0, -3.5, 4.4, 3.5, f.url) + D.oval(0, -2.9, 2.8, 2.5, '#efcda4') + D.circ(-3.9, -8.4, 1.1, '#a56b45') + D.circ(3.9, -8.4, 1.1, '#a56b45') + D.oval(0, -6.9, 4.5, 3.5, f.url);
    s += D.oval(0, -5.5, 2.7, 1.7, '#f6dcbb') + D.oval(0, -6.6, 0.95, 0.6, INK) + (mood === 'happy' || mood === 'wow' ? D.path('M-1.500 -5.300q1.500 .5 3 0 -.2 1.900 -1.500 1.900t-1.500 -1.900z', '#8c2f3c') : mood === 'sweat' ? ln('M-1.600 -4.700q.8 -.8 1.600 0t1.600 0', 0.45) : ln('M-1.500 -5.300q1.500 1 3 0', 0.45));
    if (mood !== 'sweat') s += D.rect(-0.85, -5.2, 0.85, 1.4, '#ffffff', 0.25, 'stroke="#d9c4a8" stroke-width=".15"') + D.rect(0, -5.2, 0.85, 1.4, '#ffffff', 0.25, 'stroke="#d9c4a8" stroke-width=".15"');
    if (mood === 'happy') s += ln('M-2.900 -7.700q.9 -1.300 1.800 0M1.100 -7.700q.9 -1.300 1.800 0', 0.6);
    else if (mood === 'dizzy') s += ln('M-2.700 -8.300l1.500 1.300m0 -1.300l-1.500 1.300M1.200 -8.300l1.500 1.300m0 -1.300l-1.500 1.300', 0.5);
    else if (mood === 'sleep') s += ln('M-2.800 -7.700q.8 .7 1.600 0M1.200 -7.700q.8 .7 1.600 0', 0.5);
    else { var r = mood === 'wow' ? 1.35 : 1.15; s += [-2, 2].map(function (x) { return D.circ(x, -7.8, r, '#ffffff') + D.circ(x + (mood === 'bored' ? 0.35 : 0), -7.7 - (mood === 'sweat' ? 0.4 : 0), 0.62, INK) + D.circ(x + 0.25, -8.05, 0.2, '#ffffff'); }).join('') + (mood === 'bored' ? D.rect(-3.2, -9, 2.4, 1.15, '#b0744a') + D.rect(0.8, -9, 2.4, 1.15, '#b0744a') : ''); }
    if (mood === 'sweat') s += D.path('M5.200 -8.600q1.300 1.900 0 2.600 -1.300 -.7 0 -2.600zM-5.600 -6.800q1.100 1.600 0 2.200 -1.100 -.6 0 -2.200z', '#5cc4ff');
    s += D.path('M-4.300 -9.200q.1 -2.300 2.100 -2.400h4.400q2 .1 2.100 2.400z', hat) + D.rect(-5, -9.6, 10, 1.1, hd, 0.5) + D.rect(-0.7, -11.5, 1.4, 2, '#ffffff', 0.3, 'opacity=".45"');
    s += [-1, 1].map(function (q) { return up ? D.path('M' + q * 3.8 + ' -4.200Q' + q * 6.6 + ' -6 ' + q * 5.1 + ' -10.400', 'none', 'stroke="#a56b45" stroke-width="1.500"') + D.circ(q * 5, -10.9, 0.95, '#8a5534') : D.path('M' + q * 3.8 + ' -4.200q' + q * 2 + ' .8 ' + q * 0.6 + ' 2.500', 'none', 'stroke="#a56b45" stroke-width="1.500"'); }).join('');
    return s;
  };
  // one block of wood, left and top corner at x, y
  var block = function (x, y, w, h, c, more) { return '<g ' + (more || '') + '>' + D.rect(x, y, w, h - 0.3, c, 0.8, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".4"') + D.rect(x + 0.8, y + 0.6, w - 1.6, Math.min(1, h * 0.2), '#ffffff', 0.5, 'opacity=".45"') + D.circ(x + 1.3, y + h - 1.4, 0.35, P.dark(c, 0.35)) + D.circ(x + w - 1.3, y + h - 1.4, 0.35, P.dark(c, 0.35)) + '</g>'; };
  // Dumpy the dumpster. state: sleep, open, chew, burp. n: how many blocks he has in his tummy. Stands on 0, 0, about 18 wide
  var dumpy = function (state, n) {
    var g = P.grad(['#7fd3a6', '#3fa57f', '#2a7a62']), dk = '#1f5c4b', op = state === 'open' ? 30 : state === 'burp' ? 44 : 0, s = g.def + D.oval(0, 0.2, 8.6, 1.2, 'rgba(50,25,10,.28)') + D.circ(-5, -0.8, 1.3, '#3b3f55') + D.circ(5, -0.8, 1.3, '#3b3f55');
    if (op) s += D.path('M-7.600 -8.400L6.600 -8.400L6 -13 -5 -15z', '#7a2438') + D.oval(0.4, -8.8, 4.6, 1.5, '#ff7a9a');
    s += D.path('M-8 -8.800h16l-1.200 7.600q-.2 1 -1.200 1h-11.200q-1 0 -1.200 -1z', g.url, 'stroke="' + dk + '" stroke-width=".5"') + D.path('M-4 -6.800v4.600M4 -6.800v4.600', 'none', 'stroke="' + dk + '" stroke-width=".5" opacity=".5"');
    if (op) s += D.path('M-7.400 -8.900l1.200 1.700 1.300 -1.700zM-3 -8.900l1.200 1.700 1.300 -1.700zM1.600 -8.900l1.200 1.700 1.300 -1.700zM5 -8.900l1 1.500 1.200 -1.500z', '#ffffff');
    s += '<g transform="rotate(' + op + ' 7.600 -9)">' + D.path('M-8.600 -9q.2 -2.600 2.400 -2.600h12.600q2.200 0 2.400 2.600z', '#57bd92', 'stroke="' + dk + '" stroke-width=".5"') + D.circ(-3.6, -12.2, 2, '#ffffff', 'stroke="' + dk + '" stroke-width=".4"') + D.circ(1.4, -12.2, 2, '#ffffff', 'stroke="' + dk + '" stroke-width=".4"')
      + (state === 'sleep' ? D.path('M-5.600 -12.400a2 2 0 0 1 4 0zM-.6 -12.400a2 2 0 0 1 4 0z', '#3fa57f') + D.path('M-5.400 -12.200h3.600M-.4 -12.200h3.600', 'none', 'stroke="' + dk + '" stroke-width=".6"') : D.circ(-3.8, -12.2, 1, INK) + D.circ(1.2, -12.2, 1, INK) + D.circ(-3.5, -12.6, 0.35, '#ffffff') + D.circ(1.5, -12.6, 0.35, '#ffffff')) + '</g>';
    if (n) s += D.circ(0, -4.6, 3.1, '#fff6d8', 'stroke="' + dk + '" stroke-width=".5"') + K.txt(0, -3, n, 4.4, INK);
    else if (state === 'chew') s += D.path('M-2.600 -4.600q2.600 2.400 5.200 0', 'none', 'stroke="' + dk + '" stroke-width=".8"');
    return s;
  };

  K.look('towers', { world: 'none|none|0||wood|2', host: '🦫', fx: 'thud', face: function (m) { return P.at(50, 106, 8, beaver('#ffc42e', m === 'yay' ? 'happy' : m === 'oh' ? 'wow' : 'ok', false, true)) + '<g transform="translate(50 92)"><rect x="-5" y="-4" width="12" height="8" rx="4" fill="#ff7a59"/><circle cx="-3" cy="0" r="5" fill="#ff7a59"/><circle cx="-3" cy="0" r="2" fill="#a83a22"/></g>'; }, art: function (p) {
    var T = p.T, sun = sky === 'sunset', par = sky === 'parade', g = P.grad(sun ? ['#6a5cb0', '#d9779a', '#ffac7c', '#ffe0a8'] : par ? ['#58b7e6', '#a9e0ef', '#fbe9d0'] : ['#6ec5f2', '#b9e6f8', '#fff3d6']), e = P.grad(sun ? ['#c98a63', '#9a5f48', '#6f4238'] : par ? ['#a5d67f', '#6fb35c', '#4c8a4a'] : ['#e8bd84', '#c98f5a', '#9c673d']), s = g.def + e.def + D.rect(0, 0, 100, T, g.url), i, x, y = 118, c = sun ? '#8f6bb0' : '#a9cfe6', cr = sun ? '#ffcf6a' : '#f7b733';
    s += sun ? P.glow(50, 96, 60, '#ffe9a8', 0.8) + D.circ(50, 92, 13, '#fff0bd', 'opacity=".75"') : P.sun(90, 30, 5.5) + P.cloud(14, 31, 0.7) + P.cloud(62, 30, 0.5);
    if (par) { s += P.mountain(18, y, 60, 26, '#8fc0a8') + P.mountain(84, y, 64, 32, '#7fb39d'); for (i = 0; i < 9; i++) s += P.tree(i * 13 - 2, y + 1 + (i % 2), 0.62 + (i % 3) * 0.1, i % 2 ? '#6fbb62' : '#4fa65b'); s += P.bunting(0, 27, 50, 6, ['#f2605a', '#f7c12f', '#3f9fe8', '#45b86a']) + P.bunting(50, 27, 50, 6, ['#f2605a', '#f7c12f', '#3f9fe8', '#45b86a']); }
    else {
      // the toy city that is being built, far away, and the crane
      s += '<g opacity=".55">' + [[6, 26, 12], [19, 34, 11], [33, 22, 13], [48, 30, 11], [62, 20, 13], [76, 38, 12], [91, 27, 13]].map(function (q, j) { var o = D.rect(q[0] - q[2] / 2, y - q[1], q[2], q[1], j % 2 ? c : P.light(c, 0.25), 1), a, b; for (a = 0; a < q[1] / 6 - 1; a++) for (b = 0; b < 3; b++) o += D.rect(q[0] - q[2] / 2 + 1.6 + b * 3.4, y - q[1] + 2.5 + a * 6, 2, 3, sun ? '#ffd98a' : '#ffffff', 0.4, 'opacity=".7"'); return o; }).join('') + '</g>';
      s += '<g opacity=".95">' + D.rect(3, 16, 3.4, y - 16, cr) + D.path('M3 ' + (y - 2) + 'l3.400 -6 -3.400 -6 3.400 -6 -3.400 -6 3.400 -6 -3.400 -6 3.400 -6 -3.400 -6 3.400 -6 -3.400 -6 3.400 -6 -3.400 -6 3.400 -6 -3.400 -6', 'none', 'stroke="' + P.dark(cr, 0.35) + '" stroke-width=".6"') + D.rect(0, 14.6, 62, 2.6, cr, 0.6) + D.line(4.7, 9, 60, 15, P.dark(cr, 0.35), 0.4) + D.rect(2.4, 9, 4.6, 6, P.dark(cr, 0.15), 1) + D.line(54, 17, 54, 24, '#4a4a5a', 0.4) + D.path('M54 24q2.400 .6 2 2.600t-3 1.400', 'none', 'stroke="#4a4a5a" stroke-width=".9"') + '</g>';
    }
    s += D.path('M0 ' + y + 'Q30 ' + (y - 3) + ' 60 ' + y + 'T100 ' + (y - 1) + 'V' + T + 'H0z', e.url); for (i = 0; i < 46; i++) { x = p.rnd() * 100; s += D.oval(x, y + 4 + p.rnd() * 28, 0.4 + p.rnd() * 0.7, 0.3, i % 2 ? '#ffffff' : '#4a2a18', 'opacity=".22"'); }
    if (par) s += D.path('M0 ' + (y - 0.6) + 'H100V' + (y + 9) + 'H0z', '#d8443a') + D.path('M0 ' + (y + 0.8) + 'H100M0 ' + (y + 7.6) + 'H100', 'none', 'stroke="#ffd76a" stroke-width=".8"');
    return s;
  } });

  // a list of moves that turns the heights h into t. What does not fit anywhere goes to the box (-1)
  var moves = function (h, t) { var a = h.slice(), l = [], i, j, k; for (;;) { i = -1; j = -1; for (k = 0; k < a.length; k++) { if (a[k] > t[k] && (i < 0 || a[k] - t[k] > a[i] - t[i])) i = k; if (a[k] < t[k] && (j < 0 || t[k] - a[k] > t[j] - a[j])) j = k; } if (i < 0) break; a[i] -= 1; if (j >= 0) a[j] += 1; l.push([i, j]); } return l; };
  // the next carry that brings a row of heights in order: the longest run that is right already stays where it is. Returns [place from, place to] or null
  var nextMove = function (l) {
    var n = l.length, best = [], m, i, run; for (m = 0; m < 1 << n; m++) { run = []; for (i = 0; i < n; i++) if (m & (1 << i)) run.push(i); if (run.length > best.length && run.every(function (q, j) { return !j || l[run[j - 1]] < l[q]; })) best = run; }
    for (i = 0; i < n; i++) if (best.indexOf(i) < 0) { var rest = l.filter(function (v, j) { return j !== i; }), keep = best.map(function (q) { return l[q]; }), to = 0; rest.forEach(function (v, j) { if (keep.indexOf(v) >= 0 && v < l[i]) to = j + 1; }); return [i, to]; } return null;
  };
  var carry = function (row, a, b) { var r = row.slice(), v = r.splice(a, 1)[0]; r.splice(b, 0, v); return r; };

  S.shell.add('towers', function (spec) {
    sky = ['sunset', 'parade'].indexOf(spec.sky) >= 0 ? spec.sky : 'morning';
    return K.build('towers', spec, {
      picks: ['🟥', '🟦', '🟩', '🟨', '🟪', '🟧'], pickKey: 'blocks', pickLabel: 'Build with this color', lines: ['Pick your block color!', 'Load the beaver! Tap 3 times.'], intro: 'Pick a color. Load the beaver!',
      host: '🦫', hostLabel: 'The foreman, a beaver', emoji: '🧱', done: 'Every tower is sorted out!', last: 'Last towers. You can do it!', askSize: 4.2, finale: 3200, cheerAt: [50, 29],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (Array.isArray(o.towers)) {
          var t = o.towers, sum = t.reduce(function (a, v) { return a + v; }, 0), n = t.length;
          if (n < 3 || n > 6 || !t.every(function (v) { return int(v, 0, 9); }) || sum % n || !sum || !int(o.trap, 1, Math.max.apply(null, t)) || o.trap === sum / n) fail('towers', name + ' needs `towers`: 3 to 6 heights with a whole-number mean, and a `trap` that is not the mean');
          // what the towers look like when everybody gets `trap`: too few, and the rest is left over; too many, and the last ones get none
          var left = sum, slip = t.slice(); t.map(function (v, i) { return i; }).sort(function (a, b) { return t[b] - t[a] || a - b; }).forEach(function (i) { slip[i] = Math.min(o.trap, left); left -= slip[i]; });
          return { mean: true, call: !!o.call, towers: t, n: n, sum: sum, ans: sum / n, trap: o.trap, slip: slip, left: left };
        }
        var l = o.line, ok = Array.isArray(l) && [3, 5, 7].indexOf(l.length) >= 0 && l.every(function (v, i) { return int(v, 1, 9) && l.indexOf(v) === i; });
        if (!ok) fail('towers', name + ' needs `towers`, or `line`: 3, 5 or 7 different heights from 1 to 9');
        var asc = l.map(function (v, i) { return i; }).sort(function (a, b) { return l[a] - l[b]; }), mid = (l.length - 1) / 2;
        if (l[mid] === l[asc[mid]]) fail('towers', name + ': the middle tower as they stand must not be the median');
        return { mean: false, line: l, n: l.length, mid: mid, asc: asc, best: asc[mid], ans: l[asc[mid]] };
      },
      like: function (r) { return r.mean ? (r.call ? 'call' : 'share') : 'line'; },
      data: function (G) { var r = G.r; return r.mean ? { h: r.towers.slice(), box: 0, L: 0 } : { row: r.line.map(function (v, i) { return i; }), crown: -1 }; },
      say: function (G) { return G.r.mean ? G.r.call ? 'Pull the laser line. How tall will every tower be?' : 'Take blocks off the tall towers. Put them on the short ones.' : 'Carry them into a line, shortest to tallest. Then crown the middle one.'; },
      ask: function (G) { return G.r.mean ? G.r.call ? 'Say it first! How many blocks will each beaver get?' : 'Not fair! Share the blocks. Everybody carries the same.' : G.solo ? 'Who gets the crown? Line them up, then crown the middle one!' : 'Line them up, shortest to tallest!'; },
      action: function (G) { return G.r.mean ? G.r.call ? 'Share them!' : 'Is it fair?' : 'Crown it!'; },
      win: function (G) { var r = G.r; return r.mean ? 'Yes! ' + r.sum + ' blocks shared by ' + r.n + ' towers is ' + r.ans + ' each.' : 'Yes! In order, the middle one is ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.mean ? 'The fair share is all the blocks shared out equally: ' + r.sum + ' blocks for ' + r.n + ' towers.' : 'Put them in order first. The middle only counts when they go from shortest to tallest.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r; return r.mean ? r.call ? ['Pull the laser line up.', 'Blocks above it must fill the holes under it.'] : ['Take from the tall ones.', { at: 1, say: 'Give to the short ones!' }] : ['Carry them into a line.', { at: 1, say: 'Shortest to tallest. Then crown the middle one!' }]; },
      lesson: function (G) {
        var r = G.r, give = 0, half = (r.n - 1) / 2; if (r.mean) { r.towers.forEach(function (t) { give += Math.max(0, t - r.ans); }); return [r.call ? r.towers.join(' + ') + ' is ' + r.sum + ' blocks. Share with ' + r.n + ': ' + r.ans + ' each.' : 'Tall towers give. Short towers get. That is fair!', { at: 1, say: r.call ? give + ' above the line, ' + give + (give === 1 ? ' hole' : ' holes') + ' under it. A perfect fit!' : r.towers.join(' + ') + ' is ' + r.sum + ' blocks for ' + r.n + ' beavers.' }].concat(r.call ? [] : [{ at: give, say: r.sum + ' ÷ ' + r.n + ' = ' + r.ans + '. Everybody carries ' + r.ans + ', and none are left.' }]); }
        return ['They stand in a jumble. Now the middle means nothing!', { at: 1, say: 'Line them up: ' + r.asc.map(function (i) { return r.line[i]; }).join(', ') + '.' }, { at: 9, say: half + (half === 1 ? ' is' : ' are') + ' shorter, ' + half + (half === 1 ? ' is' : ' are') + ' taller. So ' + r.ans + ' is the middle.' }];
      },
      steps: function (G, slip) {
        var r = G.r; if (r.mean && r.call) return [{ drag: 'laser', toXY: [92, size(r).top - (slip ? r.trap : r.ans) * size(r).h] }];
        if (r.mean) { var l = moves(r.towers, slip ? r.slip : r.towers.map(function () { return r.ans; })); if (!l.length) { var a = r.towers.indexOf(Math.max.apply(null, r.towers)), b = r.towers.indexOf(Math.min.apply(null, r.towers)); l = [[a, b], [b, a]]; } return l.map(function (m) { return { drag: 'b' + m[0], to: m[1] < 0 ? 'dump' : 'z' + m[1] }; }); }
        var row = r.line.map(function (v, i) { return i; }), out = [], m; if (!slip) while ((m = nextMove(row.map(function (i) { return r.line[i]; })))) { out.push({ drag: 't' + row[m[0]], to: 'p' + m[1] }); row = carry(row, m[0], m[1]); } return out.concat([{ drag: 'crown', to: 'p' + r.mid }]);
      },
      check: function (r, d) { return r.mean ? r.call ? d.L === r.ans : d.box === 0 && d.h.every(function (v) { return v === r.ans; }) : d.crown === r.best; },
      trap: function (r, d) { return r.mean ? r.call ? d.L === r.trap : d.box === r.left && d.h.join() === r.slip.join() : d.crown === r.mid; },
      ready: function (r, d) { return r.mean ? r.call ? d.L > 0 : d.moved : d.crown >= 0; },
      scene: function (X) { return X.r.mean ? share(X) : lineUp(X); }
    });
  });

  // how big the beavers and their blocks are in this round: feet at y 100, everything as big as the tallest tower allows
  var FY = 100, size = function (r) { var tall = Math.max.apply(null, r.towers), sc = r.n < 5 ? 1.24 : r.n < 6 ? 1.1 : 0.98, top = FY - 11.6 * sc, cap = Math.min(9, Math.max(7, tall + 2)); return { sc: sc, top: top, cap: cap, h: Math.min(7.8, (top - 31) / cap) }; };
  var hue = function (X, i) { return HEX[(X.memo.kind + i) % HEX.length]; };
  var go = function (el, frames, ms) { if (fx.calm || !el || !el.animate) return; el.animate(frames, { duration: ms, easing: 'cubic-bezier(.35,.1,.4,1)' }); };
  // the opening step: load the beaver
  var warm = function (X) {
    var st = X.stage, face = function (k) { var s = '', j; for (j = 0; j < k; j++) s += block(-5, -11.6 - (j + 1) * 6.4, 10, 6.4, hue(X, 0), j === k - 1 ? 'class="k-pop"' : ''); return '<svg viewBox="-13 -34 26 36" style="pointer-events:none">' + beaver('#ffc42e', k === 3 ? 'happy' : k ? 'wow' : 'ok', k > 0) + s + '</svg>'; }, first = K.view(X, 0, 22, 100, 102, 3, true), toy;
    toy = X.play({ html: face(0), w: X.gate ? 52 : 12, h: X.gate ? 72 : 12, x: 50, y: X.gate ? 60 : 14, label: 'A beaver with a hard hat', hand: [56, 84], onTap: function (k, sp) { sp.set({ html: face(k), w: 52, h: 72 }); sound('chop'); fx.boom(st, 'dust', 50, 72 - k * 12, { n: 8 }); if (k === 3) fx.shake(st, 0.9); } });
    return function () { first.set(X.step() === 0 ? P.at(50, 92, 2, beaver('#ffc42e', 'ok', false)) : ''); };
  };

  /* ------------------------------------------------------------ the mean: everybody carries the same */
  function share(X) {
    var r = X.r, st = X.stage, d = X.d, n = r.n, call = r.call, W = call ? 80 : 92, pitch = Math.min(18, W / n), mx = call ? 42 : 50, held = -1, run = 0, show = '', fresh = -1, i, S0 = [], box = [], mood = '', drops = [], sit = -1;
    var Z = size(r), TY = Z.top, BH = Z.h, BW = 10 * Z.sc;
    var warmUp = warm(X), V = K.view(X, 0, 22, 100, 102, 3), x = function (i) { return mx + (i - (n - 1) / 2) * pitch; }, top = function (k) { return TY - k * BH; }, DX = 12, DY = 121.5;
    var fill = function () { S0 = r.towers.map(function (h, i) { var l = []; for (var k = 0; k < h; k++) l.push(i); return l; }); box = []; }; fill();
    var sync = function () { d.h = S0.map(function (l) { return l.length; }); d.box = box.length; };
    var calm = function () { run += 1; if (show) { X.wave += 1; show = ''; sit = -1; mood = ''; if (call) { fill(); } else if (box.length && box.back) spill(true); X.say(X.askFor()); } };
    // Dumpy gives everything back to where it came from
    var spill = function () { while (box.length) { var q = box.pop(); S0[q.from].push(q.c); } box.back = false; sync(); };
    var cell = function (c) { return '<svg viewBox="-6.200 -4.800 12.400 9.600">' + block(-BW / 2, -BH / 2, BW, BH, c) + '</svg>'; }, hot = '<div style="width:100%;height:100%"></div>', blocks = [];
    var level = function () { return S0.every(function (l) { return l.length === S0[0].length; }); };

    if (!call) {
      var put = function (from, to) {   // from and to: a tower, or n for Dumpy
        var a = from < n ? S0[from] : box, b = to < n ? S0[to] : box, q; if (from === to || !a.length) return; if (to < n && b.length >= Z.cap) { sound('no'); fx.note(st, x(to), top(Z.cap) + 4, 'too high!'); return; }
        q = a.pop(); if (from === n) q = q.c; b.push(to < n ? q : { c: q, from: from }); fresh = to; d.moved = true; sync(); sound(to < n ? 'chop' : 'pop'); fx.boom(st, to < n ? 'dust' : 'smoke', to < n ? x(to) : DX, to < n ? top(b.length) + 3 : DY - 11, { n: 7, size: 0.8 }); if (to === n) { mood = 'chew'; X.sk.after(700, function () { if (mood === 'chew') { mood = ''; X.draw(); } }); }
        X.say(X.askFor()); if (!X.solo && level() && !box.length) { sound('ding'); X.say(S0[0].length + ' for everybody!'); }
      };
      for (i = 0; i < n; i++) st.zone({ id: 'z' + i, x: x(i) - pitch / 2, y: 26, w: pitch, h: 80, look: 'ghost', showLabel: false, layout: 'free', label: 'The tower of beaver ' + (i + 1), accepts: 'block', onDrop: function (sp, z) { z._remove(sp); held = -1; put(sp.value, +z.id.slice(1)); X.draw(); } });
      st.zone({ id: 'dump', x: 2, y: 107, w: 21, h: 16, look: 'ghost', showLabel: false, layout: 'free', label: 'Dumpy the dumpster', accepts: 'block', onDrop: function (sp, z) { z._remove(sp); held = -1; put(sp.value, n); X.draw(); } });
      for (i = 0; i <= n; i++) (function (i) {
        var sp = X.g(st.sprite({ id: 'b' + i, kind: 'block', value: i, drag: true, html: hot, w: pitch - 1, h: 10, x: i < n ? x(i) : DX, y: 60, z: 12, label: i < n ? 'The top block of tower ' + (i + 1) : 'A block in Dumpy' })); blocks.push(sp);
        // the block jumps to the finger, wherever the tower is touched. With a block picked up, a tap on another tower puts it there
        st.el.addEventListener('pointerdown', function (e) {
          if (st.locked || X.won() || !X.started() || !sp.el.contains(e.target)) return; calm(); if (st.picked && st.picked !== sp && st.picked.kind === 'block') { e.stopPropagation(); e.preventDefault(); st._dropInto(st.picked, st.zones[i < n ? 'z' + i : 'dump'], null, true); return; }
          var p = st.toUnits(e.clientX, e.clientY); held = i; sound('tick'); X.draw(); sp.x = p.x; sp.y = p.y; sp._place(true);
        }, true);
        ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (held === i) { held = -1; X.draw(); } }); });
      })(i);
    } else {
      // the laser: pull the yellow box, or touch the picture where the line should be
      var tall = Math.max.apply(null, r.towers), setL = function (v) { v = Math.max(0, Math.min(tall, v)); calm(); if (v === d.L) return; sound(v > d.L ? 'pop' : 'tick'); d.L = v; d.moved = v > 0; X.say(X.askFor()); }, gl = false;
      var laser = X.g(st.sprite({ id: 'laser', drag: 'free', html: '', w: 13, h: 10.4, x: 92, y: TY, z: 14, label: 'The laser line. Pull it up or down' }));
      laser.el.addEventListener('pointerdown', function () { if (!st.locked) gl = true; }); laser.el.addEventListener('pointermove', function () { if (!laser.el.classList.contains('sk-held')) return; var was = d.L; setL(Math.round((TY - laser.y) / BH)); laser.x = 92; laser.y = Math.max(top(tall), Math.min(TY, laser.y)); laser._place(false); if (was !== d.L) X.draw(); });
      ['pointerup', 'pointercancel'].forEach(function (t) { laser.el.addEventListener(t, function () { gl = false; }); }); laser.el.addEventListener('keydown', function (e) { var q = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (!q || st.locked || X.won() || !X.started()) return; e.preventDefault(); setL(d.L + q); X.draw(); st.changed(); });
      st.on('change', function () { if (X.started() && !X.won()) { gl = false; X.draw(); } });
      K.touch(st, { x: 1, y: 27, w: 84, h: 78, z: 8, on: function () { return X.started() && !X.won() && !show; }, value: function () { return d.L; }, want: function (px, py) { return Math.max(0, Math.min(tall, Math.round((TY - py) / BH))); }, set: function (v) { setL(v); X.draw(); st.changed(); } });
    }
    // the blocks above the line fly into the holes under it, one after the other
    var pour = function (then) {
      run += 1; var my = run, L = d.L, k = 0, one = function () {
        if (my !== run) return; var a = -1, b = -1, j; for (j = 0; j < n; j++) { if (S0[j].length > L && (a < 0 || S0[j].length > S0[a].length)) a = j; if (S0[j].length < L && (b < 0 || S0[j].length < S0[b].length)) b = j; }
        if (a < 0) { X.sk.after(120, function () { if (my === run) { show = 'done'; mood = box.length ? 'chew' : ''; X.draw(); if (then) then(); } }); return; }
        var c = S0[a].pop(), from = [x(a), top(S0[a].length) - 3], to = b >= 0 ? [x(b), top(S0[b].length) - 3] : [DX, DY - 10]; if (b < 0) mood = 'open'; X.draw(); sound('tick'); k += 1;
        fx.fly(st, '', from, to, { html: cell(HEX[(X.memo.kind + c) % HEX.length]).replace('<svg ', '<svg style="width:100%;height:100%;overflow:visible" '), size: 12.4, high: 10, ms: 260, then: function () { if (my !== run) return; if (b >= 0) { S0[b].push(c); fresh = b; } else box.push({ c: c, from: a }); sound('chop'); X.draw(); X.sk.after(40, one); } });
      }; show = 'pour'; one();
    };
    return {
      begin: function () { fresh = -1; },
      draw: function () {
        warmUp(); var on = X.started(), won = X.won(), s = '', j, k, L = call ? d.L : 0, help = X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help, hs = S0.map(function (l, j) { return l.length - (held === j ? 1 : 0); }), hi = Math.max.apply(null, hs), lo = Math.min.apply(null, hs), over = 0, holes = 0, even = hi === lo && held < 0 && !box.length;
        r.towers.forEach(function (t) { over += Math.max(0, t - L); holes += Math.max(0, L - t); });
        for (j = 0; j < n; j++) {
          var h = hs[j], m = won || (even && !X.solo && !call) ? 'happy' : sit === j ? 'dizzy' : show === 'done' && S0[j].length < L ? 'bored' : hi !== lo && h === hi ? 'sweat' : hi !== lo && h === lo ? 'bored' : 'ok';
          var b = beaver('#ffc42e', m, h > 0), sq = sit === j ? [Z.sc * 1.12, Z.sc * 0.74] : [Z.sc, Z.sc]; s += '<g transform="translate(' + x(j) + ' ' + FY + ') scale(' + sq[0].toFixed(3) + ' ' + sq[1].toFixed(3) + ')">' + b + '</g>'; if (m === 'bored' && !show) s += D.path('M' + (x(j) + 6.6) + ' ' + (TY + 1) + 'v-3.600l2.200 -.7v3.400', 'none', 'stroke="#5a3a78" stroke-width=".6"') + D.oval(x(j) + 6, TY + 1.1, 0.85, 0.65, '#5a3a78') + D.oval(x(j) + 8.2, TY + 0.4, 0.85, 0.65, '#5a3a78');
          for (k = 0; k < h; k++) { var up = call && !show && !won && L > 0 && k >= L, y = top(k + 1) + (sit === j ? 11.6 * Z.sc * 0.26 : 0); s += block(x(j) - BW / 2, y, BW, BH, HEX[(X.memo.kind + S0[j][k]) % HEX.length], fresh === j && k === h - 1 ? 'class="k-pop"' : up ? 'opacity=".55"' : ''); }
          if (call && L > 0) for (k = h; k < L; k++) s += D.rect(x(j) - BW / 2 + 0.3, top(k + 1) + 0.3, BW - 0.6, BH - 0.8, show === 'done' ? 'rgba(255,220,214,.85)' : 'rgba(255,255,255,.5)', 0.8, 'stroke="' + (show === 'done' ? '#e03131' : '#6b4a2f') + '" stroke-width=".55" stroke-dasharray="1.500 1.100"') + (show === 'done' ? K.txt(x(j), top(k + 1) + BH / 2 + 1.5, '?', 4.2, '#e03131') : '');
          s += P.plank(x(j), FY + 3.7, 9, 5.4, h, 4.5);
        }
        if (!call && !X.solo && even && on) s += D.line(3, top(hi) - 0.6, 97, top(hi) - 0.6, '#2f9e44', 0.9, 'stroke-dasharray="2.400 1.400"');
        // from the tallest to the shortest
        if (!call && on && help && !won && !show && held < 0 && hi - lo > 1 && !X.demo) { var a = hs.indexOf(hi), z = hs.indexOf(lo), x0 = x(a), y0 = top(hi) - 1, x1 = x(z), y1 = top(lo) - 2, ym = Math.min(y0, y1) - 9; s += D.path('M' + x0 + ' ' + y0 + 'Q' + (x0 + x1) / 2 + ' ' + ym + ' ' + x1 + ' ' + (y1 - 3), 'none', 'stroke="#ffffff" stroke-width="2.600" opacity=".8"') + D.path('M' + x0 + ' ' + y0 + 'Q' + (x0 + x1) / 2 + ' ' + ym + ' ' + x1 + ' ' + (y1 - 3), 'none', 'stroke="#e8590c" stroke-width="1"') + D.poly([[x1 - 2, y1 - 3.4], [x1 + 2, y1 - 3.4], [x1, y1 + 0.4]], '#e8590c'); }
        if (call && on) {
          var yl = top(L); s += D.line(1, yl, 86, yl, '#ff5a3c', 2.6, 'opacity=".25"') + D.line(1, yl, 86, yl, '#ff3d1f', 0.8);
          if ((X.teach >= 1 || X.help) && L > 0 && !show && !won) { var eq = over === holes; s += D.rect(18, 25, 50, 7.4, eq ? '#e4f7cf' : '#fffaf0', 3.7, 'stroke="' + (eq ? '#2f9e44' : '#c9a27c') + '" stroke-width=".6"') + block(21, 26.6, 4.4, 4.2, HEX[X.memo.kind]) + K.txt(31, 30.4, over, 4.8, INK) + K.txt(43, 30.6, eq ? '=' : '≠', 6.4, eq ? '#2f9e44' : '#e8590c') + D.rect(52, 26.7, 4.4, 3.8, 'none', 0.6, 'stroke="#6b4a2f" stroke-width=".6" stroke-dasharray="1.100 .8"') + K.txt(61.6, 30.4, holes, 4.8, INK); }
        }
        var ds = show === 'burp' ? 'burp' : mood === 'open' || held >= 0 ? 'open' : mood === 'chew' ? 'chew' : box.length ? 'chew' : 'sleep'; s += P.at(DX, DY, 0.92, dumpy(ds, box.length)); if (ds === 'sleep' && on) s += D.text(DX + 9, DY - 13, 'z', 3.4, '#ffffff', 'middle', '#5a3a78'); if (show === 'burp') s += D.text(DX + 17, DY - 13, 'BURP!', 5.6, '#ffffff', 'middle', '#2a7a62');
        V.set(s); fresh = -1;
        blocks.forEach(function (sp, i) { var l = i < n ? S0[i].length : box.length, pk = st.picked === sp; if (!l || !on || won) { sp.hide(); return; } sp.show(); if (held === i || pk) { sp.set({ html: cell(HEX[(X.memo.kind + (i < n ? S0[i][l - 1] : box[l - 1].c)) % HEX.length]), w: 12.4, h: 9.6 }); if (pk && held !== i) sp.moveTo(i < n ? x(i) : DX, i < n ? top(l) - 5 : DY - 18); return; } var hh = i < n ? Math.max(10, l * BH + 2) : 14; sp.set({ html: hot, w: i < n ? pitch - 1 : 18, h: hh }); sp.setHome(i < n ? x(i) : DX, i < n ? TY - hh / 2 : DY - 7); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); });
        if (call) { laser.set({ html: '<svg viewBox="-6.500 -5.200 13 10.400">' + D.poly([[-6.4, 0], [-3.4, -2], [-3.4, 2]], '#ff3d1f') + D.rect(-4, -4.6, 10, 9.2, '#ffc42e', 2, 'stroke="#a8742a" stroke-width=".6"') + K.txt(-0.4, 1.8, L || '?', 5.4, INK) + D.path('M3 -1.200l1.200 -1.500 1.200 1.500M3 1.200l1.200 1.500 1.200 -1.500', 'none', 'stroke="' + INK + '" stroke-width=".7"') + '</svg>', w: 13, h: 10.4 }); if (!gl) laser.moveTo(92, top(L)); if (won) laser.lock(); }
        X.go((call ? L > 0 : d.moved) || won ? [61, 114.6, 66, 12.6] : null, call ? 'Share them!' : 'Is it fair?');
      },
      point: function () { if (show || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; if (call) return d.L === r.ans ? null : [92, top(d.L) + 2]; if (level() && !box.length) return null; if (box.length) return [DX, DY - 6]; var h = S0.map(function (l) { return l.length; }), hi = Math.max.apply(null, h); return [x(h.indexOf(hi)), top(hi) + 3]; },
      miss: function () {
        if (call) { var over = 0, holes = 0; r.towers.forEach(function (t) { over += Math.max(0, t - d.L); holes += Math.max(0, d.L - t); }); X.say(d.L + ' for everybody? Let us see!'); pour(function () { X.say(over > holes ? 'Munch! ' + (X.solo ? 'Some blocks' : over - holes + (over - holes > 1 ? ' blocks' : ' block')) + ' left over. The line is too low.' : 'Uh oh! ' + (X.solo ? 'Some holes' : holes - over + (holes - over > 1 ? ' holes' : ' hole')) + ' stay empty. The line is too high.'); X.later(5200, function () { run += 1; show = ''; mood = ''; fill(); X.say(X.askFor()); }); }); return; }
        run += 1; var my = run;
        if (box.length) {
          var k = box.length; show = 'burp'; sound('toot'); fx.shake(st, 1.4); X.say('Burp! ' + (X.solo ? 'Those blocks' : k + (k > 1 ? ' blocks' : ' block')) + (k > 1 || X.solo ? ' were' : ' was') + ' for the beavers. Share them all!'); box.back = true;
          var one = function () { if (my !== run) return; if (!box.length) { X.sk.after(1500, function () { if (my === run) { show = ''; X.draw(); } }); return; } var q = box.pop(); X.draw(); fx.fly(st, '', [DX, DY - 13], [x(q.from), top(S0[q.from].length) - 3], { html: cell(HEX[(X.memo.kind + q.c) % HEX.length]).replace('<svg ', '<svg style="width:100%;height:100%;overflow:visible" '), size: 12.4, high: 16, ms: 340, spin: 360, then: function () { if (my !== run) { return; } S0[q.from].push(q.c); fresh = q.from; sync(); sound('chop'); X.draw(); X.sk.after(60, one); } }); };
          X.sk.after(700, one); return;
        }
        var h = S0.map(function (l) { return l.length; }), hi = Math.max.apply(null, h), lo = Math.min.apply(null, h); show = 'sit'; sit = h.indexOf(hi); sound('chop'); fx.shake(st, 1.6); fx.boom(st, 'smoke', x(sit), FY, { n: 12 });
        X.say(X.solo ? 'Oof! Too heavy for one of them.' : 'Oof! One carries ' + hi + ', one only ' + lo + '. Not fair yet!'); X.later(4600, function () { run += 1; show = ''; sit = -1; X.say(X.askFor()); });
      },
      win: function () {
        var party = function () { for (var j = 0; j < 3; j++) X.sk.after(j * 260, (function (j) { return function () { sound('pop'); go(V.sprite.el.firstChild, [{ transform: 'none' }, { transform: 'translateY(-2.4cqw)' }, { transform: 'none' }], 240); fx.boom(st, 'star', x(Math.min(n - 1, j)), top(r.ans) - 4, { n: 8 }); }; })(j)); X.say(r.ans + (r.ans > 1 ? ' blocks' : ' block') + ' for everybody. That is fair!'); if (X.solo) fx.finale(X); };
        if (call) { X.say(r.ans + ' for everybody? Let us see!'); pour(party); } else party();
      }
    };
  }

  /* ------------------------------------------------------------ the median: in a line, the ends sit down in pairs, and one is left */
  function lineUp(X) {
    var r = X.r, st = X.stage, d = X.d, n = r.n, mid = r.mid, pitch = Math.min(18, 93 / n), G0 = 95, sc = n < 5 ? 1.36 : n < 7 ? 1.2 : 1, B = Math.min(5.6, (55 - 11.6 * sc) / Math.max.apply(null, r.line)), held = -1, R = null, run = 0, told = false, PAIR = ['#3f9fe8', '#ff9a3c', '#9a74ea'], i, kids = [];
    var warmUp = warm(X), V = K.view(X, 0, 22, 100, 102, 3), px = function (k) { return 50 + (k - mid) * pitch; }, hgt = function (i) { return 11.6 * sc + r.line[i] * B; }, wide = Math.min(pitch - 0.6, 12.4 * sc), CY = 112.5;
    var vals = function () { return d.row.map(function (i) { return r.line[i]; }); }, dir = function () { var v = vals(), a = v.every(function (q, j) { return !j || v[j - 1] < q; }), b = v.every(function (q, j) { return !j || v[j - 1] > q; }); return a || b; };
    var calm = function () { run += 1; if (R) { X.wave += 1; if (R.lost) d.crown = -1; R = null; X.say(X.askFor()); } };
    for (i = 0; i < n; i++) st.zone({ id: 'p' + i, x: px(i) - pitch / 2, y: 27, w: pitch, h: 74, look: 'ghost', showLabel: false, layout: 'free', label: 'Place ' + (i + 1) + ' in the line', accepts: ['kid', 'crown'], onDrop: function (sp, z) {
      z._remove(sp); held = -1; var k = +z.id.slice(1); if (sp.kind === 'crown') { d.crown = d.row[k]; sound('ding'); fx.boom(st, 'spark', px(k), G0 - hgt(d.crown) - 5, { n: 10 }); } else { var a = d.row.indexOf(sp.value); if (a !== k) d.row = carry(d.row, a, k); sound('chop'); fx.boom(st, 'dust', px(k), G0, { n: 7 }); }
      d.moved = true; tell(); X.draw(); } });
    var tell = function () { var ok = dir(); X.say(ok && !X.solo ? (d.crown < 0 ? 'In order! Now crown the one in the middle.' : 'The crown is on. Shall we see?') : X.askFor()); if (ok && !told && !X.solo) { sound('ding'); d.row.forEach(function (i, k) { X.sk.after(k * 70, function () { hop(i, 3); }); }); } told = ok; };
    var hop = function (i, up) { go(kids[i].el.firstChild, [{ transform: 'none' }, { transform: 'translateY(-' + up + 'cqw)', offset: 0.45 }, { transform: 'scale(1.05,.95)', offset: 0.85 }, { transform: 'none' }], 320); };
    // with one of them picked up, a tap on another one puts it there
    var grab = function (sp, k) { st.el.addEventListener('pointerdown', function (e) { if (st.locked || X.won() || !X.started() || !sp.el.contains(e.target)) return; calm(); if (st.picked && st.picked !== sp && sp.kind === 'kid') { e.stopPropagation(); e.preventDefault(); st._dropInto(st.picked, st.zones['p' + d.row.indexOf(k)], null, true); return; } held = k; sound('tick'); X.draw(); }, true); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (held === k) { held = -1; X.draw(); } }); }); };
    r.line.forEach(function (v, i) { var sp = X.g(st.sprite({ id: 't' + i, kind: 'kid', value: i, drag: true, html: '', w: wide, h: hgt(i) + 0.6, x: px(i), y: G0 - hgt(i) / 2, z: 10, label: 'A beaver with a tower of ' + v })); kids.push(sp); grab(sp, i); });
    var crown = X.g(st.sprite({ id: 'crown', kind: 'crown', drag: true, emoji: '👑', size: 9.6, x: 50, y: CY, z: 16, label: 'The crown' })); grab(crown, 99);
    var body = function (i, mood, dim) { var h = hgt(i), w = wide, s = '', j, c = hue(X, i), y0 = -11.6 * sc; for (j = 0; j < r.line[i]; j++) s += block(-4.8 * sc, y0 - (j + 1) * B, 9.6 * sc, B, c); s += D.circ(0, y0 - B / 2, 2.45, '#ffffff', 'opacity=".95"') + K.txt(0, y0 - B / 2 + 1.6, r.line[i], 4.6, INK); return '<svg viewBox="' + [-w / 2, -h, w, h + 0.6].join(' ') + '"><g ' + (dim ? 'opacity=".5" transform="scale(1.040 .88)"' : '') + '>' + P.at(0, 0, sc, beaver('#ffc42e', mood, true)) + s + '</g></svg>'; };
    // they line up by themselves, then the shortest and the tallest sit down together, again and again, until one is left
    var reveal = function (then) {
      run += 1; var my = run, sorted = dir(), t0 = sorted ? 250 : 900, hit = -1, k; R = { row: sorted ? d.row.slice() : r.asc.slice(), out: 0, lost: false, done: false }; X.draw(); if (!sorted) { sound('toot'); R.row.forEach(function (i, q) { X.sk.after(q * 60, function () { hop(i, 4); }); }); }
      hit = R.row.indexOf(d.crown); hit = Math.min(hit, n - 1 - hit);   // the pair that takes the crown along, or mid
      var pair = function (k) { X.sk.after(t0 + k * 620, function () { if (my !== run) return; hop(R.row[k], 5); hop(R.row[n - 1 - k], 5); sound('pop'); X.sk.after(260, function () { if (my !== run) return; R.out = k + 1; if (k === hit) { R.lost = true; sound('chop'); fx.shake(st, 1); } X.draw(); }); }); };
      for (k = 0; k < Math.min(mid, hit + 1); k++) pair(k); X.sk.after(t0 + Math.min(mid, hit + 1) * 620 + 120, function () { if (my !== run) return; R.done = true; X.draw(); if (then) then(); });
    };
    var plan = function () { return nextMove(vals()); };
    return {
      draw: function () {
        warmUp(); var on = X.started(), won = X.won(), s = '', k, ok = dir(), row = R ? R.row : d.row, help = X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help;
        for (k = 0; k < n; k++) s += D.oval(px(k), G0 + 0.4, pitch / 2 - 1.2, 1.7, k === mid && (ok || R) && !X.solo ? '#ffd23f' : 'rgba(255,255,255,.55)');
        if (R) for (k = 0; k < R.out; k++) { var dp = 2.6 + (mid - 1 - k) * 2.3; s += D.path('M' + px(k) + ' ' + (G0 + 2.4) + 'v' + dp + 'H' + px(n - 1 - k) + 'v' + -dp, 'none', 'stroke="#ffffff" stroke-width="2"') + D.path('M' + px(k) + ' ' + (G0 + 2.4) + 'v' + dp + 'H' + px(n - 1 - k) + 'v' + -dp, 'none', 'stroke="' + PAIR[k] + '" stroke-width="1.100"'); }
        if (on && !won && (d.crown < 0 || R && R.lost)) s += D.oval(50, CY + 6.4, 12, 1.4, 'rgba(50,25,10,.25)') + D.path('M38 ' + (CY + 3) + 'q12 -4 24 0 1.500 3 -1 4.600 -11 2.400 -22 0 -2.500 -1.600 -1 -4.600z', '#8a4fc0') + D.circ(38.4, CY + 7, 1.1, '#ffd23f') + D.circ(61.6, CY + 7, 1.1, '#ffd23f');
        var m = on && help && !won && !R && held < 0 && !X.demo ? plan() : null; if (m) { var x0 = px(m[0]), x1 = px(m[1]) + (m[1] < m[0] ? -0.5 : 0.5) * pitch, y0 = G0 - hgt(d.row[m[0]]) - 2, pa = 'M' + x0 + ' ' + y0 + 'Q' + (x0 + x1) / 2 + ' ' + Math.max(18, Math.min(y0, 48) - 24) + ' ' + x1 + ' 47'; s += D.path(pa, 'none', 'stroke="#ffffff" stroke-width="2.600" opacity=".8"') + D.path(pa, 'none', 'stroke="#e8590c" stroke-width="1"') + D.poly([[x1 - 2.2, 46.6], [x1 + 2.2, 46.6], [x1, 51]], '#e8590c'); }
        V.set(s);
        kids.forEach(function (sp, i) {
          var k = row.indexOf(i), out = R && (k < R.out || k > n - 1 - R.out), mo = held === i ? 'wow' : out ? 'sleep' : R && R.done && !R.lost && k === mid || won || ok && !X.solo ? 'happy' : 'ok', key = mo + !!out + X.memo.kind; if (sp.__k !== key) { sp.__k = key; sp.set({ html: body(i, mo, out), w: wide, h: hgt(i) + 0.6 }); }
          sp.setHome(px(k), G0 - hgt(i) / 2 + 0.3); if (held !== i) sp.moveTo(sp.homeX, sp.homeY); if (won) sp.lock();
        });
        var c = d.crown, lost = R && R.lost; if (c >= 0 && !lost) crown.setHome(px(row.indexOf(c)), G0 - hgt(c) - 3.6 + (R && (row.indexOf(c) < R.out || row.indexOf(c) > n - 1 - R.out) ? 3 : 0)); else crown.setHome(50, CY); if (held !== 99) crown.moveTo(crown.homeX, crown.homeY); if (won) crown.lock(); crown.float(on && !won && ok && c < 0 && !X.solo);
        X.go(c >= 0 && !lost || won ? [50, 114.4, 72, 12.8] : null, 'Crown it!');
      },
      point: function () { if (R || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var m = plan(); return m && !dir() ? [px(m[0]) + 1, G0 - 9] : d.crown < 0 ? [51, CY + 1] : null; },
      miss: function () {
        var v = r.line[d.crown]; X.say(dir() ? 'The ends sit down, two by two!' : 'Line up! Shortest to tallest!');
        reveal(function () { var at = R.row.indexOf(d.crown); X.say(X.solo ? 'Oops! The crown had to sit down too.' : at === 0 || at === n - 1 ? 'Oops! In a line, the ' + v + ' stands at the end. It sits down first.' : 'Oops! In a line, the ' + v + ' is not in the middle.'); X.later(5600, function () { run += 1; d.crown = -1; R = null; X.say(X.askFor()); }); });
      },
      win: function () { X.say('The ends sit down, two by two!'); reveal(function () { var i = r.best; sound('toot'); hop(i, 7); hop(i, 7); go(crown.el, [{ scale: 1 }, { scale: 1.5 }, { scale: 1 }], 520); fx.boom(st, 'star', px(mid), G0 - hgt(i) - 6, { n: 16 }); fx.boom(st, 'confetti', px(mid), G0 - hgt(i), { n: 24 }); X.say('The middle one is ' + r.ans + ': ' + mid + ' shorter, ' + mid + ' taller!'); if (X.solo) fx.finale(X); }); }
    };
  }
})();
