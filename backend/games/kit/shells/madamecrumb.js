/* Sidekick game shell: madamecrumb. Madame Crumb: a fortune teller who does it all with samples (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   She looks into her cake dome and tells what the whole tray or the whole cafe is like. Her secret: she only ever asked a few, and she picked them well.
     kind: 'tray'   a tray of things that can be used only once. Crack a few from every row with a fingertip, and the dome says what the whole tray must be like. Then the guests are served.
                    The slip, made by the shell: test every single one (the rolling pin does a row at a time). Then the dome is exactly right, and there is nothing left to serve.
     kind: 'drum'   a raffle drum draws with its eyes closed. Rub a ticket onto every head it should be able to pick, also the ones asleep on the other side of a curtain. Then it draws.
                    The slip, made by the shell: only the ones who stand nearest get a ticket. A blind draw from them still lets nobody else in.
   Round keys, tray:  thing: 'cookie' (some are empty), 'popper' (some are duds), 'egg' (some have two yolks); rows: ['5 pm', '6 pm', ...] (4 or 5), cols (8 to 10), odd: [3, 3, 3, 3, 3] (how many in each row
                      are empty), guests (how many must be left whole; rows times cols minus guests is from 12 to 16). At least 10 have to be tested, and every row must have its say.
   Round keys, tell:  kind: 'tell'   somebody asked a few at random, the crowd is behind a curtain. of: 800, asked: 80, hit: 48 (48 of the 80 said yes: a whole number of tenths, or of twentieths), real: 492 (what comes out when
                      the curtain opens, at most a twentieth away from the guess), who: 'students', yes: 'like the new bell'. Pull the light over the crowd: about how many of all 800? Within a twentieth is near enough.
                      The slip: the sign "Nobody can know", because not every single one was asked. This kind holds ordinary homework numbers (of: 100 to 10,000).
   Round keys, drum:  pick: ['🍲', '🍰'], want: ['soup', 'cake'], draw (4 to 8 balls), for: 'cooks' (the question is only for the cooks: then only they get tickets),
                      zones: [{ name: 'Door', who: 'gggggg', first: 5, shut: true, extra: 2 }, ...] 3 or 4 of them, at most 8 heads each. who: g is a guest, c is a cook. first: how many want the first dish.
                      shut: a curtain hides them. extra: that head (0 is the first) holds 3 tickets at the start. The first zone is the one that is nearest: the slip takes only that one.
   Both: teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), charms (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RED = '#d6432b', SEA = '#1f7a8c', INK = '#2b1d16', GOLD = '#f2b33d';
  K.look('madamecrumb', { sound: 'pluck|-2', fx: 'chomp', sleek: { bg: ['#ffe9d2', '#ffd2ad'], acc: RED, acc2: SEA, light: true, pattern: 'none', crew: { style: 'scarf', gear: 'none', skin: '#8d5a3b', hair: '#1d1a22', top: SEA } }, art: function (p) {
    var t = p.top, H = p.T, i, s = '', w = P.grad(['#ffe9d2', '#ffdcbd']), f = P.grad(['#c9774a', '#a4562f']); s += w.def + f.def + D.rect(0, 0, 100, H, w.url);
    for (i = 0; i < 14; i++) s += D.rect(i * 7.4, 0, 3.7, t + 73, '#ffcfa6', 0, 'opacity=".35"'); s += D.rect(0, t + 72, 100, 1.6, '#b5623a') + D.rect(0, t + 73.6, 100, H, f.url); for (i = 0; i < 9; i++) s += D.line(0, t + 77 + i * 6, 100, t + 77 + i * 6, '#8f4826', 0.35, 'opacity=".5"');
    // paper lamps on a string
    s += D.path('M0 3Q25 13 50 7T100 4', 'none', 'stroke="#8f4826" stroke-width=".5"'); [[12, 8.4, '#e4572e'], [33, 10.4, '#f2b33d'], [58, 6.6, '#1f7a8c'], [84, 4.4, '#e4572e']].forEach(function (q) { s += P.glow(q[0], q[1] + 4, 9, '#fff1c4', 0.9) + D.oval(q[0], q[1] + 4, 3.6, 3.2, q[2]) + D.path('M' + (q[0] - 3.4) + ' ' + (q[1] + 3) + 'q3.400 1 6.800 0M' + (q[0] - 3.4) + ' ' + (q[1] + 5) + 'q3.400 1 6.800 0', 'none', 'stroke="#ffffff" stroke-width=".3" opacity=".6"') + D.rect(q[0] - 1.3, q[1] + 0.4, 2.6, 0.9, INK, 0.3); }); return s;
  } });

  /* ---- numbers and words */
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, sum = function (a) { return a.reduce(function (p, q) { return p + q; }, 0); };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  /* ---- people. A head is about 8 tall, 0, 0 is its middle. mood: calm, glad, grump, nap */
  var SKIN = ['#f0c3a0', '#8d5a3b', '#c68a5e', '#5e3a26', '#e2ab82', '#f7d9c0'], HAIR = ['#3b2419', '#1d1a22', '#b5612c', '#26202e', '#d9a441', '#8a8f9c'], COAT = ['#1f7a8c', '#7a5cc0', '#e4572e', '#3aa17e', '#c2477f', '#4a6fb5', '#b98a1f'];
  var head = function (n, mood, hat) {
    var sk = SKIN[n * 5 % 6], hr = HAIR[(n * 7 + 1) % 6], c = COAT[n * 3 % 7], cut = n % 4, d = '#17090f', s = '';
    if (cut === 1) s += D.oval(0, 0.5, 3.700, 4.200, hr); if (cut === 2) s += D.circ(-2.6, -2.4, 1.700, hr) + D.circ(2.6, -2.4, 1.700, hr) + D.circ(0, -3.5, 1.900, hr); if (cut === 3) s += D.circ(0, -4.300, 1.300, hr);
    s += D.path('M-3.900 6.800q0 -3.400 3.900 -3.400t3.900 3.400z', hat === 'chef' ? '#ffffff' : c, hat === 'chef' ? 'stroke="#d8c8b4" stroke-width=".3"' : '') + D.oval(0, 0, 2.800, 3.200, sk) + D.path('M-2.900 -.6q-.2 -3 2.900 -3t2.900 3q-1.300 -1.500 -2.900 -1.500t-2.900 1.500z', hr);
    s += [-1, 1].map(function (q) { return mood === 'nap' || mood === 'glad' ? D.path('M' + (q * 1.1 - 0.55) + ' ' + (mood === 'nap' ? 0.2 : 0.4) + 'q.55 ' + (mood === 'nap' ? 0.5 : -0.7) + ' 1.100 0', 'none', 'stroke="' + d + '" stroke-width=".35"') : D.circ(q * 1.1, 0.2, 0.4, d) + (mood === 'grump' ? D.line(q * 1.7, -0.9, q * 0.5, -0.4, d, 0.35) : ''); }).join('');
    s += mood === 'glad' ? D.path('M-1.200 1.200q1.200 1.700 2.400 0z', '#7a1230') : mood === 'grump' ? D.path('M-1 2q1 -1 2 0', 'none', 'stroke="#7a2f2a" stroke-width=".4"') : D.path('M-.7 1.600q.7 .4 1.400 0', 'none', 'stroke="#7a2f2a" stroke-width=".35"');
    if (hat === 'chef') s += D.circ(-1.7, -5, 1.6, '#ffffff', 'stroke="#d8c8b4" stroke-width=".25"') + D.circ(1.7, -5, 1.6, '#ffffff', 'stroke="#d8c8b4" stroke-width=".25"') + D.circ(0, -5.7, 1.8, '#ffffff', 'stroke="#d8c8b4" stroke-width=".25"') + D.rect(-2.5, -4.6, 5, 2, '#ffffff', 0.3, 'stroke="#d8c8b4" stroke-width=".25"');
    if (hat === 'night') s += D.path('M-3 -2q0 -3 3.200 -3.400q3.600 0 4.600 3.200q-2.200 -1.200 -3.400 -.2q-2 -.6 -4.400 .4z', '#7fa8e8') + D.circ(4.800, -1.800, 0.9, '#ffffff'); return s;
  };
  // Madame Crumb. 0, 0 is where her table begins. eyes: 0 shut (she sees), 1 open, 2 wide
  var madame = function (eyes) {
    var s = D.circ(0, -17.500, 3.600, '#b9bec9') + D.line(-4.600, -20.500, 4.200, -15.600, '#a4632f', 0.9) + D.oval(4.800, -15.300, 1.300, 0.9, '#a4632f') + D.oval(0, -10.500, 6.400, 6.800, '#b9bec9') + D.path('M-10 0q0 -6.200 10 -6.200t10 6.200z', '#7a2f5c') + D.path('M-8.600 0q1.600 -5.200 8.600 -5.200t8.600 5.200M-5.500 0q1.500 -3 5.500 -3t5.500 3', 'none', 'stroke="' + GOLD + '" stroke-width=".6" stroke-dasharray=".4 1"');
    s += D.oval(0, -9.800, 4.800, 5.200, '#c68a5e') + D.path('M-5 -10.500q.2 -5.600 5 -5.600t5 5.600q-2.300 -2.800 -5 -2.800t-5 2.800z', '#b9bec9') + [-1, 1].map(function (q) { return D.circ(q * 2.3, -9.800, 2.2, '#ffffff', 'stroke="' + RED + '" stroke-width=".7"') + (eyes ? D.circ(q * 2.3, -9.800, eyes > 1 ? 1.1 : 0.7, '#17090f') + D.circ(q * 2.3 + 0.3, -10.100, 0.25, '#ffffff') : D.path('M' + (q * 2.3 - 1.2) + ' -9.700q1.200 1 2.400 0', 'none', 'stroke="#17090f" stroke-width=".5"')) + D.path('M' + (q * 5.4 - 1.1) + ' -6.800a1.200 1.200 0 1 0 2.200 0q-1.100 -.7 -2.200 0', '#e0a04a', 'stroke="#9a6420" stroke-width=".2"'); }).join('') + D.line(-0.2, -9.9, 0.2, -9.9, RED, 0.7);
    return s + (eyes > 1 ? D.oval(0, -6.300, 1, 1.100, '#7a1230') : D.path('M-1.300 -6.500q1.300 1 2.600 0', 'none', 'stroke="#7a2f2a" stroke-width=".5"')) + [[-7, -1], [3, -2], [6.500, -0.6], [-2, -0.8]].map(function (q) { return D.circ(q[0], q[1], 0.35, '#f7d9a0'); }).join('');
  };
  // her crystal ball is a cake dome. Whatever she tells stands in it
  var dome = function (x, y, w, h, big, small, hot) { return D.rect(x - w / 2 - 2, y - 1, w + 4, 2.200, '#c9774a', 1.100) + D.path('M' + (x - w / 2) + ' ' + (y - 1) + 'V' + (y - h + 9) + 'q0 -8 9 -8H' + (x + w / 2 - 9) + 'q9 0 9 8V' + (y - 1) + 'z', '#ffffff', 'opacity=".82" stroke="' + (hot || '#8cc3cf') + '" stroke-width=".9"') + D.circ(x, y - h - 0.2, 1.500, GOLD) + D.path('M' + (x - w / 2 + 2.4) + ' ' + (y - 4) + 'v' + (12 - h), 'none', 'stroke="#ffffff" stroke-width="1.200"') + K.txt(x, y - h * 0.53, big, 5.200, INK) + K.txt(x, y - h * 0.2, small, 3.700, '#6d4c3a'); };
  var warm = function (X, html, label) { X.play({ html: html(0), w: 62, h: 62, x: 50, y: 66, label: label, hand: [58, 76], onTap: function (n, sp) { sp.set({ html: html(n), w: 62, h: 62 }); sound('chop'); fx.boom(X.stage, 'dust', 50, 66, { n: 14, colors: ['#e0a04a', '#f7d9a0'] }); if (n > 2) fx.boom(X.stage, 'star', 50, 52, { n: 14 }); } }); };

  /* ================================================================ a tray of things that work only once */
  var TALE = ['You will soon open another cookie.', 'The answer is soup.', 'You are reading a cookie.', 'Tomorrow will be a day.', 'Somebody near you has crumbs.', 'Your left sock knows.', 'A pigeon believes in you.', 'Look up. No, higher.', 'Great things come in cookies.', 'You will be asked about this.', 'Help, I live in a bakery.', 'Beware of Tuesday. Or not.'];
  var THING = {
    cookie: { many: 'cookies', odd: 'empty', are: 'are empty', one: 'cookie', do: 'Crack', use: 'cracked', left: 'crumbs', pic: '🥠' }, popper: { many: 'poppers', odd: 'duds', are: 'are duds', one: 'popper', do: 'Pop', use: 'popped', left: 'paper bits', pic: '🎉' }, egg: { many: 'eggs', odd: 'doubles', are: 'have two yolks', one: 'egg', do: 'Crack', use: 'cracked', left: 'shells', pic: '🥚' }
  };
  var item = function (t, st, flat, tilt) {   // st: 0 whole, 1 plain, 2 the odd one. flat: the rolling pin was here
    if (t === 'cookie') {
      if (!st) return '<g transform="rotate(' + tilt + ')">' + D.path('M-3.400 .8q.2 -3.600 3.400 -3.600t3.400 3.600q-1.700 1.900 -3.400 -.6q-1.700 2.500 -3.400 .6z', '#e0a04a', 'stroke="#a86a22" stroke-width=".4"') + D.path('M-2 -1.300q1.700 -1.300 3.600 -.3', 'none', 'stroke="#ffd98e" stroke-width=".6"') + '</g>';
      return (flat ? [[-2.6, 1.6], [2.2, 1.9], [-0.6, -2.2], [2.9, -1.3], [-2.9, -1], [0.6, 2.4]].map(function (q) { return D.circ(q[0], q[1], 0.7, '#d9963f'); }).join('') : D.path('M-3.900 .8q0 -2.800 2.200 -3l-.3 1.300 .8 .9 -.7 1.500q-1.200 .4 -2 -.7z', '#d9963f') + D.path('M3.900 .8q0 -2.800 -2.200 -3l.5 1.200 -.9 1 .6 1.500q1.200 .4 2 -.7z', '#d9963f')) + (st === 1 ? D.rect(-2.300, -0.9, 4.600, 2, '#ffffff', 0.3, 'stroke="#1f7a8c" stroke-width=".35"') + D.line(-1.500, 0.1, 1.500, 0.1, '#1f7a8c', 0.35) : D.circ(0, 0.1, 1.700, '#ffffff', 'stroke="' + RED + '" stroke-width=".6"') + D.line(-1, 1.1, 1, -0.9, RED, 0.6));
    }
    if (t === 'popper') {
      if (!st) return '<g transform="rotate(' + tilt + ')">' + D.poly([[-1.9, -2.6], [1.9, -2.6], [0.5, 2.700], [-0.5, 2.700]], '#7a5cc0') + D.oval(0, -2.600, 1.900, 0.8, '#ffd257') + D.line(0, 2.700, 0.6, 3.700, INK, 0.3) + D.line(-1.300, -0.6, 1.100, -1.500, '#ffffff', 0.5) + '</g>';
      return (flat ? D.poly([[-2.8, 1.2], [2.8, 0.7], [2.2, 2.4], [-2.4, 2.6]], '#a994d8') : D.poly([[-1.5, 0.6], [1.5, 0.6], [0.4, 3.500], [-0.4, 3.500]], '#a994d8')) + (st === 1 ? [[-2.4, -1.4, RED], [0, -2.700, GOLD], [2.4, -1.4, SEA], [-1.1, -0.3, '#3aa17e'], [1.2, -0.4, '#c2477f']].map(function (q) { return D.circ(q[0], q[1], 0.75, q[2]); }).join('') : D.circ(0, -1.300, 1.700, '#ffffff', 'stroke="' + RED + '" stroke-width=".6"') + D.line(-1, -0.300, 1, -2.300, RED, 0.6));
    }
    if (!st) return '<g transform="rotate(' + tilt + ')">' + D.oval(0, 0.2, 2.500, 3.100, '#fff8ee', 'stroke="#cdb497" stroke-width=".4"') + D.oval(-0.8, -1, 0.6, 1, '#ffffff') + '</g>';
    return D.path('M-3.500 .4q.3 -2.700 2.600 -2.400q1.800 -1.200 3 .3q2 .2 1.500 2.200q.2 2 -2 1.900q-1.600 1 -2.800 0q-2.200 .1 -2.300 -2z', '#ffffff', 'stroke="#dcc7ab" stroke-width=".35"') + (st === 1 ? D.circ(0, 0.2, flat ? 1.500 : 1.300, '#ffb52e') : D.circ(-1.2, 0.2, 1.150, '#ff8a1e') + D.circ(1.3, 0.2, 1.150, '#ff8a1e') + D.circ(0, 0.2, 2.900, 'none', 'stroke="' + RED + '" stroke-width=".5"'));
  };
  var LO = 10, cell = function (r, i, j) { return [15.500 + (j + 0.5) * (81 / r.cols), r.y0 + (i + 0.5) * 9.200]; };
  // what the k-th one tested in a row is. The totals of the rows are fixed. Any fair spread of picks comes out close to the whole tray, and a row emptied to the end always has its own number
  var fate = function (r, i, k) { var f = function (n) { return Math.floor(n * r.odd[i] / r.cols + r.ph[i] + 1e-9); }; return f(k + 1) > f(k) ? 2 : 1; };
  var seen = function (r, d) { var n = r.rows.map(function () { return 0; }), odd = 0, map = {}; d.list.forEach(function (v) { var i = Math.floor(v / 100), t = fate(r, i, n[i]); n[i] += 1; map[v] = t; if (t === 2) odd += 1; }); return { n: n, all: d.list.length, odd: odd, map: map, guess: d.list.length ? Math.round(odd / d.list.length * r.N) : 0 }; };
  var TRAY = {
    height: 122, action: 'Serve!',
    read: function (o, no) {
      var r = { thing: o.thing, rows: o.rows, cols: o.cols, odd: o.odd, guests: o.guests }, c = 0.5; if (!THING[o.thing]) no('needs `thing`: cookie, popper or egg'); if (!Array.isArray(o.rows) || o.rows.length < 4 || o.rows.length > 5) no('needs `rows`: 4 or 5 short names'); if (!int(o.cols, 8, 10)) no('needs `cols` from 8 to 10');
      if (!Array.isArray(o.odd) || o.odd.length !== o.rows.length || o.odd.some(function (v) { return !int(v, 0, o.cols); })) no('needs `odd`: one number for each row'); r.N = o.cols * o.rows.length; r.max = r.N - o.guests; if (!int(o.guests, 10, r.N) || r.max < 12 || r.max > 16) no('needs `guests` so that 12 to 16 can be tested, not ' + r.max);
      r.t = THING[o.thing]; r.total = sum(o.odd); r.y0 = 47 + (5 - o.rows.length) * 4.600; r.take = o.rows.map(function (v, i) { return Math.floor(LO / o.rows.length) + (i < LO % o.rows.length ? 1 : 0); });
      r.ph = o.odd.map(function (v, i) { var p = c % 1; c += r.take[i] * v / o.cols; return p; }); return r;
    },
    like: function () { return 'tray'; }, data: function () { return { list: [], tool: 'tip', flat: [] }; },
    say: function (r) { return 'Test at least ' + LO + ' ' + r.t.many + '. What is ' + r.t.use + ' cannot be served.'; },
    ask: function (r) { return 'How many of the ' + r.N + ' ' + r.t.many + ' ' + r.t.are + '? ' + r.guests + ' guests want a whole one.'; },
    win: function (r) { return 'A few from every row told her about all ' + r.N + ', and ' + r.guests + ' guests got a whole one.'; },
    why: function (r) { return 'Now you know every one, and nothing is left to serve. A few from every row tell almost the same.'; },
    tell: function (r, d) {
      if (TRAY.trap(r, d)) return null; var s = seen(r, d), none = s.n.indexOf(0), hi = Math.max.apply(null, s.n), left = r.N - s.all;
      if (left < r.guests) return s.all + ' are ' + r.t.use + '. That leaves ' + left + ' whole ones for ' + r.guests + ' guests.'; if (s.all < LO) return s.all + ' ' + (s.all === 1 ? r.t.one + ' is' : r.t.many + ' are') + ' too few to speak for ' + r.N + '. Test at least ' + LO + '.';
      if (none >= 0) return 'Nobody asked the ' + r.rows[none] + ' row. It could be very different from the others.'; return 'The ' + r.rows[s.n.indexOf(hi)] + ' row has ' + hi + ' of your ' + s.all + ' tests. Let every row have about the same say.';
    },
    how: function (r) { return ['Tap one to test it. The dome tells what all ' + r.N + ' must be like.', { at: r.take[0], say: 'Take a few from every row, and keep enough for the guests.' }]; },
    lesson: function (r) { return ['Testing all ' + r.N + ' would leave nothing for ' + r.guests + ' guests.', { at: 2, say: 'So take a few from every row. Then each row has its say.' }, { at: LO - 2, say: 'From ' + LO + ' tests she can tell about all ' + r.N + '.' }]; },
    steps: function (r, slip) { if (slip) return [{ tap: 'pin' }].concat(r.rows.map(function (v, i) { return { tap: 'row' + i }; })); return r.take.map(function (n, i) { return { tap: 'row' + i, times: n }; }); },
    check: function (r, d) { var s = seen(r, d), lo = Math.min.apply(null, s.n), hi = Math.max.apply(null, s.n); return s.all >= LO && s.all <= r.max && lo >= 1 && hi - lo <= 3; },
    trap: function (r, d) { return d.list.length >= r.N * 0.8; }, ready: function (r, d) { return d.list.length > 0; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 86, 3), show = null, stop = null, talk = 0, tools = {};
      var paint = function () {
        var s = '', i, j, q = seen(r, d), left = r.N - q.all, k = show ? show.k : 0, end = show && k >= 1, short = left < r.guests, frac = q.all ? q.odd + ' of ' + q.all + ' ' + r.t.odd : 'nothing tested yet';
        s += P.at(13, 45, 1, madame(!show && !q.all ? 1 : show && !X.won() ? 2 : 0)) + D.rect(1, 44.600, 24, 1.800, '#a4562f', 0.7);
        s += dome(62, 45, 66, 18.500, !q.all ? '. . .' : (left ? 'about ' : 'exactly ') + q.guess + ' of ' + r.N, end ? 'really: ' + r.total + ' of ' + r.N : frac, end ? RED : null);
        for (i = 0; i < Math.min(5, X.memo.wins || 0); i++) s += D.pic(X.pick(), [35, 89, 35, 89, 41][i], [40, 40, 34.500, 34.500, 40.500][i], 4.600);
        // the tray
        s += D.rect(13.500, r.y0 - 0.400, 84.800, r.rows.length * 9.200 + 2, '#7a3f22', 2) + D.rect(13.500, r.y0 - 1.200, 84.800, r.rows.length * 9.200 + 2, '#f4c793', 2, 'stroke="#a4562f" stroke-width=".8"');
        for (i = 0; i < r.rows.length; i++) {
          var y = cell(r, i, 0)[1], need = X.help && !show && (q.n[i] === 0); if (i % 2) s += D.rect(14.300, y - 4.600, 83.200, 9.200, '#eab77d', 0, 'opacity=".55"');
          s += D.rect(1, y - 3.500, 11.500, 7, need ? GOLD : '#fff7ec', 1.600, 'stroke="#a4562f" stroke-width=".5"' + (need ? ' class="k-glow"' : '')) + K.txt(6.750, y + 1.200, r.rows[i], 3.300, INK);
          var gone = 0, k2 = q.n[i]; for (j = 0; j < r.cols; j++) { var c = cell(r, i, j), v = i * 100 + j, t = q.map[v] || 0; if (!t && end) { t = fate(r, i, k2); k2 += 1; s += (t === 2 ? D.rect(c[0] - 3.700, c[1] - 4, 7.400, 8, RED, 1.400, 'opacity=".28"') : '') + P.at(c[0], c[1], 1, item(r.thing, 0, false, (v * 37 % 50) - 25)); continue; } s += P.at(c[0], c[1], 1, item(r.thing, t, d.flat.indexOf(i) >= 0, (v * 37 % 50) - 25)); }
        }
        // the guests with their plates, one head stands for a few of them
        var y9 = 101.300; s += D.rect(1, 96, 21, 11.500, short ? '#ffd9cc' : '#fff7ec', 1.800, 'stroke="' + (short ? RED : '#a4562f') + '" stroke-width=".6"') + K.txt(11.500, 101.300, r.guests + ' guests', 3.700, INK) + K.txt(11.500, 105.500, left + ' whole', 3.500, short ? RED : '#1b7a4a');
        for (i = 0; i < 10; i++) { var x = 27.500 + i * 7.600, okd = i < Math.min(1, left / r.guests) * 10; s += P.at(x, y9, 0.82, head(i + 2, show && k > 0.5 ? (okd ? 'glad' : 'grump') : 'calm')); if (show && k > 0.5) s += D.oval(x, 108, 3.300, 0.9, '#ffffff', 'stroke="#c9b49c" stroke-width=".3"') + (okd ? P.at(x, 106.300, 0.72, item(r.thing, 0, false, 0)) : [[-1.6, 0], [0.4, -0.5], [1.7, 0.1]].map(function (g) { return D.circ(x + g[0], 107.700 + g[1], 0.5, '#b8762f'); }).join('')); }
        V.set(s); [['tip', '👆 Fingertip'], ['pin', 'Rolling pin']].forEach(function (g) { if (tools[g[0]]) tools[g[0]].set({ html: K.tile(g[1], d.tool === g[0], 4), w: 32, h: 12 }); });
      };
      var home = function () { if (stop) stop(); stop = null; show = null; };
      var open = function (i, j) {   // one with a fingertip, or the whole row with the pin
        home(); var free = [], a; for (a = 0; a < r.cols; a++) if (d.list.indexOf(i * 100 + a) < 0) free.push(a); if (!free.length) { sound('no'); return; } d.moved = true;
        if (d.tool === 'pin') { free.forEach(function (a) { d.list.push(i * 100 + a); }); d.flat.push(i); sound('chomp'); sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'dust', 55, cell(r, i, 0)[1], { n: 30, size: 1.2, colors: ['#e0a04a', '#f7d9a0', '#c98a3a'] }); X.say(['CRUNCH. That was the whole ' + r.rows[i] + ' row.', 'Crunch. Very thorough.', 'The rolling pin has no feelings.'][talk++ % 3]); return; }
        if (j == null || free.indexOf(j) < 0) j = free[(free.length * 7 + i * 3) % free.length]; var v = i * 100 + j, c = cell(r, i, j); d.list.push(v); var t = seen(r, d).map[v]; sound(t === 2 ? 'tick' : 'pop'); sound('chop'); fx.boom(st, t === 1 && r.thing === 'popper' ? 'confetti' : 'dust', c[0], c[1], { n: 9, size: 0.7 }); if (t === 2) fx.note(st, c[0], c[1] - 4, { cookie: 'empty!', popper: 'pff.', egg: 'two!' }[r.thing], RED);
        if (r.thing === 'cookie') X.say(t === 2 ? 'Nothing in it. How honest.' : '“' + TALE[(d.list.length * 5 + X.index * 3) % TALE.length] + '”');
      };
      [['tip', '👆 Fingertip', 19], ['pin', 'Rolling pin', 53]].forEach(function (g) { tools[g[0]] = X.key(g[0], g[1], g[2], 32, false, g[0] === 'tip' ? 'Test one at a time' : 'Test a whole row at once', function () { d.tool = g[0]; sound('pop'); }, 4, 115); });
      X.key('fresh', 'New tray', 85, 26, false, 'Start again with a new tray', function () { home(); if (!d.list.length) { sound('no'); return; } d.list = []; d.flat = []; sound('ding'); X.say('A new tray, just like the last one.'); }, 4, 115);
      r.rows.forEach(function (v, i) { K.hot(X, 'row' + i, 6.750, cell(r, i, 0)[1], 11.500, 9.600, 'Test one from the ' + v + ' row', function () { open(i); }, 9); });
      K.touch(st, { x: 13.500, y: r.y0 - 0.500, w: 85, h: r.rows.length * 9.200 + 1, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { var i = Math.floor((y - r.y0) / 9.200), j = Math.floor((x - 15.500) / (81 / r.cols)); if (i < 0 || i >= r.rows.length || j < 0 || j >= r.cols) return null; if (d.tool === 'tip' && d.list.indexOf(i * 100 + j) >= 0) return null; X.wave += 1; open(i, j); X.draw(); st.changed(); } });
      warm(X, function (n) { return '<svg viewBox="-9 -9 18 18" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 5.500, 7, 1.500, '#ffffff', 'stroke="#c9b49c" stroke-width=".3"') + (n < 3 ? '<g transform="scale(1.7)">' + item(r.thing, 0, false, n * 9) + '</g>' : '<g transform="scale(1.7)">' + item(r.thing, 1, false, 0) + '</g>') + (n && n < 3 ? D.path('M-1 -4l1.300 2.400 -1.600 1.800' + (n > 1 ? ' 1.500 2' : ''), 'none', 'stroke="#7a4a12" stroke-width=".6"') : '') + '</svg>'; }, 'The first ' + r.t.one);
      var serve = function (good) { home(); show = { k: 0 }; sound('ding'); var q = seen(r, d), left = r.N - q.all, n = Math.min(8, Math.round(left / r.guests * 8)), i; for (i = 0; i < n; i++) (function (i) { X.sk.after(80 + i * 90, function () { if (show) fx.fly(st, '', [20 + i * 9, r.y0 + 30], [28 + i * 9, 106], { html: '<svg viewBox="-5 -5 10 10" style="width:100%">' + item(r.thing, 0, false, 0) + '</svg>', size: 8, high: 16, ms: 480 }); }); })(i);
        stop = tween(X, 1700, function (k) { show.k = k; paint(); }, function () { paint(); if (good) { X.say('She said about ' + q.guess + '. It was ' + r.total + (Math.abs(q.guess - r.total) <= r.N / 10 ? '. Spooky.' : '. More tests would get her closer.')); sound('yes'); } else { sound('no'); X.say(left < 1 ? 'She knows everything now. The guests get ' + r.t.left + '.' : left < r.guests ? 'Somebody has to lick the plate.' : 'She said about ' + q.guess + '. It was ' + r.total + '.'); } }); };
      return {
        draw: paint,
        point: function () { var q = seen(r, d), i; if (!X.help) return X.teach && !q.all ? [cell(r, 2, 4)[0] + 3, cell(r, 2, 4)[1] + 6] : null; if (r.N - q.all < r.guests) return [88, 120]; i = q.n.indexOf(Math.min.apply(null, q.n)); return q.all < LO || !q.n[i] ? [10, cell(r, i, 0)[1] + 5] : Math.max.apply(null, q.n) - q.n[i] > 3 && q.all >= r.max ? [88, 120] : null; },
        miss: function () { serve(false); X.later(9000, home); },
        win: function () { X.say('The guests are served.'); serve(true); X.sk.after(1700, function () { fx.boom(st, 'spark', 62, 36, { n: 30, colors: [GOLD, RED, SEA] }); charm(X, 62, 40); if (X.solo) fx.finale(X, [GOLD, RED, SEA, '#ffffff']); }); },
        begin: function () { X.draw(); }
      };
    }
  };
  function charm(X, x, y) { var i; for (i = 0; i < 6; i++) (function (i) { X.sk.after(i * 110, function () { fx.fly(X.stage, X.pick(), [10 + i * 16, 122], [x + (i * 37 % 40) - 20, y + i % 3 * 5], { size: 8, high: 26, ms: 620, spin: 300 }); }); })(i); }

  /* ================================================================ a drum that draws with its eyes closed */
  var ZC = ['#e4572e', '#1f7a8c', '#7a5cc0', '#c98a12'], BOX = [[2, 26], [51, 26], [2, 51.500], [51, 51.500]], BW = 47, BH = 24, DX = 50, DY = 94;
  var seat = function (z, i) { var b = BOX[z]; return [b[0] + 7 + (i % 4) * 11, b[1] + 9.700 + Math.floor(i / 4) * 9.600]; };
  var DRUM = {
    height: 119, action: 'Draw!',
    read: function (o, no) {
      var r = { pick: o.pick, want: o.want, draw: o.draw, cooks: o.for === 'cooks', zones: [], who: [] }; if (!Array.isArray(o.pick) || o.pick.length !== 2 || !Array.isArray(o.want) || o.want.length !== 2) no('needs `pick` and `want`: two of each'); if (!int(o.draw, 4, 8)) no('needs `draw` from 4 to 8'); if (o.for && !r.cooks) no("knows only for: 'cooks'"); if (!Array.isArray(o.zones) || o.zones.length < 3 || o.zones.length > 4) no('needs 3 or 4 `zones`');
      o.zones.forEach(function (z, k) { if (!z.name || !/^[gc]{2,8}$/.test(z.who || '')) no('zone ' + (k + 1) + ' needs `name` and `who`, like gggc'); if (!int(z.first, 0, z.who.length)) no('zone ' + (k + 1) + ' needs `first`'); r.zones.push({ name: z.name, n: z.who.length, shut: !!z.shut }); z.who.split('').forEach(function (w, i) { var a = z.first / z.who.length; r.who.push({ z: k, i: i, at: seat(k, i), cook: w === 'c', want: Math.floor((i + 1) * a + 1e-9) > Math.floor(i * a + 1e-9) ? 0 : 1, start: z.extra === i ? 3 : 0, id: r.who.length }); }); });
      r.pop = r.who.filter(function (w) { return !r.cooks || w.cook; }); r.like = [0, 1].map(function (v) { return r.pop.filter(function (w) { return w.want === v; }).length; }); if (r.like[0] === r.like[1]) no('is a tie. Change `first`'); r.best = r.like[0] > r.like[1] ? 0 : 1; if (r.pop.length < o.draw + 2) no('has too few people for that draw'); r.near = r.zones[0].name; return r;
    },
    like: function (r) { return 'drum'; }, data: function (r) { return { t: r.who.map(function (w) { return w.start; }), shut: r.zones.map(function (z) { return z.shut; }) }; },
    say: function (r) { return 'Rub a ticket onto a head to put it in the drum. The drum draws ' + r.draw + ' with its eyes closed.'; },
    ask: function (r) { return 'Who gets a ticket?'; },
    win: function (r) { return 'Everyone the question is about had one ticket, so everyone had the same chance. That is random.'; },
    why: function (r) { return 'The drum did not look. But only the ' + r.near + ' crowd had tickets, so nobody else could be picked.'; },
    tell: function (r, d) {
      if (DRUM.trap(r, d)) return null; var i, w; for (i = 0; i < r.who.length; i++) if (d.t[i] > 1) return 'Somebody in the ' + r.zones[r.who[i].z].name + ' crowd holds ' + d.t[i] + ' tickets. That is ' + d.t[i] + ' chances. One each is fair.';
      if (r.cooks && r.who.some(function (w) { return !w.cook && d.t[w.id]; })) return 'The question is for the cooks. Why do guests have tickets?';
      w = r.pop.filter(function (w) { return !d.t[w.id]; }); if (!w.length) return null; var z = r.zones[w[0].z], hid = d.shut[w[0].z]; return hid ? 'There are feet under that curtain. Those people have no chance yet.' : (w.length === 1 ? '1 person has' : w.length + ' people have') + ' no ticket and no chance. Look at ' + z.name + '.';
    },
    how: function (r) { return ['Rub over a head, and it gets a ticket in the drum.', { at: 3, say: 'Only somebody with a ticket can be drawn. So who should have a chance?' }]; },
    lesson: function (r) { return ['Random means that everyone has the same chance.', { at: r.zones[0].n, say: 'No ticket, no chance. So look in every corner of the cafe.' }, { at: r.pop.length - 1, say: 'Now all ' + r.pop.length + (r.cooks ? ' cooks' : '') + ' can be drawn. It is not only the nearest ones.' }]; },
    // a cheater gives the tickets back first, then gets one like everybody
    steps: function (r, slip) {
      var out = []; r.zones.forEach(function (z, k) { if (slip && k) return; var mine = r.who.filter(function (w) { return w.z === k; }), n = mine.length; if (z.shut) out.push({ tap: 'curtain' + k }); if (!slip && r.cooks) { mine.forEach(function (w) { if (w.cook) out.push({ tap: 'p' + w.id }); }); return; } mine.forEach(function (w) { if (w.start) out.push({ tap: 'p' + w.id, times: 2 }); else out.push({ tap: 'p' + w.id }); }); });
      if (slip) r.who.forEach(function (w) { if (w.z && w.start) out.push({ tap: 'p' + w.id }); }); return out;
    },
    check: function (r, d) { return r.who.every(function (w) { return d.t[w.id] === (!r.cooks || w.cook ? 1 : 0); }); },
    trap: function (r, d) { return d.t.some(function (v) { return v; }) && r.who.every(function (w) { return !w.z ? d.t[w.id] <= 1 : !d.t[w.id]; }) && sum(d.t) >= Math.min(3, r.zones[0].n); },
    ready: function (r, d) { return sum(d.t) >= 1 && d.moved; },
    // the draw: evenly spread through the tickets, so a fair drum always comes out like the cafe
    drawn: function (r, d) { var pool = [], out = [], n, i, v; r.who.forEach(function (w) { for (var a = 0; a < d.t[w.id]; a++) pool.push(w.id); }); n = Math.min(r.draw, pool.length); for (i = 0; i < n; i++) { v = pool[Math.floor((i + 0.5) * pool.length / n)]; if (out.indexOf(v) < 0) out.push(v); } return out; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), show = null, stop = null, buns = {}, joke = 0;
      var paint = function () {
        var s = '', i, j, k = show ? show.k : 0, n = sum(d.t), out = show ? show.out.slice(0, Math.floor(show.n)) : [], tally = [0, 1].map(function (v) { return out.filter(function (id) { return r.who[id].want === v; }).length; }), end = show && show.end;
        r.zones.forEach(function (z, q) {
          var b = BOX[q], c = ZC[q]; if (r.zones.length === 3 && q === 2) b = BOX[2]; s += D.rect(b[0], b[1], BW, BH, '#fff7ec', 2, 'stroke="' + c + '" stroke-width=".8"') + D.path('M' + b[0] + ' ' + (b[1] + 4.6) + 'v-2.600q0 -2 2 -2h' + (BW - 4) + 'q2 0 2 2v2.600z', c) + K.txt(b[0] + 3, b[1] + 3.500, z.name, 3.300, '#ffffff', 'start');
        });
        r.who.forEach(function (w) {
          if (d.shut[w.z] && !end) return; var p = w.at, t = d.t[w.id], got = out.indexOf(w.id) >= 0, mood = end ? (w.want === show.best ? 'glad' : 'grump') : r.zones[w.z].shut && !t ? 'nap' : 'calm';
          s += (got ? P.glow(p[0], p[1], 6.500, GOLD, 0.9) : '') + '<g ' + (got && !end ? 'class="k-bob"' : '') + '>' + P.at(p[0] - 0.8, p[1], 0.78, head(w.id * 3 + X.index * 5, mood, w.cook ? 'chef' : r.zones[w.z].shut ? 'night' : '')) + '</g>';
          for (j = 0; j < t; j++) s += '<g transform="translate(' + (p[0] + 3.7 + j * 0.9) + ' ' + (p[1] - 1.4 - j * 1.1) + ') rotate(' + (-12 + j * 14) + ')">' + D.rect(-1.700, -1.300, 3.400, 2.600, GOLD, 0.5, 'stroke="#8a5a08" stroke-width=".35"') + D.line(-0.8, -0.3, 0.8, -0.3, '#8a5a08', 0.3) + D.line(-0.8, 0.5, 0.8, 0.5, '#8a5a08', 0.3) + '</g>';
          if (got || end) s += D.circ(p[0] + 3.800, p[1] - 3.300, 2.700, '#ffffff', 'stroke="' + (got ? '#8a5a08' : '#cbb79f') + '" stroke-width=".4"' + (got ? '' : ' opacity=".9"')) + D.pic(r.pick[w.want], p[0] + 3.800, p[1] - 3.300, 3.900);
        });
        // a curtain with feet under it
        r.zones.forEach(function (z, q) { if (!d.shut[q] || end) return; var b = BOX[q], a; for (a = 0; a < 6; a++) s += D.rect(b[0] + 0.6 + a * 7.65, b[1] + 4.6, 7.700, 15.500, a % 2 ? '#b23a4a' : '#c94a5a') ; s += D.line(b[0], b[1] + 4.900, b[0] + BW, b[1] + 4.900, GOLD, 0.8); for (a = 0; a < Math.min(5, z.n); a++) s += D.oval(b[0] + 6 + a * 8.6, b[1] + 21.800, 1.300, 1, '#7fa8e8') + D.oval(b[0] + 9 + a * 8.6, b[1] + 21.800, 1.300, 1, '#7fa8e8'); s += K.txt(b[0] + BW - 8, b[1] + 13, 'z z z', 4, '#ffd9d0'); if (X.help) s += D.rect(b[0], b[1], BW, BH, 'none', 2, 'class="k-glow" stroke="' + GOLD + '" stroke-width="1.200"'); });
        if (r.zones.length === 3) s += P.at(72, 76, 1.05, madame(show ? 0 : 1)); else s += P.at(12, 102, 0.86, madame(show ? 0 : 1));
        for (i = 0; i < Math.min(5, X.memo.wins || 0); i++) s += D.pic(X.pick(), 5 + i * 5.800, 111, 5);
        // the drum
        var spin = show && !end ? k * 720 : 0; s += D.path('M' + (DX - 15) + ' 109L' + DX + ' ' + DY + 'L' + (DX + 15) + ' 109', 'none', 'stroke="#7a3f22" stroke-width="2.400"') + D.circ(DX, DY, 14.300, '#ffffff', 'opacity=".75" stroke="' + GOLD + '" stroke-width="1.600"') + '<g transform="rotate(' + spin.toFixed(1) + ' ' + DX + ' ' + DY + ')">';
        j = 0; r.who.forEach(function (w) { for (i = 0; i < d.t[w.id]; i++) { var a = j * 2.399, q = Math.min(11.300, 2.100 * Math.sqrt(j + 0.6)); if (out.indexOf(w.id) < 0 || i) s += D.circ(DX + Math.cos(a) * q, DY + Math.sin(a) * q + (show ? 0 : 1), 1.850, ZC[w.z], 'stroke="#ffffff" stroke-width=".4"'); j += 1; } });
        for (i = 0; i < 4; i++) s += D.line(DX + Math.cos(i * 0.785) * 14.200, DY + Math.sin(i * 0.785) * 14.200, DX - Math.cos(i * 0.785) * 14.200, DY - Math.sin(i * 0.785) * 14.200, '#c9a27c', 0.35, 'opacity=".5"'); s += '</g>' + D.path('M' + (DX - 5) + ' ' + (DY - 1) + 'q2 1.600 4 0M' + (DX + 1) + ' ' + (DY - 1) + 'q2 1.600 4 0M' + (DX - 1.500) + ' ' + (DY + 3) + 'q1.500 1 3 0', 'none', 'stroke="' + INK + '" stroke-width=".7" opacity="' + (n > 14 ? 0.55 : 0.85) + '"');
        s += D.rect(DX - 10, 107.500, 20, 6, INK, 1.600) + K.txt(DX, 111.800, n + (n === 1 ? ' ticket' : ' tickets'), 3.600, '#ffe9c4');
        // what the drum says, and later what everybody would have said
        if (show) { var bx = 67, line = function (y, t, a, b) { var tot = a + b, w = 29; return K.txt(bx, y, t, 3.300, INK, 'start') + (tot ? D.rect(bx, y + 1.200, w, 4.600, SEA, 1) + D.rect(bx, y + 1.200, w * a / tot, 4.600, RED, 1) + (a ? K.txt(bx + w * a / tot / 2, y + 4.700, a, 3.400, '#ffffff') : '') + (b ? K.txt(bx + w * a / tot + w * b / tot / 2, y + 4.700, b, 3.400, '#ffffff') : '') : ''); };
          s += D.rect(65, 83, 33, 29.500, '#fff7ec', 1.800, 'stroke="#a4562f" stroke-width=".6"') + D.pic(r.pick[0], 71, 87, 5) + D.pic(r.pick[1], 92, 87, 5) + line(93.500, 'the drum', tally[0], tally[1]); if (end) s += line(103.500, r.cooks ? 'all the cooks' : 'the whole cafe', r.like[0], r.like[1]); }
        V.set(s);
      };
      var home = function () { if (stop) stop(); stop = null; show = null; };
      var give = function (id, brush) { var w = r.who[id], was = d.t[id]; if (d.shut[w.z]) return false; if (brush == null) brush = was ? 0 : 1; if (brush === was || (brush && was)) return false; d.t[id] = brush; d.moved = true; sound(brush ? 'pop' : 'tick'); if (brush) fx.fly(st, '', [w.at[0], w.at[1]], [DX, DY - 6], { html: '<svg viewBox="-3 -3 6 6" style="width:100%">' + D.circ(0, 0, 2.6, ZC[w.z]) + '</svg>', size: 4.6, high: 8, ms: 380 }); if (was > 1) X.say('Fine. The spare tickets go back. Now give one.'); return true; };
      var lift = function (q) { home(); if (!d.shut[q]) return; d.shut[q] = false; sound('whoosh'); sound('ding'); fx.boom(st, 'dust', BOX[q][0] + BW / 2, BOX[q][1] + 14, { n: 20 }); X.say('Oh. Hello. The night shift is asleep in here.'); X.later(2600, function () { X.say(X.askFor()); }); };
      r.zones.forEach(function (z, q) { if (z.shut) buns[q] = K.hot(X, 'curtain' + q, BOX[q][0] + BW / 2, BOX[q][1] + BH / 2, BW - 4, BH - 6, 'A curtain', function () { lift(q); }, 12); });
      r.who.forEach(function (w) { K.hot(X, 'p' + w.id, w.at[0], w.at[1], 9.600, 9.600, (w.cook ? 'A cook' : 'Somebody') + ' in the ' + r.zones[w.z].name + ' crowd', function () { home(); give(w.id); }, 9); });
      var brush = 1, last = -1, aim = function (x, y) { var b = null, e = 5.600; r.who.forEach(function (w) { var h = Math.hypot(w.at[0] - x, w.at[1] - y); if (h < e && !d.shut[w.z]) { e = h; b = w.id; } }); return b; };
      K.touch(st, { x: 1, y: 30, w: 98, h: 80, z: 11, on: function () { return X.started() && !X.won(); },
        start: function (p) { var v = aim(p[0], p[1]); last = -1; X.wave += 1; home(); if (v == null) { brush = 1; if (Math.hypot(p[0] - DX, p[1] - DY) < 14) { sound('toot'); X.say(['The drum is not looking. It never looks.', 'No peeking, says the drum.', 'The drum hums a little tune.'][joke++ % 3]); X.later(2400, function () { X.say(X.askFor()); }); } X.draw(); return; } X.say(X.askFor()); brush = d.t[v] ? 0 : 1; },
        value: function () { return last; }, want: function (x, y) { return aim(x, y); }, set: function (v) { last = v; if (give(v, brush)) { X.draw(); st.changed(); } } });
      warm(X, function (n) { return '<svg viewBox="-17 -17 34 34" style="width:100%;height:100%;overflow:visible">' + D.path('M-13 16L0 0L13 16', 'none', 'stroke="#7a3f22" stroke-width="2.400"') + D.circ(0, 0, 13, '#ffffff', 'stroke="' + GOLD + '" stroke-width="1.600"') + '<g transform="rotate(' + n * 70 + ')">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return D.circ(Math.cos(i * 2.4) * (3 + i * 0.9), Math.sin(i * 2.4) * (3 + i * 0.9), 2, ZC[i % 4]); }).join('') + '</g>' + D.path('M-6 -1q2.500 2 5 0M1 -1q2.500 2 5 0M-2 4q2 1.400 4 0', 'none', 'stroke="' + INK + '" stroke-width=".8"') + '</svg>'; }, 'The drum');
      var draw = function (good) {
        home(); show = { k: 0, n: 0, out: DRUM.drawn(r, d), end: false, best: 0 }; sound('whoosh');
        stop = tween(X, 900, function (k) { show.k = k; paint(); }, function () {
          var next = function () { if (show.n >= show.out.length) { fin(); return; } var w = r.who[show.out[show.n]]; fx.fly(st, '', [DX, DY - 12], w.at, { html: '<svg viewBox="-3 -3 6 6" style="width:100%">' + D.circ(0, 0, 2.6, ZC[w.z]) + '</svg>', size: 5, high: 12, ms: 240 }); stop = tween(X, 330, function () {}, function () { show.n += 1; sound('pop'); paint(); next(); }); };
          var fin = function () { stop = tween(X, 700, function () {}, function () {
            var a = show.out.filter(function (id) { return r.who[id].want === 0; }).length; show.best = a * 2 > show.out.length ? 0 : a * 2 < show.out.length ? 1 : 1 - r.best; if (good) show.best = r.best; show.end = true; paint(); var c = r.pop.filter(function (w) { return w.want === show.best; }).length, i;
            for (i = 0; i < 9; i++) (function (i) { X.sk.after(i * 70, function () { fx.fly(st, r.pick[show ? show.best : r.best], [4 + i * 11, 20], [8 + i * 10.500, 70 + i % 3 * 6], { size: 8, high: 4, ms: 620, spin: 200 }); }); })(i);
            if (good) { sound('yes'); X.say(r.want[r.best].charAt(0).toUpperCase() + r.want[r.best].slice(1) + ' for all! The drum knew.'); fx.boom(st, 'spark', 50, 50, { n: 30, colors: [GOLD, RED, SEA] }); } else { sound('no'); fx.shake(st, 0.7); X.say(r.want[show.best].charAt(0).toUpperCase() + r.want[show.best].slice(1) + ' for all! But only ' + c + ' of ' + r.pop.length + (r.cooks ? ' cooks' : '') + ' wanted that.'); }
          }); }; next();
        });
      };
      return {
        draw: function () { Object.keys(buns).forEach(function (q) { if (!d.shut[q] || X.won()) buns[q].hide(); else if (X.started()) buns[q].show(); }); paint(); },
        point: function () { var i, w; if (!X.help) return X.teach && !d.moved ? [seat(0, 1)[0] + 3, seat(0, 1)[1] + 5] : null; for (i = 0; i < r.who.length; i++) { w = r.who[i]; if (d.t[i] !== (!r.cooks || w.cook ? 1 : 0)) return d.shut[w.z] ? [BOX[w.z][0] + BW / 2, BOX[w.z][1] + 16] : [w.at[0] + 3, w.at[1] + 5]; } return null; },
        miss: function () { draw(false); X.later(11000, home); },
        win: function () { X.say('Round and round. No peeking!'); draw(true); X.sk.after(4600, function () { charm(X, 50, 46); if (X.solo) fx.finale(X, [GOLD, RED, SEA, '#ffffff']); }); },
        begin: function () { X.draw(); }
      };
    }
  };

  /* ================================================================ a few were asked: about how many of all? */
  var big = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); };
  var TELL = {
    height: 122, action: 'Lift the curtain!',
    read: function (o, no) {
      var r = { N: o.of, n: o.asked, hit: o.hit, real: o.real, who: o.who || 'people', yes: o.yes || 'say yes' }; if (!int(r.N, 100, 10000) || r.N % 20) no('needs `of`, 100 to 10,000 and a multiple of 20'); if (!int(r.n, 10, r.N / 4) || !int(r.hit, 1, r.n - 1) || r.hit * 20 % r.n || r.n % (r.hit * 10 % r.n ? 20 : 10)) no('needs `asked` (at most a fourth of all) and `hit`, a whole number of twentieths of them');
      r.m = r.hit * 10 % r.n ? 20 : 10; r.ten = r.hit * r.m / r.n; r.lit = r.ten * 20 / r.m; r.ans = r.N * r.ten / r.m; r.step = r.N / 20; if (!int(r.real, 1, r.N) || Math.abs(r.real - r.ans) > r.step) no('needs `real`, at most ' + r.step + ' away from ' + r.ans); return r;
    },
    like: function () { return 'tell'; }, data: function () { return { k: 0, none: false }; },
    say: function () { return 'Pull the light over the crowd: about that many. Then lift the curtain.'; },
    ask: function (r) { return r.n + ' of ' + big(r.N) + ' ' + r.who + ' were picked at random. ' + r.hit + ' ' + r.yes + '. About how many of all?'; },
    win: function (r) { return r.ten + ' of every ' + r.m + ', so about ' + big(r.ans) + '. It was really ' + big(r.real) + '. That is near!'; },
    why: function (r) { return 'The ' + r.n + ' were picked at random, so the crowd is about like them: ' + r.ten + ' of every ' + r.m + '.'; },
    tell: function (r, d) { return d.none ? null : 'In the sample it is ' + r.ten + ' of every ' + r.m + '. Light up about as many of every ' + r.m + ' here.'; },
    how: function () { return ['Look at the few who were asked. How many of them light up?', { at: 1, say: 'Then light up the same share of the crowd.' }]; },
    lesson: function (r) { return [r.hit + ' of ' + r.n + ' is the same share as ' + r.ten + ' of ' + r.m + '.', { at: 2, say: 'They were picked at random, so the crowd is about like them.' }, { at: r.lit, say: r.ten + ' of every ' + r.m + ' of ' + big(r.N) + ' is ' + big(r.ans) + '.' }]; },
    steps: function (r, slip) { return slip ? [{ tap: 'none' }] : [{ tap: 'more', times: r.lit }]; },
    check: function (r, d) { return !d.none && Math.abs(d.k * r.step - r.ans) <= r.step; }, trap: function (r, d) { return d.none; }, ready: function (r, d) { return d.none || d.k > 0; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 86, 3), show = null, stop = null, home = function () { if (stop) stop(); stop = null; show = null; };
      var set = function (k) { home(); d.none = false; d.k = Math.max(0, Math.min(20, k)); d.moved = true; sound('tick'); }, spot = function (i) { return [8.600 + Math.floor(i / 2) * 9.200, 80 + (i % 2) * 14.500]; };
      X.key('less', '−', 10, 14, false, 'Fewer light up', function () { if (!d.k) { sound('no'); return; } set(d.k - 1); }, 6, 115.500, 11); X.key('more', '+', 26, 14, false, 'More light up', function () { if (d.k > 19) { sound('no'); return; } set(d.k + 1); }, 6, 115.500, 11);
      X.key('none', 'Nobody can know', 67, 60, false, 'Put up the sign: nobody can know', function () { home(); d.none = !d.none; d.k = 0; d.moved = true; sound('pop'); }, 4.200, 115.500, 11);
      K.touch(st, { x: 3, y: 70, w: 94, h: 37, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return show ? null : [4 + d.k * 4.600, 105.500]; }, value: function () { return d.none ? -1 : d.k; }, want: function (x) { return Math.max(0, Math.min(20, Math.round((x - 4) / 4.600))); }, set: function (v) { X.wave += 1; set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      warm(X, function (n) { return '<svg viewBox="-9 -9 18 18" style="width:100%;height:100%;overflow:visible"><g transform="scale(1.7)">' + head(3 + n, n > 2 ? 'glad' : 'calm') + '</g></svg>'; }, 'The first guest');
      var paint = function () {
        var s = '', i, k = show ? show.k : 0, end = show && k >= 1, lit = end ? Math.round(r.real / r.step) : d.k, guess = d.k * r.step;
        s += P.at(13, 45, 1, madame(d.none ? 1 : show && !X.won() ? 2 : 0)) + D.rect(1, 44.600, 24, 1.800, '#a4562f', 0.7) + dome(62, 45, 66, 18.500, d.none ? 'Nobody can know' : d.k ? 'about ' + big(guess) + ' of ' + big(r.N) : '. . .', end ? 'really: ' + big(r.real) + ' of ' + big(r.N) : r.hit + ' of the ' + r.n + ' she asked', end && !X.won() ? RED : null);
        // the few who were asked: ten heads, each stands for a tenth of them
        s += D.rect(2, 49, 96, 17.500, '#fff7ec', 2.200, 'stroke="#a4562f" stroke-width=".6"') + K.txt(4.500, 53.300, 'She asked these ' + r.n, 3.400, '#6d4c3a', 'start') + K.txt(95.500, 53.300, 'each head: ' + big(r.n / r.m), 3.400, '#6d4c3a', 'end');
        for (i = 0; i < r.m; i++) { var gx = r.m > 10 ? 6.300 + i * 4.600 : 8.600 + i * 9.200, gk = r.m > 10 ? 0.5 : 1; s += D.circ(gx, 59.400, 4.500 * gk, i < r.ten ? GOLD : '#e6d5c2') + P.at(gx, 59.200, 0.78 * gk, head(i * 3 + 1, i < r.ten ? 'glad' : 'calm')); }
        // the crowd: twenty heads for all of them
        s += D.rect(2, 69, 96, 34, '#5b2a4a', 2.200) + K.txt(4.500, 73, 'All ' + big(r.N) + ' ' + r.who, 3.400, '#ffe9c9', 'start') + K.txt(95.500, 73, 'each head: ' + big(r.step), 3.400, '#ffe9c9', 'end');
        for (i = 0; i < 20; i++) { var c = spot(i), on = i < lit; s += D.circ(c[0], c[1] + 0.4, 4.700, on ? GOLD : 'rgba(255,255,255,.14)') + '<g opacity="' + (on || end ? 1 : 0.55) + '">' + P.at(c[0], c[1], 0.8, head(i * 5 + 2, on ? 'glad' : end ? 'calm' : 'nap')) + '</g>'; }
        if (X.help && !show) for (i = 1; i < 10; i++) s += D.line(4 + i * 9.200, 75, 4 + i * 9.200, 101, '#ffe9c9', 0.300, 'stroke-dasharray="1 1"');
        if (!end) s += '<g opacity="' + (0.35 * (1 - k)).toFixed(2) + '">' + D.rect(2, 69, 96, 34 * (1 - k), '#2f1526', 2.200) + '</g>'; if (d.none && !end) s += '<g transform="rotate(-6 50 88)">' + D.rect(18, 81, 64, 14, '#fff7ec', 2, 'stroke="' + RED + '" stroke-width="1"') + K.txt(50, 90.200, 'Nobody can know', 6, RED) + '</g>';
        for (i = 0; i < Math.min(5, X.memo.wins || 0); i++) s += D.pic(X.pick(), [35, 89, 35, 89, 41][i], [40, 40, 34.500, 34.500, 40.500][i], 4.600); V.set(s);
      };
      var lift = function (then) { home(); show = { k: 0 }; sound('whoosh'); stop = tween(X, 1200, function (k) { show.k = k; paint(); }, function () { paint(); then(); }); };
      return {
        draw: paint, point: function () { if (!X.help) return X.teach && !d.moved ? [7, 108] : null; return d.none ? [70, 121] : d.k < r.lit ? [29, 121] : d.k > r.lit ? [13, 121] : null; },
        miss: function () { var none = d.none; lift(function () { sound('no'); X.say(none ? 'She asks the other ' + big(r.N - r.n) + '. It is ' + big(r.real) + '. And it is morning.' : 'Hmm. She said about ' + big(d.k * r.step) + '. It was ' + big(r.real) + '.'); }); X.later(8000, home); },
        win: function () { X.say('Let us see...'); lift(function () { sound('yes'); X.say('She said about ' + big(d.k * r.step) + '. It was ' + big(r.real) + '. Spooky.'); fx.boom(st, 'spark', 62, 36, { n: 30, colors: [GOLD, RED, SEA] }); charm(X, 62, 40); if (X.solo) fx.finale(X, [GOLD, RED, SEA, '#ffffff']); }); },
        begin: function () { X.draw(); }
      };
    }
  };

  var KIND = { tray: TRAY, drum: DRUM, tell: TELL };
  S.shell.add('madamecrumb', function (spec) {
    var kd = function (r) { return KIND[r.kind]; }, of = function (key) { return function (G) { var v = kd(G.r)[key]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('madamecrumb', spec, {
      picks: ['🔮', '🥠', '🕯', '🌙', '🫖', '🗝'], pickKey: 'charms', pickLabel: 'A lucky charm for tonight', lines: ['Pick a lucky charm.', 'Warm up! Tap 3 times.'], intro: 'Pick a lucky charm. Then warm up.', host: '🔮', hostLabel: 'Her assistant', emoji: '🔮', done: 'Madame Crumb bows!', last: 'Last one. No help this time.', askSize: 3.9, cheerAt: [50, 60], finale: 5600,
      like: function (r) { return kd(r).like(r); },
      read: function (o, name) { var no = function (t) { fail('madamecrumb', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: tray, drum or tell'); var r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      height: of('height'), data: function (G) { return kd(G.r).data(G.r); }, say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'),
      tell: function (G, d) { return kd(G.r).tell(G.r, d); }, steps: function (G, slip) { return kd(G.r).steps(G.r, slip); }, check: function (r, d) { return kd(r).check(r, d); }, trap: function (r, d) { return kd(r).trap(r, d); }, ready: function (r, d) { return kd(r).ready(r, d); },
      scene: function (X) { return kd(X.r).scene(X); }
    });
  });
})();
