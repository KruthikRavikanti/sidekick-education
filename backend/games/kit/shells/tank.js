/* Sidekick game shell: tank. Aquarium, for volume. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A glass tank is made of cubes, and every sea friend wants a cube of water of its own. So the number of cubes that fill the tank is something you can see:
   somebody lives in each one.
     room: 24                 24 friends wait in their bubbles. The child takes hold of the glass and pulls it wide, deep and tall. ANY tank of 24 cubes is right.
     room: 24, tall: 2        the same, but it has to be 2 tall (up to 5 wide, 4 deep, 5 tall)                       trap: [4, 3, 3]  a tank of another size
     count: [3, 3, 2]         the tank is there. The child pulls the net over as many friends as can move in. The layers can be pulled apart like an accordion,
                              so no cube can hide.                                                                    trap: 14  (only the cubes that show)
   Then everybody swims in. Too few cubes: some are left outside with a suitcase. Too many: empty cubes. In a count round the cubes that show fill up first,
   so whoever counts only those finds the empty ones in the back.
   Finished tanks stay on the shelves.
   Teaching fades: round 1 writes the three numbers and what they come to, round 2 the three numbers. After that nothing until a miss.
   Round keys: room (2 to 60) and tall, or count ([wide, deep, tall]); trap; sample ([wide, deep, tall] the hand builds in an example); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no feeding), fish (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, MW = 5, MD = 4, MH = 5, INK = '#0f3a52';
  var NAMES = { '🐟': 'fish', '🐠': 'fish', '🦀': 'crabs', '🐢': 'turtles', '🐙': 'octopuses', '🦐': 'shrimps' }, HUE = ['#ff7a3d', '#8a4fd8', '#16a34a'], WORD = ['wide', 'deep', 'tall'];
  var many = function (G) { return NAMES[G.PICKS[G.memo.kind]] || 'friends'; }, one = function (G) { var n = many(G); return n === 'fish' ? n : n === 'octopuses' ? 'octopus' : n.replace(/s$/, ''); }, count = function (n, G) { return n + ' ' + (n === 1 ? one(G) : many(G)); };

  // ------------------------------------------------------------ the friends who wait, ten in a row, each in a bubble
  var line = function (r) { var cap = r.build ? r.room : Math.max(40, Math.ceil((r.ans + 6) / 20) * 20), per = cap > 40 ? 20 : 10, rows = Math.ceil(cap / per), px = 92 / per, y0 = r.build ? 99.500 : 91.600, py = Math.min(8.900, (121 - y0) / Math.max(1, rows - 1), px); return { cap: cap, per: per, rows: rows, px: px, py: py, x0: 4 + px / 2, y0: y0, s: Math.min(1, py / 8.600, px / 9) }; };
  var cell = function (L, m) { return [L.x0 + (m % L.per) * L.px, L.y0 + Math.floor(m / L.per) * L.py]; };
  // where the net hangs when n friends are in it: after the last one
  var netAt = function (L, n) { var r = n ? Math.floor((n - 1) / L.per) : 0, c = n - r * L.per; return [Math.max(5, Math.min(95, 4 + c * L.px)), L.y0 + r * L.py]; };

  // ------------------------------------------------------------ the tank, seen from a corner. g: { u, x, y, gap } y: the back corner of the floor
  var at = function (g, a, b, c, j) { return [g.x + (a - b) * g.u * 0.87, g.y + (a + b) * g.u * 0.5 - c * g.u - (j || 0) * g.gap]; };
  // a build round: the front corner stands still at 52.2, 91.2. Wide grows to the left and deep to the right, so the number at the end of an edge is the number of cubes a child counts on it
  var BU = 6.600, built = function (t) { return { u: BU, gap: 0, x: 52.200 - (t[0] - t[1]) * BU * 0.87, y: 91.200 - (t[0] + t[1]) * BU * 0.5 }; };
  // a count round: closed (o = 0) or pulled apart (o = 1). It always fits between the card and the friends
  var spread = function (t, o) { var w = t[0], d = t[1], h = t[2], u1 = Math.min(9.500, 54 / ((w + d) * 0.5 + h), 66 / (0.87 * (w + d))), u2 = Math.min(u1, (54 - (h - 1) * 1.2) / ((w + d) * 0.5 * (1 + (h - 1) * 0.9) + h)), u = u1 + (u2 - u1) * o, gap = o * ((w + d) * u * 0.45 + 1.2), H = (w + d) * u * 0.5 + h * u + (h - 1) * gap; return { u: u, gap: gap, x: 50 + (d - w) * u * 0.435, y: 56 + H / 2 - (w + d) * u * 0.5 }; };
  // one cube. what: 'glass' (not used yet), 'water', 'bare' (nobody moved in); who: the friend inside
  var cube = function (g, i, k, j, what, who, more) {
    var p = function (a, b, c) { var q = at(g, a, b, c, j); return q[0].toFixed(2) + ',' + q[1].toFixed(2); }, F = what === 'water' ? ['rgba(222,247,255,.8)', 'rgba(140,215,247,.76)', 'rgba(84,180,230,.8)', '#ffffff'] : what === 'bare' ? ['rgba(255,214,170,.85)', 'rgba(250,170,110,.8)', 'rgba(232,140,84,.82)', '#fff3e0'] : ['rgba(255,255,255,.6)', 'rgba(214,240,250,.5)', 'rgba(170,218,238,.55)', '#7fb4cc'], st = 'stroke="' + F[3] + '" stroke-width="' + (g.u * 0.055).toFixed(2) + '" stroke-linejoin="round"', c = at(g, i + 0.5, k + 0.5, j + 0.5, j);
    return '<polygon points="' + p(i, k, j + 1) + ' ' + p(i + 1, k, j + 1) + ' ' + p(i + 1, k + 1, j + 1) + ' ' + p(i, k + 1, j + 1) + '" fill="' + F[0] + '" ' + st + '/><polygon points="' + p(i, k + 1, j + 1) + ' ' + p(i + 1, k + 1, j + 1) + ' ' + p(i + 1, k + 1, j) + ' ' + p(i, k + 1, j) + '" fill="' + F[1] + '" ' + st + '/><polygon points="' + p(i + 1, k, j + 1) + ' ' + p(i + 1, k + 1, j + 1) + ' ' + p(i + 1, k + 1, j) + ' ' + p(i + 1, k, j) + '" fill="' + F[2] + '" ' + st + '/>' + (who ? D.pic(who, c[0], c[1] + g.u * 0.04, g.u * 1.02, more) : '');
  };
  // every cube, from the back to the front. f(i, k, j, nr) says what is in it: [what, who]
  var stack = function (g, t, f, more) { var s = '', i, j, k, q; for (j = 0; j < t[2]; j++) for (k = 0; k < t[1]; k++) for (i = 0; i < t[0]; i++) { q = f(i, k, j, j * t[0] * t[1] + k * t[0] + i); s += cube(g, i, k, j, q[0], q[1], more); } return s; };
  var foot = function (g, t) { var a = at(g, 0, 0, 0), b = at(g, t[0], 0, 0), c = at(g, t[0], t[1], 0), d = at(g, 0, t[1], 0); return D.poly([[a[0], a[1] - 0.5], [b[0] + 2, b[1] + 0.8], [c[0], c[1] + 2.4], [d[0] - 2, d[1] + 0.8]], 'rgba(90,50,30,.22)'); };

  K.look('tank', { world: 'none|none|0||bubble|0', host: '🐬', fx: 'splash',
    art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#ffe9cf', '#ffd9b8']), t = P.grad(['#c4e9e2', '#9fd6cf']), d = P.grad(['#e6b27a', '#c08048']), w = P.grad(['#2aa3d8', '#0e6aa8']), s = g.def + t.def + d.def + w.def + D.rect(0, 0, 100, T, g.url), i, j;
      for (i = 0; i < 8; i++) s += D.rect(i * 12.6, 0, 6.3, o + 60, '#ffffff', 0, 'opacity=".16"');
      // two round windows to the sea
      s += [[36, o - 10, 6.200, '🐳'], [58, o - 10, 6.200, '🪼']].map(function (q) { return D.circ(q[0], q[1] + 0.7, q[2] + 1.800, 'rgba(120,70,40,.25)') + D.circ(q[0], q[1], q[2] + 1.600, '#c98a52') + D.circ(q[0], q[1], q[2], w.url) + p.pic(q[3], q[0], q[1] + 0.6, 7) + D.path('M' + (q[0] - 4) + ' ' + (q[1] - 2) + 'q1 -2.600 3.400 -3', 'none', 'stroke="#ffffff" stroke-width="1.100" opacity=".6"'); }).join('');
      // tiles, then the long table where everybody waits
      s += D.rect(0, o + 59, 100, 30, t.url) + D.rect(0, o + 58, 100, 1.800, '#fff7ea'); for (j = 0; j < 4; j++) for (i = -1; i < 11; i++) s += D.rect(i * 10 + (j % 2 ? 5 : 0) + 0.4, o + 60.600 + j * 7, 9.200, 6.200, '#ffffff', 0.8, 'opacity="' + (0.1 + p.rnd() * 0.16).toFixed(2) + '"');
      return s + D.rect(0, o + 86, 100, T - o - 86, d.url) + D.rect(0, o + 85.400, 100, 1.500, '#f7d5a6') + [96, 106, 116].map(function (y) { return D.line(0, o + y, 100, o + y, '#a86a38', 0.35, 'opacity=".45"'); }).join('');
    } });

  S.shell.add('tank', function (spec) {
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, dims = function (t) { return Array.isArray(t) && t.length === 3 && t.every(whole) && t[0] >= 1 && t[0] <= MW && t[1] >= 1 && t[1] <= MD && t[2] >= 1 && t[2] <= MH; }, vol = function (t) { return t[0] * t[1] * t[2]; };
    // where the three grips sit: wide and deep at the far end of their own edge, tall on the top
    var grip = function (t, n) { var g = built(t), q = n === 0 ? at(g, 0, t[1], 0) : n === 1 ? at(g, t[0], 0, 0) : at(g, t[0] / 2, t[1] / 2, t[2]); return n === 0 ? [q[0] - 5.200, q[1] - 3] : n === 1 ? [q[0] + 5.200, q[1] - 3] : [q[0], q[1] - 6.200]; };
    var pull = function (t) { var c = [1, 1, 1], out = []; [0, 1, 2].forEach(function (n) { if (t[n] === c[n]) return; c[n] = t[n]; out.push({ drag: 'grip' + (n + 1), toXY: grip(c, n) }); }); return out; };
    return K.build('tank', spec, {
      picks: ['🦀', '🐠', '🐢', '🐙', '🦐', '🐟'], pickKey: 'fish', pickLabel: 'Pick this sea friend', lines: ['Pick a sea friend!', 'Feed it! Tap 3 times.'], intro: 'Pick a sea friend. Feed it!',
      host: '🐬', hostLabel: 'The dolphin', emoji: '🐟', done: 'Everybody has a home!', last: 'Last tank. You can do it!', askSize: 4.2, cheerAt: [50, 33], finale: 3400, height: 124,
      read: function (o, name) {
        var r, w, d, h, found = null;
        if (o.room != null) {
          for (h = 2; h <= MH + 1 && !found; h++) for (w = 1; w <= MW && !found; w++) for (d = 1; d <= MD && !found; d++) { var q = h > MH ? 1 : h; if (w * d * q === o.room && (o.tall == null || q === o.tall) && w >= d && (d > 1 || o.room / q < 6)) found = [w, d, q]; }
          for (h = 1; h <= MH && !found; h++) for (w = 1; w <= MW && !found; w++) for (d = 1; d <= MD && !found; d++) if (w * d * h === o.room && (o.tall == null || h === o.tall)) found = [w, d, h];
          if (!whole(o.room) || o.room < 2 || o.room > 60 || !found) fail('tank', name + ' needs a `room` that some tank up to 5 wide, 4 deep and 5 tall can hold' + (o.tall != null ? ' at ' + o.tall + ' tall' : ''));
          if (!dims(o.trap) || (vol(o.trap) === o.room && (o.tall == null || o.trap[2] === o.tall)) || String(o.trap) === '1,1,1') fail('tank', name + ' needs a `trap`: [wide, deep, tall] that is not a right answer');
          return { build: true, room: o.room, tall: o.tall == null ? null : o.tall, sample: o.sample || found, trap: o.trap };
        }
        if (!dims(o.count)) fail('tank', name + ' needs `room`: a number or `count`: [wide, deep, tall]');
        r = { build: false, dims: o.count, ans: vol(o.count), trap: +o.trap }; if (!whole(r.trap) || r.trap < 1 || r.trap === r.ans || r.trap > line(r).cap) fail('tank', name + ' needs a `trap` number that is not the answer'); return r;
      },
      like: function (r) { return r.build ? (r.tall != null ? 'tall' : 'build') : 'count'; },
      data: function () { return { key: '1,1,1', n: 0 }; },
      say: function (G) { return G.r.build ? 'Pull the glass wide, deep and tall.' : 'Pull the layers apart. Then pull the orange net over your friends.'; },
      ask: function (G) { var r = G.r; return r.build ? r.room + ' ' + many(G) + '! Build a tank with ' + r.room + ' cubes' + (r.tall != null ? ', ' + r.tall + ' tall.' : '.') : 'One cube for each ' + one(G) + '. How many can move in?'; },
      action: 'Swim in!',
      win: function (G) { var r = G.r; return r.build ? 'Yes! ' + r.room + ' cubes, and somebody lives in every one.' : 'Yes! ' + r.dims.join(' × ') + ' = ' + r.ans + ' cubes.'; },
      why: function (G) { return G.r.build ? 'Count the cubes in one layer. Then times how many layers.' : 'Some cubes hide in the back. Count one layer, then every layer.'; },
      how: function (G) {
        var r = G.r, t = r.sample, n = r.build ? pull(t).length : 0; if (r.build) return ['Pull the glass. Wide and deep make the bottom layer.', { at: n - (t[2] > 1 ? 1 : 0), say: t[2] > 1 ? 'Tall puts more layers on top. Stop at ' + r.room + '!' : 'That is ' + r.room + ' cubes. Stop!' }];
        return ['Pull the layers apart, so no cube can hide.', { at: 1, say: 'Now pull the net. One friend for every cube!' }];
      },
      lesson: function (G) {
        var r = G.r, t = r.build ? r.sample : r.dims, a = t[0] * t[1], h = t[2], by = [], i, n = r.build ? pull(t).length : 1 + h; for (i = 1; i <= h; i++) by.push(i * a); var up = h + (h === 1 ? ' layer: ' : ' layers: ') + by.join(', ') + '.';
        if (r.build) return ['Start with one layer. ' + t[0] + ' wide and ' + t[1] + ' deep is ' + a + ' cubes.'].concat(h > 1 ? [{ at: n - 1, say: 'Now stack it. Every layer adds ' + a + ' more.' }] : [], [{ at: n, say: up + ' So ' + t.join(' × ') + ' = ' + r.room + '.' }]);
        return ['Some cubes hide in the back. Pull, and you see them all.', { at: 1, say: 'One layer is ' + t[0] + ' × ' + t[1] + ': ' + a + ' cubes. Every layer is the same.' }, { at: n, say: up + ' So ' + r.ans + ' friends.' }];
      },
      steps: function (G, slip) {
        var r = G.r, L, a, out; if (r.build) return pull(slip ? r.trap : r.sample); L = line(r); a = r.dims[0] * r.dims[1];
        if (G.demo && !slip) { out = [{ drag: 'top', toXY: [50, 30] }]; for (var j = 1; j <= r.dims[2]; j++) out.push({ drag: 'net', toXY: netAt(L, a * j) }); return out; } return [{ drag: 'net', toXY: netAt(L, slip ? r.trap : r.ans) }];
      },
      check: function (r, d) { if (!r.build) return d.n === r.ans; var t = d.key.split(',').map(Number); return vol(t) === r.room && (r.tall == null || t[2] === r.tall); },
      trap: function (r, d) { return r.build ? d.key === String(r.trap) : d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, G = X.G, L = line(r), dm = r.build ? [1, 1, 1] : r.dims.slice(), live = function () { return X.started() && !X.won() && !st.locked; };
        var back = K.view(X, 0, 26, 100, 98, 3, true), glass = K.view(X, 0, 26, 100, 98, 5), mob = K.view(X, 0, 26, 100, 98, 7, true), top = K.view(X, 0, 26, 100, 98, 11), fed = X.gate ? 0 : 3, run = null, open = 0, goal = 0, seen = false, party = false;
        if (!X.memo.tanks) X.memo.tanks = [];
        // the cubes in the order they fill up. Count rounds: first the ones that show, then the ones that hide
        var order = function () { var l = [], h = [], t = dm, i, j, k, n = 0; for (j = 0; j < t[2]; j++) for (k = 0; k < t[1]; k++) for (i = 0; i < t[0]; i++) { (r.build || i === t[0] - 1 || k === t[1] - 1 || j === t[2] - 1 ? l : h).push([i, k, j, n]); n += 1; } return l.concat(h); };
        var geo = function () { return r.build ? built(dm) : spread(dm, open); };
        // ---- the friends
        var pals = [], m; for (m = 0; m < L.cap; m++) { var c0 = cell(L, m); pals.push({ x: c0[0], y: c0[1], s: L.s, hop: 0, p: null, home: false, out: false }); }
        var nodes = null, was = '';
        var paint = function () {
          var e = X.pick(), s = pals.map(function (q, n) { var on = !r.build && n < d.n && !run; return '<g data-p="' + n + '"' + (q.home ? ' opacity="0"' : '') + '>' + (q.p == null || !run ? D.circ(0, 0, 4.100, on ? 'rgba(255,214,90,.75)' : 'rgba(190,232,250,.62)', 'stroke="' + (on ? '#ff8a1f' : '#ffffff') + '" stroke-width="' + (on ? 0.8 : 0.5) + '"') + D.path('M-2.700 -1.400q.8 -1.700 2.300 -2', 'none', 'stroke="#ffffff" stroke-width=".6"') : '') + D.pic(e, 0, 0.1, 5.900) + (q.out ? D.pic('🧳', 3, 2.200, 4.800) : '') + '</g>'; }).join(''); if (fed < 3) s = '';
          if (s !== was) { was = s; mob.set(s); nodes = mob.sprite.el.querySelectorAll('[data-p]'); } put();
        };
        var put = function () { if (nodes) pals.forEach(function (q, n) { if (nodes[n]) nodes[n].setAttribute('transform', 'translate(' + q.x.toFixed(2) + ' ' + (q.y - q.hop).toFixed(2) + ') scale(' + q.s.toFixed(3) + ')'); }); };
        var on = false, t0 = 0, tick = function (t) {
          if (!mob.sprite.el.isConnected) { on = false; return; } var dt = Math.min(0.05, t0 ? (t - t0) / 1000 : 0.016), busy = false; t0 = t;
          pals.forEach(function (q) { if (q.wait > 0) { q.wait -= dt; busy = true; return; } if (q.p == null) { if (q.out) { q.hop = Math.abs(Math.sin(t / 190 + q.x)) * 1.1; busy = true; } return; } q.p = Math.min(1, q.p + dt / 0.5); var e = q.p < 0.5 ? 2 * q.p * q.p : 1 - Math.pow(2 - 2 * q.p, 2) / 2; busy = true; q.x = q.a[0] + (q.b[0] - q.a[0]) * e; q.y = q.a[1] + (q.b[1] - q.a[1]) * e; q.s = q.a[2] + (q.b[2] - q.a[2]) * e; q.hop = Math.sin(q.p * Math.PI) * 6; if (q.p >= 1) { q.p = null; q.hop = 0; if (q.end) q.end(); } });
          if (Math.abs(goal - open) > 0.002) { open += (goal - open) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - open) <= 0.002) open = goal; busy = true; tank(); hang(); }
          put(); if (busy) window.requestAnimationFrame(tick); else on = false;
        };
        var wake = function () { if (fx.calm) { open = goal; tank(); hang(); return; } if (!on) { on = true; t0 = 0; window.requestAnimationFrame(tick); } };
        var send = function (q, to, wait, end) { q.b = to; if (fx.calm) { q.x = to[0]; q.y = to[1]; q.s = to[2]; if (end) end(); return; } q.a = [q.x, q.y, q.s]; q.p = 0; q.wait = wait; q.end = end; wake(); };
        var backHome = function () { pals.forEach(function (q, n) { var c = cell(L, n); q.home = q.out = false; q.p = null; q.wait = 0; q.hop = 0; q.x = c[0]; q.y = c[1]; q.s = L.s; }); };
        // everybody who may swims into a cube
        var swim = function (then) {
          var N = vol(dm), n = r.build ? r.room : d.n, list = order(), g = geo(), left = Math.min(n, N), ms = Math.min(70, 1500 / Math.max(1, left)); run = { full: {}, done: false }; if (!left) return; pals.forEach(function (q) { q.p = null; });
          var arrive = function () { left -= 1; if (left > 0) return; run.done = true; pals.forEach(function (q, k) { q.out = k >= Math.min(n, N) && k < n; }); paint(); tank(); wake(); then(); };
          list.slice(0, Math.min(n, N)).forEach(function (c, k) { var a = at(g, c[0] + 0.5, c[1] + 0.5, c[2] + 0.5, c[2]); send(pals[k], [a[0], a[1], g.u / 6.800], 0.05 + k * ms / 1000, function () { run.full[c[3]] = true; pals[k].home = true; if (nodes && nodes[k]) nodes[k].setAttribute('opacity', '0'); if (k % 3 === 0) sound('pop'); tank(); arrive(); }); });
          paint();
        };
        var fresh = function () { X.wave += 1; X.say(X.askFor()); if (run) { run = null; backHome(); paint(); } };
        // ---- the picture of the tank
        var tank = function () {
          var g = geo(), t = dm, e = X.pick(), a = t[0] * t[1], won = X.won(), lab = X.teach >= 1 || X.help || won, s = foot(g, t), i, q, f;
          if (!X.started()) { glass.set(''); return; }
          s += stack(g, t, function (i, k, j, n) { return !run ? [r.build ? 'glass' : 'water'] : run.full[n] ? ['water', e] : [run.done ? 'bare' : r.build ? 'glass' : 'water']; }, party ? 'class="k-bob"' : '');
          if (r.build && r.tall != null) { q = at(g, 0, 0, r.tall); s += D.line(27, q[1], 71, q[1], '#16a34a', 0.7, 'stroke-dasharray="1.600 1.400"') + D.text(75, q[1] + 1.300, r.tall + ' tall', 3.900, '#0b7a36', 'start', '#fff3e0'); }
          if (!r.build && open > 0.6 && (lab || X.demo)) for (i = 0; i < t[2]; i++) { q = at(g, t[0], 0, i + 0.5, i); f = won || X.demo || (X.help && !X.solo) ? a * (i + 1) : a; s += D.text(q[0] + 3, q[1] + 1.400, f, 5, INK, 'start', '#fff3e0'); }
          glass.set(s);
        };
        var knob = function (c, t, turn, glow) { return '<svg viewBox="-5 -5 10 10" style="width:100%;height:100%;overflow:visible;pointer-events:none;display:block">' + D.circ(0, 0.6, 4.300, 'rgba(60,30,20,.3)') + '<g' + (glow ? ' class="k-glow"' : '') + '>' + D.circ(0, 0, 4.200, c, 'stroke="#ffffff" stroke-width=".8"') + '</g>' + '<g transform="rotate(' + turn + ')">' + D.path('M-1.500 -5.300L0 -7.200l1.500 1.900zM-1.500 5.300L0 7.200l1.500 -1.900z', c, 'stroke="#ffffff" stroke-width=".45"') + '</g>' + K.txt(0, 1.800, t, 5, '#ffffff') + '</svg>'; };
        var grips = [], hold = null, stick = function (sp, x, y) { sp.x = sp.homeX = x; sp.y = sp.homeY = y; sp.el.style.setProperty('--x', x.toFixed(3)); sp.el.style.setProperty('--y', y.toFixed(3)); };
        var hang = function () { if (r.build) grips.forEach(function (sp, n) { var q = grip(dm, n); stick(sp, q[0], q[1]); }); else { var q = netAt(L, d.n), g = geo(), t = at(g, dm[0] / 2, dm[1] / 2, dm[2], dm[2] - 1); stick(grips[0], q[0], q[1]); stick(grips[1], t[0], Math.max(29, t[1] - 2.600)); } };
        // a thing that can be held and pulled. move(p, from) gets where the finger is now and where it took hold
        var pullable = function (id, label, z, move, tap) {
          var sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot"></div>', w: 10, h: 10, x: 50, y: 60, z: z, drag: 'free', label: label })), el = sp.el; el.style.transition = 'opacity .2s'; el.style.touchAction = 'none';
          el.addEventListener('pointerdown', function (e) { if (!live() || e.button > 0) return; var p = st.toUnits(e.clientX, e.clientY); hold = { id: id, x: p.x, y: p.y, dm: dm.slice(), open: open, far: false }; });
          el.addEventListener('pointermove', function (e) { if (!hold || hold.id !== id) return; var p = st.toUnits(e.clientX, e.clientY); if (!hold.far && Math.hypot(p.x - hold.x, p.y - hold.y) < 1.2) return; if (!hold.far) { hold.far = true; fresh(); } move(p, hold); hang(); });
          ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (!hold || hold.id !== id) return; var far = hold.far; hold = null; st._pick(null); if (!far && tap) { fresh(); tap(); } hang(); X.draw(); st.changed(); }); });
          el.addEventListener('keydown', function (e) { var v = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0; if (!v || !live()) return; e.preventDefault(); fresh(); sp.nudge(v); });
          grips.push(sp); return sp;
        };
        var size = function (n, v) { var lim = [MW, MD, MH][n]; v = Math.max(1, Math.min(lim, v)); if (v === dm[n]) return; sound(v > dm[n] ? 'pop' : 'tick'); dm[n] = v; d.key = String(dm); d.moved = true; X.draw(); st.changed(); };
        var net = function (n) { n = Math.max(0, Math.min(L.cap, n)); if (n === d.n) return; sound(n > d.n ? 'pop' : 'tick'); d.n = n; d.moved = n > 0; X.draw(); st.changed(); };
        if (r.build) {
          var U = BU, AX = [[-0.87 * U, -0.5 * U], [0.87 * U, -0.5 * U], [0, -U]];
          [0, 1, 2].forEach(function (n) { pullable('grip' + (n + 1), 'Pull the glass ' + WORD[n], 14, function (p, h) { var a = AX[n]; size(n, h.dm[n] + Math.round(((p.x - h.x) * a[0] + (p.y - h.y) * a[1]) / (a[0] * a[0] + a[1] * a[1]))); }).nudge = function (v) { size(n, dm[n] + v); }; });
        } else {
          var under = function (x, y) { var row = Math.max(0, Math.min(L.rows - 1, Math.round((y - L.y0) / L.py))); return row * L.per + Math.max(0, Math.min(L.per, Math.round((x - 4) / L.px))); };
          pullable('net', 'Pull the net over your friends', 15, function (p) { net(under(p.x, p.y)); }).nudge = function (v) { net(d.n + v); };
          var apart = function (v) { goal = v; if (v > 0.3) seen = true; wake(); };
          pullable('top', 'Pull the layers apart', 14, function (p, h) { apart(Math.max(0, Math.min(1, h.open + (h.y - p.y) / 16))); open = goal; tank(); }, function () { apart(goal > 0.5 ? 0 : 1); sound('pop'); }).nudge = function (v) { apart(v > 0 ? 1 : 0); };
          K.touch(st, { x: 3, y: L.y0 - L.py / 2, w: 94, h: L.py * L.rows, z: 8, on: live, start: fresh, value: function () { return d.n; }, want: function (x, y) { return Math.max(0, Math.min(L.rows - 1, Math.floor((y - L.y0) / L.py + 0.5))) * L.per + Math.max(1, Math.min(L.per, Math.floor((x - 4) / L.px) + 1)); }, set: function (v) { net(v); } });
        }
        // feed one friend, and its whole family comes
        var big = X.play({ emoji: X.pick(), size: 13, x: 50, y: 58, label: 'Your sea friend', onTap: function (n, sp) { fed = n; sound('chop'); fx.boom(st, 'bubble', 50, 60, { n: 16 }); fx.note(st, 50 + (n % 2 ? 16 : -16), 46, ['', 'Yum!', 'More!', 'My family is here!'][n] || 'Yum!', '#ffe08a'); } });
        paint(); if (goal) wake();
        var next = function () { for (var n = 0; n < 3; n++) if (dm[n] !== r.sample[n]) return n; return -1; }, fits = function () { return vol(dm) === r.room && (r.tall == null || dm[2] === r.tall); };
        return {
          picked: function () { big.set({ emoji: X.pick() }); },
          begin: function () { fed = 3; paint(); tank(); hang(); },
          draw: function () {
            var s = '', f = '', T = X.memo.tanks, g, lab = X.teach >= 1 || X.help || X.won(), glow, n, q, won = X.won();
            // the shelves with the tanks that are done
            T.forEach(function (t, i) { var x = i % 2 ? 90.500 : 9.500, y = i < 2 ? 50 : 69, u = Math.min(2.300, 9.500 / (0.87 * (t[0] + t[1])), 8.500 / ((t[0] + t[1]) * 0.5 + t[2])); g = { u: u, gap: 0, x: x + (t[1] - t[0]) * u * 0.435, y: y - 0.6 - (t[0] + t[1]) * u * 0.5 }; s += D.rect(x - 8, y, 16, 1.500, '#b5703c', 0.5) + D.rect(x - 8, y, 16, 0.5, '#e2a56a', 0.3) + stack(g, t, function () { return ['water']; }) + D.pic(X.pick(), x, y - 5, 4.600, party ? 'class="k-bob"' : ''); }); back.set(X.started() ? s : '');
            tank(); paint();
            if (r.build) {
              n = next(); glow = live() && !run && !X.demo && !fits() ? (X.teach >= 2 ? n : X.teach >= 1 && !d.moved ? 0 : -1) : -1;
              grips.forEach(function (sp, i) { sp.set({ html: knob(HUE[i], dm[i], [120, 240, 0][i], glow === i), w: 10, h: 10 }); });
              if (!won) [0, 1, 2].forEach(function (i) { q = grip(dm, i); f += D.text(q[0] + [-5.800, 5.800, 6.400][i], q[1] + [2.900, 2.900, -0.300][i], WORD[i], 3.900, P.dark(HUE[i], 0.35), i === 0 ? 'end' : 'start', '#fff3e0'); });
              if (lab) f += P.plank(18, 33.500, 31, 7.600, dm.join(' × ') + (X.teach >= 2 || X.help || won ? ' = ' + vol(dm) : ''), 4.300);
            } else {
              glow = live() && !run && !X.demo ? (X.teach >= 1 && !seen && goal < 0.5 ? 1 : X.teach >= 2 && d.n !== r.ans ? 0 : -1) : -1;
              grips[0].set({ html: knob('#ff7a1f', d.n, 90, glow === 0), w: 10, h: 10 }); grips[1].set({ html: knob('#16a34a', '', 0, glow === 1).replace('</svg>', D.path('M-1.900 -.6L0 -2.400l1.900 1.800M-1.900 .8L0 2.600l1.900 -1.800', 'none', 'stroke="#ffffff" stroke-width="1"') + '</svg>'), w: 10, h: 10 });
              if (!won && !run) { q = at(geo(), dm[0] / 2, dm[1] / 2, dm[2], dm[2] - 1); if (goal < 0.3 && !hold) f += D.text(q[0] + 6.600, Math.max(29, q[1] - 2.600) + 1.300, 'pull apart', 3.900, '#0b7a36', 'start', '#fff3e0'); }
            }
            if (run) grips.forEach(function (sp) { sp.el.style.opacity = X.won() ? 0 : ''; }); top.set(f); hang();
          },
          point: function () {
            if (run || hold) return null; var q; if (r.build) { if (fits() || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; q = grip(dm, X.teach >= 2 ? Math.max(0, next()) : 0); return [q[0] + 1, q[1] + 3]; }
            if (X.teach >= 1 && !seen && goal < 0.5) return [grips[1].x + 1, grips[1].y + 3]; if (X.teach < 2 || d.n === r.ans) return null; return [grips[0].x + 1, grips[0].y + 3];
          },
          miss: function () {
            var N = vol(dm), n = r.build ? r.room : d.n, over = n - N, low = r.build && r.tall != null && dm[2] !== r.tall, t = dm.join(' × ');
            if (!n || !N) return; swim(function () { sound('no'); if (!r.build && over < 0) apart(1); X.draw(); });
            X.say(over > 0 ? (X.solo ? 'Oh no! Somebody has no cube.' : r.build ? t + ' is only ' + N + '. ' + count(over, G) + (over === 1 ? ' has' : ' have') + ' no home!' : count(over, G) + (over === 1 ? ' has' : ' have') + ' no cube!')
              : over < 0 ? (X.solo ? 'Hello? Some cubes stay empty.' : r.build ? t + ' is ' + N + '. So many empty cubes!' : 'Hello? ' + -over + (over === -1 ? ' cube is' : ' cubes are') + ' empty in the back!') : low ? 'They all fit! But it has to be ' + r.tall + ' tall.' : '');
            X.later(7000, function () { run = null; backHome(); X.say(X.askFor()); });
          },
          win: function () {
            var N = vol(dm), t = dm.join(' × '); X.say(t + ' = ' + N + '! Everybody has a cube.');
            swim(function () { if (!r.build) apart(1); party = true; if (!X.demo) X.memo.tanks.push(dm.slice()); X.draw(); fx.boom(st, 'bubble', 50, r.build ? 74 : 56, { n: 34 }); fx.boom(st, 'confetti', 50, r.build ? 58 : 44, { n: 30 }); });
            if (!X.demo && X.index === X.total - 1) X.sk.after(2600, function () { fx.finale(X, ['#ffd23f', '#6cc8f2', '#ff8fb3', '#ffffff']); });
          }
        };
      }
    });
  });
})();
