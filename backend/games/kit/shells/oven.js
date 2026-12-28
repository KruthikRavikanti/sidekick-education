/* Sidekick game shell: oven. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, clock = K.clock, toMin = K.toMin, hm = K.hm, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ oven
     The bakery. Two dials show where things are now and where they have to get to. The child works out the
     difference and sets it on the oven. Then it really runs: a third dial moves forward from the first by as
     much as the child set, and stops. The child sees where their own setting ended next to the target.
     Too little and the bake is doughy, too much and it is too toasty, just right and it comes out golden.
     The game does not say the answer.

     Teaching fades. `teach: 2` (the default for round 1) writes the two values under the dials and lays a
     counting strip between them with every jump numbered. `teach: 1` (round 2) keeps the strip but takes
     the numbers off. After that the dials have to be read, and the strip only comes back after a miss.

     The shell is "how far from this to that", so it is not only for time.
       kind 'time' (the default): the dials are clocks, the answer is minutes. Round keys: in 'h:mm', out 'h:mm'.
       kind 'number':             the dials are plain numbers, the answer is their difference. Round keys: from, to.
                                  With `words` and `steps` this hosts subtraction with regrouping, missing addends,
                                  temperatures, weights, money and so on.
     Tapping the bake in the oven window changes what is baking. That is the child's own choice.

     Round keys: trap (the amount set in the known slip. Default for time: the times subtracted like plain numbers.
                 Default for number: the smaller digit taken from the larger in every place.), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, kind, rounds (3 to 6),
                 steps (the button sizes, default [5, 10] for time and [1, 10, 100] for number), max,
                 words { a, b, unit, low, high }: the two dial names, the unit, and what too little and too much are called.
     The last round is the solo bake and may be { alt: [...] }. */
  function oven(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('oven', 'needs 3 to 6 rounds, got ' + rounds.length);
    var NUM = spec.kind === 'number', W = spec.words || {}, total = rounds.length, tally = [], shelf = [], BAKES = ['🍞', '🥐', '🧁', '🍪', '🥧'], bake = 0;
    var STEPS = (Array.isArray(spec.steps) && spec.steps.length ? spec.steps : NUM ? [1, 10, 100] : [5, 10]).map(Number).filter(function (v) { return v > 0; }).sort(function (a, b) { return a - b; }).slice(0, 3);
    var MAX = +(spec.max || (NUM ? 999 : 120)), UNIT = str(W.unit || (NUM ? '' : 'minutes')), A = str(W.a || (NUM ? 'Now' : 'In')), B = str(W.b || (NUM ? 'Needs' : 'Pick-up'));
    var plain = function (a, b) { var n = function (t) { return (Math.floor(t / 60) || 12) * 100 + t % 60; }; return n(b) - n(a); };
    var digits = function (a, b) { var out = 0, p = 1; while (a > 0 || b > 0) { out += Math.abs(a % 10 - b % 10) * p; a = Math.floor(a / 10); b = Math.floor(b / 10); p *= 10; } return out; };
    var show = function (v) { return NUM ? String(v) : hm(v); };
    // a dial: a clock for time, a round gauge with the number for anything else
    var dial = function (v, r, rim) {
      if (!NUM) return clock(v, r, rim);
      return '<svg viewBox="' + [-r - 1, -r - 1, 2 * r + 2, 2 * r + 2].join(' ') + '" font-family="Fredoka,sans-serif" font-weight="600"><circle r="' + r + '" fill="' + rim + '"/><circle r="' + (r * 0.86).toFixed(2) + '" fill="#fffdf7"/><text y="' + (r * 0.2).toFixed(2) + '" text-anchor="middle" font-size="' + (r * (String(v).length > 3 ? 0.5 : 0.62)).toFixed(2) + '" fill="' + INK + '">' + v + '</text>' + (UNIT ? '<text y="' + (r * 0.56).toFixed(2) + '" text-anchor="middle" font-size="' + (r * 0.2).toFixed(2) + '" fill="#6b7f73">' + UNIT + '</text>' : '') + '</svg>';
    };

    function read(o, name) {
      var a = NUM ? +o.from : toMin(o['in']), b = NUM ? +o.to : toMin(o.out), min = STEPS[0], fits = function (v) { return Math.abs(v / min - Math.round(v / min)) < 1e-9; };
      if (a == null || b == null || isNaN(a) || isNaN(b) || (!NUM && (a % 5 || b % 5))) fail('oven', name + ' needs ' + (NUM ? '`from` and `to` numbers' : '`in` and `out` as times on a five, like "2:50"'));
      var ans = NUM ? b - a : (b - a + 720) % 720, trap = o.trap == null ? (NUM ? digits(a, b) : plain(a, b)) : +o.trap;
      if (!(ans >= 2 * min) || ans > MAX - min || !fits(ans)) fail('oven', name + ' has an answer of ' + ans + ', which the buttons cannot set or is over ' + (MAX - min));
      if (!(trap > 0) || trap > MAX || !fits(trap) || trap === ans) fail('oven', name + ' needs a `trap` the buttons can set that is not the answer (got ' + trap + ')');
      return { a: a, b: b, ans: ans, trap: trap };
    }
    function build(o, index, solo, name, example) {
      var r = read(o, name), ans = r.ans, trap = r.trap, teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach), amt = function (v) { return v + (UNIT ? ' ' + UNIT : ''); };
      var askText = str(o.ask || (NUM ? (teach === 2 ? 'It is at ' + r.a + '. It needs ' + r.b + '. How many more' + (UNIT ? ' ' + UNIT : '') + '?' : 'Look at the two dials. How many more' + (UNIT ? ' ' + UNIT : '') + ' does it need?')
        : teach === 2 ? 'In at ' + hm(r.a) + '. The customer comes at ' + hm(r.b) + '. How many minutes should it bake?' : 'Read the two clocks. How many minutes from in to pick-up?'));
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('oven', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onDone = null, onMissed = null;
      var toHour = NUM ? 0 : (60 - r.a % 60) % 60, rest = ans - toHour;
      var count = NUM ? 'When the top digit is smaller, trade from the next place first.' : toHour > 0 && rest > 0 ? toHour + ' minutes gets you to the next hour, then ' + rest + ' more.' : 'Count up from ' + hm(r.a) + ' by fives.';
      var made = function (stage) { var t = stage.get('timer'); return t ? t.data.mins : null; };
      var path = function (m) { var steps = [], i, k; for (i = STEPS.length - 1; i >= 0; i--) { k = Math.floor(m / STEPS[i] + 1e-9); if (k > 0) { steps.push({ tap: 'more' + STEPS[i], times: k }); m -= k * STEPS[i]; } } return steps; };
      var again = false;
      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var talk = function (easy) {
        var out = [], say = function (list, first, then) { list.forEach(function (s, k) { out.push(Object.assign(k === 0 && first ? { say: first } : k === 1 && then ? { say: then } : {}, s)); }); }, stop = [], t;
        if (easy) { out.push({ wait: 200, say: NUM ? 'How much more? Go from ' + A + ' up to ' + B + '.' : 'How long is it from ' + A + ' to ' + B + '?' }); say(path(ans), NUM ? 'Tap the + keys until the oven says ' + ans + '.' : 'Each jump on the strip is 5 minutes. Tap them in.'); }
        else if (NUM && String(STEPS) === '1,10,100') {   // ones first, the way it is worked on paper
          var a = r.a, b = r.b, borrow = 0; out.push({ wait: 200, say: 'How much more? Take away: ' + r.b + ' − ' + r.a + '.' });
          [['Ones', 1], ['Tens', 10], ['Hundreds', 100]].forEach(function (p) {
            var d = b % 10, e = a % 10, top = d - borrow, trade = top < e, eff = trade ? top + 10 : top; a = Math.floor(a / 10); b = Math.floor(b / 10); if (!d && !e && !eff) return;
            var line = p[0] + ': ' + (trade ? (borrow ? 'too small, trade again. ' : d + ' is less than ' + e + ', so trade. ') : borrow ? 'one was traded. ' : '') + eff + ' − ' + e + ' = ' + (eff - e) + '.'; borrow = trade ? 1 : 0;
            out.push(eff - e ? { tap: 'more' + p[1], times: eff - e, say: line } : { wait: 200, say: line });
          });
        } else if (NUM) say(path(ans), 'Count up from ' + r.a + ' to ' + r.b + '.');
        else if (toHour > 0 && rest > 0) { say(path(toHour), 'First to the next hour. ' + hm(r.a) + ' to ' + hm(r.a + toHour) + ' is ' + toHour + '.'); say(path(rest), 'Then ' + hm(r.a + toHour) + ' to ' + hm(r.b) + ' is ' + rest + ' more.'); }
        else { path(ans).forEach(function (s) { var v = +s.tap.slice(4), k; for (k = 0; k < s.times; k++) { t = (stop.length ? stop[stop.length - 1] : 0) + v; stop.push(t); out.push({ tap: s.tap }); } }); out[0].say = 'The hour stays the same. Count on from ' + hm(r.a) + '.'; if (out[1]) out[1].say = 'Tap, tap: ' + stop.map(function (m) { return hm(r.a + m); }).join(', ') + '.'; }
        return out.concat([{ wait: 200, say: easy ? 'All set. Bake!' : NUM ? 'So it needs ' + amt(ans) + ' more.' : toHour > 0 && rest > 0 ? toHour + ' and ' + rest + ' make ' + ans + ' minutes.' : 'That is ' + stop.join(', ') + ': ' + ans + ' minutes.' }]);
      };
      var face = function (m, glow) {
        return '<svg viewBox="0 0 40 16" font-family="Fredoka,sans-serif" font-weight="600"><rect width="40" height="16" rx="3" fill="#1f2d3a"/><text x="20" y="' + (UNIT ? 9.6 : 11.6) + '" text-anchor="middle" font-size="8.6" fill="' + (glow || '#ffd45c') + '">' + m + '</text>' + (UNIT ? '<text x="20" y="14.2" text-anchor="middle" font-size="3" fill="#9fb3c8">' + UNIT + '</text>' : '') + '</svg>';
      };
      // the counting strip for time: one space per five minutes from the in time to the pick-up time, hours marked
      var strip = function (numbered) {
        var n = ans / 5, w = 84 / n, i, t, out = '<line x1="4" x2="88" y1="6" y2="6" stroke="' + K.LINE + '" stroke-width=".7" stroke-linecap="round"/>';
        for (i = 0; i <= n; i++) {
          t = r.a + i * 5;
          out += '<line x1="' + (4 + i * w).toFixed(2) + '" x2="' + (4 + i * w).toFixed(2) + '" y1="' + (t % 60 ? 4.6 : 3.4) + '" y2="' + (t % 60 ? 7.4 : 8.6) + '" stroke="' + (t % 60 ? INK : '#d8a400') + '" stroke-width="' + (t % 60 ? 0.45 : 0.9) + '" stroke-linecap="round"/>';
          if (i && i < n && t % 60 === 0) out += '<text x="' + (4 + i * w).toFixed(2) + '" y="11.6" text-anchor="middle" font-size="2.9" fill="#a37b00">' + hm(t) + '</text>';
          if (numbered && i && n <= 12) out += '<text x="' + (4 + (i - 0.5) * w).toFixed(2) + '" y="3.4" text-anchor="middle" font-size="2.7" fill="#3f93d2">' + (i * 5) + '</text>';
        }
        out += '<circle cx="4" cy="6" r="1.5" fill="#7ea172"/><circle cx="88" cy="6" r="1.5" fill="#f79256"/>';
        return '<svg viewBox="0 0 92 12" font-family="Fredoka,sans-serif" font-weight="600">' + out + '</svg>';
      };
      return {
        id: 'bake' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Bake!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last one, all by yourself. Set it, then bake.'
          : NUM ? (index === 0 ? 'Look at the two dials. Set how much more it needs, then bake and watch it climb.' : 'Next one. How far from the first dial to the second?')
          : teach === 2 ? 'Count the jumps on the strip from the green dot to the orange dot. Each jump is 5 minutes. Set the timer, then bake.'
          : teach === 1 ? 'The strip is still there, but the numbers are gone. You count the fives.' : 'No strip and no numbers this time. Read the hands.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'Golden! From ' + show(r.a) + ' to ' + show(r.b) + ' is ' + amt(ans) + '.'),
        talk: talk, askNow: function () { return askText; }, comeBack: function () { again = this.back = true; },   // after a lesson: no opening step again, and the help stays on
        setup: function (stage, sk) {
          var mins = 0, won = false, busy = false, wave = 0, k;
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#fff1d6 0%, #ffe9c2 80%, #d9b98c 80%)', round: 0, z: 1 });
          // the shelf fills with everything baked so far
          stage.block({ x: 4, y: 15.4, w: 68, h: 2, color: '#b98a54', round: 1, z: 2 });
          var sx = function (i) { return 11 + i * (56 / Math.max(1, total - 1)); };
          if (index === 0 && !example) shelf.length = 0;
          for (k = 0; k < total; k++) if (shelf[k]) stage.sprite({ emoji: shelf[k], size: 7, x: sx(k), y: 11, z: 3 });
          stage.block({ x: 3, y: 20, w: 94, h: 14.6, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          stage.sprite({ emoji: '🧑‍🍳', size: 8, x: 10.5, y: 27.3, z: 6, float: true, label: 'The baker' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 16.5, y: 22.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 57.5, y: 27.3, w: 74, size: 3.5, z: 5 });
          [[A, r.a, 19, '#7ea172'], [B, r.b, 81, '#f79256']].forEach(function (c) {
            stage.sprite({ html: dial(c[1], 13.4, c[3]), w: 28.8, h: 28.8, x: c[2], y: 50.6, z: 5, label: 'The ' + c[0] + ' dial' });
            stage.label({ text: !NUM && teach === 2 ? c[0] + ' ' + hm(c[1]) : c[0], x: c[2], y: 68, w: 34, size: 3.5, card: true, z: 6 });
          });
          // the running dial in the middle shows it actually happening
          var run = stage.sprite({ html: dial(r.a, 10, '#3f93d2'), w: 22, h: 22, x: 50, y: 50.6, z: 5, label: 'The dial while it bakes' }); run.hide();
          var arrow = stage.sprite({ emoji: '➡️', size: 6, x: 50, y: 50.6, z: 5 });
          var rang = stage.label({ text: '', x: 50, y: 64.6, w: 30, size: 3.2, z: 6 });
          var aid = NUM ? null : stage.sprite({ html: strip(teach === 2), w: 92, h: 12, x: 50, y: 77, z: 5, label: 'The counting strip' });
          if (aid) { aid.el.style.pointerEvents = 'none'; if (!teach && !again) aid.hide(); }
          // the oven, with a window to watch the bake
          stage.block({ x: 27, y: 84.5, w: 46, h: 21.5, color: 'linear-gradient(#5d6b78, #44515c)', border: '#2f3a44', round: 3, z: 3 });
          var glass = stage.block({ x: 31, y: 87, w: 19, h: 16.4, color: '#2a2f36', border: '#1f2d3a', round: 2.4, z: 4 });
          var food = stage.sprite({ id: 'bake', emoji: BAKES[bake], size: 9.6, x: 40.5, y: 95.2, z: 6, label: 'What is baking. Tap to change it.', tap: function (s) { if (won || busy) return; bake = (bake + 1) % BAKES.length; s.set({ emoji: BAKES[bake] }).pop(); sound('pop'); } });
          var timer = stage.sprite({ id: 'timer', html: face(0), w: 19, h: 13, x: 61.5, y: 95.2, z: 6, label: 'What the oven is set to', data: { mins: 0, moved: false } });
          var reset = function () { run.hide(); arrow.show(); rang.set(''); glass.set({ color: '#2a2f36' }); };
          var turn = function (d) {
            if (won || busy) return;
            var next = Math.max(0, Math.min(MAX, mins + d));
            if (next === mins) { timer.shake(); return; }
            mins = next; timer.data.mins = mins; timer.data.moved = true; wave += 1; timer.set({ html: face(mins), w: 19, h: 13 }).pop(); reset(); feel('👀'); ask.set(askText); sound('tick');
          };
          var btns = STEPS.slice().reverse().map(function (v) { return -v; }).concat(STEPS), bw = Math.min(21, 92 / btns.length - 2.4);
          btns.forEach(function (v, i) {
            stage.sprite({ id: (v < 0 ? 'less' : 'more') + Math.abs(v), html: tile((v < 0 ? '−' : '+') + Math.abs(v), v > 0, btns.length > 4 ? 3.4 : 4), w: bw, h: 11.4, x: 50 + (i - (btns.length - 1) / 2) * (92 / btns.length + 0.6), y: 115, z: 9, label: 'Set ' + (v < 0 ? 'down ' : 'up ') + Math.abs(v), tap: function () { turn(v); } });
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '⏲️' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Bake ' + (k + 1) });
          var mark = function (good) { if (example) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '⏲️' }).pop(); };
          // run it: the middle dial moves from the first value by as much as was set, then `then` happens
          var runBake = function (m, then) {
            var steps = 10, i; busy = true; arrow.hide(); run.show(); rang.set(''); glass.set({ color: '#7a3f1f' });
            for (i = 1; i <= steps; i++) (function (j) { sk.after(95 * j, function () { run.set({ html: dial(NUM ? Math.round(r.a + m * j / steps) : r.a + m * j / steps, 10, '#3f93d2'), w: 22, h: 22 }); if (j % 3 === 0) sound('tick'); }); })(i);
            sk.after(95 * steps + 120, function () { busy = false; run.set({ html: dial(r.a + m, 10, '#3f93d2'), w: 22, h: 22 }).pop(); rang.set(NUM ? 'It got to' : 'Timer rang'); sound('ding'); then(); });
          };
          onMissed = function () {
            if (won || busy) return;   // pressing Bake again while it is still baking does nothing
            var mine = (wave += 1), m = mins, under = m < ans;
            mark(false); ask.set('Baking...');
            runBake(m, function () {
              if (mine !== wave) return;
              // the world shows what that setting did. The child compares the middle dial with the target.
              feel(under ? '🥶' : '🥵'); food.shake(); glass.set({ color: under ? '#5b7fa3' : '#a9552f' }); if (!under) stage.burst(40.5, 87, ['💨']); sound('no');
              if (aid && !solo) aid.show();
              ask.set(str(under ? (W.low || 'Still doughy!') : (W.high || 'Too toasty!')) + ' ' + (solo ? '' : teach === 2 ? (NUM ? 'That gets it to ' : 'Your timer rang at ') + show(r.a + m) + '.' : 'Look where the blue dial stopped.'));
              sk.after(3600, function () { if (mine !== wave || won) return; reset(); ask.set(askText); });
            });
          };
          onDone = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); if (!example) shelf[index] = BAKES[bake]; ask.set('Baking...');
            runBake(mins, function () {
              feel('🎉'); glass.set({ color: '#ffb347' }); timer.set({ html: face(mins, '#7bd88f'), w: 19, h: 13 }).pop();
              ask.set(index === total - 1 ? 'Ding! The whole shelf is full.' : 'Ding! Golden and just right.');
              // the wow moment: the oven glows, the bake pops out and flies up to the shelf
              stage.burst(40.5, 91, ['✨', '🔔']);
              sk.after(600, function () { food.set({ z: 8 }); food.moveTo(sx(index), 11); glass.set({ color: '#2a2f36' }); });
              sk.after(1200, function () { food.pop(); stage.burst(sx(index), 9, ['⭐', '✨']); sound('yes'); });
              if (index === total - 1) sk.after(1900, function () {
                var first = tally.filter(function (v) { return v === true; }).length;
                ask.set('The bakery is open! ' + first + ' of ' + total + ' right the first time.'); stage.burst(40, 10, ['🎉', '⭐', '🥖']); sk.confetti();
              });
            });
          };
        },
        check: function (stage) { return made(stage) === ans; },
        solution: function () { return path(ans); },
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === trap; }, say: str(o.why || (NUM ? 'That is the smaller digit taken from the larger in each place. ' : 'Clock times do not subtract like plain numbers. ') + count), steps: function () { return path(trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var t = stage.get('timer'); return !!(t && t.data.moved && t.data.mins > 0); }
      };
    }
    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && NUM || (function (a, b) { return a[0] === a[1] ? b[0] === b[1] : b[0] !== b[1]; })([used[i]['in'], used[i].out].map(parseFloat), [x['in'], x.out].map(parseFloat)); })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🥖', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('oven', oven);
})();
