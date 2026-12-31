/* Sidekick game shell: cloudcourt. Cloud on Probation: Nim, a rain cloud with a record, does community service (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   A unit rate is what ONE gets, when everybody gets the same. Three jobs, two pictures:
     kind: 'rain', a: 12, b: 4, one: 'cactus'       12 liters for 4 cacti. Squeeze Nim until ONE glass is right (3), then he drifts over all of them and gives each the same.
                                                    Too much for one: the first cactus gets a snorkel, the last ones dry out. Too little: he keeps the rest and sulks.
                                                    The trap is the subtraction, 12 − 4 = 8. a up to 300, b 2 to 9, the answer in steps of 1, 0.5 or 0.25
     kind: 'load', per: 3, b: 4, one: 'cactus'      the other way round: every cactus needs 3 liters, and there are 4. How much rain must Nim take along (12)?
                                                    The trap is the 3 for one, taken for all of them: the first drinks, the others dry out. per 1 to 30, up to 150 together
     kind: 'photo', a: 6, b: 2, of: ['picnic', 'week'], per: 'week'
                                                    a strip of his bad deeds: 6 ruined picnics in 2 weeks. Pull the camera frame until it holds ONE week, and shoot. The photo
                                                    becomes the sentence "3 picnics per week". The trap is the whole strip in one photo: "6 picnics per week".
                                                    per names which of the two is the ONE. Both ways round are fine: of: ['storm', 'chicken'], per: 'storm'
   Things for `one`: cactus, mushroom, roof, hour, plant. Things for `of`: picnic, week, page, day, hailstone, car, sock, line, storm, chicken, flash, night, umbrella, month.
   Round keys: kind, a, b; one; of, per; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), props (six emoji for his disguise), rounds (3 to 6). */
(function () {
  'use strict';
  // the warm-up answers a rub or a pull as well as a tap: that is what a finger does first
  var rub = function (X) { var q = X.stage.sprites.play, el = q && q.el, p = null, go = 0, got = 0; if (!el) return; el.addEventListener('pointerdown', function (e) { p = [e.clientX, e.clientY]; go = got = 0; }); el.addEventListener('pointermove', function (e) { if (!p) return; go += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); p = [e.clientX, e.clientY]; if (go > 80) { go = 0; got += 1; el.click(); } }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, function () { if (p && !got && go > 14) el.click(); p = null; }); }); };
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PLACE = 'rain', serial = 0;
  var ONE = { cactus: ['🌵', 'cactus', 'cacti'], mushroom: ['🍄', 'mushroom', 'mushrooms'], roof: ['🏠', 'roof', 'roofs'], hour: ['', 'hour', 'hours'], plant: ['🪴', 'plant', 'plants'] };
  var OF = { picnic: ['🧺', 'picnic', 'picnics'], week: ['📅', 'week', 'weeks'], page: ['📄', 'page', 'pages'], day: ['🌞', 'day', 'days'], hailstone: ['🧊', 'hailstone', 'hailstones'], car: ['🚗', 'car', 'cars'], sock: ['🧦', 'sock', 'socks'], line: ['👕', 'clothesline', 'clotheslines'], storm: ['⛈', 'storm', 'storms'], chicken: ['🐔', 'chicken', 'chickens'], flash: ['⚡', 'flash', 'flashes'], night: ['🌙', 'night', 'nights'], umbrella: ['🌂', 'umbrella', 'umbrellas'], month: ['📅', 'month', 'months'] };
  var nice = K.nice, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, cnt = function (v, w) { return nice(v) + ' ' + (v === 1 ? w[1] : w[2]); };
  // how many of the ONE are in the photo, in words: never 0.555556 storms
  var held = function (v, w) { return v % 1 === 0 ? cnt(v, w) : v < 1 ? 'only part of 1 ' + w[1] : 'more than ' + cnt(Math.floor(v), w); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- Nim. (x, y) is the middle of his flat bottom, 40 wide and 22 tall. full 0 to 1: how much rain is in him, so how dark and how heavy he is. o: prop, squeeze, look
  var nim = function (x, y, s, full, mood, o) {
    o = o || {}; var c = P.mix('#ffffff', '#51647d', Math.max(0, Math.min(1, full)) * 0.9 + 0.050), g = P.grad([P.light(c, 0.300), c, P.dark(c, 0.150)]), k = 0.860 + 0.140 * full, t = g.def, ink = full > 0.550 ? '#ffffff' : '#1c2a3a', wow = mood === 'wow', yay = mood === 'yay', sq = o.squeeze || 0;
    t += '<g transform="scale(' + (k * (1 - sq * 0.120)).toFixed(3) + ' ' + (k * (1 + sq * 0.080)).toFixed(3) + ')"><g fill="' + g.url + '"><circle cx="-12" cy="-7" r="7"/><circle cx="-5" cy="-13" r="8"/><circle cx="6" cy="-13.500" r="8.500"/><circle cx="13" cy="-7" r="7"/><rect x="-19" y="-9" width="39" height="9" rx="4.500"/></g>' + D.oval(-7, -18, 3.500, 1.500, '#ffffff', 'opacity=".45"');
    // the vest of the probation office
    t += D.path('M-18.600 -5.500h38.200q.4 5.500 -4.100 5.500h-30q-4.500 0 -4.100 -5.500z', '#ff7a1f') + D.rect(-18.300, -3.300, 37.600, 1.300, '#ffe45c') + D.rect(9, -5.200, 7, 4.600, '#ffffff', 0.600) + K.txt(12.500, -2.200, '0417', 2.500, '#1c2a3a');
    [-4.500, 4.500].forEach(function (e, i) { if (yay) t += D.path('M' + (e - 2) + ' -10.500q2 -2.600 4 0', 'none', 'stroke="' + ink + '" stroke-width="1.100"'); else t += D.oval(e, -10.800, 2.500, wow ? 2.700 : 2.300, '#ffffff') + D.circ(e + (o.look || 0), -10.600, wow ? 0.900 : 1.200, '#1c2a3a') + (wow ? '' : D.path('M' + (e - 2.700) + ' ' + (i ? -11.600 : -12.800) + 'L' + (e + 2.700) + ' ' + (i ? -12.800 : -11.600), 'none', 'stroke="' + (full > 0.550 ? '#26364a' : '#1c2a3a') + '" stroke-width="1.300"')); });
    t += wow ? D.oval(0, -7, 1.300, 1.500, '#1c2a3a') : D.path(yay ? 'M-2.500 -8q2.500 2.600 5 0' : 'M-2.200 -6.800q2.200 -1.200 4.400 0', 'none', 'stroke="' + ink + '" stroke-width=".9"');
    if (o.prop) t += D.pic(o.prop, 2, -23.500, 9.500); return P.at(x, y, s, t + '</g>', o.more);
  };
  var clock = function (x, y, r, h) { var a = h * 0.5236; return D.circ(x, y, r, '#ffffff', 'stroke="#ffb347" stroke-width="' + r * 0.250 + '"') + D.line(x, y, x, y - r * 0.680, '#1c2a3a', r * 0.140) + D.line(x, y, x + Math.sin(a) * r * 0.480, y - Math.cos(a) * r * 0.480, '#1c2a3a', r * 0.200); };
  // Judge Sunny: the sun, with a wig and very little patience. 20 wide
  var judge = function (x, y, s, mood) { var g = P.grad(['#fff0a8', '#ffcf3f', '#f59f1e'], 'ball'), t = g.def, i, wow = mood === 'wow'; for (i = 0; i < 12; i++) t += D.path('M-1.600 -9L0 -13L1.600 -9z', '#ffcf3f', 'transform="rotate(' + i * 30 + ')"'); t += D.circ(0, 0, 9.400, g.url); [-8.600, 8.600].forEach(function (e) { t += D.circ(e, -3, 2.600, '#ffffff') + D.circ(e * 1.040, 1, 2.600, '#ffffff') + D.circ(e * 1.020, 5, 2.600, '#ffffff'); }); t += D.path('M-9 -4q0 -7 9 -7t9 7q-4 -3.500 -9 -3.500t-9 3.500z', '#ffffff') + D.rect(-6.600, -2.600, 5.600, 3.400, '#1c2a3a', 1.300) + D.rect(1, -2.600, 5.600, 3.400, '#1c2a3a', 1.300) + D.line(-1.500, -1.600, 1.500, -1.600, '#1c2a3a', 0.900) + (wow ? D.oval(0, 5, 1.800, 2, '#8a3a12') : D.path(mood === 'yay' ? 'M-3 3.600q3 3 6 0' : 'M-3 5h6', 'none', 'stroke="#8a3a12" stroke-width="1"')); return P.at(x, y, s, t); };

  var T = K.look('cloudcourt', { sound: 'pluck|-4', fx: 'splash', host: '🌧', sleek: { bg: ['#12323c', '#3d7480'], acc: '#ff8a3d', acc2: '#8fdcff', pattern: 'none', crew: { style: 'cap', gear: 'glasses', skin: '#8d5a3b', top: '#ffb347' } },
    art: function (p) {
      var H = p.T, t = p.top, i, s, g;
      if (PLACE === 'photo') {   // the court house: wood, a lamp, files up to the ceiling
        g = P.grad(['#2a4d52', '#17333a']); s = g.def + D.rect(0, 0, 100, H, g.url); for (i = 0; i < 5; i++) s += D.rect(2 + i * 20, t + 40, 16, 60, 'rgba(255,255,255,.035)', 1.500, 'stroke="rgba(255,255,255,.07)" stroke-width=".5"');
        return s + D.rect(0, t + 83, 100, H, '#5b3a26') + D.rect(0, t + 82, 100, 2, '#8a5a3a') + P.glow(86, t + 30, 34, '#ffd98a', 0.350);
      }
      g = P.grad(['#1d4653', '#5b9aa0', '#f2c58e']); s = g.def + D.rect(0, 0, 100, H, g.url); var tall = [22, 34, 27, 40, 24, 36, 30, 21, 33];
      for (i = 0; i < 9; i++) s += D.rect(i * 12 - 4, t + 84 - tall[i], 11, tall[i], i % 2 ? '#2f6470' : '#37717c') + [0, 1, 2, 3, 4, 5].map(function (k) { var r = (i * 7 + k * 5) % 9; return r < 5 && k * 6 + 4 < tall[i] ? D.rect(i * 12 - 2 + (r % 3) * 2.800, t + 87 - tall[i] + k * 6, 1.700, 2.400, '#ffd98a', 0.300, 'opacity=".75"') : ''; }).join('');
      return s + D.rect(0, t + 88, 100, H, '#2a2f3c') + D.rect(0, t + 86.500, 100, 2.500, '#8d97a8') + D.rect(0, t + 89, 100, 1, '#1b202b');
    } });

  var bigOf = function (r) { return r.step < 1 ? 1 : (r.load ? r.ans : r.a) > 40 ? 10 : 5; };
  var KIND = {
    // ------------------------------------------------------------------ squeeze him: how much rain does ONE get?
    rain: {
      read: function (o, no) {
        var one = o.one || 'cactus', a = o.a, b = o.b; if (!ONE[one]) no('knows one: ' + Object.keys(ONE).join(', ')); if (!int(a, 1, 300) || !int(b, 2, 9) || a === b) no('needs `a` (1 to 300 liters) and `b` (2 to 9), not the same');
        var ans = nice(a / b), step = ans % 1 === 0 ? 1 : ans * 2 % 1 === 0 ? 0.5 : 0.25, trap = Math.abs(a - b); if (ans / step % 1) no('needs an answer in steps of 1, 0.5 or 0.25'); if (trap === ans) no('needs numbers where subtracting does not give the answer');
        return { a: a, b: b, one: one, w: ONE[one], ans: ans, trap: trap, step: step, max: Math.max(a, trap), sort: ans < 1 ? 'tiny' : step < 1 ? 'half' : 'whole' };
      },
      data: function () { return { n: 0 }; }, action: 'Let it rain', height: 122,
      say: function (r) { return 'Pull the cloud down to squeeze him. Fill the glass for one ' + r.w[1] + '.'; },
      ask: function (r) { return cnt(r.a, ['', 'liter', 'liters']) + ' of rain for ' + cnt(r.b, r.w) + '. Set the liters per ' + r.w[1] + '.'; },
      win: function (r) { return r.a + ' ÷ ' + r.b + ' = ' + r.ans + '. That is ' + cnt(r.ans, ['', 'liter', 'liters']) + ' per ' + r.w[1] + '.'; },
      why: function (r) { return Math.max(r.a, r.b) + ' − ' + Math.min(r.a, r.b) + ' only compares the two numbers. Share the ' + cnt(r.a, ['', 'liter', 'liters']) + ' out equally over ' + cnt(r.b, r.w) + '.'; },
      tell: function (r, d) { var all = nice(d.n * r.b); return d.n === r.trap ? null : r.b + ' × ' + nice(d.n) + ' = ' + all + '. ' + (all > r.a ? 'He only has ' + cnt(r.a, ['', 'liter', 'liters']) + '.' : 'He still has ' + cnt(nice(r.a - all), ['', 'liter', 'liters']) + '.'); },
      how: function (r) { return ['The glass in front is for ONE ' + r.w[1] + '.', 'Squeeze ' + r.ans + ' in. The dashed lines show the same for all.', r.b + ' of those use up all ' + r.a + '.']; },
      lesson: function (r) { return ['Per ' + r.w[1] + ' means: what does ONE get, if all get the same?', 'Share it out: ' + r.a + ' ÷ ' + r.b + ' = ' + r.ans + '.', 'Check it: ' + r.b + ' × ' + r.ans + ' = ' + r.a + '. Nothing is over.']; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, big = bigOf(r), k = Math.floor(v / big + 1e-9), m = Math.round((v - k * big) / r.step), out = []; if (k) out.push({ tap: 'big', times: k }); if (m) out.push({ tap: 'more', times: m }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, big = bigOf(r), gap = 90 / r.b, xs = [], i, GW = Math.min(9.500, gap * 0.780), GB = 98, GH = 32, L = !!r.load, u = GH / (L ? r.per * 1.350 : r.a), top = L ? r.per * 1.350 : r.a, tk = L ? r.per / 2 : r.a > 200 ? 50 : r.a > 80 ? 20 : r.a > 40 ? 10 : r.a > 20 ? 5 : r.a > 8 ? 2 : r.a > 3 ? 1 : 0.25, run = 0, got = null, at = 0, left = r.a, sq = 0, mood = 'calm', from = null;
        for (i = 0; i < r.b; i++) xs.push(5 + gap * (i + 0.500)); var cloudX = function (k) { return Math.max(19, Math.min(81, xs[k])); };
        var back = function () { if (got) { run += 1; got = null; at = 0; left = L ? d.n : r.a; mood = 'calm'; } }, set = function (v) { v = nice(v); if (v < 0 || v > r.max) { sound('no'); return; } back(); var up = v > d.n; d.n = v; d.moved = v > 0; sound(up ? 'pop' : 'tick'); sq = 1; X.sk.after(160, function () { sq = 0; paint(); }); if (L) { left = d.n; if (up) fx.boom(st, 'splash', cloudX(0), 34, { n: 7, size: 0.500 }); } else if (up) fx.boom(st, 'splash', xs[0], GB - Math.min(r.a, v) * u, { n: 7, size: 0.500 }); };
        [['less', '− ' + big, -big], ['lit', '− ' + r.step, -r.step], ['more', '+ ' + r.step, r.step], ['big', '+ ' + big, big]].forEach(function (q, j) { X.key(q[0], q[1], 14 + j * 24, 21.500, j > 1, (q[2] > 0 ? 'Squeeze: ' : 'Take back: ') + Math.abs(q[2]) + ' liters', function () { set(d.n + q[2]); }, 4.800, 113.500); });
        K.touch(st, { x: 1, y: 27, w: 60, h: 73, z: 11, dir: 'v', relative: true, on: function () { return X.started() && !X.won(); }, at: function () { return got ? null : [cloudX(0) + 16, 52]; }, start: function (p) { from = [d.n, p[1]]; }, value: function () { return d.n; }, want: function (x, y) { return nice(Math.max(0, Math.min(r.max, from[0] + Math.round((y - from[1]) / 3) * (r.max > 40 ? Math.ceil(r.max / 100) * 5 : r.step)))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var near = function (v) { return nice(Math.round(v / r.step) * r.step); };   // while it pours, no long decimals
        var paint = function () {
          var s = '', i, k, won = X.won(), help = X.demo || X.help || won, some = !L && (X.teach >= 1 || help), full = L ? Math.min(1, (got ? left : d.n) / r.ans) : left / r.a, cx = got ? at : cloudX(0), g = P.grad(['#bff0ff', '#4fb4e8', '#2b86c4']), z = Math.min(11, gap * 0.95); s += g.def;
          for (i = 0; i < r.b; i++) {
            var lv = got ? got[i] : i || L ? 0 : d.n, x = xs[i], full1 = GB - Math.min(top, lv) * u, dry = got && got.end && lv < (L ? r.per : Math.min(d.n, r.ans)) - 1e-6, wet = got && lv > (L ? r.per : r.ans) + 1e-6, y = full1;
            // behind the glass: who waits for the rain
            var who = r.one === 'hour' ? clock(x, GB - z * 0.55, z * 0.42, i + 1) : D.pic(dry ? '🥀' : r.w[0], x, GB - z * 0.52, z, dry ? 'class="k-shake"' : got && !wet && lv >= (L ? r.per : r.ans) - 1e-6 ? 'class="k-bob"' : '');
            s += D.rect(x - GW / 2, GB - GH - 2, GW, GH + 2, 'rgba(255,255,255,.13)', 1.200) + who + (lv > 0 ? D.rect(x - GW / 2 + 0.500, y, GW - 1, GB - y, g.url, 0.700, 'opacity=".72"') + D.rect(x - GW / 2 + 0.500, y, GW - 1, 0.700, '#ffffff', 0.300, 'opacity=".9"') : '') + (lv > top ? D.path('M' + (x - GW / 2) + ' ' + (y - 1) + 'q-3 1 -3 7M' + (x + GW / 2) + ' ' + (y - 1) + 'q3 1 3 7', 'none', 'stroke="#8fdcff" stroke-width="1.300"') : '') + (wet ? D.pic('🤿', x, y - 1.500, Math.min(8, GW), 'class="k-bob"') : '');
            if (L) s += D.line(x - GW / 2 - 0.800, GB - r.per * u, x + GW / 2 + 0.800, GB - r.per * u, '#ffe45c', 0.900) + ''; else for (k = 1; k * tk < r.a; k++) { var ty = GB - k * tk * u; s += D.line(x - GW / 2, ty, x - GW / 2 + 1.500, ty, 'rgba(255,255,255,.75)', 0.350); }
            if (some && !got && i && d.n) s += D.line(x - GW / 2 + 0.500, GB - Math.min(r.a, d.n) * u, x + GW / 2 - 0.500, GB - Math.min(r.a, d.n) * u, '#ffe45c', 0.800, 'stroke-dasharray="1.300 1.300"');
            s += D.path('M' + (x - GW / 2) + ' ' + (GB - GH - 2.500) + 'V' + GB + 'H' + (x + GW / 2) + 'V' + (GB - GH - 2.500), 'none', 'stroke="' + (!got && !i ? '#ffe45c' : '#ffffff') + '" stroke-width="' + (!got && !i ? 1.100 : 0.700) + '"');
            if (got ? (lv > 0 || got.end) : (!i && !L && d.n)) s += D.rect(x - Math.min(GW, 9) / 2, GB + 0.900, Math.min(GW, 9), 5.200, dry || wet ? '#ff8a3d' : '#12323c', 1) + K.txt(x, GB + 4.900, near(lv), String(near(lv)).length > 3 ? 3.200 : 4.200, dry || wet ? '#12323c' : '#ffffff');
          }
          if (!got) s += L ? K.txt(98, 60.600, r.per + ' L for each', 4.200, '#ffe45c', 'end') : K.txt(Math.max(1.500, xs[0] - GW / 2), 60.600, '1 ' + r.w[1], 4.200, '#ffe45c', 'start');
          if (help && !got && d.n && L) s += D.rect(47, 28, 50, 9.500, '#12323c', 2, 'stroke="#ffe45c" stroke-width=".6"') + K.txt(72, 34.500, d.n % r.per ? 'enough for ' + Math.floor(d.n / r.per) + ', and a bit' : 'enough for ' + cnt(d.n / r.per, r.w), 3.800, d.n === r.ans ? '#7dffb0' : '#ffffff');
          if (help && !got && d.n && !L) s += D.rect(47, 28, 50, 9.500, '#12323c', 2, 'stroke="#ffe45c" stroke-width=".6"') + K.txt(72, 34.700, r.b + ' × ' + nice(d.n) + ' = ' + nice(r.b * d.n) + ' L', 5, nice(r.b * d.n) === r.a ? '#7dffb0' : '#ffffff');
          if (got && got.pour != null) s += D.rect(got.pour - 1.300, 51, 2.600, GB - 53, '#8fdcff', 1.200, 'opacity=".75"') + D.rect(got.pour - 0.400, 51, 0.800, GB - 53, '#ffffff', 0.400, 'opacity=".7"'); else if (!got && sq && !L) s += D.rect(xs[0] - 1.200, 51, 2.400, GB - 53, '#8fdcff', 1.200, 'opacity=".75"');
          s += nim(cx, 51, 0.920, full, mood, { prop: X.pick(), squeeze: sq, look: got ? 0.600 : 0 });
          s += D.rect(cx + 14 > 82 ? cx - 32 : cx + 15.500, 40, 16, 7, 'rgba(18,50,60,.85)', 2) + K.txt((cx + 14 > 82 ? cx - 32 : cx + 15.500) + 8, 45.200, near(got ? left : L ? d.n : r.a) + ' L', 4.600, '#8fdcff'); V.set(s);
        };
        // he drifts over all of them and gives each the same, as long as there is any
        var go = function (then) {
          var me = run += 1, n = L ? r.per : d.n, i = 0; got = xs.map(function () { return 0; }); at = cloudX(0); left = L ? d.n : r.a; mood = 'calm'; sound('toot');
          var next = function () { if (me !== run) return; if (i >= r.b) { got.pour = null; got.end = true; then(); paint(); return; } var p0 = at, p1 = cloudX(i); tween(X, i ? 260 : 60, function (k) { if (me !== run) return; at = p0 + (p1 - p0) * k; paint(); }, function () { if (me !== run) return; var give = nice(Math.min(n, left)), l0 = left; if (give <= 0) { i += 1; next(); return; } got.pour = xs[i]; sound('pop'); tween(X, 330, function (k) { if (me !== run) return; got[i] = give * k; left = l0 - give * k; paint(); }, function () { if (me !== run) return; got[i] = give; left = nice(l0 - give); got.pour = null; fx.boom(st, 'splash', xs[i], GB - give * u, { n: 10, size: 0.600 }); i += 1; paint(); next(); }); }); }; next();
        };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [cloudX(0) + 18, 54] : null; var v = nice(r.ans - d.n); return !v ? null : v >= big ? [88, 120] : v > 0 ? [64, 120] : v <= -big ? [16, 120] : [40, 120]; },
          miss: function () {
            go(function () { sound('no'); var dry = got.filter(function (v) { return v < (L ? r.per : 0) + 1e-6 && v !== (L ? r.per : -1); }).length; if (L && d.n < r.ans) { mood = 'wow'; X.say('Empty already! ' + cnt(dry, r.w) + (dry === 1 ? ' is' : ' are') + ' still thirsty.'); } else if (L) { fx.boom(st, 'smoke', at, 40, { n: 12, colors: ['#51647d', '#6f8096'] }); X.say('He still holds ' + cnt(left, ['', 'liter', 'liters']) + '. That goes in his file.'); } else if (d.n > r.ans) { mood = 'wow'; X.say(r.one === 'hour' ? 'A flood in hour one. After that, nothing.' : dry ? 'A pool for the first one. ' + cnt(dry, r.w) + ' got nothing.' : 'The last one came up short.'); } else { mood = 'calm'; fx.boom(st, 'smoke', at, 40, { n: 12, colors: ['#51647d', '#6f8096'] }); fx.shake(st, 0.700); X.say('He still holds ' + cnt(left, ['', 'liter', 'liters']) + '. That goes in his file.'); } });
            X.later(7000 + r.b * 300, function () { back(); X.say(X.askFor()); });
          },
          win: function () { go(function () { mood = 'yay'; sound('ding'); fx.boom(st, 'confetti', 50, 92, { n: 46 }); X.say(['Empty, light, and almost sorry.', 'One hour of service done. Sign here.', 'The probation office is stunned.', 'He says it was the wind. It was him.', 'Record cleared. Mostly.'][X.index % 5]); }); } };
      }
    },
    // ------------------------------------------------------------------ the other way round: so much for each one, how much for all?
    load: {
      read: function (o, no) { var one = o.one || 'cactus', p = o.per, b = o.b; if (!ONE[one]) no('knows one: ' + Object.keys(ONE).join(', ')); if (!int(p, 1, 30) || !int(b, 2, 9) || p * b > 150) no('needs `per` (1 to 30 liters for one) and `b` (2 to 9), up to 150 together'); return { load: true, per: p, a: p * b, b: b, one: one, w: ONE[one], ans: p * b, trap: p, step: 1, max: Math.ceil(p * b * 1.4), sort: 'load' }; },
      data: function () { return { n: 0 }; }, action: 'Let it rain', height: 122,
      say: function (r) { return 'Pull the cloud down to fill him up. He must bring enough for all of them.'; },
      ask: function (r) { return r.per + ' liters per ' + r.w[1] + ', and ' + cnt(r.b, r.w) + '. How many liters must he bring?'; },
      win: function (r) { return r.b + ' × ' + r.per + ' = ' + r.ans + '. That is ' + r.per + ' for each ' + r.w[1] + '.'; },
      why: function (r) { return r.per + ' liters is only for ONE ' + r.w[1] + '. There are ' + r.b + ' of them.'; },
      tell: function (r, d) { return d.n === r.trap ? null : cnt(d.n, ['', 'liter', 'liters']) + (d.n < r.ans ? ' is enough for only ' + cnt(Math.floor(d.n / r.per), r.w) + '.' : ' is more than ' + cnt(r.b, r.w) + ' can drink.'); },
      how: function (r) { return ['Every ' + r.w[1] + ' wants its glass full up to the yellow line.', 'Fill Nim with enough for all ' + r.b + '.', 'Then let it rain!']; },
      lesson: function (r) { return [r.per + ' liters per ' + r.w[1] + ' means: ' + r.per + ' for EACH one.', 'There are ' + r.b + ', so ' + r.b + ' times ' + r.per + '.', r.b + ' × ' + r.per + ' = ' + r.ans + ' liters for all.']; },
      steps: function (r, slip) { return KIND.rain.steps(r, slip); }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V) { return KIND.rain.scene(X, V); }
    },
    // ------------------------------------------------------------------ evidence: one photo has to show exactly ONE week
    photo: {
      read: function (o, no) {
        var of = o.of || [], p = of.indexOf(o.per); if (!OF[of[0]] || !OF[of[1]] || of[0] === of[1]) no('needs `of`: two of ' + Object.keys(OF).join(', ')); if (p < 0) no('needs `per`: one of the two in `of`'); if (!int(o.a, 1, 60) || !int(o.b, 1, 60)) no('needs `a` and `b` (1 to 60)');
        var c = [o.a, o.b], ones = c[p], all = c[1 - p]; if (ones < 2 || ones > 9 || all % ones || all === ones) no('needs 2 to 9 of the `per` thing, and a whole number for each of them'); return { c: c, w: [OF[of[0]], OF[of[1]]], p: p, ones: ones, all: all, ans: all / ones, O: OF[of[p]], A: OF[of[1 - p]], time: /^(week|day|night|month)$/.test(o.per), sort: 'photo ' + (p ? 'second' : 'first') };
      },
      data: function () { return { j: 0 }; }, action: 'Take the photo', height: 122,
      say: function (r) { return 'Pull the frame until the photo shows exactly what the sentence says.'; },
      ask: function (r) { return cnt(r.c[0], r.w[0]) + (r.p && r.time ? ' in ' : ', ') + cnt(r.c[1], r.w[1]) + '. How many ' + r.A[2] + ' per ' + r.O[1] + '?'; },
      win: function (r) { return cnt(r.ans, r.A) + ' per ' + r.O[1] + ': ' + r.all + ' ÷ ' + r.ones + ' = ' + r.ans + ' for each ' + r.O[1] + '.'; },
      why: function (r) { return 'That photo shows all ' + r.ones + ' ' + r.O[2] + '. “Per ' + r.O[1] + '” means for just one ' + r.O[1] + '.'; },
      tell: function (r, d) { if (d.j === r.all) return null; var v = nice(d.j / r.ans); return 'That photo shows ' + held(v, r.O) + '. “Per ' + r.O[1] + '” needs exactly 1.'; },
      how: function (r) { return ['“Per ' + r.O[1] + '” means: for ONE ' + r.O[1] + '.', 'Pull the frame until it holds one ' + r.O[1] + '.', 'Count the ' + r.A[2] + ' in it: ' + r.ans + '.']; },
      lesson: function (r) { return ['The word after “per” is the ONE. Here: one ' + r.O[1] + '.', 'Share the ' + r.all + ' ' + r.A[2] + ' over ' + r.ones + ' ' + r.O[2] + '.', r.all + ' ÷ ' + r.ones + ' = ' + r.ans + '. So ' + cnt(r.ans, r.A) + ' for each ' + r.O[1] + '.']; },
      steps: function (r, slip) { return slip ? [{ tap: 'whole' }] : [{ tap: 'wide', times: r.ans }]; },
      check: function (r, d) { return d.j === r.ans; }, trap: function (r, d) { return d.j === r.all; }, ready: function (r, d) { return d.j > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, X0 = 7, W = 86, N = r.all, u = W / N, run = 0, res = null, mood = 'calm', jm = 'calm', from = null, RY = [57, 71.500], shots = X.memo.shots || (X.memo.shots = []);
        var back = function () { if (res) { run += 1; res = null; mood = 'calm'; jm = 'calm'; } }, set = function (v) { if (v < 0 || v > N) { sound('no'); return; } back(); if (v === d.j) return; d.j = v; d.moved = v > 0; sound('tick'); };
        X.key('slim', '− 1', 14.500, 25, false, 'The frame a bit smaller', function () { set(d.j - 1); }, 5, 113.500); X.key('wide', '+ 1', 43, 28, true, 'The frame a bit wider', function () { set(d.j + 1); }, 5, 113.500); X.key('whole', 'Whole strip', 79, 38, false, 'The whole strip in one photo', function () { set(N); }, 4.400, 113.500);
        K.touch(st, { x: 2, y: 45, w: 96, h: 38, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return res ? null : [X0 + d.j * u, 64]; }, value: function () { return d.j; }, want: function (x) { return Math.max(0, Math.min(N, Math.round((x - X0) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var paint = function () {
          var s = '', i, k, won = X.won(), help = X.demo || X.help || won, some = X.teach >= 1 || help, fx1 = X0 + d.j * u, v1 = nice(d.j / r.ans);
          // the statement: one number is missing, and the photo fills it in
          s += D.rect(3, 26.500, 75, 13.500, '#fffaf0', 1.200, 'stroke="#d9cba8" stroke-width=".5"') + D.rect(5.500, 28.500, 14, 9.500, d.j ? '#fff1c9' : '#f3ead2', 1, 'stroke="#c28b3a" stroke-width=".6" stroke-dasharray="1.400 1"') + K.txt(12.500, 35.700, d.j || '?', 6.600, '#1c2a3a') + K.txt(22, 35.200, (d.j === 1 ? r.A[1] : r.A[2]) + ' per ' + r.O[1], Math.min(5.200, 86 / (r.A[2].length + r.O[1].length + 5)), '#1c2a3a', 'start') + (won ? '' : '');
          s += judge(89, 34, 0.640, jm);
          // the strip: what he did, and when
          s += D.rect(2, 46, 96, 36, '#0e2229', 1.500); for (i = 0; i < 24; i++) s += D.rect(3.400 + i * 4, 47, 2.200, 1.800, 'rgba(255,255,255,.55)', 0.400) + D.rect(3.400 + i * 4, 79.200, 2.200, 1.800, 'rgba(255,255,255,.55)', 0.400);
          [0, 1].forEach(function (q) { var n = r.c[q], w = r.w[q], y = RY[q], per = q === r.p, hide = per && !some, z = Math.min(n > 14 ? 6.400 : 9.500, W / n * (n > 14 ? 1.850 : 0.960)); s += D.rect(X0, y - 6, W, 12, per ? 'rgba(255,138,61,.20)' : 'rgba(143,220,255,.14)', 1);
            if (hide) s += D.pic(w[0], X0 + 7, y, 8, 'opacity=".85"') + K.txt(X0 + W - 2, y + 1.800, cnt(n, w), 4.200, '#ffcfa8', 'end'); else for (k = 0; k < n; k++) { s += D.pic(w[0], X0 + (k + 0.500) * W / n, y + (n > 14 ? (k % 2 ? 2.700 : -2.700) : 0), z); if (per && k) s += D.line(X0 + k * W / n, y - 6, X0 + k * W / n, y + 6, '#ff8a3d', 0.500, 'stroke-dasharray="1 1"'); } });
          // the camera frame
          if (d.j) { s += D.rect(fx1, 46, Math.max(0, 98 - fx1), 36, 'rgba(6,16,20,.62)', 0) + D.rect(X0 - 1, 49.500, d.j * u + 2, 29, 'none', 1, 'stroke="#ffe45c" stroke-width="1.300"') + D.circ(X0 + 1.500, 52, 0.900, '#ff4d4d', 'class="k-glow"'); }
          else s += D.path('M' + (X0 - 1) + ' 49.500V78.500', 'none', 'stroke="#ffe45c" stroke-width="1.600"') + D.arrow(X0 + 5, 64, X0 + 17, 64, '#ffe45c', 1.200, 'class="k-glow"');
          s += K.txt(4, 44.600, cnt(r.c[0], r.w[0]) + (r.p && r.time ? ' in ' : ', ') + cnt(r.c[1], r.w[1]), 4, T.soft, 'start') + (help && d.j ? K.txt(97, 44.600, (v1 % 1 ? '' : 'in the frame: ') + held(v1, r.O), 4, v1 === 1 ? '#7dffb0' : '#ffe45c', 'end') : '');
          if (won && res && res.ok) s += '<g class="k-pop"><g transform="rotate(-9 72 64)">' + D.rect(56, 57, 32, 14, 'rgba(6,16,20,.75)', 1.800, 'stroke="#7dffb0" stroke-width="1.400"') + K.txt(72, 67.300, 'TRUE', 9, '#7dffb0') + '</g></g>';
          // the bench: Nim, and the photos so far. When he says too much, his bad deeds pile up
          s += D.rect(29, 87, 68, 17, '#46301f', 1.200); shots.forEach(function (q, i) { s += '<g transform="rotate(' + [-5, 4, -3, 6, -4][i % 5] + ' ' + (38 + i * 12.500) + ' 95)">' + D.rect(32.500 + i * 12.500, 87.500, 11, 13.500, '#ffffff', 0.500) + D.rect(33.500 + i * 12.500, 88.500, 9, 7.500, '#0e2229') + D.pic(q[0], 38 + i * 12.500, 92.300, 6) + K.txt(38 + i * 12.500, 100.200, q[1], 4.200, '#1c2a3a') + '</g>'; });
          if (res && res.pile) for (i = 0; i < Math.min(res.pile, 60); i++) s += D.pic(r.A[0], 30 + (i * 0.618 % 1) * 66, 86 + (i * 7 % 17), 8, 'class="k-pop" style="animation-delay:' + i * 25 + 'ms"');
          s += nim(16, 102, 0.640, won ? 0.150 : 0.750, mood, { prop: X.pick() }); V.set(s);
        };
        var click = function (then) { var me = run += 1; res = {}; sound('chop'); fx.flash(st, '#ffffff'); fx.boom(st, 'spark', X0 + d.j * u / 2, 64, { n: 14, colors: ['#ffffff', '#ffe45c'] }); paint(); X.sk.after(520, function () { if (me === run) { then(); paint(); } }); };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [X0 + d.j * u + 2, 66] : null; return d.j < r.ans ? [46, 120] : d.j > r.ans ? [16, 120] : null; },
          miss: function () { var j = d.j, all = j * r.ones; click(function () { sound('no'); jm = 'wow'; mood = 'wow'; res = { pile: j > r.ans ? all : 0 }; X.say(j > r.ans ? 'Judge: ' + cnt(j, r.A) + ' EVERY ' + r.O[1] + '? Then he did ' + all + ', not ' + r.all + '!' : 'Judge: only ' + cnt(j, r.A) + ' per ' + r.O[1] + '? He did more than that.'); if (j > r.ans) fx.shake(st, 1.100); }); X.later(6800, function () { back(); X.say(X.askFor()); }); },
          win: function () { click(function () { res.ok = true; jm = 'yay'; mood = 'yay'; sound('ding'); shots.push([r.A[0], r.ans]); if (shots.length > 5) shots.shift(); fx.boom(st, 'confetti', 60, 90, { n: 40 }); X.say(['Judge: finally, an honest cloud.', 'Judge: that I can believe.', 'Judge: noted. Do not do it again.', 'Judge: clear photo, clear words.', 'Judge: case closed. Go be a sunset.'][X.index % 5]); }); } };
      }
    }
  };

  S.shell.add('cloudcourt', function (spec) {
    PLACE = (spec.rounds || [{}])[0].kind === 'photo' ? 'photo' : 'rain'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('cloudcourt', spec, {
      picks: ['🕶', '🎩', '🧢', '🧣', '🎧', '👑'], pickKey: 'props', pickLabel: 'His disguise', lines: ['Pick a disguise for the photo in his file.', 'Wring him out. Tap 3 times.'], intro: 'Pick a disguise. Then wring him out.',
      host: '🌧', hostLabel: 'The probation officer', emoji: '🌧️', done: 'Probation over. The forecast is nervous.', last: 'Last case. No help this time.', askSize: 4, cheerAt: [50, 60], height: 122,
      read: function (o, nm) { var no = function (t) { fail('cloudcourt', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: rain, load or photo'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 99, 3), n = 0, toy = function () { return '<svg viewBox="-26 -30 52 34" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + nim(0, 0, 1.150, 1 - n * 0.320, n < 3 ? (n ? 'wow' : 'calm') : 'yay', { prop: X.pick(), squeeze: n % 2 }) + '</svg>'; };
        X.play({ html: toy(), w: 78, h: 51, x: 50, y: 62, label: 'Nim, the cloud', hand: [56, 72], onTap: function (k, s) { n = k; X.sk.after(10, function () { s.set({ html: toy(), w: 78, h: 51 }); }); fx.boom(X.stage, 'splash', 50, 86, { n: 20 + k * 8, size: 1.200 }); fx.punch(X.stage, 50, 62, 1.030); } }); rub(X);
        var V0 = K.view(X, 0, 24, 100, 99, 3, true), H = KIND[X.r.kind].scene(X, V), draw = H.draw, win = H.win; H.draw = function () { V0.set(X.step() === 0 ? nim(50, 84, 1.700, 1, 'calm', {}) : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(), w: 78, h: 51 }); };
        H.win = function () { win(); if (X.solo) X.sk.after(1500, function () { fx.finale(X, ['#ff8a3d', '#8fdcff', '#ffe45c', '#ffffff']); }); };
        return H;
      }
    });
  });
})();
