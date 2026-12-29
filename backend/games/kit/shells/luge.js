/* Sidekick game shell: luge. Luge Run, a snowy valley at sunset. It sits on core.js, look.js, pieces.js.
   Decimals down to thousandths are places on a track of ice. Zoom in to see them; let the sled roll to see where they round.
     { kind: 'race', a: '0.45', b: '0.405' }                 Blue stopped at a. Park your red sled at b with three cameras (tenths, hundredths, thousandths), then spin the sign > = <.
                                                             slip (worked out by the shell): the longer number is the bigger one. The two must differ in length
     { kind: 'round', n: '3.478', to: 'hundredth', trap: '3.5' }    zoom until the flags are the right distance apart, then push the sled down to the nearest flag. to: whole, tenth, hundredth
     { kind: 'hill', n: '6.37', lo: '6.3', hi: '6.4', half: '6.35' }    build the number line: the halfway flag is the top of the hill. Put both in place and let go
                                                             fine: true puts 100 steps between the flags. trapAt: where the slip parks the sled (default: mirrored, on the other side of halfway)
   Round keys: those above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), scarves (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, low = false, INK = '#23305e', RED = '#ff4f64', BLUE = '#2f7df0';
  var clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  // numbers are whole thousandths inside, so nothing is ever a hair off
  var milli = function (t) { var m = /^(\d+)(?:\.(\d{1,3}))?$/.exec(String(t)); return m ? +m[1] * 1000 + +((m[2] || '') + '000').slice(0, 3) : null; };
  var show = function (v, places) { var s = String(Math.round(v)); while (s.length < 4) s = '0' + s; return s.slice(0, -3) + (places ? '.' + s.slice(-3).slice(0, places) : ''); };
  var len = function (t) { var i = String(t).indexOf('.'); return i < 0 ? 0 : String(t).length - i - 1; };

  // Tuck the penguin, in a racing helmet: the face on the ask card
  var tuck = function (m) { var g = P.grad(['#5a6aa8', '#34406f', '#232c54'], 'ball'), h = P.grad(['#ff8a96', '#ff4f64', '#c92f49']); return g.def + h.def + '<path d="M16 104q0 -46 34 -46t34 46z" fill="' + g.url + '"/><path d="M30 104q0 -30 20 -30t20 30z" fill="#ffffff"/><path d="M22 84q28 12 56 0l2 9q-30 12 -60 0z" fill="#ffd23f"/><path d="M66 88l12 2 -2 16 -11 -2z" fill="#f0b429"/>' + D.circ(50, 46, 32, g.url) + '<path d="M50 34q-7 -9 -17 -5 -11 6 -8 20 4 17 25 23 21 -6 25 -23 3 -14 -8 -20 -10 -4 -17 5z" fill="#ffffff"/><path d="M16 42Q16 8 50 8t34 34q-34 -15 -68 0z" fill="' + h.url + '"/><path d="M44 9h12l3 25q-9 -1.500 -18 0z" fill="#ffffff"/><rect x="17" y="28" width="66" height="14" rx="7" fill="#23305e"/><rect x="21" y="30.500" width="26" height="9" rx="4.500" fill="#8fe9ff"/><rect x="53" y="30.500" width="26" height="9" rx="4.500" fill="#8fe9ff"/><path d="M25 37l5 -5M57 37l5 -5" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>'
    + (m === 'yay' ? '<path d="M34 52q5 -7 10 0M56 52q5 -7 10 0" fill="none" stroke="#23305e" stroke-width="3.400" stroke-linecap="round"/><path d="M41 57h18q-1 12 -9 14 -8 -2 -9 -14z" fill="#ff9f1c"/><path d="M45 62h10q-1 6 -5 7 -4 -1 -5 -7z" fill="#c92f49"/>' : m === 'oh' ? '<g fill="#23305e"><circle cx="38" cy="51" r="4.600"/><circle cx="62" cy="51" r="4.600"/></g><g fill="#fff"><circle cx="39.400" cy="49.400" r="1.600"/><circle cx="63.400" cy="49.400" r="1.600"/></g><ellipse cx="50" cy="63" rx="6" ry="6.600" fill="#ff9f1c"/><ellipse cx="50" cy="64" rx="3" ry="3.800" fill="#c92f49"/>' : '<g fill="#23305e"><circle cx="38" cy="51" r="3.800"/><circle cx="62" cy="51" r="3.800"/></g><g fill="#fff"><circle cx="39.200" cy="49.800" r="1.300"/><circle cx="63.200" cy="49.800" r="1.300"/></g><path d="M41 58q9 -5 18 0 -3 7 -9 9 -6 -2 -9 -9z" fill="#ff9f1c"/><path d="M42 59.500q8 3 16 0" fill="none" stroke="#d97a00" stroke-width="1.600"/>') + D.oval(30, 58, 4, 2.6, '#ff9db0', 'opacity=".7"') + D.oval(70, 58, 4, 2.6, '#ff9db0', 'opacity=".7"'); };
  K.look('luge', { world: 'sky|none|0||chip|3', host: '🐧', fx: 'whoosh', face: tuck, art: function (p) {
    var T = p.T, y = p.top + (low ? 79 : 34), g = P.grad(['#5b6fdc', '#8d86ee', '#d79be6', '#ffb3b8', '#ffe0b8']), w = P.grad(['#ffffff', '#e4f1ff', '#bcd7f7']), s = g.def + w.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, x;
    for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, p.rnd() * 26, 0.16 + p.rnd() * 0.34, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6) + '"');
    s += P.glow(74, y - (low ? 40 : 8), 30, '#fff0c0', 0.8) + D.circ(74, y - (low ? 40 : 7), 5.4, '#fff4d2');
    s += P.mountain(16, y + 4, 62, 38, '#8f95dd') + P.mountain(92, y + 4, 60, 34, '#a08fdc') + P.mountain(56, y + 4, 56, 24, '#b9a3e6') + D.path('M0 ' + y + 'Q24 ' + (y - 8) + ' 52 ' + (y - 1) + 'T100 ' + (y - 3) + 'V' + T + 'H0z', w.url);
    [3, 9, 15, 87, 93, 98].forEach(function (x, k) { s += P.pine(x, y + 1 + k % 2 * 2, 0.8 + (k % 3) * 0.16, '#3f8f8a') + D.path('M' + (x - 2) + ' ' + (y - 10 + k % 2 * 2) + 'q2 -2.400 4 0', 'none', 'stroke="#ffffff" stroke-width="1.200"'); });
    // a string of lanterns over the valley
    s += D.path('M0 15Q50 26 100 15', 'none', 'stroke="#4a4f94" stroke-width=".5"'); for (i = 0; i < 9; i++) { x = 6 + i * 11; var ly = 15 + 22 * (x / 100) * (1 - x / 100) + 0.4; s += P.glow(x, ly + 2, 4.6, '#ffd98a', 0.8) + D.rect(x - 1.2, ly, 2.4, 3.6, ['#ff8a96', '#ffd23f', '#8fe9ff'][i % 3], 1.1); }
    for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, y + 4 + p.rnd() * (T - y - 6), 0.2 + p.rnd() * 0.5, '#9dc0ee', 'opacity=".5"'); return s;
  } });
  // a small racer lying on a sled, helmet first. dir 1 looks right
  var sled = function (x, y, s, c, turn, dir) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (turn || 0).toFixed(1) + ') scale(' + (dir < 0 ? -s : s) + ' ' + s + ')">' + '<path d="M-7 -.4h12.500q2.500 0 2.500 -2.600" fill="none" stroke="#7a8bc4" stroke-width="1"/>' + D.rect(-6.6, -3, 12, 2, c, 1) + D.rect(-6.6, -3, 12, 0.7, '#ffffff', 0.4, 'opacity=".5"') + D.oval(-1.4, -4.8, 5.4, 2.5, '#34406f') + D.oval(-0.6, -4, 4, 1.3, '#ffffff') + D.path('M-6 -5l-2.600 -1.400 .4 2.400z', '#ff9f1c') + D.circ(4.2, -6, 2.9, '#34406f') + D.path('M1.400 -6.400a2.900 2.900 0 0 1 5.600 -.6z', c) + D.circ(5.3, -5.7, 0.8, '#ffffff') + D.circ(5.6, -5.7, 0.42, INK) + D.path('M6.800 -5.600l2 .7 -2.100 .8z', '#ff9f1c') + D.path('M1.600 -4.600q-4 -2.600 -6.600 -1.600', 'none', 'stroke="#ffd23f" stroke-width="1.100"') + '</g>'; };
  // the photo finish: both sleds, nose to nose, and somebody in the back who was not invited
  var BOMB = [['🦭', 'Who let the seal in?'], ['⛄', 'The snowman moved!'], ['🐟', 'A fish? Really?'], ['🐻', 'Do not wake the bear!'], ['🍌', 'That banana is everywhere.']];
  var photo = function (r, k) {
    var lead = r.ok, x = 64, gap = lead === 2 ? 0 : 10, by = show(Math.abs(r.A - r.B), 3).replace(/0+$/, ''), g = P.grad(['#9d8df0', '#ffc6d9', '#f4fbff']), s = g.def + D.rect(17, 55, 66, 52, 'rgba(35,48,94,.3)', 2) + D.rect(16, 53.6, 66, 52, '#ffffff', 2) + D.rect(19, 56.6, 60, 37, g.url, 1);
    s += D.pic(BOMB[k % 5][0], 30, 66, 12) + D.rect(19, 71, 60, 22.6, '#eaf7ff', 0) + D.line(19, 82.6, 79, 82.6, '#a9d5ee', 0.6) + D.rect(x + 8.8, 56.6, 1.4, 37, RED, 0);
    s += sled(lead === 3 ? x - gap : x, 81, 0.98, BLUE, 0, 1) + sled(lead === 1 ? x - gap : x, 92, 0.98, RED, 0, 1);
    return '<g class="k-pop"><g transform="translate(1 2.4) rotate(-4 50 80)">' + s + K.txt(49, 101.4, lead === 2 ? 'a perfect tie!' : (lead === 1 ? 'Blue' : 'you') + ', by ' + by, 5.4, lead === 1 ? BLUE : lead === 2 ? '#5a48b8' : RED) + '</g></g>';
  };
  var board = function (x, y, w, h, t, c, sub, size) { return D.rect(x - w / 2, y - h / 2 + 0.8, w, h, 'rgba(35,48,94,.25)', 2.4) + D.rect(x - w / 2, y - h / 2, w, h, '#ffffff', 2.4, 'stroke="' + c + '" stroke-width="1"') + K.txt(x, y + (size || 6) * 0.36 + (sub ? 1.4 : 0), t, size || 6, c) + (sub ? K.txt(x, y - h / 2 + 3.9, sub, 3.5, '#56629a') : ''); };
  var flag = function (x, y, h, t, c, on) { return D.line(x, y, x, y - h, '#6b5a86', 0.9) + D.poly([[x, y - h], [x + 7, y - h + 2.4], [x, y - h + 4.8]], c) + (t == null ? '' : D.rect(x - 6.4, y + 1.6, 12.8, 6, on ? '#fff3b0' : '#ffffff', 1.8, 'stroke="' + c + '" stroke-width=".8"') + K.txt(x, y + 6.1, t, String(t).length > 4 ? 3.8 : 4.4, INK)); };
  // the hill between two flags: 0 at the flags, 1 at the top. `top` is where the top is (0 to 1)
  var rise = function (f, top) { var t = f <= top ? (top ? f / top : 1) : (top < 1 ? (1 - f) / (1 - top) : 1); return Math.pow(Math.sin(clip(t, 0, 1) * Math.PI / 2), 2); };

  var KIND = {
    race: {
      how: function (r) { return ['Blue already stopped, at the blue flag.', 'Each camera looks closer. Park your red sled with them.', { at: r.dig[0] + r.dig[1] + r.dig[2], say: 'Then spin the sign in the middle.' }]; },
      lesson: function (r) { var q = r.A % 1000, a = [Math.floor(q / 100), Math.floor(q / 10) % 10, q % 10], N = ['tenths', 'hundredths', 'thousandths'], i = 0; while (i < 3 && a[i] === r.dig[i]) i += 1; var out = [r.b + ' is ' + r.dig[0] + ' tenths, ' + r.dig[1] + ' hundredths, ' + r.dig[2] + ' thousandths.']; out.push(i === 3 ? r.a + ' has the same tenths, and nothing more.' : (i ? 'The ' + (i > 1 ? 'first two places' : N[0]) + ' are the same. ' : '') + 'Blue has ' + a[i] + ' ' + N[i] + ', you have ' + r.dig[i] + '.'); out.push({ at: r.dig[0] + r.dig[1] + r.dig[2], say: i === 3 ? 'So it is a tie. The sign is =.' : (r.ok === 1 ? 'Blue is ahead: ' : 'You are ahead: ') + r.a + ' ' + (r.ok === 1 ? '>' : '<') + ' ' + r.b + '.' }); return out; },
      read: function (o, bad) { var a = milli(o.a), b = milli(o.b), la = len(o.a), lb = len(o.b); if (a == null || b == null || Math.floor(a / 1000) !== Math.floor(b / 1000) || la === lb) bad('needs two numbers `a` and `b` as text, with the same whole part and different lengths'); var ok = a > b ? 1 : a === b ? 2 : 3, slip = la > lb ? 1 : 3; if (ok === slip) bad('the longer number is really the bigger one, so the slip would win'); var q = b % 1000; return { a: o.a, b: o.b, A: a, B: b, base: Math.floor(a / 1000), dig: [Math.floor(q / 100), Math.floor(q / 10) % 10, q % 10], ok: ok, slip: slip }; },
      data: function () { return { t: 0, h: 0, k: 0, s: 0 }; }, say: 'Park your red sled with the three cameras. Then spin the sign.', action: 'Photo finish!',
      ask: function (r) { return 'Your sled stopped at ' + r.b + '. Park it! Who went further?'; }, win: function (r) { return r.a + ' ' + ['', '>', '=', '<'][r.ok] + ' ' + r.b + (r.ok === 2 ? '. Extra zeros at the end change nothing.' : '. Look at the biggest place first.'); }, why: function (r) { return r.ok === 2 ? 'Zeros at the end add nothing. They stopped at the same place.' : 'More digits do not make a number bigger. Check the tenths first.'; },
      steps: function (r, slip) { var out = []; ['t', 'h', 'k'].forEach(function (id, i) { if (r.dig[i]) out.push({ tap: id, times: r.dig[i] }); }); out.push({ tap: 'sign', times: slip ? r.slip : r.ok }); return out; },
      at: function (r, d) { return r.base * 1000 + d.t * 100 + d.h * 10 + d.k; }, check: function (r, d) { return d.s === r.ok && KIND.race.at(r, d) === r.B; }, trap: function (r, d) { return d.s === r.slip; }, ready: function (r, d) { return d.s > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, shot = false, x0 = 27, W = 67, u = W / 10, Y = [55, 73, 91], NAME = ['tenths', 'hundredths', 'thousandths'], ID = ['t', 'h', 'k'], step = [100, 10, 1], me = function () { return KIND.race.at(r, d); };
        var low = function (i) { return i === 0 ? r.base * 1000 : i === 1 ? r.base * 1000 + d.t * 100 : r.base * 1000 + d.t * 100 + d.h * 10; };
        ['+0.1', '+0.01', '+0.001'].forEach(function (t, i) { X.key(ID[i], t, [14, 39.500, 67][i], [23, 25, 27][i], false, 'One more of the ' + NAME[i], function () { d[ID[i]] = (d[ID[i]] + 1) % 10; d.moved = true; sound(i ? 'tick' : 'pop'); }, 4.6, 108); }); X.key('undo', '↩', 90.500, 17, false, 'Back to the start line', function () { d.t = d.h = d.k = 0; sound('tick'); }, 5, 108);
        var sign = X.key('sign', '?', 50, 14, true, 'Spin the sign: bigger, the same, or smaller', function () { d.s = d.s % 3 + 1; d.moved = true; sound('ding'); sign.pop(); }, 7, 35.500, 13);
        Y.forEach(function (y, i) { K.touch(st, { x: 22, y: y - 8, w: 77, h: 15, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + (d[ID[i]]) * u + (i < 2 ? 0 : 0), y + 3.4]; }, value: function () { return d[ID[i]]; }, want: function (px) { return clip(Math.round((px - x0) / u), 0, 9); }, set: function (v) { d[ID[i]] = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        return {
          draw: function () {
            var s = board(19, 35.500, 32, 13, r.a, BLUE, 'Blue', 6.2) + board(81, 35.500, 32, 13, r.b, RED, 'you', 6.2), i, j, y, lo, sp, done = X.won(), v = me(), g = P.grad(['#e9fbff', '#a9e4fb', '#7cc7f0']); s += g.def;
            Y.forEach(function (y, i) {
              lo = low(i); sp = step[i]; var a = (r.A - lo) / sp, bx = x0 + clip(a, 0, 10) * u, m = (v - lo) / sp, mx = x0 + clip(m, 0, 10) * u;
              // the zoom: one little part of the track above opens into the whole track below
              if (i < 2) { var cx = x0 + d[ID[i]] * u; s += D.poly([[cx, y + 3.4], [cx + u, y + 3.4], [x0 + W, y + 15.6], [x0, y + 15.6]], '#ffffff', 'opacity=".7"') + D.rect(cx, y - 1.4, u, 4.8, 'none', 0.8, 'stroke="#ffb020" stroke-width=".9"'); }
              s += D.rect(x0 - 2, y - 0.6, W + 4, 4.6, 'rgba(35,48,94,.25)', 2.2) + D.rect(x0 - 2, y - 1.4, W + 4, 4.6, g.url, 2.2, 'stroke="#ffffff" stroke-width=".6"') + D.rect(x0, y - 0.4, clip(m, 0, 10) * u, 2.6, RED, 1.2, 'opacity=".6"');
              for (j = 0; j <= 10; j++) s += D.line(x0 + j * u, y - 1.4, x0 + j * u, y + (j % 5 ? 1.6 : 3), INK, j % 5 ? 0.4 : 0.7);
              s += D.rect(3, y - 8.6, 18, 9.6, '#ffffff', 2, 'stroke="' + (d[ID[i]] ? RED : '#9db2e8') + '" stroke-width=".8"') + K.txt(12, y - 1.5, d[ID[i]], 7, d[ID[i]] ? RED : '#9db2e8') + K.txt(12, y + 5, NAME[i], 3.2, INK);
              if (a >= 0 && a <= 10) s += D.line(bx, y + 1, bx, y - 9.4, BLUE, 0.8) + D.poly([[bx, y - 9.4], [bx + 6, y - 7.4], [bx, y - 5.4]], BLUE) + D.circ(bx, y + 1, 1.2, BLUE); else s += D.rect(a > 10 ? 81 : 24, y + 5, 16, 5, BLUE, 2.4) + K.txt(a > 10 ? 89 : 32, y + 8.6, a > 10 ? 'Blue ▶' : '◀ Blue', 3.3, '#ffffff');
              s += sled(mx, y - 1.200, i ? 0.62 : 0.74, RED, 0, 1);
            });
            sign.set({ html: K.tile(['?', '>', '=', '<'][d.s], true, 7.6), w: 14, h: 13 }); if (done && shot) s += photo(r, X.index); if (done) s += D.pic(r.ok === 2 ? '🤝' : '🏅', r.ok === 1 ? 33 : r.ok === 3 ? 67 : 50, 45.500, 8, 'class="k-pop"'); V.set(s);
          },
          point: function () { if (!X.started() || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < 3; i++) if (d[ID[i]] !== r.dig[i]) return [[17, 43, 71][i], 116]; return d.s === r.ok ? null : [54, 42]; },
          miss: function () { X.say(d.s === r.ok ? 'Good sign! Now park your sled to prove it.' : d.s === r.slip ? (me() === r.B ? 'Look at the ice. Is the longer number ahead?' : 'Longer number, longer ride? Park it and see!') : 'Look at the ice again. Who is ahead?'); X.later(5000, function () { X.say(X.askFor()); }); },
          win: function () { X.say(r.ok === 2 ? 'A perfect tie! High flippers!' : r.ok === 1 ? 'Blue wins this one, by a beak!' : 'You went further! Waddle dance!'); fx.boom(st, 'confetti', r.ok === 1 ? 20 : r.ok === 3 ? 80 : 50, 44, { n: 36 });
            X.sk.after(fx.calm ? 0 : 1100, function () { shot = true; ['t', 'h', 'k', 'undo'].forEach(function (q) { st.sprites[q].hide(); }); sound('chop'); fx.flash(st, '#ffffff'); X.draw(); }); X.sk.after(fx.calm ? 0 : 2300, function () { if (!X.demo && X.index < X.total - 1) X.say(BOMB[X.index % 5][1]); }); }
        };
      }
    },
    round: {
      how: function (r) { return ['The sled sits on ' + r.n + '. Zoom until the flags fit.', { at: Math.abs(r.z - r.from), say: r.half ? 'Right on top of the hill? Halfway goes up.' : 'Now push it down to the closest flag.' }]; },
      lesson: function (r) { var lo = Math.floor(r.v / r.u) * r.u, a = show(lo, r.places), b = show(lo + r.u, r.places); return [{ whole: 'Whole numbers are 1 apart.', tenth: 'A tenth is one place after the point.', hundredth: 'A hundredth is two places after the point.' }[r.to], 'So our two flags are ' + a + ' and ' + b + '.', r.half ? r.n + ' is right on top. Halfway goes up!' : r.n + ' is closer to ' + show(r.ans, r.places) + '. Push it down!']; },
      read: function (o, bad) { var U = { whole: 1000, tenth: 100, hundredth: 10 }, v = milli(o.n), u = U[o.to], t = milli(o.trap); if (v == null || !u || t == null || v % u === 0) bad('needs `n` as text, `to` (whole, tenth or hundredth) and a `trap` as text'); var ans = Math.floor((v + u / 2) / u) * u, z = { whole: 0, tenth: 1, hundredth: 2 }[o.to], tz = len(o.trap); if (t === ans || tz > 2 || (t !== Math.floor(v / [1000, 100, 10][tz]) * [1000, 100, 10][tz] && t !== (Math.floor(v / [1000, 100, 10][tz]) + 1) * [1000, 100, 10][tz]) || tz === z) bad('the `trap` must be the flag beside the sled at another zoom'); return { n: o.n, v: v, to: o.to, u: u, z: z, ans: ans, places: z, trap: t, tz: tz, from: z === 0 ? 2 : 0, half: v % u === u / 2 }; },
      data: function (r) { return { z: r.from, side: 0 }; }, say: 'Zoom until the flags fit. Then push the sled down to the closest flag.', action: 'Race on!',
      ask: function (r) { return 'Round ' + r.n + ' to the nearest ' + (r.to === 'whole' ? 'whole number for the poster!' : r.to + ' for the scoreboard!'); }, win: function (r) { return r.half ? r.n + ' is halfway, and halfway goes up: ' + show(r.ans, r.places) + '.' : r.n + ' is closest to ' + show(r.ans, r.places) + '.'; }, why: function (r) { return { whole: 'Whole number flags stand at 1, 2, 3. Zoom out!', tenth: 'A tenth is one place after the point. Set the flags 0.1 apart.', hundredth: 'A hundredth is two places after the point. Set the flags 0.01 apart.' }[r.to]; },
      end: function (r, d) { var u = [1000, 100, 10][d.z]; return d.side ? (Math.floor(r.v / u) + (d.side > 0 ? 1 : 0)) * u : -1; },
      steps: function (r, slip) { var z = slip ? r.tz : r.z, v = slip ? r.trap : r.ans, k = z - r.from; return (k ? [{ tap: k > 0 ? 'zoomIn' : 'zoomOut', times: Math.abs(k) }] : []).concat([{ tap: v > r.v ? 'pushR' : 'pushL' }]); },
      check: function (r, d) { return d.z === r.z && KIND.round.end(r, d) === r.ans; }, trap: function (r, d) { return d.z === r.tz && KIND.round.end(r, d) === r.trap; }, ready: function (r, d) { return d.side !== 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, L = 22, R = 78, base = 88, H = 27, half = function () { return [1000, 100, 10][d.z]; }, fresh = false;
        // a push is a real slide: down the snow, a bit up the other side, and back into the valley. cur: where the sled is now, null when it is parked
        var cur = null, run = 0, glide = function (from, to, wide, n) { run += 1; var mine = run, t = wide > 0.4 ? Math.round(n * 0.4) : 0, dir = to > from ? 1 : -1; if (fx.calm) { cur = null; return; } cur = from; (function go() { if (mine !== run || !st.el.isConnected) return; t += 1; var a = t / n, u = (a - 0.4) / 0.6; cur = a < 0.4 ? from + (to - from) * Math.pow(a / 0.4, 1.7) : to + dir * wide * Math.sin(u * Math.PI * 3) * Math.pow(1 - u, 1.4); if (t < n) { X.draw(); X.sk.after(28, go); } else { cur = null; X.draw(); } })(); };
        var zoom = function (k) { return function () { var z = d.z + k; if (z < 0 || z > 2) { sound('no'); X.say(k > 0 ? 'That is as close as it gets!' : 'That is the whole valley!'); return; } d.z = z; d.side = 0; run += 1; cur = null; d.moved = true; fresh = true; sound('ding'); }; }, push = function (k) { return function () { var f = (r.v % half()) / half(); if (!f) { sound('no'); X.say('It already sits on a flag here. Zoom out!'); return; } var was = d.side < 0 ? 0 : d.side > 0 ? 1 : f; d.side = d.side === k ? 0 : k; run += 1; cur = null; d.moved = true; fresh = false; sound(d.side ? 'pop' : 'tick'); if (d.side && !X.demo) glide(was, d.side > 0 ? 1 : 0, 0.2, 26); if (d.side) fx.boom(st, 'dust', k > 0 ? R : L, base - 2, { n: 14, colors: ['#ffffff', '#e4f1ff'] }); }; };
        X.key('zoomOut', '🔍 −', 13.500, 23, false, 'Zoom out: flags further apart', zoom(-1), 5, 108); X.key('zoomIn', '🔍 +', 37.800, 23, true, 'Zoom in: flags closer together', zoom(1), 5, 108); X.key('pushL', '◀ Push', 62.200, 23, false, 'Push the sled down to the left flag', push(-1), 4.200, 108); X.key('pushR', 'Push ▶', 86.500, 23, false, 'Push the sled down to the right flag', push(1), 4.200, 108);
        K.touch(st, { x: 2, y: 45, w: 96, h: 54, on: function () { return X.started() && !X.won(); }, left: 'pushL', right: 'pushR', up: 'zoomIn', down: 'zoomOut', tap: function (px, py) { return py < 58 ? null : Math.abs(px - L) < 13 ? 'pushL' : Math.abs(px - R) < 13 ? 'pushR' : null; } });
        K.touch(st, { x: 5, y: 28, w: 90, h: 15, on: function () { return X.started() && !X.won(); }, scrub: { x: ['zoomOut', 'zoomIn'] }, per: 11 });
        return {
          draw: function () {
            var s = '', u = half(), lo = Math.floor(r.v / u) * u, f = (r.v - lo) / u, done = X.won(), i, x, pts = 'M-6 112', w = R - L, snow = P.grad(['#ffffff', '#d9ecff', '#a9cdf5']), whole = Math.floor(r.v / 1000) * 1000, pl = d.z, help = X.teach >= 1 || X.help || done, yh = function (q) { var t = ((q % 1) + 1) % 1; return base - H * rise(t, 0.5); };
            // the whole valley from above, and the piece the camera shows
            var a = 9 + (lo - whole) / 1000 * 82, b = Math.max(1.6, u / 1000 * 82), GAP = ['1 whole', '0.1, one tenth', '0.01, one hundredth'][d.z]; s += D.rect(4, 29.5, 92, 13, 'rgba(255,255,255,.85)', 3) + D.line(9, 37, 91, 37, INK, 0.7); for (i = 0; i <= 10; i++) s += D.line(9 + i * 8.2, 37 - (i % 10 ? 1 : 1.8), 9 + i * 8.2, 37 + (i % 10 ? 1 : 1.8), INK, 0.4); s += K.txt(9, 41.6, show(whole, 0), 3, INK) + K.txt(91, 41.600, show(whole + 1000, 0), 3, INK) + D.rect(a, 34.400, b, 5.200, 'rgba(255,176,32,.45)', 0.8, 'stroke="#ff8a1f" stroke-width=".8"') + K.txt(50, 33, 'flags every ' + GAP, 3.200, '#5a6596') + D.circ(9 + (r.v - whole) / 1000 * 82, 37, 1, RED);
            s += D.poly([[a, 39.6], [a + b, 39.6], [R + 16, 50], [L - 16, 50]], '#ffffff', 'opacity=".22"');
            // rolling hills of snow, a flag in every valley, the halfway point on every top
            for (i = -8; i <= 28; i++) { x = L + w * i / 20; pts += 'L' + x.toFixed(2) + ' ' + yh(i / 20).toFixed(2); } s += snow.def + '<g ' + (fresh && !fx.calm ? 'class="k-grow"' : '') + '>' + D.path(pts + 'L108 112z', snow.url, 'stroke="#8fb9ee" stroke-width=".7"') + '</g>';
            for (i = 1; i < 10; i++) { x = L + w * i / 10; s += D.line(x, yh(i / 10) + 2, x, yh(i / 10) + (i === 5 ? 6 : 4), '#6f93cf', 0.6); }
            if (help) s += D.text(50, base - H - 4, 'halfway', 3.400, '#4a5fa8', 'middle', '#ffffff');
            var L1 = d.side < 0, R1 = d.side > 0; s += flag(L, base, 16, show(lo, pl), '#ff8a1f', L1) + flag(R, base, 16, show(lo + u, pl), '#ff8a1f', R1);
            var q = cur != null ? cur : d.side < 0 ? 0 : d.side > 0 ? 1 : f, sx = L + w * q, sy = yh(q === 1 ? 0 : q), slope = (yh(q + 0.02) - yh(q - 0.02)) / (0.04 * w), ang = q === 0 || q === 1 ? 0 : Math.atan(slope) / Math.PI * 180;
            s += sled(sx + (q === 0 ? 1 : q === 1 ? -1 : 0), sy, 1.200, RED, ang, f < 0.5 || d.side < 0 ? -1 : 1) + board(clip(sx, 14, 86), sy - 16, 20, 7.400, r.n, RED, '', 4.800);
            if (X.teach >= 2 && !d.side && !done) { var best = f < 0.5 ? L : R; s += D.path('M' + sx + ' ' + (sy - 9) + 'Q' + (sx + best) / 2 + ' ' + (sy - 18) + ' ' + best + ' ' + (base - 19), 'none', 'stroke="#ff8a1f" stroke-width=".8" stroke-dasharray="1.600 1.400"'); }
            V.set(s); fresh = false;
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (d.z !== r.z) return d.z < r.z ? [42, 117] : [17, 117]; if (d.side && KIND.round.end(r, d) === r.ans) return null; return r.ans > r.v ? [90, 117] : [66, 117]; },
          miss: function () { X.say(d.z !== r.z ? 'Those flags are ' + ['a whole number', '0.1', '0.01'][d.z] + ' apart. Zoom to fit!' : r.half ? 'Right on top! Halfway goes up.' : 'Uphill? The other flag is closer.'); fx.shake(st, 0.8); X.later(4800, function () { X.say(X.askFor()); }); },
          poke: function () { glide(d.side > 0 ? 1 : 0, d.side > 0 ? 0.9999 : 0.0001, 0.46, 80); },
          win: function () { X.say('Wheee! Parked at ' + show(r.ans, r.places) + '.'); var x = r.ans > r.v ? R : L; fx.boom(st, 'smoke', x, base - 2, { n: 18 }); fx.boom(st, 'star', x, base - 10, { n: 16 }); }
        };
      }
    },
    hill: {
      how: function (r) { return ['The purple flag is halfway. It goes in the middle.', { at: 3, say: 'Now put the sled on ' + r.n + '. Then let go!' }]; },
      lesson: function (r) { return ['Halfway between ' + r.lo + ' and ' + r.hi + ' is ' + r.half + '. That is the top.', r.n + ' is ' + r.at + (r.N === 100 ? ' tiny' : ' small') + ' steps from ' + r.lo + '.', r.tie ? 'That is the very top. Halfway goes up!' : 'That is ' + (r.up ? 'past' : 'before') + ' halfway. It rolls to ' + (r.up ? r.hi : r.lo) + '.']; },
      read: function (o, bad) { var v = milli(o.n), lo = milli(o.lo), hi = milli(o.hi), h = milli(o.half), N = o.fine ? 100 : 10; if (v == null || lo == null || hi == null || h == null || hi <= lo || (lo + hi) / 2 !== h || v <= lo || v >= hi) bad('needs `n`, `lo`, `hi` and `half` as text, with n between lo and hi and half in the middle'); var at = (v - lo) * N / (hi - lo), t = o.trapAt == null ? N - at : o.trapAt; if (at % 1 || t % 1 || t === at || t < 0 || t > N) bad('`n` must sit on a step (fine: true gives 100 steps), and `trapAt` somewhere else'); return { n: o.n, lo: o.lo, hi: o.hi, half: o.half, N: N, at: at, trapAt: t, up: at >= N / 2, tie: at === N / 2 }; },
      data: function (r) { return { h: r.N / 5, n: r.N / 10, m: 0 }; }, say: 'Put the halfway flag and the sled in place. Then let go!', action: 'Let go!',
      ask: function (r) { return 'The judge says ' + r.n + ' rounds to ' + (r.up ? r.hi : r.lo) + '. Show why!'; }, win: function (r) { return r.tie ? r.n + ' is halfway. Halfway goes up, to ' + r.hi + '.' : r.n + ' is ' + (r.up ? 'past' : 'before') + ' halfway, so it rolls to ' + (r.up ? r.hi : r.lo) + '.'; }, why: function (r) { return r.tie ? r.n + ' is the halfway number. Put them on the same mark.' : r.up ? r.n + ' is more than ' + r.half + '. It goes after halfway.' : r.n + ' is less than ' + r.half + '. It goes before halfway.'; },
      steps: function (r, slip) { var out = [], t = slip ? r.trapAt : r.at, k = r.N / 10, a = r.N / 2 / k - 2, b = t - k, big = Math.floor(Math.abs(b) / k), one = Math.abs(b) % k; if (a) out.push({ tap: a > 0 ? 'fR' : 'fL', times: Math.abs(a) }); if (big) out.push({ tap: b > 0 ? 'sR' : 'sL', times: big }); if (one) out.push({ tap: b > 0 ? 'sr' : 'sl', times: one }); if (!b) out.push({ tap: 'sR' }, { tap: 'sL' }); return out; },
      check: function (r, d) { return d.h === r.N / 2 && d.n === r.at; }, trap: function (r, d) { return d.h === r.N / 2 && d.n === r.trapAt; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, N = r.N, k = N / 10, x0 = 12, w = 76, base = 87, H = 30, roll = -1, ghost = false, xOf = function (n) { return x0 + w * n / N; }, yOf = function (n) { return base - H * rise(n / N, clip(d.h / N, 0.001, 0.999)); };
        var go = function (id, dv) { return function () { var v = d[id] + dv; if (v < 0 || v > N || (id === 'h' && (v < k || v > N - k))) { sound('no'); return; } d[id] = v; d.moved = true; roll = -1; ghost = false; sound(id === 'h' ? 'pop' : 'tick'); }; };
        if (N === 10) { X.key('fL', 'Flag ◀', 13.500, 23, false, 'Halfway flag to the left', go('h', -k), 4.4, 108); X.key('fR', 'Flag ▶', 37.800, 23, false, 'Halfway flag to the right', go('h', k), 4.4, 108); X.key('sL', 'Sled ◀', 62.200, 23, false, 'Sled to the left', go('n', -k), 4.4, 108); X.key('sR', 'Sled ▶', 86.500, 23, false, 'Sled to the right', go('n', k), 4.4, 108); }
        else [['fL', 'Flag ◀', 'h', -k], ['fR', 'Flag ▶', 'h', k], ['sL', '−0.01', 'n', -k], ['sl', '−0.001', 'n', -1], ['sr', '+0.001', 'n', 1], ['sR', '+0.01', 'n', k]].forEach(function (q, i) { X.key(q[0], q[1], 9 + i * 16.4, 15.4, false, (i < 2 ? 'Halfway flag ' : 'Sled ') + (q[3] < 0 ? 'left' : 'right') + (i === 3 || i === 4 ? ', one tiny step' : ''), go(q[2], q[3]), 3.500, 108); });
        var on = function () { return X.started() && !X.won() && roll < 0; }, put = function (id) { return function (v) { d[id] = v; d.moved = true; ghost = false; sound(id === 'h' ? 'pop' : 'tick'); X.say(X.askFor()); X.draw(); st.changed(); }; };
        K.touch(st, { x: 3, y: 27, w: 94, h: 20, dir: 'h', on: on, at: function () { return [xOf(d.h), 45.500]; }, value: function () { return d.h; }, want: function (px) { return clip(Math.round((px - x0) / w * 10), 1, 9) * k; }, set: put('h') });
        K.touch(st, { x: 3, y: 48, w: 94, h: 52, dir: 'h', on: on, at: function () { return [xOf(d.n), 97]; }, value: function () { return d.n; }, want: function (px) { return clip(Math.round((px - x0) / w * N), 0, N); }, set: put('n') });
        var let_ = function (then) { var to = d.n === d.h ? N : d.n > d.h ? N : 0, from = d.n, i; X.busy = true; for (i = 0; i <= 12; i++) (function (j) { X.sk.after(60 + j * 65, function () { roll = from + (to - from) * Math.pow(j / 12, 1.7); if (j === 12) { X.busy = false; fx.boom(st, 'smoke', xOf(to), base - 2, { n: 14 }); if (then) then(); } X.draw(); }); })(i); };
        return {
          draw: function () {
            var s = '', i, x, done = X.won(), g = P.grad(['#ffffff', '#d9ecff', '#a9cdf5']), pts = 'M-6 116L-6 ' + base + 'L' + x0 + ' ' + base, help = X.teach >= 1 || X.help || done, at = roll >= 0 ? roll : d.n;
            for (i = 0; i <= 40; i++) pts += 'L' + (x0 + w * i / 40).toFixed(2) + ' ' + yOf(N * i / 40).toFixed(2); s += g.def + D.path(pts + 'L106 ' + base + 'L106 116z', g.url, 'stroke="#8fb9ee" stroke-width=".7"');
            // ten equal steps on the number line under the snow
            s += D.line(x0, base + 0.6, x0 + w, base + 0.6, INK, 0.8); for (i = 0; i <= 10; i++) s += D.line(xOf(i * k), base - 0.8, xOf(i * k), base + (i % 5 ? 2.2 : 3.4), INK, 0.6); if (N === 100) for (i = 0; i <= 100; i++) if (i % 10) s += D.line(xOf(i), base + 0.6, xOf(i), base + 1.6, INK, 0.2);
            s += flag(x0, base, 13, r.lo, '#ff8a1f', at === 0 && roll >= 0) + flag(x0 + w, base, 13, r.hi, '#ff8a1f', at === N && roll >= 0);
            if (ghost || (X.teach >= 2 && !done)) s += D.line(xOf(N / 2), base, xOf(N / 2), base - 34, '#7c6bd6', 0.7, 'stroke-dasharray="1.400 1.300"') + D.line(xOf(r.at), base, xOf(r.at), base - 26, RED, 0.7, 'stroke-dasharray="1.400 1.300"');
            // the halfway flag stands on the very top, and its pole reaches down to the line
            x = xOf(d.h); var ty = base - H; s += D.line(x, ty, x, base, '#7c6bd6', 0.4, 'opacity=".6"') + D.line(x, ty + 1, x, ty - 9, '#5a48b8', 1) + D.rect(x - 11.500, 29, 23, 11.500, '#7c6bd6', 2.600) + K.txt(x, 33.2, 'halfway', 3.4, '#ffffff') + K.txt(x, 38.600, r.half, 4.600, '#ffffff') + D.poly([[x - 2, 40.400], [x + 2, 40.400], [x, 42.800]], '#7c6bd6');
            var sx = xOf(at), sy = yOf(at), sl = (yOf(Math.min(N, at + N * 0.02)) - yOf(Math.max(0, at - N * 0.02))) / (0.04 * w), ang = at <= 0 || at >= N ? 0 : clip(Math.atan(sl) / Math.PI * 180, -48, 48), dir = d.n >= d.h ? 1 : -1;
            s += D.line(sx, sy, sx, base + 1, RED, 0.6, 'stroke-dasharray="1 1"') + sled(sx, sy, 1.100, RED, ang, dir); var lx = clip(sx + (sx > x ? 12 : -12), 12, 88), ly = Math.max(52, sy - (at <= 0 || at >= N ? 15.5 : 9)); s += board(lx, ly, 18, 7, r.n, RED, '', 4.600);
            if (help && !done && N === 10 && X.teach >= 2) for (i = 2; i < 9; i++) if (i !== 5) s += K.txt(xOf(i), base + 6.2, i, 3.200, '#56629a'); V.set(s);
          },
          point: function () { if (!X.started() || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var six = N !== 10; if (d.h !== N / 2) return d.h < N / 2 ? [six ? 28 : 41, 115] : [six ? 12 : 17, 115]; var v = r.at - d.n; if (!v) return null; return six ? [Math.abs(v) >= k ? (v > 0 ? 94 : 45) : v > 0 ? 78 : 61, 115] : [v > 0 ? 90 : 66, 115]; },
          miss: function () { var half = d.h === N / 2; X.say(half ? 'Watch it roll...' : 'The top of the hill is not in the middle!'); let_(function () { ghost = true; X.say(!half ? 'Halfway means the same steps on both sides.' : (d.n > d.h) !== r.up || r.tie ? 'It rolled to the other flag! Move the sled.' : 'Right flag, but the sled sits on another number.'); X.later(4600, function () { roll = -1; ghost = false; X.say(X.askFor()); }); }); },
          poke: function () { if (!X.busy) let_(); },
          win: function () { X.say(r.tie ? 'On the very top! Halfway goes up.' : 'Down it goes, to ' + (r.up ? r.hi : r.lo) + '!'); let_(function () { fx.boom(st, 'star', xOf(r.up ? N : 0), base - 8, { n: 18 }); }); }
        };
      }
    }
  };
  var FANS = [RED, '#ffd23f', '#37c896', BLUE, '#b98bff'];

  S.shell.add('luge', function (spec) {
    low = (spec.rounds || []).some(function (o) { return o && (o.kind === 'round' || o.kind === 'hill'); });   // the hill games need open sky behind the hill
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('luge', spec, {
      picks: ['🧣', '🧤', '🐟', '⭐', '❄️', '🍩'], pickKey: 'scarves', pickLabel: 'Take this on the sled', lines: ['Pick something for the ride!', 'Polish the sled! Tap it 3 times.'], intro: 'Pick something for the ride. Polish the sled!',
      host: '🐧', hostLabel: 'Tuck, the racing penguin', emoji: '🛷', done: 'The whole valley is cheering!', last: 'Last run of the day. You can do it!', askSize: 4.4, cheerAt: [50, 30],
      read: function (o, name) { if (!KIND[o.kind]) fail('luge', name + ' needs a `kind`: ' + Object.keys(KIND).join(', ')); var r = KIND[o.kind].read(o, function (t) { fail('luge', name + ' ' + t); }); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + (r.kind === 'round' && r.half ? ' halfway' : ''); },   // a sled right on top is its own sort of round, so it is never the first example
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say; }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); },
      steps: function (G, slip) { return of(G).steps(G.r, slip); }, lesson: function (G) { return KIND[G.r.kind].lesson(G.r); }, how: function (G) { return KIND[G.r.kind].how(G.r); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var st = X.stage, B = K.view(X, 0, 98, 100, 26, 2, true), V = K.view(X, 0, 26, 100, 92, 3, true), taps = 0, was = '', me = KIND[X.r.kind].scene(X, V);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 44, x: 50, y: 68, label: 'The dusty sled', hand: [60, 74], onTap: function (n) { taps = n; sound(n === 3 ? 'toot' : 'pop'); fx.boom(st, 'star', 38 + n * 7, 66, { n: 8 + n * 6 }); if (n === 3) fx.boom(st, 'smoke', 24, 82, { n: 18 }); } }); fx.weather(st, 'snow', { rate: 0.45, z: 2 });
        K.hot(X, 'fans', 30, 119, 56, 9.6, 'The fans', function () { sound('toot'); fx.boom(st, 'confetti', 26, 116, { n: 26, size: 0.7 }); X.say(['Go, Tuck, go!', 'Belly slide! Belly slide!', 'Waddle waddle, whoosh!'][X.wave % 3]); });
        // snowballs, a proud penguin, and one more ride for everybody who asks
        var rides = 0, pats = X.memo.pats || 0; st.el.addEventListener('click', function (e) {
          if (X.demo || X.step() < 2 || !e.clientX) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u;
          if (x < 19 && y > 6 && y < 25) { X.memo.pats = pats += 1; X.host.pop(); sound('toot'); fx.boom(st, 'star', 12, 15, { n: 9, size: 0.7 }); X.say(['Honk! Tuck salutes you.', 'Tuck waxed his belly for this.', 'Tuck wants a fish. Two fish.', 'Speed is a feeling, says Tuck.'][(pats - 1) % 4]); X.later(2200, function () { X.say(X.askFor()); }); return; }
          if (!X.won() || y < 28 || y > 112) return; sound('air'); fx.boom(st, 'smoke', x, y, { n: 10, size: 0.7, colors: ['#ffffff', '#e4f1ff'] }); fx.boom(st, 'dust', x, y, { n: 12, colors: ['#ffffff', '#cfe6ff'] });
          if (me.poke) { me.poke(); rides += 1; if (rides < 5) X.say(['Again! Again!', 'Wheee! Once more!', 'Tuck is dizzy. Tuck loves it.', 'That was the last one. Maybe.'][rides - 1]); }
        });
        // little fans line up along the bottom of the track: one more every round
        var fans = function () { var k = [X.started(), X.won(), X.index].join(), s = '', i; if (k === was || !X.started()) return; was = k; for (i = 0; i <= X.index; i++) s += '<g ' + (X.won() ? 'class="k-bob" style="animation-duration:.5s;animation-delay:-' + i * 0.13 + 's"' : '') + '>' + D.oval(8 + i * 9, 121, 3, 4.4, '#34406f') + D.oval(8 + i * 9, 122, 1.9, 3.2, '#ffffff') + D.circ(8 + i * 9, 117.200, 2.5, '#34406f') + D.oval(8 + i * 9, 117.8, 1.8, 1.5, '#ffffff') + D.circ(7.3 + i * 9, 117.2, 0.4, INK) + D.circ(8.7 + i * 9, 117.2, 0.4, INK) + D.poly([[7.4 + i * 9, 118], [8.6 + i * 9, 118], [8 + i * 9, 119]], '#ff9f1c') + D.rect(5.4 + i * 9, 119.2, 5.2, 1.2, FANS[i], 0.6) + '</g>'; B.set(s + D.pic(X.pick(), 92, 120, 7)); };
        return {
          draw: function () { fans(); if (X.started()) me.draw(); else V.set(D.path('M6 86Q50 78 94 86V96H6z', '#ffffff', 'opacity=".9"') + sled(48, 82, 3.6, RED, -2, 1) + (taps < 3 ? D.oval(36, 75, 9 - taps * 2.6, 3 - taps * 0.8, '#ffffff', 'opacity=".9"') + D.oval(56, 76, 8 - taps * 2.4, 2.6 - taps * 0.8, '#ffffff', 'opacity=".9"') : '') + (X.step() > 0 ? D.pic(X.pick(), 84, 50, 12, 'class="k-bob"') : '')); },
          point: function () { return me.point(); }, miss: function () { me.miss(); },
          win: function () { ['t', 'h', 'k', 'undo', 'zoomOut', 'zoomIn', 'pushL', 'pushR', 'fL', 'fR', 'sL', 'sl', 'sr', 'sR'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); me.win(); fx.punch(st, 50, 66, 1.05); if (X.index === X.total - 1) fx.finale(X, [RED, '#ffd23f', '#8fe9ff', '#ffffff']); }
        };
      }
    });
  });
})();
