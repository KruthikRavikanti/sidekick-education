/* Sidekick game shell: goosetuba. Goose in the Tuba. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A goose plays a giant tuba from the inside. Every valve opens its own loop of pipe, drawn to scale: 1 meter of pipe is 50 units long on the stage.
   Longer pipe, lower note, as in a real tuba (the sound is worked out from the length). Press BLOW and watch: the goose squeezes through every open
   loop, shoots out of the bell and lands on the music staff. Too short lands too high, too long lands too low.
     base: 1.12, need: 1.92, loops: [0.75, 0.5, 0.05, 0.4], tap: [0, 2], trap: [0, 1]     open loops until the tuba is 1.92 m      (trap: 0.75 and 0.5, lined up on the right)
     cut: true, base: 0.8, need: 2.13, loops: [...], tap: [0, 2], trap: [0, 1]             every loop is open: shut some
     more: '34/100', base: 1.26, loops: ['3/10', '4/100', ...], tap, trap                  tenths and hundredths; only the extra pipe is named
   tap and trap are the valves to press, counted from 0. Lengths that make a real scale: 2.4 2.13 1.92 1.8 1.6 1.44 1.28 1.2 (do re mi fa sol la ti do).
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, hall (red blue), hats (six emoji), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, doc = document;
  var INK = '#3a2413', MY = 82, COL = ['#e23b45', '#2f8fe8', '#f59f00', '#8b5cf6', '#12a87b'], HALLS = { red: { wall: ['#12304a', '#1d4c66', '#2d6f7c'], cloth: '#c4213a' }, blue: { wall: ['#3b1f4f', '#6b3266', '#b0576a'], cloth: '#2f56b8' } }, NOW = HALLS.red;
  var WINS = ['Honk! That is my note!', 'Again! Again! My feathers!', 'I can hear a song coming.', 'One more note and it is a song!', 'Bravo to me! And to you.'];

  // ---------------------------------------------------------------- a real pipe: the sound comes from its length
  var ac = null, blow = function (len, o) {
    try {
      if (doc.querySelector('.lk-mute path[d^="M16 9.5"]')) return; var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || new C(); if (ac.state === 'suspended') ac.resume(); o = o || {}; var t = ac.currentTime + 0.01 + (o.wait || 0), f = 514 / len, d = o.d || 0.6, a = ac.createOscillator(), b = ac.createOscillator(), q = ac.createBiquadFilter(), g = ac.createGain(), w = ac.createOscillator(), wg = ac.createGain();
      a.type = 'sawtooth'; b.type = 'triangle'; a.frequency.setValueAtTime(f * (o.bad ? 1.120 : 1.030), t); a.frequency.exponentialRampToValueAtTime(f * (o.bad ? 0.860 : 1), t + (o.bad ? d : 0.060)); b.frequency.setValueAtTime(f / 2, t); q.type = 'lowpass'; q.frequency.setValueAtTime(260, t); q.frequency.exponentialRampToValueAtTime(o.bad ? 1700 : 1150, t + 0.080); q.frequency.exponentialRampToValueAtTime(420, t + d);
      w.frequency.value = o.bad ? 23 : 5.500; wg.gain.value = f * (o.bad ? 0.060 : 0.008); w.connect(wg); wg.connect(a.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.260, t + 0.050); g.gain.exponentialRampToValueAtTime(0.0001, t + d); a.connect(q); b.connect(q); q.connect(g); g.connect(ac.destination); [a, b, w].forEach(function (x) { x.start(t); x.stop(t + d + 0.050); });
    } catch (e) { /* no sound on this device */ }
  };

  // ---------------------------------------------------------------- painted things
  // the goose, standing on (0, 0), about 13 wide and 18 tall. o: honk, hat, fat (how round), dizzy
  var goose = function (o) {
    o = o || {}; var h = o.honk, w = o.fat || 1; return D.path('M-1.600 -2.200v2M1.400 -2.200v2M-2.400 0h1.800M.6 0h1.800', 'none', 'stroke="#f08c00" stroke-width=".8"') + '<g transform="scale(' + w + ' 1)">' + D.path('M-7 -7.600q1.200 3 0 3.200 2 3 6.400 3t5.800 -4.200q.2 -4 -2.600 -4.600 -4 -.4 -6.200 2.400z', '#ffffff') + D.path('M-4.600 -6.400q3 -2.400 5.400 .2 -2.200 2.800 -5.400 -.2z', '#cfd9e6') + '</g>' + D.path('M3 -7q.4 -5.600 1.500 -8.200', 'none', 'stroke="#ffffff" stroke-width="2.700"') + D.circ(4.900, -15.500, 2.150, '#ffffff')
      + (h ? D.poly([[6.500, -16.600], [10.400, -17.800], [6.900, -15.500]], '#ff9f1c') + D.poly([[6.600, -15.200], [10.200, -13.500], [6.300, -14.300]], '#f08c00') : D.poly([[6.600, -16.300], [10, -15.200], [6.500, -14.300]], '#ff9f1c')) + (o.dizzy ? D.path('M4.800 -16.700l1.400 1.400M6.200 -16.700l-1.400 1.400', 'none', 'stroke="' + INK + '" stroke-width=".5"') : D.circ(5.500, -16, 0.48, INK)) + D.poly([[2.200, -9.800], [4, -9], [2.400, -8]], '#e23b45') + D.poly([[5.800, -9.600], [4, -9], [5.600, -7.800]], '#e23b45') + (o.hat ? D.pic(o.hat, 4.600, -19.300, 5.600) : '');
  };
  // a goose that sits on the staff and is a note
  var honkNote = function (x, y, on) { return '<g' + (on ? ' class="k-pop"' : '') + '>' + D.line(x - 2.900, y, x - 2.900, y - 10, '#ffffff', 0.9) + D.path('M' + (x - 2.900) + ' ' + (y - 10) + 'q4 1.200 3.600 4.800', 'none', 'stroke="#ffffff" stroke-width="1.100"') + D.oval(x, y, 3.500, 2.500, on ? '#fff3a6' : '#ffffff', 'transform="rotate(-14 ' + x + ' ' + y + ')"') + D.poly([[x + 2.900, y - 1.700], [x + 6.400, y - 1.200], [x + 3.100, y + 0.3]], '#ff9f1c') + D.circ(x + 1.700, y - 0.8, 0.5, INK) + '</g>'; };
  var pipe = function (d, on, w) { w = w || 3.600; return D.path(d, 'none', 'stroke="' + (on ? '#7a4a08' : '#4d3a2b') + '" stroke-width="' + (w + 1.200) + '"') + D.path(d, 'none', 'stroke="' + (on ? '#f6bb2d' : '#9a7c4e') + '" stroke-width="' + w + '"') + D.path(d, 'none', 'stroke="' + (on ? '#fff0a8' : '#bfa577') + '" stroke-width="' + w * 0.28 + '" transform="translate(' + -w * 0.16 + ' ' + -w * 0.2 + ')"'); };
  var bell = function (x, y, s) { var g = P.grad(['#c98a12', '#ffe38a', '#f2b11d', '#9c6408'], 'flat'); return { back: '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + D.oval(0, 0, 10, 2.700, '#6b4205') + '</g>', front: '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + g.def + D.path('M-10 0a10 2.700 0 0 0 20 0q-1.600 5 -5.600 8.400 -2 2 -2.200 7.600h-4.400q-.2 -5.600 -2.200 -7.600 -4 -3.400 -5.600 -8.400z', g.url) + D.path('M-10 0a10 2.700 0 0 0 20 0', 'none', 'stroke="#fff0a8" stroke-width="1"') + '</g>' }; };
  var duck = function (x, y, up) { var c = '#0c2234'; return D.path('M' + (x - 5) + ' ' + (y + 9) + 'q0 -6 5 -6t5 6z', c) + D.circ(x, y, 3.500, c) + D.path('M' + (x + (x < 50 ? 2.600 : -2.600)) + ' ' + (y - 0.8) + 'q' + (x < 50 ? 3.600 : -3.600) + ' -.4 ' + (x < 50 ? 4 : -4) + ' 1.200q' + (x < 50 ? -2 : 2) + ' 1 ' + (x < 50 ? -4.400 : 4.400) + ' .8z', '#b06a1c') + (up ? D.path('M' + (x - 4) + ' ' + (y + 5) + 'l-2.600 -7M' + (x + 4) + ' ' + (y + 5) + 'l2.600 -7', 'none', 'stroke="' + c + '" stroke-width="2.200"') : ''); };

  K.look('goosetuba', {
    world: 'none|none|0||pluck|-5', host: '🪿', fx: 'whoosh',
    art: function (p) {
      var T = p.T, y = p.top, c = NOW.cloth, g = P.grad(NOW.wall), w = P.grad(['#c98a52', '#8a5228']), v = P.grad([P.light(c, 0.12), P.dark(c, 0.28)]), s = g.def + w.def + v.def + D.rect(0, 0, 100, T, g.url), i;
      for (i = 0; i < 9; i++) s += D.circ(6 + i * 11, y + 31 + (i % 2) * 34, 0.6, '#ffffff', 'opacity=".10"');
      s += P.beam(14, 8, 34, T - 20, 40, '#fff3c4') + P.beam(86, 8, 66, T - 20, 40, '#fff3c4') + D.rect(0, y + 102, 100, T - y - 102, w.url) + D.rect(0, y + 102, 100, 1, '#ffe0b0', 0, 'opacity=".8"'); for (i = 1; i < 9; i++) s += D.line(50 + (i - 4.500) * 9, y + 103, 50 + (i - 4.500) * 17, T, '#6b3d1c', 0.4, 'opacity=".5"');
      // curtains and the gold fringe
      [[0, 1], [100, -1]].forEach(function (q) { for (var k = 0; k < 3; k++) s += D.path('M' + (q[0] + q[1] * k * 2.300) + ' ' + (y + 10) + 'q' + q[1] * 3.400 + ' 40 ' + -q[1] * 0.4 * k + ' ' + (94 - k * 3) + 'h' + q[1] * 2.700 + 'q' + q[1] * 1.800 + ' -46 ' + -q[1] * 0.2 + ' -' + (94 - k * 3) + 'z', k % 2 ? P.dark(c, 0.16) : c); });
      for (i = 0; i < 6; i++) s += D.path('M' + i * 17 + ' 0h17v' + (y + 5) + 'q-8.500 9 -17 0z', v.url) + D.path('M' + i * 17 + ' ' + (y + 5) + 'q8.500 9 17 0', 'none', 'stroke="#ffd23f" stroke-width="1.300"') + D.line(i * 17 + 5, 0, i * 17 + 6, y + 6, P.dark(c, 0.25), 0.8, 'opacity=".5"') + D.line(i * 17 + 11, 0, i * 17 + 10.500, y + 7, P.light(c, 0.3), 0.7, 'opacity=".5"');
      if (p.H < 100) { var b = bell(50, y + 44, 2.600); s += b.back + b.front; }
      return s;
    },
    face: function (m) {
      var g = P.grad(['#ffffff', '#f2f5fa', '#cfd9e6'], 'ball'), e = m === 'yay' ? D.path('M24 44q7 -10 14 0M56 44q7 -10 14 0', 'none', 'stroke="#3a2413" stroke-width="4.600"') : '<g class="lk-blink" style="transform-origin:47px 44px">' + D.oval(31, 44, m === 'oh' ? 6 : 5, m === 'oh' ? 8 : 6.500, '#3a2413') + D.oval(63, 44, m === 'oh' ? 6 : 5, m === 'oh' ? 8 : 6.500, '#3a2413') + D.circ(33, 41.500, 2, '#fff') + D.circ(65, 41.500, 2, '#fff') + '</g>', open = m !== 'idle';
      return g.def + D.path('M10 110q2 -22 22 -26l2 -20h26l2 20q22 4 24 26z', g.url) + D.path('M47 92l-15 -7v14zM47 92l15 -7v14z', '#e23b45') + D.circ(47, 92, 4, '#a31327') + D.oval(47, 46, 32, 30, g.url) + D.path('M20 24q27 -12 54 0l3 -4q-30 -14 -60 0z', '#c4213a') + D.path('M24 20q-2 -16 23 -16t23 16q-23 -9 -46 0z', '#e23b45') + D.circ(47, 4, 4, '#ffd23f')
        + (open ? D.path('M24 58q23 -10 46 0 4 20 -23 22 -27 -2 -23 -22z', '#8c2f3c') + D.path('M35 74q12 8 24 0 -2 6 -12 6t-12 -6z', '#ff7a99') + D.path('M20 60q4 -14 27 -14t27 14q-27 -9 -54 0z', '#ff9f1c') + D.path('M24 66q4 18 23 18t23 -18q3 22 -23 23 -26 -1 -23 -23z', '#f08c00') : D.path('M18 62q4 -15 29 -15t29 15q-7 13 -29 13t-29 -13z', '#ff9f1c') + D.path('M20 63q27 9 54 0', 'none', 'stroke="#c96a08" stroke-width="2.400"')) + D.circ(41, 53.500, 1.400, '#c96a08') + D.circ(53, 53.500, 1.400, '#c96a08') + e;
    }
  });

  // ---------------------------------------------------------------- numbers, kept in hundredths
  var cent = function (v) { if (typeof v === 'string') { var a = v.split('/'); return Math.round(100 * a[0] / a[1]); } return Math.round(v * 100); }, dec = function (c) { return String(K.nice(c / 100)); }, sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  var same = function (a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); };
  var staffY = function (c) { return 30.500 + (c - 100) * 0.146; };   // the longer the pipe, the lower the note
  var label = function (x, y, t, size, c) { var m = /^(\d+)\/(\d+)$/.exec(t); return m ? D.frac(x, y - 0.2, m[1], m[2], size * 0.86, c) : K.txt(x, y + size * 0.36, t, size, c); };

  S.shell.add('goosetuba', function (spec) {
    NOW = HALLS[spec.hall] || HALLS.red;
    var parts = function (r, on) { var out = r.frac ? [] : [dec(r.base)]; r.loops.forEach(function (c, i) { if (on[i]) out.push(r.names[i]); }); return out; }, total = function (r, on) { return r.base + sum(r.loops.map(function (c, i) { return on[i] ? c : 0; })); }, flip = function (r, taps) { return r.start.map(function (v, i) { return taps.indexOf(i) >= 0 ? 1 - v : v; }); };
    // fractions in the words look the way a child writes them: one number above the other
    var pile = function (t) { return typeof t === 'string' ? t.replace(/(^|[^{\d\/])(\d+)\/(\d+)(?![\d\/}])/g, '$1{$2/$3}') : Array.isArray(t) ? t.map(pile) : t && t.say ? Object.assign({}, t, { say: pile(t.say) }) : t; };
    var stacked = function (c) { ['ask', 'win', 'why', 'how', 'lesson'].forEach(function (k) { var f = c[k]; if (f) c[k] = typeof f === 'function' ? function (G) { return pile(f.call(c, G)); } : pile(f); }); var tidy = function (o) { ['ask', 'hint', 'hints', 'why', 'win'].forEach(function (k) { if (o[k]) o[k] = pile(o[k]); }); (o.alt || []).forEach(tidy); }; tidy(spec); (spec.rounds || []).forEach(tidy); return c; };
    return K.build('goosetuba', spec, stacked({
      picks: ['🎩', '👑', '🎀', '🧢', '🌻', '🎓'], pickKey: 'hats', pickLabel: 'The goose wears this', lines: ['What should I wear for my concert?', 'Push me into the tuba! Tap 3 times!'], intro: 'Pick a hat for the goose. Then push him into the tuba!',
      host: '🪿', hostLabel: 'The goose', emoji: '🪿', done: 'What a concert!', last: 'Last note! Then I play the whole song.', askSize: 4.500, cheerAt: [50, 62], pickY: 112, finale: 5600, action: 'BLOW!',
      read: function (o, name) {
        var no = function (m) { fail('goosetuba', name + ' ' + m); }, r = { frac: !!o.more, cut: !!o.cut, base: cent(o.base) }; if (!Array.isArray(o.loops) || o.loops.length < 4 || o.loops.length > 5) no('needs 4 or 5 `loops`'); r.names = o.loops.map(String); r.loops = o.loops.map(cent); if (!r.loops.every(function (c) { return c >= 1 && c <= 90; })) no('needs loops from 0.01 to 0.9');
        var ok = function (a) { return Array.isArray(a) && a.length && a.every(function (i) { return r.loops[i] != null; }); }; if (!ok(o.tap) || !ok(o.trap)) no('needs `tap` and `trap`, lists of valves counted from 0'); r.start = r.loops.map(function () { return r.cut ? 1 : 0; }); r.tap = o.tap; r.slip = o.trap; r.need = r.frac ? r.base + cent(o.more) : cent(o.need); r.more = o.more || ''; r.kind = r.frac ? 'frac' : r.cut ? 'cut' : 'add';
        if (total(r, flip(r, r.tap)) !== r.need) no('pressing `tap` gives ' + total(r, flip(r, r.tap)) + ' hundredths, not ' + r.need); if (total(r, flip(r, r.slip)) === r.need || total(r, r.start) === r.need) no('`trap` and the start must not be right'); if (r.need < 100 || r.need > 260) no('needs a length from 1 to 2.6'); return r;
      },
      data: function (G) { return { on: G.r.start.slice() }; }, say: function (G) { return G.r.cut ? 'Press a valve to shut its loop. Then blow!' : 'Press a valve to open its loop. Then blow!'; },
      ask: function (G) { var r = G.r; return r.frac ? 'My note needs ' + r.more + ' m more pipe. Open the right loops!' : r.cut ? 'Too long! My note needs only ' + dec(r.need) + ' m. Shut some loops!' : 'My note needs ' + dec(r.need) + ' m of pipe. Open the right loops!'; },
      win: function (G) { var r = G.r, on = X0 && X0.r === r ? X0.d.on : flip(r, r.tap); return parts(r, on).join(' + ') + ' = ' + (r.frac ? r.more : dec(r.need)) + ' m.'; },
      why: function (G) { return G.r.frac ? 'One tenth is 10 hundredths. Make them all hundredths first.' : 'Tenths go with tenths. Hundredths go with hundredths.'; },
      steps: function (G, slip) { return (slip ? G.r.slip : G.r.tap).map(function (i) { return { tap: 'v' + (i + 1) }; }); },
      check: function (r, d) { return total(r, d.on) === r.need; }, trap: function (r, d) { return same(d.on, flip(r, r.slip)); },
      how: function (G) { var r = G.r; return [{ at: 0, say: r.cut ? 'Each valve shuts its own loop of pipe.' : 'Each valve opens its own loop of pipe.' }, { at: 1, say: 'Longer pipe, lower note. It must be just right.' }, { at: 9, say: 'Then blow, and I fly out!' }]; },
      lesson: function (G) { var r = G.r, n = r.tap.map(function (i) { return r.names[i]; }), c = r.tap.map(function (i) { return r.loops[i]; }), left = Math.abs(r.need - total(r, r.start)); return [{ at: 0, say: r.frac ? n[0] + ' m is ' + c[0] + '/100 m. A tenth is 10 hundredths.' : r.cut ? 'It is ' + dec(total(r, r.start)) + ' m. It should be ' + dec(r.need) + ' m. Shut ' + dec(left) + '.' : 'It is ' + dec(r.base) + ' m. It should be ' + dec(r.need) + ' m. ' + dec(left) + ' more!' }, { at: 1, say: n.join(' and ') + ': ' + c.join(' + ') + ' hundredths is ' + left + ' hundredths.' }]; },
      scene: function (X) { var say0 = X.say; X.say = function (t) { say0(pile(t)); };
        var r = X.r, d = X.d, st = X.stage, n = r.loops.length, back = K.view(X, 0, 22, 100, 102, 2, true), V = K.view(X, 0, 22, 100, 102, 4), show = K.view(X, 0, 22, 100, 102, 5, true), pushed = 0, phase = 'wait', land = null, sing = -1, run = 0, vx = function (i) { return n === 4 ? 26 + i * 16 : 23.500 + i * 13.400; }, nx = 12 + X.index * 15, hot = -1; X0 = X;
        if (!X.memo.song) X.memo.song = [];
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 60, x: 50, y: 62, label: 'The goose on the tuba', hand: [58, 56], onTap: function (k) { pushed = k; fx.shake(st, 0.3 + k * 0.3); sound('chop'); blow(2.900 - k * 0.5, { d: 0.300, bad: true }); fx.boom(st, 'petal', 50, 58, { n: 8 + k * 6, colors: ['#ffffff', '#eef3fb'] }); fx.note(st, 50, 40, ['Oof!', 'Tickles!', 'Pop!'][k - 1], '#fff3a6'); } });
        r.loops.forEach(function (c, i) { X.g(st.sprite({ id: 'v' + (i + 1), html: '', w: 13, h: 13, x: vx(i), y: 96, z: 9, label: 'Valve ' + r.names[i], tap: X.act(function () { d.on[i] = 1 - d.on[i]; d.moved = true; phase = 'wait'; land = null; hot = i; sound('chop'); blow(total(r, d.on) / 100, { d: 0.260, v: 0.140 }); }) })); });
        var path = function () { var p = [[7, MY]], i, x, h; for (i = 0; i < n; i++) if (d.on[i]) { x = vx(i); h = r.loops[i] * 0.25; p.push([x - 4, MY], [x - 4, MY - h], [x + 4, MY - h], [x + 4, MY]); } p.push([85, MY], [89, MY - 2], [90, MY - 7], [90, 58]); return p; };
        // the goose goes through the pipe as a bulge. The longer the pipe, the longer it takes
        var travel = function (then) {
          if (fx.calm || !st.el.animate) { then(); return; } var p = path(), dist = [0], i, u = st.el.getBoundingClientRect().width / 100, el = doc.createElement('div'); for (i = 1; i < p.length; i++) dist.push(dist[i - 1] + Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1])); var L = dist[dist.length - 1], ms = 500 + L * 9; el.style.cssText = 'left:0;top:0;width:9cqw;height:9cqw;margin:-4.500cqw 0 0 -4.500cqw;z-index:8;pointer-events:none'; el.innerHTML = '<svg viewBox="-5 -5 10 10" style="width:100%;height:100%;overflow:visible">' + D.circ(0, 0, 4.200, '#7a4a08') + D.circ(0, 0, 3.700, '#ffcf4d') + D.oval(-1, -1.400, 1.300, 0.8, '#fff6cf') + D.circ(-0.9, 0.2, 0.5, INK) + D.circ(1.500, 0.2, 0.5, INK) + D.poly([[-0.4, 1], [1.200, 1], [0.4, 2.200]], '#ff7a1c') + '</svg>'; st.el.appendChild(el);
          el.animate(p.map(function (q, k) { return { transform: 'translate(' + q[0] * u + 'px,' + q[1] * u + 'px) scale(' + (k % 2 ? 1.120 : 0.92) + ')', offset: dist[k] / L }; }), { duration: ms, easing: 'linear', fill: 'forwards' }).onfinish = function () { el.remove(); then(); };
        };
        var go = function (ok) {
          var mine = run += 1, len = total(r, d.on), off = len - r.need, y = staffY(r.need) + (off ? (off > 0 ? Math.max(6.500, Math.min(20, off * 0.146)) : Math.min(-6.500, Math.max(-14, off * 0.146))) : 0); phase = 'in'; land = null; X.draw();
          travel(function () { if (mine !== run) return; blow(len / 100, { d: ok ? 0.900 : 0.700, bad: !ok }); fx.boom(st, 'smoke', 90, 54, { n: 10 }); fx.boom(st, 'petal', 90, 52, { n: 12, colors: ['#ffffff', '#eef3fb'] }); fx.shake(st, ok ? 0.5 : 1);
            fx.fly(st, '', [90, 52], [nx, Math.min(56, y)], { html: '<svg viewBox="-9 -20 22 22" style="width:100%">' + goose({ honk: true, hat: X.pick() }) + '</svg>', size: 15, ms: 620, high: 9, spin: -360, then: function () { if (mine !== run) return; phase = 'out'; land = { y: y, ok: ok }; X.draw(); if (ok) { fx.boom(st, 'star', nx, y, { n: 14 }); fx.boom(st, 'ring', nx, y, { colors: ['#ffe27a'] }); sound('ding'); } else fx.note(st, nx, y - 5, off > 0 ? 'BLAAAT' : 'squeak!', '#fff3a6'); if (ok) after(); } }); });
        };
        var after = function () {
          fx.boom(st, 'confetti', 50, 70, { n: 44 }); if (X.index !== X.total - 1 || X.demo) return;
          X.sk.after(900, function () { X.say('And now... the whole song!'); X.memo.song.forEach(function (c, i) { if (c == null) return; X.sk.after(500 + i * 430, function () { sing = i; blow(c / 100, { d: 0.420 }); fx.boom(st, 'spark', 12 + i * 15, staffY(c), { n: 14 }); X.draw(); }); }); X.sk.after(700 + X.total * 430, function () { sing = -1; fx.finale(X, ['#ffe27a', '#ffffff', '#ff8fab']); X.say(WINS[4]); X.draw(); }); });
        };
        return {
          draw: function () {
            var i, s = '', won = X.won(), b; for (i = 0; i < 7; i++) s += duck(8 + i * 14, 117 + (i % 2) * 2.500, won || phase === 'out' && land && !land.ok && i % 2); back.set(s);
            if (!X.started()) {
              if (X.step() === 0) s = '<g class="k-bob"><g transform="translate(46 102) scale(3.100)">' + goose({ hat: X.PICKS[Math.floor(X.wave) % 6], honk: true }) + '</g></g>';
              else { b = bell(50, 72, 2.500); s = b.back + '<g' + (pushed ? '' : ' class="k-bob"') + '>' + (pushed < 3 ? '<g transform="translate(46 ' + (74 + pushed * 13) + ') scale(2.200)">' + goose({ hat: X.pick(), honk: pushed > 0 }) + '</g>' : '') + '</g>' + b.front; } show.set(s); return;
            }
            show.set('');
            // the staff: a big sign that shows where the note has to land
            var full = total(r, d.on), seen = X.teach >= 2 || X.help || won || phase === 'out', y0 = staffY(r.need), out = phase === 'out' && land; s = D.rect(3, 24.800, 77, 34, 'rgba(8,20,34,.35)', 3) + D.rect(3, 24, 77, 34, '#6b4424', 2.600) + D.rect(4.300, 25.300, 74.400, 31.400, '#14394b', 1.800); for (i = 0; i < 5; i++) s += D.line(6, 31.500 + i * 5, 77, 31.500 + i * 5, '#8fc4cf', 0.45, 'opacity=".75"');
            s += K.txt(74.500, 29.600, 'high', 3, '#9fd3dd', 'end') + K.txt(74.500, 55.300, 'low', 3, '#9fd3dd', 'end');
            X.memo.song.forEach(function (c, k) { if (c != null && k < X.index) s += honkNote(12 + k * 15, staffY(c), k === sing); });
            // the ring where this note belongs, with its length on a sign
            var need = r.frac ? '+' + r.more + ' m' : dec(r.need) + ' m', sw = r.frac ? 23 : 20, sx = nx + (X.index > 2 ? -1 : 1) * (7.500 + sw / 2 + 1.500); if (!(won && out)) s += '<g class="k-glow">' + D.circ(nx, y0, 5.400, 'rgba(255,226,122,.16)', 'stroke="#ffe27a" stroke-width="1" stroke-dasharray="2 1.200"') + '</g>' + D.poly([[sx + (sx > nx ? -1 : 1) * (sw / 2 - 0.3), y0 - 2], [sx + (sx > nx ? -1 : 1) * (sw / 2 - 0.3), y0 + 2], [sx + (sx > nx ? -1 : 1) * (sw / 2 + 2.400), y0]], '#ffe27a'); s += D.rect(sx - sw / 2, y0 - 4, sw, 8, '#ffe27a', 1.600, 'stroke="#a8741a" stroke-width=".5"') + K.txt(sx, y0 + 1.700, need, r.frac ? 4.200 : 5, INK);
            if (out) s += land.ok ? honkNote(nx, land.y, sing < 0 || sing === X.index) : '<g class="k-shake"><g transform="translate(' + (nx - 2) + ' ' + Math.min(57, land.y + 4) + ') scale(.62)">' + goose({ honk: true, dizzy: true, fat: full > r.need ? 1.350 : 0.8, hat: X.pick() }) + '</g></g>';
            // the tuba: one long pipe, and a loop at every valve
            var main = 'M9 ' + MY, bend = 'H85q5 0 5 -6V68'; for (i = 0; i < n; i++) { var x = vx(i), h = r.loops[i] * 0.25; s += '<g>' + pipe('M' + (x - 4) + ' ' + MY + 'V' + (MY - h).toFixed(2) + 'H' + (x + 4) + 'V' + MY, d.on[i], 3) + '</g>'; }
            s += pipe(main + bend, true); for (i = 0; i < n; i++) if (d.on[i]) { x = vx(i); h = r.loops[i] * 0.25; s += D.rect(x - 2.300, MY - 2.500, 4.600, 5, NOW.wall[1]) + D.rect(x - 2.800, MY - 2.600, 0.9, 5.200, '#7a4a08', 0.3) + D.rect(x + 1.900, MY - 2.600, 0.9, 5.200, '#7a4a08', 0.3); }
            for (i = 0; i < n; i++) { x = vx(i); h = r.loops[i] * 0.25; var ly = h > 6 ? MY - h - 0.6 : MY - h - (h < 2 ? 5.600 : 4.600); s += '<g' + (i === hot ? ' class="k-pop"' : '') + '>' + D.rect(x - (r.frac ? 4 : 5), ly - (r.frac ? 4.200 : 2.700), r.frac ? 8 : 10, r.frac ? 7.600 : 5, d.on[i] ? COL[i] : '#54667a', 1.400, 'stroke="#ffffff" stroke-width=".35"') + label(x, ly - (r.frac ? 0.3 : 0.2), r.names[i], r.frac ? 3.500 : 3.800, '#ffffff') + '</g>' + D.rect(x - 1.100, MY + 1.800, 2.200, 6, '#c7ced9', 0.4); }
            b = bell(90, 53, 0.95); s += b.back + b.front + D.oval(8, MY, 2.300, 3.800, '#e9b43a', 'stroke="#7a4a08" stroke-width=".7"') + D.oval(7.500, MY, 1.100, 2.400, '#5a3706');
            if (!r.frac) s += P.plank(10.800, MY - 7.400, 13.600, 5.800, dec(r.base) + ' m', 3.500);
            if (phase === 'wait') s += '<g class="k-bob"><g transform="translate(6.500 103) scale(.66)">' + goose({ hat: X.pick() }) + '</g></g>';
            // the sum so far. How much it makes is for the child to work out
            var list = parts(r, d.on), eq = (list.length ? list.join(' + ') : '0') + (list.length > 1 ? ' = ' + (seen ? (r.frac ? (full - r.base) + '/100' : dec(full)) : '?') : ''), long = eq.length > 30; s += D.rect(16, 105, 81, 8.400, '#fff8e2', 2.400, 'stroke="#c98a12" stroke-width=".9"') + K.txt(56.500, 110.900, eq + ' m', long ? 3.500 : 4.700, seen && full === r.need ? '#0f7a4d' : INK);
            V.set(s); r.loops.forEach(function (c, k) { var on = d.on[k]; st.sprites['v' + (k + 1)].set({ html: '<svg viewBox="-6.500 -6.500 13 13" style="width:100%;height:100%;cursor:pointer">' + D.oval(0, 4.400, 5.900, 2, 'rgba(10,20,30,.4)') + D.oval(0, 2.600, 5.700, 3, P.dark(COL[k], 0.4)) + '<g transform="translate(0 ' + (on ? 2 : -1) + ')">' + D.rect(-5.700, -0.4, 11.400, on ? 1.600 : 4, P.dark(COL[k], 0.22)) + D.oval(0, on ? 1.200 : 3.600, 5.700, 3, P.dark(COL[k], 0.22)) + D.oval(0, -0.4, 5.700, 3.200, COL[k]) + D.oval(0, -0.8, 4.300, 2.200, on ? '#fff3a6' : P.light(COL[k], 0.4)) + '</g>' + '</svg>', w: 13, h: 13 }); });
          },
          point: function () { var want = flip(r, r.tap); if (total(r, d.on) === r.need) return null; for (var i = 0; i < n; i++) if (d.on[i] !== want[i]) return [vx(i) + 1, 99]; return null; },
          miss: function () { var off = total(r, d.on) - r.need, len = total(r, d.on); X.say(off > 0 ? 'Too long, so too low! It was ' + (r.frac ? (len - r.base) + '/100' : dec(len)) + ' m.' : 'Too short, so too high! It was ' + (r.frac ? (len - r.base) + '/100' : dec(len)) + ' m.'); go(false); X.later(6500, function () { phase = 'wait'; land = null; X.say(X.askFor()); }); },
          win: function () { X.memo.song[X.index] = r.need; X.say(WINS[X.index % 4]); go(true); }
        };
      }
    }));
  });
  var X0 = null;
})();
