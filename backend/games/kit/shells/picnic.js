/* Sidekick game shell: picnic. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, mix = K.mix, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ picnic
     A bug picnic, for counting and comparing in kindergarten. Very little to read: one short line at a time,
     and a hand shows the first tap of each kind in every guided round.

       count: n        n bugs are on the blanket and every bug wants one treat. Tapping a bug counts it: it gets a
                       number (or a tick once the teaching has faded), so no bug is counted twice or skipped.
                       The child packs that many treats in the basket with + and -, then hands them out.
       match: [a, b]   two blankets. The top one has a bugs, spread out wide. The child's blanket starts with b
                       bugs, packed close. The child sends bugs in or out until both picnics have the same number.

     A miss plays out. Too few treats: the bugs left without one are sad. Too many: a bird takes the spares. In a
     match round the bugs line up one to one, and the ones with no partner stand out.
     One choice, asked for first: which bug (round 1 opens with six to pick from; `play: false` skips it).
     Something to keep: every picnic adds its treat to the row at the top.

     Teaching fades. `teach: 2` and `teach: 1` (rounds 1 and 2): a tapped bug shows its number and the pigeon
     says it. After that a tapped bug only gets a tick, until a miss.

     Round keys: count n (1 to 20; up to 10 are scattered, more stand in rows) or match [a, b] (1 to 10 each, not equal),
                 trap (the number in the known slip), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no bug to pick), rounds (3 to 6).
                 To re-theme: bugs ['🐜', ...] (six), treats ['🍓', ...].
     The last round is the solo one and may be { alt: [...] }. */
  function picnic(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('picnic', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], kind = 0;
    var BUGS = K.themed(spec.bugs, ['🐜', '🐞', '🐝', '🐛', '🐌', '🦋']), TREATS = K.themed(spec.treats, ['🍓', '🧀', '🍉', '🍪', '🍇', '🧁']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };

    function read(o, name) {
      var trap = +o.trap, r;
      if (o.count != null) { if (!whole(o.count) || o.count < 1 || o.count > 20) fail('picnic', name + ' needs `count`: 1 to 20 bugs'); r = { count: true, ans: o.count, start: 0, max: 20 }; }
      else if (Array.isArray(o.match) && o.match.length === 2) { var a = o.match[0], b = o.match[1]; if (!whole(a) || !whole(b) || a < 1 || a > 10 || b < 1 || b > 10 || a === b) fail('picnic', name + ' needs `match`: [bugs, your bugs], 1 to 10 each and not the same'); r = { count: false, ans: a, start: b, max: 10 }; }
      else fail('picnic', name + ' needs `count`: a number or `match`: [bugs, your bugs]');
      if (!whole(trap) || trap < 1 || trap > r.max || trap === r.ans || trap === r.start) fail('picnic', name + ' needs a `trap` from 1 to ' + r.max + ' that is not the answer');
      r.trap = trap; return r;
    }
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate = index === 0 && !solo && !demo && spec.play !== false, treat = TREATS[index % TREATS.length];
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('picnic', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (r.count ? 'One ' + treat + ' for each bug!' : 'Every bug needs a partner. Make them the same!'));
      var dialTo = function (n) { var d = n - r.start; return d > 0 ? [{ tap: 'more', times: d }] : [{ tap: 'less', times: -d }]; };
      var tapAll = function () { return demo && r.count ? spots.map(function (p, i) { return { tap: 'bug' + (i + 1) }; }) : []; };   // an example counts the bugs first, one tap each
      var steps = function (n) { return (gate && !again ? [{ tap: 'pick1' }] : []).concat(tapAll(), dialTo(n)); };
      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      var a = r.ans, d0 = a - r.start, how = r.count ? ['Tap a bug. It gets a number.', { at: a, say: 'Now tap + for treats. One for each bug!' }] : ['The top blanket has ' + a + ' bugs.', { at: 1, say: 'Tap ' + (d0 > 0 ? '+' : '−') + ' until yours has ' + a + ' too.' }];
      var lines = r.count ? ['Tap one bug, say one number.', a > 10 ? { at: 5, say: 'The row is done. Now the next row!' } : { at: 2, say: 'It has a number? Then it is done. No seconds!' }, { at: a, say: 'The last number was ' + a + '. That is how many!' }, { at: a + 1, say: 'So ' + a + ' treats. One for each.' }]
        : ['Do not look at the space. Count! Top: ' + a + '. Yours: ' + r.start + '.', { at: 1, say: d0 > 0 ? 'Not enough yet. Call one more!' : 'Too many! One goes home.' }, { at: Math.abs(d0), say: a + ' and ' + a + '. Now every bug has a partner.' }];
      // where the bugs stand: up to ten are scattered, more than ten stand in rows
      var spots = (function () {
        var cells = [], c, row, n = r.ans, rows = n > 10 ? 4 : 3;
        for (row = 0; row < rows; row++) for (c = 0; c < 5; c++) cells.push([14 + c * 18, (n > 10 ? 35 : 38) + row * (n > 10 ? 12.6 : 16.5)]);
        if (n > 10) return cells.slice(0, n);
        return mix(cells, name + ':' + n + ':' + index).slice(0, n).map(function (p, i) { return [p[0] + ((i * 7) % 5) - 2, p[1] + ((i * 5) % 5) - 2]; });
      })();
      return {
        how: how, lines: lines, askNow: function () { return askText; }, gated: gate, comeBack: function () { again = true; this.back = true; },   // after a lesson: no opening step this time, and the help stays on
        id: 'picnic' + (index + 1), phase: solo ? 'solo' : 'guided', action: r.count ? 'Picnic!' : 'Same!', scene: 'paper', height: 118,
        say: o.say || (solo ? 'Last picnic. You can do it!' : gate ? (r.count ? 'Pick your bug. Then one treat for each bug!' : 'Pick your bug. Then make them the same!') : r.count ? 'Tap each bug to count it. Then pack the treats!' : 'Same number on both blankets!'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.count ? 'Yes! ' + r.ans + ' bugs.' : 'Yes! ' + r.ans + ' and ' + r.ans + '. The same!')),
        setup: function (stage, sk) {
          var open = gate && !again, n = r.start, won = false, wave = 0, started = !open, marks = [], help = again, lineup = false, fed = null, k;
          var other = function () { return BUGS[(kind + 1) % BUGS.length]; };
          stage.block({ x: 0, y: 0, w: 100, h: 118, color: 'linear-gradient(#bfe9ff 0%, #dff5ff 18%, #a9dc8f 18%, #8fcf7a 100%)', round: 0, z: 1 });
          stage.sprite({ emoji: '🌼', size: 4.4, x: 5, y: 88, z: 2 }); stage.sprite({ emoji: '🌷', size: 4.6, x: 95, y: 87, z: 2 }); stage.sprite({ emoji: '☀️', size: 6, x: 8, y: 4.6, z: 2, float: true });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🐿️', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The squirrel' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var intro = 'Pick your bug!';
          var ask = stage.label({ id: 'ask', text: started ? askText : intro, x: 58, y: 15.5, w: 72, size: 4.6, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 3200, function () { if (mine !== wave || won) return; ask.set(started ? askText : intro); }); };
          var cloth = function (c1, c2) { return 'repeating-conic-gradient(' + c1 + ' 0% 25%, ' + c2 + ' 0% 50%) 0 0 / 12cqw 12cqw'; };

          // count: one blanket, and every bug is its own sprite so it can be tapped
          var bugs = [], badge = function () { bugs.forEach(function (b, i) { var at = marks.indexOf(i); b.badge(fed ? (fed[i] ? treat : '') : at < 0 ? '' : (teach >= 1 || help) ? String(at + 1) : '✔'); }); };
          if (r.count) {
            stage.block({ x: 4, y: 27, w: 92, h: 57, color: cloth('#ffe1e1', '#fff6f6'), border: '#e2543f', round: 4, z: 2 });
            spots.forEach(function (p, i) {
              bugs.push(stage.sprite({ id: 'bug' + (i + 1), emoji: BUGS[kind], size: 8.4, x: p[0], y: p[1], z: 6, float: i % 2 === 0, hidden: !started, label: 'A bug. Tap to count it.', tap: function (sp) {
                if (won || !started) return;
                var at = marks.indexOf(i); fed = null;
                if (at >= 0) { marks.splice(at, 1); sound('tick'); } else { marks.push(i); sound('pop'); sp.pop(); if (teach >= 1 || help) tell(String(marks.length), 2200); }
                draw();
              } }));
            });
          }
          // match: two blankets drawn whole. The top one is spread wide and the child's is packed close, on purpose.
          var rowHtml = function (m, e, c, spread, extraFrom) {
            var out = '', i;
            for (i = 0; i < m; i++) out += '<span style="width:8.6cqw;flex:none;display:flex;justify-content:center;font-size:6.6cqw;line-height:1' + (extraFrom != null && i >= extraFrom ? ';border-radius:50%;background:#ffb3a6;outline:.4cqw solid #e2543f' : '') + '">' + e + '</span>';
            return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:4cqw;border:.5cqw solid ' + c[0] + ';background:' + cloth(c[1], c[2]) + ';display:flex;align-items:center;padding:0 2.4cqw;justify-content:' + (lineup ? 'flex-start' : spread ? 'space-between' : 'center') + '">' + out + '</div>';
          };
          var rowA = r.count ? null : stage.sprite({ html: '', w: 92, h: 25, x: 50, y: 40, z: 3, label: 'The other picnic' }), rowB = r.count ? null : stage.sprite({ html: '', w: 92, h: 25, x: 50, y: 70.5, z: 3, label: 'Your picnic' });

          // the basket: this is where the answer is made
          var dial = stage.sprite({ id: 'dial', html: '', w: 66, h: 22, x: 50, y: 102, z: 9, label: r.count ? 'The basket: how many treats' : 'How many bugs on your blanket', data: { n: n, moved: false, started: started } });
          var dialHtml = function () {
            var strip = '', i, e = r.count ? treat : BUGS[kind]; for (i = 0; i < n; i++) strip += (i === 10 ? '<span style="width:1.4cqw;flex:none"></span>' : '') + '<span style="font-size:2.5cqw;line-height:1">' + e + '</span>';
            return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:3.2cqw;box-shadow:0 .9cqw 0 ' + K.EDGE + '">'
              + '<div style="display:flex;align-items:center;justify-content:center"><span style="font-size:8cqw;line-height:1">' + (r.count ? '🧺' : e) + '</span><span style="margin:0 2cqw;font:700 6cqw/1 Fredoka,sans-serif;color:' + INK + '">×</span><div style="min-width:15cqw;height:10cqw;padding:0 1.4cqw;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:2.2cqw;color:#ffd45c;font:700 7cqw/1 Fredoka,sans-serif">' + (n || '?') + '</div></div>'
              + '<div style="height:4cqw;margin-top:.7cqw;display:flex;gap:.2cqw;align-items:center;justify-content:center;white-space:nowrap;font:600 3cqw/1 Fredoka,sans-serif;color:#8a5a2b">' + (n ? strip : 'Tap +') + '</div></div>';
          };
          var moved = false, turn = function (d) {
            if (won || !started) return; var next = Math.max(r.count ? 0 : 1, Math.min(r.max, n + d)); if (next === n) { dial.shake(); return; }
            n = next; moved = true; fed = null; lineup = false; wave += 1; ask.set(askText); draw(); sound(d > 0 ? 'pop' : 'tick'); if (rowB) rowB.pop();
          };
          var less = stage.sprite({ id: 'less', html: tile('−', false, 5.6), w: 13, h: 13, x: 9, y: 102, z: 9, label: 'One fewer', tap: function () { turn(-1); } });
          var more = stage.sprite({ id: 'more', html: tile('+', true, 5.6), w: 13, h: 13, x: 91, y: 102, z: 9, label: 'One more', tap: function () { turn(1); } });
          // the one choice: which bug. Picking one starts the picnic.
          var dots = [];
          if (open) BUGS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 102, z: 12, label: 'Pick this bug', tap: function () {
              if (started) return; kind = i; started = true; dots.forEach(function (d) { d.hide(); }); dial.show(); less.show(); more.show();
              bugs.forEach(function (b, j) { b.set({ emoji: BUGS[kind] }); sk.after(60 * j, function () { b.show(); b.pop(); }); });
              sound('ding'); feel('😀'); ask.set(askText); draw(); if (made[index].started) made[index].started();
            } }));
          });
          if (open) { dial.hide(); less.hide(); more.hide(); }

          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : TREATS[k % TREATS.length], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Picnic ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var point = function () {
            if (solo || won || fed || lineup) { hand.hide(); return; }
            var at = null, i;
            if (!started) at = [15, 110];
            else if (r.count && marks.length < (teach >= 1 ? r.ans : 1)) { for (i = 0; i < r.ans; i++) if (marks.indexOf(i) < 0) { at = [spots[i][0] + 3, spots[i][1] + 7]; break; } }
            else if (r.count ? n === 0 : (teach >= 1 ? n !== r.ans : !moved)) at = [(r.count || n < r.ans ? 91 : 9) + 4, 110];
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          var draw = function () {
            badge();
            if (rowA) {
              var pairs = Math.min(n, r.ans);
              rowA.set({ html: rowHtml(started ? r.ans : 0, other(), ['#3f93d2', '#dcecff', '#f4f9ff'], true, lineup && r.ans > n ? pairs : null), w: 92, h: 25 });
              rowB.set({ html: rowHtml(started ? n : 0, BUGS[kind], ['#e2543f', '#ffe1e1', '#fff6f6'], false, lineup && n > r.ans ? pairs : null), w: 92, h: 25 });
            }
            dial.set({ html: dialHtml(), w: 66, h: 22 }); dial.data.n = n; dial.data.moved = moved; dial.data.started = started;
            point();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), guess = n, i;
            mark(false); sound('no'); help = true; feel('🤔'); host.shake();
            if (r.count) {
              // the treats are handed out, one each, to as many bugs as there are treats
              fed = bugs.map(function (b, j) { return j < guess; }); draw();
              if (guess < r.ans) { for (i = guess; i < r.ans; i++) { bugs[i].shake(); stage.burst(spots[i][0], spots[i][1] - 4, ['😢']); } ask.set(solo ? 'Uh oh. Not enough!' : (r.ans - guess) + (r.ans - guess === 1 ? ' bug got' : ' bugs got') + ' none!'); }
              else { stage.burst(80, 30, ['🐦', treat, '💨']); ask.set(solo ? 'Hmm. Too many!' : (guess - r.ans) + ' left over. The bird took ' + (guess - r.ans === 1 ? 'it!' : 'them!')); }
              sk.after(4200, function () { if (mine !== wave || won) return; fed = null; draw(); ask.set(askText); });
              return;
            }
            // the bugs line up one to one, so the ones with no partner stand out
            lineup = true; draw(); rowA.pop(); rowB.pop();
            ask.set(solo ? 'Not the same yet!' : Math.abs(guess - r.ans) + (Math.abs(guess - r.ans) === 1 ? ' has' : ' have') + ' no partner!');
            sk.after(4600, function () { if (mine !== wave || won) return; lineup = false; draw(); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: treat }).pop();
            if (r.count) { marks = []; fed = bugs.map(function () { return true; }); bugs.forEach(function (b, j) { sk.after(50 * j, function () { b.pop(); }); }); ask.set(r.ans + ' bugs. ' + r.ans + ' ' + treat + '. Yum!'); }
            else { lineup = true; ask.set(r.ans + ' and ' + r.ans + '. The same! 💃'); }
            draw(); stage.burst(50, 54, ['✨', treat, BUGS[kind]]);
            if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (v) { return v === true; }).length; ask.set('Picnic done! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '⭐', treat]); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('dial'); return !!(d && d.data.started && d.data.n === r.ans); },
        solution: function () { return steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('dial'); return !!(d && d.data.started && d.data.n === r.trap); },
          say: str(o.why || (r.count ? 'Tap each bug one time. The last number is how many.' : 'Line them up, one to one. Count them. Do not go by the space.')),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('dial'); return !!(d && d.data.started && d.data.moved && d.data.n > 0); }
      };
    }
    // a sister round for the opening example and for "Let's do one together": the same kind of picnic with other numbers (a small one, so the counting is short), full help, and nothing in it is counted
    var used = [], sort = function (x) { return x.count ? 'count' : x.match[0] > x.match[1] ? 'more' : 'less'; }, sister = function (i) {
      var me = used[i], pool = rounds.slice(0, last).concat(rounds[last].alt || []).filter(function (x) { return x !== me && used[0] !== x && sort(x) === sort(me); }).sort(function (x, y) { return (x.count || 0) - (y.count || 0); });
      return build(Object.assign({}, pool[0] || me, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true);
    };
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🐜', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🧺', rounds: made };
  }
  S.shell.add('picnic', picnic);
})();
