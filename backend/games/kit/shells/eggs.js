/* Sidekick game shell: eggs. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ eggs
     An egg farm, for division. The child does not type a quotient. The child sets out boxes, or puts spots in
     every nest, and then the eggs are dealt and everybody sees whether it works.

       share: [n, k]   n eggs for k birds. Each bird has a nest. The child gives every nest the same number of
                       spots with + and -, then the eggs are shared out. (56 / 8 as sharing.)
       pack:  [n, z]   n eggs, z in a box. The child sets out boxes with + and -, then the eggs are packed.
                       (56 / 8 as "how many eights".) If the eggs do not come out even, `spare` says what the
                       story needs: 'nest' (the default) asks for full boxes only and the rest stay in the big
                       nest; 'box' says every egg needs a box, so one more box is needed.

     A miss plays out: eggs with nowhere to go are left out in the open, and empty spots or an empty box show.
     One choice, asked for first: which bird (round 1 opens with six to pick from; `play: false` skips it).
     Something to keep: every round hatches a chick in the row at the top.
     Very little to read, and a hand shows the first tap of each kind in every guided round.

     Teaching fades. `teach: 2` (round 1): the eggs move as the child taps, so the picture is always true, and the
     big nest says how many are still in it. `teach: 1` (round 2): the count only. After that the eggs wait in
     the big nest until the child says go.

     Round keys: share [eggs, birds] or pack [eggs, in a box] (at most 24 eggs, 2 to 6 birds or in a box, an answer
                 from 1 to 6), spare ('nest' or 'box'), trap (the number set in the known slip), teach, ask, why,
                 win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no bird to pick), rounds (3 to 6).
                 To re-theme: birds ['🐔', ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
  function eggs(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('eggs', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], kind = 0, MAX = 6;
    var BIRDS = K.themed(spec.birds, ['🐔', '🦆', '🦢', '🦚', '🐧', '🦜']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };

    function read(o, name) {
      var share = Array.isArray(o.share), pair = share ? o.share : o.pack, trap = +o.trap;
      if (!Array.isArray(pair) || pair.length !== 2) fail('eggs', name + ' needs `share`: [eggs, birds] or `pack`: [eggs, in a box]');
      var n = pair[0], d = pair[1], box = !share && o.spare === 'box', ans = box ? Math.ceil(n / d) : Math.floor(n / d);
      if (!whole(n) || !whole(d) || n < 2 || n > 24 || d < 2 || d > 6 || ans < 1 || ans > MAX) fail('eggs', name + ' needs at most 24 eggs, 2 to 6 ' + (share ? 'birds' : 'in a box') + ' and an answer from 1 to ' + MAX);
      if (!whole(trap) || trap < 1 || trap > MAX || trap === ans) fail('eggs', name + ' needs a `trap` from 1 to ' + MAX + ' that is not the answer');
      return { share: share, n: n, d: d, box: box, ans: ans, trap: trap, rem: n % d };
    }
    // what a tutor would say while the hand plays the same kind of round
    function tell(r) {
      var list = [], i, full = Math.floor(r.n / r.d), eggs = function (n) { return n + (n === 1 ? ' egg' : ' eggs'); }; for (i = 1; i <= full; i++) list.push(i * r.d);
      if (r.share) return ['Fair means every nest gets the same.', { at: 1, say: 'One egg each uses up ' + r.d + ' eggs. Go round again!' }, { at: 99, say: r.n + ' eggs for ' + r.d + ' birds is ' + r.ans + ' each. None left!' }];
      if (r.box) return ['Every egg needs a box. ' + r.d + ' eggs fill one.', { at: full, say: full + ' full boxes hold ' + full * r.d + '. But ' + eggs(r.rem) + (r.rem === 1 ? ' is' : ' are') + ' still out!' }, { at: 99, say: 'One more box, even if it is not full. That is ' + r.ans + '.' }];
      if (r.rem) return ['We want full boxes only, with ' + r.d + ' eggs each.', { at: 1, say: 'Count by ' + r.d + 's: ' + list.join(', ') + '.' }, { at: 99, say: eggs(r.rem) + ' left. That is not a full box, so ' + r.ans + ' boxes.' }];
      return ['One box takes ' + r.d + ' eggs. Then start a new one.', { at: 1, say: 'Count by ' + r.d + 's: ' + list.join(', ') + '.' }, { at: 99, say: 'All ' + r.n + ' eggs are in. That took ' + r.ans + ' boxes.' }];
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('eggs', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askFor = function () { return str(o.ask || (r.share ? r.n + ' 🥚. ' + r.d + ' ' + BIRDS[kind] + '. How many each?' : r.n + ' 🥚. ' + r.d + ' in a box. ' + (r.box ? 'Every egg needs a box!' : r.rem ? 'How many full boxes?' : 'How many boxes?'))); };
      var steps = function (n) { return (gate0 && !again ? [{ tap: 'pick1' }] : []).concat([{ tap: 'more', times: n }]); };
      me = {
        gated: gate0, askNow: askFor, comeBack: function () { again = true; this.back = true; if (gate0) this.say = r.share ? 'Give every nest the same!' : 'Set out the boxes!'; }, lines: tell(r),
        how: r.share ? ['One tap on + gives every nest one more egg.', { at: r.ans, say: 'No eggs left, and all the same. Share them!' }] : ['One tap on + sets out one more box.', { at: r.ans, say: r.rem && !r.box ? 'The next box would not be full. Stop!' : 'Every egg has a box now. Pack them!' }],
        id: 'eggs' + (index + 1), phase: solo ? 'solo' : 'guided', action: r.share ? 'Share!' : 'Pack!', scene: 'paper', height: 112,
        say: o.say || (solo ? 'Last one. You can do it!' : (gate0 ? 'Pick your bird. Then ' : '') + (r.share ? (gate0 ? 'give' : 'Give') + ' every nest the same!' : (gate0 ? 'set' : 'Set') + ' out the boxes!')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.share ? 'Yes! ' + r.n + ' shared by ' + r.d + ' is ' + r.ans + ' each.' : 'Yes! ' + r.ans + ' boxes of ' + r.d + '.' + (r.rem ? (r.box ? ' One is not full.' : ' ' + r.rem + ' left.') : ''))),
        setup: function (stage, sk) {
          var gate = gate0 && !again, v = 0, won = false, wave = 0, started = !gate, dealt = false, help = again, k;
          var groups = function () { return r.share ? r.d : v; }, size = function () { return r.share ? v : r.d; };
          var live = function () { return teach === 2 || dealt; };          // do the eggs sit where they belong right now?
          stage.block({ x: 0, y: 0, w: 100, h: 112, color: 'linear-gradient(#bfe9ff 0%, #e3f6ff 22%, #b9e29b 22%, #9fd585 100%)', round: 0, z: 1 });
          stage.sprite({ emoji: '🌾', size: 5, x: 5, y: 90, z: 2 }); stage.sprite({ emoji: '🌻', size: 5, x: 95, y: 89, z: 2 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🧑‍🌾', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The farmer' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var intro = 'Pick your bird!';
          var ask = stage.label({ id: 'ask', text: started ? askFor() : intro, x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var farm = stage.sprite({ html: '', w: 96, h: 64, x: 50, y: 58, z: 3, label: 'The eggs and where they go' }); farm.el.style.pointerEvents = 'none';
          var egg = function (s, ghost, bad) { return '<span style="width:' + s + 'cqw;height:' + (s * 1.2).toFixed(2) + 'cqw;flex:none;box-sizing:border-box;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;' + (ghost ? 'border:.3cqw dashed #b8a98a' : 'background:radial-gradient(circle at 35% 30%, #ffffff, ' + (bad ? '#ffb3a6' : '#f6e6c8') + ');border:.3cqw solid ' + (bad ? '#e2543f' : '#a4844a')) + '"></span>'; };
          var farmHtml = function () {
            var g = groups(), z = size(), placed = live() ? Math.min(r.n, g * z) : 0, left = r.n - placed, i, j, out = '', nest = '', boxes = '';
            for (i = 0; i < left; i++) nest += egg(r.n > 16 ? 4.4 : 5, false, dealt && !won && !(r.rem && !r.box && !r.share && v === r.ans));
            var cols = z <= 3 ? Math.max(z, 1) : Math.ceil(z / 2);
            // as big as fits in one row: fewer nests or boxes means bigger eggs
            var es = Math.max(3.2, Math.min(5.6, (92 / Math.max(g, 1) - 3.8) / cols - 0.9)), bw = cols * (es + 0.9) + 2.4;
            for (i = 0; i < g; i++) {
              var slots = '';
              for (j = 0; j < z; j++) slots += placed > i * z + j ? egg(es) : egg(es, true);
              boxes += '<div style="display:flex;flex-direction:column;align-items:center;margin:0 .6cqw">' + (r.share ? '<span style="font-size:' + Math.min(9, bw * 0.8).toFixed(1) + 'cqw;line-height:1">' + BIRDS[kind] + '</span>' : '')
                + '<div style="width:' + Math.max(bw, 9).toFixed(1) + 'cqw;min-height:9cqw;box-sizing:border-box;display:flex;flex-wrap:wrap;' + 'gap:.5cqw;' + 'align-content:center;justify-content:center;padding:1cqw .6cqw;border:.4cqw solid ' + K.EDGE + ';border-radius:' + (r.share ? '1.4cqw 1.4cqw 4cqw 4cqw' : '1.4cqw') + ';background:' + (r.share ? '#e9c98a' : '#d7e3ea') + '">' + slots + '</div></div>';
            }
            out = '<div style="height:22cqw;box-sizing:border-box;margin:0 4cqw;border-radius:5cqw;background:#e9c98a;border:.5cqw solid #a4844a;display:flex;flex-wrap:wrap;gap:.6cqw;align-content:center;justify-content:center;padding:1cqw 3cqw;position:relative">' + (started ? nest : '')
              + (started && (teach >= 1 || help) ? '<span style="position:absolute;right:1.4cqw;top:-2cqw;padding:.1cqw 1.6cqw .2cqw;border-radius:99px;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);color:#ffd45c;font:700 4cqw/1.3 Fredoka,sans-serif">' + left + '</span>' : '') + '</div>'
              + '<div style="height:40cqw;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;align-content:center">' + (started ? (g ? boxes : '<span style="font:600 3.6cqw/1 Fredoka,sans-serif;color:#5d7f4c">Tap +</span>') : '') + '</div>';
            return '<div style="width:100%;height:100%">' + out + '</div>';
          };
          var dial = stage.sprite({ id: 'dial', html: '', w: 46, h: 14, x: 50, y: 101, z: 9, label: r.share ? 'How many eggs for each bird' : 'How many boxes', data: { n: 0, moved: false, started: started } });
          var turn = function (d) {
            if (won || !started) return; var next = Math.max(0, Math.min(MAX, v + d)); if (next === v) { dial.shake(); return; }
            v = next; dealt = false; wave += 1; ask.set(askFor()); draw(); sound(d > 0 ? 'pop' : 'tick'); farm.pop();
          };
          var less = stage.sprite({ id: 'less', html: tile('−', false, 5.6), w: 13, h: 13, x: 16, y: 101, z: 9, label: 'One fewer', tap: function () { turn(-1); } });
          var more = stage.sprite({ id: 'more', html: tile('+', true, 5.6), w: 13, h: 13, x: 84, y: 101, z: 9, label: 'One more', tap: function () { turn(1); } });
          var dots = [];
          if (gate) BIRDS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 101, z: 12, label: 'Pick this bird', tap: function () {
              if (started) return; kind = i; started = true; dots.forEach(function (d) { d.hide(); }); dial.show(); less.show(); more.show(); sound('ding'); feel('😀'); ask.set(askFor()); draw(); farm.pop(); if (me.started) me.started();
            } }));
          });
          if (gate) { dial.hide(); less.hide(); more.hide(); }
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : '🐣', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Round ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            farm.set({ html: farmHtml(), w: 96, h: 64 });
            dial.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:3.2cqw;box-shadow:0 .9cqw 0 ' + K.EDGE + '"><span style="font-size:7cqw;line-height:1">' + (r.share ? '🥚' : '📦') + '</span><span style="margin:0 1.6cqw;font:700 5.4cqw/1 Fredoka,sans-serif;color:' + INK + '">×</span><div style="min-width:12cqw;height:9.4cqw;padding:0 1.2cqw;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:2.2cqw;color:#ffd45c;font:700 6.6cqw/1 Fredoka,sans-serif">' + (v || '?') + '</div></div>', w: 46, h: 14 });
            dial.data.n = v; dial.data.moved = v > 0; dial.data.started = started;
            var at = solo || won || dealt ? null : !started ? [15, 108] : (teach >= 2 ? v !== r.ans : v === 0) ? [(v > r.ans ? 16 : 84) + 4, 108] : null;
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), spots = groups() * size(), left = r.n - Math.min(r.n, spots), empty = spots - Math.min(r.n, spots);
            mark(false); sound('no'); help = true; dealt = true; feel('🤔'); host.shake(); draw(); farm.pop();
            ask.set(solo ? 'Uh oh. That did not work!'
              : left > 0 ? (r.share ? left + ' left. Share them too!' : r.box || left >= r.d ? left + (left === 1 ? ' egg has' : ' eggs have') + ' no box!' : left + ' left.')
              : r.share ? empty + (empty === 1 ? ' spot is' : ' spots are') + ' empty!' : empty >= r.d ? 'An empty box!' : 'One box is not full!');
            if (left > 0) stage.burst(50, 36, ['🥚', '😮']);
            sk.after(4400, function () { if (mine !== wave || won) return; dealt = false; draw(); ask.set(askFor()); });
          };
          onDone = function () {
            won = true; wave += 1; dealt = true; help = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: '🐣' }).pop();
            draw(); farm.pop(); stage.burst(50, 66, ['✨', '🥚', '🐣']);
            ask.set(r.share ? r.ans + ' each. Fair! ' + BIRDS[kind] : r.ans + ' boxes!' + (r.rem && !r.box ? ' ' + r.rem + ' left.' : ''));
            if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('All done! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '🐣', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('dial'); return !!(d && d.data.started && d.data.n === r.ans); },
        solution: function () { return steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('dial'); return !!(d && d.data.started && d.data.n === r.trap); },
          say: str(o.why || (r.share ? 'Every nest gets the same. Share until the eggs run out.' : r.box ? 'The left over eggs need a box too.' : r.rem ? 'Only full boxes count. The rest stay in the nest.' : 'Count how many boxes of ' + r.d + ' you can fill.')),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('dial'); return !!(d && d.data.started && d.data.moved); }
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
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).sort(function (a, b) { var w = function (o) { return (o.share || o.pack)[0]; }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { var p = o.share || o.pack; return !!o.share + '' + !!o.spare + !!(p[0] % p[1]); }) || by(function (o) { return !!o.share + '' + !!o.spare; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🥚', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🐣', rounds: made };
  }
  S.shell.add('eggs', eggs);
})();
