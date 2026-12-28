/* Sidekick game shell: dispatcher. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, hm = K.hm, toMin = K.toMin, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ dispatcher
     The child runs the station. The platform edge is a time line where every space is 5 minutes, and each
     full hour has a yellow sign so crossing the hour can be seen. The child drags the train along the line.
     There are two jobs, so the game is not the same move every round:
       find 'arrives' (the default): the board gives the leaving time and the trip. Drag the train to when it gets there.
       find 'leaves':                the board gives the arrival time and the trip. Drag the train back to when it must leave.
     A miss lays a bar over the stretch the child's own train covered and says how many minutes that is. It does
     not say the answer. Passengers wait at the platform and ride off when the train is right.
     Tapping the engine shed swaps the train. That is the child's own choice.

     Teaching fades. `teach: 2` (the default for round 1) draws a bar behind the train as it is dragged and counts
     the stretch out loud ("15 minutes"). `teach: 1` (round 2) draws the bar without the number. After that nothing
     shows until a miss.

     The shell is a number line with a start, a jump and a landing, so it is not only for time.
       kind 'time' (the default): values are clock times, each space is 5 minutes, each hour gets a sign.
       kind 'number':             values are plain numbers. `step` is the size of one space (1, 2, 5, 10, 100...),
                                  and every tenth space gets a sign. With `words` this hosts adding and taking away
                                  on a number line, skip-counting across a hundred, miles, money in cents, and so on.

     Round keys (time):   leaves 'h:mm' or arrives 'h:mm', trip (minutes, in fives), find ('arrives' or 'leaves')
     Round keys (number): start or end (a number), jump (a multiple of step), find ('end' or 'start'), step
     Both:                to (the place), trap (the jump made in the known slip, default one space short),
                          span (how much the line covers, default 12 spaces), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, kind, step, rounds (3 to 6),
                 words { from, by, to, unit }: the three board labels and the unit ('miles').
     The last round is the solo trip and may be { alt: [...] }. */
  function dispatcher(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('dispatcher', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], TRAINS = ['🚂', '🚄', '🚃', '🚋'], train = 0;
    var PLACES = ['Maple Town', 'Sandy Bay', 'Pine Hill', 'Lake City', 'Sunny Farm', 'Snow Peak'], RIDERS = ['🧑‍🦰', '👵', '🧒', '👨‍🌾', '🧑‍🎤', '👩‍🔬'];

    var KIND = spec.kind === 'number' ? 'number' : 'time', W = spec.words || {};
    function read(o, name) {
      var num = KIND === 'number', step = num ? +(o.step || spec.step || 1) : 5, back = o.find === 'leaves' || o.find === 'start';
      var given = num ? +(back ? o.end : o.start) : toMin(back ? o.arrives : o.leaves), trip = +(num ? o.jump : o.trip);
      var span = o.span == null ? 12 * step : +o.span, trap = o.trap == null ? trip - step : +o.trap, mark = num ? step * 10 : 60, on = function (v) { return Math.abs(v / step - Math.round(v / step)) < 1e-9; };
      if (!(step > 0) || given == null || isNaN(given) || !on(given)) fail('dispatcher', name + ' needs ' + (num ? 'a `' + (back ? 'end' : 'start') + '` number that fits `step`' : '`' + (back ? 'arrives' : 'leaves') + '` as a time on a five, like "2:40"'));
      if (!(trip >= 2 * step) || !on(trip) || !on(span) || span / step < 6 || span / step > 12 || trip > span - step) fail('dispatcher', name + ' needs a jump of at least 2 spaces that fits on the line (at most ' + (span - step) + ')');
      if (!(trap > 0) || !on(trap) || trap === trip || trap > span) fail('dispatcher', name + ' has a `trap` that cannot be reached');
      if (num && !back && given < 0) fail('dispatcher', name + ' cannot start below 0');
      return { num: num, step: step, back: back, given: given, trip: trip, span: span, trap: trap, n: Math.round(span / step), base: back ? given - span : given, mark: mark,
        show: num ? function (v) { return String(Math.round(v * 100) / 100); } : hm, show0: function (v) { return String(Math.round(v * 100) / 100); } };
    }
    function build(o, index, solo, name, demo) {
      var r = read(o, name), n = r.n, home = r.back ? n : 0, spot = function (amount) { return r.back ? n - Math.round(amount / r.step) : Math.round(amount / r.step); };
      var unit = str(W.unit || (r.num ? '' : 'minutes')), amt = function (v) { return r.show0(v) + (unit ? ' ' + unit : ''); }, teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var place = str(o.to || PLACES[index % PLACES.length]), givenText = r.show(r.given), answerText = r.show(r.back ? r.given - r.trip : r.given + r.trip);
      var askText = str(o.ask || (r.num ? (r.back ? 'The train stopped at ' + givenText + ' after going ' + amt(r.trip) + '. Drag it back to where it started.' : 'The train is at ' + givenText + '. It goes ' + amt(r.trip) + ' more. Drag it to where it stops.')
        : r.back ? 'The train must reach ' + place + ' at ' + givenText + '. The trip takes ' + r.trip + ' minutes. Drag it back to when it has to leave.'
        : 'The train to ' + place + ' leaves at ' + givenText + '. The trip takes ' + r.trip + ' minutes. Drag it to when it gets there.'));
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('dispatcher', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onGo = null, onMissed = null;
      var made = function (stage) { var t = stage.get('train'); return t ? t.value : null; };
      var board = function (found) {
        var row = function (y, a, b, hot) { return '<text x="5" y="' + y + '" font-size="4.4" fill="#9fb3c8">' + a + '</text><text x="89" y="' + y + '" font-size="5.2" text-anchor="end" fill="' + (hot ? '#7bd88f' : '#ffd45c') + '">' + b + '</text>'; };
        return '<svg viewBox="0 0 94 27" font-family="Fredoka,sans-serif" font-weight="600"><rect width="94" height="27" rx="3.4" fill="#1f2d3a"/><rect x="1.2" y="1.2" width="91.6" height="24.6" rx="2.6" fill="none" stroke="#3a4c5f" stroke-width=".6"/>'
          + row(8.4, str(W.from || (r.num ? 'Starts at' : 'To ' + place + ' leaves')), r.back ? (found || '?') : givenText, r.back && !!found) + row(15.8, str(W.by || (r.num ? 'Goes' : 'Trip')), amt(r.trip)) + row(23.2, str(W.to || (r.num ? 'Stops at' : 'Arrives')), r.back ? givenText : (found || '?'), !r.back && !!found) + '</svg>';
      };
      // the engine faces the way it is going
      var engine = function (e) { return '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:9.4cqw;line-height:1;' + (r.back ? '' : 'transform:scaleX(-1)') + '">' + e + '</div>'; };
      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      // the train hops: one space, then to the big mark (the hour, the hundred), then the rest
      var dir = r.back ? -1 : 1, w = Math.round(r.trip / r.step), at = function (k) { return r.given + dir * k * r.step; }, list = [], big = 0, q; for (q = 1; q <= w; q++) { list.push(r.num ? r.show(at(q)) : r.show0(q * r.step)); if (q > 1 && q < w && Math.abs(at(q) % r.mark) < 1e-9) big = q; }
      var hops = [1].concat(big ? [big] : [], [w]), end = hops.length, step1 = r.num ? amt(r.step) : '5 minutes';
      var how = ['The board says ' + amt(r.trip) + '. ' + (r.back ? 'Drag the train back.' : 'Drag the train that far.'), { at: 1, say: 'One space is ' + step1 + '. Count on!' }, { at: end, say: amt(r.trip) + '. All aboard!' }];
      var lines = ['The mark at ' + givenText + ' is 0 ' + (unit || 'steps') + '. We did not go yet!', { at: 1, say: 'One space ' + (r.back ? 'back ' : '') + 'is ' + step1 + '. Now count: ' + list.join(', ') + '.' }].concat(big ? [{ at: 2, say: r.show(at(big)) + (r.num ? (r.back ? '! Under it comes ' : '! A new hundred. Next is ') : (r.back ? '! Before it comes ' : '! A new hour. Next is ')) + r.show(at(big + 1)) + '. Keep going!' }] : [], [{ at: end, say: w + ' spaces, so ' + amt(r.trip) + '. We are at ' + answerText + '.' }]);
      var short = r.num ? (r.back ? 'It stops at ' + givenText + ' after ' + amt(r.trip) + '. Where did it start?' : 'It is at ' + givenText + ' and goes ' + r.show0(r.trip) + ' more. Where does it stop?') : r.back ? 'It must be there at ' + givenText + '. The trip takes ' + r.trip + ' minutes. When does it leave?' : 'It leaves at ' + givenText + '. The trip takes ' + r.trip + ' minutes. When is it there?';
      return {
        how: how, lines: lines, askNow: function () { return demo ? short : askText; }, comeBack: function () { teach = solo ? 1 : 2; this.back = true; },   // after a lesson the help stays on
        id: 'trip' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'All aboard!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last train, all by yourself. Drag it to the right time.'
          : index === 0 ? 'Every space on the line is ' + amt(r.step) + '. Drag the train and watch the blue bar count how far it went.'
          : r.back ? 'This one runs the other way. You know where it ends. Where does it start?' : teach ? 'Next train. The bar is still there, but you do the counting.' : 'Next train. Drag it to where it lands.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || (r.back ? 'Right on time! ' + amt(r.trip) + ' before ' + givenText + ' is ' + answerText + '.' : 'Right on time! ' + givenText + ' and ' + amt(r.trip) + ' more is ' + answerText + '.')),
        setup: function (stage, sk) {
          var won = false, wave = 0, k, TX = 8, TW = 84, LY = 86, X = function (i) { return TX + (i / n) * TW; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#cfeaff 0%, #eef8ff 58%, #b9c3cc 58%, #a8b3bd 80%, #e9e2d3 80%)', round: 0, z: 1 });
          stage.sprite({ emoji: '☁️', size: 8, x: 78, y: 62, z: 2, float: true });
          var sign = stage.sprite({ html: board(''), w: 94, h: 27, x: 50, y: 22.5, z: 4, label: 'The station board' });
          stage.block({ x: 3, y: 39, w: 94, h: 17, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          stage.sprite({ emoji: '🧑‍✈️', size: 8, x: 10.5, y: 47.5, z: 6, float: true, label: 'The station helper' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 16.5, y: 42, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 57.5, y: 47.5, w: 74, size: 3.5, z: 5 });
          // the time line. Quarter hours carry a time, and each full hour gets a yellow sign.
          stage.track({ id: 'line', x: TX, y: LY, w: TW, min: 0, max: n, step: 1, labelEvery: 1, format: function (v) { var t = r.base + v * r.step, m = function (x, d) { return Math.abs(((x % d) + d) % d) < 1e-9; }; return m(t, r.mark) || !m(t, r.num ? r.mark / 2 : 15) || (r.num && t < 0) ? '' : r.show(t); } });
          for (k = 0; k <= n; k++) if (Math.abs((((r.base + k * r.step) % r.mark) + r.mark) % r.mark) < 1e-9 && r.base + k * r.step >= (r.num ? 0 : -1e9)) stage.sprite({ html: '<svg viewBox="0 0 22 9" font-family="Fredoka,sans-serif" font-weight="600"><rect x=".4" y=".4" width="21.2" height="7.6" rx="2" fill="#ffd45c" stroke="' + K.LINE + '" stroke-width=".6"/><text x="11" y="6" text-anchor="middle" font-size="4.6" fill="' + INK + '">' + r.show(r.base + k * r.step) + '</text></svg>', w: 15, h: 6.2, x: Math.min(92, Math.max(8, X(k))), y: LY + 7.6, z: 5, label: 'A big mark' });
          if (Math.abs((((r.base + home * r.step) % (r.num ? r.mark / 2 : 15)) + r.mark) % (r.num ? r.mark / 2 : 15)) > 1e-9) stage.sprite({ html: '<svg viewBox="0 0 22 9" font-family="Fredoka,sans-serif" font-weight="600"><rect x=".4" y=".4" width="21.2" height="7.6" rx="2" fill="#fff" stroke="' + K.LINE + '" stroke-width=".6"/><text x="11" y="6" text-anchor="middle" font-size="4.6" fill="' + INK + '">' + givenText + '</text></svg>', w: 15, h: 6.2, x: Math.min(92, Math.max(8, X(home))), y: LY + 13.4, z: 5, label: 'Where the train starts' });
          // riders wait where the train starts, and a shed lets the child pick the engine
          var riders = [0, 1, 2].map(function (i) { return stage.sprite({ emoji: RIDERS[(index + i) % RIDERS.length], size: 5.4, x: (r.back ? 96 - i * 5.4 : 4 + i * 5.4), y: LY + 19, z: 4, float: i === 1 }); });
          var loco = stage.marker({ id: 'train', track: 'line', value: home, emoji: TRAINS[train], size: 10, dy: -7.4, label: 'The train. Drag it along the line.' });
          loco.set({ html: engine(TRAINS[train]), w: 11, h: 11 }); loco.data.moved = false;
          stage.sprite({ id: 'shed', emoji: '🛖', size: 9.6, x: r.back ? 9 : 91, y: 111, z: 4, label: 'The engine shed. Tap to swap the train.',
            tap: function (s) { if (won) return; train = (train + 1) % TRAINS.length; loco.set({ html: engine(TRAINS[train]), w: 11, h: 11 }).pop(); s.pop(); sound('pop'); } });
          var bar = stage.block({ x: X(home), y: LY - 16, w: 1, h: 1.8, color: '#3f93d2', round: 1, z: 6 }); bar.set({ w: 0 });
          var note = stage.sprite({ html: '', w: 28, h: 6, x: 50, y: LY - 20.4, z: 22 }); note.el.style.pointerEvents = 'none';
          var tell = function (t, x) { note.set({ html: t ? '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#fff;border:.4cqw solid #3f93d2;border-radius:99px;color:' + INK + ';font:600 3.4cqw/1 Fredoka,sans-serif;white-space:nowrap">' + t + '</div>' : '', w: 28, h: 6 }); if (t) note.moveTo(Math.min(84, Math.max(16, x)), LY - 20.4); };
          var last = home;
          var stretch = function (numbered) { var at = loco.value, a = Math.min(at, home), b = Math.max(at, home), far = Math.abs(at - home) * r.step; if (!far) { bar.set({ w: 0 }); tell(''); return far; } bar.set({ x: X(a), w: X(b) - X(a) }); tell(numbered ? amt(far) : '', (X(a) + X(b)) / 2); return far; };
          stage.on('change', function () { if (won || loco.value === last) return; last = loco.value; loco.data.moved = true; wave += 1; bar.set({ w: 0 }); tell(''); if (teach) stretch(teach === 2); feel('👀'); ask.set(askText); sound('tick'); });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🎫' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Train ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🎫' }).pop(); };
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), mins = stretch(true);
            mark(false); feel('🤔'); loco.shake(); sound('no');
            // the miss measures the child's own stretch of line. The board still shows the trip to compare with.
            if (mins > 0) sign.pop();
            ask.set(mins === 0 ? 'The train has not moved yet.' : solo ? 'Hmm. Check the board.' : 'Your train went ' + amt(mins) + '. Check the board.');
            sk.after(3600, function () { if (mine !== wave || won) return; if (teach) stretch(teach === 2); else { bar.set({ w: 0 }); tell(''); } ask.set(askText); });
          };
          onGo = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉'); bar.set({ w: 0 }); tell('');
            sign.set({ html: board(answerText), w: 94, h: 27 }).pop(); sound('toot');
            ask.set(index === total - 1 ? 'Every train ran on time today!' : (r.num ? (r.back ? 'It started at ' : 'It stops at ') : (r.back ? 'It leaves at ' : 'It pulls in at ')) + answerText + ', right on time!');
            // the wow moment: the riders hop on, the whistle blows and the train rolls away down the line
            riders.forEach(function (p, i) { sk.after(120 * i, function () { p.float(false); p.moveTo(X(loco.value), LY - 7); }); sk.after(520 + 120 * i, function () { p.hide(); }); });
            stage.burst(X(loco.value), LY - 14, ['💨', '🎵']);
            sk.after(1050, function () { if (!demo) { loco.moveTo(r.back ? -14 : 114, LY - 7.4); sk.after(650, function () { loco.hide(); loco.moveTo(50, LY - 7.4, { jump: true }); }); } stage.burst(X(loco.value), LY - 6, ['💨', '✨']); });
            if (index === total - 1) sk.after(2000, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              ask.set('Every train ran on time! ' + first + ' of ' + total + ' right the first time.'); stage.burst(50, 30, ['🎉', '⭐', '🚂']); sk.confetti(); sound('yes');
            });
          };
        },
        check: function (stage) { return made(stage) === spot(r.trip); },
        solution: function () { return hops.map(function (k) { return { slide: 'train', value: spot(k * r.step) }; }); },
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === spot(r.trap); }, say: str(o.why || 'That is ' + amt(r.trap) + '. Count the spaces, not the marks. Each space is ' + amt(r.step) + '.'), steps: function () { return [{ slide: 'train', value: spot(r.trap) }]; } }],
        onWin: function () { if (onGo) onGo(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var t = stage.get('train'); return !!(t && t.data.moved); }
      };
    }
    // a sister round for the opening example and for "Let's do one together": the same kind of problem with other numbers, full help, and nothing in it is counted
    var used = [], sort = function (x) { var r = read(x, 'a lesson'), d = r.back ? -1 : 1, k, over = 0; for (k = 1; k * r.step < r.trip; k++) if (Math.abs((r.given + d * k * r.step) % r.mark) < 1e-9) over = 1; return d + '|' + over; }, sister = function (i, easy) {
      var me = used[i], list = rounds.slice(0, last), back = list.slice(0, i).reverse(), on = list.slice(i + 1), pool = easy ? on.concat(back) : back.concat((rounds[last].alt || []).filter(function (x) { return x !== me; }), on);
      var best = pool.filter(function (x) { return sort(x) === sort(me); })[0], D = build(Object.assign({}, best || me, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = !best; return D;
    };
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🚉', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('dispatcher', dispatcher);
})();
