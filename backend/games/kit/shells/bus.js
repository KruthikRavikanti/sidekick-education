/* Sidekick game shell: bus. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ bus
     A double-decker bus at a bus stop. Each deck has ten seats in a row, five and five. The bottom deck fills
     first, so a full bottom deck is ten and whoever rides on top is "and some more". Adding and subtracting
     within 20 happen as riders hopping on and off.

       on:  [a, b]   a riders are on the bus, b more wait at the stop. The child taps the line and they hop on,
                     one at a time, into the next empty seat. New riders sit in lit windows.
       off: [a, b]   a riders are on the bus and b of them ring the bell: this is their stop. The child taps the
                     bus and they hop off, from the top deck first. Their seats stay empty.

     Then the child prints one ticket for every rider on the bus (the + on the ticket machine) and drives off.
     The number sentence is on the bus itself: a lit board under the windows reads "8 + 5 = ?" and fills in.

     It is meant to feel like a toy, not a quiz.
       - A choice first. Round 1 opens with the bus parked and no question: the child picks the color of the bus,
         then rings the bell to start the route (`play: false` on the game skips this). That is the only choice;
         more buttons than that were confusing for young children.
       - Riders want something: the people at the stop want to go where the bus is going, and the riders who
         ring the bell want to get off here.
       - A miss plays out. Drive off with riders still at the stop and they chase the bus. Print too few
         tickets and the riders without one light up; print too many and the spare tickets fly out.
       - Something to keep: every stop the bus reaches adds a sticker to the route at the top.

     Few words: every line the child reads is one short sentence, and in every guided round a hand shows the
     first tap of each kind, so the picture says what to do.

     Teaching fades. `teach: 2` (round 1): each deck is counted and a hand points at the next thing to tap.
     `teach: 1` (round 2): the hand stays, and only a full bottom deck is called out ("FULL: 10"). After that
     nothing is counted until a miss.

     Round keys: on [a, b] or off [a, b] (never more than 20 riders, 1 to 10 hop on or off), trap (the number of
                 tickets in the known slip), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no free play), rounds (3 to 6).
                 To re-theme: stops [['🦁', 'the zoo'], ...], drivers ['🧑‍✈️', ...], crowds [['🐶', '🐱', ...], ...] (ten each).
     The last round is the solo one and may be { alt: [...] }. */
  function bus(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('bus', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], MAX = 20;
    // the child's choices live here, so they ride along from round to round
    var driver = 0, paint = 0, crowd = 0, hat = 0;
    var DRIVERS = K.themed(spec.drivers, ['🧑‍✈️', '🐻', '🤖', '🦄', '👽', '🐸']);
    var PAINTS = [['#e2543f', '#b93a2a'], ['#f6b93b', '#d99a1b'], ['#3f93d2', '#2c73aa'], ['#3fb66b', '#2b8f50'], ['#8a5bd6', '#6a41b0'], ['#ff7eb6', '#e0579a']];
    var CROWDS = K.themed(spec.crowds, [['🐶', '🐱', '🐰', '🐼', '🦊', '🐸', '🐵', '🐷', '🐨', '🐯'], ['👽', '🤖', '👾', '👻', '🎃', '🦖', '🐙', '🦄', '🐲', '🧸'], ['🧒', '👧', '👦', '🧑', '👩', '👨', '👵', '👴', '🧑‍🦱', '🧔'], ['🍎', '🍌', '🍓', '🍩', '🧁', '🍕', '🌮', '🥕', '🍉', '🥨']], function (v) { return Array.isArray(v) && v.length === 10 && v.every(function (e) { return typeof e === 'string' && e; }); });
    var HATS = ['', '🎩', '👑', '🧢', '🎀', '🎓'];
    var STOPS = K.themed(spec.stops, [['🦁', 'the zoo'], ['🏖️', 'the beach'], ['🎡', 'the fair'], ['🍦', 'the ice cream shop'], ['🏰', 'the castle'], ['🎪', 'the circus']], function (v) { return Array.isArray(v) && v.length === 2 && v[0] && v[1]; });
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };

    function read(o, name) {
      var on = Array.isArray(o.on), pair = on ? o.on : o.off;
      if (!Array.isArray(pair) || pair.length !== 2) fail('bus', name + ' needs `on`: [riders, more] or `off`: [riders, leaving]');
      var a = pair[0], b = pair[1], ans = on ? a + b : a - b, trap = +o.trap;
      if (!whole(a) || !whole(b) || a < 0 || b < 1 || b > 10 || a > MAX || ans < 0 || ans > MAX || (!on && a < 1)) fail('bus', name + ' needs at most ' + MAX + ' riders on the bus, with 1 to 10 hopping ' + (on ? 'on' : 'off'));
      if (!whole(trap) || trap < 1 || trap > MAX || trap === ans) fail('bus', name + ' needs a `trap` from 1 to ' + MAX + ' that is not the answer');
      if (ans < 1) fail('bus', name + ' must leave at least one rider on the bus');
      return { on: on, a: a, b: b, ans: ans, trap: trap };
    }
    // the lesson: how (what to do, for the example that opens the game) and lines (why it works), made from the numbers of the round
    function teachIt(r) {
      var a = r.a, b = r.b, top = a - 10, l, i, on = []; for (i = 1; i <= b; i++) on.push(a + i);
      if (r.on) l = a < 10 && r.ans > 10 ? [a + ' are on. Ten seats below, so ' + (10 - a) + (a === 9 ? ' is' : ' are') + ' free.', { at: 10 - a, say: 'Full! That is ten. ' + (r.ans - 10) + ' more ride' + (r.ans === 11 ? 's' : '') + ' on top.' }, { at: b, say: '10 and ' + (r.ans - 10) + ' make ' + r.ans + '. So ' + r.ans + ' tickets.' }]
        : a >= 10 ? ['The ten seats below are full. ' + (top ? top + ' on top.' : 'The next ones go on top.'), { at: b, say: 'Now ' + (r.ans - 10) + ' on top. 10 and ' + (r.ans - 10) + ' make ' + r.ans + '.' }]
        : [a ? a + ' on the bus. Each one who hops on makes it more.' : 'The bus is empty. Let them hop on.', { at: b, say: 'Count on' + (a ? ' from ' + a : '') + ': ' + on.join(', ') + '. So ' + r.ans + ' tickets.' }];
      else l = top > 0 && b > top ? [a + ' is ten below and ' + top + ' on top. The top goes first.', { at: top, say: 'The top is empty. That leaves ten. ' + (b - top) + ' more to go.' }, { at: b, say: '10 take away ' + (b - top) + ' is ' + r.ans + '. So ' + r.ans + ' tickets.' }]
        : top > 0 ? [a + ' is ten below and ' + top + ' on top.', { at: b, say: 'Ten below stay. ' + (r.ans > 10 ? (r.ans - 10) + ' left on top. That makes ' + r.ans + '.' : 'Nobody on top. That makes 10.') }]
        : [a + ' on the bus. Each one who hops off makes it fewer.', { at: b, say: b + (b === 1 ? ' is' : ' are') + ' off. Count who is still on: ' + r.ans + '. So ' + r.ans + ' tickets.' }];
      return { lines: l, how: r.on ? ['Tap the ones in line. They hop on.', { at: b, say: 'All on! Now one ticket for each rider.' }] : ['Tap the ones with a bell. They hop off.', { at: b, say: 'Now one ticket for each rider still on.' }] };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Full help, and nothing in it is counted
      var r = read(o, name), onDone = null, onMissed = null;
      var teach = demo ? 2 : solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = index === 0 && !solo && !demo && spec.play !== false, opened = false, again = false;      // free play before the first question
      var stop = STOPS[index % STOPS.length];
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('bus', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (r.on ? (r.a ? r.a + ' on the bus. ' + r.b + ' hop on. How many now?' : r.b + ' hop on. How many now?') : r.a + ' on the bus. ' + r.b + (r.b === 1 ? ' hops' : ' hop') + ' off. How many now?'));
      var steps = function (n) { return (gate0 && !again ? [{ tap: 'bell' }] : []).concat(r.on ? [{ tap: 'line', times: r.b }] : new Array(r.b + 1).join('.').split('').map(function () { return { tap: 'hop' }; }), [{ tap: 'more', times: n }]); };
      var L = teachIt(r), TODO = r.on ? 'Tap the line. Riders hop on!' : 'Tap the ones with a bell. They hop off!';
      return {
        demo: !!demo, askNow: function () { return askText; }, how: L.how, lines: L.lines,
        id: 'stop' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Drive!', scene: 'paper', height: 126,
        say: o.say || (solo ? 'Last stop. You drive!'
          : gate0 ? 'Choose a color and ring the bell! ' + TODO : TODO),
        gated: gate0, opening: 1, comeBack: function () { if (!opened) return; again = this.back = true; if (!o.say) this.say = TODO; },   // after a lesson the opening step is not asked again, if the child has done it
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.on ? 'Yes! ' + r.a + ' + ' + r.b + ' = ' + r.ans + '.' + (r.ans > 10 ? ' Ten and ' + (r.ans - 10) + '.' : '') : 'Yes! ' + r.a + ' − ' + r.b + ' = ' + r.ans + '.')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, moved = 0, n = 0, won = false, wave = 0, started = !gate, counted = false, short = 0, loud = false, air = {}, k, BX = 2, BY = 27, PITCH = 8, WIN = 7.2;
          var ride = function () { return r.on ? r.a + moved : r.a - moved; }, done = function () { return moved === r.b; };
          var face = function (i) { return CROWDS[crowd][i % 10]; };

          // the street
          stage.block({ x: 0, y: 0, w: 100, h: 126, color: 'linear-gradient(#aee3ff 0%, #dff4ff 50%, #dff4ff 50%)', round: 0, z: 1 });
          stage.sprite({ html: '<svg viewBox="0 0 100 26" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 26V12h7V6h8v9h6V3h10v11h5V8h9v7h6V1h9v13h7V7h8v9h5V10h8v6h3v10Z" fill="#c4e0f2"/></svg>', w: 100, h: 26, x: 50, y: 51, z: 1 });
          stage.sprite({ emoji: '☀️', size: 6, x: 91, y: 27.6, z: 2, float: true }); stage.sprite({ emoji: '☁️', size: 6.4, x: 30, y: 25.6, z: 2, float: true });
          stage.block({ x: 0, y: 62, w: 100, h: 9, color: '#7d8797', round: 0, z: 2 });
          stage.block({ x: 0, y: 71, w: 100, h: 55, color: 'linear-gradient(#efe6d2 0%, #e7dcc3 100%)', round: 0, z: 2 });
          stage.block({ x: 0, y: 70.4, w: 100, h: 1.2, color: '#c9bea4', round: 0, z: 3 });

          // the pigeon reads the question out, near the top
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var bird = stage.sprite({ emoji: '🐦', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The pigeon' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var intro = 'Pick a color for your bus!';
          var ask = stage.label({ id: 'ask', text: started ? askText : intro, x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 3800, function () { if (mine !== wave || won) return; ask.set(started ? askText : intro); }); };

          // where a seat is on the stage, so a rider can fly to it. Seats 0 to 9 are downstairs, 10 to 19 on top.
          var seatAt = function (i) { var col = i % 10; return [BX + 2.5 + col * PITCH + (col >= 5 ? 1.6 : 0) + WIN / 2, BY + (i >= 10 ? 8 : 20)]; };
          var rider = function (e, size) { return '<span style="position:relative;display:inline-block;font-size:' + size + 'cqw;line-height:1">' + e + (HATS[hat] ? '<span style="position:absolute;left:50%;top:-' + (size * 0.5).toFixed(2) + 'cqw;transform:translateX(-50%);font-size:' + (size * 0.56).toFixed(2) + 'cqw;line-height:1">' + HATS[hat] + '</span>' : '') + '</span>'; };
          var pill = function (text, hot) { return '<span style="padding:.1cqw 1.4cqw .2cqw;border-radius:99px;background:' + (hot ? '#ffd45c' : '#ffffff') + ';border:.4cqw solid ' + K.EDGE + ';font:700 2.5cqw/1.25 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + text + '</span>'; };
          var busHtml = function (withDriver) {
            var c = PAINTS[paint], out = '', i, lower = 0, upper = 0, seated = ride();
            // who is in which seat. Riders sit in order; in an `off` round the seats at the end empty out.
            var keep = r.on ? r.a : r.a - moved;
            for (i = 0; i < 20; i++) {
              var here = i < seated && !air[i], fresh = r.on && i >= r.a && i < seated, ring = !r.on && started && !won && i >= r.a - r.b && i < keep, empty = !r.on && i >= keep && i < r.a;
              var sad = short > 0 && i >= seated - short && i < seated;
              if (i < seated) { if (i < 10) lower += 1; else upper += 1; }
              var p = [2.5 + (i % 10) * PITCH + (i % 10 >= 5 ? 1.6 : 0), i >= 10 ? 4 : 16];
              out += '<div style="position:absolute;left:' + p[0] + 'cqw;top:' + p[1] + 'cqw;width:' + WIN + 'cqw;height:8cqw;box-sizing:border-box;border-radius:1.6cqw 1.6cqw .8cqw .8cqw;border:.4cqw solid ' + K.EDGE + ';background:' + (sad ? '#ffb3a6' : fresh ? '#fff3b0' : '#e8f7ff') + (empty ? ';border-style:dashed' : '') + ';display:flex;align-items:flex-end;justify-content:center;padding-bottom:.5cqw">'
                + (here ? '<span style="display:inline-block' + (ring ? ';animation:sk-wiggle .7s ease-in-out infinite' : '') + '">' + rider(face(i), 5.2) + '</span>' : '')
                + (here && ring ? '<span style="position:absolute;right:' + (loud ? '-1.4cqw;top:-2.6cqw;font-size:4.8cqw' : '-.9cqw;top:-1.6cqw;font-size:3cqw') + ';line-height:1">🔔</span>' : '') + '</div>';
            }
            var showAll = teach === 2 || counted, led = (r.on ? r.a + ' + ' + r.b : r.a + ' − ' + r.b) + ' = ' + (won ? r.ans : n ? n : '?');
            return '<div style="position:relative;width:100%;height:100%">'
              + [14, 70].map(function (x) { return '<span style="position:absolute;left:' + x + 'cqw;top:32cqw;width:9cqw;height:9cqw;box-sizing:border-box;border-radius:50%;background:#2b2f36;border:2cqw solid #5b6470"></span>'; }).join('')
              + '<div style="position:absolute;left:0;top:0;width:96cqw;height:36cqw;box-sizing:border-box;border-radius:5cqw 6cqw 2.4cqw 2.4cqw;background:linear-gradient(' + c[0] + ' 0 34%,' + c[1] + ' 34% 40%,' + c[0] + ' 40% 100%);border:.4cqw solid ' + K.EDGE + ';box-shadow:inset 0 -1.6cqw 0 rgba(0,0,0,.14)"></div>'
              + out
              // the driver's window, and the sign on the front that says where the bus is going
              + '<div style="position:absolute;left:85.2cqw;top:15cqw;width:9.6cqw;height:10cqw;box-sizing:border-box;border-radius:1.6cqw 3cqw .8cqw .8cqw;border:.4cqw solid ' + K.EDGE + ';background:#e8f7ff;display:flex;align-items:center;justify-content:center;font-size:7cqw;line-height:1">' + (withDriver ? DRIVERS[driver] : '') + '</div>'
              + '<div style="position:absolute;left:85.2cqw;top:3.6cqw;width:9.6cqw;height:8.4cqw;box-sizing:border-box;border-radius:1.4cqw;border:.4cqw solid ' + K.EDGE + ';background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);display:flex;align-items:center;justify-content:center;font-size:5.4cqw;line-height:1">' + stop[0] + '</div>'
              // the lit board: the number sentence, on the bus
              + '<div style="position:absolute;left:14cqw;top:26cqw;width:58cqw;height:7cqw;box-sizing:border-box;border-radius:1.4cqw;border:.4cqw solid ' + K.EDGE + ';background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);display:flex;align-items:center;justify-content:center;font:700 4.6cqw/1 Fredoka,sans-serif;letter-spacing:.2cqw;color:#ffd45c;white-space:nowrap">' + led + '</div>'
              // stickers from the stops already reached ride along on the side of the bus
              + '<div style="position:absolute;right:12.6cqw;top:12.3cqw;display:flex;gap:.5cqw;font-size:3cqw;line-height:1">' + tally.map(function (v, k) { return v === undefined ? '' : '<span>' + STOPS[k % STOPS.length][0] + '</span>'; }).join('') + '</div>'
              + (showAll && upper ? '<div style="position:absolute;left:2.5cqw;top:.3cqw">' + pill(upper + ' on top') + '</div>' : '')
              + (showAll || (teach === 1 && lower === 10) ? '<div style="position:absolute;left:2.5cqw;top:12.2cqw">' + pill(lower === 10 ? 'FULL: 10' : lower + ' downstairs', lower === 10) + '</div>' : '')
              + '</div>';
          };
          var busSp = stage.sprite({ id: 'bus', html: '', w: 96, h: 42, x: 50, y: 48, z: 4, label: r.on ? 'The bus. Tap to let the last new rider hop back off.' : 'The bus', tap: function () {
            if (won) return;
            if (!started) { busSp.pop(); sound('pop'); tell(picked ? 'Ring the bell first!' : 'Pick a color first!'); return; }
            if (r.on) { if (moved < 1) { busSp.shake(); sound('no'); tell('They are staying on. Tap the line!'); return; } step(-1); }
            else { if (moved >= r.b) { busSp.shake(); sound('no'); tell('No more bells. Now the tickets!'); return; } loud = true; draw(); busSp.shake(); sound('no'); tell('Tap someone with a bell!'); sk.after(900, function () { loud = false; if (!won) draw(); }); }   // the bells grow, so the eye finds them
          } });
          // hopping off: the tap has to land on a rider with a bell. The see-through button `hop` sits on the next one to go (for keyboards, the robot and the lesson's hand)
          var hop = r.on ? null : stage.sprite({ id: 'hop', html: '<div class="lk-hot"></div>', w: 9.6, h: 10, x: 50, y: 40, z: 10, hidden: true, label: 'A rider with a bell. Tap to hop off.', tap: function () { if (won || !started || moved >= r.b) return; step(1); } });
          if (!r.on) K.touch(stage, { x: BX, y: BY, w: 96, h: 26, z: 9, on: function () { return started && !won && moved < r.b; }, tap: function (x, y) { for (var i = r.a - r.b; i < r.a - moved; i++) { var p = seatAt(i); if (Math.abs(p[0] - x) < 4.2 && Math.abs(p[1] - y) < 5.4) return 'hop'; } return 'bus'; } });   // anywhere else: the bus shakes and its bells grow
          var drv = stage.sprite({ emoji: DRIVERS[driver], size: 8.8, x: BX + 90, y: BY + 20, z: 6, label: 'The driver' });

          // the bus stop: whoever is waiting (or has just got off) stands here
          var line = stage.sprite({ id: 'line', html: '', w: 70, h: 16, x: 50, y: 80, z: 5, label: r.on ? 'The line at the bus stop. Tap and the next rider hops on.' : 'The bus stop. Tap to let a rider hop back on.', tap: function () {
            if (won) return;
            if (!started) { line.pop(); sound('pop'); tell(picked ? 'Ring the bell first!' : 'Pick a color first!'); return; }
            if (r.on) { if (moved >= r.b) { line.shake(); sound('no'); tell('All on! Now the tickets.'); return; } step(1); }
            else { if (moved < 1) { line.shake(); sound('no'); tell('Tap someone with a bell!'); return; } step(-1); }
          } });
          var standing = function () { return !started ? 0 : r.on ? r.b - moved : moved; };
          var big = function (m) { return m <= 6 ? 8.4 : m <= 8 ? 7.4 : 6.6; };                 // a short line gets bigger riders
          var lineX = function (k, m) { var w = big(m); return 50 - (m * w) / 2 + w / 2 + k * w - (r.on ? 0 : 4); };
          if (r.on) K.touch(stage, { x: 15, y: 72, w: 70, h: 16, z: 9, on: function () { return started && !won && moved < r.b; }, tap: function (x) { var m = standing(); return Math.abs(x - 50) <= m * big(m) / 2 + 1 ? 'line' : null; } });   // the tap has to land on somebody in the line
          var lineHtml = function (run) {
            var m = standing(), out = '', i, first = r.on ? r.a + moved : r.a - moved, w = big(m);
            for (i = 0; i < m; i++) out += '<span style="width:' + w + 'cqw;flex:none;display:flex;justify-content:center' + (air['s' + (first + i)] ? ';visibility:hidden' : '') + (run ? ';animation:sk-wiggle .35s ease-in-out infinite' : '') + '">' + rider(run ? '🏃' : face(first + i), w - 1) + '</span>';
            return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;padding-bottom:1.6cqw;border-radius:3cqw;background:rgba(255,255,255,.5);border:.4cqw dashed #b8ae96">'
              + (m ? out : '<span style="align-self:center;font:600 4cqw/1 Fredoka,sans-serif;color:#8a7f66">' + (!started ? '🚏' : r.on ? 'All on! ✅' : '🚏 ' + stop[0]) + '</span>')
              + (!r.on && m ? '<span style="width:8cqw;flex:none;text-align:center;font-size:6.4cqw;line-height:1">' + stop[0] + '</span>' : '') + '</div>';
          };

          // one choice, asked for before the route starts: the color of the bus. More than that was too much for young children.
          var picked = !gate, dots = [];
          if (gate) PAINTS.forEach(function (c, i) {
            dots.push(stage.sprite({ id: 'color' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:' + c[0] + ';border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';cursor:pointer"></div>', w: 11, h: 11, x: 16.5 + i * 13.4, y: 99.5, z: 12, label: 'Paint the bus this color', tap: function (sp) { if (started) return; paint = i; picked = true; sp.pop(); busSp.pop(); sound('pop'); feel('😀'); ask.set('Nice bus! Now ring the bell.'); draw(); } }));
          });
          // the ticket machine: one ticket for every rider. This is where the answer is made.
          var dial = stage.sprite({ id: 'dial', html: '', w: 66, h: 22, x: 50, y: 110, z: 9, label: 'The ticket machine: how many riders are on the bus', data: { n: 0, moved: false, done: false, started: started } });
          var ticket = '<span style="width:2.1cqw;height:3.2cqw;flex:none;box-sizing:border-box;border-radius:.5cqw;background:#ffd45c;border:.4cqw solid ' + K.EDGE + '"></span>';
          var dialHtml = function () {
            var strip = '', i; for (i = 0; i < n; i++) strip += (i === 10 ? '<span style="width:1.6cqw;flex:none"></span>' : '') + ticket;
            return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:3.2cqw;box-shadow:0 .9cqw 0 ' + K.EDGE + '">'
              + '<div style="display:flex;align-items:center;justify-content:center"><span style="font-size:8cqw;line-height:1">🎫</span><span style="margin:0 2cqw;font:700 6cqw/1 Fredoka,sans-serif;color:' + INK + '">×</span><div style="min-width:15cqw;height:10cqw;padding:0 1.4cqw;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:2.2cqw;color:#ffd45c;font:700 7cqw/1 Fredoka,sans-serif">' + (n || '?') + '</div></div>'
              + '<div style="height:4cqw;margin-top:.7cqw;display:flex;gap:.35cqw;align-items:center;justify-content:center;white-space:nowrap;font:600 3.2cqw/1 Fredoka,sans-serif;color:#8a5a2b">' + (n ? strip : 'Tap + once for each rider') + '</div></div>';
          };
          var turn = function (d) { if (won) return; var next = Math.max(0, Math.min(MAX, n + d)); if (next === n) { dial.shake(); return; } n = next; short = 0; wave += 1; ask.set(askText); draw(); sound('tick'); };
          var less = stage.sprite({ id: 'less', html: tile('−', false, 5.6), w: 13, h: 13, x: 9, y: 110, z: 9, label: 'One ticket fewer', tap: function () { turn(-1); } });
          var more = stage.sprite({ id: 'more', html: tile('+', true, 5.6), w: 13, h: 13, x: 91, y: 110, z: 9, label: 'One more ticket', tap: function () { turn(1); } });
          // free play: a big bell sits where the ticket machine will be
          var bell = gate ? stage.sprite({ id: 'bell', html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:2cqw;background:#ffd45c;border:.4cqw solid ' + K.EDGE + ';border-radius:99px;box-shadow:0 1cqw 0 ' + K.EDGE + ';font:700 4.6cqw/1 Fredoka,sans-serif;color:' + INK + ';cursor:pointer"><span style="font-size:6.4cqw;animation:sk-wiggle .9s ease-in-out infinite">🔔</span>Ring the bell!</div>', w: 76, h: 13, x: 50, y: 115.5, z: 12, label: 'Ring the bell to start the route', tap: function () {
            if (started) return;
            started = opened = true; bell.hide(); dots.forEach(function (d) { d.hide(); }); dial.show(); less.show(); more.show(); sound('ding'); feel('👀'); ask.set(askText); draw(); line.pop(); busSp.pop(); if (made[index].started) made[index].started();
          } }) : null;
          if (gate) { dial.hide(); less.hide(); more.hide(); }

          // the route: one sticker for every stop the bus has reached
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : STOPS[k % STOPS.length][0], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Stop ' + (k + 1) });
          var firstTry = function () { return tally.filter(function (v) { return v === true; }).length; };
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };

          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var point = function () {
            if (hop) { if (started && !won && !done()) { var h = seatAt(r.a - moved - 1); hop.show(); hop.moveTo(h[0], h[1], { jump: true }); } else hop.hide(); }
            if (solo || won || short || demo) { hand.hide(); return; }
            var at = !started ? (picked ? [80, 121] : [16.5 + ((paint + 1) % PAINTS.length) * 13.4 + 3, 106]) : !done() ? (teach < 1 && moved > 0 ? null : r.on ? [lineX(0, standing()) + 2, 87] : [seatAt(r.a - moved - 1)[0] + 2, seatAt(r.a - moved - 1)[1] + 6]) : n === 0 ? [95, 119] : null;
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          var draw = function () {
            busSp.set({ html: busHtml(false), w: 96, h: 42 }); line.set({ html: lineHtml(false), w: 70, h: 16 }); dial.set({ html: dialHtml(), w: 66, h: 22 });
            dial.data.n = n; dial.data.moved = n > 0; dial.data.done = done(); dial.data.started = started;
            point();
          };
          // one rider hops on (+1) or off (-1): a copy flies across while the seat and the line catch up
          var step = function (d) {
            var seat, spot, e, from, to, key;
            if (r.on) { seat = d > 0 ? r.a + moved : r.a + moved - 1; } else { seat = d > 0 ? r.a - moved - 1 : r.a - moved; }
            e = face(seat); spot = [lineX(0, Math.max(1, standing())), 80];
            var boarding = r.on ? d > 0 : d < 0;                      // is this rider going line -> seat?
            moved += d; short = 0; wave += 1;
            from = boarding ? spot : seatAt(seat); to = boarding ? seatAt(seat) : spot; key = boarding ? seat : 's' + seat;
            air[key] = true; draw(); ask.set(askText);
            var f = stage.sprite({ emoji: e, size: 5.4, x: from[0], y: from[1] - 5, z: 30 });
            sk.after(30, function () { f.moveTo(to[0], to[1]); });
            sk.after(370, function () { f.remove(); delete air[key]; if (!won) draw(); });
            sound(boarding ? 'pop' : 'tick'); feel(done() ? '😀' : '👀');
            if (ride() === 10 && boarding && r.on) { sk.after(380, function () { if (won) return; stage.burst(BX + 44, BY + 20, ['✨', '🔟']); sound('ding'); if (teach >= 1) tell('FULL! That is ten. Next one rides on top.', 3200); }); }
            else if (done()) tell(r.on ? 'All on! Now one ticket each.' : 'All off! One ticket for each rider left.', 4200);
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), guess = n, i;
            mark(false); sound('no'); counted = true;
            if (!done()) {
              // the bus pulls away without them, and comes back
              feel('😮'); busSp.moveTo(56, 48); drv.moveTo(BX + 96, BY + 20);
              if (r.on) line.set({ html: lineHtml(true), w: 70, h: 16 });
              ask.set(r.on ? 'Wait for us! ' + (r.b - moved) + ' still at the stop.' : 'Ding ding! ' + (r.b - moved) + ' still want off.');
              sk.after(900, function () { busSp.moveTo(50, 48); drv.moveTo(BX + 90, BY + 20); });
              sk.after(2600, function () { if (mine !== wave || won) return; draw(); });
              sk.after(4200, function () { if (mine !== wave || won) return; ask.set(askText); });
              return;
            }
            // the tickets are handed out, one each. Too few: the riders left without one light up. Too many: spares fly out.
            feel('🤔'); bird.shake();
            if (guess < r.ans) { short = r.ans - guess; draw(); for (i = 0; i < short; i++) (function (seat) { var p = seatAt(seat); sk.after(120 * i, function () { stage.burst(p[0], p[1], ['❗']); }); })(r.ans - 1 - i); }
            else { draw(); stage.burst(BX + 90, BY + 16, ['🎫', '🎫', '💨']); }
            ask.set(guess < r.ans ? (solo ? 'Uh oh. Not enough tickets!' : guess + ' tickets. ' + (r.ans - guess) + (r.ans - guess === 1 ? ' rider has' : ' riders have') + ' none!') : (solo ? 'Hmm. Tickets left over!' : guess + ' tickets. ' + (guess - r.ans) + ' left over!'));
            sk.after(4600, function () { if (mine !== wave || won) return; short = 0; draw(); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; short = 0; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: stop[0] }).pop();
            draw(); busSp.pop(); stage.burst(50, BY + 14, ['🎫', '⭐', stop[0]]);
            ask.set(r.ans + ' riders, ' + r.ans + ' tickets. Go! ' + stop[0]);
            if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            // the bus drives off. A copy does the driving, so the real one never leaves the stage.
            sk.after(1100, function () {
              var ghost = stage.sprite({ html: busHtml(true), w: 96, h: 42, x: 50, y: 48, z: 5 });
              busSp.hide(); drv.hide(); sound('toot');
              sk.after(60, function () { ghost.el.style.transition = 'left 1.5s cubic-bezier(.5,0,.9,.5)'; ghost.el.style.setProperty('--x', '170'); stage.burst(8, BY + 34, ['💨']); });
              sk.after(1700, function () { ghost.remove(); });
              if (index === total - 1) sk.after(900, function () { ask.set('Route done! ' + firstTry() + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '⭐', '🚌']); sk.confetti(); });
            });
          };
        },
        check: function (stage) { var d = stage.get('dial'); return !!(d && d.data.done && d.data.n === r.ans); },
        solution: function () { return steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('dial'); return !!(d && d.data.done && d.data.n === r.trap); },
          say: str(o.why || (r.on ? (r.ans > 10 ? 'Ten downstairs and ' + (r.ans - 10) + ' on top.' : 'Count every rider one time.') : 'They got off. Count who is still on the bus.')),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('dial'); return !!(d && d.data.started && d.data.moved); }
      };
    }
    var last = rounds.length - 1; (rounds[last].alt || []).forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
    var sort = function (o) { var r = read(o, 'a lesson'); return r.on ? (r.a < 10 && r.ans > 10 ? 'on1' : r.a < 10 ? 'on0' : '') : (r.a > 10 && r.ans < 10 ? 'off1' : r.a <= 10 ? 'off0' : ''); };
    var used = K.deal(spec, [function (o) { return sort(o) || null; }, function (o) { return o.on ? 'on' : 'off'; }]).rounds, made = used.map(function (o, i) { return build(o, i, i === last, i === last ? 'the last round' : 'round ' + (i + 1)); });
    // a sister round for a lesson: the same story (on or off, over the ten or not) with numbers this game does not ask
    var SIS = { on1: [[9, 3], [8, 4], [7, 4], [9, 2]], on0: [[4, 2], [2, 3], [5, 3]], off1: [[12, 4], [13, 6], [11, 4], [12, 3]], off0: [[6, 2], [7, 3], [4, 1], [8, 2]] };
    var demo = function (i, easy) {
      var r = read(used[i], 'a lesson'), k = sort(used[i]), asked = rounds.concat(rounds[last].alt || []).map(function (o) { return String(o.on || o.off); });
      var p = (SIS[k] || []).filter(function (q) { return asked.indexOf(String(q)) < 0; })[i % 2] || (SIS[k] || []).filter(function (q) { return asked.indexOf(String(q)) < 0; })[0], o = p ? { hints: ['Count who is on the bus.'], trap: p[0] === (r.on ? p[0] + p[1] : p[0] - p[1]) ? 1 : p[0] } : used[i]; if (p) o[r.on ? 'on' : 'off'] = p;
      if (!p && easy) return null; var D = build(o, Math.min(i, last - 1), false, 'a lesson', true); D.same = !p; D.from = o; return D;
    };
    return { used: used, demo: demo, title: spec.title, emoji: spec.emoji || '🚌', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🚌', rounds: made };
  }
  S.shell.add('bus', bus);
})();
