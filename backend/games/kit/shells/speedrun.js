/* Sidekick game shell: speedrun. Speedrun, land speed trials on a salt flat (grades 6 and 7). It sits on core.js, look.js, pieces.js.
   Nothing here should be fast: a bathtub, a couch, a shopping cart, a snail, a toaster. Six jobs, each with its own hands:
     gate: [20, 4]                  20 m in 4 s. Drag the laser gate to where it will be at exactly 1 second.        trap: 0.2 (4 / 20)
     deal: [12, 3], units: ['tires', 'car', 'tire', 'cars']      deal 12 tires to 3 cars, then say it on the radio.   trap: 4 cars per tire
     versus: [[30, 5], [28, 4]], best: 'max' or 'min'      cut both runs into single seconds, then flag the winner.  trap: the bigger (or smaller) total
     far: [10, 4], to: 6            10 m in 4 s. Cut out 1 second, then lay 6 of them.                               trap: [cuts, laid]
     plank: [15, 'ft'], unit: ['yd', 3]    a crack 15 feet wide, planks of 1 yard (3 feet). unit below 1: planks of 1 cm, 0.4 inch   trap: 45
     hour: [[1, 2], [1, 4]]         1/2 mile in 1/4 hour. Cut the stretch and lay pieces until the clock is full.    trap: 1/8 (multiplies)
     sign: [[2, 3], [1, 6]], units: ['tanks', 'hour', 'tank', 'hours']      wind the clock, then build the rate sign.   trap: 4 hours per tank
   Round keys: one job from the list; units, ride ('tub couch cart snail toaster pump'), name, step, trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), drivers (six emoji), time ('noon', 'dawn', 'dusk'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, time = 'noon', serial = 0;
  var TIMES = { noon: ['#8fd3f7', '#d9f1fb', '#fff3dc', '#9db4d6', '#fffdf8', '#e6eef5'], dawn: ['#ffb79a', '#ffd9b8', '#fff2d8', '#c79bb3', '#fffaf4', '#f6e2d6'], dusk: ['#7fc4c9', '#f7d9a8', '#ffc08f', '#a88aa8', '#fff8ec', '#f3dcc8'] };

  /* ---- the salt flat */
  var T = K.look('speedrun', { sound: 'chip|2', fx: 'vroom', host: '🏁', sleek: { bg: ['#d9f1fb', '#fff3dc'], acc: '#ff4a1c', acc2: '#0a9fb5', light: true, pattern: 'none', crew: { style: 'cap', gear: 'visor', skin: '#c68a5e', hair: '#3b2419', top: '#ffffff' } }, art: function (p) {
    var c = TIMES[time] || TIMES.noon, h = p.top + 43, Tt = p.T, g = P.grad([c[0], c[1], c[2]]), f = P.grad([c[4], c[5]]), s = g.def + f.def, i, j;
    s += '<rect width="100" height="' + Tt + '" fill="' + g.url + '"/>' + P.sun(p.H < 100 ? 86 : 56, p.top + (p.H < 100 ? 1 : -1), 4.400, '#ffd257') + P.cloud(24, p.top - 8, 1, '#ffffff', 'opacity=".85"') + P.cloud(p.H < 100 ? 56 : 38, p.top + (p.H < 100 ? 3 : -1), p.H < 100 ? 0.7 : 0.5, '#ffffff', 'opacity=".7"') + P.cloud(8, p.top + 28, 0.7, '#ffffff', 'opacity=".7"') + P.cloud(95, p.top + 26, 0.8, '#ffffff', 'opacity=".7"');
    s += P.mountain(14, h, 60, 15, c[3], false) + P.mountain(90, h, 66, 17, c[3], false) + P.mountain(52, h, 50, 9, P.light(c[3], 0.25), false) + D.rect(0, h - 1.6, 100, 2.200, '#ffffff', 0, 'opacity=".65"');
    s += D.rect(0, h, 100, Tt - h, f.url); // cracked salt: plates that get bigger toward you
    for (j = 0; j < 7; j++) { var y0 = h + 2 + Math.pow(j / 7, 1.500) * (Tt - h), y1 = h + 2 + Math.pow((j + 1) / 7, 1.500) * (Tt - h), w = 7 + j * 4.500; for (i = -1; i < 100 / w + 1; i++) { var x = i * w + (j % 2) * w / 2; s += D.path('M' + x.toFixed(1) + ' ' + y0.toFixed(1) + 'l' + (w * 0.22).toFixed(1) + ' ' + ((y1 - y0) * 0.5).toFixed(1) + 'l' + (-w * 0.2).toFixed(1) + ' ' + ((y1 - y0) * 0.5).toFixed(1) + 'M' + (x + w * 0.22).toFixed(1) + ' ' + ((y0 + y1) / 2).toFixed(1) + 'h' + (w * 0.78).toFixed(1), 'none', 'stroke="' + P.dark(c[5], 0.12) + '" stroke-width="' + (0.2 + j * 0.04).toFixed(2) + '" opacity=".6"'); } }
    return s;
  } });

  /* ---- the vehicles. The nose is at x, the wheels stand on y, the body reaches 20 units back. o: driver (emoji), fire, more */
  var wheel = function (x, r) { return D.circ(x, -r, r, '#2a2f3a') + D.circ(x, -r, r * 0.5, '#d7dde6') + D.circ(x, -r, r * 0.18, '#2a2f3a'); };
  var BODY = {
    tub: function (o) { var a = P.grad(['#ffffff', '#dfe8f0', '#b7c5d4']); return a.def + D.rect(-24.500, -9.400, 7, 4.600, '#ff4a1c', 1.200) + D.rect(-25.500, -9, 1.800, 3.800, '#8c2b14', 0.5) + o.head(-11.500, -14.900) + D.path('M-20 -10.500h18.500q1.500 .1 1.200 1.700 -1.400 6.600 -6.200 6.600h-7.600q-5 0 -6.300 -6.600 -.3 -1.600 .4 -1.700z', a.url, 'stroke="#93a5b8" stroke-width=".4"') + D.rect(-20.600, -11.400, 20.800, 1.800, '#ffffff', 0.9, 'stroke="#93a5b8" stroke-width=".35"') + D.path('M-3.600 -11.400v-6.400q0 -2.200 -2.200 -2.200t-2.200 1.900', 'none', 'stroke="#8d9bab" stroke-width="1.100"') + D.oval(-8.100, -17.700, 1.600, 0.7, '#8d9bab') + [-17, -14.800, -5.400].map(function (x, i) { return D.circ(x, -11.600, 1.300 + (i % 2) * 0.4, '#ffffff', 'stroke="#bcd9ea" stroke-width=".25"'); }).join('') + wheel(-15.500, 2.300) + wheel(-4.800, 2.300); },
    couch: function (o) { var a = P.grad(['#27c0a4', '#138a78']), b = P.grad(['#3fd8bb', '#17a089']); return a.def + b.def + D.rect(-24.500, -6.600, 6, 4, '#ffb020', 1) + D.rect(-19.500, -14.500, 18, 9, a.url, 2.200) + o.head(-10.500, -13) + D.rect(-19, -8.400, 17.500, 5, b.url, 1.400) + D.line(-10.200, -8, -10.200, -4, '#0f7565', 0.4) + D.rect(-21, -11, 4, 8, b.url, 1.800) + D.rect(-3.600, -11, 4, 8, b.url, 1.800) + wheel(-16.500, 1.900) + wheel(-3.500, 1.900); },
    cart: function (o) { var i, s = o.head(-9.500, -14.500) + D.path('M-21 -17.500h2.600l2.400 11h13', 'none', 'stroke="#ff4a1c" stroke-width="1.200"') + D.path('M-18 -14.500h18l-2.600 7.600h-13.800z', 'rgba(210,222,233,.75)', 'stroke="#7f90a3" stroke-width=".6"'); for (i = 1; i < 6; i++) s += D.line(-18 + i * 3, -14.300, -16.400 + i * 2.500, -7, '#7f90a3', 0.35); s += D.line(-17.400, -12, -0.900, -12, '#7f90a3', 0.35) + D.line(-16.800, -9.500, -1.700, -9.500, '#7f90a3', 0.35); return s + D.path('M-15.500 -6.500l-1 3.200h13.500', 'none', 'stroke="#7f90a3" stroke-width=".7"') + wheel(-15.800, 1.700) + wheel(-4, 1.700); },
    snail: function (o) { var a = P.grad(['#ffd98a', '#eaa94a'], 'ball'), b = P.grad(['#ff8f6b', '#c9472a'], 'ball'); return a.def + b.def + D.path('M-21 -.4q2 -3.600 7 -3.600h8q2.600 0 2.800 -3.400l.2 -3.400q.2 -2 2 -2t2 2.200v5.600q0 4.600 -4.600 4.600z', a.url) + D.circ(-12, -8, 6.400, b.url) + D.path('M-12 -8q2.200 0 2.200 -2.200t-2.600 -2.400q-3.600 .2 -3.600 4 .2 4 4.400 4 5 -.4 5 -5.400', 'none', 'stroke="#ffd9c4" stroke-width="1"') + D.line(-2.300, -12, -3.200, -15, '#eaa94a', 0.7) + D.line(-0.700, -12, 0.2, -15, '#eaa94a', 0.7) + D.circ(-3.200, -15.200, 0.8, '#1d2230') + D.circ(0.2, -15.200, 0.8, '#1d2230') + D.path('M-4.200 -10.800q0 -3 2.800 -3t2.800 3z', '#0a9fb5') + o.head(-12.500, -17.400); },
    toaster: function (o) { var a = P.grad(['#ffffff', '#c2ccd8', '#8b99a9']); return a.def + D.rect(-15.500, -15.500, 7.400, 7, '#d99a4e', 1.600, 'stroke="#a8692a" stroke-width=".5"') + o.head(-6.400, -17) + D.path('M-19 -3v-7q0 -4 4 -4h11q4 0 4 4v7z', a.url, 'stroke="#7c8a9b" stroke-width=".4"') + D.rect(-16, -14.400, 13, 1.300, '#3a4352', 0.6) + D.rect(-21, -10, 2.600, 1.800, '#ff4a1c', 0.7) + D.circ(-5, -7, 1.500, '#ff4a1c') + D.line(-5, -7, -5, -8.200, '#ffffff', 0.4) + D.rect(-16.500, -11, 5, 1, '#ffffff', 0.5, 'opacity=".8"') + wheel(-15, 2) + wheel(-4, 2); },
    pump: function () { var a = P.grad(['#ff6a40', '#d93814']); return a.def + D.path('M-4.500 -11q3.600 0 3.200 4.200 -.2 3 1.300 2.800', 'none', 'stroke="#1d2230" stroke-width="1"') + D.rect(-15, -18, 11, 16, a.url, 1.600) + D.rect(-13.400, -16.300, 7.800, 5.200, '#eafcff', 0.8) + K.txt(-9.500, -12.400, '$', 4, '#0a7d8f') + D.rect(-13.400, -9.300, 7.800, 1, '#ffffff', 0.5, 'opacity=".6"') + D.rect(-16.200, -3.200, 13.400, 1.700, '#1d2230', 0.6) + wheel(-13, 1.500) + wheel(-6, 1.500); }
  };
  var ride = function (kind, x, y, s, o) { o = o || {}; var fire = o.fire ? '<g class="k-glow">' + D.path('M-25 -9.500q-9 2.400 -13 2.300 4 .3 13 2z', '#ffb020') + D.path('M-25 -8.600q-5 1.300 -8 1.400 3 .2 8 1z', '#fff3b0') + '</g>' : ''; o.head = function (hx, hy) { return o.driver ? D.pic(o.driver, hx, hy, 9) + D.path('M' + (hx - 3.900) + ' ' + (hy - 2.400) + 'q0 -3.600 3.900 -3.600t3.900 3.600z', '#ff4a1c', 'stroke="#ffffff" stroke-width=".5"') + D.rect(hx - 0.6, hy - 5.900, 1.200, 3.500, '#ffffff') : ''; }; return P.at(x, y, s, '<g ' + (o.more || '') + '>' + D.oval(-10.500, 0.3, 11.500, 1, 'rgba(40,50,70,.18)') + (kind === 'snail' || kind === 'pump' ? '' : fire) + BODY[kind](o) + '</g>'); };
  var NAMES = { tub: 'bathtub', couch: 'couch', cart: 'shopping cart', snail: 'snail', toaster: 'toaster', pump: 'pump' };
  var LINES = ['The crowd (one uncle) goes wild.', 'The uncle has called a friend.', 'Someone brought a folding chair. This is serious.', 'There is now a snack table.', 'A new record. The uncle is crying.'];
  // the crowd on the horizon: it grows with the rounds
  var fans = function (X) { var n = [1, 2, 5, 9, 14, 22][Math.min(5, X.index + (X.won() ? 1 : 0))]; return P.crowd(50 - n * 2, 45.500, n * 4, n, X.won(), 7); };

  /* ---- small makers */
  // a picture by emoji, or one of our own by name
  var OWN = {
    tire: function (x, y, s) { return D.circ(x, y, s * 0.46, '#262b36') + D.circ(x, y, s * 0.46, 'none', 'stroke="#ff4a1c" stroke-width="' + (s * 0.05).toFixed(2) + '" stroke-dasharray="' + (s * 0.7).toFixed(2) + ' ' + (s * 0.74).toFixed(2) + '"') + D.circ(x, y, s * 0.24, '#d7dde6') + D.circ(x, y, s * 0.08, '#262b36'); },
    // a whole round pizza in 8 slices: 3/4 of a pizza has to look like 3/4 of a pizza
    pizza: function (x, y, s) { var R = s * 0.46, o = D.circ(x, y, R, '#d9914a') + D.circ(x, y, R * 0.86, '#ffd36b'), i, a; [[0.4, 0.6], [1.2, 0.35], [1.9, 0.62], [2.75, 0.5], [3.5, 0.62], [4.3, 0.36], [5, 0.62], [5.85, 0.5]].forEach(function (q) { o += D.circ(x + Math.cos(q[0]) * R * q[1], y + Math.sin(q[0]) * R * q[1], R * 0.14, '#d8432b'); }); for (i = 0; i < 4; i++) { a = i * Math.PI / 4; o += D.line(x - Math.cos(a) * R * 0.86, y - Math.sin(a) * R * 0.86, x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.86, '#c97f34', s * 0.018); } return o; },
    lap: function (x, y, s) { return D.oval(x, y, s * 0.42, s * 0.29, 'none', 'stroke="#454e5e" stroke-width="' + (s * 0.2).toFixed(2) + '"') + D.oval(x, y, s * 0.42, s * 0.29, 'none', 'stroke="#ffffff" stroke-width="' + (s * 0.03).toFixed(2) + '" stroke-dasharray="' + (s * 0.1).toFixed(2) + '"') + D.rect(x - s * 0.05, y + s * 0.19, s * 0.1, s * 0.2, '#ff4a1c'); },
    tank: function (x, y, s) { return D.rect(x - s * 0.32, y - s * 0.42, s * 0.64, s * 0.84, '#0a9fb5', s * 0.1) + D.rect(x - s * 0.32, y - s * 0.16, s * 0.64, s * 0.05, '#ffffff', 0, 'opacity=".6"') + D.rect(x - s * 0.32, y + s * 0.12, s * 0.64, s * 0.05, '#ffffff', 0, 'opacity=".6"') + D.rect(x - s * 0.1, y - s * 0.5, s * 0.2, s * 0.1, '#1d2230', 0.3); }
  };
  var art = function (e, x, y, s, more) { return OWN[e] ? '<g ' + (more || '') + '>' + OWN[e](x, y, s) + '</g>' : D.pic(e, x, y, e === '🏎' ? s * 1.300 : s, more); };
  // a slice of a round face, from and to in turns
  var slice = function (cx, cy, r, a, b, c, more) { if (b - a >= 0.9999) return D.circ(cx, cy, r, c, more); if (b - a < 1e-4) return ''; var q = function (t) { return (cx + r * Math.sin(t * Math.PI * 2)).toFixed(2) + ' ' + (cy - r * Math.cos(t * Math.PI * 2)).toFixed(2); }; return D.path('M' + cx + ' ' + cy + 'L' + q(a) + 'A' + r + ' ' + r + ' 0 ' + (b - a > 0.5 ? 1 : 0) + ' 1 ' + q(b) + 'Z', c, more); };
  var TINT = ['#ff7a4f', '#ffc04a', '#2fb9cc', '#7ccf7a', '#f58ab0', '#a99bf0'];
  var card = function (x, y, w, h, c) { return D.rect(x, y + 0.6, w, h, 'rgba(60,80,110,.16)', 2) + D.rect(x, y, w, h, c || '#ffffff', 2); };
  var road = function (x, y, w, h) { return D.rect(x, y, w, h, '#454e5e', 1) + D.rect(x, y, w, 0.8, '#5c6678', 0.4) + D.path('M' + (x + 1) + ' ' + (y + h / 2) + 'h' + (w - 2), 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="2.400 2" opacity=".55"'); };
  var flag = function (x, y, h) { var s = D.line(x, y, x, y - h, '#2a2f3a', 0.7), i, j; for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) s += D.rect(x + i * 1.700, y - h + j * 1.700, 1.700, 1.700, (i + j) % 2 ? '#ffffff' : '#1d2230', 0); return s + D.rect(x, y - h, 6.800, 5.100, 'none', 0, 'stroke="#1d2230" stroke-width=".25"'); };
  var led = function (x, y, w, h, t, sub, c) { return D.rect(x, y, w, h, '#1b2130', 2) + D.rect(x + 0.7, y + 0.7, w - 1.400, h - 1.400, 'none', 1.500, 'stroke="#46506a" stroke-width=".35"') + K.txt(x + w / 2, y + h * (sub ? 0.56 : 0.72), t, h * (sub ? 0.5 : 0.62), c || '#ffb020') + (sub ? K.txt(x + w / 2, y + h * 0.88, sub, h * 0.24, '#aebbd0') : ''); };
  var tag = function (x, y, t, c, size, ink) { var z = size || 4.2, w = String(t).length * z * 0.62 + 3; return D.rect(x - w / 2, y - z * 0.95, w, z * 1.500, c, 1.300) + K.txt(x, y + z * 0.22, t, z, ink || '#ffffff'); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, close = function (a, b) { return Math.abs(a - b) < 1e-6; };
  // a moving layer that is drawn once, so the motion runs smoothly: stops is a list of [share of the time, x, y, turn]
  var drive = function (view, body, stops, ms, y) { var id = 'sr' + (serial += 1), k = stops.map(function (q) { return (q[0] * 100).toFixed(2) + '%{transform:translate(' + q[1].toFixed(2) + 'px,' + (q[2] || 0).toFixed(2) + 'px) rotate(' + (q[3] || 0) + 'deg)}'; }).join(''), e = stops[stops.length - 1]; view.set(fx.calm ? '<g transform="translate(' + e[1].toFixed(2) + ' ' + (e[2] || 0).toFixed(2) + ')">' + body + '</g>' : '<style>@keyframes ' + id + '{' + k + '}</style><g style="animation:' + id + ' ' + Math.round(ms) + 'ms linear forwards">' + body + '</g>'); };
  // run fn(share) about every 90 ms for ms. It stops if the child touches something
  var ticker = function (X, ms, fn, then) { var mine = X.wave, t = 0, n = Math.max(1, Math.round(ms / 90)), step = function () { if (mine !== X.wave) return; t += 1; fn(t / n); if (t < n) X.sk.after(ms / n, step); else if (then) then(); }; if (fx.calm) { fn(1); if (then) then(); } else X.sk.after(ms / n, step); };
  var fr = function (a, b) { var g = function (m, n) { return n ? g(n, m % n) : m; }, q = g(a, b); a /= q; b /= q; return b === 1 ? String(a) : a > b ? Math.floor(a / b) + ' ' + (a % b) + '/' + b : a + '/' + b; };

  var an = function (r) { return (r.w[2] === 'hour' ? 'an ' : 'a ') + r.w[2]; };

  var JOBS = {
    /* ================ one second flat: where is it after 1? */
    gate: {
      action: 'Go!', say: 'Drag the laser gate. Then let it run.',
      read: function (o, no) {
        var a = o.gate[0], b = o.gate[1], st = o.step || 0.1, ans = nice(a / b), trap = nice(b / a), top = Math.max(a, trap > a ? Math.ceil(trap * 1.200) : a), u = o.units || ['m', 's']; if (!(a > 0 && b > 1)) no('needs `gate`: [amount, time]');
        [ans, trap].forEach(function (v) { if (!close(v / st, Math.round(v / st))) no(v + ' is not on a step of ' + st); }); return { a: a, b: b, ans: ans, trap: trap, top: top, step: st, u: u, words: o.words || ['meters', 'second', 'seconds'], ride: o.ride || 'tub' };
      },
      fmt: function (r, v) { return r.u[0] === '$' ? '$' + nice(v).toFixed(2) : nice(v) + ' ' + r.u[0]; },
      data: function () { return { n: 0 }; },
      ask: function (r) { return 'The ' + NAMES[r.ride] + ' goes ' + r.a + ' ' + r.words[0] + ' in ' + r.b + ' ' + r.words[2] + '. Where is it after 1 ' + r.words[1] + '?'; },
      win: function (r) { return r.a + ' ÷ ' + r.b + ' = ' + r.ans + '. That is ' + JOBS.gate.fmt(r, r.ans) + ' for 1 ' + r.words[1] + '.'; },
      why: function (r) { return 'That is ' + r.b + ' ÷ ' + r.a + '. You need the ' + r.words[0] + ' shared over ' + r.b + ' ' + r.words[2] + ': ' + r.a + ' ÷ ' + r.b + '.'; },
      how: function (r) { return ['The flag shows the whole run: ' + r.a + ' ' + r.words[0] + ' in ' + r.b + ' ' + r.words[2] + '.', 'Put the gate where 1 ' + r.words[1] + ' ends. Then press Go.']; },
      lesson: function (r) { return [r.a + ' ' + r.words[0] + ' take ' + r.b + ' ' + r.words[2] + '. Cut the road into ' + r.b + ' equal parts.', 'One part is 1 ' + r.words[1] + ': ' + r.a + ' ÷ ' + r.b + ' = ' + r.ans + '.', 'So the gate goes at ' + JOBS.gate.fmt(r, r.ans) + '.']; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, k = Math.round(v / r.step), b = Math.round(1 / r.step), out = []; if (Math.floor(k / b)) out.push({ tap: 'up1', times: Math.floor(k / b) }); if (k % b) out.push({ tap: 'up', times: k % b }); return out; },
      check: function (r, d) { return close(d.n, r.ans); }, trap: function (r, d) { return close(d.n, r.trap); }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V, C, W) {
        var r = X.r, d = X.d, st = X.stage, x0 = 27, L = 66, u = L / r.top, y = 75, px = function (v) { return x0 + v * u; }, go = false, shot = false, fmt = function (v) { return JOBS.gate.fmt(r, v); };
        var rest = function () { go = false; shot = false; }, set = function (v) { v = nice(Math.max(0, Math.min(r.top, v))); if (close(v, d.n)) return false; d.n = v; d.moved = true; rest(); return true; }, by = function (dv) { return function () { sound(set(d.n + dv) ? (Math.abs(dv) >= 1 ? 'pop' : 'tick') : 'no'); }; };
        [['down1', '− 1', -1], ['down', '− ' + r.step, -r.step], ['up', '+ ' + r.step, r.step], ['up1', '+ 1', 1]].forEach(function (a, i) { X.key(a[0], a[1], 14 + i * 24, 21, false, a[1], by(a[2]), 4.4, 109); });
        K.touch(st, { x: 14, y: 48, w: 85, h: 48, z: 14, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return go ? null : [px(d.n), y + 4]; }, value: function () { return d.n; }, want: function (qx) { return nice(Math.max(0, Math.min(r.top, Math.round((qx - x0) / u / r.step) * r.step))); }, set: function (v) { X.wave += 1; if (set(v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
        var clock = function (t) { W.set(led(34, 27, 32, 11.500, t.toFixed(1) + ' ' + (r.u[1] === 's' ? 's' : r.u[1]), '', shot && !close(t, r.b) ? '#5ee0a0' : '#ffb020')); };
        var body = function (fire) { return ride(r.ride, x0, y, 0.92, { driver: X.pick(), fire: fire }); };
        var run = function (won) {
          rest(); go = true; var ms = Math.max(3200, Math.min(5200, r.b * 1000)), hold = 900, all = ms + hold, t1 = ms / r.b; sound('chop'); drive(C, body(true), [[0, 0], [t1 / all, r.ans * u], [(t1 + hold) / all, r.ans * u], [1, r.a * u]], all, y);
          ticker(X, t1, function (k) { clock(k); if (Math.round(k * 10) % 3 === 0) sound('tick'); }, function () { shot = true; clock(1); fx.flash(st, 'rgba(255,255,255,.85)'); sound(won ? 'ding' : 'no'); if (won) { fx.boom(st, 'firework', px(r.ans), 60, { colors: ['#5ee0a0', '#ffffff', '#ff4a1c'] }); fx.punch(st, px(r.ans), 66, 1.1); } X.draw(); X.sk.after(fx.calm ? 1 : hold, function () { ticker(X, ms - t1, function (k) { clock(1 + (r.b - 1) * k); }); }); });
        };
        return {
          draw: function () {
            var s = fans(X), i, show = X.teach >= 2 || X.help || X.won(), some = X.teach >= 1 || show, won = X.won(), n = px(d.n), e = Math.max(1, r.top > 12 ? 5 : r.top > 6 ? 2 : 1); if (r.top > 30) e = 10;
            s += road(x0 - 25, y - 2.200, L + 32, 8) + D.rect(x0 - 0.5, y - 2.200, 1, 8, '#ffffff') + flag(px(r.a), y - 1.800, 15) + tag(px(r.a) - (r.top > r.a ? 0 : 1), y - 19.500, r.b + ' ' + (r.b === 1 ? r.words[1] : r.u[1] === 's' ? 'sec' : r.u[1]), '#1d2230', 4);
            // the two lines under the road: how far, and how long
            s += card(3, y + 8, 94, 18) + K.txt(5, y + 13.300, r.u[0] === '$' ? 'dollars' : r.words[0], 3.600, '#e23a10', 'start') + K.txt(5, y + 22.600, r.words[2], 3.600, '#087f92', 'start');
            s += D.numline(x0, y + 11, L, 0, r.top, { step: r.top > 12 ? 1 : r.top > 4 ? 0.5 : 0.1, every: (r.top > 12 ? 1 : r.top > 4 ? 2 : 10) * e, size: 3.500, color: '#d8390f' });
            s += D.line(x0, y + 20, px(r.a), y + 20, '#087f92', 0.8); for (i = 0; i <= r.b; i++) if (i === 0 || i === r.b || some) { var tx = px(r.a * i / r.b); s += D.line(tx, y + 18.500, tx, y + 21.500, '#087f92', 0.6) + (i === 0 || i === r.b || show && r.b <= 8 || i === 1 ? K.txt(tx, y + 25.100, i, 3.500, '#087f92') : ''); if (show && i && i < r.b) s += D.line(tx, y - 1.800, tx, y + 18, '#0a9fb5', 0.35, 'stroke-dasharray="1.200 1"'); }
            // the gate the child moves
            var c = shot ? (won ? '#12a86b' : '#d9480f') : '#ff4a1c'; s += D.rect(n - 0.8, y - 20, 1.600, 26, c, 0.7) + D.rect(n - 2.200, y + 4.600, 4.400, 1.800, '#1d2230', 0.6) + '<g class="k-glow">' + D.line(n, y - 18, n, y + 4, '#ffffff', 0.5) + '</g>' + tag(Math.max(14, Math.min(86, n)), y - 23, '1 ' + (r.u[1] === 's' ? 'sec' : r.u[1]) + ' = ' + fmt(d.n), c, 4.400);
            if (shot && !won) s += D.path('M' + px(r.ans) + ' ' + (y - 14) + 'v18', 'none', 'stroke="#12a86b" stroke-width="1" stroke-dasharray="1.600 1.200"') + (Math.abs(px(r.ans) - n) > 9 ? D.arrow(n + (px(r.ans) > n ? 2 : -2), y - 10, px(r.ans) + (px(r.ans) > n ? -1.500 : 1.500), y - 10, '#d9480f', 0.8) : '');
            V.set(s); if (!go) { C.set(body(false)); clock(0); }
          },
          point: function () { if (go || !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || close(d.n, r.ans)) return null; var v = r.ans - d.n; return [v >= 1 ? 88 : v > 0 ? 64 : v <= -1 ? 16 : 40, 115]; },
          miss: function () { X.say(d.n < r.ans ? 'After 1 ' + r.words[1] + ' it was already way past your gate.' : 'After 1 ' + r.words[1] + ' it had not reached your gate.'); run(false); X.later(9000, function () { rest(); X.say(X.askFor()); }); },
          win: function () { run(true); return r.ride === 'snail' ? 'Photo finish. The snail blinked.' : null; }
        };
      }
    },

    /* ================ pit talk: deal it out, then say it with "per" */
    deal: {
      action: 'Send it', say: 'Swipe down to deal one to each. Then drag the words into the radio.',
      read: function (o, no) {
        var n = o.deal[0], c = o.deal[1], w = o.words; if (!int(n, 4, 30) || !int(c, 2, 5) || n % c || !int(n / c, 2, 9)) no('needs `deal`: [things, places] with 2 to 9 in each'); if (!Array.isArray(w) || w.length !== 4) no('needs `words`: many things, one place, one thing, many places'); if (!Array.isArray(o.pics) || o.pics.length !== 2) no('needs `pics`: two emoji (or tire, lap, tank)');
        return { n: n, c: c, k: n / c, w: w, pics: o.pics, link: o.link || 'per', extra: o.extra || ['naps', 'nap'] };
      },
      data: function () { return { k: 0, a: '', b: '' }; },
      ask: function (r) { return r.n + ' ' + r.w[0] + ' for ' + r.c + ' ' + r.w[3] + '. Say it for one ' + r.w[1] + '.'; },
      win: function (r) { return r.n + ' ÷ ' + r.c + ' = ' + r.k + '. So it is ' + r.k + ' ' + r.w[0] + ' ' + r.link + ' ' + r.w[1] + '.'; },
      why: function (r) { return 'That says one ' + r.w[2] + ' gets ' + r.k + ' ' + r.w[3] + '. "' + r.link.charAt(0).toUpperCase() + r.link.slice(1) + '" comes before the one that gets a share.'; },
      how: function (r) { return ['Every swipe deals one to each ' + r.w[1] + '.', { at: r.k, say: 'All gone? Drag words onto the radio to say it.' }]; },
      lesson: function (r) { return ['Deal one to each ' + r.w[1] + ' until they are gone.', { at: r.k, say: 'Each ' + r.w[1] + ' has ' + r.k + ' ' + r.w[0] + '.' }, { at: r.k + 1, say: 'The word after "' + r.link + '" is the one that gets a share: 1 ' + r.w[1] + '.' }]; },
      steps: function (r, slip) { return [{ tap: 'dealer', times: r.k }, { drag: slip ? 'w1' : 'w0', to: 'slotA' }, { drag: slip ? 'w0' : 'w1', to: 'slotB' }]; },
      check: function (r, d) { return d.k === r.k && d.a === 'w0' && d.b === 'w1'; }, trap: function (r, d) { return d.a === 'w1' && d.b === 'w0'; }, ready: function (r, d) { return !!d.a && !!d.b && d.k > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, cw = Math.min(24, 88 / r.c), cx = function (i) { return 50 + (i - (r.c - 1) / 2) * cw; }, sent = false, per = Math.min(10, Math.ceil(r.n / 2)), last = 0;
        var pile = function (i) { var row = Math.floor(i / per), n = Math.min(per, r.n - row * per); return [50 + (i % per - (n - 1) / 2) * Math.min(8.200, 84 / per), 32.300 + row * 7.600]; }, spot = function (c, j) { var cols = r.k > 6 ? 5 : r.k > 4 ? 4 : r.k > 2 ? Math.min(4, r.k) : 2, sz = Math.min(5.400, (cw - 2.600) / cols), n = Math.min(cols, r.k - Math.floor(j / cols) * cols); return [cx(c) + (j % cols - (n - 1) / 2) * sz, 70.500 - Math.floor(j / cols) * sz, sz]; };
        var deal = function () { if ((d.k + 1) * r.c > r.n) { sound('no'); X.say(d.k * r.c === r.n ? 'All dealt. Now say it on the radio.' : 'Not enough left to go round.'); return; } sent = false; var i; for (i = 0; i < r.c; i++) { var q = spot(i, d.k); fx.fly(st, r.pics[0], pile(r.n - 1 - d.k * r.c - i), q, { html: OWN[r.pics[0]] ? '<svg viewBox="0 0 10 10">' + OWN[r.pics[0]](5, 5, 9) + '</svg>' : null, size: 6, ms: 300 + i * 70, high: 5 }); } d.k += 1; last = d.k; d.moved = true; sound('pop'); };
        K.hot(X, 'dealer', 50, 36, Math.min(94, per * Math.min(8.2, 84 / per) + 6), 17, 'The pile. Deal one to each', deal); X.key('undeal', '↩', 91, 13, false, 'Take the last ones back', function () { if (!d.k) { sound('no'); return; } d.k -= 1; sent = false; sound('tick'); }, 5, 109);
        K.touch(st, { x: 3, y: 26.500, w: 94, h: 49, z: 9, on: live, down: 'dealer', up: 'undeal', left: 'dealer', right: 'dealer', tap: function () { return null; } });
        // the radio: two word slots
        var slots = {}, plates = {}, WORDS = [[r.w[0], r.w[2]], [r.w[3], r.w[1]], r.extra], face = function (t) { return '<div class="lk-key" style="font-size:' + (t.length > 8 ? 3.500 : 4.200) + 'cqw"><span>' + t + '</span></div>'; };
        [['slotA', 'a', 21], ['slotB', 'b', 68]].forEach(function (z) { slots[z[1]] = st.zone({ id: z[0], x: z[2], y: 81, w: 27, h: 12.500, look: 'ghost', capacity: 1, swap: true, pad: 0.8, accepts: 'word', showLabel: false, label: z[1] === 'a' ? 'First word' : 'Last word', z: 6, onDrop: function (sp) { sp.pop(); sound('ding'); } }); X.g({ show: function () { slots[z[1]].el.style.visibility = 'visible'; }, hide: function () { slots[z[1]].el.style.visibility = 'hidden'; } }); });
        [1, 2, 0].forEach(function (w, i) { plates['w' + w] = X.g(st.sprite({ id: 'w' + w, kind: 'word', drag: true, html: face(WORDS[w][0]), w: 25, h: 11, x: 15 + i * 27, y: 109, z: 12, label: WORDS[w][0] })); });
        st.on('change', function () { if (!live()) return; var a = slots.a.sprites[0], b = slots.b.sprites[0]; a = a ? a.id : ''; b = b ? b.id : ''; if (a === d.a && b === d.b) return; d.a = a; d.b = b; d.moved = true; sent = false; Object.keys(plates).forEach(function (k) { plates[k].set({ html: face(WORDS[+k.slice(1)][k === b ? 1 : 0]), w: 25, h: 11 }); }); X.say(X.askFor()); X.draw(); });
        return {
          draw: function () {
            var s = '', i, j, left = r.n - d.k * r.c, won = X.won(); s += D.rect(0, 48.500, 100, 28.500, '#454e5e') + D.path('M0 50h100', 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="3 2.400" opacity=".6"');
            if (!sent && !won) { s += card(3, 27, 94, 19, 'rgba(255,255,255,.9)'); for (i = 0; i < left; i++) { var p = pile(i); s += art(r.pics[0], p[0], p[1] + 0.6, Math.min(7.600, 84 / per + 0.4)); } if (!left) s += K.txt(50, 38.500, 'All dealt. Each one has ' + d.k + '.', 4.600, '#1d2230'); else if (X.teach >= 1 || X.help) s += D.arrow(93.500, 31, 93.500, 43, '#ff4a1c', 1); }
            else { // what the radio message means, as a picture: one of these, with that many on it
              var A = d.a === 'w0' ? 0 : d.a === 'w1' ? 1 : 2, B = d.b === 'w0' ? 0 : d.b === 'w1' ? 1 : 2, pic = function (w) { return w === 2 ? '😴' : r.pics[w]; }; s += card(3, 27, 94, 19, won ? '#e3f9ee' : '#fff0ea') + '<g class="' + (won ? 'k-bob' : 'k-shake') + '">' + art(pic(B), 24, 37, 13) + '</g>' + K.txt(35, 38.500, '1 gets', 4, '#1d2230', 'start'); for (j = 0; j < d.k; j++) s += art(pic(A), 55 + (j % 5) * 8, d.k > 5 ? 32.500 + Math.floor(j / 5) * 8 : 37, 7.400, 'class="k-pop" style="animation-delay:' + j * 0.08 + 's"'); }
            for (i = 0; i < r.c; i++) { s += D.rect(cx(i) - cw / 2 + 1, 51, cw - 2, 23.500, '#ffffff', 2, 'stroke="' + (d.k && left === 0 ? '#12a86b' : '#b9c7d6') + '" stroke-width=".6"') + art(r.pics[1], cx(i), 57, 9) + K.txt(cx(i) + Math.min(8.500, cw / 2 - 3), 54.800, i + 1, 3, '#6b788a'); for (j = 0; j < d.k; j++) { var q = spot(i, j); s += art(r.pics[0], q[0], q[1], q[2], j === last - 1 && !fx.calm ? 'class="k-pop" style="animation-delay:.22s"' : ''); } }
            // the radio sentence
            s += card(3, 77.500, 94, 19, '#1b2130') + D.circ(8, 80.800, 0.8, sent || won ? '#5ee0a0' : '#ff4a1c') + K.txt(10, 82, 'RADIO', 2.600, '#aebbd0', 'start') + K.txt(12.500, 90.600, d.k || '?', 9, '#ffb020') + K.txt(58, 88.800, r.link, r.link.length > 5 ? 3.800 : 5, '#ffffff');
            [21, 68].forEach(function (x, k) { if (!(k ? d.b : d.a)) s += D.rect(x + 0.5, 81.500, 26, 11.500, 'rgba(255,255,255,.08)', 2, 'stroke="#ffb020" stroke-width=".5" stroke-dasharray="1.600 1.200"') + K.txt(x + 13.500, 88.600, k ? 'the one' : 'what?', 3.600, '#8f9db5'); });
            V.set(s);
          },
          point: function () { if (sent || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.k < r.k ? [54, 44] : d.a !== 'w0' ? [72, 115] : d.b !== 'w1' ? [18, 115] : null; },
          miss: function () { sent = true; var A = d.a === 'w1' && d.b === 'w0'; X.say(d.k < r.k ? 'There are still ' + (r.n - d.k * r.c) + ' ' + r.w[0] + ' to deal.' : A ? 'One ' + r.w[2] + ' with ' + r.k + ' ' + r.w[3] + '? The crew is confused.' : 'Nobody asked about ' + r.extra[0] + '. Try again.'); fx.shake(st, 0.8); X.later(5200, function () { sent = false; X.say(X.askFor()); }); },
          win: function () { sent = true; fx.boom(st, 'spark', 58, 86, { n: 30, colors: ['#ffb020', '#ffffff'] }); return 'Copy that. ' + r.k + ' ' + r.w[0] + ' ' + r.link + ' ' + r.w[1] + '.'; }
        };
      }
    },

    /* ================ photo finish: cut both down to one, then flag the winner */
    versus: {
      action: 'Photo!', say: function (r) { return 'Pull the cut line until 1 part is 1 ' + r.w[0] + '. Then drag the trophy to the winner.'; },
      read: function (o, no) {
        var v = o.versus, u = o.units || ['m', 's'], w = o.words || ['second', 'seconds']; if (!Array.isArray(v) || v.length !== 2 || !v.every(function (q) { return q[0] > 0 && int(q[1], 2, 10); })) no('needs `versus`: [[amount, units], [amount, units]]');
        var a = v[0][0] / v[0][1], b = v[1][0] / v[1][1], min = o.best === 'min'; if (close(a, b)) no('needs two different unit rates'); return { v: v, rate: [nice(a), nice(b)], best: (min ? a < b : a > b) ? 'a' : 'b', slip: (min ? a < b : a > b) ? 'b' : 'a', min: min, u: u, w: w, names: o.names || ['A', 'B'], short: (o.names || ['A', 'B']).map(function (t, i, l) { var w2 = t.split(' '), e = l[1 - i].split(' '); return w2[w2.length - 1] === e[e.length - 1] ? w2[0] : w2[w2.length - 1]; }), rides: o.rides || ['tub', 'couch'], kind: min ? 'min' : 'max' };
      },
      data: function () { return { a: 1, b: 1, pick: '' }; },
      money: function (r, v) { return r.u[0] === '$' ? '$' + nice(v).toFixed(2) : nice(v) + ' ' + r.u[0]; },
      ask: function (r) { return r.min ? 'Which is the better buy?' : 'Which one is faster?'; },
      win: function (r) { var m = function (v) { return JOBS.versus.money(r, v); }; return 'For 1 ' + r.w[0] + ': ' + m(r.rate[0]) + ' and ' + m(r.rate[1]) + '. ' + r.names[r.best === 'a' ? 0 : 1] + ' wins.'; },
      why: function (r) { return r.min ? 'A smaller total can still cost more for each ' + r.w[0] + '. Compare the price of just 1.' : 'A longer run can still be slower. It also took more ' + r.w[1] + '. Compare just 1.'; },
      how: function (r) { var n = r.v[0][1] - 1; return ['Every cut makes the parts smaller. Stop when 1 part is 1 ' + r.w[0] + '.', { at: n, say: 'Do the same with the other one.' }, { at: n + r.v[1][1] - 1, say: 'Compare them on the strip. Drag the trophy to the winner.' }]; },
      lesson: function (r) { var m = function (v) { return JOBS.versus.money(r, v); }, n = r.v[0][1] - 1; return ['Totals trick you. Cut each bar until one part is 1 ' + r.w[0] + '.', { at: n, say: m(r.v[0][0]) + ' ÷ ' + r.v[0][1] + ' is ' + m(r.rate[0]) + ' for each ' + r.w[0] + '.' }, { at: n + r.v[1][1] - 1, say: 'The other gets ' + m(r.rate[1]) + '. ' + (r.min ? 'Less money wins.' : 'More wins.') }]; },
      steps: function (r, slip) { return slip ? [{ drag: 'flag', to: r.slip === 'a' ? 'laneA' : 'laneB' }] : [{ tap: 'moreA', times: r.v[0][1] - 1 }, { tap: 'moreB', times: r.v[1][1] - 1 }, { drag: 'flag', to: r.best === 'a' ? 'laneA' : 'laneB' }]; },
      check: function (r, d) { return d.pick === r.best && d.a === r.v[0][1] && d.b === r.v[1][1]; }, trap: function (r, d) { return d.pick === r.slip; }, ready: function (r, d) { return !!d.pick; },
      scene: function (X, V, C) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, x0 = 6, u = 75 / Math.max(r.v[0][0], r.v[1][0]), Y = [27, 51.500], go = false, m = function (v) { return JOBS.versus.money(r, v); }, key = ['a', 'b'], u2 = 58 / Math.max(r.rate[0], r.rate[1]);
        var set = function (k, v) { if (v < 1 || v > 10) { sound('no'); return; } d[k] = v; d.moved = true; go = false; sound(v === r.v[k === 'a' ? 0 : 1][1] ? 'ding' : 'tick'); }, pick = function (k) { d.pick = k; d.moved = true; go = false; sound('pop'); };
        key.forEach(function (k, i) {
          var U = k.toUpperCase(); X.key('more' + U, '+', 90.500, 11, false, 'One more cut in ' + r.names[i], function () { set(k, d[k] + 1); }, 6, Y[i] + 5.500, 10.500); X.key('less' + U, '−', 90.500, 11, false, 'One cut less in ' + r.names[i], function () { set(k, d[k] - 1); }, 6, Y[i] + 17, 10.500);
          st.zone({ id: 'lane' + U, x: 3, y: Y[i], w: 81, h: 22.500, look: 'ghost', showLabel: false, layout: 'free', label: r.names[i], accepts: 'flag', z: 4, onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () { pick(k); })(sp); } }).el.style.opacity = 0;
          // pull the first cut along the road: a shorter first part means more parts
          K.touch(st, { x: 4, y: Y[i] + 7, w: 80, h: 11, z: 8, dir: 'h', on: live, at: function () { return go ? null : [x0 + r.v[i][0] * u / d[k], Y[i] + 12.500]; }, value: function () { return d[k]; }, want: function (qx) { return Math.max(1, Math.min(10, Math.round(r.v[i][0] * u / Math.max(2, qx - x0)))); }, set: function (v) { X.wave += 1; set(k, v); X.say(X.askFor()); X.draw(); st.changed(); } });
        });
        X.g(st.sprite({ id: 'flag', kind: 'flag', drag: true, w: 18, h: 18, x: 25, y: 111, z: 13, label: 'The winner trophy', html: '<svg viewBox="0 0 18 18" style="width:100%;height:100%;overflow:visible">' + D.oval(9, 16.600, 7.500, 1.500, 'rgba(29,34,48,.28)') + D.pic('🏆', 9, 8.500, 15.500) + '</svg>' }));
        var F = K.view(X, 0, 100, 100, 22, 4);
        return {
          draw: function () {
            var s = '', won = X.won(), show = X.teach >= 1 || X.help || won, i, j;
            [0, 1].forEach(function (q) {
              var k = key[q], y = Y[q], n = d[k], tot = r.v[q][0], w = tot * u, one = n === r.v[q][1], mine = d.pick === k, each = nice(r.v[q][1] / n); s += card(3, y, 81, 22.500, mine ? (won ? '#e3f9ee' : '#fff6da') : '#ffffff') + (mine ? D.rect(3, y, 81, 22.500, 'none', 2, 'stroke="' + (won ? '#12a86b' : '#ffb020') + '" stroke-width="1"') : '');
              s += K.txt(6, y + 5.300, r.names[q], 4, '#1d2230', 'start') + K.txt(81, y + 5.300, r.min ? r.v[q][1] + ' ' + r.w[1] + ' for ' + m(tot) : m(tot) + ' in ' + r.v[q][1] + ' ' + r.w[1], 4, '#e23a10', 'end');
              for (j = 0; j < n; j++) s += D.rect(x0 + j * w / n + 0.2, y + 8, w / n - 0.4, 8.500, j ? (r.min ? '#8fd3dc' : '#5f6a7d') : TINT[q ? 2 : 0], 0.8) + (r.min || j ? '' : ''); for (j = 1; j < n; j++) s += D.line(x0 + j * w / n, y + 7, x0 + j * w / n, y + 17.500, '#1d2230', 0.5);
              s += K.txt(6, y + 20.900, '1 part = ' + (K.nice(each) % 1 ? each.toFixed(2).replace(/0$/, '') : each) + ' ' + (each === 1 ? r.w[0] : r.w[1]) + (show ? ', ' + (r.u[0] === '$' ? '$' + (tot / n).toFixed(2) : nice(Number((tot / n).toFixed(2))) + ' ' + r.u[0]) : ''), 3.600, one ? '#0b7f4f' : '#5a6678', 'start') + (one ? K.txt(81, y + 20.900, '✔', 4, '#12a86b', 'end') : '') + (mine ? D.pic('🏆', 11 + r.names[q].length * 2.150, y + 3.900, 5.400, 'class="k-pop"') : '');
            });
            // the judges' strip: one unit of each from the same start line
            s += card(3, 76, 94, 23.500, '#1b2130') + K.txt(6, 80.200, 'JUST 1 ' + r.w[0].toUpperCase(), 3.200, '#aebbd0', 'start') + D.rect(29.300, 81.500, 0.8, 16.500, '#ffffff');
            [0, 1].forEach(function (q) { var y = 82.500 + q * 8.200, on = d[key[q]] === r.v[q][1], w = r.rate[q] * u2; s += K.txt(27.500, y + 4.800, r.short[q], 3.200, '#ffffff', 'end') + (on ? '<g class="' + (fx.calm ? '' : 'k-grow') + '">' + D.rect(30, y, w, 6.400, TINT[q ? 2 : 0], 0.8) + '</g>' + (show || go ? K.txt(28.500 + w, y + 4.700, m(r.rate[q]), 4, '#1d2230', 'end') : '') : D.rect(30, y, 40, 6.400, 'none', 0.8, 'stroke="#5c6a86" stroke-width=".4" stroke-dasharray="1.500 1.200"') + K.txt(50, y + 4.300, 'cut it to 1 ' + r.w[0], 3.100, '#8f9db5')); });
            F.set(won || !X.started() ? '' : K.txt(38, 109.500, 'Drag the trophy', 4.600, '#1d2230', 'start') + K.txt(38, 115.500, r.min ? 'to the better buy' : 'to the faster one', 4.600, '#e23a10', 'start'));
            V.set(s); if (!go) C.set('');
          },
          point: function () { if (go || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.a !== r.v[0][1] ? [92, Y[0] + (d.a < r.v[0][1] ? 10 : 22)] : d.b !== r.v[1][1] ? [92, Y[1] + (d.b < r.v[1][1] ? 10 : 22)] : d.pick !== r.best ? [29, 116] : null; },
          miss: function () { var cut = d.a === r.v[0][1] && d.b === r.v[1][1]; X.say(d.pick === r.best ? 'Maybe. Show the judges just 1 ' + r.w[0] + ' of each first.' : cut ? 'Look at the strip. ' + (r.min ? 'The shorter bar costs less.' : 'The longer bar goes further.') : 'Those are totals. Cut both down to 1 ' + r.w[0] + '.'); fx.shake(st, 0.8); X.later(6000, function () { X.say(X.askFor()); }); },
          win: function () { go = true; if (st.sprites.flag) st.sprites.flag.hide(); if (!r.min) drive(C, '<g transform="translate(0 0)">' + '</g>' + ride(r.rides[r.best === 'a' ? 0 : 1], 32, r.best === 'a' ? 88.500 : 96.700, 0.36, { driver: X.pick(), fire: true }), [[0, 0], [1, r.rate[r.best === 'a' ? 0 : 1] * u2 + 7]], 1500); fx.boom(st, 'star', 34, r.best === 'a' ? 32 : 56, { n: 26 }); return r.min ? 'Cheaper by the ' + r.w[0] + '. The uncle buys twelve.' : null; }
        };
      }
    },

    /* ================ how far then: cut out one, then lay as many as you need */
    far: {
      action: 'Go!', say: function (r) { return 'Pull the cut line until 1 part is 1 ' + r.w[0] + '. Then lay as many as you need.'; },
      read: function (o, no) {
        var a = o.far[0], b = o.far[1], t = o.to, w = o.words || ['second', 'seconds']; if (!(a > 0) || !int(b, 2, 10) || !int(t, 2, 12) || t === b) no('needs `far`: [amount, units] and `to`, other units'); if (!Array.isArray(o.trap) || !int(o.trap[0], 1, 12) || !int(o.trap[1], 1, 12) || close(b * o.trap[1] / o.trap[0], t)) no('needs a `trap`: [cuts, parts laid]');
        return { a: a, b: b, to: t, rate: nice(a / b), ans: nice(a * t / b), t: o.trap, u: o.units || ['m', 's'], w: w, ride: o.ride || 'cart' };
      },
      data: function () { return { a: 1, m: 1 }; }, ask: function (r) { return JOBS.versus.money(r, r.a) + ' for ' + r.b + ' ' + r.w[1] + '. And for ' + r.to + '?'; },
      win: function (r) { var m = function (v) { return JOBS.versus.money(r, v); }; return '1 ' + r.w[0] + ' is ' + m(r.rate) + '. ' + r.to + ' × ' + m(r.rate) + ' = ' + m(r.ans) + '.'; },
      why: function (r) { return 'Adding the same to both sides does not work here. Find 1 ' + r.w[0] + ' first, then take ' + r.to + ' of them.'; },
      how: function (r) { return ['Cut the bar until 1 part is 1 ' + r.w[0] + '.', { at: r.b - 1, say: 'Now lay ' + r.to + ' of those parts on the road.' }]; },
      lesson: function (r) { var m = function (v) { return JOBS.versus.money(r, v); }; return ['First find just 1 ' + r.w[0] + '. Cut the bar into ' + r.b + '.', { at: r.b - 1, say: m(r.a) + ' ÷ ' + r.b + ' = ' + m(r.rate) + '. That is 1 ' + r.w[0] + '.' }, { at: r.b, say: 'Now lay ' + r.to + ' of them: ' + r.to + ' × ' + m(r.rate) + ' = ' + m(r.ans) + '.' }]; },
      steps: function (r, slip) { var c = slip ? r.t[0] : r.b, m = slip ? r.t[1] : r.to, out = []; if (c > 1) out.push({ tap: 'moreA', times: c - 1 }); if (m > 1) out.push({ tap: 'lay', times: m - 1 }); return out; },
      check: function (r, d) { return close(r.b * d.m / d.a, r.to); }, trap: function (r, d) { return d.a === r.t[0] && d.m === r.t[1]; },
      scene: function (X, V, C) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, x0 = 6, top = Math.max(r.a, r.ans, r.a * r.t[1] / r.t[0]) * 1.040, u = 75 / top, u2 = 86 / top, go = false, nag = 0, m = function (v) { return JOBS.versus.money(r, v); }, ry = 80;
        var cut = function (v) { if (v < 1 || v > 12) { sound('no'); return; } d.a = v; d.m = Math.min(d.m, Math.floor(top * d.a / r.a)); d.moved = true; go = false; sound(v === r.b ? 'ding' : 'tick'); }, lay = function (v) { if (v < 1 || v * r.a / d.a > top) { sound('no'); return; } d.m = v; d.moved = true; go = false; sound('pop'); };
        X.key('moreA', '+', 90.500, 11, false, 'One more cut', function () { cut(d.a + 1); }, 6, 32.500, 10.500); X.key('lessA', '−', 90.500, 11, false, 'One cut less', function () { cut(d.a - 1); }, 6, 44, 10.500);
        X.key('unlay', '− 1 part', 27, 42, false, 'Take one part back', function () { lay(d.m - 1); }, 4.600, 109.500); X.key('lay', '+ 1 part', 73, 42, false, 'Lay one more part', function () { lay(d.m + 1); }, 4.600, 109.500);
        K.touch(st, { x: 4, y: 34, w: 80, h: 11, z: 8, dir: 'h', on: live, at: function () { return go ? null : [x0 + r.a * u / d.a, 39.500]; }, value: function () { return d.a; }, want: function (qx) { return Math.max(1, Math.min(12, Math.round(r.a * u / Math.max(2, qx - x0)))); }, set: function (v) { X.wave += 1; cut(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        K.touch(st, { x: 4, y: 62, w: 92, h: 30, z: 8, dir: 'h', on: live, start: function () { if (top * d.a / r.a >= 2) return; nag += 1; sound('no'); X.say('One part is the whole run. Cut it into smaller parts first.'); X.draw(); }, at: function () { return go ? null : [Math.min(94, 7 + d.m * r.a / d.a * u2), ry + 2.500]; }, value: function () { return d.m; }, want: function (qx) { return Math.max(1, Math.min(Math.floor(top * d.a / r.a + 1e-9), Math.round((qx - 7) / (r.a / d.a * u2)))); }, set: function (v) { X.wave += 1; lay(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', won = X.won(), show = X.teach >= 1 || X.help || won || go, w = r.a * u, j, each = r.b / d.a, one = d.a === r.b, L = r.a / d.a * u2, t = nice(Number((d.m * each).toFixed(2)));
            s += card(3, 27, 81, 23) + K.txt(6, 32.300, 'The run', 4, '#1d2230', 'start') + K.txt(81, 32.300, m(r.a) + (r.u[0] === '$' ? ' for ' : ' in ') + r.b + ' ' + r.w[1], 4, '#e23a10', 'end'); for (j = 0; j < d.a; j++) s += D.rect(x0 + j * w / d.a + 0.2, 35, w / d.a - 0.4, 8.500, j ? '#5f6a7d' : TINT[0], 0.8); for (j = 1; j < d.a; j++) s += D.line(x0 + j * w / d.a, 34, x0 + j * w / d.a, 44.500, '#1d2230', 0.5);
            if (nag && d.a < 2) s += '<g class="k-shake">' + tag(42, 58, 'cut this first ↑', '#ff4a1c', 4.200) + '</g><g data-n="' + nag + '"></g>'; s += K.txt(6, 48.500, '1 part = ' + nice(Number(each.toFixed(2))) + ' ' + (each === 1 ? r.w[0] : r.w[1]) + (show ? ', ' + (r.u[0] === '$' ? '$' + (r.a / d.a).toFixed(2) : nice(Number((r.a / d.a).toFixed(2))) + ' ' + r.u[0]) : ''), 3.600, one ? '#0b7f4f' : '#5a6678', 'start') + (one ? K.txt(81, 48.500, '✔', 4, '#12a86b', 'end') : '');
            // the new road, built out of that part
            s += D.rect(0, ry - 2, 100, 9, '#454e5e'); for (j = 0; j < d.m; j++) s += D.rect(7 + j * L + 0.2, ry - 2, L - 0.4, 9, j % 2 ? '#ff9a78' : TINT[0], 0.8, j === d.m - 1 && !fx.calm && !go ? 'class="k-pop"' : '') + (L > 4 ? K.txt(7 + (j + 0.5) * L, ry + 4.300, j + 1, Math.min(4.200, L * 0.6), '#1d2230') : '');
            s += D.rect(6.500, ry - 3, 0.9, 11, '#ffffff') + card(3, ry + 9.500, 94, 10) + K.txt(7, ry + 16.300, d.m + (d.m === 1 ? ' part = ' : ' parts = ') + t + ' ' + (t === 1 ? r.w[0] : r.w[1]), 4.600, '#087f92', 'start') + K.txt(93, ry + 16.300, show ? m(Number((d.m * r.a / d.a).toFixed(2))) : 'need ' + r.to + ' ' + r.w[1], 4.600, '#e23a10', 'end');
            V.set(s); if (!go) C.set(ride(r.ride, Math.max(16, 7 + d.m * L), ry + 1, 0.62, { driver: r.ride === 'pump' ? '' : X.pick() }));
          },
          point: function () { if (go || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.a !== r.b ? [92, d.a < r.b ? 37 : 49] : d.m < r.to ? [76, 116] : d.m > r.to ? [30, 116] : null; },
          miss: function () { var t = nice(Number((d.m * r.b / d.a).toFixed(2))); go = true; X.say('That road is ' + t + ' ' + (t === 1 ? r.w[0] : r.w[1]) + ' long. You need ' + r.to + '.'); fx.shake(st, 0.8); X.later(6000, function () { go = false; X.say(X.askFor()); }); },
          win: function () { go = true; drive(C, ride(r.ride, 16, ry + 1, 0.62, { driver: r.ride === 'pump' ? '' : X.pick(), fire: true }), [[0, 0], [1, r.ans * u2 - 9]], 1700); X.sk.after(1500, function () { fx.boom(st, 'spark', 7 + r.ans * u2, ry, { n: 30 }); }); return null; }
        };
      }
    },

    /* ================ plank the crack: the same length in another unit */
    plank: {
      action: 'Drive!', say: 'Set how many planks. They must reach the other side.',
      read: function (o, no) {
        var len = o.plank[0], q = o.unit[1], n = nice(len / q); if (!(len > 0) || !int(n, 2, 40)) no('needs `plank`: [length, unit] and `unit`: [name, how much of that length one plank is], coming out whole'); if (!int(o.trap, 1, 99) || o.trap === n) no('needs a `trap`, another number of planks'); if (!o.rule) no('needs a `rule`, such as "3 feet = 1 yard"');
        // inches to centimeters, or miles to kilometers: never a whole number either way, and never exact, so the game says "about"
        var about = nice(q) % 1 !== 0 && nice(1 / q) % 1 !== 0;
        return { len: len, u: o.plank[1], p: o.unit[0], q: q, n: n, trap: o.trap, rule: about ? o.rule.replace(' = ', ' is about ') : o.rule, w: o.words || [o.plank[1], o.unit[0]], ride: o.ride || 'couch', long: q > 1, about: about, kind: q > 1 ? 'long' : 'short' };
      },
      data: function () { return { n: 0 }; }, ask: function (r) { return 'The crack is ' + r.len + ' ' + r.w[0] + ' wide. How many ' + r.w[1] + ' of plank?'; },
      win: function (r) { return r.long ? r.len + ' ÷ ' + r.q + ' = ' + r.n + '. ' + r.w[1].charAt(0).toUpperCase() + r.w[1].slice(1) + ' are longer, so you need fewer.' : r.len + ' × ' + nice(1 / r.q) + ' = ' + r.n + '. ' + r.w[1].charAt(0).toUpperCase() + r.w[1].slice(1) + ' are shorter, so you need more.'; },
      why: function (r) { var slip = r.trap === Math.round(r.len * r.q); return r.long ? (slip ? 'You multiplied. ' : '') + 'One plank is ' + r.q + ' ' + r.w[0] + ' long, so fewer planks fit.' : (slip ? 'You divided. ' : '') + 'One plank is shorter than 1 ' + r.u + ', so it takes more planks.'; },
      how: function (r) { return ['The red ruler shows the crack: ' + r.len + ' ' + r.w[0] + '.', 'Planks come in ' + r.w[1] + '. Lay enough to reach the other side.']; },
      lesson: function (r) { return r.long ? ['One plank covers ' + r.q + ' ' + r.w[0] + ' in one go.', 'How many ' + r.q + 's are in ' + r.len + '? ' + r.len + ' ÷ ' + r.q + ' = ' + r.n + '.', 'Longer planks, so fewer of them: ' + r.n + '.'] : ['Look at the rule: ' + r.rule + '.', 'So every 1 ' + r.u + ' needs ' + (r.about ? 'about ' : '') + nice(1 / r.q) + ' planks.', r.len + ' × ' + nice(1 / r.q) + ' = ' + r.n + '. Shorter planks, so more of them.']; },
      steps: function (r, slip) { var v = slip ? r.trap : r.n, out = []; if (Math.floor(v / 10)) out.push({ tap: 'up10', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'up1', times: v % 10 }); return out; },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V, C) {
        var r = X.r, d = X.d, st = X.stage, x0 = 24, x1 = 84, u = (x1 - x0) / r.len, pw = r.q * u, y = 66, go = false, laid = 0, splash = false;
        var set = function (v) { v = Math.max(0, Math.min(99, v)); if (v === d.n) { sound('no'); return; } d.n = v; d.moved = true; go = false; laid = 0; splash = false; }, step = function (dv) { return function () { sound(Math.abs(dv) > 1 ? 'chop' : 'tick'); set(d.n + dv); }; };
        [['down10', '− 10', -10], ['down1', '− 1', -1], ['up1', '+ 1', 1], ['up10', '+ 10', 10]].forEach(function (a, i) { X.key(a[0], a[1], 14 + i * 24, 21, false, a[1] + ' planks', step(a[2]), 4.600, 109.500); });
        K.touch(st, { x: 20, y: 46, w: 78, h: 32, z: 8, dir: 'h', relative: true, on: function () { return X.started() && !X.won(); }, start: function (p) { this.x = p[0]; this.n = d.n; }, value: function () { return d.n; }, want: function (qx) { return Math.max(0, Math.min(99, this.n + Math.round((qx - this.x) / Math.max(4, Math.min(8, pw))))); }, set: function (v) { X.wave += 1; set(v); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        var body = function (fire) { return ride(r.ride, x0 - 3, y - 0.6, 0.78, { driver: X.pick(), fire: fire }); };
        var run = function (won) {
          go = true; laid = 0; var show = Math.min(d.n, Math.ceil((102 - x0) / pw)), ms = Math.max(30, Math.min(160, 1100 / show)), i = 0, mine = X.wave, end = Math.min(130, d.n * pw);
          var next = function () { if (mine !== X.wave) return; laid = ++i; sound('tick'); X.draw(); if (i < show) { X.sk.after(ms, next); return; } X.sk.after(260, function () { if (mine !== X.wave) return; sound('chop');
            if (d.n >= r.n) drive(C, body(true), [[0, 0], [1, won ? x1 - x0 + 20 : 110]], won ? 1500 : 1900); else drive(C, body(true), [[0, 0], [0.62, end + 3, 0, 0], [1, end + 9, 34, 40]], 1500);
            X.sk.after(won ? 1300 : 1400, function () { if (d.n < r.n) { splash = true; sound('pop'); fx.boom(st, 'splash', x0 + end + 6, 88, { n: 50, size: 1.300 }); C.set(''); X.draw(); } }); }); }; next();
        };
        return {
          draw: function () {
            var s = fans(X), i, live = X.teach >= 1 || X.help || go || X.won(), n = go ? laid : live ? d.n : 0, won = X.won(), g = P.grad(['#dfe9ee', '#b9cbd6', '#8fa9b8']), over = Math.max(0, d.n - Math.ceil((101 - x0) / pw));
            // the crack, cut into the salt, with brine at the bottom
            s += g.def + D.rect(x0, y + 1, x1 - x0, 33, g.url) + P.water(x0, 87, x1 - x0, 13, '#45b7c9') + D.poly([[x0, y], [x0 + 3, y + 7], [x0 + 0.6, y + 15], [x0 + 3.600, y + 24], [x0, 100], [0, 100], [0, y]], '#f7fafc') + D.poly([[x1, y], [x1 - 3, y + 8], [x1 - 1, y + 16], [x1 - 3.400, y + 25], [x1, 100], [100, 100], [100, y]], '#f7fafc') + D.path('M0 ' + y + 'H' + x0 + 'l3 7 -2.400 8 3 9 -3.600 11M100 ' + y + 'H' + x1 + 'l-3 8 2 8 -2.400 9 3.400 10', 'none', 'stroke="#a9bccb" stroke-width=".7"');
            // the ruler that comes with the job
            s += '<g opacity="' + (go ? 0.28 : 1) + '">' + D.line(x0, 56, x1, 56, '#e23a10', 0.7); for (i = 0; i <= r.len; i++) s += D.line(x0 + i * u, i % 5 && i !== r.len ? 55 : 54, x0 + i * u, i % 5 && i !== r.len ? 57 : 58, '#e23a10', 0.45); s += tag((x0 + x1) / 2, 55.700, r.len + ' ' + r.w[0], '#e23a10', 4.200) + '</g>';
            for (i = 0; i < n; i++) { var x = x0 + i * pw; if (x > 101) break; s += D.rect(x + 0.15, y - 1.600, pw - 0.3, 3, i % 2 ? '#d9954c' : '#c07a35', 0.6, i === n - 1 && !fx.calm ? 'class="k-pop"' : '') + (pw > 6 ? K.txt(x + pw / 2, y + 0.7, i + 1, 2.700, '#3b2208') : ''); }
            if (go && over && laid >= Math.ceil((102 - x0) / pw) - 1) s += tag(84, 60, '+' + over + ' more →', '#1d2230', 3.800);
            // the rule and the stack
            s += card(3, 28, 57, 11) + K.txt(31.500, 35.300, r.rule, r.about ? 4.300 : 4.600, '#1d2230') + card(63, 28, 34, 11, '#1b2130') + K.txt(80, 35.500, d.n + (d.n === 1 ? ' plank' : ' planks'), 4.800, '#ffb020');
            if (!live && d.n) { var c = Math.min(d.n, 24); for (i = 0; i < c; i++) s += D.rect(4 + Math.floor(i / 12) * 9.500, 97 - (i % 12) * 2, 8.800, 1.700, i % 2 ? '#d9954c' : '#c07a35', 0.4); if (d.n > 24) s += K.txt(25.500, 97, '+' + (d.n - 24), 3.600, '#7a4a1c', 'start'); }
            s += D.pic('🦩', x1 - 10, 84.500, 11) + (splash ? D.pic('☂', x1 - 13, 77, 9, 'class="k-pop"') : ''); if (splash) s += D.pic('🫧', x0 + Math.min(r.len * u - 4, d.n * pw + 7), 90, 8, 'class="k-bob"') + D.pic('🛟', x0 + Math.min(r.len * u - 6, d.n * pw + 14), 90, 7, 'class="k-bob"');
            V.set(s); if (!go) C.set(body(false));
          },
          point: function () { if (go || !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.n) return null; var v = r.n - d.n; return [v >= 10 ? 88 : v > 0 ? 64 : v <= -10 ? 16 : 40, 116]; },
          miss: function () { var c = nice(Number((d.n * r.q).toFixed(1))), t = (r.about ? 'about ' : '') + c + ' ' + (c === 1 ? r.w[0].replace(/^feet$/, 'foot').replace(/inches$/, 'inch').replace(/s$/, '') : r.w[0]); X.say(d.n > r.n ? 'You built ' + t + ' of road. That reaches the next town.' : 'Splash. Your planks cover only ' + t + '.'); run(false); X.later(8000, function () { go = false; laid = 0; splash = false; C.set(body(false)); X.say(X.askFor()); }); },
          win: function () { run(true); return r.about ? 'That reaches the other side. The uncle salutes.' : 'Not one plank left over. The uncle salutes.'; }
        };
      }
    },

    /* ================ the full hour: a fraction of the time, grown to a whole one */
    hour: {
      action: 'Drive!', say: function (r) { return 'Lay pieces of road until the clock is full. ' + (r.b[0] > 1 ? 'Cut the stretch first!' : 'A full clock is 1 ' + r.w[2] + '.'); },
      read: function (o, no) {
        var a = o.hour[0], b = o.hour[1]; if (![a, b].every(function (q) { return Array.isArray(q) && int(q[0], 1, 9) && int(q[1], 2, 12); })) no('needs `hour`: [[1, 2], [1, 4]], a distance and a time'); var num = a[0] * b[1], den = a[1] * b[0]; if (num / den > 6) no('goes too far');
        return { a: a, b: b, dist: a[0] / a[1], t: b[0] / b[1], num: num, den: den, rate: num / den, tc: b[1], tm: b[0], ride: o.ride || 'couch', w: o.words || ['mile', 'miles', 'hour'], top: Math.max(1, Math.ceil(num / den * 1.150 - 1e-9)), kind: b[0] > 1 ? 'cut' : '' };
      },
      data: function () { return { c: 1, m: 1 }; }, ask: function (r) { return r.a.join('/') + ' ' + r.w[0] + ' in ' + r.b.join('/') + ' ' + r.w[2] + '. How far in 1 ' + r.w[2] + '?'; },
      win: function (r) { return r.a.join('/') + ' ÷ ' + r.b.join('/') + ' = ' + fr(r.num, r.den) + '. That is ' + fr(r.num, r.den) + ' ' + (r.rate > 1 ? r.w[1] : r.w[0]) + ' per ' + r.w[2] + '.'; },
      why: function (r) { return 'You multiplied the fractions and the stretch got shorter. A full ' + r.w[2] + ' must go further than ' + r.b.join('/') + ' of one.'; },
      how: function (r) { return r.b[0] > 1 ? ['A full clock is 1 ' + r.w[2] + '. First cut the stretch into smaller pieces.', { at: r.b[0] - 1, say: 'Now lay pieces until the clock is full.' }] : ['A full clock is 1 ' + r.w[2] + '. The colored part is the time so far.', 'Every piece of road fills more of the clock. Fill it!']; },
      lesson: function (r) { var one = fr(r.a[0], r.a[1] * r.b[0]); return r.b[0] === 1 ? ['The clock shows 1/' + r.b[1] + ' of ' + an(r) + '. ' + r.b[1] + ' of those fill it.', 'So lay the stretch ' + r.b[1] + ' times.', r.b[1] + ' × ' + r.a.join('/') + ' = ' + fr(r.num, r.den) + ' for a whole ' + r.w[2] + '.'] : ['The clock shows ' + r.b.join('/') + '. Cut it into ' + r.b[0] + ' to get just 1/' + r.b[1] + '.', { at: r.b[0] - 1, say: 'Each piece is ' + one + ' ' + r.w[0] + '. ' + r.b[1] + ' of them fill the clock.' }, { at: r.b[0], say: r.b[1] + ' × ' + one + ' = ' + fr(r.num, r.den) + '.' }]; },
      steps: function (r, slip) { var c = slip ? r.tc : r.b[0], m = slip ? r.tm : r.b[1], out = []; if (c > 1) out.push({ tap: 'cut', times: c - 1 }); if (m > 1) out.push({ tap: 'lay', times: m - 1 }); return out; },
      check: function (r, d) { return close(r.t * d.m / d.c, 1); }, trap: function (r, d) { return close(d.m / d.c, r.t) && !close(r.t * d.m / d.c, 1); },
      scene: function (X, V, C, W) {
        var r = X.r, d = X.d, st = X.stage, x0 = 22, L = 72, u = L / r.top, y = 80, cx = 21, cy = 44, R = 13.500, go = false, time = 0, live = function () { return X.started() && !X.won(); };
        var piece = function () { return r.dist / d.c; }, bit = function () { return r.t / d.c; }, cap = function () { return Math.min(14, Math.floor(r.top / piece() + 1e-9)); };
        var cut = function (v) { if (v < 1 || v > 8) { sound('no'); return; } d.c = v; d.m = Math.max(1, Math.min(d.m, cap())); d.moved = true; go = false; sound('chop'); }, lay = function (v) { if (v < 1 || v > cap()) { sound('no'); return; } d.m = v; d.moved = true; go = false; sound(close(v * bit(), 1) ? 'ding' : 'pop'); };
        X.key('uncut', '− cut', 14, 21, false, 'One cut less', function () { cut(d.c - 1); }, 4.400, 109.500); X.key('cut', '+ cut', 38, 21, false, 'Cut into one more piece', function () { cut(d.c + 1); }, 4.400, 109.500); X.key('unlay', '− piece', 62, 22, false, 'Take a piece back', function () { lay(d.m - 1); }, 4.100, 109.500); X.key('lay', '+ piece', 86, 22, false, 'Lay one more piece', function () { lay(d.m + 1); }, 4.100, 109.500);
        K.touch(st, { x: 20, y: 66, w: 79, h: 32, z: 8, dir: 'h', on: live, at: function () { return go ? null : [x0 + d.m * piece() * u, y + 2.600]; }, value: function () { return d.m; }, want: function (qx) { return Math.max(1, Math.min(cap(), Math.round((qx - x0) / (piece() * u)))); }, set: function (v) { X.wave += 1; lay(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        K.touch(st, { x: 44, y: 38, w: 52, h: 18, z: 8, dir: 'h', on: live, scrub: { x: ['uncut', 'cut'] }, per: 7 });
        var hand = function (t) { var a = t * Math.PI * 2; W.set(D.line(cx, cy, cx + Math.sin(a) * R * 0.86, cy - Math.cos(a) * R * 0.86, '#1d2230', 1.300) + D.circ(cx, cy, 1.600, '#1d2230')); }, body = function (fire) { return ride(r.ride, x0, y - 1, 0.64, { driver: X.pick(), fire: fire }); };
        var run = function (won) { go = true; time = 0; X.draw(); var T0 = d.m * bit(), t = Math.min(1, T0), ms = Math.max(1200, 2600 * t); sound('chop'); drive(C, body(true), [[0, 0], [1, r.rate * t * u]], ms); ticker(X, ms, function (k) { hand(t * k); }, function () { sound(won ? 'ding' : 'no'); if (won) fx.boom(st, 'firework', cx, cy, { colors: ['#ff4a1c', '#ffb020', '#0a9fb5'] }); }); };
        return {
          draw: function () {
            var s = '', i, won = X.won(), show = X.teach >= 1 || X.help || won, p = piece(), b = bit(), T0 = d.m * b, full = close(T0, 1), den = r.a[1] * d.c, w = 48;
            // the clock: one hour is the whole face
            s += D.rect(cx - 2.200, cy - R - 5, 4.400, 4, '#5f6a7d', 1) + D.circ(cx, cy + 0.8, R + 2, 'rgba(60,80,110,.2)') + D.circ(cx, cy, R + 2, full ? '#12a86b' : '#5f6a7d') + D.circ(cx, cy, R, '#ffffff');
            for (i = 0; i < d.m; i++) if (i * b < 1 - 1e-9) s += slice(cx, cy, R - 0.6, i * b, Math.min(1, (i + 1) * b), TINT[i % 2 ? 1 : 0], 'stroke="#ffffff" stroke-width=".4"'); if (T0 > 1 + 1e-9) s += slice(cx, cy, R * 0.55, 0, Math.min(1, T0 - 1), '#d9480f', 'opacity=".9"');
            for (i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; s += D.line(cx + Math.sin(a) * R * 0.88, cy - Math.cos(a) * R * 0.88, cx + Math.sin(a) * R * 0.97, cy - Math.cos(a) * R * 0.97, '#1d2230', 0.5); }
            s += tag(cx, cy + R + 4.200, full ? '1 ' + r.w[2] : show || go ? fr(d.m * r.b[0], d.c * r.b[1]) + ' ' + r.w[2] : 'full = 1 ' + r.w[2], full ? '#12a86b' : '#1d2230', 3.700);
            // the run they already did, and how it is cut
            s += card(43, 28, 54, 28) + K.txt(46, 33.500, 'So far', 3.600, '#5a6678', 'start'); for (i = 0; i < d.c; i++) s += D.rect(46 + i * w / d.c + 0.2, 38, w / d.c - 0.4, 9, i ? '#5f6a7d' : TINT[0], 0.8); for (i = 1; i < d.c; i++) s += D.line(46 + i * w / d.c, 36.800, 46 + i * w / d.c, 48.200, '#1d2230', 0.5);
            s += (d.c === 1 ? '' : K.txt(94, 33.500, 'cut in ' + d.c, 3.600, '#e23a10', 'end')) + K.txt(94, 53, show && d.c > 1 ? '1 piece = ' + fr(r.a[0], den) + ' ' + r.w[0] : r.a.join('/') + ' ' + r.w[0] + ', ' + r.b.join('/') + ' ' + r.w[2], 3.500, '#1d2230', 'end');
            // the road, with miles on it
            s += D.rect(0, y - 2.500, 100, 8.500, '#454e5e'); for (i = 0; i < d.m; i++) s += D.rect(x0 + i * p * u + 0.15, y - 2.500, p * u - 0.3, 8.500, TINT[i % 2 ? 1 : 0], 0.7, i === d.m - 1 && !go && !fx.calm ? 'class="k-pop"' : ''); s += D.rect(x0 - 0.5, y - 3.500, 0.9, 10.500, '#ffffff') + D.rect(x0, y + 9, L, 0.7, '#1d2230', 0.3);
            var sub = d.c > 1 && show ? den : r.a[1]; if (sub * r.top > 36) sub = r.a[1]; for (i = 0; i <= r.top * sub; i++) { var big = i % sub === 0, X0 = x0 + i / sub * u; s += D.line(X0, y + (big ? 7.600 : 8.300), X0, y + (big ? 11 : 10.300), '#1d2230', big ? 0.7 : 0.4) + (big ? K.txt(X0, y + 15, i / sub, 3.800, '#1d2230') : ''); } s += K.txt(17, y + 15, r.w[1], 3.500, '#5a6678', 'end');
            if (won) s += tag(Math.min(86, x0 + r.rate * u), y - 17.400, fr(r.num, r.den) + ' ' + (r.rate > 1 ? r.w[1] : r.w[0]), '#12a86b', 4.200);
            V.set(s); if (!go) { C.set(body(false)); hand(0); }
          },
          point: function () { if (go || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.c < r.b[0] ? [40, 116] : d.c > r.b[0] ? [17, 116] : d.m < r.b[1] ? [88, 116] : d.m > r.b[1] ? [65, 116] : null; },
          miss: function () { var T0 = d.m * bit(), t = fr(d.m * r.b[0], d.c * r.b[1]); X.say(T0 > 1 ? 'The clock went past 1 ' + r.w[2] + '. Too much road.' : 'The road ran out at ' + t + ' of ' + an(r) + '. Fill the clock!'); run(false); X.later(7000, function () { go = false; X.say(X.askFor()); X.draw(); }); },
          win: function () { run(true); return null; }
        };
      }
    },

    /* ================ the sign: what does the number mean? */
    sign: {
      action: 'Put it up', say: 'Wind the clock to 1 and see. Then drag plates onto the sign.',
      read: function (o, no) {
        var a = o.sign[0], b = o.sign[1], w = o.words, num = a[0] * (b[1] || 1), den = (a[1] || 1) * b[0], t = b[0] / b[1]; if (!Array.isArray(w) || w.length !== 4) no('needs `words`: many things, one unit, one thing, many units'); if (num % den || num / den < 2 || num / den > 9) no('needs a rate from 2 to 9'); if (!int(1 / t, 2, 12)) no('needs a time like 1/6');
        return { a: a, b: b, t: t, turns: Math.round(1 / t), amt: a[0] / (a[1] || 1), rate: num / den, w: w, pic: o.pic || 'tank' };
      },
      data: function () { return { t: 1, n: '', a: '', b: '' }; }, fa: function (q) { return q[1] && q[1] > 1 ? q[0] + '/' + q[1] : String(q[0]); },
      ask: function (r) { return 'It does ' + JOBS.sign.fa(r.a) + ' ' + r.w[2] + ' in ' + JOBS.sign.fa(r.b) + ' ' + r.w[1] + '. Build the rate sign.'; },
      win: function (r) { return 'In 1 ' + r.w[1] + ': ' + r.rate + ' ' + r.w[0] + '. So ' + r.rate + ' ' + r.w[0] + ' per ' + r.w[1] + '.'; },
      why: function (r) { return r.rate + ' ' + r.w[3] + ' per ' + r.w[2] + ' means one ' + r.w[2] + ' takes ' + r.rate + ' whole ' + r.w[3] + '. Check the picture.'; },
      how: function (r) { return ['Wind the clock to 1 ' + r.w[1] + ' and watch what it does.', { at: r.turns - 1, say: 'Now drag a number and two words onto the green sign.' }]; },
      lesson: function (r) { return ['Wind the clock to 1 whole ' + r.w[1] + '.', { at: r.turns - 1, say: 'In 1 ' + r.w[1] + ' it does ' + r.rate + ' ' + r.w[0] + '.' }, { at: r.turns, say: 'So the number goes with ' + r.w[0] + ': ' + r.rate + ' ' + r.w[0] + ' per ' + r.w[1] + '.' }]; },
      steps: function (r, slip) { return [{ tap: 'wind', times: r.turns - 1 }, { drag: 'n0', to: 'slotN' }, { drag: slip ? 'u1' : 'u0', to: 'slotA' }, { drag: slip ? 'u0' : 'u1', to: 'slotB' }]; },
      // both true signs count: 4 tanks per hour, and 1/4 hour per tank
      check: function (r, d) { return (d.n === 'n0' && d.a === 'u0' && d.b === 'u1') || (d.n === 'n1' && d.a === 'u1' && d.b === 'u0'); }, trap: function (r, d) { return d.n === 'n0' && d.a === 'u1' && d.b === 'u0'; }, ready: function (r, d) { return !!d.n && !!d.a && !!d.b; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, cx = 20, cy = 45, R = 13.500, sent = false, NUM = [String(r.rate), '1/' + r.rate, fr(r.a[0] * r.b[0], (r.a[1] || 1) * r.b[1])], cols = r.rate > 6 ? 4 : r.rate > 4 ? 3 : 2, sz = r.rate > 6 ? 11.500 : r.rate > 4 ? 13.500 : 19;
        if (NUM[2] === NUM[1] || NUM[2] === NUM[0]) NUM[2] = String(r.rate + 2);
        var wind = function (v) { if (v < 1 || v > r.turns) { sound('no'); return; } d.t = v; sent = false; sound(v === r.turns ? 'ding' : 'tick'); }; K.hot(X, 'wind', cx, cy, R * 2, R * 2, 'The clock. Wind it on', function () { wind(d.t >= r.turns ? 1 : d.t + 1); });
        K.touch(st, { x: cx - R - 3, y: cy - R - 3, w: R * 2 + 6, h: R * 2 + 6, z: 11, dir: 'turn', on: live, at: function () { var a = d.t * r.t * Math.PI * 2; return [cx + Math.sin(a) * (R + 1), cy - Math.cos(a) * (R + 1)]; }, value: function () { return d.t; }, want: function (qx, qy) { var a = Math.atan2(qx - cx, cy - qy) / Math.PI / 2, v = Math.round((a < 0 ? a + 1 : a) / r.t); if (v < 1) v = d.t > r.turns / 2 ? r.turns : 1; return Math.abs(v - d.t) > r.turns / 2 ? d.t : v; }, set: function (v) { X.wave += 1; wind(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var slots = {}, plates = {}, TEXT = { n0: [NUM[0], NUM[0]], n1: [NUM[1], NUM[1]], n2: [NUM[2], NUM[2]], u0: [r.w[0], r.w[2]], u1: [r.w[3], r.w[1]] }, face = function (t) { return '<div class="lk-key" style="font-size:' + (t.length > 7 ? 3 : 3.800) + 'cqw"><span>' + t + '</span></div>'; };
        [['slotN', 'n', 5, 19, 'num'], ['slotA', 'a', 26, 25, 'unit'], ['slotB', 'b', 68, 25, 'unit']].forEach(function (z) { slots[z[1]] = st.zone({ id: z[0], x: z[2], y: 82, w: z[3], h: 13, look: 'ghost', capacity: 1, swap: true, pad: 0.8, accepts: z[4], showLabel: false, label: 'A place on the sign', z: 6, onDrop: function (sp) { sp.pop(); sound('ding'); } }); X.g({ show: function () { slots[z[1]].el.style.visibility = 'visible'; }, hide: function () { slots[z[1]].el.style.visibility = 'hidden'; } }); });
        ['n1', 'n0', 'n2', 'u1', 'u0'].forEach(function (k, i) { var num = k.charAt(0) === 'n', w = num ? 15 : 22; plates[k] = X.g(st.sprite({ id: k, kind: num ? 'num' : 'unit', drag: true, html: face(TEXT[k][0]), w: w, h: 11, x: num ? 10.500 + i * 16.300 : 62.500 + (i - 3) * 23, y: 109.500, z: 12, label: TEXT[k][0] })); });
        st.on('change', function () { if (!live()) return; var v = ['n', 'a', 'b'].map(function (k) { var q = slots[k].sprites[0]; return q ? q.id : ''; }); if (v[0] === d.n && v[1] === d.a && v[2] === d.b) return; d.n = v[0]; d.a = v[1]; d.b = v[2]; d.moved = true; sent = false; ['u0', 'u1'].forEach(function (k) { plates[k].set({ html: face(TEXT[k][k === d.b || (k === d.a && d.n === 'n1') ? 1 : 0]), w: 22, h: 11 }); }); X.say(X.askFor()); X.draw(); });
        // n things in a row, the last one filled part of the way
        var row = function (n, x, y, s, per, c) { var out = '', i; for (i = 0; i < Math.ceil(n - 1e-9); i++) { var f = Math.min(1, n - i), X0 = x + (i % per) * s * 0.98, Y0 = y + Math.floor(i / per) * s, id = 'sg' + (serial += 1); if (r.pic === 'tank') out += D.rect(X0 - s * 0.34, Y0 - s * 0.42, s * 0.68, s * 0.84, '#ffffff', s * 0.08, 'stroke="#5f6a7d" stroke-width=".6"') + D.rect(X0 - s * 0.34 + 0.4, Y0 + s * 0.42 - 0.4 - (s * 0.84 - 0.8) * f, s * 0.68 - 0.8, (s * 0.84 - 0.8) * f, c || '#0a9fb5', s * 0.05); else if (r.pic === '🍕') out += '<g opacity=".18">' + OWN.pizza(X0, Y0, s) + '</g><clipPath id="' + id + '">' + slice(X0, Y0, s * 0.5, 0, f, '#fff') + '</clipPath><g clip-path="url(#' + id + ')">' + OWN.pizza(X0, Y0, s) + '</g>'; else out += '<g opacity=".18">' + D.pic(r.pic, X0, Y0, s * 0.92) + '</g><clipPath id="' + id + '"><rect x="' + (X0 - s / 2) + '" y="' + (Y0 - s / 2) + '" width="' + s * f + '" height="' + s + '"/></clipPath><g clip-path="url(#' + id + ')">' + D.pic(r.pic, X0, Y0, s * 0.92) + '</g>'; } return out; };
        return {
          draw: function () {
            var s = '', won = X.won(), i, t = d.t * r.t, amt = r.amt * d.t, full = d.t === r.turns, bad = sent && !won && d.n === 'n0' && d.a === 'u1' && d.b === 'u0';
            s += card(3, 27, 94, 49) + D.circ(cx, cy, R + 1.600, full ? '#12a86b' : '#5f6a7d') + D.circ(cx, cy, R, '#ffffff') + slice(cx, cy, R - 0.4, 0, t, '#ffc04a'); for (i = 0; i < r.turns; i++) { var a = i * r.t * Math.PI * 2; s += D.line(cx + Math.sin(a) * R * 0.7, cy - Math.cos(a) * R * 0.7, cx + Math.sin(a) * R * 0.98, cy - Math.cos(a) * R * 0.98, '#1d2230', 0.5); }
            s += tag(cx, cy + R + 6.200, full ? '1 ' + r.w[1] : fr(d.t * r.b[0], r.b[1]) + ' ' + r.w[1], full ? '#12a86b' : '#1d2230', 3.700) + (d.t === 1 && !won ? K.txt(cx, 73.500, 'wind it to 1', 3.300, '#e23a10') : '');
            if (!bad) s += row(amt, r.rate > 4 ? 43.500 : 48, r.rate > 6 ? 37 : r.rate > 4 ? 41 : 40, sz, cols) + K.txt(86, 51, full ? r.rate : fr(r.a[0] * d.t, r.a[1] || 1), amt % 1 ? 6.500 : 11, full ? '#0b7f4f' : '#1d2230') + K.txt(86, 58, amt > 1 ? r.w[0] : r.w[2], 4, full ? '#0b7f4f' : '#5a6678');
            else { s += K.txt(41, 33.500, 'In 1 ' + r.w[1] + ' it really does:', 3.300, '#0b7f4f', 'start') + row(r.rate, 45, 41, Math.min(9.500, 52 / r.rate), 9) + D.line(40, 50.500, 94, 50.500, '#c9d4df', 0.5) + K.txt(41, 56, 'Your sign says only:', 3.300, '#c2410c', 'start') + row(1 / r.rate, 45, 64, Math.min(9.500, 52 / r.rate), 9, '#d9480f') + K.txt(52, 65.500, '1/' + r.rate + ' ' + r.w[2], 4.200, '#c2410c', 'start'); }
            // the road sign
            s += D.rect(16, 94, 2.400, 6, '#8d9bab') + D.rect(81, 94, 2.400, 6, '#8d9bab') + D.rect(3, 79.500, 94, 17.500, won ? '#12a86b' : '#0b7f4f', 2.600) + D.rect(4, 80.500, 92, 15.500, 'none', 2, 'stroke="#ffffff" stroke-width=".6"') + K.txt(59.500, 90.500, 'per', 5.400, '#ffffff'); [['n', 5, 19, 'number'], ['a', 26, 25, 'of what?'], ['b', 68, 25, 'one what?']].forEach(function (z) { if (!d[z[0]]) s += D.rect(z[1] + 0.5, 82.500, z[2] - 1, 12, 'rgba(255,255,255,.12)', 1.800, 'stroke="#ffffff" stroke-width=".4" stroke-dasharray="1.500 1.200"') + K.txt(z[1] + z[2] / 2, 89.700, z[3], 3.200, '#d9f5e8'); });
            V.set(s);
          },
          point: function () { if (sent || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.t < r.turns ? [cx + 4, cy + 8] : d.n !== 'n0' ? [29, 116] : d.a !== 'u0' ? [88, 116] : d.b !== 'u1' ? [65, 116] : null; },
          miss: function () { sent = true; X.say(d.n === 'n0' && d.a === 'u1' ? r.rate + ' ' + r.w[3] + ' for one ' + r.w[2] + '? We would be here all week.' : d.n === 'n2' ? 'That number is not what 1 ' + r.w[1] + ' gets. Wind the clock and count.' : '1/' + r.rate + ' of a ' + r.w[2] + ' in a whole ' + r.w[1] + '? It is faster than that.'); fx.shake(st, 0.8); X.later(7000, function () { sent = false; X.say(X.askFor()); }); },
          win: function () { sent = true; d.t = r.turns; fx.boom(st, 'spark', 50, 88, { n: 34, colors: ['#ffffff', '#5ee0a0', '#ffb020'] }); return d.n === 'n1' ? 'Also true! That is the same speed, said the other way.' : null; }
        };
      }
    }
  };

  S.shell.add('speedrun', function (spec) {
    time = TIMES[spec.time] ? spec.time : 'noon'; var J = function (G) { return JOBS[G.r.job]; };
    return K.build('speedrun', spec, {
      picks: ['🗿', '🍍', '🤖', '🥑', '🪿', '🎃'], pickKey: 'drivers', pickLabel: 'Pick this driver', lines: ['Pick a driver.', 'Rev it. Tap 3 times.'], intro: 'Pick a driver. Then rev the engine.',
      host: '🏁', hostLabel: 'The race marshal', emoji: '🏁', done: 'Speed trials closed.', last: 'Record attempt. No help this time.', askSize: 3.9, cheerAt: [50, 50],
      read: function (o, name) { var job = Object.keys(JOBS).filter(function (k) { return o[k] != null; })[0], no = function (t) { fail('speedrun', name + ': ' + t); }; if (!job) no('needs one of ' + Object.keys(JOBS).join(', ')); var r = JOBS[job].read(o, no); r.job = job; r.kind = job + (r.kind || ''); return r; },
      data: function (G) { return J(G).data(G.r); }, say: function (G) { var t = J(G).say; return typeof t === 'function' ? t(G.r) : t; }, ask: function (G) { return J(G).ask(G.r); }, action: function (G) { return J(G).action; }, lesson: function (G) { return J(G).lesson(G.r); }, how: function (G) { return J(G).how(G.r); },
      win: function (G) { return J(G).win(G.r); }, why: function (G) { return J(G).why(G.r); }, steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready ? JOBS[r.job].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 74, 3, true), C = K.view(X, 0, 26, 100, 74, 5), W = K.view(X, 0, 26, 100, 74, 6), rev = 0, first = (spec.rounds[0] || {}).ride || 'tub'; if (first === 'pump') first = 'tub';
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 44, x: 50, y: 70, label: 'The ' + NAMES[first], hand: [64, 84], onTap: function (n) { rev = n; sound('toot'); fx.boom(st, 'smoke', 18, 80, { n: 10 + n * 10, size: 1 + n * 0.2 }); fx.boom(st, 'ember', 16, 78, { n: 12 * n }); if (n === 3) fx.shake(st, 1.4); } });
        var H = J(X.G).scene(X, V, C, W);
        return {
          draw: function () { if (X.started()) { H.draw(); return; } var on = X.step() === 1; V.set(fans(X) + D.rect(0, 88, 100, 5, '#454e5e') + D.path('M0 90.500h100', 'none', 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="4 3" opacity=".7"') + (rev && !fx.calm ? [58, 66, 74, 82].map(function (y, i) { return D.line(2 + i * 3, y, 14 + rev * 3 - i, y, '#ffffff', 0.9, 'opacity=".9"'); }).join('') : '') + ride(first, 78, 89, 2.300, { driver: on ? X.pick() : '', fire: rev > 0, more: on ? 'class="k-bob"' : '' })); },
          point: function () { return H.point(); }, miss: function () { H.miss(); },
          win: function () { var t = H.win(), end = X.index === X.total - 1; X.say(end ? LINES[4] : t || LINES[X.index % 4]); X.sk.after(400, function () { fx.boom(st, 'confetti', 50, 80, { n: 40, colors: ['#ff4a1c', '#0a9fb5', '#ffb020', '#1d2230'] }); }); if (end) fx.finale(X, ['#ff4a1c', '#0a9fb5', '#ffb020']); }
        };
      }
    });
  });
})();
