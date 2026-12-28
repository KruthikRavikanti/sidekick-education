/* Sidekick game shell: golf. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ golf
     Mini golf, for angles. The hole is hidden. A gopher holds up the angle, the child turns the putter to that
     angle on a half-circle of marks around the tee, and putts. Then the flag pops up where the hole really is,
     so the ball either drops in or rolls past it.

       aim:  d          "Putt at 60°." The putter starts flat, pointing right (0°), and the child turns it open.
       turn: [a, b]     "Start at 30°. Turn 45° more." The putter starts at a°, and a blue line stays there. The
                        child turns b° more. The two angles are parts of one bigger angle.

     The angle is a turn the child makes: a yellow wedge opens from the starting line as the putter moves.
     From round 3 the half-circle carries a second row of numbers running the other way, like a real protractor,
     so reading the wrong row sends the ball to the mirror side.
     A miss plays out: the ball rolls where it was aimed and the flag shows how far off that was.
     One choice, asked for first: the color of the ball (round 1 opens with six; `play: false` skips it).
     Something to keep: every hole made adds a flag to the row at the top.
     Very little to read, and a hand shows the first tap in every guided round.

     Teaching fades. `teach: 2` (round 1): every ten is numbered and the putter says its angle. `teach: 1` (round 2):
     every ten is numbered. After that only every thirty, until a miss.

     Round keys: aim (5 to 175, a multiple of 5) or turn [start, more] (both multiples of 5, ending at 175 or less),
                 trap (the angle putted in the known slip), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no ball to pick), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  function golf(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('golf', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], ball = 0;
    var BALLS = ['#ffffff', '#ffd45c', '#ff8a5c', '#7fd3ff', '#c5a3ff', '#ff9ecb'];
    var five = function (v) { return typeof v === 'number' && v % 5 === 0; };

    function read(o, name) {
      var r, trap = +o.trap;
      if (o.aim != null) { if (!five(o.aim) || o.aim < 5 || o.aim > 175) fail('golf', name + ' needs `aim`: 5 to 175, a multiple of 5'); r = { start: 0, more: o.aim, ans: o.aim, turn: false }; }
      else if (Array.isArray(o.turn) && o.turn.length === 2) { var a = o.turn[0], b = o.turn[1]; if (!five(a) || !five(b) || a < 5 || b < 5 || a + b > 175) fail('golf', name + ' needs `turn`: [start, more], multiples of 5 ending at 175 or less'); r = { start: a, more: b, ans: a + b, turn: true }; }
      else fail('golf', name + ' needs `aim`: an angle or `turn`: [start, more]');
      if (!five(trap) || trap < 0 || trap > 180 || trap === r.ans || trap === r.start) fail('golf', name + ' needs a `trap` angle that is not the answer');
      r.trap = trap; return r;
    }
    // what a tutor would say while the hand plays the same kind of round
    function tell(r) {
      var up = r.ans > 90;
      if (r.turn) return ['The blue line is at ' + r.start + '. Do not go back to 0!', { at: 1, say: 'Turn ' + r.more + ' more from there.' }, { at: 99, say: r.start + ' + ' + r.more + ' = ' + r.ans + '. Two turns make one big angle.' }];
      return ['Start at 0, on the right. One big turn is 10.', { at: up ? 9 : 1, say: up ? 'Straight up is 90. We need more, so keep going.' : 'Count the outside numbers: 10, 20, 30.' }, { at: 99, say: up ? r.ans + ' is more than 90, so it leans to the left.' : r.ans + ' is less than 90, so it stops before straight up.' }];
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false, twoRows = index >= 2;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('golf', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (r.turn ? 'Start at ' + r.start + '°. Turn ' + r.more + '° more!' : 'Putt at ' + r.ans + '°!'));
      var to = function (deg) { var d = deg - r.start, out = []; if (d > 0) { if (d >= 10) out.push({ tap: 'big', times: Math.floor(d / 10) }); if (d % 10) out.push({ tap: 'turn' }); } else if (d < 0) out.push({ tap: 'back', times: -d / 5 }); return out; };
      var steps = function (deg) { return (gate0 && !again ? [{ tap: 'pick1' }] : []).concat(to(deg)); };
      me = {
        gated: gate0, askNow: function () { return askText; }, comeBack: function () { again = true; this.back = true; if (gate0) this.say = 'Turn the putter to the angle!'; }, lines: tell(r),
        how: r.turn ? ['The blue line is where we start. The red one is the putter.', { at: 1, say: 'The yellow part is how much more it turns.' }] : ['The red line is your putter. Turn it with the keys.', { at: 1, say: 'Stop at the angle on the card. Then putt!' }],
        id: 'hole' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Putt!', scene: 'paper', height: 122,
        say: o.say || (solo ? 'Last hole. You can do it!' : (gate0 ? 'Pick your ball. Then turn' : 'Turn') + ' the putter to the angle!'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.turn ? 'Yes! ' + r.start + '° and ' + r.more + '° more is ' + r.ans + '°.' : 'Yes! ' + r.ans + '°. In the hole!')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, aim = r.start, won = false, wave = 0, started = !gate, moved = false, help = again, shown = false, k, TX = 50, TY = 87, R = 36;
          var at = function (deg, rad) { var t = deg * Math.PI / 180; return [TX + rad * Math.cos(t), TY - rad * Math.sin(t)]; };
          stage.block({ x: 0, y: 0, w: 100, h: 122, color: 'linear-gradient(#bfe9ff 0%, #e3f6ff 20%, #8fd07a 20%, #7cc468 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🐹', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The gopher' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var intro = 'Pick your ball!';
          var ask = stage.label({ id: 'ask', text: started ? askText : intro, x: 58, y: 15.5, w: 72, size: 4.6, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { aim: aim, moved: false, started: started } }); state.el.style.pointerEvents = 'none';
          var green = stage.sprite({ html: '', w: 100, h: 68, x: 50, y: 61, z: 2, label: 'The putting green' }); green.el.style.pointerEvents = 'none';
          // everything on the green is drawn in one picture. Its units are the stage's, shifted down by 27.
          var greenSvg = function () {
            var P = function (deg, rad) { var p = at(deg, rad); return p[0].toFixed(2) + ' ' + (p[1] - 27).toFixed(2); }, out = '', d, every = teach >= 1 || help ? 10 : 30;
            out += '<path d="M' + P(0, R + 9) + ' A' + (R + 9) + ' ' + (R + 9) + ' 0 0 0 ' + P(180, R + 9) + ' L' + P(180, 0) + ' Z" fill="#a8e08f" stroke="#5aa64a" stroke-width=".6"/>';
            var wedge = function (a, b, fill) { return b > a ? '<path d="M' + P(0, 0) + ' L' + P(a, 15) + ' A15 15 0 0 0 ' + P(b, 15) + ' Z" fill="' + fill + '"/>' : ''; };
            if (started) { if (r.turn) out += wedge(0, r.start, 'rgba(63,147,210,.35)'); out += wedge(r.start, aim, 'rgba(255,212,92,.85)'); }
            for (d = 0; d <= 180; d += 5) out += '<path d="M' + P(d, R) + ' L' + P(d, R + (d % 10 ? 1.4 : 2.6)) + '" stroke="' + K.LINE + '" stroke-width="' + (d % 10 ? 0.3 : 0.5) + '"/>';
            for (d = 0; d <= 180; d += 10) {
              if (d % every === 0) out += '<text x="' + at(d, R + 5.6)[0].toFixed(2) + '" y="' + (at(d, R + 5.6)[1] - 27 + 1.2).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="3.4" fill="' + INK + '">' + d + '</text>';
              if (twoRows && d % 30 === 0) out += '<text x="' + at(d, R - 3.4)[0].toFixed(2) + '" y="' + (at(d, R - 3.4)[1] - 27 + 1).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="2.6" fill="#8a5a2b">' + (180 - d) + '</text>';
            }
            out += '<path d="M' + P(180, R) + ' L' + P(0, R) + '" stroke="' + K.LINE + '" stroke-width=".4" stroke-dasharray="1 1"/>';
            if (started && r.turn) out += '<path d="M' + P(0, 0) + ' L' + P(r.start, R) + '" stroke="#3f93d2" stroke-width=".9" stroke-linecap="round"/>';
            if (started) out += '<path d="M' + P(0, 0) + ' L' + P(aim, R) + '" stroke="#e2543f" stroke-width="1.1" stroke-linecap="round"/><circle cx="' + at(aim, R)[0].toFixed(2) + '" cy="' + (at(aim, R)[1] - 27).toFixed(2) + '" r="1.3" fill="#e2543f"/>';
            if (shown) out += '<circle cx="' + at(r.ans, R)[0].toFixed(2) + '" cy="' + (at(r.ans, R)[1] - 27).toFixed(2) + '" r="2.4" fill="#1f2d3a"/>';
            if (started && (teach >= 2 || help)) out += '<text x="' + at((r.start + aim) / 2 || 8, 21)[0].toFixed(2) + '" y="' + (at((r.start + aim) / 2 || 8, 21)[1] - 27 + 1.4).toFixed(2) + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="4" fill="' + INK + '">' + (aim - r.start) + '°</text>';
            return '<svg viewBox="0 0 100 68" style="width:100%;height:100%">' + out + '</svg>';
          };
          var flag = stage.sprite({ emoji: '⛳', size: 8, x: at(r.ans, R + 1)[0], y: at(r.ans, R + 1)[1] - 3, z: 6, hidden: true });
          var ballHtml = function () { return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff,' + BALLS[ball] + ');border:.4cqw solid ' + K.EDGE + '"></div>'; };
          var ballSp = stage.sprite({ html: ballHtml(), w: 5, h: 5, x: TX, y: TY, z: 7, hidden: !started, label: 'The ball' }); ballSp.el.style.pointerEvents = 'none';
          var change = function (d) {
            if (won || !started) return; var next = aim + d; if (next < 0 || next > 180) { green.shake(); sound('no'); return; }
            aim = next; moved = true; shown = false; flag.hide(); wave += 1; ballSp.el.style.transition = ''; ballSp.moveTo(TX, TY, { jump: true }); ask.set(askText); draw(); sound('tick');
          };
          var keys = [stage.sprite({ id: 'back', html: tile('↻ 5°', false, 4.2), w: 24, h: 13, x: 16, y: 108, z: 9, hidden: !started, label: 'Turn the putter back 5 degrees', tap: function () { change(-5); } }),
            stage.sprite({ id: 'turn', html: tile('↺ 5°', true, 4.2), w: 24, h: 13, x: 50, y: 108, z: 9, hidden: !started, label: 'Turn the putter 5 degrees more', tap: function () { change(5); } }),
            stage.sprite({ id: 'big', html: tile('↺ 10°', true, 4.2), w: 28, h: 13, x: 82, y: 108, z: 9, hidden: !started, label: 'Turn the putter 10 degrees more', tap: function () { change(10); } })];
          K.touch(stage, { x: 3, y: 27, w: 94, h: 66, z: 6, on: function () { return started && !won && !shown; }, value: function () { return aim; }, set: function (v) { change(v - aim); stage.changed(); }, dir: 'turn', at: function () { return at(aim, 26); }, want: function (x, y) { var a = Math.atan2(TY - y, x - TX) * 180 / Math.PI; if (a < -90) a = 180; return Math.max(0, Math.min(180, Math.round(a / 5) * 5)); } });
          var dots = [];
          if (gate) BALLS.forEach(function (c, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff,' + c + ');border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';cursor:pointer"></div>', w: 12, h: 12, x: 11.5 + i * 15.4, y: 108, z: 12, label: 'Pick this ball', tap: function () {
              if (started) return; ball = i; started = true; dots.forEach(function (d) { d.hide(); }); keys.forEach(function (s) { s.show(); }); ballSp.set({ html: ballHtml(), w: 5, h: 5 }); ballSp.show();
              sound('ding'); feel('😀'); ask.set(askText); draw(); if (me.started) me.started();
            } }));
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : '⛳', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Hole ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            green.set({ html: greenSvg(), w: 100, h: 68 });
            state.data.aim = aim; state.data.moved = moved; state.data.started = started;
            var p = solo || won || shown ? null : !started ? [15, 115] : (teach >= 2 ? aim !== r.ans : !moved) ? [aim > r.ans ? 20 : r.ans - aim >= 10 ? 88 : 56, 115] : null;
            if (p && !demo) { hand.show(); hand.moveTo(p[0], p[1]); } else hand.hide();
          };
          var roll = function (deg, far) { var p = at(deg, far); ballSp.el.style.transition = 'left .75s cubic-bezier(.2,.7,.3,1), top .75s cubic-bezier(.2,.7,.3,1)'; ballSp.moveTo(p[0], p[1]); };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), off = Math.abs(aim - r.ans);
            mark(false); help = true; shown = true; feel('😮'); host.shake(); sound('tick'); draw(); flag.show(); flag.pop(); roll(aim, R + 6);
            sk.after(800, function () { if (mine !== wave || won) return; sound('no'); if (off >= 30) stage.burst(at(aim, R + 6)[0], at(aim, R + 6)[1], ['💦', '🦆']); });
            ask.set(solo ? (off >= 30 ? 'Splash! Way off.' : 'So close!') : off + '° off! You putted at ' + aim + '°.');
            sk.after(4400, function () { if (mine !== wave || won) return; shown = false; flag.hide(); ballSp.el.style.transition = ''; ballSp.moveTo(TX, TY, { jump: true }); draw(); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; shown = true; mark(sk.round.attempts <= 1); feel('🎉'); hand.hide(); draw(); flag.show(); flag.pop(); roll(r.ans, R);
            var sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: '⛳' }).pop();
            sk.after(780, function () { sound('yes'); ballSp.hide(); stage.burst(at(r.ans, R)[0], at(r.ans, R)[1], ['⭐', '✨', '⛳']); });
            ask.set(sk.round.attempts <= 1 ? 'Hole in one! ' + r.ans + '°' : 'In the hole! ' + r.ans + '°');
            if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 34);
            if (index === total - 1) sk.after(1900, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('Course done! ' + first + ' of ' + total + ' in one.'); stage.burst(72, 6, ['🎉', '⛳', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.aim === r.ans); },
        solution: function () { return steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.aim === r.trap); },
          say: str(o.why || (r.turn ? 'Keep the first ' + r.start + '°. Then turn ' + r.more + '° more from there.' : 'Start at 0 on the right. Count up along the outside numbers.')),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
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
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).sort(function (a, b) { var w = function (o) { return o.turn ? o.turn[0] + o.turn[1] : Math.abs(o.aim - 70); }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return !!o.turn + '' + (o.aim > 90); }) || by(function (o) { return !!o.turn; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '⛳', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '⛳', rounds: made };
  }
  S.shell.add('golf', golf);
})();
