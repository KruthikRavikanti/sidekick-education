/* Sidekick game shell: endlessotto. Endless Otto: sausage dogs without an end (grade 4). It sits on core.js, look.js, pieces.js.
   A dog is a line, a ray or a segment, and it all hangs on how many ends he has. Two dogs who lie nose to nose are the sides of an angle.
     kind: 'dogs'    every dog lies through some points and wears a tag: line AB, ray AB or segment AB. Tickle an end (his nose or his bottom), he sneezes and that end shoots out of the picture, forever.
                     A biscuit on a point makes an end come back and stay there. Then a mouse on roller skates looks for the ends.
                     The slip, made by the shell: a line that still has both ends. He may be ever so long, the mouse bumps into a nose.
     kind: 'corner'  two dogs, nose to nose. Pull a tail: round the corner opens the angle, outward makes both dogs longer. A square cake box shows what kind of angle it is.
                     The slip, made by the shell: the dogs get longer (or shorter), and the angle is just what it was.
   Round keys, dogs:   dogs: 1 to 3 of { at: { A: -30, B: 10 }, start: ['A', null], make: ['ray', 'A', 'B'], tilt: -8 }. at: 2 or 3 points on this dog, 12 or more from each other, from -40 to 40 (0 is the middle).
                       start: where his front end (left) and his back end (right) are, a letter or null for no end. make: what he has to become. tilt: degrees, -14 to 14 for more than one dog. Letters are used once in a round.
   Round keys, corner: make: 'acute', 'right' or 'obtuse', or 'wider' or 'same' (then model: { angle, size } is a pair of big dogs to compare with); angle (what it is at the start) and size (how long the dogs are, 12 to 40, in steps of 4).
   Both: teach, ask, why, win, say, hint or hints, tag.          Angles are 15 to 165, in steps of 5.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), treats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2b1d16', far = 75;
  var COAT = [['#c9763a', '#a85a26', '#f1c08d'], ['#4d4458', '#322b3d', '#b98a5a'], ['#e8c48a', '#cba05e', '#fff1d6']], NAME = ['Otto', 'Pepper', 'Biscotti'];
  K.look('endlessotto', { world: 'none|none|0||wood|2', host: '🐶', fx: 'whoosh', art: function (p) {
    var t = p.top, H = p.T, i, s = '', sky = P.grad(['#8fd3ff', '#cdeeff', '#fff3d6']), g1 = P.grad(['#a6dd7a', '#7cc45e']), g2 = P.grad(['#8fd069', '#5eae4a']); s += sky.def + g1.def + g2.def + D.rect(0, 0, 100, H, sky.url) + P.sun(87, 9, 5);
    s += P.cloud(22, 9, 0.9) + P.cloud(58, 5, 0.7) + D.path('M0 ' + (t + 20) + 'q24 -13 50 -3t50 -5V' + H + 'H0z', '#c4e8a0') + D.path('M0 ' + (t + 31) + 'q30 -12 58 -2t42 -3V' + H + 'H0z', g1.url) + D.path('M0 ' + (t + 80) + 'q30 -6 60 0t40 -2V' + H + 'H0z', g2.url);
    s += P.tree(7, t + 25, 0.8) + P.tree(94, t + 23, 0.7) + P.house(74, t + 21, 0.62); for (i = 0; i < 9; i++) s += D.line(26 + i * 4.400, t + 17, 26 + i * 4.400, t + 22, '#ffffff', 1.100); s += D.line(25, t + 18.500, 62, t + 18.500, '#ffffff', 0.8);
    for (i = 0; i < 26; i++) s += D.path('M' + (p.rnd() * 100).toFixed(1) + ' ' + (t + 36 + p.rnd() * 62).toFixed(1) + 'q.4 -2 1 -2.400M' + (p.rnd() * 100).toFixed(1) + ' ' + (t + 36 + p.rnd() * 62).toFixed(1) + 'q-.4 -1.800 -1 -2', 'none', 'stroke="#5ba348" stroke-width=".5" opacity=".6"');
    [[5, 92, '#ff8fb0'], [96, 88, '#ffd23f'], [90, 97, '#ff8fb0'], [12, 98, '#ffffff']].forEach(function (q) { s += P.flower(q[0], t + q[1], 0.7, q[2]); }); return s;
  } });

  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, rad = function (a) { return a * Math.PI / 180; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  /* ---- a sausage dog along the x axis. a: where his nose end is, b: where his tail end is, null: he never ends there. n: which coat */
  var dog = function (n, a, b, o) {
    o = o || {}; var c = COAT[n % 3], x0 = a == null ? -far : a + 3, x1 = b == null ? far : b - 2.500, s = '', x, first = Math.ceil((x0 + 4) / 11) * 11, legs = '';
    for (x = first; x <= x1 - 3; x += 11) legs += D.path('M' + (x - 1.300) + ' 2.500v3.600M' + (x + 1.700) + ' 2.500v3.600', 'none', 'stroke="' + c[1] + '" stroke-width="1.700"') + D.oval(x - 1.700, 6.300, 1.300, 0.7, c[2]) + D.oval(x + 1.300, 6.300, 1.300, 0.7, c[2]);
    if (x1 - x0 < 16 && first > x1 - 3) legs = D.path('M' + (x0 + 2) + ' 2.500v3.600M' + (x1 - 1.500) + ' 2.500v3.600', 'none', 'stroke="' + c[1] + '" stroke-width="1.700"') + D.oval(x0 + 1.600, 6.300, 1.300, 0.7, c[2]) + D.oval(x1 - 1.900, 6.300, 1.300, 0.7, c[2]);
    if (b != null) s += '<g ' + (o.wag ? 'class="k-shake"' : '') + '>' + D.path('M' + (b - 3) + ' -1.500q3 -1 3.200 -5.600', 'none', 'stroke="' + c[1] + '" stroke-width="1.500"') + '</g>'; s += legs + D.line(x0, 0, x1, 0, c[1], 7.200) + D.line(x0, -0.5, x1, -0.5, c[0], 6.200) + D.line(x0, -2.300, x1, -2.300, '#ffffff', 0.9, 'opacity=".28"') + D.line(x0, 2, x1, 2, c[2], 1.300, 'opacity=".55"');
    if (b != null) s += D.circ(b - 2.500, 0, 3.600, c[1]) + D.circ(b - 2.700, -0.3, 3.100, c[0]);
    if (a != null) s += D.path('M' + (a + 1.200) + ' -3.600q4 -2.600 7 .2l-.6 5.600q-4 2 -7 .4z', c[0]) + D.oval(a + 1.700, 0.9, 2.400, 1.900, c[2]) + D.circ(a + 0.1, 0.1, 1.050, '#17090f') + (o.shut ? D.path('M' + (a + 2.600) + ' -1.900q.8 .7 1.600 0', 'none', 'stroke="#17090f" stroke-width=".5"') : D.circ(a + 3.300, -1.800, 0.95, '#ffffff') + D.circ(a + 3.100, -1.700, 0.55, '#17090f')) + D.path('M' + (a + 5.600) + ' -3.600q3.600 .4 3 5.600q-.6 2.200 -2.400 1.400q-1.900 -3 -.6 -7z', c[1]) + D.path('M' + (a + 0.8) + ' 2q1 .9 2.200 .3', 'none', 'stroke="#17090f" stroke-width=".4"') + (o.lick ? D.path('M' + (a + 1.200) + ' 2.200q-1.600 3 -.4 3.600q1.600 0 1.600 -3.300z', '#ff7f9f') : ''); return s;
  };
  var mouse = function (mood) { return D.circ(-1.8, 1.300, 0.9, '#e4572e') + D.circ(1.600, 1.300, 0.9, '#e4572e') + D.oval(0, -1.900, 2.500, 2.700, '#9aa3b5') + D.oval(0.3, -1.300, 1.500, 1.700, '#dfe4ee') + D.circ(-1.600, -6.600, 1.500, '#9aa3b5') + D.circ(1.900, -6.600, 1.500, '#9aa3b5') + D.circ(-1.600, -6.600, 0.8, '#ffb3c4') + D.circ(1.900, -6.600, 0.8, '#ffb3c4') + D.oval(0.3, -4.600, 2.200, 1.900, '#9aa3b5') + D.path('M-2 -5.500q2.300 -1.600 4.600 0v-1q-2.300 -1.900 -4.600 0z', '#ffd23f') + (mood === 'wow' ? D.circ(-0.4, -4.700, 0.7, '#ffffff') + D.circ(1.300, -4.700, 0.7, '#ffffff') + D.circ(-0.4, -4.700, 0.35, '#17090f') + D.circ(1.300, -4.700, 0.35, '#17090f') : D.circ(-0.3, -4.700, 0.4, '#17090f') + D.circ(1.200, -4.700, 0.4, '#17090f')) + D.circ(2.500, -4, 0.45, '#ff7f9f') + D.path('M-2.300 -.6q-3 -.4 -3 -2.600', 'none', 'stroke="#c98a9a" stroke-width=".5"'); };
  var biscuit = function (x, y, s) { return P.at(x, y, s || 1, D.circ(-1.800, -0.8, 1.050, '#e0a04a') + D.circ(-1.800, 0.8, 1.050, '#e0a04a') + D.circ(1.800, -0.8, 1.050, '#e0a04a') + D.circ(1.800, 0.8, 1.050, '#e0a04a') + D.rect(-1.800, -1, 3.600, 2, '#e0a04a') + D.line(-1.300, 0, 1.300, 0, '#b8762f', 0.35)); };
  // the way a math book draws it: dots for ends, arrows for "goes on forever"
  var mark = function (kind, x, y, w, col) { var c = col || INK, a = x - w / 2, b = x + w / 2; return D.line(a, y, b, y, c, 0.9) + (kind === 'line' ? D.poly([[a - 2.200, y], [a + 0.8, y - 1.600], [a + 0.8, y + 1.600]], c) : D.circ(a, y, 1.300, c)) + (kind === 'segment' ? D.circ(b, y, 1.300, c) : D.poly([[b + 2.200, y], [b - 0.8, y - 1.600], [b - 0.8, y + 1.600]], c)); };

  /* ================================================================ lines, rays and segments: how many ends? */
  // d.e[i] = [front, back]: how far along the dog that end is, or null when it is gone
  var ends = function (e) { return (e[0] == null ? 0 : 1) + (e[1] == null ? 0 : 1); };
  // a biscuit at t: which end comes for it
  var call = function (e, t) { var n = e.slice(), k; if (n[0] != null && n[1] != null) k = Math.abs(n[0] - t) === Math.abs(n[1] - t) ? (t > (n[0] + n[1]) / 2 ? 1 : 0) : Math.abs(n[0] - t) < Math.abs(n[1] - t) ? 0 : 1; else if (n[0] == null && n[1] == null) k = t <= 0 ? 0 : 1; else if (n[0] == null) k = t < n[1] ? 0 : 1; else k = t > n[0] ? 1 : 0; n[k] = t; return [n, k]; };
  // the shortest way from one state to another: tickles and biscuits. Used for the worked steps
  var way = function (g, i, from, to) {
    var key = function (e) { return String(e[0]) + '|' + String(e[1]); }, seen = {}, line = [[from, []]], goal = key(to), q, n, k; seen[key(from)] = 1; if (key(from) === goal) return [];
    while (line.length) { q = line.shift(); var next = []; for (k = 0; k < 2; k++) if (q[0][k] != null) { n = q[0].slice(); n[k] = null; next.push([n, { tap: 'end' + i + (k ? 'b' : 'a') }]); } g.pts.forEach(function (p) { if (q[0][0] === p.t || q[0][1] === p.t) return; next.push([call(q[0], p.t)[0], { tap: 'pt' + p.name }]); }); for (k = 0; k < next.length; k++) { if (seen[key(next[k][0])]) continue; seen[key(next[k][0])] = 1; var path = q[1].concat([next[k][1]]); if (key(next[k][0]) === goal) return path; line.push([next[k][0], path]); } } return [];
  };
  var DOGS = {
    height: 116, action: 'Skate!',
    read: function (o, no) {
      var r = { dogs: [] }, used = {}; if (!Array.isArray(o.dogs) || !o.dogs.length || o.dogs.length > 3) no('needs `dogs`: 1 to 3');
      o.dogs.forEach(function (g, i) {
        var pts = Object.keys(g.at || {}).map(function (k) { return { name: k, t: g.at[k] }; }).sort(function (a, b) { return a.t - b.t; }), of = function (n) { var f = pts.filter(function (p) { return p.name === n; })[0]; if (!f) no('dog ' + (i + 1) + ' has no point ' + n); return f.t; }, m = g.make || [], y = [[68], [54, 84], [47, 69, 91]][o.dogs.length - 1][i], a, b;
        if (pts.length < 2 || pts.length > 3) no('dog ' + (i + 1) + ' needs 2 or 3 points'); pts.forEach(function (p, j) { if (!/^[A-Z]$/.test(p.name) || used[p.name]) no('needs letters that are used once'); used[p.name] = 1; if (!int(p.t, -40, 40) || (j && p.t - pts[j - 1].t < 12)) no('needs points from -40 to 40, 12 or more from each other'); });
        if (['line', 'ray', 'segment'].indexOf(m[0]) < 0) no("needs `make`: ['line', 'A', 'B']"); a = of(m[1]); b = of(m[2]); if (a === b) no('needs two different points'); var goal = m[0] === 'line' ? [null, null] : m[0] === 'segment' ? [Math.min(a, b), Math.max(a, b)] : a < b ? [a, null] : [null, a]; var start = (g.start || [null, null]).map(function (n) { return n == null ? null : of(n); }); if (start[0] != null && start[1] != null && start[0] >= start[1]) no('has a dog whose front is not on the left');
        if (String(start) === String(goal)) no('dog ' + (i + 1) + ' has nothing to do'); r.dogs.push({ n: i, name: NAME[i], kind: m[0], from: m[1], to: m[2], pts: pts, y: y, tilt: g.tilt || 0, goal: goal, start: start, tag: m[0] + ' ' + m[1] + m[2] }); var me = r.dogs[i], c = Math.cos(rad(me.tilt)), stops = [-47].concat(pts.map(function (p) { return p.t * c; }), [47]), wide = -1, w = me.tag.length * 2.050 + 5; for (var q = 0; q + 1 < stops.length; q++) { var room = stops[q + 1] - stops[q] - (q ? 3 : 0) - (q + 2 < stops.length ? 3 : 0), inner = q && q + 2 < stops.length; if (room > w - 1 && inner && room > wide) { wide = room; me.tx = (stops[q] + stops[q + 1]) / 2; } } if (wide < 0) me.tx = 47 - stops[pts.length] > stops[1] + 47 ? stops[pts.length] + 4 + w / 2 : stops[1] - 4 - w / 2;
      }); if (!r.dogs.some(function (g) { return g.kind === 'line'; })) no('needs a line: that is what the slip is about');
      // the slip: every line keeps both its ends, as far out as the points go
      r.slip = r.dogs.map(function (g) { if (g.kind !== 'line') return g.goal; var e = [g.pts[0].t, g.pts[g.pts.length - 1].t]; if (r.dogs.length === 1 && String(e) === String(g.start)) e = [g.pts[0].t, g.pts[1].t]; return e; }); return r;
    },
    like: function (r) { return 'dogs' + r.dogs.length; }, data: function (r) { return { e: r.dogs.map(function (g) { return g.start.slice(); }) }; },
    say: function (r) { return 'Tickle an end, and it runs off forever. A biscuit on a point calls it back.'; },
    ask: function (r) { return r.dogs.length === 1 ? 'Make ' + r.dogs[0].name + ' the ' + r.dogs[0].tag.replace(/ (\w)(\w)$/, ' through $1 and $2') + '.' : 'Make every dog what his tag says.'; },
    win: function (r) { return r.dogs.length === 1 ? 'Line ' + r.dogs[0].from + r.dogs[0].to + ' has no ends. It goes on forever both ways.' : 'A line has 0 ends, a ray has 1, a segment has 2.'; },
    why: function () { return 'The mouse found his ends. A line has no ends, however long you draw it.'; },
    tell: function (r, d) {
      if (DOGS.trap(r, d)) return null; var i, g, e, n; for (i = 0; i < r.dogs.length; i++) { g = r.dogs[i]; e = d.e[i]; if (String(e) === String(g.goal)) continue; n = ends(e);
        if (g.kind === 'line') return n === 2 ? 'The mouse found two ends on ' + g.name + '. A line has none.' : g.name + ' still has one end. That is a ray. A line has none.'; if (g.kind === 'ray') return n === 2 ? g.name + ' stops at both ends. A ray stops at one end only.' : !n ? g.name + ' has no end at all. Where does ray ' + g.from + g.to + ' start?' : 'Ray ' + g.from + g.to + ' starts at ' + g.from + '. Then it runs past ' + g.to + '.';
        return n < 2 ? g.name + ' runs off the picture. A segment stops at both ends.' : 'Segment ' + g.from + g.to + ' stops at ' + g.from + ' and at ' + g.to + '.'; } return null;
    },
    how: function (r) { return ['Tickle his nose or his bottom. That end runs off and never stops.', 'Put a biscuit on a point, and an end stops there.']; },
    lesson: function (r) { return ['Count the ends. A segment has two, and a ray has one.', { at: 1, say: 'A line has no ends. It goes on forever both ways.' }]; },
    steps: function (r, slip) { var out = []; r.dogs.forEach(function (g, i) { out = out.concat(way(g, i, g.start, slip ? r.slip[i] : g.goal)); }); return out; },
    check: function (r, d) { return r.dogs.every(function (g, i) { return d.e[i][0] === g.goal[0] && d.e[i][1] === g.goal[1]; }); },
    trap: function (r, d) { return r.dogs.every(function (g, i) { return g.kind === 'line' ? ends(d.e[i]) === 2 : String(d.e[i]) === String(g.goal); }); },
    ready: function (r, d) { return d.moved; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 92, 3), show = null, stop = null, fly = null, hot = {}, hold = null, laugh = 0, pet = -1;
      var at = function (g, t, up) { var a = rad(g.tilt); return [50 + t * Math.cos(a) + (up || 0) * Math.sin(a), g.y + t * Math.sin(a) - (up || 0) * Math.cos(a)]; };
      var paint = function () {
        var s = '', lab = '';
        r.dogs.forEach(function (g, i) {
          var e = d.e[i].slice(), k = show ? show.k : 0; if (fly && fly.i === i) e[fly.s] = fly.t; var bump = show && show.hit, tag = at(g, g.tx, -11), sign = at(g, g.tx, 0);
          s += '<g transform="translate(50 ' + g.y + ') rotate(' + g.tilt + ')"><g ' + (pet === i ? 'class="k-shake"' : '') + '>' + D.oval(((e[0] == null ? -far : e[0]) + (e[1] == null ? far : e[1])) / 2, 7, ((e[1] == null ? far : e[1]) - (e[0] == null ? -far : e[0])) / 2, 1.200, '#2f6b2a', 'opacity=".25"') + dog(i, e[0], e[1], { shut: X.won(), lick: bump, wag: X.won() || bump || pet === i }) + '</g></g>';
          g.pts.forEach(function (p) { var q = at(g, p.t), used = d.e[i][0] === p.t || d.e[i][1] === p.t, l = at(g, p.t, -11); s += D.circ(q[0], q[1], 1.700, '#ffffff', 'stroke="' + INK + '" stroke-width=".8"') + (used ? biscuit(q[0] + (d.e[i][0] === p.t ? -5.600 : 5.600), l[1], 0.9) : ''); lab += D.circ(l[0], l[1], 2.900, '#ffffff', 'stroke="' + INK + '" stroke-width=".5"') + K.txt(l[0], l[1] + 1.500, p.name, 4.200, INK); });
          // what he has to be
          var w = g.tag.length * 2.050 + 5, done = show && k >= 1 && String(d.e[i]) === String(g.goal), bad = show && k >= 1 && !done, x = Math.max(w / 2 + 1, Math.min(99 - w / 2, tag[0])); lab += D.rect(x - w / 2, tag[1] - 3.300, w, 6.200, done ? '#c9f3b8' : bad ? '#ffd2c2' : '#fff8e2', 1.800, 'stroke="' + COAT[i][1] + '" stroke-width=".7"') + K.txt(x, tag[1] + 1.300, g.tag, 4, INK);
          if (X.won() || (X.help && !show)) lab += D.rect(sign[0] - 8.500, sign[1] - 3.100, 17, 6.200, '#ffffff', 1.800, 'opacity=".9"') + mark(g.kind, sign[0], sign[1], 9);
          // two mice on his back, one for each way
          if (show) [0, 1].forEach(function (q) { var z = d.e[i][q], sg = q ? 1 : -1, stopAt = z == null ? null : z - sg * 3, t = sg * (6 + k * (z == null ? 74 : Math.abs(stopAt - sg * 6))), hop = 0; if (z != null && sg * stopAt < 6) t = 6 * sg + (stopAt - 6 * sg) * k; var c = at(g, t, 3.900 + hop); s += '<g transform="translate(' + c[0].toFixed(2) + ' ' + c[1].toFixed(2) + ') rotate(' + g.tilt + ')' + (sg < 0 ? ' scale(-.8 .8)' : ' scale(.8)') + '">' + mouse(show.hit && z != null ? 'wow' : '') + '</g>'; });
        });
        if (show) show.cards.forEach(function (c) { lab += P.at(c[0], c[1], 0.9, paperCard(c[2])); });
        V.set(s + lab); if (show || X.won()) return;
        r.dogs.forEach(function (g, i) { [0, 1].forEach(function (q) { var sp = hot['end' + i + q], e = d.e[i][q]; if (!sp) return; if (e == null || !X.started()) sp.hide(); else { var c = at(g, e + (q ? -2.500 : 3)); sp.show(); sp.moveTo(c[0], c[1], { jump: true }); } }); g.pts.forEach(function (p) { var sp = hot['pt' + p.name]; if (!sp) return; if (d.e[i][0] === p.t || d.e[i][1] === p.t || !X.started()) sp.hide(); else sp.show(); }); });
      };
      var home = function () { if (stop) stop(); stop = null; show = null; fly = null; };
      var glide = function (i, s, a, b) { fly = { i: i, s: s, t: a }; stop = tween(X, 420, function (k) { fly.t = a + (b - a) * k * k; if (k >= 1) fly = null; paint(); }); };
      var tickle = function (i, s) { home(); var was = d.e[i][s], g = r.dogs[i], c = at(g, was); if (was == null) return; d.e[i][s] = null; d.moved = true; sound(s ? 'toot' : 'pop'); sound('whoosh'); fx.boom(st, 'dust', c[0], c[1], { n: 12 }); fx.note(st, Math.max(14, Math.min(86, c[0])), c[1] - 8, s ? 'Hihi!' : 'Achoo!', '#e4572e'); if (was != null) glide(i, s, was, s ? far : -far); };
      var treat = function (i, t) { home(); var q = call(d.e[i], t), was = d.e[i][q[1]], c = at(r.dogs[i], t); d.e[i] = q[0]; d.moved = true; sound('ding'); fx.boom(st, 'star', c[0], c[1], { n: 8, size: 0.7 }); glide(i, q[1], was == null ? (q[1] ? far : -far) : was, t); };
      r.dogs.forEach(function (g, i) { [0, 1].forEach(function (s) { hot['end' + i + s] = K.hot(X, 'end' + i + (s ? 'b' : 'a'), 50, g.y, 9.600, 9.600, g.name + (s ? ': his bottom' : ': his nose'), function () { tickle(i, s); }, 10); }); g.pts.forEach(function (p) { var c = at(g, p.t); hot['pt' + p.name] = K.hot(X, 'pt' + p.name, c[0], c[1], 9.600, 9.600, 'Point ' + p.name, function () { treat(i, p.t); }, 9); }); });
      // hands: a tap on an end tickles it, a pull makes him longer or shorter, a tap on a point is a biscuit
      var near = function (p) { var best = null, e = 7; r.dogs.forEach(function (g, i) { [0, 1].forEach(function (s) { if (d.e[i][s] == null) return; var c = at(g, d.e[i][s] + (s ? -2 : 2.500)), h = Math.hypot(c[0] - p[0], c[1] - p[1]) - 1; if (h < e) { e = h; best = { i: i, s: s }; } }); g.pts.forEach(function (q) { if (d.e[i][0] === q.t || d.e[i][1] === q.t) return; var c = at(g, q.t), h = Math.hypot(c[0] - p[0], c[1] - p[1]); if (h < e) { e = h; best = { i: i, t: q.t }; } }); }); return best; };
      var x0 = 0, went = false, el = K.touch(st, { x: 0, y: 34, w: 100, h: 74, z: 11, on: function () { return X.started() && !X.won(); },
        start: function (p) { home(); X.wave += 1; hold = near(p); x0 = p[0]; went = false; X.say(X.askFor()); pet = -1; if (!hold) { var q = 1e9, a = 0; r.dogs.forEach(function (g, i) { var h = Math.abs(g.y + (p[0] - 50) * Math.tan(rad(g.tilt)) - p[1]); if (h < q) { q = h; a = i; } }); pet = a; if (q > 6) K.nope(st, p[0], p[1]); else { sound('pop'); laugh += 1; fx.note(st, p[0], p[1] - 6, 'Hihi!', '#e4572e'); if (laugh % 3 === 0) X.say('That tickles, but it is not an end.'); } } X.draw(); X.later(700, function () { pet = -1; }); },
        value: function () { return hold && hold.s != null ? d.e[hold.i][hold.s] : 0; },
        want: function (x) { if (!hold || hold.s == null) return null; if (Math.abs(x - x0) > 3) went = true; if (!went) return null; var o = d.e[hold.i][1 - hold.s], t = Math.round((x - 50) / Math.cos(rad(r.dogs[hold.i].tilt))); t = Math.max(-46, Math.min(46, t)); if (o != null) t = hold.s ? Math.max(o + 12, t) : Math.min(o - 12, t); r.dogs[hold.i].pts.forEach(function (q) { if (Math.abs(q.t - t) <= 3 && q.t !== o) t = q.t; }); return t; },
        set: function (t) { if (t == null) return; d.e[hold.i][hold.s] = t; d.moved = true; if (Math.random() < 0.3) sound('tick'); X.draw(); st.changed(); } });
      if (el) el.addEventListener('pointerup', function () { if (!hold || went || !X.started() || X.won()) { hold = null; return; } var h = hold; hold = null; if (h.s != null) tickle(h.i, h.s); else treat(h.i, h.t); X.draw(); st.changed(); });
      warm(X);
      var skate = function (good) {
        home(); show = { k: 0, hit: false, cards: [] }; sound('whoosh'); X.say('Off they go to look for the ends!'); stop = tween(X, 1500, function (k) { show.k = k; paint(); }, function () {
          show.hit = true; paint(); var gone = 0, bumps = 0; r.dogs.forEach(function (g, i) { [0, 1].forEach(function (q) { var z = d.e[i][q], c; if (z == null) { gone += 1; c = at(g, q ? 41 : -41); (function (c, n) { X.sk.after(500 + n * 260, function () { if (!show) return; var text = ['Day 3: still dog.', 'Still dog!', 'Day 100: dog.', 'More dog here.', 'Dog, dog, dog.', 'Hello, Moon!'][(n + X.index * 2) % 6]; fx.fly(st, '', [c[0] > 50 ? 108 : -8, c[1] - 14], [c[0] > 50 ? 84 : 16, c[1] - 12 + (r.dogs.length > 1 ? 4 : -4)], { html: card(text), size: 27, high: 8, ms: 700, spin: 0, then: function () { if (!show) return; show.cards.push([c[0] > 50 ? 84 : 16, c[1] - 12 + (r.dogs.length > 1 ? 4 : -4), text]); paint(); } }); sound('pop'); }); })(c, gone); } else { bumps += 1; c = at(g, z, 5); fx.boom(st, 'star', c[0], c[1], { n: 9, size: 0.8 }); if (String(d.e[i]) !== String(g.goal)) fx.note(st, Math.max(12, Math.min(88, c[0])), c[1] - 5, q ? 'Bonk!' : 'Slurp!', '#e4572e'); } }); }); if (bumps) { sound('chop'); fx.shake(st, 0.5); }
          if (good) { X.say(r.dogs.length === 1 ? 'No end anywhere. The mouse sends a card.' : 'Every end is where it should be.'); X.sk.after(1300, function () { party(X); }); } else { sound('no'); X.say(DOGS.trap(r, d) ? 'An end! And one more! That is no line.' : 'Hmm. Look at the tags once more.'); }
        });
      };
      return { draw: paint, point: function () { var i, w; if (!X.help) return X.teach && !d.moved ? [at(r.dogs[0], r.dogs[0].tx)[0] + 2, at(r.dogs[0], r.dogs[0].tx)[1] + 16] : null; for (i = 0; i < r.dogs.length; i++) { w = way(r.dogs[i], i, d.e[i], r.dogs[i].goal)[0]; if (w) { var g = r.dogs[i], c = /^pt/.test(w.tap) ? at(g, g.pts.filter(function (p) { return 'pt' + p.name === w.tap; })[0].t) : at(g, d.e[i][/b$/.test(w.tap) ? 1 : 0]); return [c[0] + 3, c[1] + 5]; } } return null; },
        miss: function () { skate(false); X.later(7500, home); }, win: function () { skate(true); }, begin: function () { X.draw(); } };
    }
  };
  function card(t) { return '<svg viewBox="-15 -7 30 14" style="width:100%;overflow:visible">' + paperCard(t) + '</svg>'; }
  function paperCard(t) { return D.rect(-14.500, -5.500, 29, 11, '#ffffff', 1, 'stroke="#c9b49c" stroke-width=".5"') + D.rect(9, -4.200, 4.200, 4.600, '#ff8fb0', 0.4) + D.circ(11.100, -1.900, 1.300, '#ffffff') + K.txt(-1.500, 3, t, 3.300, INK); }
  function party(X) { var i; for (i = 0; i < 7; i++) (function (i) { X.sk.after(i * 110, function () { fx.fly(X.stage, X.pick(), [6 + i * 15, 118], [14 + i * 12, 40 + i % 3 * 14], { size: 8, high: 26, ms: 640, spin: 300 }); }); })(i); fx.boom(X.stage, 'confetti', 50, 50, { n: 30 }); if (X.solo) X.sk.after(500, function () { fx.finale(X, ['#ffd23f', '#ff8fb0', '#8fd3ff', '#ffffff']); }); }
  function warm(X) { var toy = function (n) { return '<svg viewBox="-30 -14 60 28" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + dog(0, -8 - n * 6, 8 + n * 6, { shut: n % 2 === 1, lick: n > 2, wag: true }) + '</svg>'; }; X.play({ html: toy(0), w: 92, h: 43, x: 50, y: 68, label: 'Otto', hand: [58, 80], onTap: function (n, sp) { sp.set({ html: toy(n), w: 92, h: 43 }); fx.boom(X.stage, 'star', 50, 62, { n: 8 + n * 4 }); if (n > 2) sound('toot'); } }); }

  /* ================================================================ two dogs make a corner */
  var kindOf = function (a) { return a < 90 ? 'acute' : a === 90 ? 'right' : 'obtuse'; }, a1 = function (k) { return (k === 'right' ? 'a ' : 'an ') + k + ' angle'; };
  var CORNER = {
    height: 122, action: function (r) { return r.model ? 'Compare!' : 'Try the box!'; },
    read: function (o, no) {
      var r = { make: o.make, angle: o.angle, size: o.size, model: o.model || null }; if (['acute', 'right', 'obtuse', 'wider', 'same'].indexOf(o.make) < 0) no('needs `make`: acute, right, obtuse, wider or same'); if (!int(o.angle, 15, 165) || o.angle % 5) no('needs `angle` from 15 to 165, in steps of 5'); if (!int(o.size, 12, 40) || o.size % 4) no('needs `size` from 12 to 40, in steps of 4');
      if (o.make === 'wider' || o.make === 'same') { if (!r.model || !int(r.model.angle, 15, 150) || r.model.angle % 5 || !int(r.model.size, 24, 32)) no('needs `model`: { angle, size 24 to 32 }'); if (r.model.angle <= o.angle + 5) no('needs a model that is more than 5 degrees wider than the start'); }
      r.goal = o.make === 'acute' ? 60 : o.make === 'right' ? 90 : o.make === 'obtuse' ? 120 : o.make === 'same' ? r.model.angle : r.model.angle + 10; r.cap = r.model ? 32 : 40; if (o.size > r.cap) no('has dogs that are too long'); if (kindOf(o.angle) === o.make) no('starts with the answer'); r.big = o.size >= 32; return r;   // long dogs at the start: then the slip makes them shorter
    },
    like: function (r) { return 'corner' + (r.model ? 'two' : ''); }, data: function (r) { return { a: r.angle, len: r.size }; },
    say: function (r) { return 'Pull a tail around to turn the dog. Pull it out to make both dogs longer.'; },
    ask: function (r) { return { acute: 'A pizza slice wants to sit in an acute angle. Make one!', right: 'The cake box wants a right angle. Make one!', obtuse: 'The mouse wants to nap in an obtuse angle. Make one!', wider: 'Give the tiny dogs a wider angle than the big dogs have.', same: 'Give the tiny dogs the same angle as the big dogs.' }[r.make]; },
    win: function (r) { return { acute: 'An acute angle is smaller than a square corner.', right: 'A right angle is a square corner. The box fits.', obtuse: 'An obtuse angle is wider than a square corner.', wider: 'Tiny dogs, wide angle! Only the opening counts.', same: 'Same opening, same angle. Long or short does not matter.' }[r.make]; },
    why: function (r) { return r.big ? 'Shorter dogs, same angle. Only turning a dog changes the angle.' : 'Longer dogs, same angle. Only turning a dog changes the angle.'; },
    tell: function (r, d) { if (CORNER.trap(r, d)) return null; if (r.model) return d.a === r.model.angle ? 'Both angles are the same now. Yours should be wider.' : d.a < r.model.angle ? 'The big dogs still open wider. Look at the colored fans.' : 'Now the tiny dogs open wider. They should be the same.'; var k = kindOf(d.a); if (k === 'right') return 'The box fits, so this is a right angle.' + (r.make === 'acute' ? ' Close it a bit.' : ' Open it a bit.'); return 'This is ' + a1(k) + '. ' + (k === 'acute' ? 'The box does not fit in.' : 'There is room next to the box.'); },
    how: function (r) { return ['Pull a tail around, and the angle opens or closes.', 'Then the square box shows what kind of angle it is.']; },
    lesson: function (r) { return ['The angle is how far the dogs open. How long they are does not matter.', { at: 2, say: r.model ? 'Look at the colored fans. They show how wide each angle is.' : 'The square box is a right angle. Smaller is acute, wider is obtuse.' }]; },
    steps: function (r, slip) { if (slip) return [{ tap: r.big ? 'shorter' : 'longer', times: r.big ? 4 : 3 }]; var n = (r.goal - r.angle) / 5, out = [], id = n > 0 ? 'open' : 'close'; n = Math.abs(n); while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } return out; },
    check: function (r, d) { return r.make === 'wider' ? d.a > r.model.angle : r.make === 'same' ? Math.abs(d.a - r.model.angle) <= 5 : kindOf(d.a) === r.make; },
    trap: function (r, d) { return d.a === r.angle && d.len !== r.size; }, ready: function (r, d) { return d.moved; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 84, 3), show = null, stop = null, VX = r.model ? 56 : 50, VY = r.model ? 98 : 92, MX = 42, MY = 60, grab = null, grab0 = { a: 0, far: 0 };
      var arm = function (x, y, a, len, n, s, o) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ') rotate(' + (-a) + ')' + (a > 2 ? ' scale(1 -1)' : '') + '">' + dog(n, 1.500, len / s, o) + '</g>'; };
      var fan = function (x, y, a, q, c) { return D.path('M' + x + ' ' + y + 'L' + (x + q) + ' ' + y + 'A' + q + ' ' + q + ' 0 0 0 ' + (x + q * Math.cos(rad(a))).toFixed(2) + ' ' + (y - q * Math.sin(rad(a))).toFixed(2) + 'Z', c, 'opacity=".8" stroke="#ffffff" stroke-width=".6"'); };
      var pair = function (x, y, a, len, s, c, mood) { var up = 3.900 * s, dx = up * (1 / Math.tan(rad(Math.max(20, a)) / 2)); return fan(x, y, a, r.model ? 11 : 13, c) + '<g transform="translate(0 ' + up.toFixed(2) + ')">' + arm(x, y, 0, len, 0, s, mood) + '</g>' + '<g transform="translate(' + (-up * Math.sin(rad(a))).toFixed(2) + ' ' + (-up * Math.cos(rad(a))).toFixed(2) + ')">' + arm(x, y, a, len, 1, s, mood) + '</g>' + D.circ(x, y, 1.200, '#ffffff', 'stroke="' + INK + '" stroke-width=".6"'); };
      // the cake box. It slides along the ground dog, as far into the corner as it can get
      var B = 13, box = function (x, y, tilt) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (tilt || 0) + ')">' + D.rect(0, -B, B, B, '#fff3f7', 0.4, 'stroke="#d8658f" stroke-width=".7"') + D.rect(B / 2 - 1, -B, 2, B, '#ff8fb0') + D.rect(0, -B / 2 - 1, B, 2, '#ff8fb0') + D.path('M' + B / 2 + ' ' + (-B) + 'q-4 -3.500 -4.500 -.6q1.500 1.400 4.500 .6q3 .8 4.500 -.6q-.5 -2.900 -4.500 .6z', '#e4476f') + D.path('M.6 -2.400h1.800v1.800', 'none', 'stroke="#d8658f" stroke-width=".5"') + '</g>'; };
      var paint = function () {
        var s = '', s1 = r.model ? 0.62 : 0.85, a = d.a, o = { shut: X.won(), wag: X.won() }, help = X.help && !show && !r.model;
        if (r.model) { s += D.path('M2 68q48 -7 96 0', 'none', 'stroke="#5eae4a" stroke-width="1" opacity=".6"') + pair(MX, MY, r.model.angle, r.model.size, 0.85, '#ffd23f', o) + D.rect(80, 58, 19, 6.400, '#fff8e2', 1.600, 'stroke="#a85a26" stroke-width=".6"') + K.txt(89.500, 62.600, show && show.end ? 'big, ' + r.model.angle + '°' : 'big dogs', 3.800, INK) + D.rect(80, 95, 19, 6.400, '#fff8e2', 1.600, 'stroke="#a85a26" stroke-width=".6"') + K.txt(89.500, 99.600, show && show.end ? 'tiny, ' + d.a + '°' : 'tiny dogs', 3.800, INK); }
        s += D.oval(VX + d.len / 2, VY + 8.200 * s1, d.len / 2 + 5, 1.300, '#2f6b2a', 'opacity=".25"') + pair(VX, VY, a, d.len, s1, r.model ? '#ff9ec4' : '#ffd23f', o);
        if (help) s += D.path('M' + VX + ' ' + (VY - B) + 'h' + B + 'v' + B, 'none', 'stroke="#e4476f" stroke-width=".9" stroke-dasharray="1.8 1.300" class="k-glow"');
        // a grip on the tail that can be turned
        if (X.started() && !show && !X.won()) { var c = tail(); s += D.circ(c[0], c[1], 3.900, '#ffffff', 'opacity=".9" stroke="#8c4f9d" stroke-width=".8"') + D.path('M' + (c[0] - 1.800) + ' ' + (c[1] + 0.6) + 'a2 2 0 1 1 1.900 1.300M' + (c[0] - 2.700) + ' ' + (c[1] - 0.500) + 'l.9 1.300 1.300 -.9', 'none', 'stroke="#8c4f9d" stroke-width=".7"'); }
        if (show && !r.model) { var gapx = a < 90 ? Math.min(d.len + 6, B / Math.tan(rad(a))) : 0, x = VX + gapx + (1 - show.k) * 56; if (!(show.end && X.won() && r.make === 'acute')) s += box(x, VY, show.bonk ? 9 : 0); if (show.end) { var t = kindOf(a), lx = Math.min(78, VX + 26); s += D.rect(lx - 21, 32, 42, 9, X.won() ? '#c9f3b8' : '#ffd2c2', 2, 'stroke="' + INK + '" stroke-width=".6"') + K.txt(lx, 38.200, t + ', ' + a + '°', 6, INK); if (X.won() && r.make === 'obtuse') { var h = rad((a + 90) / 2), mx = VX + Math.cos(h) * 15, my = VY - Math.sin(h) * 15; s += '<g transform="translate(' + mx.toFixed(2) + ' ' + my.toFixed(2) + ') rotate(' + (90 - (a + 90) / 2).toFixed(1) + ')">' + D.rect(-3.500, -0.500, 7, 3, '#ffffff', 1.300, 'stroke="#a9c4e8" stroke-width=".5"') + mouse('') + '</g>' + K.txt(mx - 3, my - 11, 'z z', 4, '#5a4a7a'); } if (X.won() && r.make === 'acute') s += '<g transform="translate(' + VX + ' ' + VY + ') rotate(' + (-a / 2) + ')">' + D.path('M3 0L20 -' + Math.min(6, 18 * Math.tan(rad(a / 2)) * 0.8).toFixed(1) + 'V' + Math.min(6, 18 * Math.tan(rad(a / 2)) * 0.8).toFixed(1) + 'z', '#ffd257', 'stroke="#c9773a" stroke-width="1.300"') + D.circ(13, -1, 1.300, '#d6432b') + D.circ(17, 1.700, 1.300, '#d6432b') + '</g>'; } }
        // two pairs: the big fan is laid over the tiny one
        if (show && r.model) { var kx = MX + (VX - MX) * show.k, ky = MY + (VY - MY) * show.k; s += '<g opacity=".85">' + fan(kx, ky, r.model.angle, 15, '#ffd23f') + '</g>' + fan(kx, ky, show.end ? a : 0.01, 9, '#ff9ec4'); if (show.end) s += D.rect(3, 73, 38, 8, X.won() ? '#c9f3b8' : '#ffd2c2', 2, 'stroke="' + INK + '" stroke-width=".6"') + K.txt(22, 78.600, a === r.model.angle ? 'same angle' : a > r.model.angle ? 'tiny is wider' : 'big is wider', 4.600, INK); }
        for (var i = 0; i < Math.min(5, X.memo.wins || 0); i++) s += D.pic(X.pick(), 6 + i * 6.500, 28.500, 5); V.set(s);
      };
      var tail = function () { return [VX + Math.cos(rad(d.a)) * (d.len + 2) - 3.300 * Math.sin(rad(d.a)), VY - Math.sin(rad(d.a)) * (d.len + 2) - 3.300 * Math.cos(rad(d.a))]; };
      var home = function () { if (stop) stop(); stop = null; show = null; };
      var turn = function (v) { v = Math.max(15, Math.min(165, v)); if (v === d.a) return false; d.a = v; d.moved = true; return true; }, grow = function (v) { v = Math.max(12, Math.min(r.cap, v)); if (v === d.len) return false; d.len = v; d.moved = true; return true; };
      [['close', '↻ Close', -5, 'Close the angle a little'], ['open', '↺ Open', 5, 'Open the angle a little']].forEach(function (q, i) { X.key(q[0], q[1], 13 + i * 24.700, 23.500, false, q[3], function () { home(); sound(turn(d.a + q[2]) ? 'tick' : 'no'); }, 4.200, 114); });
      [['shorter', 'Shorter', -4, 'Shorter dogs'], ['longer', 'Longer', 4, 'Longer dogs']].forEach(function (q, i) { X.key(q[0], q[1], 62.400 + i * 24.700, 23.500, false, q[3], function () { home(); if (grow(d.len + q[2])) { sound('pop'); if (q[2] > 0) sound('whoosh'); } else sound('no'); }, 4.200, 114); });
      K.touch(st, { x: 0, y: r.model ? 70 : 30, w: 100, h: r.model ? 37 : 77, z: 8, on: function () { return X.started() && !X.won(); },
        start: function (p) { home(); X.wave += 1; var c = tail(), f = [VX + d.len + 2, VY + 3]; grab = Math.hypot(c[0] - p[0], c[1] - p[1]) < 10 ? 'top' : Math.hypot(f[0] - p[0], f[1] - p[1]) < 9 ? 'low' : null; grab0 = { a: d.a, far: Math.hypot(p[0] - VX, p[1] - VY) }; if (!grab) K.nope(st, p[0], p[1]); else sound('pop'); X.say(X.askFor()); X.draw(); },
        value: function () { return d.a * 100 + d.len; },
        want: function (x, y) { if (!grab) return null; var dx = x - VX, dy = VY - y, len = Math.max(12, Math.min(r.cap, Math.round((Math.hypot(dx, dy) - 3) / 4) * 4)); if (grab === 'low') return d.a * 100 + len; var far0 = Math.hypot(dx, dy), a = Math.atan2(Math.max(0, dy), dx) * 180 / Math.PI - Math.asin(Math.min(0.4, 3.300 / Math.max(1, far0))) * 180 / Math.PI; if (Math.abs(a - grab0.a) < 9 && Math.abs(far0 - grab0.far) > 4) a = grab0.a; /* pulled straight out: only longer, not wider */ a = Math.max(15, Math.min(165, Math.round(a / 5) * 5)); return a * 100 + len; },
        set: function (v) { d.a = Math.floor(v / 100); d.len = v % 100; d.moved = true; sound('tick'); X.draw(); st.changed(); } });
      warm(X);
      var tryBox = function (good) {
        home(); if (good && r.make === 'same') d.a = r.model.angle; /* close enough by eye: he shuffles into place */ show = { k: 0, end: false, bonk: false }; sound('whoosh'); stop = tween(X, 900, function (k) { show.k = 1 - (1 - k) * (1 - k); paint(); }, function () {
          show.end = true; if (!r.model && d.a < 90) { sound('chop'); show.bonk = !good; fx.boom(st, 'star', VX + B / Math.tan(rad(d.a)), VY - B, { n: 9, size: 0.8 }); if (!good) fx.shake(st, 0.5); } else sound('ding'); paint();
          if (good) { sound('yes'); X.say({ acute: 'No room for a box. Just right for pizza!', right: 'Snug! A square corner for a square box.', obtuse: 'Box in, mouse in. Good night!', wider: 'So tiny, and so wide!', same: 'One fan fits on the other. Same angle!' }[r.make]); X.sk.after(900, function () { party(X); }); }
          else { sound('no'); X.say(CORNER.trap(r, d) ? (r.big ? 'Short dogs now. And the angle? Still ' + d.a + '°!' : 'What long dogs! And the angle? Still ' + d.a + '°!') : r.model ? 'Look at the two fans.' : d.a < 90 ? 'Bonk! The box does not fit in.' : d.a === 90 ? 'The box fits just right.' : 'The box fits, with room to spare.'); }
        });
      };
      return { draw: paint, point: function () { var c = tail(); if (!X.help) return X.teach && !d.moved ? [c[0] + 3, c[1] + 5] : null; if (CORNER.check(r, d)) return null; return [d.a < r.goal ? 40 : 16, 119]; }, miss: function () { tryBox(false); X.later(7500, home); }, win: function () { tryBox(true); }, begin: function () { X.draw(); } };
    }
  };

  var KIND = { dogs: DOGS, corner: CORNER };
  S.shell.add('endlessotto', function (spec) {
    var kd = function (r) { return KIND[r.kind]; }, of = function (key) { return function (G) { var v = kd(G.r)[key]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('endlessotto', spec, {
      picks: ['🦴', '🥎', '🧀', '🥕', '🧦', '🌭'], pickKey: 'treats', pickLabel: 'What Otto likes best', lines: ['What does Otto like best?', 'Tickle him 3 times!'], intro: 'Pick what Otto likes. Then tickle him.', host: '🐶', hostLabel: 'Otto', emoji: '🐶', done: 'Good dogs!', last: 'Last one. You can do it!', askSize: 4.3, cheerAt: [50, 40], finale: 4200,
      like: function (r) { return kd(r).like(r); },
      read: function (o, name) { var no = function (t) { fail('endlessotto', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: dogs or corner'); var r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      height: of('height'), data: function (G) { return kd(G.r).data(G.r); }, say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'),
      tell: function (G, d) { return kd(G.r).tell(G.r, d); }, steps: function (G, slip) { return kd(G.r).steps(G.r, slip); }, check: function (r, d) { return kd(r).check(r, d); }, trap: function (r, d) { return kd(r).trap(r, d); }, ready: function (r, d) { return kd(r).ready(r, d); },
      scene: function (X) { var H = kd(X.r).scene(X), V0 = K.view(X, 0, 24, 100, 90, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? D.oval(50, 76, 38, 1.800, '#2f6b2a', 'opacity=".25"') + P.at(50, 66, 1.450, dog(0, -22, 22, { wag: true })) : ''); draw(); }; return H; }
    });
  });
})();
