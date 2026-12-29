/* Sidekick game shell: staircastle. Stair Castle, for number patterns. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Dot is a dragon who is too little to fly, so she takes the stairs. The stairs are towers of bricks, drawn to scale. When every step is the
   same she hops up in a happy beat. When one step is different she bumps her nose. After every round she jumps a bit higher, and at the end she flies.
     step: [2, 4, 6, 8]                     what is the rule? Slide the flag up to add or down to take away, until one step fits everywhere.   trap (built in): 1
     skip: [5, 10, 15], n: 2                build the next 2 towers. A new tower starts as a copy of the last one. Add (or take off) a brick of 1, 2, 5 or 10.   trap (built in): 16, 17
     make: 3, n: 5, dir: 'up'               make your own pattern. Start at 3, choose any step, use it every time.                             trap (built in): the step changes partway
     make: 4, to: 20, n: 5                  the last tower is there already: find the step that gets there.
     fix: [3, 7, 11, 15, 19], bad: [3, 14]  one tower (number 3, counting from 0) was built crooked. Set the rule and fix the tower.           trap (built in): the rule of the last step only
     rule: '+4', start: 3, n: 3             follow the rule. The next tower waits as a copy of the last one: pull it up (or push it down for '-3').
                                            'x3': tap a place, and every tap stacks one more copy of the last tower.                           trap (built in): rule once, then ones
     hide: '+3', start: 1, show: 4, n: 3    the next towers are in the clouds. Hang an even flag or an odd flag on each.                       trap (built in): the wrong flags
   Round keys: one of step, skip, make, fix, rule, hide; n, to, dir, bad, start, show; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), treats (six emoji), sky ('peach', 'blue', 'mint', 'gold', 'dusk', 'snow'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var SKIES = { peach: [['#ff9fb2', '#ffd1b8', '#fff1d6'], '#8fd19a', '#c9a5e8'], blue: [['#4fb4f0', '#a9e1fb', '#eefaf0'], '#7ccb6e', '#b9b4f2'], mint: [['#57c9b4', '#b8efdc', '#fdf7d8'], '#6fc28a', '#a9b8f0'], gold: [['#ffb648', '#ffe08f', '#fff8dc'], '#a3cf6a', '#e6a5c8'], dusk: [['#5a4fb0', '#c47fd0', '#ffc6b0'], '#5fa886', '#8f7bd8'], snow: [['#8fb4e8', '#cfe3fa', '#ffffff'], '#eef6ff', '#a8b8e6'] };
  var SKY = 'peach', LIT = 0, HUE = ['#ff8fab', '#ffb04d', '#ffd84f', '#79d996', '#62bff5', '#a78bfa', '#f28ad0', '#4fd0c0'], INK = '#4a2d55', EVEN = '#ffc928', ODD = '#ff5fa2';

  /* ------------------------------------------------------------ Dot, who cannot fly yet */
  function dot(mood) {
    var yay = mood === 'yay', oh = mood === 'oh', a = P.grad(['#9ff0dc', '#35c6ae', '#1c9a90'], 'ball'), eye = function (x) { return yay ? '<path d="M' + (x - 5.5) + ' 36q5.500 -8 11 0" fill="none" stroke="#24433f" stroke-width="3.600" stroke-linecap="round"/>' : D.circ(x, 34, 7, '#fff') + D.circ(x + 0.6, oh ? 33 : 35, oh ? 3 : 4.4, '#24433f') + D.circ(x + 2, 33, 1.5, '#fff'); }, wing = function (s) { return '<path d="M' + (50 + s * 20) + ' 66q' + s * 6 + ' ' + (yay ? -34 : -14) + ' ' + s * 24 + ' ' + (yay ? -34 : -12) + 'q' + s * -2 + ' 8 ' + s * -4 + ' 11 ' + s * 5 + ' 1 ' + s * 3 + ' 8 ' + s * -1 + ' 5 ' + s * -5 + ' 6 0 7 ' + s * -5 + ' 9z" fill="#ff8fc0" stroke="#e0609a" stroke-width="1.4" stroke-linejoin="round"/>'; };
    return a.def + D.path('M30 86q-22 4 -24 -14 -1 -7 4 -9 1 13 12 12 8 -1 12 -4z', '#2bb5a0') + D.path('M5 64l6 -9 5 9z', '#ff9f43') + wing(-1) + wing(1) + D.oval(37, 94, 10, 5, '#178a80') + D.oval(63, 94, 10, 5, '#178a80') + D.oval(50, 74, 24, 21, a.url) + D.oval(50, 78, 15, 15, '#fff0c4') + '<path d="M37 73h26M36 80h28M39 87h22" stroke="#f0d28a" stroke-width="1.600" stroke-linecap="round"/>' + D.path('M22 28l-8 -10 13 2zM78 28l8 -10 -13 2z', '#ff9f43') + D.oval(50, 36, 29, 25, a.url)
      + D.oval(50, 48, 17, 10.5, '#b4f5e6') + D.circ(44.5, 45, 1.5, '#1c7a72') + D.circ(55.5, 45, 1.5, '#1c7a72') + D.oval(27, 46, 5, 3.2, 'rgba(255,110,140,.5)') + D.oval(73, 46, 5, 3.2, 'rgba(255,110,140,.5)') + eye(37) + eye(63) + (oh ? D.oval(50, 53, 3, 3.6, '#8c2f3c') : '<path d="M42 50.500q8 ' + (yay ? 11 : 6) + ' 16 0z" fill="#8c2f3c"/>') + D.path('M38 16l-3 -13 8 6 7 -9 7 9 8 -6 -3 13z', '#ffd23f', 'stroke="#d99a1c" stroke-width="1.300"') + D.circ(50, 9, 2, '#ff5f7a');
  }
  K.look('staircastle', { world: 'sky|none|0||wood|4', host: '🐲', fx: 'whoosh', face: dot, art: function (p) {
    var c = SKIES[SKY], T = p.T, cover = p.H < 100, n = cover ? 5 : LIT, yb = cover ? 57 : p.top + 95, g = P.grad(c[0]), h = P.grad([P.light(c[1], 0.25), c[1], P.dark(c[1], 0.22)]), s = g.def + h.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, far = P.mix(c[2], c[0][2], 0.5), dk = P.dark(far, 0.12);
    s += SKY === 'dusk' ? P.moon(84, p.top - 13, 4.6) : P.sun(86, p.top - 14, 4.4, '#ffd84f'); s += P.cloud(16, p.top - 13, 0.9, '#ffffff', 'opacity=".9"') + P.cloud(50, p.top - 18, 0.6, '#ffffff', 'opacity=".75"') + P.cloud(8, p.top + 27, 0.6, '#ffffff', 'opacity=".6"') + P.cloud(92, p.top + 30, 0.75, '#ffffff', 'opacity=".65"');
    // the far castle: one more window and one more flag after every round
    var tw = function (x, w, hh, k) { var y = yb - 14 - hh, on = n > k; return D.rect(x - w / 2, y, w, hh + 16, k % 2 ? dk : far) + D.path('M' + (x - w / 2 - 1) + ' ' + y + 'L' + x + ' ' + (y - w * 1.15) + 'L' + (x + w / 2 + 1) + ' ' + y + 'z', on ? HUE[k] : P.dark(far, 0.2), on ? '' : 'opacity=".7"') + D.rect(x - 1.1, y + 4, 2.2, 3.6, on ? '#fff3a8' : P.dark(far, 0.28), 1.1) + (on ? D.line(x, y - w * 1.15, x, y - w * 1.15 - 5, '#fff', 0.5) + D.path('M' + x + ' ' + (y - w * 1.15 - 5) + 'l5 1.500 -5 1.500z', HUE[(k + 3) % 8]) : ''); };
    s += '<g opacity=".8">' + tw(30, 9, 20, 0) + tw(70, 9, 22, 1) + tw(41, 10, 29, 2) + tw(59, 10, 26, 3) + tw(50, 12, 37, 4) + D.rect(24, yb - 18, 52, 18, far) + '</g>';
    s += D.path('M0 ' + (yb - 5) + 'Q20 ' + (yb - 15) + ' 44 ' + (yb - 5) + 'T100 ' + (yb - 9) + 'V' + T + 'H0z', P.light(c[1], 0.3)) + '<rect y="' + yb + '" width="100" height="' + (T - yb) + '" fill="' + h.url + '"/>' + D.rect(0, yb, 100, 1, '#ffffff', 0, 'opacity=".5"');
    if (SKY !== 'snow') { s += P.grass(0, yb + 1, 100, P.dark(c[1], 0.12), 40); [[4, '#ff7aa2'], [97, '#a77bf0'], [50, '#ffb04d']].forEach(function (q) { s += P.flower(q[0], T - 2, 0.7, q[1]); }); } else for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, yb + p.rnd() * (T - yb), 0.4, '#fff');
    return s;
  } });
  function relight(X, k) { LIT = k; var sc = X.stage.el.closest && X.stage.el.closest('.sk-stage-wrap'); sc = sc && sc.querySelector('.lk-scene'); if (sc) sc.innerHTML = S.shell.look.paint('staircastle', 124); }

  /* ------------------------------------------------------------ towers */
  var BASE = 94, TOP = 45;
  // a tower of v bricks, u units a brick. from: the bricks above this one are the new ones. segs: [[bricks, color], ...] bottom up
  function tower(x, w, v, u, c, o) {
    o = o || {}; var h = v * u, y = BASE - h, s = '', i, ln = P.dark(c, 0.24), st = u >= 1.7 ? 1 : u >= 0.75 ? 5 : 10, g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.1)], 'flat'); if (v <= 0) return D.rect(x - w / 2, BASE - 1.4, w, 1.4, 'rgba(255,255,255,.75)', 0.4);
    s += g.def + D.rect(x - w / 2, y, w, h, g.url, 0.7); if (o.segs) { var b = 0; o.segs.forEach(function (q, k) { var sh = q[0] * u; s += D.rect(x - w / 2, BASE - (b + q[0]) * u, w, sh, q[1], 0.5, 'stroke="#ffffff" stroke-width="' + (q[0] > 1 ? 0.7 : 0.35) + '"'); b += q[0]; }); }
    if (o.from != null && o.from < v) s += D.rect(x - w / 2, y, w, (v - o.from) * u, o.hot || '#ffffff', 0.7, 'opacity="' + (o.hot ? 0.95 : 0.42) + '"');
    if (!(o.segs && st > 1)) for (i = st; i < v; i += st) { var ly = BASE - i * u; s += D.line(x - w / 2 + 0.2, ly, x + w / 2 - 0.2, ly, ln, 0.28); if (st === 1 && u > 2.4) s += D.line(x + (i % 2 ? -w * 0.18 : w * 0.2), ly, x + (i % 2 ? -w * 0.18 : w * 0.2), Math.min(BASE, ly + u), ln, 0.24); }
    return s + D.rect(x - w / 2 - 0.5, y, w + 1, Math.min(1.3, h), P.light(c, 0.55), 0.6) + D.rect(x - w / 2, y, w, h, 'none', 0.7, 'stroke="' + ln + '" stroke-width=".45"');
  }
  var plate = function (x, w, t, on) { return D.rect(x - w / 2, 95.4, w, 7.4, on ? '#fff3b0' : '#ffffff', 2, 'stroke="' + (on ? '#ff9f43' : 'rgba(120,80,130,.4)') + '" stroke-width="' + (on ? 0.9 : 0.5) + '"') + K.txt(x, 101, t, Math.min(5.4, w * 0.42), INK); };
  // ghost bricks: what the child's rule would add or take away
  var ghost = function (x, w, from, k, u) { var s = '', i; for (i = 0; i < k; i++) s += D.rect(x - w / 2, BASE - (from + i + 1) * u, w, u * 0.94, 'rgba(255,95,162,.5)', 0.4, 'stroke="#ffffff" stroke-width=".35"'); return s; };
  // what waits at the end of the stairs, the same thing the story talks about
  var prize = function (X, E, i, v, e) { return !e || X.won() ? '' : '<g class="k-bob">' + D.pic(e, E.x(i), BASE - v * E.u - 5.4, Math.min(9, E.W * 0.7)) + '</g>'; };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, says = function (k) { return !k ? 'the same' : (k > 0 ? 'add ' : 'take away ') + Math.abs(k); }, jumps = function (l) { return l.slice(1).map(function (v, i) { return v - l[i]; }); }, even = function (l) { var j = jumps(l); return j.every(function (v) { return v === j[0]; }) && j[0] !== 0; };
  var list = function (o, k, name) { var l = o[k]; if (!Array.isArray(l) || l.length < 3 || l.length > 6 || !l.every(function (v) { return int(v, 0, 100); }) || !even(l)) fail('staircastle', name + ' needs `' + k + '`: 3 to 6 numbers with the same step'); return l; };
  var apply = function (op, v) { var k = +op.slice(1); return op[0] === 'x' ? v * k : op[0] === '-' ? v - k : v + k; }, ruleOf = function (op) { return op[0] === 'x' ? '× ' + op.slice(1) : op[0] === '-' ? '− ' + op.slice(1) : '+ ' + op.slice(1); };

  // everything the six scenes share: where the towers stand, Dot, her climb and her flight
  function setup(X, n, max, right) {
    var st = X.stage, W = Math.min(17, (right - 3) / n), w = W * 0.84, u = (BASE - TOP) / max, x = function (i) { return (3 + right) / 2 + (i - (n - 1) / 2) * W; }, V = K.view(X, 0, 24, 100, 100, 3, true), pic = function (m) { return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;overflow:visible">' + dot(m) + '</svg>'; }, S14 = Math.min(13, W * 0.98);
    var me = X.g(st.sprite({ html: pic('idle'), w: S14, h: S14, x: 7, y: BASE - 5, z: 14, label: 'Dot' })); me.el.style.pointerEvents = 'none';
    var tick = 0, home = function () { tick += 1; me.set({ html: pic('idle'), w: S14, h: S14 }); me.moveTo(x(0), BASE - (E.first() * u) - S14 * 0.46); me.turn(0); };
    var E = { W: W, w: w, u: u, x: x, V: V, dot: me, first: function () { return 0; }, home: home, at: function (i, v) { return [x(i), BASE - v * u - S14 * 0.46]; },
      // hop along the tops. stop: the tower she cannot climb (or -1). then(ok) runs at the end
      climb: function (vals, stop, then, face) { tick += 1; var id = tick, k; for (k = 0; k < vals.length; k++) (function (i) { X.sk.after(120 + i * 330, function () { if (id !== tick || stop >= 0 && i > stop) return; var a = E.at(i, vals[i]); if (i === stop) { var b = E.at(i - 1, vals[i - 1]); me.set({ html: pic('oh'), w: S14, h: S14 }); me.moveTo(b[0] + W * 0.34, Math.max(b[1], Math.min(b[1] + 3, a[1] + 3))); me.turn(vals[i] > vals[i - 1] ? -16 : 24); sound('no'); fx.shake(st, 0.9); fx.boom(st, 'star', b[0] + W * 0.5, b[1], { n: 12 }); X.sk.after(260, function () { if (id === tick) then(false); }); return; } me.moveTo(a[0], a[1]); me.pop(); sound('pop'); fx.boom(st, 'dust', a[0], a[1] + S14 * 0.45, { n: 5, size: 0.7 }); if (face) face(i); if (i === vals.length - 1) X.sk.after(300, function () { if (id === tick) then(true); }); }); })(k); },
      // the jump off the last tower. Higher every round; in the last round she really flies
      fly: function () { tick += 1; var id = tick, i = X.index, last = i === X.total - 1, path = last ? [[86, 40], [66, 30], [38, 34], [14, 44], [36, 58], [62, 44], [50, 34]] : [[me.x + 6 > 92 ? 92 : me.x + 6, Math.max(32, me.y - 5 - i * 4)], [Math.min(93, me.x + 10), BASE - 5]]; me.set({ html: pic('yay'), w: S14, h: S14 }); X.say(last ? 'Dot is FLYING! Look at her go!' : ['Whee! Almost flying!', 'One flap! Two flaps!', 'So close to flying!', 'Did you see that? She floated!'][i % 4]); path.forEach(function (q, k) { X.sk.after(60 + k * (last ? 420 : 460), function () { if (id !== tick) return; me.moveTo(q[0], q[1]); me.turn(last ? (k % 2 ? 10 : -10) : 0); sound(last ? 'pop' : 'tick'); fx.boom(st, last ? 'star' : 'petal', q[0], q[1] + 4, { n: 8 }); }); }); fx.boom(st, 'confetti', 50, 70, { n: 40, colors: HUE }); relight(X, i + 1); if (last) fx.finale(X, HUE.slice(0, 5)); } };
    X.dotHome = function () { E.home(); }; var laps = 0; X.play({ html: '<svg viewBox="0 0 100 100" style="pointer-events:none"><g class="k-bob">' + dot('idle') + '</g></svg>', w: 44, h: 44, x: 50, y: 66, label: 'Dot the dragon', hand: [60, 84], onTap: function (k, sp) { laps = k; sp.set({ html: '<svg viewBox="0 0 100 100" style="pointer-events:none">' + dot(k < 3 ? 'yay' : 'oh') + '</svg>', w: 44, h: 44 }); fx.boom(st, 'dust', 50, 88, { n: 8 + k * 5, size: 1.2 }); fx.note(st, 70, 46, ['Flap!', 'Flap flap!', 'Plop.'][k - 1], '#ff8fc0'); } });
    return E;
  }
  // the rule flag on its pole: up adds, down takes away
  function pole(X, on) {
    var d = X.d, st = X.stage, PX = 88, PY = 66, q = 2.55, put = function (v) { if (v < -10 || v > 10) { sound('no'); return; } d.k = v; d.moved = true; on(); }; K.touch(st, { x: 78, y: 34, w: 22, h: 62, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return d.k; }, want: function (x, y) { return Math.max(-10, Math.min(10, Math.round((PY - y) / q))); }, inc: 'up', dec: 'down' });
    return { up: function () { put(d.k + 1); sound('pop'); }, down: function () { put(d.k - 1); sound('tick'); }, draw: function () { var o = D.rect(PX - 0.9, 37, 1.8, 58, '#a8744a', 0.9) + D.circ(PX, 36.4, 1.7, '#ffd23f'), v, y = PY - d.k * q; for (v = -10; v <= 10; v++) o += D.line(PX - (v % 5 ? 1.8 : 3), PY - v * q, PX + (v % 5 ? 1.8 : 3), PY - v * q, v ? '#7a4a2a' : '#ffffff', v % 5 ? 0.35 : 0.7); o += D.text(PX, 34, 'add', 4, '#1f8f5f', 'middle', '#ffffff') + D.text(PX, 99.4, 'take away', 3.7, '#d0457a', 'middle', '#ffffff'); if (d.k) o += D.line(PX, PY, PX, y, d.k > 0 ? '#2fae72' : '#ff5f8f', 2.4); return o + D.path('M' + PX + ' ' + (y - 4.4) + 'h11.500l-2.400 4.400 2.400 4.400h-11.500z', d.k > 0 ? '#2fae72' : d.k < 0 ? '#ff5f8f' : '#8f8aa8', 'stroke="#fff" stroke-width=".6"') + D.path('M' + PX + ' ' + (y - 4.4) + 'h-9q-2 4.400 0 8.800h9z', d.k > 0 ? '#2fae72' : d.k < 0 ? '#ff5f8f' : '#8f8aa8', 'stroke="#fff" stroke-width=".6"') + K.txt(PX, y + 2, d.k > 0 ? '+' + d.k : d.k < 0 ? '−' + -d.k : '0', 5.8, '#ffffff'); } };
  }

  // Every tower is its own handle: put a finger anywhere on it and pull it up or push it down, brick by brick. A tap without a pull is a plain tap.
  //   o.shown(i) the height it starts from (null: nothing to pull)      o.set(i, v) the new height      o.tap(i) a tap      o.done(i) the finger let go
  var HY = 68;
  function handle(X, E, id, i, x, label, o) {
    var st = X.stage, hold = null, slid = false, sp = K.hot(X, id, x, HY, E.W, 58, label, function () { if (slid) { slid = false; return; } o.tap(i); }), el = sp.el; el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) { slid = false; if (!X.started() || X.won() || st.locked || o.shown(i) == null) return; hold = { y: st.toUnits(e.clientX, e.clientY).y, v: o.shown(i) }; try { el.setPointerCapture(e.pointerId); } catch (x2) { /* the hand of a lesson */ } });
    el.addEventListener('pointermove', function (e) { if (!hold) return; var v = Math.max(0, Math.round(hold.v + (hold.y - st.toUnits(e.clientX, e.clientY).y) / E.u)); if (v === (slid ? o.shown(i) : hold.v)) return; slid = true; X.wave += 1; X.say(X.askFor()); if (o.set(i, v)) sound(v > hold.v ? 'pop' : 'tick'); X.draw(); st.changed(); });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (hold && slid && o.done) { o.done(i); X.draw(); } hold = null; }); });
    return sp;
  }
  // the step that pulls tower i by dv bricks, for the robot and for the hand of a lesson
  var pulls = function (id, n, i, max, dv) { var W = Math.min(17, 94 / n); return { drag: id, toXY: [50 + (i - (n - 1) / 2) * W, HY - dv * (BASE - TOP) / max] }; };
  var knob = function (x, y, on) { return '<g' + (on && !fx.calm ? ' class="k-bob"' : '') + '>' + D.circ(x, y + 0.4, 3.3, 'rgba(74,45,85,.35)') + D.circ(x, y, 3.2, '#ffffff', 'stroke="#c9a5e8" stroke-width=".6"') + D.path('M' + (x - 1.4) + ' ' + (y - 0.6) + 'l1.4 -1.5 1.4 1.5M' + (x - 1.4) + ' ' + (y + 0.6) + 'l1.4 1.5 1.4 -1.5', 'none', 'stroke="#8f56e0" stroke-width=".8"') + '</g>'; };
  // the next tower, not built yet: a see-through copy of the one before it
  var pale = function (x, w, v, u, c) { return '<g opacity=".5">' + tower(x, w, v, u, c, {}) + '</g>' + D.rect(x - w / 2, BASE - v * u, w, v * u, 'none', 0.7, 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.8 1.4"'); };
  // a little reason for every sum. It changes from round to round
  var tale = function (G, l) { return l[G.index % l.length]; };
  var JOB = {};
  /* ---- 1. what is the rule? */
  JOB.step = {
    lesson: function (r) { var a = Math.abs(r.k), w = r.k > 0 ? ' more' : ' fewer'; return ['Go from ' + r.l[0] + ' to ' + r.l[1] + '. How many bricks ' + (r.k > 0 ? 'came?' : 'went away?'), { at: a, say: a + w + '. ' + r.l[1] + ' to ' + r.l[2] + '? ' + a + w + ' again!' }]; },
    read: function (o, name) { var l = list(o, 'step', name), k = l[1] - l[0]; if (Math.abs(k) > 10) fail('staircastle', name + ' needs a step of 10 at most'); return { kind: k > 0 ? 'up' : 'down', l: l, k: k, trap: (k > 0 ? 1 : -1) * (Math.abs(k) === 1 ? 2 : 1) }; },
    data: function () { return { k: 0 }; }, action: 'Go, Dot!', say: function () { return 'Slide the flag. Up adds bricks. Down takes bricks away.'; },
    how: function () { return ['Each tower is one number. Slide the flag on the pole.', { at: 1, say: 'Pink bricks show your step. It must fit EVERY tower.' }]; },
    ask: function (r, G) { return tale(G, r.k > 0 ? ['Cake is up there!', 'Dot sees a kite!', 'A ball is up there!'] : ['Dot smells soup!', 'Down to the pond!', 'Time for bed!']) + ' ' + r.l.join(', ') + '. What happens each time?'; }, win: function (r) { return 'The rule is: ' + says(r.k) + ' each time.'; }, why: function (r) { return 'Count the new bricks from one tower to the next. Not 1!'.replace('Not 1!', Math.abs(r.k) === 1 ? 'Just 1!' : 'More than 1!'); },
    steps: function (r, slip) { var v = slip ? r.trap : r.k; return [{ tap: v > 0 ? 'up' : 'down', times: Math.abs(v) }]; }, check: function (r, d) { return d.k === r.k; }, trap: function (r, d) { return d.k === r.trap; }, ready: function (r, d) { return d.k !== 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, n = r.l.length, E = setup(X, n, Math.max.apply(null, r.l) + (r.k > 0 ? 0 : 0), 77), show = false, stop = -1; E.first = function () { return r.l[0]; }; var F = pole(X, function () { show = false; stop = -1; E.home(); }), sign = K.readout(X, 50, 111, 42, 11.4);
      X.key('down', '▼', 14, 24, false, 'Take one more away', F.down, 6, 111); X.key('up', '▲', 86, 24, true, 'Add one more', F.up, 6, 111);
      return {
        begin: E.home,
        draw: function () {
          var o = '', i, won = X.won(), see = X.teach >= 1 || X.help || show || won; if (!X.started()) { E.V.set(''); sign.sprite.hide(); return; } sign.sprite.show();
          for (i = 0; i < n; i++) { var from = i && r.k > 0 && (X.teach >= 2 || X.help) ? r.l[i - 1] : null; o += tower(E.x(i), E.w, r.l[i], E.u, HUE[i], { from: from }); }
          if (see && d.k) for (i = 0; i < n - 1; i++) o += d.k > 0 ? ghost(E.x(i) + E.W * 0.32, E.W * 0.3, r.l[i], d.k, E.u) : ghost(E.x(i + 1) - E.W * 0.32, E.W * 0.3, r.l[i + 1], -d.k, E.u);
          o += prize(X, E, n - 1, r.l[n - 1], (r.k > 0 ? ['🎂', '🪁', '⚽'] : ['🍲', '🦆', '🛏️'])[X.index % 3]); for (i = 0; i < n; i++) o += plate(E.x(i), E.w, r.l[i]); if (stop > 0) o += D.circ((E.x(stop) + E.x(stop - 1)) / 2, BASE - Math.max(r.l[stop], r.l[stop - 1]) * E.u, 5, 'none', 'stroke="#ff3d5a" stroke-width="1"');
          E.V.set(o + F.draw()); sign.set(says(d.k), 'each time', 4.7);
        },
        point: function () { return !X.help && (X.teach < 1 || X.teach < 2 && d.moved) ? null : d.k < r.k ? [87, 118] : d.k > r.k ? [15, 118] : null; },
        miss: function () { show = true; var bad = 1; E.climb(r.l, bad, function () { stop = bad; X.say(d.k * r.k < 0 ? (r.k > 0 ? 'The stairs go UP. Do they add or take away?' : 'The stairs go DOWN. Do they add or take away?') : 'Bonk! The step is ' + Math.abs(r.k) + ' bricks. Your flag says ' + Math.abs(d.k) + '.'); X.draw(); X.later(4400, function () { show = false; stop = -1; E.home(); X.say(X.askFor()); }); }); },
        win: function () { E.climb(r.l, -1, E.fly); X.say(says(r.k).charAt(0).toUpperCase() + says(r.k).slice(1) + ', every time!'); }
      };
    }
  };
  /* ---- 2. skip counting: the next towers */
  JOB.skip = {
    lesson: function (r) { var a = Math.abs(r.k), w = r.k > 0 ? ' and ' + a + ' more is ' : ' take away ' + a + ' is ', v = r.l[r.l.length - 1]; return [r.l[0] + ' to ' + r.l[1] + ': the step is ' + a + '. Use it again!'].concat(r.want.map(function (q, i) { var t = v + w + q + '.'; v = q; return { at: 1 + i * 2, say: t }; })); },
    read: function (o, name) { var l = list(o, 'skip', name), k = l[1] - l[0], n = o.n || 2, out = [], v = l[l.length - 1], i; if ([1, 2, 5, 10].indexOf(Math.abs(k)) < 0) fail('staircastle', name + ' needs steps of 1, 2, 5 or 10'); for (i = 0; i < n; i++) { v += k; out.push(v); } if (!int(n, 1, 3) || v < 0 || v > 100) fail('staircastle', name + ' needs `n` from 1 to 3, inside 0 to 100'); return { kind: k > 0 ? 'up' : 'down', l: l, k: k, n: n, want: out }; },
    data: function (r) { var h = r.want.map(function () { return null; }); h[0] = r.l[r.l.length - 1]; return { h: h, c: 0 }; }, action: 'Go, Dot!', say: function (r) { return r.k > 0 ? 'Put a brick on top. Then tap the next place!' : 'Knock a brick off. Then tap the next place!'; },
    how: function (r) { return ['A new tower starts as a copy of the last one.', { at: 1, say: (r.k > 0 ? 'Put a brick on top.' : 'Knock a brick off.') + ' Then tap the next place.' }]; },
    ask: function (r, G) { return tale(G, ['Dot is stuck!', 'Oh no, no more stairs!', 'Dot wants to go down!', 'Dot\'s ball is up there!', 'Dot is stuck!'].map(function (t) { return r.k > 0 && /down/.test(t) || r.k < 0 && /up there/.test(t) ? 'Dot is stuck!' : t; })) + ' ' + r.l.join(', ') + '... Build ' + r.n + ' more!'; }, win: function (r) { return r.l.concat(r.want).join(', ') + '. By ' + Math.abs(r.k) + 's!'; }, why: function (r) { return 'The step was ' + Math.abs(r.k) + ' bricks. Keep the same step!'; },
    steps: function (r, slip) { var s = slip ? (Math.abs(r.k) === 1 ? 2 : 1) : Math.abs(r.k), out = []; r.want.forEach(function (v, i) { if (i) out.push({ tap: 'slot' + i }); out.push({ tap: 'b' + s }); }); return out; },
    check: function (r, d) { return d.h.join() === r.want.join(); }, trap: function (r, d) { var s = (r.k > 0 ? 1 : -1) * (Math.abs(r.k) === 1 ? 2 : 1), v = r.l[r.l.length - 1]; return d.h.every(function (h) { v += s; return h === v; }); }, ready: function (r, d) { return d.moved && d.h.every(function (v) { return v != null; }); },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, n0 = r.l.length, n = n0 + r.n, up = r.k > 0, E = setup(X, n, Math.max.apply(null, r.l.concat(r.want)) + (up ? Math.abs(r.k) : 0), 97), stop = -1, fresh = -1; E.first = function () { return r.l[0]; };
      var prev = function (i) { return i ? d.h[i - 1] : r.l[n0 - 1]; }, calm = function () { if (stop >= 0) { stop = -1; E.home(); } };
      r.want.forEach(function (v, i) { K.hot(X, 'slot' + i, E.x(n0 + i), 74, E.W, 42, 'Tower place ' + (i + 1), function () { calm(); if (prev(i) == null) { sound('no'); X.say('Build the one before it first!'); return; } d.c = i; d.h[i] = prev(i); d.moved = true; fresh = i; for (var j = i + 1; j < r.n; j++) d.h[j] = null; sound('chop'); fx.boom(st, 'dust', E.x(n0 + i), BASE, { n: 10 }); }); });
      [1, 2, 5, 10].forEach(function (b, k) { X.key('b' + b, (up ? '+' : '−') + b, 14 + k * 24, 21, true, (up ? 'Put on ' : 'Knock off ') + b, function () { calm(); var v = d.h[d.c] + (up ? b : -b); if (v < 0 || v > 100 || BASE - v * E.u < 34) { sound('no'); X.say(up ? 'Too tall! Tap the tower to start it over.' : 'There are not that many bricks!'); return; } d.h[d.c] = v; for (var j = d.c + 1; j < r.n; j++) d.h[j] = null; d.moved = true; fresh = d.c; sound(up ? 'pop' : 'chop'); fx.boom(st, 'dust', E.x(n0 + d.c), BASE - v * E.u, { n: 9 }); }, 5.4, 111); });
      return {
        begin: E.home,
        draw: function () {
          var o = '', i, won = X.won(); if (!X.started()) { E.V.set(''); return; } var all = r.l.concat(d.h);
          for (i = 0; i < n; i++) {
            var v = all[i], mine = i >= n0, x = E.x(i), on = mine && i - n0 === d.c && !won; if (on) o += D.rect(x - E.W * 0.48, 40, E.W * 0.96, BASE - 40, 'rgba(255,255,255,.38)', 2.4);
            if (X.index === 3 && up && i === n - 1 && !won) o += '<g class="k-bob">' + D.pic('⚽', x, 41, 8) + '</g>';
            if (v == null) { o += D.rect(x - E.w / 2, 62, E.w, BASE - 62, 'rgba(255,255,255,.3)', 1.6, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.4"') + D.text(x, 80, '?', 8, INK, 'middle', '#ffffff') + plate(x, E.w, ''); continue; }
            o += '<g' + (mine && i - n0 === fresh && !fx.calm ? ' class="k-pop"' : '') + '>' + tower(x, E.w, v, E.u, HUE[i], { from: i && up && (X.teach >= 2 || X.help || mine) ? Math.min(all[i - 1], v) : null, hot: mine ? '#ff5fa2' : null }) + '</g>' + plate(x, E.w, v, on);
            if (i && !mine && (X.teach >= 1 || X.help) || won && i) o += D.text((E.x(i - 1) + x) / 2, BASE - Math.max(all[i - 1], v) * E.u - 2.4, (up ? '+' : '−') + Math.abs(r.k), 4.4, '#d0457a', 'middle', '#ffffff');
          }
          if (stop > 0) o += D.circ((E.x(stop) + E.x(stop - 1)) / 2, BASE - Math.max(all[stop], all[stop - 1]) * E.u, 5, 'none', 'stroke="#ff3d5a" stroke-width="1"'); E.V.set(o);
        },
        point: function () { if (!X.help && (X.teach < 1 || X.teach < 2 && d.moved)) return null; var i; for (i = 0; i < r.n; i++) if (d.h[i] !== r.want[i]) break; if (i === r.n) return null; if (d.c !== i || d.h[i] == null) return [E.x(n0 + i) + 1, 82]; return d.h[i] === prev(i) ? [14 + [1, 2, 5, 10].indexOf(Math.abs(r.k)) * 24 + 2, 118] : [E.x(n0 + i) + 1, 82]; },
        miss: function () { var all = r.l.concat(d.h), k; for (k = 0; k < r.n; k++) if (d.h[k] !== r.want[k]) break; var bad = n0 + k; E.climb(all, bad, function () { stop = bad; var got = Math.abs(all[bad] - all[bad - 1]); X.say('Bonk! That step is ' + got + '. The others are ' + Math.abs(r.k) + '.'); X.draw(); X.later(4200, function () { calm(); X.say(X.askFor()); }); }); },
        win: function () { E.climb(r.l.concat(r.want), -1, E.fly); X.say('Every step is ' + Math.abs(r.k) + '. Hop, hop, hop!'); }
      };
    }
  };
  /* ---- 3. make your own, and 4. fix the crooked one. Every tower can be dragged up and down */
  var many = function (r, h) { return h.every(function (v) { return v != null; }); };
  JOB.make = {
    lesson: function (r) { var a = Math.abs(r.k), g = Math.abs((r.to == null ? 0 : r.to) - r.s), w = r.k > 0 ? ' more' : ' fewer'; return [r.to == null ? 'Pick one step. Let us take ' + a + w + ' each time.' : r.s + ' to ' + r.to + ' is ' + g + ' bricks, in ' + (r.n - 1) + ' steps. ' + a + ' each!', { at: 1, say: r.s + ', then ' + (r.s + r.k) + '. That is ' + a + w + '.' }, { at: 2, say: 'Same step again: ' + (r.s + 2 * r.k) + '. Always ' + a + '!' }]; },
    read: function (o, name) { var n = o.n || 5, to = o.to, dn = to != null ? to < o.make : o.dir === 'down', k = to != null ? (to - o.make) / (n - 1) : dn ? -2 : 2; if (!int(o.make, 1, 40) || !int(n, 4, 6) || to != null && !int(to, 1, 40) || k % 1 || !k || o.make + k * (n - 1) < 0) fail('staircastle', name + ' needs `make` (1 to 40), `n` (4 to 6 towers) and `dir`, or a `to` that equal steps can reach'); return { kind: to == null ? 'own' : 'there', s: o.make, n: n, to: to == null ? null : to, k: k, dn: dn, max: Math.max(o.make, to || 0, dn ? 0 : Math.min(40, o.make + 3 * (n - 1) + 4)) }; },
    data: function (r) { var h = [r.s], i; for (i = 1; i < r.n; i++) h.push(null); if (r.to != null) h[r.n - 1] = r.to; return { h: h, c: 1 }; }, action: 'Go, Dot!', say: function (r) { return r.dn ? 'Push each tower down. Make every step the same size!' : 'Pull each tower up. Make every step the same size!'; },
    how: function (r) { return [(r.dn ? 'Push a tower down' : 'Pull a tower up') + '. The little sign shows the step.', { at: 1, say: 'Same step every time, or Dot trips!' }]; },
    ask: function (r, G) { return r.to != null ? tale(G, ['Dot\'s teddy', 'Dot\'s teddy', 'Dot\'s teddy', 'Dot\'s soup', 'A big red kite']) + ' is at ' + r.to + '! Start at ' + r.s + '. Make every step the same.' : r.dn ? 'A slide for Dot! Start at ' + r.s + '. Go down by the same. You pick!' : 'Stairs to bed! Start at ' + r.s + '. Go up by the same. You pick!'; },
    win: function (r) { return r.to != null ? says(r.k).charAt(0).toUpperCase() + says(r.k).slice(1) + ' each time gets you to ' + r.to + '.' : 'You made a pattern! The same amount every time.'; }, why: function () { return 'The step changed on the way. Pick one step and keep it!'; },
    steps: function (r, slip) { var out = [], i, e = r.to != null ? r.n - 1 : r.n, k = Math.abs(r.k); for (i = 1; i < e; i++) out.push(pulls('t' + i, r.n, i, r.max, (r.k > 0 ? 1 : -1) * (slip && i > 1 ? (k === 1 ? 2 : 1) : k))); return out; },
    check: function (r, d) { return many(r, d.h) && even(d.h) && (d.h[1] < d.h[0]) === r.dn; }, trap: function (r, d) { return many(r, d.h) && !even(d.h) && jumps(d.h)[0] !== jumps(d.h)[r.n - 2]; }, ready: function (r, d) { return many(r, d.h); },
    scene: function (X) { return build(X, false); }
  };
  JOB.fix = {
    lesson: function (r) { var a = Math.abs(r.k), sg = function (v) { return (v > 0 ? '+' : '−') + Math.abs(v); }; return ['Look at EVERY step: ' + jumps(r.h).map(sg).join(', ') + '.', { at: 1, say: sg(r.k) + ' comes the most. That is the rule.' }, { at: a + 1, say: r.l[r.bad - 1] + ' ' + (r.k > 0 ? '+ ' : '− ') + a + ' = ' + r.l[r.bad] + '. This tower must be ' + r.l[r.bad] + '.' }]; },
    read: function (o, name) { var l = list(o, 'fix', name), b = o.bad; if (!Array.isArray(b) || !int(b[0], 1, l.length - 2) || !int(b[1], 0, 40) || b[1] === l[b[0]] || Math.max.apply(null, l) > 40) fail('staircastle', name + ' needs `bad`: [which tower, its crooked height], not the first and not the last'); var h = l.slice(); h[b[0]] = b[1]; var k = l[1] - l[0], t = h[l.length - 1] - h[l.length - 2]; if (t === k) t = h[b[0]] - h[b[0] - 1]; if (Math.abs(k) > 10 || Math.abs(t) > 10) fail('staircastle', name + ' needs steps of 10 at most'); return { kind: k > 0 ? 'up' : 'down', l: l, h: h, bad: b[0], n: l.length, k: k, trap: t, max: Math.max.apply(null, l.concat(b[1])) + 2 }; },
    data: function (r) { return { h: r.h.slice(), c: -1, k: 0 }; }, action: 'Go, Dot!', say: function () { return 'Set the flag to the rule. Then drag the crooked tower!'; },
    how: function (r) { return ['The flag says the rule. Set it first.', { at: Math.abs(r.k), say: 'Then drag the crooked tower until every step fits.' }]; },
    ask: function (r, G) { return tale(G, ['The builder sneezed!', 'A cat sat on it!', 'The wind blew!', 'The builder was sleepy!', 'A ball hit it!']) + ' ' + r.h.join(', ') + '. Set the rule and fix it.'; }, win: function (r) { return 'The rule is: ' + says(r.k) + ' each time. ' + r.l.join(', ') + '.'; }, why: function () { return 'That is only one of the steps. A rule must fit EVERY step.'; },
    steps: function (r, slip) { var v = slip ? r.trap : r.k, out = [{ tap: v > 0 ? 'up' : 'down', times: Math.abs(v) }], g = r.l[r.bad] - r.h[r.bad]; if (!slip) out.push({ tap: 't' + r.bad }, { tap: g > 0 ? 'plus' : 'minus', times: Math.abs(g) }); return out; },
    check: function (r, d) { return even(d.h) && jumps(d.h)[0] === d.k; }, trap: function (r, d) { return d.k === r.trap && !even(d.h); }, ready: function (r, d) { return d.k !== 0; },
    scene: function (X) { return build(X, true); }
  };
  function build(X, fix) {
    var r = X.r, st = X.stage, d = X.d, n = r.n, E = setup(X, n, r.max, fix ? 77 : 97), stop = -1, fresh = -1, F = null, fixed = function (i) { return !i || !fix && r.to != null && i === n - 1; }; E.first = function () { return d.h[0]; };
    var calm = function () { if (stop >= 0) { stop = -1; E.home(); } }, set = function (i, v) { if (fixed(i)) { sound('no'); X.say('This one stays. Move the others!'); return false; } v = Math.max(0, Math.min(r.max, v)); d.c = i; d.h[i] = v; d.moved = true; calm(); if (i === 0) E.home(); return true; };
    var before = function (i) { while (i > 0 && d.h[i - 1] == null) i--; return i ? d.h[i - 1] : d.h[0]; };
    for (var k0 = 0; k0 < n; k0++) (function (i) { handle(X, E, 't' + i, i, E.x(i), 'Tower ' + (i + 1), { shown: function () { return d.h[i] == null ? before(i) : d.h[i]; }, set: function (j, v) { return set(j, v); }, done: function () { if (i < n - 1 && d.h[i + 1] == null) d.c = i + 1; }, tap: function () { if (fixed(i)) { sound('no'); X.say('This one stays. Move the others!'); return; } d.c = i; if (d.h[i] == null) { set(i, before(i)); fresh = i; } sound('tick'); } }); })(k0);
    var nudge = function (dv) { return function () { if (d.c < 0 || fixed(d.c)) { sound('no'); X.say('Tap a tower first!'); return; } if (d.h[d.c] == null) d.h[d.c] = before(d.c); set(d.c, d.h[d.c] + dv); sound(dv > 0 ? 'pop' : 'chop'); fx.boom(st, 'dust', E.x(d.c), BASE - d.h[d.c] * E.u, { n: 6 }); }; };
    if (fix) { F = pole(X, calm); X.key('minus', '−1', 12, 18, false, 'One brick off this tower', nudge(-1), 5, 110); X.key('plus', '+1', 33, 18, false, 'One brick on this tower', nudge(1), 5, 110); X.key('down', '▼', 68, 18, false, 'Rule: take one more away', F.down, 5, 110); X.key('up', '▲', 89, 18, true, 'Rule: add one more', F.up, 5, 110); }
    else { X.key('minus', '−1', 27, 40, false, 'One brick off', nudge(-1), 5.4, 111); X.key('plus', '+1', 73, 40, false, 'One brick on', nudge(1), 5.4, 111); }
    return {
      begin: E.home,
      draw: function () {
        var o = '', i, won = X.won(), hlp = X.teach >= 1 || X.help || won || stop >= 0; if (!X.started()) { E.V.set(''); return; }
        for (i = 0; i < n; i++) { var v = d.h[i], x = E.x(i), on = i === d.c && !won; if (on) o += D.rect(x - E.W * 0.48, 38, E.W * 0.96, BASE - 38, 'rgba(255,255,255,.4)', 2.4); if (v == null) { o += (d.h[i - 1] != null ? pale(x, E.w, d.h[i - 1], E.u, HUE[i]) + knob(x, BASE - d.h[i - 1] * E.u, true) : D.rect(x - E.w / 2, 60, E.w, BASE - 60, 'rgba(255,255,255,.28)', 1.6, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.4"')) + plate(x, E.w, ''); continue; }
          o += '<g' + (i === fresh && !fx.calm ? ' class="k-pop"' : '') + '>' + tower(x, E.w, v, E.u, HUE[i], {}) + '</g>' + plate(x, E.w, v, on) + (fixed(i) || won ? '' : knob(x, BASE - v * E.u, false)); }
        fresh = -1; if (!fix && r.to != null) o += prize(X, E, n - 1, r.to, ['🧸', '🧸', '🧸', '🍲', '🪁'][X.index % 5]);
        for (i = 1; i < n; i++) if (d.h[i] != null && d.h[i - 1] != null) { var j = d.h[i] - d.h[i - 1], tx = (E.x(i - 1) + E.x(i)) / 2, ty = BASE - Math.max(d.h[i], d.h[i - 1]) * E.u - 7; if (hlp) o += D.rect(tx - 4.4, ty - 3.4, 8.8, 5.600, i === stop ? '#ff3d5a' : '#ffffff', 2.4, 'stroke="' + (i === stop ? '#ffffff' : 'rgba(120,80,130,.35)') + '" stroke-width=".4"') + K.txt(tx, ty + 0.900, j > 0 ? '+' + j : j < 0 ? '−' + -j : '0', 4, i === stop ? '#ffffff' : '#b3306a'); }
        if (fix) o += F.draw() + D.text(22.5, 119.8, 'this tower', 3.4, INK, 'middle', '#ffffff') + D.text(78.5, 119.8, 'the rule', 3.4, INK, 'middle', '#ffffff'); E.V.set(o);
      },
      point: function () { var more = X.teach >= 2 || X.help; if (X.teach < 1 && !X.help) return null; if (fix) { if (d.k !== r.k) return more || !d.moved ? (d.k < r.k ? [90, 120] : [69, 120]) : null; if (!more || d.h[r.bad] === r.l[r.bad]) return null; return d.c !== r.bad ? [E.x(r.bad) + 1, 84] : d.h[r.bad] < r.l[r.bad] ? [34, 120] : [13, 120]; } for (var i = 1; i < n; i++) if (d.h[i] == null || more && d.h[i] === d.h[i - 1]) return d.h[i] == null ? (X.teach >= 2 || i < 2 ? [E.x(i) + 1, Math.min(88, BASE - before(i) * E.u + 4)] : null) : [E.x(i) + 1, Math.min(88, BASE - d.h[i] * E.u + 4)]; return null; },
      miss: function () {
        var j = jumps(d.h), i, s0 = fix ? d.k : j[0], bad = -1; for (i = 0; i < j.length; i++) if (j[i] !== s0) { bad = i + 1; break; } if (!s0 || !fix && (s0 < 0) !== r.dn) bad = 1;
        E.climb(d.h, bad, function () { stop = bad; var a = bad > 0 ? j[bad - 1] : 0; X.say(!fix && !s0 ? 'Flat! That is not a step. Make it go ' + (r.dn ? 'down.' : 'up.') : !fix && (s0 < 0) !== r.dn ? 'We want to go ' + (r.dn ? 'DOWN' : 'UP') + ' this time!' : fix ? 'Bonk! This step is ' + says(a) + '. The flag says ' + says(d.k) + '.' : 'Bonk! First ' + says(s0) + ', then ' + says(a) + '.'); X.draw(); X.later(4800, function () { calm(); X.say(X.askFor()); }); });
      },
      win: function () { E.climb(d.h, -1, E.fly); X.say(says(jumps(d.h)[0]).charAt(0).toUpperCase() + says(jumps(d.h)[0]).slice(1) + ', every single time!'); }
    };
  }
  /* ---- 5. follow the rule, also × */
  JOB.rule = {
    lesson: function (r) { var w = r.want; return r.x ? ['× ' + r.k + ' means ' + r.k + ' copies of the last tower.', { at: r.k, say: r.k + ' copies of ' + r.s + ' is ' + w[0] + '. Now ' + r.k + ' copies of ' + w[0] + '!' }] : ['The last tower is ' + r.s + '. ' + r.s + ' ' + ruleOf(r.op) + ' = ' + w[0] + '.', { at: 1, say: 'Now ' + w[0] + ' is the last tower. ' + w[0] + ' ' + ruleOf(r.op) + ' = ' + w[1] + '.' }]; },
    read: function (o, name) { var op = String(o.rule), n = o.n || 3, v = o.start, out = [], i, k = +op.slice(1), slip = []; if (!/^[+x-]\d+$/.test(op) || !int(v, 1, 60) || !int(n, 2, 5) || op[0] === 'x' && !int(k, 2, 5) || !int(k, 1, 12)) fail('staircastle', name + ' needs `rule` such as "+4", "-3" or "x3", a `start` and `n` (2 to 5)'); for (i = 0; i < n; i++) { v = apply(op, v); out.push(v); } if (Math.min.apply(null, out) < 0 || Math.max.apply(null, out) > 64) fail('staircastle', name + ' must stay between 0 and 64'); v = out[0]; slip.push(v); for (i = 1; i < n; i++) { v += op[0] === 'x' ? k : op[0] === '-' ? -1 : 1; slip.push(v); } return { kind: op[0] === 'x' ? 'x' : op[0] === '-' ? 'down' : 'up', op: op, k: k, s: o.start, n: n, want: out, slip: slip, x: op[0] === 'x', dn: op[0] === '-', max: Math.max(o.start, Math.max.apply(null, out)) + 1 }; },
    data: function (r) { return { p: r.want.map(function () { return []; }), c: 0 }; }, action: 'Go, Dot!', say: function (r) { return r.x ? 'Tap a place to stack a copy of the last tower.' : (r.dn ? 'Push' : 'Pull') + ' the next tower ' + (r.dn ? 'down' : 'up') + ' by the rule. Then the next one!'; },
    how: function (r) { return r.x ? ['Rule ' + ruleOf(r.op) + ': tap ' + r.k + ' times. ' + r.k + ' copies!', { at: r.k, say: 'Now ' + r.k + ' copies of the NEW tower.' }] : ['Rule ' + ruleOf(r.op) + ': ' + (r.dn ? 'push' : 'pull') + ' the next tower ' + (r.dn ? 'down' : 'up') + ' ' + r.k + '.', { at: 1, say: 'Then ' + r.k + ' ' + (r.dn ? 'less' : 'more') + ' than the NEW tower. And again!' }]; },
    ask: function (r, G) { return tale(G, ['The queen wants stairs!', 'The queen wants a slide!', 'A giant is coming to visit!', 'Magic beans!', 'The queen wants more!']).replace('a slide', r.dn ? 'a slide' : 'more') + ' The rule is\u00a0' + ruleOf(r.op).replace(/ /g, '\u00a0') + '.'; }, win: function (r) { return r.s + ', ' + r.want.join(', ') + '. The rule works on the LAST tower, every time.'; }, why: function (r) { return 'Use the whole rule again on the tower you just built: ' + ruleOf(r.op) + '.'; },
    steps: function (r, slip) { var out = [], pv = r.s; (slip ? r.slip : r.want).forEach(function (v, i) { if (!r.x) out.push(pulls('p' + i, r.n + 1, i + 1, r.max, v - pv)); else { var c = !slip || !i ? r.k : 1; out.push({ tap: 'p' + i, times: c }); if (v > pv * c) out.push({ tap: 'plus', times: v - pv * c }); } pv = v; }); return out; },
    check: function (r, d) { return d.p.map(sum).join() === r.want.join(); }, trap: function (r, d) { return d.p.map(sum).join() === r.slip.join(); }, ready: function (r, d) { return d.p.every(function (q) { return q.length; }); },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, n = r.n + 1, E = setup(X, n, r.max, 97), stop = -1, fresh = -1, cap = Math.floor((BASE - 38) / E.u); E.first = function () { return r.s; };
      var last = function (i) { return i ? sum(d.p[i - 1]) : r.s; }, open = function (i) { return !i || d.p[i - 1].length > 0; }, shown = function (i) { return !open(i) ? null : d.p[i].length ? sum(d.p[i]) : last(i); }, calm = function () { if (stop >= 0) { stop = -1; E.home(); } };
      var wipe = function (i) { for (var j = i + 1; j < r.n; j++) d.p[j] = []; }, touched = function (i) { calm(); d.c = i; d.moved = true; wipe(i); }, early = function () { sound('no'); X.say('Build the one before it first!'); };
      // a tower of v bricks: the copy of the last one, and pink bricks on top of it
      var to = function (i, v) { if (v > cap || v < 0) { sound('no'); return false; } var l = last(i), q = v > l ? [l] : [v], k; for (k = l; k < v; k++) q.push(1); touched(i); d.p[i] = q; return true; };
      var stack = function (i) { var l = last(i), q = d.p[i]; if (sum(q) + l > cap) { sound('no'); X.say('Too tall! Take one off.'); return; } touched(i); q.push(l); fresh = i; sound('chop'); fx.boom(st, 'dust', E.x(i + 1), BASE - sum(q) * E.u, { n: 10 }); };
      r.want.forEach(function (v, i) { handle(X, E, 'p' + i, i, E.x(i + 1), 'Tower place ' + (i + 1), { shown: function () { return r.x ? null : shown(i); }, set: to, done: function () { if (i < r.n - 1 && !d.p[i + 1].length) d.c = i + 1; }, tap: function () { if (!open(i)) early(); else if (r.x) stack(i); else { calm(); d.c = i; sound('tick'); } } }); });
      if (r.x) X.key('off', 'take one off', 28, 46, false, 'Take the top piece off', function () { var q = d.p[d.c]; if (!q.length) { sound('no'); return; } touched(d.c); q.pop(); sound('chop'); }, 4.6, 111);
      else X.key('minus', '−1', 27, 40, false, 'One brick off', function () { to(d.c, shown(d.c) - 1); sound('chop'); }, 5.4, 111);
      X.key('plus', '+1', r.x ? 77 : 73, r.x ? 34 : 40, false, 'One brick on', function () { var i = d.c, q = d.p[i]; if (!r.x) { if (to(i, shown(i) + 1)) sound('pop'); } else if (sum(q) + 1 > cap) sound('no'); else { touched(i); q.push(1); sound('pop'); } fx.boom(st, 'dust', E.x(i + 1), BASE - (shown(i) || 0) * E.u, { n: 5 }); }, 5.4, 111);
      return {
        begin: E.home,
        draw: function () {
          var o = '', i, k, won = X.won(), hlp = X.teach >= 1 || X.help || won; if (!X.started()) { E.V.set(''); return; }
          // the rule hangs over the castle
          o += D.line(36, 24, 36, 28, '#a8744a', 0.7) + D.line(64, 24, 64, 28, '#a8744a', 0.7) + D.rect(28, 27.4, 44, 9.4, '#8f56e0', 2.4, 'stroke="#ffffff" stroke-width=".8"') + K.txt(50, 34.200, 'rule: ' + ruleOf(r.op), 5.6, '#ffffff');
          o += tower(E.x(0), E.w, r.s, E.u, HUE[0], {}) + plate(E.x(0), E.w, r.s);
          for (i = 0; i < r.n; i++) {
            var x = E.x(i + 1), q = d.p[i], v = sum(q), l = last(i), c = HUE[(i + 1) % 8], on = i === d.c && !won; if (on) o += D.rect(x - E.W * 0.48, 38, E.W * 0.96, BASE - 38, 'rgba(255,255,255,.4)', 2.4);
            if (!q.length && !open(i)) { o += D.rect(x - E.w / 2, 62, E.w, BASE - 62, 'rgba(255,255,255,.28)', 1.6, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.4"') + D.text(x, 81, '?', 8, INK, 'middle', '#ffffff') + plate(x, E.w, ''); continue; }
            if (!q.length) { o += pale(x, E.w, l, E.u, c) + (r.x ? '<g class="k-glow">' + D.arrow(x, BASE - l * E.u - 13, x, BASE - l * E.u - 3, '#ffffff', 1.3) + '</g>' : knob(x, BASE - l * E.u, true)) + plate(x, E.w, '', on); continue; }
            var seen = 0, segs = q.map(function (a, j) { if (a > 1 || a === l && (r.x || !j)) { seen += 1; return [a, seen % 2 ? c : P.light(c, 0.4)]; } return [a, '#ff5fa2']; }); o += '<g' + (i === fresh && !fx.calm ? ' class="k-pop"' : '') + '>' + tower(x, E.w, v, E.u, c, { segs: segs }) + '</g>' + plate(x, E.w, v, on);
            if (r.dn) for (k = v; k < l; k++) o += D.rect(x - E.w / 2 + 0.3, BASE - (k + 1) * E.u + 0.15, E.w - 0.6, E.u - 0.3, 'rgba(255,95,162,.16)', 0.4, 'stroke="#ff5fa2" stroke-width=".45" stroke-dasharray="1.2 .8"');   // the bricks that went away
            if (!r.x && !won) o += knob(x, BASE - v * E.u, false);
            // the little sign: what this step does. It turns purple when it is the rule
            if (hlp) { var good = v === r.want[i], same = r.x && q.every(function (a) { return a === l; }), sx = (E.x(i) + x) / 2, sy = BASE - Math.max(v, l) * E.u - (r.x ? 3.6 : 7), t = same ? '×' + q.length : v >= l ? '+' + (v - l) : '−' + (l - v); o += D.rect(sx - 4.6, sy - 3.4, 9.2, 5.6, good ? '#8f56e0' : '#ffffff', 2.4, 'stroke="' + (good ? '#ffffff' : 'rgba(120,80,130,.35)') + '" stroke-width=".4"') + K.txt(sx, sy + 0.9, t, 4, good ? '#ffffff' : '#b3306a'); }
          }
          fresh = -1; if (stop > 0) o += D.circ((E.x(stop) + E.x(stop - 1)) / 2, BASE - Math.max(last(stop), last(stop - 1)) * E.u, 5, 'none', 'stroke="#ff3d5a" stroke-width="1"'); E.V.set(o);
        },
        point: function () { if (!X.help && (X.teach < 1 || X.teach < 2 && d.moved)) return null; var i; for (i = 0; i < r.n; i++) if (sum(d.p[i]) !== r.want[i]) break; if (i === r.n) return null; if (r.x && sum(d.p[i]) > r.want[i]) return [30, 118]; return [E.x(i + 1) + 1, r.x ? 86 : Math.min(88, BASE - (shown(i) || 0) * E.u + 4)]; },
        miss: function () { var all = [r.s].concat(d.p.map(sum)), k; for (k = 1; k <= r.n; k++) if (all[k] !== r.want[k - 1]) break; E.climb(all, k, function () { stop = k; X.say('Bonk! ' + all[k - 1] + ' ' + ruleOf(r.op) + ' is not ' + all[k] + '.'); X.draw(); X.later(4600, function () { calm(); X.say(X.askFor()); }); }); },
        win: function () { E.climb([r.s].concat(r.want), -1, E.fly); X.say(ruleOf(r.op) + ', again and again!'); }
      };
    }
  };
  function sum(q) { return q.reduce(function (a, b) { return a + b; }, 0); }
  /* ---- 6. what the rule does not say: odd or even */
  JOB.hide = {
    lesson: function (r) { var k = +r.op.slice(1), nm = function (v) { return v % 2 ? 'odd' : 'even'; }; return ['Read the tops: ' + r.l.slice(0, r.sh).map(nm).join(', ') + '.', { at: 0, say: r.op[0] === 'x' ? 'A double is always pairs. So it is even!' : k % 2 ? 'Adding ' + k + ' is pairs and one more. It flips!' : 'Adding ' + k + ' only adds pairs. It stays ' + nm(r.l[0]) + '!' }]; },
    read: function (o, name) { var op = String(o.hide), v = o.start, l = [v], sh = o.show || 4, n = o.n || 3, i; if (!/^[+x]\d+$/.test(op) || !int(v, 1, 40) || !int(sh, 3, 5) || !int(n, 2, 3)) fail('staircastle', name + ' needs `hide` such as "+3" or "x2", a `start`, `show` (3 to 5) and `n` (2 or 3)'); for (i = 1; i < sh + n; i++) { v = apply(op, v); l.push(v); } if (v > 64) fail('staircastle', name + ' must stay under 65'); var f = l.slice(sh).map(function (q) { return q % 2 ? 'o' : 'e'; }), same = f.every(function (q) { return q === f[0]; }), prev = l[sh - 1] % 2 ? 'o' : 'e', t = same ? f.map(function (q, j) { return j % 2 ? q : (q === 'o' ? 'e' : 'o'); }) : f.map(function () { return prev; }); return { kind: op[0] === 'x' ? 'x' : +op.slice(1) % 2 ? 'flips' : 'stays', op: op, l: l, sh: sh, n: n, f: f, trap: t }; },
    data: function (r) { return { f: r.f.map(function () { return ''; }) }; }, action: 'Clouds, away!', say: function () { return 'Drag a flag to every cloud. Flat top is even. Pointy top is odd.'; },
    how: function () { return ['A flat top is even. A pointy top is odd.', { at: 1, say: 'Every cloud gets a flag, before you see the tower!' }]; },
    ask: function (r, G) { return tale(G, ['A foggy morning!', 'Clouds again!', 'Dot cannot see!', 'So many clouds!', 'One last cloud!']) + ' Start at ' + r.l[0] + ', rule\u00a0' + ruleOf(r.op).replace(/ /g, '\u00a0') + '. Odd or even up there?'; },
    win: function (r) { var all = r.l.map(function (v) { return v % 2; }), o = all.every(function (v) { return v; }), e = all.every(function (v) { return !v; }); return o ? 'All odd! ' + ruleOf(r.op).replace(' ', '') + ' never changes that.' : e ? 'All even! ' + ruleOf(r.op).replace(' ', '') + ' never changes that.' : r.op[0] === 'x' ? 'After the first one, all even! Doubles always make pairs.' : 'Odd, even, odd, even. Adding ' + r.op.slice(1) + ' flips it every time!'; },
    why: function () { return 'The rule does not say it, but look at the tops! What comes after what?'; },
    steps: function (r, slip) { var e = 0, o = 0; return (slip ? r.trap : r.f).map(function (q, i) { return { drag: q === 'e' ? 'e' + e++ : 'o' + o++, to: 'c' + i }; }); }, check: function (r, d) { return d.f.join() === r.f.join(); }, trap: function (r, d) { return d.f.join() === r.trap.join(); }, ready: function (r, d) { return d.f.every(Boolean); },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, n = r.l.length, max = Math.ceil(Math.max.apply(null, r.l) / 2), E = setup(X, n, max, 97), u = E.u, open = false, wrongAt = -1; E.first = function () { return Math.ceil(r.l[0] / 2); };
      var flag = function (k, w) { return '<svg viewBox="0 0 16 13" style="width:100%;height:100%;overflow:visible">' + D.line(2, 0.5, 2, 12.8, '#a8744a', 1.1) + (k === 'e' ? D.rect(2, 1, 13, 8, EVEN, 0.8, 'stroke="#fff" stroke-width=".6"') : D.path('M2 1l14 4 -14 4z', ODD, 'stroke="#fff" stroke-width=".6"')) + K.txt(k === 'e' ? 8.500 : 6.400, 6.600, k === 'e' ? 'even' : 'odd', k === 'e' ? 4.2 : 3.4, k === 'e' ? '#5a3a00' : '#ffffff') + '</svg>'; };
      var zones = r.f.map(function (q, i) { var z = st.zone({ id: 'c' + i, x: E.x(r.sh + i) - E.W / 2 + 0.2, y: 44, w: E.W - 0.4, h: 50, look: 'ghost', capacity: 1, swap: true, layout: 'row', showLabel: false, label: 'Hidden tower ' + (i + 1), onDrop: function () { sound('chop'); } }); X.g({ hide: function () { z.el.style.visibility = 'hidden'; }, show: function () { z.el.style.visibility = ''; } }); return z; });
      var FW = Math.max(9.8, Math.min(16, E.W * 0.96)), pool = { e: [], o: [] }; ['e', 'o'].forEach(function (k, j) { for (var i = 0; i < r.n; i++) pool[k].push(st.sprite({ id: k + i, html: flag(k), w: FW, h: FW * 0.82, x: 32 + j * 36, y: 113, z: 12, drag: true, kind: k, label: k === 'e' ? 'even flag' : 'odd flag', hidden: true })); });
      var tidy = function () { if (!X.started()) return; ['e', 'o'].forEach(function (k) { pool[k].filter(function (s) { return !s.zoneRef; }).forEach(function (s, i) { if (i) s.hide(); else s.show(); }); }); };
      st.on('change', function () { if (!X.started() || X.won()) return; tidy(); var now = zones.map(function (z) { return z.count ? z.sprites[0].kind : ''; }); if (now.join() === d.f.join()) return; d.f = now; d.moved = true; if (open) { open = false; wrongAt = -1; E.home(); } X.wave += 1; X.say(X.askFor()); X.draw(); });
      // two bricks in every row: an odd tower ends in one brick with a point
      var pair = function (x, v, c) { var o = '', i, w = E.w, rows = Math.floor(v / 2), g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.12)], 'flat'), ln = P.dark(c, 0.24); o += g.def; for (i = 0; i < rows; i++) o += D.rect(x - w / 2, BASE - (i + 1) * u, w / 2, u, g.url, 0.5, 'stroke="' + ln + '" stroke-width=".35"') + D.rect(x, BASE - (i + 1) * u, w / 2, u, g.url, 0.5, 'stroke="' + ln + '" stroke-width=".35"'); if (v % 2) o += D.path('M' + (x - w / 2) + ' ' + (BASE - rows * u) + 'L' + x + ' ' + (BASE - (rows + 1) * u) + 'L' + (x + w / 2) + ' ' + (BASE - rows * u) + 'z', ODD, 'stroke="#ffffff" stroke-width=".5"'); else o += D.rect(x - w / 2 - 0.4, BASE - rows * u - 0.2, w + 0.8, Math.min(1.500, u * 0.5), EVEN, 0.5, 'stroke="#ffffff" stroke-width=".3"'); return o; };
      return {
        begin: function () { tidy(); E.home(); },
        draw: function () {
          var o = '', i, won = X.won(), see = open || won; if (!X.started()) { E.V.set(''); return; } tidy();
          o += D.rect(28, 26.8, 44, 8.6, '#8f56e0', 2.4, 'stroke="#ffffff" stroke-width=".8"') + K.txt(50, 33.200, 'rule: ' + ruleOf(r.op), 5.2, '#ffffff');
          for (i = 0; i < n; i++) { var x = E.x(i), v = r.l[i], hid = i >= r.sh; if (hid && !see) { o += D.rect(x - E.w / 2, 60, E.w, BASE - 60, 'rgba(255,255,255,.35)', 1.6, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.8 1.4"') + '<g class="k-bob" style="animation-delay:-' + i + 's">' + P.cloud(x, 89, E.W / 17, '#ffffff') + '</g>' + P.cloud(x + 1, 81, E.W / 21, '#f3f0ff') + P.cloud(x - 0.6, 73, E.W / 26, '#ffffff') + D.text(x, 64, '?', 6, INK, 'middle', '#ffffff') + plate(x, E.w, ''); continue; }
            o += '<g' + (hid && !fx.calm ? ' class="k-grow" style="transform-origin:center bottom"' : '') + '>' + pair(x, v, HUE[i]) + '</g>' + plate(x, E.w, v); if (!hid && (X.teach >= 1 || X.help) || won) o += D.text(x, BASE - Math.ceil(v / 2) * u - (hid ? 2 : 2), v % 2 ? 'odd' : 'even', 3.8, v % 2 ? '#d0307a' : '#a86a00', 'middle', '#ffffff'); if (hid && i - r.sh === wrongAt) o += D.circ(x, BASE - Math.ceil(v / 2) * u, 6, 'none', 'stroke="#ff3d5a" stroke-width="1.1"'); }
          o += D.text(12, 112, 'drag', 4, INK, 'middle', '#ffffff') + D.text(12, 116.600, 'a flag', 4, INK, 'middle', '#ffffff'); E.V.set(o);
        },
        point: function () { if (!X.help && (X.teach < 1 || X.teach < 2 && d.moved)) return null; for (var i = 0; i < r.n; i++) if (d.f[i] !== r.f[i]) return [r.f[i] === 'e' ? 33 : 69, 118]; return null; },
        miss: function () { open = true; fx.boom(st, 'smoke', E.x(r.sh + 1), 80, { n: 30, size: 1.8 }); var k; for (k = 0; k < r.n; k++) if (d.f[k] !== r.f[k]) break; zones[k].sprites[0].shake(); wrongAt = k; X.say(r.l[r.sh + k] + ' has a ' + (r.f[k] === 'e' ? 'flat top. It is even!' : 'point on top. It is odd!')); X.later(5000, function () { open = false; wrongAt = -1; X.say(X.askFor()); }); },
        win: function () { open = true; fx.boom(st, 'smoke', E.x(r.sh + 1), 80, { n: 30, size: 1.8 }); X.say('You knew it before you saw it!'); E.climb(r.l.map(function (v) { return Math.ceil(v / 2); }), -1, E.fly); }
      };
    }
  };

  S.shell.add('staircastle', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'peach'; var of = function (G) { return JOB[G.r.job]; }, run = function (key) { return function (G) { var v = of(G)[key]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('staircastle', spec, {
      picks: ['🍓', '🍪', '🧀', '🌽', '🍇', '🍩'], pickKey: 'treats', pickLabel: 'Pick this snack', lines: ['Pick a snack for Dot!', 'Tap Dot 3 times. Can she fly?'], intro: 'Pick a snack for Dot. Can she fly?', host: '🐲', hostLabel: 'Dot the dragon', emoji: '🏰', done: 'Dot can fly!', last: 'Last stairs. You can do it!', askSize: 4.5, cheerAt: [50, 30],
      read: function (o, name) { var k = ['step', 'skip', 'make', 'fix', 'rule', 'hide'].filter(function (q) { return o[q] != null; }); if (k.length !== 1) fail('staircastle', name + ' needs one of `step`, `skip`, `make`, `fix`, `rule`, `hide`'); var r = JOB[k[0]].read(o, name); r.job = k[0]; return r; },
      lesson: function (G) { return of(G).lesson(G.r); }, how: function (G) { return of(G).how(G.r); }, data: run('data'), say: run('say'), ask: run('ask'), action: run('action'), win: run('win'), why: run('why'), steps: function (G, slip) { return of(G).steps(G.r, slip); },
      check: function (r, d) { return JOB[r.job].check(r, d); }, trap: function (r, d) { return JOB[r.job].trap(r, d); }, ready: function (r, d) { return JOB[r.job].ready(r, d); },
      scene: function (X) { relight(X, X.index); var h = JOB[X.r.job].scene(X), paint = h.draw, put = false; h.draw = function () { paint(); if (X.started() && !put) { put = true; X.dotHome(); } }; return h; }
    });
  });
})();
