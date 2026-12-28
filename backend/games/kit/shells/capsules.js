/* Sidekick game shell: capsules. Capsule Machine, a machine with a face and a glass dome full of toys (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   No coins and no prizes to win: the child is the mechanic who sets the chances.
     kind: 'gauge', gold: 4, all: 5               set the glass tube to the chance of gold: 0.8. It pops above 1          trap: 1.25 (5 ÷ 4)
     kind: 'load', chance: 0.3, all: 20, start: 0      load gold capsules until the chance is on the sign: 6               trap: 3
     kind: 'tags', m: [[0, 10], [1, 10], [9, 10]], extra: ['certain']     hang a word on every machine; a number instead of [gold, all] hides the dome    trap: "impossible" on 1 of 10
     kind: 'wheel', caps: [3, 5]                  cut a wheel so that every capsule gets an equal slice, paint the gold ones: 3 of 8    trap: 1 of 2
     kind: 'wheel', die: 5                        one equal slice for every face of a die                                 trap: 1 of 2
     kind: 'wheel', parts: [2, 1, 1], want: 1     cut an uneven wheel into equal slices; gold is part number 1             trap: 1 of 3
     kind: 'clone', saw: [25, 50, 25], cap: 12    a machine with a painted dome gave these; load a twin that behaves the same          trap: 4 of each
   Round keys: the kind and its numbers; teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toys (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, GOLD = '#ffb81f', BLUE = '#3d7bff', MINT = '#1fc7a0', BODY = '#ff4f8b', COL = [GOLD, BLUE, MINT], NAME = ['gold', 'blue', 'mint'];
  var T = K.look('capsules', { sound: 'chip|2', fx: 'coin', host: '🔮', sleek: { bg: ['#e6f6ff', '#bfe0fb'], acc: '#ff4f8b', acc2: BLUE, light: true, pattern: 'none', crew: { style: 'fade', gear: 'phones', skin: '#5e3a26', top: '#ffb81f' } }, art: function (p) {
    var t = p.top, s = '', i, j, y = t + 97, w = P.grad(['#f4fbff', '#d5ebfb']), c = ['#ffb81f', '#3d7bff', '#1fc7a0', '#ff4f8b'];
    s += w.def + D.rect(0, 0, 100, y, w.url); for (j = 0; j < 7; j++) for (i = 0; i < 9; i++) { var x = i * 12.5 + (j % 2) * 6.2, q = 6 + j * 18; s += D.circ(x, q, 5.4, '#ffffff', 'opacity=".55"') + D.path('M' + (x - 5.4) + ' ' + q + 'a5.400 5.400 0 0 0 10.800 0z', c[(i + j * 2) % 4], 'opacity=".10"'); }
    s += D.path('M0 21h100', 'none', 'stroke="#ff4f8b" stroke-width="1" opacity=".8"'); for (i = 0; i < 17; i++) s += D.circ(3 + i * 5.9, 21, 1.15, i % 2 ? '#fff3c4' : '#ffffff', 'stroke="#ff4f8b" stroke-width=".3"') + D.circ(3 + i * 5.9, 21, 2.3, '#fff3c4', 'opacity=".35"');
    s += D.rect(0, y, 100, p.T - y, '#8fb9e0'); for (j = 0; j < 5; j++) for (i = 0; i < 12; i++) if ((i + j) % 2) { var a = 50 + (i - 6) * (9 + j * 2.4), b = 50 + (i - 5) * (9 + j * 2.4), a2 = 50 + (i - 6) * (11.4 + j * 2.4), b2 = 50 + (i - 5) * (11.4 + j * 2.4), y1 = y + j * 6.4, y2 = y1 + 6.4; s += D.poly([[a, y1], [b, y1], [b2, y2], [a2, y2]], '#ffffff', 'opacity=".34"'); }
    return s + D.rect(0, y - 0.8, 100, 1.6, '#ffffff', 0, 'opacity=".85"');
  } });
  var f2 = function (v) { return Math.round(v * 100) / 100; }, int = function (v) { return typeof v === 'number' && v % 1 === 0; }, num = function (v) { return typeof v === 'number' && isFinite(v); }, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }, gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
  // the paints for one picture: ask once a draw, use many times
  var paints = function () { var out = { def: '', c: [] }; COL.concat(['#c3cfdb']).forEach(function (c) { var g = P.grad([P.light(c, 0.5), c, P.dark(c, 0.2)], 'ball'); out.def += g.def; out.c.push(g.url); }); return out; };
  var cap = function (I, x, y, r, k, more) { return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(r / 5) + ')"' + (more || '') + '><circle r="5" fill="' + I.c[k] + '"/><path d="M-5 0a5 5 0 0 1 10 0z" fill="#ffffff" opacity=".62"/><path d="M-5 0h10" stroke="#ffffff" stroke-width=".9"/><path d="M-3.200 -2.200a4 4 0 0 1 2.400 -1.900" fill="none" stroke="#ffffff" stroke-width=".9" stroke-linecap="round"/></g>'; };
  // n balls lying in a round dome of radius 1, the lowest first
  var PACK = {}, pack = function (n) { if (PACK[n]) return PACK[n]; var r, out, y, x, row; for (r = 0.34; r > 0.05; r *= 0.97) { out = []; row = 0; for (y = 1 - r; y > -1; y -= r * 1.74, row++) for (x = -1 + (row % 2) * r; x < 1; x += 2 * r) if (x * x + y * y <= (1 - r) * (1 - r) + 1e-6) out.push([x, y]); if (out.length >= n * 1.22 + 1) break; } out.sort(function (a, b) { return Math.abs(b[1] - a[1]) > 0.01 ? b[1] - a[1] : Math.abs(a[0]) - Math.abs(b[0]); }); PACK[n] = { r: r, at: out.slice(0, n) }; return PACK[n]; };
  // the machine. (x, y) is the middle of its foot, R the radius of the dome. balls: colors 0 to 2 (3 is gray). o: mood, dark, plate, turn, out
  var machine = function (I, x, y, R, balls, o) {
    o = o || {}; var h = R * 1.42, cy = y - h - R * 0.8, g = P.grad([P.light(BODY, 0.25), BODY, P.dark(BODY, 0.22)], 'flat'), k = pack(Math.max(4, o.size || balls.length)), s = g.def, i, e = R / 19;
    s += D.oval(x, y + 0.4, R * 1.1, R * 0.12, 'rgba(20,30,60,.2)');
    s += D.circ(x, cy, R, o.dark ? '#2b3350' : 'rgba(255,255,255,.72)', 'stroke="#ffffff" stroke-width="' + f2(1.6 * e) + '"') + D.circ(x, cy, R + 0.8 * e, 'none', 'stroke="' + P.dark(BODY, 0.1) + '" stroke-width="' + f2(0.6 * e) + '" opacity=".55"');
    if (o.dark) s += K.txt(x, cy + R * 0.3, '?', R * 0.95, '#ffffff'); else balls.forEach(function (b, j) { s += cap(I, x + k.at[j][0] * R * 0.97, cy + k.at[j][1] * R * 0.97, k.r * R * 0.95, b, o.last === j && !fx.calm ? ' class="k-glow"' : ''); });
    s += D.path('M' + f2(x - R * 0.72) + ' ' + f2(cy - R * 0.42) + 'a' + f2(R * 0.84) + ' ' + f2(R * 0.84) + ' 0 0 1 ' + f2(R * 0.5) + ' ' + f2(-R * 0.36), 'none', 'stroke="#ffffff" stroke-width="' + f2(2 * e) + '" opacity=".9"') + D.rect(x - R * 0.34, cy - R * 1.14, R * 0.68, R * 0.2, g.url, R * 0.08);
    s += '<path d="M' + f2(x - R * 0.82) + ' ' + f2(cy + R * 0.72) + 'h' + f2(R * 1.64) + 'l' + f2(R * 0.16) + ' ' + f2(h - R * 0.08) + 'q0 ' + f2(R * 0.12) + ' ' + f2(-R * 0.12) + ' ' + f2(R * 0.12) + 'h' + f2(-R * 1.72) + 'q' + f2(-R * 0.12) + ' 0 ' + f2(-R * 0.12) + ' ' + f2(-R * 0.12) + 'z" fill="' + g.url + '"/>' + D.rect(x - R * 0.92, cy + R * 0.66, R * 1.84, R * 0.16, '#ffffff', R * 0.08);
    s += P.face(x, cy + R * 1.13, R * 0.105, o.mood || 'happy', null);
    // the crank is its nose's neighbor: a white wheel that turns
    if (o.crank !== false) s += D.circ(x + R * 0.62, cy + R * 1.5, R * 0.2, '#ffffff') + '<g transform="rotate(' + (o.turn || 0) + ' ' + f2(x + R * 0.62) + ' ' + f2(cy + R * 1.5) + ')">' + D.rect(x + R * 0.42, cy + R * 1.44, R * 0.4, R * 0.12, T.acc2, R * 0.05) + '</g>';
    s += D.rect(x - R * 0.34, y - R * 0.46, R * 0.68, R * 0.42, '#5a1035', R * 0.12) + (o.out != null ? cap(I, x, y - R * 0.2, R * 0.21, o.out, ' class="k-pop"') : '');
    return s;
  };
  var plate = function (x, y, w, h, t, size, c) { return D.rect(x - w / 2, y - h / 2, w, h, '#ffffff', 1.6, 'stroke="' + (c || T.ink) + '" stroke-width=".6"') + K.txt(x, y + size * 0.36, t, size, c || T.ink); };
  var jiggle = function (st, x, y, c) { fx.boom(st, 'spark', x, y, { n: 14, colors: [c, '#ffffff'] }); };
  var WORD = { impossible: 'Impossible', unlikely: 'Unlikely', even: 'Even chance', likely: 'Likely', certain: 'Certain' }, wordOf = function (p) { return p === 0 ? 'impossible' : p === 1 ? 'certain' : p <= 0.25 ? 'unlikely' : p >= 0.75 ? 'likely' : p === 0.5 ? 'even' : ''; };
  var fr = function (a, b) { var g = gcd(a, b) || 1; return a / g + '/' + b / g; };

  var KIND = {
    // ---------------------------------------------------------------- the tube goes from 0 to 1 and not one bit further
    gauge: {
      read: function (o, n) { if (!int(o.gold) || !int(o.all) || o.all < 2 || o.all > 20 || o.gold < 0 || o.gold > o.all) fail('capsules', n + ' needs `gold` of `all` (2 to 20)'); var a = nice(o.gold / o.all), t = o.trap != null ? o.trap : o.gold === o.all ? 1.5 : nice(o.all / o.gold), ok = function (v) { return num(v) && v >= 0 && v <= 1.5 && Math.abs(v * 20 - Math.round(v * 20)) < 1e-6; }; if (!ok(a) || !ok(t) || a === t) fail('capsules', n + ': the chance ' + a + ' and the trap ' + t + ' must be steps of 0.05 from 0 to 1.5'); return { gold: o.gold, all: o.all, ans: a, trap: t }; },
      data: function () { return { v: 0.5 }; }, action: 'Turn it on',
      say: function () { return 'Slide the arrow on the tube. 0 means never and 1 means always.'; },
      ask: function (r) { return r.gold + ' of ' + r.all + ' capsules ' + (r.gold === 1 ? 'is' : 'are') + ' gold. Set the chance of gold.'; },
      check: function (r, d) { return Math.abs(d.v - r.ans) < 1e-6; }, trap: function (r, d) { return Math.abs(d.v - r.trap) < 1e-6; },
      win: function (r) { return r.gold === r.all ? 'Every capsule is gold, so the chance is 1. Nothing can beat always.' : !r.gold ? 'No gold inside, so the chance is 0. It never happens.' : r.gold + ' of ' + r.all + ' is ' + r.gold + ' ÷ ' + r.all + ' = ' + r.ans + '.'; },
      why: function (r) { return r.trap > 1 ? 'A chance never goes past 1. One already means every single time.' : 'There is no gold inside at all. That is not a small chance, it is 0.'; },
      steps: function (r, slip) { var k = Math.round(((slip ? r.trap : r.ans) - 0.5) * 20), out = [], up = k > 0; k = Math.abs(k); if (k >= 2) out.push({ tap: up ? 'moreBig' : 'lessBig', times: Math.floor(k / 2) }); if (k % 2) out.push({ tap: up ? 'more' : 'less' }); return out; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, y0 = 91, u = 38, tx = 72, balls = [], i, mood = '', turn = 0, out = null, popped = false, yy = function (v) { return y0 - v * u; }; for (i = 0; i < r.all; i++) balls.push((i * 7) % r.all < r.gold ? 0 : 1);
        var move = function (dv) { return function () { var v = nice(d.v + dv); if (v < 0 || v > 1.5) { sound('no'); return; } var was = d.v; d.v = v; d.moved = true; popped = false; mood = v > 1 ? 'wow' : ''; if (v > 1 && was <= 1) { sound('no'); fx.boom(st, 'smoke', tx, yy(1.05), { n: 8 }); } else sound('tick'); }; };
        X.key('lessBig', '− 0.1', 13.4, 20, false, 'One tenth less', move(-0.1), 4, 107); X.key('less', '− 0.05', 36, 21, false, 'A little less', move(-0.05), 4, 107); X.key('more', '+ 0.05', 60, 21, false, 'A little more', move(0.05), 4, 107); X.key('moreBig', '+ 0.1', 84, 20, false, 'One tenth more', move(0.1), 4, 107);
        K.touch(st, { x: 58, y: 28, w: 40, h: 68, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return [tx + 12.4, yy(d.v)]; }, value: function () { return d.v; }, want: function (x, y) { return nice(Math.max(0, Math.min(1.5, Math.round((y0 - y) / u * 20) / 20))); }, set: function (v) { d.v = v; d.moved = true; popped = false; mood = v > 1 ? 'wow' : ''; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var I = paints(), s = I.def, show = X.teach >= 2 || X.help || X.won(), over = d.v > 1, i, g = P.grad([P.light(BODY, 0.2), BODY]), v = Math.min(1, d.v);
            s += machine(I, 28, 97, 18.6, balls, { mood: mood || 'happy', turn: turn, out: out }) + plate(28, 30.6, 32, 6.6, r.gold + ' gold of ' + r.all, 3.6, T.ink);
            // the tube, 0 to 1. Above 1 there is only thin air and a loose cork
            s += g.def + D.rect(tx - 5, yy(1) - 1, 10, u + 3, '#ffffff', 4, 'stroke="#9fb6cc" stroke-width="1"') + D.rect(tx - 3.8, yy(v), 7.6, v * u + 0.8, g.url, 2.6) + D.rect(tx - 3, yy(1) + 3, 1.2, u - 8, '#ffffff', 0.6, 'opacity=".55"');
            for (i = 0; i <= 10; i++) s += D.line(tx + 5, yy(i / 10), tx + (i % 5 ? 6.6 : 7.8), yy(i / 10), T.ink, 0.4);
            if (show && r.gold) for (i = 1; i < r.all && r.all <= 12; i++) s += D.line(tx - 3.8, yy(i / r.all), tx + 3.8, yy(i / r.all), i < r.gold ? '#ffffff' : '#c8d6e4', 0.5);
            s += K.txt(tx - 6.4, yy(1) + 1.2, '1 always', 3.4, T.ink, 'end') + K.txt(tx - 6.4, yy(0.5) + 1.2, 'half', 3.4, T.soft, 'end') + K.txt(tx - 6.4, yy(0) + 1.2, '0 never', 3.4, T.ink, 'end');
            s += over ? '<g class="k-shake">' + D.path('M' + (tx - 4) + ' ' + (yy(1) - 1) + 'q-3 -6 1 -' + f2((d.v - 1) * u) + 'M' + (tx + 3) + ' ' + (yy(1) - 1) + 'q3 -5 0 -' + f2((d.v - 1) * u - 1), 'none', 'stroke="' + BODY + '" stroke-width="1.600" opacity=".7"') + D.rect(tx - 5.6, yy(d.v) - 3.4, 11.2, 4, '#c98a52', 1.2) + '</g>' : D.rect(tx - 5.6, yy(1) - 4, 11.2, 4, '#c98a52', 1.2);
            if (popped) s += K.txt(tx, 31, 'POP!', 7, T.warn, 'middle', ' class="k-pop"');
            s += D.line(tx + 5, yy(d.v), tx + 9.4, yy(d.v), T.acc, 1.2) + plate(tx + 21, yy(d.v), 11.6, 7, nice(d.v), 4.2, over ? T.warn : T.acc); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || Math.abs(d.v - r.ans) < 1e-6) return null; var far = Math.abs(d.v - r.ans) > 0.09, up = d.v < r.ans; return [up ? (far ? 88 : 64) : far ? 17 : 40, 113]; },
          miss: function () { if (d.v > 1) { popped = true; mood = 'wow'; fx.shake(st, 1.4); fx.boom(st, 'firework', tx, yy(1) - 4, { colors: [BODY, '#ffffff'], size: 0.8 }); X.say('Pop! More than always? The tube cannot do that.'); } else X.say(r.gold === 0 ? 'Look inside. Is there any gold at all?' : d.v < r.ans ? 'Too low. Gold comes out more often than that.' : 'Too high. Some capsules are not gold.'); },
          win: function () { var k; turn = 90; out = r.gold ? 0 : 1; for (k = 0; k < 5; k++) (function (j) { X.sk.after(150 + j * 170, function () { var c = (j * 5 + 2) % r.all < r.gold ? GOLD : BLUE; sound('tick'); jiggle(st, 20 + j * 7, 96, c); }); })(k); X.say(r.gold === r.all ? 'Gold every time. That is what 1 means.' : r.gold ? 'The machine hums. Chance set.' : 'It will never spit out gold. Not once.'); }
        };
      }
    },
    // ---------------------------------------------------------------- load the dome until the chance is on the sign
    load: {
      read: function (o, n) { var g = nice(o.chance * o.all); if (!num(o.chance) || !int(o.all) || o.all < 4 || o.all > 20 || !int(g) || !int(o.trap) || o.trap === g || (o.start || 0) === g) fail('capsules', n + ' needs `chance`, `all` (4 to 20) and `trap`; `start` must not be the answer'); return { chance: o.chance, all: o.all, ans: g, trap: o.trap, start: o.start || 0 }; },
      data: function (r) { return { n: r.start }; }, action: 'Turn it on',
      say: function () { return 'Tap or swipe the dome to swap capsules for gold ones.'; },
      ask: function (r) { return 'The chance of gold must be ' + r.chance + '. The dome holds ' + r.all + '. Load it!'; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      win: function (r) { return r.ans === r.all ? 'A chance of 1 means all ' + r.all + ' are gold.' : !r.ans ? 'A chance of 0 means not one gold capsule.' : r.ans + ' of ' + r.all + ' is ' + r.chance + '.'; },
      why: function (r) { return r.chance === 1 ? 'A chance of 1 is not 1 capsule. It means gold every time.' : r.chance === 0 ? 'Even 1 gold capsule can still pop out. Zero means never.' : r.trap + ' of ' + r.all + ' is only ' + nice(Math.round(r.trap / r.all * 100) / 100) + '. Find ' + r.chance + ' of all ' + r.all + '.'; },
      steps: function (r, slip) { var v = (slip ? r.trap : r.ans) - r.start; return v ? [{ tap: v > 0 ? 'goldUp' : 'goldDown', times: Math.abs(v) }] : [{ tap: 'goldUp' }, { tap: 'goldDown' }]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, y0 = 91, u = 46, tx = 80, last = -1, mood = '', out = null, turn = 0, cy = 97 - 18.8 * 1.42 - 18.8 * 0.8, yy = function (v) { return y0 - v * u; };
        var go = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > r.all) { sound('no'); return; } last = dv > 0 ? d.n : d.n - 1; d.n = v; d.moved = true; mood = ''; out = null; sound('pop'); var q = pack(r.all).at[last]; jiggle(st, 32 + q[0] * 18, cy + q[1] * 18, dv > 0 ? GOLD : BLUE); }; };
        X.key('goldDown', '− 1 gold', 27, 44, false, 'One gold capsule less', go(-1), 4.6, 107); X.key('goldUp', '+ 1 gold', 73, 44, true, 'One gold capsule more', go(1), 4.6, 107);
        K.touch(st, { x: 9, y: 33, w: 46, h: 42, z: 8, on: function () { return X.started() && !X.won(); }, scrub: { x: ['goldDown', 'goldUp'] }, per: 7, tap: 'goldUp' });
        return {
          draw: function () {
            var I = paints(), s = I.def, i, balls = [], show = X.teach >= 1 || X.help || X.won(), g = P.grad([P.light(GOLD, 0.2), GOLD]), v = d.n / r.all; for (i = 0; i < r.all; i++) balls.push(i < d.n ? 0 : 1);
            s += machine(I, 32, 97, 18.8, balls, { mood: mood || 'happy', last: X.won() ? -1 : last, out: out, turn: turn }) + plate(32, 30.6, 34, 6.6, d.n + ' gold of ' + r.all, 3.8, T.ink);
            s += D.rect(66, 28, 28, 13, '#ffffff', 2, 'stroke="' + T.acc + '" stroke-width=".8"') + K.txt(80, 32.8, 'chance of gold', 3, T.soft) + K.txt(80, 39, r.chance, 5.6, T.acc);
            s += g.def + D.rect(tx - 5, yy(1) - 1, 10, u + 3, '#ffffff', 4, 'stroke="#9fb6cc" stroke-width="1"') + (show ? D.rect(tx - 3.8, yy(v), 7.6, v * u + 0.8, g.url, 2.6) : '') + D.rect(tx - 5.6, yy(1) - 4, 11.2, 3.6, '#c98a52', 1.2);
            for (i = 0; i <= 10; i++) s += D.line(tx + 5, yy(i / 10), tx + (i % 5 ? 6.6 : 7.8), yy(i / 10), T.ink, 0.4);
            s += K.txt(tx - 6.4, yy(1) + 1.2, '1 always', 3.2, T.ink, 'end') + K.txt(tx - 6.4, yy(0) + 1.2, '0 never', 3.2, T.ink, 'end') + D.path('M' + (tx + 9) + ' ' + yy(r.chance) + 'l5 -2.600v5.200z', T.acc) + (show ? '' : K.txt(tx, yy(0.5) + 2, '?', 6, T.soft)); V.set(s);
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? d.n < r.ans ? [78, 114] : d.n > r.ans ? [31, 114] : null : null; },
          miss: function () { mood = 'wow'; if (r.chance === 0) { out = 0; fx.boom(st, 'star', 32, 92, { n: 16 }); X.say('Clunk. A gold one rolled out! That is not never.'); } else if (r.chance === 1) { out = 1; X.say('Clunk. A blue one rolled out! That is not always.'); } else X.say(d.n < r.ans ? 'Not enough gold. It comes out too rarely.' : 'Gold everywhere! That is too often.'); fx.shake(st, 0.8); },
          win: function () { turn = 90; out = r.ans ? 0 : 1; fx.boom(st, 'confetti', 32, 60, { n: 40, colors: [GOLD, '#ffffff', BODY] }); X.say('Click. The sign and the dome agree.'); }
        };
      }
    },
    // ---------------------------------------------------------------- a word for every chance. Unlikely still happens
    tags: {
      read: function (o, n) {
        var m = o.m; if (!Array.isArray(m) || m.length < 3 || m.length > 4) fail('capsules', n + ' needs `m`, 3 or 4 machines'); m = m.map(function (q) { var p = Array.isArray(q) ? nice(q[0] / q[1]) : q, w = num(p) && p >= 0 && p <= 1 ? wordOf(p) : ''; if (!w) fail('capsules', n + ': a machine must be 0, near 0, 0.5, near 1 or 1'); return { p: p, g: Array.isArray(q) ? q[0] : 0, n: Array.isArray(q) ? q[1] : 0, w: w }; });
        var words = m.map(function (q) { return q.w; }), all = words.concat(o.extra || []); all.forEach(function (w, i) { if (!WORD[w] || all.indexOf(w) !== i) fail('capsules', n + ': every word can be used once'); }); var u = words.indexOf('unlikely'); if (u < 0 || all.indexOf('impossible') < 0) fail('capsules', n + ' needs an unlikely machine and the tag "impossible"');
        return { m: m, words: Object.keys(WORD).filter(function (w) { return all.indexOf(w) >= 0; }), u: u };
      },
      data: function (r) { return { at: r.m.map(function () { return ''; }) }; }, action: 'Run them all',
      say: function () { return 'Drag a word to every machine. How often does gold pop out?'; }, ask: function () { return 'Which word fits the chance of gold? Tag every machine.'; },
      check: function (r, d) { return d.at.every(function (w, i) { return w === r.m[i].w; }); }, trap: function (r, d) { return d.at[r.u] === 'impossible'; }, ready: function (r, d) { return d.at.every(Boolean); },
      win: function () { return 'Unlikely means close to 0, but it can happen. Only 0 is impossible.'; }, why: function (r) { var q = r.m[r.u]; return (q.n ? q.g + ' of ' + q.n : 'A chance of ' + q.p) + ' is small, but it is not 0. Gold can still pop out.'; },
      steps: function (r, slip) { return r.m.map(function (q, i) { var w = q.w; if (slip) w = i === r.u ? 'impossible' : q.w === 'impossible' ? 'unlikely' : q.w; return { drag: 'w-' + w, to: 'hook' + i }; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, n = r.m.length, w = 95 / n, cx = function (i) { return 2.5 + w * (i + 0.5); }, R = n === 3 ? 11.4 : 10, foot = 73.5, shown = false, oops = -1, seat = function (i) { var c = r.words.length > 4 ? 3 : r.words.length, row = Math.floor(i / c), m = Math.min(c, r.words.length - row * c); return [2 + 96 * (i % c + 0.5 + (c - m) / 2) / c, 96.4 + row * 11.4]; };
        r.m.forEach(function (q, i) { st.zone({ id: 'hook' + i, x: cx(i) - w / 2 + 0.6, y: 28, w: w - 1.2, h: 58.6, look: 'ghost', layout: 'free', capacity: 1, swap: true, showLabel: false, label: 'Machine ' + (i + 1), accepts: 'tag', onDrop: function (sp, z) { sp.moveTo(cx(i), 80.6); read(); sp.pop(); sound('ding'); } }); });
        var read = function () { r.m.forEach(function (q, i) { var z = st.zones['hook' + i], sp = z && z.sprites[0]; d.at[i] = sp ? sp.value : ''; if (sp) sp.moveTo(cx(i), 80.6); }); d.moved = true; shown = false; oops = -1; X.say(X.askFor()); X.draw(); };
        var tray = st.zone({ id: 'tray', x: 2, y: 90.4, w: 96, h: r.words.length > 4 ? 23 : 12, look: 'ghost', layout: 'free', showLabel: false, label: 'The word tags', accepts: 'tag', onDrop: function (sp, z) { z._layout(); sound('tick'); read(); } });
        tray._layout = function () { tray.sprites.forEach(function (sp) { var q = seat(r.words.indexOf(sp.value)); sp.moveTo(q[0], q[1]); }); };
        r.words.forEach(function (k, i) { X.g(st.sprite({ id: 'w-' + k, kind: 'tag', value: k, drag: true, zone: 'tray', x: seat(i)[0], y: seat(i)[1], html: '<div class="lk-key on" style="font-size:' + (k === 'even' || k === 'impossible' ? 3.25 : 3.6) + 'cqw"><span>' + WORD[k] + '</span></div>', w: Math.min(22.6, w - 1.4), h: 10, z: 14, label: WORD[k] })); });
        return {
          draw: function () {
            var I = paints(), s = I.def;
            r.m.forEach(function (q, i) {
              var balls = [], j, x = cx(i), ran = shown || X.won(); for (j = 0; j < q.n; j++) balls.push((j * 7 + 3) % q.n < q.g ? 0 : 1);
              s += D.rect(x - w / 2 + 0.8, 28, w - 1.6, 58, 'rgba(255,255,255,.55)', 2, 'stroke="' + (oops === i ? T.warn : '#ffffff') + '" stroke-width="' + (oops === i ? 1 : 0.5) + '"');
              s += '<g' + (oops === i ? ' class="k-shake"' : '') + '>' + machine(I, x, foot, R, balls, { dark: !q.n, size: q.n || 4, mood: oops === i ? 'wow' : 'happy', crank: n === 3, out: ran && q.p > 0 && (oops === i || X.won()) ? 0 : ran && q.p === 0 ? 1 : null }) + '</g>';
              s += K.txt(x, 32.6, q.n ? (X.teach >= 1 || X.help || X.won() ? q.g + ' of ' + q.n : 'gold?') : 'chance ' + q.p, 3.3, T.ink);
              if (!d.at[i]) s += D.rect(x - w / 2 + 2, 75.8, w - 4, 9.6, 'none', 1.6, 'stroke="' + T.soft + '" stroke-width=".4" stroke-dasharray="1.400 1.200"') + K.txt(x, 81.8, 'tag', 3.2, T.soft);
            });
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < n; i++) if (d.at[i] !== r.m[i].w) { var sp = st.sprites['w-' + r.m[i].w]; return sp ? [sp.x + 3, sp.y + 6] : null; } return null; },
          miss: function () { shown = true; var i, q; oops = -1; for (i = 0; i < n; i++) if (d.at[i] !== r.m[i].w && (oops < 0 || d.at[i] === 'impossible')) oops = i; q = oops >= 0 ? r.m[oops] : null; if (!q) return; if (d.at[oops] === 'impossible') { fx.boom(st, 'star', cx(oops), 68, { n: 20 }); X.say('Clunk! The impossible just happened. Gold popped out!'); } else X.say(d.at[oops] === 'certain' ? 'Certain? A blue one can still pop out.' : q.p === 0 ? 'There is no gold in that one. It never comes.' : 'Look again at that machine. How much of it is gold?'); fx.shake(st, 0.8); },
          win: function () { r.m.forEach(function (q, i) { X.sk.after(i * 200, function () { sound('pop'); jiggle(st, cx(i), 66, q.p ? GOLD : BLUE); }); }); X.say('Every tag fits. Even the shy machine gave one gold.'); }
        };
      }
    },
    // ---------------------------------------------------------------- one equal slice for everything that can happen
    wheel: {
      read: function (o, n) {
        var r = { n: 0, k: 0, tn: 2, tk: 1 }, i; if (Array.isArray(o.caps) && o.caps.length >= 2 && o.caps.length <= 3 && o.caps.every(int)) { r.src = 'caps'; r.caps = o.caps; r.n = sum(o.caps); r.k = o.caps[0]; r.tn = o.caps.length; } else if (int(o.die) && o.die >= 1 && o.die <= 6) { r.src = 'die'; r.die = o.die; r.n = 6; r.k = 1; } else if (Array.isArray(o.parts) && o.parts.every(int) && int(o.want) && o.parts[o.want]) { r.src = 'parts'; r.parts = o.parts; r.want = o.want; r.n = sum(o.parts); r.k = o.parts[o.want]; r.tn = o.parts.length; }
        else fail('capsules', n + ' needs `caps` (2 or 3 numbers), `die` (1 to 6) or `parts` with `want`');
        if (r.n > 12 || r.k * r.tn === r.tk * r.n) fail('capsules', n + ': at most 12 slices, and the slip 1 of ' + r.tn + ' must be a different chance'); return r;
      },
      data: function () { return { n: 2, k: 0 }; }, action: 'Spin it',
      say: function () { return 'Cut the wheel into equal slices. Then tap slices to paint them gold.'; },
      ask: function (r) { return r.src === 'caps' ? 'Make a wheel with the same chance of gold as this dome.' : r.src === 'die' ? 'Roll a fair die. Make a wheel for the chance of a ' + r.die + '.' : 'Gold is one part of this lopsided wheel. Cut it fairly: what is its chance?'; },
      check: function (r, d) { return d.k > 0 && d.k * r.n === r.k * d.n; }, trap: function (r, d) { return d.n === r.tn && d.k === r.tk; }, ready: function (r, d) { return d.k > 0; },
      win: function (r) { return r.src === 'die' ? 'Six faces, six equal slices. The chance of a ' + r.die + ' is 1/6.' : r.src === 'parts' ? r.n + ' equal slices, ' + (r.k === 1 ? '1 is' : r.k + ' are') + ' gold. The chance is ' + fr(r.k, r.n) + '.' : r.n + ' capsules, ' + r.n + ' equal slices, ' + r.k + ' gold: ' + r.k + '/' + r.n + '.'; },
      why: function (r) { return r.src === 'caps' ? r.tn + ' colors do not mean ' + r.tn + ' equal chances. Every capsule needs its own slice.' : r.src === 'die' ? '"A ' + r.die + ' or not" is not a fair split. The die has 6 faces, so cut 6 slices.' : r.tn + ' parts, but they are not the same size. Cut until every slice is equal.'; },
      steps: function (r, slip) { var n = slip ? r.tn : r.n, k = slip ? r.tk : r.k, out = []; if (n > 2) out.push({ tap: 'cut', times: n - 2 }); out.push({ tap: 'paint', times: k }); return out; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, cx = 68, cy = 62, R = 25, spun = false, moan = false, PC = [BLUE, MINT, '#8a6bff', '#ff7f50'];
        var pt = function (a, q) { a = (a - 0.25) * 6.28318; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }, pie = function (x, y, q, a, b, c, more) { var u = function (t) { t = (t - 0.25) * 6.28318; return f2(x + q * Math.cos(t)) + ' ' + f2(y + q * Math.sin(t)); }; if (b - a > 0.9999) return D.circ(x, y, q, c, more); return D.path('M' + x + ' ' + y + 'L' + u(a) + 'A' + q + ' ' + q + ' 0 ' + (b - a > 0.5 ? 1 : 0) + ' 1 ' + u(b) + 'Z', c, more); };
        var ch = function () { d.moved = true; spun = false; moan = false; };
        X.key('glue', '− slice', 13.6, 21, false, 'One slice less', function () { if (d.n <= 2) { sound('no'); return; } d.n -= 1; d.k = Math.min(d.k, d.n); ch(); sound('tick'); }, 3.9, 107); X.key('cut', '+ slice', 37, 22, true, 'One more equal slice', function () { if (d.n >= 12) { sound('no'); return; } d.n += 1; ch(); sound('chop'); }, 3.9, 107);
        X.key('wash', '− gold', 62, 21, false, 'Unpaint one slice', function () { if (!d.k) { sound('no'); return; } d.k -= 1; ch(); sound('tick'); }, 3.9, 107); X.key('paint', '+ gold', 86, 22, true, 'Paint one slice gold', function () { if (d.k >= d.n) { sound('no'); return; } d.k += 1; ch(); sound('pop'); var p = pt((d.k - 0.5) / d.n, 15); fx.boom(st, 'splash', p[0], p[1], { n: 10, colors: [GOLD, '#fff0c2'], size: 0.7 }); }, 3.9, 107);
        K.touch(st, { x: 41, y: 34, w: 56, h: 58, z: 8, on: function () { return X.started() && !X.won(); }, left: 'glue', right: 'cut', up: 'cut', down: 'glue', tap: function (x, y) { var q = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) / 6.28318 + 0.25; if (q > R + 3) return null; a = (a % 1 + 1) % 1; return Math.floor(a * d.n) < d.k ? 'wash' : 'paint'; } });
        return {
          draw: function () {
            var I = paints(), s = I.def, i, j, a, p, balls = [], show = X.teach >= 1 || X.help || X.won(), equal = d.n === r.n, g = P.grad(['#ffffff', '#eaf3fb']);
            if (r.src === 'caps') { r.caps.forEach(function (c, k) { for (j = 0; j < c; j++) balls.push(k); }); s += machine(I, 20, 92, 15.6, balls, { mood: moan ? 'wow' : 'happy' }) + K.txt(20, 97.4, r.caps.map(function (c, k) { return c + ' ' + NAME[k]; }).join(', '), 3.1, T.ink); }
            else if (r.src === 'die') { s += D.rect(5, 44, 30, 30, '#ffffff', 5, 'stroke="#b8cbe0" stroke-width=".8"'); ({ 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 3, 6, 2, 5, 8] })[r.die].forEach(function (q) { s += D.circ(12.5 + (q % 3) * 7.5, 51.5 + Math.floor(q / 3) * 7.5, 2.7, GOLD, 'stroke="#c98500" stroke-width=".5"'); }); for (i = 1; i <= 6; i++) s += D.rect(1.4 + (i - 1) * 6.4, 80, 5.6, 5.6, i === r.die ? GOLD : '#ffffff', 1, 'stroke="#b8cbe0" stroke-width=".4"') + K.txt(4.2 + (i - 1) * 6.4, 84.2, i, 3.6, T.ink); s += K.txt(20, 91, '6 faces', 3.4, T.ink); }
            else { a = 0; r.parts.forEach(function (q, k) { s += pie(20, 60, 16, a / r.n, (a + q) / r.n, k === r.want ? GOLD : PC[k], 'stroke="#ffffff" stroke-width="1"'); a += q; }); s += K.txt(20, 82, 'the lopsided wheel', 3.1, T.ink); }
            // the child's wheel: every slice is as big as the others, always
            s += g.def + D.circ(cx, cy, R + 3, T.acc, 'opacity=".95"') + D.circ(cx, cy, R + 1.4, '#ffffff'); for (i = 0; i < 24; i++) { p = pt(i / 24, R + 2.2); s += D.circ(p[0], p[1], 0.55, '#fff3c4'); }
            var inner = ''; for (i = 0; i < d.n; i++) inner += pie(cx, cy, R, i / d.n, (i + 1) / d.n, i < d.k ? I.c[0] : g.url, 'stroke="' + T.ink + '" stroke-width=".5"');
            // while there is help, everything that can happen takes a seat on the rim
            if (show) for (i = 0; i < Math.min(d.n, r.n); i++) { p = pt((i + 0.5) / d.n, R * 0.72); if (r.src === 'caps') { var c = balls[i]; inner += cap(I, p[0], p[1], Math.min(3.4, 30 / d.n), c); } else if (r.src === 'die') { var fc = i === 0 ? r.die : i < r.die ? i : i + 1; inner += K.txt(p[0], p[1] + 1.6, fc, 4.6, i === 0 ? '#7a4b00' : T.soft); } }
            if (r.src === 'parts' && show) { a = 0; var off = 0; for (i = 0; i < r.want; i++) off += r.parts[i]; r.parts.forEach(function (q, k) { var b = a + q; inner += D.path('M' + pt((a - off) / r.n, R - 1.4).map(f2).join(' ') + 'A' + (R - 1.4) + ' ' + (R - 1.4) + ' 0 ' + (q / r.n > 0.5 ? 1 : 0) + ' 1 ' + pt((b - off) / r.n - 0.004, R - 1.4).map(f2).join(' '), 'none', 'stroke="' + (k === r.want ? '#c98500' : PC[k]) + '" stroke-width="2.200" opacity=".9"'); a = b; }); }
            s += '<g' + (spun && !fx.calm ? ' style="transform-box:view-box;transform-origin:' + cx + 'px ' + cy + 'px;animation:kspin 1.1s cubic-bezier(.2,.6,.2,1) 1"' : '') + '>' + inner + '</g>' + D.circ(cx, cy, 3, T.acc, 'stroke="#ffffff" stroke-width=".8"') + D.poly([[cx - 3, cy - R - 6], [cx + 3, cy - R - 6], [cx, cy - R + 0.6]], T.ink);
            if (moan && r.src === 'caps') s += K.txt(20, 37.4, (r.n - d.n > 0 ? r.n - d.n + ' have no slice!' : 'Too many slices!'), 3.4, T.warn);
            s += K.txt(cx, 98.6, d.k + ' gold of ' + d.n + ' equal slices', 3.8, show && equal ? T.good : T.ink); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.n < r.n ? [41, 113] : d.n > r.n ? [16, 113] : d.k < r.k ? [90, 113] : d.k > r.k ? [65, 113] : null; },
          miss: function () { moan = true; spun = true; X.say(d.n < r.n ? (r.src === 'caps' ? (r.n - d.n) + ' capsules have no slice. Cut more!' : r.src === 'die' ? 'Some faces have no slice. Cut more!' : 'The big part still covers more than one slice. Cut more!') : d.n > r.n ? 'More slices than things that can happen. Take some away.' : d.k < r.k ? 'Good cuts! Now paint more slices gold.' : 'Good cuts! Too many slices are gold.'); },
          win: function () { spun = true; X.sk.after(fx.calm ? 0 : 900, function () { fx.boom(st, 'firework', cx, cy, { colors: [GOLD, '#ffffff', BODY] }); }); X.say('Fair slices, honest wheel. Look at it go.'); }
        };
      }
    },
    // ---------------------------------------------------------------- nobody can see inside: trust the results and build a twin
    clone: {
      read: function (o, n) { var q = o.saw, all, w, eq; if (!Array.isArray(q) || q.length < 2 || q.length > 3 || !q.every(int) || !int(o.cap) || o.cap < 5 || o.cap > 20) fail('capsules', n + ' needs `saw` (2 or 3 counts) and `cap` (5 to 20)'); all = sum(q); w = q.map(function (v) { return nice(v * o.cap / all); }); eq = o.cap / q.length; if (!w.every(int) || eq % 1 || w.every(function (v) { return v === eq; })) fail('capsules', n + ': the twin must be whole capsules, the dome must split evenly for the slip, and the answer must not be even'); return { saw: q, all: all, cap: o.cap, want: w, eq: eq }; },
      data: function (r) { return { n: r.saw.map(function () { return 0; }), hist: [] }; }, action: 'Race the twins',
      say: function () { return 'Swipe capsules up into the twin. Make it behave like the mystery machine.'; }, ask: function (r) { return 'Painted dome! ' + r.all + ' turns gave these. Load a twin with ' + r.cap + ' capsules.'; },
      check: function (r, d) { return d.n.every(function (v, i) { return v === r.want[i]; }); }, trap: function (r, d) { return d.n.every(function (v) { return v === r.eq; }); }, ready: function (r, d) { return sum(d.n) === r.cap; },
      win: function (r) { return r.saw.map(function (v, i) { return NAME[i] + ' ' + nice(v / r.all); }).join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) + '. The results tell you the chances.'; },
      why: function (r) { return r.saw.length + ' colors, but they did not come out equally often. Use the results.'; },
      steps: function (r, slip) { return r.want.map(function (v, i) { return { tap: 'add' + i, times: slip ? r.eq : v }; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, n = r.saw.length, bx = function (i) { return n === 2 ? 28 + i * 27 : 19 + i * 23.4; }, last = -1, race = false, odd = false, dome = [76, 74 - 11.7 * 2.22];
        r.saw.forEach(function (v, i) { X.key('add' + i, '<span style="color:' + P.dark(COL[i], 0.35) + '">+ ' + NAME[i] + '</span>', bx(i), n === 2 ? 25 : 21.6, false, 'One more ' + NAME[i] + ' capsule', function () { if (sum(d.n) >= r.cap) { sound('no'); X.say('The twin is full. Take one back first.'); return; } d.n[i] += 1; d.hist.push(i); d.moved = true; race = false; odd = false; last = i; sound('pop'); fx.fly(st, '', [bx(i), 104], [dome[0], dome[1] - 6], { html: '<svg viewBox="-5.500 -5.500 11 11" style="width:100%">' + (function (I) { return I.def + cap(I, 0, 0, 5, i); })(paints()) + '</svg>', size: 6, ms: 300, high: 10 }); }, 4, 107); });
        X.key('back', '↩', 90, 14, false, 'Take the last capsule out', function () { if (!d.hist.length) { sound('no'); return; } d.n[d.hist.pop()] -= 1; d.moved = true; race = false; odd = false; sound('tick'); }, 5, 107);
        K.touch(st, { x: 56, y: 28, w: 41, h: 48, z: 8, on: function () { return X.started() && !X.won() && d.hist.length > 0; }, tap: 'back', down: 'back', up: 'back', left: 'back', right: 'back' });
        return {
          draw: function () {
            var I = paints(), s = I.def, balls = [], i, j, full = sum(d.n), y = 80, show = X.teach >= 1 || X.help || X.won(), top = Math.max.apply(null, r.saw), run = race || X.won();
            d.n.forEach(function (c, k) { for (j = 0; j < c; j++) balls.push(k); });
            s += D.rect(3, 27, 41, 48.6, 'rgba(255,255,255,.5)', 2.4) + D.rect(56, 27, 41, 48.6, 'rgba(255,255,255,.5)', 2.4) + K.txt(23.5, 31.8, 'mystery', 3.5, T.ink) + K.txt(76.5, 31.8, 'your twin: ' + full + ' of ' + r.cap, 3.5, full === r.cap ? T.good : T.ink) + D.arrow(46, 52, 54.4, 52, T.acc, 1);
            s += machine(I, 23.5, 74, 11.7, [], { dark: true, size: 6 }) + machine(I, 76, 74, 11.7, balls, { size: r.cap, mood: odd ? 'wow' : 'happy' });
            // the results, a bar for every color. When the twins race, the twin's bars grow under them
            r.saw.forEach(function (v, k) { var h = 6.2, yy = 79 + k * (n === 2 ? 9 : 6.4), W = 62 / r.all, tw = d.n[k] / r.cap * r.all; s += K.txt(16.6, yy + 3.6, NAME[k], 3.3, P.dark(COL[k], 0.4), 'end') + D.rect(18, yy, v * W, run ? 2.7 : 4.8, COL[k], 0.8) + K.txt(19.6 + (run ? Math.max(v, tw) : v) * W, yy + 3.8, v + (run ? ', twin ' + Math.round(tw) : show ? ' of ' + r.all : ''), 3.4, T.ink, 'start'); if (run) s += '<g class="k-grow" style="transform-origin:left center">' + D.rect(18, yy + 2.9, tw * W, 2.4, P.light(COL[k], 0.35), 0.8, 'stroke="' + P.dark(COL[k], 0.2) + '" stroke-width=".3"') + '</g>'; });
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < n; i++) if (d.n[i] > r.want[i]) return [93, 113]; for (i = 0; i < n; i++) if (d.n[i] < r.want[i]) return [bx(i) + 4, 113]; return null; },
          miss: function () { race = true; odd = true; var i, k = 0; for (i = 0; i < n; i++) if (d.n[i] - r.want[i] > d.n[k] - r.want[k]) k = i; X.say('Not twins yet. Yours gives too much ' + NAME[k] + '.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'confetti', 24, 62, { n: 26, colors: COL }); fx.boom(st, 'confetti', 76, 62, { n: 26, colors: COL }); X.say('Twins! Same chances, and nobody peeked inside.'); }
        };
      }
    }
  };

  S.shell.add('capsules', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; }, TOYS = ['👾', '🛸', '🎧', '🧩', '🪀', '💎'];
    return K.build('capsules', spec, {
      picks: TOYS, pickKey: 'toys', pickLabel: 'Put this toy in the gold capsules', lines: ['What hides in the gold capsules?', 'Crank it! Tap 3 times.'], intro: 'Pick a toy for the gold capsules.', emoji: '🔮', done: 'Every machine works.', last: 'Last machine. No help this time.', askSize: 3.9, cheerAt: [50, 46],
      read: function (o, n) { if (!KIND[o.kind]) fail('capsules', n + ' needs a `kind`: gauge, load, tags, wheel or clone'); var r = KIND[o.kind].read(o, n); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready ? KIND[r.kind].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 76, 3, true), C = K.view(X, 0, 113, 100, 12, 2, true), taps = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 66, x: 50, y: 64, label: 'The capsule machine', hand: [66, 84], onTap: function (k) { taps = k; sound(k === 3 ? 'ding' : 'chop'); fx.boom(st, k === 3 ? 'star' : 'spark', k === 3 ? 50 : 62, k === 3 ? 90 : 78, { n: 10 + k * 6, colors: k === 3 ? null : [BODY, '#ffffff'] }); if (k === 3) fx.fly(st, X.pick(), [50, 90], [50, 44], { size: 16, ms: 620, high: 14 }); } });
        var H = KIND[X.r.kind].scene(X, V);
        return {
          draw: function () {
            var I, s, i, n; if (!X.started()) { I = paints(); var b = []; for (i = 0; i < 16; i++) b.push([0, 1, 2, 1, 0, 2][(i + taps) % 6]); V.set(I.def + machine(I, 50, 97, 20, b, { mood: taps ? 'wow' : 'happy', turn: taps * 90, out: taps === 2 ? 0 : null })); C.set(''); return; }
            // the shelf: one opened capsule with a toy for every machine that works
            for (s = '', i = 0, n = X.index + (X.won() ? 1 : 0); i < n; i++) { var x = 50 + (i - (n - 1) / 2) * 14, c = [GOLD, BLUE, MINT, BODY, '#8a6bff'][i]; s += '<g' + (i === n - 1 && X.won() ? ' class="k-pop"' : '') + '>' + D.oval(x, 123.4, 5, 0.8, 'rgba(20,30,60,.2)') + D.pic(TOYS[(X.memo.kind + i) % 6], x, 117.6, 6.6) + '<path d="M' + (x - 4.4) + ' 119.400h8.800a4.400 4.400 0 0 1 -8.800 0z" fill="' + c + '" stroke="#ffffff" stroke-width=".5"/></g>'; } C.set(s); H.draw();
          },
          point: H.point, miss: H.miss, win: function () { H.win(); if (X.index === X.total - 1) fx.finale(X, [GOLD, BLUE, BODY, '#ffffff']); }
        };
      }
    });
  });
})();
