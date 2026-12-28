/* Sidekick game shell: slimelab. Slime Lab (grade 5). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Blurp, a pet slime with goggles, lives in a lab that shares out slime. Three jobs, each with its own hands:
     cup: [3, 4]                    {1/3} of a tank for 4 friends. Pull the cups shorter or taller, then pour.    trap: every cup is 4/3 of a tank
     order: { tubs: 3, each: 4 }    a story: 3 tubs, {1/4} tub in each jar. Set how many and how big.             trap: 3 jars of 1/4 (3 x 1/4)
     order: { part: 2, among: 4 }   a story: {1/2} tub shared by 4.                                               trap: 4 jars of 1/2 (1/2 x 4)
     drops: 7.2, pouch: 0.8         one drop is 0.1. Set the pouch in drops, then fill pouches until it is empty. trap: 8 (the point is lost)
     drops: 4.8, among: 4           the same in each of 4 pouches: how big is one?                                trap: 0.4
     unit: 0.01                     one drop is 0.01 and one tube is 0.1 (for hundredths)
   Round keys: one job from the list; who (emoji on the jars), trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), slimes (six emoji), room ('cups', 'orders', 'drops'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, room = 'cups', serial = 0;
  var ROOMS = {
    cups: { wall: ['#241a5e', '#46349a', '#7a5fd0'], goo: '#8be84e', vat: ['#ff7ac8', '#5fd3ff'], bench: ['#e9f3ff', '#b9c9ec'], front: ['#5b4aa8', '#3b2d7d'] },
    orders: { wall: ['#0b3f55', '#12697a', '#3aa79c'], goo: '#ffd23f', vat: ['#ff8a5c', '#b794ff'], bench: ['#fff4dc', '#f0cf98'], front: ['#1c6f80', '#0d4a5a'] },
    drops: { wall: ['#5a1450', '#97307c', '#e0688f'], goo: '#5fe0e8', vat: ['#8be84e', '#ffd23f'], bench: ['#ffeaf4', '#eeb6d3'], front: ['#8a2c74', '#5d1a55'] }
  };
  var SLIME = [['#7be24a', '#2f9a35'], ['#ff7fc6', '#c93489'], ['#58c8ff', '#1f7fd0'], ['#ffd640', '#e39a12'], ['#b48cff', '#7046d6'], ['#ff9b54', '#db5a1c']];
  var FRIEND = ['#ff8a5c', '#4cc9f0', '#ffd23f', '#f06fb0', '#8d7bff'];

  // Blurp, the pet slime, standing on (x, y). About 18 wide and 15 tall. mood: happy, wow, chew, full, sad
  var blurp = function (x, y, s, mood, more, c) {
    c = c || '#8be84e'; var a = P.grad([P.light(c, 0.62), c, P.dark(c, 0.26)], 'ball'), deep = P.dark(c, 0.42), full = mood === 'full', w = mood === 'wow';
    var eye = function (ex, r) { return D.circ(ex, -9, r + 0.95, '#6b4a2b') + D.circ(ex, -9, r + 0.45, '#ffcf5a') + D.circ(ex, -9, r, '#ffffff') + (full ? D.path('M' + (ex - r * 0.6) + ' -8.8q' + r * 0.6 + ' -1.300 ' + r * 1.2 + ' 0', 'none', 'stroke="#22183a" stroke-width=".8"') : D.circ(ex + 0.3, w ? -9 : -8.7, r * (w ? 0.36 : 0.58), '#22183a') + D.circ(ex + 0.8, -9.6, r * 0.2, '#ffffff')) + D.path('M' + (ex - r * 0.6) + ' ' + (-9 - r * 0.45) + 'q.7 -.9 1.700 -1', 'none', 'stroke="#ffffff" stroke-width=".5" opacity=".8"'); };
    var mouth = w ? D.oval(0.2, -3.6, 1.7, 1.9, '#3b1840') + D.oval(0.2, -2.7, 1, 0.7, '#ff7f9e') : mood === 'sad' ? D.path('M-2.600 -3.200q1.300 -1.500 2.600 -.2t2.600 -.2', 'none', 'stroke="' + deep + '" stroke-width=".9"') : full ? D.path('M-2 -4.200q2 1.700 4 0', 'none', 'stroke="' + deep + '" stroke-width=".9"') + D.oval(-5.6, -5.200, 1.700, 1.200, '#ff9ab0', 'opacity=".7"') + D.oval(5.6, -5.200, 1.700, 1.200, '#ff9ab0', 'opacity=".7"') : D.path('M-3.400 -5q3.400 .9 6.800 0 -.5 4 -3.400 4t-3.400 -4z', '#3b1840') + D.path('M-1.500 -1.900q1.500 -1.300 3 0 -1.500 1.300 -3 0z', '#ff7f9e');
    return P.at(x, y, s, '<g ' + (more || '') + '>' + a.def + D.oval(0, 0.5, 9.600, 1.300, 'rgba(20,8,45,.28)') + D.path('M-9.200 .2q-1.800 -3.400 .600 -6 -.200 -8.800 7.400 -9.600 -1 -4.400 2.400 -5.200 3.200 -.200 2.400 2.500 -.600 1.500 -2 .700 -.500 1.400 .800 2.100 7.200 1.200 7 9.500 2.400 2.600 .6 6 -1.500 1.400 -3 0 -1.500 1.600 -3.100 0 -1.500 1.500 -3.100 0 -1.500 1.600 -3.100 0 -1.500 1.500 -3.100 0 -1.500 1.500 -3.800 0z', a.url)
      + D.path('M-7.900 -8.900h15.800', 'none', 'stroke="#6b4a2b" stroke-width="1.400"') + eye(-3.300, 2.900) + eye(3.600, 2.500) + mouth + '<g fill="#ffffff">' + D.circ(-6.300, -2.400, 0.7, '#ffffff', 'opacity=".5"') + D.circ(6.500, -3.300, 0.9, '#ffffff', 'opacity=".4"') + D.circ(5.200, -1.400, 0.5, '#ffffff', 'opacity=".5"') + D.oval(-4.900, -13, 1.700, 0.7, '#ffffff', 'opacity=".75" transform="rotate(-28 -4.900 -13)"') + '</g></g>');
  };

  K.look('slimelab', { world: 'none|none|0||bubble|0', host: '🧪', fx: 'splash',
    face: function (mood) { return blurp(50, 92, 4.6, mood === 'yay' ? 'full' : mood === 'oh' ? 'wow' : 'happy'); },
    art: function (p) {
      var R = ROOMS[room] || ROOMS.cups, T = p.T, t = p.top, w = P.grad(R.wall), b = P.grad(R.bench), f = P.grad(R.front), s = w.def + b.def + f.def, i, x, y, pipe = P.grad([P.light(R.wall[2], 0.5), P.light(R.wall[2], 0.1), P.dark(R.wall[1], 0.1)]);
      s += pipe.def + '<rect width="100" height="' + T + '" fill="' + w.url + '"/>'; for (y = 0; y < T; y += 9) s += D.line(0, y, 100, y, P.light(R.wall[2], 0.2), 0.25, 'opacity=".3"'); for (x = 0; x <= 100; x += 9) s += D.line(x + 4, 0, x + 4, T, P.light(R.wall[2], 0.2), 0.25, 'opacity=".3"');
      s += P.glow(50, t + 48, 56, P.light(R.wall[2], 0.5), 0.42);
      // two tall vats at the sides, with goo and bubbles inside
      [[-3, 0], [103, 1]].forEach(function (v, k) { var c = R.vat[k], g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.3)]), vx = v[0], top = t + 13; s += g.def + D.rect(vx - 9, top, 18, 58, 'rgba(255,255,255,.16)', 8, 'stroke="rgba(255,255,255,.4)" stroke-width=".7"') + D.path('M' + (vx - 8) + ' ' + (top + 17 + k * 7) + 'q4 -2 8 0t8 0v' + (39 - k * 7) + 'h-16z', g.url, 'opacity=".78"'); for (i = 0; i < 7; i++) s += D.circ(vx + (k ? -1 : 1) * (1 + p.rnd() * 6), top + 28 + p.rnd() * 26, 0.5 + p.rnd() * 1.1, '#ffffff', 'opacity=".38"'); s += D.rect(vx - 10, top - 3, 20, 5, pipe.url, 1.500) + D.rect(vx - 10, top + 56, 20, 5, pipe.url, 1.500); });
      // the pipe along the top, and slime that drips from the ceiling
      s += D.rect(-2, t + 1.500, 104, 4.200, pipe.url, 1) + [16, 50, 84].map(function (q) { return D.rect(q - 2, t + 0.5, 4, 6.200, pipe.url, 1); }).join('');
      var g2 = P.grad([P.light(R.goo, 0.35), R.goo, P.dark(R.goo, 0.18)]), d = 'M0 0H100V' + (t - 4), drops = [7, 3, 12, 4, 6, 2, 9, 3, 5, 13, 4, 8, 3]; for (i = 0; i < 13; i++) { x = 100 - (i + 1) * 7.7; d += 'q-.6 ' + drops[i] + ' -3.850 ' + drops[i] + 't-3.850 ' + -drops[i] + (i % 2 ? 'q0 0 0 0' : ''); } s += g2.def + D.path(d + 'L0 0Z', g2.url); for (i = 0; i < 13; i++) s += D.oval(100 - (i + 0.35) * 7.7, t - 6 + drops[i] * 0.4, 0.5, 1.500, '#ffffff', 'opacity=".55"');
      // the bench
      y = t + 86; s += D.rect(0, y, 100, 14, b.url) + D.rect(0, y, 100, 1, '#ffffff', 0, 'opacity=".7"') + D.rect(0, y + 13, 100, T, f.url) + D.rect(0, y + 13, 100, 1.300, 'rgba(255,255,255,.35)'); for (i = 0; i < 6; i++) s += D.circ(8 + i * 16.800, T - 3.500, 0.9, 'rgba(255,255,255,.35)');
      return s;
    } });

  /* ---- small makers */
  var FR = function (a, b) { return b === 1 ? String(a) : '{' + a + '/' + b + '}'; };
  // a flat block of slime: exact edges for the math, a wavy shine on top for the goo
  var goo = function (x, y, w, h, c, id, more) {
    if (h < 0.05 || w < 0.05) return ''; var g = P.grad([P.light(c[0], 0.28), c[0], c[1]]), s = '<g ' + (more || '') + '>' + g.def + D.rect(x, y, w, h, g.url, Math.min(0.8, h / 3)), n, k = Math.min(7, Math.floor(w * h / 26)); s += D.rect(x + 0.3, y, w - 0.6, Math.min(0.9, h * 0.3), '#ffffff', 0.4, 'opacity=".55"');
    for (n = 0; n < k; n++) s += D.circ(x + 1.2 + ((n * 37 + id * 13) % 90) / 100 * (w - 2.4), y + h * (0.3 + ((n * 53 + id * 7) % 60) / 100), 0.35 + (n % 3) * 0.22, '#ffffff', 'opacity=".5"'); return s + '</g>';
  };
  var glass = function (x, y, w, h, more) { return D.rect(x, y, w, h, 'rgba(255,255,255,.2)', 1.100, more || '') + D.path('M' + x + ' ' + (y - 0.6) + 'V' + (y + h - 0.6) + 'q0 1 1 1H' + (x + w - 1) + 'q1 0 1 -1V' + (y - 0.6), 'none', 'stroke="#ffffff" stroke-width=".9"') + (h > 6 ? D.rect(x + w - 2.300, y + 1.600, 0.8, h - 4, '#ffffff', 0.4, 'opacity=".55"') : ''); };
  var plate = function (x, y, w, h, c, more) { return D.rect(x, y, w, h, c || 'rgba(24,12,58,.82)', 2.200, more || 'stroke="rgba(255,255,255,.55)" stroke-width=".4"'); };
  var seq = function (X, n, ms, each, then) { var mine = X.wave, i = 0, next = function () { if (mine !== X.wave) return; if (i < n) { each(i); i += 1; X.draw(); X.sk.after(ms, next); } else if (then) { then(); X.draw(); } }; next(); };
  var grow = function (X) { return Math.min(1, 0.62 + 0.09 * X.memo.wins + 0.03 * X.index); };
  var near = function (a, b) { return Math.abs(a - b) < 1e-6; }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };

  // tap Blurp and he hiccups a bubble. It changes nothing in the round
  var HICS = ['Blurp!', 'Hic!', 'Bloop?', 'Squelch!', 'Burrrp!'];
  var poke = function (X, x, y) { var n = 0, sp = X.g(X.stage.sprite({ id: 'blurp', html: '<div class="lk-hot"></div>', w: 13, h: 13, x: x, y: y, z: 12, label: 'Blurp the slime. Tap to tickle him', tap: function () { n += 1; sound('toot'); fx.note(X.stage, x + 6, y - 2, HICS[n % 5], '#c9ff8a'); fx.boom(X.stage, 'bubble', x, y - 4, { n: 5 + n }); } })); return sp; };

  /* ================================================================ the three jobs */
  var JOBS = {
    // ---- one tank, some friends, one size for every cup
    cup: {
      action: 'Pour!', say: 'Pull the cups shorter or taller. Then pour!',
      read: function (o, no) {
        var b = o.cup[0], c = o.cup[1], ans = b * c, list = [], q; if (!int(b, 2, 6) || !int(c, 2, 5) || ans > 16) no('needs `cup`: [2 to 6, 2 to 5], at most 16 parts');
        list.push([c, b]); if (c > b) list.push([1, 1]); [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20].forEach(function (n) { if (1 / n < c / b - 0.001 && n <= ans + 4) list.push([1, n]); }); [b, ans].forEach(function (n) { if (!list.some(function (l) { return l[0] === 1 && l[1] === n; })) list.push([1, n]); });
        list.sort(function (m, n) { return n[0] / n[1] - m[0] / m[1]; }); q = function (n) { return list.findIndex(function (l) { return l[0] === 1 && l[1] === n; }); };
        return { b: b, c: c, list: list, ans: q(ans), from: q(b), v: 1 / b };
      },
      data: function (r) { return { i: r.from }; },
      ask: function (r) { return r.c + ' friends share ' + FR(1, r.b) + ' of a tank. How big is each cup?'; },
      win: function (r) { return '1/' + r.b + ' ÷ ' + r.c + ' = 1/' + r.b * r.c + '. It takes ' + r.b * r.c + ' of these cups to fill a tank.'; },
      how: function (r) { return ['The slime is in the tank. Every friend has the same cup.', 'Make the cups smaller until they hold just this slime.']; },
      lesson: function (r) { return ['The slime is 1/' + r.b + ' of the tank. Cut it into ' + r.c + ' equal parts.', 'Cut the whole tank that way: ' + r.b + ' × ' + r.c + ' = ' + r.b * r.c + ' parts.', 'One cup is one part. That is 1/' + r.b * r.c + '.']; },
      why: function (r) { return 'Each cup is bigger than all the slime! A share must be smaller than 1/' + r.b + '.'; },
      steps: function (r, slip) { return slip ? [{ tap: 'bigger', times: r.from }] : [{ tap: 'smaller', times: r.ans - r.from }]; },
      check: function (r, d) { return d.i === r.ans; }, trap: function (r, d) { return d.i === 0; },
      scene: function (X, V, id) {
        var r = X.r, d = X.d, st = X.stage, H = 40, by = 87.5, n = r.c, w = n === 2 ? 18 : Math.min(16.5, (91 - 2.2 * n) / (n + 1)), gap = n === 2 ? 6 : 2.2, x0 = 50 - ((n + 1) * w + n * gap + 2.4) / 2, tx = x0, cx = function (i) { return x0 + 2.4 + (i + 1) * (w + gap); }, c = function () { return SLIME[X.memo.kind]; }, go = false, left = r.v, got = [], burp = 0;
        var size = function () { return r.list[d.i][0] / r.list[d.i][1]; }, rest = function () { go = false; left = r.v; got = []; burp = 0; };
        var move = function (dv) { return function () { var i = d.i + dv; if (i < 0 || i >= r.list.length) { sound('no'); return; } d.i = i; d.moved = true; rest(); sound(dv > 0 ? 'tick' : 'pop'); }; };
        X.key('smaller', '▼ Smaller', 27, 42, false, 'Make every cup smaller', move(1), 4.8, 109); X.key('bigger', '▲ Bigger', 73, 42, false, 'Make every cup bigger', move(-1), 4.8, 109);
        var i0 = 0, y0 = 0; K.touch(st, { x: tx + w + 1, y: 27, w: 98 - tx - w, h: 61, z: 14, dir: 'v', relative: true, on: function () { return X.started() && !X.won(); }, start: function (p) { i0 = d.i; y0 = p[1]; }, at: function () { return go ? null : [Math.min(94.500, cx(n - 1) + w + 0.6), Math.max(43, by - size() * H)]; }, value: function () { return d.i; }, want: function (px, py) { return Math.max(0, Math.min(r.list.length - 1, i0 + Math.round((py - y0) / 4))); }, set: function (v) { X.wave += 1; d.i = v; d.moved = true; rest(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        poke(X, tx + w / 2, by - H - 12);
        var pour = function () {
          rest(); go = true; var z = size(); seq(X, n, 330, function (i) { var q = Math.min(left, z); if (q < 1e-9) q = 0; got[i] = q; left -= q; if (left < 1e-9) left = 0; sound(q ? 'pop' : 'no'); if (q) { fx.fly(st, '', [tx + w / 2, by - r.v * H], [cx(i) + w / 2, by - q * H], { html: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="' + c()[0] + '"/><circle cx="3.600" cy="3.600" r="1" fill="#fff" opacity=".7"/></svg>', size: 6, ms: 300, high: 22 }); fx.boom(st, 'splash', cx(i) + w / 2, by - q * H, { n: 12, size: 0.6, colors: [c()[0], P.light(c()[0], 0.5)] }); } }, function () { if (left > 0) { burp = left; left = 0; sound('toot'); fx.boom(st, 'bubble', tx + w / 2, 34, { n: 16 }); } });
        };
        return {
          draw: function () {
            var s = '', z = size(), C = c(), i, won = X.won(), show = X.teach >= 1 || X.help || won, f = r.list[d.i], hy = by - z * H, m = go && got.length >= n;
            // friends stand at the back, so a giant cup hides them behind its glass
            for (i = 0; i < n; i++) { var g = got[i], mood = !go || g === undefined ? (z > r.v ? 'wow' : 'happy') : g < z - 1e-6 ? 'wow' : 'happy'; s += P.monster(cx(i) + w / 2, by - Math.min(9, Math.max(2.5, z * H + 1.5)), Math.min(0.95, w / 16), FRIEND[(i + X.index) % 5], mood, (i + X.index) % 4, ''); }
            // the tank: one whole, cut in b parts
            s += D.oval(tx + w / 2, by + 0.6, w * 0.58, 1.200, 'rgba(20,8,45,.25)') + glass(tx, by - H, w, H) + goo(tx + 0.7, by - left * H, w - 1.400, left * H, C, 1);
            for (i = 1; i < r.b; i++) s += D.line(tx + 0.8, by - i * H / r.b, tx + w - 0.8, by - i * H / r.b, '#ffffff', 0.5, 'stroke-dasharray="1.300 1.200" opacity=".85"');
            if (!go || won) { // how many cups come out of the slime, and out of the whole tank
              if (show && z <= r.v + 1e-6) { var many = Math.round(1 / z), inside = won ? many : Math.min(n, 20); for (i = 0; i < inside; i++) { var yy = by - (i + 1) * z * H; if (yy < by - H - 0.2) break; var dry = !won && (i + 1) * z > r.v + 1e-6; s += '<g' + (won && !fx.calm ? ' class="k-pop" style="animation-delay:' + (1.500 + i * 0.09).toFixed(2) + 's"' : '') + '>' + D.rect(tx + 0.8, yy + 0.25, w - 1.600, z * H - 0.5, won ? (i < n ? C[0] : 'rgba(255,255,255,.28)') : 'none', 0.5, 'stroke="' + (dry ? '#ff9ab0' : '#fff3b0') + '" stroke-width=".55"' + (dry ? ' stroke-dasharray="1.300 1"' : '')) + ((X.teach >= 2 || won || X.help) && z * H >= 2.6 ? K.txt(tx + w / 2, yy + z * H / 2 + Math.min(4.200, z * H * 0.92) * 0.34, i + 1, Math.min(4.200, z * H * 0.92), dry ? '#ffc4d2' : '#1c1440') : '') + '</g>'; } }
            }
            s += P.plank(tx + w / 2, by - H - 2.900, w + 1, 5, '1 tank', Math.min(3.900, w * 0.25));
            if (left > 0 && !won && (go || !show || z > r.v)) s += r.v * H > 7 && !go ? D.frac(tx + w / 2, by - r.v * H / 2 + 0.2, 1, r.b, 4.200, '#1c1440') : '';
            // the cups: all of them change together
            for (i = 0; i < n; i++) { var x = cx(i); s += D.oval(x + w / 2, by + 0.6, w * 0.56, 1.100, 'rgba(20,8,45,.25)') + glass(x, hy, w, z * H, 'stroke="' + (z > r.v + 1e-6 ? '#ffb3b3' : 'none') + '" stroke-width=".4"'); if (got[i]) s += goo(x + 0.7, by - got[i] * H, w - 1.400, got[i] * H, C, i + 3, fx.calm ? '' : 'class="k-pop"'); if (go && got[i] === 0) s += D.text(x + w / 2, by - 24, '?!', 6, '#fff3b0', 'middle', '#3a1c5c'); s += D.frac(x + w / 2, by + 5.200, f[0], f[1], 3.700, '#2a1c55'); }
            // Blurp sits on the tank and drinks whatever is left
            var bs = grow(X) * (burp ? 1.500 : 1); s += blurp(tx + w / 2 + (burp ? 2 : 0), by - H - 5, bs * Math.min(1, w / 16), burp || won ? 'full' : m ? 'wow' : 'happy', burp || won ? 'class="k-bob"' : '');
            // the number sentence, with the child's own cup in it
            var ex = 38.2; s += plate(ex - 1, 27.200, 60, 11.800) + D.frac(ex + 6, 32.600, 1, r.b, 4.800, '#ffffff') + K.txt(ex + 17, 35, '÷ ' + n, 6.200, '#ffffff') + K.txt(ex + 27.500, 35, won ? '=' : go && m ? '≠' : '→', 6.200, '#ffffff') + D.rect(ex + 33.500, 28.300, 24, 9.600, won ? '#5fe08a' : '#ffd23f', 1.800) + D.frac(ex + 39.500, 32.600, f[0], f[1], 4.800, '#1c1440') + K.txt(ex + 49.500, 34.700, 'tank', 4.400, '#1c1440');
            V.set(s);
          },
          point: function () { return go || !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.i === r.ans ? null : d.i < r.ans ? [30, 116] : [76, 116]; },
          miss: function () { var z = size(), full = Math.floor(r.v / z + 1e-6), none = n - Math.ceil(r.v / z - 1e-6); X.say(z > r.v + 1e-6 ? 'One cup wants more than all the slime!' : z > r.v / n ? (none > 0 ? 'It ran out! ' + none + (none === 1 ? ' friend' : ' friends') + ' got none.' : 'It ran out! The last cup is not full.') : 'There was slime left. Blurp drank it. Burp!'); pour(); if (full < 1) fx.shake(st, 1); X.later(5600, function () { rest(); X.say(X.askFor()); }); },
          win: function () { pour(); X.sk.after(n * 330 + 60, function () { fx.boom(st, 'splash', 60, 70, { n: 50, size: 1.200, colors: [c()[0], P.light(c()[0], 0.5), '#ffffff'] }); }); return 'Everyone gets the same. Slurp!'; }
        };
      }
    },
    // ---- a story: how many jars, and how much in each
    order: {
      action: 'Pour!', say: 'Swipe across for more jars. Swipe up or down for the size.',
      read: function (o, no) {
        var q = o.order, r; if (int(q.tubs, 2, 4) && int(q.each, 2, 5) && q.tubs * q.each <= 16) r = { total: q.tubs, tubs: q.tubs, n: q.tubs * q.each, q: q.each, tn: q.tubs, tq: q.each, count: true };
        else if (int(q.part, 2, 5) && int(q.among, 2, 5) && q.part * q.among <= 12) r = { total: 1 / q.part, tubs: 1, part: q.part, n: q.among, q: q.part * q.among, tn: q.among, tq: q.part, count: false }; else no('needs `order`: { tubs, each } or { part, among }');
        r.sizes = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12]; if (r.sizes.indexOf(r.q) < 0) no('has a jar of 1/' + r.q + ' that is not on the size list'); r.who = o.who || '🐸'; return r;
      },
      data: function () { return { n: 1, i: 0 }; },
      ask: function (r) { return r.count ? r.total + ' tubs of slime. ' + FR(1, r.q) + ' tub in each jar. How many jars?' : r.n + ' friends share ' + FR(1, r.part) + ' tub. How much does each get?'; },
      win: function (r) { return r.count ? r.total + ' ÷ 1/' + r.q + ' = ' + r.n + '. Each tub fills ' + r.q + ' jars.' : '1/' + r.part + ' ÷ ' + r.n + ' = 1/' + r.q + ' of a tub each.'; },
      how: function (r) { return ['The tubs hold all the slime you have.', r.count ? 'The story says 1/' + r.q + ' tub in each jar. Set that first.' : 'Each jar gets the same. Make them small enough.', { at: r.sizes.indexOf(r.q), say: r.count ? 'Now add jars until the slime is used up.' : 'Now set out one jar for each friend.' }]; },
      lesson: function (r) { var i = r.sizes.indexOf(r.q); return r.count ? ['Each jar holds 1/' + r.q + ' of a tub. Make the jar that small.', { at: i, say: 'One tub fills ' + r.q + ' jars. So ' + r.total + ' tubs fill ' + r.total + ' × ' + r.q + ' = ' + r.n + '.' }] : ['Cut the 1/' + r.part + ' into ' + r.n + ' parts, one for each friend.', 'A whole tub has ' + r.part + ' × ' + r.n + ' = ' + r.q + ' of those parts. So 1/' + r.q + '.', { at: i, say: 'Now set out ' + r.n + ' jars.' }]; },
      why: function (r) { return r.count ? r.tn + ' jars of 1/' + r.q + ' hold only ' + r.tn + '/' + r.q + ' of a tub. You have ' + r.total + ' tubs!' : r.n + ' jars of 1/' + r.part + ' need more slime than you have. Split the 1/' + r.part + '.'; },
      steps: function (r, slip) { var n = slip ? r.tn : r.n, i = r.sizes.indexOf(slip ? r.tq : r.q), out = []; if (i) out.push({ tap: 'smaller', times: i }); if (n > 1) out.push({ tap: 'more', times: n - 1 }); return out; },
      check: function (r, d) { return d.n === r.n && r.sizes[d.i] === r.q; }, trap: function (r, d) { return d.n === r.tn && r.sizes[d.i] === r.tq; },
      scene: function (X, V, id) {
        var r = X.r, d = X.d, st = X.stage, u = [0, 46, 34, 25, 20][r.tubs], gap = 2.6, h = 15, ty = 43, x0 = 50 - (r.tubs * u + (r.tubs - 1) * gap) / 2, go = false, done = 0, burp = false, col = function (t) { return SLIME[(X.memo.kind + t * 2 + (t === 3 ? 1 : 0)) % 6]; };
        var size = function () { return 1 / r.sizes[d.i]; }, rest = function () { go = false; done = 0; burp = false; };
        var lay = function () { var w = size() * u, p = w + 1.300, per = Math.max(1, Math.floor(91.3 / p)), rows = d.n > per ? 2 : 1; return { w: w, p: p, per: rows > 1 ? Math.min(per, Math.max(Math.ceil(d.n / 2), 1)) : d.n, rows: rows, max: Math.min(20, per * 2) }; };
        var spot = function (j) { var L = lay(), row = Math.floor(j / L.per), inrow = Math.min(L.per, d.n - row * L.per); return [50 - (inrow * L.p - 1.300) / 2 + (j % L.per) * L.p, L.rows > 1 ? (row ? 91 : 74.5) : 89, L.w]; };
        var many = function (dv) { return function () { var n = d.n + dv; if (n < 1 || n > lay().max) { sound('no'); if (n > 1) X.say('The shelf is full!'); return; } d.n = n; d.moved = true; rest(); sound(dv > 0 ? 'pop' : 'tick'); }; };
        var big = function (dv) { return function () { var i = d.i + dv; if (i < 0 || i >= r.sizes.length) { sound('no'); return; } d.i = i; d.n = Math.min(d.n, lay().max); d.moved = true; rest(); sound(dv > 0 ? 'tick' : 'pop'); }; };
        X.key('less', '− jar', 13.5, 21, false, 'One jar less', many(-1), 4.6, 109.5); X.key('more', '+ jar', 36, 21, false, 'One jar more', many(1), 4.6, 109.5);
        X.key('smaller', '▼ less', 64, 21, false, 'Smaller jars', big(1), 4.6, 109.5); X.key('bigger', '▲ more', 86.5, 21, false, 'Bigger jars', big(-1), 4.6, 109.5);
        K.touch(st, { x: 3, y: 60, w: 94, h: 33, z: 14, on: function () { return X.started() && !X.won(); }, scrub: { x: ['less', 'more'], y: ['smaller', 'bigger'] }, per: 6 }); poke(X, 88, 53);
        // the part of the tubs from slime amount a to b, as pieces with their tub's color
        var parts = function (a, b) { var out = [], t; b = Math.min(b, r.total); for (t = Math.floor(a + 1e-9); t < b - 1e-9; t++) { var lo = Math.max(a, t), hi = Math.min(b, t + 1); if (hi > lo + 1e-9) out.push([lo, hi, t]); } return out; };
        var pour = function () {
          rest(); go = true; var z = size(), ms = Math.max(110, Math.min(300, 1900 / d.n)); seq(X, d.n, ms, function (j) { done = j + 1; var a = j * z, some = a < r.total - 1e-9, p = spot(j), t = Math.min(r.tubs - 1, Math.floor(a + 1e-9)); sound(some ? 'pop' : 'tick'); if (some) { fx.boom(st, 'splash', p[0] + p[2] / 2, p[1] - h, { n: 6, size: 0.5, colors: [col(t)[0], '#ffffff'] }); fx.note(st, p[0] + p[2] / 2, p[1] - h - 2, j + 1, '#ffffff'); } }, function () { if (d.n * z < r.total - 1e-6) { burp = true; sound('toot'); fx.boom(st, 'bubble', 86, 42, { n: 18 }); } });
        };
        return {
          draw: function () {
            var s = '', z = size(), won = X.won(), show = X.teach >= 2 || X.help || won, t, j, k, used = go ? (burp ? r.total : Math.min(r.total, done * z)) : 0, reach = d.n * z;
            // the tubs: the top row is all the slime there is
            for (t = 0; t < r.tubs; t++) {
              var x = x0 + t * (u + gap), a = Math.max(0, Math.min(1, used - t)), full = Math.min(1, r.total - t); s += D.oval(x + u / 2, ty + 0.8, u * 0.52, 1, 'rgba(20,8,45,.3)') + glass(x, ty - h, u, h) + goo(x + 0.6 + a * (u - 1.200), ty - h + 1, (full - a) * (u - 1.200), h - 1.500, col(t), t + 1);
              if (r.part) for (k = 1; k < r.part; k++) s += D.line(x + 0.6 + k * (u - 1.200) / r.part, ty - h + 1, x + 0.6 + k * (u - 1.200) / r.part, ty - 1, '#ffffff', 0.5, 'stroke-dasharray="1.300 1.100"');
              if (show && z < 1 && !(go && !won)) for (k = 1; k < r.sizes[d.i]; k++) s += D.line(x + 0.6 + k * z * (u - 1.200), ty - h + 0.6, x + 0.6 + k * z * (u - 1.200), ty - 0.8, '#1c1440', 0.45, 'opacity=".75"');
              if (show && !go) { var rr = Math.max(0, Math.min(1, reach - t)); if (rr > 0) s += D.rect(x + 0.6, ty - h - 1.600, rr * (u - 1.200), 1.500, reach > r.total + 1e-6 ? '#ff9ab0' : '#fff3b0', 0.7); }
              s += D.rect(x + u / 2 - 7, ty - 1.200, 14, 5, '#6b4a2b', 1.200) + K.txt(x + u / 2, ty + 2.400, '1 tub', 3.700, '#ffffff');
            }
            if (r.part && !go) s += (show && z < 1 ? D.rect(x0 + u / r.part / 2 - 3.2, ty - h / 2 - 5.2, 6.4, 11, '#fffdf2', 1.600) : '') + D.frac(x0 + u / r.part / 2, ty - h / 2 + 0.4, 1, r.part, 4.600, '#1c1440');
            // what the child has set out
            s += plate(6, 48.500, 70, 9.500) + K.txt(10, 55, d.n + (d.n === 1 ? ' jar' : ' jars'), 5.200, '#ffffff', 'start') + K.txt(38, 55, 'with', 3.800, '#cfc6f5') + D.rect(45, 49.300, 29, 7.900, '#ffd23f', 1.600) + (z === 1 ? K.txt(50.500, 55, 1, 5.200, '#1c1440') : D.frac(50.500, 52.900, 1, r.sizes[d.i], 4.100, '#1c1440')) + K.txt(56, 54.800, 'tub each', 3.800, '#1c1440', 'start');
            s += D.rect(79, 58.500, 17, 1.500, 'rgba(255,255,255,.75)', 0.7) + blurp(87.5, 58.500, burp ? 1.150 : 0.6 + 0.02 * X.index, burp || won ? 'full' : go && reach > r.total + 1e-6 ? 'wow' : 'happy', burp || won ? 'class="k-bob"' : '');
            var L = lay(); if (L.rows > 1) s += D.rect(3, 75, 94, 1.200, 'rgba(255,255,255,.7)', 0.7);
            for (j = 0; j < d.n; j++) {
              var p = spot(j), w = p[2], air = go && j < done && j * z >= r.total - 1e-9; s += glass(p[0], p[1] - h, w, h);
              if (go && j < done) parts(j * z, (j + 1) * z).forEach(function (q) { s += goo(p[0] + 0.5 + (q[0] - j * z) / z * (w - 1), p[1] - h + 1, (q[1] - q[0]) / z * (w - 1), h - 1.600, col(q[2]), j + 2, fx.calm || j !== done - 1 ? '' : 'class="k-pop"'); });
              if (!r.count && L.rows === 1 && d.n <= 6) s += D.pic(r.who, p[0] + w / 2, p[1] - h - 4.800, Math.min(9.5, Math.max(6, L.p - 0.6)), go && j < done ? (air ? 'class="k-shake"' : 'class="k-bob"') : ''); else s += D.pic(r.who, p[0] + w / 2, p[1] - h * 0.46, Math.min(8, Math.max(3.400, w * 0.92)));
              if (air) s += D.text(p[0] + w / 2, p[1] - 1.600, 'air', Math.min(3.800, Math.max(2.600, w * 0.55)), '#ffffff', 'middle', '#3a1c5c');
            }
            s += K.txt(25, 97.300, 'How many jars?', 3.900, '#5a3a10') + K.txt(75, 97.300, 'How much in each?', 3.900, '#5a3a10'); V.set(s);
          },
          point: function () { if (go || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var i = r.sizes.indexOf(r.q); return d.i < i ? [67, 116] : d.i > i ? [89, 116] : d.n < r.n ? [39, 116] : d.n > r.n ? [16, 116] : null; },
          miss: function () {
            var z = size(), all = d.n * z, sizeOk = r.sizes[d.i] === r.q, t = all < r.total - 1e-6 ? 'Slime left over! Blurp drank it. Burp!' : all > r.total + 1e-6 ? 'The slime ran out. Some jars got only air!' : r.count ? 'All poured! But the story says 1/' + r.q + ' tub in each.' : 'All poured! But the story has ' + r.n + ' friends.';
            if (r.count && !sizeOk && !near(all, r.total)) t = 'Look at the story. How much goes in each jar?'; X.say(t); pour(); X.later(6200, function () { rest(); X.say(X.askFor()); });
          },
          win: function () { pour(); return r.count ? 'Every jar is full and every tub is empty!' : 'Fair and square! Everyone gets the same.'; }
        };
      }
    },
    // ---- decimals as drops: one drop is 0.1 (or 0.01), ten drops fill a tube
    drops: {
      action: 'Zip them up!', say: 'Slide over the drops to size one pouch. Then fill pouches!',
      read: function (o, no) {
        var un = o.unit || 0.1, T = Math.round(o.drops / un), n = o.among || Math.round(o.drops / o.pouch), e = o.among ? T / o.among : Math.round(o.pouch / un), t = Math.round(o.trap / un);
        if ((un !== 0.1 && un !== 0.01) || !int(T, 4, 150) || !int(e, 1, 60) || e * n !== T || !int(n, 2, 9)) no('needs `drops`, and a `pouch` or `among` that comes out even with 2 to 9 pouches'); if (!int(t, 1, 150) || t === e) no('needs a `trap`: the size a pouch gets with the slip');
        return { unit: un, total: T, each: e, n: n, te: t, among: !!o.among, tubes: Math.max(Math.ceil(T / 10), Math.ceil(t / 10)) };
      },
      data: function () { return { e: 1, k: 0 }; },
      ask: function (r) { var f = function (v) { return K.nice(v * r.unit); }; return r.among ? 'Share ' + f(r.total) + ' liters over ' + r.n + ' pouches. Use every drop!' : f(r.total) + ' liters of slime. ' + f(r.each) + ' in each pouch. How many pouches?'; },
      win: function (r) { var f = function (v) { return K.nice(v * r.unit); }; return r.among ? r.total + ' drops ÷ ' + r.n + ' = ' + r.each + ' drops. So ' + f(r.total) + ' ÷ ' + r.n + ' = ' + f(r.each) + '.' : r.total + ' drops ÷ ' + r.each + ' drops = ' + r.n + '. So ' + f(r.total) + ' ÷ ' + f(r.each) + ' = ' + r.n + '.'; },
      how: function (r) { var f = function (v) { return K.nice(v * r.unit); }; return ['One drop is ' + f(1) + ' liter. Ten drops fill a tube.', r.among ? 'Every pouch gets the same. Try ' + r.each + ' drops in each.' : 'Each pouch holds ' + f(r.each) + '. That is ' + r.each + ' drops.', { at: Math.floor((r.each - 1) / 10) + (r.each - 1) % 10, say: 'Now press Fill until the tubes are empty!' }]; },
      lesson: function (r) { var f = function (v) { return K.nice(v * r.unit); }, at = Math.floor((r.each - 1) / 10) + (r.each - 1) % 10; return r.among ? ['Count in drops. ' + f(r.total) + ' liters is ' + r.total + ' drops.', r.total + ' drops ÷ ' + r.n + ' = ' + r.each + ' drops in each pouch.', { at: at, say: r.each + ' drops is ' + f(r.each) + ' liters. Fill all ' + r.n + '!' }] : ['One drop is ' + f(1) + ' liter. So ' + f(r.each) + ' is ' + r.each + ' drops, not ' + r.te + '.', { at: at, say: f(r.total) + ' is ' + r.total + ' drops. Take out ' + r.each + ' each time.' }, { at: at + r.n - 1, say: r.total + ' ÷ ' + r.each + ' = ' + r.n + ' pouches!' }]; },
      why: function (r) { return r.among ? 'Every drop must go in. Use bigger pouches!' : K.nice(r.each * r.unit) + ' is ' + r.each + ' drops. You put ' + r.te + ' in one pouch.'; },
      steps: function (r, slip) { var e = (slip ? r.te : r.each) - 1, out = []; if (Math.floor(e / 10)) out.push({ tap: 'up10', times: Math.floor(e / 10) }); if (e % 10) out.push({ tap: 'up1', times: e % 10 }); out.push({ tap: 'fill', times: slip ? (r.among ? r.n : Math.min(9, Math.ceil(r.total / r.te))) : r.n }); return out; },
      check: function (r, d) { return d.e === r.each && d.k === r.n; }, trap: function (r, d) { return d.e === r.te && d.k > 0; }, ready: function (r, d) { return d.k > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, N = r.tubes, p = Math.min(8.8, 88 / N), rad = Math.min(1.92, p * 0.36), x0 = 50 - N * p / 2, by = 71.5, dy = 4.05, cap = r.among ? r.n : 9, shut = false, f = function (v) { return K.nice(v * r.unit); };
        var at = function (i) { return [x0 + (Math.floor(i / 10) + 0.5) * p, by - 2.400 - (i % 10) * dy]; }, used = function () { return Math.min(r.total, d.e * d.k); }, C = function () { return SLIME[X.memo.kind]; }, px = function (j) { return 7.200 + j * 9.100; };
        var set = function (v) { v = Math.max(1, Math.min(N * 10, v)); if (v === d.e) return false; d.e = v; d.k = 0; d.moved = true; shut = false; return true; }, step = function (dv) { return function () { sound(set(d.e + dv) ? (Math.abs(dv) > 1 ? 'pop' : 'tick') : 'no'); }; };
        X.key('down10', '−10', 9.5, 15, false, 'Ten drops less', step(-10), 4.4, 109.5); X.key('down1', '−1', 26, 15, false, 'One drop less', step(-1), 4.4, 109.5); X.key('up1', '+1', 42.5, 15, false, 'One drop more', step(1), 4.4, 109.5); X.key('up10', '+10', 59, 15, false, 'Ten drops more', step(10), 4.4, 109.5);
        X.key('fill', 'Fill ▶', 83.5, 28, true, 'Fill one pouch', function () {
          var u = used(), left = r.total - u; if (left <= 0) { sound('no'); X.say('No slime left. The tubes are empty!'); return; } if (d.k >= cap) { sound('no'); X.say(r.among ? 'All ' + r.n + ' pouches are full. But slime is left!' : 'No room for more pouches!'); return; }
          var take = Math.min(left, d.e), to = [px(d.k), 90], i; for (i = 0; i < Math.min(5, take); i++) fx.fly(st, '', at(u + Math.floor(i * take / Math.min(5, take))), to, { html: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="' + C()[0] + '"/><circle cx="3.600" cy="3.600" r="1.100" fill="#fff" opacity=".8"/></svg>', size: 4.6, ms: 260 + i * 60, high: 6 }); d.k += 1; d.moved = true; sound(take < d.e ? 'no' : 'pop'); fx.note(st, to[0], 80, take < d.e ? '?' : d.k, '#ffffff'); fx.boom(st, 'splash', to[0], 88, { n: 10, size: 0.5, colors: [C()[0], '#ffffff'] });
        }, 4.8, 109.5);
        K.touch(st, { x: x0 - 1, y: by - 43, w: N * p + 2, h: 44, z: 14, on: function () { return X.started() && !X.won(); }, value: function () { return d.e; }, want: function (qx, qy) { var c = Math.max(0, Math.min(N - 1, Math.floor((qx - x0) / p))), row = Math.max(0, Math.min(9, Math.round((by - 2.400 - qy) / dy))); return c * 10 + row + 1; }, set: function (v) { X.wave += 1; if (set(v)) { sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
        poke(X, 92, 86);
        return {
          draw: function () {
            var s = '', c = C(), i, j, u = used(), won = X.won(), show = X.teach >= 1 || X.help || won, lo = u, hi = u + d.e, g = P.grad([P.light(c[0], 0.6), c[0], c[1]], 'ball'), lib = 'dr' + serial; s += g.def;
            s += D.rect(x0 - 2, by - 1, N * p + 4, 2.600, '#6b4a2b', 1.200);
            for (i = 0; i < N; i++) s += D.rect(x0 + i * p + 0.35, by - 43.300, p - 0.7, 43.300, 'rgba(255,255,255,.17)', Math.min(2.600, p / 2.4), 'stroke="rgba(255,255,255,.75)" stroke-width=".45"');
            // the drops the next pouch would take: a bright band behind them
            if (d.k < cap && u < r.total) for (i = Math.floor(lo / 10); i <= Math.floor((hi - 1) / 10) && i < N; i++) { var a = Math.max(lo, i * 10) % 10, b = Math.min(hi - 1, i * 10 + 9) % 10, over = Math.min(hi - 1, i * 10 + 9) >= r.total; s += D.rect(x0 + i * p + 0.6, by - 2.400 - b * dy - dy / 2, p - 1.200, (b - a + 1) * dy, over ? 'rgba(255,120,150,.4)' : 'rgba(255,240,150,.5)', 1.700, 'stroke="' + (over ? '#ffc4d2' : '#fff3b0') + '" stroke-width=".6"'); }
            for (i = 0; i < N * 10; i++) { var q = at(i), on = i < r.total && i >= u; if (on) s += D.circ(q[0], q[1], rad, g.url) + D.circ(q[0] - rad * 0.35, q[1] - rad * 0.4, rad * 0.25, '#ffffff', 'opacity=".9"'); else if (i < r.total || (i >= lo && i < hi)) s += D.circ(q[0], q[1], rad * 0.8, 'none', 'stroke="rgba(255,255,255,.5)" stroke-width=".3"'); }
            // what a drop and a tube are worth, always in sight
            s += plate(3, 74, 94, 7.200) + D.circ(8, 77.600, 1.900, g.url) + K.txt(11.200, 79.100, '= ' + f(1) + ' L', 4, '#ffffff', 'start') + D.rect(28.500, 74.900, 3, 5.400, 'rgba(255,255,255,.35)', 1.200, 'stroke="#ffffff" stroke-width=".4"') + K.txt(33, 79.100, '= ' + (r.unit === 0.1 ? '1' : '0.1') + ' L', 4, '#ffffff', 'start') + D.rect(49.500, 74.700, 46.800, 5.800, '#ffd23f', 1.400) + K.txt(73, 79, 'Pouch: ' + d.e + (d.e === 1 ? ' drop' : ' drops') + (show ? ' = ' + f(d.e) + ' L' : ''), 3.700, '#1c1440');
            // the pouches on the belt
            s += P.belt(1, 96, 98, d.k * 2, '#c9b8f0');
            for (j = 0; j < (r.among ? r.n : Math.min(cap, d.k + 1)); j++) {
              var full = j < d.k ? Math.max(0, Math.min(d.e, r.total - j * d.e)) : 0, x = px(j), next = j >= d.k, bad = !next && full < d.e, cols = d.e <= 4 ? 2 : d.e <= 6 ? 2 : d.e <= 12 ? 3 : 4, rows = Math.ceil(d.e / cols), m = Math.min(5.600 / cols, 7 / rows), body = ''; if (next && !r.among && u >= r.total) break;
              body += D.rect(x - 4, 84.600, 8, 11, next ? 'rgba(255,255,255,.18)' : bad ? '#ffd3dd' : '#ffffff', 1.500, 'stroke="' + (bad ? '#ff6b8f' : '#ffffff') + '" stroke-width=".5"' + (next ? ' stroke-dasharray="1.300 1"' : '')) + D.rect(x - 4, 84.600, 8, 1.900, next ? 'rgba(255,255,255,.35)' : c[1], 0.8);
              if (d.e <= 20) for (i = 0; i < d.e; i++) { var ex = x + ((i % cols) - (cols - 1) / 2) * m, ey = 94.300 - m / 2 - Math.floor(i / cols) * m; body += i < full ? D.circ(ex, ey, m * 0.43, g.url) : D.circ(ex, ey, m * 0.36, 'none', 'stroke="' + (next ? '#ffffff' : '#ff6b8f') + '" stroke-width=".25" opacity=".8"'); }
              else body += D.rect(x - 3.300, 94.800 - 7.400 * full / d.e, 6.600, 7.400 * full / d.e, c[0], 0.8) + K.txt(x, 92, d.e, 3.400, '#1c1440');
              s += '<g class="' + (won && !fx.calm ? 'k-bob' : '') + '" style="animation-delay:-' + j * 0.17 + 's">' + body + '</g>' + (next ? '' : D.text(x, 83.900, bad ? '?' : j + 1, 3.600, '#ffffff', 'middle', '#3a1c5c'));
            }
            s += blurp(92, 96, won ? 0.76 : 0.6 + 0.03 * X.index, won ? 'full' : u >= r.total && d.k * d.e > r.total ? 'wow' : 'happy', won ? 'class="k-bob"' : ''); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && d.k < 1))) return null; var v = r.each - d.e; return v >= 10 ? [62, 116] : v > 0 ? [45, 116] : v <= -10 ? [12, 116] : v < 0 ? [29, 116] : d.k < r.n ? [86, 116] : null; },
          miss: function () { var left = r.total - d.e * d.k; X.say(d.e > r.total ? 'A pouch of ' + d.e + ' drops? You only have ' + r.total + '!' : left < 0 ? 'That last pouch did not fill up. Pouches are too big!' : left > 0 ? (r.among && d.k >= r.n ? 'Pouches full, but slime is left. Make them bigger!' : 'There is still slime in the tubes. Keep filling!') : r.among ? 'All gone, but you need ' + r.n + ' pouches.' : 'Every pouch needs ' + f(r.each) + ' liters. Count the drops!'); if (left < 0) fx.shake(st, 1); X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { sound('ding'); for (var j = 0; j < r.n; j++) (function (k) { X.sk.after(120 * k, function () { fx.boom(st, 'splash', px(k), 84, { n: 9, size: 0.6, colors: [C()[0], '#ffffff'] }); }); })(j); return r.among ? 'Zip! Every pouch is the same.' : 'Zip! ' + r.n + ' pouches and not a drop left.'; }
        };
      }
    }
  };

  S.shell.add('slimelab', function (spec) {
    room = ROOMS[spec.room] ? spec.room : 'cups';
    var J = function (G) { return JOBS[G.r.job]; };
    return K.build('slimelab', spec, {
      picks: ['💚', '🩷', '💙', '💛', '💜', '🧡'], pickKey: 'slimes', pickLabel: 'Make the slime this color', lines: ['Pick a slime color!', 'Squish Blurp! Tap 3 times!'], intro: 'Pick a slime color. Then squish Blurp!',
      host: '🧪', hostLabel: 'Blurp the slime', emoji: '🧪', done: 'The lab is sparkling and Blurp is full!', last: 'Last batch. You can do it!', askSize: 4.1, cheerAt: [50, 42],
      read: function (o, name) {
        var kind = Object.keys(JOBS).filter(function (k) { return o[k] != null; })[0], no = function (t) { fail('slimelab', name + ' ' + t); }; if (!kind) no('needs one of ' + Object.keys(JOBS).join(', ')); var r = JOBS[kind].read(o, no); r.job = kind; r.kind = kind + (r.count === false ? ' share' : '') + (r.among ? ' among' : '') + (r.unit || ''); return r;   // kind: a lesson picks a round of the same kind
      },
      data: function (G) { return J(G).data(G.r); }, say: function (G) { return J(G).say; }, ask: function (G) { return J(G).ask(G.r); }, action: function (G) { return J(G).action; },
      lesson: function (G) { return J(G).lesson(G.r); }, how: function (G) { return J(G).how(G.r); }, win: function (G) { return J(G).win(G.r); }, why: function (G) { return J(G).why(G.r); }, steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready ? JOBS[r.job].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 73, 3, true), Z = K.view(X, 0, 26, 100, 98, 30), hits = 0, C = function () { return SLIME[X.memo.kind]; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 50, x: 50, y: 64, label: 'Blurp the slime', hand: [62, 76], onTap: function (n) { hits = n; fx.boom(st, 'splash', 50, 60, { n: 16 + n * 14, size: 0.8 + n * 0.25, colors: [C()[0], P.light(C()[0], 0.5), '#ffffff'] }); if (n === 3) fx.shake(st, 1); } });
        var H = J(X.G).scene(X, V, serial += 1);
        return {
          draw: function () { if (X.started()) { H.draw(); return; } var c = C(), k = X.step() === 1; V.set(P.glow(50, 62, 44, '#ffffff', 0.35) + (k ? goo(24, 88, 52, 6, c, 4) : '') + blurp(50, 90, 2.500 + hits * 0.16, hits === 2 ? 'wow' : 'happy', k ? 'class="k-bob"' : '', k ? P.mix('#8be84e', c[0], hits / 3) : '')); },
          point: function () { return H.point(); }, miss: function () { H.miss(); },
          win: function () { var t = H.win(); fx.punch(st, 50, 60, 1.05); X.sk.after(500, function () { fx.boom(st, 'confetti', 50, 80, { n: 44, colors: [C()[0], '#ffffff', '#ffd23f', '#ff7fc6'] }); }); X.say(X.index === X.total - 1 ? 'Blurp ate the leftovers of the leftovers!' : t); if (X.index === X.total - 1) { fx.finale(X, [C()[0], '#ffffff', '#ffd23f']); X.sk.after(2300, function () { sound('toot'); fx.shake(st, 1.500); Z.set('<g class="k-pop" style="transform-origin:50px 124px">' + goo(0, 112, 100, 13, C(), 9) + blurp(50, 121, 4.4, 'full', 'class="k-bob"', P.mix('#8be84e', C()[0], 0.5)) + D.pic('👑', 52, 41, 17) + '</g>'); fx.boom(st, 'bubble', 50, 90, { n: 40 }); }); } }
        };
      }
    });
  });
})();
