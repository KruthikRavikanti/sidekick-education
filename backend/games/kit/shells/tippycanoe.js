/* Sidekick game shell: tippycanoe. Tippy Canoe, a river full of otters who love to get wet. It sits on core.js, look.js, pieces.js.
   A canoe tips over as soon as it is MORE than half full, no matter how many seats it has. Two jobs:
     seats: 12                        seat just enough otters to tip it, not one more: 7 of 12. Exactly half only wobbles.
                                      trap: 6, one more than 5, for a child who thinks half is always 5 (all the seats when there are fewer than 6)
     canoes: [[5, 12], [4, 7], [7, 16]]   three or four canoes with otters in them already. Give an umbrella to the cat beside every canoe that will tip.
                                      trap: an umbrella wherever there are more than 5 otters (made by itself)
   Limits: seats 3 to 18, not 10 or 11 (there the slip would be right). canoes: three or four pairs [otters, seats], seats 3 to 16; at least one tips.
   In the last round it must be four canoes and two or more that tip, or luck wins it.
   Round keys: one of the two above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), charms (six emoji for the bow), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2c3547';
  var CAPS = ['#ff5d73', '#ffd23f', '#4d9de0', '#b388eb', '#ff9f43', '#3bceac'], PAINT = [['#e4573d', '#ffcf5c'], ['#2f9e8f', '#ffe9b0'], ['#7a5bd0', '#ffc2dd'], ['#e08a1e', '#fff1c9'], ['#3578c9', '#ffd76a']];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var need = function (n) { return Math.floor(n / 2) + 1; }, half = function (n) { return n % 2 ? (n === 1 ? 'a half' : (n - 1) / 2 + ' and a half') : String(n / 2); };

  // an otter from the chest up, about 10 wide and 12 tall, standing on (x, y). mood: happy, yay, bored, grump, wow. cap: a swim cap in that color. bath: a flowery shower cap
  var otter = function (x, y, s, mood, o) {
    o = o || {}; var g = P.grad(['#b98258', '#8f5d3a', '#6d432a'], 'ball'), c = '#7a4d30', m = mood || 'happy', b = g.def;
    var eye = function (k) { return m === 'yay' ? '<path d="M' + (k * 2 - 0.900) + ' -7.400q.900 -1.300 1.800 0" fill="none" stroke="' + INK + '" stroke-width=".600" stroke-linecap="round"/>' : D.oval(k * 2, -7.600, m === 'wow' ? 1.100 : 0.750, m === 'wow' ? 1.300 : 0.950, INK) + D.circ(k * 2 + 0.250, -8, 0.300, '#ffffff') + (m === 'bored' ? D.rect(k * 2 - 1.100, -8.900, 2.200, 1.150, '#8f5d3a') + D.line(k * 2 - 1, -7.700, k * 2 + 1, -7.700, INK, 0.300) : m === 'grump' ? D.line(k * 2.900, -9.600, k * 1.100, -8.700, INK, 0.600) : ''); };
    b += D.path('M-4.200 0q-.300 -4.400 4.200 -4.400t4.200 4.400z', g.url) + D.oval(0, -1.800, 2.200, 1.700, '#e9cfae') + (o.arms ? D.line(-3.400, -2.600, -5.600, -6.400, c, 1.700) + D.line(3.400, -2.600, 5.600, -6.400, c, 1.700) : '');
    b += D.circ(-3.700, -10, 1.200, c) + D.circ(3.700, -10, 1.200, c) + D.oval(0, -7.300, 4.700, 4.300, g.url) + D.oval(0, -5.500, 2.900, 2, '#f1dcc0') + eye(-1) + eye(1) + D.oval(0, -6.500, 1, 0.700, '#3a2418');
    b += m === 'yay' || m === 'wow' ? D.path('M-1.300 -5.300q1.300 .500 2.600 0 -.200 1.700 -1.300 1.700t-1.300 -1.700z', '#7a2f35') : m === 'bored' ? D.line(-1, -4.800, 1, -4.800, INK, 0.400) : m === 'grump' ? '<path d="M-1.200 -4.400q1.200 -1.100 2.400 0" fill="none" stroke="' + INK + '" stroke-width=".450" stroke-linecap="round"/>' : '<path d="M-1.200 -5.300q1.200 1.300 2.400 0" fill="none" stroke="' + INK + '" stroke-width=".450" stroke-linecap="round"/>';
    b += D.path('M-2.900 -5.400l-2.700 -.500M-2.900 -4.900l-2.600 .500M2.900 -5.400l2.700 -.500M2.900 -4.900l2.600 .500', 'none', 'stroke="#fff4e2" stroke-width=".250" opacity=".900"');
    if (o.bath) b += D.path('M-4.900 -8.700q-.300 -5.300 4.900 -5.300t4.900 5.300q-4.900 -1.700 -9.800 0z', '#ffd9ec') + [[-2.600, -10.800], [0.300, -12.400], [2.800, -10.600]].map(function (q) { return D.circ(q[0], q[1], 0.800, '#ff7fb4') + D.circ(q[0], q[1], 0.300, '#fff3b0'); }).join('') + D.path('M-5 -8.600q5 -1.900 10 0', 'none', 'stroke="#ff9ac6" stroke-width="1" stroke-linecap="round"');
    else if (o.cap) b += D.path('M-4.500 -9q0 -4.300 4.500 -4.300t4.500 4.300q-4.500 -1.500 -9 0z', o.cap) + D.path('M-1.200 -13q1.200 -.300 2.400 0l1 3.200q-2.200 -.500 -4.400 0z', '#ffffff', 'opacity=".550"');
    return P.at(x, y, s || 1, b);
  };
  K.look('tippycanoe', { world: 'sky|none|0||wood|2', host: '🦦', fx: 'splash', face: function (m) { return otter(50, 104, 7.4, m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'happy', { cap: '#ff5d73' }); }, art: function (p) {
    var T = p.T, y = p.top + 47, g = P.grad(['#58c4f0', '#b8ecfa', '#f3fbe6']), w = P.grad(['#4fd0cf', '#1f9fc0', '#14709f']), s = g.def + w.def + D.rect(0, 0, 100, T, g.url), i, x;
    s += P.sun(84, p.top - 7, 5) + P.cloud(20, p.top - 9, 1) + P.cloud(58, p.top - 14, 0.7) + P.cloud(44, p.top + 8, 0.8, '#ffffff', 'opacity=".700"');
    s += D.path('M0 ' + y + 'V' + (y - 16) + 'Q16 ' + (y - 27) + ' 34 ' + (y - 15) + 'T68 ' + (y - 18) + 'T100 ' + (y - 22) + 'V' + y + 'z', '#9bd8a6') + D.path('M0 ' + y + 'V' + (y - 8) + 'Q22 ' + (y - 16) + ' 46 ' + (y - 8) + 'T100 ' + (y - 10) + 'V' + y + 'z', '#6cc07a');
    for (i = 0; i < 9; i++) { x = [3, 12, 21, 31, 43, 58, 70, 83, 95][i]; s += i % 3 === 1 ? P.tree(x, y - 1, 0.95, '#5fb858') : P.pine(x, y - (i % 2) * 1.5, 1.05 + (i % 4) * 0.12, i % 2 ? '#2f9673' : '#3aa57d'); }
    s += D.rect(0, y - 1.5, 100, 3, '#e9cf94') + D.rect(0, y, 100, T - y, w.url) + D.path('M0 ' + y + 'q12 1.600 25 0t25 0 25 0 25 0', 'none', 'stroke="#ffffff" stroke-width=".900" opacity=".800"');
    for (i = 0; i < 26; i++) { x = p.rnd() * 96; var z = y + 4 + p.rnd() * (T - y - 6), q = 3 + p.rnd() * 6; s += '<path d="M' + x.toFixed(1) + ' ' + z.toFixed(1) + 'q' + (q / 4).toFixed(1) + ' -1 ' + (q / 2).toFixed(1) + ' 0t' + (q / 2).toFixed(1) + ' 0" fill="none" stroke="#c9fbf6" stroke-width=".500" stroke-linecap="round" opacity="' + (0.25 + p.rnd() * 0.4).toFixed(2) + '"/>'; }
    [[8, T - 7], [91, T - 5], [95, T - 26]].forEach(function (v, k) { s += D.oval(v[0], v[1], 5, 1.700, '#3fae6b') + D.oval(v[0] - 0.6, v[1] - 0.3, 4.200, 1.200, '#63cc84') + (k ? '' : P.flower(v[0], v[1], 0.5, '#ff9ac6')); });
    return s;
  } });

  // the canoe from the side: n equal seats from x to x + L. y is its rim. Returns the hull alone. o: paint, mark (the half mark), charm, up (upside down)
  var canoe = function (x, y, L, h, n, o) {
    var c = o.paint, g = P.grad([P.light(c[0], 0.22), c[0], P.dark(c[0], 0.25)]), s = g.def, i, w = L / n, e = h * 0.95, sh = 'M' + (x - e) + ' ' + (y - h * 0.62) + 'q' + e * 0.35 + ' ' + h * 0.62 + ' ' + e + ' ' + h * 0.62 + 'H' + (x + L) + 'q' + e * 0.65 + ' 0 ' + e + ' ' + -h * 0.62 + 'q' + h * 0.15 + ' ' + h * 1.3 + ' ' + -h * 0.9 + ' ' + h * 1.6 + 'H' + (x - e + h * 0.9) + 'q' + -h * 1.05 + ' ' + -h * 0.3 + ' ' + -h * 0.9 + ' ' + -h * 1.6 + 'z';
    s += D.path(sh, g.url, 'stroke="' + P.dark(c[0], 0.4) + '" stroke-width=".500"');
    for (i = 0; i < n; i++) s += D.rect(x + i * w + w * 0.08, y + h * 0.16, w * 0.84, h * 0.5, i % 2 ? P.light(c[1], 0.25) : c[1], Math.min(1.4, w * 0.2)); for (i = 0; i <= n; i++) s += D.line(x + i * w, y + 0.3, x + i * w, y + h * 0.72, P.dark(c[0], 0.35), 0.45);
    s += D.line(x - e * 0.55, y, x + L + e * 0.55, y, P.light(c[1], 0.4), 1.1);
    if (o.charm) s += D.pic(o.charm, x + L + e * 0.72, y - h * 0.95, h * 0.72);
    if (o.mark) s += D.line(x + L / 2, y - o.mark, x + L / 2, y + h * 0.95, '#ffffff', 1.3) + D.line(x + L / 2, y - o.mark, x + L / 2, y + h * 0.95, '#d6284b', 0.7) + D.rect(x + L / 2 - 5.2, y - o.mark - 5.4, 10.4, 5.6, '#d6284b', 1.4) + K.txt(x + L / 2, y - o.mark - 1.3, 'half', 4, '#ffffff');
    return s;
  };
  // an open umbrella, 16 wide, its handle under it. x, y is the middle of the stick
  var brolly = function (x, y, s) { return P.at(x, y, s, D.path('M0 -7v13q0 2 -1.700 2t-1.700 -1.600', 'none', 'stroke="#7d5028" stroke-width="1"') + D.path('M-8 0q0 -8.500 8 -8.500t8 8.500q-1.300 -1.700 -2.700 0 -1.300 -1.700 -2.700 0 -1.300 -1.700 -2.600 0 -1.300 -1.700 -2.600 0 -1.300 -1.700 -2.700 0 -1.300 -1.700 -2.700 0z', '#ff4f6d', 'stroke="#c22c4b" stroke-width=".400"') + D.path('M-2.600 0q0 -5 2.600 -8.500 2.600 3.500 2.600 8.500 -1.300 -1.700 -2.600 0 -1.300 -1.700 -2.600 0z', '#ffffff') + D.circ(0, -8.900, 0.700, '#c22c4b')); };
  var drops = function (x, y, n, r) { var s = '', i; for (i = 0; i < n; i++) s += D.path('M' + (x + Math.cos(i * 2.4) * r) + ' ' + (y - Math.abs(Math.sin(i * 1.7)) * r) + 'q-1 1.800 0 2.300t0 -2.300z', '#d7f7ff', 'stroke="#5fc4e6" stroke-width=".300"'); return s; };
  var wave = function (y, o) { return D.path('M0 ' + y + 'q6.250 -1.500 12.500 0t12.500 0 12.500 0 12.500 0 12.500 0 12.500 0 12.500 0 12.500 0v5q-6 1 -12 0t-12 0 -12 0 -12 0 -12 0 -12 0 -14 0 -14 0z', '#3fc0cc', 'opacity="' + (o || 0.75) + '"') + D.path('M0 ' + y + 'q6.250 -1.500 12.500 0t12.500 0 12.500 0 12.500 0 12.500 0 12.500 0 12.500 0 12.500 0', 'none', 'stroke="#ffffff" stroke-width=".700" opacity=".900"'); };
  // the parade: one more friend floats by at the bottom after every round
  var parade = function (X) { var n = X.index + (X.won() ? 1 : 0), s = '', i; for (i = 0; i < n; i++) s += '<g ' + (fx.calm ? '' : 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"') + '>' + D.oval(15 + i * 13, 122.400, 4, 0.800, 'rgba(255,255,255,.450)') + D.pic(X.pick(), 15 + i * 13, 120, 5.600) + '</g>'; return s; };
  var soon = function (X, ms, fn) { X.later(ms || 5200, function () { if (fn) fn(); X.say(X.askFor()); }); };
  var list = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }, fr = function (q) { return '{' + q[0] + '/' + q[1] + '}'; };

  var JOBS = {
    /* -------------------------------------------------------------- just enough to tip it */
    tip: {
      read: function (o, no) { var n = o.seats, a = need(n), t = o.trap || Math.min(n, 6); if (!int(n, 3, 18) || t === a || !int(t, 1, n)) no('needs `seats` from 3 to 18, not 10 or 11, and a `trap` that is not ' + a); return { kind: 'tip', n: n, ans: a, trap: t }; },
      data: function () { return { k: 0 }; },
      say: function () { return 'A canoe tips when it is MORE than half full. Slide otters into the seats!'; },
      ask: function (r) { return r.n + ' seats. Tip it with as few otters as you can!'; },
      action: 'Push it in!',
      win: function (r) { return 'Half of ' + r.n + ' is ' + half(r.n) + '. So {' + r.ans + '/' + r.n + '} is just more than {1/2}.'; },
      why: function (r) { return 'Half is not always 5. Half of ' + r.n + ' seats is ' + half(r.n) + '.'; },
      how: function (r) { return ['This canoe has ' + r.n + ' seats. Half of ' + r.n + ' is ' + half(r.n) + '.', { at: r.ans - 1, say: 'Just past the half mark, and over she goes!' }]; },
      lesson: function (r) { return ['Count the seats first: ' + r.n + '. Half of ' + r.n + ' is ' + half(r.n) + '.', { at: r.ans - 1, say: r.n % 2 ? r.ans - 1 + ' otters are not quite half.' : r.ans - 1 + ' otters are exactly half. She only wobbles.' }, { at: r.ans, say: 'One more makes {' + r.ans + '/' + r.n + '}, more than half. Splash!' }]; },
      steps: function (r, slip) { return [{ tap: 'add', times: slip ? r.trap : r.ans }]; },
      check: function (r, d) { return d.k === r.ans; }, trap: function (r, d) { return d.k === r.trap; }, ready: function (r, d) { return d.k > 0; },
      tell: function (r, d) { return d.k === r.trap ? null : d.k * 2 === r.n ? '{' + d.k + '/' + r.n + '} is exactly half. It must be MORE than half.' : d.k < r.ans ? '{' + d.k + '/' + r.n + '} is less than half. Half of ' + r.n + ' is ' + half(r.n) + '.' : 'It tipped, but ' + (d.k - r.ans) + (d.k - r.ans === 1 ? ' otter' : ' otters') + ' too many. Half of ' + r.n + ' is ' + half(r.n) + '.'; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, n = r.n, L = 78, x0 = 9.5, w = L / n, h = 9, RY = 57, size = Math.min(1.15, w / 8.2), at = function (i) { return x0 + (i + 0.5) * w; }, phase = '', fresh = -1, paint = PAINT[X.index % 5], wobble = [4, 7, 2, 6, 3, 5];
        var set = function (k) { if (k > d.k) { fresh = k - 1; sound('pop'); fx.boom(st, 'splash', at(k - 1), RY, { n: 6, size: 0.6 }); } else { fresh = -1; sound('tick'); } d.k = k; d.moved = k > 0; phase = ''; if (X.teach >= 1 || X.help) fx.note(st, at(Math.max(0, k - 1)), RY - 16, k, '#ffffff'); };
        X.key('less', '−', 28, 26, false, 'One otter out', function () { if (!d.k) { sound('no'); return; } set(d.k - 1); }, 6.500, 110);
        X.key('add', '+', 72, 26, true, 'One otter in', function () { if (d.k >= n) { sound('no'); X.say('Every seat is taken!'); return; } set(d.k + 1); }, 6.500, 110);
        K.touch(st, { x: 1, y: RY - 17, w: 98, h: 30, z: 9, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return phase ? null : [Math.min(94, x0 + d.k * w), RY + 15]; }, value: function () { return d.k; }, want: function (x) { return Math.max(0, Math.min(n, Math.ceil((x - x0) / w - 0.15))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, k = d.k, done = X.won(), out = done || phase, tipped = done || phase === 'over', show = X.demo || X.help || done, calm = fx.calm, WY = 83;
            // the pier
            var pl = P.grad(['#d9a566', '#a9713c']); s += pl.def; for (i = 0; i < 5; i++) s += D.rect(8 + i * 20, 70, 3, 16, '#7d5028', 0.8); for (i = 0; i < 10; i++) s += D.rect(i * 10 + 0.2, 67, 9.6, 4.600, pl.url, 0.7); s += D.rect(0, 71.4, 100, 1.4, '#7d5028');
            if (!out) {
              s += D.oval(50, 67.4, 40, 1.2, 'rgba(60,30,10,.3)');
              for (i = 0; i < n; i++) if (i >= k) s += D.circ(at(i), RY - size * 5, size * 3, 'rgba(255,255,255,.35)', 'stroke="#ffffff" stroke-width=".450" stroke-dasharray="1.300 1"');
              for (i = 0; i < k; i++) { var a = otter(at(i), RY + 2, size, i % 3 ? 'happy' : 'yay', { cap: CAPS[i % 6] }); s += i === fresh && !calm ? '<g class="k-fall">' + a + '</g>' : a; }
              s += canoe(x0, RY, L, h, n, { paint: paint, charm: X.pick(), mark: show ? 14 : 0 });
              // the next ones in line float about
              for (i = 0; i < Math.min(5, n - k); i++) s += '<g ' + (calm ? '' : 'class="k-bob" style="animation-delay:-' + i * 0.35 + 's"') + '>' + otter(13 + i * 18.5, 94.5 + (i % 2) * 2, 0.95, 'happy', { cap: CAPS[(k + i) % 6] }) + '</g>'; s += wave(94, 0.7);
            } else if (!tipped) {
              // it floats: the more otters, the lower. Exactly half brings the rim right to the water
              var deep = Math.min(1, k * 2 / n), y = WY - 1 - (1 - deep) * 7; s += '<g class="' + (calm ? '' : k * 2 === n ? 'k-shake' : 'k-bob') + '" style="animation-iteration-count:' + (k * 2 === n ? 3 : 'infinite') + '">'; for (i = 0; i < k; i++) s += otter(at(i), y + 2, size, 'bored', { cap: CAPS[i % 6] }); s += canoe(x0, y, L, h, n, { paint: paint, charm: X.pick(), mark: 13 }) + '</g>' + wave(WY, 0.85) + K.txt(50, 95.500, k * 2 === n ? 'exactly half. Not a drop!' : 'not half full. Still dry!', 4.6, '#ffffff');
            } else {
              // over it goes: hull up, otters everywhere. The ones who came along for nothing wear their shower caps
              s += '<g class="' + (calm ? '' : 'k-bob') + '">' + '<g transform="rotate(180 50 ' + (WY - 5) + ')">' + canoe(x0 + 10, WY - 5, L - 20, h * 0.9, n, { paint: paint }) + '</g></g>' + wave(WY - 2, 0.85);
              for (i = 0; i < k; i++) { var extra = i >= r.ans, per = Math.min(9, k), row = Math.floor(i / per), ox = 7 + (i % per + 0.5) * 86 / per, oy = 92 + row * 9 + wobble[i % 6] * 0.3; s += '<g ' + (calm ? '' : 'class="k-bob" style="animation-delay:-' + (i * 0.23).toFixed(2) + 's"') + '>' + drops(ox, oy - 11, 3, 5) + otter(ox, oy, 0.92, extra ? 'grump' : 'yay', extra ? { bath: true } : { cap: CAPS[i % 6], arms: true }) + '</g>'; } s += wave(k > 9 ? 101 : 92.5, 0.6);
            }
            // how full it is, as a fraction
            s += D.rect(3, 26.5, 20, 14.5, '#ffffff', 2.6, 'stroke="#ffb347" stroke-width=".700"') + D.frac(13, 33.100, k, n, 6.400, INK); if (out && !done || done) s += D.rect(25, 29, 33, 9.5, tipped ? '#ffe27a' : '#ffffff', 2.4) + K.txt(41.5, 35.4, k * 2 === n ? 'exactly half' : k * 2 > n ? 'more than half' : 'less than half', 4, INK);
            V.set(s + parade(X));
          },
          point: function () { if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? [77, 116] : null; return d.k < r.ans ? [77, 116] : d.k > r.ans ? [33, 116] : null; },
          miss: function () { var k = d.k, v = k - r.ans; phase = v > 0 ? 'over' : 'dry'; fresh = -1; if (v > 0) { fx.boom(st, 'splash', 50, 82, { n: 50, size: 1.4 }); X.say('Splash! But ' + (v === 1 ? 'one of them' : v + ' of them') + ' did not want a bath.'); } else { fx.boom(st, 'splash', 50, 84, { n: 8, size: 0.7 }); X.say(k * 2 === r.n ? 'Wobble, wobble... nothing. So close!' : 'Dry otters. Bored otters.'); } soon(X, 5600, function () { phase = ''; }); },
          win: function () { ['less', 'add'].forEach(function (id) { st.sprites[id].hide(); }); [0, 220, 440].forEach(function (ms, i) { X.sk.after(ms + 10, function () { fx.boom(st, 'splash', [50, 26, 74][i], 82, { n: 46, size: 1.5 }); }); }); fx.shake(st, 0.9); X.say(['SPLASH! Again, again!', 'Over she goes! The otters clap.', 'Splash! Your sock is wet now.', 'The biggest splash of the day!', 'The whole river is wet. Wait.'][X.index % 5]); if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, ['#ffd23f', '#ff5d73', '#ffffff']); }); }
        };
      }
    },
    /* -------------------------------------------------------------- which ones will tip? */
    watch: {
      read: function (o, no, last) { var q = o.canoes, a = [], t = []; if (!Array.isArray(q) || q.length < 3 || q.length > 4) no('needs `canoes`: three or four pairs [otters, seats]'); q.forEach(function (v, i) { if (!int(v[1], 3, 16) || !int(v[0], 1, v[1])) no('has a canoe that is not [otters, seats], seats 3 to 16'); if (v[0] * 2 > v[1]) a.push(i); if (v[0] > 5) t.push(i); }); if (!a.length || !t.length || a.join() === t.join()) no('needs a canoe that tips, and one with more than 5 otters that does not'); if (last && (q.length < 4 || a.length < 2)) no('needs four canoes here, and two or three of them tip, or luck wins it'); return { kind: 'watch', q: q, ans: a, trap: t }; },
      data: function () { return { up: [] }; },
      say: function () { return 'A canoe tips when it is MORE than half full. Cats need umbrellas!'; },
      ask: function () { return 'Which canoes will tip? Give those cats an umbrella!'; },
      action: 'Push them in!',
      win: function (r) { var no = r.q.filter(function (v, i) { return r.ans.indexOf(i) < 0; }), yes = r.ans.map(function (i) { return r.q[i]; }); return list(yes.map(fr)) + (yes.length === 1 ? ' is' : ' are') + ' more than half.' + (no.length ? ' ' + list(no.map(fr)) + (no.length === 1 ? ' is' : ' are') + ' not.' : ''); },
      why: function (r) { var z = r.q[r.trap.filter(function (i) { return r.ans.indexOf(i) < 0; })[0] || r.trap[0]], v = r.q[r.ans[0]]; return 'Half is not always 5. Half of ' + z[1] + ' is ' + half(z[1]) + '. Half of ' + v[1] + ' is ' + half(v[1]) + '.'; },
      how: function (r) { return ['Find half of the seats in each canoe.', 'More otters than that? The cat needs an umbrella!']; },
      lesson: function (r) { var v = r.q[r.ans[0]], z = r.q[r.trap[0]]; return ['Half of ' + v[1] + ' seats is ' + half(v[1]) + '. ' + v[0] + ' otters are more, so it tips.', { at: 1, say: 'Half of ' + z[1] + ' is ' + half(z[1]) + '. ' + z[0] + (z[0] * 2 === z[1] ? ' is exactly half. It stays up.' : z[0] * 2 > z[1] ? ' is more. It tips too.' : ' is less. It stays up.') }]; },
      steps: function (r, slip) { return (slip ? r.trap : r.ans).map(function (i) { return { tap: 'u' + i }; }); },
      check: function (r, d) { return d.up.slice().sort().join() === r.ans.join(); }, trap: function (r, d) { return d.up.slice().sort().join() === r.trap.join(); }, ready: function (r, d) { return d.up.length > 0; },
      tell: function (r, d) { if (JOBS.watch.trap(r, d)) return null; var i = r.q.map(function (v, j) { return j; }).filter(function (j) { return (d.up.indexOf(j) >= 0) !== (r.ans.indexOf(j) >= 0); })[0], v = r.q[i]; return v ? 'Look at ' + fr(v) + '. Half of ' + v[1] + ' is ' + half(v[1]) + ', and there are ' + v[0] + ' otters.' : null; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, L = 53, x0 = 19, many = r.q.length > 3, Y = many ? [40.5, 59, 77.5, 96] : [44, 68, 92], h = 7, go = false, i;
        var flip = function (i) { var k = d.up.indexOf(i); if (k < 0) { d.up.push(i); sound('pop'); fx.boom(st, 'star', 87, Y[i] - 8, { n: 8 }); } else { d.up.splice(k, 1); sound('tick'); } d.moved = d.up.length > 0; go = false; };
        for (i = 0; i < Y.length; i++) (function (i) { K.hot(X, 'u' + i, 87.5, Y[i] - 4, 22, many ? 18 : 21, 'The cat beside canoe ' + (i + 1), function () { flip(i); }); })(i);
        var dn = null, slid = false, um = X.g(st.sprite({ id: 'umbrella', html: '<svg viewBox="-8 -9 16 17" style="width:100%;height:100%;overflow:visible">' + brolly(0, 0, 1) + '</svg>', w: 16, h: 17, x: 87.5, y: 112, z: 14, drag: true, kind: 'umbrella', label: 'An umbrella', tap: function () { if (st.picked) st._pick(null); if (!slid && !X.won()) X.say('Carry it to a cat, or tap the cat!'); } })); um.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); um.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
        for (i = 0; i < Y.length; i++) (function (i) { st.zone({ id: 'c' + i, x: 76, y: Y[i] - (many ? 13 : 15), w: 24, h: many ? 18 : 21, look: 'ghost', layout: 'free', showLabel: false, z: 4, label: 'Cat ' + (i + 1), accepts: 'umbrella', onDrop: function (s) { s.home(); if (!X.won() && X.started() && d.up.indexOf(i) < 0) flip(i); X.draw(); } }); })(i);
        return {
          draw: function () {
            var s = P.water(0, 30, 100, 95, '#2ba7c4'), calm = fx.calm, done = X.won(), out = go || done, show = X.demo || X.help || out;
            r.q.forEach(function (v, i) {
              var k = v[0], n = v[1], w = L / n, y = Y[i], size = Math.min(many ? 0.84 : 0.92, w / 8), tip = k * 2 > n, um1 = d.up.indexOf(i) >= 0, j, wet = out && tip && !um1, pc = PAINT[(i * 2 + 1) % 5];
              s += D.rect(0.8, y - 13.500, 10.5, 15, '#ffffff', 2, 'stroke="#ffb347" stroke-width=".600"') + D.frac(6.05, y - 6.700, k, n, 5, INK);
              if (out && tip) { s += '<g ' + (calm ? '' : 'class="k-bob"') + '><g transform="rotate(180 ' + (x0 + L / 2) + ' ' + (y - 3) + ')">' + canoe(x0 + 6, y - 3, L - 12, h * 0.9, n, { paint: pc }) + '</g></g>'; for (j = 0; j < k; j++) s += otter(x0 + 2 + (j + 0.5) * (L - 4) / k, y + 5 + (j % 2) * 1.500, Math.min(0.8, 50 / k / 9), 'yay', { cap: CAPS[j % 6], arms: true }); s += drops(82, y - 8, 5, 6); }
              else { for (j = 0; j < n; j++) s += j < k ? otter(x0 + (j + 0.5) * w, y + 1.600, size, out ? 'bored' : 'happy', { cap: CAPS[j % 6] }) : D.circ(x0 + (j + 0.5) * w, y - size * 4.600, size * 2.700, 'rgba(255,255,255,.250)', 'stroke="#ffffff" stroke-width=".350" stroke-dasharray="1 .900"'); s += canoe(x0, y, L, h, n, { paint: pc, mark: show ? 9.500 : 0 }); }
              s += '<path d="M12 ' + (y + 7) + 'q8 -1.400 16 0t16 0 16 0 16 0" fill="none" stroke="#e6fffb" stroke-width=".800" opacity=".800"/>';
              // the cat on her little raft
              s += D.rect(78, y + 2.600, 20, 3.400, '#b77b42', 1) + D.rect(78, y + 2.600, 20, 1, '#dba36a', 0.5) + '<g class="' + (wet && !calm ? 'k-shake' : '') + '">' + D.pic(wet ? '🙀' : '🐈', um1 ? 89.500 : 88, y - 2.200, wet ? 10 : 11) + '</g>' + (um1 ? '<g class="' + (calm ? '' : 'k-pop') + '">' + brolly(86.500, y - 8.500, 1.050) + '</g>' : '') + (wet ? drops(88, y - 5, 8, 7) : '') + (out && um1 && !tip ? K.txt(93, y - 9, '?', 7, '#ffffff') : '');
            });
            if (!out) s += K.txt(42, 113.500, 'Bring umbrellas', 4.800, '#ffffff') + D.arrow(62, 112, 76, 112, '#ffffff', 1);
            V.set(s + parade(X));
          },
          point: function () { if (!X.help && !X.demo) return X.teach >= 1 && !d.moved ? [90, 114] : null; var i; for (i = 0; i < Y.length; i++) if ((d.up.indexOf(i) >= 0) !== (r.ans.indexOf(i) >= 0)) return [90, Y[i] + 1]; return null; },
          miss: function () { var wet = r.ans.filter(function (i) { return d.up.indexOf(i) < 0; }); go = true; r.ans.forEach(function (i) { fx.boom(st, 'splash', 44, Y[i], { n: 26, size: 1.1 }); }); X.say(wet.length ? 'Eek! ' + (wet.length === 1 ? 'A cat' : wet.length + ' cats') + ' got soaked.' : 'An umbrella in the sunshine? Silly cat.'); soon(X, 6000, function () { go = false; }); },
          win: function () { if (st.sprites.umbrella) st.sprites.umbrella.hide(); r.ans.forEach(function (i, k) { X.sk.after(60 + k * 260, function () { fx.boom(st, 'splash', 44, Y[i], { n: 40, size: 1.4 }); }); }); X.say('Splash! And every cat is dry.'); if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, ['#ffd23f', '#ff5d73', '#ffffff']); }); }
        };
      }
    }
  };

  S.shell.add('tippycanoe', function (spec) {
    var J = function (G) { return JOBS[G.r.kind]; }, via = function (k) { return function (G) { var v = J(G)[k]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('tippycanoe', spec, {
      picks: ['🦆', '🐸', '🐢', '⭐', '🍓', '🎈'], pickKey: 'charms', pickLabel: 'This rides on the bow', lines: ['Who rides on the bow?', 'Rock the boat 3 times!'], intro: 'Pick who rides on the bow. Then rock the boat!', host: '🦦', hostLabel: 'Captain Otto', emoji: '🛶', done: 'What a wet day!', last: 'Last canoe. You can do it!', askSize: 4.3, cheerAt: [50, 48],
      read: function (o, name) { return JOBS[o.canoes ? 'watch' : 'tip'].read(o, function (m) { fail('tippycanoe', name + ' ' + m); }, /last/.test(name)); },
      data: function (G) { return J(G).data(G.r); }, say: via('say'), ask: via('ask'), action: via('action'), win: via('win'), why: via('why'), how: via('how'), lesson: via('lesson'),
      tell: function (G, d) { return J(G).tell(G.r, d); }, steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.kind].check(r, d); }, trap: function (r, d) { return JOBS[r.kind].trap(r, d); }, ready: function (r, d) { return JOBS[r.kind].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 100, 3, true), n = 0, boat = function () { var a = [0, -10, 13, 180][n]; return '<svg viewBox="-30 -22 60 40" style="pointer-events:none;width:100%;height:100%;overflow:visible"><g transform="rotate(' + a + ' 0 2)">' + (n < 3 ? otter(-8, 2, 1.3, n ? 'wow' : 'happy', { cap: CAPS[0] }) + otter(8, 2, 1.3, n ? 'yay' : 'happy', { cap: CAPS[2] }) : '') + canoe(-18, 0, 36, 9, 3, { paint: PAINT[0] }) + '</g>' + (n === 3 ? otter(-13, 14, 1.200, 'yay', { cap: CAPS[0], arms: true }) + otter(13, 14, 1.200, 'yay', { cap: CAPS[2], arms: true }) : '') + '</svg>'; };
        X.play({ html: boat(), w: 78, h: 52, x: 50, y: 72, label: 'A canoe', hand: [62, 80], onTap: function (k, sp) { n = k; sp.set({ html: boat(), w: 78, h: 52 }); fx.boom(st, 'splash', 50, 82, { n: 14 + k * 14, size: 0.8 + k * 0.25 }); } });
        var H = JOBS[X.r.kind].scene(X, V), draw = H.draw; H.draw = function () { if (X.started()) draw(); else V.set(X.step() === 0 ? P.at(48, 78, 1.350, otter(-8, 2, 1.3, 'happy', { cap: CAPS[0] }) + otter(8, 2, 1.3, 'happy', { cap: CAPS[2] }) + canoe(-18, 0, 36, 9, 3, { paint: PAINT[0], charm: X.pick() })) : ''); }; H.begin = function () { X.draw(); }; return H;
      }
    });
  });
})();
