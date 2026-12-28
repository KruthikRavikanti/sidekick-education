/* Sidekick game shell: mixer. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ mixer
     The paint shop. A recipe mixes two colors in a ratio, and a sample jar shows the color it makes. The child
     mixes a bigger (or smaller) pot with the same color by adding scoops of each paint. The pot changes color
     live with every scoop, right next to the sample, so a pot with the ratio off can be seen to be off.
     A right mix is painted onto the next panel of the mural.

     Teaching fades. `teach: 2` (the default for round 1) shows a ratio table filled in batch by batch up to the
     row to find, and groups the scoops in batches. `teach: 1` (round 2) shows only the recipe row and the row
     to find. After that there is no table until a miss, when the child's own pot is written into it.
     Tapping the painter swaps the two paints. That is the child's own choice.

     Round keys: recipe [a, b] (scoops of the first and second paint),
                 make { a: n } or { b: n } (how many scoops of one paint the new pot must have),
                 trap (scoops of the OTHER paint in the known slip: default adds the same amount to both),
                 pick [[a, b], [a, b], [a, b]]: a second job. Three closed tins, each labeled with its scoops, and the
                 child taps the one that will match the sample. Exactly one must be the same ratio as the recipe.
                 On a miss the chosen tin opens and its color is seen next to the sample. Never the last round.
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6).
     The last round is the solo mix and may be { alt: [...] }. */
  function mixer(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('mixer', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], painted = [], MAX = 16, pair = 0;
    var PAIRS = [['red', '#e2543f', 'yellow', '#ffd45c'], ['blue', '#3f93d2', 'yellow', '#ffd45c'], ['red', '#e2543f', 'blue', '#3f93d2'], ['blue', '#3f93d2', 'white', '#f7f3ea']];
    var hex = function (c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; };
    var blend = function (ca, cb, a, b) { if (a + b === 0) return '#e9e4d8'; var x = hex(ca), y = hex(cb), f = a / (a + b); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(x[i] * f + y[i] * (1 - f)); }).join(',') + ')'; };

    function read(o, name) {
      var rc = o.recipe, mk = o.make || {};
      if (!Array.isArray(rc) || rc.length !== 2 || !(rc[0] >= 1) || !(rc[1] >= 1) || rc[0] % 1 || rc[1] % 1) fail('mixer', name + ' needs `recipe`: [a, b] in whole scoops');
      if (Array.isArray(o.pick)) {
        var same = function (t) { return Array.isArray(t) && t.length === 2 && t[0] >= 1 && t[1] >= 1 && t[0] * rc[1] === t[1] * rc[0]; }, good = o.pick.map(same), ans = good.indexOf(true);
        var add = o.pick.map(function (t, i) { return !good[i] && Array.isArray(t) && t[0] - rc[0] === t[1] - rc[1]; }).indexOf(true), tr = o.trap == null ? add : +o.trap;
        if (o.pick.length !== 3 || good.filter(Boolean).length !== 1 || !(tr >= 0 && tr < 3) || tr === ans || o.pick.some(function (t) { return !Array.isArray(t) || !(t[0] >= 1 && t[1] >= 1 && t[0] <= MAX && t[1] <= MAX); })) fail('mixer', name + ' is a pick round: it needs three tins [a, b], exactly one in the same ratio as the recipe, and a `trap` tin (or one that adds the same to both)');
        return { a: rc[0], b: rc[1], pick: true, tins: o.pick, ans: ans, trap: tr, k: o.pick[ans][0] / rc[0], A: o.pick[ans][0], B: o.pick[ans][1] };
      }
      var onA = mk.a != null, n = +(onA ? mk.a : mk.b), base = onA ? rc[0] : rc[1], other = onA ? rc[1] : rc[0], need = n * other / base;
      if (!(n >= 1) || n % 1 || n === base || need % 1 || n > MAX || need > MAX) fail('mixer', name + ' needs `make` { a: n } or { b: n } that gives whole scoops, up to ' + MAX + ', and is not the recipe itself');
      var trap = o.trap == null ? other + (n - base) : +o.trap;
      if (!(trap >= 1) || trap % 1 || trap > MAX || trap === need) fail('mixer', name + ' needs a `trap` from 1 to ' + MAX + ' that is not the answer (got ' + trap + ')');
      return { a: rc[0], b: rc[1], onA: onA, A: onA ? n : need, B: onA ? need : n, tA: onA ? n : trap, tB: onA ? trap : n, k: n / base };
    }
    // the lesson: the hand mixes batch by batch, so the pot has the sample's color after every batch. how: what to do. lines: why it works
    function teachIt(r) {
      var P = PAIRS[pair], A = P[0], B = P[2], gcd = function (x, y) { return y ? gcd(y, x % y) : x; }, g = r.k % 1 === 0 ? 1 : gcd(r.a, r.b), a = r.a / g, b = r.b / g, m = r.A / a, i, plan = [], one = r.onA ? A : B, mine = r.onA ? r.A : r.B, per = r.onA ? r.a : r.b;
      if (r.pick) {
        var t = r.tins[r.trap], d = t[0] - r.a;
        return { plan: [{ tap: 'tin' + r.ans }], how: ['Each tin says what is in it. Tap the one that will match.', { at: 1, say: 'Same recipe, same color. Paint with it!' }],
          lines: ['Which tin is full batches of ' + r.a + ' and ' + r.b + '? ' + r.A + ' and ' + r.B + ': ' + r.k + ' batches.', { at: 1, say: t[0] + ' and ' + t[1] + ' is not. ' + (d === t[1] - r.b ? 'It adds ' + d + ' to both, and the color changes.' : 'Its color is off.') }] };
      }
      for (i = 0; i < m; i++) plan.push({ tap: 'moreA', times: a }, { tap: 'moreB', times: b });
      return { plan: plan, how: ['+ adds one scoop. The pot shows its color at once.', { at: a + b, say: 'Make it look just like the sample jar.' }],
        lines: g === 1 ? ['This pot needs ' + mine + ' ' + one + '. A batch has ' + per + ', so make ' + m + ' batches.', { at: a + b, say: 'One batch in, and the color fits. Now a whole batch again.' }, { at: m * (a + b), say: m + ' batches: ' + r.A + ' ' + A + ' and ' + r.B + ' ' + B + '. Same color!' }]
          : [r.a + ' and ' + r.b + ' is ' + g + ' small batches of ' + a + ' and ' + b + '.', { at: a, say: 'This pot has ' + mine + ' ' + one + ', so it is ' + (m === 1 ? 'just 1 small batch.' : m + ' small batches.') }, { at: m * (a + b), say: r.A + ' ' + A + ' and ' + r.B + ' ' + B + '. A smaller pot, the same color!' }] };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Full help, and nothing in it is counted
      var r = read(o, name); if (r.pick && solo) fail('mixer', 'the last round cannot be a pick round');
      var order = r.pick ? S.shuffle([0, 1, 2]) : [], teach = demo && !r.pick ? 2 : solo || r.pick ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach), onDone = null, onMissed = null;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('mixer', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var made = function (stage) { var p = stage.get('pot'); return p ? (r.pick ? 'tin' + p.data.pick : p.data.a + ':' + p.data.b) : null; };
      var path = function (a, b) { return [{ tap: 'moreA', times: a }, { tap: 'moreB', times: b }]; };
      var words = function () { var P = PAIRS[pair]; return { A: P[0], B: P[2], ca: P[1], cb: P[3] }; };
      var askFor = function () { var w = words(); return str(o.ask || ((r.pick ? 'The recipe is ' : '') + r.a + ' ' + w.A + ' for every ' + r.b + ' ' + w.B + '. ' + (r.pick ? 'Which tin will match the sample? Tap it.' : 'This pot needs ' + (r.onA ? r.A + ' ' + w.A : r.B + ' ' + w.B) + '. Match the sample!'))); };
      var L = teachIt(r);
      return {
        demo: !!demo, askNow: function () { var w = words(); return r.pick ? 'Which tin matches ' + r.a + ' ' + w.A + ' for every ' + r.b + ' ' + w.B + '?' : 'The recipe: ' + r.a + ' ' + w.A + ' for every ' + r.b + ' ' + w.B + '.'; }, how: L.how, lines: L.lines,
        id: 'mix' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Paint it!', scene: 'paper', height: 122,
        say: o.say || (solo ? 'Last pot, all by yourself. Match the sample, then paint.'
          : r.pick ? 'A different job. Three tins are already mixed. Only one has the same recipe as the sample. Which one?'
          : teach === 2 ? 'Add scoops of each paint and watch the pot. The table shows the recipe made again and again: every batch adds the same pair.'
          : teach === 1 ? 'The table only shows the recipe now. How many batches is this pot?' : r.k < 1 ? 'A smaller pot this time. Same color, fewer scoops.' : 'No table this time. Keep the recipe the same in every batch.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'A perfect match! ' + r.A + ' and ' + r.B + ' is the same recipe as ' + r.a + ' and ' + r.b + '.'),
        setup: function (stage, sk) {
          var a = 0, b = 0, won = false, wave = 0, mineRow = null, k, askText = askFor();
          if (index === 0 && !demo) painted.length = 0;
          stage.block({ x: 0, y: 0, w: 100, h: 122, color: 'linear-gradient(#f4efe6 0%, #f4efe6 72%, #d8c7a8 72%)', round: 0, z: 1 });
          // the mural: one panel for every pot, painted with what was mixed
          var mx = function (i) { return 9 + i * (60 / Math.max(1, total - 1)); }, panels = [];
          for (k = 0; k < total; k++) panels.push(stage.block({ x: mx(k) - 6, y: 7, w: 12, h: 11.4, color: painted[k] || '#ffffff', border: INK, round: 1.6, z: 2 }));
          stage.sprite({ emoji: '🖼️', size: 4.4, x: 78, y: 12.6, z: 3 });
          stage.block({ x: 3, y: 21.6, w: 94, h: 17.4, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          var who = stage.sprite({ id: 'painter', emoji: '🧑‍🎨', size: 9.6, x: 11, y: 30.3, z: 6, float: true, label: 'The painter. Tap to swap the paints.', tap: function (s) { if (won) return; pair = (pair + 1) % PAIRS.length; s.pop(); askText = askFor(); ask.set(askText); draw(); sound('pop'); } });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 24.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 58, y: 30.3, w: 72, size: 3.4, z: 5 });
          var jar = function (color, big) { var n = big ? 22 : 13; return '<svg viewBox="0 0 24 24"><path d="M4 8h16l-1.4 12.4a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8Z" fill="' + color + '" stroke="' + K.LINE + '" stroke-width=".7"/><rect x="2.6" y="5" width="18.8" height="3.4" rx="1.4" fill="#c9d2da" stroke="' + K.LINE + '" stroke-width=".7"/><path d="M6 3.2Q12 -1 18 3.2" fill="none" stroke="' + K.LINE + '" stroke-width=".7"/></svg>'; };
          var sample = stage.sprite({ html: '', w: 15, h: 15, x: 14, y: 53, z: 5, label: 'The sample' }); stage.label({ text: 'Sample', x: 14, y: 63.4, size: 3, card: true, z: 6 });
          var pot = stage.sprite({ id: 'pot', html: '', w: 27, h: 27, x: 42, y: 54.5, z: 5, label: 'Your pot', data: { a: 0, b: 0, pick: null } }); if (r.pick) pot.hide(); else stage.label({ text: 'Your pot', x: 42, y: 69.6, size: 3, card: true, z: 6 });
          var table = stage.sprite({ html: '', w: 34, h: 30, x: 79, y: 55.5, z: 5, label: 'The ratio table' }); table.el.style.pointerEvents = 'none';
          var rowsA = stage.sprite({ html: '', w: 66, h: 9, x: 50, y: 84, z: 5, label: 'Scoops of the first paint' }), rowsB = stage.sprite({ html: '', w: 66, h: 9, x: 50, y: 99, z: 5, label: 'Scoops of the second paint' });
          rowsA.el.style.pointerEvents = 'none'; rowsB.el.style.pointerEvents = 'none'; if (r.pick) { rowsA.hide(); rowsB.hide(); }
          // pick rounds: three closed tins. A tin shows its color only once it has been opened.
          var tins = [], opened = [false, false, false], paintTins = function () {
            var w = words(), want = r.a / (r.a + r.b);
            tins.forEach(function (sp, i) {
              var e = order[i], t = r.tins[e], f = t[0] / (t[0] + t[1]), shown = Math.max(0, Math.min(1, want + (f - want) * 3)), on = pot.data.pick === e;
              sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6cqw;background:' + (on ? '#ffe38a' : '#fff') + ';border:' + (on ? '.7cqw solid ' : '.4cqw solid ') + INK + ';border-radius:3cqw;box-shadow:0 .7cqw 0 ' + K.EDGE + ';cursor:pointer;font:600 3.3cqw/1.15 Fredoka,sans-serif;color:' + INK + '"><div style="width:12cqw;height:12cqw">' + jar(opened[e] ? blend(w.ca, w.cb, shown, 1 - shown) : '#c9d2da') + '</div><div>' + t[0] + ' ' + w.A + '</div><div>' + t[1] + ' ' + w.B + '</div></div>', w: 29, h: 31 });
            });
          };
          var nameA = stage.label({ text: '', x: 50, y: 77.6, size: 3, z: 6 }), nameB = stage.label({ text: '', x: 50, y: 92.6, size: 3, z: 6 });
          var dots = function (m, color, per) { var out = '', i; for (i = 0; i < m; i++) out += '<span style="width:3.2cqw;height:3.2cqw;border-radius:50%;background:' + color + ';border:.4cqw solid ' + K.EDGE + ';box-sizing:border-box;flex:none;margin-right:' + (per && (i + 1) % per === 0 ? '1.5cqw' : '.25cqw') + '"></span>'; return '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:flex-start;background:rgba(255,255,255,.7);border-radius:2cqw;padding:0 1cqw;box-sizing:border-box;overflow:hidden">' + out + '</div>'; };
          var cell = function (t, strong, col) { return '<td style="padding:.5cqw 1cqw;text-align:center;border:.4cqw solid ' + K.EDGE + ';font:' + (strong ? 700 : 600) + ' 3.3cqw/1.1 Fredoka,sans-serif;color:' + INK + ';background:' + (col || '#fff') + '">' + t + '</td>'; };
          var draw = function () {
            var w = words(), rows = '', i, show = teach || mineRow;
            sample.set({ html: jar(blend(w.ca, w.cb, r.a, r.b)), w: 15, h: 15 }); // the pot's color is pushed three times further from the sample than real paint would be, so a ratio that is off can be seen
            var want = r.a / (r.a + r.b), f = a + b ? a / (a + b) : 0, shown = Math.max(0, Math.min(1, want + (f - want) * 3));
            pot.set({ html: jar(a + b ? blend(w.ca, w.cb, shown, 1 - shown) : '#e9e4d8', true), w: 27, h: 27 });
            rowsA.set({ html: dots(a, w.ca, teach ? r.a : 0), w: 66, h: 9 }); rowsB.set({ html: dots(b, w.cb, teach ? r.b : 0), w: 66, h: 9 });
            nameA.set(r.pick ? '' : a + ' ' + w.A); nameB.set(r.pick ? '' : b + ' ' + w.B); if (r.pick) paintTins();
            if (show) {
              rows += '<tr>' + cell(w.A, true, w.ca === '#ffd45c' || w.ca === '#f7f3ea' ? w.ca : '#fde3de') + cell(w.B, true, '#fff6cf') + '</tr><tr>' + cell(r.a) + cell(r.b) + '</tr>';
              if (teach === 2 && r.k % 1 === 0) for (i = 2; i < r.k; i++) rows += '<tr>' + cell(r.a * i) + cell(r.b * i) + '</tr>';
              if (teach) rows += '<tr>' + cell(r.onA ? r.A : '?', true, '#eef6ff') + cell(r.onA ? '?' : r.B, true, '#eef6ff') + '</tr>';
              if (mineRow) rows += '<tr>' + cell(mineRow[0], true, '#ffe9e2') + cell(mineRow[1], true, '#ffe9e2') + '</tr>';
            }
            table.set({ html: show ? '<table style="border-collapse:collapse;margin:0 auto;background:#fff">' + rows + '</table>' : '', w: 34, h: 30 });
          };
          var turn = function (which, d) {
            if (won) return;
            var cur = which === 'a' ? a : b, next = Math.max(0, Math.min(MAX, cur + d));
            if (next === cur) { (which === 'a' ? rowsA : rowsB).shake(); return; }
            if (which === 'a') a = next; else b = next;
            pot.data.a = a; pot.data.b = b; mineRow = null; wave += 1; draw(); pot.pop(); feel('👀'); ask.set(askText); sound('tick');
          };
          order.forEach(function (e, i) { tins.push(stage.sprite({ id: 'tin' + e, html: '', w: 29, h: 31, x: 18.5 + i * 31.5, y: 92, z: 9, label: 'A tin with ' + r.tins[e][0] + ' and ' + r.tins[e][1] + ' scoops', tap: function () { if (won) return; pot.data.pick = e; opened = [false, false, false]; wave += 1; feel('👀'); ask.set(askText); paintTins(); sound('tick'); } })); });
          (r.pick ? [] : [['lessA', '−', 'a', -1, 8, 84], ['moreA', '+', 'a', 1, 92, 84], ['lessB', '−', 'b', -1, 8, 99], ['moreB', '+', 'b', 1, 92, 99]]).forEach(function (c) {
            stage.sprite({ id: c[0], html: tile(c[1], c[3] > 0, 5), w: 12.4, h: 11, x: c[4], y: c[5], z: 9, label: (c[3] > 0 ? 'One more scoop' : 'One scoop fewer') + ' of the ' + (c[2] === 'a' ? 'first' : 'second') + ' paint', tap: function () { turn(c[2], c[3]); } });
          });
          stage.sprite({ emoji: '🪣', size: 6, x: 14, y: 113, z: 3 }); stage.sprite({ emoji: '🖌️', size: 6, x: 86, y: 113, z: 3 });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🎨' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Pot ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🎨' }).pop(); };
          draw();
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), w = words();
            if (r.pick) {
              // the chosen tin is opened and its color is held up against the sample
              var t = r.tins[pot.data.pick], tf = t[0] / (t[0] + t[1]);
              mark(false); feel('🤔'); sound('no'); sample.pop(); opened[pot.data.pick] = true; paintTins();
              ask.set('That tin has ' + t[0] + ' ' + w.A + ' and ' + t[1] + ' ' + w.B + '. Opened up, it has too much ' + (tf > r.a / (r.a + r.b) ? w.A : w.B) + '.');
              sk.after(4200, function () { if (mine !== wave || won) return; ask.set(askText); });
              return;
            }
            var fa = a / (a + b), want = r.a / (r.a + r.b), right = Math.abs(fa - want) < 1e-9;
            mark(false); feel('🤔'); sound('no'); pot.shake(); sample.pop();
            // the miss puts the child's own pot into the table and holds it up against the sample
            mineRow = [a, b]; draw();
            ask.set(right ? 'That is the right color, but this pot needs ' + (r.onA ? r.A + ' ' + w.A : r.B + ' ' + w.B) + '.'
              : solo ? 'Hmm. The pot does not match the sample yet.' : 'Your pot has ' + a + ' ' + w.A + ' and ' + b + ' ' + w.B + '. Next to the sample it has too much ' + (fa > want ? w.A : w.B) + '.');
            sk.after(4200, function () { if (mine !== wave || won) return; ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); mineRow = null; draw();
            var w = words(), color = blend(w.ca, w.cb, r.a, r.b); if (!demo) painted[index] = color;
            if (r.pick) { opened = [true, true, true]; paintTins(); }
            ask.set(index === total - 1 ? 'The mural is finished!' : 'A perfect match! ' + (r.k % 1 === 0 ? 'That is ' + r.k + ' batches of the recipe.' : 'Same recipe, smaller pot.'));
            // the wow moment: a brush sweeps up to the wall and the next panel of the mural takes the color
            var brush = stage.sprite({ emoji: '🖌️', size: 9, x: 42, y: 50, z: 30 }); brush.moveTo(mx(index), 13);
            sk.after(650, function () { panels[index].set({ color: color }); stage.burst(mx(index), 12, ['✨', '⭐']); brush.remove(); });
            if (index === total - 1) sk.after(1700, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              ask.set('What a mural! ' + first + ' of ' + total + ' mixed right the first time.'); stage.burst(40, 12, ['🎉', '⭐', '🎨']); sk.confetti();
            });
          };
        },
        check: function (stage) { return made(stage) === (r.pick ? 'tin' + r.ans : r.A + ':' + r.B); },
        solution: function () { return demo ? L.plan : r.pick ? [{ tap: 'tin' + r.ans }] : path(r.A, r.B); },
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === (r.pick ? 'tin' + r.trap : r.tA + ':' + r.tB); }, say: str(o.why || 'Adding the same number of scoops to both changes the color. Every batch needs ' + r.a + ' of one and ' + r.b + ' of the other.'), steps: function () { return r.pick ? [{ tap: 'tin' + r.trap }] : path(r.tA, r.tB); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var p = stage.get('pot'); return !!(p && (r.pick ? p.data.pick != null : p.data.a > 0 && p.data.b > 0)); }
      };
    }
    var used = [], last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister pot for a lesson: the same job (a bigger pot, a smaller pot, or the three tins) with a recipe this game does not ask
    var demo = function (i) {
      var r = read(used[i], 'a lesson'), asked = rounds.concat(rounds[last].alt || []).map(function (q) { return String(q.recipe); }), fresh = function (l) { l = l.filter(function (v) { return asked.indexOf(String(v[0])) < 0; }); return l[i % 2 && l.length > 1 ? 1 : 0]; };
      var v = fresh(r.pick ? [[[1, 2], [[3, 6], [2, 3], [4, 5]]], [[3, 1], [[5, 3], [6, 2], [4, 2]]]] : r.k < 1 ? [[[8, 6], 4], [[6, 4], 3]] : [[[1, 2], 3], [[2, 1], 4], [[1, 4], 2]]), o = !v ? used[i] : r.pick ? { recipe: v[0], pick: v[1] } : { recipe: v[0], make: { a: v[1] } };
      if (v) o.hints = ['Make whole batches.']; var D = build(o, Math.min(i, last - 1), false, 'a lesson', true); D.same = !v; return D;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🎨', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('mixer', mixer);
})();
