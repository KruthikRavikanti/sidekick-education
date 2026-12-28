/* Sidekick game shell: shootout. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, isNum = K.isNum, nice = K.nice, mix = K.mix, chip = K.chip, tile = K.tile, subset = K.subset;

  /* ------------------------------------------------------------------ shootout
     Penalty kicks. Each round is one kick. Answers hang in the goal as targets. The child taps a target
     to aim, then presses Kick. A right answer beats the keeper. The keeper always guards the known slip,
     so the usual mistake is saved, and the child sees it saved.

     Game keys:  title, emoji, premise, outro, hint or hints, tag, unit, keeper (an emoji), rounds (3 to 6).
     Round keys: q (the question), ans, trap, why (said when the trap is saved), win, say, hint or hints,
                 opts (other answers to hang in the goal), tag, teachMe (two or three short lines for "Let's do one
                 together", said before the hand aims), line ([a, b]: in a lesson a number line from a over 0 to b lies on the grass).
     sisters:    a game key: rounds like the others, with teachMe and line, that only the lessons play. The last round is the solo kick and may be
                 { alt: [ {q, ans, trap, opts}, ... ] } so it is fresh on every play.
     Number answers get their other targets made for them. Word answers need `opts`. */
  function shootout(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('shootout', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], keeperIcon = spec.keeper || '🐻', unit = spec.unit ? str(spec.unit) : '';

    // the answers that hang in the goal: the right one, the known slip, and enough others that a guess rarely scores
    function targets(o, count, name) {
      var ans = str(o.ans), trap = str(o.trap), out = [ans], seen = {};
      if (o.ans == null || o.trap == null) fail('shootout', name + ' needs ans and trap');
      if (ans === trap) fail('shootout', name + ' has a trap equal to the answer');
      seen[ans] = true;
      var add = function (v) { v = str(v); if (v !== '' && !seen[v] && out.length < count) { seen[v] = true; out.push(v); } };
      add(trap);
      (Array.isArray(o.opts) ? o.opts : []).forEach(add);
      if (isNum(o.ans) && isNum(o.trap)) {
        var a = Number(o.ans), t = Number(o.trap), step = a % 1 === 0 && t % 1 === 0 ? 1 : 0.1;
        [a + step, a - step, a + t, Math.abs(a - t), a + 2 * step, a - 2 * step, t + step, a * 2, t - step, a + 3 * step, a + 4 * step, a + 5 * step]
          .forEach(function (v) { v = nice(v); if (a >= 0 && t >= 0 && v < 0) return; add(v); });
      }
      if (out.length < count) fail('shootout', name + ' needs ' + count + ' different answers to hang in the goal; add `opts`');
      return out;
    }
    // where the targets hang: two rows, in the corners and the middle of the goal
    function cells(count) {
      var cols = count / 2, xs = cols === 2 ? [27, 73] : [21, 50, 79], w = cols === 2 ? 34 : 25, list = [];
      [35, 49].forEach(function (y) { xs.forEach(function (x) { list.push({ x: x, y: y, w: w, h: 11.5 }); }); });
      return list;
    }
    function face(text, w, on, saved) {
      var chars = Math.max(2, str(text).length), size = Math.max(3.1, Math.min(6.2, (w - 4) / (chars * 0.62)));
      return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:2.6cqw;font-family:Fredoka,sans-serif;font-weight:600;'
        + 'font-size:' + size.toFixed(2) + 'cqw;color:#054a29;background:' + (on ? '#ffd45c' : '#ffffff') + ';border:.7cqw solid #054a29;box-shadow:0 .9cqw 0 #054a29;opacity:' + (saved ? '.55' : '1') + '">'
        + str(text).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</div>';
    }

    // the number line of a lesson: from a to 0, and from 0 to b, each with its own length
    function grass(a, b) {
      var lo = Math.min(a, b), hi = Math.max(a, b), X = function (v) { return 6 + (v - lo) / (hi - lo) * 72; }, neg = function (v) { return v < 0 ? '−' + -v : v; }, s = '', v, T = function (x, y, t, c, z) { return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" font-weight="700" text-anchor="middle" fill="' + c + '" font-family="Fredoka,sans-serif">' + t + '</text>'; };
      [[lo, 0, '#d6336c'], [0, hi, '#1c7ed6']].forEach(function (p) { s += '<line x1="' + X(p[0]) + '" y1="6.4" x2="' + X(p[1]) + '" y2="6.4" stroke="' + p[2] + '" stroke-width="1.3" stroke-linecap="round"/>' + T((X(p[0]) + X(p[1])) / 2, 4.4, Math.abs(p[1] - p[0]), p[2], 4.2); });
      for (v = lo; v <= hi; v++) s += '<line x1="' + X(v) + '" y1="5.2" x2="' + X(v) + '" y2="7.6" stroke="#054a29" stroke-width="' + (v ? 0.35 : 0.8) + '"/>' + (v === lo || v === hi || !v ? T(X(v), 11.4, neg(v), '#054a29', 3.6) : '');
      return '<div style="width:100%;height:100%;background:rgba(255,255,255,.95);border-radius:2.4cqw"><svg viewBox="0 0 84 13" style="width:100%;height:100%;display:block">' + s + '</svg></div>';
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson ('how' opens the game, 'why' teaches). Nothing in it is counted
      var count = solo ? 6 : 4, list = targets(o, count, name), key = str(o.q) + index;
      // guided kicks look the same every time; the solo kick is laid out fresh on each play
      var order = solo ? S.shuffle(list) : mix(list, key);
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('shootout', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), ans = str(o.ans), trap = str(o.trap);
      var aimed = function (stage) { var ball = stage.get('ball'); return ball ? ball.data.aim : null; };
      var find = function (stage, value) { return stage.all('target').filter(function (s) { return s.value === value; })[0]; };
      var onScore = null, onMissed = null;   // set when the round opens: what the world does on a goal and on a save

      var HOW = ['Read the question. The answers hang in the goal.', 'Tap the right one to aim. Then kick!'], WHY = Array.isArray(o.teachMe) && o.teachMe.length ? o.teachMe.map(str) : [str(o.why || hints[0]), 'So the answer is ' + ans + unit + '.'];
      return {
        demo: !!demo, askNow: function () { return str(o.q || ''); }, how: HOW, lines: WHY,
        id: 'kick' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Kick!', scene: o.scene || spec.scene || 'field', height: 98,
        say: o.say || (solo ? 'Last kick, all by yourself. Tap your spot, then press Kick.' : index === 0 ? 'Tap the right answer in the goal to aim. Then press Kick.' : 'Aim at the right answer, then press Kick.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'Goal! ' + ans + unit + ' is right.'),

        setup: function (stage, sk) {
          var spots = cells(count), won = false, busy = false, queued = null, seen = 0, home = { x: 50, y: 63 };
          // the scoreboard: one marker per kick
          for (var k = 0; k < total; k++) stage.sprite({ id: 'score' + k, emoji: tally[k] === true ? '⚽' : tally[k] === false ? '🧤' : '⚪', size: 4.2, x: 50 + (k - (total - 1) / 2) * 6.4, y: 4.6, label: 'Kick ' + (k + 1) });
          stage.label({ id: 'q', text: str(o.q || ''), x: 50, y: 15.5, w: 90, size: str(o.q || '').length > 34 ? 4.2 : 5.6, card: true });
          // the goal
          stage.block({ x: 6, y: 25, w: 88, h: 39, color: 'rgba(5,74,41,.16)', round: 1.5, z: 1 });
          stage.add('<svg viewBox="0 0 88 39" preserveAspectRatio="none" style="width:100%;height:100%;display:block"><g stroke="rgba(255,255,255,.75)" stroke-width=".35">'
            + [8, 16, 24, 32, 40, 48, 56, 64, 72, 80].map(function (x) { return '<line x1="' + x + '" y1="0" x2="' + x + '" y2="39"/>'; }).join('')
            + [7, 14, 21, 28, 35].map(function (y) { return '<line x1="0" y1="' + y + '" x2="88" y2="' + y + '"/>'; }).join('') + '</g></svg>', { x: 6, y: 25, w: 88, h: 39, z: 1 });
          stage.block({ x: 4.5, y: 23.5, w: 91, h: 2.2, color: 'white', round: 1, z: 2 });
          stage.block({ x: 4.5, y: 23.5, w: 2.2, h: 41, color: 'white', round: 1, z: 2 });
          stage.block({ x: 93.3, y: 23.5, w: 2.2, h: 41, color: 'white', round: 1, z: 2 });
          stage.block({ x: 43, y: 88.4, w: 14, h: 3, color: 'rgba(255,255,255,.55)', round: 3, z: 1 });

          var paint = function (sp, on) { sp.set({ html: face(sp.value + unit, sp.data.w, on, sp.data.saved), w: sp.data.w, h: sp.data.h }); if (sp.data.saved) sp.badge('🧤'); };
          order.forEach(function (value, n) {
            var c = spots[n];
            stage.sprite({ id: 't' + n, html: face(value + unit, c.w, false, false), w: c.w, h: c.h, x: c.x, y: c.y, kind: 'target', value: value, label: value + unit, data: { w: c.w, h: c.h, saved: false }, z: 10,
              tap: function (sp) {
                if (won) return;
                if (busy) { queued = sp; return; }   // a tap while the keeper is still saving is kept, not thrown away
                ball.data.aim = sp.value;
                stage.all('target').forEach(function (other) { paint(other, other === sp); });
                // the world reacts to the aim: the ball leans toward the spot and the keeper edges that way
                ball.turn((sp.x - 50) * 0.7).pop();
                keeper.moveTo(home.x + (sp.x - 50) * 0.22, home.y);
              } });
          });
          var keeper = stage.sprite({ id: 'keeper', emoji: keeperIcon, size: 13, x: home.x, y: home.y, z: 14, label: 'The keeper' });
          var ball = stage.sprite({ id: 'ball', emoji: '⚽', size: 9.5, x: 50, y: 86, z: 20, label: 'The ball', data: { aim: null } });

          // the keeper sways on the line while the child thinks
          var side = 1;
          sk.every(1300, function () { if (busy || won || ball.data.aim != null) return; side = -side; keeper.moveTo(home.x + side * 4, home.y); });

          var ground = demo && Array.isArray(o.line) ? stage.sprite({ html: grass(o.line[0], o.line[1]), w: 84, h: 13, x: 50, y: 75.5, z: 12, label: 'The number line' }) : null; if (ground) ground.el.style.pointerEvents = 'none';
          var mark = function (good) {
            if (demo) return;
            if (tally[index] === undefined) tally[index] = good;
            var s = stage.get('score' + index); if (s) s.set({ emoji: tally[index] ? '⚽' : '🧤' }).pop();
          };
          // a kick that does not score: the keeper gets there first, and the child sees it
          var saveIt = function () {
            var spot = find(stage, ball.data.aim); busy = true; mark(false);
            if (!spot) { ball.shake(); busy = false; return; }
            keeper.turn(spot.x < 50 ? -28 : spot.x > 50 ? 28 : 0).moveTo(spot.x, spot.y + 1);
            ball.spin().moveTo(spot.x, spot.y + 7);
            sk.after(650, function () {
              spot.data.saved = true; paint(spot, true); spot.shake(); keeper.pop();
              sk.after(650, function () { ball.turn(0).moveTo(50, 86); keeper.turn(0).moveTo(home.x, home.y); busy = false; if (queued && !won) { var q = queued; queued = null; q.el.click(); } });
            });
          };
          onMissed = function () { if (!won && !busy) saveIt(); };

          onScore = function () {
            won = true; mark(sk.round.attempts <= 1); if (ground) ground.hide();
            var spot = find(stage, ans), away = find(stage, trap) || spot;
            // the keeper dives for the known slip, and the ball goes in past them
            keeper.turn(away.x < 50 ? -34 : 34).moveTo(away === spot ? (spot.x < 50 ? 82 : 18) : away.x, away === spot ? 52 : away.y + 2);
            ball.spin().moveTo(spot.x, spot.y);
            sk.after(380, function () {
              stage.burst(spot.x, spot.y, ['⚽', '⭐', '✨']); spot.pop();
              stage.sprite({ id: 'goal', html: '<div style="width:100%;height:100%;display:grid;place-items:center;font-family:Fredoka,sans-serif;font-weight:700;font-size:12cqw;color:#fff;text-shadow:0 .7cqw 0 #054a29">GOAL!</div>', w: 60, h: 15, x: 50, y: 75, z: 30, label: 'Goal!' }).pop();
              if (index === total - 1) {
                var first = tally.filter(function (v) { return v === true; }).length;
                stage.get('q').set(first + ' of ' + total + ' on the first kick!');
                sk.confetti();
              }
            });
          };
        },

        check: function (stage) { return aimed(stage) === ans; },
        solution: function (stage) {
          var aim = { tap: find(stage, ans).id }, say = demo === 'how' ? HOW : demo ? WHY : null; if (!say) return [aim];
          return say.map(function (l, n) { return n === say.length - 1 ? { tap: aim.tap, say: l } : { wait: 300, say: l }; });
        },
        mistakes: [{
          tag: tag,
          when: function (stage) { return aimed(stage) === trap; },
          say: 'Saved! ' + str(o.why || 'The keeper was waiting for that one. Look again.'),
          steps: function (stage) { return [{ tap: find(stage, trap).id }]; }
        }],
        onWin: function () { if (onScore) onScore(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { return aimed(stage) != null; }
      };
    }

    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, n) { targets(v, 6, 'the last round, variant ' + (n + 1)); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister kick for a lesson: one that only the lessons play, or else another guided round
    var demo = function (i, easy) {
      var own = Array.isArray(spec.sisters) && spec.sisters.length ? spec.sisters : null, o = own ? own[i % own.length] : rounds[i > 0 ? i - 1 : 1];
      return build(Object.assign({ hints: ['Look again.'] }, o), Math.min(i, last - 1), false, 'a lesson', easy ? 'how' : 'why');
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '⚽', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('shootout', shootout);
})();
