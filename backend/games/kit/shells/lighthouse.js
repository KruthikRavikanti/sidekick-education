/* Sidekick game shell: lighthouse. A lighthouse at night, under the northern lights. It sits on core.js, look.js, pieces.js.
   The light turns and leaves a glowing slice. An angle is how far the light opened or turned, never how long the light is.
   Every round has a `kind`, and each kind is its own toy:
     { kind: 'open', ref: 60, refLen: 26, a: 20, len: 10, goal: 'same' }     swing the little light as wide as Grandpa's. goal: same, bigger, smaller. to: an answer for bigger or smaller
                                                                            slip: the light gets longer (or shorter) but never opens
     { kind: 'turn', of: [1, 4], trap: 45 }   { kind: 'turn', deg: 180, trap: 90 }     turn the light round the bay and wake the animals in the slice
     { kind: 'lamps', n: 360, say: 'full', trap: 100, big, fog, from: 0 }   360 little lamps in a ring, one for each degree
     { kind: 'draw', deg: 45, left: true }                                  slide the brass protractor onto the corner, then turn the ray. slip: the corner sits on its edge
     { kind: 'walk', deg: 60, left: true }                                  a friend walks along a brass protractor with two scales, from the end the child picks. slip: from the far end, so 120
     { kind: 'part', whole: 90, known: [35], trap: 125, fog }               fill the dark part of the corner with your own light. Too much shines into the cat's window
   Round keys: those above; teach, ask, why, win, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), mates (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RAD = Math.PI / 180;
  var pt = function (x, y, r, a) { return [x + r * Math.cos(a * RAD), y - r * Math.sin(a * RAD)]; };   // degrees, counted up from the right
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // the northern lights: soft strips along a wave
  var aurora = function (y, amp, h, rgb, op, ph) { var g = P.grad(['rgba(' + rgb + ',0)', 'rgba(' + rgb + ',' + op * 0.5 + ')', 'rgba(' + rgb + ',' + op + ')', 'rgba(' + rgb + ',0)']), s = g.def, x, b, hh; for (x = -1; x < 101; x += 2) { b = y + amp * Math.sin(x * 0.07 + ph) + amp * 0.45 * Math.sin(x * 0.19 + ph * 2); hh = h * (0.68 + 0.32 * Math.sin(x * 0.41 + ph)); s += D.rect(x, b - hh, 2.3, hh, g.url); } return s; };
  // a lighthouse with a face. Its lamp sits 21.6 above its feet
  var LAMP = 21.6, tower = function (x, y, s, o) {
    var w = function (h) { return 4.7 - h / 17 * 1.5; }, band = function (a, b, c) { return D.poly([[-w(a), -a], [-w(b), -b], [w(b), -b], [w(a), -a]], c); }, g = P.grad(['#cdd9ef', '#ffffff', '#ffffff', '#b9c7e4'], 'flat'), lit = o.lit;
    return P.at(x, y, s, g.def + D.poly([[-4.7, 0], [-3.2, -17], [3.2, -17], [4.7, 0]], g.url) + band(1.8, 5, o.c) + band(14.6, 17, o.c) + (o.old ? band(6.6, 8, o.c) : '') + D.rect(-4.3, -18.7, 8.6, 1.9, '#2a3566', 0.6) + (lit ? D.circ(0, -LAMP, 5.4, '#fff3a6', 'opacity=".5"') : '') + D.rect(-2.8, -24.6, 5.6, 6, lit ? '#fff7c2' : '#50619c', 0.6, 'stroke="#2a3566" stroke-width=".5"') + D.poly([[-3.9, -24.3], [0, -29.6], [3.9, -24.3]], P.dark(o.c, 0.12)) + D.circ(0, -30, 0.8, '#ffd23f')
      + P.face(0, -11.6, 0.82, o.mood || 'happy') + (o.old ? '<path d="M0 -9.4q-1 -1.300 -3 -.5 -1 .5 -1.500 -.2 .2 2 2.400 1.800 1.500 -.2 2.100 -1.100 .6 .9 2.100 1.100 2.200 .2 2.400 -1.800 -.5 .7 -1.500 .2 -2 -.8 -3 .5z" fill="#ffffff" stroke="#c3cbe0" stroke-width=".2"/>' : D.oval(-3, -9.8, 0.8, 0.5, '#ff8fab', 'opacity=".7"') + D.oval(3, -9.8, 0.8, 0.5, '#ff8fab', 'opacity=".7"')), o.more);
  };
  K.look('lighthouse', { world: 'night|none|0||bell|-5', host: '🌟', fx: 'whoosh', face: function (mood) { return D.circ(50, 32, 27, '#fff3a6', 'opacity="' + (mood === 'yay' ? 0.55 : 0.28) + '"') + tower(50, 108, 3.4, { c: '#ff5d73', lit: true, mood: mood === 'oh' ? 'wow' : 'happy' }); }, art: function (p) {
    var T = p.T, g = P.grad(['#171b5e', '#2c3f9c', '#3a7fb6', '#2b7a97', '#135069']), s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i;
    for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (p.top + 44), 0.14 + p.rnd() * 0.42, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.65) + '"');
    return s + aurora(p.top + 6, 6, 32, '120,255,200', 0.5, 0.4) + aurora(p.top + 16, 5, 26, '196,150,255', 0.4, 2.1);
  } });

  var rock = function (x, y, w, c) { return D.path('M' + (x - w / 2) + ' ' + (y + 6) + 'q0 -5 ' + w * 0.12 + ' -5.500q' + w * 0.1 + ' -2.500 ' + w * 0.3 + ' -2q' + w * 0.25 + ' -1 ' + w * 0.36 + ' 1.200q' + w * 0.2 + ' .6 ' + w * 0.22 + ' 6.300z', c || '#3c4a80') + D.path('M' + (x - w * 0.34) + ' ' + (y + 0.8) + 'q' + w * 0.2 + ' -2 ' + w * 0.5 + ' -.6', 'none', 'stroke="#7f92d0" stroke-width=".8"'); };
  // a slice of light from a0 to a1 (degrees), and its two bright rays
  var arc = function (x, y, r, a0, a1) { var p = pt(x, y, r, a0), q = pt(x, y, r, a1), d = Math.abs(a1 - a0); return 'L' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + (d > 180 ? 1 : 0) + ' ' + (a1 > a0 ? 0 : 1) + ' ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2); };
  var light = function (x, y, r, a0, a1, rgb, op, more, edge) { var id = 'lh' + (light.n = (light.n || 0) + 1), full = Math.abs(a1 - a0) >= 359.9; return '<defs><radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + x + '" cy="' + y + '" r="' + r + '"><stop offset="0" stop-color="rgba(' + rgb + ',' + op + ')"/><stop offset="1" stop-color="rgba(' + rgb + ',' + op * (edge || 0.36) + ')"/></radialGradient></defs>' + (full ? D.circ(x, y, r, 'url(#' + id + ')', more) : D.path('M' + x + ' ' + y + arc(x, y, r, a0, a1) + 'Z', 'url(#' + id + ')', more)); };
  var ray = function (x, y, r, a, c, w) { var p = pt(x, y, r, a); return D.line(x, y, p[0], p[1], c || '#fff6c4', (w || 1) * 2.8, 'opacity=".3"') + D.arrow(x, y, p[0], p[1], c || '#fffbe0', w || 1); };
  var turnArc = function (x, y, r, a0, a1, c, w, dash) { if (Math.abs(a1 - a0) < 0.6) return ''; if (Math.abs(a1 - a0) >= 359.9) return D.circ(x, y, r, 'none', 'stroke="' + c + '" stroke-width="' + (w || 0.9) + '"'); return D.path('M' + arc(x, y, r, a0, a1).slice(1), 'none', 'stroke="' + c + '" stroke-width="' + (w || 0.9) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '')); };
  var puff = function (x, y, k, c, op, i) { return '<g class="k-bob" style="animation-delay:-' + ((i || 0) * 0.43).toFixed(2) + 's" opacity="' + op + '">' + P.cloud(x, y, k, c) + '</g>'; };
  var fogs = function (x, y, R, op) { var s = '', i, j, n = 0, px, py; for (j = -3; j <= 3; j++) for (i = -3; i <= 3; i++) { px = i * R / 3 + (j % 2 ? R / 6 : 0); py = j * R / 3.1; if (px * px + py * py > R * R * 1.12) continue; n += 1; s += puff(x + px, y + py + 1, R / 23, n % 3 === 0 ? '#c4d2f7' : n % 3 === 1 ? '#dbe5ff' : '#eef3ff', op, n); } return s; };
  var pill = function (x, y, t, c, size) { size = size || 4.6; var w = String(t).length * size * 0.62 + 3.4; return D.rect(x - w / 2, y - size * 0.78, w, size * 1.56, '#ffffff', size * 0.7, 'stroke="' + c + '" stroke-width=".8"') + K.txt(x, y + size * 0.36, t, size, P.dark(c, 0.55)); };
  var BAY = ['🐳', '🦭', '⛵', '🐢', '🐙', '🐧', '🐬', '🐟', '🚤', '🦀', '🐠', '🦢'];

  // what the ships bring. When the light is right, the cargo flies to Little Light. A miss shows somebody who did not want to be seen
  var YUM = { '🥞': 'Yum! Pancakes for everyone!', '🧦': 'New socks! Lighthouses get cold feet.', '🍌': 'Bananas! Now the seals are happy.', '🎂': 'Cake! Is it my birthday?', '🍕': 'Pizza by boat! Best night ever.', '🧸': 'A teddy bear! Now I can sleep.', '🧀': 'Cheese! It smells like Grandpa.', '🍪': 'Cookies! Only two got wet.' };
  var ferry = function (x, y, s, load, more) { return '<g ' + (more || '') + '>' + D.pic('⛵', x, y, s) + (load ? D.pic(load, x + s * 0.3, y - s * 0.36, s * 0.5) : '') + '</g>'; };
  var deliver = function (X, from) { if (!X.r.load) return; X.sk.after(1100, function () { fx.fly(X.stage, X.r.load, from, [11, 15.5], { size: 9, high: 10, ms: 850, spin: 360, then: function () { sound('ding'); X.host.pop(); fx.boom(X.stage, 'star', 11, 18, { n: 12 }); X.say(YUM[X.r.load] || 'Thank you, captain!'); } }); }); };
  var OOPS = [['🐳', 'a whale in his bath'], ['🐢', 'a turtle in pajamas'], ['🐙', 'an octopus in the shower'], ['🦭', 'a singing seal']];
  var KIND = {
    open: {
      how: function (r) { var k = Math.abs(r.to - r.a) / 10; return ['The blue lighthouse is Grandpa. The red one is you.', { at: Math.ceil(k / 2), say: r.goal === 'same' ? 'Swing it until it is as wide as Grandpa\'s.' : r.goal === 'bigger' ? 'Swing it open, wider than Grandpa\'s.' : 'Close it, less wide than Grandpa\'s.' }]; },
      read: function (o, bad) { var ten = function (v, a, b) { return typeof v === 'number' && v % 10 === 0 && v >= a && v <= b; }, len = function (v) { return v === 14 || v === 18 || v === 22 || v === 26; }, goal = o.goal || 'same', to = goal === 'same' ? o.ref : o.to;
        if (!ten(o.ref, 20, 150) || !ten(o.a, 10, 160) || !len(o.refLen) || !len(o.len) || !ten(to, 10, 160)) bad('needs `ref`, `a` (tens of degrees), `refLen`, `len` (14, 18, 22, 26), and `to` when the goal is bigger or smaller');
        var ok = function (a) { return goal === 'same' ? a === o.ref : goal === 'bigger' ? a > o.ref : a < o.ref; }; if (!ok(to) || ok(o.a) || o.len === o.refLen) bad('starts solved, or the light starts as long as the other one'); return { ref: o.ref, refLen: o.refLen, a: o.a, len: o.len, goal: goal, to: to, tilt: o.tilt || 0, ok: ok }; },
      data: function (r) { return { a: r.a, len: r.len }; },
      say: 'Swing the light open, or pull it longer.', action: 'Shine!',
      ask: function (r) { return r.goal === 'same' ? 'Open your light as wide as Grandpa\'s!' : r.goal === 'bigger' ? 'Make a bigger angle than Grandpa!' : 'Make a smaller angle than Grandpa!'; },
      win: function (r) { return r.goal === 'same' ? 'Same angle! Short light or long light, both open ' + r.ref + '°.' : 'Yes! An angle is how wide it opens, not how long.'; },
      why: function (r) { return r.a > r.ref ? 'A shorter light is still just as wide. Close it a little!' : 'A longer light is not a wider light. Swing it open!'; },
      steps: function (r, slip) { var out = [], k = slip ? (r.refLen - r.len) / 4 : (r.to - r.a) / 10; if (slip) out.push({ tap: k > 0 ? 'long' : 'short', times: Math.abs(k) }); else out.push({ tap: k > 0 ? 'open' : 'close', times: Math.abs(k) }); return out; },
      lesson: function (r) { return r.goal === 'same' ? ['Look how wide Grandpa opens: ' + r.ref + '°.', r.a < r.ref ? 'Swing your light open, bit by bit.' : 'Close your light, bit by bit.', 'Now both open the same. Length does not count!'] : ['Grandpa opens ' + r.ref + '°.', r.goal === 'bigger' ? 'Bigger means open wider than that.' : 'Smaller means open less than that.', 'Swing the light. Longer or shorter changes nothing!']; },
      check: function (r, d) { return r.ok(d.a); }, trap: function (r, d) { return d.a === r.a && d.len === r.refLen; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, gx = 25, mx = 69, y0 = 97, gy = y0 - LAMP * 1.26, my = y0 - LAMP * 1.1, land = false;
        var go = function (k, dv, lo, hi) { return function () { var v = d[k] + dv; if (v < lo || v > hi) { sound('no'); return; } d[k] = v; d.moved = true; land = false; sound(k === 'a' ? 'pop' : 'tick'); }; };
        X.key('close', 'Close', 13.5, 23, false, 'Close the light a little', go('a', -10, 10, 160), 4.4, 110); X.key('open', 'Open', 37.8, 23, true, 'Swing the light open', go('a', 10, 10, 160), 4.4, 110);
        X.key('short', 'Shorter', 62.2, 23, false, 'Make the light shorter', go('len', -4, 14, 26), 4.4, 110); X.key('long', 'Longer', 86.5, 23, false, 'Make the light longer', go('len', 4, 14, 26), 4.4, 110);
        K.hot(X, 'gramps', gx, 88, 15, 20, 'Grandpa Light', function () { sound('toot'); fx.boom(st, 'smoke', gx, gy - 9, { n: 12 }); fx.punch(st, gx, 86, 1.05); X.say('Ho ho! That tickles!'); });
        var tip = function () { return pt(mx, my, d.len, 90 - d.a / 2); };
        K.touch(st, { x: 46, y: 27, w: 54, h: 58, dir: 'turn', on: function () { return X.started() && !X.won(); }, at: tip, value: function () { return d.a * 100 + d.len; }, want: function (px, py) { var dx = Math.max(0, px - mx), dy = my - py, L = Math.sqrt(dx * dx + dy * dy); if (L < 5) return d.a * 100 + d.len; return clip(Math.round(Math.atan2(dx, dy) / RAD * 2 / 10) * 10, 10, 160) * 100 + clip(14 + Math.round((L - 14) / 4) * 4, 14, 26); }, set: function (v) { d.a = Math.floor(v / 100); d.len = v % 100; d.moved = true; land = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          back: function (n) { var s = P.water(0, 88, 100, 40, '#2d86ad'), i; for (i = 0; i < n; i++) s += P.glow(40 + i * 5, 88, 4, '#ffe9a0', 0.8) + P.boat(40 + i * 5, 89, 0.3, ['#ff5d73', '#ffd23f', '#3bceac', '#b388eb', '#ff9f43'][i]); return s + rock(25, 97, 30) + rock(73, 97, 34); },
          draw: function () {
            var s = '', done = X.won(), show = X.teach >= 2 || X.help || done, c = 90 + r.tilt, big = d.a >= r.ref + 30, far = d.a <= r.ref - 30;
            s += light(gx, gy, r.refLen, c - r.ref / 2, c + r.ref / 2, '255,196,120', 0.85) + light(mx, my, d.len, 90 - d.a / 2, 90 + d.a / 2, '150,255,226', 0.9) + tower(gx, y0, 1.26, { c: '#4f6fd8', lit: true, old: true, mood: 'happy' }) + tower(mx, y0, 1.1, { c: '#ff5d73', lit: true, mood: done ? 'happy' : big ? 'wow' : far ? 'sleep' : 'happy' }) + D.pic(X.pick(), mx + 14, y0 - 2, 11, done ? 'class="k-bob"' : '');
            // Grandpa's opening, laid on the little light: same corner, so the two openings can be compared
            if (land || done || (X.teach >= 2 && X.started())) s += '<g ' + (land || done ? 'style="animation:lhland .9s cubic-bezier(.4,0,.3,1) both"' : '') + '>' + D.path('M' + mx + ' ' + my + arc(mx, my, r.refLen, 90 - r.ref / 2, 90 + r.ref / 2) + 'Z', 'rgba(255,196,120,' + (land || done ? 0.34 : 0.1) + ')', 'stroke="#ffb65c" stroke-width=".8" stroke-dasharray="1.6 1.4"') + '</g>';
            s += ray(gx, gy, r.refLen, c - r.ref / 2, '#ffd9a0') + ray(gx, gy, r.refLen, c + r.ref / 2, '#ffd9a0') + turnArc(gx, gy, 6.5, c - r.ref / 2, c + r.ref / 2, '#ff8a2a', 1.1) + D.circ(gx, gy, 1.5, '#ff8a2a');
            s += ray(mx, my, d.len, 90 - d.a / 2, '#d9fff2') + ray(mx, my, d.len, 90 + d.a / 2, '#d9fff2') + turnArc(mx, my, 6.5, 90 - d.a / 2, 90 + d.a / 2, '#12b88a', 1.1) + D.circ(mx, my, 1.5, '#12b88a');
            s = '<style>@keyframes lhland{from{transform:translate(' + (gx - mx) + 'px,' + (gy - my).toFixed(2) + 'px)}}</style>' + s;
            s += P.plank(gx, y0 + 3.6, 19, 5, 'Grandpa', 3.5) + P.plank(mx, y0 + 3.6, 13, 5, 'you', 3.6);
            if (show && X.started()) s += pill(gx, y0 - 2.4, r.ref + '°', '#ff8a2a', 4.4) + pill(mx, y0 - 2.4, d.a + '°', '#12b88a', 4.4);
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || r.ok(d.a)) return null; return d.a < r.to ? [41, 116] : [17, 116]; },
          miss: function () { land = true; X.say(d.a === r.a ? (d.a < r.ref ? 'Longer, yes. Wider? Nope!' : 'Shorter, yes. Less wide? Nope!') : d.a < r.ref ? 'Too narrow! Swing it open more.' : 'Whoa, too wide! Close it a little.'); fx.shake(st, 0.8); X.later(4200, function () { X.say(X.askFor()); }); },
          win: function () { X.say(r.goal === 'same' ? 'A perfect match! Look, they fit.' : 'Grandpa is so proud of you!'); fx.boom(st, 'spark', mx, my - 10, { n: 26, colors: ['#9fffe6', '#ffffff'] }); }
        };
      }
    },
    turn: {
      how: function (r) { return ['We look down on the bay. The light starts at the top.', { at: 1, say: 'Turn it ' + (r.of ? '{' + r.of[0] + '/' + r.of[1] + '} of the circle' : r.deg + '°') + '. Who is in the light wakes up!' }]; },
      read: function (o, bad) { var deg = o.of ? 360 * o.of[0] / o.of[1] : o.deg, ok = function (v) { return typeof v === 'number' && v % 15 === 0 && v > 0 && v <= 360; }; if (!ok(deg) || !ok(o.trap) || o.trap === deg) bad('needs `of: [1, 4]` or `deg`, and a `trap`, both in steps of 15 degrees up to 360'); return { of: o.of || null, deg: deg, trap: o.trap }; },
      data: function () { return { n: 0 }; }, say: 'Drag the light around the bay.', action: 'Wake up!',
      ask: function (r) { return r.of ? 'Wake them up! Turn the light {' + r.of[0] + '/' + r.of[1] + '} of a circle.' : 'Wake them up! Turn the light ' + r.deg + ' degrees.'; },
      win: function (r) { var f = part(r.deg); return f === 'full' ? 'Yes! One full turn is 360°.' : 'Yes! ' + f + ' of a circle is ' + r.deg + '°.'; },
      why: function (r) { return r.of ? 'Cut the circle into ' + r.of[1] + ' equal parts. Light ' + r.of[0] + '.' : 'A full turn is 360°. How much of it is ' + r.deg + '°?'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.deg, out = []; if (v >= 90) out.push({ tap: 'far', times: Math.floor(v / 90) }); if (v % 90) out.push({ tap: 'on', times: v % 90 / 15 }); return out; },
      lesson: function (r) { var q = r.deg / 90; return r.of ? ['A full turn is 360°. Cut it into ' + r.of[1] + ' equal parts.', 'One part is 360 ÷ ' + r.of[1] + ' = ' + 360 / r.of[1] + '°.', r.of[0] > 1 ? 'We need ' + r.of[0] + ' parts. That is ' + r.deg + '°.' : 'So we turn just one part.'] : q % 1 ? ['A full turn is 360°.', 'Turn until the sign says ' + r.deg + '°.'] : ['A full turn is 360°. A quarter turn is 90°.', q === 4 ? '4 quarters make 360°. All the way round!' : r.deg + '° is ' + (q === 1 ? 'one quarter turn.' : q === 2 ? '2 quarters. That is half a turn.' : q + ' quarter turns.')]; },
      check: function (r, d) { return d.n === r.deg; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, cx = 50, cy = 62.5, R = 33.5, sign = K.readout(X, 15.5, 92.5, 25, 10), jump = false, look = false;
        var go = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 360) { sound('no'); return; } d.n = v; d.moved = v > 0; look = false; sound(Math.abs(dv) > 15 ? 'ding' : 'pop'); }; };
        X.key('back', '↩ Back', 18, 28, false, 'Turn the light back a little', go(-15), 4.6, 110); X.key('on', 'Turn a bit', 50, 32, false, 'Turn the light a little', go(15), 4.6, 110); X.key('far', 'Turn a lot', 82.500, 30, true, 'Turn the light a lot', go(90), 4.6, 110);
        K.touch(st, { x: 15, y: 27, w: 70, h: 71, dir: 'turn', on: function () { return X.started() && !X.won(); }, start: function (p) { jump = true; }, at: function () { return pt(cx, cy, R - 3, 90 - d.n); }, value: function () { return d.n; },
          want: function (px, py) { var dx = px - cx, dy = cy - py, a; if (dx * dx + dy * dy < 30) return d.n; a = Math.atan2(dx, dy) / RAD; while (a < d.n - 180) a += 360; while (a > d.n + 180) a -= 360; if (jump && a < 0 && d.n === 0 && a < -30) a += 360; jump = false; return clip(Math.round(a / 15) * 15, 0, 360); },
          set: function (v) { d.n = v; d.moved = v > 0; look = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          back: function () { var g = P.grad(['#4fc9d6', '#2a9dbd', '#1a7299'], 'ball'); return g.def + D.circ(cx, cy, R + 2.6, '#e9d7a6') + D.circ(cx, cy, R + 1.3, '#8fe3df') + D.circ(cx, cy, R, g.url) + D.circ(cx, cy, 19, 'none', 'stroke="#bff3f0" stroke-width=".4" opacity=".35"') + [[5, 34, '#4b8f7a'], [94, 36, '#4b8f7a'], [96, 78, '#3f7f77'], [3, 66, '#3f7f77']].map(function (q, i) { return P.pine(q[0], q[1], 0.7 + (i % 2) * 0.2, q[2]); }).join(''); },
          draw: function () {
            var s = '', i, a, p, done = X.won(), show = X.teach >= 2 || X.help || done, cut = r.of ? r.of[1] : 4;
            s += d.n > 0 ? light(cx, cy, R, 90, 90 - d.n, '255,236,130', 0.96, '', 0.84) : '';
            // equal parts to steer by: all of them while learning, only the four quarters in the solo round
            for (i = 0; i < cut; i++) if (show || X.teach >= 1) { p = pt(cx, cy, R, 90 - i * 360 / cut); s += D.line(cx, cy, p[0], p[1], '#ffffff', 0.5, 'stroke-dasharray="1.4 1.6" opacity=".75"'); }
            for (i = 0; i < 4; i++) { p = pt(cx, cy, R, 90 - i * 90); a = pt(cx, cy, R - 2.6, 90 - i * 90); s += D.line(p[0], p[1], a[0], a[1], '#ffffff', 0.7); }
            if ((look || (show && !done)) && r.deg < 360) s += D.path('M' + cx + ' ' + cy + arc(cx, cy, R, 90, 90 - r.deg) + 'Z', 'none', 'stroke="#ff9e5e" stroke-width="1" stroke-dasharray="2 1.6"');
            // twelve sleepers: the light wakes the ones inside the slice
            for (i = 0; i < 12; i++) { a = i * 30 + 15; p = pt(cx, cy, 24.500, 90 - a); var up = a < d.n; s += '<g opacity="' + (up ? 1 : 0.72) + '">' + D.pic(BAY[i], p[0], p[1], up ? 9 : 7.4, up && (done || look) ? 'class="k-shake" style="animation-iteration-count:infinite"' : '') + '</g>' + (up ? '' : K.txt(p[0] + 4, p[1] - 3, 'z', 3, '#e4f6ff')); }
            s += turnArc(cx, cy, 11, 90, 90 - d.n, '#ff7a3d', 1.4) + ray(cx, cy, R - 1, 90, '#ffffff', 0.8) + ray(cx, cy, R - 1, 90 - d.n, '#fff3a6', 1.2);
            s += D.text(cx - 6.6, cy - 13, 'start', 3.6, '#ffffff', 'middle', '#1a6a8c');
            // the lighthouse seen from above
            s += D.circ(cx, cy, 6.2, '#3c4a80') + D.circ(cx, cy, 5.2, '#ffffff') + D.circ(cx, cy, 4.2, '#ff5d73') + D.circ(cx, cy, 3, '#ffffff') + D.circ(cx, cy, 2, '#ffe27a', 'class="k-glow"');
            V.set(s); if (d.n > 0 && (show || r.of)) { sign.sprite.show(); sign.set(d.n + '°', show ? (part(d.n) === 'full' ? 'full turn' : part(d.n) ? part(d.n) + ' turn' : '') : '', 5); } else sign.sprite.hide();
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.deg) return null; return d.n > r.deg ? [20, 116] : r.deg - d.n >= 90 ? [86, 116] : [54, 116]; },
          miss: function () { look = true; X.say(d.n < r.deg ? 'Zzz! Some friends still sleep.' : 'Oops! You woke too many.'); X.later(4200, function () { look = false; X.say(X.askFor()); }); },
          win: function () { X.say(r.deg === 360 ? 'Everyone is up! Pool party!' : 'Good morning, sea friends!'); for (var i = 0; i < 12; i++) if (i * 30 + 15 < d.n) (function (q, k) { X.sk.after(80 + k * 90, function () { fx.boom(st, 'splash', q[0], q[1], { n: 9, size: 0.6 }); }); })(pt(cx, cy, 24.5, 75 - i * 30), i); }
        };
      }
    },
    lamps: {
      how: function (r) { return ['Each little lamp is 1 degree.', { at: 1, say: r.n === 360 ? 'Go all the way round, back to the start.' : 'Stop at ' + r.n + (r.n === 1 ? ' lamp.' : ' lamps.') }]; },
      read: function (o, bad) { var from = o.from || 0, ok = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v <= 400; }; if (!ok(o.n) || !ok(o.trap) || !ok(from) || o.trap === o.n || o.n === from) bad('needs `n` and a different `trap`, whole degrees up to 400'); return { n: o.n, trap: o.trap, from: from, big: !!o.big, fog: !!o.fog }; },
      data: function (r) { return { n: r.from }; }, say: 'Drag the flame. Each lamp is one degree.', action: 'Check the ring',
      ask: function (r) { return r.n === 360 ? 'Ships are coming! Light the ring all the way around.' : 'Light ' + r.n + (r.n === 1 ? ' degree!' : ' degrees!'); },
      win: function (r) { return r.n === 360 ? 'All 360 lamps! A full circle is 360 degrees.' : r.n === 1 ? 'One tiny lamp! One degree is 1 out of 360.' : r.n + ' little lamps make ' + r.n + ' degrees.'; },
      why: function (r) { return r.n === 1 ? 'One degree is just one lamp out of 360.' : 'A full circle has 360 little lamps, not 100.'; },
      steps: function (r, slip) { var v = (slip ? r.trap : r.n) - r.from, out = [], a = Math.abs(v), h = Math.floor(a / 100), t = Math.floor(a % 100 / 10), o = a % 10; if (v < 0) { if (Math.ceil(a / 10)) out.push({ tap: 'back', times: Math.ceil(a / 10) }); if (a % 10) out.push({ tap: 'one', times: 10 - a % 10 }); return out; } if (h) out.push({ tap: 'hund', times: h }); if (t) out.push({ tap: 'ten', times: t }); if (o) out.push({ tap: 'one', times: o }); return out; },
      lesson: function (r) { return r.n === 1 ? ['A full circle is cut into 360 tiny parts.', 'One degree is just one of them. One lamp!'] : r.n === 360 ? ['Every little lamp is one degree.', (r.big ? 'Big ring or small ring, ' : 'All the way round, ') + 'it takes 360 lamps.', 'So a full circle is 360 degrees.'] : ['A full circle is 360 degrees.', r.n === 180 ? 'Half of 360 is 180.' : r.n === 90 ? 'A quarter of 360 is 90.' : r.n + ' degrees is ' + r.n + ' little lamps.', 'So we light ' + r.n + ' lamps.']; },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, cx = 50, cy = 62.5, R = r.big ? 34 : 27, jump = false, lift = false;
        var HUE = ['#ff8a5c', '#ffb347', '#ffe066', '#c6f068', '#7df0a0', '#5fe8d0', '#5fd0ff', '#7fa8ff', '#a78bff', '#d38bff', '#ff8bd8', '#ff8aa0'];
        var go = function (dv) { return function () { var v = d.n + dv; if (v > 400) { sound('no'); return; } v = Math.max(0, v); if (v === d.n) { sound('no'); return; } d.n = v; d.moved = v !== r.from; lift = false; sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); if (d.n === 360) { sound('ding'); if (!r.fog) fx.boom(st, 'ring', cx, cy, { size: 2.2, colors: ['#fff3a6'] }); } }; };
        X.key('back', '−10', 13.5, 23, false, 'Ten lamps back', go(-10), 4.8, 110); X.key('one', '+1', 37.8, 23, false, 'One more lamp', go(1), 4.8, 110); X.key('ten', '+10', 62.2, 23, false, 'Ten more lamps', go(10), 4.8, 110); X.key('hund', '+100', 86.500, 23, true, 'A hundred more lamps', go(100), 4.8, 110);
        K.touch(st, { x: 13, y: 27, w: 74, h: 71, dir: 'turn', on: function () { return X.started() && !X.won(); }, start: function () { jump = true; }, at: function () { return r.fog && !X.help ? null : pt(cx, cy, R, 90 - d.n); }, value: function () { return d.n; },
          want: function (px, py) { var dx = px - cx, dy = cy - py, a; if (dx * dx + dy * dy < 60) return d.n; a = Math.atan2(dx, dy) / RAD; while (a < d.n - 180) a += 360; while (a > d.n + 180) a -= 360; if (jump && d.n === 0 && a < -30) a += 360; jump = false; var v = Math.round(a); if (Math.abs(v - 360) < 5) v = 360; return clip(v, 0, 400); },
          set: function (v) { var full = v === 360 && d.n !== 360; d.n = v; d.moved = v !== r.from; lift = false; sound(full ? 'ding' : 'tick'); if (full && !r.fog) fx.boom(st, 'ring', cx, cy, { size: 2.2, colors: ['#fff3a6'] }); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          back: function () { var g = P.grad(['rgba(20,24,84,.0)', 'rgba(28,20,74,.55)', 'rgba(60,30,90,.6)']); return g.def + D.rect(0, 24, 100, 104, g.url) + P.glow(cx, cy, 48, '#ffd98a', 0.4); },
          draw: function () {
            var s = '', i, k, p, q, done = X.won(), hide = r.fog && !done && !lift && !X.help, lines = [], m = Math.min(360, d.n), dim = '', col;
            for (i = 0; i < 360; i++) { p = pt(cx, cy, R, 89.5 - i); q = pt(cx, cy, R - (i % 10 === 0 ? 4 : 2.8), 89.5 - i); k = 'M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + 'L' + q[0].toFixed(2) + ' ' + q[1].toFixed(2); if (i < m) { col = Math.floor(i / 30); lines[col] = (lines[col] || '') + k; } else dim += k; }
            s += D.circ(cx, cy, R + 1.6, 'rgba(18,16,58,.72)', 'stroke="#e7b75a" stroke-width="1.1"');
            for (i = 0; i < m; i += 30) s += D.path('M' + cx + ' ' + cy + arc(cx, cy, R - 4.4, 90 - i, 90 - Math.min(m, i + 30)) + 'Z', HUE[i / 30], 'opacity=".62"');
            s += D.path(dim, 'none', 'stroke="#8d93cf" stroke-width=".3" opacity=".75"'); lines.forEach(function (t, j) { s += D.path(t, 'none', 'stroke="' + HUE[j] + '" stroke-width="1.5" opacity=".3"') + D.path(t, 'none', 'stroke="' + P.light(HUE[j], 0.35) + '" stroke-width=".42"'); });
            s += ray(cx, cy, R - 4.6, 90, '#ffffff', 0.7) + ray(cx, cy, R - 4.6, 90 - d.n, '#fff3a6', 1); if (d.n > 360) s += turnArc(cx, cy, R + 3, 90, 90 - (d.n - 360), '#ff7a7a', 1);
            if (!hide) { p = pt(cx, cy, R + 0.6, 90 - d.n); s += P.glow(p[0], p[1], 6, '#fff3a6', 0.8); }
            // the glass: what one lamp looks like up close
            if (X.started() && !r.fog) { var gx = 86, gy = 91.5, on = Math.min(m, 9), a0 = m <= 5 ? 0 : m - 5; s += '<g>' + D.circ(gx, gy, 9.4, '#10123c', 'stroke="#e7b75a" stroke-width="1.2"') + D.line(gx - 6.8, gy - 6.8, gx - 9.6, gy - 9.6, '#e7b75a', 1.8); for (i = 0; i < 7; i++) { k = a0 + i; var hx = gx - 6.6 + i * 2.2; s += k >= 360 ? '' : D.line(hx, gy - 4.6 + Math.abs(i - 3) * 0.5, hx, gy + 1, k < m ? P.light(HUE[Math.floor(k / 30) % 12], 0.3) : '#4b4f8f', 1.3); } s += K.txt(gx, gy + 4.7, '1 lamp', 3.2, '#ffe9b8') + K.txt(gx, gy + 7.9, '= 1°', 3.2, '#ffe9b8') + '</g>'; }
            if (r.fog && !done) s += fogs(cx, cy, R, hide ? 0.98 : 0.18);
            s += D.circ(cx, cy, 11.4, '#fff7dc', 'stroke="#e7b75a" stroke-width="1.2"') + K.txt(cx, cy + 1.4, d.n + '°', 7.4, '#4a2408') + K.txt(cx, cy + 6.2, d.n === 1 ? '1 lamp' : 'lamps', 3.1, '#8a5a2b');
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.n) return null; var v = r.n - d.n; return v < 0 ? [17, 116] : v >= 100 ? [90, 116] : v >= 10 ? [66, 116] : [41, 116]; },
          miss: function () { lift = true; X.say(d.n > 360 ? 'Round again! You passed the start.' : d.n < r.n ? 'Look, the ring is still open!' : 'Too many lamps! Go back a little.'); X.later(4600, function () { lift = false; X.say(X.askFor()); }); },
          win: function () { if (r.n === 1) fx.fly(st, '🐟', [50, 36], [84, 70], { size: 7, high: 16, ms: 1200, spin: 200 }); X.say(r.n === 1 ? 'So tiny! One small fish woke up.' : r.n === 360 ? 'The whole ring sings!' : 'The fog lifts. You did it!'); fx.boom(st, 'firework', cx, cy, { colors: HUE, n: 60, size: 1.1 }); }
        };
      }
    },
    draw: {
      how: function (r) { return ['Slide the center mark onto the pink corner.', { at: 5, say: 'Now turn the light to ' + r.deg + ' on the brass.' }]; },
      read: function (o, bad) { if (typeof o.deg !== 'number' || o.deg % 5 || o.deg < 15 || o.deg > 165) bad('needs `deg`, 15 to 165 in fives'); return { deg: o.deg, left: !!o.left, load: o.load || '' }; },
      data: function () { return { p: 5, n: 90 }; }, say: 'Slide the brass tool. Then turn the light.', action: 'Shine!',
      ask: function (r) { return 'Shine at ' + r.deg + ' degrees. Find the lost ship!'; },
      win: function (r) { return 'Corner on the center mark, light on ' + r.deg + '. That is ' + r.deg + '°.'; }, why: 'Put the center mark right on the corner first.',
      steps: function (r, slip) { var v = r.deg - 90, out = slip ? [] : [{ tap: 'slide', times: 5 }], a = Math.abs(v); if (Math.floor(a / 30)) out.push({ tap: v > 0 ? 'up30' : 'down30', times: Math.floor(a / 30) }); if (a % 30) out.push({ tap: v > 0 ? 'up' : 'down', times: a % 30 / 5 }); if (!out.length) out.push({ tap: 'up' }, { tap: 'down' }); return out; },
      lesson: function (r) { return ['The angle starts at the pink corner.', 'Slide the center mark right onto it.', { at: 5, say: 'Zero is on the first ray. Now turn the light to ' + r.deg + '.' }]; },
      check: function (r, d) { return d.p === 0 && d.n === r.deg; }, trap: function (r, d) { return d.p === 5 && d.n === r.deg; },
      scene: function (X, V) {
        // the corner is the lamp on the pier. The first ray lies along the pier. `p` steps from the center mark, `n` is the reading on the tool
        var r = X.r, d = X.d, st = X.stage, dir = r.left ? -1 : 1, ox = r.left ? 57 : 43, oy = 86, R = 30, U = R / 5, beam = false, seen = null;
        var cxOf = function () { return ox + dir * d.p * U; }, toA = function (n) { return dir > 0 ? n : 180 - n; }, mark = function () { return pt(cxOf(), oy, R, toA(d.n)); }, realOf = function (n) { var m = pt(cxOf(), oy, R, toA(n)); return Math.atan2(oy - m[1], (m[0] - ox) * dir) / RAD; }, real = function () { return realOf(d.n); }, hold = function () { var m = mark(); return pt(ox, oy, Math.sqrt(Math.pow(m[0] - ox, 2) + Math.pow(m[1] - oy, 2)) + 6.4, toA(real())); };
        var turn = function (dv) { return function () { var v = d.n + dv; if (v < 5 || v > 175) { sound('no'); return; } d.n = v; d.moved = true; beam = false; sound('tick'); }; }, slide = function (dv) { return function () { var v = d.p + dv; if (v < -5 || v > 5) { sound('no'); return; } d.p = v; d.moved = true; beam = false; sound(v === 0 ? 'ding' : 'pop'); if (v === 0) fx.boom(st, 'ring', ox, oy, { size: 0.8, colors: ['#ffe27a'] }); }; };
        X.key(r.left ? 'slideBack' : 'slide', '◀', 9.4, 15.6, !r.left, 'Slide the tool left', slide(-dir), 5, 110); X.key(r.left ? 'slide' : 'slideBack', '▶', 26, 15.6, r.left, 'Slide the tool right', slide(dir), 5, 110);
        X.key('down', '−5°', 42.6, 15.4, false, 'Turn the light back five degrees', turn(-5), 3.8, 110); X.key('up', '+5°', 58.9, 15.4, false, 'Turn the light on five degrees', turn(5), 3.8, 110); X.key('down30', '−30°', 75.2, 15.4, false, 'Turn back thirty', turn(-30), 3.8, 110); X.key('up30', '+30°', 91.4, 15, false, 'Turn on thirty', turn(30), 3.8, 110);
        var on = function () { return X.started() && !X.won(); }, set = function (k) { return function (v) { if (k === 'p' && v === 0) { sound('ding'); fx.boom(st, 'ring', ox, oy, { size: 0.8, colors: ['#ffe27a'] }); } else sound('tick'); d[k] = v; d.moved = true; beam = false; X.say(X.askFor()); X.draw(); st.changed(); }; };
        K.touch(st, { x: 1, y: 27, w: 98, h: 55, dir: 'turn', on: on, at: function () { var h = hold(); return [clip(h[0], 4, 96), Math.max(31, h[1])]; }, value: function () { return d.n; }, want: function (px, py) { var a = Math.atan2(Math.max(0.01, oy - py), (px - ox) * dir) / RAD, n, best = d.n, off = 999; for (n = 5; n <= 175; n += 5) if (Math.abs(realOf(n) - a) < off) { off = Math.abs(realOf(n) - a); best = n; } return best; }, set: set('n') });
        K.touch(st, { x: 1, y: 83, w: 98, h: 16, dir: 'h', on: on, at: function () { return [cxOf(), oy + 7.4]; }, value: function () { return d.p; }, want: function (px) { return clip(Math.round((px - ox) * dir / U), -5, 5); }, set: set('p') });
        return {
          back: function () { var g = P.grad(['rgba(255,170,150,0)', 'rgba(255,150,140,.5)', 'rgba(255,196,130,.75)']); return g.def + D.rect(0, 40, 100, 46, g.url) + P.water(0, 84, 100, 44, '#2f7fae'); },
          draw: function () {
            var s = '', i, a, p, q, c = cxOf(), m = mark(), done = X.won(), true_ = real(), g = P.grad(['#ffe9a8', '#f3c25a', '#c98a2e']), ship = pt(ox, oy, 50, toA(r.deg)), on0 = d.p === 0;
            var sx = clip(ship[0], 8, 92), sy = clip(ship[1], 33, 80);
            if (done || beam) { q = toA(true_); s += light(ox, oy, 62, q - 5, q + 5, '255,247,180', 0.95); }
            var boat = ''; if (done || beam || X.teach >= 2) boat = '<g opacity="' + (done ? 1 : beam ? 0.95 : 0.5) + '">' + ferry(sx, sy, done ? 15 : 12, r.load, done ? 'class="k-bob"' : '') + '</g>'; else boat = puff(sx, sy, 1.15, '#e6ecff', 0.95) + K.txt(sx, sy + 1.6, '?', 6, '#5468a8');
            if (!(done || beam)) s += boat;
            // the brass half ring
            s += g.def + '<g opacity="' + (done ? 0.55 : 1) + '">' + D.path('M' + (c - R) + ' ' + oy + 'A' + R + ' ' + R + ' 0 0 1 ' + (c + R) + ' ' + oy + 'h-9A' + (R - 9) + ' ' + (R - 9) + ' 0 0 0 ' + (c - R + 9) + ' ' + oy + 'Z', g.url, 'opacity=".94" stroke="#8a5a1a" stroke-width=".5"') + D.rect(c - R, oy - 0.2, 2 * R, 3.4, g.url, 0.8, 'stroke="#8a5a1a" stroke-width=".5"');
            for (i = 0; i <= 180; i += 5) { a = toA(i); p = pt(c, oy, R - 0.4, a); q = pt(c, oy, R - (i % 30 === 0 ? 3.4 : i % 10 === 0 ? 2.6 : 1.5), a); s += D.line(p[0], p[1], q[0], q[1], '#5b3509', i % 30 === 0 ? 0.6 : 0.35); if (i % 30 === 0 && i > 0 && i < 180) { p = pt(c, oy, R - 6, a); s += K.txt(p[0], p[1] + 1.2, i, 3.5, '#5b3509'); } }
            p = pt(c, oy, R - 5, toA(0)); s += K.txt(p[0], oy - 1.2, '0', 3.5, '#5b3509'); p = pt(c, oy, R - 5, toA(180)); s += K.txt(p[0], oy - 1.2, '180', 3.2, '#5b3509') + '</g>';
            if (!done) s += P.plank(c + (c > 50 ? -16.5 : 16.5), oy + 8.6, 22, 5.2, 'center mark', 3.3);
            // the pier is the first ray; the light is the second one. Both start at the corner
            s += D.rect(0, oy + 3.2, 100, 3, '#5b6aa8', 0) + D.rect(0, oy + 3.2, 100, 0.8, '#8fa0dc', 0) + ray(ox, oy, 50, toA(0), '#ffffff', 1);
            q = Math.sqrt(Math.pow(m[0] - ox, 2) + Math.pow(m[1] - oy, 2)) < 2 ? null : toA(true_); if (q != null) s += ray(ox, oy, 44, q, '#ffb13d', 1.2) + turnArc(ox, oy, 8, toA(0), q, '#ffffff', 1.1);
            // the center mark hangs under the tool; the corner is a star
            s += D.path('M' + c + ' ' + (oy - 4) + 'v6.500', 'none', 'stroke="' + (on0 ? '#1f9d61' : '#d6293e') + '" stroke-width="1.100"') + D.circ(c, oy, 1.7, 'none', 'stroke="' + (on0 ? '#1f9d61' : '#d6293e') + '" stroke-width=".8"');
            s += D.circ(ox, oy, 3, '#fff3a6', 'opacity=".6" class="k-glow"') + D.circ(ox, oy, 1.7, '#ff5d73', 'stroke="#ffffff" stroke-width=".6"');
            if (X.teach >= 2 || X.help) s += D.text(ox - dir * 11, oy - 3, 'corner', 3.4, '#ffffff', 'middle', '#26356e');
            if (beam || done) s += pill(ox - dir * 11, oy - 11, Math.round(true_) + '°', '#ff8a2a', 5);
            if (done || beam) s += boat;
            if (beam && seen) { p = pt(ox, oy, 53, toA(true_)); p = [clip(p[0], 9, 91), clip(p[1], 35, 76)]; s += '<g class="k-pop">' + D.pic(seen[0], p[0], p[1], 15) + [[-6, 5, 2.6], [-1, 6.6, 3], [4.5, 5.4, 2.6], [7.4, 1, 1.4], [-8, -2, 1.2]].map(function (b) { return D.circ(p[0] + b[0], p[1] + b[1], b[2], 'rgba(255,255,255,.88)', 'stroke="#bfe6f5" stroke-width=".3"'); }).join('') + '</g>'; }
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.p !== 0) return [d.p > 0 === (dir > 0) ? 12 : 29, 116]; var v = r.deg - d.n; return v === 0 ? null : Math.abs(v) >= 30 ? [v > 0 ? 94 : 78, 116] : [v > 0 ? 62 : 46, 116]; },
          miss: function () { beam = true; X.memo.oops = (X.memo.oops || 0) + 1; seen = OOPS[(X.memo.oops - 1) % 4]; sound('toot'); X.say('Oops, ' + seen[1] + '! ' + (d.p !== 0 ? 'The corner is off center.' : 'Read ' + r.deg + ' on the brass.')); var q = pt(ox, oy, 44, toA(real())); fx.boom(st, 'splash', clip(q[0], 6, 94), clip(q[1], 32, 82), { n: 20 }); X.later(4600, function () { beam = false; X.say(X.askFor()); }); },
          win: function () { deliver(X, [clip(pt(ox, oy, 50, toA(r.deg))[0], 8, 92), clip(pt(ox, oy, 50, toA(r.deg))[1], 33, 80)]); X.say('Ship ahoy! The captain waves.'); fx.boom(st, 'spark', clip(pt(ox, oy, 50, toA(r.deg))[0], 8, 92), clip(pt(ox, oy, 50, toA(r.deg))[1], 33, 80), { n: 30, colors: ['#fff3a6', '#ffffff', '#ffb13d'] }); }
        };
      }
    },
    walk: {
      how: function (r) { return ['Start where the white ray is. Stand on 0 there.', { at: 1, say: 'Walk to the orange ray and read the number.' }]; },
      read: function (o, bad) { if (typeof o.deg !== 'number' || o.deg % 5 || o.deg < 15 || o.deg > 165 || o.deg === 90) bad('needs `deg`, 15 to 165 in fives, and not 90'); return { deg: o.deg, left: !!o.left, side: o.left ? -1 : 1, load: o.load || '' }; },
      data: function () { return { s: 0, n: 0 }; }, say: 'Pick an end of the arch. Then walk to the light and count.', action: 'Measure!', ask: 'How wide does the light open?',
      win: function (r) { return 'Start at 0 on the first ray. It opens ' + r.deg + '°.'; }, why: function (r) { return 'Two scales! Start where the first ray says 0. It is ' + (r.deg < 90 ? 'less' : 'more') + ' than 90.'; },
      lesson: function (r) { return ['The white ray on the pier is where we start.', { at: 1, say: 'Our friend stands on 0 there. Now walk to the light.' }, { at: 2, say: 'It is ' + (r.deg < 90 ? 'narrower' : 'wider') + ' than a square corner. So ' + r.deg + '°, not ' + (180 - r.deg) + '°.' }]; },
      steps: function (r, slip) { var v = slip ? 180 - r.deg : r.deg, right = (r.side > 0) !== !!slip, out = [{ tap: right ? 'right' : 'left' }]; if (Math.floor(v / 30)) out.push({ tap: 'far', times: Math.floor(v / 30) }); if (v % 30) out.push({ tap: 'step', times: v % 30 / 5 }); return out; },
      check: function (r, d) { return d.s === r.side && d.n === r.deg; }, trap: function (r, d) { return d.s === -r.side && d.n === 180 - r.deg; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, ox = 50, oy = 88, R = 40, look = false, hey = 0, loose = false, dirA = function (s, n) { return s > 0 ? n : 180 - n; }, shipA = dirA(r.side, r.deg), here = function (rad) { return pt(ox, oy, rad, dirA(d.s, d.n)); };
        var stand = function (s) { return function () { d.s = s; d.n = 0; d.moved = true; look = false; sound('ding'); }; }, walk = function (dv) { return function () { if (!d.s) { sound('no'); X.say('Pick an end first: left or right?'); return; } var v = d.n + dv; if (v < 0 || v > 180) { sound('no'); return; } d.n = v; look = false; sound('tick'); }; };
        X.key('left', '◀ Left', 11.5, 19.5, false, 'Start at the left end', stand(-1), 4, 110); X.key('right', 'Right ▶', 32.5, 19.5, false, 'Start at the right end', stand(1), 4, 110); X.key('back', '−5°', 52.4, 16.4, false, 'Five degrees back', walk(-5), 4.4, 110); X.key('step', '+5°', 70.4, 16.4, false, 'Walk five degrees', walk(5), 4.4, 110); X.key('far', '+30°', 89, 17.4, true, 'Walk thirty degrees', walk(30), 4.4, 110);
        K.touch(st, { x: 2, y: 27, w: 96, h: 73, dir: 'turn', on: function () { return X.started() && !X.won(); }, start: function (p) { // the finger has to take the friend itself: one of the two at the ends first, then the one who walks
            var end = Math.abs(p[1] - 82) < 13 ? (p[0] < 20 ? -1 : p[0] > 80 ? 1 : 0) : 0, h = d.s ? here(R + 5) : null; loose = false; if (end && (!d.s || d.n === 0)) { d.s = end; d.n = 0; d.moved = true; return; } if (h && Math.abs(p[0] - h[0]) < 15 && Math.abs(p[1] - h[1]) < 15) return; loose = true; hey += 1; K.nope(st, p[0], p[1]); X.draw(); }, value: function () { return d.n; }, want: function (px, py) { if (loose) return null; var a = Math.atan2(Math.max(0, oy - py), px - ox) / RAD; return clip(Math.round((d.s > 0 ? a : 180 - a) / 5) * 5, 0, 180); }, set: function (v) { d.n = v; d.moved = true; look = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          back: function () { var g = P.grad(['rgba(255,150,190,0)', 'rgba(255,140,170,.45)', 'rgba(255,200,140,.7)']); return g.def + D.rect(0, 40, 100, 50, g.url) + P.water(0, 88, 100, 40, '#2f7fae'); },
          draw: function () {
            var s = '', i, p, q, a, done = X.won(), g = P.grad(['#ffe9a8', '#f3c25a', '#c98a2e']), help = X.teach >= 2 || X.help || done, on, two = [[R - 5, 1, '#5b3509'], [R - 11.5, -1, '#1b5d86']], ship = pt(ox, oy, 53, shipA);
            s += light(ox, oy, R + 7, dirA(r.side, 0), shipA, '255,240,150', 0.7, '', 0.5) + ferry(clip(ship[0], 7, 93), clip(ship[1], 32, 80), 11, done ? '' : r.load, 'class="k-bob"');
            s += g.def + D.path('M' + (ox - R) + ' ' + oy + 'A' + R + ' ' + R + ' 0 0 1 ' + (ox + R) + ' ' + oy + 'h-16A' + (R - 16) + ' ' + (R - 16) + ' 0 0 0 ' + (ox - R + 16) + ' ' + oy + 'Z', g.url, 'stroke="#8a5a1a" stroke-width=".5" opacity=".93"') + D.path('M' + (ox - R + 8) + ' ' + oy + 'A' + (R - 8) + ' ' + (R - 8) + ' 0 0 1 ' + (ox + R - 8) + ' ' + oy, 'none', 'stroke="#8a5a1a" stroke-width=".3"');
            for (i = 0; i <= 180; i += 5) { p = pt(ox, oy, R, i); q = pt(ox, oy, R - (i % 30 ? 1.6 : 3), i); s += D.line(p[0], p[1], q[0], q[1], '#5b3509', i % 30 ? 0.35 : 0.6); }
            // the same arch, counted from both ends. The scale that belongs to the walk lights up
            two.forEach(function (t) { on = d.s === t[1]; for (i = 0; i <= 180; i += 30) { a = t[1] > 0 ? i : 180 - i; p = pt(ox, oy, t[0], a); if (i === 0 || i === 180) p[1] -= 1.6; if (on) s += D.circ(p[0], p[1] - 0.1, 3, '#fffbe0', 'opacity=".9"'); s += K.txt(p[0], p[1] + 1.2, i, on ? 3.8 : 3.2, t[2]); } });
            s += D.rect(0, oy + 0.4, 100, 3, '#5b6aa8', 0) + D.rect(0, oy + 0.4, 100, 0.8, '#8fa0dc', 0) + ray(ox, oy, 49, dirA(r.side, 0), '#ffffff', 1.1) + ray(ox, oy, 47, shipA, '#ffb13d', 1.2) + turnArc(ox, oy, 9, dirA(r.side, 0), shipA, '#ffffff', 1.1) + D.circ(ox, oy, 2, '#ff5d73', 'stroke="#ffffff" stroke-width=".7"') + D.text(ox + r.side * 34, oy + 9, 'first ray', 3.4, '#ffffff', 'middle', '#26356e');
            if (help) s += D.line(ox, oy - 3, ox, oy - R + 17, '#ffffff', 0.5, 'stroke-dasharray="1.4 1.2"') + D.path('M' + ox + ' ' + (oy - 5) + 'h' + r.side * 5 + 'v5', 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.2 1"');
            // the walk: glowing footprints from the end that was picked
            if (d.s) { for (i = 5; i < d.n; i += 5) { p = pt(ox, oy, R + 2, dirA(d.s, i)); s += D.circ(p[0], p[1], 0.85, d.s === r.side || (!look && !done) ? '#7dffc8' : '#ffb3c7'); } s += P.glow(here(R + 5)[0], here(R + 5)[1], 9, '#fff3a6', 0.8) + D.pic(X.pick(), here(R + 5)[0], here(R + 5)[1], 11); if (d.n) s += pill(50, oy - 17, d.n + '°', d.s > 0 ? '#c98a2e' : '#2f86b8', 6); }
            else [[-1, '◀'], [1, '▶']].forEach(function (t) { s += P.glow(ox + t[0] * 44, oy - 4, 9, '#fff3a6', 0.7) + '<g ' + (hey ? 'class="k-shake" data-k="' + hey + '"' : '') + '>' + D.pic(X.pick(), ox + t[0] * 44, oy - 4, hey ? 12 : 10, 'class="k-bob"') + '</g>'; });
            if (done) s += pill(50, oy - 17, r.deg + '°', '#12b88a', 6.6); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.s !== r.side) return [r.left ? 14 : 35, 117]; var v = r.deg - d.n; return !v ? null : v >= 30 ? [92, 117] : v > 0 ? [73, 117] : [55, 117]; },
          miss: function () { look = true; var p = d.s ? here(R + 5) : [50, 60]; fx.boom(st, 'splash', clip(p[0], 6, 94), clip(p[1], 30, 90), { n: 16 }); X.say(d.s === r.side ? 'Good start! But stop right at the orange light.' : d.n === 180 - r.deg ? 'You walked in from the far side! That is the other part.' : 'Start at the white ray. It says 0 there.'); X.later(4800, function () { look = false; X.say(X.askFor()); }); },
          win: function () { X.say(r.deg < 90 ? 'Measured! Narrower than a square corner.' : 'Measured! Wider than a square corner.'); deliver(X, [clip(pt(ox, oy, 53, shipA)[0], 7, 93), clip(pt(ox, oy, 53, shipA)[1], 32, 80)]); var p = here(R + 5); fx.boom(st, 'spark', p[0], p[1], { n: 30, colors: ['#fff3a6', '#ffffff', '#7dffc8'] }); }
        };
      }
    },
    part: {
      how: function (r) { return [(r.known.length > 1 ? 'Two parts are' : 'One part is') + ' lit. The dark part is yours.', { at: 1, say: 'Open your light until no dark is left.' }]; },
      read: function (o, bad) { var k = o.known || [], sum = k.reduce(function (a, b) { return a + b; }, 0), ans = o.whole - sum, ok = function (v) { return typeof v === 'number' && v % 5 === 0 && v > 0 && v <= 360 - sum; }; if ([90, 180, 360].indexOf(o.whole) < 0 || !k.length || !ok(ans) || !ok(o.trap) || o.trap === ans) bad('needs `whole` (90, 180, 360), `known` (a list in fives) and a different `trap` that fits in the circle'); return { whole: o.whole, known: k, sum: sum, ans: ans, trap: o.trap, fog: !!o.fog }; },
      data: function () { return { n: 0 }; }, say: 'Open your light. Fill only the dark part.', action: 'Light it!',
      ask: function (r) { var w = r.whole === 90 ? 'The corner is 90°.' : r.whole === 180 ? 'The straight wall is 180°.' : 'The full circle is 360°.'; return r.fog ? 'Fog hides the dark part! ' + w + ' How big is it?' : r.whole === 360 ? w + ' How big is the dark part?' : 'Light the dark part, not the cat! ' + w; },
      win: function (r) { return r.whole + '° − ' + r.known.join('° − ') + '° = ' + r.ans + '°. No light wasted!'; }, why: function (r) { return r.trap === r.whole + r.sum ? 'That adds. The parts must fit inside ' + r.whole + '°.' : 'All the parts together make ' + r.whole + '°.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = []; if (Math.floor(v / 30)) out.push({ tap: 'more', times: Math.floor(v / 30) }); if (v % 30) out.push({ tap: 'bit', times: v % 30 / 5 }); return out; },
      lesson: function (r) { return ['The whole ' + (r.whole === 90 ? 'corner' : r.whole === 180 ? 'wall' : 'circle') + ' is ' + r.whole + '°.', (r.known.length > 1 ? r.known.join(' + ') + ' = ' + r.sum : r.sum) + '° is lit already.', r.whole + ' − ' + r.sum + ' = ' + r.ans + '. So we open ' + r.ans + '°.']; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, W = r.whole, ox = W === 90 ? 24 : 50, oy = W === 360 ? 62.5 : W === 180 ? 78 : 86, R = W === 90 ? 50 : W === 180 ? 40 : 33, top_ = 360 - r.sum, look = false, foggy = function () { return r.fog && !X.won() && !look && !X.help; }, SX = W === 360 ? 16 : 83, SY = W === 360 ? 93 : 35, from = 0, x0 = 0, COL = [['255,170,110', '#ffd2a8', '#7a3500'], ['255,130,190', '#ffc4e0', '#7a0f47'], ['170,150,255', '#d9d0ff', '#33208a']];
        var go = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > top_) { sound('no'); return; } d.n = v; d.moved = v > 0; look = false; sound(Math.abs(dv) > 5 ? 'pop' : 'tick'); }; };
        X.key('less', '−5°', 18, 28, false, 'Close your light five degrees', go(-5), 4.8, 110); X.key('bit', '+5°', 50, 28, false, 'Open your light five degrees', go(5), 4.8, 110); X.key('more', '+30°', 82, 28, true, 'Open your light thirty degrees', go(30), 4.8, 110);
        if (r.fog) K.touch(st, { x: SX - 17, y: SY - 8, w: 34, h: 20, z: 12, dir: 'h', on: function () { return X.started() && !X.won() && foggy(); }, at: function () { return [SX, SY + 9]; }, start: function (p) { from = d.n; x0 = p[0]; }, relative: true, value: function () { return d.n; }, want: function (px) { return clip(from + Math.round((px - x0) / 2.4) * 5, 0, top_); }, set: function (v) { d.n = v; d.moved = v > 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        if (W !== 360) K.hot(X, 'cat', W === 90 ? 9.2 : 20, W === 90 ? 50 : oy + 15, 15, 15, 'The sleeping cat', function () { sound('tick'); X.say('Shh! He dreams of fish.'); fx.fly(st, '🐟', [W === 90 ? 9 : 20, W === 90 ? 44 : oy + 8], [W === 90 ? 20 : 32, 40], { size: 6, high: 8, ms: 1100, spin: 180 }); });
        K.touch(st, { x: 1, y: 27, w: 98, h: 71, dir: 'turn', on: function () { return X.started() && !X.won() && !foggy(); }, at: function () { return pt(ox, oy, W === 90 ? 23 : 31, r.sum + d.n); }, value: function () { return d.n; },
          want: function (px, py) { var a = Math.atan2(oy - py, px - ox) / RAD, now = r.sum + d.n; if (Math.pow(px - ox, 2) + Math.pow(py - oy, 2) < 16) return d.n; while (a < now - 180) a += 360; while (a > now + 180) a -= 360; return clip(Math.round((a - r.sum) / 5) * 5, 0, top_); },
          set: function (v) { d.n = v; d.moved = v > 0; look = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        var cat = function (x, y, awake) { return D.rect(x - 7.5, y - 7.500, 15, 15, '#6b3f5e', 1.4) + D.rect(x - 6, y - 6, 12, 12, awake ? '#fff3a6' : '#2b2f66', 0.8) + D.pic(awake ? '🙀' : '🐱', x, y + 0.4, 9.500, awake ? 'class="k-shake" style="animation-iteration-count:infinite"' : '') + D.line(x, y - 6, x, y - 4.400, '#6b3f5e', 0.8) + (awake ? '' : K.txt(x + 4.300, y - 2.600, 'z', 3.4, '#ffffff')); };
        return {
          back: function () { return W === 360 ? P.glow(50, 62, 46, '#7fd8ff', 0.35) : P.water(0, 90, 100, 40, '#2a7fa6'); },
          draw: function () {
            var s = '', i, a = 0, p, q, done = X.won(), show = X.teach >= 2 || X.help || done, over = d.n > r.ans, end = r.sum + d.n, fog = foggy(), wall = '#8794d8', wallD = '#5562ab';
            // the dark part, waiting
            s += W === 360 ? D.circ(ox, oy, R + 1.6, '#dfe7ff') + D.circ(ox, oy, R, '#141a4e') : D.path('M' + ox + ' ' + oy + arc(ox, oy, R, 0, W) + 'Z', '#141a4e', 'opacity=".92"');
            // walls: stone along both sides of the corner, a cat on the far side
            if (W === 90) s += D.rect(ox - 6, 30, 5, oy - 24, wall, 1) + D.rect(ox - 6, 30, 1.6, oy - 24, '#b9c4f7', 0.8) + D.rect(ox - 6, oy + 1, 74, 5, wall, 1) + D.rect(ox - 6, oy + 1, 74, 1.5, '#b9c4f7', 0.8) + D.path('M' + ox + ' ' + (oy - 6) + 'h6v6', 'none', 'stroke="#ffffff" stroke-width=".8"');
            if (W === 180) s += D.rect(4, oy + 1, 92, 5, wall, 1) + D.rect(4, oy + 1, 92, 1.5, '#b9c4f7', 0.8); for (i = 0; i < 6; i++) if (W !== 360) s += D.line(16 + i * 14, oy + 1.4, 16 + i * 14, oy + 6, wallD, 0.4);
            r.known.forEach(function (v, j) { s += light(ox, oy, R, a, a + v, COL[j % 3][0], 1, '', 0.82) + ray(ox, oy, R - 1, a + v, COL[j % 3][1], 0.9); p = pt(ox, oy, R * 0.66, a + v / 2); s += D.text(p[0], p[1] + 1.6, v + '°', v < 25 ? 4.2 : 5, COL[j % 3][2], 'middle', '#fff6ea'); a += v; });
            s += ray(ox, oy, R - 1, 0, '#ffd2a8', 0.9);
            if (fog) for (i = 0; i < 15; i++) { q = r.sum + r.ans * ((i % 5) + 0.5) / 5; p = pt(ox, oy, R * [0.92, 0.66, 0.4][Math.floor(i / 5)], q); s += puff(p[0], p[1], r.ans > 50 ? 1.1 : 0.8, i % 2 ? '#dfe8ff' : '#c9d7fb', 0.96, i); }
            if (d.n > 0 && !fog) { s += light(ox, oy, over ? R + 1 : R, r.sum, end, over ? '255,250,140' : '120,245,210', 0.96, '', 0.8) + ray(ox, oy, R - 1, end, '#e0fff4', 1.2) + turnArc(ox, oy, W === 90 ? 11 : 8, r.sum, end, '#ffffff', 1.1); }
            if (!done && d.n < r.ans || fog) { p = fog ? pt(ox, oy, R * 0.62, r.sum + r.ans / 2) : pt(ox, oy, R * 0.66, (end + W) / 2); s += D.text(p[0], p[1] + 2, '?', 8, '#ffffff', 'middle', '#141a4e'); }
            if (done) { p = pt(ox, oy, R * 0.66, r.sum + r.ans / 2); s += D.text(p[0], p[1] + 1.8, r.ans + '°', 5.4, '#0b5a48', 'middle', '#eafff8'); }
            if (W === 90) s += cat(9.2, 50, over && d.n > 0); if (W === 180) s += cat(20, oy + 15, over);
            s += D.circ(ox, oy, 4.2, '#fff3a6', 'opacity=".5"') + D.circ(ox, oy, 2.4, '#ff5d73', 'stroke="#ffffff" stroke-width=".8"');
            s += W === 360 ? '' : P.plank(W === 90 ? 70 : 82, oy + 3.6, 17, 4.6, 'all ' + W + '°', 3.2);
            // the number sign, where the corner leaves room
            p = [SX, SY]; if (fog) s += D.rect(SX - 16.500, SY - 8, 33, 22, 'rgba(255,247,220,.4)', 4) + K.txt(SX - 11, SY + 10.6, '◀', 4, '#ffffff') + K.txt(SX + 11, SY + 10.6, '▶', 4, '#ffffff'); s += D.rect(p[0] - 14, p[1] - 5.500, 28, 11, '#fff7dc', 2.4, 'stroke="#2ec7a0" stroke-width="1"') + K.txt(p[0], p[1] - 0.8, 'your light', 3.3, '#4a6b60') + K.txt(p[0], p[1] + 4, d.n + '°', 5, '#0b5a48');
            if (show) { q = r.known.concat([done ? r.ans : '?']).join(' + ') + ' = ' + W; s += D.text(W === 360 ? 82 : 50, W === 360 ? 95 : 97.200, q, W === 360 ? 3 : 4.200, '#ffffff', 'middle', '#26356e'); }
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; var v = r.ans - d.n; return v < 0 ? [22, 116] : v >= 30 ? [86, 116] : [54, 116]; },
          miss: function () { look = true; var over = d.n > r.ans; X.say(over ? (W === 360 ? 'Too wide! The lights bump.' : 'Meow! You lit the cat\'s window!') : 'Still a dark crack! Open a bit more.'); if (over) fx.shake(st, 1.2); X.later(4600, function () { look = false; X.say(X.askFor()); }); },
          win: function () { X.say(W === 360 ? 'The whole circle glows!' : 'Every bit is lit. The cat sleeps on.'); fx.boom(st, 'spark', pt(ox, oy, R * 0.7, r.sum + r.ans / 2)[0], pt(ox, oy, R * 0.7, r.sum + r.ans / 2)[1], { n: 30, colors: ['#9fffe6', '#ffffff'] }); }
        };
      }
    }
  };
  function part(n) { var k, m; if (n === 360) return 'full'; for (k = 2; k <= 12; k++) { m = n * k / 360; if (m === Math.round(m)) return m + '/' + k; } return ''; }

  S.shell.add('lighthouse', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }, val = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('lighthouse', spec, {
      picks: ['🦭', '🐳', '🐧', '🦀', '🐙', '🐬'], pickKey: 'mates', pickLabel: 'Bring this friend', lines: ['Pick a friend for the night!', 'Wake the lighthouse! Tap it 3 times.'], intro: 'Pick a friend. Wake the lighthouse!',
      host: '🌟', hostLabel: 'Little Light', emoji: '🌟', done: 'The sky is dancing for you!', last: 'Last light. You can do it!', askSize: 4.5, cheerAt: [50, 30],
      read: function (o, name) { if (!KIND[o.kind]) fail('lighthouse', name + ' needs a `kind`: ' + Object.keys(KIND).join(', ')); var r = KIND[o.kind].read(o, function (t) { fail('lighthouse', name + ' ' + t); }); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return val(of(G).say, G.r); }, ask: function (G) { return val(of(G).ask, G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return val(of(G).win, G.r); }, why: function (G) { return val(of(G).why, G.r); },
      steps: function (G, slip) { return of(G).steps(G.r, slip); }, lesson: function (G) { return KIND[G.r.kind].lesson(G.r); }, how: function (G) { return KIND[G.r.kind].how(G.r); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { var k = KIND[r.kind]; return k.ready ? k.ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, B = K.view(X, 0, 0, 100, 124, 2, true), V = K.view(X, 0, 26, 100, 72, 3, true), taps = 0, seen = -1, me = KIND[X.r.kind].scene(X, V);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 62, x: 50, y: 66, label: 'The sleepy lighthouse', hand: [60, 74], onTap: function (n) { taps = n; sound(n === 3 ? 'toot' : 'pop'); fx.boom(st, 'spark', 50, 44, { n: 8 + n * 12, colors: ['#fff3a6', '#ffffff'] }); } });
        // every won round adds one more ribbon to the sky
        var sky = function () { var n = X.index + (X.won() ? 1 : 0), RIB = [['92,255,176', 40], ['255,140,220', 48], ['120,220,255', 34], ['255,226,120', 54], ['190,130,255', 44]], s = '', i; if (seen === n * 2 + (X.started() ? 1 : 0)) return; seen = n * 2 + (X.started() ? 1 : 0); for (i = 0; i < n; i++) s += '<g class="k-glow" style="animation-duration:' + (5 + i) + 's;animation-delay:-' + i + 's">' + aurora(RIB[i][1], 5, 24, RIB[i][0], 0.5, i * 1.7 + 0.8) + '</g>'; B.set(s + (X.started() ? me.back(n) : P.water(0, 92, 100, 40, '#2d86ad') + rock(50, 98, 46))); };
        return {
          draw: function () { sky(); if (X.started()) me.draw(); else V.set((taps ? P.glow(50, 51, 14 + taps * 9, '#fff3a6', 0.35 + taps * 0.2) : '') + tower(50, 98, 2.1, { c: '#ff5d73', lit: taps > 0, mood: taps === 0 ? 'sleep' : taps < 3 ? 'wow' : 'happy' }) + (taps ? '' : K.txt(62, 66, 'z', 5, '#ffffff') + K.txt(66, 60, 'Z', 7, '#ffffff')) + (X.step() > 0 ? D.pic(X.pick(), 74, 92, 12, 'class="k-bob"') : '')); },
          point: function () { return me.point(); }, miss: function () { me.miss(); },
          win: function () { me.win(); fx.punch(st, 50, 60, 1.05); if (X.index === X.total - 1) { fx.weather(st, 'stars', { rate: 2 }); fx.finale(X, ['#7dffc8', '#ff9fe0', '#fff3a6', '#8fd8ff']); fx.fly(st, '🐳', [-6, 96], [106, 96], { size: 24, high: 50, ms: 2600, spin: 40 }); } }
        };
      }
    });
  });
})();
