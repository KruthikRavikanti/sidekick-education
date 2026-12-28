/* Sidekick game shell: firefly. Firefly Night. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Dusk in the meadow. Sweep the net across the sky: every firefly you catch flies into the lantern, which holds ten.
   The eleventh firefly has to go in the little jar, so 14 is SEEN as one full, glowing lantern and 4 more.
     n: 14                 catch this many.                               trap: 5  (1 and 4, not 10 and 4)
     n: 10, start: 6       six are in the lantern already: fill it up.    trap: 6
   Four more kinds of night, each with its own job for the hands:
     kind: 'sum', n: 16, trap: 7        16 = _ + _. Hang a full lantern (10) or one firefly (1) on the hook, catch the rest. 16 flowers wait for light.  trap: 1 and 6
     kind: 'more', start: 7, trap: 7    a ten frame with 7 in it. Catch just enough in the net to fill it, then let them in.                             trap: 7 again
     kind: 'give', have: 15, n: 8, trap: 11      wake up exactly 8 of 15 sleeping fireflies for a friend, and stop                                       trap: keeps going
     kind: 'digits', n: 15, trap: 1     the digits 1 and 5 hang in the sky. Light up what each one is worth                                              trap: 1 firefly under the 1
   Round keys: n (1 to 19), start (0 to 9), trap, kind, have; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), nets (six emoji), sky ('dusk' | 'lake' | 'garden' | 'moon'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, SKY = 'dusk';
  var SKIES = { dusk: ['#2a2f6b', '#5b4b8f', '#e58a7b', '#f7c59f'], lake: ['#0f2f4d', '#1f5f74', '#6fb7a4', '#ffe0a8'], garden: ['#3d2a5c', '#8a4a80', '#f0857a', '#ffd7a0'], moon: ['#141b4a', '#2f3f86', '#6f78bd', '#f3c6c0'] };

  K.look('firefly', { world: 'night|none|0||bell|-3', host: '🦉', fx: 'whoosh', art: function (p) {
    var g = P.grad(SKIES[SKY] || SKIES.dusk), h1 = P.grad(['#33406f', '#26305a']), h2 = P.grad(['#24563f', '#143427']), T = p.T, y = p.top + 60, s = g.def + h1.def + h2.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 22), 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
    if (SKY === 'moon') s += P.glow(50, 22, 30, '#fff3cf', 0.5);
    s += P.moon(SKY === 'lake' ? 76 : 52, p.top - 6, SKY === 'moon' ? 9 : 5.4) + D.path('M0 ' + y + 'Q18 ' + (y - 16) + ' 38 ' + (y - 6) + 'T78 ' + (y - 9) + 'T100 ' + (y - 4) + 'V' + T + 'H0Z', h1.url);
    [4, 13, 24, 90, 97].forEach(function (x, k) { s += P.pine(x, y + 2 + k % 2, 0.9 + (k % 3) * 0.2, '#1d3a4a'); });
    if (SKY === 'lake') s += P.water(0, y - 3, 100, 12, '#3f8f9c') + D.oval(76, y + 1, 7, 0.7, '#fff3cf', 'opacity=".7"') + D.oval(76, y + 3.4, 4.6, 0.5, '#fff3cf', 'opacity=".5"');
    if (SKY === 'garden') for (i = 0; i < 9; i++) s += P.flower(4 + i * 11.6, y + 9 + (i % 3), 0.62, ['#ff9fb8', '#ffd1a8', '#cbb2ff'][i % 3]);
    return s + D.path('M0 ' + (y + (SKY === 'lake' ? 10 : 3)) + 'Q30 ' + (y - 4) + ' 60 ' + (y + 3) + 'T100 ' + y + 'V' + T + 'H0Z', h2.url) + P.grass(0, y + 6, 100, '#2f7a52', 42) + P.grass(0, T - 1, 100, '#1b4d38', 46);
  } });

  // a touch area that is live the moment the warm-up ends (the shared timer would take up to 140 ms and could swallow a tap)
  var touch = function (X, o) { var el = K.touch(X.stage, o); if (el) (X.areas = X.areas || []).push(el); return el; }, wake = function (X) { return function () { (X.areas || []).forEach(function (el) { el.style.pointerEvents = 'auto'; }); }; };
  // the ten places in the lantern, and in the jar, in rows of five
  var spot = function (i) { var a = i < 10, k = i % 10, c = k % 5, r = Math.floor(k / 5); return a ? [12.5 + c * 9, 75 + r * 10.5] : [69.2 + c * 5.4, 82.4 + r * 6.4]; };
  var sky = function (i) { return [8 + (i * 37 + 11) % 84, 32 + (i * 23 + 5) % 25]; };
  var bug = function (x, y, r, on, more) { return '<g ' + (more || '') + '>' + D.circ(x, y, r * 2.5, '#fff176', 'opacity="' + (on ? 0.32 : 0.2) + '"') + D.oval(x - r * 0.75, y - r * 0.55, r * 0.7, r * 0.42, '#ffffff', 'opacity=".85" transform="rotate(28 ' + (x - r) + ' ' + y + ')"') + D.oval(x + r * 0.75, y - r * 0.55, r * 0.7, r * 0.42, '#ffffff', 'opacity=".85" transform="rotate(-28 ' + (x + r) + ' ' + y + ')"') + D.circ(x, y, r, '#ffe082') + D.circ(x, y + r * 0.25, r * 0.6, '#fff8e1') + D.circ(x, y - r * 0.8, r * 0.52, '#4a3459') + '</g>'; };

  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var tiny = function (k) { return '<svg viewBox="0 0 20 20" style="width:100%">' + bug(10, 11, k || 3, true) + '</svg>'; };
  var tag = function (x, y, t, w, size) { return D.rect(x - w / 2, y - 3.4, w, 6.8, '#fffaf0', 2.4, 'stroke="#d9b36c" stroke-width=".6"') + K.txt(x, y + (size || 4.8) * 0.35, t, size || 4.8, '#4a3459'); };
  // a lantern with cap, base and ten places, centered at x. y is its top. k 1 is 50 wide and 29 tall
  var lantern = function (x, y, k, glow) { var g = P.grad(['#7a5230', '#4a2f1c']); return (glow ? P.glow(x, y + 14 * k, 32 * k, '#ffd54f', glow) : '') + P.at(x, y, k, g.def + D.path('M-9 0q9 -7 18 0', 'none', 'stroke="#d9b36c" stroke-width="1"') + D.rect(-25, 0, 50, 4, g.url, 1.6) + D.rect(-23.5, 4, 47, 21, glow ? 'rgba(255,224,130,.42)' : 'rgba(255,255,255,.2)', 1.4, 'stroke="#fff" stroke-width=".5"') + D.rect(-26, 24.5, 52, 4.4, g.url, 1.8)); };
  var cell = function (x, y, k, i) { return [x + (i % 5 - 2) * 9 * k, y + (9 + Math.floor(i / 5) * 10.5) * k]; };
  var hole = function (q, r, full) { return D.circ(q[0], q[1], r, 'rgba(20,14,50,.34)', 'stroke="rgba(255,255,255,.65)" stroke-width=".4" stroke-dasharray="' + (full ? 'none' : '1.2 1') + '"'); };
  // a flower that sleeps in the dark and opens in the light
  var bloom = function (x, y, on, c) { return on ? D.circ(x, y, 4.6, '#fff176', 'opacity=".35"') + D.line(x, y + 1, x, y + 5, '#5fae5a', 0.7) + [0, 1, 2, 3, 4].map(function (k) { var a = k * 1.2566 - 1.57; return D.circ(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.45, c); }).join('') + D.circ(x, y, 1.2, '#fff59d') : D.line(x, y + 1, x + 0.6, y + 5, '#6fae86', 0.8) + D.path('M' + (x - 1.7) + ' ' + (y + 1.6) + 'q-.6 -4 1.7 -5 2.3 1 1.7 5z', '#b7b2df', 'stroke="#7f7ab5" stroke-width=".4"'); };
  var PETAL = ['#ff9fb8', '#ffd1a8', '#cbb2ff', '#9fe3d0', '#ffb3a8'];
  // the fireflies that are still in the sky
  var bugs = function (F) { var came = F.fresh !== F.was; F.was = F.fresh; return F.list().map(function (a) { var b = bug(a[0], a[1], 1.7, false, 'class="k-bob" style="animation-delay:-' + (a[2] * 0.37).toFixed(2) + 's"'); return came && !a[2] && !fx.calm ? '<g class="k-pop" style="animation-delay:.3s">' + b + '</g>' : b; }).join(''); };
  var swarm = function (n, box, skip) { var s = '', i; for (i = 0; i < n; i++) { var x = box[0] + 4 + (i * 0.618 + 0.13) % 1 * (box[2] - 8), y = box[1] + 4 + (i * 0.7548 + 0.31) % 1 * (box[3] - 8); s += bug(x, y, 1.5, false, 'class="k-bob" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's"'); } return s; };
  // the owl has jokes, and once a night is won every touch lets a few fireflies out to dance
  var alive = function (X) {
    var st = X.stage, n = 0, hoo = X.memo.hoo || 0; st.el.addEventListener('pointerdown', function (e) {
      if (X.demo || X.step() < 2) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, i, j;
      if (x < 19 && y > 6 && y < 25) { X.memo.hoo = hoo += 1; X.host.pop(); sound('toot'); fx.boom(st, 'star', 12, 15, { n: 9, size: 0.7 }); X.say(['Whoo? Me? Whoo? You!', 'Owl can turn his head all the way. Whee!', 'Owl is not sleepy. Owl is n... zzz.', 'Hoot! That is owl for hello.'][(hoo - 1) % 4]); soon(X, 2200); return; }
      if (!X.won() || y < 27 || y > 104) return; n += 1; sound(n % 4 ? 'pop' : 'ding'); fx.boom(st, 'spark', x, y, { n: 12, colors: ['#fff59d', '#ffe082', '#ffffff'] });
      for (i = 0; i < 4; i++) { j = i + n * 4; fx.fly(st, '', [x, y], [8 + (j * 37 + 11) % 84, 28 + (j * 23 + 5) % 34], { html: tiny(), size: 11, ms: 700 + i * 130, high: 10 + i * 5 }); } if (n === 6) X.say('Whoo turned on all these lights?');
    });
  };
  var soon = function (X, ms, fn) { X.later(ms || 4200, function () { if (fn) fn(); X.say(X.askFor()); }); };

  var MODES = {
    // ---------------------------------------------------------------- 16 = 10 + 6
    sum: {
      how: function (G) { var r = G.r; return ['Drag a light onto the hook: a full ten, or just one.', { at: 1, say: 'Swipe the sky to catch the rest in the jar.' }]; },
      lesson: function (G) { var r = G.r; var k = r.n - 10; return ['The 1 in ' + r.n + ' is one full ten. Hang the big lantern.', { at: 1, say: 'Ten are lit. ' + r.n + ' needs ' + k + ' more.' }, { at: 1 + k, say: 'So ' + r.n + ' = 10 + ' + k + '.' }]; },
      read: function (o, nm) { if (!int(o.n, 11, 19) || o.trap !== o.n - 9) fail('firefly', nm + ': a sum needs `n` (11 to 19) and `trap` n - 9, the 1 and the ones'); return { n: o.n, trap: o.trap }; },
      data: function () { return { hook: 0, o: 0 }; },
      say: function () { return 'Hang one light on the hook. Then catch the rest for the jar!'; },
      ask: function (G) { return 'Light ' + G.r.n + ' flowers! What two parts make ' + G.r.n + '?'; },
      action: function () { return 'Light it up!'; },
      win: function (G) { return 'Glowing! ' + G.r.n + ' = 10 + ' + (G.r.n - 10) + '.'; },
      why: function (G) { return '1 + ' + (G.r.n - 10) + ' is only ' + G.r.trap + '. The 1 in ' + G.r.n + ' is a full ten!'; },
      steps: function (G, slip) { return [{ drag: slip ? 'one' : 'ten', to: 'hook' }, { tap: 'net', times: G.r.n - 10 }]; },
      check: function (r, d) { return d.hook === 10 && d.o === r.n - 10; }, trap: function (r, d) { return d.hook === 1 && d.o === r.n - 10; }, ready: function (r, d) { return d.hook > 0 && d.o > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, lit = false, last = -1, hx = 27, hy = 71.4, box = [3, 27, 94, 21], spot2 = function (i) { return [67 + (i % 5) * 5.6, 90 - Math.floor(i / 5) * 6.6]; }, slid = false, dn = null;
        K.hot(X, 'net', 50, 38, 9.6, 9.6, 'A firefly', function () { if (d.o >= 9) { sound('no'); X.say('The jar is full!'); return; } last = d.o; d.o += 1; d.moved = true; lit = false; sound('pop'); fx.fly(st, '', F.at || [50, 38], spot2(last), { html: tiny(), size: 12, ms: 360, high: 8 }); if (X.teach >= 1) fx.note(st, 78, 74, d.o, '#ffe082'); });
        X.key('free', 'Let one go', 81, 32, false, 'Let one firefly out of the jar', function () { if (!d.o) { sound('no'); return; } d.o -= 1; last = -1; lit = false; sound('tick'); fx.fly(st, '', spot2(d.o), [60, 36], { html: tiny(), size: 12, ms: 400, high: 6 }); }, 4.2, 110, 12);
        var F = K.flock(X, 'net', box, 17);
        var hang = function (v) { d.hook = v; d.moved = true; lit = false; sound('ding'); fx.boom(st, 'ring', hx, hy + 12, { colors: ['#ffe082'], size: v === 10 ? 1.6 : 0.9 }); X.say(X.askFor()); };
        st.zone({ id: 'hook', x: 4, y: 66, w: 46, h: 30, look: 'ghost', layout: 'free', label: 'The hook', showLabel: false, onDrop: function (sp) { sp.home(); hang(sp.value); X.draw(); } });
        [['ten', 10, 18, 20], ['one', 1, 47, 18]].forEach(function (q) {
          var i, art = q[1] === 10 ? lantern(0, -6, 0.44, 0.5) : ''; if (q[1] === 10) for (i = 0; i < 10; i++) { var c = cell(0, -6, 0.44, i); art += bug(c[0], c[1], 1.05, true); } else art = bug(0, 1, 2.3, true);
          var sp = X.g(st.sprite({ id: q[0], html: '<svg viewBox="-13 -9 26 18" style="width:100%;height:100%;overflow:visible">' + D.rect(-12, -9.4, 24, 18.4, 'rgba(255,250,240,.16)', 3, 'stroke="rgba(255,250,240,.6)" stroke-width=".5"') + art + '</svg>', w: q[1] === 10 ? 26 : 22, h: 17, x: q[2], y: 111, z: 14, drag: true, value: q[1], kind: 'light', label: q[1] === 10 ? 'A full lantern of ten' : 'One firefly', tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; hang(q[1]); X.draw(); } }));
          sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
        });
        return {
          draw: function () {
            F.sync(16 - d.o); var s = bugs(F), i, on = X.won() || lit, total = d.hook + d.o, show = X.teach >= 1 || X.help || X.won();
            // the flowers that wait for light: exactly n of them, ten in the first row
            s += D.path('M0 53Q26 47.4 52 50.4T100 49V70H0Z', '#1d5240') + P.grass(0, 51.6, 100, '#2f7a52', 40);
            for (i = 0; i < r.n; i++) s += bloom(9.5 + (i % 10) * 9, i < 10 ? 52.6 : 60.2, on && i < total, PETAL[i % 5]);
            s += D.path('M' + hx + ' 67v2.6', 'none', 'stroke="#d9b36c" stroke-width="1"') + D.rect(4, 66, 46, 1.8, '#7a5230', 0.9);
            if (d.hook === 10) { s += lantern(hx, hy, 0.8, on ? 0.9 : 0.5); for (i = 0; i < 10; i++) { var c = cell(hx, hy, 0.8, i); s += hole(c, 3.1, true) + bug(c[0], c[1], 1.7, true); } } else if (d.hook === 1) s += D.line(hx, 68, hx, 76, '#d9b36c', 0.5) + bug(hx, 80, 2.6, true, 'class="k-pop"'); else s += D.rect(9, 71, 36, 22, 'rgba(255,255,255,.08)', 3, 'stroke="rgba(255,255,255,.6)" stroke-width=".5" stroke-dasharray="1.6 1.2"') + K.txt(hx, 85.4, '?', 9, '#fffaf0');
            s += K.txt(55, 85.4, '+', 9, '#fffaf0') + P.jar(78, 94.6, 34, 21, 0, '#fff', '#8d6e4a'); for (i = 0; i < d.o; i++) { var b = spot2(i); s += bug(b[0], b[1], 1.6, true, i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.32s"' : ''); }
            s += D.pic(X.pick(), 95, 77, 6) + P.plank(78, 73, 18, 5.4, 'ones', 3.8);
            s += tag(50, 98.6, r.n + ' = ' + (show && d.hook ? d.hook : '?') + ' + ' + (show && d.o ? d.o : '?'), 46, 5.2); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.hook !== 10 ? [20, 117] : d.o < r.n - 10 ? [52, 42] : d.o > r.n - 10 ? [84, 114] : null; },
          miss: function () { var t = d.hook + d.o; lit = true; fx.boom(st, 'smoke', 50, 62, { n: 8 }); X.say(t < r.n ? 'Only ' + t + ' flowers woke up. The rest are dark!' : 'Too much light! That is ' + t + '.'); soon(X, 4600, function () { lit = false; }); },
          win: function () { fx.punch(st, 50, 60, 1.06); for (var i = 0; i < r.n; i += 3) (function (i) { X.sk.after(80 + i * 60, function () { fx.boom(st, 'petal', 9.5 + (i % 10) * 9, i < 10 ? 54 : 62, { n: 6 }); }); })(i); X.say(r.n + ' flowers! ' + r.n + ' = 10 + ' + (r.n - 10) + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- how many more fill the ten frame?
    more: {
      how: function (G) { var r = G.r; return ['Swipe the sky. Fireflies land in your leaf net.', { at: r.ans, say: 'Catch just enough to fill the empty spots.' }]; },
      lesson: function (G) { var r = G.r; var l = [], i; for (i = 1; i <= r.ans; i++) l.push(i); return ['The lantern has ten spots. ' + r.start + (r.start === 1 ? ' is' : ' are') + ' full.', { at: 1, say: 'Count only the empty spots: ' + l.join(', ') + '.' }, { at: r.ans, say: r.ans + ' more. ' + r.start + ' and ' + r.ans + ' make 10.' }]; },
      read: function (o, nm) { if (!int(o.start, 1, 9) || o.start === 5 || !int(o.trap, 1, 10) || o.trap === 10 - o.start) fail('firefly', nm + ' needs `start` (1 to 9, not 5) and a `trap` that is not 10 - start'); return { start: o.start, ans: 10 - o.start, trap: o.trap }; },
      data: function () { return { n: 0 }; },
      say: function () { return 'Catch just enough in your net to fill the lantern. Then let them in!'; },
      ask: function (G) { return 'The lantern has ' + G.r.start + '. How many more make 10?'; },
      action: function () { return 'Let them in!'; },
      win: function (G) { return 'Full! ' + G.r.start + ' and ' + G.r.ans + ' more make 10.'; },
      why: function (G) { var r = G.r; return r.trap === r.start ? r.start + ' are in already. Count the empty spots!' : 'Count the empty spots. There are ' + r.ans + '.'; },
      steps: function (G, slip) { return [{ tap: 'net', times: slip ? G.r.trap : G.r.ans }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, inn = false, last = -1, box = [3, 27, 94, 22], ly = 53, k = 1.06, cup = function (i) { return [50 + (i % 5 - 2) * 9, 92.6 + Math.floor(i / 5) * 5.4]; };
        K.hot(X, 'net', 50, 38, 9.6, 9.6, 'A firefly', function () { if (d.n >= 10) { sound('no'); return; } last = d.n; d.n += 1; d.moved = true; inn = false; sound('pop'); fx.fly(st, '', F.at || [50, 38], cup(last), { html: tiny(), size: 12, ms: 400, high: 6 }); if (X.teach >= 1 || X.help) fx.note(st, cup(last)[0], 88, d.n, '#ffe082'); });
        X.key('free', 'Let one go', 50, 40, false, 'Let one firefly out of the net', function () { if (!d.n) { sound('no'); return; } d.n -= 1; d.moved = d.n > 0; last = -1; inn = false; sound('tick'); fx.fly(st, '', cup(d.n), [60, 36], { html: tiny(), size: 12, ms: 420, high: 4 }); }, 4.4, 110, 11);
        var F = K.flock(X, 'net', box, 17);
        return {
          draw: function () {
            F.sync(16 - d.n); var s = bugs(F), i, go = inn || X.won(), fit = go ? Math.min(r.ans, d.n) : 0, out = go ? d.n - fit : 0, full = r.start + fit === 10; s += lantern(50, ly, k * 1.12, full ? 0.9 : 0.35);
            for (i = 0; i < 10; i++) { var c = cell(50, ly, k * 1.12, i), has = i < r.start + fit; s += hole(c, 4.7, has); if (has) s += bug(c[0], c[1], 2.4, true, i >= r.start && !fx.calm ? 'class="k-pop" style="animation-delay:' + (i - r.start) * 0.08 + 's"' : ''); else if (X.teach >= 2 || X.help) s += D.circ(c[0], c[1], 3.6, 'rgba(255,224,130,.28)', 'class="k-glow"') + K.txt(c[0], c[1] + 1.6, i - r.start + 1, 4.4, '#ffe9a8'); }
            // the leaf net, and the ones that do not fit
            s += D.path('M20 89q30 -5 60 0 3 9 -9 11.4 -21 3 -42 0 -12 -2.4 -9 -11.4z', '#4f9a5c', 'stroke="#2f6b43" stroke-width=".6"') + D.path('M22 90.4q28 -3.6 56 0M50 88v13M35 88.6l4 12M65 88.6l-4 12', 'none', 'stroke="#8fd08a" stroke-width=".5" opacity=".8"') + D.path('M80 89q8 -1 12 -6', 'none', 'stroke="#2f6b43" stroke-width="1.6"');
            if (!go) for (i = 0; i < d.n; i++) { var b = cup(i); s += bug(b[0], b[1], 2, true, i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.36s"' : ''); }
            for (i = 0; i < out; i++) s += bug(12 + (i * 29) % 78, 46 + (i % 2) * 4.6, 2.2, true, 'class="k-shake" style="animation-iteration-count:9;animation-delay:-' + i * 0.13 + 's"');
            return s + P.plank(50, 85.6, 26, 6, 'holds 10', 3.8) + K.txt(75.4, 96, 'net', 4, '#eaffdc') + D.pic(X.pick(), 91, 80, 7); },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [52, 42] : d.n > r.ans ? [58, 115] : null : null; },
          miss: function () { inn = true; if (d.n > r.ans) { fx.shake(st, 0.8); X.say('Bonk! ' + (d.n - r.ans) + ' did not fit. Count the empty spots!'); } else X.say('Still ' + (r.ans - d.n) + ' empty! Catch a few more.'); soon(X, 4600, function () { inn = false; }); },
          win: function () { inn = true; sound('ding'); fx.boom(st, 'ring', 50, 68, { colors: ['#ffe082'], size: 2 }); fx.boom(st, 'spark', 50, 68, { n: 40, size: 1.2 }); fx.punch(st, 50, 68, 1.07); X.say('A full ten! ' + r.start + ' and ' + r.ans + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- count out exactly this many, then stop
    give: {
      how: function (G) { var r = G.r; return ['Tap a sleepy firefly and it flies into the jar.', { at: r.n - 1, say: 'We need ' + r.n + '. Then we stop.' }]; },
      lesson: function (G) { var r = G.r; return ['Say one number for each firefly you wake.', { at: r.n - 1, say: 'Almost! One more makes ' + r.n + '.' }, { at: r.n, say: r.n + '! Stop, even if others still sleep.' }]; },
      read: function (o, nm) { if (!int(o.have, 6, 20) || !int(o.n, 2, 19) || o.n >= o.have || !int(o.trap, 1, 20) || o.trap === o.n || o.trap > o.have) fail('firefly', nm + ' needs `have` (6 to 20), `n` under it, and a `trap` up to have'); return { have: o.have, n: o.n, trap: o.trap, who: o.who || '🦔' }; },
      data: function () { return { up: [] }; },
      say: function () { return 'Tap sleepy fireflies to wake them. Count, and stop in time!'; },
      ask: function (G) { return 'Wake up ' + G.r.n + ' fireflies. Then stop!'; },
      action: function () { return 'Good night!'; },
      win: function (G) { return 'Just right! You counted out ' + G.r.n + ' and stopped.'; },
      why: function (G) { return 'That is ' + G.r.trap + '. Count as you go, and stop at ' + G.r.n + '.'; },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.n, out = [], i; for (i = 0; i < v; i++) out.push({ tap: 'f' + (i * 3 % G.r.have + (G.r.have % 3 ? 0 : Math.floor(i * 3 / G.r.have))) }); return out; },
      check: function (r, d) { return d.up.length === r.n; }, trap: function (r, d) { return d.up.length === r.trap; }, ready: function (r, d) { return d.up.length > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, rows = Math.ceil(r.have / 5), look = false, was = -1, ry = rows > 3 ? 11.2 : 13.4, at = function (i) { var row = Math.floor(i / 5), k = Math.min(5, r.have - row * 5); return [50 + (i % 5 - (k - 1) / 2) * 18.4, (rows > 3 ? 33.6 : 36) + row * ry]; }, jar = function (i) { return [38 + (i % 10) * 5.9, 94 - Math.floor(i / 10) * 7]; };
        for (var i = 0; i < r.have; i++) (function (i) { var p = at(i); K.hot(X, 'f' + i, p[0], p[1], 16, Math.min(12, ry - 0.4), 'A sleepy firefly', function () { var k = d.up.indexOf(i); look = false; if (k >= 0) { sound('no'); return; } d.up.push(i); d.moved = true; sound('pop'); fx.fly(st, '', p, jar(d.up.length - 1), { html: tiny(), size: 12, ms: 420, high: 10 }); if (X.teach >= 1 || X.help) fx.note(st, p[0], p[1] - 4, d.up.length, '#ffe082'); }, 10).el.style.touchAction = 'none'; })(i);
        // a finger that wanders over the flowers wakes every one it touches
        st.el.addEventListener('pointermove', function (e) { if (!e.buttons && e.pointerType === 'mouse' || !X.started() || X.won()) { was = -1; return; } var p = st.toUnits(e.clientX, e.clientY); for (var i = 0; i < r.have; i++) { var q = at(i); if (i !== was && Math.abs(q[0] - p.x) < 5 && Math.abs(q[1] - p.y) < 4.4) { if (was >= 0 && d.up.indexOf(i) < 0) st.sprites['f' + i].el.click(); was = i; return; } } });
        st.el.addEventListener('pointerup', function () { was = -1; });
        X.key('free', 'Tuck one in', 64, 40, false, 'Put one firefly back to bed', function () { if (!d.up.length) { sound('no'); return; } var i = d.up.pop(); d.moved = d.up.length > 0; look = false; sound('tick'); fx.fly(st, '', jar(d.up.length), at(i), { html: tiny(), size: 12, ms: 420, high: 8 }); }, 4.4, 108, 12);
        return {
          draw: function () {
            var s = '', i, n = d.up.length, done = look || X.won(), over = n > r.n; for (i = 0; i < r.have; i++) { var p = at(i), up = d.up.indexOf(i) >= 0, c = PETAL[i % 5]; s += D.path('M' + p[0] + ' ' + (p[1] + 1) + 'q-1 2.6 0 5', 'none', 'stroke="#5fae5a" stroke-width=".9"') + [-1, 0, 1].map(function (k) { return D.oval(p[0] + k * 3.1, p[1] + 1.6 - (k ? 0 : 0.6), 2.5, 3.2, k ? c : P.light(c, 0.3), 'transform="rotate(' + k * 34 + ' ' + (p[0] + k * 3.1) + ' ' + (p[1] + 1.6) + ')"'); }).join(''); if (!up) s += bug(p[0], p[1] - 1.6, 2.1, false) + '<path d="M' + (p[0] - 1.3) + ' ' + (p[1] - 1.5) + 'q.5 .7 1 0M' + (p[0] + 0.3) + ' ' + (p[1] - 1.5) + 'q.5 .7 1 0" fill="none" stroke="#4a3459" stroke-width=".35" stroke-linecap="round"/>' + K.txt(p[0] + 5.4, p[1] - 3, 'z', 3.8, 'rgba(255,255,255,.95)') + K.txt(p[0] + 7.4, p[1] - 5.2, 'z', 2.6, 'rgba(255,255,255,.8)'); }
            s += (n ? P.glow(66, 90, 34, '#ffd54f', Math.min(0.85, n * 0.05)) : '') + P.jar(65, 97.4, 64, 21.4, 0, '#fff', '#8d6e4a'); for (i = 0; i < n; i++) { var b = jar(i); s += bug(b[0], b[1], 1.9, true, i === n - 1 && !fx.calm ? 'class="k-pop" style="animation-delay:.38s"' : ''); }
            s += D.oval(16, 104, 13, 1.6, 'rgba(10,20,30,.3)') + D.pic(r.who, 16, 95, 19, X.won() ? 'class="k-bob"' : done ? 'class="k-shake"' : 'class="k-bob"'); if (done && over) s += D.pic('😎', 16, 92, 9); if (done && !over && !X.won()) s += K.txt(26, 85, '?', 7, '#fffaf0');
            s += D.path('M20 84l-1 4 5 -3.4z', '#fffaf0') + D.rect(8, 72.6, 20, 12, '#fffaf0', 4, 'stroke="#d9b36c" stroke-width=".6"') + K.txt(18, 81.6, r.n, 8, '#4a3459'); if (X.teach >= 2 || X.help || X.won()) s += tag(91.4, 108, String(n), 13, 5.4); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.up.length > r.n) return [72, 114]; if (d.up.length === r.n) return null; for (var i = 0; i < r.have; i++) if (d.up.indexOf(i) < 0) return [at(i)[0] + 2, at(i)[1] + 5]; return null; },
          miss: function () { look = true; X.say(d.up.length > r.n ? 'Way too bright! Someone needs sunglasses.' : 'A bit dark! ' + d.up.length + ' is not enough.'); if (d.up.length > r.n) fx.flash(st, 'rgba(255,244,180,.7)'); soon(X, 4600, function () { look = false; }); },
          win: function () { fx.boom(st, 'spark', 66, 88, { n: 34 }); fx.boom(st, 'star', 16, 90, { n: 12 }); X.say('Exactly ' + r.n + '. Sweet dreams!'); }
        };
      }
    },
    // ---------------------------------------------------------------- what is each digit worth?
    digits: {
      how: function (G) { var r = G.r; return ['Swipe under the first digit. That is the tens side.', { at: 10, say: 'Now swipe under the other one, the ones side.' }]; },
      lesson: function (G) { var r = G.r; var k = r.n - 10; return ['The first digit counts tens. 1 ten is ten fireflies.', { at: 10, say: 'Ten is full! The other digit counts ones: ' + k + '.' }, { at: r.n, say: '1 ten and ' + k + (k === 1 ? ' one' : ' ones') + ' make ' + r.n + '.' }]; },
      read: function (o, nm) { if (!int(o.n, 11, 19) || o.trap !== 1) fail('firefly', nm + ': digits needs `n` (11 to 19) and `trap` 1'); return { n: o.n, trap: 1 }; },
      data: function () { return { a: 0, b: 0 }; },
      say: function () { return 'Swipe the sky under each digit. Light up what it is worth!'; },
      ask: function (G) { return 'Look at ' + G.r.n + '. Light up what each digit is worth!'; },
      action: function () { return 'Light it up!'; },
      win: function (G) { return G.r.n + ' is 1 ten and ' + (G.r.n - 10) + (G.r.n === 11 ? ' one.' : ' ones.'); },
      why: function (G) { return 'The first 1 in ' + G.r.n + ' is not one. It is one TEN. Fill it up!'; },
      steps: function (G, slip) { return [{ tap: 'left', times: slip ? 1 : 10 }, { tap: 'right', times: G.r.n - 10 }]; },
      check: function (r, d) { return d.a === 10 && d.b === r.n - 10; }, trap: function (r, d) { return d.a === 1 && d.b === r.n - 10; }, ready: function (r, d) { return d.a > 0 && d.b > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, lit = false, last = '', cx = { a: 27, b: 76 }, ly = 68, k = 0.86, hist = [];
        var put = function (f, i) { return f === 'a' ? cell(cx.a, ly, k, i) : [cx.b + (i % 3 - 1) * 8.4, 88.6 - Math.floor(i / 3) * 7]; };
        var add = function (f, max) { return function () { if (d[f] >= max) { sound('no'); X.say(f === 'a' ? 'Ten is full! No more fit here.' : 'Nine is the most for ones.'); return; } last = f; d[f] += 1; hist.push(f); d.moved = true; lit = false; sound('pop'); fx.fly(st, '', at0[f].at || [cx[f], 48], put(f, d[f] - 1), { html: tiny(), size: 12, ms: 360, high: 6 }); if (X.teach >= 1 || X.help) fx.note(st, put(f, d[f] - 1)[0], put(f, d[f] - 1)[1] - 4, d[f], '#ffe082'); if (f === 'a' && d.a === 10) { sound('ding'); fx.boom(st, 'ring', cx.a, ly + 12, { colors: ['#ffe082'], size: 1.7 }); } }; };
        K.hot(X, 'left', cx.a, 45, 9.6, 9.6, 'A firefly under the first digit', add('a', 10)); K.hot(X, 'right', cx.b, 45, 9.6, 9.6, 'A firefly under the second digit', add('b', 9));
        var FL = K.flock(X, 'left', [3, 27, 47, 37], 14), FR = K.flock(X, 'right', [53, 27, 44, 37], 13), at0 = { a: FL, b: FR };
        X.key('free', 'Let one go', 50, 40, false, 'Let the last firefly go', function () { if (!hist.length) { sound('no'); return; } var f = hist.pop(); d[f] -= 1; d.moved = hist.length > 0; last = ''; lit = false; sound('tick'); fx.fly(st, '', put(f, d[f]), [cx[f], 46], { html: tiny(), size: 12, ms: 420, high: 4 }); }, 4.4, 110, 11.6);
        // a digit drawn with light
        var star = function (x, t, glow) { return P.glow(x, 38, 17, '#ffe9a8', glow ? 0.75 : 0.35) + '<g style="paint-order:stroke" stroke="#ffd54f" stroke-width="' + (glow ? 1.6 : 0.8) + '" stroke-linejoin="round">' + K.txt(x, 46, t, 23, '#fffbe6') + '</g>'; };
        return {
          draw: function () {
            var s = D.line(50.6, 30, 50.6, 97, 'rgba(255,255,255,.4)', 0.5, 'stroke-dasharray="1.4 1.6"'), i, on = X.won() || lit, show = X.teach >= 1 || X.help || X.won(); if (X.started()) { FL.sync(13 - d.a); FR.sync(12 - d.b); s += bugs(FL) + bugs(FR); } s += star(cx.a, 1, on || d.a === 10) + star(cx.b, r.n - 10, on || d.b === r.n - 10);
            // teaching shows ten places under the 1. Later the lantern is just frosted glass
            s += lantern(cx.a, ly, k, d.a === 10 ? 0.8 : on ? 0.3 : 0.12); for (i = 0; i < 10; i++) { var c = cell(cx.a, ly, k, i); if (X.teach >= 1 || X.help || i < d.a) s += hole(c, 3.3, i < d.a); if (i < d.a) s += bug(c[0], c[1], 1.8, true, last === 'a' && i === d.a - 1 && !fx.calm ? 'class="k-pop" style="animation-delay:.32s"' : ''); }
            s += P.jar(cx.b, 93, 34, 24, 0, '#fff', '#8d6e4a'); for (i = 0; i < d.b; i++) { var b = put('b', i); s += bug(b[0], b[1], 1.9, true, last === 'b' && i === d.b - 1 && !fx.calm ? 'class="k-pop" style="animation-delay:.32s"' : ''); }
            s += show || lit ? tag(cx.a, 98, d.a === 10 ? '1 ten' : d.a + (d.a === 1 ? ' one' : ' ones'), 24, 4.6) + tag(cx.b, 98, d.b + (d.b === 1 ? ' one' : ' ones'), 24, 4.6) : tag(cx.a, 98, 'tens', 24, 4.6) + tag(cx.b, 98, 'ones', 24, 4.6); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.a < 10 ? [30, 56] : d.b < r.n - 10 ? [80, 56] : d.b > r.n - 10 ? [58, 114] : null; },
          miss: function () { lit = true; var t = d.a + d.b; X.say(t < r.n ? 'That lights up ' + t + ', not ' + r.n + '!' : 'That lights up ' + t + '. A few too many!'); fx.boom(st, 'smoke', cx.a, 70, { n: 8 }); soon(X, 4600, function () { lit = false; }); },
          win: function () { fx.boom(st, 'firework', cx.a, 40, { colors: ['#fff59d', '#ffe082'], size: 0.9 }); X.sk.after(320, function () { fx.boom(st, 'firework', cx.b, 40, { colors: ['#b3e5fc', '#ffffff'], size: 0.8 }); }); X.say('1 ten and ' + (r.n - 10) + (r.n === 11 ? ' one' : ' ones') + ' is ' + r.n + '!'); }
        };
      }
    }
  };
  // rounds without a kind play the first game of this world; the others go to their own night
  var fork = function (name, first) { return function (G, slip) { var m = MODES[G.r.kind]; return m ? m[name](G, slip) : first(G, slip); }; };

  S.shell.add('firefly', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'dusk';
    var cfg = {
      picks: ['🌙', '⭐', '🍄', '🌸', '🍀', '🎀'], pickKey: 'nets', pickLabel: 'Put this charm on the lantern', lines: ['Pick a lantern charm!', 'Tap the sleepy firefly 3 times!'], intro: 'Pick a charm for your lantern. Then wake a firefly!',
      host: '🦉', hostLabel: 'The night owl', emoji: '✨', done: 'The whole meadow is glowing!', last: 'Last lantern. You can do it!', askSize: 4.8, cheerAt: [50, 40],
      read: function (o, name) {
        if (o.kind) { if (!MODES[o.kind]) fail('firefly', name + ' has an unknown `kind`'); var m = MODES[o.kind].read(o, name); m.kind = o.kind; return m; }
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, s = o.start || 0;
        if (!int(o.n, 1, 19) || !int(s, 0, 9) || s >= o.n) fail('firefly', name + ' needs `n` (1 to 19), more than `start`'); if (!int(o.trap, 0, 19) || o.trap === o.n || o.trap === s) fail('firefly', name + ' needs a `trap` that is a different number');
        return { n: o.n, start: s, trap: o.trap };
      },
      data: function (G) { return { n: G.r.start }; },
      say: function (G) { return G.r.start ? 'Fill the lantern. It holds ten!' : 'Swipe across the sky to catch fireflies!'; },
      ask: function (G) { return G.r.start ? 'Catch more until there are ' + G.r.n + '!' : 'Catch ' + G.r.n + ' fireflies!'; },
      action: 'Light it up!',
      win: function (G) { var r = G.r; return r.start ? 'Glowing! ' + r.start + ' and ' + (r.n - r.start) + ' more make ' + r.n + '.' : r.n > 10 ? 'Glowing! One full lantern of 10 and ' + (r.n - 10) + ' more is ' + r.n + '.' : 'Glowing! You caught ' + r.n + '.'; },
      how: function (G) { return G.r.start ? ['Some fireflies are in already.', { at: 1, say: 'Swipe the sky until there are ' + G.r.n + '.' }] : ['Swipe across the sky to catch fireflies.', { at: Math.min(10, G.r.n), say: G.r.n > 10 ? 'The lantern is full. The rest go in the jar.' : 'Stop at ' + G.r.n + '.' }]; },
      lesson: function (G) { var r = G.r; return r.n > 10 ? [(r.start ? 'There are ' + r.start + ' already. ' : '') + 'First fill the lantern. It holds ten.', { at: 10 - r.start, say: 'Ten is full! ' + (r.n - 10) + ' more go in the jar.' }] : r.start ? ['There are ' + r.start + '. Count on from ' + r.start + '.', 'Stop at ' + r.n + '.'] : ['Say one number for each firefly.', 'Stop at ' + r.n + '.']; },
      why: function (G) { var r = G.r; return r.n > 10 && r.trap < 10 ? 'The 1 in ' + r.n + ' is one full lantern of ten. Fill it first!' : 'Count them again: you need ' + r.n + '.'; },
      steps: function (G, slip) { var v = (slip ? G.r.trap : G.r.n) - G.r.start; return v > 0 ? [{ tap: 'net', times: v }] : [{ tap: 'free', times: -v }]; },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 72, 3, true), lit = false, last = -1, sign = K.readout(X, 80, 68.6, 32, 9);
        X.play({ html: '<svg viewBox="0 0 20 20">' + bug(10, 11, 3.4, true) + '</svg>', w: 30, h: 30, x: 50, y: 46, label: 'A sleepy firefly', onTap: function (n) { fx.boom(st, 'spark', 50, 48, { n: 8 + n * 6 }); } });
        var add = function (at) { if (d.n >= 19) { sound('no'); return; } last = d.n; d.n += 1; d.moved = true; lit = false; var a = at || sky(d.n + 3), b = spot(last); sound('pop'); fx.fly(st, '', a, b, { html: '<svg viewBox="0 0 20 20" style="width:100%">' + bug(10, 11, 3, true) + '</svg>', size: 13, ms: 380, high: 9 }); if (X.teach >= 1) fx.note(st, b[0], b[1] - 4, d.n, '#ffe082'); if (d.n === 10) { sound('ding'); fx.boom(st, 'ring', 31, 80, { colors: ['#ffe082'], size: 1.6 }); } };
        // a tap on a firefly catches it, and a sweep catches every one it reaches
        K.hot(X, 'net', 50, 43.5, 9.6, 9.6, 'A firefly', function () { add(F.at); });
        X.key('free', 'Let one go', 50, 40, false, 'Let one firefly go', function () { if (d.n <= r.start) { sound('no'); return; } d.n -= 1; d.moved = d.n > r.start; lit = false; last = -1; sound('tick'); fx.fly(st, '', spot(d.n), sky(d.n), { html: '<svg viewBox="0 0 20 20" style="width:100%">' + bug(10, 11, 3, true) + '</svg>', size: 13, ms: 420, high: 6 }); }, 4.4, 107);
        var F = K.flock(X, 'net', [3, 27, 94, 33], 26);
        fx.weather(st, 'fireflies', { rate: 0.5, z: 2 }); alive(X);
        return {
          begin: wake(X),
          draw: function () {
            var s = '', i, on = X.won() || lit, full = d.n >= 10, g = P.grad(['#7a5230', '#4a2f1c']);
            if (X.started()) { F.sync(23 - d.n); s += bugs(F); }
            // the lantern of ten
            if (X.step() > 0) {
              s += g.def + (on || full ? P.glow(31, 80, 34, '#ffd54f', on ? 0.85 : 0.45) : '') + D.path('M22 66q9 -7 18 0', 'none', 'stroke="#d9b36c" stroke-width="1"') + D.rect(6, 66, 50, 4, g.url, 1.6) + D.rect(7.5, 70, 47, 21, on || full ? 'rgba(255,224,130,.42)' : 'rgba(255,255,255,.2)', 1.4, 'stroke="#fff" stroke-width=".5"') + D.rect(5, 90.5, 52, 4.4, g.url, 1.8);
              for (i = 0; i < 10; i++) { var a = spot(i); s += D.circ(a[0], a[1], 3.9, 'rgba(20,14,50,.34)', 'stroke="rgba(255,255,255,.6)" stroke-width=".4" stroke-dasharray="' + (i < d.n ? 'none' : '1.2 1') + '"'); if (i < d.n) s += bug(a[0], a[1], 2, true, i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.34s"' : ''); }
              s += P.plank(31, 92.7, 26, 5.6, d.n >= 10 ? 'ten!' : 'ten', 4) + D.pic(X.pick(), 31, 61.6, 6);
              // the little jar, once ten are not enough
              if (!r.start) { s += P.jar(80, 94.6, 32, 17.4, 0, '#fff', '#8d6e4a'); for (i = 10; i < Math.min(20, d.n); i++) { var b = spot(i); s += bug(b[0], b[1], 1.5, true, i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.34s"' : ''); }
                s += P.plank(80, 93.4, 17, 5, 'ones', 3.8); if (full && d.n === 10 && !X.won()) s += '<g class="k-glow">' + D.arrow(58.5, 80, 66, 84, '#ffe082', 1.5) + '</g>'; }
            }
            V.set(s);
            if (X.teach >= 2 || X.help || X.won()) { sign.sprite.show(); sign.set(d.n > 10 ? '10 + ' + (d.n - 10) + ' = ' + d.n : String(d.n), '', 4.6); } else sign.sprite.hide(); if (!X.started()) sign.sprite.hide();
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.n ? [50, 48] : d.n > r.n ? [58, 112] : null : null; },
          miss: function () { lit = true; X.say(d.n < r.n ? 'Hmm, still dark! It needs more.' : 'Too bright! There are too many.'); fx.boom(st, 'smoke', 31, 66, { n: 10 }); X.later(3800, function () { lit = false; X.say(X.askFor()); }); },
          win: function () { st.sprites.free.hide(); fx.punch(st, 31, 80, 1.1); for (var i = 0; i < 4; i++) (function (k) { X.sk.after(160 + k * 240, function () { fx.boom(st, 'firework', 18 + k * 21, 36 + (k % 2) * 12, { colors: ['#fff59d', '#ffe082', '#ffffff'], size: 0.9 }); }); })(i); X.say('The lantern lights the whole meadow!'); if (X.index === X.total - 1) fx.finale(X, ['#fff59d', '#ffab91', '#b39ddb']); }
        };
      }
    };
    ['data', 'say', 'ask', 'win', 'why', 'steps', 'lesson', 'how'].forEach(function (k) { cfg[k] = fork(k, cfg[k]); });
    cfg.action = function (G) { return G.r.kind ? MODES[G.r.kind].action(G) : 'Light it up!'; };
    var check = cfg.check, trap = cfg.trap, scene = cfg.scene;
    cfg.check = function (r, d) { return r.kind ? MODES[r.kind].check(r, d) : check(r, d); }; cfg.trap = function (r, d) { return r.kind ? MODES[r.kind].trap(r, d) : trap(r, d); };
    cfg.ready = function (r, d) { var m = MODES[r.kind]; return m && m.ready ? m.ready(r, d) : !!d.moved; };
    cfg.scene = function (X) {
      if (!X.r.kind) return scene(X);
      var st = X.stage, V = K.view(X, 0, 26, 100, 90, 3, true), h, draw, win;
      X.play({ html: '<svg viewBox="0 0 20 20">' + bug(10, 11, 3.4, true) + '</svg>', w: 34, h: 34, x: 50, y: 62, label: 'A sleepy firefly', onTap: function (n) { fx.boom(st, 'spark', 50, 64, { n: 8 + n * 6 }); } });
      h = MODES[X.r.kind].scene(X); alive(X); fx.weather(st, 'fireflies', { rate: 0.4, z: 2 }); draw = h.draw; win = h.win;
      h.begin = wake(X); h.draw = function () { V.set(X.started() ? draw() : X.step() ? '' : swarm(16, [3, 28, 94, 66])); };
      h.win = function () { ['free', 'ten', 'one'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); win(); if (X.index === X.total - 1) X.sk.after(700, function () { fx.finale(X, ['#fff59d', '#ffab91', '#b39ddb']); }); };
      return h;
    };
    return K.build('firefly', spec, cfg);
  });
})();
