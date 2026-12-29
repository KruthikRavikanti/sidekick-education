/* Sidekick game shell: ramp. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;

  /* ------------------------------------------------------------------ ramp
     Skate Ramp, for slope as "up for every 1 over". A skater wants to get onto a roof. The child pulls up ONE wooden
     ramp piece: for every 1 step over, how far up? The ramp is that piece again and again, up to the wall. Every
     floor of the house is 1 up, so the rise can be counted in windows.

       to: [4, 8]                    the roof is 4 over and 8 up from the ground corner: 2 up for every 1 over
       from: [1, 2], to: [3, 8]      the ramp starts on a low roof: the CHANGE is 2 over and 6 up, so 3
       trap: 0.5                     the steepness the known slip builds

     A miss plays out: too steep and the skater sails over the roof and out of the picture; too flat and he bonks into the
     wall, and whoever lives on that floor opens the window. The game starts with play: pick a skater and push off three
     times (`play: false` skips it). Teaching fades: rounds 1 and 2 show the whole ramp while the child pulls (round 1
     also marks the "over" and the "up"); after that only one piece shows until the skater goes, and then the other
     pieces drop into place. A pigeon more watches from the wire after every landing.

     Round keys: to [over, up] (over 1 to 9, up 1 to 8), from [over, up] (optional), trap; the steepness and the
                 trap must be a multiple of 0.5 up to 8; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), skaters (six emoji). */
  var WOOD = ['#ffd9a0', '#e0a35c', '#8a5426'], WALL = [['#ff9f7a', '#d9644f'], ['#8fd3c8', '#3f9a94'], ['#ffd37a', '#e09a3c'], ['#c7a6ff', '#8462cf'], ['#ff9fc0', '#c95784'], ['#9cc4ff', '#5681d6']];
  var T = K.look('ramp', { sound: 'pluck|2', fx: 'vroom', sleek: { bg: ['#25184a', '#5a2f6b'], acc: '#ffcf4a', acc2: '#4de2c5', pattern: 'none', crew: { style: 'beanie', gear: 'none', skin: '#8d5a3b', top: '#ff6b5e' } }, art: function (p) {
    var H = p.T, o = p.top, g = P.grad(['#241748', '#5b2f78', '#c4557f', '#ff9a6b', '#ffd08a']), s = g.def + D.rect(0, 0, 100, H, g.url), i, x, w, h, r = 5, y = o + 62;
    for (i = 0; i < 34; i++) s += D.circ(p.rnd() * 100, p.rnd() * (o + 14), 0.15 + p.rnd() * 0.35, '#ffffff', 'opacity="' + (0.3 + p.rnd() * 0.6).toFixed(2) + '"');
    s += P.glow(82, o + 50, 34, '#ffe9a8', 0.7) + D.circ(82, o + 50, 10, '#fff0c0');
    // the town, far away
    for (x = -2; x < 100; x += w) { r = (r * 73 + 41) % 101; w = 7 + r % 7; h = 10 + (r * 7) % 20; s += D.rect(x, y - h, w + 0.4, h + 4, '#6b3a78', 0, 'opacity=".55"'); for (i = 0; i < 5; i++) if ((r + i * 3) % 4 === 0) s += D.rect(x + 1.4 + (i % 2) * 2.6, y - h + 2 + i * 2.6, 1.2, 1.4, '#ffd98a', 0, 'opacity=".6"'); }
    // the yard: asphalt with a painted line
    s += D.rect(0, y, 100, H - y, '#3a2a5c') + D.rect(0, y, 100, 1, '#7a5a9c'); for (i = 0; i < 7; i++) s += D.rect(3 + i * 15, y + 31.5, 9, 0.9, '#ffcf4a', 0.4, 'opacity=".5"'); return s;
  } });
  // the skater on his board, wheels at (0, 0)
  var rider = function (e) { return '<svg viewBox="-6 -9.6 12 12" style="width:100%;height:100%;overflow:visible">' + D.pic(e, 0, -5.2, 8.4) + D.path('M-5.4 -1.9q.8 1 2 1h6.800q1.200 0 2 -1', 'none', 'stroke="#ff6b5e" stroke-width="1.100"') + D.circ(-2.8, 0.2, 0.9, '#ffffff') + D.circ(2.8, 0.2, 0.9, '#ffffff') + '</svg>'; };
  var GUEST = ['👵', '👨‍🍳', '🧔', '👴', '🐈'];

  S.shell.add('ramp', function (spec) {
    var C = 7.4, X0 = 14, Y0 = 89, fmt = function (v) { return v % 1 ? (v > 1 ? Math.floor(v) + '½' : '½') : String(v); };
    return K.build('ramp', spec, {
      picks: ['🐶', '🐱', '🐸', '🐵', '🐼', '🦊'], pickKey: 'skaters', pickLabel: 'Pick this skater', lines: ['Pick your skater!', 'Push off! Tap 3 times.'], intro: 'Pick a skater. Push off!',
      host: '🧢', hostLabel: 'The skate coach', emoji: '🛹', done: 'Every roof in town is yours!', last: 'Last ramp. You can do it!', askSize: 4.1, pickY: 104, cheerAt: [40, 36],
      read: function (o, name) {
        var pt = function (p) { return Array.isArray(p) && p.length === 2 && p.every(function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0; }); }, half = function (v) { return typeof v === 'number' && v > 0 && v <= 8 && (v * 2) % 1 === 0; };
        var f = o.from || [0, 0];
        if (!pt(o.to) || !pt(f) || o.to[0] > 9 || o.to[1] > 8 || o.to[0] <= f[0] || o.to[1] <= f[1]) fail('ramp', name + ' needs `to`: [over, up], further over and higher than `from`');
        var s = (o.to[1] - f[1]) / (o.to[0] - f[0]);
        if (!half(s) || !half(o.trap) || o.trap === s) fail('ramp', name + ' needs a steepness that is a multiple of 0.5, and a `trap` that is not it');
        return { from: f, to: o.to, lifted: !!o.from, run: o.to[0] - f[0], rise: o.to[1] - f[1], s: s, trap: o.trap };
      },
      data: function () { return { s: 0 }; },
      say: function (G) { return G.r.lifted ? 'Pull the ramp piece up. It has to run from the low roof to the high one.' : 'Pull the ramp piece up. The whole ramp has to reach the roof.'; },
      ask: function (G) { var r = G.r; return G.teach >= 2 ? r.run + ' over, ' + r.rise + ' up. How far up in just 1 over?' : r.lifted ? 'Roof to roof! How far up in just 1 over?' : 'Up to the flag! How far up in just 1 over?'; }, action: 'Go!',
      win: function (G) { var r = G.r; return 'Yes! ' + r.rise + ' up ÷ ' + r.run + ' over = ' + fmt(r.s) + ' up for every 1 over.'; },
      why: function (G) { var r = G.r; return r.lifted && r.trap === r.to[1] / r.to[0] ? 'Count from where the ramp STARTS: ' + r.run + ' over and ' + r.rise + ' up.' : 'Steepness is UP shared by OVER: ' + r.rise + ' ÷ ' + r.run + '. Not the other way round.'; },
      how: function (G) { var r = G.r; return ['Pull the first piece up. Every other piece copies it!', { at: 1, say: 'The gold step shows how far up in 1 over.' }, { at: r.s * 2, say: r.lifted ? 'It runs from roof to roof. Go!' : 'The ramp meets the roof. Go!' }]; },
      lesson: function (G) { var r = G.r, n = r.s * 2, end = r.run === 1 ? 'It is only 1 step over, so all ' + r.rise + ' up go into it.' : fmt(r.s) + ' up, again and again, ' + r.run + ' times. That is ' + r.rise + ' up!'; return r.lifted ? ['Count from the low roof, not from the corner.', { at: 1, say: 'From there it is ' + r.run + ' over and ' + r.rise + ' up. ' + r.rise + ' ÷ ' + r.run + ' = ' + fmt(r.s) + '.' }, { at: n, say: end }] : ['The flag is ' + r.run + ' steps over and ' + r.rise + ' floors up.', { at: 1, say: 'Share the up between the steps: ' + r.rise + ' ÷ ' + r.run + ' = ' + fmt(r.s) + '.' }, { at: n, say: end }]; },
      steps: function (G, slip) { return [{ tap: 'more', times: (slip ? G.r.trap : G.r.s) * 2 }]; },
      check: function (r, d) { return d.s === r.s; }, trap: function (r, d) { return d.s === r.trap; },
      ready: function (r, d) { return d.s > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, f = r.from, t = r.to, V = K.view(X, 0, 22, 100, 78, 3, true), ran = false, taps = 0, helped = X.help, BOWL = [[50, 82, 0], [42, 79.5, 24], [58, 79.5, -24]], drop = 9, bonk = -1, run = 0, sx = function (i) { return X0 + i * C; }, sy = function (j) { return Y0 - j * C; };
        var who = X.play({ html: rider(X.pick()), w: X.gate ? 24 : 11, h: X.gate ? 24 : 11, x: X.gate ? 50 : sx(f[0]) - 3, y: X.gate ? 82 : sy(f[1]) - 5, keep: true, label: 'Your skater', hand: [58, 94], onTap: function (n) { taps = n; sound('pop'); fx.boom(st, 'smoke', BOWL[n - 1][0], BOWL[n - 1][1] + 9, { n: 6 + n * 4 }); if (n < 3) { who.turn(BOWL[n][2]); who.moveTo(BOWL[n][0], BOWL[n][1]); } }, after: function (sp) { sp.pop(); sound('pop'); } });
        var read = X.g(st.sprite({ html: '', w: 62, h: 9, x: 50, y: 99, z: 6, label: 'Your ramp piece' })); read.el.style.pointerEvents = 'none';
        var home = function () { run += 1; ran = false; bonk = -1; drop = 9; who.el.style.transition = 'none'; who.el.style.opacity = 1; who.turn(0); who.moveTo(sx(f[0]) - 3, sy(f[1]) - 5, { jump: true }); };
        var turn = function (dv) { return function () { if (ran) helped = true; var v = d.s + dv; if (v < 0 || v > 8) { sound('no'); read.shake(); return; } d.s = v; d.moved = v > 0; home(); sound(dv > 0 ? 'pop' : 'tick'); }; };
        X.key('less', '− ½', 22, 30, false, 'Half a step less steep', turn(-0.5), 5.4, 112); X.key('more', '+ ½', 66, 48, true, 'Half a step steeper', turn(0.5), 5.4, 112);
        K.touch(st, { x: 4, y: 27, w: 92, h: 63, z: 5, on: function () { return X.started() && !X.won() && !ran; }, value: function () { return d.s; }, inc: 'more', dec: 'less', dir: 'v', at: function () { return [sx(f[0] + 1), sy(f[1] + Math.min(d.s, 8 - f[1]))]; }, want: function (x, y) { var n = Math.max(1, (x - X0) / C - f[0]), up = (Y0 - y) / C - f[1]; return Math.max(0, Math.min(8, Math.round(2 * up / n) / 2)); } });
        var tween = function (ms, fn, then) { var me = run, t0 = null; if (fx.calm) { fn(1); then(); return; } var go = function (q) { if (me !== run || !st.el.isConnected) return; if (t0 == null) t0 = q; var k = Math.min(1, (q - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else then(); }; window.requestAnimationFrame(go); };
        // the other pieces drop into place, then he rides: up the ramp, and on to wherever it leads
        var ride = function (then) {
          var top = Math.min(r.run, (8.9 - f[1]) / d.s), ang = Math.atan(d.s) * 57.3, hit = f[1] + d.s * r.run, over = hit > t[1]; run += 1; ran = true; bonk = -1; if (X.teach < 1 && !helped && !fx.calm) drop = 1; who.el.style.transition = 'none';
          var on = function (x) { who.moveTo(sx(f[0] + x), sy(f[1] + d.s * x) - 5, { jump: true }); }, go = function () { who.turn(-Math.min(62, ang)); tween(850, function (k) { on(top * k * k); }, end); };
          var end = function () {
            who.turn(0); if (hit === t[1]) { tween(320, function (k) { who.moveTo(sx(t[0]) + 9 * k, sy(t[1]) - 5 - Math.sin(k * Math.PI) * 6, { jump: true }); }, then); return; }
            if (!over) { bonk = hit; sound('chop'); fx.shake(st, 1); fx.boom(st, 'star', sx(t[0]), sy(hit) - 3, { n: 12 }); tween(420, function (k) { who.turn(-200 * k); who.moveTo(sx(t[0]) - 4 - 5 * k, sy(hit) - 5 + (sy(f[1]) - sy(hit)) * k * k, { jump: true }); }, function () { who.turn(-180); then(); }); return; }
            sound('toot'); var x0 = sx(f[0] + top), y0 = sy(f[1] + d.s * top) - 5; tween(900, function (k) { who.turn(-360 * k); who.el.style.opacity = k < 0.7 ? 1 : (1 - k) / 0.3; who.moveTo(Math.min(94, x0 + 70 * k), Math.max(6, y0 - Math.sin(k * 2.2) * 16), { jump: true }); }, function () { who.el.style.opacity = 0; who.turn(0); then(); });
          };
          if (X.teach >= 1 || helped || fx.calm) { drop = 9; X.draw(); go(); return; }
          var next = function (i) { if (i >= r.run) { drop = 9; X.draw(); go(); return; } drop = i + 1; sound('chop'); X.draw(); tween(110, function () {}, function () { next(i + 1); }); }; next(1);
        };
        /* ---------- the picture */
        var house = function (x, w, n, c, flag) {   // one floor is 1 up
          var g = P.grad([c[0], c[1]], 'flat'), y = sy(n), s = g.def + D.rect(x, y, w, Y0 - y, g.url) + D.rect(x - 0.6, y - 0.9, w + 1.2, 1.5, P.dark(c[1], 0.25), 0.5), i, j, cols = w > 12 ? 2 : 1, ww = 4;
          for (i = 0; i < n; i++) { s += i ? D.line(x, sy(i), x + w, sy(i), P.dark(c[1], 0.12), 0.35) : ''; for (j = 0; j < cols; j++) { var wx = x + (j + 0.5) * w / cols - ww / 2, lit = (i * 3 + j * 5 + n) % 4 !== 1; s += D.rect(wx, sy(i + 1) + 1.7, ww, 4.2, lit ? '#ffe7a0' : '#4b3470', 0.5, 'stroke="' + P.dark(c[1], 0.3) + '" stroke-width=".4"') + D.line(wx + ww / 2, sy(i + 1) + 1.7, wx + ww / 2, sy(i + 1) + 5.9, P.dark(c[1], 0.3), 0.3); } }
          if (flag) s += D.line(x + w - 2.4, y - 0.6, x + w - 2.4, y - 8, '#ffffff', 0.6) + D.path('M' + (x + w - 2.4) + ' ' + (y - 8) + 'l-6 1.900 6 1.900z', '#ff5d73', X.won() ? 'class="k-shake" style="animation-iteration-count:infinite"' : ''); return s;
        };
        var piece = function (i, first) {   // piece number i: a wedge of planks on posts
          var x = sx(f[0] + i), x1 = x + C, y = sy(f[1] + d.s * i), y1 = sy(f[1] + d.s * (i + 1)), b = sy(f[1]), cut = y1 < 21 ? (y - 21) / (y - y1) : 1; x1 = x + C * cut; y1 = y + (y1 - y) * cut;
          return '<g' + (ran && !first && drop < 9 && i === drop - 1 ? ' class="k-fall"' : '') + '>' + D.poly([[x, b], [x, y], [x1, y1], [x1, b]], first ? '#ffcf4a' : WOOD[1], 'opacity="' + (first ? 0.42 : 0.34) + '"') + D.line(x1, y1 + 0.6, x1, b, first ? '#ffcf4a' : WOOD[2], 0.9) + (i ? D.line(x, b, x1, (y + b) / 2, WOOD[2], 0.45, 'opacity=".7"') : '') + D.line(x, y, x1, y1, WOOD[2], 2.3) + D.line(x, y - 0.3, x1, y1 - 0.3, first ? '#ffe08a' : WOOD[0], 1.4) + D.circ(x1, y1 - 0.2, 0.55, WOOD[2]) + '</g>';
        };
        return {
          picked: function () { who.set({ html: rider(X.pick()), w: 24, h: 24 }); },
          begin: function () { who.set({ html: rider(X.pick()), w: 11, h: 11 }); home(); },
          draw: function () {
            var s = '', i, whole = X.teach >= 1 || helped || (ran && drop >= 9), marks = X.teach >= 2 || ((X.help || X.won()) && drop >= 9), n = whole ? r.run : ran ? drop : 1, soft = 'rgba(255,255,255,.2)', w = Math.min(17, 98 - sx(t[0]));
            if (!X.started()) {   // the bowl, to warm up in
              V.set(D.path('M4 52Q8 95 50 95T96 52V100H4z', WOOD[2]) + D.path('M4 52Q8 95 50 95T96 52', 'none', 'stroke="' + WOOD[1] + '" stroke-width="4"') + D.path('M4 51Q8 94 50 94T96 51', 'none', 'stroke="' + WOOD[0] + '" stroke-width="1.400"') + [16, 30, 44, 56, 70, 84].map(function (q) { return D.line(q, 97, q, 100, WOOD[1], 0.6); }).join('') + D.rect(1, 49.500, 8, 2, '#4de2c5', 0.8) + D.rect(91, 49.500, 8, 2, '#4de2c5', 0.8)); return;
            }
            s += D.rect(sx(0) - 5.5, sy(8) - 2.6, C * 9 + 8, C * 8 + 8.4, 'rgba(24,14,52,.5)', 2);
            for (i = 0; i <= 9; i++) s += D.line(sx(i), sy(0), sx(i), sy(8), soft, 0.3); for (i = 0; i <= 8; i++) s += D.line(sx(0), sy(i), sx(9), sy(i), soft, 0.3);
            if (r.lifted && f[1] > 0) s += house(sx(f[0]) - Math.min(9.6, f[0] * C), Math.min(9.6, f[0] * C), f[1], WALL[(X.index + 3) % 6]);
            s += house(sx(t[0]), w, t[1], WALL[X.index % 6], true);
            if (bonk >= 0) { var by = Math.min(sy(bonk) - 1, sy(1) + 4); s += D.rect(sx(t[0]) + 0.8, by - 5.4, 9.4, 9, '#fff3c4', 1, 'stroke="#ffffff" stroke-width=".8"') + D.pic(GUEST[X.index % 5], sx(t[0]) + 5.5, by - 0.8, 8, 'class="k-pop"'); }
            s += D.line(sx(0), sy(0), sx(9), sy(0), '#ffffff', 0.7);
            for (i = 0; i <= 9; i++) s += D.text(sx(i), sy(0) + 3.7, i, 2.9, '#ffffff', 'middle', '#25184a'); for (i = 1; i <= 8; i++) s += K.txt(sx(0) - 1.6, sy(i) + 1, i, 2.9, '#ffffff', 'end');
            if (d.s > 0) for (i = n - 1; i >= 0; i--) if (f[1] + d.s * i < 9) s += piece(i, i === 0);
            if (marks) s += D.path('M' + sx(f[0]) + ' ' + sy(f[1]) + 'H' + sx(t[0]) + 'V' + sy(t[1]), 'none', 'stroke="#4de2c5" stroke-width=".8" stroke-dasharray="1.6 1.2"') + D.text(sx(t[0]) - 1.6, sy(f[1]) - (r.run <= 3 && d.s < 1 ? 9 : 1.5), r.run + ' over', 3.7, '#8ff5e4', 'end', '#25184a') + D.text(sx(t[0]) - 1.6, (sy(f[1]) + sy(t[1])) / 2 + 1, r.rise + ' up', 3.7, '#8ff5e4', 'end', '#25184a');
            // the wire, and everybody who has seen a landing
            s += D.path('M66 30q17 5 34 1', 'none', 'stroke="#140c30" stroke-width=".5"'); for (i = 0; i < X.index + (X.won() ? 1 : 0); i++) s += D.pic('🐦', 70 + i * 6, [29.4, 30.3, 30.8, 30.8, 30.4, 29.8][i], 5, X.won() ? 'class="k-bob" style="animation-delay:-' + i * 0.17 + 's"' : '');
            V.set(s);
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#25184a;border:.5cqw solid #ffcf4a;border-radius:99px;font:700 4.3cqw/1 Lexend,Fredoka,sans-serif;color:#ffcf4a">for every 1 over: ' + (d.s ? fmt(d.s) : '?') + ' up</div>', w: 62, h: 9 });
          },
          point: function () { if (ran || !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.s === r.s) return null; return d.s < r.s ? [70, 118] : [25, 118]; },
          miss: function () {
            var hit = f[1] + d.s * r.run, over = d.s > r.s; ride(function () { X.draw(); });
            X.say(over ? (X.solo ? 'Whee! Right over the roof. Bye!' : 'Whee! Too steep. Right over the roof!') : X.solo ? 'Bonk! Somebody opens a window.' : 'Bonk! Only ' + fmt(hit) + ' up. The roof is ' + t[1] + ' up.');
            X.later(5200, function () { helped = true; home(); X.say(X.askFor()); });
          },
          win: function () { ride(function () { sound('ding'); fx.boom(st, 'confetti', sx(t[0]) + 7, sy(t[1]) - 4, { n: 40, colors: ['#ffcf4a', '#ff6b5e', '#4de2c5', '#ffffff'] }); fx.boom(st, 'star', sx(t[0]) + 7, sy(t[1]) - 6, { n: 14 }); if (X.index === X.total - 1) fx.finale(X, ['#ffcf4a', '#ff6b5e', '#4de2c5', '#ffffff']); }); X.say('Landed it! ' + fmt(r.s) + ' up for every 1 over.'); }
        };
      }
    });
  });
})();
