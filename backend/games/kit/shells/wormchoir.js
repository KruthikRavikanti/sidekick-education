/* Sidekick game shell: wormchoir. Worm Choir. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A concert hall under the ground where fractions are notes. A singing worm is exactly as long as its fraction. Lay worms on a log, tap one to change
   its note, press Sing and watch: a ball bounces along the log and every worm sings for as long as it is. A hole is an awkward silence with crickets.
   A worm that hangs over the end slides off the log, screaming. Maestro Chirp, a cricket, conducts.
     kind: 'twice', bar: [5, 6], ways: [[1, 4], [2, 3]], trap: [2, 3], worms: { 1: 4, 2: 2, 3: 2, 4: 1 }
                   The verse and the chorus both last 5/6, but they may not be copies: 1/6 + 4/6 and 2/6 + 3/6. `worms` says how many of each length lie in
                   the grass (by the top number). ways: one good pair, for the helping hand; any two different ways win.   trap: the same way twice
     kind: 'duet', a: [1, 2], b: [1, 3], sizes: [4, 5, 6, 8]     Two worms sing one after the other. A choir of small worms, all the SAME size, must last just
                   as long: five worms of 1/6. sizes: the bottom numbers to pick from.                       trap: tops and bottoms added, two worms of 1/5
     kind: 'duet', a: [5, 6], b: [1, 2], minus: true, sizes: [3, 4, 6, 8]   The long worm sings 5/6. A sleeper of 1/2 lies in the way; fill the rest.
   Round keys: kind and the keys above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky (0 or 1: the colors of the hall), hats (six emoji), play, rounds (3 to 6). */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, doc = root.document, SKY = 0, X0 = 8, LONG = 84, NIGHT = '#2a0a33';
  // [earth top, earth bottom, glow one, glow two, stage light]
  var HALLS = [['#8a2a5c', '#38103f', '#3df0d0', '#ffd23f', '#ff7ab8'], ['#1e5a7a', '#121b4d', '#ffb02e', '#ff5fb0', '#5fe0ff']];
  var SKIN = { 1: '#ff6f91', 2: '#ffb02e', 3: '#3fd6a4', 4: '#5aa9ff', 5: '#b98bff', 6: '#ff9a5c', 7: '#7be0ff', 8: '#f47fd0' };

  var chirp = function (m) { // Maestro Chirp, a cricket in a tailcoat
    var eye = m === 'yay' ? '<path d="M27 42q8 -11 16 0M57 42q8 -11 16 0" fill="none" stroke="#123" stroke-width="4" stroke-linecap="round"/>' : '<circle cx="35" cy="40" r="12" fill="#fff"/><circle cx="65" cy="40" r="12" fill="#fff"/><circle cx="' + (m === 'oh' ? 31 : 37) + '" cy="' + (m === 'oh' ? 36 : 42) + '" r="5.500" fill="#1c2b1a"/><circle cx="' + (m === 'oh' ? 61 : 67) + '" cy="' + (m === 'oh' ? 36 : 42) + '" r="5.500" fill="#1c2b1a"/><circle cx="' + (m === 'oh' ? 33 : 39) + '" cy="' + (m === 'oh' ? 34 : 40) + '" r="1.800" fill="#fff"/><circle cx="' + (m === 'oh' ? 63 : 69) + '" cy="' + (m === 'oh' ? 34 : 40) + '" r="1.800" fill="#fff"/>';
    return '<path d="M36 22Q26 2 8 6M64 22Q74 2 92 6" fill="none" stroke="#4d8f2e" stroke-width="3.600" stroke-linecap="round"/><path d="M16 102q2 -28 34 -28t34 28z" fill="#20152e"/><path d="M40 78l10 16 10 -16z" fill="#fff"/><path d="M50 84l-9 -5v11zM50 84l9 -5v11z" fill="#ff3f7d"/><path d="M50 16q34 0 32 34 -2 30 -32 30t-32 -30q-2 -34 32 -34z" fill="#8fd14a"/><path d="M50 16q34 0 32 34 -12 -20 -32 -20t-32 20q-2 -34 32 -34z" fill="#a8e35f"/>' + eye
      + (m === 'yay' ? '<path d="M35 58q15 6 30 0 -2 15 -15 15t-15 -15z" fill="#5a1530"/><path d="M42 67q8 -5 16 0 -3 5 -8 5t-8 -5z" fill="#ff7a9a"/>' : m === 'oh' ? '<path d="M42 66q4 -4 8 0t8 0" fill="none" stroke="#2f5a1c" stroke-width="3.600" stroke-linecap="round"/><path d="M78 26q5 7 0 10 -5 -3 0 -10z" fill="#9fe6ff"/>' : '<path d="M40 63q10 8 20 0" fill="none" stroke="#2f5a1c" stroke-width="3.600" stroke-linecap="round"/>') + '<path d="M84 92l12 -26" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
  };
  K.look('wormchoir', { world: 'none|none|0||bell|0', host: '🦗', fx: 'bell', face: chirp, art: function (p) {
    var c = HALLS[SKY], T = p.T, g = P.grad([c[0], c[1]]), s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, j, y = p.top;
    // layers of earth, with stones and old shells
    for (i = 0; i < 6; i++) { var yy = 34 + i * 19, d = 'M0 ' + yy; for (j = 0; j <= 10; j++) d += ' L' + j * 10 + ' ' + (yy + 3 * Math.sin(j * 0.8 + i * 1.7)).toFixed(1); s += D.path(d + ' V' + T + ' H0Z', p.mix(c[1], c[0], 0.5 - i * 0.09), 'opacity=".55"'); }
    for (i = 0; i < 26; i++) { var sx = p.rnd() * 100, sy = 30 + p.rnd() * (T - 34); s += D.oval(sx, sy, 0.8 + p.rnd() * 1.6, 0.6 + p.rnd(), '#ffffff', 'opacity="' + (0.06 + p.rnd() * 0.1).toFixed(2) + '"'); }
    // night above the ground, grass, and roots like a curtain
    s += '<rect width="100" height="14" fill="#101238"/>' + D.path('M0 13q12 -4 25 -1t25 0 25 -1 25 2v7q-12 3 -25 1t-25 1 -25 0 -25 0z', '#2f7a4a') + P.grass(0, 13.6, 100, '#4fae5e', 44);
    [4, 12, 22, 34, 47, 60, 71, 83, 93].forEach(function (x, k) { var h = [16, 9, 12, 6, 8, 7, 11, 9, 17][k]; s += D.path('M' + x + ' 18q' + (k % 2 ? 2 : -2) + ' ' + h / 2 + ' 0 ' + h + 't' + (k % 2 ? -1.6 : 1.6) + ' ' + h * 0.6, 'none', 'stroke="#c79a6b" stroke-width="' + (1.5 - (k % 3) * 0.3) + '" opacity=".8"'); });
    // mushrooms that glow like lamps
    [[3.6, y + 46, 1.1, c[2]], [96.4, y + 44, 1.2, c[3]], [2.4, y + 78, 0.8, c[3]], [97.4, y + 76, 0.85, c[2]]].forEach(function (m) { s += P.glow(m[0], m[1] - 6 * m[2], 17 * m[2], m[3], 0.5) + p.pic('', 0, 0, 0) + P.at(m[0], m[1], m[2], '<path d="M-1.600 0q.600 -4 0 -7h3.200q-.600 3 0 7z" fill="#fff3dc"/><path d="M-6 -6q0 -6 6 -6t6 6q-6 2 -12 0z" fill="' + m[3] + '"/><circle cx="-2.400" cy="-8.600" r="1" fill="#fff" opacity=".8"/><circle cx="2" cy="-9.600" r=".800" fill="#fff" opacity=".8"/>'); });
    return s;
  } });

  // ---- voices. A worm sings "aah" through two little filters, with a wobble; crickets fill the silence
  var ac = null, out = null, hush = false, NOTES = [0, 2, 4, 7, 9, 12];
  if (doc) doc.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.lk-mute')) { hush = !hush; if (out) out.gain.value = hush ? 0 : 0.8; } }, true);
  var on = function () { try { var A = root.AudioContext || root.webkitAudioContext; if (!A || hush) return null; if (!ac) { ac = new A(); out = ac.createGain(); out.gain.value = 0.8; var c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  var aah = function (n, wait, len, vol, slide) {
    try {
      if (!on()) return; var t = ac.currentTime + 0.02 + (wait || 0), f = 220 * Math.pow(2, NOTES[n % 6] / 12), o = ac.createOscillator(), o2 = ac.createOscillator(), lfo = ac.createOscillator(), dep = ac.createGain(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06); o2.frequency.value = f; if (slide) { o.frequency.setValueAtTime(f, t + 0.1); o.frequency.exponentialRampToValueAtTime(f * 0.25, t + len); o2.frequency.setValueAtTime(f, t + 0.1); o2.frequency.exponentialRampToValueAtTime(f * 0.25, t + len); } lfo.frequency.value = 5.6; dep.gain.value = f * 0.012; lfo.connect(dep); dep.connect(o.frequency); dep.connect(o2.frequency);
      [[760, 6, 1], [1180, 7, 0.6], [2700, 8, 0.16]].forEach(function (b) { var q = ac.createBiquadFilter(), v = ac.createGain(); q.type = 'bandpass'; q.frequency.value = b[0]; q.Q.value = b[1]; v.gain.value = b[2]; o.connect(q); q.connect(v); v.connect(g); }); var lo = ac.createGain(); lo.gain.value = 0.3; o2.connect(lo); lo.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.5, t + 0.05); g.gain.setValueAtTime(vol || 0.5, t + Math.max(0.06, len - 0.09)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(out); [o, o2, lfo].forEach(function (z) { z.start(t); z.stop(t + len + 0.05); });
    } catch (e) { /* quiet device */ }
  };
  var crickets = function (wait) { try { if (!on()) return; var i, j; for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) { var t = ac.currentTime + (wait || 0) + i * 0.42 + j * 0.055, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 4300; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.06); } } catch (e) { /* quiet device */ } };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, fr = function (a, b) { return '{' + a + '/' + b + '}'; }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }, key = function (l) { return l.slice().sort().join(); };

  // a worm: w wide, its head on the left, one ring for every top number. o: n, d (its fraction), hat, sing, sleep, note (0 to 5)
  var worm = function (x, y, w, o) {
    var c = o.color || SKIN[o.n] || '#ff6f91', g = P.grad([P.light(c, 0.45), c, P.dark(c, 0.22)]), h = 9, s = g.def, i, k = Math.min(1, w / 13), up = o.sing ? -0.8 : 0, hx = x + 4.3 * k + 0.3; s += D.rect(x + 0.3, y - h / 2 + 1.1, w - 0.6, h, 'rgba(20,0,30,.35)', h / 2) + '<g class="' + (o.sing && !fx.calm ? 'k-bob' : '') + '" style="animation-duration:.3s">' + D.rect(x + 0.3, y - h / 2 + up, w - 0.6, h, g.url, h / 2) + D.rect(x + 3, y - h / 2 + 1 + up, w - 6, 1.3, '#ffffff', 0.6, 'opacity=".4"');
    for (i = 1; i < o.n; i++) s += D.path('M' + (x + w * i / o.n) + ' ' + (y - h / 2 + 0.4 + up) + 'q1.300 ' + h / 2 + ' 0 ' + (h - 0.8), 'none', 'stroke="' + P.dark(c, 0.4) + '" stroke-width=".7"');
    s += o.sleep ? '<path d="M' + (hx - 2) + ' ' + (y - 0.6) + 'q1 1 2 0M' + (hx + 0.6) + ' ' + (y - 0.6) + 'q1 1 2 0" fill="none" stroke="' + NIGHT + '" stroke-width=".6" stroke-linecap="round"/>' : D.circ(hx - 1.4 * k, y - 1.2 + up, 1.5 * k, '#fff') + D.circ(hx + 1.7 * k, y - 1.2 + up, 1.5 * k, '#fff') + D.circ(hx - 1.1 * k, y - 1.1 + up, 0.75 * k, NIGHT) + D.circ(hx + 2 * k, y - 1.1 + up, 0.75 * k, NIGHT);
    s += o.sleep ? '' : o.sing ? D.oval(hx + 0.2, y + 2 + up, 1.6 * k, 1.9 * k, '#5a1030') + D.oval(hx + 0.2, y + 3 + up, 1 * k, 0.7 * k, '#ff8fb0') : D.path('M' + (hx - 0.9 * k) + ' ' + (y + 1.5) + 'q' + 1.1 * k + ' ' + 1.1 * k + ' ' + 2.2 * k + ' 0', 'none', 'stroke="' + NIGHT + '" stroke-width=".6"'); if (o.hat && w > 9) s += D.pic(o.hat, hx, y - h / 2 - 1.2 + up, 5.6 * Math.max(0.8, k));
    if (o.d) { var tx = w < 13 ? x + w / 2 : x + (w + 8.4 * k) / 2; s += w < 13 ? '' : (o.n > 1 && !o.sleep ? D.rect(tx - 2.7, y - 3.9 + up, 5.4, 7.8, P.light(c, 0.35), 1.6) : '') + D.frac(tx, y - 0.5 + up, o.n, o.d, w < 18 ? 3.1 : 3.7, NIGHT); } return s + '</g>';
  };

  S.shell.add('wormchoir', function (spec) {
    SKY = spec.sky === 1 ? 1 : 0; var hall = HALLS[SKY];
    return K.build('wormchoir', spec, {
      picks: ['🎩', '👑', '🎀', '🧢', '🎓', '🌸'], pickKey: 'hats', pickLabel: 'Every worm wears this', lines: ['Pick a hat for your worms!', 'Wake the choir! Tap the worm 3 times.'], intro: 'Pick a hat for your worms. Then wake the choir!',
      host: '🦗', hostLabel: 'Maestro Chirp, a cricket', emoji: '🎶', done: 'What a concert!', last: 'Last song. The whole meadow is listening!', askSize: 4.4, cheerAt: [50, 30],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, bad = function (t) { fail('wormchoir', name + ' ' + t); }, r = { kind: o.kind };
        if (o.kind === 'twice') {
          if (!Array.isArray(o.bar) || !int(o.bar[1], 2, 8) || !int(o.bar[0], 2, o.bar[1])) bad('needs `bar`, such as [5, 6]'); r.n = o.bar[0]; r.d = o.bar[1]; r.worms = o.worms || {}; r.ways = o.ways; r.trap = o.trap;
          var enough = function (l) { return Object.keys(r.worms).every(function (k) { return l.filter(function (v) { return v === +k; }).length <= r.worms[k]; }) && l.every(function (v) { return r.worms[v]; }); }; if (!Array.isArray(o.ways) || o.ways.length !== 2 || o.ways.some(function (w) { return sum(w) !== r.n; }) || key(o.ways[0]) === key(o.ways[1]) || !enough(o.ways[0].concat(o.ways[1]))) bad('needs `ways`: two different sums of ' + r.n + ' that `worms` has enough worms for'); if (!Array.isArray(o.trap) || sum(o.trap) !== r.n || !enough(o.trap.concat(o.trap))) bad('needs a `trap`: one way that can be made twice');
          if (sum(Object.keys(r.worms).map(function (k) { return r.worms[k]; })) > 14) bad(': at most 14 worms');
        } else if (o.kind === 'duet') {
          var ok = function (f) { return Array.isArray(f) && int(f[0], 1, 11) && int(f[1], 2, 12) && f[0] < f[1]; }; if (!ok(o.a) || !ok(o.b)) bad('needs `a` and `b`, fractions less than 1'); r.a = o.a; r.b = o.b; r.minus = !!o.minus; r.sizes = o.sizes; if (!Array.isArray(o.sizes) || o.sizes.length !== 4 || !o.sizes.every(function (v) { return int(v, 2, 12); })) bad('needs four `sizes`, bottom numbers 2 to 12');
          var A = o.a[0] * o.b[1], B = o.b[0] * o.a[1], den = o.a[1] * o.b[1], N = r.minus ? A - B : A + B; r.N = N; r.den = den; if (N <= 0 || N > den) bad(': the answer must be between 0 and 1'); r.fit = o.sizes.filter(function (q) { return N * q % den === 0; }); if (!r.fit.length) bad(': one of the `sizes` must fit'); r.d = r.fit[0]; r.n = N * r.d / den; r.tn = r.minus ? o.a[0] - o.b[0] : o.a[0] + o.b[0]; r.td = r.minus ? o.a[1] - o.b[1] : o.a[1] + o.b[1]; if (o.sizes.indexOf(r.td) < 0) bad(': the slip needs worms of 1/' + r.td + ' in `sizes`'); if (r.tn * den === N * r.td) bad(': the slip is the answer');
        } else bad('needs `kind`: twice or duet'); return r;
      },
      data: function (G) { return G.r.kind === 'twice' ? { one: [], two: [], notes: {} } : { size: 0, n: 0 }; },
      say: function (G) { return G.r.kind === 'twice' ? 'Drag worms onto both logs. Tap a worm to change its note!' : 'Tap little worms onto the log. They must all be the same size!'; },
      ask: function (G) { var r = G.r; return r.kind === 'twice' ? 'Verse and chorus both last ' + fr(r.n, r.d) + '. But no copying!' : r.minus ? 'The big worm sings ' + fr(r.a[0], r.a[1]) + '. Gray is ' + fr(r.b[0], r.b[1]) + ' long, but asleep. Fill the rest!' : fr(r.a[0], r.a[1]) + ' and ' + fr(r.b[0], r.b[1]) + ' sing a duet. Make the little choir last as long!'; },
      action: 'Sing!',
      win: function (G) { var r = G.r, g = gcd(r.n, r.d); return r.kind === 'twice' ? 'Yes! Two different ways, and both make ' + fr(r.n, r.d) + '.' : 'Yes! ' + fr(r.a[0], r.a[1]) + (r.minus ? ' − ' : ' + ') + fr(r.b[0], r.b[1]) + ' = ' + fr(r.n, r.d) + '.' + (g > 1 ? ' That is the same as ' + fr(r.n / g, r.d / g) + '.' : ''); },
      why: function (G) { var r = G.r; return r.kind === 'twice' ? 'That is the verse again! There is more than one way to make ' + fr(r.n, r.d) + '.' : 'Worms of ' + fr(1, r.td) + ' do not fit both. Do not ' + (r.minus ? 'take away' : 'add') + ' the bottoms!'; },
      how: function (G) { var r = G.r; return r.kind === 'twice' ? ['Each worm is as long as its number says.', 'Fill the verse log right to the end.', { at: r.ways[0].length, say: 'Now the chorus. Use other worms this time!' }] : ['Pick a little worm that fits under both big ones.', { at: 1, say: 'Keep adding the same size, until the song ends together.' }]; },
      lesson: function (G) {
        var r = G.r, L = function (w) { return w.map(function (v) { return v + ''; }).join(' + '); }; if (r.kind === 'twice') return [fr(r.n, r.d) + ' is ' + r.n + ' little parts. Split the ' + r.n + '.', { at: 1, say: L(r.ways[0]) + ' = ' + r.n + '. That is the verse.' }, { at: r.ways[0].length, say: 'Split it another way: ' + L(r.ways[1]) + ' = ' + r.n + '.' }];
        var a = r.a[0] * r.d / r.a[1], b = r.b[0] * r.d / r.b[1]; return ['We need one size that fits both: ' + fr(1, r.d) + '.', { at: 1, say: fr(r.a[0], r.a[1]) + ' is ' + a + ' of them. ' + fr(r.b[0], r.b[1]) + ' is ' + b + '.' }, { at: r.n, say: a + (r.minus ? ' − ' : ' + ') + b + ' = ' + r.n + '. So ' + fr(r.n, r.d) + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], used = {}; if (r.kind === 'duet') { var d = slip ? r.td : r.d, n = slip ? r.tn : r.n; return [{ tap: 's' + d, times: n }]; }
        [slip ? r.trap : r.ways[0], slip ? r.trap : r.ways[1]].forEach(function (w, i) { w.forEach(function (v) { used[v] = (used[v] || 0) + 1; out.push({ drag: 'w' + v + '_' + (r.worms[v] - used[v]), to: i ? 'chorus' : 'verse' }); }); }); return out;
      },
      check: function (r, d) { return r.kind === 'twice' ? sum(d.one) === r.n && sum(d.two) === r.n && key(d.one) !== key(d.two) : d.size > 0 && d.n * r.den === r.N * d.size; },
      trap: function (r, d) { return r.kind === 'twice' ? sum(d.one) === r.n && key(d.one) === key(d.two) : d.size === r.td && d.n === r.tn; },
      ready: function (r, d) { return r.kind === 'twice' ? d.one.length > 0 && d.two.length > 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, two = r.kind === 'twice', V = K.view(X, 0, 24, 100, 100, 3, true), W = K.view(X, 0, 24, 100, 100, 32, true), taps = 0, sing = {}, run = 0, fell = {}, shown = false, hat = function () { return X.pick(); }, live = function () { return X.started() && !X.won(); };
        var crew = X.memo.crew || (X.memo.crew = ['🐌', '🐞']), Y = two ? [41, 62] : [40, 64], U = LONG / r.d, sp = {}, ids = [], T = 2300;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 40, x: 50, y: 64, label: 'A sleepy worm. Tap it', hand: [60, 74], onTap: function (n) { taps = n; aah(n * 2 - 2, 0, 0.5, 0.5); fx.boom(st, 'star', 30, 54, { n: 8 + n * 5, colors: ['#ffe14d', hall[2], '#ffffff'] }); sing.play = true; X.sk.after(420, function () { sing.play = false; X.draw(); }); } });
        var pats = X.memo.pats || 0; K.hot(X, 'maestro', 11, 15.5, 11, 12, 'Maestro Chirp. Tap him', function () { X.memo.pats = pats += 1; X.host.pop(); crickets(); X.say(['Chirp! He is warming up.', 'Chirp chirp. That was opera.', 'He once conducted a sandwich.', 'His left leg is a violin. Really!', 'Chiiiirp! He holds the note. Show-off.'][(pats - 1) % 5]); X.later(2400, function () { X.say(X.askFor()); }); });
        // ---------- the show: a ball bounces along the logs and the worms sing, each for as long as it is
        // tracks: [{ y, items: [[id, x, w, note]], end }], one after the other, or all at once
        var show = function (tracks, together, done) {
          var me = run = Math.random() + 1, at = 0, total = 0; sing = {}; fell = {}; if (fx.calm) { if (done) done(); return; } try { S.shell.look.music(false); } catch (e) { /* fine */ }
          tracks.forEach(function (tr) {
            var t0 = together ? 0 : at, stop = 0; tr.items.forEach(function (it) { var a = t0 + (it[1] - X0) / LONG * T, len = it[2] / LONG * T, over = it[1] + it[2] > tr.end + 0.2; stop = Math.max(stop, it[1] + it[2] - X0); if (it[3] < 0) return; aah(it[3], a / 1000, over ? Math.max(0.3, (tr.end - it[1]) / LONG * T / 1000) : len / 1000 - 0.02, together ? 0.36 : 0.5); X.sk.after(a, function () { if (run !== me) return; sing[it[0]] = true; X.draw(); fx.fly(st, ['🎵', '🎶'][Math.floor(a / 90) % 2], [it[1] + 4, tr.y - 5], [it[1] + 9, tr.y - 17], { size: 5, high: 3, ms: 700 }); }); X.sk.after(a + len - 30, function () { if (run !== me) return; sing[it[0]] = false; if (over) { fell[it[0]] = true; aah(it[3], 0, 0.8, 0.5, true); fx.boom(st, 'dust', Math.min(94, tr.end + 4), tr.y + 8, { n: 12 }); } X.draw(); }); });
            var dur = Math.max(stop, tr.end - X0) / LONG * T; if (stop < tr.end - X0 - 0.2) { crickets((t0 + stop / LONG * T) / 1000 + 0.1); X.sk.after(t0 + stop / LONG * T + 60, function () { if (run === me) fx.note(st, X0 + stop + (tr.end - X0 - stop) / 2, tr.y - 2, 'chirp', '#c8ff9a'); }); } total = Math.max(total, t0 + dur); at += dur + 160;
          });
          var t = 0, ball = function () { // the ball follows the first track of a duet, or one log after the other
            if (run !== me) return; var tq = 0, q = null, i; for (i = 0; i < tracks.length && !q; i++) { var du = Math.max(tracks[i].end - X0, tracks[i].items.reduce(function (m, it) { return Math.max(m, it[1] + it[2] - X0); }, 0)) / LONG * T; if (together || t < tq + du + 160) q = [tracks[together ? tracks.length - 1 : i], t - (together ? 0 : tq)]; tq += du + 160; }
            if (t > total || !q) { W.set(''); run = 0; try { S.shell.look.music(true); } catch (e) { /* fine */ } if (done) done(); return; } var bx = X0 + q[1] / T * LONG, on2 = q[0].items.filter(function (it) { return bx >= it[1] && bx < it[1] + it[2]; })[0], f = on2 ? (bx - on2[1]) / on2[2] : 0, by = on2 ? q[0].y - 8 - Math.abs(Math.sin(f * Math.PI * Math.max(1, Math.round(on2[2] / 11)))) * 6 : q[0].y + 1; W.set(bx > 98 ? '' : D.circ(bx, by, 2.5, '#ffffff') + D.circ(bx, by, 2.5, 'none', 'stroke="#ffd23f" stroke-width=".9"')); t += 45; X.sk.after(45, ball); }; ball();
        };
        var hold = function () { run = 0; sing = {}; fell = {}; W.set(''); shown = false; };
        // ---------- worms to drag (twice) or to tap (duet)
        var place = function () {}, order = { verse: [], chorus: [] }, small = [];
        if (two) {
          ['verse', 'chorus'].forEach(function (z, i) { var q = st.zone({ id: z, x: X0 - 2, y: Y[i] - 8, w: LONG + 6, h: 16, layout: 'free', showLabel: false, label: 'The ' + z + ' log', accepts: function (s) { var have = sum(q.values()); return have < r.n && have + s.value <= r.n + 2; } }); q.el.style.cssText += ';background:none;border:0;box-shadow:none'; });
          // the pile in the grass: one spot for every length, longest first, in two rows
          var rows = [[], []], used = [0, 0]; Object.keys(r.worms).map(Number).sort(function (a, b) { return b - a; }).forEach(function (n) { var w = n * U, i = used[0] + w <= 89 && (used[0] <= used[1] || used[1] + w > 89) ? 0 : 1; rows[i].push(n); used[i] += w + 3; });
          rows.forEach(function (row, i) { var x = 50 - (used[i] - 3) / 2; row.forEach(function (n) { var w = n * U, c; if (w < 13) small.push(i ? [x + w / 2, 101.4, n] : [x + w + 4.4, 77.6, n]); for (c = 0; c < r.worms[n]; c++) (function (id, up) { sp[id] = X.g(st.sprite({ id: id, html: '', w: w, h: 11, x: x + w / 2 + up * 0.5, y: 86 + i * 14.5 - up * 0.8, z: 10, drag: true, value: n, label: 'A worm of ' + n + ' over ' + r.d, tap: function () { if (!live() || !sp[id].zone) return; st._pick(null); d.notes[id] = ((d.notes[id] || 0) + 1) % 6; hold(); aah(d.notes[id], 0, 0.4, 0.5); sp[id].pop(); X.draw(); } })); ids.push(id); })('w' + n + '_' + c, c); x += w + 3; }); });
          place = function () { // worms lie head to tail, in the order they were put down
            ['verse', 'chorus'].forEach(function (z, i) { var x = X0; order[z].forEach(function (s) { var w = s.value * U; s.moveTo(x + w / 2, Y[i] - 0.4); x += w; }); }); };
          st.on('change', function () {
            var moved = false; ['verse', 'chorus'].forEach(function (z) { var l = st.zones[z].sprites.slice().sort(function (a, b) { return a.x - a._w() / 2 - (b.x - b._w() / 2); }); if (l.map(function (s) { return s.id; }).join() !== order[z].map(function (s) { return s.id; }).join()) { if (l.length > order[z].length) { var fresh = l.filter(function (s) { return order[z].indexOf(s) < 0; })[0]; if (fresh) { if (d.notes[fresh.id] == null) d.notes[fresh.id] = (l.length * 2 + (z === 'chorus' ? 1 : 0)) % 6; aah(d.notes[fresh.id], 0, 0.35, 0.45); } } order[z] = l; moved = true; } });
            place(); if (!moved) return; d.one = order.verse.map(function (s) { return s.value; }); d.two = order.chorus.map(function (s) { return s.value; }); d.moved = true; hold(); if (!X.won()) X.say(X.askFor()); X.draw(); });
        } else {
          r.sizes.forEach(function (q, i) { X.g(st.sprite({ id: 's' + q, html: '', w: 22, h: 17, x: 14 + i * 24, y: 96, z: 10, label: 'A little worm of 1 over ' + q, tap: X.act(function () { hold(); if (d.size !== q) { if (d.n) { sound('chop'); fx.boom(st, 'dust', 50, Y[1], { n: 16 }); } d.size = q; d.n = 0; } if ((d.n + 1) / q > (r.minus ? 1 - r.b[0] / r.b[1] : 1) + 0.1) { sound('no'); X.say('No more room on the log!'); return; } d.n += 1; d.moved = true; aah([0, 2, 4, 3, 1, 5][d.n % 6], 0, 0.22, 0.45); }) })); });
          X.key('off', '↩ one off', 50, 34, false, 'Take the last little worm off', function () { hold(); if (d.n < 1) { sound('no'); return; } d.n -= 1; d.moved = true; sound('tick'); }, 4.4, 112, 10);
          K.touch(st, { x: 5, y: Y[1] - 8, w: 90, h: 16, z: 8, on: live, tap: function (x) { return d.size && x < X0 + (r.minus ? r.a[0] / r.a[1] : r.N / r.den) * LONG + 4 ? 's' + d.size : null; }, left: 'off', right: d.size ? 's' + d.size : null });
        }
        // ---------- the drawing
        var note = function (x, y, t, c, size, a) { return D.text(x, y, t, size || 4, c || '#ffffff', a, NIGHT); };
        var log = function (y, end, n, dn, name) { // the log ends where the bar ends: after that there is only air
          var g = P.grad(['#d9965a', '#a8653a', '#6b3a22']), i, w = end - X0, s = g.def + D.rect(X0 - 2, y + 4.4, w + 4, 6, 'rgba(20,0,30,.4)', 2.4) + D.rect(X0 - 2, y + 3.4, w + 3.4, 6, g.url, 2.2) + D.path('M' + (X0 + 6) + ' ' + (y + 6) + 'h' + w * 0.3 + 'M' + (X0 + w * 0.5) + ' ' + (y + 7.4) + 'h' + w * 0.28, 'none', 'stroke="#5a2f1a" stroke-width=".5" opacity=".6"') + D.oval(X0 + w + 1, y + 6.4, 1.5, 3, '#f1c48c', 'stroke="#8a4f2a" stroke-width=".5"') + D.oval(X0 + w + 1, y + 6.4, 0.7, 1.5, 'none', 'stroke="#8a4f2a" stroke-width=".4"');
          for (i = 0; dn && i <= n; i++) s += D.line(X0 + i * LONG / dn, y + 3.4, X0 + i * LONG / dn, y + (i === n ? 9.4 : 5.8), i === n ? '#ffe14d' : '#fff3dc', i === n ? 1 : 0.7); if (name) s += note(X0 - 1, y - 9, name, '#ffe14d', 4.2, 'start'); return s; };
        var plus = function (l, dn) { return l.length ? l.map(function (v) { return v + '/' + dn; }).join(' + ') : ''; };
        var folk = function () { var s = '', i; for (i = 0; i < crew.length; i++) s += '<g><g class="k-bob" style="animation-duration:' + (X.won() ? 0.5 : 2) + 's;animation-delay:-' + (i * 0.23).toFixed(2) + 's">' + D.pic(crew[i], 6.5 + (two ? (i * 41) % 10 : [0, 9, 1, 8, 0.4, 8.6, 1.4, 7.6, 3, 6][i % 10]) * 9.6, two ? 117 : 118.6, two ? 8.6 : 7.4) + '</g></g>'; return s; };
        var bigDuet = function () {
          var s = '', wa = r.a[0] / r.a[1] * LONG, wb = r.b[0] / r.b[1] * LONG, end = X0 + r.N / r.den * LONG + (r.minus ? wb : 0), y = Y[0]; s += note(X0 - 1, y - 10, r.minus ? 'the big worm' : 'the duet', '#ffe14d', 4.2, 'start') + log(y, r.minus ? X0 + wa : end, 0, 0, '');
          s += worm(X0, y, wa, { n: r.a[0], d: r.a[1], hat: hat(), sing: sing.a, color: '#b98bff' }) + (r.minus ? '' : worm(X0 + wa, y, wb, { n: r.b[0], d: r.b[1], hat: hat(), sing: sing.b, color: '#ff9a5c' }));
          // where the parts end, shining down to the little choir
          var y2 = Y[1]; s += (r.minus ? '' : D.line(X0 + wa, y + 9.6, X0 + wa, y2 - 6, '#b98bff', 0.8, 'stroke-dasharray="1.6 1.3"')) + D.line(end, y + 9.6, end, y2 + 9, '#ffe14d', 1, 'stroke-dasharray="1.8 1.3"'); s += log(y2, end, 0, 0, '') + note(X0 - 1, y2 - 10, 'the little choir', '#ffe14d', 4.2, 'start');
          var x = X0 + (r.minus ? wb : 0), u = d.size ? LONG / d.size : 0, i; if (r.minus) s += worm(X0, y2, wb, { n: r.b[0], d: r.b[1], sleep: true, color: '#8d9ab8', hat: hat() }) + note(X0 + 9, y2 - 6, 'z z', '#cfe0ff', 4); for (i = 0; i < d.n; i++) { var ww = worm(x + i * u, y2, u, { n: 1, d: u > 13 ? d.size : 0, hat: u > 9 ? hat() : '', sing: sing['c' + i], color: SKIN[d.size % 8 + 1] }); s += fell['c' + i] ? '<g transform="rotate(28 ' + (x + i * u) + ' ' + y2 + ') translate(3 7)">' + ww + '</g>' : '<g ' + (i === d.n - 1 && !run && !X.won() ? 'class="k-pop"' : '') + '>' + ww + '</g>'; }
          if (d.n) s += D.rect(66, y2 + 11.4, 28, 11, NIGHT, 3, 'opacity=".75" stroke="#ffffff" stroke-width=".5"') + K.txt(75, y2 + 18.6, d.n + ' of', 4.6, '#ffffff') + D.frac(86.5, y2 + 16.4, 1, d.size, 3.8, '#ffe14d'); return s;
        };
        var face = function (id) { var n = sp[id].value, w = n * U, q = d.notes[id] || 0, inn = !!sp[id].zone; return '<svg viewBox="0 0 ' + w + ' 11" style="width:100%;height:100%;overflow:visible">' + (fell[id] ? '<g transform="rotate(30 0 6) translate(4 8)">' : '<g>') + worm(0, 6 - (inn ? q * 0.34 - 0.8 : 0), w, { n: n, d: r.d, hat: hat(), sing: sing[id], color: SKIN[n] }) + (inn && !X.won() ? D.circ(w - 2.6, 10.6 - q * 0.34, 1.6, '#ffffff', 'opacity=".95"') + D.pic('🎵', w - 2.6, 10.6 - q * 0.34, 2.6) : '') + '</g></svg>'; };
        return {
          draw: function () {
            var s = '', i, end; if (!X.started()) { s = folk() + log(58, 92, 0, 0, '') + P.glow(50, 56, 40, hall[2], 0.3 + taps * 0.1) + '<g transform="translate(-6 -58) scale(1.12 2.02)">' + worm(14, 56, 72, { n: 6, hat: '', sleep: taps < 1, sing: !!sing.play, color: '#ff6f91' }) + '</g>' + (X.step() === 1 || taps ? D.pic(X.pick(), 16, 40, 14) : '') + (taps < 1 ? note(30, 38, 'z z z', '#cfe0ff', 6) : note(56, 38, ['', 'aah?', 'aaah!', 'AAAH!'][taps], '#ffe14d', 7)); V.set(s); return; }
            s = ''; if (two) {
              end = X0 + r.n * U; s += log(Y[0], end, r.n, r.d, 'verse') + log(Y[1], end, r.n, r.d, 'chorus'); [[d.one, Y[0]], [d.two, Y[1]]].forEach(function (q) { s += note(end + 1, q[1] - 9, q[0].length ? plus(q[0], r.d) : r.n + '/' + r.d + ' long', q[0].length ? (sum(q[0]) === r.n ? '#c8ff9a' : '#ffffff') : 'rgba(255,255,255,.8)', q[0].length > 5 ? 3.2 : 4, 'end'); if (q[0].length && sum(q[0]) < r.n) s += D.rect(X0 + sum(q[0]) * U + 0.6, q[1] - 5, (r.n - sum(q[0])) * U - 1.2, 9, 'none', 4, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.8 1.4" opacity=".6"'); });
              s += D.path('M0 79q12 -3 25 0t25 0 25 0 25 0v46H0z', '#2f7a4a', 'opacity=".5"') + P.grass(0, 79.6, 100, '#5fc46a', 40); if (!X.won()) small.forEach(function (q) { s += D.frac(q[0], q[1] + 9, q[2], r.d, 3.4, '#ffffff'); }); ids.forEach(function (id) { sp[id].set({ html: face(id), w: sp[id].value * U, h: 11 }); });
            } else { s += bigDuet(); r.sizes.forEach(function (q) { var w = LONG / q; st.sprites['s' + q].set({ html: '<div class="lk-key' + (d.size === q ? ' on' : '') + '" style="font-size:4cqw"><svg viewBox="0 0 22 17" style="width:100%;height:100%;overflow:visible">' + worm(11 - Math.min(19, w) / 2, 4.9, Math.min(19, w), { n: 1, hat: w > 9 ? hat() : '', color: SKIN[q % 8 + 1] }) + D.frac(11, 13.9, 1, q, 3.4, NIGHT) + '</svg></div>', w: 22, h: 17 }); }); }
            V.set(s + folk());
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || run) return null; if (!two) { if (d.size !== r.d) return [st.sprites['s' + r.d].x + 3, 103]; return d.n < r.n ? [st.sprites['s' + r.d].x + 3, 103] : d.n > r.n ? [54, 117] : null; }
            var a = d.one.slice(), b = d.two.slice(), w = sum(a) < r.n ? r.ways[0] : sum(b) < r.n ? r.ways[1] : null, have = sum(a) < r.n ? a : b; if (!w) return null; var need = w.filter(function (v) { var i = have.indexOf(v); if (i >= 0) { have.splice(i, 1); return false; } return true; })[0]; var q = need && ids.map(function (id) { return sp[id]; }).filter(function (s) { return s.value === need && !s.zone; }).pop(); return q ? [q.x + 3, q.y + 5] : null;
          },
          tracks: function () { if (two) return ['verse', 'chorus'].map(function (z, i) { var x = X0; return { y: Y[i], end: X0 + r.n * U, items: order[z].map(function (s) { var it = [s.id, x, s.value * U, d.notes[s.id] || 0]; x += s.value * U; return it; }) }; }); var wa = r.a[0] / r.a[1] * LONG, wb = r.b[0] / r.b[1] * LONG, end = X0 + (r.minus ? wa : wa + wb), i, c = [], x0 = X0 + (r.minus ? wb : 0), u = LONG / (d.size || 1); for (i = 0; i < d.n; i++) c.push(['c' + i, x0 + i * u, u, [0, 2, 3, 4, 3, 2][i % 6]]); if (r.minus) c.unshift(['zz', X0, wb, -1]); return [{ y: Y[0], end: end, items: [['a', X0, wa, 0]].concat(r.minus ? [] : [['b', X0 + wa, wb, 1]]) }, { y: Y[1], end: end, items: c }]; },
          miss: function () {
            shown = true; var a = sum(d.one || []), b = sum(d.two || []), v = two ? 0 : d.n * r.den - r.N * d.size; show(this.tracks(), !two);
            X.say(two ? (a < r.n || b < r.n ? 'Crickets! The ' + (a < r.n ? 'verse' : 'chorus') + ' stops too soon.' : a > r.n || b > r.n ? 'Aaaah! A worm fell off the end. Too long!' : 'Hey! The chorus is just the verse again.') : v < 0 ? 'Crickets! The little choir stops too soon.' : 'Aaaah! The little choir is too long.'); X.later(6200, function () { shown = false; fell = {}; X.say(X.askFor()); });
          },
          win: function () {
            var last = X.index === X.total - 1, c = [hall[2], hall[3], '#ffffff', '#ff7ab8'], me = this, more = ['🐜', '🐛', '🪲', '🐢', '🦔', '🐸', '🐭', '🦋']; ids.forEach(function (id) { sp[id].lock(); if (!sp[id].zone) sp[id].hide(); }); r.sizes && r.sizes.forEach(function (q) { st.sprites['s' + q].hide(); }); if (st.sprites.off) st.sprites.off.hide();
            if (!X.demo) { crew.push(more[X.index % 8], more[(X.index + 4) % 8]); } fx.flash(st, 'rgba(255,240,180,.6)'); X.sk.after(300, function () { show(me.tracks(), !two, function () { fx.boom(st, 'confetti', 50, 96, { n: 70, colors: c }); if (last) fx.finale(X, c); }); });
            [0, 700, 1400, 2100].forEach(function (ms, i) { X.sk.after(ms, function () { fx.boom(st, 'firework', [18, 82, 34, 66][i], [44, 40, 74, 72][i], { size: 0.8, colors: c }); }); }); X.say(last ? 'The meadow goes wild! Encore! Encore!' : two ? ['Same length, new song. Bravo!', 'A snail just threw a flower. Slowly.', 'Lovely! The beetles are crying.', 'Two ways, one beat. Bravo!'][X.index % 4] : ['They end together. Perfect!', 'Right on the beat. Bravo!', 'So tidy! The snail is clapping. Slowly.', 'Everyone stops together. Goosebumps!'][X.index % 4]);
          }
        };
      }
    });
  });
})();
