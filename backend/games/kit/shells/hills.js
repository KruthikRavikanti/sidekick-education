/* Sidekick game shell: hills. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ hills
     A mountain road, for rounding. The road is a number line with a valley at every ten (or every hundred)
     and a hilltop halfway between. A car is parked on a slope at some number. Let go of the brake and it rolls
     downhill to the nearest valley: that is rounding, as something that happens.

       roll: 47             the number the car is parked at
       to:   10 or 100      where the valleys are (default 10)

     The child guesses first: tap the valley the car will roll to, and a flag goes up there. Then "Let go!" and
     the car rolls. A car parked exactly on a hilltop (45, 350) rolls forward, to the bigger number.
     A miss plays out: the car rolls to where it really ends, away from the flag.
     The game starts with play: pick a car and rev the engine three times (`play: false` skips it).
     Something to keep: every good guess adds a flag to the row at the top.

     Teaching fades. `teach: 2` (round 1): the hills are drawn and every hilltop is numbered. `teach: 1` (round 2):
     the hills are drawn. After that the road is in fog and looks flat, until the car rolls.

     Round keys: roll, to, trap (the valley picked in the known slip; it must be one of the five shown),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no car to pick), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  function hills(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('hills', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], car = 0, CARS = ['🚗', '🚙', '🚕', '🛻', '🏎️', '🚌'];
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };

    function read(o, name, index) {
      var step = o.to == null ? 10 : o.to, n = o.roll, trap = +o.trap;
      if ((step !== 10 && step !== 100) || !whole(n) || n < 1 || n > 9 * step * 10 || n % step === 0) fail('hills', name + ' needs `roll`: a number that is not already on a valley, and `to`: 10 or 100');
      var ans = Math.floor((n + step / 2) / step) * step, low = Math.floor(n / step) * step;
      var start = Math.max(0, low - step * [1, 2, 0, 1, 2, 0][index % 6]); if (low - start > 2 * step) start = low - 2 * step;
      var valleys = [0, 1, 2, 3, 4].map(function (i) { return start + i * step; });
      if (valleys.indexOf(trap) < 0 || trap === ans) fail('hills', name + ' needs a `trap` that is one of the valleys shown (' + valleys.join(', ') + ') and not the answer');
      return { n: n, step: step, ans: ans, trap: trap, start: start, valleys: valleys };
    }
    // the lesson: how (what to do, for the example that opens the game) and lines (why it works), made from the numbers of the round
    function teachIt(r) {
      var low = Math.floor(r.n / r.step) * r.step, high = low + r.step, top = low + r.step / 2, a = r.n - low, b = high - r.n;
      return { how: ['The car is parked at ' + r.n + '. Tap the valley it will roll to.', { at: 1, say: 'A flag goes up. Now let go of the brake!' }],
        lines: [r.n + ' is between ' + low + ' and ' + high + '. The hilltop is ' + top + '.', r.n === top ? r.n + ' is right on the top. Halfway always rolls forward.' : r.n > top ? r.n + ' is past the top, so it rolls on to ' + high + '.' : r.n + ' is not at the top yet, so it rolls back to ' + low + '.',
          r.n === top ? low + ' and ' + high + ' are just as far. The rule picks ' + high + '.' : r.ans + ' is only ' + Math.min(a, b) + ' away. ' + (r.ans === low ? high : low) + ' is ' + Math.max(a, b) + ' away.'] };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson ('how' opens the game, 'why' teaches). Full help, and nothing in it is counted
      var r = read(o, name, index), onDone = null, onMissed = null;
      var teach = demo ? 2 : solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = index === 0 && !solo && !demo && spec.play !== false, opened = false, again = false, TODO = 'Tap the valley it will roll to.';
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('hills', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (r.n + '. Where will it roll?'));
      var steps = function (v) { return (gate0 && !again ? [{ tap: 'pick1' }, { tap: 'car', times: 3 }] : []).concat([{ tap: 'v' + (r.valleys.indexOf(v) + 1) }]); };
      var L = teachIt(r);
      return {
        demo: !!demo, askNow: function () { return askText; }, how: L.how, lines: L.lines,
        id: 'road' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Let go!', scene: 'paper', height: 112,
        say: o.say || (solo ? 'Last road. You can do it!' : gate0 ? 'Pick a car. Rev it, then guess where it rolls!' : TODO),
        gated: gate0, opening: 2, comeBack: function () { if (!opened) return; again = this.back = true; if (!o.say) this.say = TODO; },   // after a lesson the opening step is not asked again, if the child has done it
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.n % r.step === r.step / 2 ? 'Yes! Halfway rolls forward, to ' + r.ans + '.' : 'Yes! ' + r.n + ' is closer to ' + r.ans + '.')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, revs = 0, pick = null, won = false, wave = 0, help = false, at = r.n, k, BASE = 76, AMP = 20;
          var started = function () { return step === 2; }, fog = function () { return teach < 1 && !help; };
          var X = function (v) { return 10 + (v - r.start) / (4 * r.step) * 80; };
          var Y = function (v) { return fog() ? BASE - AMP * 0.5 : BASE - AMP * (1 - Math.cos(2 * Math.PI * (v - r.start) / r.step)) / 2; };
          stage.block({ x: 0, y: 0, w: 100, h: 112, color: 'linear-gradient(#bfe9ff 0%, #e8f7ff 60%, #d8f0c8 100%)', round: 0, z: 1 });
          stage.sprite({ emoji: '☁️', size: 7, x: 82, y: 30, z: 2, float: true }); stage.sprite({ emoji: '🌲', size: 6, x: 5, y: 90, z: 2 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🐐', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The mountain goat' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a car!', 'Rev it! Tap the car.'];
          var ask = stage.label({ id: 'ask', text: started() ? askText : LINES[step], x: 58, y: 15.5, w: 72, size: 4.4, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { pick: null, started: started() } }); state.el.style.pointerEvents = 'none';
          var road = stage.sprite({ html: '', w: 100, h: 60, x: 50, y: 62, z: 2, label: 'The road' }); road.el.style.pointerEvents = 'none';
          var roadSvg = function () {
            // drawn in stage units, shifted up by 32
            var d = '', v, i, out = '', lo = r.start, hi = r.start + 4 * r.step;
            for (i = 0; i <= 160; i++) { v = lo + (hi - lo) * i / 160; d += (i ? ' L' : 'M') + X(v).toFixed(2) + ' ' + (Y(v) - 32).toFixed(2); }
            out += '<path d="' + d + ' L90 60 L10 60 Z" fill="' + (fog() ? '#cfd8dc' : '#9bcf7f') + '"/><path d="' + d + '" fill="none" stroke="#5d6b7a" stroke-width="2.4" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#ffffff" stroke-width=".4" stroke-dasharray="1.6 1.6"/>';
            if (teach >= 2 || help) for (i = 0; i < 4; i++) { v = r.start + (i + 0.5) * r.step; out += '<text x="' + X(v) + '" y="' + (Y(v) - 32 - 4.4) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="3.2" fill="#8a5a2b">' + v + '</text><path d="M' + X(v) + ' ' + (Y(v) - 32 - 3.4) + ' v2" stroke="#8a5a2b" stroke-width=".4"/>'; }
            if (fog()) out += '<text x="50" y="14" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="3.4" fill="#78909c">Fog! The hills are hidden.</text>';
            return '<svg viewBox="0 0 100 60" style="width:100%;height:100%">' + out + '</svg>';
          };
          var tagSp = stage.sprite({ html: '', w: 16, h: 7, x: X(r.n), y: Y(r.n) - 13, z: 8, hidden: gate, label: 'The number the car is at' }); tagSp.el.style.pointerEvents = 'none';
          var carSp = stage.sprite({ id: 'car', emoji: CARS[car], size: 8.6, x: X(r.n), y: Y(r.n) - 5, z: 7, hidden: gate, label: 'The car', tap: function (sp) {
            if (step !== 1) { if (started() && !won) { sp.pop(); sound('toot'); } return; }
            revs += 1; sp.shake(); sound('chop'); stage.burst(X(r.n) - 5, Y(r.n) - 4, ['💨']);
            if (revs >= 3) { step = 2; opened = true; sound('ding'); feel('😀'); signs.forEach(function (s) { s.show(); }); ask.set(askText); if (made[index].started) made[index].started(); } draw();
          } });
          var signs = [], signHtml = function (v) { var on = pick === v; return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:' + (on ? '#ffd45c' : '#ffffff') + ';border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;box-shadow:0 .8cqw 0 ' + K.EDGE + ';font:700 ' + (r.step === 100 ? 3.8 : 4.4) + 'cqw/1 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + (on ? '<span style="font-size:3.4cqw;line-height:1">🚩</span>' : '') + v + '</div>'; };
          r.valleys.forEach(function (v, i) {
            signs.push(stage.sprite({ id: 'v' + (i + 1), html: '', w: 16.4, h: 13, x: X(v), y: 96, z: 9, hidden: gate, label: 'The valley at ' + v + '. Tap to guess the car rolls here.', tap: function () {
              if (won || !started()) return; pick = v; wave += 1; help = help && false; at = r.n; park(); ask.set(askText); draw(); sound('pop');
            } }));
          });
          var park = function () { carSp.el.style.transition = ''; carSp.moveTo(X(r.n), Y(r.n) - 5, { jump: true }); tagSp.show(); };
          var dots = [];
          if (gate) CARS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 96, z: 12, label: 'Pick this car', tap: function () {
              if (step !== 0) return; car = i; step = 1; dots.forEach(function (d) { d.hide(); }); carSp.set({ emoji: CARS[car] }); carSp.show(); tagSp.show(); sound('ding'); ask.set(LINES[1]); draw();
            } }));
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : '🚩', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Road ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            road.set({ html: roadSvg(), w: 100, h: 60 });
            tagSp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.2cqw/1 Fredoka,sans-serif;color:#ffd45c">' + r.n + '</div>', w: 16, h: 7 });
            if (at === r.n) { carSp.moveTo(X(r.n), Y(r.n) - 5, { jump: true }); tagSp.moveTo(X(r.n), Y(r.n) - 13, { jump: true }); }
            signs.forEach(function (s, i) { s.set({ html: signHtml(r.valleys[i]), w: 16.4, h: 13 }); });
            state.data.pick = pick; state.data.started = started();
            var p = solo || won || demo ? null : step === 0 ? [15, 103] : step === 1 ? [X(r.n) + 4, Y(r.n) + 2] : teach >= 2 && pick !== r.ans ? [X(r.ans) + 4, 103] : null;
            if (p) { hand.show(); hand.moveTo(p[0], p[1]); } else hand.hide();
          };
          var rollTo = function (v) { at = v; tagSp.hide(); carSp.el.style.transition = 'left .9s cubic-bezier(.4,0,.3,1), top .9s cubic-bezier(.4,0,.3,1)'; carSp.moveTo(X(v), Y(v) - 5); };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1);
            mark(false); help = true; feel('😮'); host.shake(); sound('tick'); draw(); rollTo(r.ans);
            sk.after(950, function () { if (mine !== wave || won) return; sound('no'); });
            ask.set(solo ? 'It rolled the other way!' : 'It rolled to ' + r.ans + ', not ' + pick + '!');
            sk.after(4400, function () { if (mine !== wave || won) return; at = r.n; park(); draw(); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; mark(sk.round.attempts <= 1); feel('🎉'); hand.hide(); draw(); rollTo(r.ans);
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: '🚩' }).pop();
            sk.after(950, function () { sound('yes'); stage.burst(X(r.ans), Y(r.ans) - 8, ['🚩', '✨', '⭐']); });
            ask.set(r.n + ' rolls to ' + r.ans + '! 🚩');
            if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1900, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('Road trip done! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '🚩', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.pick === r.ans); },
        solution: function () { return demo === 'why' ? [{ wait: 300, say: L.lines[0] }, { tap: steps(r.ans)[0].tap, say: L.lines[1] }, { wait: 300, say: L.lines[2] }] : steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.pick === r.trap); },
          say: str(o.why || ('Find the hilltop: ' + (Math.floor(r.n / r.step) * r.step + r.step / 2) + '. Which side of it is ' + r.n + ' on?')),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.pick !== null); }
      };
    }
    var used = [], last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1), i); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister road for a lesson: a car on the same side of the hilltop (or right on it), at a number this game does not ask
    var demo = function (i, easy) {
      var at = Math.min(i, last - 1), r = read(used[i], 'a lesson', i), m = r.n % r.step, ten = r.step === 10, half = r.step / 2, asked = rounds.concat(rounds[last].alt || []).map(function (q) { return q.roll; });
      var l = (m === half ? (ten ? [25, 45, 85] : [450, 150, 850]) : m > half ? (ten ? [36, 58, 79] : [370, 680, 190]) : (ten ? [31, 62, 84] : [320, 640, 910])).filter(function (v) { return asked.indexOf(v) < 0; }), v = l[i % 2 && l.length > 1 ? 1 : 0];
      var o = v == null ? used[i] : { roll: v, to: r.step, trap: m >= half ? Math.floor(v / r.step) * r.step : Math.ceil(v / r.step) * r.step, hints: ['Where is the hilltop?'] };
      var D = build(o, at, false, 'a lesson', easy ? 'how' : 'why'); D.same = v == null; return D;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '⛰️', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🚩', rounds: made };
  }
  S.shell.add('hills', hills);
})();
