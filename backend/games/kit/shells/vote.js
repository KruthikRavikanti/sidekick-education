/* Sidekick game shell: vote. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, mix = K.mix, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ vote
     A pet election, for graphs. Three kinds of pet turn up to vote, all mixed together in a crowd. The child
     builds the bar graph: one bar for each kind, raised and lowered a square at a time. The graph is the answer.

       votes: [5, 3, 7]     how many of each pet voted (1 to 10 each)
       scale: 2             each square on the graph is worth this many votes (1 or 2; votes must divide evenly)

     The game starts with play: ring the bell three times and each ring brings one kind of pet running in
     (`play: false` skips it). A miss plays out: the pets leave the crowd and line up by kind, and the robot reads
     out the first bar that does not match. The winner of every vote gets a crown and joins the row at the top.
     Very little to read, and a hand shows the first tap in every guided round.

     Teaching fades. `teach: 2` (round 1): the crowd is already lined up by kind and each bar says what it is worth.
     `teach: 1` (round 2): the crowd is mixed, the bars still say what they are worth. After that, nothing until a miss.

     Round keys: votes, scale, trap ([bar, bar, bar] heights in the known slip), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no bell), rounds (3 to 6).
                 To re-theme: pets [['🐶', '🐱', '🐰'], ...] (one set of three for each round, reused in turn).
     The last round is the solo one and may be { alt: [...] }. */
  function vote(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('vote', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], crowns = [], TOP = 10;
    var SETS = K.themed(spec.pets, [['🐶', '🐱', '🐰'], ['🐹', '🐢', '🐠'], ['🦜', '🐴', '🐷'], ['🐸', '🦔', '🐥']], function (v) { return Array.isArray(v) && v.length === 3; });
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };

    function read(o, name) {
      var v = o.votes, sc = o.scale == null ? 1 : o.scale, t = o.trap;
      if (!Array.isArray(v) || v.length !== 3 || (sc !== 1 && sc !== 2) || !v.every(function (x) { return whole(x) && x >= 1 && x <= 10 && x % sc === 0; })) fail('vote', name + ' needs `votes`: three counts from 1 to 10 that fit the `scale` (1 or 2)');
      var ans = v.map(function (x) { return x / sc; });
      if (!Array.isArray(t) || t.length !== 3 || !t.every(function (x) { return whole(x) && x >= 0 && x <= TOP; }) || String(t) === String(ans) || String(t) === '0,0,0') fail('vote', name + ' needs a `trap`: three bar heights that are not the answer');
      return { votes: v, scale: sc, ans: ans, trap: t };
    }
    function build(o, index, solo, name, example) {
      var r = read(o, name), onDone = null, onMissed = null;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var opens = index === 0 && !solo && !example && spec.play !== false, again = false, opened = false, pets = SETS[index % SETS.length];
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('vote', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (r.scale > 1 ? 'Build the graph! One square is ' + r.scale + ' votes.' : 'Build the graph!'));
      var bars = function (h) { var out = []; h.forEach(function (x, i) { if (x > 0) out.push({ tap: 'more' + (i + 1), times: x }); }); return out; };
      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var talk = function (easy) {
        var two = r.scale > 1, best = r.votes.indexOf(Math.max.apply(null, r.votes)), sq = function (n) { return n + (n === 1 ? ' square' : ' squares'); };
        var list = function (n) { var l = [], v; for (v = r.scale; v <= n; v += r.scale) l.push(v); return l.join(', '); };
        var two2 = function (k) { return pets[k] + ' has ' + r.votes[k] + (r.ans[k] === 1 ? ' votes: just 1 square.' : (k === 1 ? '. Count by 2s: ' : ': ') + list(r.votes[k]) + '. That is ' + sq(r.ans[k]) + '.'); };
        return bars(r.ans).map(function (s, i) { return Object.assign({ say: easy ? ['Count one kind of pet. Each tap on + adds a square.', 'Then count the next kind.', 'And the last kind.'][i]
          : two ? ['One square is 2 votes. ' + pets[0] + ' has ' + r.votes[0] + ': that is ' + sq(r.ans[0]) + '.', two2(1), two2(2)][i]
          : ['Count only ' + pets[0] + ': ' + r.votes[0] + '. Its bar goes ' + sq(r.votes[0]) + ' up.', 'Now only ' + pets[1] + ': ' + r.votes[1] + '. One square for each vote.', 'And ' + pets[2] + ': ' + sq(r.votes[2]) + ' for ' + r.votes[2] + (r.votes[2] === 1 ? ' vote.' : ' votes.')][i] }, s); })
          .concat([{ wait: 200, say: easy ? 'Every pet has its bar. Count it!' : two ? 'Read the numbers at the side: they say the votes.' : 'The tallest bar has the most votes. ' + pets[best] + ' wins!' }]);
      };
      var steps = function (h) { return (opens && !again ? [{ tap: 'bell', times: 3 }] : []).concat(bars(h)); };
      // who stands where in the crowd: every voter gets a cell on an 8 by 4 grid
      var crowd = (function () { var list = [], i, j; for (i = 0; i < 3; i++) for (j = 0; j < r.votes[i]; j++) list.push(i); return list; })();
      var cells = (function () { var c = [], i; for (i = 0; i < 32; i++) c.push(i); return mix(c, name + ':' + r.votes + ':' + index).slice(0, crowd.length); })();
      return {
        id: 'vote' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Count it!', scene: 'paper', height: 126,
        say: o.say || (solo ? 'Last vote. You can do it!' : opens ? 'Ring the bell! Then build the graph.' : r.scale > 1 ? 'Careful: one square is ' + r.scale + ' votes!' : 'Make a bar for each pet.'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || ('Yes! ' + pets.map(function (p, i) { return p + ' ' + r.votes[i]; }).join(', ') + '.')),
        talk: talk, askNow: function () { return askText; }, gated: opens, opening: 1, comeBack: function () { if (opens && !opened) return; again = this.back = true; },   // after a lesson: the opening step stays if the child has not had it yet, and the help stays on
        setup: function (stage, sk) {
          var gate = opens && !again, rings = gate ? 0 : 3, h = [0, 0, 0], won = false, wave = 0, help = again, sorted = teach >= 2, moved = false, k, GX = [26, 50, 74], GB = 103, CH = 3.5;
          var started = function () { return rings >= 3; };
          stage.block({ x: 0, y: 0, w: 100, h: 126, color: 'linear-gradient(#e9f3ff 0%, #dcecff 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🤖', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The vote counter' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: started() ? askText : 'Ring the bell!', x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { key: '0,0,0', moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var park = stage.sprite({ html: '', w: 94, h: 30, x: 50, y: 41, z: 2, label: 'The voters' }); park.el.style.pointerEvents = 'none';
          var graph = stage.sprite({ html: '', w: 80, h: 46, x: 50, y: 84, z: 3, label: 'The bar graph' }); graph.el.style.pointerEvents = 'none';
          var parkHtml = function () {
            var out = '', i, j, shown = Math.min(3, rings);
            if (sorted || help) {
              for (i = 0; i < shown; i++) { out += '<div style="display:flex;align-items:center;height:9.4cqw;gap:.3cqw;padding-left:2cqw">'; for (j = 0; j < r.votes[i]; j++) out += '<span style="width:8cqw;text-align:center;font-size:6.4cqw;line-height:1">' + pets[i] + '</span>'; out += '</div>'; }
              return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:4cqw;background:#bfe6a8;border:.5cqw solid #6aa84f;display:flex;flex-direction:column;justify-content:center">' + out + '</div>';
            }
            crowd.forEach(function (kind, n) { if (kind >= shown) return; var c = cells[n], x = 3 + (c % 8) * 11.2 + ((n * 7) % 3), y = 1 + Math.floor(c / 8) * 7 + ((n * 5) % 2); out += '<span style="position:absolute;left:' + x + 'cqw;top:' + y + 'cqw;font-size:6.2cqw;line-height:1">' + pets[kind] + '</span>'; });
            return '<div style="position:relative;width:100%;height:100%;box-sizing:border-box;border-radius:4cqw;background:#bfe6a8;border:.5cqw solid #6aa84f">' + out + '</div>';
          };
          var graphHtml = function () {
            var out = '', i, j, COL = ['#ff8a5c', '#3f93d2', '#8a5bd6'], label = teach >= 1 || help;
            for (j = 0; j <= TOP; j += 2) out += '<span style="position:absolute;left:0;width:7cqw;text-align:right;bottom:' + (8 + j * CH - 1.4) + 'cqw;font:700 2.8cqw/1 Fredoka,sans-serif;color:' + INK + '">' + j * r.scale + '</span><span style="position:absolute;left:8.4cqw;right:0;bottom:' + (8 + j * CH) + 'cqw;border-top:.25cqw solid rgba(5,74,41,.25)"></span>';
            for (i = 0; i < 3; i++) {
              var x = GX[i] - 10 - 6;
              out += '<span style="position:absolute;left:' + x + 'cqw;width:12cqw;bottom:8cqw;height:' + (h[i] * CH) + 'cqw;box-sizing:border-box;background:repeating-linear-gradient(0deg,' + COL[i] + ' 0 ' + (CH - 0.3) + 'cqw,rgba(255,255,255,.55) ' + (CH - 0.3) + 'cqw ' + CH + 'cqw);border:.4cqw solid ' + K.EDGE + ';border-bottom:none;border-radius:1cqw 1cqw 0 0;transition:height .18s ease"></span>'
                + (label && h[i] ? '<span style="position:absolute;left:' + x + 'cqw;width:12cqw;text-align:center;bottom:' + (8 + h[i] * CH + 0.6) + 'cqw;font:700 3.4cqw/1 Fredoka,sans-serif;color:' + INK + '">' + h[i] * r.scale + '</span>' : '')
                + '<span style="position:absolute;left:' + x + 'cqw;width:12cqw;text-align:center;bottom:0;font-size:6.4cqw;line-height:1">' + pets[i] + (won && r.votes[i] === Math.max.apply(null, r.votes) ? '<span style="position:absolute;left:50%;top:-3.4cqw;transform:translateX(-50%);font-size:3.8cqw">👑</span>' : '') + '</span>';
            }
            return '<div style="position:relative;width:100%;height:100%"><span style="position:absolute;left:8.4cqw;right:0;bottom:8cqw;border-top:.6cqw solid ' + INK + '"></span>' + out + '</div>';
          };
          var turn = function (i, d) { if (won || !started()) return; var next = h[i] + d; if (next < 0 || next > TOP) { graph.shake(); sound('no'); return; } h[i] = next; moved = true; wave += 1; ask.set(askText); draw(); sound(d > 0 ? 'pop' : 'tick'); };
          var keys = [];
          [0, 1, 2].forEach(function (i) {
            keys.push(stage.sprite({ id: 'down' + (i + 1), html: tile('−', false, 5), w: 10.6, h: 11, x: GX[i] - 5.8, y: 116.5, z: 9, hidden: gate, label: 'Lower the bar for ' + pets[i], tap: function () { turn(i, -1); } }));
            keys.push(stage.sprite({ id: 'more' + (i + 1), html: tile('+', true, 5), w: 10.6, h: 11, x: GX[i] + 5.8, y: 116.5, z: 9, hidden: gate, label: 'Raise the bar for ' + pets[i], tap: function () { turn(i, 1); } }));
          });
          // a tap on a bar, on the place above it or on its pet adds a square. A tap beside them does nothing.
          K.touch(stage, { x: 14, y: 61, w: 74, h: 46, z: 8, on: function () { return started() && !won; }, tap: function (x, y) { var i = [0, 1, 2].filter(function (k) { return Math.abs(x - GX[k]) <= 7.5; })[0]; return i == null || y < 62 ? null : 'more' + (i + 1); } });
          var bell = gate ? stage.sprite({ id: 'bell', html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:2cqw;background:#ffd45c;border:.4cqw solid ' + K.EDGE + ';border-radius:99px;box-shadow:0 1cqw 0 ' + K.EDGE + ';font:700 4.6cqw/1 Fredoka,sans-serif;color:' + INK + ';cursor:pointer"><span style="font-size:6.4cqw;animation:sk-wiggle .9s ease-in-out infinite">🔔</span>Ring!</div>', w: 60, h: 14, x: 50, y: 114, z: 12, label: 'Ring the bell to call the voters', tap: function (sp) {
            if (started()) return; rings += 1; sp.pop(); sound('ding'); stage.burst(50, 41, [pets[rings - 1], pets[rings - 1]]); feel('😀');
            if (started()) { sp.hide(); keys.forEach(function (s) { s.show(); }); ask.set(askText); } draw(); park.pop(); if (started()) { opened = true; if (made[index].started) made[index].started(); }
          } }) : null;
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : crowns[k] || '📊', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Vote ' + (k + 1) });
          var mark = function (good) { if (!example && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            park.set({ html: parkHtml(), w: 94, h: 30 }); graph.set({ html: graphHtml(), w: 80, h: 46 });
            state.data.key = String(h); state.data.moved = moved; state.data.started = started();
            var at = null, i;
            if (!solo && !won && !example) { if (!started()) at = [70, 121]; else if (teach >= 2) { for (i = 0; i < 3; i++) if (h[i] !== r.ans[i]) { at = [GX[i] + (h[i] < r.ans[i] ? 5.8 : -5.8) + 3, 123]; break; } } else if (!moved) at = [GX[0] + 8.8, 123]; }
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), i, bad = 0;
            for (i = 0; i < 3; i++) if (h[i] !== r.ans[i]) { bad = i; break; }
            mark(false); sound('no'); help = true; feel('🧐'); host.shake(); draw(); park.pop();
            ask.set(solo ? 'The graph does not match!' : pets[bad] + ' got ' + r.votes[bad] + '. Your bar says ' + h[bad] * r.scale + '.');
            sk.after(4400, function () { if (mine !== wave || won) return; ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var top = pets[r.votes.indexOf(Math.max.apply(null, r.votes))]; if (!example) crowns[index] = top;
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: top }).pop();
            draw(); graph.pop(); stage.burst(50, 80, ['👑', '✨', top]);
            ask.set(top + ' wins! 👑');
            K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('All counted! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '👑', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.key === String(r.ans)); },
        solution: function () { return steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.key === String(r.trap)); },
          say: str(o.why || (r.scale > 1 ? 'One square is ' + r.scale + ' votes. Count by ' + r.scale + 's.' : 'Count each kind of pet. One square for each.')),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
    }
    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && (x.scale || 1) === (used[i].scale || 1); })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '📊', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '👑', rounds: made };
  }
  S.shell.add('vote', vote);
})();
