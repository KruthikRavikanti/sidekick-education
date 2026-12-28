/* Sidekick game shell: blockzoo. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ blockzoo
     Block Zoo, for putting shapes together. A block animal has an empty tummy made of squares. The child fills it
     with shape blocks, one tap at a time: a square block fills a square, and two triangle blocks fill a square.
     A block that has no room bounces off. The animal comes alive only when there are no holes left.

       hole: 3, with: 'tri'      a tummy of 3 squares, triangle blocks only (it takes 6)
       hole: 3, with: 'mix'      both blocks, and both must be used
       trap: { tri: 3 }          the blocks laid in the known slip (tri and sq counts)

     A miss plays out: the animal wobbles and the holes that are left light up. The game starts with play: pick
     an animal and pat it three times (`play: false` skips it). Teaching fades: round 1 draws where every triangle
     goes, round 2 draws it for the first square only, then nothing until a miss.

     Round keys: hole (1 to 6 squares), with ('tri', 'sq' or 'mix'), trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), animals (six emoji). */
  S.shell.add('blockzoo', function (spec) {
    return K.build('blockzoo', spec, {
      picks: ['🐶', '🐱', '🐻', '🦊', '🐸', '🐷'], pickKey: 'animals', pickLabel: 'Pick this animal', lines: ['Pick a block animal!', 'Pat it! Tap 3 times.'], intro: 'Pick an animal. Pat it!',
      ear: true, host: '🧑‍🎨', hostLabel: 'The block builder', bg: 'linear-gradient(#fff4d6 0%, #ffe3a6 100%)', emoji: '🧸', done: 'The whole zoo is alive!', last: 'Last animal. You can do it!',
      read: function (o, name) {
        var w = o.with || 'tri', t = o.trap || {}, tt = t.tri || 0, ts = t.sq || 0;
        if (!(o.hole >= 1 && o.hole <= 6) || o.hole % 1 || ['tri', 'sq', 'mix'].indexOf(w) < 0) fail('blockzoo', name + ' needs `hole` (1 to 6) and `with`: tri, sq or mix');
        if (tt + ts < 1 || tt + 2 * ts > 2 * o.hole || (w === 'tri' && ts) || (w === 'sq' && tt) || (tt + 2 * ts === 2 * o.hole && (w !== 'mix' || (tt && ts)))) fail('blockzoo', name + ' needs a `trap` ({ tri, sq }) that fits in the tummy and does not finish it');
        return { hole: o.hole, mode: w, trapT: tt, trapS: ts };
      },
      data: function () { return { tri: 0, sq: 0 }; },
      say: function (G) { return G.r.mode === 'mix' ? 'Fill the tummy with both kinds of block. Leave no holes.' : 'Fill the tummy with ' + (G.r.mode === 'tri' ? 'triangle' : 'square') + ' blocks. Tap to add one. Leave no holes.'; },
      ask: function (G) { return G.r.mode === 'mix' ? 'Fill my tummy! Use both shapes.' : 'Fill my tummy with ' + (G.r.mode === 'tri' ? 'triangles!' : 'squares!'); }, action: 'Wake up!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r; if (r.mode === 'sq') return ['Each empty box in my tummy needs a square block.', 'Tap the key to add one. Leave no holes!'];
        return r.mode === 'mix' ? ['The blue square fills a whole box.', { at: r.hole - 1, say: 'Triangles are half as big. Use two for the last box!' }] : ['Tap the triangle key. One goes in my tummy.', { at: 1, say: 'Oh, half a box is still empty. Tap again!' }, { at: 2, say: r.hole > 1 ? 'That box is full. Now fill the next one.' : 'No holes! Wake me up!' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, n = r.hole; if (r.mode === 'sq') return ['One square block fills one box.', { at: n, say: n + (n === 1 ? ' box, 1 square.' : ' boxes, ' + n + ' squares.') }];
        if (r.mode === 'mix') return ['One square block fills one whole box.', { at: n - 1, say: 'One box is left. Now use triangles!' }, { at: n, say: 'One triangle is only half. Add its twin!' }];
        return ['One triangle fills only half a box.', { at: 1, say: 'See the hole? One more triangle!' }, { at: 2, say: 'Two triangles make 1 square.' + (n > 1 ? ' Two for each box!' : '') }].concat(n > 1 ? [{ at: 2 * n, say: n + ' boxes needed ' + 2 * n + ' triangles.' }] : []);
      },
      win: function (G) { return G.r.mode === 'sq' ? 'Yes! ' + G.r.hole + ' squares, no holes.' : 'Yes! Two triangles make one square.'; },
      why: function () { return 'One triangle fills half a square. It takes two to fill it.'; },
      steps: function (G, slip) {
        var r = G.r, s = slip ? r.trapS : r.mode === 'tri' ? 0 : r.mode === 'sq' ? r.hole : r.hole - 1, t = slip ? r.trapT : r.mode === 'sq' ? 0 : 2 * (r.hole - s), out = [];
        if (s) out.push({ tap: 'addS', times: s }); if (t) out.push({ tap: 'addT', times: t }); return out;
      },
      check: function (r, d) { return d.tri + 2 * d.sq === 2 * r.hole && (r.mode !== 'mix' || (d.tri > 0 && d.sq > 0)); },
      trap: function (r, d) { return d.tri === r.trapT && d.sq === r.trapS; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.hole, laid = [], cols = n <= 4 ? n : 3, rows = Math.ceil(n / cols), C = Math.min(15, 66 / cols), alive = false, flag = false;
        var body = X.g(st.sprite({ html: '', w: 100, h: 56, x: 50, y: 60, z: 4, label: 'The tummy' })); body.el.style.pointerEvents = 'none';
        var x0 = 54 - cols * C / 2, y0 = 30 - rows * C / 2;
        var head = X.play({ emoji: X.pick(), size: 13, x: x0 - 5, y: 60 + (y0 - 28) + 4, keep: true, label: 'The block animal', onTap: function () { st.burst(x0 - 5, 44, ['💖']); }, after: function (sp) { sp.pop(); } });
        var room = function (kind) { var halves = d.tri + 2 * d.sq, odd = d.tri % 2; return kind === 'tri' ? halves < 2 * n : halves + 2 <= 2 * n; };
        var add = function (kind) { return function () { if (!room(kind)) { sound('no'); body.shake(); X.say('No room for that one!'); return; } laid.push(kind); d[kind] += 1; d.moved = true; flag = false; sound('pop'); body.pop(); }; };
        var both = r.mode === 'mix';
        X.key('undo', '↩', 12, 16, false, 'Take the last block out', function () { if (!laid.length) { sound('no'); return; } d[laid.pop()] -= 1; d.moved = laid.length > 0; flag = false; sound('tick'); }, 5, 106);
        if (r.mode !== 'sq') X.key('addT', '+ ◣', both ? 43 : 60, both ? 30 : 56, true, 'Add a triangle block', add('tri'), 6, 106);
        if (r.mode !== 'tri') X.key('addS', '+ ■', both ? 79 : 60, both ? 30 : 56, true, 'Add a square block', add('sq'), 6, 106);
        return {
          picked: function () { head.set({ emoji: X.pick() }); },
          draw: function () {
            // squares first take whole cells from the front; triangles fill the cells after them, two to a cell
            var out = '', i, cell = [], tri = d.tri, sq = d.sq, guide = X.teach >= 2 || X.help ? n : X.teach >= 1 ? 1 : 0, sw = 'stroke="' + K.LINE + '" stroke-width=".5" stroke-linejoin="round"';
            for (i = 0; i < n; i++) cell.push(i < sq ? 2 : 0);
            for (i = sq; i < n && tri > 0; i++) { cell[i] = Math.min(2, tri); tri -= cell[i]; }
            out += '<rect x="' + (x0 - 1.4) + '" y="' + (y0 - 1.4) + '" width="' + (cols * C + 2.8) + '" height="' + (rows * C + 2.8) + '" rx="3" fill="#c98f5a" ' + sw + '/>';
            for (i = 0; i < cols; i += Math.max(1, cols - 1)) out += '<rect x="' + (x0 + i * C + (i ? C - 5 : 1)) + '" y="' + (y0 + rows * C + 1) + '" width="4" height="' + (alive ? 7 : 5) + '" rx="1.4" fill="#c98f5a" ' + sw + '/>';
            for (i = 0; i < n; i++) {
              var x = x0 + (i % cols) * C, y = y0 + Math.floor(i / cols) * C, isSq = i < sq;
              out += '<rect x="' + x + '" y="' + y + '" width="' + C + '" height="' + C + '" fill="' + (flag && cell[i] < 2 ? '#ffd9cf' : '#fff8ea') + '" stroke="' + K.LINE + '" stroke-width=".35" stroke-dasharray="1.3 1"/>';
              if (isSq) out += '<rect x="' + (x + 0.5) + '" y="' + (y + 0.5) + '" width="' + (C - 1) + '" height="' + (C - 1) + '" rx="1" fill="#6ec6ff" ' + sw + '/>';
              else { if (cell[i] >= 1) out += '<polygon points="' + (x + 0.5) + ',' + (y + 0.9) + ' ' + (x + 0.5) + ',' + (y + C - 0.5) + ' ' + (x + C - 0.9) + ',' + (y + C - 0.5) + '" fill="#ff8fb1" ' + sw + '/>'; if (cell[i] >= 2) out += '<polygon points="' + (x + 0.9) + ',' + (y + 0.5) + ' ' + (x + C - 0.5) + ',' + (y + 0.5) + ' ' + (x + C - 0.5) + ',' + (y + C - 0.9) + '" fill="#ffc83d" ' + sw + '/>'; }
              if (!isSq && cell[i] < 2 && i < guide + sq && r.mode !== 'sq') out += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + C) + '" y2="' + (y + C) + '" stroke="#b9825a" stroke-width=".5" stroke-dasharray="1.2 1"/>';
            }
            body.set({ html: X.started() ? '<svg viewBox="0 0 100 56" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 56 });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            var halves = d.tri + 2 * d.sq; if (halves >= 2 * n) return null;
            if (r.mode === 'sq' || (both && d.sq < n - 1)) return [both ? 82 : 64, 113];
            return [both ? 46 : 64, 113];
          },
          miss: function () { var left = 2 * n - d.tri - 2 * d.sq; flag = true; head.shake(); X.say(X.solo ? (left ? 'I have a hole in my tummy!' : 'Use both shapes!') : left ? 'I have a hole in my tummy! ' + (r.mode === 'sq' ? left / 2 + ' more.' : 'A triangle fills half a square.') : 'Use both shapes, please!'); X.later(4600, function () { flag = false; X.say(X.askFor()); }); },
          win: function () { alive = true; flag = false; head.spin(); st.burst(50, 40, ['💖', '✨']); X.say('No holes! I am alive!'); }
        };
      }
    });
  });
})();
