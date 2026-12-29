/* Sidekick game shell: monsterband. Monster Band, buskers on a street corner in the evening. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Every place in the row is one beat. You HEAR the pattern: b boom (drum), t ting (bell), c cha (maraca), h toot (horn); 1 2 3 are drums that are hit so many times;
   o s v are a round, a square and a pointed tambourine. After every win more windows light up and more neighbors listen.
     loop: 'btbtbtbt'                      drag the rope round the piece that repeats. The band plays that piece again and again under the row.   trap: 1
     loop: 'btcbtcbt', next: true          also send out the monster that plays next.                                     trap: [1, 'b']
     keep: 'btbtb', more: 2                send the monsters that keep the beat going.                                     trap: 'bb'
     make: 'bt', beats: 8                  make your own beat with these monsters. Any beat with a piece that repeats.     trap: 'btbbtttb'
     far: 'btcbtc', at: [8]                who plays beat 8? The road can be folded: when each row is one loop, a column is one monster.   trap: 'b' (the very next one)
   Round keys: one of the lines above; trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky (evening morning night), signs (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'evening', INK = '#3b1f4a', ROPE = '#ffd23f';
  var SKY = {
    evening: { sky: ['#4b3b8f', '#d9668f', '#ffb870'], ground: ['#c98f6d', '#8f5a5a'], walls: ['#c4586b', '#e39a5b', '#5f77b8', '#b86f9e', '#4f9a92'], glass: '#3a2f63' },
    morning: { sky: ['#63bff0', '#bfe9f7', '#fff0cf'], ground: ['#f0cf9f', '#cf9f74'], walls: ['#ff9f8a', '#ffd27a', '#8cc8e8', '#f5a8c4', '#9ad6a8'], glass: '#5c7f9e' },
    night: { sky: ['#101640', '#2c2a70', '#5b3f96'], ground: ['#5a4a8f', '#33285e'], walls: ['#46407f', '#5b3f7f', '#36508a', '#6a4480', '#33667f'], glass: '#1d1a40', stars: true }
  };
  // the windows of the houses over the street: [x, y]. Neighbors come to them one after the other
  var WIN = [[31, 41], [69, 41], [50, 33.5], [12, 38], [88, 38], [40, 33.5], [60, 33.5], [21, 31], [79, 31], [50, 44], [5, 31], [95, 31]], FOLK = ['👵', '🐱', '👦', '🐶', '👧', '👴', '🐰', '👩', '🐼', '👨', '🐸', '🐵'];

  // ------------------------------------------------------------ the players
  var MON = { b: ['boom', '#ff6b4a', 0, '🥁', 0.6], t: ['ting', '#f7b916', 1, '🔔', 0.5], c: ['cha', '#3cbf7c', 2, '🪇', 0.62], h: ['toot', '#a06bf5', 3, '🎺', 0.62] }, NUM = { 1: '#ff6b4a', 2: '#1fa8b8', 3: '#a06bf5' }, SHAPE = { o: ['ring', '#f7b916'], s: ['square', '#3f8fe0'], v: ['point', '#ff6fa3'] };
  var nameOf = function (c) { return MON[c] ? MON[c][0] : NUM[c] ? c : SHAPE[c][0]; };
  // one player standing on (x, y), about 10 wide and 13 tall at s = 1. o: mood, up (hop), fall (degrees), word (its sound under it), more
  var dance = false;
  var item = function (c, x, y, s, o) {
    o = o || {}; if (dance && !o.fall && !fx.calm) o.more = 'class="k-bob" style="animation-duration:.5s;animation-delay:-' + (x * 0.017 % 0.5).toFixed(2) + 's"'; var z = '', m = MON[c], g;
    if (m) z = P.monster(0, 0, m[4], m[1], o.mood || 'happy', m[2]) + D.pic(m[3], c === 'h' ? 2.600 : 0, c === 'c' ? -2.200 : -1.900, 5.200);
    else if (NUM[c]) { g = P.grad([P.dark(NUM[c], 0.12), P.light(NUM[c], 0.25), NUM[c], P.dark(NUM[c], 0.22)], 'flat'); z = g.def + D.oval(0, 0.300, 5.200, 0.9, 'rgba(20,10,35,.25)') + D.path('M-4.600 -8v7.200q4.600 2 9.200 0v-7.200z', g.url) + D.path('M-4.600 -1q4.600 2 9.200 0', 'none', 'stroke="#ffe6b0" stroke-width=".9"') + D.oval(0, -8, 4.600, 1.500, '#fff8ea', 'stroke="#ffe6b0" stroke-width=".6"') + K.txt(0, -1.900, c, 6.200, '#ffffff') + D.pic('🥢', 0, -10, 0.01); }
    else { g = P.grad([P.light(SHAPE[c][1], 0.35), SHAPE[c][1], P.dark(SHAPE[c][1], 0.12)]); var body = c === 'o' ? D.circ(0, -5.600, 5, g.url, 'stroke="#ffffff" stroke-width=".8"') : c === 's' ? D.rect(-4.600, -10, 9.200, 9.200, g.url, 1, 'stroke="#ffffff" stroke-width=".8"') : D.poly([[0, -11.600], [5.500, -1], [-5.500, -1]], g.url, 'stroke="#ffffff" stroke-width=".8"'); z = g.def + D.oval(0, 0.200, 4.800, 0.800, 'rgba(20,10,35,.25)') + body + P.face(0, c === 'v' ? -5 : -6.600, 0.720, o.mood || 'happy'); }
    return '<g transform="translate(' + x.toFixed(2) + ' ' + (y - (o.up || 0)).toFixed(2) + ') scale(' + s + ')' + (o.fall ? ' rotate(' + o.fall + ')' : '') + '"><g ' + (o.more || '') + '>' + z + '</g></g>' + (o.word ? D.text(x, y + 4.300 * s, nameOf(c), 3.100 * s, INK) : '');
  };
  // every player has one voice, and nothing else plays at the same time. Off when the sound button is off
  var ac = null, hit = function (c, late) {
    try {
      if (document.querySelector('.lk-mute path[d^="M16 9.5"]')) return; var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); if (ac.state === 'suspended') ac.resume();
      var t0 = ac.currentTime + 0.01 + (late || 0) / 1000, out = function (node, t, v, d) { var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); node.connect(g); g.connect(ac.destination); }, osc = function (type, f, t, v, d, to) { var o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d * 0.7); out(o, t, v, d); o.start(t); o.stop(t + d + 0.03); };
      var hiss = function (t, v, d, f) { var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), q = b.getChannelData(0), i; for (i = 0; i < n; i++) q[i] = Math.random() * 2 - 1; var s = ac.createBufferSource(), k = ac.createBiquadFilter(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = 0.9; s.connect(k); out(k, t, v, d); s.start(t); };
      var boom = function (t, f) { osc('sine', f || 150, t, 0.55, 0.26, (f || 150) / 3); hiss(t, 0.1, 0.03, 1800); }, i;
      if (c === 'b') boom(t0); else if (c === 't') { osc('sine', 1568, t0, 0.22, 0.6); osc('sine', 4320, t0, 0.06, 0.25); } else if (c === 'c') { hiss(t0, 0.3, 0.07, 6500); hiss(t0 + 0.09, 0.4, 0.09, 7500); } else if (c === 'h') { osc('sawtooth', 380, t0, 0.13, 0.26, 392); osc('square', 588, t0, 0.05, 0.24); }
      else if (NUM[c]) for (i = 0; i < +c; i++) boom(t0 + i * 0.13, [0, 150, 190, 230][+c]); else if (c === 'o') { osc('triangle', 784, t0, 0.25, 0.3); hiss(t0, 0.1, 0.1, 7000); } else if (c === 's') { osc('triangle', 330, t0, 0.3, 0.26); hiss(t0, 0.1, 0.05, 2500); } else if (c === 'v') { osc('triangle', 1175, t0, 0.22, 0.35); hiss(t0, 0.08, 0.12, 9000); }
      else if (c === 'scratch') { hiss(t0, 0.35, 0.16, 1400); osc('sawtooth', 520, t0, 0.07, 0.18, 90); }
    } catch (e) { /* no sound on this device */ }
  };
  var hush = function () { try { S.shell.look.music(false); } catch (e) { /* the beat is the music here */ } };

  K.look('monsterband', { world: 'none|none|0||wood|0', host: '👾', fx: 'zing',
    face: function (m) { var c = '#4a7df0', a = P.grad([P.light(c, 0.45), c, P.dark(c, 0.2)], 'ball'), i, s = a.def; for (i = 0; i < 14; i++) s += D.poly([[50 + 40 * Math.cos(i / 14 * 6.283 - 0.2), 56 + 36 * Math.sin(i / 14 * 6.283 - 0.2)], [50 + 49 * Math.cos(i / 14 * 6.283), 56 + 44 * Math.sin(i / 14 * 6.283)], [50 + 40 * Math.cos(i / 14 * 6.283 + 0.2), 56 + 36 * Math.sin(i / 14 * 6.283 + 0.2)]], c); s += D.oval(50, 56, 42, 38, a.url) + '<g transform="translate(50 50) scale(6.300)">' + P.face(0, 0, 1, m === 'oh' ? 'wow' : 'happy') + '</g>' + D.oval(24, 68, 6, 4, '#ff8fb0', 'opacity=".6"') + D.oval(76, 68, 6, 4, '#ff8fb0', 'opacity=".6"'); return s + D.path('M12 52Q12 12 50 12t38 40', 'none', 'stroke="#2b1b45" stroke-width="7"') + D.rect(4, 44, 15, 27, '#ff6b4a', 6, 'stroke="#2b1b45" stroke-width="2.500"') + D.rect(81, 44, 15, 27, '#ff6b4a', 6, 'stroke="#2b1b45" stroke-width="2.500"') + (m === 'yay' ? D.path('M20 14l-6 -8M80 14l6 -8M50 6V-2', 'none', 'stroke="#ffd23f" stroke-width="4"') : ''); },
    art: function (p) {
      var c = SKY[sky] || SKY.evening, T = p.T, o = p.top, g = P.grad(c.sky), r = P.grad(c.ground), s = g.def + r.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, j, y = o + 57;
      if (c.stars) { for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * 60, 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"'); s += P.moon(74, o - 8, 4.400); } else if (sky === 'morning') s += P.sun(74, o - 8, 4.200) + P.cloud(24, o - 7, 0.8, '#ffffff'); else s += D.circ(74, o - 7, 9, '#ffe9b0', 'opacity=".25"') + D.circ(74, o - 7, 5.500, '#fff0c4');
      // five tall houses in a row, with dark windows
      [[0, 17, 38], [17, 20, 44], [37, 26, 41], [63, 20, 45], [83, 17, 39]].forEach(function (h, k) { var w = P.grad([P.light(c.walls[k], 0.16), c.walls[k], P.dark(c.walls[k], 0.14)]), top = y - h[2]; s += w.def + D.rect(h[0], top, h[1], h[2], w.url) + (k % 2 ? D.poly([[h[0] - 1, top + 0.500], [h[0] + h[1] / 2, top - 8], [h[0] + h[1] + 1, top + 0.500]], P.dark(c.walls[k], 0.35)) : D.rect(h[0] - 0.600, top - 2.200, h[1] + 1.200, 2.600, P.dark(c.walls[k], 0.35), 0.600)); for (j = 0; j < 5; j++) s += D.rect(h[0] + 1.500 + p.rnd() * (h[1] - 5), top + 3 + p.rnd() * (h[2] - 8), 2.400, 0.900, P.dark(c.walls[k], 0.12), 0.300); });
      WIN.forEach(function (w) { s += D.rect(w[0] - 4, o + w[1] - 4.600, 8, 9, 'rgba(255,255,255,.22)', 1.400) + D.rect(w[0] - 3.300, o + w[1] - 3.900, 6.600, 7.600, c.glass, 1); });
      s += D.path('M0 ' + y + 'H100V' + T + 'H0Z', r.url) + D.rect(0, y, 100, 1.600, P.dark(c.ground[0], 0.25)); for (i = 0; i < 9; i++) for (j = 0; j < 13; j++) s += D.oval((j + (i % 2) * 0.5) * 8.300, y + 5 + i * 7.600, 3.600, 2.300, '#ffffff', 'opacity=".07"');
      // awnings, lamps and a string of lights
      s += [[1, 14, '#e4572e'], [40, 20, '#1fa8b8'], [85, 14, '#e4a02e']].map(function (a) { var q = ''; for (i = 0; i < a[1] / 2; i++) q += D.path('M' + (a[0] + i * 2) + ' ' + (y - 7) + 'h2v3.400q-1 1.600 -2 0z', i % 2 ? '#fff6e6' : a[2]); return q + D.rect(a[0] + 1, y - 4, a[1] - 2, 4, 'rgba(30,14,50,.45)'); }).join('');
      return s + P.lamp(18, y + 2, 0.950) + P.lamp(82, y + 2, 0.950);
    } });

  // ------------------------------------------------------------ the pattern itself
  var unitOf = function (q) { var u, i, ok; for (u = 1; u <= q.length; u++) { ok = true; for (i = u; i < q.length; i++) if (q[i] !== q[i - u]) { ok = false; break; } if (ok) return u; } return q.length; }, at = function (q, i) { return q[i % unitOf(q)]; }, kinds = function (q) { return q.split('').filter(function (c, i) { return q.indexOf(c) === i; }); };
  var word = function (q) { return q.split('').map(nameOf).join(', '); }, valid = function (q) { return typeof q === 'string' && q.length > 0 && /^([btch]+|[123]+|[osv]+)$/.test(q); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  // the bench: players you can drag to a place, or just tap
  var bench = function (X, list, xs, y, take, w) {
    var st = X.stage; list.forEach(function (c, i) {
      var W = w || 15, sp = X.g(st.sprite({ id: 'm' + i, kind: 'mon', value: i, drag: true, w: W, h: 16.500, x: xs[i], y: y, z: 9, label: 'Send ' + nameOf(c), html: '<div class="lk-key"><svg viewBox="-8 -14.500 16 19" style="width:92%;height:92%">' + item(c, 0, 0, 1) + K.txt(0, 4.100, MON[c] ? nameOf(c) : '', 3.600, INK) + '</svg></div>' })), from = null;
      sp.el.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; }); sp.el.addEventListener('click', function (e) { if (st.locked || (from && e.clientX && Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) > 9)) return; if (st.picked) st._pick(null); X.act(function () { take(i, -1, [xs[i], y]); })(sp); st.changed(); });
    });
  };
  var drop = function (X, id, x, y, w, h, spot, take) { X.stage.zone({ id: id, x: x, y: y, w: w, h: h, look: 'ghost', showLabel: false, label: 'On the beat', layout: 'free', accepts: 'mon', z: 4, onDrop: function (sp) { var from = [sp.x, sp.y]; sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () { take(sp.value, spot, from); })(sp); } }).el.style.opacity = 0; };
  var spotOn = function (x, y, w) { return D.oval(x, y, w * 0.44, 1.900, 'rgba(255,255,255,.22)', 'stroke="rgba(255,255,255,.75)" stroke-width=".5" stroke-dasharray="1.300 1"'); };
  var KIND = {};

  // ---- loop: rope the piece that repeats, then hear it again and again under the row
  KIND.loop = {
    read: function (o, bad) { var u = valid(o.loop) ? unitOf(o.loop) : 0, tr = [].concat(o.trap); if (!u || o.loop.length > 9 || o.loop.length < 2 * u) bad('`loop` must show its piece at least two times, 9 beats at most'); if (!int(tr[0], 1, 6) || (o.next && !valid(tr[1])) || (tr[0] === u && (!o.next || tr[1] === at(o.loop, o.loop.length)))) bad('needs a `trap` that is not the answer: beats in the rope, and with `next` also a monster'); return { q: o.loop, u: u, next: o.next ? at(o.loop, o.loop.length) : '', all: kinds(o.loop), trap: tr }; },
    data: function () { return { n: 0, next: '' }; }, say: function (G) { return G.r.next ? 'Rope the piece that repeats, then send who comes next!' : 'Pull the rope round the piece that plays again and again!'; }, ask: function (G) { return G.r.next ? 'Which piece repeats? And who plays next?' : 'Which piece repeats? Put the rope round it!'; },
    action: 'Play it!', win: function (G) { return 'The loop is ' + word(G.r.q.slice(0, G.r.u)) + '. Again and again!'; }, why: function (G) { return 'Go on until the row starts all over again. Stop just before that.'; },
    steps: function (G, slip) { var r = G.r, n = slip ? r.trap[0] : r.u, w = slip ? r.trap[1] : r.next, out = [{ tap: 'more', times: n }]; if (r.next) out.push({ tap: 'm' + r.all.indexOf(w) }); return out; }, ready: function (r, d) { return d.n > 0 && (!r.next || !!d.next); },
    check: function (r, d) { return d.n === r.u && d.next === r.next; }, trap: function (r, d) { return d.n === r.trap[0] && (!r.next || d.next === r.trap[1]); },
    lesson: function (G) { var r = G.r; return ['Listen: ' + word(r.q.slice(0, Math.min(r.q.length, r.u * 2))) + '.', { at: Math.max(1, r.u - 1), say: 'After ' + word(r.q.slice(0, r.u)) + ' it starts over.' }].concat(r.next ? [{ at: r.u, say: 'So the next one is ' + nameOf(r.next) + '.' }] : [{ at: r.u, say: 'That piece is the loop. The rope stops there.' }]); },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, N = r.q.length + (r.next ? 1 : 0), w = Math.min(13.600, 95 / N), x0 = 50 - N * w / 2, s = Math.min(1.220, w / 10.100), Y1 = 72, Y2 = 95.500, cx = function (i) { return x0 + (i + 0.5) * w; }, max = Math.min(6, r.q.length - 1), beat = -1, trip = -1, top1 = -1;
      var set = function (n) { d.n = n; d.moved = n > 0; E.go = false; beat = trip = top1 = -1; E.calm(); if (n) hit(r.q[n - 1]); };
      X.key('less', r.next ? '◀' : '◀ rope', r.next ? 9.500 : 32, r.next ? 14 : 26, false, 'Make the rope shorter', function () { if (d.n < 1) { sound('no'); return; } set(d.n - 1); }, r.next ? 5.400 : 4.800, 108, 13); X.key('more', r.next ? '▶' : 'rope ▶', r.next ? 26 : 68, r.next ? 14 : 26, true, 'Make the rope longer', function () { if (d.n >= max) { sound('no'); return; } set(d.n + 1); }, r.next ? 5.400 : 4.800, 108, 13);
      var take = function (i, spot, from) { d.next = r.all[i]; d.moved = true; E.go = false; beat = trip = top1 = -1; E.calm(); hit(d.next); fx.fly(st, '', from, [cx(N - 1), Y1 - 6], { html: '<svg viewBox="-8 -15 16 18">' + item(d.next, 0, 0, 1) + '</svg>', size: 12, ms: 300 }); };
      if (r.next) { bench(X, r.all, r.all.length > 2 ? [51, 69, 87] : [60, 80], 107.500, take); drop(X, 'next', cx(N - 1) - 7, 52, 14, 28, 0, take); }
      K.touch(st, { x: 1, y: 56, w: r.next ? 98 - w : 98, h: 27, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [Math.max(5, x0 + d.n * w + 0.500), 66]; }, value: function () { return d.n; }, want: function (px) { return Math.max(1, Math.min(max, Math.round((px - x0) / w + 0.150))); }, set: function (v) { X.wave += 1; set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      var rope = function (a, b, y, h, on, t) { return D.rect(a + 0.200, y, b - a - 0.400, h, on ? 'rgba(255,210,63,.13)' : 'rgba(255,255,255,.08)', 3.400, 'stroke="' + (on ? '#7a4a12' : 'rgba(255,255,255,.75)') + '" stroke-width="' + (on ? 1.900 : 0.600) + '"' + (on ? '' : ' stroke-dasharray="1.800 1.400"')) + (on ? D.rect(a + 0.200, y, b - a - 0.400, h, 'none', 3.400, 'stroke="' + ROPE + '" stroke-width="1.200" stroke-dasharray="2.200 .7"') : '') + (t ? P.plank((a + b) / 2, y, Math.min(b - a + 4, 14), 4.800, t, 3.600) : ''); };
      return {
        draw: function () {
          var z = '', i, show = (X.teach >= 1 || X.help) && !E.go, L = r.q.length;
          for (i = 0; i < L; i++) z += item(r.q[i], cx(i), Y1, s, { up: i === beat || i === top1 ? 4 : 0, mood: trip >= 0 && i === trip ? 'wow' : i === beat || i === top1 ? 'happy' : 'happy', word: true });
          if (r.next) z += d.next ? item(d.next, cx(L), Y1, s, { word: true, fall: E.bad === 'next' ? 70 : 0, up: beat === L ? 4 : 0 }) : spotOn(cx(L), Y1, w) + D.text(cx(L), Y1 - 4, '?', 9, '#ffffff', 'middle', INK);
          if (show && d.n > 0) for (i = d.n; i < L; i += d.n) z += rope(x0 + i * w, x0 + Math.min(L, i + d.n) * w, 53, 27.400, false);
          z += d.n ? rope(x0, x0 + d.n * w, 53, 27.400, true, 'loop') : D.path('M' + (x0 + 0.500) + ' 54q-2.500 12 0 23', 'none', 'stroke="#7a4a12" stroke-width="2"') + D.path('M' + (x0 + 0.500) + ' 54q-2.500 12 0 23', 'none', 'stroke="' + ROPE + '" stroke-width="1.200" stroke-dasharray="2 .7"') + D.arrow(x0 + 3, 79.500, x0 + 17, 79.500, '#ffffff', 1.300, 'class="k-glow"');
          // under the row: the roped piece, over and over
          z += D.rect(1, 81.600, 98, 16.800, 'rgba(40,16,50,.35)', 3); if (!E.go) z += K.txt(50, 91.600, d.n ? 'the loop plays here' : '', 4, 'rgba(255,255,255,.8)');
          if (E.go) for (i = 0; i <= Math.min(beat, L - 1); i++) { if (d.n && i % d.n === 0 && i) z += D.line(x0 + i * w, 83, x0 + i * w, 97, ROPE, 0.700, 'stroke-dasharray="1.500 1"'); z += item(r.q[i % d.n], cx(i), Y2, Math.min(1, s * 0.920), { up: i === beat && trip < 0 ? 3 : 0, fall: i === trip ? 74 : 0, more: i === beat && !fx.calm ? 'class="k-pop"' : '' }); }
          return z;
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.moved && !X.help) return null; return d.n !== r.u ? [d.n ? x0 + d.n * w : x0 + 2, 67] : r.next && d.next !== r.next ? [(r.all.length > 2 ? [51, 69, 87] : [60, 80])[r.all.indexOf(r.next)], 111] : null; },
        run: function (won) {
          var L = r.q.length, stop = L, i; for (i = 0; i < L; i++) if (r.q[i % d.n] !== r.q[i]) { stop = i; break; } E.go = true; trip = beat = -1; E.bad = ''; hush();
          E.seq(Math.min(L, stop + 1), 330, function (k) { beat = k; if (k === stop) { trip = k; hit('scratch'); fx.shake(st, 0.6); } else { hit(r.q[k]); fx.boom(st, 'ring', cx(k), Y1 - 6, { size: 0.450, colors: [ROPE] }); } }, function () {
            if (won) { beat = L; if (r.next) hit(r.next); X.say(r.next ? 'Yes! Next comes ' + nameOf(r.next) + '.' : 'That is the loop! It fits every time.'); E.party(); return; }
            if (stop < L) X.say('Oh! The rope plays ' + nameOf(r.q[stop % d.n]) + ', the band plays ' + nameOf(r.q[stop]) + '.'); else if (d.n > r.u) X.say('It fits, but that is ' + (d.n / r.u === 2 ? 'two loops' : 'more than one loop') + '. Make the rope shorter!'); else { E.bad = 'next'; hit('scratch'); X.say('The loop is right! But ' + nameOf(d.next) + ' is not next.'); }
          }, 300);
        },
        miss: function () { E.back = function () { E.go = false; E.bad = ''; beat = trip = -1; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }, listen: function () { E.seq(r.q.length, 330, function (k) { top1 = k; hit(r.q[k]); }, function () { top1 = -1; }, 200); }
      };
    }
  };

  // ---- keep: go on with the beat.   make: a beat of your own
  var road = function (X, E, o) {   // one row of beats with open places. o: q (given), n (all places), list (bench), check info
    var r = X.r, d = X.d, st = X.stage, N = o.n, w = Math.min(14.600, 95 / N), x0 = 50 - N * w / 2, s = Math.min(1.450, w / 10.100), Y = o.y, g0 = o.q.length, cx = function (i) { return x0 + (i + 0.5) * w; }, beat = -1, trip = -1, last = -1, xs = o.list.length > 2 ? [17, 37, 57] : [22, 46];
    var take = function (i, spot, from) { if (g0 + d.p.length >= N) { sound('no'); X.say('All the places are full. Play it!'); return; } var c = o.list[i], k = g0 + d.p.length; d.p += c; d.moved = true; last = k; E.go = false; beat = trip = -1; E.calm(); hit(c); fx.fly(st, '', from, [cx(k), Y - 6], { html: '<svg viewBox="-8 -15 16 18">' + item(c, 0, 0, 1) + '</svg>', size: 12, ms: 280 }); };
    bench(X, o.list, xs, 107.500, take, 17); drop(X, 'road', 2, Y - 18, 96, 26, -1, take);
    X.key('undo', '↩', 84, 18, false, 'Take the last one back', function () { if (!d.p.length) { sound('no'); return; } d.p = d.p.slice(0, -1); d.moved = d.p.length > 0; last = -1; E.go = false; beat = trip = -1; E.calm(); sound('tick'); }, 6, 107.500, 14);
    return { cx: cx, w: w, Y: Y, s: s, xs: xs, N: N,
      row: function (groups) { var z = D.rect(1, Y + 2.400, 98, 2.600, 'rgba(40,16,50,.28)', 1.300), i, q = o.q + d.p, col; for (i = 0; groups && i < N; i += groups) z += D.rect(x0 + i * w + 0.300, Y - 15 * s, Math.min(groups, N - i) * w - 0.600, 15 * s + 8, 'rgba(255,210,63,' + (Math.floor(i / groups) % 2 ? '.12' : '.26') + ')', 3, 'stroke="' + ROPE + '" stroke-width=".7" stroke-dasharray="1.800 1.300"');
        for (i = 0; i < N; i++) { if (i >= g0) z += spotOn(cx(i), Y, w); if (i < q.length) { var fell = trip >= 0 && i >= trip; z += item(q[i], cx(i), Y, s, { word: !fell && !!MON[q[i]], up: i === beat && !fell ? 4.500 : 0, fall: fell ? 72 : 0, mood: fell ? 'wow' : 'happy', more: i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.25s"' : fell && !fx.calm ? 'class="k-shake"' : '' }); } else z += D.text(cx(i), Y - 3, '?', 7.500, '#ffffff', 'middle', INK); } return z; },
      play: function (n, stop, then) { var q = o.q + d.p; last = -1; E.go = true; beat = trip = -1; hush(); E.seq(Math.min(n, stop + 1), o.q && NUM[q[0]] ? 420 : 320, function (k) { beat = k; if (k === stop) { trip = k; hit('scratch'); fx.shake(st, 0.8); } else { hit(q[k]); fx.boom(st, 'ring', cx(k), Y - 6, { size: 0.450, colors: [ROPE] }); } }, function () { if (stop >= n) beat = -1; then(); }, 280); }, clear: function () { E.go = false; beat = trip = -1; }, listen: function () { E.seq(g0, 320, function (k) { beat = k; hit(o.q[k]); }, function () { beat = -1; }, 200); } };
  };
  KIND.keep = {
    read: function (o, bad) { if (!valid(o.keep) || !int(o.more, 1, 4) || o.keep.length + o.more > 10 || unitOf(o.keep) * 2 > o.keep.length + 1) bad('`keep` shows the piece about two times, and `more` is 1 to 4 (10 beats at most)'); var a = '', i; for (i = 0; i < o.more; i++) a += at(o.keep, o.keep.length + i); if (!valid(o.trap) || o.trap.length !== o.more || o.trap === a) bad('needs a `trap` of ' + o.more + ' that is not ' + a); return { q: o.keep, more: o.more, ans: a, trap: o.trap, all: kinds(o.keep).sort(), u: unitOf(o.keep) }; },
    data: function () { return { p: '' }; }, say: function () { return 'Send the ones that keep the beat going!'; }, ask: function (G) { return NUM[G.r.q[0]] ? 'The drums play ' + G.r.q.slice(0, G.r.u).split('').join(', ') + '. Keep the beat going!' : 'Who comes next? Keep the beat going!'; }, action: 'Play it!',
    win: function (G) { return 'It goes on: ' + word(G.r.ans) + '. The same piece again!'; }, why: function (G) { return 'Say it aloud: ' + word(G.r.q.slice(0, G.r.u)) + '. Then say it again!'; }, steps: function (G, slip) { return (slip ? G.r.trap : G.r.ans).split('').map(function (c) { return { tap: 'm' + G.r.all.indexOf(c) }; }); },
    ready: function (r, d) { return d.p.length === r.more; }, check: function (r, d) { return d.p === r.ans; }, trap: function (r, d) { return d.p === r.trap; },
    lesson: function (G) { var r = G.r, k = r.q.length % r.u; return ['The piece is ' + word(r.q.slice(0, r.u)) + '.', { at: 0, say: k ? 'Now it is at ' + nameOf(r.q[r.q.length - 1]) + '.' : 'Now it starts all over.' }, { at: 1, say: 'Then ' + word(r.ans.slice(1) || at(r.q, r.q.length + 1)) + '. Always the same piece.' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, R = road(X, E, { q: r.q, n: r.q.length + r.more, list: r.all, y: 82 });
      return { listen: R.listen, draw: function () { return R.row(X.teach >= 1 || X.help ? r.u : 0) + (X.teach >= 1 || X.help ? P.plank(R.cx(0) - R.w / 2 + r.u * R.w / 2, 82 - 15.600 * R.s, 18, 5, 'one loop', 3.600) : ''); },
        point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.p.length && !X.help) return null; var k = d.p.length; return k && d.p !== r.ans.slice(0, k) ? [87, 112] : k < r.more ? [R.xs[r.all.indexOf(r.ans[k])], 111] : null; },
        run: function (won) { var i, stop = 99; for (i = 0; i < r.more; i++) if (d.p[i] !== r.ans[i]) { stop = r.q.length + i; break; } R.play(R.N, stop, function () { if (won) { X.say('What a beat! It never stops.'); E.party(); } else X.say('Oops! The beat wants ' + nameOf(r.ans[stop - r.q.length]) + ' there, not ' + nameOf(d.p[stop - r.q.length]) + '.'); }); },
        miss: function () { E.back = function () { R.clear(); E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); } };
    }
  };
  var repeats = function (q) { var u = unitOf(q); return kinds(q).length > 1 && u * 2 <= q.length; };
  KIND.make = {
    read: function (o, bad) { if (!valid(o.make) || o.make.length < 2 || o.make.length > 3 || !int(o.beats, 6, 9) || !valid(o.trap) || o.trap.length !== o.beats || repeats(o.trap)) bad('needs `make` (2 or 3 players), `beats` (6 to 9) and a `trap` with no piece that repeats'); return { all: o.make.split(''), n: o.beats, trap: o.trap }; },
    data: function () { return { p: '' }; }, say: function () { return 'Make a short piece, then the very same piece again!'; }, ask: function (G) { return 'Your own beat! Fill all ' + G.r.n + ' places with a piece that repeats.'; }, action: 'Play it!', win: function () { return 'Your own beat! The same piece comes again and again.'; }, why: function () { return 'Pick a short piece, like boom, ting. Then do just that again.'; },
    steps: function (G, slip) { var r = G.r, i, q = ''; for (i = 0; i < r.n; i++) q += r.all[i % r.all.length]; return (slip ? r.trap : q).split('').map(function (c) { return { tap: 'm' + r.all.indexOf(c) }; }); }, ready: function (r, d) { return d.p.length === r.n; }, check: function (r, d) { return d.p.length === r.n && repeats(d.p); }, trap: function (r, d) { return d.p === r.trap; },
    lesson: function (G) { var a = word(G.r.all.join('')); return ['First a short piece: ' + a + '.', { at: G.r.all.length, say: 'Now the very same piece again: ' + a + '.' }, { at: G.r.all.length * 2, say: 'And again, until the row is full.' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, R = road(X, E, { q: '', n: r.n, list: r.all, y: 82 }), found = 0;
      return { draw: function () { return R.row(found) + (found ? P.plank(R.cx(0) - R.w / 2 + found * R.w / 2, 82 - 15.600 * R.s, 18, 5, 'your loop', 3.400) : ''); }, point: function () { return (X.teach >= 2 || X.help) && d.p.length < r.n ? [R.xs[d.p.length % r.all.length], 111] : null; },
        run: function (won) { var i, u, stop = 99, q = d.p; if (!won) { if (kinds(q).length < 2) stop = r.n; else for (u = 2, stop = 0; u <= 4; u++) { for (i = u; i < r.n && q[i] === q[i - u]; i++) { /* it still fits */ } if (i > stop) stop = Math.min(i, r.n - 1); } } R.play(r.n, stop, function () { if (won) { found = unitOf(q); X.memo.song = q; X.say('Your loop is ' + word(q.slice(0, found)) + '. The street loves it!'); E.party(); } else X.say(kinds(q).length < 2 ? 'Only ' + nameOf(q[0]) + '? Use two different sounds!' : 'Hmm, here it stops being the same. Make it repeat!'); }); },
        miss: function () { E.back = function () { R.clear(); E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); } };
    }
  };

  // ---- far: a beat far down the road. Fold the road until every row is one loop
  KIND.far = {
    read: function (o, bad) { var u = valid(o.far) ? unitOf(o.far) : 0, a = o.at || []; if (!u || o.far.length > 7 || u > 3 || a.length < 1 || a.length > 2 || !a.every(function (n) { return int(n, o.far.length + 1, 12); })) bad('needs `far` (up to 7 beats, a piece of 2 or 3) and `at`: one or two beats after it, up to 12'); var ans = a.map(function (n) { return at(o.far, n - 1); }).join(''); if (!valid(o.trap) || o.trap.length !== a.length || o.trap === ans) bad('needs a `trap` that is not ' + ans); return { q: o.far, u: u, at: a, ans: ans, trap: o.trap, all: kinds(o.far) }; },
    data: function () { return { p: ['', ''], w: 5 }; }, say: function () { return 'Fold the road, then send a monster to the light!'; }, ask: function (G) { var a = G.r.at; return a[1] ? 'Lights on beat ' + a[0] + ' and beat ' + a[1] + '. Who will stand there?' : 'The light shines on beat ' + a[0] + '. Who will play there?'; }, action: 'Play it!',
    win: function (G) { var r = G.r; return 'Beat ' + r.at[0] + ' is ' + nameOf(r.ans[0]) + (r.at[1] ? ', beat ' + r.at[1] + ' is ' + nameOf(r.ans[1]) : '') + '. You knew before it played!'; }, why: function (G) { var r = G.r; return 'That one plays beat ' + (r.q.length + 1) + '. Count on to beat ' + r.at[0] + '!'; },
    steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, out = [], k = 5 - r.u; if (!slip) out.push({ tap: 'thin', times: k }); return out.concat(v.split('').map(function (c) { return { tap: 'm' + r.all.indexOf(c) }; })); }, ready: function (r, d) { return !!d.p[0] && (r.at.length < 2 || !!d.p[1]); }, check: function (r, d) { return d.p.join('') === r.ans; }, trap: function (r, d) { return d.p.join('') === r.trap; },
    lesson: function (G) { var r = G.r, n = r.at[0], k = Math.floor((n - 1) / r.u); return ['The loop has ' + r.u + ' beats: ' + word(r.q.slice(0, r.u)) + '.', { at: 1, say: 'Fold the road so each row is one loop.' }, { at: 5 - r.u, say: 'Look up from beat ' + n + '. It is under ' + nameOf(r.ans[0]) + '!' }]; },
    scene: function (X, E) {
      var r = X.r, d = X.d, st = X.stage, N = 12, from = d.w, k = 1, beat = -1, clash = -1, active = 0, xs = r.all.length > 2 ? [48, 67, 86] : [56, 80];
      var place = function (i, w) { var rows = Math.ceil(N / w), dx = Math.min(15.400, 15.400), dy = Math.min(15.300, 61 / rows); return [43 + (i % w - (w - 1) / 2) * dx, 44 + Math.floor(i / w) * dy, dy / 15.300]; }, pos = function (i) { var a = place(i, from), b = place(i, d.w); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.max(0.740, a[2] + (b[2] - a[2]) * k)]; };
      var fold = function (v) { if (v < 2 || v > 5 || v === d.w) { sound('no'); return; } from = d.w; d.w = v; k = fx.calm ? 1 : 0; E.go = false; beat = clash = -1; E.calm(); sound('tick'); E.seq(7, 32, function (i) { k = (i + 1) / 7; }, function () { k = 1; if (d.w % r.u === 0) { sound('ding'); } }); };
      var take = function (i, spot, frm) { var c = r.all[i], j = spot >= 0 ? spot : (r.at.length > 1 && d.p[active] && !d.p[1 - active] ? 1 - active : active); d.p[j] = c; active = j; d.moved = true; k = 1; E.go = false; beat = clash = -1; E.calm(); hit(c); var a = pos(r.at[j] - 1); fx.fly(st, '', frm, [a[0], a[1] - 5], { html: '<svg viewBox="-8 -15 16 18">' + item(c, 0, 0, 1) + '</svg>', size: 12, ms: 320 }); };
      X.key('thin', '◀', 9.500, 14, false, 'Fold the road into shorter rows', function () { fold(d.w - 1); }, 5.400, 108, 13); X.key('wide', '▶', 26, 14, false, 'Make the rows longer', function () { fold(d.w + 1); }, 5.400, 108, 13);
      bench(X, r.all, xs, 107.500, take); drop(X, 'spots', 2, 30, 83, 66, -1, take);
      K.touch(st, { x: 1, y: 29, w: 85, h: 67, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [43 + d.w * 7.700 + 1.500, 62]; }, value: function () { return d.w; }, want: function (px) { return E.grab ? Math.max(2, Math.min(5, Math.round((px - 44.500) / 7.700))) : null; }, set: function (v) { X.wave += 1; fold(v); X.say(X.askFor()); X.draw(); st.changed(); }, start: function (p) { E.grab = Math.abs(p[0] - (43 + d.w * 7.700 + 1.500)) < 9; /* only the white grip folds the road */ } });
      return {
        draw: function () {
          var z = '', i, a, b, rows = Math.ceil(N / d.w), line = d.w % r.u === 0 && k === 1, col = { b: '#ff6b4a', t: '#f7b916', c: '#3cbf7c', h: '#a06bf5', o: '#f7b916', s: '#3f8fe0', v: '#ff6fa3' };
          z += D.rect(43 - d.w * 7.700 - 1.500, 29, d.w * 15.400 + 3, 67, 'rgba(40,16,60,.55)', 4, 'stroke="rgba(255,255,255,.55)" stroke-width=".6"');
          if (line) for (i = 0; i < d.w; i++) z += D.rect(place(i, d.w)[0] - 7, 30, 14, 65, col[at(r.q, i)], 3, 'opacity="' + (X.teach >= 1 || X.help || X.won() ? 0.340 : 0.200) + '"');
          for (i = 0; i < N; i++) {
            a = pos(i); var j = r.at.indexOf(i + 1), here = i < r.q.length ? r.q[i] : j >= 0 ? d.p[j] : E.go && i <= beat ? at(r.q, i) : '', q = a[2], sun = j >= 0; if (i === clash) here = at(r.q, i);
            if (sun) z += P.glow(a[0], a[1] - 4, 11, '#fff3b0', 0.900); z += D.oval(a[0], a[1], 6.300, 2.100, sun ? '#fff3b0' : 'rgba(255,255,255,.3)', sun ? 'stroke="#ffffff" stroke-width=".7"' : '');
            if (here) z += item(here, a[0] + (i === clash ? 3 : 0), a[1], q * 0.960, { up: i === beat ? 3.500 : 0, more: E.go && i === beat && !fx.calm && i >= r.q.length ? 'class="k-pop"' : '' }); else if (sun) z += D.text(a[0], a[1] - 2, '?', 8 * q, '#ffffff', 'middle', INK); if (i === clash) z += item(d.p[j], a[0] - 5, a[1] + 0.500, q * 0.900, { fall: -72, mood: 'wow' });
            z += D.circ(a[0] - 5.600, a[1] - 8.200 * q, sun ? 2.900 : 2.200, sun ? '#ffd23f' : '#ffffff') + K.txt(a[0] - 5.600, a[1] - 8.200 * q + (sun ? 1.250 : 1), i + 1, sun ? 3.600 : 2.900, INK);
          }
          return z + (X.won() ? '' : P.plank(43 + d.w * 7.700 + 1.500, 69.500, 11, 4.800, 'fold', 3.800));
        },
        point: function () { if (X.teach < 1 && !X.help) return null; if (X.teach === 1 && d.moved && !X.help) return null; if (d.w !== r.u && !d.p[0]) return [d.w > r.u ? 12 : 29, 112]; var j = d.p[0] !== r.ans[0] ? 0 : r.at.length > 1 && d.p[1] !== r.ans[1] ? 1 : -1; return j < 0 ? null : [xs[r.all.indexOf(r.ans[j])], 111]; },
        run: function (won) {
          var end = Math.max.apply(null, r.at), stop = 99; r.at.slice().sort(function (a, b) { return a - b; }).some(function (n) { if (d.p[r.at.indexOf(n)] !== at(r.q, n - 1)) { stop = n - 1; return true; } return false; }); E.go = true; k = 1; beat = clash = -1; hush();
          E.seq(Math.min(end, stop + 1), 330, function (i) { beat = i; hit(at(r.q, i)); if (i === stop) { clash = i; fx.shake(st, 0.8); hit('scratch', 160); fx.boom(st, 'star', pos(i)[0], pos(i)[1] - 6, { n: 12 }); } else fx.boom(st, 'ring', pos(i)[0], pos(i)[1] - 5, { size: 0.450, colors: [ROPE] }); }, function () { if (won) { X.say('You knew it before it played!'); E.party(); } else X.say('Bump! Beat ' + (stop + 1) + ' belongs to ' + nameOf(at(r.q, stop)) + '.'); }, 280);
        },
        miss: function () { E.back = function () { E.go = false; beat = clash = -1; E.calm(); X.say(X.askFor()); }; this.run(false); }, win: function () { this.run(true); }, listen: function () { E.seq(r.q.length, 330, function (i) { beat = i; hit(r.q[i]); }, function () { beat = -1; }, 200); }
      };
    }
  };

  // ---- "Watch one first!": what to do and what the parts are, said while the hand plays the opening example
  var HOWS = {
    loop: function (G) { var r = G.r; return ['Pull the rope. How far does one piece go?', { at: r.u, say: 'Here ' + nameOf(r.q[0]) + ' starts again. So the rope stops!' }]; },
    keep: function (G) { return ['The band stopped. Who plays next?', { at: 1, say: 'Tap a monster to send it to the next place.' }]; },
    make: function (G) { return ['Send in a short piece.', { at: G.r.all.length, say: 'Then send in the very same piece again.' }]; },
    far: function (G) { var r = G.r; return ['Fold the road until every row is one loop.', { at: 5 - r.u, say: 'Who stands above the light? Send that one!' }]; }
  };

  var kindOf = function (o) { return Object.keys(KIND).filter(function (n) { return o[n] != null; })[0]; }, of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G) : v; }; };
  S.shell.add('monsterband', function (spec) {
    sky = SKY[spec.sky] ? spec.sky : 'evening';
    return K.build('monsterband', spec, {
      picks: ['🎸', '🎹', '🎷', '🎤', '🪇', '🎻'], pickKey: 'signs', pickLabel: 'Put this on the band sign', lines: ['Pick a picture for the band sign!', 'Wake up Boom! Tap him 3 times!'], intro: 'Pick a picture for the sign. Then tap Boom!',
      host: '👾', hostLabel: 'The band leader', emoji: '🥁', done: 'The whole street is dancing!', last: 'Last song. You can do it!', askSize: 4.500, cheerAt: [50, 52],
      read: function (o, name) { var k = kindOf(o), bad = function (t) { fail('monsterband', name + ' ' + t); }; if (!k) bad('needs one of ' + Object.keys(KIND).join(', ')); var r = KIND[k].read(o, bad); r.kind = k; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: of('lesson'), how: function (G) { return HOWS[G.r.kind](G); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        dance = false; var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), E = { go: false, tick: 0, dance: false, bad: '' }, H; hush();
        E.calm = function () { E.back = null; };
        E.later = function (ms, fn) { if (!fx.calm) X.later(ms, fn); };   // with less motion the picture stays until the child does something
        E.seq = function (n, ms, each, then, wait) { var mine = X.wave, i = 0, next = function () { if (mine !== X.wave) return; if (i < n) { each(i); i += 1; X.draw(); X.sk.after(ms, next); } else { if (then) then(); X.draw(); if (E.back) E.later(4300, E.back); E.back = null; } }; X.sk.after(wait || 1, next); };
        E.party = function () { E.dance = dance = true; fx.boom(st, 'confetti', 50, 92, { n: 46, colors: ['#ff6b4a', '#f7b916', '#3cbf7c', '#a06bf5', '#ffffff'] }); if (X.index === X.total - 1) { fx.finale(X, ['#ffd23f', '#ff6b4a', '#3cbf7c', '#a06bf5']); var tune = X.memo.song || X.r.q || 'bt'; X.sk.after(700, function () { E.seq(12, 230, function (i) { hit(at(tune, i)); }); }); } };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 56, x: 50, y: 74, label: 'Boom the drum monster', hand: [60, 84], onTap: function (n) { E.tick = n; hush(); hit('b'); if (n === 3) { hit('t', 220); hit('c', 440); hit('h', 660); fx.boom(st, 'star', 50, 60, { n: 18 }); } else fx.boom(st, 'ring', 50, 76, { size: 1.300, colors: ['#ffd23f'] }); fx.shake(st, 0.4 + n * 0.300); } });
        X.key('replay', '🎵', 92, 12, true, 'Hear the beat again', function () { hush(); if (H.listen && !E.go) H.listen(); }, 6.400, X.r.kind === 'far' ? 40 : 49, 12);
        H = KIND[X.r.kind].scene(X, E); if (!H.listen) st.get('replay').remove(); var inner = H.draw, begin = H.begin;
        // the neighbors at their windows: more of them after every win
        var street = function () { var n = Math.min(WIN.length, X.index * 2 + (X.won() ? 2 : 0)), i, z = ''; for (i = 0; i < n; i++) { var w = WIN[i]; if (X.r.kind === 'far' && X.started()) break; z += D.rect(w[0] - 3.300, w[1] - 3.900, 6.600, 7.600, '#ffe27a', 1) + P.glow(w[0], w[1], 8, '#ffe27a', 0.450) + D.pic(FOLK[i], w[0], w[1] + 0.300, 6, E.dance ? 'class="k-shake" style="animation-iteration-count:infinite;animation-delay:-' + (i % 4) * 0.120 + 's"' : ''); } return z; };
        H.draw = function () {
          if (X.started()) { V.set(street() + inner()); return; }
          var on = E.tick; V.set(P.glow(50, 76, 44, '#ffe9a8', 0.500) + D.oval(50, 97, 34, 5, 'rgba(255,255,255,.18)') + P.monster(20, 96, 0.900 + (on >= 3 ? 0.080 : 0), MON.t[1], on >= 3 ? 'happy' : 'sleep', 1) + P.monster(80, 96, 1.050, MON.c[1], on >= 3 ? 'happy' : 'sleep', 2) + P.monster(50, 97, 2, MON.b[1], on ? 'happy' : 'sleep', 0) + D.pic('🥁', 50, 90, 17, on ? 'class="k-shake"' : '') + (X.step() > 0 ? P.plank(50, 36, 46, 11, 'Monster Band', 5.400) + D.pic(X.pick(), 22, 36, 10, 'class="k-bob"') : ''));
        };
        H.begin = function () { if (begin) begin(); if (H.listen) H.listen(); }; if (!X.gate && H.listen) H.listen();
        return H;
      }
    });
  });
})();
