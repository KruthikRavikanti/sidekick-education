/* Sidekick game shell: tastetest. Taste Test, a school kitchen where one spoon has to speak for the whole pot (grades 6 to 8). It sits on core.js, look.js, pieces.js.
     kind: 'table', rooms: [['Gym', 40, '🌮'], ...], seats: 10, start: [0, 0, 0, 0]    invite tasters until the table looks like the whole school    trap: everyone from the biggest room
     kind: 'stir', thing: 'pot'|'drum'|'line', A: 24, small: ['Spoon', 10, 1], big: ['Ladle', 24, 3], time: 4, what: ['carrots', 'peas']
                                                 mix it well, then take a sample before the time is up                              trap: the giant ladle and no stirring
     kind: 'scale', hit: 10, of: 40, all: 600, step: 10, soup: '#e4572e'    fill the big vat to the same share as the small glass    trap: 10 bowls
     kind: 'net', seq: [10, 13, 9, 11, 12, 12, 9, 11], of: 40, line: [0, 20, 5], max: 7   take samples, then stretch a net that catches the next 3   trap: a net for exactly 10
     kind: 'marked', put: 20, scoop: 30, hit: 6, thing: 'beans'    20 blue ones went in. 6 of 30 in the scoop are blue. Stretch the pot bar until the shares match: 100    trap: 30
   Round keys: the kind and its numbers; topic, teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), spices (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, RC = ['#e4572e', '#2a9d8f', '#f0a202', '#7a5cc0'], STEEL = ['#f7fafb', '#c8d3da', '#93a3ad'];
  var T = K.look('tastetest', { sound: 'wood|0', fx: 'splash', host: '🥄', sleek: { bg: ['#fff3dc', '#ffd9a6'], acc: '#e4572e', acc2: '#2a9d8f', light: true, pattern: 'none', crew: { style: 'scarf', gear: 'none', skin: '#e2ab82', top: '#ffffff' } }, art: function (p) {
    var t = p.top, s = '', i, j, y = t + 96, st = P.grad(STEEL), w = P.grad(['#fff6e4', '#ffe3b8']);
    s += w.def + st.def + D.rect(0, t + 24, 100, y - t - 24, w.url); for (j = 0; j < 9; j++) for (i = -1; i < 10; i++) s += D.rect(i * 11.4 + (j % 2) * 5.7, t + 24.6 + j * 8, 10.6, 7.2, '#ffffff', 1, 'opacity="' + (0.22 + p.rnd() * 0.4).toFixed(2) + '"');
    s += D.rect(0, 18, 100, 1.4, '#a9744a', 0.7);
    [[7, 0], [15, 1], [24, 2], [33, 0]].forEach(function (q) { var x = q[0], c = '#8a98a3'; s += D.line(x, 18.6, x, 21, c, 0.6) + D.line(x, 21, x, 31, c, 1.1); s += q[1] === 0 ? D.path('M' + (x - 3.6) + ' 31h7.200a3.600 3.600 0 0 1 -7.200 0z', c) : q[1] === 1 ? D.oval(x, 33.4, 2.3, 3.2, c) : D.path('M' + x + ' 30q-5 6 0 9q5 -3 0 -9M' + x + ' 30v9', 'none', 'stroke="' + c + '" stroke-width=".7"'); });
    return s + D.rect(0, y, 100, 3, st.url) + D.rect(0, y + 3, 100, p.T - y, '#d9a066') + D.rect(0, y + 3, 100, 2, 'rgba(90,45,10,.25)') + [0, 1, 2].map(function (k) { return D.rect(k * 34 + 1, y + 8, 31, p.T - y - 9, '#e8b985', 1.4, 'opacity=".55"'); }).join('');
  } });
  var f2 = function (v) { return Math.round(v * 100) / 100; }, num = function (v) { return typeof v === 'number' && isFinite(v); }, int = function (v) { return num(v) && v % 1 === 0; }, rng = function (g) { return function () { g = (g * 16807) % 2147483647; return g / 2147483647; }; };
  var HAIR = ['#2b1d16', '#6b3f1f', '#1d1a22', '#a5632a', '#3b2419'], SKIN = ['#8d5a3b', '#f0c3a0', '#c68a5e', '#5e3a26', '#e2ab82'];
  // a student: a head and a shirt in the color of the room, standing on y
  var kid = function (x, y, s, c, i, mood) { return P.at(x, y, s, '<path d="M-2.300 0q0 -3.200 2.300 -3.200t2.300 3.200z" fill="' + c + '"/>' + D.circ(0, -4.4, 1.75, SKIN[i % 5]) + '<path d="M-1.800 -4.600q-.1 -2 1.800 -2t1.800 2q-1.800 -1 -3.600 0z" fill="' + HAIR[(i * 3 + 1) % 5] + '"/>' + D.circ(-0.6, -4.2, 0.22, '#1d1a22') + D.circ(0.6, -4.2, 0.22, '#1d1a22') + '<path d="M-.6 -3.500q.6 ' + (mood === 'sad' ? '-.5' : '.5') + ' 1.200 0" fill="none" stroke="#1d1a22" stroke-width=".22" stroke-linecap="round"/>'); };
  // poke something with a face and it talks back. Only for fun: it never touches the answer
  var poke = function (X, x, y, w, h, lines) { var P0 = { on: false }, k = 0; K.touch(X.stage, { x: x, y: y, w: w, h: h, z: 7, on: function () { return X.started() && !X.won(); }, tap: function () { X.wave += 1; P0.on = true; X.say(lines[k % lines.length]); k += 1; sound('toot'); X.draw(); var mine = X.wave; X.sk.after(2400, function () { P0.on = false; if (X.won()) return; if (mine === X.wave) X.say(X.askFor()); X.draw(); }); } }); return P0; };
  var steam = function (x, y, n) { if (fx.calm) return ''; var s = '', i; for (i = 0; i < (n || 3); i++) s += '<path class="k-bob" style="animation-delay:-' + i * 0.7 + 's" d="M' + (x + (i - 1) * 6) + ' ' + y + 'q-2.400 -3 0 -5.600t0 -5.600" fill="none" stroke="#ffffff" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>'; return s; };
  var bowl = function (x, y, s, c, pic) { var g = P.grad(['#ffffff', '#dfe7ec']); return P.at(x, y, s, g.def + D.oval(0, 0.2, 5, 0.8, 'rgba(60,30,10,.2)') + '<path d="M-6 -4.600h12q-.6 4.600 -4 4.600h-4q-3.400 0 -4 -4.600z" fill="' + g.url + '"/>' + D.oval(0, -4.6, 6, 1.5, '#eef3f6') + (c ? D.oval(0, -4.6, 5.1, 1.1, c) : '') + (pic ? D.pic(pic, 0, -6, 4) : '')); };
  var ladle = function (x, y, s, c, wide) { return P.at(x, y, s, '<path d="M4 -15q2.600 -2 2.600 1l-2.600 13" fill="none" stroke="#7f8d97" stroke-width="1.500" stroke-linecap="round"/><path d="M-' + wide + ' -2h' + (wide + 4) + 'a' + (wide + 4) / 2 + ' ' + wide * 0.75 + ' 0 0 1 -' + (wide + 4) + ' 0z" fill="#aab7c0"/>' + D.oval((4 - wide) / 2, -2, (wide + 4) / 2, 0.9, c || '#dfe7ec')); };
  var big = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); }, label = function (x, y, t, size, c, an) { return K.txt(x, y, t, size || 3.5, c || T.soft, an); };

  // sixty pieces in a pot, a drum or a line. The first ones are the ones a spoon meets first. Every stir swaps pieces around
  var N = 60, SPOTS = { pot: [], drum: [], line: [] };
  (function () { var r = rng(41), i, a, q, ord = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9], l = []; for (i = 0; i < N; i++) SPOTS.pot.push([15.2 + ord[i % 10] * 5 + (r() - 0.5) * 1.6, 52 + Math.floor(i / 10) * 5.5 + (r() - 0.5) * 1.8]);
    for (i = 0; i < N; i++) { a = i * 2.39996; q = 21.5 * Math.sqrt((i + 0.5) / N); l.push([37 + q * Math.cos(a), 58 + q * Math.sin(a)]); } SPOTS.drum = l.sort(function (u, v) { return v[1] - u[1]; });
    for (i = 0; i < N; i++) { a = Math.floor(i / 12); q = i % 12; SPOTS.line.push([a % 2 ? 63 - q * 4.7 : 11.300 + q * 4.7, 86 - a * 10.2]); } })();
  function mixes(o) { // find a mixing that is honest: layered at first, close to the whole after 3 stirs, and right on it for the small sample at stir 3
    var g, best = null, na = o.A, t = na / N, share = function (l, n) { var c = 0, i; for (i = 0; i < n; i++) if (l[i] < na) c += 1; return c / n; };
    for (g = 3; g < 4000 && !best; g++) { var r = rng(g * 77 + na), l = [], all, m, k, i, j, x, ok = true; for (i = 0; i < N; i++) l.push(i); all = [l.slice()]; for (m = 1; m <= 6; m++) { for (k = 0; k < (m === 1 ? 18 : 44); k++) { i = Math.floor(r() * N); j = Math.floor(r() * N); x = l[i]; l[i] = l[j]; l[j] = x; } all.push(l.slice()); }
      [o.small[1], o.big[1]].forEach(function (n) { if (share(all[0], n) < t + 0.25 || share(all[1], n) < t + 0.15) ok = false; for (m = 3; m <= 6; m++) if (Math.abs(share(all[m], n) - t) > (n < 8 ? 0.13 : 0.101)) ok = false; }); if (share(all[2], o.small[1]) < t + 0.12 || Math.abs(share(all[3], o.small[1]) - t) > 0.051) ok = false; if (ok) best = all; }
    return best;
  }

  var KIND = {
    // ---------------------------------------------------------------- a small table that looks like the whole school
    table: {
      read: function (o, n) {
        var R = o.rooms, all, i; if (!Array.isArray(R) || R.length < 3 || R.length > 4 || !R.every(function (q) { return q[0] && int(q[1]) && q[2]; }) || !int(o.seats) || o.seats < 6 || o.seats > 20) fail('tastetest', n + ' needs `rooms` (3 or 4 of [name, students, dish]) and `seats` (6 to 20)');
        all = R.reduce(function (a, q) { return a + q[1]; }, 0); var want = R.map(function (q) { return nice(q[1] * o.seats / all); }), st = o.start || R.map(function () { return 0; }); if (!want.every(int) || st.length !== R.length) fail('tastetest', n + ': `seats` must split evenly over the rooms');
        for (i = 1; i < R.length; i++) if (R[i][1] > R[0][1]) fail('tastetest', n + ': put the biggest room first'); return { rooms: R, ask: o.seats, all: all, want: want, start: st };
      },
      data: function (r) { return { n: r.start.slice(), hist: [] }; },
      say: function () { return 'Tap a room to invite a taster. Make the table look like the whole school.'; }, action: 'Take the vote',
      ask: function (r, o) { return o.ask || 'Pick ' + r.ask + ' tasters who can speak for all ' + r.all + ' students.'; },
      check: function (r, d) { return d.n.every(function (v, i) { return v === r.want[i]; }); }, trap: function (r, d) { return d.n[0] === r.ask; }, ready: function (r, d) { return d.n.reduce(function (a, b) { return a + b; }, 0) === r.ask; },
      win: function (r) { return 'Every room has its fair share, so ' + r.ask + ' students can speak for ' + r.all + '.'; },
      why: function (r) { return 'All ' + r.ask + ' are from the ' + r.rooms[0][0] + '. A big group from one room cannot speak for the school.'; },
      steps: function (r, slip) { var out = [], i, sum = 0, first = r.start[0]; r.start.forEach(function (v) { sum += v; }); if (slip) { if (r.ask > sum) out.push({ tap: 'room0', times: r.ask - sum }); else out = [{ tap: 'back' }, { tap: 'room0' }]; return out; } if (first > r.want[0]) out.push({ tap: 'back', times: first - r.want[0] }); for (i = 0; i < r.want.length; i++) if (r.want[i] > r.start[i]) out.push({ tap: 'room' + i, times: r.want[i] - r.start[i] }); return out; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, n = r.rooms.length, face = [5, 6, 8, 4, 3, 2, 1].filter(function (f) { return r.rooms.every(function (q) { return q[1] % f === 0; }); })[0], w = 94 / n - 1.6, rx = function (i) { return 3 + i * (94 / n) + 0.8; }, last = -1, moan = false, bar = 92 / r.ask, sum = function () { return d.n.reduce(function (a, b) { return a + b; }, 0); }, seat = function (i, k) { var s = 0, j; for (j = 0; j < i; j++) s += d.n[j]; return 4 + (s + k + 0.5) * bar; };
        r.rooms.forEach(function (q, i) { K.hot(X, 'room' + i, rx(i) + w / 2, 42.4, w, 31, 'Invite a taster from the ' + q[0], function () { if (sum() >= r.ask) { sound('no'); X.say('The table is full. Send somebody back first.'); return; } d.n[i] += 1; d.hist.push(i); d.moved = true; moan = false; last = i; sound('pop'); fx.fly(st, '', [rx(i) + w / 2, 48], [seat(i, d.n[i] - 1), 69], { html: '<svg viewBox="-4 -8 8 8.500" style="width:100%">' + kid(0, 0, 1, RC[i], d.n[i]) + '</svg>', size: 8, ms: 300, high: 7 }); }); });
        X.key('back', '↩ Send one back', 50, 46, false, 'Send the last taster back', function () { var i = d.hist.length ? d.hist.pop() : d.n.indexOf(Math.max.apply(null, d.n)); if (d.n[i] <= 0) { sound('no'); return; } d.n[i] -= 1; d.moved = true; moan = false; last = -1; sound('tick'); }, 4, 107.4);
        // a tap on a taster at the table sends exactly that one home
        K.touch(st, { x: 3, y: 61, w: 94, h: 12, z: 11, on: function () { return X.started() && !X.won() && sum() > 0; }, tap: function (x) { var k = Math.floor((x - 4) / bar), i, s = 0; for (i = 0; i < n; i++) { if (k >= s && k < s + d.n[i]) { var j = d.hist.lastIndexOf(i); if (j >= 0) d.hist.splice(j, 1); d.hist.push(i); return 'back'; } s += d.n[i]; } return null; } });
        return {
          draw: function () {
            var s = '', i, k, a = 4, b = 4, show = X.teach >= 1 || X.help || X.won(), full = sum() === r.ask, wd = P.grad(['#d99a5b', '#a9693a']);
            r.rooms.forEach(function (q, i) {
              var x = rx(i), c = RC[i], heads = Math.round(q[1] / face), cols = Math.max(3, Math.min(5, Math.floor(w / 4.6))), sad = moan && d.n[i] < r.want[i], y0 = 41;
              s += D.rect(x, 27, w, 31, '#ffffff', 2, 'stroke="' + c + '" stroke-width=".6"') + D.path('M' + x + ' 34.500v-5.500q0 -2 2 -2h' + (w - 4) + 'q2 0 2 2v5.500z', c) + K.txt(x + w / 2, 32.4, q[0], 3.7, '#ffffff') + D.pic(q[2], x + w - 3.4, 54.6, 5) + K.txt(x + 1.8, 55.6, q[1] + (n < 4 ? ' students' : ''), n < 4 ? 3.1 : 3.6, P.dark(c, 0.35), 'start');
              for (k = 0; k < heads; k++) s += kid(x + (k % cols + 0.5) * w / cols, y0 + Math.floor(k / cols) * 5.4 - (heads > cols * 2 ? 0.6 : 0), heads > cols * 2 ? 0.62 : 0.78, c, k + i * 3, sad ? 'sad' : '');
            });
            s += wd.def + label(4, 62.4, 'Your table: ' + sum() + ' of ' + r.ask, 3.5, T.ink, 'start') + kid(68.6, 62.6, 0.62, '#8a98a3', 1) + label(71, 62.4, '= ' + face + ' students', 3.3, T.ink, 'start') + D.rect(2.6, 70, 94.800, 5, wd.url, 1.4) + D.rect(4, 74.6, 2, 2.6, '#8a5530') + D.rect(94, 74.6, 2, 2.6, '#8a5530');
            for (i = 0, k = 0; i < r.ask; i++) s += D.circ(4 + (i + 0.5) * bar, 72.4, Math.min(1.5, bar * 0.32), '#ffffff', 'opacity=".8"');
            r.rooms.forEach(function (q, i) { for (k = 0; k < d.n[i]; k++) s += '<g' + (i === last && k === d.n[i] - 1 && !fx.calm ? ' class="k-pop" style="animation-delay:.26s"' : '') + '>' + kid(seat(i, k), 70.4, Math.min(1.05, bar / 4.9), RC[i], k + i * 4) + '</g>'; }); last = -1;
            // two bars of the same length: the table above, the whole school below. A fair table lines up
            s += label(4, 80.4, 'Table', 3.3, T.ink, 'start') + label(4, 95.6, 'Whole school', 3.3, T.ink, 'start') + D.rect(4, 81.6, 92, 4.6, 'rgba(255,255,255,.8)', 0.8, 'stroke="#c9a27c" stroke-width=".3"');
            r.rooms.forEach(function (q, i) { var wa = d.n[i] * bar, wb = 92 * q[1] / r.all; if (wa) s += D.rect(a, 81.6, wa, 4.6, RC[i], 0.6) + (wa > 5 ? K.txt(a + wa / 2, 85.1, d.n[i], 3.3, '#ffffff') : ''); s += D.rect(b, 87.6, wb, 4.6, RC[i], 0.6, 'stroke="#ffffff" stroke-width=".4"') + K.txt(b + wb / 2, 91.1, q[1], 3.3, '#ffffff'); a += wa; b += wb; if (show && i < n - 1) s += D.line(b, 80.8, b, 93, T.ink, 0.45, 'stroke-dasharray="1.200 1"'); });
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < n; i++) if (d.n[i] > r.want[i]) return [56, 113]; for (i = 0; i < n; i++) if (d.n[i] < r.want[i]) return [rx(i) + w / 2 + 3, 52]; return null; },
          miss: function () { moan = true; var i, low = 0; for (i = 1; i < n; i++) if (d.n[i] / r.want[i] < d.n[low] / r.want[low]) low = i; X.say(d.n[low] === 0 ? 'Nobody asked the ' + r.rooms[low][0] + '! They wanted something else.' : 'The ' + r.rooms[low][0] + ' is too quiet at this table. Match the bars.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'confetti', 50, 74, { n: 50, colors: RC }); r.rooms.forEach(function (q, i) { X.sk.after(120 + i * 160, function () { fx.fly(st, q[2], [seat(i, 0), 72], [rx(i) + w / 2, 44], { size: 9, ms: 520 }); }); }); X.say('Lunch is sorted. Every room feels heard.'); }
        };
      }
    },
    // ---------------------------------------------------------------- mix first, then sample
    stir: {
      read: function (o, n) { var q = function (l) { return Array.isArray(l) && l[0] && int(l[1]) && l[1] >= 5 && l[1] <= 30 && int(l[2]); }; if (!SPOTS[o.thing] || !int(o.A) || o.A < 18 || o.A > 42 || !q(o.small) || !q(o.big) || !int(o.time) || !Array.isArray(o.what)) fail('tastetest', n + ' needs `thing`, `A` (18 to 42 of 60), `small`, `big`, `time` and `what`'); if (o.small[2] + 3 > o.time) fail('tastetest', n + ': there must be time for 3 stirs and the small sample'); var all = mixes(o); if (!all) fail('tastetest', n + ': no fair mixing found for these numbers'); return { thing: o.thing, A: o.A, small: o.small, big: o.big, time: o.time, what: o.what, verb: { pot: 'Stir', drum: 'Spin', line: 'Shuffle' }[o.thing], all: all, col: o.col || ['#f08a24', '#5fae4b'] }; },
      data: function () { return { m: 0, size: '' }; },
      say: function (r) { return r.thing === 'pot' ? 'Swipe the pot to stir. Then dip a spoon.' : r.thing === 'drum' ? 'Swipe the drum to spin it. Then open the hatch.' : 'Swipe the line to shuffle it. Then take the first ones.'; }, action: 'Serve the result',
      ask: function (r, o) { return o.ask || 'Get a sample you can trust. You have ' + r.time + ' minutes.'; },
      check: function (r, d) { return d.m >= 3 && !!d.size; }, trap: function (r, d) { return d.m === 0 && d.size === 'big'; }, ready: function (r, d) { return !!d.size; },
      win: function (r) { return 'After mixing, everybody had the same chance to be picked. So the sample looks like the whole.'; },
      why: function (r) { return 'It is big, but it is all from one spot. Mix first, so every piece has the same chance.'; },
      steps: function (r, slip) { return slip ? [{ tap: 'big' }] : [{ tap: 'mix', times: 3 }, { tap: 'small' }]; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, was = -1, pos = SPOTS[r.thing], reveal = false, n = function () { return d.size ? r[d.size][1] : 0; }, left = function () { return r.time - d.m - (d.size ? r[d.size][2] : 0); }, unit = o.each || 1;
        var mixIt = function () { if (d.size) d.size = ''; if (left() < 1 || d.m >= 6) { sound('no'); X.say('No time left for that. Tap ↩ to start over.'); return; } d.m += 1; d.moved = true; reveal = false; was = d.m - 1; sound('chop'); if (r.thing === 'pot') fx.boom(st, 'splash', 37, 50, { n: 10, colors: ['#ffd9a6', '#ffffff'], size: 0.7 }); };
        var take = function (k) { return function () { if (d.size === k) return; d.size = ''; if (left() < r[k][2]) { sound('no'); X.say(r[k][0] + ' takes ' + r[k][2] + ' minutes. You have ' + left() + '.'); return; } d.size = k; d.moved = true; reveal = false; sound('pop'); fx.boom(st, 'ring', pos[0][0], pos[0][1], { colors: ['#ffffff'] }); }; };
        var mins = function (v) { return '<br><small style="font-weight:500">' + v + ' min</small>'; };
        X.key('mix', r.verb + mins(1), 14.6, 22, true, r.verb, mixIt, 4, 107.4); X.key('small', r.small[0] + mins(r.small[2]), 40, 25, false, 'Small sample', take('small'), 3.4, 107.4); X.key('big', r.big[0] + mins(r.big[2]), 67.4, 26, false, 'Big sample', take('big'), 3.4, 107.4); X.key('reset', '↩', 89.6, 14, false, 'Start over', function () { d.m = 0; d.size = ''; d.moved = false; reveal = false; sound('tick'); }, 5, 107.4);
        K.touch(st, { x: 4, y: 34, w: 64, h: 60, z: 8, on: function () { return X.started() && !X.won(); }, scrub: { x: ['mix', 'mix'] }, per: 24, tap: function (x, y) { return (r.thing === 'drum' ? Math.pow(x - 37, 2) + Math.pow(y - 58, 2) < 700 || (Math.abs(x - 65) < 5 && Math.abs(y - 58) < 6) : y > (r.thing === 'pot' ? 38 : 36) && y < 94 && x > 6 && x < 68) ? 'mix' : null; } });
        var item = function (i, p, a) { var A = i < r.A, c = r.col[A ? 0 : 1]; if (r.thing === 'line') return kid(p[0], p[1], 0.92, c, i); if (r.thing === 'drum') return D.circ(p[0], p[1], 2.35, c, 'stroke="#ffffff" stroke-width=".35"') + (A ? D.pic('📣', p[0], p[1], 2.9) : D.circ(p[0] - 0.7, p[1] - 0.7, 0.6, '#ffffff', 'opacity=".6"')); return A ? D.circ(p[0], p[1], 2.5, c, 'stroke="' + P.dark(c, 0.15) + '" stroke-width=".3"') + D.circ(p[0], p[1], 1.2, P.light(c, 0.35)) : D.circ(p[0], p[1], 2.1, c, 'stroke="' + P.dark(c, 0.2) + '" stroke-width=".3"') + D.circ(p[0] - 0.6, p[1] - 0.6, 0.6, P.light(c, 0.5)); };
        return {
          draw: function () {
            var s = '', l = r.all[d.m], i, got = n(), a = 0, tA = r.A / N, open = X.won() || reveal || X.help || X.teach >= 2, moving = was >= 0 && !fx.calm ? r.all[was] : null, back = {};
            for (i = 0; i < r.time; i++) s += D.circ(8 + i * 6.6, 30.6, 2.6, i < left() ? T.acc2 : 'rgba(20,24,31,.1)') + (i < left() ? D.line(8 + i * 6.6, 30.6, 8 + i * 6.6, 28.8, '#ffffff', 0.5) + D.line(8 + i * 6.6, 30.6, 9.4 + i * 6.6, 30.6, '#ffffff', 0.5) : ''); s += label(8 + r.time * 6.6, 31.8, left() + ' min left', 3.4, T.ink, 'start');
            if (r.thing === 'pot') { var g = P.grad(STEEL, 'flat'); s += g.def + D.rect(3.4, 53, 6, 4, g.url, 1.6) + D.rect(64.6, 53, 6, 4, g.url, 1.6) + '<path d="M9 42h56v38q0 10 -10 10h-36q-10 0 -10 -10z" fill="rgba(255,255,255,.55)" stroke="#93a3ad" stroke-width="1.200"/><path d="M10 48h54v32q0 9 -9 9h-36q-9 0 -9 -9z" fill="#ffc46b" opacity=".65"/>' + D.rect(7.6, 40.4, 58.8, 3, g.url, 1.4) + steam(37, 47, 3); }
            else if (r.thing === 'drum') s += D.rect(34, 82, 6, 10, '#8a98a3', 1) + D.rect(18, 90, 38, 3.4, '#8a98a3', 1.4) + D.circ(37, 58, 24.6, 'rgba(255,255,255,.6)', 'stroke="#8a98a3" stroke-width="1.400"') + D.path('M20 42q6 -8 16 -9', 'none', 'stroke="#ffffff" stroke-width="1.600" opacity=".9"') + D.circ(66, 58, 2, '#e4572e') + D.line(61.6, 58, 66, 58, '#8a98a3', 1.6);
            else s += D.rect(5, 36, 62, 58, 'rgba(255,255,255,.45)', 2) + [0, 1, 2, 3].map(function (k) { return D.path(k % 2 ? 'M8.500 ' + (82 - k * 10.2) + 'v-6' : 'M65.800 ' + (82 - k * 10.2) + 'v-6', 'none', 'stroke="#c9a27c" stroke-width=".6" stroke-dasharray="1 1"'); }).join('') + D.arrow(10.5, 91.4, 6, 91.4, T.acc, 0.7) + label(12, 92.6, 'front of the line', 3, T.soft, 'start');
            if (moving) moving.forEach(function (id, p) { back[id] = pos[p]; });
            for (i = N - 1; i >= 0; i--) { var id = l[i], q = pos[i], hot = i < got; if (hot && id < r.A) a += 1; s += '<g>' + (moving && back[id] !== q ? '<animateTransform attributeName="transform" type="translate" from="' + f2(back[id][0] - q[0]) + ' ' + f2(back[id][1] - q[1]) + '" to="0 0" dur=".45s" calcMode="spline" keyTimes="0;1" keySplines=".3 .1 .3 1"/>' : '') + (hot ? D.circ(q[0], r.thing === 'line' ? q[1] - 3 : q[1], r.thing === 'line' ? 3.7 : 3.1, '#ffffff', 'stroke="' + T.acc + '" stroke-width=".7"') : '') + item(id, q) + '</g>'; }
            was = -1; if (r.thing === 'pot' && got) s += ladle(d.size === 'big' ? 47 : 42, 51.6, 0.8, '#ffc46b', d.size === 'big' ? 20 : 7);
            if (r.thing === 'drum') s += D.path('M30 82a24.600 24.600 0 0 0 14 0', 'none', 'stroke="' + (got ? T.acc : '#8a98a3') + '" stroke-width="' + (got ? 2.4 : 1.8) + '"') + label(47, 87.4, 'hatch', 3.1, T.soft, 'start');
            // the sample beside the whole
            s += D.rect(71, 27, 26, 68, '#ffffff', 2.4, 'stroke="' + T.line + '" stroke-width=".3"');
            [[72.7, got ? a / got : 0, got, 'Sample', a * unit, (got - a) * unit], [86.2, tA, open, 'Whole', r.A * unit, (N - r.A) * unit]].forEach(function (b, k) { var h = 48, y = 36; s += K.txt(b[0] + 4.6, 32.6, b[3], 3.1, T.ink) + D.rect(b[0], y, 9.2, h, '#f3ece0', 1.2); if (b[2]) s += D.rect(b[0], y, 9.2, h * b[1], r.col[0], 1.2) + D.rect(b[0], y + h * b[1], 9.2, h * (1 - b[1]), r.col[1], 1.2) + (b[1] > 0.08 ? K.txt(b[0] + 4.6, y + h * b[1] / 2 + 1.2, b[4], 3.6, '#ffffff') : '') + (b[1] < 0.93 ? K.txt(b[0] + 4.6, y + h * (1 + b[1]) / 2 + 1.2, b[5], 3.6, '#ffffff') : ''); else s += K.txt(b[0] + 4.6, y + h / 2 + 2, '?', 7, T.soft); });
            s += D.circ(74, 88, 1.2, r.col[0]) + label(76, 89.2, r.what[0], 3, T.ink, 'start') + D.circ(74, 92, 1.2, r.col[1]) + label(76, 93.200, r.what[1], 3, T.ink, 'start'); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.m < 3 ? (left() < 1 || d.size ? [92, 113] : [18, 113]) : !d.size ? [44, 113] : null; },
          miss: function () { reveal = true; X.say(d.m === 0 ? (r.thing === 'pot' ? 'That spoon only met the top of the pot!' : 'You only heard from the ones at the front!') : 'Better, but still lumpy. ' + r.verb + ' it 3 times.'); fx.shake(st, 0.8); },
          win: function () { fx.boom(st, 'spark', 78, 58, { n: 30, colors: r.col.concat('#ffffff') }); fx.punch(st, 82, 60, 1.08); X.say('Look at the bars. A small sample, a true story.'); }
        };
      }
    },
    // ---------------------------------------------------------------- the same share of a bigger pot
    scale: {
      read: function (o, n) { var ans = nice(o.hit * o.all / o.of), snap = o.snap || nice(o.all / 20); if (!int(o.hit) || !int(o.of) || !int(o.all) || !int(o.step) || o.hit >= o.of || o.all <= o.of || ans % snap || o.hit % o.step || snap % o.step || !int(ans)) fail('tastetest', n + ' needs `hit` of `of`, `all` and `step`; the answer ' + ans + ' must sit on steps of ' + snap + ', and ' + o.hit + ' on steps of `step`'); var g = o.of, h = o.hit, q; while (h) { q = g % h; g = h; h = q; } return { hit: o.hit, of: o.of, all: o.all, step: o.step, snap: snap, ans: ans, k: o.of / g, soup: o.soup || '#e4572e' }; },
      data: function () { return { n: 0 }; },
      say: function () { return 'Drag the soup up in the big vat. Both should be equally full.'; }, action: 'Ring the bell',
      ask: function (r, o) { return o.ask || r.hit + ' of ' + r.of + ' students asked want soup. Cook for all ' + big(r.all) + '.'; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.hit; },
      win: function (r) { return r.hit + ' of ' + r.of + ' is the same share as ' + big(r.ans) + ' of ' + big(r.all) + '.'; },
      why: function (r) { return r.hit + ' is only what the sample said. Fill the vat to the same share of all ' + big(r.all) + '.'; },
      steps: function (r, slip) { var v = slip ? r.hit : r.ans, b = Math.floor(v / r.snap), out = []; if (b) out.push({ tap: 'moreBig', times: b }); if (v - b * r.snap) out.push({ tap: 'more', times: Math.round((v - b * r.snap) / r.step) }); return out; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, G = { x: 8, y: 64, w: 17, h: 26 }, W = { x: 42, y: 36, w: 42, h: 54 }, sign = K.readout(X, 15.6, 40, 25, 13), hungry = 0, flood = false;
        var move = function (dv) { return function () { var v = nice(d.n + dv); if (v < 0 || v > r.all) { sound('no'); return; } d.n = v; d.moved = v > 0; hungry = 0; flood = false; sound(Math.abs(dv) > r.step ? 'pop' : 'tick'); }; };
        X.key('lessBig', '− ' + r.snap, 14, 21, false, r.snap + ' bowls less', move(-r.snap), 4.2, 107.4); X.key('less', '− ' + r.step, 38, 21, false, r.step + ' bowls less', move(-r.step), 4.2, 107.4); X.key('more', '+ ' + r.step, 62, 21, false, r.step + ' bowls more', move(r.step), 4.2, 107.4); X.key('moreBig', '+ ' + r.snap, 86, 21, false, r.snap + ' bowls more', move(r.snap), 4.2, 107.4);
        K.touch(st, { x: 39, y: 32, w: 52, h: 63, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, at: function () { return [W.x + W.w, W.y + W.h * (1 - d.n / r.all)]; }, value: function () { return d.n; }, want: function (x, y) { return Math.max(0, Math.min(r.all, Math.round((W.y + W.h - y) / W.h * r.all / r.snap) * r.snap)); }, set: function (v) { d.n = v; d.moved = v > 0; hungry = 0; flood = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, show = X.teach >= 1 || X.help || X.won(), f = r.hit / r.of, v = d.n / r.all, g = P.grad([P.light(r.soup, 0.25), P.dark(r.soup, 0.12)]), m = P.grad(STEEL, 'flat'), parts = r.k <= 12 ? r.k : 10, yy = function (B, k) { return B.y + B.h * (1 - k); };
            s += g.def + m.def;
            // straight lines from the small glass to the big vat: the same share is always on one line
            if (show) { for (i = 0; i <= parts; i++) s += D.line(G.x + G.w, yy(G, i / parts), W.x, yy(W, i / parts), T.ink, 0.25, 'opacity=".28"'); if (X.teach >= 2 || X.won()) s += D.line(G.x + G.w, yy(G, f), W.x + W.w, yy(W, f), T.acc2, 0.7, 'stroke-dasharray="2 1.400"').replace('x2="' + (W.x + W.w), 'x2="' + W.x) + D.line(W.x, yy(W, f), W.x + W.w, yy(W, f), T.acc2, 0.7, 'stroke-dasharray="2 1.400"'); }
            [[G, f, r.of, r.hit], [W, v, r.all, d.n]].forEach(function (q, k) {
              var B = q[0], y = yy(B, q[1]); s += D.oval(B.x + B.w / 2, B.y + B.h + 0.6, B.w * 0.6, 1.4, 'rgba(60,30,10,.22)') + D.rect(B.x, B.y - 2, B.w, B.h + 2, 'rgba(255,255,255,.66)', 1.8, 'stroke="#93a3ad" stroke-width=".9"') + (q[1] > 0 ? D.path('M' + (B.x + 0.6) + ' ' + f2(y) + 'H' + (B.x + B.w - 0.6) + 'V' + (B.y + B.h - 1.8) + 'q0 1.400 -1.400 1.400H' + (B.x + 2) + 'q-1.400 0 -1.400 -1.400z', g.url) + D.oval(B.x + B.w / 2, y, B.w / 2 - 0.6, k ? 1.5 : 0.8, P.light(r.soup, 0.4)) : '');
              for (i = 1; i < (show ? parts : 10); i++) if (show || k) s += D.line(B.x, yy(B, i / (show ? parts : 10)), B.x + (show ? B.w : 3), yy(B, i / (show ? parts : 10)), show && i / parts < q[1] ? '#ffffff' : '#93a3ad', show ? 0.5 : 0.6, show ? 'opacity=".85"' : '');
              s += D.rect(B.x + 1.6, B.y + 2, k ? 2 : 1.2, B.h - 6, '#ffffff', 0.8, 'opacity=".5"');
            });
            s += D.rect(W.x - 3, W.y - 4, W.w + 6, 3, m.url, 1.4) + (v > 0 ? steam(W.x + W.w / 2, W.y - 6 + (flood ? -2 : 0), 3) : '') + K.txt(W.x - 1.4, yy(W, 0) + 1, 0, 3.4, T.soft, 'end') + K.txt(W.x - 1.4, yy(W, 0.5) + 1.2, big(r.all / 2), 3.4, T.soft, 'end') + K.txt(W.x - 1.4, yy(W, 1) + 3, big(r.all), 3.4, T.soft, 'end');
            s += K.txt(G.x + G.w / 2, 59.4, r.hit + ' of ' + r.of, 4, T.ink) + label(G.x + G.w / 2, 95.6, 'the sample', 3.3, T.ink) + (hungry ? '' : label(W.x + W.w / 2, 95.6, 'the whole school', 3.3, T.ink));
            if (flood) s += D.path('M' + (W.x - 3) + ' ' + (W.y - 2) + 'q4 14 1 26M' + (W.x + W.w + 3) + ' ' + (W.y - 2) + 'q-3 16 1 34', 'none', 'stroke="' + r.soup + '" stroke-width="3" opacity=".85" class="k-draw"');
            if (hungry) for (i = 0; i < 6; i++) s += '<g class="k-pop" style="animation-delay:' + i * 0.07 + 's">' + kid(37 + i * 11, 100, 1.75, RC[i % 4], i, 'sad') + bowl(37 + i * 11, 101.4, 0.62, null) + '</g>';
            V.set(s); sign.set(big(d.n), d.n === 1 ? 'bowl' : 'bowls', 6);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; var far = Math.abs(d.n - r.ans) >= r.snap, up = d.n < r.ans; return [up ? (far ? 90 : 66) : far ? 18 : 42, 114]; },
          miss: function () { if (d.n < r.ans) { hungry = 1; X.say(d.n === r.hit ? d.n + ' bowls for ' + big(r.all) + ' students? The line is very long.' : 'Not enough! People are holding empty bowls.'); } else { flood = true; fx.boom(st, 'splash', W.x + W.w / 2, W.y, { n: 40, colors: [r.soup, P.light(r.soup, 0.4)] }); X.say('Too much! There is soup on the ceiling.'); } X.later(4600, function () { hungry = 0; flood = false; X.say(X.askFor()); }); },
          win: function () { fx.boom(st, 'splash', W.x + W.w / 2, W.y + W.h * (1 - r.ans / r.all), { n: 26, colors: [r.soup, '#ffffff'] }); fx.punch(st, 62, 62, 1.07); X.say('Exactly enough. The kitchen smells amazing.'); }
        };
      }
    },
    // ---------------------------------------------------------------- samples wobble: stretch a net that catches the next ones
    net: {
      read: function (o, n) { var q = o.seq, L = o.line; if (!Array.isArray(q) || q.length !== 8 || !q.every(int) || !Array.isArray(L) || !int(o.max) || !int(o.of)) fail('tastetest', n + ' needs `seq` (8 whole numbers), `of`, `line` and `max`'); var a = q.slice(0, 5), b = q.slice(5), lo = Math.min.apply(null, a), hi = Math.max.apply(null, a); if (Math.min.apply(null, b) < lo || Math.max.apply(null, b) > hi || hi - lo > o.max || lo === hi || (b[0] === q[0] && b[1] === q[0] && b[2] === q[0])) fail('tastetest', n + ': the last 3 samples must land inside the first 5, and `max` must allow that net'); return { seq: q, of: o.of, line: L, max: o.max, lo: lo, hi: hi, nlo: Math.min.apply(null, b), nhi: Math.max.apply(null, b), unit: o.unit || '' }; },
      data: function (r) { return { n: 1, lo: r.seq[0], hi: r.seq[0] }; },
      say: function () { return 'Take 5 samples. Then drag the net posts to catch the next 3.'; }, action: 'Drop 3 more',
      ask: function (r, o) { return o.ask || 'Random samples of ' + r.of + ' from one pot. Where will the next 3 land?'; },
      check: function (r, d) { return d.n >= 5 && d.lo <= r.nlo && d.hi >= r.nhi && d.hi - d.lo <= r.max; }, trap: function (r, d) { return d.lo === r.seq[0] && d.hi === r.seq[0]; },
      win: function (r) { return 'Samples from one pot wobble a little. They land close together, not on exactly the same number.'; },
      why: function (r) { return 'You wait for exactly ' + r.seq[0] + r.unit + ' again. Samples vary a little, so give the net some width.'; },
      steps: function (r, slip) { if (slip) return [{ tap: 'scoop' }]; var out = [{ tap: 'scoop', times: 4 }]; if (r.seq[0] > r.lo) out.push({ tap: 'loDown', times: r.seq[0] - r.lo }); if (r.hi > r.seq[0]) out.push({ tap: 'hiUp', times: r.hi - r.seq[0] }); return out; },
      scene: function (X, V, o) {
        var r = X.r, d = X.d, st = X.stage, L = r.line, x0 = 7, w = 86, u = w / (L[1] - L[0]), px = function (v) { return x0 + (v - L[0]) * u; }, base = 82, end = 0, held = false, grab = 'hi', c = o.soup || '#e4572e', R = Math.max(1.55, Math.min(2.5, u * 0.46)), fell = false, pot = [50, 47];
        var ouch = poke(X, 30, 32, 40, 24, ['The pot burps. "Excuse me."', 'The pot says: "I am full of surprises. And soup."', 'The pot says: "Same soup, new spoon."']);
        var post = function (k, dv) { return function () { var v = d[k] + dv; if (v < L[0] || v > L[1] || (k === 'lo' ? v > d.hi : v < d.lo)) { sound('no'); return; } d[k] = v; d.moved = true; end = 0; sound('tick'); }; };
        X.key('loDown', '◀', 9, 13, false, 'Left post, one to the left', post('lo', -1), 4.4, 107.4); X.key('loUp', '▶', 23.4, 13, false, 'Left post, one to the right', post('lo', 1), 4.4, 107.4); X.key('hiDown', '◀', 76.6, 13, false, 'Right post, one to the left', post('hi', -1), 4.4, 107.4); X.key('hiUp', '▶', 91, 13, false, 'Right post, one to the right', post('hi', 1), 4.4, 107.4);
        var stack = function (k) { var n = 0, i; for (i = 0; i < k; i++) if (r.seq[i] === r.seq[k]) n += 1; return n; }, spot = function (k) { return [px(r.seq[k]), base - R - 0.6 - stack(k) * R * 2.05]; };
        X.key('scoop', 'New sample', 50, 36, true, 'Take another random sample', function () { if (d.n >= 5) { sound('no'); X.say('Five samples is plenty. Now set the net.'); return; } var k = d.n; d.n += 1; d.moved = true; end = 0; sound('pop'); fell = true; fx.fly(st, '', pot, spot(k), { html: '<svg viewBox="0 0 10 10" style="width:100%">' + D.circ(5, 5, 4.4, c) + '</svg>', size: R * 2.2, high: 12, ms: 420 }); fx.note(st, spot(k)[0], spot(k)[1] - 5, r.seq[k] + r.unit, '#ffffff'); }, 4.2, 107.4);
        K.touch(st, { x: 2, y: 58, w: 96, h: 38, z: 8, on: function () { return X.started() && !X.won(); }, start: function (p) { var l = Math.abs(p[0] - px(d.lo) + 3), h = Math.abs(p[0] - px(d.hi) - 3); grab = l <= h ? 'lo' : 'hi'; held = Math.min(l, h) < 9; if (!held) K.nope(st, p[0], p[1]); }, value: function () { return d[grab]; }, want: function (x) { if (!held) return null; var v = Math.round((x - x0 + (grab === 'lo' ? u * 0.5 : -u * 0.5)) / u) + L[0]; return grab === 'lo' ? Math.max(L[0], Math.min(d.hi, v)) : Math.min(L[1], Math.max(d.lo, v)); }, set: function (v) { d[grab] = v; d.moved = true; end = 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, k, g = P.grad(STEEL, 'flat'), a = px(d.lo) - u * 0.5, b = px(d.hi) + u * 0.5, show = X.teach >= 1 || X.help || X.won(), upTo = d.n, v, m;
            // the pot everything comes from
            s += g.def + steam(50, 31, 3) + D.rect(26.4, 38, 5, 4.4, '#93a3ad', 1.8) + D.rect(68.6, 38, 5, 4.4, '#93a3ad', 1.8) + D.rect(29, 35.4, 42, 2.4, g.url, 1.2) + '<path d="M30 37h40v11q0 7 -7 7h-26q-7 0 -7 -7z" fill="' + g.url + '"/>' + D.oval(50, 37, 19, 2.2, c) + (ouch.on ? P.face(50, 44, 1.7, 'wow') : D.pic(X.pick(), 50, 46.6, 7)) + label(24.6, 42, 'one pot', 3.3, T.ink, 'end') + label(75.4, 41, 'samples', 3.3, T.ink, 'start') + label(75.4, 45, 'of ' + r.of, 3.3, T.ink, 'start') + (X.won() ? '' : label(16.200, 117.4, 'left post', 3.3, '#5b3411') + label(83.800, 117.4, 'right post', 3.3, '#5b3411'));
            s += D.rect(3, 58.6, 94, 37.6, '#ffffff', 2.4, 'stroke="' + T.line + '" stroke-width=".3"');
            // the net, with room for every number from one post to the other
            s += D.rect(a, base - 20, b - a, 20, T.acc2, 1, 'opacity=".16"'); for (i = a + 1.5; i < b; i += 3) s += D.line(i, base - 20, i, base, T.acc2, 0.2, 'opacity=".6"'); for (i = 2; i < 20; i += 3) s += D.line(a, base - i, b, base - i, T.acc2, 0.2, 'opacity=".6"');
            s += D.rect(a - 1.4, base - 21, 1.4, 22, T.acc2, 0.7) + D.rect(b, base - 21, 1.4, 22, T.acc2, 0.7) + D.circ(a - 0.7, base - 21.4, 1.9, T.acc2, 'stroke="#ffffff" stroke-width=".5"') + D.circ(b + 0.7, base - 21.4, 1.9, T.acc2, 'stroke="#ffffff" stroke-width=".5"');
            s += D.line(x0 - 2, base + 0.6, x0 + w + 2, base + 0.6, T.ink, 0.5); for (v = L[0]; v <= L[1]; v++) { m = (v - L[0]) % L[2] === 0; s += D.line(px(v), base + 0.6, px(v), base + (m ? 2.8 : 1.9), T.ink, 0.35) + (m ? K.txt(px(v), base + 7, v + r.unit, 3.4, T.soft) : ''); }
            for (k = 0; k < upTo; k++) { var p = spot(k); s += D.circ(p[0], p[1], R, c, 'stroke="#ffffff" stroke-width=".4"' + (fell && k === upTo - 1 && !fx.calm ? ' class="k-pop" style="animation-delay:.38s"' : '')); } fell = false;
            if (end) for (k = 5; k < 8; k++) { var q = spot(k), inn = r.seq[k] >= d.lo && r.seq[k] <= d.hi; s += '<g class="k-fall" style="animation-delay:' + (k - 5) * 0.25 + 's">' + D.circ(q[0], q[1], R, inn ? '#ffc93c' : '#ffffff', 'stroke="' + (inn ? '#a86b00' : c) + '" stroke-width=".7"') + '</g>'; }
            s += label(50, 94.4, d.n < 5 ? 'Samples: ' + d.n + ' of 5' : show || d.hi > d.lo ? 'Your net: ' + d.lo + r.unit + ' to ' + d.hi + r.unit : 'Now set the net', 3.5, d.n < 5 ? T.soft : T.acc2); V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.n < 5 ? [55, 114] : d.lo > r.lo ? [12, 114] : d.hi < r.hi ? [93, 114] : null; },
          miss: function () { end = 1; X.say(d.n < 5 ? 'You need to see 5 samples before you trust a net.' : d.hi - d.lo > r.max ? 'That net catches everything. It tells us nothing! Make it tighter.' : 'Splat! One landed outside the net. Look where the others are.'); if (d.lo > r.nlo || d.hi < r.nhi) X.sk.after(500, function () { fx.boom(st, 'splash', d.hi < r.nhi ? px(r.nhi) : px(r.nlo), base, { n: 20, colors: [c, '#ffffff'] }); }); if (d.hi - d.lo > r.max || d.n < 5) end = 0; },
          win: function () { end = 1; [0, 1, 2].forEach(function (i) { X.sk.after(300 + i * 250, function () { sound('pop'); fx.boom(st, 'spark', px(r.seq[5 + i]), base - 6, { n: 14, colors: ['#ffc93c', '#ffffff', T.acc2] }); }); }); X.say('Caught all three! None had to be exactly ' + r.seq[0] + r.unit + '.'); }
        };
      }
    },
    // ---------------------------------------------------------------- how to count a pot without counting it
    marked: {
      read: function (o, n) { var t = nice(o.put * o.scoop / o.hit); if (!int(o.put) || !int(o.scoop) || !int(o.hit) || o.hit < 1 || o.hit >= o.scoop || !int(t) || t % 10 || o.put % 10 || o.scoop % 10 || t > 400 || t === o.scoop || o.scoop <= o.put) fail('tastetest', n + ' needs `put`, a bigger `scoop` (both tens) and `hit` that lead to a whole number of tens, at most 400, and not to the scoop itself'); return { top: Math.ceil(t * 1.7 / 50) * 50, put: o.put, scoop: o.scoop, hit: o.hit, ans: t, thing: o.thing || 'beans', col: o.col || '#c98a52' }; },
      data: function (r) { return { v: r.put }; }, action: 'Count them all', say: function () { return 'Stretch the pot bar. Make blue the same share of both bars.'; },
      ask: function (r) { return r.put + ' blue ' + r.thing + ' went in. A scoop of ' + r.scoop + ' has ' + r.hit + '. How many are in the pot?'; },
      check: function (r, d) { return d.v === r.ans; }, trap: function (r, d) { return d.v === r.scoop; }, win: function (r) { return r.hit + ' of ' + r.scoop + ' is the same share as ' + r.put + ' of ' + r.ans + '. About ' + r.ans + ' ' + r.thing + '.'; },
      why: function (r) { return r.scoop + ' is only the scoop. All ' + r.put + ' blue ones are in the pot, so the pot holds much more.'; },
      steps: function (r, slip) { var v = (slip ? r.scoop : r.ans) - r.put, a = Math.abs(v), out = []; if (a >= 50) out.push({ tap: v > 0 ? 'moreBig' : 'lessBig', times: Math.floor(a / 50) }); if (a % 50) out.push({ tap: v > 0 ? 'more' : 'less', times: Math.round(a % 50 / 10) }); return out; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 17, w = 77, u = w / r.top, BLUE = '#2f7bff', real = false, sign = K.readout(X, 50, 69, 34, 10.6), rr = rng(r.ans * 7 + r.put), dots = [], i, sc = [], go = function (dv) { return function () { var v = d.v + dv; if (v < r.put || v > r.top) { sound('no'); return; } d.v = v; d.moved = true; real = false; sound(Math.abs(dv) > 10 ? 'pop' : 'tick'); }; };
        for (i = 0; i < 74; i++) dots.push([17.6 + (i % 13) * 2.92 + (rr() - 0.5) * 1.3, 40.6 + Math.floor(i / 13) * 3 + (rr() - 0.5) * 1.2, rr() < r.hit / r.scoop]); for (i = 0; i < r.scoop; i++) sc.push(i < r.hit); sc.sort(function () { return rr() - 0.5; });
        X.key('lessBig', '− 50', 14, 21, false, '50 less', go(-50), 4.2, 107.4); X.key('less', '− 10', 38, 21, false, '10 less', go(-10), 4.2, 107.4); X.key('more', '+ 10', 62, 21, false, '10 more', go(10), 4.2, 107.4); X.key('moreBig', '+ 50', 86, 21, false, '50 more', go(50), 4.2, 107.4);
        K.touch(st, { x: 2, y: 75, w: 96, h: 24, z: 8, on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + d.v * u, 90.4]; }, value: function () { return d.v; }, want: function (x) { return Math.max(r.put, Math.min(r.top, Math.round((x - x0) / u / 10) * 10)); }, set: function (v) { d.v = v; d.moved = true; real = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', g = P.grad(STEEL, 'flat'), L = d.v * u, a = r.put * u, b = L * r.hit / r.scoop, ok = Math.abs(a - b) < 0.02, show = X.teach >= 1 || X.help || X.won(), cols = r.scoop > 40 ? 12 : r.scoop > 30 ? 10 : r.scoop > 20 ? 8 : 6, cg = 24 / cols;
            s += g.def + D.oval(35, 62.6, 23, 1.6, 'rgba(60,30,10,.2)') + D.rect(8.4, 42, 6, 4.4, '#93a3ad', 1.8) + D.rect(55.6, 42, 6, 4.4, '#93a3ad', 1.8) + '<path d="M13 35h44v19q0 8 -8 8h-28q-8 0 -8 -8z" fill="rgba(255,255,255,.6)" stroke="#93a3ad" stroke-width="1.100"/>' + D.rect(11.6, 33.4, 46.8, 2.6, g.url, 1.2) + steam(35, 31.4, 3);
            dots.forEach(function (q, k) { s += D.oval(q[0], q[1], 1.6, 1.25, q[2] ? BLUE : r.col, 'stroke="#ffffff" stroke-width=".25" transform="rotate(' + (k * 47) % 180 + ' ' + f2(q[0]) + ' ' + f2(q[1]) + ')"'); });
            s += D.path('M19 48q3 7 16 7t16 -7', 'none', 'stroke="#ffffff" stroke-width=".01"') + D.rect(22, 45.4, 26, 7.4, 'rgba(255,255,255,.92)', 1.6) + K.txt(35, 50.6, real || X.won() ? 'about ' + r.ans : 'how many?', 3.8, T.ink);
            // the scoop, every piece of it
            s += D.rect(65, 27.6, 32, 35, '#ffffff', 2.4, 'stroke="' + T.line + '" stroke-width=".3"') + K.txt(81, 32.4, 'the scoop', 3.3, T.ink); sc.forEach(function (q, k) { var row = Math.floor(k / cols); s += D.oval(69 + (k % cols + 0.5) * cg, 36.4 + row * Math.min(3.8, cg * 1.1), Math.min(1.5, cg * 0.42), Math.min(1.2, cg * 0.34), q ? BLUE : r.col); }); s += K.txt(81, 60, r.hit + ' blue of ' + r.scoop, 3.5, BLUE);
            // both bars are stretched to the same length, so only the share can differ
            s += D.rect(2, 75, 96, 24, '#ffffff', 2.4, 'stroke="' + T.line + '" stroke-width=".3"') + K.txt(94, 79, 'both bars are always the same length', 3.2, T.soft, 'end') + K.txt(15.4, 83.8, 'scoop', 3.2, T.ink, 'end') + K.txt(15.4, 90.2, 'pot', 3.2, T.ink, 'end') + D.rect(x0, 80.2, L, 4.4, r.col, 0.8) + D.rect(x0, 80.2, b, 4.4, BLUE, 0.8) + D.rect(x0, 86.6, L, 4.4, r.col, 0.8) + D.rect(x0, 86.6, a, 4.4, BLUE, 0.8) + K.txt(94, 96.4, ok && show ? 'the shares match!' : 'pot: ' + d.v + ' in all, ' + r.put + ' blue', 3.1, ok && show ? T.good : T.ink, 'end');
            if (show || real) s += D.line(x0 + b, 78.8, x0 + b, 92.4, ok ? T.good : T.warn, 0.6, 'stroke-dasharray="1.200 .9"'); V.set(s); sign.set(big(d.v), r.thing, 4.8);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.v === r.ans) return null; var far = Math.abs(d.v - r.ans) >= 50, up = d.v < r.ans; return [up ? (far ? 90 : 66) : far ? 18 : 42, 114]; },
          miss: function () { real = false; X.say(d.v === r.scoop ? 'Only ' + d.v + '? There are ' + r.put + ' blue ones in there. Look at the bars!' : d.v < r.ans ? 'In your pot, blue is too big a share. Add more ' + r.thing + '.' : 'In your pot, blue is too small a share. Take some out.'); fx.shake(st, 0.8); },
          win: function () { real = true; fx.boom(st, 'splash', 35, 40, { n: 40, colors: [BLUE, r.col, '#ffffff'], size: 1.2 }); X.say('Counted by hand: ' + (r.ans + (r.ans % 3 ? 3 : -2)) + '. You only looked at ' + r.scoop + '!'); }
        };
      }
    }
  };

  // "Watch one first": what to do, and what the parts are
  var HOW = {
    table: function () { return ['Tap a room and one taster walks to your table.', 'The top bar is your table. Make it look like the school bar.']; },
    stir: function (r) { return ['Every move costs time. ' + r.verb + ' first: 1 minute each.', { at: 3, say: 'Now take a sample with the time that is left.' }]; },
    scale: function () { return ['The small glass is the sample. The vat is the whole school.', 'Fill the vat until both are equally full.']; },
    net: function () { return ['Every new sample drops a dot on the line.', { at: 4, say: 'Now pull the posts until the net covers the dots.' }]; },
    marked: function (r) { return ['The top bar is the scoop. The other one is the pot.', 'Stretch the pot until blue ends at the same spot.']; }
  };
  // "Let's do one together": what a good cook would say, with the numbers of the round
  var TEACH = {
    table: function (r) { var q = r.rooms[0]; return [q[0] + ' has ' + q[1] + ' of all ' + r.all + ' students. That is ' + r.want[0] + ' of every ' + r.ask + '.', 'So ' + r.want[0] + ' of the ' + r.ask + ' seats go to ' + q[0] + '.', 'Every room gets its own share. Then the bars match.']; },
    stir: function (r) { return ['Right now ' + (r.thing === 'pot' ? 'the top is all ' + r.what[0] : r.thing === 'drum' ? 'only ' + r.what[0] + ' sit at the hatch' : 'the front is all ' + r.what[0]) + '.', 'Mix it, so every one has the same chance.', { at: 3, say: 'Now even a small sample looks like the whole.' }]; },
    scale: function (r) { var g = r.of / r.k, a = r.hit / g, one = r.all / r.k; return [r.hit + ' of ' + r.of + ' is ' + a + ' out of every ' + r.k + '.', big(r.all) + ' students in ' + r.k + ' equal parts: ' + big(nice(one)) + ' each.', a === 1 ? 'So fill one part: ' + big(r.ans) + ' bowls.' : 'So fill ' + a + ' of the parts: ' + big(r.ans) + ' bowls.']; },
    marked: function (r) { var q = nice(r.ans / r.put), a = nice(r.scoop / r.hit); return ['In the scoop, ' + r.hit + ' of ' + r.scoop + ' are blue. The scoop is ' + a + ' times its blue.', 'So the pot is ' + q + ' times its blue, too.', r.put + ' × ' + q + ' = ' + r.ans + ' ' + r.thing + '.']; },
    net: function (r) { return ['Same pot, but samples are never all the same.', { at: 4, say: 'These went from ' + r.lo + r.unit + ' to ' + r.hi + r.unit + '. New ones land close by.' }, { at: 5, say: 'So stretch the net from ' + r.lo + r.unit + ' to ' + r.hi + r.unit + '.' }]; }
  };

  S.shell.add('tastetest', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('tastetest', spec, {
      picks: ['🌶️', '🍄', '🥕', '🧅', '🌽', '🌿'], pickKey: 'spices', pickLabel: 'Make this the secret ingredient', lines: ['Pick a secret ingredient.', 'Drop it in. Tap the pot 3 times.'], intro: 'Pick a secret ingredient. Then warm up the pot.', emoji: '🥄', done: 'The whole school is fed.', last: 'Last pot. No help this time.', askSize: 3.9, cheerAt: [50, 60],
      like: function (r) { return r.kind === 'stir' ? 'stir ' + r.thing : r.kind; },   // a pot is shown with a pot, not with a drum of names
      read: function (o, n) { if (!KIND[o.kind]) fail('tastetest', n + ' needs a `kind`: table, stir, scale, net or marked'); var r = KIND[o.kind].read(o, n); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r, G.o); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r, G.o); }, why: function (G) { return of(G).why(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); },
      how: function (G) { return HOW[G.r.kind](G.r); },
      lesson: function (G) { return TEACH[G.r.kind](G.r); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready ? KIND[r.kind].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 76, 3, true), C = K.view(X, 0, 114, 100, 12, 2, true), taps = 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 50, x: 50, y: 66, label: 'The big pot', hand: [62, 74], onTap: function (k) { taps = k; fx.fly(st, X.pick(), [30 + k * 10, 30], [50, 58], { size: 9, ms: 300, high: 4 }); X.sk.after(280, function () { fx.boom(st, 'splash', 50, 56, { n: 22 + k * 8, colors: ['#ff9d5c', '#ffd9a6', '#ffffff'] }); }); } });
        var H = KIND[X.r.kind].scene(X, V, X.G.o);
        return {
          draw: function () {
            if (!X.started()) { var g = P.grad(STEEL, 'flat'); V.set(g.def + steam(50, 48, 3) + D.oval(50, 95.6, 27, 2.2, 'rgba(60,30,10,.22)') + D.rect(19, 64, 9, 6, g.url, 2.4) + D.rect(72, 64, 9, 6, g.url, 2.4) + '<path d="M25 57h50v28q0 11 -11 11h-28q-11 0 -11 -11z" fill="' + g.url + '"/>' + D.oval(50, 57, 25, 4.2, '#8a98a3') + D.oval(50, 57.6, 23, 3.2, '#ff9d5c') + (taps ? D.pic(X.pick(), 44, 56.6, 5) + (taps > 1 ? D.pic(X.pick(), 57, 57.4, 5) : '') : '') + (X.step() ? P.face(50, 73, 2.6, taps ? 'wow' : 'happy') : '')); C.set(''); return; }
            // one more bowl on the counter for every round that is done
            for (var s = '', i = 0, n = X.index + (X.won() ? 1 : 0); i < n; i++) s += '<g' + (i === n - 1 && X.won() ? ' class="k-pop"' : '') + '>' + bowl(50 + (i - (n - 1) / 2) * (X.won() ? 15 : 12.2), 123.4, 0.95, RC[i % 4], X.pick()) + '</g>'; C.set(s); H.draw();
          },
          point: H.point, miss: H.miss, win: function () { H.win(); if (X.index === X.total - 1) fx.finale(X, RC); }
        };
      }
    });
  });
})();
