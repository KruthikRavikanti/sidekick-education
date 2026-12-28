/* Sidekick game shell: pitstop. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, nice = K.nice;

  /* ------------------------------------------------------------------ pitstop
     Race day. The child's car starts at the back of the grid. Each round it comes into the pits and the crew
     chief calls out TWO jobs at once: which tires to bolt on, and how much fuel to put in. Both must be right
     before the car goes back out, and every good stop gains one place. After the last stop it takes the flag.
     Tapping the car swaps it for another one. That is the child's own choice and changes nothing else.

     Round keys: tires [numbers on the rack, 4 to 6], fit [the ones to bolt on], fuel (the right amount),
                 tank { min, max, step } (default 0 to 30 by 1), ask (both jobs, in words), unit (default ' L'),
                 trap { fit: [...] } or { fuel: n }: the known slip, on one job. The other job is done right.
                 why, win, say, hint or hints, tag.
                 tell: ['...', '...', '...'], what a tutor says: before the tires, before the fuel, and at the end.
                 demo: true for a pointing hand that does the whole stop once and puts it all back. Touching anything ends it.
                 (Every game opens with "Watch one first!" now, so it is off unless you ask for it.)
     Game keys:  title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6).
     The last round is the solo stop and may be { alt: [...] }. */
  function pitstop(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('pitstop', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], CARS = ['🏎️', '🚗', '🚙', '🛻', '🚓'], car = 0, INK = '#054a29';
    var rivals = ['🚕', '🚌', '🚐', '🚜', '🛵', '🚛'];
    var wheel = function (text, on) {
      return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:50%;background:' + (on ? '#ffd45c' : '#ffffff') + ';border:1.7cqw solid #2b2b33;box-shadow:0 .8cqw 0 ' + (on ? INK : '#8a8a96')
        + ';font-family:Fredoka,sans-serif;font-weight:700;font-size:4.4cqw;color:' + INK + ';cursor:pointer">' + text + '</div>';
    };
    var sameSet = function (a, b) { return a.slice().sort(function (x, y) { return x - y; }).join(',') === b.slice().sort(function (x, y) { return x - y; }).join(','); };

    function shape(o, name) {
      var num = function (v) { return typeof v === 'number' && isFinite(v); }, t = o.tank || {}, min = t.min == null ? 0 : t.min, max = t.max == null ? 30 : t.max, step = t.step || 1;
      if (o.ask == null) fail('pitstop', name + ' needs an `ask` that states both jobs');
      if (!Array.isArray(o.tires) || o.tires.length < 4 || o.tires.length > 6 || !o.tires.every(num) || o.tires.some(function (v, i) { return o.tires.indexOf(v) !== i; })) fail('pitstop', name + ' needs 4 to 6 different numbers in `tires`');
      if (!Array.isArray(o.fit) || !o.fit.length || o.fit.length === o.tires.length || !o.fit.every(function (v) { return o.tires.indexOf(v) >= 0; })) fail('pitstop', name + ' needs a `fit` list that is some, not all, of the tires');
      var n = (max - min) / step, on = function (v) { var k = (v - min) / step; return num(v) && Math.abs(k - Math.round(k)) < 1e-9 && k >= 1 && k <= n; };
      if (!num(min) || !num(max) || Math.abs(n - Math.round(n)) > 1e-9 || n < 5 || n > 40 || !on(o.fuel)) fail('pitstop', name + ' needs `fuel` on a `tank` scale of 5 to 40 steps, above its start');
      var tr = o.trap || {};
      if (tr.fit != null) { if (!Array.isArray(tr.fit) || !tr.fit.length || !tr.fit.every(function (v) { return o.tires.indexOf(v) >= 0; }) || sameSet(tr.fit, o.fit)) fail('pitstop', name + ' has a `trap.fit` that is not a different set of the tires'); }
      else if (!on(tr.fuel) || tr.fuel === o.fuel) fail('pitstop', name + ' needs a `trap`: { fit: [...] } or { fuel: n }');
    }

    function build(o, index, solo, name, example) {
      shape(o, name);
      var t = o.tank || {}, min = t.min == null ? 0 : t.min, max = t.max == null ? 30 : t.max, step = t.step || 1, unit = o.unit != null ? str(o.unit) : ' L', askText = str(o.ask);
      var keyOf = function (fit, fuel) { return fit.slice().sort(function (x, y) { return x - y; }).join(',') + '|' + nice(fuel); };
      var tr = o.trap, trapFit = tr.fit || o.fit, trapFuel = tr.fit ? o.fuel : tr.fuel, ans = keyOf(o.fit, o.fuel), trap = keyOf(trapFit, trapFuel);
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('pitstop', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onOut = null, onMissed = null;
      var made = function (stage) { var c = stage.get('chief'); return c ? c.data.made : null; };
      var path = function (fit, fuel) { return fit.map(function (v) { return { tap: 'tire' + o.tires.indexOf(v) }; }).concat([{ slide: 'pump', value: fuel }]); };
      var place = function (k) { return total + 1 - k; };   // the place the car holds after k good stops
      var nth = function (k) { return k === 1 ? '1st' : k === 2 ? '2nd' : k === 3 ? '3rd' : k + 'th'; };

      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var talk = function (easy) {
        var t = easy ? ['Job one. Tap every tire that fits.', 'Job two. Slide the pump to the right number.', 'Both jobs are done. Go go go!'] : o.tell || [askText.split('\n')[0], askText.split('\n').slice(1).join(' '), 'Both jobs are done.'];
        return path(o.fit, o.fuel).map(function (s, k) { return Object.assign(k === 0 ? { say: t[0] } : k === o.fit.length ? { say: t[1] } : {}, s); }).concat([{ wait: 200, say: t[2] }]);
      };

      return {
        id: 'stop' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Go go go!', scene: 'city', height: 124,
        say: o.say || (solo ? 'Last stop, all by yourself. Do both jobs, then press Go.'
          : index === 0 ? 'Two jobs: tap the tires to bolt on, slide the pump for fuel, then press Go.'
          : 'Back in the pits! Do both jobs, then press Go.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || 'Great stop!'),

        talk: talk, askNow: function () { return askText.replace(/\n/g, ' '); },
        setup: function (stage, sk) {
          var on = o.tires.map(function () { return false; }), tiles = [], grid = [], won = false, wave = 0, k;
          var chosen = function () { return o.tires.filter(function (v, i) { return on[i]; }); };
          // the pit lane: sky, grandstand, track and the painted pit box
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#bfe6ff 0%, #e4f5ff 15%, #5a5a66 15%, #50505c 100%)', round: 0, z: 1 });
          stage.sprite({ html: '<svg viewBox="0 0 100 8" preserveAspectRatio="none"><rect width="100" height="8" fill="#d6453c"/>' + Array.apply(null, Array(13)).map(function (_, i) { return '<rect x="' + (i * 8) + '" width="4" height="8" fill="#ffffff"/>'; }).join('') + '</svg>', w: 100, h: 2.6, x: 50, y: 19.6, z: 2 });
          stage.sprite({ html: '<svg viewBox="0 0 60 30"><rect x="1" y="1" width="58" height="28" rx="3" fill="none" stroke="#ffe066" stroke-width="1.2" stroke-dasharray="4 2.4"/></svg>', w: 60, h: 30, x: 50, y: 64, z: 2 });
          // the race: every car on the grid, in order. A good stop moves the child's car up one place.
          var spot = function (p) { return 12 + (total + 1 - p) * (76 / total); };
          for (k = 1; k <= total + 1; k++) if (k !== place(index)) grid.push(stage.sprite({ emoji: rivals[(k + 1) % rivals.length], size: 5, x: spot(k), y: 9.6, z: 3 }));
          var me = stage.sprite({ emoji: CARS[car], size: 6.6, x: spot(place(index)), y: 9.4, z: 4 });
          var flag = stage.sprite({ emoji: '🏁', size: 5.4, x: 95, y: 9.4, z: 3 });
          var board = stage.label({ text: nth(place(index)) + ' place', x: 12, y: 4, size: 3, card: true, z: 5 });
          sk.every(2400, function () { if (!won) grid.forEach(function (g, i) { g.moveTo(g.x, 9.6 + ((i + Math.round(Date.now() / 2400)) % 2 ? 0.7 : -0.7)); }); });
          // the crew chief calls the two jobs
          stage.block({ x: 3, y: 23, w: 94, h: 21, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 2 });
          var chief = stage.sprite({ id: 'chief', emoji: '🧑‍🔧', size: 9, x: 11, y: 33.5, z: 5, float: true, label: 'The crew chief', data: { made: null } });
          var mood = stage.sprite({ emoji: '💭', size: 4.4, x: 17, y: 26.4, z: 6 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 58, y: 33.3, w: 74, size: 3.6, z: 3 });
          var ride = stage.sprite({ id: 'car', emoji: CARS[car], size: 24, x: 50, y: 63, z: 6, float: true, label: 'Your car. Tap to change it.', tap: function (s) { car = (car + 1) % CARS.length; s.set({ emoji: CARS[car] }).spin(); me.set({ emoji: CARS[car] }); } });
          stage.sprite({ emoji: '🚧', size: 5.4, x: 8, y: 76, z: 3 });
          var live = stage.label({ id: 'live', text: '', x: 50, y: 119.4, size: 3.4, card: true, z: 3 });

          // job one: the tire rack. Job two: the fuel pump, which slides along its gauge.
          stage.label({ text: 'Tires', card: true, size: 3, x: 26, y: 83.5, z: 3 });
          o.tires.forEach(function (v, i) {
            tiles.push(stage.sprite({ id: 'tire' + i, html: wheel(nice(v), false), w: 12.4, h: 12.4, x: 11 + (i % 3) * 14.6, y: 93 + Math.floor(i / 3) * 13.6, z: 9, kind: 'tire', label: 'Tire ' + nice(v),
              tap: function (s) { stopDemo(); on[i] = !on[i]; s.set({ html: wheel(nice(v), on[i]), w: 12.4, h: 12.4 }).spin(); touched(); } }));
          });
          stage.label({ text: 'Fuel', card: true, size: 3, x: 75, y: 83.5, z: 3 });
          var n = Math.round((max - min) / step);
          stage.block({ x: 53.5, y: 89, w: 44, h: 24, color: 'rgba(255,255,255,.94)', round: 3, z: 2 });   // a light plate, so the gauge can be read on the dark road
          stage.track({ id: 'gauge', x: 57, y: 101, w: 37, min: min, max: max, step: step, labelEvery: n > 12 ? Math.round(n / 6) : 1 });
          var pump = stage.marker({ id: 'pump', track: 'gauge', value: min, emoji: '⛽', size: 9, dy: -6.5, label: 'The fuel pump' });
          var touched = function () {
            wave += 1; chief.data.made = keyOf(chosen(), pump.value);
            feel(chosen().length || pump.value !== min ? '👀' : '💭'); ask.set(askText);
            live.set('Tires: ' + (chosen().length ? chosen().map(nice).join(', ') : 'none yet') + '   Fuel: ' + nice(pump.value) + unit);
          };
          stage.on('change', function () { if (demoing && pump.value !== min) stopDemo(); if (!won) touched(); });
          touched(); feel('💭');

          // watch first, then your turn: on the first stop a pointing hand does the whole stop once, slowly, and then
          // everything is put back for the child. Touching anything ends the demo at once.
          var demoing = false, hand = null, ghost = null, banner = null, demoId = 0;
          var stopDemo = function () {
            if (!demoing) return;
            demoing = false; demoId += 1;
            if (hand) { hand.remove(); hand = null; } if (ghost) { ghost.remove(); ghost = null; } if (banner) { banner.remove(); banner = null; }
            pump.show(); tiles.forEach(function (tl, i) { tl.set({ html: wheel(nice(o.tires[i]), on[i]), w: 12.4, h: 12.4 }); });
            ask.set(askText); feel('💭');
          };
          if (!solo && o.demo) (function () {
            var mine = (demoId += 1), t = 700, gx = function (v) { return 57 + ((v - min) / (max - min)) * 37; }, at = function (ms, fn) { sk.after(ms, function () { if (demoing && mine === demoId && !won) fn(); }); };
            var flag = function (text) { if (banner) banner.remove(); banner = stage.sprite({ html: '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#ffd45c;border:.4cqw solid ' + K.EDGE + ';border-radius:99px;color:' + INK + ';font:700 3.6cqw/1 Fredoka,sans-serif;white-space:nowrap">' + text + '</div>', w: 34, h: 7, x: 50, y: 49.5, z: 30 }); banner.el.style.pointerEvents = 'none'; banner.pop(); };
            demoing = true; pump.hide();
            hand = stage.sprite({ emoji: '👆', size: 9, x: 50, y: 78, z: 31 }); hand.el.style.pointerEvents = 'none';
            ghost = stage.sprite({ emoji: '⛽', size: 9, x: gx(min), y: 94.5, z: 20 }); ghost.el.style.pointerEvents = 'none';
            flag('Watch first'); ask.set('Watch me do this stop. First, every tire that fits.');
            o.fit.forEach(function (v) {
              var i = o.tires.indexOf(v), tx = 11 + (i % 3) * 14.6, ty = 93 + Math.floor(i / 3) * 13.6;
              at(t, function () { hand.moveTo(tx + 3, ty + 6); });
              at(t + 450, function () { tiles[i].set({ html: wheel(nice(v), true), w: 12.4, h: 12.4 }).spin(); });
              t += 950;
            });
            at(t, function () { ask.set('Then I slide the pump to the right fuel.'); hand.moveTo(gx(min) + 3, 101); });
            at(t + 700, function () { hand.moveTo(gx(o.fuel) + 3, 101); ghost.moveTo(gx(o.fuel), 94.5); });
            at(t + 1900, function () { ask.set('Both jobs done. Then I press Go.'); hand.moveTo(22, 118); });
            at(t + 3300, function () { stopDemo(); flag('Your turn!'); demoing = false; ask.set('Now you do it. ' + askText); var b = banner; sk.after(2200, function () { if (b && banner === b) { b.remove(); banner = null; } if (!won) ask.set(askText); }); });
          })();

          var mark = function (good) { if (!example && tally[index] === undefined) tally[index] = good; };
          onMissed = function () {
            if (won) return;
            stopDemo(); var mine = (wave += 1), tiresOff = !sameSet(chosen(), o.fit), fuelOff = pump.value !== o.fuel;
            mark(false); feel('🤔'); ride.shake();
            // the miss lands on the job that is off: that part of the pit box shakes, and the chief says which one
            if (tiresOff) tiles.forEach(function (tl) { tl.shake(); });
            if (fuelOff) pump.shake();
            ask.set(solo ? 'Not ready yet. Check both jobs.' : tiresOff && fuelOff ? 'Hold on! Check the tires and the fuel.' : tiresOff ? 'Hold on! The fuel is good. Check the tires.' : 'Hold on! The tires are good. Check the fuel.');
            sk.after(2600, function () { if (mine !== wave || won) return; ask.set(askText); });
          };
          onOut = function () {
            stopDemo(); if (banner) { banner.remove(); banner = null; } won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉');
            var now = place(index + 1), last = index === total - 1;
            ask.set(last ? 'Go go go! You take the lead!' : 'Go go go! Up to ' + nth(now) + ' place!');
            // the wow moment: the car screams out of the pit box and overtakes on the board at the top
            ride.float(false); tiles.forEach(function (tl, i) { if (on[i]) sk.after(60 * i, function () { tl.moveTo(34 + (i % 2) * 32, 70); }); });
            [0, 1, 2].forEach(function (i) { sk.after(140 * i, function () { var puff = stage.sprite({ emoji: '💨', size: 7, x: 30 - i * 6, y: 62, z: 7 }); puff.moveTo(16 - i * 6, 58); sk.after(520, function () { puff.remove(); }); }); });
            if (!example) sk.after(520, function () { ride.moveTo(128, 63); tiles.forEach(function (tl, i) { if (on[i]) tl.hide(); }); });
            sk.after(900, function () { me.moveTo(spot(now), 9.4); me.pop(); board.set(nth(now) + ' place'); grid.forEach(function (g) { if (Math.abs(g.x - spot(now)) < 1) g.moveTo(spot(now + 1), 9.6); }); });
            stage.burst(50, 62, ['⭐', '✨', '💨']);
            if (last) sk.after(1900, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              me.moveTo(92, 9.4); flag.pop(); stage.sprite({ emoji: '🏆', size: 22, x: 50, y: 64, z: 22 }).pop();
              ask.set('You win the race! ' + first + ' of ' + total + ' stops right the first time.'); stage.burst(50, 60, ['🎉', '🏁', '⭐']); sk.confetti();
            });
          };
        },

        check: function (stage) { return made(stage) === ans; },
        solution: function () { return path(o.fit, o.fuel); },
        mistakes: [{
          tag: tag,
          when: function (stage) { return made(stage) === trap; },
          say: str(o.why || 'One of the two jobs is off. Read the call again.'),
          steps: function () { return path(trapFit, trapFuel); }
        }],
        onWin: function () { if (onOut) onOut(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var v = made(stage); return v != null && v !== keyOf([], min); }
      };
    }

    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && true; })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🏎️', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('pitstop', pitstop);
})();
