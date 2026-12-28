/* Sidekick game shell: clocktower. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, sound = K.sound, fail = K.fail, str = K.str, tile = K.tile, clock = K.clock, hm = K.hm, toMin = K.toMin;

  /* ------------------------------------------------------------------ clocktower
     The town clock has stopped and every shop is asleep. A townsperson calls out a time and the child sets the
     big clock by hand: choose the short hand or the long hand, then tap the number on the face it should point
     to. When the clock is right the bell rings and one more shop wakes up. After the last one the whole street
     is open. Nothing on screen writes the clock's time in digits, so the child has to read the hands.
     Tapping the paint repaints the clock. That is the child's own choice. Tapping the bell just rings it.
     Setting takes one tap per hand: the short hand is up first, and after it is placed the long hand is up.

     Teaching is built in. A round with `teach` (the default for the first two rounds) shows a ring of minute
     numbers around the face and counts along out loud as the child moves a hand: "Count by fives: 5, 10."
     A round with `read: true` turns it around: the clock already shows the time and the child picks which
     time it says. A guided miss always brings the minute ring back.

     Round keys: time 'h:mm' (the time to set), trap 'h:mm' (the known slip), start 'h:mm' (default '12:00'),
                 fine: true adds one-minute nudges for times that are not on a five.
                 read: true (read the clock and pick the time; `options` are the times offered, never the last round),
                 teach: true or false. ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6).
     The last round is the solo time and may be { alt: [...] }. */
  function clocktower(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('clocktower', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], RIMS = ['#054a29', '#aa6da3', '#3f93d2', '#f79256'], rim = 0;
    var folk = ['🧑‍🍳', '🧑‍🌾', '🧑‍🎨', '🧑‍🔧', '🧑‍🏫', '🧑‍🚀'], shops = ['🥐', '🌻', '🎨', '🔧', '📚', '🍦'];

    function shape(o, name) {
      var t = toMin(o.time), tr = toMin(o.trap), st = o.read ? -1 : toMin(o.start == null ? '12:00' : o.start);
      if (o.read && Array.isArray(o.options) && (o.options.indexOf(o.time) < 0 || o.options.indexOf(o.trap) < 0 || o.options.length < 3 || o.options.length > 4)) fail('clocktower', name + ' needs 3 or 4 `options` that include `time` and `trap`');
      if (t == null || tr == null || st == null || t === tr || t === st || tr === st) fail('clocktower', name + ' needs `time`, `trap` and `start` as three different times like "3:10"');
      if (!o.fine && (t % 5 || (!o.read && tr % 5))) fail('clocktower', name + ' has a time that is not on a five: add `fine: true`');
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      if (!demo) used[index] = o;
      shape(o, name);
      var read = !!o.read, teach = !solo && (o.teach == null ? index < 2 : !!o.teach);
      if (read && solo) fail('clocktower', 'the last round cannot be a `read` round');
      var ans = toMin(o.time), trap = toMin(o.trap), start = read ? ans : toMin(o.start == null ? '12:00' : o.start), shopName = ['bakery', 'flower shop', 'art shop', 'repair shop', 'book shop', 'ice cream shop'][index % 6], askText = str(o.ask || (read ? 'My ' + shopName + ' opens at the time on the clock. What time is that?' : 'The ' + shopName + ' opens at ' + o.time + '. Set the town clock!'));
      var third = hm(ans + 60) === o.trap ? hm(ans + 120) : hm(ans + 60), opts = read ? S.shuffle((Array.isArray(o.options) ? o.options : [o.time, o.trap, third]).slice()) : [];
      var fives = function (m) { var out = [], i; for (i = 5; i <= m; i += 5) out.push(i); return out.join(', '); };
      var onLong = function (m) { return m < 5 ? 'The long hand on the 12 means 0 minutes.' : 'Count by fives: ' + fives(m - m % 5) + '. The long hand shows ' + (m - m % 5) + ' minutes.'; };
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('clocktower', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onRing = null, onMissed = null, again = false, hr = Math.floor(ans / 60) || 12, mn = ans % 60, on = Math.floor(mn / 5) || 12;
      var made = function (stage) { var c = stage.get('face'); return c ? (read ? c.data.pick : c.data.mins) : null; };
      var path = function (t) {
        if (read) return (demo ? [{ wait: 200, say: 'The short hand is the hour. It is just past ' + hr + '.' }, { wait: 200, say: 'The long hand is on the ' + on + '. By fives: ' + fives(mn) + '.' }] : []).concat([Object.assign({ tap: 'opt' + opts.indexOf(hm(t)) }, demo ? { say: 'So it is ' + o.time + '.' } : {})]);
        var h = Math.floor(t / 60) || 12, m = t % 60, steps = [{ tap: 'short' }, { tap: 'n' + h }, { tap: 'long' }, { tap: 'n' + (Math.floor(m / 5) || 12) }];
        if (m % 5) steps.push({ tap: 'plus', times: m % 5 });
        return steps;
      };
      return {
        askNow: function () { return askText; }, comeBack: function () { again = true; this.back = true; },
        how: ['Red key: the short hand. Blue key: the long hand.', { at: 1, say: 'Tap the number where the hand should point.' }],
        lines: ['The short hand is the hour. It goes to the ' + hr + '.', { at: 2, say: mn < 5 ? 'The long hand is the minutes. 0 is at the top.' : 'The long hand is the minutes. Each number is 5.' }, { at: 3, say: mn < 5 ? 'So it points at the 12.' : mn < 10 ? 'One step is 5 minutes. That is the 1.' : 'Count: ' + fives(mn - mn % 5) + '. That is the ' + on + '.' }].concat(mn >= 30 ? [{ at: 99, say: 'See? The short hand is on its way to the ' + (hr % 12 + 1) + '.' }] : []),
        id: 'time' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Ring the bell!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last one, all by yourself. Set the clock, then ring the bell.'
          : read ? 'Look at the clock. The short hand shows the hour. The long hand shows the minutes. Tap the time it says, then ring the bell.'
          : teach ? 'Now you set it. Tap the number for the short hand, then the number for the long hand. The blue numbers count by fives.'
          : index === 0 ? 'Tap the number for the short hand, then the number for the long hand. When the clock is right, ring the bell.'
          : 'Another shop is waiting. Set the clock, then ring the bell.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || ('Ding dong! It is ' + o.time + '.' + (ans % 60 >= 30 && !read ? ' The short hand is nearly at the next number, because the hour is nearly over.' : ''))),
        setup: function (stage, sk) {
          var hour = Math.floor(start / 60), minute = start % 60, hand = 'short', won = false, wave = 0, k, CX = 50, CY = 77, R = 25;
          var mins = function () { return hour * 60 + minute; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#bfe6ff 0%, #e6f6ff 23%, #cdbfae 23%, #c2b29f 27%, #f6ecd9 27%)', round: 0, z: 1 });
          // the street: one sleepy shop for every round, and the ones already woken
          var sx = function (i) { return 14 + i * (72 / Math.max(1, total - 1)); }, zz = [];
          for (k = 0; k < total; k++) {
            stage.sprite({ emoji: '🏠', size: 9, x: sx(k), y: 17.5, z: 2 });
            zz.push(k < index ? stage.sprite({ emoji: shops[k % shops.length], size: 4.6, x: sx(k) + 4, y: 12, z: 3, float: true }) : stage.sprite({ emoji: '💤', size: 4.4, x: sx(k) + 4, y: 11.6, z: 3, float: true }));
          }
          var bell = stage.sprite({ id: 'bell', emoji: '🔔', size: 8.4, x: CX, y: 46.5, z: 8, label: 'The bell. Tap to hear it.', tap: function (s) { s.turn(16); sk.after(160, function () { s.turn(-16); }); sk.after(320, function () { s.turn(0); }); stage.burst(CX, 44, ['🎵']); sound('ding'); } });
          stage.sprite({ id: 'paint', emoji: '🎨', size: 9.6, x: 89, y: 49.5, z: 8, label: 'Paint. Tap to repaint the clock.', tap: function (s) { rim = (rim + 1) % RIMS.length; s.spin(); draw(); sound('pop'); } });
          stage.sprite({ html: '<svg viewBox="0 0 40 70"><path d="M4 70V16L20 2l16 14v54Z" fill="#e9dcc4" stroke="#b9a586" stroke-width="1"/></svg>', w: 62, h: 76, x: CX, y: 84, z: 2 });
          stage.block({ x: 3, y: 28.5, w: 94, h: 13.5, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          var caller = stage.sprite({ emoji: folk[index % folk.length], size: 8, x: 11, y: 35.2, z: 6, float: true, label: 'A townsperson' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17, y: 30.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 57, y: 35.2, w: 74, size: 4.2, z: 5 });
          var face = stage.sprite({ id: 'face', html: clock(start, R, RIMS[rim]), w: 2 * R + 2, h: 2 * R + 2, x: CX, y: CY, z: 5, label: 'The town clock', data: { mins: start, moved: false, pick: null } });
          // the teaching ring: what each number means for the long hand. Shown in teaching rounds and after a guided miss.
          var ringSvg = '', q; for (q = 1; q <= 11; q++) ringSvg += '<text x="' + (Math.sin(q * Math.PI / 6) * 30).toFixed(2) + '" y="' + (-Math.cos(q * Math.PI / 6) * 30 + 1.4).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="3.7" fill="#3f93d2">' + (q * 5) + '</text>';
          var ring = stage.sprite({ html: '<svg viewBox="-34 -34 68 68">' + ringSvg + '</svg>', w: 68, h: 68, x: CX, y: CY, z: 4, label: 'Minutes for the long hand' });
          ring.el.style.pointerEvents = 'none'; if (!teach && !(again && !solo)) ring.hide();
          var draw = function () { face.set({ html: clock(mins(), R, RIMS[rim]), w: 2 * R + 2, h: 2 * R + 2 }); };
          var set = function () { face.data.mins = mins(); face.data.moved = true; draw(); face.pop(); wave += 1; feel('👀'); sound('tick'); ask.set(!teach ? askText : hand === 'short' ? 'The short hand shows the hour: ' + (hour || 12) + '.' : onLong(minute)); if (teach) sk.after(2600, (function (mine) { return function () { if (mine === wave && !won) ask.set(askText); }; })(wave)); };
          // twelve spots to tap, one over each number on the face
          for (k = 1; k <= 12; k++) (function (n) {
            var a = n * 30 * Math.PI / 180;
            var sp = stage.sprite({ id: 'n' + n, html: '<div style="width:100%;height:100%;border-radius:50%;cursor:pointer;pointer-events:auto;box-sizing:border-box;' + (read ? '' : 'border:.35cqw dashed rgba(5,74,41,.3)') + '"></div>', w: 9.4, h: 9.4, x: CX + Math.sin(a) * R * 0.74, y: CY - Math.cos(a) * R * 0.74, z: 9, label: 'The ' + n + ' on the clock',
              tap: function () { if (won || read) return; var was = hand; if (hand === 'short') hour = n % 12; else minute = (n % 12) * 5; set(); if (was === 'short') { hand = 'long'; paint(); } } });
            sp.el.style.pointerEvents = 'none';   // the round spot takes the tap, not the square box around it
          })(k);
          var picks = {}, names = teach ? { short: 'Short: hour', long: 'Long: minutes' } : { short: 'Short hand', long: 'Long hand' };
          var paint = function () { ['short', 'long'].forEach(function (h) { picks[h].set({ html: tile(names[h], hand === h, 3.4), w: 31, h: 10.6 }); }); };
          if (!read) ['short', 'long'].forEach(function (h, i) { picks[h] = stage.sprite({ id: h, html: '', w: 31, h: 10.6, x: 19.5 + i * 61, y: 115.8, z: 9, label: 'Move the ' + h + ' hand', tap: function () { hand = h; paint(); } }); });
          // a read round offers times to pick from instead of hands to move
          var chips = [], chosen = function () { chips.forEach(function (c, i) { c.set({ html: tile(opts[i], face.data.pick === toMin(opts[i]), 4.2), w: Math.min(27, 88 / opts.length), h: 10.6 }); }); };
          if (read) { opts.forEach(function (t, i) { chips.push(stage.sprite({ id: 'opt' + i, html: '', w: Math.min(27, 88 / opts.length), h: 10.6, x: 50 + (i - (opts.length - 1) / 2) * (92 / opts.length), y: 115.8, z: 9, label: 'It says ' + t, tap: function () { if (won) return; face.data.pick = toMin(t); face.data.moved = true; wave += 1; feel('👀'); ask.set(askText); chosen(); } })); }); chosen(); }
          if (!read) stage.sprite({ html: '<svg viewBox="0 0 10 4"><line x1="1" x2="9" y1="2" y2="2" stroke="#d6453c" stroke-width="1.6" stroke-linecap="round"/></svg>', w: 8, h: 3, x: 20, y: 108.4, z: 9 });
          if (!read) stage.sprite({ html: '<svg viewBox="0 0 16 4"><line x1="1" x2="15" y1="2" y2="2" stroke="#3f93d2" stroke-width="1.2" stroke-linecap="round"/></svg>', w: 13, h: 3, x: 80, y: 108.4, z: 9 });
          if (!read) paint();
          if (o.fine && !read) [['minus', '−1', -1, 44], ['plus', '+1', 1, 56]].forEach(function (b) {
            stage.sprite({ id: b[0], html: tile(b[1], false, 3.6), w: 10.4, h: 10.6, x: b[3], y: 115.8, z: 9, label: 'Long hand ' + b[1] + ' minute', tap: function () { if (won) return; var t = (mins() + b[2] + 720) % 720; hour = Math.floor(t / 60); minute = t % 60; set(); } });
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '⏰' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Shop ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '⏰' }).pop(); };
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1);
            mark(false); feel('🤔'); face.shake(); bell.shake(); sound('no');
            if (!read && hand !== 'short') { hand = 'short'; paint(); }   // after a miss the short hand is up again, so fixing starts from the hour
            // the miss is read off the child's own clock: the townsperson says what it shows
            if (!solo) ring.show();
            ask.set(solo ? 'Hmm. That is not ' + o.time + ' yet.' : read ? 'Not ' + hm(face.data.pick) + '. ' + onLong(ans % 60) : 'Your clock says ' + hm(mins()) + '. I need ' + o.time + '.');
            sk.after(2800, function () { if (mine !== wave || won) return; ask.set(askText); });
          };
          onRing = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉'); sound('ding'); sk.after(450, function () { sound('ding'); });
            ask.set(index === total - 1 ? 'Right on time! The whole street is open.' : 'Right on time! The ' + shopName + ' is open.');
            // the wow moment: the bell swings, the shop wakes up and its keeper steps out
            [0, 1, 2].forEach(function (i) { sk.after(220 * i, function () { bell.turn(i % 2 ? -18 : 18); stage.burst(CX + (i % 2 ? -9 : 9), 45, ['🎵', '✨']); }); });
            sk.after(700, function () { bell.turn(0); zz[index].set({ emoji: shops[index % shops.length] }).pop(); stage.burst(sx(index), 16, ['⭐', '✨']); caller.float(false); caller.moveTo(sx(index) - 4, 21); });
            face.pop();
            if (index === total - 1) sk.after(1800, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              zz.forEach(function (z, i) { sk.after(100 * i, function () { z.pop(); }); });
              ask.set('The town is awake! ' + first + ' of ' + total + ' right the first time.'); stage.burst(50, 16, ['🎉', '⭐', '🎵']); sk.confetti();
            });
          };
        },
        check: function (stage) { return made(stage) === ans; },
        solution: function () { return path(ans); },
        mistakes: [{ tag: tag, when: function (stage) { return made(stage) === trap; }, say: str(o.why || 'That clock says ' + o.trap + '. Count by fives for the long hand.'), steps: function () { return path(trap); } }],
        onWin: function () { if (onRing) onRing(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var c = stage.get('face'); return !!(c && c.data.moved && (!read || c.data.pick != null)); }
      };
    }
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1)); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // reading the clock again, at a time from another round
    var other = function (mine, pool) {
      var o = pool.filter(function (q) { var m = toMin(q.time) % 60; return !q.read && !q.fine && m >= 10 && m <= 30 && q.time.split(':')[0] * 5 !== m; })[0]; if (!o) return null;
      var h = o.time.split(':')[0], m = toMin(o.time) % 60, t1 = h + ':0' + m / 5, t2 = hm((m / 5) % 12 * 60 + h * 5 % 60); return { read: true, time: o.time, trap: t1, options: [o.time, t1, t2], win: 'Short hand past the ' + h + ', long hand on the ' + m / 5 + '. It is ' + o.time + '!' };
    };
    // a sister round for the lesson: the same kind of question, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = rounds.slice(i + 1, last).concat(pool);
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = (mine.read ? other(mine, pool) : by(function (o) { return !!o.read; })) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🕰️', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('clocktower', clocktower);
})();
