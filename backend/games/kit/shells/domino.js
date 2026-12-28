/* Sidekick game shell: domino. Domino Night. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A log cabin at night: a fire, snow at the window, a cat that wants to sleep. Stand dominoes on a number track, push the first one and WATCH.
   A domino is exactly as tall as one count, so it can only knock the next one over when they stand one count apart. Everything is drawn to scale.
     kind: 'skip', from: 85, step: 5, given: 3, place: 2       85, 90, 95 are standing. Stand up 100 and 105; the end is at 110.
                                                               trap: the last one stands as far along as it can, because the pattern got lost at the hundred
     kind: 'count', to: 20, step: 5, trap: 15                  how many dominoes that cover 5 inches reach 20 inches? trap: 20 - 5
     kind: 'share', to: 24, n: 6, trap: 18                     6 dominoes share 24 inches. Pull the row apart like an accordion. trap: 24 - 6
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky ('night' | 'storm' | 'dawn'), colors (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, SKY = 'night';
  var fail = function (t) { K.fail('domino', t); };
  // window sky, wall logs
  var SKIES = { night: [['#152350', '#3a4f94', '#8f86b8'], '#a5673a'], storm: [['#2b3b5e', '#5b7596', '#a9bccb'], '#8f6144'], dawn: [['#6b77bd', '#e2a0a8', '#ffd9a8'], '#b0713f'] };

  // the host: a hedgehog in a nightcap. moods: idle, yay, oh
  var face = function (m) {
    var i, s = '', spikes = ''; for (i = 0; i < 40; i++) { var a = i / 40 * Math.PI * 2, r = i % 2 ? 37 : 45; spikes += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (56 + Math.sin(a) * r * 0.94).toFixed(1); }
    s += '<path d="' + spikes + 'z" fill="#8a5a3c" stroke="#8a5a3c" stroke-width="3" stroke-linejoin="round"/><path d="' + spikes + 'z" fill="#a8744e" transform="translate(9 11) scale(.82)"/>' + D.circ(24, 50, 8, '#e9b98e') + D.circ(76, 50, 8, '#e9b98e') + D.oval(50, 65, 29, 25, '#ffe8cf') + D.oval(50, 78, 12, 8, '#fff6ea');
    s += D.circ(31, 71, 5.4, '#ff9f8a', 'opacity=".7"') + D.circ(69, 71, 5.4, '#ff9f8a', 'opacity=".7"');
    s += m === 'yay' ? '<path d="M33 61q5 -8 10 0M57 61q5 -8 10 0" fill="none" stroke="#33231c" stroke-width="3.6" stroke-linecap="round"/>' : D.circ(38, 60, m === 'oh' ? 6 : 4.8, '#33231c') + D.circ(62, 60, m === 'oh' ? 6 : 4.8, '#33231c') + D.circ(39.6, 58.2, 1.7, '#fff') + D.circ(63.6, 58.2, 1.7, '#fff');
    s += D.oval(50, 69, 5.4, 4, '#33231c') + D.circ(48.6, 67.8, 1.2, '#fff') + (m === 'yay' ? '<path d="M41 76q9 12 18 0z" fill="#7a2f2f"/><path d="M45 81q5 -4 10 0 -5 4 -10 0z" fill="#ff8a8a"/>' : m === 'oh' ? D.oval(50, 81, 4, 5, '#7a2f2f') : '<path d="M43 77q7 6 14 0" fill="none" stroke="#33231c" stroke-width="2.6" stroke-linecap="round"/>');
    return s + '<path d="M18 40Q34 2 74 8q18 4 20 24 -9 -9 -16 -5 4 6 4 13z" fill="#4d7fc4"/><path d="M27 25q24 -6 45 14l-10 1q-16 -13 -40 -6zM40 13q26 -2 42 18l-3 -3q-16 -14 -45 -10z" fill="#ffffff" opacity=".9"/>' + D.rect(14, 34, 72, 10, '#ffffff', 5) + D.circ(93, 35, 6.4, '#ffffff', 'stroke="#d5deec" stroke-width="1"');
  };

  K.look('domino', { world: 'wall:#a5673a:plain|none|0||wood|-2', host: '🦔', fx: 'thud', face: face, art: function (p) {
    var q = SKIES[SKY] || SKIES.night, w = q[1], g = P.grad(q[0]), log = P.grad([P.light(w, 0.22), w, P.dark(w, 0.34)]), st = P.grad(['#9a8f98', '#6d626e']), tb = P.grad(['#e0a868', '#b9773f', '#8a5230']), T = p.T, y = p.top, s = g.def + log.def + st.def + tb.def, i, j;
    for (i = 0; i * 9 < T; i++) { s += D.rect(-2, i * 9, 104, 9.2, log.url, 3) + D.line(4 + (i * 37) % 50, i * 9 + 3.4, 24 + (i * 37) % 60, i * 9 + 3.4, P.dark(w, 0.3), 0.35, 'opacity=".5"') + D.circ((i * 53 + 17) % 96, i * 9 + 5.4, 0.9, P.dark(w, 0.36), 'opacity=".6"'); }
    // the window: moon, snowy firs, frost in the corners
    s += D.rect(6, y + 27, 35, 31, '#6b3f22', 2) + D.rect(8, y + 29, 31, 27, g.url, 0.8) + '<svg x="8" y="' + (y + 29) + '" width="31" height="27" viewBox="0 0 31 27">' + (SKY === 'dawn' ? P.glow(8, 14, 16, '#fff0c4', 0.9) : P.moon(23, 7, 3.2)) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return D.circ((k * 11 + 4) % 31, (k * 5 + 2) % 14, 0.35, '#ffffff'); }).join('') + D.path('M0 21Q8 16 16 20T31 18V27H0Z', '#dfe9f7') + P.pine(5, 22, 0.62, '#3f7478') + P.pine(13, 23.4, 0.46, '#4b8488') + P.pine(26, 22.4, 0.7, '#3f7478') + D.path('M0 24.4Q12 21 31 24V27H0Z', '#ffffff') + '</svg>';
    s += D.rect(22.6, y + 29, 1.8, 27, '#6b3f22') + D.rect(8, y + 41.4, 31, 1.6, '#6b3f22') + D.rect(4, y + 57, 39, 3, '#8a5230', 1) + D.path('M8 ' + (y + 55.8) + 'q8 -2.6 15 -.4t16 -.2v1.4h-31z', '#ffffff', 'opacity=".9"') + D.path('M4 ' + (y + 26) + 'h9q0 16 -8 24zM43 ' + (y + 26) + 'h-9q0 16 8 24z', '#c9473c', 'stroke="#9c2f2a" stroke-width=".4"') + D.rect(2, y + 24.6, 43, 2.2, '#6b3f22', 1.1);
    // the fireplace: stones, a warm fire, a mantel with books and a candle
    s += P.glow(74, y + 74, 46, '#ffb35c', 0.85) + D.rect(54, y + 47, 42, 50, st.url, 2); for (j = 0; j < 6; j++) for (i = 0; i < 5; i++) s += D.rect(54.6 + i * 8.6 - (j % 2) * 3, y + 48 + j * 8, 7.8, 7.2, ['#a49aa3', '#8d828e', '#978b91'][(i * 3 + j) % 3], 1.6, 'opacity=".8"');
    s += D.path('M61 ' + (y + 97) + 'V' + (y + 70) + 'q0 -11 14 -11t14 11v27z', '#2a1a1c') + P.glow(75, y + 82, 17, '#ff9a3c', 0.95) + '<g class="k-glow">' + D.path('M66 ' + (y + 88) + 'q-2 -9 4 -13 0 4 2 5 0 -9 6 -13 -1 6 3 9 1 -2 1 -4 5 6 2 16z', '#ff7a2e') + D.path('M69 ' + (y + 88) + 'q-1 -6 3 -8 1 2 2 2 0 -5 3 -7 0 4 2 6 3 3 1 7z', '#ffd45c') + '</g>';
    s += D.rect(50, y + 44, 48, 4, '#6b3f22', 1.2) + D.rect(50, y + 44, 48, 1.2, '#9a6238', 0.6) + [['#4d7fc4', 6], ['#c9473c', 7.4], ['#e0a93c', 5.6]].map(function (b, k) { return D.rect(54 + k * 2.6, y + 44 - b[1], 2.3, b[1], b[0], 0.4); }).join('') + D.rect(89, y + 38.4, 2.6, 5.6, '#fff3d9', 0.6) + P.glow(90.3, y + 36, 6, '#ffe08a', 0.9) + '<path class="k-glow" d="M90.3 ' + (y + 33.6) + 'q2 2.6 0 4.6 -2 -2 0 -4.6z" fill="#ffb02e"/>';
    // the table everything happens on
    return s + D.rect(-1, y + 88, 102, T - y - 87, tb.url) + D.rect(-1, y + 87, 102, 2, '#f0c890') + D.rect(-1, y + 98.6, 102, 0.5, '#7a4526', 0, 'opacity=".55"') + [0, 1, 2, 3].map(function (k) { return D.path('M' + (k * 29 - 6) + ' ' + (y + 104 + k * 4) + 'q16 -1.6 34 0', 'none', 'stroke="#7a4526" stroke-width=".4" opacity=".4"'); }).join('');
  } });

  // ------------------------------------------------------------------ dominoes, and what waits at the end of the row
  var INK = '#4a2b18', COLORS = [['#e4574a', '#8f2a22'], ['#f2923a', '#99500f'], ['#f2c53a', '#94700e'], ['#58b368', '#256b38'], ['#4d8fe0', '#1f4f94'], ['#9a6fe0', '#523091']], int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, X0 = 9, X1 = 82, TOP = 88, TH = 3;
  var tag = function (x, y, t, w, size, c) { return D.rect(x - w / 2, y - 3.1, w, 6.2, '#fffaf0', 2, 'stroke="' + (c || '#c98a52') + '" stroke-width=".6"') + K.txt(x, y + (size || 4.2) * 0.35, t, size || 4.2, INK); };
  // one domino standing with its left foot at x, h tall. a: how far it has tipped (degrees), or anim: a delay in ms for a fall to angle a
  var tile = function (x, h, c, o) {
    o = o || {}; var g = P.grad([P.light(c[0], 0.45), c[0], P.dark(c[0], 0.2)], 'flat'), b = g.def + D.rect(x, TOP - h, TH, h, g.url, 0.9, 'stroke="' + c[1] + '" stroke-width=".4"') + D.line(x + 0.5, TOP - h / 2, x + TH - 0.5, TOP - h / 2, c[1], 0.45) + D.circ(x + TH / 2, TOP - h * 0.75, 0.62, '#fffaf0') + D.circ(x + TH / 2, TOP - h * 0.25, 0.62, '#fffaf0'), org = 'transform-box:view-box;transform-origin:' + (x + TH).toFixed(2) + 'px ' + TOP + 'px;';
    if (o.a == null) return o.more ? '<g ' + o.more + '>' + b + '</g>' : b;
    return o.anim == null ? '<g transform="rotate(' + o.a + ' ' + (x + TH) + ' ' + TOP + ')">' + b + '</g>' : '<g style="' + org + '--a:' + o.a + 'deg;animation:domfall ' + (o.ms || 260) + 'ms cubic-bezier(.55,.05,.9,.5) ' + o.anim + 'ms both">' + b + '</g>';
  };
  var KEYF = '<style>@keyframes domfall{from{transform:rotate(0)}to{transform:rotate(var(--a))}}</style>';
  // the thing at the end. it wakes up when the last domino bumps it
  var ENDS = ['bell', 'toast', 'gift', 'kettle', 'lamp'], END = {
    bell: function (x, on) { return D.rect(x + 0.4, TOP - 1.6, 11, 1.8, '#7a4526', 0.8) + D.path('M' + (x + 5.8) + ' ' + (TOP - 2) + 'v-13h-3', 'none', 'stroke="#7a4526" stroke-width="1.3"') + '<g ' + (on && !fx.calm ? 'class="k-shake" style="animation-iteration-count:8"' : '') + '>' + D.pic('🔔', x + 4, TOP - 9, 10) + '</g>'; },
    toast: function (x, on) { return (on ? D.pic('🍞', x + 6, TOP - 17, 9, 'class="k-bob"') : D.rect(x + 3, TOP - 10.6, 6, 3, '#e0a868', 1)) + D.rect(x + 0.4, TOP - 9, 12, 9, '#c9d3de', 2.4, 'stroke="#7f8c9c" stroke-width=".5"') + D.rect(x + 2, TOP - 7.6, 8.6, 1.4, '#ffffff', 0.7, 'opacity=".7"') + D.rect(x + 11, TOP - 5, 2, 1.8, '#3a3f5c', 0.4); },
    gift: function (x, on) { return on ? D.pic('🧸', x + 6.4, TOP - 12.4, 12, 'class="k-bob"') + D.rect(x + 0.6, TOP - 7, 11.6, 7, '#5aa786', 0.8, 'stroke="#2f6b52" stroke-width=".5"') + D.rect(x + 5.4, TOP - 7, 2, 7, '#ffd45c') : D.pic('🎁', x + 6.4, TOP - 6.4, 13); },
    kettle: function (x, on) { return D.pic('🫖', x + 6.4, TOP - 6, 13) + (on ? [0, 1, 2].map(function (k) { return P.cloud(x + 2 - k * 1.4, TOP - 13 - k * 4.6, 0.3 + k * 0.12, '#ffffff', 'class="k-bob" opacity=".9"'.replace('class="k-bob" ', '')); }).join('') : ''); },
    lamp: function (x, on) { return (on ? P.glow(x + 6, TOP - 12, 22, '#ffe08a', 1) : '') + D.rect(x + 3, TOP - 1.6, 6.6, 1.8, '#7a4526', 0.8) + D.rect(x + 5.6, TOP - 9, 1.4, 8, '#7a4526') + D.path('M' + (x + 1.6) + ' ' + (TOP - 8.4) + 'l2.4 -7h4.6l2.4 7z', on ? '#fff0a8' : '#d8b98a', 'stroke="#9a6238" stroke-width=".5"'); }
  };
  var WISH = ['Ring the bell', 'Make toast', 'Open the gift', 'Tea time', 'Light the lamp'];
  // the cat on the mantel. it would like some quiet
  var cat = function (x, y, m) { var c = '#e8954a', d = '#b5662a'; return P.at(x, y, 1, D.oval(0, -3.4, 8, 3.6, c, 'stroke="' + d + '" stroke-width=".4"') + D.path('M-3 -6.6l-.6 1.8M0 -7l-.2 2M3 -6.6l.4 1.8', 'none', 'stroke="' + d + '" stroke-width=".9"') + D.path('M7 -2.4q3.6 3 -1 5.4', 'none', 'stroke="' + c + '" stroke-width="1.8"') + (m === 'up' ? D.path('M-9.6 -11.4l.4 -3.4 2.6 1.8h2.6l2.6 -1.8 .4 3.4z', c, 'stroke="' + d + '" stroke-width=".4"') + D.circ(-5.4, -9.4, 4.4, c, 'stroke="' + d + '" stroke-width=".4"') + D.circ(-7, -9.8, 0.9, '#fff') + D.circ(-3.8, -9.8, 0.9, '#fff') + D.circ(-7, -9.7, 0.5, '#2b2230') + D.circ(-3.8, -9.7, 0.5, '#2b2230') + D.path('M-6.2 -7.6q.8 .7 1.6 0', 'none', 'stroke="#2b2230" stroke-width=".4"') : D.path('M-10 -5.4l0 -3 2.4 1.4h2.4l2.4 -1.4 .2 3z', c, 'stroke="' + d + '" stroke-width=".4"') + D.oval(-6.4, -3.6, 4.4, 3.4, c, 'stroke="' + d + '" stroke-width=".4"') + D.path(m === 'peek' ? 'M-8.8 -3.8q.8 .8 1.6 0M-5 -4a.6 .6 0 1 0 1.2 0' : 'M-8.8 -3.8q.8 .8 1.6 0M-5.2 -3.8q.8 .8 1.6 0', 'none', 'stroke="#2b2230" stroke-width=".45"')) + (m ? '' : K.txt(-11, -9, 'z', 3.4, '#fffaf0') + K.txt(-13.4, -12.4, 'z', 2.6, '#fffaf0'))); };
  var touch = function (X, o) { var el = K.touch(X.stage, o); if (el) (X.areas = X.areas || []).push(el); return el; };
  var many = function (n) { return n + (n === 1 ? ' domino' : ' dominoes'); };
  // who falls? pos: where they stand (in numbers, from left to right), reach: how far a falling one gets, end: where the thing at the end stands
  var chain = function (pos, reach, end) { var n = 1, i; if (!pos.length) return { n: 0, hit: false }; for (i = 1; i < pos.length; i++) { if (pos[i] - pos[i - 1] > reach + 1e-9) break; n = i + 1; } return { n: n, hit: n === pos.length && end - pos[n - 1] <= reach + 1e-9 && pos[n - 1] < end, stop: pos[n - 1] }; };

  // the table: draws a row and plays the push. row() -> { pos, reach, end, lo, extra }
  var table = function (X) {
    var st = X.stage, me = { run: null, mood: '' };
    me.x = function (v, r) { return X0 + (v - r.lo) / (r.end - r.lo) * (X1 - X0); };
    me.draw = function (r, o) {
      o = o || {}; var s = KEYF, u = (X1 - X0) / (r.end - r.lo), h = r.reach * u, c = COLORS[X.memo.kind % 6], i, go = me.run, dt = me.dt, kind = ENDS[X.index % 5];
      s += cat(63, 43.8, me.mood) + D.line(X0, TOP + 1.6, X1 + 3, TOP + 1.6, '#7a4526', 0.5);
      for (i = 0; i < r.pos.length; i++) { var x = me.x(r.pos[i], r) - TH, a = null; if (x > 101) continue; if (go && i < go.n) { var last = i === go.n - 1, nxt = i + 1 < r.pos.length ? (r.pos[i + 1] - r.pos[i]) * u : (r.end - r.pos[i]) * u; a = last && !go.hit ? 90 : Math.min(88, 90 - Math.atan2(TH, Math.max(TH, nxt)) * 57.3 * 0.9); } s += tile(x, h, c, a == null ? { more: go && i === go.n ? 'class="k-shake"' : o.hot === i ? 'class="k-bob"' : '' } : { a: a, anim: fx.calm || go.still ? null : i * dt, ms: 250 }); }
      return s + END[kind](X1 + 0.8, !!(go && go.hit && go.done)) + (r.extra ? me.heap(r.extra, c, h) : '');
    };
    // dominoes with no room left: a heap on the right
    me.heap = function (n, c, h) { var s = '', i; for (i = 0; i < Math.min(16, n); i++) s += '<g transform="translate(' + (90 - (i % 4) * 6 + (i * 7 % 5)) + ' ' + (82 - Math.floor(i / 4) * 5.4) + ') rotate(' + ((i * 47) % 70 - 35 + 90) + ')"><g ' + (fx.calm || !me.run || me.run.done ? '' : 'class="k-fall" style="animation-delay:' + i * 40 + 'ms"') + '>' + D.rect(-1.5, -Math.min(6, h / 2), 3, Math.min(12, h), c[0], 0.8, 'stroke="' + c[1] + '" stroke-width=".4"') + '</g></g>'; return s; };
    // push the first one. then(result) runs when all is quiet
    me.push = function (r, then) {
      var c = chain(r.pos, r.reach, r.end), i, n = c.n; if (r.extra) c.hit = false;   // a heap on the bell is not a ring
      me.dt = Math.max(70, Math.min(210, 1500 / Math.max(1, n))); me.run = c; me.mood = 'peek'; X.draw();
      if (fx.calm) { c.done = true; me.mood = c.hit ? 'up' : 'peek'; X.draw(); if (then) then(c); return c; }
      for (i = 0; i < n; i++) (function (i) { X.sk.after(i * me.dt + 190, function () { if (me.run !== c) return; sound(i % 2 ? 'pop' : 'tick'); fx.boom(st, 'dust', me.x(r.pos[i], r) + 6, TOP - 1, { n: 4, size: 0.6 }); }); })(i);
      X.sk.after(n * me.dt + 260, function () { if (me.run !== c) return; c.done = c.still = true; me.mood = c.hit ? 'up' : 'peek'; if (c.hit) { sound('ding'); fx.shake(st, 0.6); fx.boom(st, 'star', X1 + 7, TOP - 10, { n: 22 }); fx.boom(st, 'spark', X1 + 7, TOP - 10, { n: 22 }); } else sound('no'); X.draw(); if (then) then(c); });
      return c;
    };
    me.reset = function () { me.run = null; me.mood = ''; };
    return me;
  };
  var ticks = function (r, x, every, label, size) { var s = '', v; for (v = r.lo; v <= r.end + 1e-9; v += every) s += D.line(x(v), TOP + 1, x(v), TOP + (label && label(v) !== '' ? 4 : 3), '#5a2f17', 0.45) + (label && label(v) !== '' ? D.text(x(v), TOP + 8.4, label(v), size || 4, INK, 'middle', '#f0c890') : ''); return s; };

  var MODES = {
    // ---------------------------------------------------------------- stand up the next numbers of a count
    skip: {
      read: function (o, nm) {
        if ([2, 5, 10, 100].indexOf(o.step) < 0 || !int(o.from, 0, 1000) || !int(o.given, 1, 4) || !int(o.place, 1, 4)) fail(nm + ' needs `from`, `step` (2, 5, 10 or 100), `given` and `place` (1 to 4 each)');
        var s = o.step, snap = s === 100 ? 50 : s === 10 ? 5 : 1, i, have = [], ans = [], end = o.from + s * (o.given + o.place); for (i = 0; i < o.given; i++) have.push(o.from + i * s); for (i = 0; i < o.place; i++) ans.push(o.from + (o.given + i) * s);
        var trap = ans.slice(); trap[trap.length - 1] = end - snap; if (end > 1000) fail(nm + ': the count must stay within 1000'); return { step: s, snap: snap, have: have, ans: ans, trap: trap, end: end };
      },
      how: function (G) { var r = G.r; return ['The row already goes ' + r.have.join(', ') + '.', { at: 1, say: 'Slide each new domino to the next number.' }]; },
      lesson: function (G) { var r = G.r, a = r.have[r.have.length - 1], per = r.step / r.snap; return ['We count by ' + r.step + 's. Each domino stands ' + r.step + ' more.', { at: 1, say: a + ' and ' + r.step + ' more is ' + r.ans[0] + '. Stand it there.' }].concat(r.ans.length > 1 ? [{ at: per, say: 'Keep the same count: ' + r.ans.join(', ') + '.' }] : []); },
      data: function () { return { v: [], at: -1 }; },
      say: function (G) { return 'Slide each domino to the next number. Then push!'; },
      ask: function (G) { return 'Count by ' + G.r.step + 's: ' + G.r.have.join(', ') + '... Stand up the next ' + (G.r.ans.length === 1 ? 'one!' : G.r.ans.length + '!'); },
      action: function () { return 'Push!'; },
      win: function (G) { var l = G.r.have.concat(G.r.ans); return 'Clack! ' + l.slice(-5).join(', ') + '. Always ' + G.r.step + ' more.'; },
      why: function (G) { var r = G.r, n = r.trap.length, p = n > 1 ? r.trap[n - 2] : r.have[r.have.length - 1]; return 'From ' + p + ' to ' + r.trap[n - 1] + ' is ' + (r.trap[n - 1] - p) + '. Every jump must be ' + r.step + '.'; },
      steps: function (G, slip) { var r = G.r, p = r.have[r.have.length - 1], out = []; (slip ? r.trap : r.ans).forEach(function (v) { out.push({ tap: 'next' }); var k = (v - p) / r.snap - 1; if (k > 0) out.push({ tap: 'right', times: k }); p = v; }); return out; },
      check: function (r, d) { return d.v.join() === r.ans.join(); }, trap: function (r, d) { return d.v.join() === r.trap.join(); }, ready: function (r, d) { return d.v.length === r.ans.length; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, T = table(X), lo = r.have[0], row = function () { return { pos: r.have.concat(d.v).sort(function (a, b) { return a - b; }), reach: r.step, end: r.end, lo: lo }; }, x = function (v) { return T.x(v, { lo: lo, end: r.end }); }, first = r.have[r.have.length - 1];
        var free = function (v, me) { return v > first && v < r.end && d.v.every(function (q, i) { return i === me || q !== v; }); };
        var stand = function (v) { if (d.v.length >= r.ans.length) { sound('no'); X.say('All dominoes are out. Slide them!'); return false; } var p = v == null ? Math.max.apply(null, [first].concat(d.v)) + r.snap : v; while (p < r.end && !free(p, -1)) p += r.snap; if (p >= r.end) { p = first + r.snap; while (!free(p, -1)) p += r.snap; } d.v.push(p); d.at = d.v.length - 1; d.moved = true; T.reset(); sound('pop'); fx.boom(st, 'dust', x(p), TOP, { n: 6, size: 0.7 }); return true; };
        var slide = function (k) { return function () { if (d.at < 0) { if (!stand()) sound('no'); return; } var v = d.v[d.at] + k * r.snap; while (v > first && v < r.end && !free(v, d.at)) v += k * r.snap; if (!free(v, d.at)) { sound('no'); return; } d.v[d.at] = v; T.reset(); sound('tick'); }; };
        X.key('left', '◀', 14, 22, false, 'Slide it back', slide(-1), 6, 109); X.key('next', 'New domino', 50, 46, true, 'Stand up a new domino', function () { stand(); }, 5, 109); X.key('right', '▶', 86, 22, false, 'Slide it along', slide(1), 6, 109);
        touch(X, { x: X0 - 4, y: 62, w: X1 - X0 + 8, h: 38, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); },
          start: function (p) { var best = -1, far = 7; d.v.forEach(function (v, i) { var q = Math.abs(x(v) - 1.5 - p[0]); if (q < far) { far = q; best = i; } }); if (best >= 0) d.at = best; else { var v = lo + Math.round((p[0] + 1.5 - X0) / (X1 - X0) * (r.end - lo) / r.snap) * r.snap; if (v > first && v < r.end && d.v.length < r.ans.length) { stand(v); X.draw(); st.changed(); } } },
          value: function () { return d.at < 0 ? null : d.v[d.at]; }, want: function (px) { if (d.at < 0) return NaN; var v = lo + Math.round((px + 1.5 - X0) / (X1 - X0) * (r.end - lo) / r.snap) * r.snap; return free(v, d.at) ? v : d.v[d.at]; },
          set: function (v) { d.v[d.at] = v; T.reset(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); }, at: function () { return d.at >= 0 && !T.run ? [x(d.v[d.at]) - 1.5, TOP - r.step * (X1 - X0) / (r.end - lo) - 5.4] : null; } });
        return {
          table: T,
          draw: function () { var w = row(), s = ticks(w, x, r.snap === 1 ? 1 : r.snap, function (v) { return r.have.indexOf(v) >= 0 ? v : ''; }, r.end - lo > 5 * r.step ? 3.6 : 4), sorted = d.v.slice().sort(function (a, b) { return a - b; }); s += T.draw(w, { hot: d.at >= 0 && !T.run ? w.pos.indexOf(d.v[d.at]) : -1 });
            // every domino the child stands up carries its number; the jump over the last gap is drawn while help is on
            d.v.forEach(function (v, i) { s += tag(x(v) - 1.5, TOP + 7, v, 13, 4.2, i === d.at ? '#e8590c' : '#c98a52'); }); if (X.teach >= 1 || X.help || T.run) { var l = r.have.concat(sorted); for (var i = 1; i < l.length; i++) { var a = x(l[i - 1]) - 1.5, b = x(l[i]) - 1.5, ok = l[i] - l[i - 1] === r.step, y = TOP - r.step * (X1 - X0) / (r.end - lo) - 1.4; s += D.path('M' + a + ' ' + y + 'Q' + (a + b) / 2 + ' ' + (y - 5) + ' ' + b + ' ' + y, 'none', 'stroke="' + (ok ? '#fff3c4' : '#ff8a6b') + '" stroke-width=".7"') + (ok && X.teach < 2 ? '' : D.text((a + b) / 2, y - 3.4, '+' + (l[i] - l[i - 1]), 3.4, ok ? '#8a5310' : '#a8322a', 'middle', '#fff3d9')); } }
            // the box the dominoes come from
            var left = r.ans.length - d.v.length, q; for (q = 0; q < left; q++) { var mx = 73 + q * 4.2, cc = COLORS[X.memo.kind % 6]; s += D.rect(mx, 34.6, 3, 9.4, cc[0], 0.9, 'stroke="' + cc[1] + '" stroke-width=".4"') + D.line(mx + 0.5, 39.3, mx + 2.5, 39.3, cc[1], 0.4) + D.circ(mx + 1.5, 37, 0.6, '#fffaf0') + D.circ(mx + 1.5, 41.6, 0.6, '#fffaf0'); } return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || T.run) return null; var i, s = d.v; for (i = 0; i < s.length; i++) if (s[i] !== r.ans[i]) return s[i] < r.ans[i] ? [90, 115] : [18, 115]; return s.length < r.ans.length ? [58, 115] : null; },
          miss: function () { var w = row(), c = T.push(w), g = c.n < w.pos.length ? w.pos[c.n] - w.pos[c.n - 1] : r.end - w.pos[c.n - 1]; X.say('It stopped at ' + c.stop + '! The next one is ' + g + ' away, not ' + r.step + '.'); },
          win: function () { T.push(row()); X.say('Clack, clack, clack! By ' + r.step + 's all the way!'); }
        };
      }
    },
    // ---------------------------------------------------------------- how many dominoes of this size reach the end?
    count: {
      read: function (o, nm) { if (!int(o.step, 2, 12) || !int(o.to, 6, 72) || o.to % o.step || o.to / o.step < 2 || o.to / o.step > 12 || !int(o.trap, 1, 20) || o.trap === o.to / o.step) fail(nm + ' needs `to`, `step` (goes into it 2 to 12 times) and a `trap` up to 20'); return { to: o.to, step: o.step, ans: o.to / o.step, trap: o.trap }; },
      how: function (G) { var r = G.r; return ['When one domino falls, it covers ' + r.step + ' inches.', { at: 1, say: 'Take enough to reach ' + r.to + '. Then push!' }]; },
      lesson: function (G) { var r = G.r, l = [], i; for (i = 1; i <= r.ans; i++) l.push(i * r.step); return ['One domino covers ' + r.step + ' inches when it falls.', { at: 1, say: 'Count by ' + r.step + 's up to ' + r.to + ': ' + l.join(', ') + '.' }, { at: r.ans, say: 'That is ' + r.ans + ' groups of ' + r.step + '. ' + r.to + ' ÷ ' + r.step + ' = ' + r.ans + '.' }]; },
      data: function () { return { n: 0 }; },
      say: function () { return 'Take as many dominoes as you need. Then push!'; },
      ask: function (G) { return WISH[G.index % 5] + '! ' + G.r.to + ' inches to go. One domino covers ' + G.r.step + '. How many?'; },
      action: function () { return 'Push!'; },
      win: function (G) { var r = G.r; return r.ans + ' groups of ' + r.step + ' make ' + r.to + '. So ' + r.to + ' ÷ ' + r.step + ' = ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.trap === r.to - r.step ? r.to + ' − ' + r.step + ' takes one group away. Ask how many groups of ' + r.step + ' fit!' : 'Count by ' + r.step + 's until you reach ' + r.to + '.'; },
      steps: function (G, slip) { return [{ tap: 'add', times: slip ? G.r.trap : G.r.ans }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, T = table(X), shown = function () { return X.teach >= 1 || X.help || T.run || X.won(); }, row = function () { var p = [], i; for (i = 0; i < Math.min(d.n, r.ans); i++) p.push(i * r.step); return { pos: p, reach: r.step, end: r.to, lo: 0, extra: T.run ? Math.max(0, d.n - r.ans) : 0 }; }, x = function (v) { return T.x(v, { lo: 0, end: r.to }); };
        X.key('off', 'Put one back', 25, 42, false, 'Put one domino back', function () { if (!d.n) { sound('no'); return; } d.n -= 1; d.moved = d.n > 0; T.reset(); sound('tick'); }, 4.6, 109); X.key('add', 'Take one', 74, 44, true, 'Take one domino', function () { if (d.n >= 20) { sound('no'); X.say('The box is empty! That is a lot of dominoes.'); return; } d.n += 1; d.moved = true; T.reset(); sound('pop'); if (X.teach >= 1 || X.help) { if (d.n <= r.ans) fx.note(st, x(d.n * r.step) - 4, TOP - 22, d.n * r.step, '#fff3c4'); } }, 5.4, 109);
        touch(X, { x: 4, y: 62, w: 92, h: 38, z: 11, on: function () { return X.started() && !X.won(); }, tap: function () { return null; }, scrub: { x: ['off', 'add'] }, per: 9 });
        return {
          table: T,
          draw: function () { var w = row(), c = COLORS[X.memo.kind % 6], i, s = ticks(w, x, r.step, function (v) { return v === 0 || v === r.to || X.teach >= 2 || X.help || X.won() ? v : ''; }); if (!shown()) w.pos = []; s += T.draw(w);
            // what one domino covers, and the pile the child has taken
            s += tag(23, 65, 'covers ' + r.step + ' inches', 38, 4.2); if (!shown()) for (i = 0; i < d.n; i++) s += D.rect(9 + (i % 10) * 4.4, TOP - 3.4 - Math.floor(i / 10) * 11.4 - 7.4, 3, 10.6, c[0], 0.9, 'stroke="' + c[1] + '" stroke-width=".4"' + (i === d.n - 1 ? ' class="k-pop"' : ''));
            else if (d.n > r.ans && !T.run) for (i = r.ans; i < d.n; i++) s += D.rect(9 + ((i - r.ans) % 14) * 4.4, 50 + Math.floor((i - r.ans) / 14) * 9, 3, 8, c[0], 0.9, 'stroke="' + c[1] + '" stroke-width=".4"');
            return s + tag(75, 53.4, d.n ? many(d.n) : 'how many?', 36, 5); },
          point: function () { return !T.run && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? d.n < r.ans ? [82, 115] : d.n > r.ans ? [30, 115] : null : null; },
          miss: function () { T.reset(); T.run = { n: 0 }; var w = row(); T.push(w); X.say(d.n > r.ans ? 'Crash! Only ' + r.ans + ' fit. The rest fell off the table.' : many(d.n) + ' only got to ' + d.n * r.step + '. Not far enough!'); },
          win: function () { T.push(row()); X.say(many(r.ans) + ', ' + r.step + ' inches each. ' + r.to + '!'); }
        };
      }
    },
    // ---------------------------------------------------------------- share the way fairly: pull the row apart
    share: {
      read: function (o, nm) { if (!int(o.n, 2, 9) || !int(o.to, 6, 72) || o.to % o.n || o.to / o.n < 2 || !int(o.trap, 1, 72) || o.trap === o.to / o.n) fail(nm + ' needs `to`, `n` (2 to 9, goes into it) and a `trap`'); return { to: o.to, n: o.n, ans: o.to / o.n, trap: o.trap }; },
      how: function (G) { var r = G.r; return ['Pull one domino and the whole row stretches.', { at: 1, say: 'Make the last one reach ' + r.to + ' when it falls.' }]; },
      lesson: function (G) { var r = G.r; return [r.to + ' inches, shared fairly by ' + r.n + ' dominoes.', { at: 1, say: r.n + ' times what makes ' + r.to + '? ' + r.n + ' × ' + r.ans + ' = ' + r.to + '.' }, { at: r.ans - 1, say: 'So each one gets ' + r.ans + ' inches. ' + r.to + ' ÷ ' + r.n + ' = ' + r.ans + '.' }]; },
      data: function () { return { g: 1 }; },
      say: function () { return 'Pull the row apart. Every space stays the same!'; },
      ask: function (G) { return r2(G.r, G.index); },
      action: function () { return 'Push!'; },
      win: function (G) { var r = G.r; return r.to + ' ÷ ' + r.n + ' = ' + r.ans + '. ' + r.n + ' equal shares of ' + r.ans + ' inches.'; },
      why: function (G) { var r = G.r; return r.trap === r.to - r.n ? r.to + ' − ' + r.n + ' is not sharing. Split ' + r.to + ' into ' + r.n + ' equal parts!' : r.n + ' × ' + r.trap + ' is ' + r.n * r.trap + ', not ' + r.to + '.'; },
      steps: function (G, slip) { var k = (slip ? G.r.trap : G.r.ans) - 1, out = []; while (k > 0) { out.push({ tap: 'wide', times: Math.min(20, k) }); k -= 20; } return out; },
      check: function (r, d) { return d.g === r.ans; }, trap: function (r, d) { return d.g === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, T = table(X), x = function (v) { return T.x(v, { lo: 0, end: r.to }); }, row = function () { var p = [], i; for (i = 0; i < r.n; i++) if (i * d.g < r.to) p.push(i * d.g); return { pos: p, reach: r.ans, end: r.to, lo: 0, extra: r.n - p.length }; };
        var mv = function (k) { return function () { var v = d.g + k; if (v < 1 || v > r.to - 1) { sound('no'); return; } d.g = v; d.moved = v !== 1; T.reset(); sound('tick'); if (r.n - 1 > 0 && (r.n - 1) * v >= r.to && (r.n - 1) * (v - 1) < r.to && k > 0) { sound('no'); fx.shake(st, 0.6); X.say('Careful! They are falling off the table.'); } }; };
        X.key('thin', 'Closer', 25, 40, false, 'One inch closer together', mv(-1), 5, 109); X.key('wide', 'Wider', 73, 46, true, 'One inch wider apart', mv(1), 5.4, 109);
        // grab any domino but the first: the whole row stretches like an accordion
        var grab = 1; touch(X, { x: X0 - 4, y: 62, w: X1 - X0 + 14, h: 38, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, start: function (p) { var i, best = 1, far = 99; for (i = 1; i < r.n; i++) { var q = Math.abs(x(i * d.g) - p[0]); if (q < far) { far = q; best = i; } } grab = best; }, value: function () { return d.g; },
          want: function (px) { return Math.max(1, Math.min(r.to - 1, Math.round((px - X0) / (X1 - X0) * r.to / grab))); }, set: function (v) { d.g = v; d.moved = v !== 1; T.reset(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); }, at: function () { return T.run ? null : [Math.min(94, x((r.n - 1) * d.g) + 5.4), TOP - r.ans * (X1 - X0) / r.to / 2]; } });
        return {
          table: T,
          draw: function () { var w = row(), i, s = ticks(w, x, 1, function (v) { return v === 0 || v === r.to || ((X.teach >= 1 || X.help || X.won()) && v % d.g === 0 && v / d.g < r.n && d.g * (X1 - X0) / r.to > 5) ? v : ''; }, 3.8); s += T.draw(w); var a = x(0) - 1.5, b = x(Math.min(d.g, r.to)) - 1.5, y = TOP - r.ans * (X1 - X0) / r.to - 2;
            // the size of one space, always the child's own
            s += D.path('M' + a + ' ' + (y + 1) + 'v-2.4H' + b + 'v2.4', 'none', 'stroke="#fff3c4" stroke-width=".8"') + tag(Math.max(13, (a + b) / 2), y - 5, d.g + (d.g === 1 ? ' inch' : ' inches'), 22, 4.2, '#e8590c'); if (X.teach >= 2 || X.help || X.won()) for (i = 1; i < w.pos.length; i++) { var q = x(w.pos[i]) - 1.5, e = x(Math.min(r.to, w.pos[i] + d.g)) - 1.5; s += D.path('M' + (q + 0.6) + ' ' + (y + 1) + 'v-1.4H' + (e - 0.6) + 'v1.4', 'none', 'stroke="#fff3c4" stroke-width=".5" opacity=".8"'); }
            return s; },
          point: function () { return !T.run && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? d.g < r.ans ? [82, 115] : d.g > r.ans ? [30, 115] : null : null; },
          miss: function () { var c = T.push(row()); X.say(d.g > r.ans ? (r.n - 1) * d.g >= r.to ? 'Too wide! Most of them fell off the table.' : 'Too far apart! They cannot reach each other.' : 'They all fell, but stopped too soon. Spread them out!'); return c; },
          win: function () { T.push(row()); X.say(r.n + ' fair shares. ' + r.to + ' ÷ ' + r.n + ' = ' + r.ans + '!'); }
        };
      }
    }
  };
  var r2 = function (r, i) { return WISH[i % 5] + '! ' + r.n + ' dominoes share ' + r.to + ' inches. How far apart?'; };

  var via = function (k) { return function (G, slip) { return MODES[G.r.kind][k](G, slip); }; };
  S.shell.add('domino', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'night';
    return K.build('domino', spec, {
      picks: ['❤️', '🧡', '💛', '💚', '💙', '💜'], pickKey: 'colors', pickLabel: 'Dominoes in this color', lines: ['Pick a color for your dominoes!', 'Tip it over! Tap 3 times!'], intro: 'Pick a color. Then tip over a domino!',
      host: '🦔', hostLabel: 'Hedgehog in a nightcap', emoji: '🔔', done: 'The cat gave up on sleeping!', last: 'Last row. You can do it!', askSize: 4.2, cheerAt: [50, 44], finale: 3400,
      read: function (o, name) { var m = MODES[o.kind]; if (!m) fail(name + ' needs a `kind`: ' + Object.keys(MODES).join(', ')); var r = m.read(o, name); r.kind = o.kind; return r; },
      data: via('data'), say: via('say'), ask: via('ask'), action: via('action'), win: via('win'), why: via('why'), steps: via('steps'), lesson: via('lesson'), how: via('how'),
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var m = MODES[r.kind]; return m.ready ? m.ready(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 80, 3, true), hooks, n = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 50, h: 56, x: 50, y: 66, label: 'A big domino', hand: [58, 72], onTap: function (k) { n = k; if (k === 3) { fx.shake(st, 1.6); fx.boom(st, 'dust', 64, TOP, { n: 26, size: 1.6 }); } } });
        hooks = MODES[X.r.kind].scene(X); fx.weather(st, 'embers', { rate: 0.18, z: 2 });
        var draw = hooks.draw, win = hooks.win, miss = hooks.miss, T = hooks.table;
        hooks.begin = function () { (X.areas || []).forEach(function (el) { el.style.pointerEvents = 'auto'; }); };
        hooks.draw = function () { var c = COLORS[X.memo.kind % 6], a = [0, 7, 13, 90][n], big; if (X.started()) { V.set(draw()); return; } big = P.at(44, TOP, 1, '<g transform="rotate(' + a + ' 12 0)">' + D.rect(0, -36, 12, 36, c[0], 2.4, 'stroke="' + c[1] + '" stroke-width=".9"') + D.line(1.6, -18, 10.4, -18, c[1], 0.9) + [[3.4, -31], [8.6, -23], [3.4, -13], [8.6, -13], [3.4, -5], [8.6, -5], [6, -9]].map(function (q) { return D.circ(q[0], q[1], 1.3, '#fffaf0'); }).join('') + '</g>'); V.set(cat(63, 43.8, n ? 'peek' : '') + D.oval(52, TOP + 1.4, 18, 1.6, 'rgba(60,25,10,.35)') + big); };
        // a miss plays out first; then the row stands up again
        hooks.miss = function () { miss(); X.later(5600, function () { T.reset(); X.say(X.askFor()); }); };
        hooks.win = function () { win(); if (X.index === X.total - 1) X.sk.after(2500, function () { fx.finale(X, ['#ffd45c', '#ff9f7a', '#fff3c4', '#9ecbff']); }); };
        return hooks;
      }
    });
  });
})();
