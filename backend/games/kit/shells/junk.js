/* Sidekick game shell: junk. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ junk
     Space Junk Sort, for sorting and counting groups. A little robot holds one piece of space junk at a time.
     Every piece has a shape and a color. The child taps the bin it belongs in, by the rule on the bins.

       items: ['star red', 'ring blue', 'star blue', 'bolt red', 'ring red', 'bolt blue'], by: 'shape'
       by: 'color'                    the same pile can be sorted the other way
       most: true                     when everything is sorted, the child taps the bin that holds the most
       trap: { item: 3, bin: 2 }      the known slip: piece 3 goes in bin 2 (the rest go right)
       trap: { most: 1 }              or: sorted right, but bin 1 is called the fullest
       a piece can be 'big': 'star red big'. Big pieces take more room, so a bin can look full with few pieces.

     A miss plays out: the robot tips out the pieces that are in the wrong bin, or counts the bins out loud.
     The game starts with play: pick a robot helper and charge it with three taps (`play: false` skips it).
     Teaching fades: round 1 counts each bin as it fills and points at the right bin, round 2 counts, then nothing.

     Round keys: items (5 to 9, each 'shape color' with shape star, ring, bolt or cube and color red, blue, green
                 or yellow, plus an optional 'big'), by, most, trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), helpers (six emoji). */
  var HUE = { red: '#f25c54', blue: '#6ec6ff', green: '#7ccf6b', yellow: '#ffd45c' }, SHAPES = { star: 1, ring: 1, bolt: 1, cube: 1 };
  function art(shape, fill, box) {
    var st = 'stroke="' + K.LINE + '" stroke-width="5" stroke-linejoin="round"', b;
    if (shape === 'star') b = '<polygon points="50,6 62,38 96,38 68,58 79,92 50,71 21,92 32,58 4,38 38,38" fill="' + fill + '" ' + st + '/>';
    else if (shape === 'ring') b = '<circle cx="50" cy="50" r="34" fill="none" stroke="' + K.LINE + '" stroke-width="26"/><circle cx="50" cy="50" r="34" fill="none" stroke="' + fill + '" stroke-width="16"/>';
    else if (shape === 'bolt') b = '<polygon points="58,4 18,56 44,56 36,96 82,40 54,40" fill="' + fill + '" ' + st + '/>';
    else b = '<rect x="14" y="14" width="72" height="72" rx="10" fill="' + fill + '" ' + st + '/>';
    return '<svg viewBox="0 0 100 100" style="width:' + box + ';height:' + box + '">' + b + '</svg>';
  }
  S.shell.add('junk', function (spec) {
    return K.build('junk', spec, {
      picks: ['🤖', '🛸', '🚀', '🛰', '🧑‍🚀', '🪐'], pickKey: 'helpers', pickLabel: 'Pick this helper', lines: ['Pick a space helper!', 'Charge it up! Tap 3 times.'], intro: 'Pick a helper. Charge it up!',
      ear: true, host: '👩‍🚀', hostLabel: 'The captain', bg: 'linear-gradient(#232b52 0%, #3a3f78 100%)', emoji: '🛰', done: 'The planet is tidy!', last: 'Last pile. You can do it!',
      read: function (o, name) {
        var by = o.by === 'color' ? 'color' : 'shape', items = (o.items || []).map(function (t) { var w = String(t).split(/\s+/); if (!SHAPES[w[0]] || !HUE[w[1]]) fail('junk', name + ' has a piece it cannot draw: ' + t); return { shape: w[0], color: w[1], big: w[2] === 'big' }; });
        if (items.length < 5 || items.length > 9) fail('junk', name + ' needs 5 to 9 `items`');
        var bins = []; items.forEach(function (it) { if (bins.indexOf(it[by]) < 0) bins.push(it[by]); });
        if (bins.length < 2 || bins.length > 3) fail('junk', name + ' must sort into 2 or 3 bins by ' + by);
        var counts = bins.map(function (b) { return items.filter(function (it) { return it[by] === b; }).length; }), top = Math.max.apply(null, counts), most = o.most ? counts.indexOf(top) + 1 : 0, t = o.trap || {};
        if (o.most && counts.filter(function (c) { return c === top; }).length > 1) fail('junk', name + ' with `most` needs one bin that holds more than the others');
        if (t.most ? (!o.most || !(t.most >= 1 && t.most <= bins.length) || t.most === most) : (!(t.item >= 1 && t.item <= items.length) || !(t.bin >= 1 && t.bin <= bins.length) || bins[t.bin - 1] === items[t.item - 1][by])) fail('junk', name + ' needs a `trap`: { item, bin } with the piece in a bin it does not belong in, or { most } naming a bin that is not the fullest');
        return { items: items, by: by, bins: bins, most: most, trap: t, home: items.map(function (it) { return bins.indexOf(it[by]) + 1; }) };
      },
      data: function () { return { put: '', flag: 0 }; }, height: 126,
      say: function (G) { return 'Tap the bin each piece belongs in. Sort by ' + G.r.by + '.' + (G.r.most ? ' Then tap the bin with the most.' : ''); },
      ask: function (G) { return 'Sort the junk by ' + G.r.by + '!'; }, action: 'Tidy up!',
      win: function (G) { return G.r.most ? 'Yes! All sorted, and that bin has the most.' : 'Yes! Every piece is with others of the same ' + G.r.by + '.'; },
      why: function (G) { return G.r.most ? 'Count the pieces in each bin. Big pieces still count as one each.' : 'Keep the same rule for every piece: only the ' + G.r.by + ' matters.'; },
      how: function (G) { var r = G.r, n = r.items.length, out = ['The picture on a bin says what goes in it.', { at: 1, say: 'Look in the circle. What ' + r.by + ' is it? Tap that bin.' }]; if (r.most) out.push({ at: n, say: 'All sorted! Now tap the bin with the most pieces.' }); return out; },
      lesson: function (G) {
        var r = G.r, n = r.items.length, s = r.by === 'shape', k = r.trap.item ? r.trap.item - 1 : 0, it = r.items[k], top = r.bins[r.most - 1], big = 0, tally = r.bins.map(function (b, j) { var c = r.home.filter(function (h) { return h === j + 1; }).length; return c + ' ' + b + (s && c !== 1 ? 's' : ''); });
        if (!r.most) return [s ? 'The rule is shape. The color does not matter.' : 'The rule is color. The shape does not matter.', { at: k, say: s ? 'A ' + it.color + ' ' + it.shape + '! Still a ' + it.shape + ', so in with the ' + it.shape + 's.' : 'A ' + it.color + ' ' + it.shape + '! Only ' + it.color + ' counts. In with the ' + it.color + ' ones.' }, { at: n, say: 'One rule, from the first piece to the last.' }];
        r.items.forEach(function (x, i) { if (x.big && !big) big = i; }); return ['First, sort them all by ' + r.by + '.', { at: Math.max(1, big), say: 'This one is big. It still counts as one!' }, { at: n, say: 'Do not guess. Count: ' + tally.join(', ') + '. ' + top.charAt(0).toUpperCase() + top.slice(1) + (s ? 's win!' : ' wins!') }];
      },
      steps: function (G, slip) {
        var r = G.r, out = r.home.map(function (b, i) { return { tap: 'b' + (slip && r.trap.item === i + 1 ? r.trap.bin : b) }; });
        if (r.most) out.push({ tap: 'b' + (slip && r.trap.most ? r.trap.most : r.most) }); return out;
      },
      check: function (r, d) { return d.put === r.home.join('') && (!r.most || d.flag === r.most); },
      trap: function (r, d) { var want = r.home.map(function (b, i) { return r.trap.item === i + 1 ? r.trap.bin : b; }).join(''); return d.put === want && (!r.most || d.flag === (r.trap.most || r.most)); },
      ready: function (r, d) { return d.put.length === r.items.length && (!r.most || d.flag > 0); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.items.length, nb = r.bins.length, put = [], BW = nb === 3 ? 29 : 40, bx = function (j) { return 50 + (j - (nb - 1) / 2) * (BW + 2.5); }, bins = [], counted = false;
        var queue = X.g(st.sprite({ html: '', w: 92, h: 11, x: 50, y: 31, z: 4, label: 'The pieces still to sort' })); queue.el.style.pointerEvents = 'none';
        var claw = X.g(st.sprite({ html: '', w: 17, h: 17, x: 50, y: 48, z: 6, label: 'The piece the robot is holding' })); claw.el.style.pointerEvents = 'none';
        var bot = X.play({ emoji: X.pick(), size: 10, x: 30, y: 48, keep: true, label: 'Your space helper', onTap: function () { st.burst(30, 38, ['✨']); }, after: function (sp) { sp.pop(); } });
        r.bins.forEach(function (name, j) { bins.push(X.g(st.sprite({ id: 'b' + (j + 1), html: '', w: BW, h: 36, x: bx(j), y: 81, z: 5, label: 'The ' + name + ' bin', tap: X.act(function (sp) { if (put.length < n) { put.push(j + 1); d.moved = true; counted = false; sound('pop'); sp.pop(); } else if (r.most) { d.flag = d.flag === j + 1 ? 0 : j + 1; counted = false; sound('ding'); sp.pop(); } else { sound('no'); } }) }))); });
        X.key('undo', '↩', 50, 26, false, 'Take the last piece back out', function () { if (d.flag) { d.flag = 0; return; } if (!put.length) { sound('no'); return; } put.pop(); d.moved = put.length > 0; counted = false; sound('tick'); }, 5, 108, 11);
        var piece = function (it, box) { return art(it.shape, HUE[it.color], box); };
        return {
          picked: function () { bot.set({ emoji: X.pick() }); },
          draw: function () {
            var left = r.items.slice(put.length), now = left[0], nums = X.teach >= 1 || X.help || counted;
            queue.set({ html: '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:1.2cqw">' + left.slice(1).map(function (it) { return piece(it, (it.big ? 8.6 : 6) + 'cqw'); }).join('') + '</div>', w: 92, h: 11 });
            claw.set({ html: now ? '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:rgba(255,255,255,.14);border:.5cqw dashed #cfd6ff;border-radius:50%">' + piece(now, now.big ? '82%' : '58%') + '</div>' : '', w: 17, h: 17 });
            bins.forEach(function (sp, j) {
              var mine = r.items.filter(function (it, i) { return put[i] === j + 1; }), label = r.by === 'shape' ? art(r.bins[j], '#cfd6ff', '6.4cqw') : '<span style="display:inline-block;width:5.4cqw;height:5.4cqw;border-radius:50%;background:' + HUE[r.bins[j]] + ';border:.4cqw solid ' + K.EDGE + '"></span>';
              sp.set({ html: '<div style="position:relative;width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;background:' + (d.flag === j + 1 ? '#ffe9a6' : '#f3f5ff') + ';border:' + (d.flag === j + 1 ? '1cqw solid #e0a800' : '.6cqw solid ' + INK) + ';border-radius:2.4cqw 2.4cqw 4cqw 4cqw;cursor:pointer"><div style="margin-top:.8cqw;line-height:0">' + label + '</div><div style="flex:1;display:flex;flex-wrap:wrap-reverse;align-content:flex-start;justify-content:center;gap:.4cqw;padding:.6cqw">' + mine.map(function (it) { return piece(it, (it.big ? 10.4 : 6.2) + 'cqw'); }).join('') + '</div>' + (nums && mine.length ? '<span style="position:absolute;right:-1.4cqw;top:-1.6cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);color:#ffd45c;border-radius:99px;padding:.5cqw 1.6cqw;font:700 3.8cqw/1 Fredoka,sans-serif">' + mine.length + '</span>' : '') + '</div>', w: BW, h: 36 });
            });
            d.put = put.join('');
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (put.length < n) return [bx(r.home[put.length] - 1) + 4, 96];
            return r.most && d.flag !== r.most && X.teach >= 2 ? [bx(r.most - 1) + 4, 96] : null;
          },
          miss: function () {
            var bad = []; put.forEach(function (b, i) { if (b !== r.home[i]) bad.push(i); });
            if (bad.length) { var first = bad[0], it = r.items[first]; bins[put[first] - 1].shake(); while (put.length > first) put.pop(); d.flag = 0; X.say(X.solo ? 'One piece does not match its bin. Out it comes!' : 'That one is a ' + it[r.by] + ' piece. Out it comes! Sort by ' + r.by + '.'); }
            else { counted = true; bins.forEach(function (sp) { sp.pop(); }); X.say(X.solo ? 'Count the pieces in each bin.' : 'Count them! Big pieces still count as one each.'); }
            X.later(4800, function () { X.say(put.length < n || !r.most ? X.askFor() : 'Which bin has the most?'); });
          },
          win: function () { counted = true; bot.spin(); st.burst(50, 60, ['✨', '⭐', '✨']); X.say(r.most ? 'The ' + r.bins[r.most - 1] + ' bin has the most!' : 'All tidy!'); },
          begin: function () {}
        };
      }
    });
  });
})();
