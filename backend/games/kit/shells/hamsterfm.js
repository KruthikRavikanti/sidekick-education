/* Sidekick game shell: hamsterfm. Hamster FM: an old radio that runs on hamsters. It sits on core.js, look.js, pieces.js.
   The Ten Hamsters are a jazz band and always travel as TEN, so 10 more and 10 less are one whole band, and the ones stay the same.
     kind: 'more', n: 47         DJ Seal sits on station 47. Pull the needle along the seats to the station that is 10 more. Then the ten hop in,
                                 one on every seat AFTER the seal. trap: 56, his own seat was counted too, and the tenth hamster lands in his soup
     kind: 'more', n: 65, fix: true      somebody has turned the needle already, and counted DJ Seal's seat: it stands on 74. Put it right
     kind: 'line', n: 63         the ten sit on a long bench already. Slide the bench so that the first one sits right after the seal. trap: the first one sits ON him
     kind: 'less', n: 62         two hamsters run in two wheels, the tens and the ones. Turn the radio to 10 less. trap: 51, both wheels one back
     kind: 'less', n: 88, off: true      the same, but the radio fell down and starts at 00: turn both wheels to the whole number
     kind: 'lamps', n: 74        the station in lamps: tubes with ten lights and single lights. Put out 10. trap: a tube and a single light
   n: 11 to 89 for more and line (not ending in 9 for line), 11 to 99 with 1 to 9 ones for less and lamps.
   Round keys: kind, n, off, fix; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), room ('red' | 'green'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3d2436', ROOM = 'red';
  var FUR = ['#e8a85c', '#c98048', '#f3d2a2', '#b9a08c', '#d98f7a', '#e8a85c', '#9c7a62', '#f3d2a2', '#c98048', '#d9b36c'], WALL = { red: ['#e2725b', '#f2a07f', '#c75a48'], green: ['#3f8f83', '#74b9a6', '#2f766c'] };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, many = function (id, n) { var out = []; for (var i = 0; i < n; i++) out.push({ tap: id }); return out; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- a hamster, sitting on (x, y), about 10 wide and 11 tall. mood: calm, yay, wow, sleep. gear: what the player in the band holds, 0 to 4
  var ham = function (x, y, s, i, mood, gear, more) {
    var c = FUR[i % 10], d = P.dark(c, 0.250), eye = function (e) { return mood === 'yay' || mood === 'sleep' ? D.path('M' + (e - 0.900) + ' ' + (mood === 'yay' ? -6 : -6.400) + 'q.900 ' + (mood === 'yay' ? -1.400 : 1.100) + ' 1.800 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : D.circ(e, -6.300, mood === 'wow' ? 1.150 : 0.850, INK) + D.circ(e - 0.300, -6.600, 0.300, '#ffffff'); }, t = '';
    t += D.circ(-3.700, -9.300, 1.500, c, 'stroke="' + d + '" stroke-width=".4"') + D.circ(3.700, -9.300, 1.500, c, 'stroke="' + d + '" stroke-width=".4"') + D.circ(-3.700, -9.200, 0.800, '#ffb3b0') + D.circ(3.700, -9.200, 0.800, '#ffb3b0');
    t += D.path('M0 -10.500q5 0 5 5 .6 5.500 -5 5.500t-5 -5.500q0 -5 5 -5z', c, 'stroke="' + d + '" stroke-width=".5"') + D.oval(0, -2, 3.200, 2, '#fff6e6') + D.oval(-2.700, -4.300, 1.800, 1.500, '#fff6e6') + D.oval(2.700, -4.300, 1.800, 1.500, '#fff6e6') + eye(-1.900) + eye(1.900) + D.oval(0, -5, 0.600, 0.450, '#d9576a');
    t += mood === 'wow' ? D.oval(0, -3.600, 0.700, 0.900, '#7a2440') : D.rect(-0.550, -4.400, 1.100, 1.100, '#ffffff', 0.200) + D.path('M-1.300 -4.600q1.300 .900 2.600 0', 'none', 'stroke="' + INK + '" stroke-width=".4"');
    t += D.oval(-2.100, 0, 1.200, 0.600, '#ffb3b0') + D.oval(2.100, 0, 1.200, 0.600, '#ffb3b0');
    if (gear != null) t += [D.path('M2 -2.500l5 2.500q1.500 -1 1 -3', 'none', 'stroke="#f5c542" stroke-width="1.300"'), D.oval(3.500, -1.500, 1.600, 2, '#a8572e') + D.line(3.300, -3, 1.500, -7.200, '#6b3a20', 0.700), D.rect(-3.500, -3.600, 7, 2.800, '#e4475b', 0.500) + D.rect(-1.800, -3.600, 3.600, 2.800, '#ffffff', 0.200) + D.path('M-1 -3.600v2.800M0 -3.600v2.800M1 -3.600v2.800', 'none', 'stroke="' + INK + '" stroke-width=".25"'), D.oval(0, -1.800, 3.800, 2.200, '#4aa8ff') + D.oval(0, -2.800, 3.800, 1.200, '#ffffff') + D.line(-3, -5, -0.500, -3, '#8a5a3a', 0.500) + D.line(3, -5, 0.500, -3, '#8a5a3a', 0.500), D.path('M-3 -3.500h6', 'none', 'stroke="#9fd4ee" stroke-width="1.200"') + D.circ(3, -3.500, 0.900, '#ffffff')][gear % 5];
    return (more ? '<g ' + more + '>' : '') + P.at(x, y, s, t) + (more ? '</g>' : '');
  };
  // DJ Seal with headphones, the middle of him at (x, y), as high as s. mood: calm, yay, wow
  var dj = function (x, y, s, more, mood) {
    var a = P.grad(['#a9bfd6', '#7f99b8', '#5f7a9c']), eye = function (e) { return mood === 'yay' ? D.path('M' + (e - 0.900) + ' -1.600q.900 -1.300 1.800 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : D.circ(e, -1.800, mood === 'wow' ? 1.200 : 0.900, INK) + D.circ(e - 0.300, -2.100, 0.300, '#ffffff'); }, t = a.def;
    t += D.path('M-4 4.600q-3.400 -1 -4 .8 1.800 1.200 4.400 .6zM4 4.600q3.400 -1 4 .8 -1.800 1.200 -4.400 .6z', '#5f7a9c') + D.path('M0 -6q4.600 0 4.800 4.600 1.600 6 -.4 7.200 -4.400 1 -8.800 0 -2 -1.200 -.4 -7.200 .2 -4.600 4.800 -4.600z', a.url) + D.oval(0, 3.200, 2.900, 2.300, '#dbe7f2') + D.oval(-1.200, 0.400, 1.500, 1.100, '#eef4fa') + D.oval(1.200, 0.400, 1.500, 1.100, '#eef4fa') + D.oval(0, -0.500, 0.900, 0.600, INK) + eye(-2) + eye(2) + D.path('M-2 .3l-2.600 -.4M-2 .9l-2.500 .5M2 .3l2.600 -.4M2 .9l2.500 .5', 'none', 'stroke="' + INK + '" stroke-width=".22"') + (mood === 'wow' ? D.oval(0, 1.700, 0.700, 0.800, '#7a2440') : '');
    t += D.path('M-4.700 -2.400q-.3 -5 4.700 -5t4.700 5', 'none', 'stroke="#e4273f" stroke-width="1"') + D.rect(-6, -3.700, 2, 3.400, '#e4273f', 0.900) + D.rect(4, -3.700, 2, 3.400, '#e4273f', 0.900);
    return (more ? '<g ' + more + '>' : '') + P.at(x, y, s / 12, t) + (more ? '</g>' : '');
  };
  var sign = function (x, y, t, size, c) { var w = Math.max(size * 1.500, String(t).length * size * 0.660 + size * 0.600); return D.rect(x - w / 2, y - size * 0.780, w, size * 1.400, '#fffdf5', size * 0.350, 'stroke="' + (c || '#e4475b') + '" stroke-width=".7"') + K.txt(x, y + size * 0.270, t, size, INK); };
  // the wooden radio from the front
  var wood = function (x, y, w, h) { var a = P.grad(['#b9713f', '#9a5630', '#7d4224']), b = P.grad(['#d99557', '#b9713f']); return a.def + b.def + D.oval(50, y + h + 1.400, w * 0.520, 1.800, 'rgba(50,20,30,.3)') + D.rect(x + 5, y + h - 1, 8, 3, '#5a2f1a', 1) + D.rect(x + w - 13, y + h - 1, 8, 3, '#5a2f1a', 1) + D.rect(x, y, w, h, a.url, 6) + D.rect(x + 1.600, y + 1.600, w - 3.200, h - 3.200, b.url, 5) + D.rect(x + 3, y + 3, w - 6, h - 6, '#a9632f', 4, 'opacity=".55"') + D.rect(x + 5, y + 1.900, w - 10, 1.100, '#ffffff', 0.600, 'opacity=".3"'); };
  // the guests in the living room: one more for every round that is won
  var HOME = ['🐻', '🐮', '🐸', '🐷', '🐘'], home = function (X, y, mood) { var n = Math.min(5, 1 + (X.memo.wins || 0) + (X.won() && !X.demo ? 0 : 0)), s = '', i; for (i = 0; i < n; i++) { var x = 50 + (i - (n - 1) / 2) * 17; s += '<g ' + (mood === 'yay' ? 'class="k-bob" style="animation-duration:.5s;animation-delay:-' + i * 0.17 + 's"' : '') + '>' + D.pic(HOME[i], x, y, 11) + '</g>' + (mood === 'sleep' ? D.pic('💤', x + 6, y - 6, 5) : mood === 'yay' ? D.pic('🎵', x + 6, y - 6, 4.500, 'class="k-bob"') : ''); } return s; };

  K.look('hamsterfm', { world: 'none|none|0||pluck|2', host: '🐹', fx: 'toot',
    face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#ffd98a"/>' + D.circ(50, 52, 38, 'none', 'stroke="#ffffff" stroke-width="4" opacity=".7"') + ham(50, 88, 6.600, 0, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm') + D.path('M19 36q3 -31 31 -31t31 31', 'none', 'stroke="#e4475b" stroke-width="5"') + D.rect(11, 32, 12, 17, '#e4475b', 5) + D.rect(77, 32, 12, 17, '#e4475b', 5); },
    art: function (p) {
      var T = p.T, t = p.top, c = WALL[ROOM] || WALL.red, g = P.grad([c[2], c[0], c[1]]), fl = P.grad(['#8a4a34', '#6b3526']), s = g.def + fl.def + D.rect(0, 0, 100, T, g.url), i, j;
      for (i = 0; i < 9; i++) for (j = 0; j < 14; j++) s += D.path('M' + (i * 12.500 + (j % 2 ? 6 : 0)) + ' ' + (j * 11 + 4) + 'q2.200 -4 4.400 0 -2.200 4 -4.400 0z', '#ffffff', 'opacity=".10"');
      s += P.glow(88, 14, 30, '#ffe6a3', 0.700) + D.line(88, 0, 88, 5, '#6b3526', 0.800) + D.path('M80 14q2 -9 8 -9t8 9z', '#ffe6a3', 'stroke="#d99b4a" stroke-width=".6"');
      s += D.rect(6, 4, 17, 14, '#fff3d6', 1, 'stroke="#8a4a34" stroke-width="1.300"') + ham(14.500, 16.500, 0.950, 2, 'yay') + D.rect(30, 6, 11, 11, '#d9f0ff', 1, 'stroke="#8a4a34" stroke-width="1.200"') + D.pic('🐻', 35.500, 12, 8) + D.rect(48, 4, 20, 13, '#ffe0ea', 1, 'stroke="#8a4a34" stroke-width="1.300"') + ham(53.500, 15.500, 0.650, 0, 'calm', 0) + ham(60, 15.500, 0.650, 3, 'yay', 2) + ham(65.500, 15.500, 0.500, 5, 'calm', 3);
      return s + D.rect(0, t + 104, 100, T - t - 104, fl.url) + D.oval(50, t + 114, 48, 7, '#ffd98a', 'opacity=".5"') + D.oval(50, t + 114, 41, 5, '#e4475b', 'opacity=".35"');
    } });

  // ---- the band of seats inside the radio: twenty stations, two blocks of ten
  var X0 = 5, SW = 4.500, SY = 88, sx = function (k) { return X0 + (k + 0.500) * SW; };
  var CH = ['the Snoring Channel', 'Goats Sing Opera', 'the Burp News', 'Owl Whispers', 'Chickens Talk'], WHO = ['😴', '🐐', '🐸', '🦉', '🐔'], channel = function (v, r) { return v === r.t ? 0 : 1 + v % 4; };
  var band = function (r, o) {
    var s = D.rect(3, 66, 94, 40, '#fff1cf', 3, 'stroke="#6b3526" stroke-width="1.200"') + D.rect(X0, 67.500, SW * 10, 37, '#bfe6df', 1.500) + D.rect(X0 + SW * 10, 67.500, SW * 10, 37, '#ffd0c2', 1.500), i;
    for (i = 0; i < 20; i++) { var x = sx(i), five = i % 5 === 0; s += D.line(x, SY + 0.800, x, SY + (five ? 4.200 : 2.600), INK, five ? 0.600 : 0.350) + D.rect(x - SW * 0.430, SY - 0.700, SW * 0.860, 1.700, i < 10 ? '#3f9c94' : '#e4725b', 0.800); }
    return s + K.txt(sx(0) + 0.400, SY + 9.200, r.T, 4.600, INK) + K.txt(sx(10), SY + 9.200, r.T + 10, 4.600, INK);
  };
  var top = function (X, r, big, note) {   // the radio above the band: the number in the window and the loudspeaker
    var s = wood(1, 45, 98, 64), i; for (i = 0; i < 6; i++) s += D.rect(7, 49.500 + i * 2.300, 22, 1.200, '#5a2f1a', 0.600, 'opacity=".75"') + D.rect(71, 49.500 + i * 2.300, 22, 1.200, '#5a2f1a', 0.600, 'opacity=".75"');
    return s + D.rect(35, 48.500, 30, 14.500, '#2b1a2e', 2.500, 'stroke="#ffd98a" stroke-width=".8"') + K.txt(50, 60, big, 12.500, '#ffd45c') + (note || '');
  };
  // where the ten wait: on top of the radio, five and five
  var wait = function (i) { return [11.500 + (i % 10) * 8.300 + (i > 4 ? 2.300 : 0), 45.300]; }, SOUP = [82, 53.500], soup = function () { return D.pic('🍜', SOUP[0], SOUP[1] + 1.500, 14); };
  var bandRound = function (X, V, o) {
    var r = X.r, d = X.d, st = X.stage, end = null, t = 0, res = null, live = function () { return X.started() && !X.won() && !X.busy && !X.demo; };
    var paint = function () { V.set(o.paint({ end: end, t: t, res: res, home: function (y) { return home(X, y, X.won() && end != null && t >= 1 ? 'yay' : res && end != null && t >= 1 ? res.mood : ''); } })); };
    var play = function (ms, then) { X.busy = true; end = 1; t = 0; var hop = -1; tween(X, ms, function (k) { t = k; var h = Math.floor(k * 10.900); if (h !== hop && h < 10) { hop = h; sound('pop'); } paint(); }, function () { t = 1; X.busy = false; paint(); if (then) then(); }); };
    return { draw: paint, live: live, ended: function () { return end != null; }, back: function () { if (end != null) { end = null; t = 0; res = null; X.wave += 1; X.say(X.askFor()); } },
      miss: function () { res = o.miss(); X.say(res.say); play(o.ms || 1500, function () { fx.shake(st, 0.700); if (res.at) fx.boom(st, res.boom || 'smoke', res.at[0], res.at[1], { n: 18, colors: res.colors }); sound('toot'); }); X.later(6600, function () { end = null; t = 0; res = null; X.say(X.askFor()); }); },
      win: function () { play(o.ms || 1500, function () { sound('ding'); fx.boom(st, 'star', 50, 84, { n: 20 }); fx.punch(st, 50, 76, 1.050); }); } };
  };
  var moreText = function (r) { return r.n + ' and ten more is ' + (r.n + 10) + '. Look: the ' + r.n % 10 + ' stays!'; };

  var KIND = {
    more: {
      read: function (o, no) { if (!int(o.n, 11, 89)) no('needs `n` from 11 to 89'); return { n: o.n, T: o.n - o.n % 10, ans: o.n + 10, t: o.n + 9, fix: o.fix === true }; },
      data: function (r) { return { v: r.fix ? r.t : r.n }; }, action: 'Turn it on!',
      say: function () { return 'Pull the red needle along the seats.'; },
      ask: function (r) { return r.fix ? 'Bear wants 10 more than ' + r.n + '. He stopped at ' + r.t + '. Fix it!' : 'DJ Seal sits on ' + r.n + '. Go to the station that is 10 more!'; },
      win: moreText, why: function (r) { return 'You counted the seat of DJ Seal too. Start AFTER ' + r.n + '!'; },
      tell: function (r, d) { return d.v === r.t ? null : d.v < r.ans ? 'Ten hamsters need ten seats. Go farther!' : 'That is more than ten seats.'; },
      how: function (r) { return r.fix ? ['Ten hamsters need ten seats AFTER DJ Seal.', { at: 1, say: 'Count the seats, then pull the needle.' }] : ['Pull the needle. The window shows the station.', { at: 10, say: 'Ten hamsters need ten seats AFTER DJ Seal.' }]; },
      lesson: function (r) { return r.fix ? ['DJ Seal keeps his seat. Count the next one as 1.', { at: 1, say: 'The tenth seat is ' + r.ans + '. The ' + r.n % 10 + ' stays.' }] : ['DJ Seal keeps his seat. Count the next one as 1.', { at: 4, say: 'Every ten is the same long: one color block.' }, { at: 10, say: r.n + ' and one more ten is ' + r.ans + '. The ' + r.n % 10 + ' stays.' }]; },
      steps: function (r, slip) { return r.fix ? (slip ? [{ wait: 200 }] : [{ tap: 'go' }]) : many('go', slip ? 9 : 10); },
      check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.t; }, ready: function (r, d) { return r.fix || d.moved && d.v !== r.n; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, set = function (v) { v = Math.max(r.T, Math.min(r.T + 19, v)); B.back(); if (v === d.v) return; d.v = v; d.moved = true; sound('tick'); };
        var B = bandRound(X, V, {
          miss: function () { var k = d.v - r.n; return k > 0 && k < 10 ? { mood: 'sleep', at: [SOUP[0], SOUP[1]], boom: 'splash', colors: ['#ffb35c', '#fff0b8'], say: (10 - k === 1 ? 'Only 9 seats! The tenth hamster lands in the soup.' : 'Only ' + k + (k === 1 ? ' seat! ' : ' seats! ') + (10 - k) + ' hamsters land in the soup.') } : { mood: 'sleep', at: [sx(Math.max(0, d.v - r.T)), 80], say: k < 0 ? 'That way is less, not more. ' + d.v + ' plays ' + CH[channel(d.v, r)] + '.' : k - 10 + (k === 11 ? ' seat stays' : ' seats stay') + ' empty. Krrr! ' + d.v + ' plays ' + CH[channel(d.v, r)] + '.' }; },
          paint: function (E) {
            var s = top(X, r, d.v, soup()), at = r.n - r.T, cur = d.v - r.T, k = d.v - r.n, i, room = Math.max(0, Math.min(10, k)); s += band(r); 
            s += D.line(sx(cur), 63, sx(cur), SY + 12, '#e4273f', 1) + D.path('M' + f2(sx(cur) - 2.300) + ' 66.500h4.600l-2.300 3.400z', '#e4273f');
            s += dj(sx(at), SY - 4.600, 9.600, E.end ? '' : 'class="k-bob"', E.end && E.t >= 1 ? X.won() ? 'yay' : 'wow' : 'calm') + sign(sx(at), SY - 14.200, r.n, 4.600);
            if ((X.help || X.demo) && !E.end) for (i = 1; i <= 10; i++) if (at + i < 20) s += D.text(sx(at + i), SY - 2.600, i, 3.200, '#a03a2a', 'middle', '#ffffff');
            for (i = 0; i < 10; i++) { var u = E.end ? Math.max(0, Math.min(1, E.t * 11 - i)) : 0, a = wait(i), b = i < room ? [sx(at + 1 + i), SY - 0.700] : [SOUP[0] + (room === 9 ? 0 : ((i - room) % 3 - 1) * 5), SOUP[1] + 0.500 - Math.floor((i - room) / 3) * 4.500], sc = 0.800 + ((i < room ? 0.460 : 0.620) - 0.800) * u; s += ham(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 14, sc, i, X.won() && E.t >= 1 ? 'yay' : u >= 1 && i >= room ? 'wow' : 'calm', u ? null : i, !E.end && i % 3 === X.index % 3 ? 'class="k-bob"' : X.won() && E.t >= 1 ? 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.130 + 's"' : ''); if (u >= 1 && i < room && E.end) s += D.text(sx(at + 1 + i), SY - 7, i + 1, 3.100, '#a03a2a', 'middle', '#ffffff'); }
            if (E.end && E.t >= 1 && !X.won()) s += '<g class="k-pop">' + D.pic(WHO[channel(d.v, r)], 18, 56, 14) + '</g>'; if (!E.end) s += D.circ(sx(cur), SY + 12.600, 3.600, '#e4273f', 'stroke="#ffffff" stroke-width=".8"') + D.path('M' + f2(sx(cur) - 1) + ' ' + (SY + 11.400) + 'l-1.200 1.200 1.200 1.200M' + f2(sx(cur) + 1) + ' ' + (SY + 11.400) + 'l1.200 1.200 -1.200 1.200', 'none', 'stroke="#ffffff" stroke-width=".7"');
            return s + E.home(115.500);
          } });
        K.hot(X, 'go', 50, 92, 9.6, 9.6, 'One station up', function () { set(d.v + 1); }); K.hot(X, 'back', 10, 92, 9.6, 9.6, 'One station down', function () { set(d.v - 1); });
        K.touch(st, { x: 2, y: 64, w: 96, h: 43, z: 12, dir: 'h', on: B.live, value: function () { return B.ended() ? -1 : d.v; }, want: function (x) { return r.T + Math.max(0, Math.min(19, Math.floor((x - X0) / SW))); }, set: function (v) { set(v); X.draw(); st.changed(); } });
        if (r.fix) X.sk.after(80, function () { X.draw(); st.changed(); });
        return { draw: function () { [['go', Math.min(19, d.v + 1 - r.T), 96], ['back', Math.max(0, d.v - 1 - r.T), 74]].forEach(function (q) { var sp = st.sprites[q[0]]; if (sp && Math.abs(sp.x - sx(q[1])) > 0.100) sp.moveTo(sx(q[1]), q[2], { jump: true }); }); B.draw(); },
          point: function () { return B.ended() ? null : X.help && d.v !== r.ans ? [sx(r.ans - r.T) + 1, SY + 15] : X.teach >= 1 && !d.moved ? [sx(d.v - r.T) + 1, SY + 16] : null; }, miss: B.miss, win: B.win };
      }
    },
    line: {
      read: function (o, no) { if (!int(o.n, 11, 88) || o.n % 10 === 9) no('needs `n` from 11 to 88, not ending in 9'); return { n: o.n, T: o.n - o.n % 10, ans: o.n + 1, t: o.n, end: o.n + 10 }; },
      data: function (r) { return { v: r.T + (r.n % 10 > 5 ? 2 : 10) }; }, action: 'Turn it on!',
      say: function () { return 'Slide the bench with the ten hamsters.'; },
      ask: function (r) { return 'Ten more after DJ Seal! He sits on ' + r.n + '. Where does the bench go?'; },
      win: function (r) { return 'The first sits on ' + r.ans + ', the last on ' + r.end + '. Ten more than ' + r.n + '!'; }, why: function (r) { return 'The first hamster sits ON DJ Seal. His seat is ' + r.n + '. Start on the next one!'; },
      tell: function (r, d) { return d.v === r.t ? null : 'The first hamster sits right after DJ Seal.'; },
      how: function () { return ['Slide the bench. It is always ten seats long.', { at: 1, say: 'The first hamster sits right after DJ Seal.' }]; },
      lesson: function (r) { return ['DJ Seal is on ' + r.n + '. The next seat is ' + r.ans + '.', { at: 1, say: 'So the first hamster sits on ' + r.ans + '.' }, { at: 2, say: 'The last one sits on ' + r.end + '. That is ten more.' }]; },
      steps: function (r, slip) { var from = KIND.line.data(r).v, to = slip ? r.t : r.ans; return many(to > from ? 'go' : 'back', Math.abs(to - from)); },
      check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.t; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, off = 0, set = function (v) { v = Math.max(r.T, Math.min(r.T + 10, v)); B.back(); if (v === d.v) return; d.v = v; d.moved = true; sound('tick'); };
        var B = bandRound(X, V, { ms: 700,
          miss: function () { var over = r.n >= d.v && r.n <= d.v + 9; return { mood: 'sleep', at: [sx(r.n - r.T), 78], boom: over ? 'star' : 'smoke', say: over ? 'Squish! Somebody sits on DJ Seal. ' + (d.v + 9) + ' plays ' + CH[channel(d.v, r)] + '.' : (d.v - r.n - 1) + (d.v - r.n === 2 ? ' seat stays' : ' seats stay') + ' empty in between. Krrr!' }; },
          paint: function (E) {
            var s = top(X, r, d.moved || E.end ? d.v + 9 : '??'), at = r.n - r.T, p = d.v - r.T, i, over = p <= at && at <= p + 9, lift = E.end ? 1 - Math.min(1, E.t * 1.400) : 1, y = SY - 0.700 - lift * 9; s += band(r); if ((X.help || X.demo) && !E.end) { /* the first seat is named under the bench */ s += D.text(sx(at + 1) + 1.500, SY + 10.500, r.ans, 4, '#a03a2a', 'start', '#ffffff') + D.arrow(sx(at + 1) + 3, SY + 6.500, sx(at + 1), SY + 1.600, '#a03a2a', 0.600); }
            s += dj(sx(at), SY - 4.600 + (E.end && over ? 2.500 : 0), E.end && over && E.t >= 1 ? 7 : 9.600, '', E.end && over && E.t >= 1 ? 'wow' : X.won() ? 'yay' : 'calm');
            s += D.rect(sx(p) - SW / 2, y - 0.400, SW * 10, 2.200, '#8a4a34', 0.900, 'stroke="#ffd98a" stroke-width=".4"'); for (i = 0; i < 10; i++) s += ham(sx(p + i), y, 0.470, i, X.won() && E.t >= 1 ? 'yay' : E.end && E.t >= 1 && p + i === at ? 'wow' : 'calm', null, X.won() && E.t >= 1 ? 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.130 + 's"' : '');
            s += sign(sx(at), SY + 6.500, r.n, 4.600); if (E.end && E.t >= 1 && !X.won()) s += '<g class="k-pop">' + D.pic(WHO[channel(d.v, r)], 18, 56, 14) + '</g>'; if (!E.end) s += D.circ(sx(p) + SW * 4.500, y - 8.500, 3.600, '#e4273f', 'stroke="#ffffff" stroke-width=".8"') + D.path('M' + f2(sx(p) + SW * 4.500 - 1) + ' ' + f2(y - 9.700) + 'l-1.200 1.200 1.200 1.200M' + f2(sx(p) + SW * 4.500 + 1) + ' ' + f2(y - 9.700) + 'l1.200 1.200 -1.200 1.200', 'none', 'stroke="#ffffff" stroke-width=".7"');
            if (!E.end) [[79, -1], [91, 1]].forEach(function (q) { s += D.circ(q[0], 101, 3.700, '#e4273f', 'stroke="#ffffff" stroke-width=".8"') + D.path('M' + f2(q[0] - 0.900 * q[1]) + ' 99.300l' + 1.800 * q[1] + ' 1.700 ' + -1.800 * q[1] + ' 1.700', 'none', 'stroke="#ffffff" stroke-width="1"'); });
            for (i = 0; i < 3; i++) s += D.pic(i % 2 ? '🎶' : '🎵', 30 + i * 20, 39 - (i % 2) * 3, 6, 'class="k-bob" style="animation-delay:-' + i * 0.300 + 's"');
            return s + E.home(115.500);
          } });
        K.hot(X, 'go', 91, 101, 9.6, 9.6, 'Bench one seat up', function () { set(d.v + 1); }); K.hot(X, 'back', 79, 101, 9.6, 9.6, 'Bench one seat down', function () { set(d.v - 1); });
        // the bench is held where the finger took it
        K.touch(st, { x: 2, y: 64, w: 96, h: 43, z: 9, dir: 'h', on: B.live, start: function (q) { off = (q[0] - sx(d.v - r.T)) / SW; if (B.ended()) { B.back(); X.draw(); } }, relative: true, value: function () { return d.v; }, want: function (x) { return Math.max(r.T, Math.min(r.T + 10, r.T + Math.round((x - X0) / SW - 0.500 - off))); }, set: function (v) { set(v); X.draw(); st.changed(); } });
        return { draw: B.draw, point: function () { return B.ended() ? null : (X.help && d.v !== r.ans) || (X.teach >= 1 && !d.moved) ? [sx(d.v - r.T) + SW * 4.500 + 1, SY - 13] : null; }, miss: B.miss, win: B.win };
      }
    }
  };

  // ---- the other side of the radio: lamps and wheels
  var dig = function (v) { return [Math.floor(v / 10), v % 10]; };
  var bulb = function (x, y, r, on) { return (on ? D.circ(x, y, r * 1.500, '#ffe27a', 'opacity=".45"') : '') + D.circ(x, y, r, on ? '#ffd23f' : '#6b4a52') + (on ? D.circ(x - r * 0.300, y - r * 0.300, r * 0.350, '#ffffff', 'opacity=".9"') : ''); };
  // a glass tube with ten lights, x is its left side
  var tube = function (x, y, w, h, on, more) { var s = D.rect(x, y, w, h, on ? 'rgba(255,240,170,.55)' : 'rgba(255,255,255,.16)', w * 0.350, 'stroke="' + (on ? '#ffffff' : '#c9a08c') + '" stroke-width=".6"'), i; for (i = 0; i < 10; i++) s += bulb(x + w * (i % 2 ? 0.700 : 0.300), y + h * (0.120 + Math.floor(i / 2) * 0.190), w * 0.140, on); return '<g ' + (more || '') + '>' + s + '</g>'; };
  var lessBits = {
    read: function (o, no) { if (!int(o.n, 11, 99) || !(o.n % 10)) no('needs `n` from 11 to 99 with 1 to 9 ones'); return { n: o.n, ans: o.n - 10, t: o.n - 11, off: o.off === true }; },
    win: function (r) { return 'Ten less than ' + r.n + ' is ' + r.ans + '. The ' + r.n % 10 + ' stays!'; },
    why: function (r) { return 'You took a ten AND a one. That is 11 less. The ' + r.n % 10 + ' ones stay!'; }
  };
  var after = function (X, v) { var r = X.r, k = channel(v, r); return v === r.t ? v + ' is the Snoring Channel! Good night, everybody.' : v === r.n ? 'That is ' + v + ' again. We want less!' : v > r.n ? 'That is more, not less. ' + v + ' plays ' + CH[k] + '.' : v + ' plays ' + CH[k] + '. Not ten less!'; };
  KIND.less = Object.assign({}, lessBits, {
    data: function (r) { return { v: r.off ? 0 : r.n }; }, action: 'Turn it on!',
    say: function () { return 'Turn the wheels up or down, like the hamsters run.'; }, ask: function (r) { return r.off ? 'Oops, the radio fell down! It played ' + r.n + '. We want 10 less.' : 'It plays ' + r.n + '. Turn it to 10 less!'; },
    tell: function (r, d) { return d.v === r.t ? null : 'Ten is one step of the TENS wheel.'; },
    how: function () { return ['Two wheels: one for the tens, one for the ones.', { at: 1, say: 'Pull a wheel down, and its number gets smaller.' }]; },
    lesson: function (r) { return r.off ? ['It played ' + r.n + ': ' + dig(r.n)[0] + ' tens and ' + dig(r.n)[1] + (dig(r.n)[1] === 1 ? ' one.' : ' ones.'), { at: 1, say: 'Ten less is one ten less: ' + dig(r.ans)[0] + (dig(r.ans)[0] === 1 ? ' ten.' : ' tens.') }, { at: dig(r.ans)[0] + 1, say: 'The ones stay: ' + dig(r.n)[1] + '. We hear ' + r.ans + '!' }] : ['The tens wheel says ' + dig(r.n)[0] + '. That is ' + dig(r.n)[0] + ' full tubes.', { at: 1, say: 'Ten less: just one tube goes out.' }, { at: 1, say: 'The ones wheel has nothing to do. ' + r.ans + '!' }]; },
    steps: function (r, slip) { var g = dig(slip ? r.t : r.ans); return r.off ? many('tup', g[0]).concat(many('oup', g[1])) : slip ? [{ tap: 'tdown' }, { tap: 'odown' }] : [{ tap: 'tdown' }]; },
    check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.t; }, ready: function (r, d) { return d.moved; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, end = false, spin = [0, 0], turn = [0, 0], CX = [27, 73], CY = 80, R = 15.500, live = function () { return X.started() && !X.won() && !X.busy && !X.demo; }, back = function () { if (end) { end = false; X.wave += 1; X.say(X.askFor()); } };
      var go = function (k, by) { return function () { back(); var v = d.v + by * (k ? 1 : 10); if (v < 0 || v > 99) { sound('no'); return; } var carry = k === 1 && dig(v)[0] !== dig(d.v)[0]; d.v = v; d.moved = true; sound(k ? 'tick' : 'pop'); var a0 = spin.slice(); turn[k] += by; if (carry) turn[0] += by; tween(X, 240, function (q) { spin[k] = a0[k] + (turn[k] - a0[k]) * q; if (carry) spin[0] = a0[0] + (turn[0] - a0[0]) * q; paint(); }); fx.boom(st, 'dust', CX[k], CY + R - 2, { n: 6 }); }; };
      var wheel = function (k) {
        var x = CX[k], g = dig(d.v)[k], s = D.circ(x, CY, R + 1.200, '#5a2f1a') + D.circ(x, CY, R, '#fff1cf') + D.circ(x, CY, R - 2.200, '#ffdf9e'), i, a, sad = end && !X.won(); for (i = 0; i < 10; i++) { a = i * Math.PI / 5 + spin[k] * Math.PI / 5; s += D.line(x + Math.cos(a) * (R - 2.200), CY + Math.sin(a) * (R - 2.200), x + Math.cos(a) * R, CY + Math.sin(a) * R, '#b9713f', 1.200); }
        s += ham(x, CY + R - 2.200, k ? 0.850 : 1.200, k ? 2 : 0, X.won() ? 'yay' : sad ? 'sleep' : 'calm', null, sad ? '' : 'class="k-bob" style="animation-duration:' + (k ? 0.700 : 1) + 's"') + sign(x, CY - 6.500, g, 11, k ? '#3f9c94' : '#e4475b');
        [[1, -R - 0.500], [-1, R + 0.500]].forEach(function (q) { var y = CY + q[1]; s += D.circ(x + R * 0.980, y - q[0] * -5.200, 3.700, '#e4273f', 'stroke="#ffffff" stroke-width=".8"') + D.path('M' + f2(x + R * 0.980 - 1.700) + ' ' + f2(y + q[0] * 5.200 + q[0] * 0.900) + 'l1.700 ' + (-1.800 * q[0]) + ' 1.700 ' + 1.800 * q[0], 'none', 'stroke="#ffffff" stroke-width="1"'); });
        return s + P.plank(x, CY + R + 4, 20, 6, k ? 'ones' : 'tens', 4.200);
      };
      var paint = function () {
        var s = wood(1, 34, 98, 73), g = dig(d.v), was = dig(r.n), i, show = X.teach >= 1 || X.help || X.won() || end, x; s += D.rect(4, 37, 92, 21, '#2b1a2e', 3, 'stroke="#ffd98a" stroke-width=".8"');
        if (show) { for (i = 0; i < 9; i++) s += tube(6 + i * 7.100, 39, 6, 17, i < g[0], end && !X.won() && i === g[0] ? 'class="k-shake"' : ''); for (i = 0; i < 9; i++) s += bulb(74 + (i % 3) * 7.200, 42 + Math.floor(i / 3) * 5.600, 1.900, i < g[1]); if (X.help && !X.won() && !end) s += D.rect(6 + (was[0] - 1) * 7.100 - 0.600, 38.300, 7.200, 18.400, 'none', 2.600, 'stroke="#ff8a5c" stroke-width=".9" stroke-dasharray="1.800 1.400"'); }
        else s += D.rect(4.800, 37.800, 90.400, 19.400, '#c23a4d', 2.500) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (q) { return D.path('M' + (8 + q * 8.400) + ' 38v19', 'none', 'stroke="#8f2336" stroke-width="1.300" opacity=".6"'); }).join('') + dj(50, 48, 14, 'class="k-bob"');
        s += wheel(0) + wheel(1) + (end && !X.won() ? '' : sign(50, 80, 'was ' + r.n, 4.200)); if (end && !X.won()) s += '<g class="k-pop">' + D.pic(WHO[channel(d.v, r)], 50, 86, 17) + '</g>'; if (X.won()) s += D.pic('🎶', 50, 68, 10, 'class="k-bob"');
        V.set(s + home(X, 115.500, X.won() ? 'yay' : end ? 'sleep' : ''));
      };
      [['tup', 0, 1], ['tdown', 0, -1], ['oup', 1, 1], ['odown', 1, -1]].forEach(function (q) { K.hot(X, q[0], CX[q[1]] + R * 0.980, CY - q[2] * (R - 4.700), 9.6, 9.6, (q[1] ? 'Ones' : 'Tens') + ' wheel ' + (q[2] > 0 ? 'up' : 'down'), go(q[1], q[2]), 13); });
      CX.forEach(function (x, k) { K.touch(st, { x: x - R - 1, y: CY - R - 2, w: 2 * R + 2, h: 2 * R + 4, z: 11, dir: 'v', on: live, scrub: { y: k ? ['odown', 'oup'] : ['tdown', 'tup'] }, per: 7, tap: function (px, py) { return (k ? 'o' : 't') + (py < CY ? 'up' : 'down'); } }); });
      return { draw: paint, point: function () { return !end && X.help && d.v !== r.ans ? dig(d.v)[1] !== dig(r.ans)[1] ? [CX[1] + R + 1, CY + (dig(d.v)[1] < dig(r.ans)[1] ? -8 : 15)] : [CX[0] + R + 1, CY + (d.v < r.ans ? -8 : 15)] : null; },
        miss: function () { end = true; sound('toot'); fx.shake(st, 0.700); fx.boom(st, 'smoke', 50, 80, { n: 14 }); X.say(after(X, d.v)); X.later(5600, function () { end = false; X.say(X.askFor()); }); },
        win: function () { [0, 1, 2].forEach(function (i) { X.sk.after(80 + i * 260, function () { sound('pop'); fx.boom(st, 'star', 20 + i * 30, 48, { n: 10 }); }); }); } };
    }
  });
  KIND.lamps = Object.assign({}, lessBits, {
    data: function (r) { var g = dig(r.n), a = [], b = [], i; for (i = 0; i < 9; i++) { a.push(i < g[0] ? 1 : 0); b.push(i < g[1] ? 1 : 0); } return { a: a, b: b }; }, action: 'Turn it on!',
    say: function () { return 'Touch a light to put it out. Touch it again to light it.'; }, ask: function (r) { return 'You see ' + r.n + ' lights. Put out just 10!'; },
    tell: function (r, d) { return KIND.lamps.sum(d) === r.t ? null : 'One tube has ten lights in it.'; }, sum: function (d) { var c = function (l) { return l.reduce(function (s, v) { return s + v; }, 0); }; return c(d.a) * 10 + c(d.b); },
    how: function () { return ['A long tube has ten lights. A round one is just one.', { at: 1, say: 'Touch a tube, and all ten go out at once.' }]; },
    lesson: function (r) { return ['One tube is ten lights already.', { at: 1, say: 'So ten less is one tube less. The single lights stay on.' }, { at: 1, say: r.n + ' goes to ' + r.ans + '.' }]; },
    steps: function (r, slip) { return slip ? [{ tap: 'tube' }, { tap: 'one' }] : [{ tap: 'tube' }]; },
    check: function (r, d) { return KIND.lamps.sum(d) === r.ans; }, trap: function (r, d) { return KIND.lamps.sum(d) === r.t; }, ready: function (r, d) { return d.moved; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, end = false, sum = function () { return KIND.lamps.sum(d); }, TX = function (i) { return 5.500 + i * 9.950; }, live = function () { return X.started() && !X.won() && !X.busy && !X.demo; }, cur = -1, mode = 0;
      var flip = function (l, i, on) { if (end) { end = false; X.wave += 1; X.say(X.askFor()); } if (d[l][i] === on || !X.started() || X.won()) return; d[l][i] = on; d.moved = true; sound(on ? 'pop' : 'chop'); fx.boom(st, on ? 'spark' : 'smoke', TX(i) + 4.500, l === 'a' ? 56 : 92, { n: l === 'a' ? 12 : 5 }); };
      var last = function (l) { for (var i = 8; i >= 0; i--) if (d[l][i]) return i; return -1; };
      K.hot(X, 'tube', 50, 56, 9.6, 12, 'Put out one tube of ten', function () { var i = last('a'); if (i >= 0) flip('a', i, 0); else sound('no'); }); K.hot(X, 'one', 50, 92, 9.6, 9.6, 'Put out one single light', function () { var i = last('b'); if (i >= 0) flip('b', i, 0); else sound('no'); });
      var at = function (x, y) { var i = Math.floor((x - 5.500) / 9.950); if (i < 0 || i > 8) return null; return y > 39 && y < 75 ? i : y > 84 && y < 101 ? 100 + i : null; };
      K.touch(st, { x: 3, y: 38, w: 94, h: 64, z: 12, on: live, start: function (p) { var q = at(p[0], p[1]); cur = -1; mode = q == null ? 0 : (q < 100 ? d.a[q] : d.b[q - 100]) ? 0 : 1; }, value: function () { return cur; }, want: at, set: function (q) { cur = q; flip(q < 100 ? 'a' : 'b', q % 100, mode); X.draw(); st.changed(); } });
      var paint = function () {
        [['tube', 'a', 56], ['one', 'b', 92]].forEach(function (q) { var sp = st.sprites[q[0]], i = last(q[1]); if (sp && i >= 0 && Math.abs(sp.x - TX(i) - 4.500) > 0.100) sp.moveTo(TX(i) + 4.500, q[2], { jump: true }); });
        var s = wood(1, 34, 98, 73), i, done = end || X.won(), g = dig(r.n); s += D.rect(4, 37, 92, 39.500, '#2b1a2e', 3, 'stroke="#ffd98a" stroke-width=".8"') + D.rect(4, 83, 92, 19, '#2b1a2e', 3, 'stroke="#ffd98a" stroke-width=".8"');
        for (i = 0; i < 9; i++) { if (i < g[0] || d.a[i]) s += tube(TX(i) + 0.700, 40, 8.200, 33.500, d.a[i], X.help && !done && i === g[0] - 1 && d.a[i] ? 'class="k-glow"' : ''); if (i < g[1] || d.b[i]) s += bulb(TX(i) + 4.500, 92.500, 3.300, d.b[i]); }
        s += P.plank(22, 79.800, 34, 6, 'tubes of ten', 4) + P.plank(76, 79.800, 26, 6, 'ones', 4) + sign(50, 79.600, done ? sum() : 'was ' + r.n, done ? 6 : 3.800);
        if (end && !X.won()) s += '<g class="k-pop">' + D.pic(WHO[channel(sum(), r)], 50, 58, 22) + '</g>'; V.set(s + home(X, 115.500, X.won() ? 'yay' : end ? 'sleep' : ''));
      };
      return { draw: paint, point: function () { return !end && X.help && sum() !== r.ans && last('a') >= 0 && d.a.join() === KIND.lamps.data(r).a.join() ? [TX(last('a')) + 5, 62] : null; },
        miss: function () { end = true; sound('toot'); fx.shake(st, 0.700); X.say(after(X, sum())); X.later(5600, function () { end = false; X.say(X.askFor()); }); },
        win: function () { [0, 1, 2].forEach(function (i) { X.sk.after(80 + i * 260, function () { sound('pop'); fx.boom(st, 'star', 20 + i * 30, 56, { n: 10 }); }); }); } };
    }
  });

  S.shell.add('hamsterfm', function (spec) {
    ROOM = WALL[spec.room] ? spec.room : 'red'; var on = function (key) { return function (G) { var f = KIND[G.r.kind][key]; return typeof f === 'function' ? f(G.r) : f; }; };
    return K.build('hamsterfm', spec, {
      picks: ['🥜', '🌻', '🥕', '🍪', '🧀', '🍓'], pickKey: 'snacks', pickLabel: 'The hamsters want this snack', lines: ['Pick a snack for the hamsters!', 'The radio is asleep. Knock 3 times!'], intro: 'Pick a snack for the hamsters. Then wake up the radio!',
      host: '🐹', hostLabel: 'The hamster who runs the radio', emoji: '📻', done: 'What a show!', last: 'Last song. You can do it!', askSize: 4.300, cheerAt: [50, 30], height: 122,
      read: function (o, name) { var no = function (t) { fail('hamsterfm', name + ' ' + t); }, k = KIND[o.kind]; if (!k) no('needs `kind`: more, line, less or lamps'); var r = k.read(o, no); r.kind = o.kind; return r; },
      data: function (G) { return KIND[G.r.kind].data(G.r); }, like: function (r) { return r.kind + (r.off ? 'off' : ''); },
      say: on('say'), ask: on('ask'), action: on('action'), win: on('win'), why: on('why'), how: on('how'), lesson: on('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); },
      steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 23, 100, 99), up = 0;
        // the warm-up: the radio is off, because the hamster in it sleeps. Knock, knock, knock
        var toy = function () { var m = ['sleep', 'sleep', 'wow', 'yay'][up], s = '<svg viewBox="-36 -30 72 60" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.rect(-34, -22, 68, 48, '#7d4224', 8) + D.rect(-32, -20, 64, 44, '#b9713f', 7) + D.circ(-10, 2, 18.500, '#5a2f1a') + D.circ(-10, 2, 17, up > 1 ? '#fff1cf' : '#8d6b5c') + ham(-10, 17, 2.300, 0, m, null, up > 1 ? 'class="k-bob" style="animation-duration:.5s"' : ''), i; for (i = 0; i < 6; i++) s += D.rect(14, -14 + i * 3.400, 14, 1.800, '#5a2f1a', 0.900); s += D.circ(21, 15, 5, '#ffd98a', 'stroke="#5a2f1a" stroke-width="1"') + D.line(21, 15, 21 + [-3, 0, 3, 4][up], 12, '#5a2f1a', 1); s += up < 2 ? D.pic('💤', 6, -14, 9, 'class="k-bob"') : ''; if (up === 3) s += D.pic('🎵', 30, -26, 10, 'class="k-bob"') + D.pic('🎶', -28, -27, 10, 'class="k-bob"'); return s + D.pic(X.pick(), -10, 27, 10) + '</svg>'; };
        var rest = K.view(X, 12, 32, 76, 64, 5, true), shown = function () { rest.set(X.step() === 0 ? '<g transform="translate(50 64)">' + toy().replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' : ''); }; shown();
        X.play({ html: toy(), w: 72, h: 60, x: 50, y: 64, hand: [56, 78], label: 'The radio. Knock!', onTap: function (k, sp) { up = Math.min(3, k); sp.set({ html: toy(), w: 72, h: 60 }); fx.shake(X.stage, 0.500); fx.boom(X.stage, 'dust', 50, 90, { n: 10 }); } });
        var H = KIND[X.r.kind].scene(X, V), was = H.win, toySp = X.stage.sprites.play; H.picked = function () { shown(); if (toySp) toySp.set({ html: toy(), w: 72, h: 60 }); };
        H.win = function () { was(); if (X.index === X.total - 1 && !X.demo) X.sk.after(1900, function () { fx.finale(X, ['#ffd45c', '#e4475b', '#3f9c94', '#ffffff']); }); }; return H;
      }
    });
  });
})();
