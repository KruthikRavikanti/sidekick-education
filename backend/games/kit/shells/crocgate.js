/* Sidekick game shell: crocgate. Croc Canal. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Pickle is a baby croc without teeth. Her two jaws ARE the sign: the wide side opens to the bigger number, two level lips mean the same.
   The child pulls the mouth open with a finger. Then she chomps where it opens: the big pile, or air. A pelican takes what she turns her back on.
     kind: 'jaw', a: 47, b: 74            pull her mouth toward the bigger pile, or lay it flat for =.       trap: the sign turned round (or `slip`: -1, 0, 1)
     kind: 'jaw', rows: [[63, 36], [44, 44]], hide: true     two canals at once. hide: she sits in a barrel and only holds up two sticks, the piles are covered
     kind: 'load', a: 518, sign: '<', start: 500             the mouth is stuck. Load the other boat with hundreds, tens and ones so that 518 < ? is true.  trap: the other way round
     kind: 'floors', a: 4089, b: 4809     two fish towers. Ride the lift to the first floor that is not the same and open the mouth there.  trap: the floor furthest right that differs
     kind: 'barge', a: 98765, b: 123456   push both barges to the wall so the places line up, then set the mouth.     trap: the first digits compared, 9 and 1
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, hats (six emoji), place ('morning' | 'market' | 'tower' | 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PLACE = 'morning', INK = '#3d2a1c', LIP = '#fff0c2';
  var fail = function (t) { K.fail('crocgate', t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, sgn = function (v) { return v > 0 ? 1 : v < 0 ? -1 : 0; };
  // sky top to bottom, far trees, water top and bottom, pier
  var LOOKS = { morning: ['#86cfe8', '#ffe3b8', '#ffd0a1', '#5fa58c', '#6fc7c0', '#1f7f8f', '#c98f5a'], market: ['#f58f6c', '#ffc38a', '#ffe7ae', '#8a6f8f', '#ffb894', '#665a9e', '#b97547'], tower: ['#a9c7f2', '#e6cdf0', '#ffdfd3', '#8f9ac6', '#9fc4dc', '#4a78a8', '#a98067'], night: ['#0f1a45', '#2b3a7a', '#6a5c9e', '#24406a', '#2d5b85', '#0f2748', '#7b5a4c'] };
  var L = LOOKS.morning;

  // ------------------------------------------------------------------ Pickle
  var SKIN = { green: ['#a5dc6a', '#5fb24a', '#357a3c', '#e9f5b8'], teal: ['#8fe0cf', '#3fae9f', '#1f7474', '#e2f7e4'] };
  // a stick: the bright line that makes the sign. It is the lip of the croc, or a piece of wood
  var stick = function (x1, y1, x2, y2, w) { return D.line(x1, y1, x2, y2, '#6b3d17', w + 1.1) + D.line(x1, y1, x2, y2, LIP, w) + D.line(x1, y1 - w * 0.22, x2, y2 - w * 0.22, '#ffffff', w * 0.26, 'opacity=".9"'); };
  // how far the mouth is open for a pull p of -12 to 12
  var turnOf = function (p) { return 9 + 15 * Math.min(1, Math.max(0, (Math.abs(p) - 4) / 8)); }, sideOf = function (p) { return p == null ? null : p <= -4 ? -1 : p >= 4 ? 1 : 0; };
  // only the two sticks, centered on 0, 0
  var signs = function (p, w) { w = w || 2.3; if (p == null) return '<g class="k-bob" transform="rotate(4)">' + stick(-10, -5.4, 9, 3.6, w) + stick(-9, 5.6, 8, -4.6, w) + '</g>'; var s = sideOf(p); if (!s) return stick(-11, -3.8, 11, -3.8, w) + stick(-11, 3.8, 11, 3.8, w);
    var a = turnOf(p) * Math.PI / 180, x = 12 * s, tx = -x + s * 24 * Math.cos(a), ty = 24 * Math.sin(a); return stick(-x, 0, tx, ty, w) + stick(-x, 0, tx, -ty, w); };
  var eye = function (x, y, r, look, mood) { return D.circ(x, y, r, '#fffdf0', 'stroke="#2f6a35" stroke-width=".5"') + (mood === 'yay' ? D.path('M' + (x - r * 0.6) + ' ' + (y + r * 0.2) + 'q' + r * 0.6 + ' -' + r + ' ' + r * 1.2 + ' 0', 'none', 'stroke="#2a1d2e" stroke-width=".9"') : mood === 'sleep' ? D.path('M' + (x - r * 0.6) + ' ' + y + 'q' + r * 0.6 + ' ' + r * 0.8 + ' ' + r * 1.2 + ' 0', 'none', 'stroke="#2a1d2e" stroke-width=".8"') : (mood === 'oh' ? D.path('M' + (x - r * 0.9) + ' ' + (y - r * 0.9) + 'q' + r * 0.9 + ' -' + r * 0.7 + ' ' + r * 1.8 + ' ' + (-r * 0.1), 'none', 'stroke="#2f6a35" stroke-width=".9"') : '') + D.circ(x + look * r * 0.3, y + (mood === 'oh' ? r * 0.3 : 0.1), r * (mood === 'oh' ? 0.42 : 0.58), '#2a1d2e') + D.circ(x + look * r * 0.3 - r * 0.16, y - r * 0.22, r * 0.2, '#fff')); };
  var teeth = function (n, up) { var s = '', i, xs = up ? [21, 14.5, 8.5] : [18, 11.5, 6]; for (i = 0; i < Math.min(3, n); i++) s += '<path d="M' + (xs[i] - 1.7) + ' ' + (up ? 0.8 : -0.8) + 'h3.400l-1.700 ' + (up ? 3.6 : -3.6) + 'z" fill="#ffffff" stroke="#c9b98f" stroke-width=".3" stroke-linejoin="round"/>'; return s; };
  // her head, 0, 0 is the middle of the sign. o: p (pull), mood, wear, teeth (0 to 6), skin
  var head = function (o) {
    var c = SKIN[o.skin || 'green'], p = o.p, side = sideOf(p), g = P.grad([c[0], c[1], c[2]]), g2 = P.grad([c[1], c[2]]), n = o.teeth || 0, s = g.def + g2.def, up = Math.ceil(n / 2), low = Math.floor(n / 2);
    if (side) {
      var a = turnOf(p), r = a * Math.PI / 180, L0 = 24, tx = L0 * Math.cos(r), ty = L0 * Math.sin(r);
      s += D.path('M0 0L' + tx + ' ' + -ty + 'Q' + (tx - 3) + ' 0 ' + tx + ' ' + ty + 'Z', '#a92f4d') + D.path('M3 .8Q10 ' + ty * 0.1 + ' ' + tx * 0.8 + ' ' + ty * 0.52 + 'q1.600 2.400 -2.400 1.600L6 2.600Z', '#ff8fa3');
      // lower jaw
      s += '<g transform="rotate(' + a + ')"><path d="M-5 -3Q-6.500 6 2 7.200L18 6.200Q24.600 5.600 25.400 1.600 25.400 0 23.600 0L0 0Z" fill="' + g2.url + '" stroke="' + c[2] + '" stroke-width=".5"/>' + teeth(low, false) + stick(0, 0, 24, 0, 2.2) + '</g>';
      // upper jaw with the eye and the nose
      s += '<g transform="rotate(' + -a + ')"><path d="M-5.200 3Q-8 -6 -1.600 -9.600 -.6 -14.800 4.200 -14.200 8.600 -13.400 8.200 -8.800 13 -8 18 -6.200 20.800 -8 23.400 -6.400 26.400 -4.400 25.600 -1.200 25.200 0 23.600 0L0 0Z" fill="' + g.url + '" stroke="' + c[2] + '" stroke-width=".5"/>' + D.oval(22.6, -4.8, 0.9, 0.6, c[2]) + D.circ(11, -5, 0.6, c[2], 'opacity=".5"') + D.circ(14, -3.8, 0.5, c[2], 'opacity=".5"') + D.circ(-0.4, -4.6, 1.7, '#ff9fae', 'opacity=".55"') + teeth(up, true) + stick(0, 0, 24, 0, 2.2) + '</g>';
      s += D.circ(0, 0, 1.6, LIP) + '<g transform="rotate(' + -a * 0.6 + ')">' + eye(3.4, -10.6, 3.4, 1, o.mood) + (o.wear ? '<g transform="rotate(-14 1 -14)">' + D.pic(o.wear, 0.4, -17.4, 9) + '</g>' : '') + '</g>';
      return '<g transform="scale(' + side + ' 1) translate(-12 0)">' + s + '</g>';
    }
    s += D.path('M-14.500 1Q-15 -8 -8 -9.600 -4 -10.600 0 -10.200 4 -10.600 8 -9.600 15 -8 14.500 1 14.500 9.800 0 10.200 -14.500 9.800 -14.500 1Z', g.url, 'stroke="' + c[2] + '" stroke-width=".5"') + D.oval(0, 7.4, 8, 2, c[3], 'opacity=".35"') + eye(-7, -10.6, 3.7, o.look || 0, o.mood) + eye(7, -10.6, 3.7, o.look || 0, o.mood) + D.oval(-2.2, -6.4, 0.9, 0.6, c[2]) + D.oval(2.2, -6.4, 0.9, 0.6, c[2]) + D.circ(-11.6, -2, 1.7, '#ff9fae', 'opacity=".6"') + D.circ(11.6, -2, 1.7, '#ff9fae', 'opacity=".6"');
    if (side === 0) s += D.rect(-11, -3.8, 22, 7.6, c[2]) + '<g transform="translate(-14.500 -3.400) scale(1 .8)">' + teeth(up, true) + '</g><g transform="translate(14.500 3.400) scale(-1 .8)">' + teeth(low, false) + '</g>' + signs(0, 2.2); else s += D.path('M-10 .6q5 3 10 1 5 2 10 -1', 'none', 'stroke="' + c[2] + '" stroke-width="1.1"') + (n ? D.poly([[-6.4, 1.8], [-3.8, 1.8], [-5.1, 4.2]], '#fff') : '');
    return s + (o.wear ? D.pic(o.wear, 0, -16.6, 9.4) : '');
  };
  // her body in a swim ring: top at 0, 0, the water at h. full 0 to 1 makes the tummy rounder. reach: the arm that points to the food
  var body = function (h, full, skin, reach) {
    var c = SKIN[skin || 'green'], g = P.grad([c[2], c[1], c[1], c[2]], 'flat'), w = 11.6 + full * 3, i, s = g.def, arm = function (k) { var up = reach === k, d = 'M' + k * (w - 1.4) + ' ' + h * 0.3 + 'q' + k * (up ? 6 : 5) + ' ' + (up ? -1 : 3) + ' ' + k * (up ? 9 : 3) + ' ' + (up ? -5 : 8); return D.path(d, 'none', 'stroke="' + c[2] + '" stroke-width="4.600"') + D.path(d, 'none', 'stroke="' + c[1] + '" stroke-width="3.600"'); };
    s += D.path('M-8.500 -8Q-' + (w + 1.6) + ' ' + h * 0.16 + ' -' + w + ' ' + h * 0.6 + ' -' + w * 0.96 + ' ' + h + ' 0 ' + h + ' ' + w * 0.96 + ' ' + h + ' ' + w + ' ' + h * 0.6 + ' ' + (w + 1.6) + ' ' + h * 0.16 + ' 8.500 -8Z', g.url, 'stroke="' + c[2] + '" stroke-width=".5"') + D.oval(0, h * 0.56, w * 0.7, h * 0.46, c[3]);
    for (i = 0; i < 3; i++) s += D.path('M' + -w * 0.5 + ' ' + h * (0.32 + i * 0.17) + 'q' + w * 0.5 + ' 2 ' + w + ' 0', 'none', 'stroke="' + c[0] + '" stroke-width=".7"');
    var R = w + 4.4, r2 = P.grad(['#ffffff', '#ffd9d2']); s += r2.def + D.path('M-' + R + ' ' + (h - 1) + 'q0 -4.400 ' + R + ' -4.400t' + R + ' 4.400q0 5.400 -' + R + ' 5.400t-' + R + ' -5.400z', r2.url, 'stroke="#c9483c" stroke-width=".5"'); [-0.8, -0.27, 0.27, 0.8].forEach(function (q) { s += D.path('M' + (q * R - 2.2) + ' ' + (h - 4.2 + Math.abs(q) * 1.6) + 'q' + -q * 1.4 + ' 4 0 ' + (7.4 - Math.abs(q) * 2.4) + 'h4.400q' + -q * 1.4 + ' -4 0 -' + (7.4 - Math.abs(q) * 2.4) + 'z', '#ff6b5c'); });
    return s + D.oval(0, h + 4, R * 1.12, 1.4, '#ffffff', 'opacity=".35"') + arm(-1) + arm(1);
  };
  // the barrel she hides in, with two eyes in the dark slit. x, y is the middle of its foot
  var barrel = function (x, y, h, look, wear) { var k = h / 22, g = P.grad(['#8a5128', '#c98a4f', '#b5733c', '#7a431f'], 'flat'); return P.at(x, y, k, g.def + D.path('M-9.500 0q-4 -11 0 -22h19q4 11 0 22z', g.url, 'stroke="#5e3416" stroke-width=".5"') + D.path('M-4 -22q-1.600 11 0 22M4 -22q1.600 11 0 22', 'none', 'stroke="#6b3d17" stroke-width=".4" opacity=".6"') + D.rect(-11, -5.4, 22, 2, '#6b7487', 0.6) + D.rect(-11, -19.6, 22, 2, '#6b7487', 0.6) + D.rect(-7.4, -15.6, 14.8, 6, '#2b1a14', 3) + eye(-3.2, -12.6, 2.2, look || 0) + eye(3.2, -12.6, 2.2, look || 0) + (wear ? D.pic(wear, 0, -25.6, 8) : '')); };
  // Captain Gulp, a pelican with a big bag under his beak. full: 0 to 1
  var pelican = function (x, y, k, full, left, more) { var g = P.grad(['#ffffff', '#f3f1ec', '#cfd3df']), b = P.grad(['#ffc24a', '#f08a2c']); return '<g ' + (more || '') + '>' + P.at(x, y, 1, '<g transform="scale(' + (left ? -k : k) + ' ' + k + ')">' + g.def + b.def + D.path('M-1.600 0v-4M1.600 0v-4', 'none', 'stroke="#f08a2c" stroke-width=".9"') + D.path('M-7.400 -7q-.6 -5 5 -5.600 4 -.4 4.400 -4 .4 -4.400 3.600 -4.400 3 .2 2.900 3 -.2 3.400 -1.900 5.200 1.200 4.600 -2.600 7 -3.600 2 -7.400 1 -3 -.8 -4 -2.200z', g.url, 'stroke="#9aa3b8" stroke-width=".35"') + D.path('M-6.600 -8.400q3.600 -2.400 7 0 -1.600 3.800 -5.400 3.400 -1.800 -.6 -1.600 -3.400z', '#dfe3ee', 'stroke="#9aa3b8" stroke-width=".3"') + D.path('M7.800 -18.200l11 2.400 -10.200 ' + (1.2 + full * 6) + 'q-2.600 -.6 -.8 -3.600z', b.url, 'stroke="#c4661a" stroke-width=".3"') + (full ? D.oval(11.6, -14 + full * 1.8, 1.7, 0.9, '#ffe0a0', 'opacity=".9"') : '') + D.path('M7.800 -18.600l11.200 2.500 -11 .4z', '#ffd36b') + D.circ(6.2, -18.6, 0.8, '#2a1d2e') + D.path('M3.200 -21.600q3 -2.400 5.400 .2l-1 .8h-4z', '#33508f') + D.rect(3, -21.2, 6, 0.9, '#ffd45c', 0.4) + '</g>') + '</g>'; };

  // ------------------------------------------------------------------ fish and what they are packed in
  var FISH = ['#ff9a4a', '#ffb84d', '#ff7f66'];
  var fish = function (x, y, k, c, left) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (left ? -k : k) + ' ' + k + ')"><path d="M-2.800 0l-2.900 -2q.8 2 0 4z" fill="' + P.dark(c, 0.16) + '"/><path d="M-3.200 0q2.700 -3.700 6.500 0 -3.800 3.700 -6.500 0z" fill="' + c + '" stroke="' + P.dark(c, 0.3) + '" stroke-width=".25"/><path d="M-.6 -1.500q.9 1.500 0 3" fill="none" stroke="#fff" stroke-width=".4" opacity=".8"/><circle cx="1.900" cy="-.5" r=".55" fill="#fff"/><circle cx="2" cy="-.5" r=".3" fill="#1f2440"/></g>'; };
  // a box of `worth` fish: bottom middle at x, y. 10 is an orange tray, 100 a blue crate, 1000 a big red one
  var BOX = { 10: '#f2a03d', 100: '#3f8fd0', 1000: '#d8574a', 10000: '#8a5fc0', 100000: '#2f9a78' };
  var box = function (x, y, w, h, worth, t) { var c = BOX[worth], g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.16)]), e = P.dark(c, 0.36), i, s = g.def, n = 4; for (i = 0; i < n; i++) s += fish(x - w / 2 + w * (i + 0.6) / n, y - h - 0.1, w / 26, FISH[i % 3], i % 2); s += D.rect(x - w / 2, y - h, w, h, g.url, 0.7, 'stroke="' + e + '" stroke-width=".4"') + D.rect(x - w / 2 + 0.5, y - h + 0.4, w - 1, Math.min(0.8, h * 0.14), '#fff', 0.4, 'opacity=".35"'); if (h > 6) s += D.line(x - w / 2 + 0.4, y - h * 0.2, x + w / 2 - 0.4, y - h * 0.2, e, 0.4, 'opacity=".6"') + D.rect(x - w / 2, y - h, 1, h, P.light(c, 0.12), 0.4) + D.rect(x + w / 2 - 1, y - h, 1, h, P.dark(c, 0.12), 0.4); var z = Math.min(h * 0.74, w * 1.5 / String(worth).length); return s + (t === false ? '' : '<g style="paint-order:stroke" stroke="' + e + '" stroke-width="' + z * 0.2 + '" stroke-linejoin="round">' + K.txt(x, y - h / 2 + z * 0.35 + (h > 6 ? -0.6 : 0.1), worth, z, '#ffffff') + '</g>'); };
  var digits = function (n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }, comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  // a pile of n fish, 32 wide, standing on 0, 0: big crates below, then trays of ten, the single fish on top. pop: the last one of place `pop` jumps
  var pile = function (n, o) {
    o = o || {}; var q = digits(n), s = '', y = 0, i, big = q[0] > 0, put = function (k, cols, w, h, worth, gapX) { var c, r, rows = Math.ceil(k / cols); for (i = 0; i < k; i++) { r = Math.floor(i / cols); c = i % cols; var inRow = Math.min(cols, k - r * cols), g = box((c - (inRow - 1) / 2) * (w + gapX), y - r * (h + 1.5), w, h, worth); s += o.pop === worth && i === k - 1 ? '<g class="k-pop">' + g + '</g>' : g; } if (k) y -= rows * (h + 1.5); };
    if (big) { put(q[0], 3, 10.2, 8, 100, 0.5); put(q[1], 3, 10.2, 3.8, 10, 0.5); } else put(q[1], 2, 15.4, 5.6, 10, 0.6);
    if (q[2]) s += D.rect(-16, y - 0.4, 32, 1, '#a86c3c', 0.5) + D.rect(-16, y - 0.4, 32, 0.4, '#e2ab74', 0.2);
    for (i = 0; i < q[2]; i++) { var r = i < 5 ? 0 : 1, m = r ? q[2] - 5 : Math.min(5, q[2]), f = fish((i % 5 - (m - 1) / 2) * 6.3, y - 2.4 - r * 3.7, 0.92, FISH[i % 3]); s += o.pop === 1 && i === q[2] - 1 ? '<g class="k-pop">' + f + '</g>' : f; }
    return s;
  };
  var tall = function (n) { var q = digits(n); return q[0] ? Math.ceil(q[0] / 3) * 9.5 + Math.ceil(q[1] / 3) * 5.3 + (q[2] ? (q[2] > 5 ? 8 : 4.4) : 0) : Math.ceil(q[1] / 2) * 7.1 + (q[2] ? (q[2] > 5 ? 8 : 4.4) : 0); };
  // a sheet over a pile, tied down with rope
  var tarp = function (h, c) { var g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.25)]), e = P.dark(c, 0.35); return g.def + D.path('M-16.400 0L-15.600 -' + h * 0.6 + 'Q-15.200 -' + h * 0.72 + ' -11 -' + h * 0.72 + 'L-8.400 -' + h * 0.74 + 'Q-7.600 -' + h * 0.98 + ' -4 -' + h * 0.98 + 'L5 -' + h + 'Q8.600 -' + h + ' 9 -' + h * 0.82 + 'L12.600 -' + h * 0.78 + 'Q15.600 -' + h * 0.76 + ' 15.800 -' + h * 0.6 + 'L16.400 0q-3 -1.800 -5.400 0t-5.400 0 -5.600 0 -5.400 0 -5.400 0 -5.600 0z', g.url, 'stroke="' + e + '" stroke-width=".5"') + D.path('M-8.400 -' + h * 0.74 + 'q1.400 ' + h * 0.3 + ' -1.600 ' + h * 0.66 + 'M9 -' + h * 0.82 + 'q-1.600 ' + h * 0.34 + ' 1.400 ' + h * 0.74 + 'M-15.600 -' + h * 0.6 + 'q3 ' + h * 0.16 + ' 2 ' + h * 0.5, 'none', 'stroke="' + e + '" stroke-width=".5" opacity=".6"') + D.path('M-16 -' + h * 0.26 + 'q16 ' + h * 0.1 + ' 32 0', 'none', 'stroke="#6b3d17" stroke-width="1.900"') + D.path('M-16 -' + h * 0.26 + 'q16 ' + h * 0.1 + ' 32 0', 'none', 'stroke="#ffe9bd" stroke-width="1.100" stroke-dasharray="1.600 .5"'); };
  // a number on a board that hangs from two ropes
  var board = function (x, y, w, h, t, size, hot) { var g = P.grad(['#fffdf2', '#ffeecb']); return g.def + D.line(x - w * 0.32, y - h / 2 - 3, x - w * 0.32, y - h / 2, '#8a5a34', 0.6) + D.line(x + w * 0.32, y - h / 2 - 3, x + w * 0.32, y - h / 2, '#8a5a34', 0.6) + D.rect(x - w / 2, y - h / 2 + 0.9, w, h, '#7a4a2a', 2.4) + D.rect(x - w / 2, y - h / 2, w, h, g.url, 2.4, 'stroke="' + (hot ? '#4f9a5c' : '#b97a48') + '" stroke-width="' + (hot ? 1 : 0.7) + '"') + K.txt(x, y + size * 0.36, t, size, INK); };

  K.look('crocgate', { world: 'sky|none|0||wood|-2', host: '🐊', fx: 'chomp', face: function (m) { return '<g transform="translate(50 62) scale(3)">' + head({ p: m === 'yay' ? 12 : m === 'oh' ? 0 : null, mood: m === 'yay' ? 'yay' : 'idle', wear: '🎀', teeth: 2 }) + '</g>'; }, art: function (p) {
    var T = p.T, y = p.top, h = y + 52, g = P.grad(L.slice(0, 3)), w = P.grad([L[4], L[5]]), i, s = g.def + w.def, night = PLACE === 'night', far = P.mix(L[3], L[1], 0.35);
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; if (night) for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (h - 16), 0.14 + p.rnd() * 0.36, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
    s += night ? P.moon(50, 13, 5.6) : P.glow(PLACE === 'market' ? 50 : 74, PLACE === 'market' ? h - 6 : 13, 34, '#fff3c4', 0.95) + D.circ(PLACE === 'market' ? 50 : 74, PLACE === 'market' ? h - 7 : 13, PLACE === 'market' ? 9 : 5.4, '#fff9dd');
    s += P.cloud(16, 12, 1.1, '#ffffff', 'opacity="' + (night ? 0.16 : 0.85) + '"') + P.cloud(90, y + 6, 0.8, '#ffffff', 'opacity="' + (night ? 0.12 : 0.6) + '"') + P.cloud(36, y + 10, 0.7, '#ffffff', 'opacity="' + (night ? 0.1 : 0.5) + '"');
    // far bank: soft trees and a row of houses on stilts, with their lights in the water
    s += D.path('M0 ' + (h + 1) + 'V' + (h - 13) + 'q6 -7 12 -2 5 -8 13 -2 4 -5 9 0 6 -4 9 3l6 5 6 -5q4 -7 10 -3 5 -6 11 0 6 -7 13 0 6 -5 11 1V' + (h + 1) + 'z', far) + D.path('M0 ' + (h + 1) + 'v-8q8 -5 15 0t15 0 14 2 14 -2 14 0 14 -1 14 1v8z', L[3]);
    [[8, 0.62, '#ffd9a8', '#c4552e'], [23, 0.5, '#d7e8ff', '#5b7fb8'], [80, 0.54, '#ffe3b8', '#8a5fa0'], [94, 0.66, '#d9f0d0', '#c9713f']].forEach(function (q) { var x = q[0]; s += D.line(x - 3, h - 2, x - 3, h + 3, '#5e4636', 0.7) + D.line(x + 3, h - 2, x + 3, h + 3, '#5e4636', 0.7) + P.house(x, h - 1.4, q[1], night ? P.dark(q[2], 0.5) : q[2], night ? P.dark(q[3], 0.35) : q[3], night || PLACE === 'market'); });
    s += '<rect y="' + h + '" width="100" height="' + (T - h) + '" fill="' + w.url + '"/>' + D.rect(0, h, 100, 0.7, '#ffffff', 0, 'opacity=".5"');
    if (night) for (i = 0; i < 7; i++) s += D.oval(50, h + 4 + i * 6, 9 - i * 0.9, 0.5, '#fff3cf', 'opacity="' + (0.6 - i * 0.07) + '"'); else for (i = 0; i < 6; i++) s += D.oval(PLACE === 'market' ? 50 : 74, h + 3 + i * 4, 9 - i, 0.5, '#fff8dc', 'opacity="' + (0.75 - i * 0.1) + '"');
    for (i = 0; i < 24; i++) { var rx = p.rnd() * 92, ry = h + 4 + p.rnd() * (T - h - 8); s += D.path('M' + rx.toFixed(1) + ' ' + ry.toFixed(1) + 'q2 -1.200 4 0t4 0', 'none', 'stroke="#fff" stroke-width=".45" opacity="' + (0.15 + p.rnd() * 0.3).toFixed(2) + '"'); }
    if (PLACE === 'market' || night) { s += D.path('M0 ' + (y + 1) + 'Q25 ' + (y + 9) + ' 50 ' + (y + 2) + 'T100 ' + (y - 8), 'none', 'stroke="#5e4636" stroke-width=".4"'); for (i = 0; i < 9; i++) { var bx = 6 + i * 11, by = y + [2.7, 4.7, 5.2, 4.3, 2, -0.9, -3.4, -5.5, -7.2][i]; s += P.glow(bx, by + 2, 5, '#ffd98a', 0.6) + D.circ(bx, by + 1.6, 1.5, ['#ffcf5c', '#ff8f6b', '#8fd8c4'][i % 3]); } }
    // lily pads and reeds in the near water
    [[43, T - 9, 3.4], [57, T - 5, 2.8], [50, T - 14, 2.2]].forEach(function (q, k) { s += D.oval(q[0], q[1], q[2], q[2] * 0.36, night ? '#2f7a5c' : '#5fb56a') + D.path('M' + q[0] + ' ' + q[1] + 'l' + q[2] + ' -.6v1z', L[5]) + (k ? '' : D.circ(q[0] - 1, q[1] - 0.8, 0.9, '#ff9fc0') + D.circ(q[0] - 1, q[1] - 0.9, 0.4, '#ffe27a')); });
    return s;
  } });
  // the two piers the piles stand on. y is the top of the planks
  var pier = function (x0, x1, y, h) { var g = P.grad([P.light(L[6], 0.25), L[6], P.dark(L[6], 0.3)]), s = g.def, i; s += D.rect(x0, y + 3, x1 - x0, h, P.dark(L[6], 0.42), 0.6); for (i = 0; i < Math.round((x1 - x0) / 5.8); i++) s += D.rect(x0 + 1 + i * 5.8, y + 3.4, 4.9, h - 0.6, P.dark(L[6], 0.24 + (i % 3) * 0.05), 0.5); return s + D.rect(x0 - 0.6, y, x1 - x0 + 1.2, 3.6, g.url, 1) + D.rect(x0, y + 0.4, x1 - x0, 0.7, '#ffffff', 0.4, 'opacity=".35"') + D.path('M' + (x0 - 2) + ' ' + (y + h + 3.4) + 'q3 -1.600 6 0t6 0 6 0 6 0 6 0 6 0 6 0', 'none', 'stroke="#fff" stroke-width=".7" opacity=".6"'); };
  var ripple = function (x, y, w) { return D.oval(x, y, w, w * 0.2, 'none', 'stroke="#ffffff" stroke-width=".6" opacity=".75"') + D.oval(x, y + 0.6, w * 1.35, w * 0.28, 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".4"'); };
  // a post in the water for the pelican, its top at y
  var perch = function (x, y) { var g = P.grad(['#a8794a', '#6b4326'], 'flat'); return g.def + ripple(x, 123, 5.4) + D.rect(x - 3, y, 6, 126 - y, g.url, 0.8) + D.oval(x, y + 0.2, 3.4, 1, '#d2a068', 'stroke="#6b4326" stroke-width=".3"') + D.rect(x - 3.2, y + 2.4, 6.4, 1, '#fff0c2', 0.4); };
  var words = { '-1': ' is more than ', 0: ' is the same as ', 1: ' is less than ' }, SIGN = { '-1': '&gt;', 0: '=', 1: '&lt;' }, plain = { '-1': ' > ', 0: ' = ', 1: ' < ' };
  var soon = function (X, ms, fn) { X.later(ms || 5000, function () { if (fn) fn(); X.say(X.askFor()); }); };
  var grown = function (X) { return X.memo.wins2 || 0; };

  // ------------------------------------------------------------------ the mouth: what the finger pulls. d.p[i] is the pull, -12 to 12, or null
  var mouth = function (X, i, cx, cy, k, area) {
    var st = X.stage, d = X.d, was = null, live = function () { return X.started() && !X.won(); };
    var set = function (v) { var s0 = sideOf(d.p[i]); d.p[i] = v; d.moved = d.p.every(function (q) { return q != null; }); if (sideOf(v) !== s0) { sound(sideOf(v) ? 'pop' : 'tick'); fx.boom(st, 'bubble', cx + sideOf(v) * 10 * k, cy + 4, { n: 5, size: 0.8 }); } };
    [['L', -12, 'Open the mouth to the left'], ['F', 0, 'Make the mouth flat'], ['R', 12, 'Open the mouth to the right']].forEach(function (q) { K.hot(X, q[0] + i, cx + sgn(q[1]) * 9.8 * k, cy, 9.6, 14 * k, q[2], function () { set(q[1]); }, 9); });
    var el = K.touch(st, { x: cx - 18 * k, y: cy - 13 * k, w: 36 * k, h: area || 26 * k, z: 11, on: live, value: function () { return d.p[i] == null ? 99 : d.p[i]; }, want: function (px) { var v = Math.round((px - cx) / (1.05 * k)); return Math.max(-12, Math.min(12, Math.abs(v) < 4 ? 0 : v)); }, set: function (v) { if (!X.waving) { X.wave += 1; X.say(X.askFor()); } was = d.p[i]; set(v); X.draw(); st.changed(); } });
    if (el) (X.areas = X.areas || []).push(el);
    return { cx: cx, cy: cy, k: k, at: function (s) { return [cx + s * 11 * k + 3, cy + 6 * k]; } };
  };
  // grab(X, [x, y, w, h], o): a finger on a part of the picture. o.down(p, m), o.move(p, m), o.up(p, m): p is [x, y], m.p where it went down, m.moved
  var grab = function (X, a, o) {
    var st = X.stage, el = document.createElement('div'), m = null, live = function () { return !st.locked && X.started() && !X.won(); }, at = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, look = function () { el.style.pointerEvents = live() ? 'auto' : 'none'; };
    el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:calc(' + a[0] + '*1cqw);top:calc(' + a[1] + '*1cqw);width:calc(' + a[2] + '*1cqw);height:calc(' + a[3] + '*1cqw);z-index:11'; st.el.appendChild(el); (X.areas = X.areas || []).push(el); look(); X.sk.every(140, look);
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } m = { p: at(e), moved: false }; if (o.down) o.down(m.p, m); });
    el.addEventListener('pointermove', function (e) { if (!m || !live()) return; var p = at(e); if (Math.abs(p[0] - m.p[0]) + Math.abs(p[1] - m.p[1]) > 1.6) m.moved = true; if (m.moved && o.move) o.move(p, m); });
    el.addEventListener('pointerup', function (e) { if (!m) return; var q = m; m = null; if (o.up && live()) o.up(at(e), q); }); el.addEventListener('pointercancel', function () { m = null; }); return el;
  };
  // the arrows on both sides of the mouth that say "pull me"
  var tugs = function (cx, cy, k) { return [-1, 1].map(function (s) { return '<g class="k-glow">' + D.poly([[cx + s * 19.4 * k, cy], [cx + s * 16 * k, cy - 3 * k], [cx + s * 16 * k, cy + 3 * k]], '#ffffff', 'stroke="#e8590c" stroke-width="' + 1.1 * k + '"') + '</g>'; }).join(''); };
  // fish that jump from a pile into a mouth (or a beak)
  var gulp = function (X, from, to, n) { for (var i = 0; i < n; i++) (function (k) { X.sk.after(60 + k * 90, function () { if (k % 2 === 0) sound('chop'); fx.fly(X.stage, '', [from[0] + (k * 7 % 13) - 6, from[1] + (k % 3) * 3], to, { html: '<svg viewBox="-7 -7 14 14" style="width:100%">' + fish(0, 0, 1.1, FISH[k % 3], to[0] < from[0]) + '</svg>', size: 9, ms: 420, high: 12, spin: to[0] < from[0] ? -40 : 40 }); }); })(i); };
  // the pelican, as a sprite that flies: sit() on his perch, go(x, y) to steal, with a full bag
  var thief = function (X, x, y, k, left) {
    var html = function (full, l) { return '<svg viewBox="-10 -24 32 26" style="width:100%;height:100%;overflow:visible">' + pelican(l ? 6 : 0, 0, 1, full, l, 'class="k-bob"') + '</svg>'; }, w = 19 * k, h = 15.4 * k, sp = X.g(X.stage.sprite({ html: html(0, left), w: w, h: h, x: x, y: y, z: 12, label: 'Captain Gulp the pelican' })); sp.el.style.pointerEvents = 'none'; var says = ['Mine?', 'Fish?', 'Mine!'], nth = 0;
    K.hot(X, 'gulp', x, y, 10, 10, 'Captain Gulp the pelican', function () { sound('toot'); fx.note(X.stage, Math.max(14, Math.min(86, x)), y - 5, says[nth % 3], '#fff3b0'); nth += 1; sp.pop(); }, 10);
    return { steal: function (tx, ty) { sp.set({ html: html(0, tx < x), w: w, h: h }); sp.moveTo(tx, ty); X.sk.after(fx.calm ? 1 : 420, function () { sp.set({ html: html(1, tx < x), w: w, h: h }); gulp(X, [tx, ty + 9], [tx + 2, ty], 4); }); }, sit: function () { sp.set({ html: html(0, left), w: w, h: h }); sp.moveTo(x, y); }, sprite: sp };
  };
  // the first place where two numbers are not the same, in words
  var PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
  var firstOff = function (a, b) { var i, x, y; for (i = 5; i >= 0; i--) { x = Math.floor(a / Math.pow(10, i)) % 10; y = Math.floor(b / Math.pow(10, i)) % 10; if (x !== y) return { i: i, x: x, y: y, name: PLACES[i], big: Math.max(x, y), small: Math.min(x, y) }; } return null; };
  var unit = function (n, name) { return n + ' ' + (n === 1 ? name.replace(/s$/, '') : name); };
  var reason = function (a, b) { var f = firstOff(a, b); return f ? 'Look at the ' + f.name + ': ' + f.x + ' and ' + f.y + '.' : 'They are the same.'; };
  var KEYS = { '-1': 'L', 0: 'F', 1: 'R' };

  var MODES = {
    // ---------------------------------------------------------------- pull the mouth
    jaw: {
      how: function (G) { var r = G.r; return r.rows.length > 1 ? ['These sticks are the mouth. Pull the wide side to more.', { at: 1, say: 'Now the other one. Same number? Make it flat.' }] : [r.ans[0] ? 'Pull the mouth open to the side with more fish.' : 'Both sides the same? Make the mouth flat.']; },
      lesson: function (G) { var r = G.r, one = function (q) { var f = firstOff(q[0], q[1]); return f ? f.x === 0 || f.y === 0 ? unit(f.big, f.name) + ' is more than none.' : 'Look at the ' + f.name + ': ' + f.x + ' and ' + f.y + '. ' + f.big + ' is more.' : 'All the digits are the same.'; };
        if (r.rows.length > 1) return [one(r.rows[0]), { at: 1, say: 'Wide side to more: ' + r.rows[0].join(plain[r.ans[0]]) + '. Next: ' + one(r.rows[1]) }, { at: 2, say: 'So ' + r.rows[1].join(plain[r.ans[1]]) + '.' }];
        var q = r.rows[0]; return r.ans[0] ? [one(q), 'So ' + Math.max(q[0], q[1]) + ' is the bigger pile.', { at: 1, say: 'Wide side to more: ' + q.join(plain[r.ans[0]]) + '.' }] : ['Same crates. Same fish. No side has more.', { at: 1, say: 'Two level lines mean the same: ' + q.join(' = ') + '.' }]; },
      read: function (o, nm) { var rows = o.rows || [[o.a, o.b]]; if (!Array.isArray(rows) || rows.length < 1 || rows.length > 2 || !rows.every(function (q) { return Array.isArray(q) && int(q[0], 1, 999) && int(q[1], 1, 999); })) fail(nm + ' needs `a` and `b` (1 to 999) or two `rows` of them'); var ans = rows.map(function (q) { return sgn(q[1] - q[0]); }), some = ans.some(function (v) { return v; }); return { rows: rows, ans: ans, slip: ans.map(function (v) { return v ? -v : some ? 0 : 1; }), hide: !!o.hide }; },
      data: function (G) { return { p: G.r.rows.map(function () { return null; }) }; },
      say: function (G) { return G.r.hide ? 'Set the sticks. The wide side goes to more!' : 'Pull her mouth open to the bigger pile!'; },
      ask: function (G) { return G.r.rows.length > 1 ? 'Set both signs. Then the crocs jump out!' : 'Which pile is bigger? Open her mouth that way!'; },
      action: function () { return 'Chomp!'; },
      win: function (G) { var r = G.r; return r.rows.map(function (q, i) { return q.join(plain[r.ans[i]]); }).join(' and ') + '. ' + (r.rows.length > 1 ? 'The wide side is at the bigger number.' : r.rows[0][0] + words[r.ans[0]] + r.rows[0][1] + '.'); },
      why: function (G) { var r = G.r, i = r.ans[0] || r.rows.length < 2 ? 0 : 1, q = r.rows[i]; return r.ans[i] ? 'The wide side goes to more. ' + reason(q[0], q[1]) : 'Both are ' + q[0] + '. The same means two level lines.'; },
      steps: function (G, slip) { return (slip ? G.r.slip : G.r.ans).map(function (v, i) { return { tap: KEYS[v] + i }; }); },
      check: function (r, d) { return r.ans.every(function (v, i) { return sideOf(d.p[i]) === v; }); }, trap: function (r, d) { return r.slip.every(function (v, i) { return sideOf(d.p[i]) === v; }); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, two = r.rows.length > 1, k = two ? 0.82 : 1, show = false, bad = -1, home = [88, 30.2], M = r.rows.map(function (q, i) { return mouth(X, i, 50, two ? 44 + i * 39 : 47, k, two ? 0 : 32); }), bird = thief(X, two ? 90 : home[0], two ? 29 : home[1], two ? 0.66 : 0.86, true), n0 = grown(X);
        r.rows.forEach(function (q, i) { q.forEach(function (n, s) { var x = two ? (s ? 91 : 9) : (s ? 82.4 : 17.6), y = two ? M[i].cy + 4 : 104 - tall(n) / 2; K.hot(X, 'pile' + i + s, x, y, two ? 15 : 30, two ? 20 : Math.max(12, tall(n)), n + ' fish', function () { var g = digits(n); sound('tick'); if (r.hide && !show) { X.say('The fish are covered. Read the number!'); X.wave += 1; return; } fx.note(st, x, y - 4, (g[0] ? g[0] + '·' : '') + g[1] + '·' + g[2], '#fff3b0'); X.say((g[0] ? unit(g[0], 'hundreds') + ', ' : '') + unit(g[1], 'tens') + ' and ' + unit(g[2], 'ones') + '.'); X.wave += 1; }, 9); }); });
        return {
          draw: function () {
            var s = '', open = show || X.won(), teethN = n0 + (X.won() ? 1 : 0);
            r.rows.forEach(function (q, i) {
              var m = M[i], p = d.p[i], side = sideOf(p), y = m.cy, good = open && side === r.ans[i], mood = X.won() ? 'yay' : open && !good ? 'oh' : 'idle', hid = r.hide && !open;
              if (two) { s += pier(0, 37, y + 14, 3.4) + pier(63, 100, y + 14, 3.4) + board(25.4, y, 16.6, 11.4, q[0], r.rows.some(function (z) { return z[0] > 99 || z[1] > 99; }) ? 7.6 : 8.6, X.won()) + board(74.6, y, 16.6, 11.4, q[1], r.rows.some(function (z) { return z[0] > 99 || z[1] > 99; }) ? 7.6 : 8.6, X.won()); [[8.6, q[0], '#5a86c9'], [91.4, q[1], '#c96a7a']].forEach(function (z) { s += '<g transform="translate(' + z[0] + ' ' + (y + 14) + ') scale(.47)">' + (hid ? tarp(40, z[2]) + K.txt(0, -18, '?', 15, '#ffffff') : pile(z[1])) + '</g>'; }); }
              else { s += pier(0, 35.4, 104, 9) + pier(64.6, 100, 104, 9) + board(14.8, y, 27, 14.4, q[0], 11.2, X.won()) + board(85.2, y, 27, 14.4, q[1], 11.2, X.won()); [[17.6, q[0], '#5a86c9'], [82.4, q[1], '#c96a7a']].forEach(function (z) { s += '<g transform="translate(' + z[0] + ' 104)">' + (hid ? tarp(40, z[2]) + K.txt(0, -17.4, '?', 14, '#ffffff') : pile(z[1])) + '</g>'; }); }
              var skin = i ? 'teal' : 'green', wear = i ? '' : X.pick();
              if (hid) s += ripple(50, two ? y + 23 : 99.6, two ? 9 : 17) + barrel(50, two ? y + 23.4 : 100, two ? 12.4 : 32, side || 0, two ? '' : wear);
              else s += (two ? ripple(50, y + 21, 11) + '<g transform="translate(50 ' + (y + 7.6) + ') scale(.62)">' + body(20, teethN / 6, skin, good ? side : 0) + '</g>' : ripple(50, 97, 19) + '<g transform="translate(50 ' + (y + 11) + ')">' + body(36, teethN / 6, skin, good ? side : 0) + '</g>');
              s += '<g transform="translate(50 ' + y + ') scale(' + k + ')">' + (hid ? signs(p, 2.6) : head({ p: p, mood: mood, wear: wear, teeth: teethN, skin: skin, look: side || 0 })) + '</g>';
              if (p == null && X.started()) s += tugs(50, y, k);
              if (open && !X.won() && bad === i) s += K.txt(50, y - 14 * k, '?', 8 * k, '#fff3b0');
            });
            if (X.won() && !two) s += P.ribbon(50, 111.6, 46, r.rows[0].join(' ' + SIGN[r.ans[0]] + ' '), '#e8590c', 5.8);
            return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < r.ans.length; i++) if (sideOf(d.p[i]) !== r.ans[i]) return M[i].at(r.ans[i]); return null; },
          miss: function () {
            show = true; for (var i = 0; i < r.ans.length; i++) if (sideOf(d.p[i]) !== r.ans[i]) break; bad = i; var q = r.rows[i], a = r.ans[i], side = sideOf(d.p[i]), y = M[i].cy, bx = two ? (a > 0 ? 91 : 9) : (a > 0 ? 82.4 : 17.6), by = two ? y - 10 : 96 - tall(Math.max(q[0], q[1]));
            if (r.hide) { fx.boom(st, 'splash', 50, y + 14, { n: 26 }); } fx.shake(st, 0.6);
            if (!a) X.say('Both are ' + q[0] + '! No side is bigger.'); else if (!side) { X.say('Flat means the same. ' + q[0] + ' and ' + q[1] + ' are not!'); } else { X.say('She got the small pile. Captain Gulp takes the big one!'); bird.steal(bx, by); }
            soon(X, 5600, function () { show = false; bad = -1; bird.sit(); }); },
          win: function () {
            X.memo.wins2 = n0 + 1; r.ans.forEach(function (a, i) { X.sk.after(i * 500, function () { var y = M[i].cy, bx = function (s) { return two ? (s > 0 ? 91 : 9) : (s > 0 ? 82.4 : 17.6); }; if (r.hide) fx.boom(st, 'splash', 50, y + 12, { n: 30 }); if (a) gulp(X, [bx(a), two ? y : 80], [50 + a * 6, y], 6); else { gulp(X, [bx(-1), two ? y : 80], [48, y], 3); gulp(X, [bx(1), two ? y : 80], [52, y], 3); } fx.boom(st, 'star', 50, y, { n: 14 }); }); });
            fx.punch(st, 50, 50, 1.05); X.say(two ? 'Yum! Both signs are right.' : n0 < 5 ? 'Yum! Look, a new tooth!' : 'Yum yum!'); }
        };
      }
    },
    // ---------------------------------------------------------------- the mouth is stuck: load a boat that makes it true
    load: {
      how: function (G) { var r = G.r; return [r.dir > 0 ? 'The wide side is on the right. So we need MORE than ' + r.a + '.' : r.dir < 0 ? 'The wide side is at ' + r.a + '. So we need LESS than that.' : 'Two level lines. So we need the same: ' + r.a + '.', { at: 1, say: 'Tap a crate. It jumps on the boat.' }]; },
      lesson: function (G) { var r = G.r, q = digits(r.a), h = r.start || r.sol[0] * 100, v = r.start + r.sol[0] * 100 + r.sol[1] * 10 + r.sol[2]; if (!r.dir) return [r.a + ' is ' + unit(q[0], 'hundreds') + ', ' + unit(q[1], 'tens') + ' and ' + unit(q[2], 'ones') + '.', { at: q[0], say: q[1] ? 'Hundreds match. Now the tens and ones.' : 'Hundreds match. No tens, so skip the trays!' }, { at: q[0] + q[1] + q[2], say: r.a + ' = ' + r.a + '. The same on both sides.' }];
        return [r.dir > 0 ? 'The wide side always goes to more. It is at our boat.' : 'The wide side goes to more. It is at ' + r.a + '.', { at: 1, say: r.start ? 'Both have ' + r.start / 100 + ' hundreds. So count the trays: ' + r.a + ' has ' + unit(q[1], 'tens') + '.' : r.a + ' has ' + unit(q[0], 'hundreds') + '. We load ' + (r.dir > 0 ? 'more.' : 'less.') }, { at: r.sol[0] + r.sol[1] + r.sol[2], say: 'Now it is true: ' + r.a + plain[r.dir] + v + '.' }]; },
      read: function (o, nm) {
        var dir = o.sign === '<' ? 1 : o.sign === '>' ? -1 : o.sign === '=' ? 0 : null, s = o.start || 0; if (dir == null || !int(o.a, 101, 899) || !(s === 0 || (s === Math.floor(o.a / 100) * 100 && dir))) fail(nm + ' needs `a` (101 to 899), `sign` and perhaps `start`, the hundreds of a');
        var q = digits(o.a), sol = dir === 0 ? q : s ? [0, q[1] + dir, 0] : [q[0] + dir, 0, 0], slip = dir === 0 ? [q[0], q[2], q[1]] : s ? [0, q[1] - dir, 0] : [q[0] - dir, 0, 0]; if (sol.concat(slip).some(function (v) { return v < 0 || v > 9; }) || slip.join() === '0,0,0' || sol.join() === '0,0,0' || (dir === 0 && q[1] === q[2])) fail(nm + ': no room for the answer or the slip with these numbers');
        return { a: o.a, dir: dir, start: s, sol: sol, slip: slip }; },
      data: function () { return { q: [0, 0, 0], n: 0 }; },
      say: function () { return 'Load your boat. Make the sign true!'; },
      ask: function (G) { return 'Load the boat so that ' + G.r.a + plain[G.r.dir] + '? is true!'; },
      action: function () { return 'Chomp!'; },
      win: function (G) { return G.r.dir ? 'True! The wide side is at the bigger number.' : 'True! Two level lines: both sides are the same.'; },
      why: function (G) { var r = G.r; return r.dir > 0 ? 'Read the sign: ' + r.a + ' is LESS than your boat. Load more than ' + r.a + '.' : r.dir < 0 ? 'Read the sign: ' + r.a + ' is MORE than your boat. Load less than ' + r.a + '.' : 'Equal means the same. ' + r.a + ' has ' + unit(digits(r.a)[1], 'tens') + '.'; },
      steps: function (G, slip) { return (slip ? G.r.slip : G.r.sol).map(function (n, i) { return { tap: 'c' + i, times: n }; }).filter(function (q) { return q.times; }); },
      check: function (r, d) { return sgn(d.n - r.a) === r.dir; }, trap: function (r, d) { return r.dir ? sgn(d.n - r.a) === -r.dir : d.n === r.slip[0] * 100 + r.slip[1] * 10 + r.slip[2]; }, ready: function (r, d) { return d.q[0] + d.q[1] + d.q[2] > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hist = [], look = false, last = 0, W = [100, 10, 1], base = 95, bird = thief(X, 90, 30, 0.66, true), n0 = grown(X), slid = false, dn = null, sum = function () { return r.start + d.q[0] * 100 + d.q[1] * 10 + d.q[2]; }; d.n = sum();
        var sink = function () { return Math.min(4, d.n / 160); }, art = function (i) { return i === 2 ? fish(0, 0, 1.7, FISH[0]) : box(0, i ? 3 : 4.8, i ? 17 : 13, i ? 5.4 : 9, W[i]); };
        var add = function (i) { if (d.q[i] >= 9) { sound('no'); X.say('Nine is the most that fits. Try another kind.'); X.wave += 1; return; } if (i === 0 && r.start + (d.q[0] + 1) * 100 > 900) { sound('no'); return; } d.q[i] += 1; hist.push(i); d.n = sum(); d.moved = true; look = false; last = W[i]; sound('pop'); fx.boom(st, 'splash', 82, 104, { n: 8, size: 0.6 }); if (X.teach >= 1 || X.help) fx.note(st, 82, 60, d.n, '#fff3b0'); };
        st.zone({ id: 'boat', x: 62, y: 52, w: 37, h: 52, look: 'ghost', layout: 'free', label: 'Your boat', showLabel: false, onDrop: function (sp) { sp.home(); add(sp.value); X.draw(); st.changed(); } });
        [[16, 24], [43, 24], [69, 22]].forEach(function (q, i) { if (i === 0 && r.start) return;
          var sp = X.g(st.sprite({ id: 'c' + i, html: '<svg viewBox="' + -q[1] / 2 + ' -7.500 ' + q[1] + ' 15" style="width:100%;height:100%;overflow:visible">' + D.rect(-q[1] / 2, -6.4, q[1], 14, '#b97a48', 3) + D.rect(-q[1] / 2, -7.4, q[1], 14, '#fffdf2', 3, 'stroke="#c9a27c" stroke-width=".6"') + art(i) + '</svg>', w: q[1], h: 15, x: q[0], y: 114.5, z: 14, drag: true, value: i, kind: 'crate', label: 'Load ' + W[i], tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; X.wave += 1; X.say(X.askFor()); add(i); fx.fly(st, '', [q[0], 110], [82, 72], { html: '<svg viewBox="-10 -10 20 20" style="width:100%">' + art(i) + '</svg>', size: 13, ms: 380, high: 14 }); X.draw(); } }));
          sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; }); });
        X.key('undo', '↩', 90, 15, false, 'Take the last one off the boat', function () { if (!hist.length) { sound('no'); return; } d.q[hist.pop()] -= 1; d.n = sum(); d.moved = hist.length > 0; look = false; last = 0; sound('tick'); }, 6, 114, 13.4);
        return {
          draw: function () {
            var on = X.won() || look, tr = sgn(d.n - r.a) === r.dir, teethN = n0 + (X.won() ? 1 : 0), by = base + sink(), g = P.grad(['#e4574a', '#a8322f']), any = d.n > 0;
            var s = pier(0, 35.4, base, 8) + board(14.8, 45, 27, 13.4, r.a, 10.6, X.won()) + board(85.2, 45, 27, 13.4, any ? d.n : '?', 10.6, X.won()) + '<g transform="translate(17.600 ' + base + ') scale(.9)">' + pile(r.a) + '</g>';
            // the boat, lower in the water with every crate
            s += '<g transform="translate(82.400 ' + by + ') scale(.9)">' + pile(d.n, { pop: last }) + '</g>'; if (r.start) s += D.path('M67 ' + (by - 3) + 'q15 4 31 0', 'none', 'stroke="#fff3d6" stroke-width=".9"') + D.path('M67 ' + (by - 13) + 'q15 4 31 0', 'none', 'stroke="#fff3d6" stroke-width=".9"');
            s += g.def + D.path('M64 ' + (by - 1.4) + 'h36.500l-1 3q-1.600 6.400 -7 6.400h-21q-5.600 0 -7 -6z', g.url, 'stroke="#7a1f22" stroke-width=".5"') + D.path('M64 ' + (by - 1.4) + 'h36.500l-.5 1.900h-35.400z', '#fff3d6') + K.txt(82.4, by + 4.7, 'your boat', 3.7, '#ffffff') + D.path('M60 ' + (base + 10.4) + 'q3 -1.600 6 0t6 0 6 0 6 0 6 0 6 0 6 0', 'none', 'stroke="#fff" stroke-width=".9" opacity=".8"');
            s += ripple(50, 93, 18) + '<g transform="translate(50 56)">' + body(34, teethN / 6, 'green', on && tr ? r.dir : 0) + '</g><g transform="translate(50 45)">' + head({ p: r.dir * 12, mood: X.won() ? 'yay' : look ? 'oh' : 'idle', wear: X.pick(), teeth: teethN, look: 1 }) + '</g>';
            if (X.won()) s += P.ribbon(50, 113, 50, r.a + ' ' + SIGN[r.dir] + ' ' + d.n, '#e8590c', 6); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (sgn(d.n - r.a) === r.dir) return null; for (var i = 0; i < 3; i++) if (d.q[i] < r.sol[i]) return [[16, 43, 69][i] + 3, 119]; return hist.length ? [92, 119] : null; },
          miss: function () { look = true; fx.shake(st, 0.7); var t = r.a + plain[r.dir] + d.n + '?'; if (!r.dir) X.say(t + ' No! ' + reason(r.a, d.n)); else if (d.n === r.a) X.say('Now both are ' + r.a + '. This sign needs ' + (r.dir > 0 ? 'more.' : 'less.')); else { X.say(t + ' No! The wide side found ' + (r.dir > 0 ? 'too few.' : 'the small pile.')); bird.steal(r.dir > 0 ? 18 : 82, 86 - tall(Math.max(r.a, d.n)) * 0.9); } soon(X, 5400, function () { look = false; bird.sit(); }); },
          win: function () { ['c0', 'c1', 'c2', 'undo'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); X.memo.wins2 = n0 + 1; if (r.dir) gulp(X, [r.dir > 0 ? 82 : 18, 78], [50 + r.dir * 6, 45], 6); else { gulp(X, [18, 78], [47, 45], 3); gulp(X, [82, 78], [53, 45], 3); } fx.boom(st, 'star', 50, 45, { n: 14 }); fx.punch(st, 50, 50, 1.05); X.say(r.a + words[r.dir] + d.n + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- two towers of fish and a lift
    floors: {
      how: function (G) { return ['Slide Pickle up to the top floor. Look left and right.', { at: 1, say: 'The same? Go down one floor.' }, { at: G.r.sol.length - 1, say: G.r.ans ? 'Not the same! Pull her mouth to the side with more.' : 'All floors the same? Make the mouth flat.' }]; },
      lesson: function (G) { var r = G.r, f = r.f, l = ['Start at the top. One crate there holds 1,000 fish!'], at = r.ans ? f : 3; if (r.ans && f === 0) return l.concat([{ at: 1, say: unit(Math.max(r.A[0], r.B[0]), 'thousands') + ' and ' + (Math.min(r.A[0], r.B[0]) || 'none') + '. This floor decides!' }, { at: 2, say: 'Wide side to more: ' + comma(r.a) + plain[r.ans] + comma(r.b) + '.' }]); if (r.ans) return l.concat([{ at: 1, say: r.A[0] + ' and ' + r.B[0] + ' thousands. The same, so go down.' }, { at: at + 1, say: r.names[f] + ': ' + r.A[f] + ' and ' + r.B[f] + '. This floor decides!' }, { at: at + 2, say: 'Wide side to more: ' + comma(r.a) + plain[r.ans] + comma(r.b) + '.' }]); return l.concat([{ at: 1, say: 'The same. Go down, floor by floor.' }, { at: 5, say: 'Every floor is the same: ' + comma(r.a) + ' = ' + comma(r.b) + '.' }]); },
      read: function (o, nm) { if (!int(o.a, 100, 9999) || !int(o.b, 100, 9999)) fail(nm + ' needs `a` and `b` (100 to 9999)'); var f4 = function (n) { return [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]; }, A = f4(o.a), B = f4(o.b), i, f = -1, z = -1; for (i = 0; i < 4; i++) if (A[i] !== B[i]) { if (f < 0) f = i; z = i; } if (f >= 0 && f === z && f === 3) fail(nm + ': the ones may not be the only place that differs'); var ans = sgn(o.b - o.a), sol = [], k; for (k = 0; k <= (ans ? f : 3); k++) sol.push({ tap: 'M' + k }); sol.push({ tap: ans ? KEYS[ans] + f : 'M3' });
        return { a: o.a, b: o.b, A: A, B: B, f: f, ans: ans, sol: sol, tf: ans ? (z === f ? 3 : z) : 0, ts: ans ? (z === f ? -ans : sgn(B[z] - A[z])) : 1, names: ['Thousands', 'Hundreds', 'Tens', 'Ones'] }; },
      data: function () { return { f: 3, p: null, open: [0, 0, 0, 1] }; },
      say: function () { return 'Ride the lift from the top. Stop where the floors are not the same!'; },
      ask: function (G) { return 'Which tower has more fish? Start at the top floor!'; },
      action: function () { return 'Chomp!'; },
      win: function (G) { var r = G.r; return r.ans ? 'The ' + r.names[r.f].toLowerCase() + ' decide: ' + comma(r.a) + plain[r.ans] + comma(r.b) + '.' : 'Every floor is the same: ' + comma(r.a) + ' = ' + comma(r.b) + '.'; },
      why: function (G) { var r = G.r; return r.ans ? 'Start at the top, not at the ones. The ' + r.names[r.f].toLowerCase() + ' are not the same.' : 'All four floors are the same. Make the mouth flat.'; },
      steps: function (G, slip) { return slip ? [{ tap: KEYS[G.r.ts] + G.r.tf }] : G.r.sol; },
      check: function (r, d) { return r.ans ? d.f === r.f && sideOf(d.p) === r.ans : sideOf(d.p) === 0; }, trap: function (r, d) { return d.f === r.tf && sideOf(d.p) === r.ts; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, y0 = 42, fh = 15.2, look = false, n0 = grown(X), bird = thief(X, 50, 113.4, 0.72, false), mid = function (f) { return y0 + (f + 0.5) * fh; }, lift = null;
        var ride = function (f) { if (f === d.f) return false; d.f = f; d.p = null; d.moved = false; if (!d.open[f]) { d.open[f] = 1; sound('pop'); fx.boom(st, 'dust', 18, mid(f), { n: 7 }); fx.boom(st, 'dust', 82, mid(f), { n: 7 }); } else sound('tick'); if ((X.teach >= 1 || X.help) && r.A[f] === r.B[f]) fx.note(st, 50, mid(f) - 8, 'same', '#fff3b0'); return true; };
        var bite = function (p) { if (d.p === p) return; var was = sideOf(d.p); d.p = p; d.moved = true; if (sideOf(p) !== was) sound(p ? 'pop' : 'ding'); }, fresh = function () { X.wave += 1; look = false; X.say(X.askFor()); }, done = function () { X.draw(); st.changed(); };
        [0, 1, 2, 3].forEach(function (f) { K.hot(X, 'L' + f, 18, mid(f), 32, 13, r.names[f] + ' on the left', function () { ride(f); bite(-12); }); K.hot(X, 'R' + f, 82, mid(f), 32, 13, r.names[f] + ' on the right', function () { ride(f); bite(12); }); K.hot(X, 'M' + f, 50, mid(f), 12, 13, 'Lift to the ' + r.names[f].toLowerCase(), function () { if (!ride(f)) bite(0); }); });
        // the finger on the lift: up and down rides, left and right opens the mouth
        grab(X, [35, y0, 30, fh * 4], { down: function (p, m) { m.f0 = d.f; fresh(); m.rode = ride(Math.max(0, Math.min(3, Math.floor((p[1] - y0) / fh)))); done(); }, move: function (p) { var f = Math.max(0, Math.min(3, Math.floor((p[1] - y0) / fh))), v = Math.round((p[0] - 50) / 1.1), moved = ride(f); if (Math.abs(v) >= 4) { bite(Math.max(-12, Math.min(12, v))); moved = true; } else if (d.p) { bite(0); moved = true; } if (moved) done(); }, up: function (p, m) { if (m.moved) return; var v = p[0] - 50; if (Math.abs(v) > 5) bite(v > 0 ? 12 : -12); else if (!m.rode) bite(0); done(); } });
        lift = X.g(st.sprite({ html: '', w: 30, h: 26, x: 50, y: mid(3), z: 12, label: 'Pickle in the lift' })); lift.el.style.pointerEvents = 'none'; var wasL = '', lastF = -1;
        var room = function (x, f, n, right) { var s = '', i, y = mid(f) + fh / 2 - 1.6, cx = right ? x + 12.8 : x + 21.2, w = [4.6, 4.4, 4.4, 0][f], h = [4.6, 3.7, 2.3, 0][f], open = d.open[f] || X.won(), tone = ['#ffe9c9', '#e2f0fb', '#fdebcf', '#e3f3dd'][f], g = P.grad([P.dark(tone, 0.12), tone]);
          s += g.def + D.rect(x, mid(f) - fh / 2 + 0.7, 34, fh - 1.4, g.url, 0.8); if (!open) { for (i = 0; i < 6; i++) s += D.rect(x + 0.6, mid(f) - fh / 2 + 1 + i * 2.25, 32.8, 2, i % 2 ? '#a9b3c9' : '#b9c2d6', 0.4); return s + D.rect(x + 14, y - 1.6, 6, 1.4, '#6b7487', 0.7) + D.circ(x + 17, mid(f) - 1, 3.4, '#8f9ab4') + K.txt(x + 17, mid(f) + 0.8, '?', 5, '#fffdf2'); }
          s += D.circ(right ? x + 29.6 : x + 4.6, mid(f), 4, '#fffdf2', 'stroke="#b97a48" stroke-width=".5"') + K.txt(right ? x + 29.6 : x + 4.6, mid(f) + 2.2, n, 6.2, INK); if (!n) return s + D.path('M' + (cx - 11) + ' ' + (mid(f) - 6.2) + 'q3 1 4 4M' + (cx - 11) + ' ' + (mid(f) - 3.4) + 'q2 0 3 1.400M' + (cx - 7.6) + ' ' + (mid(f) - 6.2) + 'q0 3 -3.400 5', 'none', 'stroke="#9aa3b8" stroke-width=".35"') + K.txt(cx, mid(f) + 1.4, 'empty', 4, '#8d7b6a');
          for (i = 0; i < n; i++) { var c = i % 5, rw = Math.floor(i / 5), m = rw ? n - 5 : Math.min(5, n), px = cx + (c - (m - 1) / 2) * (f === 3 ? 4.9 : w + 0.4), py = y - rw * (f === 3 ? 4 : h + 1.4); s += f === 3 ? fish(px, py - 1.6, 0.68, FISH[i % 3], right) : box(px, py, w, h, [1000, 100, 10][f], false); } return s; };
        return {
          draw: function () {
            var side = sideOf(d.p), g = P.grad(['#c98a5f', '#a5653f']), s = g.def, i, teethN = n0 + (X.won() ? 1 : 0), good = r.ans ? d.f === r.f && side === r.ans : side === 0;
            // the towers and the shaft between them
            s += perch(50, 118) + D.rect(0, 105, 100, 4, P.dark(L[6], 0.35), 1) + D.rect(0, 103, 100, 3, L[6], 1); [0, 65].forEach(function (x) { s += D.rect(x + 0.4, y0 - 2, 34.4, fh * 4 + 3.4, g.url, 1.2, 'stroke="#6b3d22" stroke-width=".5"') + D.poly([[x - 1, y0 - 1.6], [x + 36.2, y0 - 1.6], [x + 33, y0 - 4.6], [x + 2.2, y0 - 4.6]], '#4f7fb5'); });
            s += D.rect(35, y0 - 2, 30, fh * 4 + 3.4, 'rgba(46,38,70,.78)', 0) + D.line(39, y0 - 2, 39, 104, '#8f86ad', 0.5) + D.line(61, y0 - 2, 61, 104, '#8f86ad', 0.5) + D.line(50, y0 - 2, 50, mid(d.f) - 5, '#e8dcc0', 0.7);
            for (i = 0; i < 4; i++) { s += room(0.6, i, r.A[i], false) + room(65.4, i, r.B[i], true) + D.line(36, y0 + i * fh, 64, y0 + i * fh, 'rgba(255,255,255,.2)', 0.3); if (i !== d.f) { var nw = r.names[i].length * 2.5 + 2; s += D.rect(50 - nw / 2, mid(i) - 3, nw, 6, '#3f3656', 1.6) + K.txt(50, mid(i) + 1.4, r.names[i].toLowerCase(), 4.4, '#fff3d6'); } if (X.won() && (i === r.f || !r.ans)) s += D.rect(0.8, mid(i) - fh / 2 + 0.7, 98.4, fh - 1.4, 'none', 1.4, 'stroke="#ffd45c" stroke-width="1.100" class="k-glow"'); }
            s += board(18, 32.6, 31, 9.6, comma(r.a), 8, X.won()) + board(82, 32.6, 31, 9.6, comma(r.b), 8, X.won()) + D.rect(38.6, 27.2, 22.8, 11.4, '#8a5128', 3, 'stroke="#5e3416" stroke-width=".7"') + (side == null ? K.txt(50, 35.6, '?', 7.4, '#fff0c2') : '<g transform="translate(50 32.900) scale(.52)">' + signs(d.p, 3.2) + '</g>');
            var h = '<svg viewBox="-20.800 -20 41.600 36" style="width:100%;height:100%;overflow:visible">' + D.path('M-17 9h34l-2.400 6h-29.200z', '#8a5128', 'stroke="#5e3416" stroke-width=".6"') + D.rect(-17.6, 7.6, 35.2, 2.4, '#d29a5c', 1) + head({ p: d.p, mood: X.won() ? 'yay' : look && !good ? 'oh' : 'idle', wear: X.pick(), teeth: teethN, look: 0 }) + '</svg>'; if (h !== wasL) { wasL = h; lift.set({ html: h, w: 30, h: 26 }); } if (lastF !== d.f) { lift.moveTo(50, mid(d.f) - 0.4, { jump: lastF < 0 }); lastF = d.f; }
            return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var f = r.ans ? r.f : 3; if (!d.open[0]) return [52, mid(0) + 4]; if (d.f < f) return [52, mid(d.f + 1) + 4]; if (d.f > f) return [52, mid(f) + 4]; return sideOf(d.p) === r.ans ? null : r.ans ? [50 + r.ans * 11 + 3, mid(f) + 5] : [54, mid(f) + 5]; },
          miss: function () { look = true; fx.shake(st, 0.6); var side = sideOf(d.p), f = d.f; if (!r.ans) X.say('Look at every floor. No side has more!'); else if (!side) X.say('Flat means the same. Is every floor the same?'); else if (f === r.f) { X.say(r.A[f] + ' or ' + r.B[f] + '? She bit the small side!'); bird.steal(r.ans > 0 ? 82 : 18, mid(f) - 4); } else if (r.A[f] === r.B[f]) X.say('This floor is the same on both sides. Find one that is not!'); else { X.say('A tiny snack! A floor higher up has bigger crates.'); bird.steal(r.ans > 0 ? 82 : 18, mid(r.f) - 4); } soon(X, 5600, function () { look = false; bird.sit(); }); },
          win: function () { X.memo.wins2 = n0 + 1; var f = r.ans ? r.f : 3; if (r.ans) gulp(X, [r.ans > 0 ? 80 : 20, mid(f)], [50 + r.ans * 5, mid(f)], 6); else { gulp(X, [20, mid(f)], [46, mid(f)], 3); gulp(X, [80, mid(f)], [54, mid(f)], 3); } fx.boom(st, 'star', 50, mid(f), { n: 14 }); fx.punch(st, 50, mid(f), 1.05); X.say(comma(r.a) + words[r.ans] + comma(r.b) + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- two long barges: line up the places first
    barge: {
      how: function (G) { var r = G.r; return ['Slide each barge to the wall. Now the places line up.', { at: r.go[0] + r.go[1], say: r.ans ? 'Pull the mouth open to the bigger number.' : 'All the same? Make the mouth flat.' }]; },
      lesson: function (G) { var r = G.r, m = r.go[0] + r.go[1], f = r.off, long = r.A.length !== r.B.length; return ['Every number starts at the ones, by the wall.', { at: m, say: !r.ans ? 'Read down each post. Every crate is the same.' : long ? comma(Math.max(r.a, r.b)) + ' has ' + unit(f.big, f.name) + '. The other has none!' : 'From the left, the first change: ' + f.x + ' and ' + f.y + ' ' + f.name + '.' }, { at: m + 1, say: 'So ' + comma(r.a) + plain[r.ans] + comma(r.b) + '.' }]; },
      read: function (o, nm) { if (!int(o.a, 1000, 999999) || !int(o.b, 1000, 999999)) fail(nm + ' needs `a` and `b` (1,000 to 999,999)'); var A = String(o.a), B = String(o.b), ans = sgn(o.b - o.a), go = [6 - A.length, 6 - B.length]; return { a: o.a, b: o.b, A: A, B: B, ans: ans, go: go, off: firstOff(o.a, o.b), slip: ans ? -ans : 1 }; },
      data: function (G) { return { o: G.r.go.slice(), p: [null] }; },
      say: function () { return 'Push the barges to the wall. Then set the mouth!'; },
      ask: function () { return 'Which barge brings more fish? Line them up first!'; },
      action: function () { return 'Chomp!'; },
      win: function (G) { var r = G.r; return comma(r.a) + plain[r.ans] + comma(r.b) + '. ' + (!r.ans ? 'Every place is the same.' : r.A.length !== r.B.length ? 'More places, bigger number.' : 'The ' + r.off.name + ' decide.'); },
      why: function (G) { var r = G.r; return !r.ans ? 'Every post has the same two crates. The same means flat.' : r.A.length !== r.B.length ? 'Count the crates first. ' + comma(r.a) + ' has ' + r.A.length + '. ' + comma(r.b) + ' has ' + r.B.length + '.' : 'Read from the left. ' + reason(r.a, r.b); },
      steps: function (G, slip) { var r = G.r; return slip ? [{ tap: KEYS[r.slip] + 0 }] : [{ tap: 'S0', times: r.go[0] }, { tap: 'S1', times: r.go[1] }].filter(function (q) { return q.times; }).concat([{ tap: KEYS[r.ans] + 0 }]); },
      check: function (r, d) { return !d.o[0] && !d.o[1] && sideOf(d.p[0]) === r.ans; }, trap: function (r, d) { return sideOf(d.p[0]) === r.slip; }, ready: function (r, d) { return d.p[0] != null; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, cw = 15, x0 = 4.4, lane = [43.4, 62.4], N = [r.A, r.B], look = false, slide = [null, null], n0 = grown(X), M = mouth(X, 0, 50, 95, 0.86), bird = thief(X, 12, 114, 0.74, false), HOT = [], CC = ['#ff9a4a', '#f2b03d', '#3f8fd0', '#d8574a', '#8a5fc0', '#2f9a78'];
        var place = function (i) { return look || X.won() ? 0 : slide[i] == null ? d.o[i] : slide[i]; }, left = function (i) { return x0 + (6 - N[i].length - place(i)) * cw; }, clunk = function (i) { sound('ding'); fx.boom(st, 'splash', 95, lane[i] + 12, { n: 16, size: 0.8 }); fx.shake(st, 0.4); if (!d.o[0] && !d.o[1] && (X.teach >= 1 || X.help)) fx.note(st, 60, 60, 'lined up!', '#fff3b0'); };
        [0, 1].forEach(function (i) {
          var bump = function (v) { slide[i] = v; X.sk.after(260, function () { if (slide[i] === v) { slide[i] = null; X.draw(); } }); }, push = function () { if (!d.o[i]) { sound('toot'); fx.note(st, 90, lane[i], 'toot!', '#fff3b0'); bump(-0.12); return; } d.o[i] -= 1; if (!d.o[i]) clunk(i); else sound('pop'); };
          HOT.push(K.hot(X, 'S' + i, 50, lane[i] + 6, 13, 12, 'Push this barge to the wall', push));
          grab(X, [2, lane[i] - 1, 96, 16], { down: function (p, m) { m.on = p[0] > left(i) - 1 && p[0] < left(i) + N[i].length * cw + 1; m.o0 = d.o[i]; if (!m.on) K.nope(st, p[0], p[1]); else { X.wave += 1; look = false; X.say(X.askFor()); } }, move: function (p, m) { if (!m.on || !m.moved) return; slide[i] = Math.max(-0.12, Math.min(6 - N[i].length + 0.12, m.o0 - (p[0] - m.p[0]) / cw)); var v = Math.max(0, Math.round(slide[i])); if (v !== d.o[i]) { d.o[i] = v; if (v) sound('tick'); else clunk(i); } X.draw(); }, up: function (p, m) { if (!m.on) return; if (!m.moved) push(); else if (slide[i] != null) bump(slide[i]); X.draw(); st.changed(); } });
        });
        return {
          draw: function () {
            var s = '', i, j, side = sideOf(d.p[0]), docked = !place(0) && !place(1), show = docked && (X.won() || look || X.teach >= 2 || X.help), teethN = n0 + (X.won() ? 1 : 0), lead = r.off ? 5 - r.off.i : -1;
            HOT.forEach(function (sp, k) { var nx = left(k) + N[k].length * cw / 2; if (sp.x !== nx) sp.moveTo(nx, lane[k] + 6, { jump: true }); });
            if (show && lead >= 0) s += D.rect(x0 + lead * cw + 0.3, 29.4, cw - 0.6, 50, 'rgba(255,230,140,.3)', 2, 'stroke="#ffd45c" stroke-width=".9" class="k-glow"');
            // the posts: what a crate in this place is worth
            for (i = 0; i < 6; i++) { s += D.line(x0 + (i + 0.5) * cw, 36, x0 + (i + 0.5) * cw, 80, 'rgba(255,255,255,.35)', 0.4, 'stroke-dasharray="1 1.4"') + D.rect(x0 + i * cw + 0.5, 30.8, cw - 1, 6, '#7a4a2a', 1.2) + D.rect(x0 + i * cw + 0.5, 30, cw - 1, 6, '#e0ab6b', 1.2) + K.txt(x0 + (i + 0.5) * cw, 34.4, comma(Math.pow(10, 5 - i)), i ? 3.7 : 3.1, '#4a2408'); }
            s += D.rect(x0 + 6 * cw, 38, 7, 43, P.dark(L[6], 0.2), 0.8, 'stroke="#2f2430" stroke-width=".5"') + D.rect(x0 + 6 * cw, 38, 7, 2.4, P.light(L[6], 0.2), 0.8);
            [0, 1].forEach(function (k) {
              var y = lane[k], n = N[k].length, w = n * cw, x = left(k), h = P.grad(['#5b6ea8', '#2c3767']); if (docked && n < 6) for (j = 0; j < 6 - n; j++) s += D.rect(x0 + j * cw + 1, y + 1, cw - 2, 10, 'rgba(10,20,50,.3)', 1.4, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.400 1.200" opacity=".9"') + (show ? K.txt(x0 + (j + 0.5) * cw, y + 7.8, 'none', 4, '#fff3d6') : '');
              s += h.def + D.path('M' + (x - 1.4) + ' ' + (y + 11) + 'h' + (w + 1.4) + 'v2.600q0 2.200 -2 2.200h-' + (w - 3) + 'q-2.400 0 -3.400 -4.800z', h.url, 'stroke="#1b2347" stroke-width=".4"') + D.rect(x - 1.2, y + 11, w + 1.2, 1, '#ffd98a', 0.4);
              for (j = 0; j < n; j++) { var pl = n - 1 - j, c = CC[pl], g = P.grad([P.light(c, 0.28), c, P.dark(c, 0.2)]), cx = x + j * cw; s += g.def + fish(cx + 4, y + 0.4, 0.66, FISH[j % 3]) + fish(cx + 10, y + 0.4, 0.66, FISH[(j + 1) % 3], true) + D.rect(cx + 0.7, y + 1.4, cw - 1.4, 9.8, g.url, 1, 'stroke="' + P.dark(c, 0.4) + '" stroke-width=".5"') + D.rect(cx + 1.4, y + 2, cw - 2.8, 0.8, '#fff', 0.4, 'opacity=".4"') + '<g style="paint-order:stroke" stroke="' + P.dark(c, 0.45) + '" stroke-width="1.600" stroke-linejoin="round">' + K.txt(cx + cw / 2, y + 9.6, N[k].charAt(j), 8.8, '#ffffff') + (pl === 3 ? K.txt(cx + cw, y + 11.4, ',', 9, '#ffffff') : '') + '</g>'; }
              s += D.path('M1 ' + (y + 15.6) + 'q3 -1.500 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0 6 0', 'none', 'stroke="#bfe6ff" stroke-width=".6" opacity=".55"');
            });
            s += board(16.8, 95, 32, 12.4, comma(r.a), r.A.length > 5 ? 7.4 : 8, X.won()) + board(83.2, 95, 32, 12.4, comma(r.b), r.B.length > 5 ? 7.4 : 8, X.won()) + D.text(16.8, 105.4, 'top barge', 3.8, '#ffffff', 'middle', '#0f2748') + D.text(83.2, 105.4, 'bottom barge', 3.8, '#ffffff', 'middle', '#0f2748');
            s += perch(12, 118.8) + ripple(50, 110, 13) + '<g transform="translate(50 101) scale(.7)">' + body(18, teethN / 6, 'green', 0) + '</g><g transform="translate(50 95) scale(.86)">' + head({ p: d.p[0], mood: X.won() ? 'yay' : look ? 'oh' : 'idle', wear: X.pick(), teeth: teethN, look: 0 }) + '</g>'; if (d.p[0] == null && X.started() && (docked || X.teach < 1)) s += tugs(50, 95, 0.86); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < 2; i++) if (d.o[i]) return [left(i) + N[i].length * cw / 2 + 3, lane[i] + 11]; return sideOf(d.p[0]) === r.ans ? null : M.at(r.ans); },
          miss: function () { var side = sideOf(d.p[0]), un = d.o[0] || d.o[1], f = r.off; look = true; fx.shake(st, 0.6); if (un) { sound('ding'); fx.boom(st, 'splash', 95, 58, { n: 20 }); }
            if (side === r.ans) X.say('Good side! Now push both barges to the wall.'); else if (!r.ans) X.say('Lined up, every post has the same crates!'); else if (!side) X.say('Flat means the same. Look at the yellow post!'); else { X.say(r.A.length !== r.B.length ? 'Look at the yellow post. Only one barge has a crate there!' : 'Look at the yellow post: ' + f.x + ' and ' + f.y + '!'); bird.steal(x0 + (5 - f.i + 0.5) * cw, lane[r.ans > 0 ? 1 : 0] - 4); } soon(X, 6200, function () { look = false; bird.sit(); }); },
          win: function () { X.memo.wins2 = n0 + 1; var end = r.off ? 5 - r.off.i : 5, i; for (i = Math.max(0, 6 - Math.max(r.A.length, r.B.length)); i <= end; i++) (function (k, j) { X.sk.after(80 + j * 240, function () { var hit = r.off && k === end; sound(hit ? 'ding' : 'tick'); fx.note(st, x0 + (k + 0.5) * cw, 58, hit ? '!' : '=', hit ? '#ffd45c' : '#ffffff'); if (hit) fx.boom(st, 'firework', x0 + (k + 0.5) * cw, lane[r.ans > 0 ? 1 : 0] + 6, { colors: ['#ffe082', '#ffffff', '#8fd8c4'], size: 0.8 }); }); })(i, i); gulp(X, [r.ans < 0 ? 18 : 82, 80], [50 + r.ans * 5, 94], 6); X.say(comma(r.a) + words[r.ans] + comma(r.b) + '.'); }
        };
      }
    }
  };

  S.shell.add('crocgate', function (spec) {
    PLACE = LOOKS[spec.place] ? spec.place : 'morning'; L = LOOKS[PLACE];
    var of = function (name) { return function (G, slip) { return MODES[G.r.kind][name](G, slip); }; }, cfg = {
      picks: ['🎀', '🎩', '👑', '🧢', '🌸', '🎓'], pickKey: 'hats', pickLabel: 'Put this on Pickle', lines: ['Pick a hat for Pickle!', 'Tickle her tummy 3 times!'], intro: 'Pick a hat for Pickle the croc. Tickle her tummy.',
      host: '🐊', hostLabel: 'Pickle the baby croc', emoji: '🐊', done: 'Pickle has a mouth full of teeth!', last: 'Last snack. You can do it!', askSize: 4.7, cheerAt: /floors|barge/.test((spec.rounds && spec.rounds[0] || {}).kind) ? [50, 116] : [20, 30],
      read: function (o, name) { var k = o.kind || 'jaw'; if (!MODES[k]) fail(name + ' has an unknown `kind`'); var m = MODES[k].read(o, name); m.kind = k; return m; },
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var m = MODES[r.kind]; return m.ready ? m.ready(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), giggle = 0;
        var toy = function (n) { return '<svg viewBox="-22 -26 44 70" style="width:100%;height:100%;overflow:visible;pointer-events:none"><g transform="translate(0 9)">' + body(34, 0, 'green', n % 2 ? 1 : n ? -1 : 0) + '</g>' + head({ p: n ? (n % 2 ? 9 : 0) : null, mood: n ? 'yay' : 'idle', wear: X.pick(), teeth: 0 }) + '</svg>'; };
        X.play({ html: toy(0), w: 44, h: 70, x: 50, y: 66, label: 'Pickle, a ticklish baby croc', hand: [56, 88], onTap: function (n, sp) { giggle = n; sp.set({ html: toy(n), w: 44, h: 70 }); fx.boom(st, 'bubble', 50, 60, { n: 10 }); fx.note(st, 50 + (n % 2 ? 22 : -22), 50, ['', 'hee!', 'hee hee!', 'ha!'][n] || 'ha!', '#fff3b0'); } });
        var h = MODES[X.r.kind].scene(X), draw = h.draw, win = h.win;
        h.begin = function () { (X.areas || []).forEach(function (el) { el.style.pointerEvents = 'auto'; }); };
        h.draw = function () { V.set(X.started() ? draw() : X.step() ? ripple(50, 98, 16) : ripple(50, 96, 15) + '<g transform="translate(50 62)">' + body(34, 0, 'green', 0) + '</g><g transform="translate(50 52)">' + head({ p: null, mood: 'idle', teeth: 0 }) + '</g>'); };
        h.win = function () { win(); if (X.index === X.total - 1) X.sk.after(700, function () { fx.finale(X, ['#a5dc6a', '#ffd45c', '#ff9fae']); }); };
        return h;
      }
    };
    ['data', 'say', 'ask', 'win', 'why', 'steps', 'lesson', 'how', 'action'].forEach(function (k) { cfg[k] = of(k); });
    return K.build('crocgate', spec, cfg);
  });
})();
