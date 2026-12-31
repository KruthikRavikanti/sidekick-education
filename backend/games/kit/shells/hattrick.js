/* Sidekick game shell: hattrick. Hat Trick: Barnaby the badger is a proud magician with a wall full of hats. It sits on core.js, look.js, pieces.js.
     pull: [[4, 0], [4, 2]]     1 to 3 tricks on one poster wall: 4 hats with 0 rabbits in each, 4 hats with 2 in each. Toss carrots on every plate, one for each rabbit.
                                Then he pulls a whole chain of rabbits out of every hat. Hats with 0 in each give one moth. The slip: 4 × 0 gets 4 carrots. The shell makes it.
                                At least one trick needs a 0 (hats or rabbits). Hats 0 to 10, rabbits in each 0 to 10. A tap on a poster looks into a hat.
     hide: [42, 7]              42 rabbits have to vanish, 7 in every hat. Sweep just enough hats off the wall. The slip takes 7 away once and says 35: he is buried
                                in hats. Rabbits up to 81, 2 to 10 in a hat, at most 10 hats. rows: true lines the rabbits up in rows of 7 (it does so by itself after a miss)
   Round keys: pull or hide, rows; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), charms (six emoji that hang on his hat), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2250', serial = 0;
  var r2 = function (v) { return Math.round(v * 100) / 100; }, abs = Math.abs, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, many = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  K.look('hattrick', { world: 'none|none|0||bell|3', host: '🎩', fx: 'zing', face: function (mood) { return P.at(50, 113, 3.7, barnaby(mood === 'oh' ? 'wow' : mood === 'yay' ? 'proud' : 'happy', 0, '')); }, art: function (p) {
    var T = p.T, t0 = p.top, f = t0 + 62, g = P.grad(['#241a52', '#4a2f86', '#8a4aa6']), w = P.grad(['#d99a56', '#b8743a', '#8e5227']), r = P.grad(['#7d1230', '#d8294a', '#a01a3c', '#e8405c', '#8a1434'], 'flat'), s = g.def + w.def + r.def + D.rect(0, 0, 100, T, g.url), i;
    for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, t0 + p.rnd() * 60, 0.2 + p.rnd() * 0.4, '#ffe9a8', 'opacity="' + (0.25 + p.rnd() * 0.6).toFixed(2) + '"');
    s += D.poly([[30, 0], [40, 0], [66, f + 6], [8, f + 6]], '#fff3c4', 'opacity=".09"') + D.poly([[60, 0], [70, 0], [94, f + 6], [36, f + 6]], '#fff3c4', 'opacity=".09"');
    s += D.rect(0, f, 100, T - f, w.url); for (i = 0; i < 6; i++) s += D.line(0, f + 5 + i * i * 2.2 + i * 4, 100, f + 5 + i * i * 2.2 + i * 4, '#7a4520', 0.35, 'opacity=".5"'); s += D.rect(0, f - 0.6, 100, 1.4, '#ffd98a', 0, 'opacity=".7"');
    [[0, 1], [100, -1]].forEach(function (q) { s += '<g transform="translate(' + q[0] + ' 0) scale(' + q[1] + ' 1)">' + D.path('M-1 0H9Q6 ' + (f * 0.5) + ' 2.500 ' + (f * 0.62) + 'Q5 ' + (f * 0.8) + ' 5.500 ' + (f + 10) + 'H-1Z', r.url) + D.path('M0 ' + f * 0.6 + 'h4', 'none', 'stroke="#ffd23f" stroke-width="1.600"') + '</g>'; });
    var d = 'M0 0H100V' + (t0 - 3); for (i = 9; i >= 0; i--) d += 'Q' + (i * 10 + 5) + ' ' + (t0 + 4) + ' ' + i * 10 + ' ' + (t0 - 3); return s + D.path(d + 'Z', r.url) + D.path(d.replace('M0 0H100V' + (t0 - 3), 'M100 ' + (t0 - 3)), 'none', 'stroke="#ffd23f" stroke-width=".9"');
  } });

  /* ---- things on the stage */
  // a rabbit, feet on 0, 0, 10 tall and 6 wide. up: it hangs on to the feet above it
  var rabbit = function (i, face, up) {
    var c = ['#ffffff', '#f3dcc0', '#e6e0ee'][i % 3], e = '#ff9fb6', k = P.dark(c, 0.16), s = D.path('M-1.700 -7.500q-1.300 -3.300 -.3 -3.700 1.400 -.2 1.500 3.300zM1.700 -7.500q1.300 -3.300 .3 -3.700 -1.400 -.2 -1.500 3.300z', c, 'stroke="' + k + '" stroke-width=".25"') + D.path('M-1.500 -8.300q-.6 -1.900 -.2 -2.200M1.500 -8.300q.6 -1.900 .2 -2.200', 'none', 'stroke="' + e + '" stroke-width=".55"');
    if (up) s = D.path('M-1.900 -3.600L-2.200 -10.200M1.900 -3.600L2.200 -10.200', 'none', 'stroke="' + c + '" stroke-width="1.100"') + s;
    s += D.oval(0, -2.4, 2.3, 2.6, c, 'stroke="' + k + '" stroke-width=".25"') + D.oval(-1.2, -0.3, 1, 0.5, c, 'stroke="' + k + '" stroke-width=".2"') + D.oval(1.2, -0.3, 1, 0.5, c, 'stroke="' + k + '" stroke-width=".2"') + D.circ(0, -6, 2.2, c, 'stroke="' + k + '" stroke-width=".25"') + D.oval(-0.9, -6.3, 0.34, 0.46, '#2a1838') + D.oval(0.9, -6.3, 0.34, 0.46, '#2a1838') + D.oval(0, -5.4, 0.38, 0.27, e);
    return s + (face === 'hungry' ? D.path('M-.7 -4.400q.7 -.6 1.400 0M-1.700 -7.200l1.100 .5M1.700 -7.200l-1.100 .5', 'none', 'stroke="#2a1838" stroke-width=".3"') : D.path('M-.6 -4.900q.6 .7 1.200 0', 'none', 'stroke="#2a1838" stroke-width=".3"'));
  };
  var HUES = ['#2b2140', '#2f56a8', '#8a2f7a', '#1f7a6a', '#b03a3a'];
  // a hat. up: open side up, standing on its crown (0, 0 is the bottom, 9 wide, 7.4 tall). Else as it is worn (0, 0 is the middle of the brim)
  var hat = function (hue, up, tag) { var c = HUES[hue % 5], b = ['#ff5d73', '#ffd23f', '#3bceac', '#ff9f43', '#8fd8f8'][hue % 5]; if (!up) return D.path('M-2.900 0L-3.300 -5.600Q0 -6.700 3.300 -5.600L2.900 0Z', c) + D.path('M-2.950 -.8L-3.050 -2.200H3.050L2.950 -.8Z', b) + D.oval(0, 0, 4.7, 0.95, P.light(c, 0.12)) + D.path('M-1.900 -5L-1.700 -1.500', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".3"'); return D.oval(0, 0.2, 3.6, 0.7, 'rgba(40,12,20,.35)') + D.path('M-3.300 -6.400L-2.900 0H2.900L3.300 -6.400Z', c) + D.path('M-3.200 -5.200L-3.100 -3.800H3.100L3.200 -5.200Z', b) + D.oval(0, -6.4, 4.7, 1.05, P.light(c, 0.14)) + D.oval(0, -6.4, 3.3, 0.62, '#120b22') + (tag == null ? '' : D.circ(0, -2, 1.7, '#fff6e4') + K.txt(0, -1.05, tag, 2.6, INK)); };
  // Barnaby. Feet on 0, 0, about 26 tall. mood: happy, wow, proud. wand: how far it is up (0 to 1)
  var barnaby = function (mood, wand, charm, bare) {
    var c = P.grad(['#e8405c', '#a31a3c']), f = D.oval(0, 0.4, 9, 1.3, 'rgba(40,12,20,.35)'), w = -30 - 70 * wand, wow = mood === 'wow';
    f += c.def + D.path('M-4 -14Q-10 -6 -9 0H9Q10 -6 4 -14Z', c.url) + D.path('M-5.200 -1q-.8 -12 5.200 -12.500t5.200 12.500q-5.200 2 -10.400 0z', '#4a4458') + D.path('M-2.900 -2q-.5 -9 2.900 -9.500t2.900 9.500q-2.900 1 -5.800 0z', '#fff6e4') + D.path('M0 -11.200l-2.300 -1.400v2.800zM0 -11.200l2.300 -1.400v2.800z', '#ffd23f') + D.oval(-3, 0, 2.5, 1, '#332d40') + D.oval(3, 0, 2.5, 1, '#332d40');
    f += D.path('M-4.500 -9.500q-3 1.500 -2.500 4', 'none', 'stroke="#4a4458" stroke-width="2.200"') + '<g transform="translate(4.500 -9.500) rotate(' + r2(w + 60) + ')">' + D.line(0, 0, 4.4, -1.8, '#4a4458', 2.2) + D.line(4.4, -1.8, 9.6, -5.2, '#2a1838', 0.9) + D.line(8.6, -4.6, 9.8, -5.3, '#ffffff', 1.1) + '</g>';
    f += D.circ(-3.7, -20.3, 1.4, '#332d40') + D.circ(3.7, -20.3, 1.4, '#332d40') + D.path('M-4.900 -16.500q0 -5.400 4.900 -5.400t4.900 5.400q-.4 3.400 -2.700 4 -.8 1.500 -2.200 1.500t-2.200 -1.500q-2.300 -.6 -2.700 -4z', '#ffffff') + D.path('M-1.300 -21.700q-3 .3 -3.500 4.700 .5 2.600 1.900 3.400 1.300 -3.600 1.600 -8.100zM1.300 -21.700q3 .3 3.500 4.700 -.5 2.600 -1.900 3.400 -1.300 -3.600 -1.600 -8.100z', '#332d40');
    f += D.circ(-2.5, -16.9, wow ? 1.15 : 0.85, '#ffffff') + D.circ(2.5, -16.9, wow ? 1.15 : 0.85, '#ffffff') + (mood === 'proud' ? D.path('M-3.300 -16.900h1.600M1.700 -16.900h1.600', 'none', 'stroke="#2a1838" stroke-width=".5"') : D.circ(-2.4, -16.8, 0.5, '#2a1838') + D.circ(2.4, -16.8, 0.5, '#2a1838')) + D.oval(0, -13.6, 1.1, 0.8, '#2a1838') + (wow ? D.oval(0, -11.9, 0.7, 0.8, '#7a2436') : D.path('M-1.200 -12.300q1.200 1 2.400 0', 'none', 'stroke="#2a1838" stroke-width=".4"')) + D.path('M3.400 -16.800a1.500 1.500 0 1 1 -.1 -.4M3.900 -15.700q.9 2.600 .2 5', 'none', 'stroke="#ffd23f" stroke-width=".35"');
    return f + (bare ? '' : P.at(0, -21.2, 1.15, hat(0)) + (charm ? D.pic(charm, 3, -24.8, 3.4) : ''));
  };
  var moth = function (t) { var a = 0.35 + 0.65 * abs(Math.sin(t * 13)); return '<g transform="scale(' + r2(a) + ' 1)">' + D.path('M0 0Q-3.600 -3.600 -4.400 -.6 -4 1.600 0 .8zM0 0Q3.600 -3.600 4.400 -.6 4 1.600 0 .8z', '#d9c7a3', 'stroke="#8a7650" stroke-width=".3"') + D.circ(-2.7, -0.7, 0.6, '#8a7650') + D.circ(2.7, -0.7, 0.6, '#8a7650') + '</g>' + D.oval(0, 0, 0.6, 1.6, '#6e5c3c'); };
  var carrot = function (x, y, z, a) { return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + (a || 0) + ') scale(' + r2(z) + ')">' + D.path('M-.8 -1.700q.8 -1 1.600 0L.2 2.600q-.2 .3 -.4 0z', '#ff8a2a', 'stroke="#d1610f" stroke-width=".2"') + D.path('M0 -2L-.9 -3.500M0 -2V-3.900M0 -2L.9 -3.500', 'none', 'stroke="#4fae4a" stroke-width=".55"') + '</g>'; };
  // a bunch of 10, a bunch of 5, or one carrot. The middle is 0, 0
  var bunch = function (n) { var s = '', i, j; if (n === 1) return carrot(0, 0.6, 1.5); if (n === 5) { for (i = 0; i < 5; i++) s += carrot((i - 2) * 1.35, 0.6, 1.25, (i - 2) * -7); return s + D.rect(-3.1, -0.9, 6.2, 0.9, '#8fd8f8', 0.4); } for (j = 0; j < 2; j++) for (i = 0; i < 5; i++) s += carrot((i - 2) * 1.5 + (j ? 0.7 : 0), j ? 1.7 : -0.5, 1.3, (i - 2) * -7); return s + D.rect(-3.8, -1.3, 7.8, 1, '#ff5d73', 0.4) + D.path('M.1 -.8l-1.700 -1.200v2.200zM.1 -.8l1.700 -1.200v2.200z', '#ff5d73'); };
  var plate = function (x, y, w, v) { var tens = Math.floor(v / 10), rest = v % 10, l = [], i, s = D.oval(x, y + 4.6, w * 0.48, 2, 'rgba(40,12,20,.3)') + D.oval(x, y + 3.6, w * 0.48, 2.3, '#cfd6ea') + D.oval(x, y + 3.2, w * 0.44, 1.8, '#ffffff'); for (i = 0; i < tens; i++) l.push(10); if (rest >= 5) { l.push(5); rest -= 5; } for (i = 0; i < rest; i++) l.push(1); var wide = l.reduce(function (a, n) { return a + (n === 10 ? 8 : n === 5 ? 7 : 3); }, 0), rows = wide > w * 0.95 ? 2 : 1, per = Math.ceil(l.length / rows), z = 1, j;
    for (j = rows - 1; j >= 0; j--) { var part = l.slice(j * per, (j + 1) * per), sum = part.reduce(function (a, n) { return a + (n === 10 ? 8 : n === 5 ? 7 : 3); }, 0); z = Math.min(rows > 1 ? 0.72 : 1, w * 0.92 / Math.max(1, sum)); var px = x - sum * z / 2; part.forEach(function (n) { var q = (n === 10 ? 8 : n === 5 ? 7 : 3) * z; s += '<g transform="translate(' + r2(px + q / 2) + ' ' + r2(y - 0.4 - j * 6.4 * z) + ') scale(' + r2(z) + ')">' + bunch(n) + '</g>'; px += q; }); } return s; };

  S.shell.add('hattrick', function (spec) {
    return K.build('hattrick', spec, {
      picks: ['⭐', '🌸', '🍀', '🍒', '🦋', '🌙'], pickKey: 'charms', pickLabel: 'Barnaby puts this on his hat', lines: ['Pick something for his hat!', 'Tap the hat 3 times!'], intro: 'Pick something for his hat. Then wake the hat!', host: '🎩', hostLabel: 'Barnaby the magician', emoji: '🎩', done: 'What a show! Barnaby bows and bows.', last: 'The big finish! You can do it.', askSize: 4.3, cheerAt: [50, 40], height: 117,
      like: function (r) { return r.job; },
      read: function (o, name) {
        var no = function (t) { fail('hattrick', name + ' ' + t); }, r = { job: o.hide ? 'hide' : 'pull' };
        if (r.job === 'pull') { if (!Array.isArray(o.pull) || !o.pull.length || o.pull.length > 3 || o.pull.some(function (q) { return !Array.isArray(q) || !int(q[0], 0, 10) || !int(q[1], 0, 10); })) no('needs `pull`: 1 to 3 pairs [hats, rabbits in each], 0 to 10'); r.acts = o.pull.map(function (q) { return { n: q[0], m: q[1], ans: q[0] * q[1], slip: q[0] * q[1] || q[0] + q[1] }; }); if (!r.acts.some(function (a) { return a.slip !== a.ans; })) no('needs one trick with a 0 in it'); if (r.acts.every(function (a) { return !a.ans; })) no('needs one trick where rabbits come out'); return r; }
        if (!Array.isArray(o.hide) || !int(o.hide[0], 2, 81) || !int(o.hide[1], 2, 10) || o.hide[0] % o.hide[1]) no('needs `hide`: [rabbits, how many fit in a hat], and it must come out even'); r.all = o.hide[0]; r.m = o.hide[1]; r.ans = r.all / r.m; r.slip = r.all - r.m; r.rows = !!o.rows; if (r.ans > 10 || r.slip === r.ans || r.slip > 70) no('needs at most 10 hats, and another number when one hat is taken away'); return r;
      },
      data: function (G) { return G.r.job === 'pull' ? { on: 0, v: G.r.acts.map(function () { return 0; }), seen: G.r.acts.map(function (a, i) { return i ? 0 : 1; }) } : { k: 0 }; },
      say: function (G) { return G.r.job === 'pull' ? 'Toss carrots on every plate. One for each rabbit.' : 'Sweep hats off the wall. Every rabbit needs a spot.'; },
      ask: function (G) { var r = G.r; return r.job === 'pull' ? 'How many rabbits will come out? Each rabbit wants one carrot.' : r.all + ' rabbits must vanish, ' + r.m + ' in each hat. How many hats?'; },
      action: 'Abracadabra!',
      win: function (G) { var r = G.r; return r.job === 'pull' ? r.acts.map(function (a) { return a.n + ' × ' + a.m + ' = ' + a.ans; }).join(', ') + '. ' + (r.acts.length > 1 ? 'Everybody has a carrot!' : '') : r.ans + ' × ' + r.m + ' = ' + r.all + ', so ' + r.all + ' ÷ ' + r.m + ' = ' + r.ans + '. All gone!'; },
      why: function (G) { var r = G.r; if (r.job === 'hide') return 'You took ' + r.m + ' rabbits away once. How many times can you take ' + r.m + '?'; var a = r.acts.filter(function (q) { return q.slip !== q.ans; })[0]; return a.n ? 'Look into the hats: ' + many(a.n, 'hat') + ', and nobody in there. No rabbits, no carrots.' : 'There are no hats at all, so no rabbits can come out.'; },
      tell: function (G, d) {
        var r = G.r, i, a; if (r.job === 'hide') return d.k === r.slip ? null : d.k * r.m < r.all ? many(d.k, 'hat') + ' only hide ' + d.k * r.m + '. Some rabbits are still here.' : 'Some hats stay empty. ' + r.ans * r.m + ' rabbits are all there are.';
        for (i = 0; i < r.acts.length; i++) { a = r.acts[i]; if (d.v[i] === a.ans || (a.slip !== a.ans && d.v[i] === a.slip)) continue; return many(a.n, 'hat') + ', ' + a.m + ' in each. ' + (d.v[i] < a.ans ? 'Some rabbits are still hungry.' : 'There are too many carrots.'); } return null;
      },
      how: function (G) { var r = G.r; if (r.job === 'hide') return ['Every hat hides ' + r.m + ' rabbits.', 'Take just enough hats, so nobody is left.']; var i = r.acts.map(function (a) { return a.ans; }).indexOf(0); return ['Read the poster: how many hats, how many in each?', 'One carrot for each rabbit. No rabbit, no carrot!'].slice(0, i < 0 ? 1 : 2); },
      lesson: function (G) {
        var r = G.r, out = [], n = 0; if (r.job === 'hide') { var five = r.ans > 5; return ['Think: how many times ' + r.m + ' is ' + r.all + '?', { at: 0, say: five ? '5 hats hide ' + 5 * r.m + ' rabbits.' : many(r.ans, 'hat') + ': ' + r.ans + ' × ' + r.m + ' = ' + r.all + '.' }].concat(five ? [{ at: 1, say: (r.all - 5 * r.m) + ' more need ' + many(r.ans - 5, 'hat') + '. ' + r.ans + ' × ' + r.m + ' = ' + r.all + '.' }] : ['So ' + r.all + ' ÷ ' + r.m + ' = ' + r.ans + '.']); }
        r.acts.forEach(function (a, i) { var fact = (a.n + ' × ' + a.m + ' = ' + a.ans + '.').replace(/ /g, '\u00a0'); out.push({ at: n, say: a.ans ? many(a.n, 'hat') + ' with ' + a.m + ' in each: ' + fact : a.n ? many(a.n, 'hat') + ', but 0 in each. ' + fact : '0 hats. Nobody can come out: ' + fact }); n += (r.acts.length > 1 ? 1 : 0) + presses(a.ans).reduce(function (s, q) { return s + q.times; }, 0); }); return out;
      },
      steps: function (G, slip) { var r = G.r, out = []; if (r.job === 'hide') { var k = slip ? r.slip : r.ans; if (k >= 5) out.push({ tap: 'five', times: Math.floor(k / 5) }); if (k % 5) out.push({ tap: 'one', times: k % 5 }); return out; } r.acts.forEach(function (a, i) { if (r.acts.length > 1) out.push({ tap: 'act' + i }); out = out.concat(presses(slip ? a.slip : a.ans)); }); return out; },
      check: function (r, d) { return r.job === 'hide' ? d.k === r.ans : r.acts.every(function (a, i) { return d.v[i] === a.ans; }); },
      trap: function (r, d) { return r.job === 'hide' ? d.k === r.slip : r.acts.every(function (a, i) { return d.v[i] === a.slip; }); },
      ready: function (r, d) { return r.job === 'hide' ? d.k > 0 : d.moved && d.v.some(function (v) { return v > 0; }) && d.seen.every(function (v, i) { return v || d.v[i]; }); },
      scene: function (X) { return X.r.job === 'pull' ? pull(X) : hide(X); }
    });
  });
  function presses(v) { var out = []; if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10 >= 5) out.push({ tap: 'five' }); if (v % 5) out.push({ tap: 'one', times: v % 5 }); return out; }

  /* ---- what both kinds share: the frame clock, a moving layer, the warm-up hat */
  function base(X) {
    var st = X.stage, B = {}; B.loop = function (fn) { var last = 0, go = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; fn(dt); requestAnimationFrame(go); }; if (!fx.calm) requestAnimationFrame(go); };
    B.box = function (names) { var sp = st.sprite({ html: '<svg viewBox="0 26 100 88" style="width:100%;height:100%;overflow:visible">' + names.map(function (n) { return '<g data-l="' + n + '"></g>'; }).join('') + '</svg>', w: 100, h: 88, x: 50, y: 70, z: 10, label: 'The stage' }), L = {}; sp.el.style.pointerEvents = 'none'; X.g(sp); Array.prototype.forEach.call(sp.el.querySelectorAll('[data-l]'), function (e) { L[e.getAttribute('data-l')] = e; }); return L; };
    B.put = function (e, x, y, s, a) { if (e) e.setAttribute('transform', 'translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(s == null ? 1 : s) + ')' + (a ? ' rotate(' + r2(a) + ')' : '')); };
    B.keys = []; B.key = function () { var k = X.key.apply(X, arguments); B.keys.push(k); return k; }; B.showKeys = function (on) { B.keys.forEach(function (k) { if (on && X.started()) k.show(); else k.hide(); }); };
    var toy = function (n) { var s = '', i; for (i = 0; i < n; i++) s += P.at(0, -7.2 - (n - 1 - i) * 7.4, 0.9, rabbit(i, '', i > 0)); return '<svg viewBox="-20 -34 40 38" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + s + P.at(0, 0, 1.75, hat(0, true)) + D.pic(X.pick(), 6.4, -8, 6) + '</svg>'; };
    X.play({ html: toy(0), w: 60, h: 57, x: 50, y: 68, label: 'The hat', hand: [56, 88], onTap: function (n, sp) { sp.set({ html: toy(n), w: 60, h: 57 }); fx.boom(st, 'star', 50, 78 - n * 9, { n: 10 + n * 4 }); } });
    // the seats fill up: one more fan for every show that worked
    B.fans = function () { var s = '', i, who = ['🐸', '🐷', '🐮', '🐻', '🐼', '🐵']; for (i = 0; i < Math.min(6, X.memo.wins2 || 0); i++) s += D.pic(who[i], 84 - i * 6.6, 30.4, 5.6); return s; };
    return B;
  }

  /* ---- pull: carrots first, then the chains of rabbits */
  function pull(X) {
    var r = X.r, d = X.d, st = X.stage, N = r.acts.length, B = base(X), V = K.view(X, 0, 26, 100, 88, 3), L = B.box(['chains', 'hats', 'who', 'front']), live = function () { return X.started() && !X.won(); }, go = null, clock = 0, peek = null, W = (97 - (N - 1) * 2) / N, cx = function (i) { return 1.5 + W / 2 + i * (W + 2); }, CR = [[14, 10], [38.5, 5], [63, 1]], id = 'ht' + (serial += 1);
    // ---- hands: a tap on a crate throws a bunch on the plate that glows. Or carry it to any plate
    var stop = function () { if (!go) return; go = null; ['chains', 'hats', 'who', 'front'].forEach(function (k) { L[k].innerHTML = ''; }); B.showKeys(true); acts.forEach(function (a) { a.show(); }); }, toss = function (n) { return function () { stop(); if (d.v[d.on] + n > 100) { sound('no'); return; } d.v[d.on] += n; d.moved = true; sound('pop'); fx.boom(st, 'dust', cx(d.on), 80, { n: 5, size: 0.6 }); }; };
    CR.forEach(function (q) { var k = K.hot(X, { 10: 'ten', 5: 'five', 1: 'one' }[q[1]], q[0], 101.5, 22, 20, q[1] === 1 ? 'One more carrot' : q[1] + ' more carrots', toss(q[1])); B.keys.push(k); });
    B.key('undo', '↩', 87.5, 20, false, 'Empty this plate', function () { stop(); if (!d.v[d.on]) { sound('no'); return; } d.v[d.on] = 0; d.moved = true; sound('tick'); }, 6, 101.5, 17);
    var acts = r.acts.map(function (a, i) { return K.hot(X, 'act' + i, cx(i), 55, W, 55, 'Trick ' + (i + 1) + ': ' + many(a.n, 'hat') + ', ' + a.m + ' in each', function () { stop(); d.on = i; d.seen[i] = 1; peek = { i: i, t: 0 }; sound('ding'); }); });
    var ghost = null, held = 0, drop = function () { if (ghost) { ghost.remove(); ghost = null; } }, area = K.touch(st, { x: 2, y: 91, w: 73, h: 21, z: 12, on: function () { return live() && !go; }, start: function (p) { held = CR.reduce(function (a, q) { return abs(q[0] - p[0]) < abs(a[0] - p[0]) ? q : a; }); },
      tap: function (x, y) { drop(); var n = { 10: 'ten', 5: 'five', 1: 'one' }[held[1]]; if (y > 88) return abs(x - held[0]) < 12 ? n : null; if (y < 28) return null; var i = clamp(Math.floor((x - 1.5) / (W + 2)), 0, N - 1); d.on = i; d.seen[i] = 1; return n; } });
    if (area) area.addEventListener('pointermove', function (e) { if (!e.buttons || !held || go) return; var b = st.el.getBoundingClientRect(), u = b.width / 100; if (!ghost) { ghost = document.createElement('div'); ghost.setAttribute('aria-hidden', 'true'); ghost.style.cssText = 'position:absolute;z-index:30;pointer-events:none;width:14cqw;height:14cqw;margin:-9cqw 0 0 -7cqw'; ghost.innerHTML = '<svg viewBox="-5 -5 10 10" style="width:100%;height:100%;overflow:visible">' + bunch(held[1]) + '</svg>'; st.el.appendChild(ghost); } ghost.style.left = (e.clientX - b.left) / u + 'cqw'; ghost.style.top = (e.clientY - b.top) / u + 'cqw'; });
    if (area) area.addEventListener('pointercancel', drop);

    var poster = function (a, i) {
      var x = cx(i), on = d.on === i && N > 1 && live(), s = D.rect(x - W / 2, 27.5, W, 41, on ? '#ffffff' : '#fff1d6', 2.4, 'stroke="' + (on ? '#ffd23f' : '#c98a3a') + '" stroke-width="' + (on ? 1.5 : 0.7) + '"'), per = Math.min(5, Math.max(1, a.n)), rows = Math.ceil(a.n / 5), z = Math.min(1.15, (W - 5) / per / 9.6, 20 / Math.max(1, rows) / 9), k, open = peek && peek.i === i, fs = N > 2 ? 3.5 : 4.3;
      for (k = 0; k < a.n; k++) { var row = Math.floor(k / 5), c = Math.min(5, a.n - row * 5), hx = x + (k % 5 - (c - 1) / 2) * 9.6 * z, hy = 49 - (rows - 1) * 4.6 * z + row * 9.6 * z - (rows > 1 ? 0 : 2); s += P.at(hx, hy, z, hat(k + i, true, a.m)); }
      if (!a.n) s += D.rect(x - W * 0.32, 46, W * 0.64, 1.6, '#c98a3a', 0.5) + D.line(x - W * 0.2, 47.6, x - W * 0.2, 51, '#c98a3a', 1) + D.line(x + W * 0.2, 47.6, x + W * 0.2, 51, '#c98a3a', 1) + K.txt(x, 42, 'no hats', fs, '#a07a4a');
      s += K.txt(x, 59, many(a.n, 'hat') + (N > 2 ? '' : ', ' + a.m + ' in each'), fs, INK) + (N > 2 ? K.txt(x, 62.8, a.m + ' in each', fs, INK) : '') + K.txt(x, N > 2 ? 67.4 : 65.8, a.n + ' × ' + a.m, N > 2 ? 4.6 : 6, '#c02a4a');
      if (open) { s += D.rect(x - W / 2 + 1.5, 28.6, W - 3, 25.5, '#2b2140', 2) + P.at(x, 53, 1.5, hat(i, true)); var per2 = Math.min(5, a.m), q = Math.min(1, (W - 8) / 5 / 6.4) * (a.m > 5 ? 0.78 : 1); for (k = 0; k < a.m; k++) { var rr = Math.floor(k / 5); s += P.at(x + (k % 5 - (Math.min(5, a.m - rr * 5) - 1) / 2) * 6.2 * q, 42.5 - (a.m > 5 ? rr * 8.2 * q - 0.6 : 0), 0.78 * q, rabbit(k)); } if (!a.m) s += P.at(x, 37, 1.3, moth(peek.t)) + (X.help || X.demo ? K.txt(x, 33.4, '0 rabbits', fs * 0.95, '#ffe9a8') : ''); }
      s += plate(x, 80, W, d.v[i]) + D.circ(x + W / 2 - 5.6, 73.6, 4.3, '#3a2250', 'stroke="#ffd23f" stroke-width=".6"') + (!d.seen[i] && !d.v[i] && d.v.every(function (v, j) { return j === i || v || d.seen[j]; }) ? D.circ(x + W / 2 - 5.6, 73.6, 5.4, 'none', 'stroke="#ff5a5a" stroke-width="1.1" class="k-glow"') : '') + K.txt(x + W / 2 - 5.6, 75.5, d.seen[i] || d.v[i] ? d.v[i] : '?', d.v[i] > 99 ? 4 : 5.2, '#ffe27a'); if (on) s += D.oval(x, 83.4, W * 0.48, 2.6, 'none', 'stroke="#ffd23f" stroke-width=".9" class="k-glow"');
      return s;
    };
    var crates = function () { return CR.map(function (q) { return D.rect(q[0] - 11, 92, 22, 20.5, '#6e3d1c', 2.4) + D.rect(q[0] - 11, 91, 22, 20.5, '#e2a765', 2.4, 'stroke="#8e5227" stroke-width=".6"') + D.line(q[0] - 10, 97.6, q[0] + 10, 97.6, '#c98a4a', 0.5) + '<g transform="translate(' + q[0] + ' 97.800) scale(1.250)">' + bunch(q[1]) + '</g>' + K.txt(q[0], 110, '+' + q[1], 5.4, '#4a2510'); }).join(''); };

    /* ---- the show */
    var start = function (list, good) { go = { list: list, at: 0, t: 0, good: good }; peek = null; drop(); B.showKeys(false); acts.forEach(function (a) { a.hide(); }); next(); };
    var next = function () {
      var a = r.acts[go.list[go.at]], v = d.v[go.list[go.at]], s = '', h = '', i, j; go.t = 0; go.a = a; go.v = v; go.said = go.end = false; go.cw = Math.min(13, 76 / Math.max(1, a.n)); go.x = function (i) { return 60 + (i - (a.n - 1) / 2) * go.cw; }; go.hz = Math.min(1.25, go.cw / 9.8); go.rh = Math.min(10, go.cw * 1.45, 47 / Math.max(1, a.m)); go.y = 104; go.brim = go.y - 6.4 * go.hz;
      for (i = 0; i < a.n; i++) { s += '<g clip-path="url(#' + id + ')"><g data-c="' + i + '">'; for (j = 0; j < a.m; j++) { var k = i * a.m + j, fed = k < v; s += '<g transform="translate(0 ' + r2(-j * go.rh) + ') scale(' + r2(go.rh / 10) + ')">' + rabbit(k, fed ? '' : 'hungry', j < a.m - 1) + (fed ? carrot(1.7, -2.6, 0.95, 24) : '') + '</g>'; } s += '</g></g>'; h += '<g data-h="' + i + '">' + P.at(0, 0, go.hz, hat(i, true, a.n < 9 || go.cw > 7 ? a.m : null)) + '</g>'; }
      L.chains.innerHTML = '<clipPath id="' + id + '"><rect x="-10" y="20" width="120" height="' + r2(go.brim - 20) + '"/></clipPath>' + s; L.hats.innerHTML = h; go.c = L.chains.querySelectorAll('[data-c]'); go.h = L.hats.querySelectorAll('[data-h]'); sound('toot'); X.draw(); if (fx.calm) step(9);
    };
    var step = function (dt) {
      if (!go) return; go.t += dt; var a = go.a, t = go.t, extra = Math.max(0, go.v - a.ans), rise = clamp((t - 0.6) / (0.7 + a.m * 0.05), 0, 1), e = rise * rise * (3 - 2 * rise), full = a.m * go.rh + 1.5, i, s = '', none = !a.ans;
      for (i = 0; i < a.n; i++) { B.put(go.c[i], go.x(i), go.brim + 1 + (1 - e) * full + (e > 0.99 ? Math.sin(t * 6 + i) * 0.4 : 0), 1); var hop = t > 0.35 && t < 1.5 ? abs(Math.sin(t * 12 + i * 0.7)) * (none ? 2.4 : 1.2) : 0; B.put(go.h[i], go.x(i), go.y - hop, 1, none && t < 1.5 ? Math.sin(t * 16 + i) * 5 : 0); }
      if (t > 0.6 && !go.said) { go.said = true; sound(none ? 'tick' : 'ding'); if (!fx.calm && a.n) for (i = 0; i < Math.min(5, a.n); i++) fx.boom(st, none ? 'smoke' : 'star', go.x(Math.floor(i * a.n / Math.min(5, a.n))), go.brim, { n: none ? 3 : 6, size: 0.7 }); }
      var mood = none && t > 1.2 ? (extra ? 'wow' : 'proud') : go.v < a.ans && t > 1.6 ? 'wow' : 'happy'; L.who.innerHTML = P.at(11, 108 + (t > 1.7 && none && !extra ? abs(Math.sin(t * 5)) * -1.2 : 0), 1.02, barnaby(mood, clamp(1 - abs(t - 0.5) * 2, 0, 1), X.pick()));
      if (none && t > 1) s += P.at(clamp(28 + (t - 1) * 15, 0, 96), 62 + Math.sin(t * 5) * 6, 1.7, moth(t));
      // carrots that nobody eats rain down on Barnaby
      for (i = 0; i < Math.min(14, extra); i++) { var ft = clamp((t - 1.5 - i * 0.07) / 0.5, 0, 1); if (ft <= 0) continue; var ex = 5 + (i * 37) % 13, ey = 40 + (106 - (i % 3) * 2.4 - Math.floor(i / 5) * 2.6 - 40) * ft * ft; s += carrot(ex, ey, 1.6, (i * 67) % 120 - 60); }
      if (t > 1.5) s += D.rect(20, 35.6, 78, 11, '#3a2250', 3, 'stroke="#ffd23f" stroke-width=".8"') + K.txt(59, 43.4, a.n + ' × ' + a.m + ' = ' + a.ans + (a.ans === 1 ? ' rabbit' : ' rabbits'), 6, '#ffe27a') + (extra ? K.txt(59, 52.6, many(extra, 'carrot') + ', nobody to eat ' + (extra === 1 ? 'it' : 'them'), 4.4, '#ffffff') : '');
      L.front.innerHTML = s;
      if (t > 1.5 && !go.end) { go.end = true; sound(extra || go.v < a.ans ? 'no' : 'yes'); if (go.v === a.ans && a.ans) fx.boom(st, 'confetti', 60, 60, { n: 26 }); if (extra) fx.shake(st, 0.5); }
      if (t > (go.good ? 2.9 : 5.6)) { if (go.at < go.list.length - 1) { go.at += 1; next(); } else if (!go.good) { stop(); X.draw(); } else if (!go.bow) { go.bow = true; if (X.solo && !X.demo) fx.finale(X); } }
    };
    B.loop(function (dt) { clock += dt; if (go) step(dt); else if (peek) { peek.t += dt; if (X.started() && peek.t < 2.2) V.set(still()); else { peek = null; X.draw(); } } });
    var still = function () { return r.acts.map(poster).join('') + crates(); };
    return {
      draw: function () { V.set(go ? B.fans() : still()); if (fx.calm && peek) peek = null; },
      point: function () { if (go) return null; if (!X.help && !X.demo) return X.teach && !d.moved && r.acts[d.on].ans ? [65, 107] : null; var i, k = d.on, q; if (d.v[k] === r.acts[k].ans) { for (i = 0; i < N; i++) if (d.v[i] !== r.acts[i].ans) return [cx(i) + 2, 66]; return null; } if (d.v[k] > r.acts[k].ans) return [88, 108]; q = r.acts[k].ans - d.v[k]; return [q >= 10 ? 16 : q >= 5 ? 40 : 65, 107]; },
      miss: function () { start(r.acts.map(function (a, i) { return i; }).filter(function (i) { return d.v[i] !== r.acts[i].ans; }).slice(0, 2), false); },
      win: function () { if (!X.demo) X.memo.wins2 = (X.memo.wins2 || 0) + 1; start(r.acts.map(function (a, i) { return i; }), true); },
      begin: function () { X.draw(); }
    };
  }

  /* ---- hide: a wall of hats and a crowd that has to vanish */
  function hide(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), V = K.view(X, 0, 26, 100, 88, 3), L = B.box(['who', 'crowd', 'hats', 'front']), live = function () { return X.started() && !X.won(); }, go = null, clock = 0, MAX = 70, CW = 7.1, RH = 5.5, hx = function (i) { return 5.6 + (i % 10) * CW + (i % 10 > 4 ? 1.6 : 0); }, hy = function (i) { return 33 + Math.floor(i / 10) * RH; }, tidy = r.rows || X.demo, folk = [], els = [], i;
    // ---- the crowd: in rows while there is help, else all over the floor
    var place = function () { var rows = r.ans, z = Math.min(0.92, 26.5 / rows / 6.4, 62 / r.m / 6.6), neat = tidy || X.help; folk = []; for (var k = 0; k < r.all; k++) { var row = Math.floor(k / r.m), col = k % r.m, per = 15, rw = Math.floor(k / per), rn = Math.ceil(r.all / per); folk.push(neat ? { x: 7 + col * 6.4 * z + 1, y: 104 - (rows - 1 - row) * 6.3 * z - (row < 5 && rows > 5 ? 1.8 : 0), z: z * 0.72, row: row } : { x: 5 + (k % per) * 4.7 + (rw % 2 ? 2.2 : 0) + ((k * 29) % 7 - 3) * 0.25, y: 104 - (rn - 1 - rw) * Math.min(6, 21 / Math.max(1, rn - 1)) + ((k * 17) % 5 - 2) * 0.3, z: 0.56, row: row }); } };
    var build = function () { place(); var o = folk.map(function (f, k) { return k; }).sort(function (a, b) { return folk[a].y - folk[b].y; }); L.crowd.innerHTML = o.map(function (k) { return '<g data-r="' + k + '">' + rabbit(k) + '</g>'; }).join(''); els = []; Array.prototype.forEach.call(L.crowd.childNodes, function (e) { els[+e.getAttribute('data-r')] = e; }); }, helped = false;
    var home = function () { if (!go) return; go = null; L.hats.innerHTML = ''; L.front.innerHTML = ''; els.forEach(function (e) { e.style.display = ''; }); B.showKeys(true); }, set = function (k) { if (k < 0 || k > MAX || k === d.k) return false; home(); d.k = k; d.moved = true; return true; };
    var add = function (n) { return function () { if (set(clamp(d.k + n, 0, MAX))) { sound('pop'); fx.boom(st, 'dust', hx(Math.max(0, d.k - 1)), hy(Math.max(0, d.k - 1)), { n: 5, size: 0.6 }); } else sound('no'); }; };
    B.key('less', '↩ 1', 11.5, 19, false, 'Hang one hat back', add(-1), 4.6, 110.6, 9.8); B.key('one', '+1 hat', 37, 28, false, 'Take one hat', add(1), 4.6, 110.6, 9.8); B.key('five', '+5 hats', 69, 32, false, 'Take five hats', add(5), 4.6, 110.6, 9.8);
    // a poke makes a rabbit jump, and Barnaby too. It changes nothing, but everybody tries it
    var hop = [], bow = 0; K.touch(st, { x: 1, y: 77, w: 98, h: 27.5, z: 11, on: function () { return live() && !go; }, start: function (p) { if (p[0] > 78) { bow = 1; sound('toot'); return; } var b = -1, e = 6; folk.forEach(function (f, k) { var q = Math.hypot(f.x - p[0], f.y - 2 - p[1]); if (q < e) { e = q; b = k; } }); if (b < 0) { K.nope(st, p[0], p[1]); return; } hop[b] = 1; sound('pop'); } });
    K.touch(st, { x: 1, y: 28, w: 76, h: 41, z: 11, on: live, value: function () { return d.k; }, want: function (x, y) { var row = clamp(Math.round((y - 1.6 - 31.4) / RH), 0, 6), col = 0, c; for (c = 0; c < 10; c++) if (x > hx(c) - CW / 2) col = c + 1; if (x < 2.4) col = 0; return clamp(row * 10 + col, 0, MAX); }, set: function (v) { if (set(v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    // the hats he took stand on his head. Ten fit under the roof, so the tower gets tight
    var tower = function (k) { var s = '', gap = Math.min(4.6, 34 / Math.max(1, k)), j, wob = Math.min(6, k * 0.3); for (j = 0; j < k; j++) s += P.at(Math.sin(clock * 1.6 + j * 0.25) * wob * j / Math.max(6, k), -21.2 - j * gap, 1.1, hat(j)); return s; };
    var scene = function (dt) {
      clock += dt; if (!X.started()) return; if (helped !== X.help) { helped = X.help; build(); } if (!els.length) build();
      if (!go) { bow = Math.max(0, bow - dt * 1.8); L.who.innerHTML = P.at(88, 105 - Math.sin(bow * Math.PI) * 6, 1, barnaby(d.k > 14 || bow > 0 ? 'wow' : 'happy', 0.2, '', d.k > 0) + tower(d.k) + (d.k ? D.circ(-1, -29 - Math.min(34, d.k * 4.6), 0, '#fff') : '')); els.forEach(function (e, k) { hop[k] = Math.max(0, (hop[k] || 0) - dt * 1.8); B.put(e, folk[k].x, folk[k].y - Math.sin(hop[k] * Math.PI) * 11 - abs(Math.sin(clock * 2.2 + k * 1.7)) * 0.5, folk[k].z); }); return; }
      go.t += dt; var t = go.t, fit = Math.min(10, d.k), cw = Math.min(14, 74 / fit), z = Math.min(1.35, cw / 9.8), full = Math.min(d.k, r.ans), s = '', gone = 0, j, per = go.gap;
      for (j = 0; j < go.h.length; j++) { var u = clamp((t - 0.2 - j * 0.05) / 0.45, 0, 1), px, py; if (j < fit) { px = 6 + cw * (j + 0.5); py = 68; } else { px = 70 + (j * 31) % 29; py = 108 - Math.floor((j - 10) / 5) * 3.6 - (j % 3) * 0.8; } var sx = 88, sy = 60 - j * 0.4; if (u <= 0) { go.h[j].style.display = 'none'; continue; } go.h[j].style.display = ''; var shake = j < full && t > go.t0 + j * per && t < go.t0 + (j + 1) * per ? Math.sin(t * 40) * 5 : 0; B.put(go.h[j], sx + (px - sx) * u, sy + (py - sy) * u * u - Math.sin(u * Math.PI) * 12, j < fit ? z : 1.05, shake + (j >= fit ? (j * 47) % 70 - 35 : 0)); }
      els.forEach(function (e, k) { var f = folk[k], g = Math.floor(k / r.m), at = go.t0 + g * per + k % r.m * per * 0.04, u2 = g < full ? clamp((t - at) / (per * 0.75), 0, 1) : 0; if (u2 >= 1) { e.style.display = 'none'; gone += 1; return; } e.style.display = ''; var tx = 6 + cw * (g + 0.5), ty = 63; B.put(e, f.x + (tx - f.x) * u2, f.y + (ty - f.y) * u2 - Math.sin(u2 * Math.PI) * 9 - (g < full ? 0 : abs(Math.sin(clock * 6 + k)) * 0.8), f.z * (1 - u2 * 0.35)); });
      for (j = 0; j < full; j++) if (t > go.t0 + (j + 1) * per) s += D.text(6 + cw * (j + 0.5), 74.4, (j + 1) * r.m, Math.min(5.4, cw * 0.55), '#ffe27a', 'middle', '#3a2250'); var steps = clamp(Math.floor((t - go.t0) / per), 0, full); if (steps > go.n) { go.n = steps; sound('ding'); fx.boom(st, 'star', 6 + cw * (steps - 0.5), 60, { n: 8, size: 0.8 }); }
      if (t > go.t0 && d.k > r.ans) for (j = r.ans; j < fit; j++) s += P.at(6 + cw * (j + 0.5) + Math.sin(t * 3 + j) * 1.5, 54 + Math.sin(t * 5 + j) * 2, 0.8, moth(t + j));
      s += D.rect(14, 28.6, 60, 10.6, '#3a2250', 3, 'stroke="#ffd23f" stroke-width=".8"') + K.txt(44, 36, go.n ? go.n + ' × ' + r.m + ' = ' + go.n * r.m : r.m + ' in each hat', 6, '#ffe27a'); var done = t > go.t0 + full * per + 0.2;
      if (done && !go.end) { go.end = true; if (go.good) { sound('yes'); fx.boom(st, 'confetti', 40, 90, { n: 40 }); if (X.solo && !X.demo) fx.finale(X); } else { sound('no'); if (d.k > 10) fx.shake(st, 1); } }
      if (done && !go.good) s += K.txt(44, 46.4, gone < r.all ? r.all - gone + ' rabbits are still here' : many(d.k - r.ans, 'hat') + ' with nobody inside', 4.6, '#ffffff'); else if (done) s += K.txt(44, 46.4, r.all + ' ÷ ' + r.m + ' = ' + r.ans, 6, '#ffffff');
      L.front.innerHTML = s + (go.good ? B.fans() : ''); var under = d.k > 16; L.who.innerHTML = P.at(88, 105, 1, barnaby(go.good ? done ? 'proud' : 'happy' : 'wow', clamp(1 - abs(t - 0.4) * 2, 0, 1), X.pick(), !go.good));
      if (!go.good && t > go.t0 + full * per + 4) { home(); X.draw(); }
    };
    B.loop(scene);
    var launch = function (good) { home(); go = { t: 0, n: 0, good: good, t0: 0.9, gap: Math.min(0.55, 3.2 / Math.min(d.k, r.ans)) }; var s = '', j; for (j = 0; j < d.k; j++) s += '<g style="display:none">' + hat(j, j < 10, j < 10 ? r.m : null) + '</g>'; L.hats.innerHTML = s; go.h = L.hats.childNodes; B.showKeys(false); sound('toot'); X.draw(); if (fx.calm) { scene(3); scene(9); } };
    return {
      draw: function () {
        if (!X.started()) return; var s = '', k, help = X.help || X.demo; if (go) { V.set(B.fans()); return; }
        s += D.rect(1, 27.6, 76, 41.4, '#7a4522', 2) + D.rect(2, 28.6, 74, 39.4, '#e0ad74', 1.6); for (k = 0; k < 7; k++) s += D.rect(2, 34 + k * RH - 0.8, 74, 0.8, '#b37a45');
        for (k = 0; k < MAX; k++) s += k < d.k ? D.circ(hx(k), hy(k) - 2.4, 0.5, '#5a3016') : P.at(hx(k), hy(k), 0.76, hat((Math.floor(k / 5) * 3 + Math.floor(k / 10)) % 5)); if (d.k) s += D.rect(79, 28, 19.5, 9.4, '#3a2250', 2.6, 'stroke="#ffd23f" stroke-width=".7"') + K.txt(88.7, 34.8, many(d.k, 'hat'), d.k > 9 ? 4.4 : 5, '#ffe27a');
        s += D.rect(2, 69.8, 46, 6.4, '#fff1d6', 2) + K.txt(25, 74.4, help && d.k && d.k <= 10 ? many(d.k, 'hat') + ' × ' + r.m + ' = ' + d.k * r.m : help ? '? × ' + r.m + ' = ' + r.all : r.all + ' ÷ ' + r.m + ' = ?', 4.4, INK); if (help) for (k = 0; k < folk.length; k++) if (folk[k].row < d.k && d.k <= 10) s += D.oval(folk[k].x, folk[k].y + 0.2, 2.6 * folk[k].z * 1.3, 0.9, '#ffd23f');
        V.set(s); if (fx.calm) scene(0.01);
      },
      point: function () { if (go) return null; if (!X.help && !X.demo) return X.teach && !d.moved ? [40, 116] : null; if (d.k === r.ans) return null; return d.k > r.ans ? [13, 116] : r.ans - d.k >= 5 ? [72, 116] : [40, 116]; },
      miss: function () { launch(false); },
      win: function () { if (!X.demo) X.memo.wins2 = (X.memo.wins2 || 0) + 1; launch(true); },
      begin: function () { build(); X.draw(); }
    };
  }
})();
