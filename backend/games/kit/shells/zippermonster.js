/* Sidekick game shell: zippermonster. Zipper Monster. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Monsters are always cold, and Zipp's shop keeps them warm. Every coat is quilted in equal panels, every zipper has equal teeth.
     kind: 'coat'  which number fits BOTH bottoms? The left half has as many panels as one bottom number, the right half as the other. A zipper with n teeth
                   closes only when a tooth meets every seam on both sides. The smallest one is sold out, and any other common number is just as good.
                   Then the child pulls a button up each side: 2/3 is 16 of 24 teeth.
                     { kind: 'coat', left: [2, 3], right: [1, 4], sold: 12, stock: [9, 24, 16], ask }      stock: 2 to 4 numbers up to 48, at least one of them fits
                     The slip is the board "none fits": hang it on the coat, and the monster walks out into the snow with an open coat.
                     on: 24        that zipper of the stock hangs in the coat already. May it stay? The child sets the buttons, or takes another one.
                     none: true    this time no zipper in the stock fits both sides, and the board is right. The slip is a zipper that fits one side only.
     kind: 'bag'   two monsters in one long sleeping bag, cap to cap. Their bodies are wholes and their caps are the parts, drawn to scale. The child tucks them in and
                   orders a zipper: so many wholes, so many small bits. It runs along the bag and closes exactly that much.
                     { kind: 'bag', a: [2, 1, 2], b: [1, 2, 3], trap: [3, 1], ask }                         2 1/2 and 1 2/3. trap: wholes and bits (sixths here) the slip orders
                     Up to 11 wholes together, up to 8 each. den (the bits) makes itself, or give one: up to 12.
                     ordered: true      both are in the bag and the trap is ordered already. The child mends it. ordered: 'right': the order is right (spares only)
   Round keys: kind, left, right, sold, stock, on, none; a, b, den, trap, ordered; ask, why, win, say, hint or hints, teach, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), buttons (six emoji), place ('shop' | 'camp'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PLACE = 'shop', INK = '#33214d';
  var FUR = [['#59b8e8', '#ffd166'], ['#ff9f5c', '#7ad3a8'], ['#8fd05a', '#ff8fb0'], ['#b48cf2', '#ffc24a'], ['#ff7f9e', '#6fd0e0']];
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, lcm = function (a, b) { return a * b / gcd(a, b); };

  // a furry ball outline: n tufts, center 0, 0
  var fur = function (rx, ry, n, k) { var s = '', i; for (i = 0; i < n; i++) { var a = i / n * 6.2832, b = (i + 0.5) / n * 6.2832, c = (i + 1) / n * 6.2832; s += (i ? '' : 'M' + (Math.cos(a) * rx).toFixed(2) + ' ' + (Math.sin(a) * ry).toFixed(2)) + 'Q' + (Math.cos(b - 0.06) * (rx + k * 1.6)).toFixed(2) + ' ' + (Math.sin(b - 0.06) * (ry + k * 1.6)).toFixed(2) + ' ' + (Math.cos(b) * (rx + k)).toFixed(2) + ' ' + (Math.sin(b) * (ry + k)).toFixed(2) + 'L' + (Math.cos(c) * rx).toFixed(2) + ' ' + (Math.sin(c) * ry).toFixed(2); } return s + 'Z'; };
  // the head of a monster around x, y, about 26 wide. kind: 0 horns, 1 ears, 2 one eye, 3 antennas, 4 mohawk. mood: happy, wow, sleep, cold
  var beast = function (x, y, s, c, kind, mood) {
    var g = P.grad([P.light(c, 0.4), c, P.dark(c, 0.2)], 'ball'), o = '', cold = mood === 'cold', eye = function (ex, r) { return mood === 'sleep' ? D.path('M' + (ex - r) + ' -1q' + r + ' ' + r * 0.9 + ' ' + 2 * r + ' 0', 'none', 'stroke="' + INK + '" stroke-width="1"') : D.circ(ex, -1.4, r, '#ffffff') + D.circ(ex + 0.4, mood === 'wow' ? -2 : -1, r * (mood === 'wow' ? 0.4 : 0.56), INK) + D.circ(ex + r * 0.42, -2.1, r * 0.2, '#ffffff'); };
    if (kind === 0) o += D.path('M-8 -8q-4.600 -3.400 -3.600 -8 3.600 1.200 6.600 5.600zM8 -8q4.600 -3.400 3.600 -8 -3.600 1.200 -6.600 5.600z', '#fff0c9', 'stroke="#d8b06a" stroke-width=".5"');
    if (kind === 1) o += D.oval(-9, -10, 3.4, 5, c, 'transform="rotate(-28 -9 -10)"') + D.oval(9, -10, 3.4, 5, c, 'transform="rotate(28 9 -10)"') + D.oval(-9, -10, 1.6, 3, '#ffc0d0', 'transform="rotate(-28 -9 -10)"') + D.oval(9, -10, 1.6, 3, '#ffc0d0', 'transform="rotate(28 9 -10)"');
    if (kind === 3) o += D.path('M-4 -10q-2 -6 -6 -7M4 -10q2 -6 6 -7', 'none', 'stroke="' + P.dark(c, 0.2) + '" stroke-width="1.1"') + D.circ(-10, -17, 1.8, '#ffd166') + D.circ(10, -17, 1.8, '#ffd166');
    if (kind === 4) o += D.path('M-5 -9l1 -7 2.400 4 1.600 -6 1.600 6 2.400 -4 1 7z', P.dark(c, 0.25));
    o += g.def + D.path(fur(11, 10, 20, 1.6), g.url) + (kind === 2 ? eye(0, 4.2) : eye(-4, 3) + eye(4.2, 3)) + D.oval(-8, 3, 1.7, 1.1, '#ff6f91', 'opacity=".5"') + D.oval(8, 3, 1.7, 1.1, '#ff6f91', 'opacity=".5"');
    o += mood === 'sleep' ? D.oval(0.4, 5, 1.3, 1, INK) : mood === 'wow' ? D.oval(0, 5.2, 2.1, 2.4, INK) : cold ? D.path('M-4.500 4.600l1.500 1.200 1.500 -1.200 1.500 1.200 1.500 -1.200 1.500 1.200 1.500 -1.200', 'none', 'stroke="' + INK + '" stroke-width="1"') : D.path('M-5 3.600q5 1.800 10 0 -.8 5 -5 5t-5 -5z', INK) + D.path('M-3.200 4.200l1 2 1 -1.800zM1.400 4.400l1 1.800 1 -2z', '#ffffff') + D.path('M-1.800 7.600q1.800 -1.600 3.600 0 -1.800 1.400 -3.600 0z', '#ff7a95');
    return P.at(x, y, s, '<g' + (cold ? ' class="k-shake" style="animation-iteration-count:12"' : '') + '>' + o + '</g>');
  };
  var pine = function (x, y, s) { return P.pine(x, y, s, '#2b6f7f') + D.path('M' + x + ' ' + (y - 17 * s) + 'l' + 2.6 * s + ' ' + 4 * s + 'q' + -2.6 * s + ' ' + 1.4 * s + ' ' + -5.2 * s + ' 0z', '#ffffff', 'opacity=".9"'); };

  K.look('zippermonster', { world: 'none|none|0||pluck|1', host: '👾', fx: 'zing',
    face: function (mood) { return D.path('M6 100q2 -26 24 -30h40q22 4 24 30z', '#ff6b8b') + D.rect(46, 66, 8, 40, '#ffe3ea') + D.path('M50 70v34', 'none', 'stroke="#8a93b0" stroke-width="4" stroke-dasharray="1.500 1.800"') + beast(50, 50, 2.7, '#59b8e8', 0, mood === 'oh' ? 'wow' : 'happy') + D.oval(50, 78, 25, 5, '#fff3f6'); },
    art: function (p) {
      var T = p.T, y = p.top, s = '', i, g;
      if (PLACE === 'camp') {
        g = P.grad(['#101a4e', '#28408a', '#6f7fc9', '#c9c2ee']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y + 34), 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
        s += D.path('M-5 ' + (y + 18) + 'q20 -26 46 -14t64 -20v14q-34 26 -62 16t-48 14z', '#58f0b8', 'opacity=".22"') + D.path('M-5 ' + (y + 28) + 'q30 -20 54 -10t56 -16v8q-30 20 -56 13t-54 14z', '#c08bff', 'opacity=".25"') + P.moon(88, 12, 5);
        s += P.mountain(18, y + 46, 50, 26, '#6474b8') + P.mountain(80, y + 46, 58, 30, '#5a69ae') + D.path('M0 ' + (y + 40) + 'q24 -7 50 -1t50 -3v' + T + 'H0z', '#e9f1ff'); [[5, 44, 0.9], [14, 41, 0.6], [90, 42, 0.8], [97, 46, 1]].forEach(function (q) { s += pine(q[0], y + q[1], q[2]); });
        g = P.grad(['#f8fbff', '#c4d4f5']); return s + g.def + D.path('M0 ' + (y + 47) + 'q30 5 58 0t42 1v' + T + 'H0z', g.url) + D.path('M0 ' + (y + 82) + 'q26 -4 50 0t50 -1', 'none', 'stroke="#a9bfe8" stroke-width=".7"');
      }
      g = P.grad(['#5a3b8c', '#8e5fb8', '#d9a0cf']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 9; i++) for (var j = 0; j < 9; j++) s += '<g opacity=".13">' + D.path('M' + (i * 12.5 + (j % 2 ? 6 : 0)) + ' ' + (j * 14 + 4) + 'l3 3 -3 3 -3 -3z', '#ffffff') + '</g>';
      g = P.grad(['#ffcf87', '#d98f4a']); s += g.def + D.rect(0, y + 97, 100, T, g.url) + D.rect(0, y + 96, 100, 1.8, '#fff0cf'); for (i = 0; i < 8; i++) s += D.line(i * 14 + 4, y + 98, i * 16 - 6, T, '#b9702f', 0.4, 'opacity=".5"');
      s += D.oval(50, y + 101, 30, 4.4, '#ff7fa0') + D.oval(50, y + 101, 25, 3.4, '#ffb3c6'); [0, 100].forEach(function (x) { [61, 80, 98].forEach(function (h) { s += D.rect(x ? 79 : 0, y + h, 21, 2, '#a5642c', 0.6) + D.rect(x ? 79 : 0, y + h, 21, 0.7, '#f3b877', 0.3); }); }); return s;
    } });

  // a spool of zipper with n teeth: a real strip of teeth hangs out of it
  var spool = function (n, c) { var g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.2)], 'flat'), i, t = ''; for (i = 0; i < 9; i++) t += D.rect(-7 + i * 1.55, -6.2, 0.9, 1.7, '#e8ecf6', 0.3) + D.rect(-7 + i * 1.55, 4.7, 0.9, 1.7, '#e8ecf6', 0.3); return '<svg viewBox="-9 -8 18 16" style="width:100%;height:100%;overflow:visible">' + g.def + D.oval(0, 7, 8, 1.2, 'rgba(30,10,40,.3)') + D.rect(-7.6, -6.4, 15.2, 13, g.url, 2, 'stroke="#ffffff" stroke-width=".5"') + t + D.circ(0, 0.1, 4.6, '#fffaf0') + K.txt(0, 2.1, n, 5.6, INK) + '</svg>'; };
  var tagFrac = function (x, y, a, b, c) { return D.rect(x - 5.6, y - 7, 11.2, 14, '#fffaf0', 2, 'stroke="' + c + '" stroke-width="1"') + D.circ(x, y - 5.2, 0.7, c) + D.frac(x, y + 0.6, a, b, 5, INK); };
  // run a small film: fn(0..1) in n frames
  var film = function (X, ms, fn, end) { var n = 16, i, me = X.reel = (X.reel || 0) + 1; if (fx.calm) { fn(1); X.draw(); if (end) end(); return; } for (i = 1; i <= n; i++) (function (k) { X.sk.after(ms * k / n, function () { if (X.reel !== me) return; fn(k / n); X.draw(); if (k === n && end) end(); }); })(i); };

  var MODES = {
    // ---------------------------------------------------------------- a coat with two different halves
    coat: {
      say: function (G) { return G.r.on && !G.demo ? 'Keep it, or drag another one. Then pull both buttons up.' : 'Drag a zipper or the board onto the coat. Then pull both buttons up.'; }, action: 'Zip it!',
      how: function (G) { var r = G.r; return r.none ? ['Try each number: do both bottoms go into it?', 'If none of them fits, the board says so.'] : ['A tooth must meet every seam, left and right.', { at: 1, say: 'Pull each button up to its fraction.' }]; },
      lesson: function (G) { var r = G.r, n = r.best, p = r.left[1], q = r.right[1]; if (r.none) return ['Try each one: do ' + p + ' and ' + q + ' both go into it?', { at: 1, say: r.stock.slice(0, 2).map(function (v) { return v % p ? p + ' does not go into ' + v + '.' : q + ' does not go into ' + v + '.'; }).join(' ') + ' None fits!' }]; return [r.sold + ' is not the only one. Do ' + p + ' and ' + q + ' both go into ' + n + '?', { at: 1, say: n + ' ÷ ' + p + ' = ' + n / p + ', ' + n + ' ÷ ' + q + ' = ' + n / q + '. Yes! Every seam gets a tooth.' }, { at: 3, say: '{' + r.left[0] + '/' + p + '} is {' + r.left[0] * n / p + '/' + n + '}, {' + r.right[0] + '/' + q + '} is {' + r.right[0] * n / q + '/' + n + '}. Same spots, new names!' }]; },
      steps: function (G, slip) { var r = G.r, n = r.best, near = function (q, m) { return Math.max(1, Math.round(q[0] * m / q[1])) / m; }; if (r.none && slip) return [{ drag: 'z' + r.half, to: 'coat' }, { drag: 'bl', toXY: [36, 98 - 52 * near(r.left, r.half)] }, { drag: 'br', toXY: [64, 98 - 52 * near(r.right, r.half)] }]; return slip || r.none ? [{ drag: 'only', to: 'coat' }] : (r.on === n && !G.demo ? [] : [{ drag: 'z' + n, to: 'coat' }]).concat([ { drag: 'bl', toXY: [36, 98 - 52 * r.left[0] / r.left[1]] }, { drag: 'br', toXY: [64, 98 - 52 * r.right[0] / r.right[1]] }]); },
      data: function (r, demo) { return { n: r.on && !demo ? r.on : 0, l: 0, r: 0 }; },
      check: function (r, d) { return r.none ? d.n === -1 : d.n > 0 && d.n % r.both === 0 && d.l * r.left[1] === r.left[0] * d.n && d.r * r.right[1] === r.right[0] * d.n; }, trap: function (r, d) { return r.none ? d.n > 0 && (d.n % r.left[1] === 0 || d.n % r.right[1] === 0) : d.n === -1; }, ready: function (r, d) { return d.n === -1 || (d.n > 0 && d.l > 0 && d.r > 0); },
      win: function (G, d) { var r = G.r, n = r.best; if (r.none) return 'None of these fits both. A new ' + r.sold + ' is here!'; var f = function (q) { return '{' + q[0] + '/' + q[1] + '}'; }, up = function (q) { return f(q) + ' = {' + q[0] * n / q[1] + '/' + n + '}'; }; return r.fits.length > 1 ? 'Both work here: ' + r.fits.join(' teeth or ') + ' teeth. Snug!' : up(r.left) + ' and ' + up(r.right) + '. Snug!'; },
      why: function (G) { var r = G.r; return r.none ? 'Both sides need a tooth at every seam. One side is not enough!' : r.sold + ' is the smallest that fits, but not the only one!'; },
      tell: function (G, d) { var r = G.r, p = r.left[1], q = r.right[1]; if (d.n < 1) return null; if (d.n % p) return p + ' panels, ' + d.n + ' teeth: a seam on the left has no tooth.'; if (d.n % q) return q + ' panels, ' + d.n + ' teeth: a seam on the right has no tooth.'; var off = d.l * p !== r.left[0] * d.n ? r.left : r.right; return 'The zipper fits! Pull the button to {' + off[0] + '/' + off[1] + '} of the way.'; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, top = 46, H = 52, bot = top + H, zip = 0, look = '', F = FUR[X.index % 5], kind = X.index % 5, C = ['#ff6b8b', '#ffb703', '#2ec4b6', '#5f7cf0', '#8e5bd0'][X.index % 5], rolls = {}, hue = ['#f28c38', '#2a9d8f', '#4d78d6', '#c65b9b'], bad = null;
        var N = function () { return r.none && X.won() ? r.both : d.n; }, V = function (k) { var f = k === 'l' ? r.left : r.right; return r.none && X.won() ? f[0] * r.both / f[1] : d[k]; };   // no zipper fits: after the win a new one comes in the mail
        var yOf = function (k, n) { return bot - H * k / n; }, meets = function (k, of) { return N() > 0 && (k * N()) % of === 0; };
        // the first seam from below that finds no tooth
        var jam = function () { var best = null, side; [r.left, r.right].forEach(function (f, s) { for (var k = 1; k < f[1]; k++) if (!meets(k, f[1]) && (best == null || k / f[1] < best)) { best = k / f[1]; side = s; } }); return best == null ? null : [best, side]; };
        st.zone({ id: 'coat', x: 27, y: 40, w: 46, h: 60, look: 'ghost', layout: 'free', label: 'The coat', showLabel: false, accepts: ['roll', 'board', 'button'], onDrop: function (sp) { if (sp.kind === 'button') { var bk = sp.value, y = sp.y; sp.home(); if (d.n > 0) d[bk] = Math.max(0, Math.min(d.n, Math.round((bot - y) / H * d.n))); look = ''; bad = null; zip = 0; place(); X.draw(); return; } sp.home(); X.wave += 1; X.reel = (X.reel || 0) + 1; look = ''; zip = 0; bad = null; d.n = sp.kind === 'board' ? -1 : sp.value; d.l = 0; d.r = 0; d.moved = true; place(); sound(sp.kind === 'board' ? 'chop' : 'ding'); fx.boom(st, 'spark', 50, 74, { n: 14 }); X.say(X.askFor()); X.draw(); } }).el.style.opacity = 0;
        r.stock.forEach(function (n, i) { rolls[n] = X.g(st.sprite({ id: 'z' + n, kind: 'roll', value: n, html: spool(n, hue[i % 4]), w: 16.5, h: 14.7, x: i % 2 ? 89.5 : 10.5, y: i < 2 ? 53.4 : 72.4, z: 12, drag: true, label: 'Zipper with ' + n + ' teeth' })); });
        X.g(st.sprite({ id: 'only', kind: 'board', html: '<svg viewBox="-10 -7 20 14" style="width:100%;height:100%;overflow:visible">' + D.path('M-7 -5L0 -9 7 -5', 'none', 'stroke="#5b2a1c" stroke-width=".6"') + P.plank(0, 0, 19, 12.6) + K.txt(0, -0.7, 'none', 5, '#4a2408') + K.txt(0, 4, 'fits', 5, '#4a2408') + '</svg>', w: 20, h: 14, x: 89.4, y: 90.4, z: 12, drag: true, label: 'A board: none fits' }));
        var face = function (k, c) { return '<svg viewBox="-7 -7 14 14" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.circ(0, 0.7, 6.4, P.dark(c, 0.4)) + D.circ(0, 0, 6.4, '#fffaf0', 'stroke="' + c + '" stroke-width="1.3"') + (k ? D.frac(0, 0.3, k, N(), 4.3, INK) : D.pic(X.pick(), 0, 0, 8)) + '</svg>'; };
        var btn = [['bl', 36, 'l'], ['br', 64, 'r']].map(function (q) {
          var sp = X.g(st.sprite({ id: q[0], kind: 'button', value: q[2], html: face(0, C), w: 13, h: 13, x: q[1], y: bot, z: 20, drag: 'free', label: q[2] === 'l' ? 'The left button' : 'The right button' }));
          var read = function () { return Math.max(0, Math.min(d.n, Math.round((bot - sp.y) / H * d.n))); };
          sp.el.addEventListener('pointermove', function (e) { if (!e.buttons || d.n < 1 || X.won()) return; var k = read(); if (k !== d[q[2]]) { d[q[2]] = k; look = ''; bad = null; zip = 0; sound('tick'); sp.set({ html: face(k, C), w: 13, h: 13 }); X.draw(); } });
          st.on('change', function () { if (d.n < 1) return; var k = read(), y = yOf(k, d.n); if (Math.abs(sp.x - q[1]) > 0.01 || Math.abs(sp.y - y) > 0.01) { d[q[2]] = k; place(); X.draw(); } }); return { sp: sp, k: q[2], x: q[1] };
        });
        var place = function () { btn.forEach(function (b) { b.sp.set({ html: face(V(b.k), C), w: 13, h: 13 }); b.sp.moveTo(b.x, N() > 0 ? yOf(V(b.k), N()) : bot); }); };
        var nudge = function (k, v) { return function () { var n = Math.max(0, Math.min(d.n, d[k] + v)); if (n === d[k]) { sound('no'); return; } d[k] = n; look = ''; bad = null; zip = 0; sound('tick'); place(); }; };
        var keys = [X.key('ld', '−1', 13, 18, false, 'Left button one tooth down', nudge('l', -1), 4.8, 111, 11), X.key('lu', '+1', 34, 18, false, 'Left button one tooth up', nudge('l', 1), 4.8, 111, 11), X.key('rd', '−1', 66, 18, false, 'Right button one tooth down', nudge('r', -1), 4.8, 111, 11), X.key('ru', '+1', 87, 18, false, 'Right button one tooth up', nudge('r', 1), 4.8, 111, 11)];
        // one half of the quilted coat. dir -1 left, 1 right
        var half = function (f, dir) { var b = f[1], h = H / b, i, s = '', x = dir < 0 ? 27 : 55; for (i = 0; i < b; i++) { var y = bot - (i + 1) * h, on = i < f[0], c = on ? C : P.light(C, 0.72), g = P.grad([P.light(c, 0.25), c, P.dark(c, 0.14)]); s += g.def + D.rect(x, y + 0.35, 18, h - 0.7, g.url, Math.min(3, h * 0.35), 'stroke="' + P.dark(C, 0.3) + '" stroke-width=".5"') + D.oval(x + 9, y + h * 0.28, 6, Math.min(1.2, h * 0.1), '#ffffff', 'opacity=".4"'); } return s; };
        return {
          draw: function () {
            var s = '', nn = N(), help = X.demo || X.help || !!look || X.won(), won = X.won(), froze = look === 'cold', k, y, i;
            s += D.oval(50, bot + 4, 26, 2.4, 'rgba(40,10,60,.3)') + D.path('M37 ' + (bot + 3.6) + 'q-7 0 -6 -5h13v5zM63 ' + (bot + 3.6) + 'q7 0 6 -5h-13v5z', F[0]);   // feet
            s += D.path('M29 50q-9 6 -8.500 22 .2 5 4 5t4.500 -5zM71 50q9 6 8.500 22 -.2 5 -4 5t-4.500 -5z', C, 'stroke="' + P.dark(C, 0.3) + '" stroke-width=".5"') + D.circ(25, 78, 3.4, F[0]) + D.circ(75, 78, 3.4, F[0]);
            s += D.rect(43, top, 14, H, F[1], 3) + D.path(fur(5, H / 2 - 4, 22, 1), P.light(F[1], 0.35), 'transform="translate(50 ' + (top + H / 2) + ')"') + D.path('M48 ' + (top + H * 0.55) + 'q2 2 4 0', 'none', 'stroke="' + P.dark(F[1], 0.3) + '" stroke-width=".8"') + half(r.left, -1) + half(r.right, 1);
            // the closed part, then the teeth on both edges
            if (zip > 0) s += D.rect(44.4, bot - H * zip, 11.2, H * zip, P.dark(C, 0.12), 0.6) + D.rect(48.2, bot - H * zip, 3.6, H * zip, '#eef1fa', 0.6);
            if (nn > 0) { for (k = 0; k <= nn; k++) { y = yOf(k, nn); if (k / nn <= zip + 0.001 && zip > 0) s += D.rect(k % 2 ? 47.6 : 49.6, y - 0.45, 2.9, 0.9, '#8a93b0', 0.3); else s += D.rect(44.6, y - 0.45, 2.6, 0.9, '#dfe5f3', 0.3, 'stroke="#7a84a5" stroke-width=".2"') + D.rect(52.8, y - 0.45, 2.6, 0.9, '#dfe5f3', 0.3, 'stroke="#7a84a5" stroke-width=".2"'); } }
            [[r.left, 43.6], [r.right, 56.4]].forEach(function (q, sd) { for (i = 1; i < q[0][1]; i++) { var ok = meets(i, q[0][1]), at = bad && bad[1] === sd && Math.abs(bad[0] - i / q[0][1]) < 1e-9; s += D.circ(q[1], yOf(i, q[0][1]), at ? 2.6 : 1.7, nn > 0 && help ? ok ? '#38d58a' : '#ff3b5c' : '#ffd23f', 'stroke="#ffffff" stroke-width=".6"' + (at ? ' class="k-glow"' : '')); } });
            if (nn > 0) { y = bot - H * zip; s += D.rect(47.4, y - 2, 5.2, 4.6, '#ffd23f', 1.2, 'stroke="#a8761c" stroke-width=".5"') + D.rect(49, y + 2.4, 2, 5, '#ffd23f', 1, 'stroke="#a8761c" stroke-width=".4"') + D.rect(40.5, bot + 1.4, 19, 6.4, INK, 3.2) + K.txt(50, bot + 6, nn + ' teeth', 4, '#ffffff'); }
            if (nn === -1) s += D.path('M43 58L50 52 57 58', 'none', 'stroke="#5b2a1c" stroke-width=".7"') + P.plank(50, 63, 26, 11, 'none fits', 5);
            s += beast(50, 35.5, 0.86, F[0], kind, froze ? 'cold' : bad ? 'wow' : won ? 'happy' : 'happy'); if (froze) { s += D.path('M24 101V44q0 -20 26 -20t26 20v57z', '#c9f1ff', 'opacity=".55"') + D.path('M30 96V46q1 -10 8 -14', 'none', 'stroke="#ffffff" stroke-width="1.6" opacity=".9"') + K.txt(50, 93, 'Brrr!', 7, '#1d5f8a'); }
            s += tagFrac(20.4, 36, r.left[0], r.left[1], C) + tagFrac(79.6, 36, r.right[0], r.right[1], C);
            // sold out, with a small spider
            s += D.rect(3, 84, 16, 13.4, 'rgba(255,255,255,.22)', 2, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.4 1.2"') + K.txt(11, 91, r.sold, 6.6, '#ffffff') + D.rect(2, 92.2, 18, 5.4, '#e03156', 1.2) + K.txt(11, 96.1, 'sold out', 3.7, '#ffffff') + D.path('M3 84l5 5M3 88q2 0 4 -4M3 91q5 -1 7 -7', 'none', 'stroke="#ffffff" stroke-width=".3"') + D.pic('🕷', 17, 86, 4.4);
            (X.memo.warm || []).slice(-4).forEach(function (q, j) { s += beast([7, 93, 7, 93][j], [35, 35, 46, 46][j], 0.3, FUR[q][0], q, 'happy'); });
            return s;
          },
          fit: function () { if (!X.started()) return; var on = d.n > 0 && !X.won(); btn.forEach(function (b) { if (N() > 0) b.sp.show(); else b.sp.hide(); }); keys.forEach(function (q) { if (on) q.show(); else q.hide(); }); r.stock.forEach(function (n) { rolls[n].el.style.opacity = d.n === n ? 0.45 : 1; }); },
          point: function () { if (!X.help && !X.demo) return X.teach && d.n > 0 && !d.l && !d.r ? [40, bot + 7] : null; if (r.none) return d.n === -1 ? null : [92, 99]; if (d.n < 1 || d.n % r.both) { var sp = rolls[r.best]; return [sp.x + 3, sp.y + 8]; } var L = r.left[0] * d.n / r.left[1], R = r.right[0] * d.n / r.right[1]; return d.l !== L ? [40, yOf(d.l, d.n) + 7] : d.r !== R ? [68, yOf(d.r, d.n) + 7] : null; },
          miss: function () {
            var back = function (ms) { X.later(ms, function () { look = ''; bad = null; zip = 0; X.say(X.askFor()); }); };
            if (d.n === -1) { look = 'cold'; fx.weather(st, 'snow', { rate: 3 }); X.say('Out into the snow with an open coat? Brrr!'); X.sk.after(4200, function () { if (!X.won()) fx.weather(st, 'dust', { rate: 0.3, z: 2 }); }); back(5600); return; }
            var j = jam(); look = 'try'; if (j) { sound('chop'); film(X, 900 * j[0] + 200, function (t) { zip = j[0] * t; }, function () { bad = j; sound('no'); fx.shake(st, 0.7); fx.boom(st, 'spark', j[1] ? 56 : 44, bot - H * j[0], { n: 14, colors: ['#ff3b5c', '#ffd23f'] }); X.draw(); }); X.say('Klonk! Stuck. This seam has no tooth.'); }
            else { film(X, 900, function (t) { zip = t; }); X.say('It zips! But look at the buttons.'); btn.forEach(function (b, i) { var f = i ? r.right : r.left; if (d[b.k] * f[1] !== f[0] * d.n) b.sp.shake(); }); } back(6400);
          },
          win: function () { X.memo.warm = (X.memo.warm || []).concat([kind]); X.reel = (X.reel || 0) + 1; zip = 0; look = ''; if (r.none) { place(); fx.boom(st, 'spark', 50, 74, { n: 16 }); } sound('toot'); film(X, 1000, function (t) { zip = t; }, function () { sound('ding'); fx.boom(st, 'star', 50, top, { n: 22 }); fx.punch(st, 50, 60, 1.07); }); X.say(r.none ? 'Ding dong! A new ' + r.both + ' came in the mail. Zzzip!' : 'Zzzip! ' + d.n + ' teeth, and every seam is happy.'); }
        };
      }
    },
    // ---------------------------------------------------------------- one sleeping bag for two
    bag: {
      say: function (G) { return G.r.ordered && !G.demo ? 'Look at their order. Change it, or zip it!' : 'Tuck both monsters in. Then order a zipper for the whole bag.'; }, action: 'Zip it!',
      how: function (G) { return G.r.ordered && !G.demo ? ['Count the bodies. Those are wholes.', 'Then put the two caps together. Is that a whole?'] : ['Both go into one bag, cap to cap.', { at: 2, say: 'Now order wholes, then the small bits.' }]; },
      lesson: function (G) { var r = G.r, q = r.den, x = r.a[1] * q / r.a[2], y = r.b[1] * q / r.b[2]; return ['First the bodies: ' + r.a[0] + ' and ' + r.b[0] + ' make ' + (r.a[0] + r.b[0]) + ' wholes.', { at: 2, say: 'Now the caps: {' + x + '/' + q + '} and {' + y + '/' + q + '} make {' + (x + y) + '/' + q + '}.' }, { at: 2 + r.ans[0], say: x + y > q ? '{' + q + '/' + q + '} is one more whole, and {' + (x + y - q) + '/' + q + '} is over.' : x + y === q ? '{' + q + '/' + q + '} is one more whole. Nothing is over!' : 'That is less than a whole. So no new whole!' }]; },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, o, k; if (r.ordered && !G.demo) { k = (v[0] - r.first[0]) * r.den + v[1] - r.first[1]; if (!k) return [{ tap: 'bit' }, { tap: 'undo' }]; o = []; if (k < 0) { o.push({ tap: 'undo', times: r.first[0] + r.first[1] }); k = v[0] * r.den + v[1]; } if (k >= r.den) o.push({ tap: 'whole', times: Math.floor(k / r.den) }); if (k % r.den) o.push({ tap: 'bit', times: k % r.den }); return o; } o = [{ drag: 'lump', to: 'bag' }, { drag: 'bump', to: 'bag' }, { tap: 'whole', times: v[0] }]; if (v[1]) o.push({ tap: 'bit', times: v[1] }); return o; },
      data: function (r, demo) { var on = !!r.ordered && !demo; return { lump: on, bump: on, n: on ? r.first[0] * r.den + r.first[1] : 0 }; },
      check: function (r, d) { return d.n === r.ans[0] * r.den + r.ans[1] && (r.ordered !== 'right' || !!(d.moved || d.went)); }, trap: function (r, d) { return d.n === r.trap[0] * r.den + r.trap[1]; }, ready: function (r, d) { return d.lump && d.bump && d.n > 0; },
      win: function (G) { var r = G.r, m = function (q) { return q[1] ? q[0] + ' {' + q[1] + '/' + q[2] + '}' : String(q[0]); }; var c = gcd(r.ans[1], r.den); return m(r.a) + ' + ' + m(r.b) + ' = ' + m([r.ans[0], r.ans[1], r.den]) + (r.ans[1] && c > 1 ? ' = ' + m([r.ans[0], r.ans[1] / c, r.den / c]) : '') + '. Good night!'; },
      why: function (G) { var r = G.r, p = '{' + r.a[1] + '/' + r.a[2] + '} and {' + r.b[1] + '/' + r.b[2] + '}'; return r.fresh ? p + ' make a new whole. That one is still open!' : p + ' are less than a whole. No new whole here!'; },
      tell: function (G, d) { var r = G.r, t = r.ans[0] * r.den + r.ans[1]; return d.n === t || d.n === r.trap[0] * r.den + r.trap[1] ? null : d.n > t ? 'Too much zipper! Count the wholes, then the caps.' : 'Some of the bag is still open. What is missing?'; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, total = r.ans[0] + r.ans[1] / r.den, M = Math.max(5, Math.ceil(total)), u = 93 / M, x0 = 3.4, Y = 63, run = 0, look = false, hist = [], first = d.n, ca = FUR[(X.index * 2) % 5], cb = FUR[(X.index * 2 + 1) % 5], capA = '#ff6b8b', capB = '#ffc24a';
        if (first) { for (var h0 = 0; h0 < r.first[0]; h0++) hist.push(r.den); for (h0 = 0; h0 < r.first[1]; h0++) hist.push(1); }
        // one sleeper on 0, 0 (left end, middle of the body). The wholes are the body, the part is the cap. capRight: the cap is on the right
        var sleeper = function (q, c, kind, cc, capRight, mood, names) {
          var w = q[0], p = q[1] / q[2], L = (w + p) * u, s = '', i, g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.2)]), b0 = capRight ? 0 : p * u, cx = capRight ? w * u : 0, cw = p * u, hq = Math.min(8.6, w * u / 2), hx = capRight ? w * u - hq : p * u + hq; s += g.def;
          for (i = 0; i < w; i++) { var bx = b0 + i * u; s += D.rect(bx + 0.3, -6.4, u - 0.6, 12.8, g.url, 4.6, 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"') + D.path('M' + (bx + u * 0.2) + ' -4.400l.8 1.600 .8 -1.600M' + (bx + u * 0.6) + ' 2.600l.8 1.600 .8 -1.600', 'none', 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".5"'); if (names) s += D.rect(bx + u / 2 - 2.8, 7.4, 5.6, 5.8, '#fffaf0', 1.6) + K.txt(bx + u / 2, 11.9, '1', 4.6, INK); }
          var tx = capRight ? -0.6 : L + 0.6; s = D.oval(tx, -3.4, 2.4, 3, P.dark(c, 0.12)) + D.oval(tx, 3.4, 2.4, 3, P.dark(c, 0.12)) + s;   // the feet
          var cg = P.grad([P.light(cc, 0.35), cc, P.dark(cc, 0.16)]); s += cg.def + D.rect(cx + 0.2, -5.8, Math.max(1, cw - 0.4), 11.6, cg.url, Math.min(2.4, cw / 3), 'stroke="' + P.dark(cc, 0.35) + '" stroke-width=".5"');
          if (X.demo || X.help || look) for (i = 1; i < q[1] * r.den / q[2]; i++) s += D.line(cx + i * u / r.den, -5.6, cx + i * u / r.den, 5.6, '#ffffff', 0.4, 'opacity=".8"');
          if (names) s += D.rect(cx + cw / 2 - 4, 7.4, 8, 10.4, '#fffaf0', 1.6) + D.frac(cx + cw / 2, 13, q[1], q[2], 3.9, INK);
          return s + beast(hx, -1.2, 0.56, c, kind, mood);
        };
        var pieces = { lump: [r.a, ca[0], (X.index * 2) % 5, capA, true], bump: [r.b, cb[0], (X.index * 2 + 1) % 5, capB, false] }, len = function (q) { return (q[0] + q[1] / q[2]) * u; }, wa = len(r.a), wb = len(r.b), gap = Math.max(1, (94 - wa - wb) / 2), sp = {};
        [['lump', x0 + wa / 2 - 0.4, wa], ['bump', 96.6 - wb / 2, wb]].forEach(function (q) { var p = pieces[q[0]]; sp[q[0]] = X.g(st.sprite({ id: q[0], kind: 'monster', html: '<svg viewBox="0 -8 ' + q[2] + ' 16" style="width:100%;height:100%;overflow:visible">' + sleeper(p[0], p[1], p[2], p[3], p[4], 'happy', true) + '</svg>', w: q[2], h: 16, x: q[1], y: 95, z: 12, drag: true, label: (q[0] === 'lump' ? 'Lump' : 'Bump') + ', ' + p[0][0] + ' and ' + p[0][1] + '/' + p[0][2] + ' long' })); });
        st.zone({ id: 'bag', x: 2, y: 48, w: 96, h: 31, look: 'ghost', layout: 'free', label: 'The sleeping bag', showLabel: false, accepts: 'monster', onDrop: function (q) { d[q.id] = true; q.hide(); q.home(); sound('pop'); fx.boom(st, 'dust', q.id === 'lump' ? x0 + wa / 2 : x0 + wa + wb / 2, Y, { n: 16, colors: ['#ffffff', '#e2ecff'] }); X.say(X.askFor()); X.draw(); } }).el.style.opacity = 0;
        var add = function (k) { return function () { if (d.n + k > (M + 1) * r.den) { sound('no'); X.say('That is a lot of zipper!'); return; } hist.push(k); d.n += k; d.moved = true; look = false; run = 0; X.reel = (X.reel || 0) + 1; sound(k > 1 ? 'chop' : 'tick'); if (k === 1 && d.n % r.den === 0) { sound('ding'); X.say(r.den + ' bits make one whole!'); } }; };
        var keys = [X.key('undo', '↩', 11, 15, false, 'Take the last bit back', function () { if (!hist.length) { sound('no'); return; } d.n -= hist.pop(); d.moved = d.n > 0; look = false; run = 0; sound('tick'); }, 5, 112, 11), X.key('whole', 'one whole', 42, 42, true, 'One whole more', add(r.den), 4.8, 112, 11), X.key('bit', '1/' + r.den, 81.5, 33, false, 'One small bit more', add(1), 5.4, 112, 11)];
        // tap a spool or a bit on the paper: it goes back
        var take = function (k) { return function () { if (d.n < k) { sound('no'); return; } var i = hist.lastIndexOf(k); d.n -= k; if (i >= 0) hist.splice(i, 1); else { hist = []; for (i = 0; i < Math.floor(d.n / r.den); i++) hist.push(r.den); for (i = 0; i < d.n % r.den; i++) hist.push(1); } d.moved = true; look = false; run = 0; X.reel = (X.reel || 0) + 1; sound('tick'); }; };
        var off = [X.key('lessW', ' ', 24, 36, false, 'Take one whole away', take(r.den), 4, 95, 13), X.key('lessB', ' ', 57, 26, false, 'Take one small bit away', take(1), 4, 95, 13)]; off.forEach(function (q) { q.el.style.opacity = 0; });
        var tape = function (x, y, w, h) { var s = D.rect(x, y - h / 2, w, h, '#fffaf0', 0.8, 'stroke="#8a93b0" stroke-width=".4"'), i; for (i = 0.6; i < w - 0.4; i += 1.3) s += D.rect(x + i, y - 0.9, 0.7, 1.8, '#8a93b0', 0.2); return s; };
        return {
          draw: function () {
            var s = '', in2 = d.lump && d.bump, help = X.demo || X.help || look, L = total * u, i, W = Math.floor(d.n / r.den), B = d.n % r.den, won = X.won(), open = look && run < total - 0.001, long = look && d.n / r.den > total + 0.001;
            for (i = 0; i < (X.memo.tents || 0); i++) s += P.glow(24 + i * 15, 41, 6, '#ffd98a', 0.6) + D.pic('⛺', 24 + i * 15, 40.6 - (i % 2), 9.5);
            // the bag, open
            var bl = in2 ? L : M * u; s += D.oval(x0 + bl / 2, 78.6, bl / 2, 2, 'rgba(40,60,130,.25)') + D.rect(x0 - 2.4, 52, bl + 4.8, 25, '#2d3f8f', 7) + D.rect(x0 - 1, 53.4, bl + 2, 22, in2 ? '#5b74d6' : '#4c63c4', 6);
            for (i = 1; i <= M && i * u <= bl + 0.4; i++) if (help || !in2) s += D.line(x0 + i * u, 52.4, x0 + i * u, 77, '#ffffff', 0.6, 'stroke-dasharray="1.6 1.4"' + (i * u > bl - 1 ? ' opacity="0"' : ' opacity=".75"')) + K.txt(x0 + i * u, 50.6, i, 4.8, '#2d3f8f');
            if (d.lump) s += P.at(x0, Y, 1, sleeper(r.a, ca[0], pieces.lump[2], capA, true, won ? 'sleep' : open && run < wa / u ? 'cold' : 'happy')); if (d.bump) s += P.at(x0 + wa, Y, 1, sleeper(r.b, cb[0], pieces.bump[2], capB, false, won ? 'sleep' : open ? 'cold' : 'happy'));
            if (in2) {
              // the blanket is zipped as far as the zipper goes
              var zx = Math.min(run, total) * u, g = P.grad(['#ff9d7c', '#f2604f']); if (run > 0) { s += g.def + D.rect(x0 - 1, 64.6, zx + 1, 11.4, g.url, 3); for (i = 0; i < Math.floor(zx / 6); i++) s += D.pic(X.pick(), x0 + 3.4 + i * 6, 71.4, 3.4); s += tape(x0 - 1, 64.8, Math.min(95, run * u + 1), 2.6) + D.rect(x0 + Math.min(93, run * u) - 1.4, 62.6, 3.4, 5, '#ffd23f', 1.1, 'stroke="#a8761c" stroke-width=".5"'); }
              if (open) { s += D.rect(x0 + zx + 1, 65.4, L - zx, 10, '#ffffff', 3, 'opacity=".85"') + D.pic('❄', x0 + (zx + L) / 2, 70.4, 7, 'class="k-shake" style="animation-iteration-count:12"') + D.pic('🐧', Math.min(94, x0 + L + 4), 72, 9, 'class="k-bob"'); }
              if (long) s += D.path('M' + (x0 + L) + ' 65q9 -9 3 -13t-9 1', 'none', 'stroke="#fffaf0" stroke-width="2.6"') + K.txt(80, 86.4, 'Too long!', 5, '#c92a4b');
              if (won) s += K.txt(x0 + wa - 6, 52, 'z', 5, '#ffffff', 'middle', ' class="k-bob"') + K.txt(x0 + wa + 8, 49, 'z', 4, '#ffffff', 'middle', ' class="k-bob"');
              // what the child orders: spools of one whole, small bits, and the number
              if (!won) { s += D.rect(3, 82, 94, 20, '#fffaf0', 3, 'stroke="#9db3e6" stroke-width=".7"') + K.txt(7, 87.6, 'zipper', 3.6, '#6b7aa8', 'start'); var few = W < 6, sw = few ? 10 : 6.6, sr = few ? 4.4 : 3, wide = few ? W * 10 : 34; for (i = 0; i < W; i++) { var sx = 6 + sw * 0.45 + (few ? i : i % 5) * sw, sy = few ? 94.6 : i < 5 ? 91.4 : 98; s += D.circ(sx, sy, sr, '#f2604f') + D.circ(sx, sy, sr * 0.75, 'none', 'stroke="#ffffff" stroke-width=".9" stroke-dasharray=".8 .7"') + K.txt(sx, sy + sr * 0.36, '1', sr, '#ffffff'); } for (i = 0; i < B; i++) s += D.rect(7 + wide + (i % 6) * 2.9, 90.6 + Math.floor(i / 6) * 4.6, 2.4, 4, '#f2604f', 0.7); var t = d.n ? W || '' : '0', ww = String(t).length * 4.6; s += D.rect(72, 83.4, 23.4, 17.2, INK, 2.6) + (B ? (W ? K.txt(79.4, 95, W, 9, '#ffffff') : '') + D.frac(W ? 88.4 : 83.6, 92, B, r.den, 5.8, '#ffe27a') : K.txt(83.6, 95, W, 9, '#ffffff')); }
              else s += P.ribbon(50, 91, 66, '', '#8e5bd0', 5) + K.txt(50, 93, 'Snug as a bug!', 5.6, '#ffffff');
            } else s += d.lump || d.bump ? '' : D.rect(26, 59.4, 48, 9.6, '#4c63c4', 3) + K.txt(50, 66, 'one bag for two', 5, '#dfe6ff');
            return s;
          },
          fit: function () { if (!X.started()) return; ['lump', 'bump'].forEach(function (id) { if (d[id]) sp[id].hide(); else sp[id].show(); }); var on = d.lump && d.bump && !X.won(); keys.forEach(function (q) { if (on) q.show(); else q.hide(); }); var W = Math.floor(d.n / r.den), B = d.n % r.den, wide = W < 6 ? W * 10 : 34; if (on && W) { off[0].el.style.setProperty('--w', Math.max(12, wide + 2)); off[0].moveTo(6 + wide / 2, 95); off[0].show(); } else off[0].hide(); if (on && B) { off[1].el.style.setProperty('--w', Math.max(9.5, Math.min(6, B) * 2.9 + 4)); off[1].moveTo(7 + wide + Math.min(6, B) * 1.45, 95); off[1].show(); } else off[1].hide(); },
          point: function () { if (!X.teach && !X.help && !X.demo) return null; if (!d.lump) return [sp.lump.x + 2, 109]; if (!d.bump) return [sp.bump.x + 2, 109]; var k = r.ans[0] * r.den + r.ans[1] - d.n; return !X.help && !X.demo ? null : k >= r.den ? [46, 118] : k > 0 ? [85, 118] : k < 0 ? [14, 118] : null; },
          miss: function () { var t = d.n / r.den, slip = d.n === r.trap[0] * r.den + r.trap[1]; look = true; run = 0; sound('chop'); film(X, 350 + 260 * t, function (k) { run = t * k; }, function () { sound('no'); fx.shake(st, 0.6); if (t < total) fx.boom(st, 'dust', x0 + (t + total) / 2 * u, 68, { n: 22, colors: ['#ffffff', '#dbe8ff'] }); }); X.say(t < total ? 'Brrr! Cold toes. The zipper stops too soon.' : slip ? 'There is no new whole this time.' : 'Whoa, that zipper goes on and on!'); X.later(6600, function () { look = false; run = 0; X.say(X.askFor()); }); },
          win: function () { X.memo.tents = (X.memo.tents || 0) + 1; sound('toot'); film(X, 1200, function (k) { run = total * k; }, function () { sound('ding'); fx.boom(st, 'star', x0 + total * u, 64, { n: 22 }); fx.punch(st, 50, 64, 1.05); }); X.say('Zzzip! No cold toes tonight.'); }
        };
      }
    }
  };

  S.shell.add('zippermonster', function (spec) {
    PLACE = spec.place === 'camp' ? 'camp' : 'shop'; var bad = function (name, t) { K.fail('zippermonster', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
    var by = function (k) { return function (G, slip) { var v = MODES[G.r.kind][k]; return typeof v === 'function' ? v(G, slip) : v; }; };
    return K.build('zippermonster', spec, {
      picks: ['⭐', '🍪', '🌸', '🍀', '🍋', '💎'], pickKey: 'buttons', pickLabel: 'Your lucky button', lines: ['Pick a lucky button!', 'Tickle Zipp 3 times!'], intro: 'Pick a lucky button. Then tickle Zipp!',
      host: '👾', hostLabel: 'Zipp', emoji: '🧥', done: 'Every monster is warm!', last: 'Last one. You can do it!', askSize: 4.2, cheerAt: [50, 30], height: 121,
      like: function (r) { return r.kind + (r.fresh === false ? 0 : 1); },
      read: function (o, name) {
        var r = { kind: o.kind }; if (!MODES[o.kind]) bad(name, 'needs `kind`: coat or bag'); if (!o.ask) bad(name, 'needs `ask`');
        if (o.kind === 'coat') {
          [o.left, o.right].forEach(function (f) { if (!Array.isArray(f) || !int(f[1], 2, 10) || !int(f[0], 1, f[1] - 1)) bad(name, 'needs `left` and `right`: fractions [top, bottom] with a bottom from 2 to 10'); });
          r.left = o.left; r.right = o.right; r.both = lcm(o.left[1], o.right[1]); r.sold = o.sold; r.stock = o.stock; if (o.sold !== r.both) bad(name, 'needs `sold`: the smallest common bottom, ' + r.both); if (!Array.isArray(o.stock) || o.stock.length < 2 || o.stock.length > 4 || !o.stock.every(function (n) { return int(n, 2, 48) && n !== o.sold; })) bad(name, 'needs `stock`: 2 to 4 numbers up to 48, not the one that is sold out');
          r.fits = o.stock.filter(function (n) { return n % r.both === 0; }).sort(function (x, y) { return x - y; }); r.best = r.fits[0]; if (o.none) { r.none = true; r.half = o.stock.filter(function (n) { return n % o.left[1] === 0 || n % o.right[1] === 0; })[0]; if (r.best) bad(name, 'says `none`, but ' + r.best + ' fits both sides'); if (!r.half) bad(name, 'needs a zipper in `stock` that fits one side'); if (r.both > 48) bad(name, 'needs a smallest common bottom up to 48'); return r; } if (!r.best) bad(name, 'needs a zipper in `stock` that fits both sides, or `none: true`'); if (o.on) { if (o.stock.indexOf(o.on) < 0) bad(name, 'needs `on`: a number of the stock'); r.on = o.on; if (o.on % r.both === 0) r.best = o.on; } return r;
        }
        [o.a, o.b].forEach(function (q) { if (!Array.isArray(q) || !int(q[0], 1, 8) || !int(q[2], 2, 12) || !int(q[1], 1, q[2] - 1)) bad(name, 'needs `a` and `b`: [wholes, top, bottom]'); });
        r.a = o.a; r.b = o.b; r.den = o.den || lcm(o.a[2], o.b[2]); if (!int(r.den, 2, 12) || r.den % o.a[2] || r.den % o.b[2]) bad(name, 'needs parts with a common bottom up to 12'); var t = (o.a[0] + o.b[0]) * r.den + o.a[1] * r.den / o.a[2] + o.b[1] * r.den / o.b[2]; if (t > 11 * r.den) bad(name, 'is longer than 11 wholes');
        r.ans = [Math.floor(t / r.den), t % r.den]; r.fresh = r.ans[0] > o.a[0] + o.b[0]; r.trap = o.trap; if (!Array.isArray(o.trap) || !int(o.trap[0], 1, 12) || !int(o.trap[1], 0, r.den - 1) || o.trap[0] * r.den + o.trap[1] === t) bad(name, 'needs `trap`: [wholes, bits], not the answer'); if (o.ordered) { r.ordered = o.ordered; r.first = o.ordered === 'right' ? r.ans : r.trap; } return r;
      },
      data: function (G) { return MODES[G.r.kind].data(G.r, G.demo); }, say: by('say'), action: by('action'), how: by('how'), lesson: by('lesson'), steps: by('steps'), win: by('win'), why: by('why'), tell: function (G, d) { return MODES[G.r.kind].tell(G, d); },
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { return MODES[r.kind].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 82, 3, true), h, draw, win, big = function (m) { return '<svg viewBox="-16 -20 32 34" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + beast(0, 0, 1, '#59b8e8', 0, m) + '</svg>'; }, tick = 0;
        X.play({ html: big('happy'), w: 52, h: 55, x: 50, y: 69, label: 'Zipp', onTap: function (n, sp) { tick = n; sp.set({ html: big(n % 2 ? 'wow' : 'happy'), w: 52, h: 55 }); sp.shake(); fx.boom(st, 'petal', 50, 60, { n: 16, colors: ['#59b8e8', '#bfe6fa', '#ffffff'] }); fx.note(st, 30 + n * 16, 42, 'hihi', '#ffffff'); } });
        if (X.r.ordered === 'right' && !X.demo) { var D0 = X.d, see = function (e) { if (!st.el.isConnected) { document.removeEventListener('click', see, true); return; } if (e.target.closest && e.target.closest('.sk-check')) D0.went = true; }; document.addEventListener('click', see, true); } if (X.r.ordered && !X.demo) X.sk.after(80, function () { if (X.started() && !X.won()) st.changed(); });
        h = MODES[X.r.kind].scene(X); draw = h.draw; win = h.win; fx.weather(st, X.r.kind === 'bag' ? 'snow' : 'dust', { rate: X.r.kind === 'bag' ? 0.6 : 0.3, z: 2 });
        h.draw = function () { if (X.started()) V.set(draw()); else V.set(X.step() ? '' : beast(50, 72, 2, '#59b8e8', 0, 'happy')); h.fit(); };
        h.win = function () { ['undo', 'whole', 'bit', 'lessW', 'lessB', 'lu', 'ld', 'ru', 'rd', 'only'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); win(); if (X.index === X.total - 1) X.sk.after(1300, function () { fx.finale(X, ['#ff6b8b', '#ffc24a', '#59b8e8', '#ffffff']); }); };
        return h;
      }
    });
  });
})();
