/* Sidekick game shell: garden. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ garden
     A garden bed, for multiplication. A bed is rows of plants, so a product is something the child can see,
     build and cut in two.

       grow:  [r, c]   "3 rows of 4." The bed starts as one plant. The child adds rows and plants in a row until
                       the bed matches. The bed is the answer; no number is typed.
       seeds: [r, c]   A bed of r rows of c holes. The child buys seeds for it: tap the packet for ten seeds, tap
                       the seed for one. A fence can be dropped between two rows (tap the fence, and tap again to
                       move it down), which cuts the bed into two easier beds: 6 x 7 becomes 5 x 7 and 1 x 7.
                       `fence: 5` puts the fence there to begin with.

     A miss plays out. In a seeds round every seed bought is planted, one to a hole, so empty holes or left over
     seeds show. In a grow round the bed the child made is read back ("1 row of 7").
     One choice, asked for first: what to grow (round 1 opens with six to pick from; `play: false` skips it).
     Something to keep: every bed that grows adds its plant to the row at the top.
     Very little to read, and a hand shows the first tap of each kind in every guided round.

     Teaching fades. `teach: 2` (round 1): the bed counts its plants as it grows, and a fenced bed shows what each
     part comes to (5 x 7 = 35). `teach: 1` (round 2): a fenced bed names its parts (5 x 7) but not what they come
     to. After that nothing is written until a miss.

     Round keys: grow or seeds (1 to 6 rows, 1 to 9 in a row), fence (seeds only: rows above the fence),
                 trap (grow: [rows, in a row] of the bed made in the known slip; seeds: the number of seeds),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: nothing to pick), rounds (3 to 6).
                 To re-theme: plants ['🌻', ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
  function garden(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('garden', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], kind = 0, RMAX = 6, CMAX = 9;
    var PLANTS = K.themed(spec.plants, ['🌻', '🥕', '🌷', '🍓', '🌽', '🥬']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var taps = function (id, n) { var out = []; while (n > 0) { out.push({ tap: id, times: Math.min(20, n) }); n -= 20; } return out; };

    function read(o, name) {
      var grow = Array.isArray(o.grow), pair = grow ? o.grow : o.seeds;
      if (!Array.isArray(pair) || pair.length !== 2) fail('garden', name + ' needs `grow`: [rows, in a row] or `seeds`: [rows, in a row]');
      var rr = pair[0], cc = pair[1];
      if (!whole(rr) || !whole(cc) || rr < 1 || rr > RMAX || cc < 1 || cc > CMAX || rr * cc < 2) fail('garden', name + ' needs 1 to ' + RMAX + ' rows and 1 to ' + CMAX + ' in a row');
      var r = { grow: grow, r: rr, c: cc, p: rr * cc, fence: 0 };
      if (grow) {
        var t = o.trap; if (!Array.isArray(t) || t.length !== 2 || !whole(t[0]) || !whole(t[1]) || t[0] < 1 || t[0] > RMAX || t[1] < 1 || t[1] > CMAX || (t[0] === rr && t[1] === cc) || (t[0] === 1 && t[1] === 1)) fail('garden', name + ' needs a `trap`: [rows, in a row] that is not the answer');
        r.trap = t;
      } else {
        if (!whole(+o.trap) || +o.trap < 1 || +o.trap > 99 || +o.trap === r.p) fail('garden', name + ' needs a `trap` from 1 to 99 that is not the answer');
        r.trap = +o.trap;
        if (o.fence != null) { if (!whole(o.fence) || o.fence < 1 || o.fence >= rr) fail('garden', name + ' needs a `fence` between two rows'); r.fence = o.fence; }
      }
      return r;
    }
    // what a tutor would say while the hand plays the same kind of round
    function tell(r) {
      var list = [], i, by = r.c === 2 || r.c === 5 ? r.c : r.r === 2 || r.r === 5 ? r.r : r.c, down = by !== r.c, rows = function (n) { return n + (n === 1 ? ' row of ' : ' rows of ') + r.c; };
      if (r.grow) { for (i = 0; i < r.r; i++) list.push(r.c); return [rows(r.r) + ' means ' + r.r + ' lines of plants.', { at: r.r - 1, say: 'Now put ' + r.c + ' in every line.' }, { at: 99, say: list.join(' + ') + ' = ' + r.p + '. That is ' + r.r + ' × ' + r.c + '.' }]; }
      if (r.fence || r.r > 5) { var top = r.fence || 5, low = r.r - top; return [r.fence ? 'The fence cuts the big bed into 2 easy beds.' : 'A big bed! Slide the fence under ' + top + ' rows.', { at: r.fence ? 1 : top, say: rows(top) + ' is ' + top * r.c + '. ' + low + ' more ' + (low === 1 ? 'row' : 'rows') + ' is ' + low * r.c + '.' }, { at: 99, say: top * r.c + ' + ' + low * r.c + ' = ' + r.p + ' seeds.' }]; }
      for (i = by; i <= r.p; i += by) list.push(i);
      return [down ? 'Look down the bed. Every line down has ' + by + ' holes.' : 'Every row has ' + by + ' holes. Count by ' + by + 's.', { at: 1, say: (down ? 'Count by ' + by + 's: ' : 'Once for each row: ') + list.join(', ') + '.' }, { at: 99, say: rows(r.r) + ' is ' + r.p + ' seeds.' }];
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('garden', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askFor = function () { return str(o.ask || (r.grow ? r.r + (r.r === 1 ? ' row of ' : ' rows of ') + r.c + ' ' + PLANTS[kind] + '. Grow it!' : r.r + (r.r === 1 ? ' row of ' : ' rows of ') + r.c + '. How many seeds?')); };
      var bedSteps = function (a, b) { return taps('rowMore', a - 1).concat(taps('colMore', b - 1)); };
      var seedSteps = function (n) { return taps('ten', Math.floor(n / 10)).concat(taps('one', n % 10)); };
      var steps = function (slip) { return (gate0 && !again ? [{ tap: 'pick1' }] : demo && !r.grow && !r.fence && r.r > 5 ? taps('fence', 5) : []).concat(r.grow ? (slip ? bedSteps(r.trap[0], r.trap[1]) : bedSteps(r.r, r.c)) : seedSteps(slip ? r.trap : r.p)); };
      me = {
        gated: gate0, askNow: askFor, comeBack: function () { again = true; this.back = true; if (gate0) this.say = r.grow ? 'Make the rows!' : 'Buy a seed for every hole!'; }, lines: tell(r),
        how: r.grow ? ['Left: how many rows. Right: how many in a row.', { at: r.r - 1, say: 'Rows are done. Now ' + r.c + ' plants in every row.' }] : r.fence ? ['The fence cuts the big bed into 2 easy beds.', { at: 1, say: 'Buy a seed for every hole: ' + r.fence * r.c + ' and ' + (r.r - r.fence) * r.c + '.' }] : ['Every hole needs one seed.', { at: 1, say: r.r + (r.r === 1 ? ' row of ' : ' rows of ') + r.c + ' is ' + r.p + ' holes. So buy ' + r.p + ' seeds!' }],
        id: 'bed' + (index + 1), phase: solo ? 'solo' : 'guided', action: r.grow ? 'Grow!' : 'Plant!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last bed. You can do it!' : (gate0 ? 'Pick what to grow. Then ' : '') + (r.grow ? (gate0 ? 'make' : 'Make') + ' the rows!' : (gate0 ? 'buy' : 'Buy') + ' a seed for every hole!')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || ('Yes! ' + r.r + ' × ' + r.c + ' = ' + r.p + '.')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, rows = r.grow ? 1 : r.r, cols = r.grow ? 1 : r.c, n = 0, fence = r.fence, won = false, wave = 0, started = !gate, moved = false, help = again, planted = false, k;
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#bfe9ff 0%, #e3f6ff 20%, #b9e29b 20%, #a3d98a 100%)', round: 0, z: 1 });
          stage.sprite({ emoji: '☀️', size: 6, x: 8, y: 4.6, z: 2, float: true });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🐇', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The rabbit' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var intro = 'Pick what to grow!';
          var ask = stage.label({ id: 'ask', text: started ? askFor() : intro, x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 2600, function () { if (mine !== wave || won) return; ask.set(started ? askFor() : intro); }); };
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { rows: rows, cols: cols, n: 0, moved: false, started: started } }); state.el.style.pointerEvents = 'none';
          var bed = stage.sprite({ html: '', w: 96, h: 62, x: 50, y: 57, z: 3, label: 'The garden bed' }); bed.el.style.pointerEvents = 'none';
          var pill = function (text, hot) { return '<span style="padding:.2cqw 1.8cqw .3cqw;border-radius:99px;background:' + (hot ? '#ffd45c' : '#ffffff') + ';border:.35cqw solid ' + INK + ';font:700 3.4cqw/1.25 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + text + '</span>'; };
          var bedHtml = function () {
            // cells are as big as the bed allows, so a small bed has big plants
            var cs = Math.min(9.4, 84 / cols, 50 / rows), i, j, out = '', label = teach >= 1 || help, show = r.grow || planted, cut = !r.grow && fence > 0 && fence < rows;
            var part = function (a) { return pill(a + ' × ' + cols + (teach >= 2 || help ? ' = ' + a * cols : ''), true); };
            for (i = 0; i < rows; i++) {
              if (cut && i === fence) out += '<div style="width:100%;height:1.4cqw;margin:.5cqw 0;border-radius:99px;background:repeating-linear-gradient(90deg,#8a5a2b 0 2cqw,#c9902f 2cqw 3cqw)"></div>';
              out += '<div style="display:flex;justify-content:center">';
              for (j = 0; j < cols; j++) {
                var at = i * cols + j, full = r.grow || (planted && at < n);
                out += '<span style="width:' + cs.toFixed(2) + 'cqw;height:' + cs.toFixed(2) + 'cqw;flex:none;display:flex;align-items:center;justify-content:center;font-size:' + (cs * 0.78).toFixed(2) + 'cqw;line-height:1">' + (full ? (won || r.grow ? PLANTS[kind] : '🌱') : '<span style="width:42%;height:42%;border-radius:50%;background:' + (planted && !won ? '#ffb3a6' : '#7a4a22') + ';' + (planted && !won ? 'outline:.3cqw solid #e2543f' : '') + '"></span>') + '</span>';
              }
              out += '</div>';
            }
            var side = '';
            if (cut && label) side = '<div style="position:absolute;right:.6cqw;top:0;bottom:0;display:flex;flex-direction:column;justify-content:space-around;align-items:flex-end;pointer-events:none"><div>' + part(fence) + '</div><div>' + part(rows - fence) + '</div></div>';
            return '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center"><div class="gd-bed" style="position:relative;box-sizing:border-box;padding:1.4cqw ' + (cut && label ? '24cqw 1.4cqw 2cqw' : '2cqw') + ';border-radius:3cqw;background:#9b6a3c;border:.6cqw solid #6b4226;box-shadow:inset 0 -1cqw 0 rgba(0,0,0,.15)">' + (started ? out : '') + side
              + (started && r.grow && label ? '<span style="position:absolute;right:-1cqw;top:-3cqw">' + pill(rows * cols) + '</span>' : '') + '</div></div>';
          };

          // grow: two pairs of buttons, one for rows and one for how many in a row
          var keys = {}, key = function (id, text, x, w, y, hot, label, fn) { keys[id] = stage.sprite({ id: id, html: tile(text, hot, 5), w: w, h: 12.6, x: x, y: y, z: 9, label: label, hidden: !started, tap: function () { if (won || !started) return; fn(); } }); };
          var readout = function (x, id) { return stage.sprite({ id: id, html: '', w: 22, h: 12.6, x: x, y: 104, z: 8, hidden: !started }); }, outR = null, outC = null;
          var change = function (dr, dc) {
            var nr = rows + dr, nc = cols + dc; if (nr < 1 || nr > RMAX || nc < 1 || nc > CMAX) { bed.shake(); sound('no'); return; }
            rows = nr; cols = nc; moved = true; wave += 1; ask.set(askFor()); draw(); bed.pop(); sound(dr + dc > 0 ? 'pop' : 'tick');
          };
          if (r.grow) {
            key('rowLess', '−', 7.5, 11, 104, false, 'One row fewer', function () { change(-1, 0); }); outR = readout(24.5, 'rowsOut'); key('rowMore', '+', 41.5, 11, 104, true, 'One more row', function () { change(1, 0); });
            key('colLess', '−', 58.5, 11, 104, false, 'One fewer in every row', function () { change(0, -1); }); outC = readout(75.5, 'colsOut'); key('colMore', '+', 92.5, 11, 104, true, 'One more in every row', function () { change(0, 1); });
          } else {
            key('fence', '🚧', 10, 15, 99, false, 'The fence. Tap to cut the bed in two, and again to move it down.', function () { fence = (fence + 1) % rows; wave += 1; ask.set(askFor()); draw(); bed.pop(); sound('chop'); });
            key('ten', '+10 🌱', 35, 26, 99, true, 'A packet of ten seeds', function () { if (n + 10 > 99) { sound('no'); return; } hist.push(n); n += 10; did(); });
            key('one', '+1 🌱', 62, 20, 99, true, 'One seed', function () { if (n + 1 > 99) { sound('no'); return; } hist.push(n); n += 1; did(); });
            key('undo', '↩', 87, 15, 99, false, 'Take the last seeds back', function () { if (!hist.length) { sound('no'); return; } n = hist.pop(); planted = false; moved = n > 0; wave += 1; ask.set(askFor()); draw(); sound('tick'); });
          }
          // a tap on the bed drops one seed. It has to land on the bed itself, not beside it
          if (!r.grow) K.touch(stage, { x: 3, y: 26, w: 94, h: 62, z: 9, on: function () { return started && !won; }, tap: function (x, y) {
            var q = bed.el.querySelector('.gd-bed'), b = q && q.getBoundingClientRect(), s = stage.el.getBoundingClientRect(), u = s.width / 100, px = s.left + x * u, py = s.top + y * u;
            return !b || (px >= b.left - u && px <= b.right + u && py >= b.top - u && py <= b.bottom + u) ? 'one' : null;
          } });
          var hist = [], did = function () { moved = true; planted = false; wave += 1; ask.set(askFor()); draw(); sound('pop'); };
          var bag = r.grow ? null : stage.sprite({ id: 'bag', html: '', w: 70, h: 10.6, x: 50, y: 115.4, z: 8, hidden: !started }); if (bag) bag.el.style.pointerEvents = 'none';

          var dots = [];
          if (gate) PLANTS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 104, z: 12, label: 'Grow this', tap: function () {
              if (started) return; kind = i; started = true; dots.forEach(function (d) { d.hide(); });
              Object.keys(keys).forEach(function (id) { keys[id].show(); }); [outR, outC, bag].forEach(function (s) { if (s) s.show(); });
              sound('ding'); feel('😀'); ask.set(askFor()); draw(); bed.pop(); if (me.started) me.started();
            } }));
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : PLANTS[kind], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Bed ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            bed.set({ html: bedHtml(), w: 96, h: 62 });
            var box = function (text) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;font:700 3.6cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + text + '</div>'; };
            if (outR) { outR.set({ html: box(rows + (rows === 1 ? ' row' : ' rows')), w: 22, h: 12.6 }); outC.set({ html: box(cols + ' in a row'), w: 22, h: 12.6 }); }
            if (bag) bag.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:1.6cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 5cqw/1 Fredoka,sans-serif;color:#ffd45c;white-space:nowrap"><span style="font-size:4.4cqw">🌱</span>' + (n || '?') + '</div>', w: 70, h: 10.6 });
            state.data.rows = rows; state.data.cols = cols; state.data.n = n; state.data.moved = moved; state.data.started = started;
            var at = null;
            if (!(solo || won || planted)) {
              if (!started) at = [15, 111];
              else if (r.grow) { if (teach >= 2 ? !(rows === r.r && cols === r.c) : !moved) at = rows < r.r ? [45, 111] : rows > r.r ? [11, 111] : cols < r.c ? [96, 111] : [62, 111]; }
              else if (teach >= 1 && fence === 0 && rows > 5 && !moved) at = [14, 106];
              else if (!moved) at = [40, 106];
            }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1);
            mark(false); sound('no'); help = true; feel('🤔'); host.shake();
            if (r.grow) { draw(); bed.shake(); ask.set(solo ? 'That is not the bed!' : 'You made ' + rows + (rows === 1 ? ' row of ' : ' rows of ') + cols + '.'); sk.after(3600, function () { if (mine !== wave || won) return; ask.set(askFor()); }); return; }
            // every seed is planted, one to a hole, so empty holes or left over seeds show
            planted = true; draw(); bed.pop();
            ask.set(solo ? (n < r.p ? 'Uh oh. Empty holes!' : 'Hmm. Seeds left over!') : n < r.p ? (r.p - n) + (r.p - n === 1 ? ' hole is' : ' holes are') + ' empty!' : (n - r.p) + (n - r.p === 1 ? ' seed' : ' seeds') + ' left over!');
            sk.after(4400, function () { if (mine !== wave || won) return; planted = false; draw(); ask.set(askFor()); });
          };
          onDone = function () {
            won = true; wave += 1; planted = true; help = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: PLANTS[kind] }).pop();
            draw(); bed.pop(); stage.burst(50, 56, ['✨', PLANTS[kind], '🦋']);
            ask.set(r.r + ' × ' + r.c + ' = ' + r.p + ' ' + PLANTS[kind]);
            if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('What a garden! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', PLANTS[kind], '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && (r.grow ? d.data.rows === r.r && d.data.cols === r.c : d.data.n === r.p)); },
        solution: function () { return steps(false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && (r.grow ? d.data.rows === r.trap[0] && d.data.cols === r.trap[1] : d.data.n === r.trap)); },
          say: str(o.why || (r.grow ? r.r + ' rows means ' + r.r + ' lines of plants, with ' + r.c + ' in every line.' : 'Count every row. ' + r.r + ' rows of ' + r.c + '.')),
          steps: function () { return steps(true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
      return me;
    }
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, k) { read(x, 'the last round, variant ' + (k + 1)); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for the lesson: the same kind of question, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).sort(function (a, b) { var w = function (o) { return (o.grow || o.seeds)[0] * (o.grow || o.seeds)[1]; }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return !!o.grow + '' + !!o.fence; }) || by(function (o) { return !!o.grow; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🌻', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🌻', rounds: made };
  }
  S.shell.add('garden', garden);
})();
