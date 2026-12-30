/* Sidekick game shell: twintails. Twin Tails: two fractions that name the same amount, or the same spot. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Rika and Rocco, raccoon twins, play hide and seek with Hoover, the night guard owl. When the twins look exactly alike, Hoover counts only one raccoon.
   Their tails are the same length but cut in another number of rings. The same number of dark rings is not the same amount of dark.
     paint: [2, 4, 8]             2 of Rika's 4 rings are dark. Rocco has 8 rings: brush over them until as much is dark.   answer 4, trap 2 (2 dark rings too)
     paint: [2, 3, 6], did: 2     Rocco has painted 2 already. Slide his tail up to hers, then fix it or leave it.                       answer 4, trap 2
     paint: [3, 4, 8], did: 6     it is right already, it only looks different.                                            answer 6, trap 3
     walk: [1, 2, 6]              Rika hides at 1/2 of the wall. Rocco's wall has 6 stones: put him on the same spot.       answer 3, trap 1
   One of the two ring numbers must go into the other. Up to 12 rings.
   Round keys: one of the lines above; did, trap (default: the top number again), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#241c33', DARK = '#3b3148', LIGHT = '#cfc6d6', RIKA = '#ff5d6c', ROCCO = '#35b6e6';
  var times = function (n, f) { var a = [], i; for (i = 0; i < n; i++) a.push(f(i)); return a; }, fr = function (a, b) { return '{' + a + '/' + b + '}'; };

  // ------------------------------------------------------------ the twins, their tails, the owl
  // a raccoon sitting on x, y, 20 wide and 25 tall. mood: happy, wow, yay, sneak
  var coon = function (x, y, s, c, mood, more) {
    var a = P.grad(['#c9c3d6', '#9790ab', '#716a86'], 'ball'), eye = function (e) { return mood === 'yay' ? D.path('M' + (e - 1.500) + ' -15.300q1.500 -2.200 3 0', 'none', 'stroke="#ffffff" stroke-width="1"') : D.circ(e, -15.800, 2, '#ffffff') + D.circ(e + (mood === 'sneak' ? 0.8 : 0.2), -15.600, mood === 'wow' ? 0.7 : 1.200, INK) + D.circ(e + 0.6, -16.400, 0.450, '#ffffff'); };
    return P.at(x, y, s, a.def + D.oval(0, 0.300, 8.500, 1.200, 'rgba(10,6,30,.35)') + D.path('M-7 0q-2 -10 7 -11 9 1 7 11z', a.url) + D.oval(0, -3, 4, 3.800, '#e9e4ef') + D.oval(-4, -0.400, 2.800, 1.300, DARK) + D.oval(4, -0.400, 2.800, 1.300, DARK)
      + [-1, 1].map(function (k) { return D.path('M' + k * 4 + ' -21q' + k * 3 + ' -6 ' + k * 5.500 + ' -4.500 ' + k * 1.500 + ' 3 ' + -k * 0.5 + ' 7.500z', a.url) + D.path('M' + k * 5.600 + ' -21q' + k * 1.500 + ' -3 ' + k * 3 + ' -2.800 ' + k * 0.4 + ' 2 ' + -k * 0.8 + ' 4z', '#ffb3c4'); }).join('') + D.oval(0, -15, 9.500, 7.600, a.url) + D.path('M-9 -13.500q1 -5.500 5.500 -5.200 2.500 .4 3.500 3 1 -2.600 3.500 -3 4.500 -.3 5.500 5.200 -3 3.200 -6 2 -2 -.8 -3 -2.200 -1 1.400 -3 2.200 -3 1.200 -6 -2z', DARK)
      + D.path('M-7 -19.500q3 -1.800 5 .4M7 -19.500q-3 -1.800 -5 .4', 'none', 'stroke="#ffffff" stroke-width="1.100"') + D.oval(0, -11, 3.600, 2.700, '#f6f2fa') + D.oval(0, -12.300, 1.300, 0.9, INK) + eye(-3.900) + eye(3.900) + (mood === 'wow' ? D.oval(0, -9.900, 0.9, 1.100, '#8c2f4a') : D.path(mood === 'yay' ? 'M-2 -10.800q2 2.600 4 0z' : 'M-1.500 -10.600q1.500 1.200 3 0', mood === 'yay' ? '#8c2f4a' : 'none', 'stroke="' + INK + '" stroke-width=".5"'))
      + D.path('M-6.500 -8.600q6.500 3.200 13 0l.5 2.300q-7 3 -14 0z', c) + D.path('M4 -6.700l3.500 4.500 -2.800 1 -2.600 -4.600z', P.dark(c, 0.15)), more);
  };
  // a tail from 0 to L (the body is at 0, the tip at L): n rings of the same length, k dark ones from the tip. new: which rings pop
  var tailNo = 0, tail = function (L, y, n, k, pop, plain) {
    var id = 'tt' + (tailNo += 1), H = 14, u = L / n, i, s = '', shape = 'M-3 ' + (y - 3.500) + 'q4 -3.500 9 -3.500H' + (L - 6) + 'q6 0 6 7t-6 7H6q-5 0 -9 -3.500z', g = P.grad(['#f1ecf5', LIGHT, '#a89fb6']), d = P.grad(['#6a5c80', DARK, '#251d31']); s += g.def + d.def + '<clipPath id="' + id + '"><path d="' + shape + '"/></clipPath>' + D.path(shape, '#1a1428', 'transform="translate(0 1)" opacity=".5"') + '<g clip-path="url(#' + id + ')">' + D.rect(-4, y - H / 2, L + 5, H, g.url);
    for (i = 0; i < n; i++) if (i >= n - k) s += D.rect(i * u, y - H / 2, u + (i === n - 1 ? 1 : 0.05), H, d.url, 0, i === pop && !fx.calm ? 'class="k-pop"' : '');
    if (!plain) for (i = 1; i < n; i++) s += D.path('M' + i * u + ' ' + (y - H / 2) + 'q1.300 ' + H / 4 + ' 0 ' + H / 2 + 't0 ' + H / 2, 'none', 'stroke="' + (i > n - k ? '#a99bc4' : '#6d6280') + '" stroke-width=".8"'); s += '</g>' + D.path(shape, 'none', 'stroke="#efe9f7" stroke-width=".9" opacity=".9"');
    return s + D.path(times(Math.floor(L / 5), function (j) { return 'M' + (j * 5 + 4) + ' ' + (y - H / 2 + 2) + 'l1.300 -1.600 1 1.800'; }).join(''), 'none', 'stroke="#ffffff" stroke-width=".45" opacity=".6"');
  };
  // Hoover the owl on x, y (his feet), 20 wide, 24 tall. specs: how many pairs of glasses he wears by now
  var owl = function (x, y, s, mood, specs) {
    var a = P.grad(['#c99a6b', '#9a683f', '#6f4527'], 'ball'), i, g = ''; for (i = 0; i < specs; i++) g += '<g transform="translate(0 ' + (-i * 3.400) + ')" fill="' + (i ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.12)') + '" stroke="' + ['#ff5d6c', '#ffd23f', '#4fd1a5', '#8f7bff', '#ff9d5c'][i % 5] + '" stroke-width=".9"><circle cx="-3.700" cy="-14.500" r="3.700"/><circle cx="3.700" cy="-14.500" r="3.700"/></g>';
    return P.at(x, y, s, a.def + D.path('M-8.500 -2q-2 -18 8.500 -18.500 10.500 .5 8.500 18.500 -3 2.500 -8.500 2.500t-8.500 -2.500z', a.url) + D.path('M-8 -17l-1 -5 5 2.500zM8 -17l1 -5 -5 2.500z', '#8a5a36') + D.oval(0, -5, 5.500, 5.500, '#f0d9b5') + D.path('M-3 -7q1.500 1.500 3 0 1.500 1.500 3 0M-3 -4q1.500 1.500 3 0 1.500 1.500 3 0', 'none', 'stroke="#c99a6b" stroke-width=".7"') + D.circ(-3.700, -14.500, 4, '#fff6e2') + D.circ(3.700, -14.500, 4, '#fff6e2')
      + (mood === 'sleep' ? D.path('M-6 -14.500q2.300 2 4.600 0M1.400 -14.500q2.300 2 4.600 0', 'none', 'stroke="' + INK + '" stroke-width="1"') : [-3.700, 3.700].map(function (e) { return D.circ(e + (mood === 'look' ? -0.9 : 0), -14.300, mood === 'wow' ? 2.600 : 1.900, INK) + D.circ(e + 0.4, -15.200, 0.700, '#ffffff'); }).join('')) + D.path('M-1.200 -12.500h2.400l-1.200 2.500z', '#ffb52e') + g + (specs > 1 ? '' : D.path('M-6.500 -19q6.500 -5.500 13 0l.8 1.500h-14.600z', '#31477a') + D.rect(-7.500, -18.300, 15, 1.700, '#1e2d52', 0.8) + D.circ(0, -20.200, 1, '#ffd23f')) + D.path('M-3 .5v1.500M-1.500 .5v1.500M1.500 .5v1.500M3 .5v1.500', 'none', 'stroke="#ffb52e" stroke-width="1"'));
  };
  var film = function (X, ms, fn, end) { var t0 = null, el = X.stage.el; if (fx.calm) { fn(1); if (end) end(); return; } var step = function (t) { if (!el.isConnected) return; if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(step); else if (end) end(); }; window.requestAnimationFrame(step); }, ease = function (k) { return k * k * (3 - 2 * k); };

  K.look('twintails', { world: 'none|none|0||pluck|-2', host: '🦝', fx: 'whoosh', face: function (m) { return coon(50, 118, 4.300, RIKA, m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'happy'); },
    art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#141136', '#2b2563', '#5a3f86', '#a65c8c']), s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i; for (i = 0; i < 60; i++) s += D.circ(p.rnd() * 100, p.rnd() * (o + 50), 0.150 + p.rnd() * 0.450, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"'); s += P.moon(18, o + 4, 7);
      // the town at night, then the roof the twins sit on
      for (i = 0; i < 8; i++) s += P.tower(i * 14 + 1, o + 78, 12.500, 26 + (i * 17) % 22, ['#2a2558', '#352c69', '#241f4d'][i % 3], false, i * 7 + 3); s += D.rect(0, o + 74, 100, 5, '#4d3a78');
      var r = P.grad(['#7d4a86', '#5a3468', '#3f264f']); s += r.def + D.rect(0, o + 77, 100, T - o - 77, r.url); for (var y = o + 77, j = 0; y < T; y += 7, j++) for (i = -1; i < 11; i++) s += D.path('M' + (i * 10 + (j % 2) * 5) + ' ' + y + 'h10v2.500q0 4 -5 4t-5 -4z', j % 2 ? '#6b3f78' : '#75467f', 'stroke="#3f264f" stroke-width=".5" opacity=".75"');
      return s;
    } });

  var HOO = ['One raccoon. Hoo. I need glasses.', 'Still one. A second pair, please.', 'One. Or do I need more glasses?', 'I see one, with four pairs on!', 'One raccoon! I give up. You win!'];

  S.shell.add('twintails', function (spec) {
    var more = function (r) { return r.n > r.b; };
    return K.build('twintails', spec, {
      picks: ['🍪', '🧁', '🍩', '🥧', '🍓', '🧀'], pickKey: 'snacks', pickLabel: 'Play for this snack', lines: ['Hide and seek! What do you play for?', 'Tap the bin 3 times!'], intro: 'Pick a snack to play for.', host: '🦝', hostLabel: 'Rika the raccoon', emoji: '🦝', done: 'The twins win the snack!', last: 'Last one. Fool the owl!', askSize: 4.200, cheerAt: [34, 34], height: 119,
      read: function (o, name) {
        var no = function (t) { fail('twintails', name + ' ' + t); }, q = o.paint || o.walk, r; if (!Array.isArray(q) || q.length !== 3) no('needs `paint` or `walk`: [top, bottom, the other bottom]'); r = { kind: o.walk ? 'walk' : o.did != null ? 'fix' : 'paint', a: q[0], b: q[1], n: q[2], did: o.did || 0 };
        if (!(r.a > 0 && r.a < r.b) || r.b > 12 || r.n < 2 || r.n > 12 || r.b === r.n || (r.b % r.n && r.n % r.b)) no('needs two different bottoms up to 12, and one must go into the other'); r.ans = r.a * r.n / r.b; if (r.ans % 1) no('does not come out in whole rings'); r.trap = o.trap == null ? Math.min(r.a, r.n) : o.trap; if (r.trap === r.ans) no('needs a trap that is not the answer'); return r;
      },
      data: function (G) { return { n: G.r.did, near: false }; },
      say: function (G) { var k = G.r.kind; return k === 'walk' ? 'Slide Rocco along the wall to the same spot.' : k === 'fix' ? 'Slide Rocco’s tail up to Rika’s, then fix it or leave it.' : 'Brush along Rocco’s tail until it is just as dark.'; },
      ask: function (G) { var r = G.r; return r.kind === 'walk' ? 'Rika sits at ' + fr(r.a, r.b) + ' of the wall. Put Rocco on the very same spot!' : r.kind === 'fix' ? fr(r.a, r.b) + ' of Rika’s tail is dark, ' + fr(r.did, r.n) + ' of Rocco’s. Is that the same amount?' : fr(r.a, r.b) + ' of Rika’s tail is dark. Make Rocco’s tail just as dark!'; }, action: 'Call the owl!',
      win: function (G) { var r = G.r; return r.kind === 'walk' ? fr(r.a, r.b) + ' and ' + fr(r.ans, r.n) + ' are the same spot.' : fr(r.a, r.b) + ' and ' + fr(r.ans, r.n) + ' are the same amount. The rings are just ' + (more(r) ? 'smaller.' : 'bigger.'); },
      why: function (G) { var r = G.r, z = more(r) ? 'smaller' : 'bigger'; return r.trap !== r.a ? 'Look where the dark part ends. Is it the same?' : r.kind === 'walk' ? r.a + ' and ' + r.a + ' look alike. But his stones are ' + z + '!' : r.kind === 'fix' && r.did === r.ans ? 'Now both have ' + r.a + '. But his rings are ' + z + '! It was fine before.' : r.a + ' and ' + r.a + ' look alike. But his rings are ' + z + '!'; },
      tell: function (G, d) { var r = G.r; return d.n === r.trap ? null : r.kind === 'walk' ? (d.n > r.ans ? 'Too far! Hoover sees two raccoons.' : 'Not far enough. Hoover sees two raccoons.') : d.n > r.ans ? 'Too much dark! Look where Rika’s dark part ends.' : 'Not dark enough yet. Look where Rika’s dark part ends.'; },
      how: function (G) { var r = G.r; return r.kind === 'walk' ? ['Rika sits at ' + fr(r.a, r.b) + '. Slide Rocco just as far.'] : ['Rika’s dark part ends at the line.', { at: 1, say: r.kind === 'fix' ? 'Does his dark part end there too?' : 'Paint until Rocco’s dark part ends there too.' }]; },
      lesson: function (G) {
        var r = G.r, up = r.kind === 'fix' ? 2 : 1, m = more(r) ? r.n / r.b : r.b / r.n, w = r.kind === 'walk' ? 'stone' : 'ring', big = more(r) ? 'One of her ' + w + 's is as long as ' + m + ' of his.' : m + ' of her ' + w + 's are as long as 1 of his.'; if (r.kind === 'fix' && r.did === r.ans) return [big, 'So ' + r.a + ' of hers are as long as ' + r.ans + ' of his. Leave it!'];
        return [big, { at: up, say: r.a + (r.a > 1 ? ' of hers are ' : ' of hers is ') + 'as long as ' + r.ans + ' of his.' }, 'So ' + fr(r.a, r.b) + ' is the same ' + (r.kind === 'walk' ? 'spot' : 'amount') + ' as ' + fr(r.ans, r.n) + '.'];
      },
      steps: function (G, slip) { var r = G.r, v = (slip ? r.trap : r.ans) - r.did; return (r.kind === 'fix' ? [{ tap: 'near' }] : []).concat(v > 0 ? [{ tap: 'more', times: v }] : v < 0 ? [{ tap: 'less', times: -v }] : []); },
      check: function (r, d) { return d.n === r.ans && (r.kind !== 'fix' || d.near); }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return r.kind === 'fix' ? d.near : d.n > 0; },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 26, 100, 92, 3), W = K.view(X, 0, 26, 100, 92, 3, true), L = 66, BX = 13, TX = 24, Y1 = 57, Y2 = 87, walk = r.kind === 'walk', WX = 11, WL = 78, WY = 90, pop = -1, run = null, taps = 0, live = function () { return X.started() && !X.won(); }, u = L / r.n;
        // while there is help the twins sit the same way round. Later Rocco sits the other way, so his tail cannot just be copied line by line
        var fix = r.kind === 'fix', nk = 0, flip = function () { return !walk && !d.near && X.teach < 1 && !X.help && !X.won(); };
        var set = function (v) { if (v < 0 || v > r.n) { sound('no'); return; } var up = v > d.n; pop = up ? r.n - v : -1; d.n = v; d.moved = true; run = null; sound(up ? 'pop' : 'tick'); if (walk) fx.boom(st, 'dust', WX + WL * v / r.n, WY, { n: 6 }); else fx.boom(st, 'spark', place(r.n - v + 0.500), fix ? Y1 + 14.400 : Y2, { n: 6, colors: ['#8f7bff', '#ffffff'] }); };
        var place = function (i) { return flip() ? 100 - TX - i * u : TX + i * u; };
        var less1 = X.key('less', walk ? '◀ one stone' : 'wash 1 ring', 27, 44, false, walk ? 'One stone back' : 'Wash one ring clean', function () { set(d.n - 1); }, 4.800, 110), more1 = X.key('more', walk ? 'one stone ▶' : 'paint 1 ring', 74, 44, false, walk ? 'One stone on' : 'Paint one ring dark', function () { set(d.n + 1); }, 4.800, 110);
        // a tail that is painted already is slid up to hers first, side by side
        var near1 = fix ? X.key('near', 'slide his tail up ▲', 50, 78, true, 'Slide Rocco’s tail up to Rika’s', function () { if (d.near) return; d.near = true; d.moved = true; sound('ding'); film(X, 600, function (k) { nk = k; X.draw(); }); }, 5, 110) : null;
        if (fix) K.touch(st, { x: 5, y: Y2 - 14, w: 92, h: 26, z: 8, on: function () { return live() && !d.near; }, up: 'near', tap: 'near' });
        K.touch(st, walk ? { x: 3, y: 58, w: 94, h: 42, z: 8, dir: 'h', on: live, at: function () { return [WX + WL * d.n / r.n, WY + 8.500]; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(r.n, Math.round((px - WX) / WL * r.n))); }, set: slide }
          : { x: 5, y: (fix ? Y1 + 14.400 : Y2) - 9, w: 92, h: 22, z: 8, dir: 'h', on: function () { return live() && (!fix || d.near); }, value: function () { return d.n; }, want: function (px) { var k = flip() ? (px - (100 - TX - L)) / u : (TX + L - px) / u; return k < -1 || k > r.n + 1 ? d.n : Math.max(0, Math.min(r.n, Math.ceil(k))); }, set: slide });
        function slide(v) { if (v === d.n) return; X.say(X.askFor()); set(v); X.draw(); st.changed(); }
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 60, x: 50, y: 74, label: 'The bin', hand: [62, 92], onTap: function (n) { taps = n; fx.boom(st, n > 2 ? 'star' : 'dust', 50, 74, { n: 14 }); } });
        var bin = function (up, mood) { var g = P.grad(['#7f8bb0', '#c3cce4', '#8893b5', '#5b6586'], 'flat'); return coon(50, 92 - up, 1.900, RIKA, mood) + g.def + D.path('M30 74h40l-4 28h-32z', g.url) + times(4, function (i) { return D.line(36 + i * 9, 78, 37.500 + i * 8, 99, '#5b6586', 1); }).join('') + D.rect(27.500, 71, 45, 5, '#aab5d4', 2.500); };
        var twin = function (y, c, n, k, o) { o = o || {}; var body = tail(L, 0, n, k, o.pop, o.plain); return '<g transform="translate(' + (o.x || 0) + ' ' + y + ')"><g transform="translate(50 0) scale(' + (o.turn == null ? 1 : o.turn).toFixed(3) + ' 1) translate(-50 0)"><g transform="translate(' + TX + ' 0)">' + body + '</g>' + coon(BX, 8, 0.900, c, o.mood) + '</g></g>'; };
        var label = function (x, y, t, end) { return K.txt(x, y, t, 4.300, '#ffffff', end || 'start', ' stroke="' + INK + '" stroke-width="1.100" paint-order="stroke"'); };
        var card = function (x, y, a, b, c) { return '<g class="k-pop">' + D.rect(x - 5, y - 6.500, 10, 13, '#fffbea', 2, 'stroke="' + c + '" stroke-width="1"') + D.frac(x, y - 0.500, a, b, 4.800, INK) + '</g>'; };
        return {
          draw: function () {
            if (!X.started()) { W.set(bin(X.step() === 0 ? 7 : 7 + taps * 5, taps > 1 ? 'yay' : taps ? 'wow' : 'sneak') + owl(83, 54, 0.900, taps > 1 ? 'wow' : 'look', 0) + D.rect(70, 55, 28, 2, '#6b4a2f', 1)); return; } W.set('');
            var done = X.won(), show = X.teach >= 2 || X.help || done, s = '', specs = X.index + (done && run && run.k > 0.9 ? 1 : 0), i, seen = run && !done && run.k > 0.6;
            // Hoover on his perch with a light
            s += D.rect(76, 47.500, 24, 1.800, '#6b4a2f', 0.9); if (run) s += P.beam(80, 40, walk ? WX + WL * d.n / r.n : 52, walk ? 80 : 74, walk ? 34 : 66, '#fff3b0');
            if (walk) {
              // the note with the plan: the whole wall, small
              var mx = 11, mw = 50, my = 42; s += '<g transform="rotate(-1.500 36 38)">' + D.rect(5, 28.500, 63, 20.500, '#fff6dc', 1.500, 'stroke="#d9b980" stroke-width=".6"') + D.line(mx, my, mx + mw, my, INK, 1); for (i = 0; i <= r.b; i++) s += D.line(mx + mw * i / r.b, my - 1.800, mx + mw * i / r.b, my + 1.800, INK, 0.7); s += K.txt(mx, my + 5.600, '0', 3.600, INK) + K.txt(mx + mw, my + 5.600, '1', 3.600, INK) + coon(mx + mw * r.a / r.b, my - 0.500, 0.420, RIKA, 'sneak') + K.txt(mx + mw * r.a / r.b < 34 ? mx + mw : mx, 34.500, 'Rika', 4, RIKA, mx + mw * r.a / r.b < 34 ? 'end' : 'start') + '</g>';
              // the wall, one whole: stones on top, 0 and 1 at the ends
              var xr = WX + WL * r.a / r.b, xo = WX + WL * d.n / r.n; if (run || X.help || done) s += coon(xr, WY - 1.500, 0.950, RIKA, done ? 'yay' : seen ? 'wow' : 'sneak', run && !done ? '' : done ? '' : 'opacity=".55"');
              for (i = 0; i < r.n; i++) s += D.rect(WX + WL * i / r.n + 0.300, WY, WL / r.n - 0.600, 7, i % 2 ? '#a99bc4' : '#bdb0d6', 1.200, 'stroke="#4d3a78" stroke-width=".5"') + D.rect(WX + WL * i / r.n + 1, WY + 0.8, WL / r.n - 2, 1.200, '#ffffff', 0.6, 'opacity=".4"');
              if (show && (run || X.help || done)) for (i = 1; i < r.b; i++) s += D.line(WX + WL * i / r.b, WY - 1.500, WX + WL * i / r.b, WY + 8.500, RIKA, 1); s += label(WX - 4, WY + 5, '0', 'middle') + label(WX + WL + 4, WY + 5, '1', 'middle') + coon(xo, WY, 1, ROCCO, done ? 'yay' : seen ? 'wow' : 'happy');
              if (done || (show && d.n)) s += card(Math.max(7, Math.min(93, xo + (xo > 50 ? -17 : 17))), WY - 12, d.n, r.n, ROCCO);
            } else {
              var home = Y2 + (Y1 + 14.400 - Y2) * ease(d.near ? nk : 0), t0 = X.teach < 1 && !X.help && !X.memo.seen && fix; if (near1) { if (d.near) { near1.hide(); less1.show(); more1.show(); } else { near1.show(); less1.hide(); more1.hide(); } }
              var k = run ? run.k : 0, meet = Math.min(1, k / 0.55), over = done ? Math.max(0, (k - 0.7) / 0.3) : 0, y2 = home + (Y1 + 14.400 - home) * ease(meet) - 14.400 * ease(over), turn = run && run.flip ? 1 - 2 * (1 - ease(meet)) : flip() ? -1 : d.near && nk < 1 && t0 ? -1 + 2 * ease(nk) : 1, m1 = done ? 'yay' : seen ? 'wow' : 'happy';
              var names = over >= 1 ? '' : label(TX + 8, Y1 - 9.500, r.a + ' of ' + r.b + ' rings dark'); s += twin(Y1, RIKA, r.b, r.a, { mood: m1 });
              if (over < 1) s += twin(y2, ROCCO, r.n, d.n, { mood: m1, turn: turn, pop: pop, x: over ? -4 * ease(over) : 0 }); if (!run) names += label(turn < 0 ? 100 - TX - 8 : TX + 8, d.near ? home + 13 : home - 9.500, d.n + ' of ' + r.n + ' rings dark', turn < 0 ? 'end' : 'start');
              // the line where Rika's dark part ends
              if ((show && !done) || seen) { var ex = TX + L * (1 - r.a / r.b); s += D.line(ex, Y1 - 8, ex, run ? y2 + 9 : home + 9, '#ffe27a', 1, 'stroke-dasharray="2 1.600"'); if (run && k >= 1) { var ox = TX + L * (1 - d.n / r.n); s += D.rect(Math.min(ex, ox), y2 - 7, Math.abs(ex - ox), 14, 'none', 1, 'stroke="#ffe27a" stroke-width="1.300" class="k-glow"'); } }
              s += names; if (done && over >= 1) s += card(38, 82, r.a, r.b, RIKA) + K.txt(50, 84.500, '=', 9, '#ffffff') + card(62, 82, d.n, r.n, ROCCO); pop = -1;
            }
            s += owl(88, 48, 0.800, done ? (run && run.k > 0.9 ? 'wow' : 'look') : seen ? 'wow' : 'look', Math.min(5, specs)); if (done && X.solo) s += D.pic(X.pick(), 20, 38, 14, 'class="k-pop"'); V.set(s);
          },
          point: function () { if (fix && !d.near) return [60, 116]; if ((X.teach < 1 && !X.help) || d.n === r.ans || (X.teach < 2 && !X.help && r.kind === 'fix')) return null; return walk ? [WX + WL * d.n / r.n + 3, WY + 16] : [place(r.n - d.n + (d.n < r.ans ? -0.500 : 0.500)) + 2, (d.near ? Y1 + 14.400 : Y2) + 9]; },
          miss: function () { meet(false); }, win: function () { meet(true); }
        };
        // Hoover shines his light: the tails slide together (or the twins sit where they are)
        function meet(ok) { var was = !walk && !d.near && X.teach < 1 && !X.memo.seen; X.memo.seen = false; run = { k: 0, flip: was }; var me = run; film(X, ok ? 1500 : 1100, function (k) { if (run !== me) return; me.k = k; X.draw(); }, function () {
          if (run !== me) return; if (ok) { fx.boom(st, 'star', 52, walk ? 76 : 60, { n: 26 }); X.say(HOO[X.solo ? 4 : Math.min(3, X.index)]); fx.note(st, 70, 46, 'One!', '#ffffff'); if (X.solo) fx.finale(X, ['#8f7bff', '#ffd23f', '#ff5d6c']); } else { fx.note(st, 64, 46, 'Hoo! Two!', '#ffe27a'); fx.shake(st, 0.5); sound('no'); X.memo.seen = true; } X.draw(); }); }
      }
    });
  });
})();
