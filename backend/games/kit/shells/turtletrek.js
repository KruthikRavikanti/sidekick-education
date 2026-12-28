/* Sidekick game shell: turtletrek. Turtle Trek. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Kelpie, a sea turtle as big as a bus, leaps along one long rope of buoys. The rope is a number line with an even scale. The child
   builds the trip hop by hop (big hops and small hops, or drag the turtle), and then writes where she lands on the little number reels.
     time: '2:30', plus: [1, 45], line: [2, 5]          it is 2:30, swim 1 hour 45 minutes. She lands at 4:15.             trap: '3:75'
     time: '1:20', minus: [0, 45], line: [12, 14]       45 minutes earlier: 12:35.                                         trap: '1:25'
     have: 3, less: 120, big: 'meter', small: 'centimeter', per: 100, step: 10      3 meters, 120 centimeters come off: 180.   trap: 117
     have: 0, go: [2, 15], big: 'hour', small: 'minute', per: 60, step: 15          2 hours 15 minutes in minutes: 135.        trap: 215
     each: 5, q: 4, n: 3, max: 5, unit: 'dollar', thing: 'notebook'      hops all of one size: 3 hops of 5 quarters is 3.75.   trap: '3.25'
     each: 1, q: 2, fill: 2, max: 3, unit: 'liter', thing: 'glass'       how many hops of 1/2 reach 2? 4.                      trap: 1
   Round keys: one of the lines above; ask (always: it is a story), teach, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sky ('day', 'sunset', 'night', 'lagoon'), riders (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'day', serial = 0;
  var SKIES = { day: ['#5cb8ee', '#d3f1fb', '#8fa9dc', '#4cc3dd', '#1477a8', '#0d4a78'], sunset: ['#7a62c4', '#ffc08a', '#b07cae', '#4fb3c9', '#1f6a9c', '#173f70'], night: ['#121a4a', '#4b58ad', '#4c5c9f', '#2f86b5', '#134a83', '#0a2656'], lagoon: ['#38b2b8', '#e2f8da', '#7fb8ae', '#5fd8c4', '#148a92', '#0b5a6a'] };

  // Kelpie, swimming to the right (left: true turns her round). The middle of the shell is (0, 0) and she is about 22 long
  var kelp = function (x, y, s, mood, left, more) {
    var sh = P.grad(['#5fd0a4', '#239a80', '#13685f']), sk = P.grad(['#c9f0b8', '#86cf9a', '#4fa582']), o = sh.def + sk.def, up = mood === 'wow';
    o += D.path('M-8 2.400q-3.400 .4 -5 2.800 2.600 1 5.800 -.8z', sk.url) + D.path('M-1.500 3.600q-3.600 3.400 -8 4 -1.200 -3.800 3.200 -6z', P.dark('#86cf9a', 0.16));
    o += D.path('M7 1.800q3.200 -3.600 6.600 -3.800 4 .2 4 3.600t-4.600 3.400q-3.600 0 -6 -.8z', sk.url) + D.path('M-9.600 3q.2 -8.800 9 -9.200t10.400 8.600q-4.600 3 -10 2.800t-9.400 -2.200z', sh.url) + D.path('M-9.600 3q4 2.200 9.400 2.200t10 -2.800q.2 1.300 -.5 1.700 -4.600 2.700 -9.700 2.700t-9 -2.300z', '#f3e3a6');
    o += [[-5.200, -1.200, 2.100], [-0.4, -2.400, 2.500], [4.500, -1.200, 2.100]].map(function (q) { return D.poly([0, 1, 2, 3, 4, 5].map(function (k) { return [q[0] + q[2] * Math.cos(k * Math.PI / 3), q[1] + q[2] * 0.85 * Math.sin(k * Math.PI / 3)]; }), '#8fe3b4', 'stroke="#13685f" stroke-width=".5" opacity=".92"'); }).join('') + D.path('M-7 1.900q6.400 1.800 13.400 0', 'none', 'stroke="#13685f" stroke-width=".5" opacity=".6"');
    o += '<g class="k-tt">' + D.path('M4.600 3.400q-.6 5 -6.600 8.200 -3 -3.400 1.600 -8.400z', sk.url, 'stroke="#4fa582" stroke-width=".4"') + D.circ(0.6, 6.400, 0.5, '#4fa582') + D.circ(1.800, 5, 0.4, '#4fa582') + '</g>';
    o += up ? D.circ(13.900, -0.7, 1.500, '#ffffff') + D.circ(14.100, -0.6, 0.65, '#1f2440') + D.oval(15.600, 2.800, 0.8, 1, '#7a3550') : D.circ(13.900, -0.5, 1.250, '#ffffff') + D.circ(14.200, -0.4, 0.8, '#1f2440') + D.circ(14.500, -0.7, 0.28, '#ffffff') + D.path('M13.600 2.700q1.800 1.200 3.400 -.5', 'none', 'stroke="#2c6b55" stroke-width=".55"'); o += D.oval(12.400, 1.900, 0.9, 0.55, '#ff9a8a', 'opacity=".7"');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (left ? -s : s) + ' ' + s + ')">' + (more ? '<g ' + more + '>' : '') + o + (more ? '</g>' : '') + '</g>';
  };
  K.look('turtletrek', { world: 'sky|none|0||bubble|0', host: '🐢', fx: 'splash', face: function (m) { return kelp(m === 'yay' ? 36 : 34, 56, 3.300, m === 'oh' ? 'wow' : 'happy', false, m === 'yay' ? 'transform="rotate(-14)"' : ''); }, art: function (p) {
    var c = SKIES[sky] || SKIES.day, T = p.T, y = p.top + 60, g = P.grad([c[0], c[1]]), w = P.grad([c[3], c[4], c[5]]), sd = P.grad(['#f6dfa6', '#cfa866']), s = g.def + w.def + sd.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; if (sky === 'night') { for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 14), 0.15 + p.rnd() * 0.4, '#ffffff', 'opacity=".85"'); s += P.moon(84, p.top - 8, 5); } else s += P.sun(84, p.top - 8, 4.800);
    s += P.cloud(20, p.top - 6, 1, '#ffffff', 'opacity=".9"') + P.cloud(56, p.top - 1, 0.7, '#ffffff', 'opacity=".8"') + P.mountain(9, y + 1, 34, 26, c[2]) + P.mountain(26, y + 1, 26, 16, P.dark(c[2], 0.1)) + P.mountain(94, y + 1, 36, 30, c[2]) + p.pic('🌴', 3, y - 5, 9);
    s += '<rect x="0" y="' + y + '" width="100" height="' + (T - y) + '" fill="' + w.url + '"/>'; for (i = 0; i < 5; i++) s += '<path d="M' + (4 + i * 22) + ' ' + y + 'l8 0 -14 ' + (T - y) + ' -16 0z" fill="#ffffff" opacity=".055"/>'; for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, y + 16 + p.rnd() * (T - y - 26), 0.3 + p.rnd() * 0.8, 'none', 'stroke="#ffffff" stroke-width=".2" opacity=".5"');
    s += D.path('M0 ' + (T - 9) + 'Q24 ' + (T - 15) + ' 50 ' + (T - 9) + 'T100 ' + (T - 11) + 'V' + T + 'H0Z', sd.url); if (p.H < 100) return s + kelp(46, 32, 2.350, 'happy', false, 'transform="rotate(-12)"') + p.pic('🦀', 38, 8, 11) + p.pic('🐙', 53, 10, 9) + '<path d="M0 54q4 -3.500 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0V101H0Z" fill="' + c[3] + '" opacity=".9"/>' + '<style>.lk-cover .lk-ch{display:none!important}</style>';
    return s + p.pic('🪸', 6, T - 13, 12) + p.pic('🪸', 95, T - 12, 10) + p.pic('🐚', 84, T - 6, 5) + p.pic('🐠', 92, y + 34, 5);
  } });

  var TICKS = { hour: 'h', minute: 'min' }, s2 = function (n, w) { return n + ' ' + w + (n === 1 ? '' : w === 'foot' ? '' : w === 'inch' ? 'es' : 's'); }, plural = function (w) { return w === 'foot' ? 'feet' : w === 'inch' ? 'inches' : w + 's'; };
  var SHORT = { hour: 'hour', minute: 'min', meter: 'm', centimeter: 'cm', kilogram: 'kg', gram: 'g', liter: 'L', milliliter: 'mL', dollar: '$', cent: '¢', foot: 'ft', inch: 'in' };
  var cm = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); };
  var clock = function (m) { var h = Math.floor(m / 60), r = ((m % 60) + 60) % 60; return ((h + 11) % 12 + 1) + ':' + (r < 10 ? '0' : '') + r; };
  S.shell.add('turtletrek', function (spec) {
    sky = spec.sky || 'day';
    return K.build('turtletrek', spec, {
      picks: ['🦀', '🐙', '🐠', '🐚', '🦞', '🐸'], pickKey: 'riders', pickLabel: 'This friend rides along', lines: ['Who rides on Kelpie?', 'Splash! Tap Kelpie 3 times!'], intro: 'Pick a rider. Then make a splash!',
      host: '🐢', hostLabel: 'Kelpie the sea turtle', emoji: '🐢', done: 'What a trip!', last: 'Last trip. You can do it!', askSize: 3.900, cheerAt: [50, 31],
      read: function (o, name) {
        var bad = function (t) { fail('turtletrek', name + ' ' + t); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, r = { trapT: String(o.trap) }, a, m; if (!o.ask) bad('needs its story in `ask`');
        if (o.time) {
          r.kind = 'time'; m = /^(\d{1,2}):(\d\d)$/.exec(o.time); a = o.plus || o.minus; if (!m || !a || !o.line) bad('needs `time`, `plus` or `minus` [hours, minutes] and `line` [first hour, last hour]'); r.lo = o.line[0] * 60; r.hi = o.line[1] * 60; r.from = +m[1] * 60 + +m[2]; if (r.from < r.lo) r.from += 720; r.dir = o.minus ? -1 : 1; r.h = a[0]; r.m = a[1]; r.to = r.from + r.dir * (a[0] * 60 + a[1]); r.step = 5; r.per = 60; r.big = 'hour'; r.small = 'minute'; r.tools = [60, 15, 5]; r.ansT = clock(r.to);
        } else if (o.per) {
          r.kind = 'conv'; r.per = o.per; r.big = o.big; r.small = o.small; r.step = o.step; r.have = o.have; r.less = o.less || 0; r.go = o.go; r.lo = 0; r.dir = o.go ? 1 : -1; r.from = o.go ? 0 : o.have * o.per; r.to = o.go ? o.go[0] * o.per + o.go[1] : r.from - o.less; r.hi = o.go ? (o.go[0] + 1) * o.per : r.from; r.tools = [o.per, o.mid || o.step].concat(o.mid ? [o.step] : []); r.ansT = String(r.to); if (!SHORT[r.big] || !SHORT[r.small]) bad('has a unit I do not know');
        } else if (o.each) {
          r.kind = 'part'; r.each = o.each; r.q = o.q; r.max = o.max; r.unit = o.unit; r.thing = o.thing; r.things = o.things || plural(o.thing); r.n = o.fill ? o.fill * o.q / o.each : o.n; r.fill = o.fill || 0; r.lo = 0; r.hi = o.max * o.q; r.from = 0; r.to = r.n * r.each; r.dec = o.q === 2 ? 1 : 2; r.ansT = r.fill ? String(r.n) : (r.to / r.q).toFixed(r.dec); if (!int(r.n, 1, 12) || r.to > r.hi) bad('needs `each`, `q` (parts in one), `n` or `fill`, and a big enough `max`'); r.trapT = r.fill ? String(o.trap) : Number(o.trap).toFixed(r.dec);
        } else bad('needs one of time, per, each');
        if (r.kind !== 'part' && (r.to < r.lo || r.to > r.hi || r.to % r.step || r.from % r.step)) bad('goes off the line, or lands between two marks');
        var dg = function (t) { return t.replace(/\D/g, ''); }, L = Math.max(dg(r.ansT).length, dg(r.trapT).length), pad = function (t) { t = dg(t); while (t.length < L) t = '0' + t; return t.split('').map(Number); }; r.L = L; r.sep = r.kind === 'time' ? 2 : r.kind === 'part' && !r.fill ? r.dec : 0; r.mark = r.kind === 'time' ? ':' : '.'; r.ans = pad(r.ansT); r.miss = pad(r.trapT); if (L > 4 || r.ans.join('') === r.miss.join('')) bad('needs a `trap` that is another number, at most 4 digits'); return r;
      },
      data: function (G) { var z = []; while (z.length < G.r.L) z.push(0); return G.r.kind === 'part' ? { z: z, s: 1, k: 0 } : { z: z, legs: [] }; },
      say: function (G) { return G.r.kind === 'part' ? 'Make the hop the right size. Hop along the rope. Then write your answer.' : 'Hop along the rope. Then write where Kelpie lands.'; },
      ask: function () { return ''; }, action: 'Land!',
      how: function (G) { var r = G.r; return r.kind === 'part' ? ['First make one hop the right size.', { at: r.each - 1, say: r.fill ? 'Now hop until the jug is used up.' : 'Now hop once for each ' + r.thing + '.' }, { at: r.each - 1 + r.n, say: 'Tap a number to change it. Write the answer.' }] : ['Tap big hops and small hops. Kelpie swims along.', { at: hopsOf(r).reduce(function (a, b) { return a + b; }, 0), say: 'Now tap the numbers to write where she is.' }]; },
      // what a tutor would say, line by line, in "Let's do one together"
      lesson: function (G) {
        var r = G.r, n = hopsOf(r).reduce(function (a, b) { return a + b; }, 0), t1, up, list, i; if (r.kind === 'part') { list = []; for (i = 1; i <= r.n; i++) list.push((i * r.each / r.q).toFixed(r.dec)); return r.fill ? ['One hop is one ' + r.thing + '.', { at: r.each, say: 'Hop until you reach ' + s2(r.fill, r.unit) + '.' }, { at: r.each - 1 + r.n, say: 'That took ' + r.n + ' hops. So ' + r.n + ' ' + r.things + '!' }] : ['One hop is one ' + r.thing + ': ' + (r.each / r.q).toFixed(r.dec) + '.', { at: r.each, say: r.n + ' hops: ' + list.join(', ') + '.' }]; }
        if (r.kind === 'conv') return r.go ? ['1 ' + r.big + ' is ' + r.per + ' ' + plural(r.small) + '.', 'So ' + r.go[0] + ' ' + plural(r.big) + ' are ' + r.go[0] * r.per + '.', { at: n, say: r.go[0] * r.per + ' and ' + r.go[1] + ' more is ' + r.to + '.' }] : ['1 ' + r.big + ' is ' + cm(r.per) + ' ' + plural(r.small) + ', so she starts at ' + cm(r.from) + '.', { at: n, say: cm(r.from) + ' take away ' + r.less + ' is ' + cm(r.to) + '.' }];
        t1 = r.from + r.dir * r.h * 60; up = r.dir > 0 ? 60 - t1 % 60 : t1 % 60; return (r.h ? ['The big hops are hours: ' + clock(r.from) + ' to ' + clock(t1) + '.'] : []).concat([{ at: r.h, say: r.m > up ? up + ' minutes ' + (r.dir > 0 ? 'reach ' : 'back is ') + clock(t1 + r.dir * up) + '. Then ' + (r.m - up) + ' more.' : r.m + ' minutes ' + (r.dir > 0 ? 'more.' : 'back.') }, { at: n, say: 'So it is ' + clock(r.to) + '. After 59 minutes a new hour starts.' }]);
      },
      win: function (G) { var r = G.r; return r.kind === 'time' ? 'It is ' + r.ansT + '. 60 minutes make a new hour.' : r.kind === 'conv' ? (r.go ? r.go[0] + ' × ' + r.per + ' + ' + r.go[1] : cm(r.from) + ' − ' + r.less) + ' = ' + cm(r.to) + ' ' + plural(r.small) + '.' : r.fill ? r.fill + ' ÷ ' + r.each + '/' + r.q + ' = ' + r.n + ' ' + r.things + '.' : r.n + ' × ' + (r.each / r.q).toFixed(r.dec) + ' = ' + r.ansT + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'time' ? (+r.trapT.split(':')[1] > 59 ? 'A clock has no ' + r.trapT.split(':')[1] + '. 60 minutes make a new hour!' : 'Count back over the hour. 60 minutes make 1 hour.') : r.kind === 'conv' ? '1 ' + r.big + ' is ' + cm(r.per) + ' ' + plural(r.small) + '. Change it first!' : r.fill ? 'Count the hops. Each hop is one ' + r.thing + '.' : 'Every hop has the small part too, not only one of them.'; },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.kind === 'part') { if (r.each > 1) out.push({ tap: 'longer', times: r.each - 1 }); out.push({ tap: 'hop', times: r.n }); } else hopsOf(r).forEach(function (n, i) { if (n) out.push({ tap: 'go' + i, times: n }); });
        (slip ? r.miss : r.ans).forEach(function (v, i) { if (v) out.push({ tap: 'z' + i, times: v }); }); return out;
      },
      check: function (r, d) { return d.z.join('') === r.ans.join('') && spotOf(r, d) === r.to && (r.kind !== 'part' || d.k === r.n); }, trap: function (r, d) { return d.z.join('') === r.miss.join(''); },
      ready: function (r, d) { return d.moved && d.z.some(function (v) { return v > 0; }); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, id = 'tt' + (serial += 1), V = K.view(X, 0, 26, 100, 73, 3, true), Y = 60, x0 = 9, x1 = 91, u = (x1 - x0) / (r.hi - r.lo), taps = 0, go = false, mood = 'happy', leap = null, tick = 0, part = r.kind === 'part'; X.memo.crew = X.memo.crew || [];
        var XX = function (v) { return x0 + (v - r.lo) * u; }, at = function () { return spotOf(r, d); }, rest = function () { go = false; mood = 'happy'; }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 44, x: 48, y: 58, label: 'Kelpie the sea turtle', hand: [60, 66], onTap: function (n) { taps = n; tick += 1; sound('toot'); fx.boom(st, 'splash', 48, 66, { n: 24 + n * 16, size: 1 + n * 0.25 }); if (n === 3) { fx.shake(st, 1.200); fx.boom(st, 'bubble', 50, 90, { n: 20 }); } } });
        var jump = function (from) { leap = { a: from, t: tick += 1 }; var mine = leap; X.sk.after(720, function () { if (leap === mine) leap = null; }); X.sk.after(430, function () { fx.boom(st, 'splash', XX(at()), Y, { n: 12, size: 0.8 }); }); };
        // hops
        var hop = function (v) { return function () { var f = at(), t = f + v; if (t < r.lo || t > r.hi) { sound('no'); X.say('That hop goes off the rope!'); return; } d.legs.push(v); d.moved = true; rest(); sound(Math.abs(v) >= r.per ? 'ding' : 'pop'); jump(f); }; };
        if (part) {
          var size = function (dv) { return function () { var s = d.s + dv; if (s < 1 || s * Math.max(1, d.k) > r.hi) { sound('no'); return; } d.s = s; rest(); sound(dv > 0 ? 'pop' : 'tick'); }; };
          X.key('shorter', 'shorter', 15, 25, false, 'Make each hop shorter', size(-1), 4.200, 109); X.key('longer', 'longer', 42, 25, false, 'Make each hop longer', size(1), 4.200, 109); X.key('hop', '🐢 hop!', 69, 26, true, 'One more hop', function () { var f = at(); if ((d.k + 1) * d.s > r.hi) { sound('no'); X.say('That hop goes off the rope!'); return; } d.k += 1; d.moved = true; rest(); sound('ding'); jump(f); }, 4.800, 109);
        } else r.tools.forEach(function (v, i) { var n = r.tools.length, w = n === 3 ? 25 : 37, big = v >= r.per; X.key('go' + i, (r.dir > 0 ? '+ ' : '− ') + (big ? '1 ' + r.big : v + ' ' + SHORT[r.small]), n === 3 ? 14.500 + i * 27 : 21 + i * 39, w, big, 'Hop ' + (big ? '1 ' + r.big : s2(v, r.small)), hop(r.dir * v), (big ? r.big.length > 6 : false) ? 3.700 : 4.200, 109); });
        X.key('undo', '↩', 92, 13, false, 'Take the last hop back', function () { var f = at(); if (part ? !d.k : !d.legs.length) { sound('no'); return; } if (part) d.k -= 1; else d.legs.pop(); rest(); sound('tick'); jump(f); }, 6, 109);
        K.touch(st, { x: 2, y: 34, w: 96, h: 34, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return go || leap || (part && !d.k) ? null : [clip(XX(at()), 6, 94), Y + 1]; }, value: function () { return part ? d.s : at(); }, want: function (x) { if (part) return clip(Math.round((x - x0) / u / Math.max(1, d.k)), 1, Math.floor(r.hi / Math.max(1, d.k))); return clip(Math.round((x - x0) / u / r.step) * r.step + r.lo, r.lo, r.hi); }, set: function (v) { X.wave += 1; if (part) d.s = v; else { d.legs = v === r.from ? [] : [v - r.from]; d.moved = true; } rest(); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        // the number reels: tap for one more, swipe up or down
        var RX = function (i) { var w = 12.400, gapAt = r.sep ? r.L - r.sep : 99; return 50 + (i - (r.L - 1) / 2) * w + (r.sep ? (i >= gapAt ? 1.800 : -1.800) : 0) - (r.kind === 'conv' ? 9 : r.fill ? 9 : 0); }, RY = 87.500;
        d.z.forEach(function (v, i) { var move = function (dv) { return function () { d.z[i] = (d.z[i] + dv + 10) % 10; rest(); sound(dv > 0 ? 'pop' : 'tick'); }; }; K.hot(X, 'z' + i + 'd', RX(i), RY, 12, 12, 'One less', move(-1), 9); K.hot(X, 'z' + i, RX(i), RY, 12, 12, 'Number ' + (i + 1) + '. Tap for one more', move(1), 10); K.touch(st, { x: RX(i) - 6, y: RY - 6, w: 12, h: 12, z: 11, on: function () { return X.started() && !X.won(); }, tap: 'z' + i, scrub: { y: ['z' + i + 'd', 'z' + i] }, per: 4.500 }); });
        var sizeOf = function () { if (!r.fill) return (d.s / r.q).toFixed(r.dec); var w = Math.floor(d.s / r.q), t = d.s % r.q, b = r.q; if (t && t % 2 === 0 && b % 2 === 0) { t /= 2; b /= 2; } return (w || !t ? w : '') + (w && t ? ' ' : '') + (t ? t + '/' + b : ''); };
        // -------- pictures
        var tagOf = function (v) { v = Math.abs(v); if (part) return ''; if (r.kind === 'time') { var h = Math.floor(v / 60), m = v % 60; return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : ''); } return v % r.per === 0 ? v / r.per + ' ' + SHORT[r.big] : v + ' ' + SHORT[r.small]; };
        var rope = function () {
          var s = '', v, big = part ? r.q : r.per, one = part ? 1 : r.step, help = X.teach >= 1 || X.help || X.won(), n = (r.hi - r.lo) / big, name = function (v) { return r.kind === 'time' ? clock(v) : part ? (r.unit === 'dollar' ? '$' : '') + v / r.q + (r.unit === 'dollar' ? '' : ' ' + (SHORT[r.unit] || r.unit)) : r.big === 'dollar' ? '$' + v / r.per : v / r.per + ' ' + (r.big === 'hour' && v !== r.per ? 'hours' : SHORT[r.big]); };
          s += D.path('M' + (x0 - 6) + ' ' + Y + 'H' + (x1 + 6), 'none', 'stroke="#7a4a1c" stroke-width="2.200"') + D.path('M' + (x0 - 6) + ' ' + Y + 'H' + (x1 + 6), 'none', 'stroke="#f6d58c" stroke-width="1.300" stroke-dasharray="2 .7"');
          for (v = r.lo; v <= r.hi + 0.01; v += one) { var x = XX(v), b = v % big === 0, half = v % (big / 2) === 0; s += b ? '' : D.line(x, Y - (half ? 2.600 : 1.600), x, Y + (half ? 2.600 : 1.600), '#ffffff', half ? 0.7 : 0.45); if (b) s += '<g class="k-bob" style="animation-delay:-' + (v % 7) * 0.3 + 's">' + D.oval(x, Y + 0.6, 2.500, 2.900, '#ff5d5d', 'stroke="#ffffff" stroke-width=".6"') + D.rect(x - 2.500, Y - 0.2, 5, 1.500, '#ffffff', 0.4) + '</g>' + D.text(clip(x, 7, 93), Y + 8.800, name(v), n > 5 ? 3.400 : 4.200, '#ffffff', 'middle', '#0d4a78'); if (b && help && r.kind === 'conv') s += D.text(clip(x, 7, 93), Y + 13.400, v, 3.600, '#ffe08a', 'middle', '#0d4a78'); }
          if (help && r.kind === 'time') for (v = r.lo; v < r.hi; v += 60) (n <= 2 ? [15, 30, 45] : n === 3 ? [30] : []).forEach(function (m) { s += '<g opacity=".95">' + K.txt(XX(v + m), Y + 7.600, ':' + m, 3.500, '#fff0b8') + '</g>'; }); return s;
        };
        var hops = function () {
          var s = '', p = r.from, list = part ? [] : d.legs, i; if (part) for (i = 0; i < d.k; i++) list.push(d.s); if (part && !d.k) list = [d.s];
          list.forEach(function (v, i) { var a = XX(p), b = XX(p + v), h = Math.min(13, 4 + Math.abs(b - a) * 0.32), mx = (a + b) / 2, ghost = part && !d.k, c = ['#ffd23f', '#ff8a5c', '#ff6fa0', '#c79bff'][i % 4], t = part ? (Math.abs(b - a) > 7 ? i + 1 : '') : Math.abs(b - a) < 12 ? tagOf(v).replace(/ .*/, '') : tagOf(v); s += D.path('M' + a + ' ' + (Y - 1) + 'Q' + mx + ' ' + (Y - 1 - h * 2) + ' ' + b + ' ' + (Y - 1), 'none', 'stroke="#ffffff" stroke-width="2.100" opacity="' + (ghost ? 0.4 : 0.85) + '"') + D.path('M' + a + ' ' + (Y - 1) + 'Q' + mx + ' ' + (Y - 1 - h * 2) + ' ' + b + ' ' + (Y - 1), 'none', 'stroke="' + c + '" stroke-width="1.200"' + (ghost ? ' stroke-dasharray="1.600 1.400"' : '')); if (t !== '' && Math.abs(b - a) > 4.500) s += D.text(mx, Y - 1 - h - 1.600 - (!part && i % 2 && String(t).length * 2.700 > Math.abs(b - a) ? 4 : 0), t, part ? 4.200 : 3.600, '#7a2f12', 'middle', '#ffffff'); p += v; }); return s;
        };
        return {
          draw: function () {
            var s = '', i, v = at(), x = X.started() ? XX(v) : 0, crew = X.memo.crew, back = r.dir < 0 && !part, sc = 0.86;
            if (!X.started()) { V.set((X.step() === 1 ? '<style>@keyframes ' + id + 'w' + tick + '{40%{transform:translateY(-15px) rotate(-10deg)}}</style>' : '') + '<g style="transform-origin:48px 60px;' + (taps ? 'animation:' + id + 'w' + tick + ' .8s ease-in-out' : '') + '">' + kelp(44, 57, 2.300, taps ? 'wow' : 'happy') + (X.step() === 1 ? D.pic(X.pick(), 43, 36, 12) : '') + '</g>' + P.water(-2, 74, 104, 60, (SKIES[sky] || SKIES.day)[3])); return; }
            // the hop she is making right now
            var mv = ''; if (leap && Math.abs(XX(leap.a) - x) > 15) { var F = XX(leap.a) - x, w = F < 0 ? 1 : -1; mv = '<style>@keyframes ' + id + 'k' + leap.t + '{0%{transform:translate(' + F + 'px,0) rotate(' + -360 * w + 'deg)}30%{transform:translate(' + F * 0.7 + 'px,-15px) rotate(' + -260 * w + 'deg)}50%{transform:translate(' + F * 0.5 + 'px,-19px) rotate(' + -180 * w + 'deg)}70%{transform:translate(' + F * 0.3 + 'px,-15px) rotate(' + -100 * w + 'deg)}100%{transform:none}}</style>'; }   // a long hop: a somersault
            else if (leap) { var f = XX(leap.a) - x; mv = '<style>@keyframes ' + id + 'k' + leap.t + '{0%{transform:translate(' + f + 'px,0) rotate(0deg)}35%{transform:translate(' + f * 0.66 + 'px,-11px) rotate(' + (f < 0 ? -16 : 16) + 'deg)}65%{transform:translate(' + f * 0.33 + 'px,-11px) rotate(' + (f < 0 ? 14 : -14) + 'deg)}100%{transform:none}}</style>'; }
            s += rope() + hops() + D.text(XX(r.from), Y - 5.500 - (at() === r.from ? 14.500 : 0), 'start', 3.600, '#7a2f12', 'middle', '#ffffff'); if (r.fill) s += P.flag(XX(r.fill * r.q), Y, 0.8, '#3bceac') + D.text(XX(r.fill * r.q) + 1, Y - 14, 'jug', 3.800, '#0d5c4a', 'middle', '#ffffff');
            if (X.won()) s += '<g class="k-grow">' + D.oval(x, Y + 3, 15, 4.600, '#f6dfa6') + D.oval(x, Y + 2, 12, 3, '#ffefc4') + '</g>' + D.pic('🌴', clip(x + (x > 60 ? -10 : 10), 6, 94), Y - 7, 15, 'class="k-pop"');
            s += mv + '<g style="transform-origin:' + x + 'px ' + (Y - 4) + 'px;' + (leap ? 'animation:' + id + 'k' + leap.t + ' .66s ease-in-out' : '') + '">' + kelp(x, Y - 5 - (X.won() ? 1 : 0), sc, mood, back, 'class="k-bob"') + D.pic(X.pick(), x - (back ? -0.5 : 0.5), Y - 14, 7) + crew.map(function (c, i) { return D.pic(c, x + (back ? 1 : -1) * (4.500 - i * 9 % 13), Y - 12, 4.200); }).join('') + '</g>';
            // the sunken sign with the reels
            s += D.rect(7, 77.500, 86, 20.500, '#5a3718', 4) + D.rect(7, 76.600, 86, 20.200, '#c98f52', 4) + K.txt(50, 80.600, r.kind === 'time' ? 'the clock says' : r.fill ? 'how many ' + r.things + '? 1 hop = ' + sizeOf() + ' ' + SHORT[r.unit] : part ? 'in all. 1 hop = ' + (r.unit === 'dollar' ? '$' : '') + sizeOf() + (r.unit === 'dollar' ? '' : ' ' + SHORT[r.unit]) : r.go ? 'in ' + plural(r.small) : 'what is left', 3.300, '#4a2408');
            for (i = 0; i < r.L; i++) { var lead = !r.sep && d.z.slice(0, i + 1).every(function (q) { return !q; }) && i < r.L - 1; s += D.rect(RX(i) - 5.700, RY - 5.200, 11.400, 11, '#fffdf2', 2, 'stroke="#7a4a1c" stroke-width=".7"') + K.txt(RX(i), RY + 3, d.z[i], 7.600, lead ? '#d3c6ae' : '#4a2408'); }
            if (r.sep) s += K.txt((RX(r.L - r.sep - 1) + RX(r.L - r.sep)) / 2, RY + 2.600, r.mark, 8, '#4a2408'); if (r.unit === 'dollar' && !r.fill) s += K.txt(RX(0) - 9, RY + 2.800, '$', 7, '#4a2408'); if (r.kind === 'conv') s += K.txt(RX(r.L - 1) + 8, RY + 1.900, plural(r.small), r.small.length > 7 ? 3.900 : 5, '#4a2408', 'start'); else if (r.fill) s += K.txt(RX(r.L - 1) + 8, RY + 1.900, r.things, 5, '#4a2408', 'start'); else if (part && r.unit !== 'dollar') s += K.txt(RX(r.L - 1) + 8, RY + 1.900, plural(r.unit), 4, '#4a2408', 'start');
            if (go && r.kind === 'time' && +d.z.slice(-2).join('') > 59) s += D.text(50, 72.500, 'no such time!', 4.200, '#c2255c', 'middle', '#ffffff'); V.set(s);
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || go) return null; var i, left, v = at();
            if (part) { if (d.s !== r.each) return [d.s < r.each ? 46 : 18, 117]; if (d.k !== r.n) return d.k < r.n ? [73, 117] : [94, 117]; } else if (v !== r.to) { left = (r.to - v) * r.dir; if (left < 0) return [94, 117]; for (i = 0; i < r.tools.length; i++) if (r.tools[i] <= left) return [(r.tools.length === 3 ? 14.500 + i * 27 : 21 + i * 39) + 4, 117]; return null; }
            for (i = 0; i < r.L; i++) if (d.z[i] !== r.ans[i]) return [RX(i) + 2, RY + 7]; return null;
          },
          miss: function () {
            go = true; mood = 'wow'; X.wave += 1; var t, v = at(), said = d.z.join('').replace(/^0+(?=\d)/, ''), mm = +d.z.slice(-2).join(''); fx.shake(st, 1.200); fx.boom(st, 'splash', XX(v), Y, { n: 34, size: 1.200 }); fx.boom(st, 'bubble', XX(v), Y + 12, { n: 12 });
            if (r.kind === 'time' && mm > 59) t = mm + ' minutes? That is 1 hour and ' + (mm - 60) + ' minutes!'; else if (part && d.s !== r.each) t = 'One hop is one ' + r.thing + '. Is it the right size?'; else if (part && d.k !== r.n) t = r.fill ? 'Hop until Kelpie reaches the jug flag.' : 'One hop for each ' + r.thing + ': ' + r.n + ' hops.'; else if (v !== r.to) t = r.kind === 'time' ? 'Splash! That trip was ' + (tagOf(v - r.from) || 'no hop at all') + '.' : 'Splash! Check your hops again.';
            else t = d.z.join('') === r.miss.join('') && r.kind === 'conv' ? 'Those are not all ' + plural(r.small) + '. Look at the rope!' : 'The hops are right! Now read the rope again.'; X.say(t); X.later(5000, function () { rest(); X.say(X.askFor()); });
          },
          win: function () {
            mood = 'happy'; go = true; if (X.memo.crew.length < 4) X.memo.crew.push(['🦀', '🐚', '🐡', '🦐'][X.memo.crew.length]); X.say('Land ho! Kelpie found an island!'); fx.boom(st, 'splash', XX(at()), Y, { n: 46, size: 1.400 }); fx.boom(st, 'bubble', 50, 92, { n: 22 });
            X.sk.after(480, function () { fx.punch(st, clip(XX(at()), 20, 80), Y, 1.070); fx.boom(st, 'confetti', 50, 70, { n: 46, colors: ['#ffd23f', '#ff6fa0', '#5fd0a4', '#ffffff'] }); }); if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#5fd0a4', '#ff8a5c']);
          }
        };
      }
    });
    function spotOf(r, d) { return r.kind === 'part' ? d.s * d.k : d.legs.reduce(function (a, b) { return a + b; }, r.from); }
    // how many hops of each size make the trip, biggest first
    function hopsOf(r) { if (r.kind === 'part') return [r.n]; var left = Math.abs(r.to - r.from); return r.tools.map(function (t) { var n = Math.floor(left / t); left -= n * t; return n; }); }
  });
})();
