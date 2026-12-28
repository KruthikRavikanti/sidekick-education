/* Sidekick game shell: lunchbox. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ lunchbox
     Mystery Lunchbox, for expressions with a letter. Every lunchbox hides the same number of cookies, and that
     number is called x. Loose cookies sit next to the boxes, so "3 boxes and 2 cookies" is 3x + 2.

       boxes: 3, loose: 2, x: 4                the boxes get opened: each holds 4. The child dials how many cookies
                                               there are in all (14).   trap: 36
       trays: [[2, 3], [1, 2]]                 two trays are pushed together. The child builds one label for all of
                                               it: how many boxes, how many loose cookies (3x + 5).   trap: [8, 0]
       trays: [[1, 2]], times: 3               three friends each get the same tray: 3(x + 2). The child builds the
                                               label for all of it (3x + 6).   trap: [3, 2]

     A miss plays out: the boxes pop open and the cookies get counted, or the two labels are set side by side.
     The game starts with play: pick the treat and shake a box three times (`play: false` skips it). Teaching
     fades: round 1 names every part, round 2 points until the first tap, then nothing.

     Round keys: boxes (1 to 6), loose (0 to 9) and x (2 to 9); or trays (1 to 3 pairs) with an optional times
                 (2 to 4); trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), treats (six emoji). */
  S.shell.add('lunchbox', function (spec) {
    var term = function (b, c) { return (b ? (b === 1 ? '' : b) + 'x' : '') + (b && c ? ' + ' : '') + (c || !b ? c : ''); };
    return K.build('lunchbox', spec, {
      picks: ['🍪', '🍓', '🥨', '🍇', '🧁', '🥕'], pickKey: 'treats', pickLabel: 'Pack this treat', lines: ['Pick the treat in the boxes!', 'Shake the box! Tap 3 times.'], intro: 'Pick a treat. Shake the box!',
      host: '🧑‍🍳', hostLabel: 'The lunch cook', bg: 'linear-gradient(#fff3d6 0%, #ffe0a6 100%)', emoji: '🎁', done: 'Every lunch is packed!', last: 'Last tray. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (o.trays) {
          var t = o.trays, n = o.times || 1, ok = Array.isArray(t) && t.length >= 1 && t.length <= 3 && t.every(function (p) { return Array.isArray(p) && int(p[0], 0, 4) && int(p[1], 0, 6) && p[0] + p[1] > 0; });
          if (!ok || !int(n, 1, 4) || (n > 1 && t.length !== 1) || (n === 1 && t.length < 2)) fail('lunchbox', name + ' needs `trays`: 2 or 3 pairs [boxes, cookies], or one pair with `times`');
          var b = 0, c = 0; t.forEach(function (p) { b += p[0] * n; c += p[1] * n; });
          if (b > 9 || c > 12 || !Array.isArray(o.trap) || !int(o.trap[0], 0, 9) || !int(o.trap[1], 0, 12) || (o.trap[0] === b && o.trap[1] === c)) fail('lunchbox', name + ' needs up to 9 boxes and 12 cookies in all, and a `trap` pair that is not the answer');
          return { tidy: true, trays: t, times: n, b: b, c: c, trap: o.trap };
        }
        if (!int(o.boxes, 1, 6) || !int(o.loose, 0, 9) || !int(o.x, 2, 9) || !int(o.trap, 1, 99) || o.trap === o.boxes * o.x + o.loose) fail('lunchbox', name + ' needs `boxes`, `loose`, `x` and a `trap` that is not the answer');
        return { tidy: false, boxes: o.boxes, loose: o.loose, x: o.x, ans: o.boxes * o.x + o.loose, trap: o.trap };
      },
      data: function () { return { n: 0, b: 0, c: 0 }; },
      say: function (G) { var r = G.r; return r.tidy ? (r.times > 1 ? 'Everyone gets the same tray. Count all the boxes. Count all the loose ones. Put both on the label.' : 'Push the trays together. Count all the boxes. Count all the loose ones. Put both on the label.') : 'Every box holds the same number. Open them all up. How many in all?'; },
      ask: function (G) { var r = G.r; return r.tidy ? (r.times > 1 ? r.times + ' friends each get ' + term(r.trays[0][0], r.trays[0][1]) + '. One label for all!' : r.trays.map(function (p) { return term(p[0], p[1]); }).join('  and  ') + '. One label!') : term(r.boxes, r.loose) + '.  Each box holds ' + r.x + '. How many in all?'; },
      action: function (G) { return G.r.tidy ? 'Stick the label!' : 'Open the boxes!'; },
      win: function (G) { var r = G.r; return r.tidy ? 'Yes! It is ' + term(r.b, r.c) + '.' : 'Yes! ' + r.boxes + ' × ' + r.x + (r.loose ? ' + ' + r.loose : '') + ' = ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.tidy ? (r.times > 1 ? 'Everyone gets the boxes AND the loose ones. Times both parts.' : 'Boxes go with boxes. Loose ones go with loose ones. A box is not a loose one.') : r.boxes + 'x means ' + r.boxes + ' boxes of ' + r.x + '. That is ' + r.boxes + ' times ' + r.x + '.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r; return r.tidy ? ['Every pink box hides the same number. We call it x.', { at: 1, say: r.times > 1 ? 'Tap + box for every box on all ' + r.times + ' trays.' : 'Tap + box for every box you see.' }, { at: r.b, say: 'Now + one for every loose one. That is the label!' }] : ['Every pink box hides ' + r.x + '. That secret number is x.', { at: 1, say: 'Make the total with +10 and +1.' + (r.loose ? ' Loose ones count too!' : '') }]; },
      lesson: function (G) {
        var r = G.r, sum = function (k) { return r.trays.map(function (p) { return p[k]; }).join(' + '); }, some = function (n) { return n + (n === 1 ? ' box' : ' boxes'); }, i, l = [], all = r.boxes * r.x;
        if (r.tidy && r.times > 1) return ['Every friend gets a whole tray: ' + some(r.trays[0][0]) + ' and ' + r.trays[0][1] + ' loose.', { at: 1, say: 'Boxes: ' + r.times + ' × ' + r.trays[0][0] + ' = ' + r.b + '. That is ' + term(r.b, 0) + '.' }, { at: r.b, say: 'Loose ones too, or some friends get none! ' + r.times + ' × ' + r.trays[0][1] + ' = ' + r.c + '.' }];
        if (r.tidy) return ['A closed box is not one treat. So count them apart.', { at: 1, say: 'Boxes: ' + sum(0) + ' = ' + r.b + '. That is ' + term(r.b, 0) + '.' }, { at: r.b, say: 'Loose ones: ' + sum(1) + ' = ' + r.c + '. Stick on + ' + r.c + '.' }];
        for (i = 0; i < r.boxes; i++) l.push(r.x);
        return [term(r.boxes, 0) + ' is not ' + r.boxes + r.x + '! It is ' + some(r.boxes) + ' of x.', { at: 1, say: 'x is ' + r.x + '. So ' + l.join(' + ') + ' = ' + all + '.' }, { at: Math.floor(r.ans / 10) + r.ans % 10, say: r.loose ? 'And ' + r.loose + ' loose: ' + all + ' + ' + r.loose + ' = ' + r.ans + '.' : r.boxes + 'x just means ' + r.boxes + ' times x.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], put = function (id, n) { if (n) out.push({ tap: id, times: n }); };
        if (r.tidy) { put('moreB', slip ? r.trap[0] : r.b); put('moreC', slip ? r.trap[1] : r.c); return out; }
        var v = slip ? r.trap : r.ans; put('ten', Math.floor(v / 10)); put('one', v % 10); return out;
      },
      check: function (r, d) { return r.tidy ? d.b === r.b && d.c === r.c : d.n === r.ans; }, trap: function (r, d) { return r.tidy ? d.b === r.trap[0] && d.c === r.trap[1] : d.n === r.trap; },
      ready: function (r, d) { return r.tidy ? d.b + d.c > 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hist = [], open = false, treat = function () { return X.pick(); };
        var tray = X.g(st.sprite({ html: '', w: 96, h: 46, x: 50, y: 50, z: 3, label: 'The trays' })); tray.el.style.pointerEvents = 'none';
        var mine = X.g(st.sprite({ html: '', w: 96, h: 20, x: 50, y: 86, z: 5, label: 'Your answer' })); mine.el.style.pointerEvents = 'none';
        var shake = X.play({ emoji: '🎁', size: 15, x: 50, y: 62, label: 'A mystery lunchbox', onTap: function (n, sp) { sp.shake(); st.burst(50, 52, ['❓']); } });
        var box = function (label, k) { return '<span style="display:inline-grid;place-items:center;width:' + 9.4 * k + 'cqw;height:' + 8.4 * k + 'cqw;background:#ff8fab;border:.4cqw solid ' + K.EDGE + ';border-radius:1.6cqw;font:700 ' + 4.6 * k + 'cqw/1 Fredoka,sans-serif;color:' + INK + '">' + label + '</span>'; };
        var bit = function (k) { return '<span style="font-size:' + 5 * k + 'cqw;line-height:1">' + treat() + '</span>'; };
        var WRAP = 'display:flex;flex-wrap:wrap;gap:.7cqw;', group = function (b, c, shown, tag, k) { var s = '', i; k = k || 1; for (i = 0; i < b; i++) s += box(shown ? r.x : 'x', k); for (i = 0; i < c; i++) s += bit(k); return '<div style="display:flex;flex-direction:column;align-items:center;gap:.6cqw"><div style="' + WRAP + 'align-items:center;justify-content:center;padding:1.2cqw 1.6cqw;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:2.2cqw;min-height:9cqw">' + s + '</div>' + (tag ? '<b style="font:700 3.8cqw/1 Fredoka,sans-serif;color:' + INK + '">' + tag + '</b>' : '') + '</div>'; };
        var bump = function (key, dv, cap) { return function () { var v = d[key] + dv; if (v < 0 || v > cap) { sound('no'); mine.shake(); return; } hist.push([d.n, d.b, d.c]); d[key] = v; d.moved = true; open = false; sound(dv > 0 ? 'pop' : 'tick'); mine.pop(); }; };
        if (r.tidy) { X.key('lessB', '− box', 13.5, 23, false, 'One box fewer on the label', bump('b', -1, 9), 4.2, 107); X.key('moreB', '+ box', 38, 23, true, 'One more box on the label', bump('b', 1, 9), 4.2, 107); X.key('lessC', '− one', 62.5, 23, false, 'One loose treat fewer on the label', bump('c', -1, 12), 4.2, 107); X.key('moreC', '+ one', 87, 23, true, 'One more loose treat on the label', bump('c', 1, 12), 4.2, 107); }
        else { X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } var h = hist.pop(); d.n = h[0]; d.moved = d.n > 0; open = false; sound('tick'); }, 5, 107); X.key('ten', '+10', 44, 34, true, 'Ten more', bump('n', 10, 99), 5, 107); X.key('one', '+1', 81, 30, true, 'One more', bump('n', 1, 99), 5, 107); K.padNote(X, 107, 10, 1); }
        return {
          draw: function () {
            var named = X.teach >= 2 || X.help, body = '', i;
            if (r.tidy) { var list = []; for (i = 0; i < r.times; i++) r.trays.forEach(function (p) { list.push(p); }); body = list.map(function (p) { return group(p[0], p[1], false, named || r.times === 1 ? term(p[0], p[1]) : '', list.length > 2 ? 1.15 : 1.4); }).join(''); }
            else body = group(r.boxes, r.loose, open || X.won(), named ? r.boxes + ' boxes of ' + r.x + (r.loose ? ', and ' + r.loose + ' loose' : '') : term(r.boxes, r.loose), r.boxes * 2 + r.loose > 9 ? 1.3 : 1.7);
            tray.set({ html: X.started() ? '<div style="width:100%;height:100%;display:flex;flex-wrap:wrap;gap:1.6cqw;align-items:center;justify-content:center;align-content:center">' + body + '</div>' : '', w: 96, h: 46 });
            var label = r.tidy ? (d.b + d.c ? group(d.b, d.c, false, '', d.b * 2 + d.c > 14 ? 0.5 : d.b * 2 + d.c > 8 ? 0.66 : 0.85) + '<b style="font:700 6.4cqw/1 Fredoka,sans-serif;color:#ffd45c;white-space:nowrap">' + term(d.b, d.c) + '</b>' : '<b style="font:700 5cqw/1 Fredoka,sans-serif;color:#ffd45c">your label: ?</b>') : '<b style="font:700 5.6cqw/1 Fredoka,sans-serif;color:#ffd45c">in all: ' + (d.n || '?') + '</b>';
            mine.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;gap:2cqw;align-items:center;justify-content:center;padding:0 2cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:3cqw;overflow:hidden">' + label + '</div>', w: 96, h: 20 });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (r.tidy) return d.b < r.b ? [42, 114] : d.b > r.b ? [17, 114] : d.c < r.c ? [91, 114] : d.c > r.c ? [66, 114] : null;
            return d.n === r.ans ? null : d.n > r.ans ? [15, 114] : r.ans - d.n >= 10 ? [48, 114] : [85, 114];
          },
          miss: function () {
            open = true; tray.pop();
            if (r.tidy) X.say(X.solo ? 'That label does not match the trays.' : d.c === 0 && d.b > r.b ? 'A loose one is not a box! Count boxes and loose ones apart.' : d.b !== r.b ? 'Count the boxes again: ' + r.b + ' in all.' : 'Count the loose ones again: ' + r.c + ' in all.');
            else X.say(X.solo ? 'Pop! The boxes open. Count again.' : 'Pop! ' + r.boxes + ' boxes of ' + r.x + ' is ' + r.boxes * r.x + (r.loose ? ', and ' + r.loose + ' loose.' : '.'));
            X.later(5200, function () { open = false; X.say(X.askFor()); });
          },
          win: function () { open = true; st.burst(50, 44, [treat(), '✨', treat()]); X.say(r.tidy ? 'The label fits: ' + term(r.b, r.c) + '!' : 'Pop! ' + r.ans + ' in all.'); }
        };
      }
    });
  });
})();
