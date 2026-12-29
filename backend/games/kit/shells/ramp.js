/* Sidekick game shell: ramp. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ ramp
     Skate Ramp, for slope as "up for every 1 over". A skater wants to roll up to a platform. The child builds one
     ramp piece: for every 1 step over, how far up? The ramp is that piece again and again.

       to: [4, 8]                    the platform is 4 over and 8 up from the ground corner: 2 up for every 1 over
       from: [1, 2], to: [3, 8]      the ramp starts on a low platform: the CHANGE is 2 over and 6 up, so 3
       trap: 0.5                     the steepness the known slip builds

     A miss plays out: the skater sails over the platform or bonks into its side. The game starts with play: pick
     a skater and push off three times (`play: false` skips it). Teaching fades: rounds 1 and 2 draw the whole ramp
     while the child turns the dial (round 1 also marks the "over" and the "up"); after that only one piece shows
     until the skater goes.

     Round keys: to [over, up] (over 1 to 9, up 1 to 8), from [over, up] (optional), trap; the steepness and the
                 trap must be a multiple of 0.5 up to 8; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), skaters (six emoji). */
  S.shell.add('ramp', function (spec) {
    var C = 7.4, X0 = 14, Y0 = 62, fmt = function (v) { return v % 1 ? (v > 1 ? Math.floor(v) + '½' : '½') : String(v); };
    return K.build('ramp', spec, {
      picks: ['🐶', '🐱', '🐸', '🐵', '🐼', '🦊'], pickKey: 'skaters', pickLabel: 'Pick this skater', lines: ['Pick your skater!', 'Push off! Tap 3 times.'], intro: 'Pick a skater. Push off!',
      host: '🧢', hostLabel: 'The skate coach', bg: 'linear-gradient(#e3f4ff 0%, #cfe8d8 100%)', emoji: '🛹', done: 'The whole park is built!', last: 'Last ramp. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var pt = function (p) { return Array.isArray(p) && p.length === 2 && p.every(function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0; }); }, half = function (v) { return typeof v === 'number' && v > 0 && v <= 8 && (v * 2) % 1 === 0; };
        var f = o.from || [0, 0];
        if (!pt(o.to) || !pt(f) || o.to[0] > 9 || o.to[1] > 8 || o.to[0] <= f[0] || o.to[1] <= f[1]) fail('ramp', name + ' needs `to`: [over, up], further over and higher than `from`');
        var s = (o.to[1] - f[1]) / (o.to[0] - f[0]);
        if (!half(s) || !half(o.trap) || o.trap === s) fail('ramp', name + ' needs a steepness that is a multiple of 0.5, and a `trap` that is not it');
        return { from: f, to: o.to, lifted: !!o.from, run: o.to[0] - f[0], rise: o.to[1] - f[1], s: s, trap: o.trap };
      },
      data: function () { return { s: 0 }; },
      say: function (G) { return G.r.lifted ? 'Drag the ramp up. Make it run from the low platform to the high one.' : 'Drag the ramp up. Make it reach the platform.'; },
      ask: function (G) { var r = G.r; return G.teach >= 2 ? r.run + ' over, ' + r.rise + ' up. How far up in just 1 over?' : r.lifted ? 'Platform to platform! How far up in just 1 over?' : 'Reach the flag! How far up in just 1 over?'; }, action: 'Go!',
      win: function (G) { var r = G.r; return 'Yes! ' + r.rise + ' up ÷ ' + r.run + ' over = ' + fmt(r.s) + ' up for every 1 over.'; },
      why: function (G) { var r = G.r; return r.lifted && r.trap === r.to[1] / r.to[0] ? 'Count from where the ramp STARTS: ' + r.run + ' over and ' + r.rise + ' up.' : 'Steepness is UP shared by OVER: ' + r.rise + ' ÷ ' + r.run + '. Not the other way round.'; },
      how: function (G) { var r = G.r; return ['Pull the white grip up, or tap + ½. A ramp grows!', { at: 1, say: 'The little step shows how far up in 1 over.' }, { at: r.s * 2, say: r.lifted ? 'It runs from platform to platform. Go!' : 'The ramp meets the flag. Go!' }]; },
      lesson: function (G) { var r = G.r, n = r.s * 2, end = r.run === 1 ? 'It is only 1 step over, so all ' + r.rise + ' up go into it.' : fmt(r.s) + ' up, again and again, ' + r.run + ' times. That is ' + r.rise + ' up!'; return r.lifted ? ['Count from the low platform, not from the corner.', { at: 1, say: 'From there it is ' + r.run + ' over and ' + r.rise + ' up. ' + r.rise + ' ÷ ' + r.run + ' = ' + fmt(r.s) + '.' }, { at: n, say: end }] : ['The flag is ' + r.run + ' steps over and ' + r.rise + ' steps up.', { at: 1, say: 'Share the up between the steps: ' + r.rise + ' ÷ ' + r.run + ' = ' + fmt(r.s) + '.' }, { at: n, say: end }]; },
      steps: function (G, slip) { return [{ tap: 'more', times: (slip ? G.r.trap : G.r.s) * 2 }]; },
      check: function (r, d) { return d.s === r.s; }, trap: function (r, d) { return d.s === r.trap; },
      ready: function (r, d) { return d.s > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, ran = false, gx = function (i) { return X0 + i * C; }, gy = function (j) { return Y0 - j * C; }, sx = gx, sy = function (j) { return 27 + gy(j); };
        var park = X.g(st.sprite({ html: '', w: 100, h: 66, x: 50, y: 60, z: 3, label: 'The skate park' })); park.el.style.pointerEvents = 'none';
        var who = X.play({ emoji: X.pick(), size: 8.5, x: sx(r.from[0]) - 2, y: sy(r.from[1]) - 5, keep: true, label: 'Your skater', onTap: function () { st.burst(sx(r.from[0]) + 6, sy(r.from[1]) - 4, ['💨']); }, after: function (sp) { sp.pop(); } });
        var read = X.g(st.sprite({ html: '', w: 62, h: 10, x: 50, y: 98.5, z: 6, label: 'Your ramp piece' })); read.el.style.pointerEvents = 'none';
        var turn = function (dv) { return function () { var v = d.s + dv; if (v < 0 || v > 8) { sound('no'); read.shake(); return; } d.s = v; d.moved = v > 0; ran = false; who.el.style.transition = 'none'; who.moveTo(sx(r.from[0]) - 2, sy(r.from[1]) - 5, { jump: true }); sound(dv > 0 ? 'pop' : 'tick'); }; };
        X.key('less', '− ½', 22, 30, false, 'Half a step less steep', turn(-0.5), 5.4, 111); X.key('more', '+ ½', 66, 48, true, 'Half a step steeper', turn(0.5), 5.4, 111);
        K.touch(st, { x: 4, y: 27, w: 92, h: 62, z: 5, on: function () { return X.started() && !X.won() && !ran; }, value: function () { return d.s; }, inc: 'more', dec: 'less', dir: 'v', at: function () { return [sx(r.from[0] + 1), sy(r.from[1] + Math.min(d.s, 8 - r.from[1])) - (r.lifted ? 5 : 0)]; }, want: function (x, y) { if (r.lifted) y += 5; var run = Math.max(1, (x - X0) / C - r.from[0]), up = (Y0 + 27 - y) / C - r.from[1]; return Math.max(0, Math.min(8, Math.round(2 * up / run) / 2)); } });
        var ride = function (hit) { var endX = hit ? r.to[0] : Math.min(r.to[0], r.from[0] + (8.6 - r.from[1]) / Math.max(d.s, 0.01)), endY = r.from[1] + d.s * (endX - r.from[0]); who.el.style.transition = 'left 1s ease-in, top 1s ease-in'; who.moveTo(sx(endX) + (hit ? 4 : 0), sy(Math.min(endY, 8.6)) - 5); };
        return {
          picked: function () { who.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', i, whole = X.teach >= 1 || X.help || ran || X.won(), marks = X.teach >= 2 || X.help || X.won(), f = r.from, t = r.to, len = whole ? Math.min(9 - f[0], d.s ? (8.6 - f[1]) / d.s : 9) : 1;
            for (i = 0; i <= 9; i++) out += '<line x1="' + gx(i) + '" y1="' + gy(0) + '" x2="' + gx(i) + '" y2="' + gy(8) + '" stroke="rgba(31,45,58,.13)" stroke-width=".3"/>';
            for (i = 0; i <= 8; i++) out += '<line x1="' + gx(0) + '" y1="' + gy(i) + '" x2="' + gx(9) + '" y2="' + gy(i) + '" stroke="rgba(31,45,58,.13)" stroke-width=".3"/>';
            out += '<line x1="' + gx(0) + '" y1="' + gy(0) + '" x2="' + gx(9) + '" y2="' + gy(0) + '" stroke="' + K.LINE + '" stroke-width=".7"/>';
            for (i = 0; i <= 9; i++) out += K.txt(gx(i), gy(0) + 3.4, i, 2.7, '#5c6b78');
            for (i = 1; i <= 8; i++) out += K.txt(gx(0) - 1.6, gy(i) + 1, i, 2.7, '#5c6b78', 'end');
            var plat = function (p, c) { return '<rect x="' + gx(p[0]) + '" y="' + gy(p[1]) + '" width="' + C * 1.3 + '" height="2.2" rx=".8" fill="' + c + '" stroke="' + K.LINE + '" stroke-width=".4"/><line x1="' + (gx(p[0]) + C * 0.65) + '" y1="' + (gy(p[1]) + 2.2) + '" x2="' + (gx(p[0]) + C * 0.65) + '" y2="' + gy(0) + '" stroke="' + K.LINE + '" stroke-width=".5"/>'; };
            out += plat(t, '#ffd45c') + K.txt(gx(t[0]) + C * 0.65, gy(t[1]) - 1.6, '🏁', 4.4);
            if (r.lifted) out += '<rect x="' + (gx(f[0]) - C * 1.3) + '" y="' + gy(f[1]) + '" width="' + C * 1.3 + '" height="2.2" rx=".8" fill="#9ad0ff" stroke="' + K.LINE + '" stroke-width=".4"/>';
            if (marks) { out += '<path d="M' + gx(f[0]) + ' ' + gy(f[1]) + ' H' + gx(t[0]) + ' V' + gy(t[1]) + '" fill="none" stroke="#1c7ed6" stroke-width=".6" stroke-dasharray="1.6 1.2"/>' + K.txt((gx(f[0]) + gx(t[0])) / 2, gy(f[1]) + (f[1] ? 4.2 : -1.3), r.run + ' over', 3.3, '#1c7ed6') + K.txt(gx(t[0]) + 1.4, (gy(f[1]) + gy(t[1])) / 2 + 1, r.rise + ' up', 3.3, '#1c7ed6', 'start'); }
            if (d.s > 0) {
              out += '<path d="M' + gx(f[0]) + ' ' + gy(f[1]) + ' L' + gx(f[0] + len) + ' ' + gy(f[1] + d.s * len) + '" stroke="#e8590c" stroke-width="1.5" stroke-linecap="round"/>';
              out += '<path d="M' + gx(f[0]) + ' ' + gy(f[1]) + ' H' + gx(f[0] + 1) + ' V' + gy(f[1] + Math.min(d.s, 8.6 - f[1])) + '" fill="none" stroke="#e8590c" stroke-width=".5"/>';
            }
            park.set({ html: X.started() ? '<svg viewBox="0 0 100 66" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 66 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.3cqw/1 Fredoka,sans-serif;color:#ffd45c">for every 1 over: ' + (d.s ? fmt(d.s) : '?') + ' up</div>', w: 62, h: 10 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.s === r.s) return null; return d.s < r.s ? [70, 118] : [25, 118]; },
          miss: function () { ran = true; ride(false); X.say(X.solo ? (d.s > r.s ? 'Whee! Right over the top.' : 'Bonk! Too flat.') : d.s > r.s ? 'Whee! Too steep. Right over the top!' : 'Bonk! Too flat. It hits the side.'); X.later(5200, function () { ran = false; who.el.style.transition = 'none'; who.moveTo(sx(r.from[0]) - 2, sy(r.from[1]) - 5, { jump: true }); X.say(X.askFor()); }); },
          win: function () { ran = true; ride(true); st.burst(sx(r.to[0]) + 4, sy(r.to[1]) - 8, ['🎉', '⭐']); X.say('Landed it! ' + fmt(r.s) + ' up for every 1 over.'); }
        };
      }
    });
  });
})();
