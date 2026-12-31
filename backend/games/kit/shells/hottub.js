/* Sidekick game shell: hottub. Hot Tub Street, a frozen street in the mountains with one hot tub on skis (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The street IS the dot plot: every resident is one room above their house number, so a crowd is a tower and a loner stands far off. His name is Walt.
   Open the doors and everybody really runs to the tub in a bathrobe. A walk of 5 houses or more, and they arrive as an ice cube.
     job: 'park'    drag the tub to the center. Halfway between the two ends hardly anybody lives, so everybody freezes. That is the slip, and the shell makes it.
     job: 'tent'    park the tub (center), then pull the tent from the first house to the last (spread)
     job: 'sled'    park, pull the tent, then put the sled on the long side (shape). It slides down the long tail and fetches whoever lives there
     job: 'split'   the street floats on a lake. Steer Gerald the narwhal under the ice and ram it wherever there is a long empty stretch. Clusters stay together,
                    an outlier floats off alone. The slip saws off the biggest number, although a neighbor lives next door. The shell makes that too.
     homes: [3, 4, 4, 5, 19], axis: [1, 21], from: 21      house numbers (whole, 5 to 10 of them), the ends of the street, and where the tub (or Gerald, at a half: 1.5) starts
     dark: true     the windows are dark: only the list of numbers is given. Tapping a number on the list lights its window
   park, tent, sled: the center is the middle resident (one house off still counts). It must be at least 3 houses from the halfway spot, and nobody may live within 1 of that spot.
   split: neighbors are at most 2 apart, empty stretches at least 5 wide. The last round needs two cuts, or luck wins it.
   Round keys: job, homes, axis, from, dark; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, FAR = 5;
  var T = K.look('hottub', { sound: 'chip|-5', fx: 'splash', sleek: { bg: ['#0b1836', '#27507a'], acc: '#ff9a4d', acc2: '#5fe3d6', pattern: 'none', crew: { style: 'beanie', gear: 'none', skin: '#c68a5e', hair: '#2a1b1b', top: '#5fe3d6' } }, art: function (p) {
    var y = p.top + 62, T0 = p.T, i, s = '', g = P.grad(['#dff1ff', '#a9cdea', '#6f9cc6']), a = P.grad(['rgba(95,227,214,0)', 'rgba(95,227,214,.55)', 'rgba(140,255,190,0)']), b = P.grad(['rgba(190,130,255,0)', 'rgba(190,130,255,.42)', 'rgba(95,227,214,0)']);
    for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 30), 0.14 + p.rnd() * 0.34, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.6).toFixed(2) + '"');
    s += a.def + b.def + D.path('M-4 ' + (p.top + 6) + 'C20 ' + (p.top - 12) + ' 38 ' + (p.top + 14) + ' 62 ' + (p.top - 2) + 'S92 ' + (p.top - 8) + ' 104 ' + (p.top + 3) + 'V' + (p.top + 27) + 'C84 ' + (p.top + 14) + ' 70 ' + (p.top + 26) + ' 52 ' + (p.top + 22) + 'S18 ' + (p.top + 20) + ' -4 ' + (p.top + 30) + 'Z', a.url) + D.path('M-4 ' + (p.top - 4) + 'C22 ' + (p.top + 4) + ' 20 ' + (p.top - 18) + ' 34 ' + (p.top - 14) + 'S70 ' + (p.top + 4) + ' 104 ' + (p.top - 16) + 'V' + (p.top + 10) + 'C80 ' + (p.top + 18) + ' 60 ' + (p.top + 4) + ' 34 ' + (p.top + 10) + 'S10 ' + (p.top + 22) + ' -4 ' + (p.top + 16) + 'Z', b.url);
    s += P.mountain(14, y, 52, 30, '#3c5f8c') + P.mountain(86, y, 58, 34, '#355682') + P.mountain(50, y, 54, 23, '#4a719f');
    for (i = 0; i < 13; i++) s += P.pine(i * 8.6 - 1 + (i % 3), y + 3 + i % 2, 0.62 + (i % 3) * 0.16, '#214a5e');
    return s + g.def + D.path('M0 ' + (y + 3) + 'Q24 ' + (y - 1) + ' 50 ' + (y + 3) + 'T100 ' + (y + 2) + 'V' + T0 + 'H0Z', g.url) + D.path('M0 ' + (T0 - 21) + 'Q30 ' + (T0 - 26) + ' 60 ' + (T0 - 22) + 'T100 ' + (T0 - 24) + 'V' + T0 + 'H0Z', '#5f8fbc', 'opacity=".55"');
  } });
  var WALL = ['#b9653c', '#8b4f79', '#3d7390', '#a87a35', '#4c7f66', '#9c4a50'], ROBE = ['#ff8fa8', '#ffd166', '#8fd8f8', '#b9a2ff', '#9be08a', '#ffb37a', '#f7f3ff'], SKIN = ['#f0c3a0', '#8d5a3b', '#c68a5e', '#5e3a26', '#e2ab82'];
  var r2 = function (v) { return Math.round(v * 100) / 100; };

  /* ---- people, tub, houses. Everybody stands on 0, 0 and is 8.6 tall */
  var person = function (i, walt) {
    var sk = walt ? '#f0c3a0' : SKIN[i % 5], c = walt ? '#e9eef6' : ROBE[i % 7];
    return D.oval(-1.1, -0.2, 1, 0.55, '#ffffff') + D.oval(1.1, -0.2, 1, 0.55, '#ffffff') + D.path('M-2.3 -.3q-.5 -3.4 1 -5h2.600q1.500 1.600 1 5z', c, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".25"') + D.path('M-.9 -5.300L0 -3.300 .9 -5.300', 'none', 'stroke="' + P.dark(c, 0.35) + '" stroke-width=".4"') + D.line(-2.1, -2.7, 2.1, -2.7, P.dark(c, 0.3), 0.55)
      + D.circ(0, -6.7, 1.75, sk) + D.circ(-0.6, -6.7, 0.26, '#17131a') + D.circ(0.6, -6.7, 0.26, '#17131a')
      + (walt ? D.path('M-1.900 -7.300q.4 -2.300 2.300 -2.300 2 .2 3.200 2.500l-1.400 -.5q-.2 .2 -.4 .3z', '#e5383b') + D.circ(3.5, -6.9, 0.6, '#ffffff') + D.rect(-1.9, -7.7, 3.9, 0.8, '#ffffff', 0.4) + D.path('M-1.300 -5.600q.7 -.7 1.300 -.2 .6 -.5 1.300 .2 -.7 .5 -1.300 .1 -.6 .4 -1.300 -.1z', '#f2f2f2', 'stroke="#8a93a5" stroke-width=".15"') : (i % 2 ? D.path('M-1.900 -7.200q0 -2.500 1.900 -2.500t1.900 2.500q-1.900 -1 -3.800 0z', '#ffffff', 'stroke="#b8c9dc" stroke-width=".2"') : D.path('M-1.800 -6.900q-.2 -2 1.800 -2t1.800 2q-.6 -1.100 -1.800 -1.100t-1.800 1.100z', ['#2a1b1b', '#5a2e1b', '#e0a83a'][i % 3])) + D.path('M-.5 -5.900q.5 .4 1 0', 'none', 'stroke="#7a2f2a" stroke-width=".25"'));
  };
  var ICE = D.rect(-3.1, -10.2, 6.2, 10.6, 'rgba(170,228,255,.62)', 1, 'stroke="#f2fbff" stroke-width=".45"') + D.path('M-2.200 -8.900v5M-1.200 -9.200v2', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".9"');
  var tubBack = function () { var w = P.grad(['#9ffcf0', '#33c7c0']); return w.def + D.oval(0, 0.4, 9.6, 1.5, 'rgba(8,20,45,.35)') + D.path('M-9.800 -.6q-.9 1.200 .6 1.200h18.400q1.500 0 1.500 -1.600', 'none', 'stroke="#c9d6e8" stroke-width=".9"') + D.oval(0, -8.4, 8.3, 2.5, '#6b3f22') + D.oval(0, -8.2, 7.5, 2, w.url); };
  var tubFront = function (toy, lights) {
    var g = P.grad(['#8a4f28', '#d58a4c', '#b26a35', '#7a4322'], 'flat'), s = g.def + D.path('M-8.300 -8.400A8.300 2.500 0 0 0 8.300 -8.400L7.300 -1.200A7.300 1.700 0 0 1 -7.300 -1.200Z', g.url), i;
    for (i = -3; i <= 3; i++) s += D.line(i * 2.25, -6.1 - Math.abs(i) * 0.2, i * 2, -0.1 - Math.abs(i) * 0.1, 'rgba(60,28,8,.4)', 0.25);
    s += D.path('M-7.900 -5.200A7.900 2.200 0 0 0 7.900 -5.200M-7.500 -2.700A7.500 1.900 0 0 0 7.500 -2.700', 'none', 'stroke="#4a5a72" stroke-width=".7"') + D.path('M-8.300 -8.400A8.300 2.500 0 0 0 8.300 -8.400', 'none', 'stroke="#ecb67c" stroke-width=".55"');
    for (i = 0; i < 7; i++) s += D.circ((i - 3) * 2.4, -4.6 + (9 - (i - 3) * (i - 3)) * 0.16, 0.42, lights === false ? '#4a5a72' : ['#ffd166', '#ff8fa8', '#8fd8f8'][i % 3]);
    return s + (toy ? D.pic(toy, 4.6, -8.1, 3.6) : '');
  };
  var steam = function (k) { var s = '', i; for (i = 0; i < 3; i++) s += D.path('M' + (i * 4 - 4) + ' -11q-1.800 -2.500 0 -5t0 -5', 'none', 'class="k-glow" style="animation-delay:-' + i * 0.6 + 's" stroke="#ffffff" stroke-width="1.100" opacity="' + (k || 0.5) + '"'); return s; };
  // a tower of k rooms over one house number. lit: how many windows shine, home: somebody looks out
  var house = function (x, y, k, w, h, lit, home, seed, walt) {
    var c = walt ? '#5a6b86' : WALL[seed % 6], g = P.grad([P.dark(c, 0.15), P.light(c, 0.14), P.dark(c, 0.12)], 'flat'), top = y - k * h, s = g.def + (lit ? D.oval(x, y - k * h / 2, w * 1.25, k * h * 0.62 + 2, 'rgba(255,196,102,.14)') : '') + D.rect(x - w / 2, top, w, k * h, g.url), j;
    for (j = 0; j < k; j++) { var on = j < lit, wy = y - (j + 1) * h + 1.2, i = seed + j; s += D.rect(x - w * 0.36, wy, w * 0.72, h * 0.62, on ? '#ffdf94' : '#1c2f4d', 0.5, 'stroke="' + (on ? '#fff3cf' : '#3f5a80') + '" stroke-width=".25"'); if (on && home) s += D.circ(x, wy + h * 0.38, 1, walt ? '#f0c3a0' : SKIN[i % 5]) + (walt ? D.path('M' + (x - 1.1) + ' ' + (wy + h * 0.32) + 'q.2 -1.500 1.300 -1.500t1.600 1.500z', '#e5383b') : D.path('M' + (x - 1.05) + ' ' + (wy + h * 0.34) + 'q0 -1.400 1.050 -1.400t1.050 1.400q-1.050 -.6 -2.100 0z', i % 2 ? '#ffffff' : '#2a1b1b')) + D.rect(x - w * 0.36, wy + h * 0.52, w * 0.72, h * 0.1, '#ffb347'); if (j) s += D.line(x - w / 2, y - j * h, x + w / 2, y - j * h, 'rgba(255,255,255,.65)', 0.35); }
    return s + D.poly([[x - w * 0.7, top + 0.7], [x, top - 3.2], [x + w * 0.7, top + 0.7]], '#f4fbff', 'stroke="#c4dcf0" stroke-width=".3"');
  };
  // Gerald the narwhal: 0, 0 is the tip of his tusk
  var gerald = function () { var b = P.grad(['#8fa9c9', '#5b7aa3', '#3d587f'], 'ball'); return b.def + D.path('M-.5 7.500L0 0l.5 7.500z', '#fff3cf', 'stroke="#c9a86a" stroke-width=".25"') + D.path('M-.35 2.500l.6 .5M-.45 4.200l.8 .6M-.5 5.900l1 .7', 'none', 'stroke="#c9a86a" stroke-width=".3"') + D.path('M0 6.800q4.600 .4 4.400 6 -.3 4.400 -2.700 6.200l2.600 1.900q-2.700 .9 -4.300 -.8 -1.600 1.700 -4.300 .8l2.600 -1.900q-2.400 -1.800 -2.700 -6.200 -.2 -5.600 4.400 -6z', b.url) + D.oval(0, 13.6, 2.4, 3.6, '#dbe8f5', 'opacity=".8"') + D.oval(-4.6, 13.2, 1.9, 0.9, '#4c6a93', 'transform="rotate(38 -4.6 13.2)"') + D.oval(4.6, 13.2, 1.9, 0.9, '#4c6a93', 'transform="rotate(-38 4.6 13.2)"') + D.circ(-1.6, 9.7, 0.62, '#14181f') + D.circ(1.6, 9.7, 0.62, '#14181f') + D.circ(-1.4, 9.5, 0.2, '#ffffff') + D.circ(1.8, 9.5, 0.2, '#ffffff') + D.path('M-1.200 11.100q1.200 1 2.400 0', 'none', 'stroke="#14181f" stroke-width=".35"') + D.path('M-3.300 8.300h6.600l-.6 -1.500q-2.700 -1.300 -5.400 0z', '#ff9a4d') + D.rect(-1, 6.7, 2, 1, '#fff3cf', 0.4); };

  /* ---- the numbers */
  var asc = function (a) { return a.slice().sort(function (p, q) { return p - q; }); }, middle = function (s) { var n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }, walks = function (s, at) { return s.reduce(function (t, v) { return t + Math.abs(v - at); }, 0); }, near = function (p, q) { return Math.abs(p - q) <= 1; };
  var cutsOf = function (r, d) { var o = {}; d.cuts.forEach(function (c) { o[r.s.filter(function (v) { return v < c; }).length] = 1; }); return Object.keys(o).map(Number).sort(function (a, b) { return a - b; }); }, same = function (a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); };
  var spot = function (r, g, at) { return Math.max(r.s[g - 1] + 0.5, Math.min(r.s[g] - 0.5, at)); };   // where Gerald rams for the stretch before resident g, coming from `at`
  var order = function (r) { return r.from > (r.lo + r.hi) / 2 ? r.ans.slice().reverse() : r.ans; };   // the stretch that is nearest to Gerald comes first
  var list = function (a) { return a.length < 2 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };

  S.shell.add('hottub', function (spec) {
    return K.build('hottub', spec, {
      picks: ['🦆', '🐙', '🐳', '🐢', '🦀', '🦩'], pickKey: 'toys', pickLabel: 'Pick this bath toy', lines: ['Pick a bath toy.', 'Heat it up. Tap 3 times.'], intro: 'Pick a bath toy. Then heat up the tub.', host: '🛷', hostLabel: 'The tub driver', emoji: '🛁', done: 'Everybody is warm. Even Walt.', last: 'Last street tonight. No help this time.', askSize: 4, cheerAt: [50, 36],
      like: function (r) { return r.job + (r.job === 'split' ? r.ans.length : ''); },
      read: function (o, name) {
        var no = function (t) { fail('hottub', name + ' ' + t); }, h = o.homes, ax = o.axis, r = { job: o.job, h: h, ax: ax, from: o.from, dark: !!o.dark }, i;
        if (!/^(park|tent|sled|split)$/.test(o.job)) no('needs `job`: park, tent, sled or split'); if (!Array.isArray(h) || h.length < 5 || h.length > 10 || h.some(function (v) { return v % 1; })) no('needs `homes`: 5 to 10 whole house numbers');
        r.s = asc(h); r.lo = r.s[0]; r.hi = r.s[r.s.length - 1]; if (!Array.isArray(ax) || !(ax[0] < r.lo && ax[1] > r.hi) || ax[1] - ax[0] > 30) no('needs `axis`: [start, end] with one free house at both ends, at most 30 long');
        if (o.job === 'split') {
          r.ans = []; for (i = 1; i < r.s.length; i++) { var q = r.s[i] - r.s[i - 1]; if (q >= 5) r.ans.push(i); else if (q > 2) no('has houses ' + q + ' apart. Use at most 2 inside a cluster and at least 5 for an empty stretch'); }
          r.t = r.s.indexOf(r.hi); if (!r.ans.length || r.ans.indexOf(r.t) >= 0 && r.ans.length < 2) no('needs an empty stretch, and the biggest number must not be the only loner'); if (!(o.from % 1) || o.from < ax[0] || o.from > ax[1]) no('needs `from` at a half, like 1.5');
          if (r.ans.indexOf(r.t) >= 0) { r.top = true; } return r;
        }
        r.med = middle(r.s); r.mid = (r.lo + r.hi) / 2; r.at = Math.round(r.med); if (Math.abs(r.med - r.mid) < 3.5) no('has its center too close to the halfway spot'); if (h.some(function (v) { return Math.abs(v - r.mid) <= 1.5; })) no('has somebody living at the halfway spot'); if (o.from % 1 || o.from < ax[0] || o.from > ax[1] || Math.abs(o.from - r.med) < 3 || near(o.from, r.mid)) no('needs `from`: a house that is neither the center nor halfway');
        r.tail = r.hi - r.med > r.med - r.lo ? 'R' : 'L'; return r;
      },
      data: function (G) { var r = G.r, d = { lit: [] }; if (r.job === 'split') { d.at = r.from; d.cuts = []; } else { d.tub = r.from; d.l = r.ax[0]; d.r = r.ax[1]; d.sled = ''; d.sel = 'tub'; d.parked = false; } return d; },
      say: function (G) { var r = G.r, a = r.dark ? 'Tap a number to light its window. ' : ''; return a + { park: 'Drag the tub to the center of the street.', tent: 'Park the tub. Then pull the tent from the first house to the last.', sled: 'Park, stretch the tent, then put the sled on the long side.', split: 'Steer Gerald under an empty stretch. Push him up to break the ice.' }[r.job]; },
      ask: function (G) { var r = G.r, n = r.h.length; return { park: n + ' cold neighbors, one hot tub. Where is the center of this street?', tent: 'Center first, then spread. Park the tub and cover every house.', sled: 'Center, spread, shape! Which side has the long tail?', split: r.ans && r.ans.length > 1 ? 'Outliers live far from everybody. Break the ice at every long empty stretch.' : 'Break the ice at the long empty stretch. Who floats off?' }[r.job]; },
      action: function (G) { return G.r.job === 'split' ? 'Let it float' : 'Open the doors'; },
      win: function (G) {
        var r = G.r, c = 'Center near ' + r.med; if (r.job === 'split') { var a = groups(r, r.ans), one = a.filter(function (g) { return g.length === 1; }).map(function (g) { return g[0]; }); return one.length ? list(one) + (one.length > 1 ? ' are outliers' : ' is an outlier') + ': far from everybody else.' : (a.length === 2 ? 'Two' : 'Three') + ' clusters, and no outlier. Nobody lives alone here.'; }
        return r.job === 'park' ? 'At house ' + r.at + ' all the walks make ' + walks(r.s, r.at) + ' steps. Halfway, at ' + Math.floor(r.mid) + ', they make ' + walks(r.s, Math.floor(r.mid)) + '.' : c + ', spread from ' + r.lo + ' to ' + r.hi + (r.job === 'sled' ? ', long tail to the ' + (r.tail === 'R' ? 'right.' : 'left.') : '.');
      },
      why: function (G) { var r = G.r; return r.top ? r.hi + ' is an outlier, but not the only one. Look at the small numbers too.' : r.job === 'split' ? r.hi + ' is the biggest number, but ' + r.s[r.t - 1] + ' lives next door. An outlier is far from everybody.' : 'That is halfway between the two ends. Hardly anybody lives there. Go where the crowd is.'; },
      tell: function (G, d) {
        var r = G.r; if (r.job === 'split') { var c = cutsOf(r, d); if (same(c, [r.t]) && !r.top) return null; var off = c.filter(function (g) { return g > 0 && g < r.s.length && r.ans.indexOf(g) < 0; })[0]; return off ? r.s[off - 1] + ' and ' + r.s[off] + ' are neighbors. That crack runs between friends.' : 'There is still a long empty stretch in one piece of ice.'; }
        if (near(d.tub, r.mid)) return null; if (!near(d.tub, r.med)) return 'Too many people walk far. Find the middle person in the crowd.'; if (r.job !== 'park' && d.l !== r.lo) return 'The first house is number ' + r.lo + '. The tent has to start there.'; if (r.job !== 'park' && d.r !== r.hi) return 'The last house is number ' + r.hi + '. The tent has to end there.'; return 'That side is short and steep. The tail is the long, thin side.';
      },
      how: function (G) {
        var r = G.r, n = Math.abs(r.at - r.from); if (r.job === 'split') return ['Every lit window is one neighbor. Look for nobody.', 'Steer Gerald under the empty stretch.', { at: Math.abs(spot(r, order(r)[0], r.from) - r.from), say: 'Push him up. The ice breaks!' }];
        return ['Every lit window is one neighbor.', 'Slide the tub to the middle of the crowd, not of the street.'].concat(r.job === 'park' ? [] : [{ at: n, say: 'Now pull both tent pegs to the first and last house.' }]);
      },
      lesson: function (G) {
        var r = G.r, n = r.s.length, k = Math.abs(r.at - r.from), L = groups(r, r.ans || []);
        if (r.job === 'split') { var one = L.filter(function (g) { return g.length < 2; }).map(function (g) { return g[0]; }), out = [one.length ? list(one) + (one.length > 1 ? ' have' : ' has') + ' nobody close.' : 'Everybody has neighbors: ' + (L.length === 2 ? 'two' : 'three') + ' clusters.'], p = r.from, done = 0; order(r).forEach(function (g) { out.push({ at: done, say: 'Nobody lives between ' + r.s[g - 1] + ' and ' + r.s[g] + '. Break it there.' }); var q = spot(r, g, p); done += Math.abs(q - p) + 1; p = q; }); return out; }
        var a = ['Halfway between ' + r.lo + ' and ' + r.hi + ' is ' + r.mid + '. Nobody lives there!', 'Line up all ' + n + ' people. ' + (n % 2 ? 'The one in the middle lives' : 'The two in the middle live') + ' at ' + (n % 2 ? r.med : r.s[n / 2 - 1] === r.s[n / 2] ? r.med : r.s[n / 2 - 1] + ' and ' + r.s[n / 2]) + '.']; if (r.job !== 'park') a.push({ at: k, say: 'Spread: from the first house, ' + r.lo + ', to the last, ' + r.hi + '.' }); if (r.job === 'sled') a.push({ at: k + 2, say: 'Few people, far out, on the ' + (r.tail === 'R' ? 'right' : 'left') + '. That is the long tail.' }); return a;
      },
      steps: function (G, slip) {
        var r = G.r, out = [], go = function (from, to) { if (to !== from) out.push({ tap: to > from ? 'right' : 'left', times: Math.abs(to - from) }); };
        if (r.job === 'split') { var p = r.from; (slip ? [r.t] : order(r)).forEach(function (g) { var q = spot(r, g, p); go(p, q); out.push({ tap: 'ram' }); p = q; }); return out; }
        go(r.from, slip ? Math.round(r.mid) : r.at); if (r.job === 'park') return out; out.push({ tap: 'pegL' }); go(r.ax[0], r.lo); out.push({ tap: 'pegR' }); go(r.ax[1], r.hi); if (r.job === 'sled') out.push({ drag: 'sled', toXY: [r.tail === 'R' ? 92 : 8, 52] }); return out;
      },
      check: function (r, d) { if (r.job === 'split') return same(cutsOf(r, d), r.ans); return near(d.tub, r.med) && (r.job === 'park' || (d.l === r.lo && d.r === r.hi)) && (r.job !== 'sled' || d.sled === r.tail); },
      trap: function (r, d) { return r.job === 'split' ? same(cutsOf(r, d), [r.t]) : near(d.tub, r.mid); },
      ready: function (r, d) { return r.job === 'split' ? d.cuts.length > 0 : d.parked && (r.job === 'park' || (d.l !== r.ax[0] && d.r !== r.ax[1])) && (r.job !== 'sled' || !!d.sled); },
      scene: function (X) { return X.r.job === 'split' ? floe(X) : street(X); }
    });
  });
  function groups(r, cuts) { var out = [], p = 0; cuts.concat([r.s.length]).forEach(function (c) { if (c > p) out.push(r.s.slice(p, c)); p = c; }); return out; }

  /* ---- what both kinds of street share: the houses by number, the list for a dark street, the frame clock, the warm-up tub */
  function base(X, G) {
    var r = X.r, d = X.d, st = X.stage, u = 90 / (r.ax[1] - r.ax[0]), x0 = 5, B = { u: u, w: Math.min(5.4, u * 0.92), h: 7, x: function (v) { return x0 + (v - r.ax[0]) * u; }, at: function (px) { return (px - x0) / u + r.ax[0]; } }, lone = groups(r, r.job === 'split' ? r.ans : []).filter(function (g) { return g.length === 1; }).map(function (g) { return g[0]; });
    B.walt = r.job === 'split' ? lone[0] : r.tail === 'R' ? r.hi : r.lo; B.nums = r.s.filter(function (v, i) { return r.s.indexOf(v) === i; });
    B.folk = r.s.map(function (v, i) { return { v: v, i: i, lvl: i - r.s.indexOf(v), walt: v === B.walt }; });
    // how many windows of house v shine now, and are they at home
    B.lit = function (v) { var all = r.s.filter(function (q) { return q === v; }).length; return !r.dark || B.open ? all : d.lit.filter(function (k) { return r.h[k] === v; }).length; };
    B.house = function (v, away) { var all = r.s.filter(function (q) { return q === v; }).length, k = B.lit(v); return k ? house(B.x(v), G, k, B.w, B.h, away ? 0 : k, !away, v * 7 % 11, v === B.walt && (r.job !== 'split' || !r.dark || B.open)) : r.dark && all ? '' : ''; };
    B.axis = function (y, c, from, to) { var s = '', v, every = r.ax[1] - r.ax[0] > 12 ? 5 : 1, t; for (v = r.ax[0]; v <= r.ax[1]; v++) { if (v < from || v > to) continue; t = v % every === 0; s += D.line(B.x(v), y, B.x(v), y + (t ? 1.7 : 1), c, t ? 0.5 : 0.3) + (t ? K.txt(B.x(v), y + 5.4, v, 3.9, c) : ''); } return s; };
    // the list. A number that is tapped lights a window over its house: the child makes the picture
    var n = r.h.length, cw = Math.min(11, 94 / n), cx = function (i) { return 50 + (i - (n - 1) / 2) * cw; };
    if (r.dark) r.h.forEach(function (v, i) { K.hot(X, 'who' + i, cx(i), 32, cw, 10, 'Neighbor ' + (i + 1) + ', house ' + v, function () { var k = d.lit.indexOf(i); if (k >= 0) { d.lit.splice(k, 1); sound('tick'); return; } d.lit.push(i); sound('ding'); fx.boom(st, 'spark', B.x(v), G - B.lit(v) * B.h + 3, { n: 14, colors: ['#ffdf94', '#ffffff'] }); }); });
    B.cards = function () { if (!r.dark) return ''; return r.h.map(function (v, i) { var on = d.lit.indexOf(i) >= 0; return D.rect(cx(i) - cw / 2 + 0.5, 28, cw - 1, 8.4, on ? '#ffdf94' : '#f4fbff', 1.6, 'stroke="' + (on ? '#ff9a4d' : '#9fc3e2') + '" stroke-width=".5"') + K.txt(cx(i), 34.1, v, 5.2, '#14243f'); }).join(''); };
    B.loop = function (fn) { var last = 0, go = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; fn(dt); requestAnimationFrame(go); }; if (fx.calm) return; requestAnimationFrame(go); };
    B.box = function (z, y, h, layers) { var sp = st.sprite({ html: '<svg viewBox="0 ' + y + ' 100 ' + h + '" style="width:100%;height:100%;overflow:visible">' + layers.map(function (n) { return '<g data-l="' + n + '"></g>'; }).join('') + '</svg>', w: 100, h: h, x: 50, y: y + h / 2, z: z, label: 'The street' }), L = {}; sp.el.style.pointerEvents = 'none'; X.g(sp); Array.prototype.forEach.call(sp.el.querySelectorAll('[data-l]'), function (e) { L[e.getAttribute('data-l')] = e; }); return L; };
    B.g = function (html) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = html; return e; };
    B.put = function (e, x, y, s, a) { e.setAttribute('transform', 'translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(s == null ? 1 : s) + ')' + (a ? ' rotate(' + r2(a) + ')' : '')); };
    var toy = function (n) { return '<svg viewBox="-13 -24 26 26" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + (n ? steam(0.25 + n * 0.22) : '') + tubBack() + (n > 2 ? P.at(-3, -3.4, 1, person(1)) : '') + (n > 1 ? P.at(0.4, -3.2, 1, person(3)) : '') + tubFront(n ? X.pick() : '', n > 0) + '</svg>'; };
    X.play({ html: toy(0), w: 56, h: 56, x: 50, y: 68, label: 'The hot tub', hand: [58, 76], onTap: function (n, sp) { sp.set({ html: toy(n), w: 56, h: 56 }); fx.boom(st, 'splash', 50, 66, { n: 14 + n * 8, colors: ['#9ffcf0', '#5fe3d6', '#ffffff'] }); fx.boom(st, 'smoke', 50, 56, { n: 6 + n * 4 }); } });
    return B;
  }

  /* ---- park, tent, sled: everybody runs to the tub */
  function street(X) {
    var r = X.r, d = X.d, st = X.stage, G = 76, ROAD = 93.5, B = base(X, G), V = K.view(X, 0, 26, 100, 78, 3), tent = r.job !== 'park', sled = r.job === 'sled', L = B.box(6, 26, 78, ['back', 'soak', 'front', 'run', 'sled']), go = null, tx = B.x(d.tub), live = function () { return X.started() && !X.won(); };
    var most = Math.max.apply(0, B.nums.map(function (v) { return r.s.filter(function (q) { return q === v; }).length; })), wall = B.h * 1.55, high = B.h * most + 5.2;
    L.back.innerHTML = steam(0.4) + tubBack();
    var slope = function (side) { var a = B.x(d.tub), b = side === 'L' ? B.x(d.l) - B.w * 0.6 : B.x(d.r) + B.w * 0.6; return { a: [a, G - high], b: [b, G - wall] }; };
    // ---- the crowd
    var crowd = B.folk.map(function (f) { var e = B.g('<g>' + person(f.i, f.walt) + '</g><g style="display:none">' + ICE + '</g>'); e.style.display = 'none'; L.run.appendChild(e); return { f: f, e: e, ice: e.lastChild, x: B.x(f.v), y: G - f.lvl * B.h, seat: [(f.i % 5 - 2) * 2.9 + (f.i > 4 ? 1.2 : 0), f.i > 4 ? -2.6 : -4.4] }; });
    var home = function () { if (!go) return; go = null; B.open = false; crowd.forEach(function (c) { c.e.style.display = 'none'; c.ice.style.display = 'none'; c.done = false; if (c.e.parentNode !== L.run) L.run.appendChild(c.e); }); L.sled.innerHTML = ''; if (sp && d.sled) sp.show(); };
    var fetch1 = function (c) { return go && go.good && sled && c.f.walt; };   // the sled brings Walt
    var step = function (c, t) {
      var dx = Math.abs(c.x - B.x(d.tub)), n = Math.abs(c.f.v - d.tub), ride = fetch1(c), lag = ride ? 1.05 : 0.12 + c.f.i * 0.05, drop = 0.24, run = ride ? 0.6 : Math.max(0.12, n * 0.115), q = t - lag, lane = ROAD - 3 + c.f.i % 3 * 1.6, side = c.x < B.x(d.tub) ? 1 : -1; if (q < 0) { c.e.style.display = 'none'; return; } c.e.style.display = '';
      if (q < drop) { var k = q / drop; B.put(c.e, c.x, c.y + (lane - c.y) * k * k, 0.8 + k * 0.15); return; }
      q -= drop; if (q < run) { var m = q / run, walked = n * m, cold = !ride && walked >= FAR; if (cold && c.ice.style.display === 'none') { c.ice.style.display = ''; sound('tick'); fx.boom(st, 'spark', c.x + side * dx * m, lane - 5, { n: 6, colors: ['#d7f5ff', '#ffffff'] }); } B.put(c.e, c.x + side * dx * m, lane - (cold || ride ? 0 : Math.abs(Math.sin(q * 22)) * 1.6), 1, cold ? 0 : side * 6); return; }
      q -= run; var j = Math.min(1, q / 0.3); if (j >= 1 && !c.done) { c.done = true; L.soak.appendChild(c.e); sound(n >= FAR && !ride ? 'no' : 'pop'); fx.boom(st, 'splash', B.x(d.tub) + c.seat[0], ROAD - 9, { n: 8, size: 0.6, colors: ['#9ffcf0', '#ffffff'] }); }
      var sx = B.x(d.tub) + c.seat[0], sy = ROAD + c.seat[1]; B.put(c.e, B.x(d.tub) + c.seat[0] * j, lane + (sy - lane) * j - Math.sin(j * Math.PI) * 9 - (c.done && go.good ? Math.abs(Math.sin(t * 5 + c.f.i)) * 0.7 : 0), 1); if (go.good && q > 0.9) c.ice.style.display = 'none';
    };
    // the sled runs down its side of the tent. On the long side it fetches Walt, on the short one it meets a snowman
    var sledRun = function (t) { if (!sled || !d.sled) return; var q = slope(d.sled), flat = Math.abs(Math.abs(q.a[0] - q.b[0]) - Math.abs(slope(d.sled === 'L' ? 'R' : 'L').a[0] - slope(d.sled === 'L' ? 'R' : 'L').b[0])) < B.u * 2.2, k = flat ? 0 : Math.min(1, Math.max(0, t - 0.2) / 0.75), x = q.a[0] + (q.b[0] - q.a[0]) * (0.25 + 0.75 * k * k), y = q.a[1] + (q.b[1] - q.a[1]) * (0.25 + 0.75 * k * k), a = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]) / Math.PI * 180, back = Math.min(1, Math.max(0, (t - 1.3) / 0.6)); if (d.sled === 'L') a -= 180; if (go.good && back) { x = B.x(B.walt) + (B.x(d.tub) - B.x(B.walt)) * back; y = ROAD - 2; a = 0; } if (go.good && back >= 1) { L.sled.innerHTML = ''; return; } if (!L.sled.firstChild) L.sled.innerHTML = '<g>' + D.pic('🛷', 0, -2.4, 9) + '</g>'; B.put(L.sled.firstChild, x, y, 1, a); if (!go.good && !flat && k >= 1 && !go.bonk) { go.bonk = true; sound('no'); fx.boom(st, 'smoke', x, y, { n: 14 }); } };
    var tick = function (dt) { tx += (B.x(d.tub) - tx) * Math.min(1, dt * 13); ['back', 'front'].forEach(function (k) { B.put(L[k], tx, ROAD, 1); }); if (go) { go.t += dt * (X.demo ? 1.4 : 1); crowd.forEach(function (c) { step(c, go.t); }); sledRun(go.t); } };
    B.loop(tick); var now = function (t) { if (fx.calm) { tx = B.x(d.tub); tick(0.001); if (go) { go.t = t; tick(0); } } };
    // ---- hands
    var set = function (what, v) { home(); if (what === 'tub') { v = Math.max(r.ax[0], Math.min(r.ax[1], v)); if (v === d.tub) return false; d.tub = v; d.parked = true; } else if (what === 'l') { v = Math.max(r.ax[0], Math.min(d.r - 2, v)); if (v === d.l) return false; d.l = v; } else { v = Math.min(r.ax[1], Math.max(d.l + 2, v)); if (v === d.r) return false; d.r = v; } d.sel = what; d.moved = true; return true; };
    var nudge = function (dv) { return function () { if (set(d.sel, d[d.sel] + dv)) sound('tick'); else sound('no'); }; }, kx = sled ? [11.5, 32.5] : [31, 69], kw = sled ? 19 : 34;
    X.key('left', '◀', kx[0], kw, false, 'One house to the left', nudge(-1), 5, 110); X.key('right', '▶', kx[1], kw, false, 'One house to the right', nudge(1), 5, 110);
    var grab = function (id, what, text) { return K.hot(X, id, 50, 74, 9.6, 12, text, function () { d.sel = what; sound('pop'); }, 9); }, pl = tent ? grab('pegL', 'l', 'The left tent peg') : null, pr = tent ? grab('pegR', 'r', 'The right tent peg') : null;
    K.touch(st, { x: 1, y: 40, w: 98, h: 62, z: 11, dir: 'h', on: function () { return live(); }, start: function (p) { d.sel = !tent || !d.parked || p[1] > 85 ? 'tub' : Math.abs(p[0] - B.x(d.l)) < Math.abs(p[0] - B.x(d.r)) ? 'l' : 'r'; }, at: function () { return d.sel === 'tub' ? [B.x(d.tub), ROAD + 4.6] : [B.x(d[d.sel]), G + 2]; }, value: function () { return d[d.sel]; }, want: function (px) { return Math.max(r.ax[0], Math.min(r.ax[1], Math.round(B.at(px)))); }, set: function (v) { if (set(d.sel, v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    // ---- the sled: carried by hand to one side of the tent
    var sp = null, rest = [72, 110], lay = null; if (sled) { sp = X.g(st.sprite({ id: 'sled', html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + D.pic('🛷', 0, 0, 11) + '</svg>', w: 13, h: 12, x: rest[0], y: rest[1], z: 14, drag: 'free', kind: 'sled', label: 'The sled' })); st.on('change', function () { if (!live() || !sp) return; var q = lay || rest; if (Math.abs(sp.x - q[0]) + Math.abs(sp.y - q[1]) < 1.5) return; home(); d.sled = sp.y > 100 ? '' : sp.x < B.x(d.tub) ? 'L' : 'R'; d.moved = true; sound(d.sled ? 'ding' : 'tick'); X.say(X.askFor()); X.draw(); }); }
    var tray = sled ? X.g(st.sprite({ html: '', w: 40, h: 12, x: rest[0], y: rest[1], z: 7, label: 'Where the sled waits' })) : null; if (tray) tray.el.style.pointerEvents = 'none';
    var sledOn = function () { return sled && X.started() && d.parked && d.l !== r.ax[0] && d.r !== r.ax[1]; };

    return {
      draw: function () {
        var s = '', won = X.won(), help = X.help || X.demo, away = go && !go.reset, i, tubx = B.x(d.tub); B.open = !!go || won;
        // lights over the street: one more string for every street that is warm already
        var ly = r.dark ? 39 : 27.5, bulbs = 5 + X.memo.wins * 2; s += D.path('M0 ' + ly + 'Q50 ' + (ly + 9) + ' 100 ' + ly, 'none', 'stroke="#0b1836" stroke-width=".55"');
        for (i = 0; i < bulbs; i++) { var bt = (i + 0.5) / bulbs, by = ly + 18 * bt * (1 - bt), bc = ['#ffd166', '#ff8fa8', '#8fd8f8', '#9be08a'][i % 4]; s += D.circ(bt * 100, by + 1.7, 2.6, bc, 'opacity=".28" class="k-glow" style="animation-delay:-' + i * 0.4 + 's"') + D.oval(bt * 100, by + 1.7, 1, 1.35, bc) + D.rect(bt * 100 - 0.5, by - 0.1, 1, 0.8, '#0b1836', 0.2); }
        s += D.rect(0, G, 100, 8, '#eef8ff', 0) + D.rect(0, G + 8, 100, 20, '#86b2d6', 0, 'opacity=".55"') + D.path('M0 ' + (G + 13) + 'H100M0 ' + (G + 20) + 'H100', 'none', 'stroke="#ffffff" stroke-width=".35" stroke-dasharray="6 5" opacity=".5"');
        // the tent hangs behind the houses that fit under it. Whoever is too tall for it pokes out
        if (tent && d.parked) { var a = B.x(d.l) - B.w * 0.6, b = B.x(d.r) + B.w * 0.6, pts = [[a, G], [a, G - wall], [tubx, G - high], [b, G - wall], [b, G]]; s += D.poly(pts, 'rgba(255,154,77,.34)', 'stroke="#ffd2ab" stroke-width=".8"'); for (i = 1; i < 6; i++) s += D.line(tubx, G - high, a + (tubx - a) * i / 6, G, 'rgba(255,255,255,.28)', 0.8) + D.line(tubx, G - high, tubx + (b - tubx) * i / 6, G, 'rgba(255,255,255,.28)', 0.8); s += D.line(tubx, G - high - 3, tubx, G, '#fff3cf', 0.6) + D.poly([[tubx, G - high - 3.4], [tubx + 4.6, G - high - 1.9], [tubx, G - high - 0.4]], T.acc); }
        B.nums.forEach(function (v) { s += B.house(v, away); });
        if (tent && d.parked) [['l', d.l], ['r', d.r]].forEach(function (q) { var x = B.x(q[1]) + (q[0] === 'l' ? -1 : 1) * B.w * 0.6, on = d.sel === q[0] && live(); s += D.line(x, G - wall, x, G + 1, on ? '#ffffff' : '#ffd2ab', on ? 1.3 : 0.9) + D.poly([[x - 1.7, G - 1.6], [x + 1.7, G - 1.6], [x, G + 3]], on ? '#ffffff' : T.acc, 'stroke="#14243f" stroke-width=".3"') + D.circ(x, G - wall, 1.2, on ? '#ffffff' : T.acc); });
        s += B.axis(G + 0.6, '#22406b', r.ax[0], r.ax[1]) + B.cards();
        // while there is help: everybody's walk, drawn as a trail of slippers
        if (r.job === 'park' && help && !go) { B.nums.forEach(function (v, k) { if (B.x(v) === tubx) return; var y = 85.6 + k % 3 * 1.5; s += D.line(B.x(v), y, tubx, y, Math.abs(v - d.tub) >= FAR ? '#14406b' : '#ffffff', 0.7, 'stroke-dasharray=".1 1.7"'); }); }
        if (r.job === 'park' && (help || won)) s += D.rect(66, 38, 31, 9.4, 'rgba(11,24,54,.72)', 2) + K.txt(81.5, 44.4, walks(r.s, d.tub) + ' steps', 5.2, near(d.tub, r.med) ? T.good : '#ffffff');
        V.set(s); L.front.innerHTML = tubFront(X.pick(), true); now(9);
        if (pl) { pl.moveTo(Math.max(5, B.x(d.l) - B.w * 0.6), G - 1); pr.moveTo(Math.min(95, B.x(d.r) + B.w * 0.6), G - 1); [pl, pr].forEach(function (q) { if (X.started() && d.parked) q.show(); else q.hide(); }); }
        if (tray) tray.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border:.4cqw dashed rgba(255,255,255,.6);border-radius:2.4cqw;display:grid;place-items:center;font:600 3.5cqw/1.1 Lexend,sans-serif;color:#fff;text-align:center">' + (sledOn() ? '' : 'first the tent') + '</div>', w: 40, h: 12 });
        if (sp) { var q = d.sled && slope(d.sled); lay = q ? [r2(Math.max(7, Math.min(93, (q.a[0] + q.b[0]) / 2))), r2((q.a[1] + q.b[1]) / 2 - 3.5)] : null; if (!sledOn() || go) sp.hide(); else sp.show(); var to = lay || rest; if (Math.abs(sp.x - to[0]) + Math.abs(sp.y - to[1]) > 0.2) sp.moveTo(to[0], to[1]); }
      },
      point: function () { if (go || !(X.help || X.demo || (X.teach >= 1 && !d.moved))) return null; var key = function (a, b) { return a === b ? null : [kx[a < b ? 1 : 0] + 3, 116]; }; if (!near(d.tub, r.med)) return d.sel === 'tub' ? key(d.tub, r.at) : [B.x(d.tub), ROAD]; if (!tent) return null; if (d.l !== r.lo) return d.sel === 'l' ? key(d.l, r.lo) : [B.x(d.l) + 2, G + 5]; if (d.r !== r.hi) return d.sel === 'r' ? key(d.r, r.hi) : [B.x(d.r) + 2, G + 5]; return sled && d.sled !== r.tail ? [rest[0] + 3, rest[1] + 6] : null; },
      miss: function () { home(); go = { t: 0, good: false }; sound('toot'); var n = r.s.filter(function (v) { return Math.abs(v - d.tub) >= FAR; }).length; X.sk.after(2300, function () { if (go && !X.won() && n > 2) fx.shake(st, 0.7); }); X.later(6400, function () { home(); }); },
      win: function () { home(); go = { t: 0, good: true }; sound('toot'); X.sk.after(1500, function () { fx.boom(st, 'splash', B.x(d.tub), ROAD - 8, { n: 40, size: 1.2, colors: ['#9ffcf0', '#5fe3d6', '#ffffff'] }); fx.punch(st, B.x(d.tub), ROAD - 6, 1.05); }); if (X.solo) { X.sk.after(1700, function () { fx.finale(X, ['#ff9a4d', '#5fe3d6', '#ffd166']); }); } },
      begin: function () { X.draw(); }
    };
  }

  /* ---- split: the street floats, and Gerald breaks it */
  function floe(X) {
    var r = X.r, d = X.d, st = X.stage, G = 70, ICE_H = 11, B = base(X, G), V = K.view(X, 0, 26, 100, 98, 3), L = B.box(6, 26, 98, ['land', 'arms', 'tubs', 'gerald', 'signs']), live = function () { return X.started() && !X.won(); }, SEA = G + ICE_H - 2.5, REST = G + ICE_H + 1.6, gx = B.x(d.at), ram = 0, float = null, k = 0, clock = 0, segs = [], sig = '';
    L.gerald.innerHTML = '<g>' + gerald() + '</g>'; var zig = [0.5, -0.6, 0.7, -0.5, 0.4];
    // the pieces: every one knows who lives on it
    var cut = function () { var c = asc(d.cuts), ends = [r.ax[0] - 3].concat(c, [r.ax[1] + 3]), out = [], i; for (i = 0; i < ends.length - 1; i++) out.push({ a: ends[i], b: ends[i + 1], who: r.s.filter(function (v) { return v > ends[i] && v < ends[i + 1]; }) }); return out; };
    var slab = function (q, i, n) { var a = i ? B.x(q.a) : -6, b = i < n - 1 ? B.x(q.b) : 106, p = [], j; for (j = 0; j < 5; j++) p.push([a + (i ? zig[j] : 0), G + ICE_H * j / 4]); for (j = 4; j >= 0; j--) p.push([b + (i < n - 1 ? zig[j] : 0), G + ICE_H * j / 4]); return D.poly(p, 'url(#htIce)', 'stroke="#ffffff" stroke-width=".4"') + D.rect(a + 0.6, G - 0.7, b - a - 1.2, 1.7, '#ffffff', 0.8); };
    var home = function () { float = null; k = 0; B.open = false; L.tubs.innerHTML = ''; L.signs.innerHTML = ''; L.arms.innerHTML = ''; }, build = function () { segs = cut(); L.land.innerHTML = '<defs><linearGradient id="htIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f7ff"/><stop offset=".45" stop-color="#b5def5"/><stop offset="1" stop-color="#6fb2dd"/></linearGradient></defs>'; segs.forEach(function (q, i) { q.e = B.g(slab(q, i, segs.length) + B.nums.filter(function (v) { return v > q.a && v < q.b; }).map(function (v) { return B.house(v, false); }).join('') + B.axis(G + 1.4, '#22406b', q.a, q.b)); L.land.appendChild(q.e); q.solo = q.who.length === 1; q.dx = (i - (segs.length - 1) / 2) * (segs.length > 2 ? 3.4 : 5); q.dy = q.solo ? 5.5 : q.who.length ? 0 : 3; }); };
    var pos = function (q, i) { var n = segs.length, open = n > 1 ? 1.5 : 0; return [(i - (n - 1) / 2) * open + q.dx * k, q.dy * k + Math.sin(clock * 1.7 + i * 1.9) * (n > 1 ? 0.35 + k * 0.5 : 0.15), k * (q.solo ? 1.6 : 0) * (i ? 1 : -1)]; };
    // neighbors who were cut apart hold on to each other
    var arms = function () { if (!float) return ''; return segs.slice(0, -1).map(function (q, i) { var p = segs[i + 1], a = q.who[q.who.length - 1], b = p.who[0]; if (a == null || b == null || b - a > 2) return ''; var m = pos(q, i), n = pos(p, i + 1), x1 = B.x(a) + m[0], y1 = G - 3 + m[1], x2 = B.x(b) + n[0], y2 = G - 3 + n[1]; return D.path('M' + r2(x1) + ' ' + r2(y1) + 'Q' + r2((x1 + x2) / 2) + ' ' + r2(Math.max(y1, y2) + 2.6) + ' ' + r2(x2) + ' ' + r2(y2), 'none', 'stroke="#ff5d73" stroke-width="1.500"') + D.circ(x1, y1, 1.1, '#f0c3a0') + D.circ(x2, y2, 1.1, '#f0c3a0'); }).join(''); };
    var paint = function () { segs.forEach(function (q, i) { var p = pos(q, i); q.e.setAttribute('transform', 'translate(' + r2(p[0]) + ' ' + r2(p[1]) + ')' + (p[2] ? ' rotate(' + r2(p[2]) + ' ' + r2(B.x((Math.max(q.a, r.ax[0]) + Math.min(q.b, r.ax[1])) / 2)) + ' ' + G + ')' : '')); }); B.put(L.gerald.firstChild, gx, REST - ram * (ICE_H + 7), 1, Math.sin(clock * 2) * 3 * (1 - ram)); L.gerald.style.display = float ? 'none' : ''; L.arms.innerHTML = arms(); };
    B.loop(function (dt) { clock += dt; gx += (B.x(d.at) - gx) * Math.min(1, dt * 14); ram = Math.max(0, ram - dt * 2.6); if (float) k = Math.min(1, k + dt * 0.9); paint(); });
    var settle = function () { if (fx.calm) { gx = B.x(d.at); ram = 0; k = float ? 1 : 0; } paint(); };
    // ---- hands: steer him sideways, push him up
    var move = function (v) { v = Math.max(r.ax[0] + 0.5, Math.min(r.ax[1] - 0.5, v)); if (float) home(); if (v === d.at) return false; d.at = v; return true; };
    [['left', '◀', 12, 18, -1], ['right', '▶', 33, 18, 1]].forEach(function (q) { X.key(q[0], q[1], q[2], q[3], false, q[4] < 0 ? 'Gerald swims left' : 'Gerald swims right', function () { sound(move(d.at + q[4]) ? 'tick' : 'no'); }, 5, 114); });
    X.key('ram', 'Ram! ▲', 60, 30, true, 'Gerald breaks the ice here', function () { if (float) home(); if (d.cuts.indexOf(d.at) >= 0) { sound('no'); X.say('That crack is there already.'); return; } if (d.cuts.length > 3) { sound('no'); X.say('That is a lot of cracks. Refreeze one first.'); return; } d.cuts.push(d.at); d.moved = true; ram = 1; sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'spark', B.x(d.at), G + 3, { n: 20, colors: ['#ffffff', '#bfe9ff'] }); fx.boom(st, 'splash', B.x(d.at), G, { n: 18, colors: ['#d7f5ff', '#8fdcff', '#ffffff'] }); }, 4.6, 114);
    X.key('undo', '❄ Undo', 87.5, 21, false, 'Freeze the last crack shut again', function () { if (float) home(); if (!d.cuts.length) { sound('no'); return; } d.cuts.pop(); d.moved = d.cuts.length > 0; sound('ding'); }, 3.8, 114);
    var y0 = 0, x9 = 0, up = false; K.touch(st, { x: 1, y: G - 2, w: 98, h: 104 - G, z: 11, on: live, start: function (p) { y0 = p[1]; x9 = p[0]; up = false; }, value: function () { return d.at; }, want: function (px, py) { if (up) return null; if (y0 - py > 8 && Math.abs(px - x9) < 14) { up = true; var q = st.sprites.ram; if (q) q.el.click(); return null; } if (y0 - py > 3) return null; x9 = px; return Math.max(r.ax[0] + 0.5, Math.min(r.ax[1] - 0.5, Math.floor(B.at(px)) + 0.5)); }, set: function (v) { if (move(v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    var launch = function (good) { float = { good: good }; B.open = true; k = 0; build(); sound('toot'); fx.shake(st, 0.6);
      segs.forEach(function (q, i) { if (!q.who.length) return; var x = Math.max(12, Math.min(88, (B.x(Math.max(q.who[0], q.a)) + B.x(q.who[q.who.length - 1])) / 2 + q.dx)), n = Math.min(5, q.who.length), h = '', j, z = q.solo ? 0.62 : 0.86; for (j = 0; j < n; j++) h += P.at((j - (n - 1) / 2) * 2.9, -4.2, 1, person(j + i * 2, q.solo && q.who[0] === B.walt)); L.tubs.innerHTML += '<g class="' + (fx.calm ? '' : 'k-pop') + '" style="animation-delay:' + (0.7 + i * 0.15) + 's">' + P.at(x, G + ICE_H + (q.solo ? 13.5 : 11.5), z, steam(0.5) + tubBack() + h + tubFront(q.solo ? '' : X.pick(), true)) + '</g>'; if (good) { var t = q.solo ? 'outlier' : 'cluster', w = t.length * 2.5 + 5, y = r.dark ? 42 : 34; L.signs.innerHTML += '<g class="' + (fx.calm ? '' : 'k-pop') + '" style="animation-delay:' + (0.9 + i * 0.2) + 's">' + D.rect(x - w / 2, y, w, 7.4, q.solo ? T.acc : '#f4fbff', 2) + K.txt(x, y + 5.2, t, 4.2, '#14243f') + D.line(x, y + 7.4, x, y + 11, q.solo ? T.acc : '#f4fbff', 0.6) + '</g>'; } }); settle(); };
    return {
      draw: function () {
        var g = P.grad(['#1d6f93', '#0f4166', '#0a2745']), s = g.def + D.rect(0, SEA, 100, 124 - SEA + 2, g.url), i, help = X.help || X.demo; for (i = 0; i < 7; i++) s += D.path('M' + (i * 16 - 4) + ' ' + (SEA + 12 + i % 3 * 5) + 'q3 -1.500 6 0t6 0', 'none', 'stroke="rgba(190,240,255,.28)" stroke-width=".5"');
        // while there is help: the long empty stretch blinks
        V.set(s + B.cards()); B.open = !!float; if (!float) { build(); if (help && !X.won()) r.ans.forEach(function (q) { var a = B.x(r.s[q - 1]) + B.w * 0.7, b = B.x(r.s[q]) - B.w * 0.7; if (!cutsOf(r, d).filter(function (c) { return c === q; }).length) L.land.innerHTML += '<g class="k-glow">' + D.arrow((a + b) / 2, G - 6, a + 0.4, G - 6, '#ffd166', 0.8) + D.arrow((a + b) / 2, G - 6, b - 0.4, G - 6, '#ffd166', 0.8) + K.txt((a + b) / 2, G - 9, 'empty', 4, '#ffd166') + '</g>'; }); segs.forEach(function (q, j) { q.e = L.land.querySelectorAll(':scope > g')[j]; }); }
        L.gerald.style.display = float ? 'none' : ''; settle();
      },
      point: function () { if (float || !(X.help || X.demo || (X.teach >= 1 && !d.moved && d.at === r.from))) return null; var c = cutsOf(r, d), todo = order(r).filter(function (g) { return c.indexOf(g) < 0; }), g = todo[0]; if (g == null) return null; if (c.some(function (q) { return r.ans.indexOf(q) < 0; })) return [90, 119]; var q = spot(r, g, d.at); return q === d.at ? [63, 119] : q > d.at ? [36, 119] : [15, 119]; },
      miss: function () { launch(false); X.later(6600, function () { home(); }); },
      win: function () { launch(true); X.sk.after(900, function () { fx.boom(st, 'splash', 50, G + ICE_H, { n: 30, colors: ['#9ffcf0', '#ffffff'] }); }); if (X.solo) X.sk.after(1500, function () { fx.finale(X, ['#ff9a4d', '#5fe3d6', '#ffd166']); }); },
      begin: function () { X.draw(); }
    };
  }
})();
