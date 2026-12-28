/* Sidekick game shell: ladybug. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ ladybug
     Ladybug Spots, for the parts of a number. A ladybug wants a number of spots in all, shared over two wings.

       whole: 7, part: 3      the left wing already has 3 spots. The child gives the right wing the rest (4).
                              `whole: 10` is the partners-of-ten game. trap: the right wing in the known slip (7).
       split: 5               both wings are empty and both have buttons. Any two parts that make 5 are right,
                              but not a way already used in this game: "Find a new way to make 5!"
                              trap: [left, right] of the known slip, like [3, 3].

     A miss plays out: the ladybug counts her spots ("That makes 10. I want 7!") and flies in a circle.
     The game starts with play: pick a wing color and tickle the ladybug three times (`play: false` skips it).
     Teaching fades: round 1 writes the number sentence as the spots change (3 + 4 = 7), round 2 writes it with a
     question mark (3 + ? = 7), then nothing until a miss.

     Round keys: whole (2 to 10) and part, or split (2 to 10); trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6). */
  var HUES = { '🔴': '#f25c54', '🟠': '#ff9f43', '🟡': '#ffd45c', '🟢': '#7ccf6b', '🔵': '#6ec6ff', '🟣': '#b48cf2' };
  S.shell.add('ladybug', function (spec) {
    return K.build('ladybug', spec, {
      picks: ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'], pickKey: 'colors', pickLabel: 'Pick this wing color', lines: ['Pick a wing color!', 'Tickle the ladybug! Tap 3 times.'], intro: 'Pick a color. Tickle the ladybug!',
      ear: true, host: '🦋', hostLabel: 'A butterfly friend', bg: 'linear-gradient(#e9f9d9 0%, #c9eeb0 100%)', emoji: '🐞', done: 'Every ladybug has her spots!', last: 'Last ladybug. You can do it!',
      star: function () { return '🐞'; },
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; };
        if (o.split != null) {
          if (!int(o.split) || o.split < 2 || o.split > 10 || !Array.isArray(o.trap) || o.trap.length !== 2 || !o.trap.every(function (v) { return int(v) && v >= 0 && v <= 10; }) || o.trap[0] + o.trap[1] === o.split || o.trap[0] + o.trap[1] === 0) fail('ladybug', name + ' needs `split` (2 to 10) and a `trap`: [left, right] that does not make it');
          return { free: true, n: o.split, part: 0, trap: o.trap };
        }
        if (!int(o.whole) || o.whole < 2 || o.whole > 10 || !int(o.part) || o.part < 0 || o.part >= o.whole || !int(o.trap) || o.trap < 0 || o.trap > 10 || o.trap === o.whole - o.part) fail('ladybug', name + ' needs `whole` (2 to 10), a smaller `part`, and a `trap` for the right wing that is not the answer');
        return { free: false, n: o.whole, part: o.part, trap: [o.part, o.trap] };
      },
      data: function (G) { return { l: G.r.part, r: 0, fresh: true }; },
      say: function (G) { return G.r.free ? 'Tap the wings to add spots. Make ' + G.r.n + ' in all, in a new way.' : 'Tap the other wing to add spots. She needs ' + G.r.n + ' in all.'; },
      ask: function (G) { return G.r.free ? 'A new way to make ' + G.r.n + ', please!' : 'I want ' + G.r.n + ' spots in all!'; }, action: 'Fly!',
      win: function (G) { return G.r.free ? 'Yes! That is a way to make ' + G.r.n + '.' : 'Yes! ' + G.r.part + ' and ' + (G.r.n - G.r.part) + ' make ' + G.r.n + '.'; },
      why: function (G) { return G.r.free ? 'Count the spots on both wings together. They must make ' + G.r.n + '.' : 'Start at ' + G.r.part + ' and count up to ' + G.r.n + '. How many did you count?'; },
      how: function (G) { var r = G.r; return r.free ? ['Both wings are empty. She wants ' + r.n + ' spots in all.', { at: 1, say: 'Tap a wing, or + spot. Then fill the other wing too.' }, { at: r.n, say: 'Two parts, ' + r.n + ' in all. Fly!' }] : ['This wing has ' + r.part + (r.part === 1 ? ' spot. ' : ' spots. ') + 'She wants ' + r.n + ' in all.', { at: 1, say: 'Tap + spot, or the other wing, until both make ' + r.n + '.' }]; },
      lesson: function (G) {
        var r = G.r, l = r.part, on = [], i; if (r.free) { l = 0; this.steps(G, false).forEach(function (s) { if (s.tap === 'moreL') l = s.times; }); } for (i = l + (r.free ? 1 : 2); i <= r.n; i++) on.push(i);
        if (r.free) return ['Two wings, two parts. Put some spots here first.', { at: l, say: 'That is ' + l + '. Now the other wing: ' + on.join(', ') + '.' }, { at: r.n, say: l + ' and ' + (r.n - l) + ' make ' + r.n + '. Move one over: ' + (l > 1 ? (l - 1) + ' and ' + (r.n - l + 1) : (l + 1) + ' and ' + (r.n - l - 1)) + ' do too!' }];
        return ['She has ' + l + '. Do not count them again. Start at ' + l + '.', { at: 1, say: 'One more makes ' + (l + 1) + '.' + (on.length ? ' Count on: ' + on.join(', ') + '.' : ' Stop!') }, { at: r.n - l, say: 'How many did we add? ' + (r.n - l) + '!' }];
      },
      steps: function (G, slip) {
        var r = G.r, used = (G.memo.used || {})[r.n] || [], l, t = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };
        if (slip) return (r.free ? t('moreL', r.trap[0]) : []).concat(t('more', r.trap[1]));
        if (!r.free) return t('more', r.n - r.part);
        for (l = 1; l <= r.n; l++) if (used.indexOf(Math.min(l, r.n - l) + ',' + Math.max(l, r.n - l)) < 0) break;
        if (l > r.n) l = 1;
        return t('moreL', l).concat(t('more', r.n - l));
      },
      check: function (r, d) { return d.l + d.r === r.n && d.fresh; }, trap: function (r, d) { return d.l === r.trap[0] && d.r === r.trap[1]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, memo = X.memo, told = '';
        memo.used = memo.used || {}; var used = memo.used[r.n] = memo.used[r.n] || [];
        if (r.free && used.length >= Math.floor(r.n / 2) + 1) used.length = 0;       // every way has been found: start over
        var keyOf = function () { return Math.min(d.l, d.r) + ',' + Math.max(d.l, d.r); };
        var bug = X.g(st.sprite({ html: '', w: 78, h: 60, x: 50, y: 56, z: 5, label: 'The ladybug' })); bug.el.style.pointerEvents = 'none';
        var note = X.g(st.sprite({ html: '', w: 80, h: 9, x: 50, y: 90, z: 6 })); note.el.style.pointerEvents = 'none';
        var turn = function (side, dv) { return function () { var v = d[side] + dv; if (v < 0 || v > 10) { sound('no'); bug.shake(); return; } d[side] = v; d.moved = true; told = ''; sound(dv > 0 ? 'pop' : 'tick'); }; };
        if (r.free) { X.key('lessL', '−', 10, 14, false, 'One spot off the left wing', turn('l', -1), 7, 106); X.key('moreL', '+ spot', 27, 18, true, 'One more spot on the left wing', turn('l', 1), 4.2, 106); }
        X.key('less', r.free ? '−' : '− spot', r.free ? 66 : 30, r.free ? 14 : 24, false, 'One spot off the right wing', turn('r', -1), r.free ? 7 : 4.4, 106); X.key('more', '+ spot', r.free ? 86 : 68, r.free ? 22 : 40, true, 'One more spot on the right wing', turn('r', 1), 4.4, 106);
        K.touch(st, { x: 12, y: 32, w: 76, h: 54, z: 6, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { var left = x < 50; return Math.pow(x - (left ? 48.9 : 51.1), 2) + Math.pow(y - 59.8, 2) > 625 ? null : left ? (r.free ? 'moreL' : null) : 'more'; } });   // only on a wing
        X.play({ emoji: '🐞', size: 18, x: 50, y: 60, label: 'The ladybug', onTap: function () { st.burst(50, 48, ['💖']); } });
        var AT = [[6, 30], [13, 23], [13, 37], [6, 18], [6, 42], [18.5, 30], [11, 12.5], [11, 47.5], [17, 19.5], [17, 40.5]];
        var spots = function (n, cx, flip) { var out = '', i; for (i = 0; i < n; i++) out += '<circle cx="' + (cx + flip * AT[i][0]) + '" cy="' + AT[i][1] + '" r="2.5" fill="#1f2d3a"/>'; return out; };
        return {
          draw: function () {
            var hue = HUES[X.pick()] || '#f25c54', out = '';
            out += '<ellipse cx="35" cy="7" rx="9" ry="6.5" fill="#1f2d3a"/><circle cx="31.5" cy="5.6" r="1.5" fill="#fff"/><circle cx="38.5" cy="5.6" r="1.5" fill="#fff"/><path d="M30 2 q-3 -4 -6 -3 M40 2 q3 -4 6 -3" stroke="#1f2d3a" stroke-width="1" fill="none" stroke-linecap="round"/>';
            out += '<path d="M34 8 A22 22 0 0 0 34 52 Z" fill="' + hue + '" stroke="' + K.LINE + '" stroke-width=".8"/><path d="M36 8 A22 22 0 0 1 36 52 Z" fill="' + hue + '" stroke="' + K.LINE + '" stroke-width=".8"/>';
            out += spots(d.l, 34, -1) + spots(d.r, 36, 1);
            bug.set({ html: X.started() ? '<svg viewBox="0 -1 70 55" style="width:100%;height:100%">' + out + '</svg>' : '', w: 78, h: 60 });
            var eq = told || (X.teach >= 2 || X.help ? d.l + ' + ' + d.r + ' = ' + (d.l + d.r) : X.teach >= 1 ? (r.free ? '? + ? = ' + r.n : r.part + ' + ? = ' + r.n) : '');
            note.set({ html: eq && X.started() ? '<div style="width:100%;height:100%;display:grid;place-items:center;font:700 5.4cqw/1 Fredoka,sans-serif;color:' + INK + '">' + eq + '</div>' : '', w: 80, h: 9 });
            d.fresh = !r.free || used.indexOf(keyOf()) < 0;
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            var sum = d.l + d.r; if (sum === r.n && d.fresh) return null;
            if (r.free && d.l === 0 && sum < r.n) return [30, 113];
            return sum > r.n ? [r.free ? 68 : 32, 113] : [r.free ? 89 : 72, 113];
          },
          miss: function () {
            var sum = d.l + d.r; bug.spin();
            X.say(X.solo ? (sum === r.n ? 'I had that one before!' : 'That is not ' + r.n + ' spots!') : sum === r.n ? 'I had ' + d.l + ' and ' + d.r + ' before. Find a new way!' : 'That makes ' + sum + '. I want ' + r.n + '!');
            X.later(4600, function () { X.say(X.askFor()); });
          },
          win: function () { if (r.free) used.push(keyOf()); told = d.l + ' + ' + d.r + ' = ' + r.n; bug.pop(); st.burst(50, 40, ['💖', '✨']); X.say(d.l + ' and ' + d.r + ' make ' + r.n + '! Off I go!'); }
        };
      }
    });
  });
})();
