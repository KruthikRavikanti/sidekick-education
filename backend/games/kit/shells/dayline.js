/* Sidekick game shell: dayline. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, sound = K.sound;

  /* ------------------------------------------------------------------ dayline
     Plan a kid's day. The day is ONE timeline that wraps onto two lines of round hour buttons, with a 12 at the
     start of each line tagged "midnight" and "noon": the AM row runs 12, 1, 2 ... 11 from midnight
     up to noon, and the PM row runs 12, 1, 2 ... 11 from noon up to midnight. So each clock time is plainly there
     twice, once on each row. The child taps one hour button. There is only ever ONE choice lit, so tapping a
     different button, on either row, simply moves it: a miss is always easy to fix. The sky and the kid's day
     follow the choice: asleep under the stars, the alarm, breakfast, school, lunch, play, dinner, bath, story,
     asleep again. Seeing what the kid is doing at that hour is the clue. Noon (the 12 on the PM row) and
     midnight (the 12 on the AM row) can be asked too.
     A miss shows the child's own time of day in the sky. It does not say which row is right.
     Tapping the kid swaps who the day belongs to. That is the child's own choice.

     Round keys: what (a short name: 'Breakfast'), icon (an emoji), at ('7:00 AM', on the hour; '12:00 PM' is noon),
                 tell: false leaves AM or PM out of the question so the child has to decide it (the default after round 1),
                 trap ('7:00 PM': default the same clock time in the other half), ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  function dayline(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('dayline', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], done = [], KIDS = ['🧒', '👧', '👦', '🧑'], kid = 0;
    var hourOf = function (t) { var m = /^(\d{1,2}):00 (AM|PM)$/.exec(str(t).trim()); if (!m || +m[1] < 1 || +m[1] > 12) return null; return (+m[1] % 12) + (m[2] === 'PM' ? 12 : 0); };
    var clock = function (h) { return ((h % 12) || 12) + ':00'; }, half = function (h) { return (h % 24) < 12 ? 'AM' : 'PM'; };
    var part = function (h) { h = h % 24; return h === 0 ? 'the middle of the night' : h < 5 ? 'in the night' : h < 12 ? 'in the morning' : h === 12 ? 'the middle of the day' : h < 17 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night'; };
    var sky = function (h) {
      h = h % 24;
      return h < 5 || h >= 21 ? 'linear-gradient(#141b3f, #2a3470)' : h < 6 ? 'linear-gradient(#3a3f7d, #c97b8f)' : h < 8 ? 'linear-gradient(#ffb48a, #ffe3b0)' : h < 16 ? 'linear-gradient(#8fd0ff, #d9f1ff)'
        : h < 18 ? 'linear-gradient(#86bff2, #ffe1a8)' : h < 20 ? 'linear-gradient(#f2876b, #ffc978)' : 'linear-gradient(#4a3f86, #c9708a)';
    };
    // what an ordinary school day looks like, hour by hour. This is the clue the child reads.
    var DAY = ['💤', '💤', '💤', '💤', '💤', '💤', '⏰', '🥣', '🚌', '📚', '✏️', '📚', '🥪', '🎨', '📚', '🎒', '🛝', '🎮', '🍽️', '🛁', '📖', '💤', '💤', '💤'];
    // where an hour sits: [row, button]. Midnight is the first button of the AM row, noon the first of the PM row.
    var place = function (h) { h = h % 24; return h < 12 ? ['am', h] : ['pm', h - 12]; };

    function read(o, name) {
      var h = hourOf(o.at), trap = o.trap == null ? (h == null ? null : (h + 12) % 24) : hourOf(o.trap);
      if (h == null) fail('dayline', name + ' needs `at` on the hour, like "7:00 AM"');
      if (trap == null || trap === h) fail('dayline', name + ' needs a `trap` time that is not the answer');
      if (!str(o.what) || !str(o.icon)) fail('dayline', name + ' needs `what` and `icon`');
      return { h: h, trap: trap };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Nothing in it is counted, and nothing goes on the plan
      var r = read(o, name), what = str(o.what), tell = o.tell == null ? index === 0 && !solo : o.tell !== false;
      var askText = str(o.ask || (tell ? what + ' is at ' + clock(r.h) + ' ' + half(r.h) + '. Find that row, then tap the time.' : what + ' is at ' + clock(r.h) + '. AM or PM? Tap it on the right row.'));
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('dayline', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onDone = null, onMissed = null;
      var made = function (stage) { var p = stage.get('plan'); return p ? p.data.h : null; };
      var lesson = what + ' is ' + part(r.h) + '.';
      var PIN = function (c) { return '<svg viewBox="0 0 12 13"><path d="M6 12.6 1.6 6.9A5.3 5.3 0 1 1 10.4 6.9Z" fill="' + c + '" stroke="#054a29" stroke-width=".7" stroke-linejoin="round"/><circle cx="6" cy="4.9" r="1.9" fill="#fff"/></svg>'; };
      var steps = function (h) { var p = place(h); return [{ tap: p[0] + p[1] }]; };
      // the lesson: the hand looks at that time on the other row first, sees what the kid is doing, and then taps the right one
      var off = (r.h + 12) % 24, says = function (h) { return 'That is ' + clock(h) + ' ' + half(h) + ', ' + part(h) + '.'; }, thing = what.replace(/^The /, ''), low = thing.charAt(0).toLowerCase() + thing.slice(1);
      return {
        demo: !!demo, askNow: function () { return what + ' is at ' + clock(r.h) + (tell ? ' ' + half(r.h) + '.' : '. AM or PM?'); },
        how: ['The top row is AM. The row below is PM. Tap an hour.', { at: 1, say: 'Look at the sky and the kid. Not right? Tap another one.' }],
        lines: [clock(r.h) + ' comes twice a day. Look at the ' + half(off) + ' one first.', { at: 1, say: says(off) + ' No ' + low + ' then!' }, { at: 2, say: says(r.h) + ' ' + thing.charAt(0).toUpperCase() + thing.slice(1) + ' time!' }],
        id: 'plan' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'That is the time!', scene: 'paper', height: 126,
        say: o.say || (solo ? 'Last one, all by yourself. Which row, and what time?'
          : index === 0 ? 'A day has two rows. AM is midnight to noon. PM is noon to midnight. Tap any hour and watch the day change.'
          : 'You decide: AM or PM? Tap an hour and watch what the kid is doing. Tap another one to change it.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'Yes! ' + what + ' is at ' + clock(r.h) + ' ' + half(r.h) + ', ' + part(r.h) + '.'),
        setup: function (stage, sk) {
          var won = false, wave = 0, k, TX = 8, TW = 84, AY = 81, PY = 107, X = function (v) { return TX + (v / 11) * TW; };
          if (index === 0 && !demo) done.length = 0;   // a fresh day when the game starts over
          stage.block({ x: 0, y: 0, w: 100, h: 126, color: '#fff7e8', round: 0, z: 1 });
          // the sky over the kid's street. It follows the pin through the day.
          var air = stage.block({ x: 3, y: 8, w: 94, h: 42, color: sky(0), border: 'border', round: 4, z: 2 });
          var stars = [[14, 15], [30, 22], [47, 13], [66, 20], [84, 14], [76, 29], [22, 31]].map(function (p) { return stage.sprite({ emoji: '✨', size: 3.2, x: p[0], y: p[1], z: 3 }); });
          var orb = stage.sprite({ emoji: '🌙', size: 9, x: 50, y: 18, z: 3, label: 'The sky' });
          stage.block({ x: 3.4, y: 43, w: 93.2, h: 6.6, color: '#8fc27a', round: 3, z: 3 });
          stage.sprite({ emoji: '🏠', size: 11, x: 20, y: 39.5, z: 4 }); stage.sprite({ emoji: '🌳', size: 8.4, x: 84, y: 40, z: 4 });
          var who = stage.sprite({ id: 'kid', emoji: KIDS[kid], size: 9.8, x: 47, y: 41, z: 5, label: 'The kid. Tap to swap.', tap: function (s) { if (won) return; kid = (kid + 1) % KIDS.length; s.set({ emoji: KIDS[kid] }).pop(); sound('pop'); } });
          var doing = stage.sprite({ emoji: '💤', size: 7, x: 56.5, y: 34.5, z: 6, label: 'What the kid is doing' });
          var pill = function (t) { return '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#fff;border:.45cqw solid #054a29;border-radius:99px;color:#054a29;font:600 3.9cqw/1 Fredoka,sans-serif;white-space:nowrap">' + t + '</div>'; };
          var readout = stage.sprite({ html: pill('Tap an hour'), w: 30, h: 7.2, x: 50, y: 12.6, z: 7, label: 'The time' }); readout.el.style.pointerEvents = 'none';
          var plan = stage.sprite({ id: 'plan', html: '', w: 1, h: 1, x: 2, y: 2, z: 1, data: { h: null } }); plan.el.style.pointerEvents = 'none';
          var look = function (h, full) {
            var d = h % 24, sun = d >= 6 && d <= 18, t = sun ? (d - 6) / 12 : ((d + 6) % 24) / 12;
            air.set({ color: sky(d) }); orb.set({ emoji: sun ? '☀️' : '🌙' }); orb.moveTo(12 + t * 76, 36 - Math.sin(t * Math.PI) * 16);
            stars.forEach(function (s) { if (d < 6 || d >= 20) s.show(); else s.hide(); });
            doing.set({ emoji: DAY[d] }).pop();
            readout.set({ html: pill(clock(h) + ' ' + half(h) + (full ? ', ' + part(h) : '')), w: full ? 62 : 30, h: 7.2 });
          };
          stage.block({ x: 3, y: 52.5, w: 94, h: 15, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          stage.sprite({ emoji: str(o.icon), size: 8.6, x: 11, y: 60, z: 6, float: true, label: what });
          var ask = stage.label({ id: 'ask', text: askText, x: 57.5, y: 60, w: 74, size: 3.6, z: 5 });
          // one whole day in its two rows of hour buttons
          stage.block({ x: 3, y: 70, w: 94, h: 25.4, color: '#fff0b8', border: '#e6c95a', round: 3, z: 2 });
          stage.block({ x: 3, y: 96.2, w: 94, h: 25.4, color: '#d8e6ff', border: '#9db8e8', round: 3, z: 2 });
          // it is ONE timeline that wraps: midnight at the start of the top line, noon at the start of the bottom line
          stage.label({ text: 'AM: the first half of the day. It carries on below.', x: 50, y: 91.4, w: 90, size: 2.9, z: 3 });
          stage.label({ text: 'PM: the second half of the day, up to midnight.', x: 50, y: 117.4, w: 90, size: 2.9, z: 3 });
          stage.label({ text: '🌙 midnight', x: 14.5, y: 74.2, size: 2.7, card: true, z: 4 });
          stage.label({ text: '☀️ noon', x: 12.5, y: 100.4, size: 2.7, card: true, z: 4 });
          stage.block({ x: TX, y: AY - 0.5, w: TW, h: 1, color: '#e6c95a', round: 0.5, z: 3 });
          stage.block({ x: TX, y: PY - 0.5, w: TW, h: 1, color: '#9db8e8', round: 0.5, z: 3 });
          for (k = 0; k < total; k++) if (done[k]) stage.sprite({ emoji: done[k][0], size: 3.4, x: X(place(done[k][1])[1]), y: (place(done[k][1])[0] === 'am' ? AY : PY) + 6.2, z: 4 });
          // twenty-four round buttons. Only one is ever lit, and tapping another one moves the choice.
          var dots = {}, lit = null;
          var dot = function (n, on, fill) {
            return '<div style="width:7.4cqw;height:100%;margin:0 auto;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer"><div style="width:' + (on ? 7.5 : 6.9) + 'cqw;height:' + (on ? 7.5 : 6.9) + 'cqw;border-radius:50%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:' + (on ? fill : '#fff') + ';border:.5cqw solid ' + (on ? '#054a29' : fill) + ';color:' + (on ? '#fff' : '#054a29') + ';font:600 ' + (on ? 3.7 : 3.3) + 'cqw/1 Fredoka,sans-serif;box-shadow:0 .5cqw 0 rgba(5,74,41,.25)">' + n + '</div></div>';
          };
          var choose = function (key) {
            if (won) return;
            var old = lit; lit = key;
            if (old && dots[old]) dots[old].sp.set({ html: dot(dots[old].n, false, dots[old].fill), w: 9.4, h: 11 });
            dots[key].sp.set({ html: dot(dots[key].n, true, dots[key].fill), w: 9.4, h: 11 }).pop();
            plan.data.h = dots[key].h; wave += 1; look(plan.data.h, false); ask.set(askText); sound('tick');
          };
          [['am', AY, '#d99a00', 0], ['pm', PY, '#3f6fd0', 12]].forEach(function (row) {
            for (var v = 0; v < 12; v++) (function (v) {
              var key = row[0] + v, n = v || 12;
              var sp = stage.sprite({ id: key, html: dot(n, false, row[2]), w: 9.4, h: 11, x: X(v), y: row[1], z: 9, label: n + ':00 ' + row[0].toUpperCase(), tap: function () { choose(key); } });
              sp.el.style.pointerEvents = 'none';   // the button inside takes the tap, so neighbors never overlap
              dots[key] = { sp: sp, n: n, fill: row[2], h: row[3] + v };
            })(v);
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🗓️' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Plan ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🗓️' }).pop(); };
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), h = plan.data.h;
            mark(false); who.shake(); sound('no');
            // the miss shows the child's own time of day, big. It does not say which row is right.
            look(h, true);
            ask.set(solo ? 'Hmm. Look at the sky and what the kid is doing.' : 'Here it is ' + part(h).replace(/^in |^at /, '') + '. Is this when ' + what.charAt(0).toLowerCase() + what.slice(1) + ' happens?');
            sk.after(4000, function () { if (mine !== wave || won) return; look(plan.data.h, false); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); if (!demo) done[index] = [str(o.icon), r.h];
            look(r.h, true); readout.pop(); sound('yes');
            ask.set(index === total - 1 ? 'The whole day is planned!' : clock(r.h) + ' ' + half(r.h) + '. It is on the plan!');
            // the wow moment: the kid gets on with it, and a sticker lands on that hour of the day
            doing.set({ emoji: str(o.icon), size: 8.6 }).pop(); who.pop(); stage.burst(52, 35, ['✨', '⭐']);
            var p = place(r.h), py = (p[0] === 'am' ? AY : PY) + 6.2;
            sk.after(700, function () { stage.sprite({ emoji: str(o.icon), size: 3.4, x: X(p[1]), y: py, z: 4 }).pop(); stage.burst(X(p[1]), py - 2, ['✨']); });
            if (index === total - 1) sk.after(1700, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              ask.set('What a day! ' + first + ' of ' + total + ' right the first time.'); stage.burst(50, 26, ['🎉', '⭐', '☀️', '🌙']); sk.confetti();
            });
          };
        },
        check: function (stage) { return made(stage) === r.h; },
        solution: function () { return demo ? steps(off).concat(steps(r.h)) : steps(r.h); },
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === r.trap; }, say: str(o.why || 'That is ' + clock(r.trap) + ' ' + half(r.trap) + ', ' + part(r.trap) + '. ' + lesson), steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var p = stage.get('plan'); return !!(p && p.data.h != null); }
      };
    }
    var used = [], last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister plan for a lesson: another thing in the same part of the day (noon and the hours after midnight are the tricky ones)
    var demo = function (i) {
      var h = read(used[i], 'a lesson').h, o = h === 12 ? { what: 'The picnic', icon: '🧺', at: '12:00 PM' } : h < 5 ? { what: 'The sleepy dream', icon: '💤', at: '3:00 AM' } : h < 12 ? { what: 'The math lesson', icon: '✏️', at: '9:00 AM' } : h < 18 ? { what: 'The bath', icon: '🛁', at: '7:00 PM' } : { what: 'The snack', icon: '🍎', at: '3:00 PM' };
      if (read(o, 'a lesson').h === h) o.at = h < 5 ? '1:00 AM' : h < 12 ? '10:00 AM' : h === 12 ? o.at : h < 18 ? '8:00 PM' : '2:00 PM';
      o.tell = i === 0 && used[i].tell !== false; o.hints = ['Look at the sky.']; return build(o, Math.min(i, last - 1), false, 'a lesson', true);
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🌗', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('dayline', dayline);
})();
