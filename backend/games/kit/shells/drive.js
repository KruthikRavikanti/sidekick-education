/* Sidekick game shell: drive. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, chip = K.chip;

  /* ------------------------------------------------------------------ drive
     City driver. The whole screen is a town laid out on a coordinate grid. A passenger names a corner by its
     coordinates and the child drives there one block at a time with the arrow pad, then drops them off.
     There are no answer choices and no numbers on the car: the child has to read the grid.
     Tapping the car swaps it for another one. That is the child's own choice and changes nothing else.

     Round keys: goal [x, y], start [x, y] (default [0, 0]), size (corners along each side, 4 to 7, default 6),
                 trap [x, y] (default: the goal with x and y swapped), ask, why, win, say, hint or hints, tag.
     Teaching fades. `teach: 2` (the default for round 1) shows a sign that reads the car's corner as it drives:
     "3 across, 1 up: (3, 1)". `teach: 1` (round 2) shows only the pair. After that there is no sign.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6).
     The last round is the solo trip and may be { alt: [...] }. */
  function drive(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('drive', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], CARS = ['🚕', '🚗', '🚙', '🛻', '🏎️'], car = 0, INK = '#054a29';
    var riders = ['🐰', '🐻', '🦊', '🐼', '🐸', '🦉'], homes = ['🏠', '🏫', '🏪', '🏥', '🏡', '⛲'];

    function shape(o, name, solo) {
      var n = o.size == null ? 6 : o.size, ok = function (p) { return Array.isArray(p) && p.length === 2 && p.every(function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v < n; }); };
      if (typeof n !== 'number' || n % 1 || n < 4 || n > 7) fail('drive', name + ' needs a `size` from 4 to 7');
      var start = o.start || [0, 0], trap = o.trap || (ok(o.goal) ? [o.goal[1], o.goal[0]] : null);
      if (!ok(o.goal) || !ok(start) || !ok(trap)) fail('drive', name + ' needs a `goal`, `start` and `trap` that are corners on the grid');
      if (trap[0] === o.goal[0] && trap[1] === o.goal[1]) fail('drive', name + ' has a trap equal to the goal: pick a goal whose two numbers differ, or give a `trap`');
      var far = Math.abs(o.goal[0] - start[0]) + Math.abs(o.goal[1] - start[1]);
      if (far < (solo ? 3 : 2)) fail('drive', name + ' is too short a trip to be a real choice');
      if (trap[0] === start[0] && trap[1] === start[1]) fail('drive', name + ' has a trap on the starting corner');
    }

    function build(o, index, solo, name, example) {
      shape(o, name, solo);
      var n = o.size == null ? 6 : o.size, start = o.start || [0, 0], goal = o.goal, trap = o.trap || [goal[1], goal[0]];
      var key = function (p) { return p[0] + ',' + p[1]; }, pair = function (p) { return '(' + p[0] + ', ' + p[1] + ')'; };
      var askText = o.ask != null ? str(o.ask) : 'Take me to ' + pair(goal) + ', please!';
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('drive', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onHome = null, onMissed = null, teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var made = function (stage) { var c = stage.get('car'); return c ? c.data.at : null; };
      var path = function (to) {
        var steps = [], dx = to[0] - start[0], dy = to[1] - start[1];
        if (dx) steps.push({ tap: dx > 0 ? 'east' : 'west', times: Math.abs(dx) });
        if (dy) steps.push({ tap: dy > 0 ? 'north' : 'south', times: Math.abs(dy) });
        return steps;
      };

      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var again = false, talk = function (easy) {
        var out = [], go = path(goal), home = !start[0] && !start[1], ax = go.filter(function (s) { return /east|west/.test(s.tap); })[0], up = go.filter(function (s) { return /north|south/.test(s.tap); })[0], far = function (n, w) { return n + (n === 1 ? ' block ' : ' blocks ') + w + '.'; };
        out.push({ wait: 200, say: easy ? 'The two numbers name one corner of the town.' : home ? 'Two numbers, one corner. Across first, then up!' : 'Look at the town’s numbers, not at the car. Across first!' });
        out.push(Object.assign({ say: easy ? 'The first number: drive that far across.' : !ax ? 'First number ' + goal[0] + ': do not go across at all.' : home ? 'First number ' + goal[0] + ': ' + far(goal[0], 'across') : 'Across should say ' + goal[0] + '. We are on ' + start[0] + ', so go ' + far(ax.times, ax.tap === 'east' ? 'on' : 'back') }, ax || { wait: 200 }));
        out.push(Object.assign({ say: easy ? 'The second number: drive that far up.' : !up ? 'Second number ' + goal[1] + ': do not go up at all.' : home ? 'Second number ' + goal[1] + ': ' + far(goal[1], 'up') : 'Up should say ' + goal[1] + '. We are on ' + start[1] + ', so go ' + far(up.times, up.tap === 'north' ? 'up' : 'down') }, up || { wait: 200 }));
        return out.concat([{ wait: 200, say: easy ? 'This is the corner. Drop off!' : goal[0] + ' across, ' + goal[1] + ' up. That is ' + pair(goal) + '.' }]);
      };

      return {
        id: 'trip' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Drop off!', scene: 'city', height: 124,
        say: o.say || (solo ? 'Last passenger, all by yourself. Drive there, then press Drop off.'
          : teach === 2 ? 'Drive with the arrows and watch the sign. It reads your corner as you go: how far across first, then how far up.'
          : teach === 1 ? 'The sign still names your corner, but now it is only the two numbers. Across first, then up.'
          : 'A new passenger! Drive to their corner, then press Drop off.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'Home! ' + pair(goal) + ' is ' + goal[0] + ' across and ' + goal[1] + ' up.'),

        talk: talk, askNow: function () { return askText; }, comeBack: function () { again = this.back = true; },   // after a lesson: no opening step again, and the help stays on
        setup: function (stage, sk) {
          var OX = 27, OY = 93, STEP = 60 / (n - 1), pos = start.slice(), trail = [], won = false, wave = 0, pin = null, i, j;
          var px = function (x) { return OX + x * STEP; }, py = function (y) { return OY - y * STEP; };
          // the town: grass, roads on every grid line, and numbers along the two edges
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#bfe6ff 0%, #dff3ff 11%, #9bd88f 11%, #8ccf80 100%)', round: 0, z: 1 });
          var roads = '';
          for (i = 0; i < n; i++) roads += '<line x1="' + (i * STEP) + '" x2="' + (i * STEP) + '" y1="0" y2="60" stroke="#6b6b78" stroke-width="3.4" stroke-linecap="round"/><line y1="' + (i * STEP) + '" y2="' + (i * STEP) + '" x1="0" x2="60" stroke="#6b6b78" stroke-width="3.4" stroke-linecap="round"/>';
          for (i = 0; i < n; i++) roads += '<line x1="' + (i * STEP) + '" x2="' + (i * STEP) + '" y1="0" y2="60" stroke="#ffe066" stroke-width=".4" stroke-dasharray="1.6 1.6"/><line y1="' + (i * STEP) + '" y2="' + (i * STEP) + '" x1="0" x2="60" stroke="#ffe066" stroke-width=".4" stroke-dasharray="1.6 1.6"/>';
          stage.sprite({ html: '<svg viewBox="-3 -3 66 66">' + roads + '</svg>', w: 66, h: 66, x: OX + 30, y: OY - 30, z: 2 });
          for (i = 0; i < n; i++) {
            stage.sprite({ text: str(i), plain: true, size: 3.6, x: px(i), y: OY + 7, z: 3 });
            stage.sprite({ text: str(i), plain: true, size: 3.6, x: OX - 8, y: py(i), z: 3 });
          }
          stage.sprite({ text: 'across', plain: true, size: 2.6, x: OX + 30, y: OY + 11.5, z: 3 });
          stage.sprite({ text: 'up', plain: true, size: 2.6, x: OX - 13.5, y: OY - 30, z: 3 });
          // buildings in the blocks between the roads, so a corner cannot be found by its picture
          for (i = 0; i < n - 1; i++) for (j = 0; j < n - 1; j++) if ((i * 3 + j * 5 + index) % 3 !== 1) stage.sprite({ emoji: (i + j) % 4 === 0 ? '🌳' : homes[(i * 2 + j + index) % homes.length], size: Math.min(6.4, STEP * 0.5), x: px(i) + STEP / 2, y: py(j) - STEP / 2, z: 3 });
          for (i = 0; i < total; i++) stage.sprite({ id: 'star' + i, emoji: tally[i] === true ? '⭐' : tally[i] === false ? '🧭' : '⚪', size: 4.2, x: 96.4 - (total - 1 - i) * 5.6, y: 6, z: 6, label: 'Trip ' + (i + 1) });
          // the passenger and where they want to go
          stage.block({ x: 3, y: 12, w: 94, h: 15, color: 'rgba(255,255,255,.95)', border: 'border', round: 3.6, z: 4 });
          var rider = stage.sprite({ id: 'rider', emoji: riders[index % riders.length], size: 8.5, x: 11, y: 19.5, z: 6, float: true, label: 'The passenger' });
          var mood = stage.sprite({ emoji: '💭', size: 4.4, x: 17, y: 14.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 57, y: 19.4, w: 74, size: 4.3, z: 5 });
          // a duck that crosses the town now and then
          var duck = stage.sprite({ emoji: '🦆', size: 4.4, x: OX - 14, y: py(n - 1) + STEP / 2, z: 3 });
          sk.every(5200, function () { duck.moveTo(OX - 14, duck.y, { jump: true }); sk.after(150, function () { duck.moveTo(OX + 74, duck.y); }); });

          var ride = stage.sprite({ id: 'car', emoji: CARS[car], size: 8, x: px(pos[0]), y: py(pos[1]), z: 20, label: 'Your car. Tap to change it.', data: { at: key(start), moved: false },
            tap: function (s) { car = (car + 1) % CARS.length; s.set({ emoji: CARS[car] }).spin(); } });
          stage.sprite({ emoji: '🚩', size: 4, x: px(start[0]) - 3.4, y: py(start[1]) + 3.6, z: 4 });
          // the teaching sign: it names the corner the car is on. Round 1 spells out across and up, round 2 only the pair.
          if (again) teach = 2; var sign = teach ? stage.sprite({ html: '', w: teach === 2 ? 58 : 22, h: 5.4, x: 57, y: 30.6, z: 6, label: 'Where the car is' }) : null;
          var read = function () { if (!sign) return; sign.set({ html: '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#fff;border:.4cqw solid #3f93d2;border-radius:99px;color:' + INK + ';font:600 3.1cqw/1 Fredoka,sans-serif;white-space:nowrap">' + (teach === 2 ? pos[0] + ' across, ' + pos[1] + ' up: ' : '') + pair(pos) + '</div>', w: teach === 2 ? 58 : 22, h: 5.4 }); };
          if (sign) { sign.el.style.pointerEvents = 'none'; read(); }
          var go = function (dx, dy, undo) {
            if (won) return;
            var x = pos[0] + dx, y = pos[1] + dy;
            if (x < 0 || y < 0 || x >= n || y >= n) { ride.shake(); return; }
            if (!undo) { trail.push({ at: pos.slice(), dot: stage.sprite({ html: '<svg viewBox="0 0 4 4"><circle cx="2" cy="2" r="1.6" fill="#ffd45c" stroke="' + K.LINE + '" stroke-width=".5"/></svg>', w: 3.4, h: 3.4, x: px(pos[0]), y: py(pos[1]), z: 5 }) }); }
            pos = [x, y]; ride.moveTo(px(x), py(y)); ride.data.at = key(pos); ride.data.moved = true;
            wave += 1; if (pin) { pin.remove(); pin = null; } ask.set(askText); feel('👀'); read();
          };
          [['west', '⬅️', -1, 0], ['south', '⬇️', 0, -1], ['north', '⬆️', 0, 1], ['east', '➡️', 1, 0]].forEach(function (d, k) {
            stage.sprite({ id: d[0], html: K.tile('', true, 4), w: 13.6, h: 11.6, x: 24 + k * 15.4, y: 114.5, z: 9, label: 'Drive ' + d[0], tap: function () { go(d[2], d[3]); } });
            stage.sprite({ emoji: d[1], size: 6.4, x: 24 + k * 15.4, y: 114.3, z: 10 });
          });
          stage.sprite({ id: 'back', html: K.tile('↩', false, 5), w: 11.6, h: 11.6, x: 89, y: 114.5, z: 9, label: 'Go back one block', tap: function () { var last = trail.pop(); if (!last) { ride.shake(); return; } last.dot.remove(); go(last.at[0] - pos[0], last.at[1] - pos[1], true); } });

          var mark = function (good) {
            if (example) return; if (tally[index] === undefined) tally[index] = good;
            var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🧭' }).pop();
          };
          onMissed = function () {
            if (won) return;
            var mine = (wave += 1);
            mark(false); feel('🤔'); rider.shake(); ride.shake();
            // the miss is read off the child's own spot: the passenger says where the car really is
            ask.set(solo ? 'Hmm. This is not my stop.' : 'This corner is ' + pair(pos) + '. I asked for ' + pair(goal) + '.');
            if (!solo) { pin = stage.sprite({ emoji: '📍', size: 7, x: px(goal[0]), y: py(goal[1]) - 4, z: 21 }).pop(); }
            sk.after(2800, function () { if (mine !== wave || won) return; if (pin) { pin.remove(); pin = null; } ask.set(askText); });
          };
          onHome = function () {
            won = true; wave += 1; if (pin) { pin.remove(); pin = null; } mark(sk.round.attempts <= 1); feel('💖');
            ask.set(index === total - 1 ? 'This is it! Thank you. That was the last trip.' : 'This is it! Thank you!');
            // the wow moment: the passenger hops out, a house springs up on the corner and the fare flies in
            var out = stage.sprite({ emoji: riders[index % riders.length], size: 6, x: px(pos[0]), y: py(pos[1]), z: 22 });
            var house = stage.sprite({ emoji: '🏡', size: 9, x: px(pos[0]) + 5, y: py(pos[1]) - 6, z: 21 }).pop();
            out.moveTo(px(pos[0]) + 5, py(pos[1]) - 2); ride.spin(); stage.burst(px(pos[0]), py(pos[1]), ['⭐', '✨', '💖']);
            [0, 1, 2].forEach(function (k) { sk.after(120 * k, function () { var coin = stage.sprite({ emoji: '🪙', size: 4.6, x: px(pos[0]) + 5, y: py(pos[1]) - 6, z: 23 }); coin.moveTo(px(pos[0]), py(pos[1])); sk.after(380, function () { coin.remove(); }); }); });
            trail.forEach(function (t, k) { sk.after(50 * k, function () { t.dot.pop(); }); });
            if (index === total - 1) sk.after(1700, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              house.pop(); ask.set('Everyone is home! ' + first + ' of ' + total + ' trips right the first time.'); stage.burst(OX + 30, OY - 30, ['🎉', '⭐', '🪙']); sk.confetti();
            });
          };
        },

        check: function (stage) { return made(stage) === key(goal); },
        solution: function () { return path(goal); },
        mistakes: [{
          tag: tag,
          when: function (stage) { return made(stage) === key(trap); },
          say: str(o.why || 'That is ' + pair(trap) + '. The first number is across, the second is up.'),
          steps: function () { return path(trap); }
        }],
        onWin: function () { if (onHome) onHome(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var c = stage.get('car'); return !!(c && c.data.moved); }
      };
    }

    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1), true); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && !x.start === !used[i].start; })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🚕', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('drive', drive);
})();
