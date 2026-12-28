/* Sidekick game shell: zip. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ zip
     Zip Line Rescue, for the Pythagorean theorem. An animal is stuck on top of a tower. A zip line runs from the
     top to a landing pad on the ground, so the tower, the ground and the rope make a right triangle.
     Give two of the three and the child dials the third:

       tower: 3, far: 4            how long is the rope?  (5)
       tower: 6, rope: 10          how far away is the landing pad?  (8)
       far: 12, rope: 13           how tall is the tower?  (5)
       trap: 7                     the number the known slip dials

     A miss plays out: the rope is too short and twangs, or too long and sags into the pond. The game starts with
     play: pick who to rescue and wave three times (`play: false` skips it). Teaching fades: round 1 writes out
     "side × side" for the two known sides and what the dial makes, and draws the rope as the dial turns; round 2
     draws the rope but leaves the sums to the child; then nothing.

     Round keys: two of tower, far, rope (they must make a right triangle with whole sides up to 20), trap;
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), friends (six emoji). */
  S.shell.add('zip', function (spec) {
    var NAME = { tower: 'tower', far: 'ground', rope: 'rope' }, hits = function (v) { var f = Math.floor((v - 1) / 5); return f + v - 5 * f; };
    return K.build('zip', spec, {
      picks: ['🐱', '🐶', '🐹', '🐰', '🐼', '🐨'], pickKey: 'friends', pickLabel: 'Rescue this friend', lines: ['Pick who to rescue!', 'Wave to them! Tap 3 times.'], intro: 'Pick who to rescue. Wave!',
      host: '🧑‍🚒', hostLabel: 'The rescue chief', bg: 'linear-gradient(#dff3ff 0%, #c9ecd0 100%)', emoji: '🪢', done: 'Everyone is safe on the ground!', last: 'Last rescue. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 1 && v <= 30; }, have = ['tower', 'far', 'rope'].filter(function (k) { return o[k] != null; }), find = ['tower', 'far', 'rope'].filter(function (k) { return o[k] == null; })[0];
        if (have.length !== 2 || !have.every(function (k) { return int(o[k]); })) fail('zip', name + ' needs exactly two of `tower`, `far`, `rope`');
        var v = find === 'rope' ? Math.sqrt(o.tower * o.tower + o.far * o.far) : Math.sqrt(o.rope * o.rope - (find === 'far' ? o.tower * o.tower : o.far * o.far));
        if (!(v > 0) || v % 1 || v > 20 || !int(o.trap) || o.trap === v) fail('zip', name + ': the three sides must be whole numbers up to 20, and the `trap` must not be the answer');
        var t = { tower: o.tower, far: o.far, rope: o.rope }; t[find] = v;
        return { find: find, tower: t.tower, far: t.far, rope: t.rope, ans: v, trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return { rope: 'The rope runs from the tower top to the pad. How long must it be?', far: 'The rope is cut already. How far away does the pad go?', tower: 'How tall is the tower?' }[G.r.find]; },
      ask: function (G) { var r = G.r; return r.find === 'rope' ? r.tower + ' up, ' + r.far + ' over. How long is the rope?' : r.find === 'far' ? r.tower + ' up, rope ' + r.rope + '. How far over is the pad?' : r.far + ' over, rope ' + r.rope + '. How far up is the tower?'; }, action: 'Zip!',
      win: function (G) { var r = G.r; return 'Yes! ' + r.tower + '×' + r.tower + ' + ' + r.far + '×' + r.far + ' = ' + r.rope * r.rope + ' = ' + r.rope + '×' + r.rope + '.'; },
      why: function (G) { var r = G.r; return r.find === 'rope' ? 'Do not add the sides. Add their squares: tower × tower + ground × ground = rope × rope.' : 'The rope is the longest side. Start from rope × rope and take away the side you know × itself.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r; return r.find === 'rope' ? ['The tower goes ' + r.tower + ' up. The pad is ' + r.far + ' over.', { at: 1, say: 'Make the rope longer until it just reaches the pad.' }] : r.find === 'far' ? ['The rope is cut: ' + r.rope + ' long. The tower is ' + r.tower + ' tall.', { at: 1, say: 'Move the pad out until the rope pulls tight.' }] : ['The rope is cut: ' + r.rope + ' long. The pad is ' + r.far + ' over.', { at: 1, say: 'Build the tower up until the rope pulls tight.' }]; },
      lesson: function (G) {
        var r = G.r, sq = function (v) { return v + '×' + v + ' = ' + v * v; }, end = hits(r.ans), k = r.find === 'far' ? r.tower : r.far;
        if (r.find === 'rope') return [r.tower + ' + ' + r.far + ' is the long way: down, then over. The rope cuts the corner!', { at: 1, say: 'Use squares. ' + sq(r.tower) + ' and ' + sq(r.far) + '. Together ' + r.rope * r.rope + '.' }, { at: end, say: 'What times itself is ' + r.rope * r.rope + '? ' + r.rope + '×' + r.rope + '. So the rope is ' + r.rope + '.' }];
        return ['The rope is the longest side. It has the biggest square: ' + sq(r.rope) + '.', { at: 1, say: 'Take away the side you know: ' + r.rope * r.rope + ' − ' + k * k + ' = ' + r.ans * r.ans + '.' }, { at: end, say: 'What times itself is ' + r.ans * r.ans + '? ' + r.ans + '×' + r.ans + '. That is the ' + NAME[r.find] + '!' }];
      },
      // fives first, then one by one, so the squares can be seen climbing to the right one
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.ans, f = Math.floor((v - 1) / 5), out = []; if (f) out.push({ tap: 'five', times: f }); out.push({ tap: 'one', times: v - 5 * f }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hist = [], ran = false, u = Math.min(34 / r.tower, 62 / r.far, 7), bx = 14, by = 58;
        var view = X.g(st.sprite({ html: '', w: 100, h: 64, x: 50, y: 58, z: 3, label: 'The tower, the ground and the rope' })); view.el.style.pointerEvents = 'none';
        var read = X.g(st.sprite({ html: '', w: 56, h: 10, x: 50, y: 96, z: 6, label: 'Your number' })); read.el.style.pointerEvents = 'none';
        var who = X.play({ emoji: X.pick(), size: 8.5, x: bx, y: 26 + by - r.tower * u - 5, keep: true, label: 'Your friend on the tower', onTap: function () { st.burst(bx + 6, 26 + by - r.tower * u - 10, ['👋']); }, after: function (sp) { sp.pop(); } });
        var bump = function (dv) { return function () { if (d.n + dv > 30) { sound('no'); read.shake(); return; } hist.push(d.n); d.n += dv; d.moved = true; ran = false; home(); sound('pop'); read.pop(); }; };
        var home = function () { who.el.style.transition = 'none'; who.moveTo(bx, 26 + by - r.tower * u - 5, { jump: true }); };
        X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } d.n = hist.pop(); d.moved = d.n > 0; ran = false; home(); sound('tick'); }, 5, 109); X.key('five', '+5', 44, 34, true, 'Five more', bump(5), 5, 109); X.key('one', '+1', 81, 30, true, 'One more', bump(1), 5, 109); K.padNote(X, 109, 5, 1); K.tape(X, 96, { w: 56, cap: 30, set: function () { hist.push(d.n); ran = false; home(); } });
        return {
          picked: function () { who.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', live = (X.teach >= 1 || X.help || ran || X.won()) && d.n > 0, sums = X.teach >= 2 || X.help || X.won(), T = r.tower, F = r.far, R = r.rope, Td = live && r.find === 'tower' ? Math.min(d.n, 56 / u) : T, Fd = live && r.find === 'far' ? Math.min(d.n, 82 / u) : F, top = by - Td * u, px = bx + Fd * u, sq = function (v) { return v + '×' + v + ' = ' + v * v; };
            out += '<rect x="0" y="' + by + '" width="100" height="6" fill="#8fd19e"/><rect x="' + (bx - 3) + '" y="' + top + '" width="6" height="' + Td * u + '" fill="#c9a27a" stroke="' + K.LINE + '" stroke-width=".5"/><rect x="' + (px - 4) + '" y="' + (by - 1.4) + '" width="8" height="1.8" rx=".8" fill="#ffd45c" stroke="' + K.LINE + '" stroke-width=".4"/>';
            out += '<path d="M' + (bx + 3) + ' ' + (by - 3) + ' h3 v3" fill="none" stroke="' + K.LINE + '" stroke-width=".4"/>';
            out += K.txt(bx - 5, (top + by) / 2 + 1, r.find === 'tower' ? '?' : T, 4.4, r.find === 'tower' ? '#e8590c' : INK, 'end') + K.txt((bx + px) / 2, by + 4.6, r.find === 'far' ? '?' : F, 4.4, r.find === 'far' ? '#e8590c' : INK);
            var len = r.find === 'rope' ? d.n : R, gapLen = r.find === 'rope' ? R : Math.sqrt(Math.pow(r.find === 'tower' ? d.n : T, 2) + Math.pow(r.find === 'far' ? d.n : F, 2));
            if (!live) out += '<line x1="' + bx + '" y1="' + top + '" x2="' + px + '" y2="' + by + '" stroke="#e8590c" stroke-width=".8" stroke-dasharray="2 1.4"/>';
            else if (Math.abs(len - gapLen) < 0.01) out += '<line x1="' + bx + '" y1="' + top + '" x2="' + px + '" y2="' + by + '" stroke="#e8590c" stroke-width="1.2"/>';
            else if (len < gapLen) { var k = len / gapLen; out += '<line x1="' + bx + '" y1="' + top + '" x2="' + (bx + (px - bx) * k) + '" y2="' + (top + (by - top) * k) + '" stroke="#e8590c" stroke-width="1.2"/>' + K.txt(bx + (px - bx) * k + 2, top + (by - top) * k + 4, '✂️', 4); }
            else out += '<path d="M' + bx + ' ' + top + ' Q' + (bx + (px - bx) * 0.35) + ' ' + (by + Math.min(10, (len - gapLen) * 4)) + ' ' + px + ' ' + by + '" fill="none" stroke="#e8590c" stroke-width="1.2"/>';
            out += K.txt((bx + px) / 2 + 3, (top + by) / 2 - 3, r.find === 'rope' ? (d.n || '?') : R, 4.4, r.find === 'rope' ? '#e8590c' : INK, 'start');
            if (sums) { var mine = d.n ? sq(d.n) : '? × ?', rows = r.find === 'rope' ? ['tower: ' + sq(T), 'ground: ' + sq(F), 'together: ' + (T * T + F * F), 'your rope: ' + mine] : ['rope: ' + sq(R), NAME[r.find === 'far' ? 'tower' : 'far'] + ': ' + sq(r.find === 'far' ? T : F), 'what is left: ' + (R * R - (r.find === 'far' ? T * T : F * F)), 'yours: ' + mine];
              out += '<rect x="50" y="1" width="49" height="24" rx="2.4" fill="rgba(255,255,255,.94)" stroke="' + K.LINE + '" stroke-width=".4"/>' + rows.map(function (t, i) { return K.txt(52.4, 6.4 + i * 5.5, t, 3.9, i === 3 ? '#e8590c' : INK, 'start'); }).join(''); }
            if (X.started() && !X.won() && !ran) { who.el.style.transition = 'none'; who.moveTo(bx, 26 + top - 5, { jump: true }); }
            view.set({ html: X.started() ? '<svg viewBox="0 0 100 64" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 64 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.5cqw/1 Fredoka,sans-serif;color:#ffd45c">' + { rope: 'rope', far: 'pad is away', tower: 'tower' }[r.find] + ': ' + (d.n || '?') + '</div>', w: 56, h: 10 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; return d.n > r.ans ? [15, 116] : r.ans - d.n >= 5 ? [48, 116] : [85, 116]; },
          miss: function () { ran = true; var short = r.find === 'rope' ? d.n < r.ans : d.n > r.ans; who.shake(); X.say(short ? (X.solo ? 'Twang! The rope does not reach.' : 'Twang! The rope does not reach. Square the sides first.') : (X.solo ? 'Splash! The rope sags.' : 'Splash! The rope sags. Square the sides first.')); X.later(5200, function () { ran = false; X.say(X.askFor()); }); },
          win: function () { ran = true; who.el.style.transition = 'left 1.1s ease-in, top 1.1s ease-in'; who.moveTo(bx + r.far * u, 26 + by - 5); st.burst(bx + r.far * u, 26 + by - 10, ['🎉', '✨']); X.say('Wheee! Safe on the ground.'); }
        };
      }
    });
  });
})();
