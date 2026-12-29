/* Sidekick game shell: goatclimb. Goat Climb. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A mountain goat on numbered ledges. Adding is hopping up, taking away is hopping down, and below 0 there is a cold pond.
     kind: 'on', a: 8, b: 3, trap: 10            put the goat on a starting ledge, then hop up. trap: the ledge it stands on was counted as a hop
     kind: 'back', a: 12, b: 3, trap: 10         hop down from 12. trap: the same slip going down
     kind: 'up', a: 8, c: 10, trap: 3            10 - 8 is how far it is from 8 up to 10: pull a ladder that long. In the last rounds a cloud hides the top
     kind: 'undo', b: 3, c: 5, trap: 2           after 3 hops down the goat is on 5. Plant the flag where it began. trap: 5 - 3
     kind: 'cards', cards: [3, 8], goal: 5       put the cards in _ - _ so the goat lands on ledge 5, or goal: 'pond' for a bath. trap: the cards the other way round
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky ('dawn' | 'noon' | 'fall' | 'snow' | 'dusk'), gifts (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, SKY = 'dawn';
  var fail = function (t) { K.fail('goatclimb', t); };
  // sky top to bottom, far peaks, meadow, rock, ledge top
  var SKIES = { dawn: ['#7f9fd8', '#ffc6a5', '#ffe9c6', '#9a8fc0', '#8cc08a', '#b98f6b', '#7fc36a'], noon: ['#5fb7e8', '#b9e4f4', '#f3fbe9', '#8aa5cf', '#7cc27a', '#a8937c', '#6fbf5e'], fall: ['#e79a6b', '#ffd19a', '#fff0cf', '#b08a9a', '#c9a45a', '#a97a56', '#e0913f'], snow: ['#7fa9da', '#cfe3f3', '#fff1e0', '#93a6d2', '#cfe0f0', '#8f95ad', '#ffffff'], dusk: ['#39427f', '#a06a9c', '#ffb996', '#6a5f97', '#4f8a78', '#8a6f78', '#63a678'] };
  var C = SKIES.dawn;

  K.look('goatclimb', { world: 'sky|none|0||wood|2', host: '🐐', fx: 'snip', art: function (p) {
    var g = P.grad(C.slice(0, 3)), m = P.grad([P.light(C[4], 0.35), C[4], P.dark(C[4], 0.22)]), T = p.T, y = p.top, h = y + 34, s = g.def + m.def, i, snow = SKY === 'snow', dusk = SKY === 'dusk';
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; if (dusk) for (i = 0; i < 30; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y + 10), 0.14 + p.rnd() * 0.34, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.5) + '"');
    s += (dusk ? P.moon(22, 14, 4.6) : P.glow(22, 16, 36, '#fff4c8', 0.95) + D.circ(22, 16, 5.4, '#fffbe6')) + P.cloud(70, 11, 1, '#ffffff', 'opacity="' + (dusk ? 0.3 : 0.85) + '"') + P.cloud(88, 25, 0.7, '#ffffff', 'opacity="' + (dusk ? 0.25 : 0.65) + '"');
    s += P.mountain(24, h + 22, 80, 64, P.mix(C[3], C[1], 0.35)) + P.mountain(80, h + 22, 74, 52, P.mix(C[3], C[1], 0.2)) + P.mountain(52, h + 22, 54, 34, P.mix(C[3], C[1], 0.42));
    s += '<g opacity=".8">' + P.cloud(14, h + 8, 1.5, '#ffffff', 'opacity=".75"') + P.cloud(58, h + 11, 1.7, '#ffffff', 'opacity=".6"') + P.cloud(94, h + 7, 1.3, '#ffffff', 'opacity=".7"') + '</g>';
    // the ridge where the herd stands, and the meadow in front
    s += D.path('M0 ' + (h + 18) + 'Q18 ' + (h + 9) + ' 40 ' + (h + 17) + 'T80 ' + (h + 24) + 'L100 ' + (h + 22) + 'V' + T + 'H0Z', P.mix(C[4], C[3], 0.4)) + D.path('M0 ' + (h + 34) + 'Q30 ' + (h + 24) + ' 62 ' + (h + 36) + 'T100 ' + (h + 34) + 'V' + T + 'H0Z', m.url);
    [[5, h + 32, 0.8], [15, h + 30, 0.6], [24, h + 30, 0.7]].forEach(function (q) { s += P.pine(q[0], q[1], q[2], dusk ? '#2f5f5a' : snow ? '#7fa9ac' : SKY === 'fall' ? '#c77b3a' : '#4c9270'); });
    s += P.grass(0, y + 98, 100, snow ? '#ffffff' : P.dark(C[4], 0.18), 44) + P.grass(0, T - 1, 100, snow ? '#ffffff' : P.dark(C[4], 0.3), 46);
    if (!snow) for (i = 0; i < 12; i++) s += P.flower(3 + i * 8.6, y + 121 + (i * 7 % 3), 0.44 + (i % 3) * 0.08, ['#ff9fb8', '#ffd45c', '#b79bff', '#ffffff'][i % 4]); return s;
  } });

  // ------------------------------------------------------------------ goats, ledges, signs
  var INK = '#4a3222', int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, wrap = function (g, more) { return more ? '<g ' + more + '>' + g + '</g>' : g; };
  // a goat standing on (x, y), 13 wide and 14 tall, looking right. o: left, c (coat), wear (emoji), wet, more
  var goat = function (x, y, k, o) {
    o = o || {}; var c = o.c || '#fffaf0', a = P.grad([P.light(c, 0.5), c, P.dark(c, 0.16)]), e = P.dark(c, 0.42), h = '#a8794a';
    var s = a.def + D.oval(0, 0.2, 5.6, 0.8, 'rgba(50,30,20,.25)') + [-3.4, -2, 2, 3.4].map(function (lx, i) { return D.rect(lx - 0.6, -4, 1.25, 4, i % 2 ? c : P.dark(c, 0.14), 0.4) + D.rect(lx - 0.65, -0.9, 1.35, 1, '#5b4334', 0.3); }).join('') + '<path d="M-4.6 -8q-1.6 -1.6 -1.4 -2.6 1.2 .2 2 1.6z" fill="' + c + '" stroke="' + e + '" stroke-width=".3"/>'
      + '<path d="M-5 -6q0 -3.2 3.4 -3.2h3q1 -1.6 2 -2.8 .8 -1.8 2.8 -1.8 1.6 0 2.4 1.4l1.4 1q.5 .9 -.4 1.5l-1.7 .4q-.7 1.8 -1.7 2.4 .2 3.7 -2.6 4.1h-5.6q-3 0 -3 -3z" fill="' + a.url + '" stroke="' + e + '" stroke-width=".35"/>'
      + '<path d="M4.6 -13.4q-2.4 -2.4 -4.4 -1.4 1.8 .6 2.6 2.6zM5.8 -13.8q-1.4 -3 -3.6 -2.9 1.5 1 1.9 3z" fill="' + h + '"/><path d="M3.6 -12q-2 0 -2.6 1.2 1.6 .8 2.9 -.2z" fill="' + P.dark(c, 0.12) + '"/><path d="M8 -8.9q.4 1.7 -.5 2.7 -.9 -.8 -.7 -2.4z" fill="' + P.dark(c, 0.1) + '"/>' + D.circ(6.4, -11.5, 0.6, '#2b2230') + D.circ(6.6, -11.7, 0.2, '#fff') + D.circ(9.2, -10.2, 0.28, '#6b4a3a') + '<path d="M7.2 -9.5q.8 .5 1.6 .1" fill="none" stroke="#6b4a3a" stroke-width=".3"/>' + D.circ(5, -9.9, 0.7, '#ff9f9f', 'opacity=".55"')
      + (o.wear ? D.path('M2.2 -8.6q1.8 1.4 3.8 .4', 'none', 'stroke="#d6453c" stroke-width=".9"') + D.pic(o.wear, 4, -5.4, 4.4) : '') + (o.mud ? D.oval(-2.6, -6.6, 2, 1.3, '#7a5230', 'opacity=".9"') + D.oval(1.2, -5, 1.6, 1, '#7a5230', 'opacity=".9"') + D.circ(-3.4, -3, 0.8, '#7a5230') + D.circ(3.2, -3.4, 0.7, '#7a5230') + D.circ(7.6, -12.4, 0.8, '#7a5230') : '') + (o.wet ? [0, 1, 2, 3].map(function (i) { return D.circ(-4 + i * 3, -0.4 + (i % 2), 0.6, '#8fdcff'); }).join('') : '');
    return wrap('<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (o.left ? -k : k) + ' ' + k + ')">' + s + '</g>', o.more);
  };
  var tag = function (x, y, t, w, size, hot, h) { h = h || 8; return D.rect(x - w / 2, y - h / 2, w, h, '#fffdf2', 2.4, 'stroke="' + (hot ? '#4f9a5c' : '#b98457') + '" stroke-width=".7"') + K.txt(x, y + (size || 5.6) * 0.35, t, size || 5.6, INK); };
  // stairs of ledges lo..hi. at(k) is where a goat stands on ledge k. Under 0 it is the pond
  var stairs = function (lo, hi) {
    var m = hi - lo + 1, x0 = lo === 0 ? 15 : 3, dx = (98 - x0) / m, dy = Math.min(5.4, 45 / (m - 1)), base = 91, me = { dx: dx, dy: dy, lo: lo, hi: hi };
    me.at = function (k) { return k < lo ? [lo === 0 ? 7 : -8, 96] : [x0 + (k - lo + 0.5) * dx, base - (Math.min(k, hi) - lo) * dy]; };
    me.near = function (px) { return Math.max(lo, Math.min(hi, lo + Math.floor((px - x0) / dx))); };
    me.draw = function (o) { o = o || {}; var g = P.grad([P.light(C[5], 0.3), C[5], P.dark(C[5], 0.3)]), s = g.def, k, size = Math.min(5, dx * 0.62);
      if (lo === 0) s += D.oval(7, 98.6, 9, 3.6, '#5fb7d8', 'stroke="#ffffff" stroke-width=".6"') + D.path('M2 98q2.4 -1.2 4.8 0t4.8 0', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".8"') + D.oval(3.6, 100, 1.6, 0.7, '#6fbf5e');
      for (k = lo; k <= hi; k++) { var p = me.at(k), l = p[0] - dx / 2, lit = o.lit === k; s += D.rect(l, p[1], dx + 0.3, 100 - p[1], g.url) + D.path('M' + l + ' ' + (p[1] + 1) + 'v' + (99 - p[1]), 'none', 'stroke="' + P.dark(C[5], 0.42) + '" stroke-width=".35" opacity=".6"') + D.path('M' + l + ' ' + (p[1] + 2) + 'v-1.4q0 -1.2 1.2 -1.2h' + (dx - 2) + 'q1.2 0 1.2 1.2v1.2q-' + dx * 0.16 + ' 1.6 -' + dx * 0.32 + ' 0t-' + dx * 0.34 + ' .2 -' + (dx * 0.34 + 0.4) + ' 0z', C[6], 'stroke="' + P.dark(C[6], 0.25) + '" stroke-width=".25"');
        if (o.hide && o.hide(k)) s += K.txt(p[0], p[1] + 7.6, '?', size, '#fffdf2'); else s += (lit ? D.circ(p[0], p[1] + 6.2, size * 0.86, '#ffd45c') : '') + '<g style="paint-order:stroke" stroke="' + (lit ? '#ffd45c' : P.dark(C[5], 0.5)) + '" stroke-width="' + size * 0.24 + '" stroke-linejoin="round">' + K.txt(p[0], p[1] + 6.2 + size * 0.36, k, size, lit ? INK : '#fffdf2') + '</g>'; }
      return s; };
    // the hops, as arcs that stay in the air
    me.arcs = function (from, to, count, c) { var s = '', k = from, d = to > from ? 1 : -1, i = 0; for (; k !== to; k += d) { var a = me.at(k), b = me.at(k + d); i += 1; s += D.path('M' + a[0] + ' ' + (a[1] - 1) + 'Q' + (a[0] + b[0]) / 2 + ' ' + (Math.min(a[1], b[1]) - 9) + ' ' + b[0] + ' ' + (b[1] - 1), 'none', 'stroke="' + (c || '#e8590c') + '" stroke-width=".8" stroke-dasharray="1.5 1.3"'); if (count) s += D.circ((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 6.6, 2.1, '#fffdf2', 'stroke="' + (c || '#e8590c') + '" stroke-width=".4"') + K.txt((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 5.5, i, 3, INK); } return s; };
    return me;
  };
  // the goat you play with: a sprite that really hops from place to place
  var hero = function (X, k) {
    var st = X.stage, was = '', sp = X.g(st.sprite({ html: '', w: 16 * k, h: 18 * k, x: 50, y: 50, z: 13, label: 'The goat' })), me = { at: [50, 50], left: false }; sp.el.style.pointerEvents = 'none';
    var paint = function (o) { var h = '<svg viewBox="-8 -16 16 18" style="width:100%;height:100%;overflow:visible"><g>' + goat(0, 0, 1, { left: me.left, wear: X.pick(), mud: me.mud }) + '</g></svg>'; if (h !== was) { was = h; sp.set({ html: h, w: 16 * k, h: 18 * k }); } };
    me.put = function (p, o) { me.at = p; paint(o); sp.moveTo(p[0], p[1] - 7 * k, { jump: !(o && o.slide) }); return me; }; me.clean = function () { me.mud = false; paint(); };
    me.hop = function (p, ms) { me.left = p[0] < me.at[0] - 0.5; paint(); me.at = p; sp.moveTo(p[0], p[1] - 7 * k); var el = sp.el.querySelector('svg'); if (!fx.calm && el && el.animate) el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-32%) rotate(' + (me.left ? 8 : -8) + 'deg)' }, { transform: 'translateY(0)' }], { duration: ms || 320, easing: 'ease-in-out' }); };
    me.show = function (on) { if (on) sp.show(); else sp.hide(); }; me.sprite = sp; return me;
  };
  // act out a list of places, one hop at a time, then do something
  var walk = function (X, h, pts, ms, then) { var i = 0, mine = X.wave, go = function () { if (mine !== X.wave) return; if (i >= pts.length) { if (then) then(); return; } h.hop(pts[i], ms - 60); sound('tick'); fx.boom(X.stage, 'dust', pts[i][0], pts[i][1], { n: 5, size: 0.6 }); i += 1; X.sk.after(fx.calm ? 1 : ms, go); }; go(); };
  // is the finger on ledge k, or on the goat that stands there?
  var near = function (L, k, x, y) { if (k < L.lo || k > L.hi) return false; var p = L.at(k); return Math.abs(x - p[0]) < Math.max(5, L.dx / 2) && y > p[1] - 16 && y < p[1] + 10; };
  // the herd on the ridge: one more goat for every round that is done
  var herd = function (X) { var n = X.memo.herd || 0, cs = ['#fffaf0', '#d9b38c', '#f2d9b8', '#b98a6a', '#fff3dc'], s = '', i; for (i = 0; i < n; i++) s += goat(7 + i * 9.2, [54.4, 51.4, 50, 50.6, 53][i] + (X.r.kind === 'cards' ? 5 : 0), 0.52, { c: cs[i], more: 'class="k-bob" style="animation-delay:-' + i * 0.5 + 's"' }); return s; };
  var touch = function (X, o) { var el = K.touch(X.stage, o); if (el) (X.areas = X.areas || []).push(el); return el; };
  var soon = function (X, ms, fn) { X.later(ms || 4600, function () { if (fn) fn(); X.say(X.askFor()); }); };
  var splash = function (X, p) { fx.boom(X.stage, 'splash', p[0], p[1], { n: 44, size: 1.5 }); sound('no'); fx.shake(X.stage, 0.8); };

  // the numbers the goat says while it hops: run(8, 3) is '9, 10, 11'
  var run = function (from, n) { var l = [], i, k = n < 0 ? -1 : 1; for (i = 1; i <= Math.abs(n); i++) l.push(from + i * k); return l.join(', '); };

  var MODES = {
    // ---------------------------------------------------------------- start on the bigger number, hop up
    on: {
      how: function (G) { var r = G.r; return ['The apple is on ledge ' + r.a + ' + ' + r.b + '. Tap the flag on ' + r.big + '.', { at: 1, say: r.big + ' is done. Now hop up ' + r.sm + ' more.' }]; },
      lesson: function (G) { var r = G.r; return [r.big + ' is the bigger number. Start there, not on 1!', { at: 1, say: 'Now ' + r.sm + ' hops. The first hop lands on ' + (r.big + 1) + '.' }, { at: 1 + r.sm, say: 'We hopped ' + run(r.big, r.sm) + '. So ' + r.a + ' + ' + r.b + ' = ' + r.ans + '.' }]; },
      read: function (o, nm) { if (!int(o.a, 1, 15) || !int(o.b, 1, 15) || o.a === o.b || o.a + o.b > 20 || Math.min(o.a, o.b) < 2 || Math.min(o.a, o.b) > 4 || !int(o.trap, 1, 22) || o.trap === o.a + o.b) fail(nm + ' needs `a` and `b` (the smaller one 2 to 4, 20 at most together) and a `trap`'); var big = Math.max(o.a, o.b), sm = Math.min(o.a, o.b); return { a: o.a, b: o.b, big: big, sm: sm, ans: o.a + o.b, trap: o.trap }; },
      data: function () { return { from: -1, at: -1 }; },
      say: function () { return 'Tap a flag to put the goat there. Then hop up!'; },
      ask: function (G) { return 'The apple is on ledge ' + G.r.a + ' + ' + G.r.b + '. Start on the bigger number!'; },
      action: function () { return 'Find the apple!'; },
      win: function (G) { var r = G.r, l = [], i; for (i = 1; i <= r.sm; i++) l.push(r.big + i); return r.big + '... then ' + l.join(', ') + '. So ' + r.a + ' + ' + r.b + ' = ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return 'Standing on ' + r.big + ' is not a hop. The first hop lands on ' + (r.big + 1) + '.'; },
      steps: function (G, slip) { return [{ tap: 's' + G.r.big }, { tap: 'hop', times: (slip ? G.r.trap : G.r.ans) - G.r.big }]; },
      check: function (r, d) { return d.at === r.ans; }, trap: function (r, d) { return d.at === r.trap && d.from === r.big; }, ready: function (r, d) { return d.from >= 0 && d.at !== d.from; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, L = stairs(Math.max(0, r.sm - 1), r.ans + 2), h = hero(X, 0.86), look = false, home = [30, 67], begun = false;
        [r.big, r.sm].forEach(function (v) { var p = L.at(v); K.hot(X, 's' + v, p[0], p[1] - 5, 11, 17, 'Start on ledge ' + v, function () { d.from = d.at = v; d.moved = false; look = false; sound('ding'); h.hop(p, 420); fx.boom(st, 'dust', p[0], p[1], { n: 10 }); X.say(v === r.big ? 'Good spot! Now hop ' + r.sm + ' times.' : 'You can. But ' + r.big + ' is closer! Hop ' + r.big + ' times.'); X.wave += 1; }, 12); });
        var step = function (k) { return function () { if (d.from < 0) { sound('no'); X.say('First tap a flag to pick a start!'); return; } var v = d.at + k; if (v < d.from || v > L.hi) { if (v < d.from) { d.from = d.at = -1; d.moved = false; h.hop(home, 360); sound('tick'); } else sound('no'); return; } d.at = v; d.moved = v !== d.from; look = false; sound('pop'); var p = L.at(v); h.hop(p); fx.boom(st, 'dust', p[0], p[1], { n: 6, size: 0.7 }); if (X.teach >= 1 || X.help) fx.note(st, p[0], p[1] - 16, v, '#fff3b0'); }; };
        X.key('back', 'Back', 20, 28, false, 'Hop back one', step(-1), 4.8, 109); X.key('hop', 'Hop up!', 66, 56, true, 'Hop up one ledge', step(1), 5.4, 109);
        touch(X, { x: 2, y: 38, w: 96, h: 62, z: 11, on: function () { return X.started() && !X.won() && d.from >= 0; }, tap: function (x, y) { return near(L, d.at, x, y) ? 'hop' : near(L, d.at + 1, x, y) ? 'hop' : near(L, d.at - 1, x, y) ? 'back' : null; }, up: 'hop', right: 'hop', down: 'back', left: 'back' });
        return {
          draw: function () { if (!begun) { begun = true; h.put(d.from < 0 ? home : L.at(d.at)); } var s = L.draw({ lit: d.at >= 0 ? d.at : null }), show = X.teach >= 1 || X.help || X.won();
            if (d.from >= 0) s += L.arcs(d.from, d.at, show); [r.big, r.sm].forEach(function (v) { var p = L.at(v), on = d.from === v; s += D.line(p[0] - 2.6, p[1], p[0] - 2.6, p[1] - 11, '#8a5a34', 0.8) + D.path('M' + (p[0] - 2.4) + ' ' + (p[1] - 11.4) + 'h7l-1.8 2.8 1.8 2.8h-7z', v === r.big ? '#e8590c' : '#5d8fd6', on ? 'opacity=".45"' : '') + (on ? '' : K.txt(p[0] + 0.3, p[1] - 7.2, v, 3.8, '#fffdf2')); });
            var a = L.at(r.ans); if (X.won()) s += D.pic('🍎', a[0] + 5, a[1] - 4, 8, 'class="k-pop"'); if (look && d.from >= 0) { a = L.at(d.at); s += D.pic('🦋', a[0] - 5, a[1] - 17, 9, 'class="k-bob"'); }
            return s + tag(27, 32.4, r.a + ' + ' + r.b + ' = ' + (X.won() ? r.ans : '?'), 42, 6.4, X.won()); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.from < 0) return [L.at(r.big)[0] + 2, L.at(r.big)[1] - 1]; if (d.from !== r.big) return null; return d.at < r.ans ? [74, 115] : d.at > r.ans ? [23, 115] : null; },
          miss: function () { var n = d.at - d.from; look = true; X.say('Only a butterfly here! That was ' + n + (n === 1 ? ' hop' : ' hops') + ', not ' + (d.from === r.big ? r.sm : r.big) + '.'); h.sprite.shake(); soon(X, 5000, function () { look = false; }); },
          win: function () { h.hop(L.at(r.ans)); fx.boom(st, 'star', L.at(r.ans)[0], L.at(r.ans)[1] - 8, { n: 18 }); sound('chop'); X.say('Crunch! ' + r.a + ' + ' + r.b + ' = ' + r.ans + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- count back
    back: {
      how: function (G) { var r = G.r; return ['The goat is on ' + r.a + '. Home is ' + r.b + (r.b === 1 ? ' ledge' : ' ledges') + ' down.', { at: 1, say: 'Each hop goes down 1. Count the hops!' }, { at: r.b, say: r.b + (r.b === 1 ? ' hop' : ' hops') + '. Stop! This is home.' }]; },
      lesson: function (G) { var r = G.r; return ['The goat stands on ' + r.a + '. Standing is not a hop.', { at: 1, say: 'The first hop lands on ' + (r.a - 1) + '.' }, { at: r.b, say: 'Hops: ' + run(r.a, -r.b) + '. So ' + r.a + ' − ' + r.b + ' = ' + r.ans + '.' }]; },
      read: function (o, nm) { if (!int(o.a, 3, 20) || !int(o.b, 1, 4) || o.b >= o.a || !int(o.trap, 0, 20) || o.trap === o.a - o.b) fail(nm + ' needs `a` (3 to 20), `b` (1 to 4) and a `trap`'); return { a: o.a, b: o.b, ans: o.a - o.b, trap: o.trap }; },
      data: function (G) { return { at: G.r.a }; },
      say: function () { return 'Swipe down to hop down. Count each hop!'; },
      ask: function (G) { return 'Home is ' + G.r.b + (G.r.b === 1 ? ' ledge' : ' ledges') + ' down from ' + G.r.a + '. Take the goat home!'; },
      action: function () { return 'Is this home?'; },
      win: function (G) { var r = G.r, l = [], i; for (i = 1; i <= r.b; i++) l.push(r.a - i); return r.a + '... then ' + l.join(', ') + '. So ' + r.a + ' − ' + r.b + ' = ' + r.ans + '.'; },
      why: function (G) { return 'Standing on ' + G.r.a + ' is not a hop. The first hop lands on ' + (G.r.a - 1) + '.'; },
      steps: function (G, slip) { return [{ tap: 'hop', times: G.r.a - (slip ? G.r.trap : G.r.ans) }]; },
      check: function (r, d) { return d.at === r.ans; }, trap: function (r, d) { return d.at === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, lo = Math.max(0, r.ans - 3), L = stairs(lo, r.a + 1), h = hero(X, 1.02), look = false, begun = false;
        var step = function (k) { return function () { var v = d.at + k; if (v > r.a || v < lo) { sound('no'); return; } d.at = v; d.moved = v !== r.a; look = false; sound(k < 0 ? 'pop' : 'tick'); var p = L.at(v); h.hop(p); fx.boom(st, 'dust', p[0], p[1], { n: 7, size: 0.8 }); if (k < 0) fx.fly(st, '🪨', [p[0] + 4, p[1]], [p[0] - 16, 104], { size: 4, high: 10, ms: 620, spin: -300 }); if (X.teach >= 1 || X.help) fx.note(st, p[0], p[1] - 18, r.a - v, '#fff3b0'); }; };
        X.key('up', 'Back up', 20, 30, false, 'Hop back up one', step(1), 4.6, 109); X.key('hop', 'Hop down!', 66, 56, true, 'Hop down one ledge', step(-1), 5.4, 109);
        touch(X, { x: 2, y: 36, w: 96, h: 64, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { return near(L, d.at, x, y) || near(L, d.at - 1, x, y) ? 'hop' : near(L, d.at + 1, x, y) ? 'up' : null; }, down: 'hop', left: 'hop', up: 'up', right: 'up' });
        return {
          draw: function () { if (!begun) { begun = true; h.left = true; h.put(L.at(d.at)); } var show = X.teach >= 1 || X.help || X.won(), s = L.draw({ lit: d.at }), p = L.at(r.a), a = L.at(r.ans); s += D.line(p[0] + 5, p[1], p[0] + 5, p[1] - 14, '#8a5a34', 0.8) + D.path('M' + (p[0] + 5.2) + ' ' + (p[1] - 14.4) + 'h8.4l-1.8 3.2 1.8 3.2h-8.4z', '#e8590c') + K.txt(p[0] + 8.8, p[1] - 9.7, r.a, 4, '#fffdf2');
            // home: a little hut, there when the child is right. On any other ledge somebody else lives
            if (X.won()) s += '<g class="k-pop">' + P.glow(a[0], a[1] - 12, 20, '#fff0b8', 0.8) + P.house(a[0], a[1] + 0.4, Math.min(1.4, L.dx / 9), '#ffe3b8', '#c4552e', true) + '</g>'; else if (look) { a = L.at(d.at); s += P.house(a[0], a[1] + 0.4, Math.min(1.4, L.dx / 9), '#dfe7ff', '#5b6fb0', true) + D.pic('🦉', a[0], a[1] - 4 - 15.6 * Math.min(1.4, L.dx / 9), 9.5, 'class="k-bob"'); }
            s += L.arcs(r.a, d.at, show); return s + tag(27, 32.4, r.a + ' − ' + r.b + ' = ' + (X.won() ? r.ans : '?'), 42, 6.4, X.won()); },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.at > r.ans ? [74, 115] : d.at < r.ans ? [23, 115] : null : null; },
          miss: function () { look = true; h.sprite.shake(); X.say('Hoot! An owl lives here. That was ' + (r.a - d.at) + (r.a - d.at === 1 ? ' hop' : ' hops') + ', not ' + r.b + '.'); soon(X, 5000, function () { look = false; }); },
          win: function () { fx.boom(st, 'star', L.at(r.ans)[0], L.at(r.ans)[1] - 8, { n: 18 }); X.say('Home! ' + r.a + ' − ' + r.b + ' = ' + r.ans + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- how far up from 8 to 10? a ladder
    up: {
      how: function (G) { var r = G.r; return ['The baby goat is up on ' + r.c + '. We are on ' + r.a + '.', { at: 1, say: 'Pull the ladder up, one rung for each ledge.' }]; },
      lesson: function (G) { var r = G.r; return ['We are on ' + r.a + '. The baby is on ' + r.c + '. How far up?', { at: 1, say: 'Each rung is 1 more: ' + run(r.a, r.ans) + '.' }, { at: r.ans, say: r.ans + (r.ans === 1 ? ' rung' : ' rungs') + '. So ' + r.c + ' − ' + r.a + ' = ' + r.ans + '.' }]; },
      read: function (o, nm) { if (!int(o.a, 1, 18) || !int(o.c, 2, 20) || o.c <= o.a || o.c - o.a > 8 || !int(o.trap, 1, 12) || o.trap === o.c - o.a) fail(nm + ' needs `a`, `c` (up to 20, 1 to 8 apart) and a `trap`'); return { a: o.a, c: o.c, ans: o.c - o.a, trap: o.trap }; },
      data: function () { return { n: 0 }; },
      say: function () { return 'Pull the ladder up to the baby goat. Each rung is 1!'; },
      ask: function (G) { return 'We are on ' + G.r.a + '. The baby is on ' + G.r.c + '. How many rungs up?'; },
      action: function () { return 'Climb!'; },
      win: function (G) { var r = G.r; return r.a + ' + ' + r.ans + ' = ' + r.c + ', so ' + r.c + ' − ' + r.a + ' = ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.a + ' + ' + r.trap + ' = ' + (r.a + r.trap) + ', not ' + r.c + '. Count up from ' + r.a + '.'; },
      steps: function (G, slip) { return [{ tap: 'more', times: slip ? G.r.trap : G.r.ans }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, u = Math.min(9, 45 / (r.ans + 2)), ya = 89, y = function (k) { return ya - (k - r.a) * u; }, h = hero(X, 0.92), begun = false, open = false, max = Math.floor(53 / u), hidden = function () { return X.teach < 1 && !X.help && !open && !X.won(); };
        var mv = function (k) { return function () { var v = d.n + k; if (v < 0 || v > max) { sound('no'); return; } d.n = v; d.moved = v > 0; open = false; sound(k > 0 ? 'pop' : 'tick'); fx.boom(st, 'dust', 48, ya - v * u, { n: 4, size: 0.6 }); if (X.teach >= 1 && v) fx.note(st, 38, ya - v * u, v, '#fff3b0'); }; };
        X.key('less', '− 1', 22, 34, false, 'One rung shorter', mv(-1), 5.4, 109); X.key('more', '+ 1 rung', 68, 52, true, 'One rung longer', mv(1), 5.4, 109);
        touch(X, { x: 34, y: 34, w: 30, h: 64, z: 11, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, inc: 'more', dec: 'less', want: function (px, py) { return Math.max(0, Math.min(max, Math.round((ya - py) / u))); }, at: function () { return open ? null : [48, ya - d.n * u - 3.4]; } });
        return {
          draw: function () {
            if (!begun) { begun = true; h.put([22, ya]); } var g = P.grad([P.light(C[5], 0.3), C[5], P.dark(C[5], 0.3)]), yc = y(r.c), k, show = X.teach >= 1 || X.help || X.won(), top = ya - d.n * u, grass = function (x, yy, w) { return D.rect(x, yy - 0.8, w, 2.6, C[6], 1.2, 'stroke="' + P.dark(C[6], 0.25) + '" stroke-width=".25"'); };
            var s = g.def + D.rect(2, ya, 55, 100 - ya, g.url) + D.rect(57, yc, 42, 100 - yc, g.url) + D.path('M57 ' + yc + 'V100M70 ' + (yc + 8) + 'l3 7 -2 8M86 ' + (yc + 14) + 'l-3 6 2 7', 'none', 'stroke="' + P.dark(C[5], 0.45) + '" stroke-width=".5" opacity=".6"') + grass(2, ya, 55) + grass(56, yc, 43);
            // ledge numbers, and the marks between them while help is on
            if (show) for (k = r.a + 1; k < r.c; k++) s += D.line(57, y(k), 61, y(k), '#fffdf2', 0.8) + (X.teach >= 2 || X.help ? D.text(64.6, y(k) + 1.5, k, 4.2, '#fffdf2', 'middle', P.dark(C[5], 0.5)) : '');
            s += P.plank(24, ya + 6.6, 26, 6, 'start: ' + r.a, 3.8) + (hidden() ? '' : P.plank(82, yc + 7, 22, 6, 'baby: ' + r.c, 3.8)); s += goat(76, yc, 0.7, { left: true, c: '#e8c9a0', more: 'class="k-bob"' });
            // the ladder, one rung for each ledge
            if (d.n) { s += D.line(44, ya, 44, top - 1.6, '#8a5a34', 1.5) + D.line(52, ya, 52, top - 1.6, '#8a5a34', 1.5); for (k = 1; k <= d.n; k++) s += D.line(44, ya - k * u, 52, ya - k * u, k === d.n ? '#ffb347' : '#c98952', 1.5) + (show ? D.text(48, ya - k * u + u * 0.72, k, Math.min(4.4, u * 0.6), '#fffdf2', 'middle', '#7a4a2a') : ''); }
            if (hidden()) { var cy = yc + 3; s += P.cloud(72, cy + 5, 2.5, '#ffffff') + P.cloud(90, cy - 1, 2, '#ffffff') + P.cloud(54, cy, 1.9, '#ffffff') + P.cloud(76, cy - 7, 1.9, '#ffffff') + K.txt(74, cy + 1, r.c, 9, '#7a8fb8') ; }
            return s + tag(24, 30, r.a + ' + ' + (X.won() ? r.ans : '?') + ' = ' + r.c, 40, 5.6, X.won(), 7) + tag(24, 37.8, r.c + ' − ' + r.a + ' = ' + (X.won() ? r.ans : '?'), 40, 5.6, X.won(), 7); },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [76, 115] : d.n > r.ans ? [26, 115] : null : null; },
          miss: function () { open = true; var over = d.n > r.ans, pts = [[48, ya]], k; for (k = 1; k <= d.n; k++) pts.push([48, ya - k * u]); walk(X, h, pts, 200, function () { if (over) { fx.boom(st, 'smoke', 48, ya - d.n * u - 4, { n: 8 }); } sound('no'); h.sprite.shake(); }); X.say(over ? 'Way over! Up ' + d.n + ' is ' + (r.a + d.n) + '. Too long.' : 'Just short! Up ' + d.n + ' is only ' + (r.a + d.n) + '.'); soon(X, 5200, function () { open = false; h.put([22, ya], { slide: true }); }); },
          win: function () { var pts = [[48, ya]], k; for (k = 1; k <= r.ans; k++) pts.push([48, ya - k * u]); pts.push([64, y(r.c)]); walk(X, h, pts, 190, function () { fx.boom(st, 'star', 70, y(r.c) - 8, { n: 18 }); sound('ding'); }); X.say('Hello, little one! ' + r.c + ' − ' + r.a + ' = ' + r.ans + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- where did it begin?
    undo: {
      how: function (G) { var r = G.r; return ['The goat already hopped down ' + r.b + '. Now it is on ' + r.c + '.', { at: 1, say: 'Slide the flag to where it began.' }]; },
      lesson: function (G) { var r = G.r; return ['The goat came DOWN ' + r.b + ' and landed on ' + r.c + '.', { at: 1, say: 'To find the start, go back UP ' + r.b + '.' }, { at: r.b, say: 'Up: ' + run(r.c, r.b) + '. It started on ' + r.ans + '.' }]; },
      read: function (o, nm) { if (!int(o.b, 1, 8) || !int(o.c, 0, 12) || o.b + o.c > 14 || !int(o.trap, 0, 14) || o.trap === o.b + o.c || o.trap === o.c) fail(nm + ' needs `b` (1 to 8), `c` (0 to 12), 14 at most together, and a `trap`'); return { b: o.b, c: o.c, ans: o.b + o.c, trap: o.trap }; },
      data: function (G) { return { n: G.r.c }; },
      say: function () { return 'Slide the flag to where the goat started!'; },
      ask: function (G) { var r = G.r; return 'The goat hopped down ' + r.b + ' and is on ' + r.c + '. Where did it start?'; },
      action: function () { return 'Play it back!'; },
      win: function (G) { var r = G.r; return 'Yes! ' + r.ans + ' − ' + r.b + ' = ' + r.c + '. Hop back up ' + r.b + ' to find the start.'; },
      why: function (G) { var r = G.r; return 'From ' + r.trap + ', down ' + r.b + ' is not ' + r.c + '. Go UP ' + r.b + ' from ' + r.c + '.'; },
      steps: function (G, slip) { var v = (slip ? G.r.trap : G.r.ans) - G.r.c; return [{ tap: v > 0 ? 'more' : 'less', times: Math.abs(v) }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, L = stairs(0, Math.max(9, r.ans + 1)), h = hero(X, 0.84), begun = false, play = false;
        var mv = function (k) { return function () { var v = d.n + k; if (v < L.lo || v > L.hi) { sound('no'); return; } d.n = v; d.moved = v !== r.c; play = false; sound('tick'); if (X.teach >= 1 || X.help) fx.note(st, L.at(v)[0], L.at(v)[1] - 18, v, '#fff3b0'); }; };
        X.key('less', '◀ flag down', 27, 44, false, 'Flag one ledge down', mv(-1), 4.7, 109); X.key('more', 'flag up ▶', 74, 44, true, 'Flag one ledge up', mv(1), 4.7, 109);
        touch(X, { x: 2, y: 38, w: 96, h: 62, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, inc: 'more', dec: 'less', want: function (px) { return L.near(px); }, at: function () { var p = L.at(d.n); return [p[0], p[1] - 17.6]; } });
        return {
          draw: function () { if (!begun) { begun = true; h.left = true; h.put(L.at(r.c)); } var show = X.teach >= 1 || X.help || X.won(), s = L.draw({ lit: d.n }), p = L.at(d.n), c = L.at(r.c);
            s += D.pic('🌾', c[0] + (L.dx > 7 ? 3 : 2.4), c[1] - 2, 5); // the snack it ended on
            if (show && d.n > r.c) s += L.arcs(d.n, r.c, true); else if (d.n > r.c && !play) s += L.arcs(d.n, r.c, false, 'rgba(232,89,12,.45)');
            s += D.line(p[0], p[1], p[0], p[1] - 13.4, '#8a5a34', 0.9) + D.path('M' + p[0] + ' ' + (p[1] - 13.8) + 'h8.4l-2.2 3.2 2.2 3.2h-8.4z', '#e8590c', 'stroke="#fffdf2" stroke-width=".4"') + K.txt(p[0] + 3.3, p[1] - 9.1, d.n, 4, '#fffdf2');
            return s + tag(26, 32.4, (X.won() ? r.ans : '?') + ' − ' + r.b + ' = ' + r.c, 42, 6.4, X.won()); },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [80, 115] : d.n > r.ans ? [28, 115] : null : null; },
          miss: function () { play = true; var pts = [L.at(d.n)], k, end = d.n - r.b, mine; for (k = 1; k <= r.b; k++) { pts.push(L.at(Math.max(-1, d.n - k))); if (d.n - k < 0) break; } walk(X, h, pts, 330, function () { if (end < 0) splash(X, L.at(-1)); else h.sprite.shake(); }); X.say(end < 0 ? 'From ' + d.n + ', down ' + r.b + '... splash! Start higher.' : 'From ' + d.n + ', down ' + r.b + ' lands on ' + end + ', not ' + r.c + '.'); soon(X, 6000, function () { play = false; h.left = true; h.put(L.at(r.c), { slide: true }); }); },
          win: function () { var pts = [L.at(r.ans)], k; for (k = 1; k <= r.b; k++) pts.push(L.at(r.ans - k)); walk(X, h, pts, 300, function () { sound('chop'); fx.boom(st, 'star', L.at(r.c)[0], L.at(r.c)[1] - 8, { n: 18 }); }); X.say(r.ans + ', down ' + r.b + ', lands on ' + r.c + '!'); }
        };
      }
    },
    // ---------------------------------------------------------------- 8 - 3 is not 3 - 8
    cards: {
      how: function (G) { var r = G.r; return ['The first card is the start, the second is hops down.', { at: 1, say: r.goal === 'pond' ? 'We want to land in the pond.' : 'We want to land on the flower.' }]; },
      lesson: function (G) { var r = G.r; var a = r.ans; return r.goal === 'pond' ? ['The pond is under 0. Start low, on ' + a[0] + '.', { at: 1, say: 'Then hop down ' + a[1] + '. That is more than ' + a[0] + '!' }, { at: 2, say: 'The ledges run out. ' + a[0] + ' − ' + a[1] + ' goes under 0.' }] : ['The first card is where we start. Put ' + a[0] + '.', { at: 1, say: 'The second card is hops down. Put ' + a[1] + '.' }, { at: 2, say: 'From ' + a[0] + ', down ' + a[1] + ' lands on ' + r.goal + '. Order matters!' }]; },
      read: function (o, nm) { var c = o.cards, i, j, a = null, pond = o.goal === 'pond'; if (!Array.isArray(c) || c.length < 2 || c.length > 4 || !c.every(function (v, i) { return int(v, 1, 11) && c.indexOf(v) === i; }) || !(pond || int(o.goal, 1, 11))) fail(nm + ' needs 2 to 4 different `cards` (1 to 11) and a `goal`: a ledge or "pond"'); for (i = 0; i < c.length; i++) for (j = 0; j < c.length; j++) if (!a && i !== j && (pond ? c[i] < c[j] : c[i] - c[j] === o.goal)) a = [c[i], c[j]]; if (!a) fail(nm + ': no two cards reach that goal'); return { cards: c, goal: pond ? 'pond' : o.goal, ans: a }; },
      data: function () { return { s: 0, h: 0 }; },
      say: function () { return 'First card: where to start. Second card: how many hops down!'; },
      ask: function (G) { return G.r.goal === 'pond' ? 'This goat is muddy! Send it into the pond.' : 'The goat is hungry! Send it to the flower on ' + G.r.goal + '.'; },
      action: function () { return 'Go, goat!'; },
      win: function (G) { var r = G.r, a = r.ans; return r.goal === 'pond' ? 'Splash! ' + a[0] + ' − ' + a[1] + ' goes below 0. ' + a[1] + ' − ' + a[0] + ' does not.' : a[0] + ' − ' + a[1] + ' = ' + r.goal + '. The other way round is a bath!'; },
      why: function (G) { var a = G.r.ans; return a[1] + ' − ' + a[0] + ' and ' + a[0] + ' − ' + a[1] + ' are not the same. Swap the cards!'; },
      steps: function (G, slip) { var a = G.r.ans; return [{ drag: 'n' + (slip ? a[1] : a[0]), to: 'start' }, { drag: 'n' + (slip ? a[0] : a[1]), to: 'hops' }]; },
      check: function (r, d) { return d.s > 0 && d.h > 0 && (r.goal === 'pond' ? d.s - d.h < 0 : d.s - d.h === r.goal); }, trap: function (r, d) { return d.s === r.ans[1] && d.h === r.ans[0]; }, ready: function (r, d) { return d.s > 0 && d.h > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, L = stairs(0, Math.max(9, Math.max.apply(null, r.cards))), h = hero(X, 0.84), home = [30, 67], pond = r.goal === 'pond', begun = false, busy = false, sp = {}, zs, done = false;
        zs = [['start', 9], ['hops', 33]].map(function (q) { return st.zone({ id: q[0], x: q[1], y: 27, w: 16, h: 15, look: 'ghost', capacity: 1, swap: true, label: q[0] === 'start' ? 'Start here' : 'Hops down', showLabel: false, onDrop: function () { sound('ding'); sync(); X.wave += 1; X.say(X.askFor()); X.draw(); } }); });
        var card = function (v) { return '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + D.rect(-5.4, -4.6, 10.8, 10.6, 'rgba(60,35,20,.3)', 2) + D.rect(-5.4, -5.4, 10.8, 10.6, '#fffdf2', 2, 'stroke="#e8590c" stroke-width=".7"') + K.txt(0, 2.4, v, 7.4, INK) + '</svg>'; };
        r.cards.forEach(function (v, i) { sp[v] = X.g(st.sprite({ id: 'n' + v, html: card(v), w: 13, h: 13, x: 50 + (i - (r.cards.length - 1) / 2) * 20, y: 109, z: 14, drag: true, kind: 'card', value: v, label: 'Card ' + v })); });
        var sync = function () { d.s = zs[0].sprites[0] ? zs[0].sprites[0].value : 0; d.h = zs[1].sprites[0] ? zs[1].sprites[0].value : 0; d.moved = !!(d.s || d.h); };
        st.on('change', function () { var was = d.s + ',' + d.h; sync(); if (was !== d.s + ',' + d.h) { busy = false; X.draw(); } });
        var run = function (then) { var pts = [L.at(d.s)], k; for (k = 1; k <= d.h; k++) { pts.push(L.at(Math.max(-1, d.s - k))); if (d.s - k < 0) break; } walk(X, h, pts, 330, then); };
        return {
          draw: function () { if (!begun) { begun = true; h.mud = pond; h.put(home); } else if (!busy && !X.won() && !done) h.hop(d.s ? L.at(d.s) : home, 300); var s = L.draw({ lit: d.s || null }), g = pond ? null : L.at(r.goal), e = d.s - d.h;
            s += D.rect(5, 25, 48, 20.4, 'rgba(255,253,242,.92)', 3.4, 'stroke="#b98457" stroke-width=".7"') + ['start', 'hops'].map(function (n, i) { return D.rect(10.4 + i * 24, 27.6, 13.2, 12.4, d[i ? 'h' : 's'] ? 'rgba(232,89,12,.12)' : '#ffffff', 2.2, 'stroke="#e8590c" stroke-width=".6" stroke-dasharray="1.5 1.1"') + K.txt(17 + i * 24, 43, i ? 'hops down' : 'start', 3.4, '#7a5230'); }).join('') + K.txt(29, 37, '−', 9, INK);
            if (d.s && d.h && (X.teach >= 1 || X.help || X.won())) s += L.arcs(d.s, Math.max(-1, e), true);
            if (pond) s += P.at(7, 90, 1, D.circ(-3, 0, 1.4, 'rgba(255,255,255,.7)') + D.circ(1.6, -2.6, 1.9, 'rgba(255,255,255,.7)') + D.circ(4, 0.6, 1.1, 'rgba(255,255,255,.7)')) + D.pic('🦆', 7.4, 96.4, 6.4, 'class="k-bob"'); else s += P.flower(g[0] + (L.dx > 7 ? 2.6 : 2), g[1], 0.92, '#ff7aa2') + (X.teach >= 2 || X.help ? D.path('M' + g[0] + ' ' + (g[1] - 14) + 'l-2 -3h4z', '#ff7aa2', 'class="k-bob"') : '');
            return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.s !== r.ans[0]) return [sp[r.ans[0]].x + 3, sp[r.ans[0]].y + 5]; if (d.h !== r.ans[1]) return [sp[r.ans[1]].x + 3, sp[r.ans[1]].y + 5]; return null; },
          miss: function () { busy = true; var e = d.s - d.h; run(function () { if (e < 0) splash(X, L.at(-1)); else h.sprite.shake(); }); X.say(e < 0 ? 'Hop, hop... SPLASH! ' + d.s + ' is not enough for ' + d.h + ' hops.' : pond ? 'Still dry and still muddy! It stopped on ' + e + '.' : 'It stopped on ' + e + '. The flower is on ' + r.goal + '.'); soon(X, 6200, function () { busy = false; h.put(d.s ? L.at(d.s) : home, { slide: true }); }); },
          win: function () { done = true; run(function () { if (pond) { splash(X, L.at(-1)); h.clean(); sound('yes'); fx.boom(st, 'bubble', 10, 94, { n: 20, size: 1.3 }); } else { sound('chop'); fx.boom(st, 'petal', L.at(r.goal)[0], L.at(r.goal)[1] - 6, { n: 26 }); } }); X.say(pond ? 'Bath time! ' + d.s + ' − ' + d.h + ' goes under 0.' : d.s + ' − ' + d.h + ' = ' + r.goal + '. Yum, a flower!'); }
        };
      }
    }
  };

  var via = function (k) { return function (G, slip) { return MODES[G.r.kind][k](G, slip); }; };
  S.shell.add('goatclimb', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'dawn'; C = SKIES[SKY];
    return K.build('goatclimb', spec, {
      picks: ['🔔', '🎀', '🌼', '🍀', '⭐', '🍓'], pickKey: 'gifts', pickLabel: 'Hang this on the goat', lines: ['Pick something for your goat to wear!', 'Tap the goat 3 times. Boing!'], intro: 'Pick something for your goat. Then make it jump!',
      host: '🐐', hostLabel: 'Grandpa Goat', emoji: '🐐', done: 'The whole herd made it up!', last: 'Last climb. You can do it!', ear: true, askSize: 4.3, cheerAt: [68, 34],
      read: function (o, name) { var m = MODES[o.kind]; if (!m) fail(name + ' needs a `kind`: ' + Object.keys(MODES).join(', ')); var r = m.read(o, name); r.kind = o.kind; return r; },
      data: via('data'), say: via('say'), ask: via('ask'), action: via('action'), win: via('win'), why: via('why'), steps: via('steps'), lesson: via('lesson'), how: via('how'),
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var m = MODES[r.kind]; return m.ready ? m.ready(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 92, 3, true), hooks, face = function () { return '<svg viewBox="-9 -17 18 19" style="width:100%;height:100%;overflow:visible"><g>' + goat(0, 0, 1, { wear: X.step() ? X.pick() : null }) + '</g></svg>'; };
        var toy = X.play({ html: face(), w: 44, h: 46, x: 50, y: 73, label: 'Your goat', hand: [60, 86], onTap: function (k, sp) { var el = sp.el.querySelector('svg'); if (!fx.calm && el && el.animate) el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-' + (26 + k * 10) + '%) rotate(' + (k === 3 ? 360 : k * 8 - 12) + 'deg)' }, { transform: 'translateY(0)' }], { duration: 520, easing: 'ease-in-out' }); fx.boom(st, 'dust', 50, 95, { n: 14, size: 1.2 }); } });
        hooks = MODES[X.r.kind].scene(X); if (SKY === 'snow') fx.weather(st, 'snow', { rate: 0.5, z: 2 }); else if (SKY === 'fall') fx.weather(st, 'leaves', { rate: 0.6, z: 2 }); else fx.weather(st, 'petals', { rate: 0.35, z: 2, colors: ['#ffffff', '#ffe3ec'] });
        var draw = hooks.draw, win = hooks.win;
        hooks.begin = function () { (X.areas || []).forEach(function (el) { el.style.pointerEvents = 'auto'; }); };
        hooks.picked = function () { toy.set({ html: face(), w: 44, h: 46 }); };
        hooks.draw = function () { V.set(herd(X) + (X.started() ? draw() : D.oval(50, 96.6, 26, 3, 'rgba(40,60,30,.25)') + (X.step() ? '' : goat(50, 95, 2.4, { more: 'class="k-bob"' })))); };
        hooks.win = function () { X.memo.herd = Math.max(X.memo.herd || 0, Math.min(5, X.index + 1)); win(); if (X.index === X.total - 1) X.sk.after(1500, function () { fx.finale(X, ['#ffd45c', '#ff9f7a', '#9fe3a0', '#ffffff']); }); };
        return hooks;
      }
    });
  });
})();
