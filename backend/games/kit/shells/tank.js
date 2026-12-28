/* Sidekick game shell: tank. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ tank
     An aquarium, for volume. A tank is cubes of water stacked in layers, drawn so the child can see three sides.

       room:  24            "This fish needs 24 cubes of water. Build its tank!" The child sets how wide, how deep
                            and how tall with three pairs of buttons, and the tank grows cube by cube. ANY tank that
                            holds 24 is right. `tall: 2` adds "It must be 2 tall."
       count: [w, d, h]     A full tank is shown. The child buys cubes of water for it in tens and ones. A "lift"
                            button pulls the layers right apart so every cube of every layer can be seen.

     A miss plays out. In a build round the robot reads the tank back ("2 x 3 x 2 = 12. The fish needs 24!"). In a
     count round the water is poured: too little leaves the top of the tank dry, too much spills.
     The game starts with play: pick a sea animal and feed it three times (`play: false` skips it).
     Something to keep: every tank filled adds the animal to the row at the top.

     Teaching fades. `teach: 2` (round 1): the tank says its three numbers and what they come to. `teach: 1` (round 2):
     the three numbers only. After that nothing is written until a miss.

     Round keys: room (2 to 60, and it must fit: up to 5 wide, 4 deep, 5 tall), tall; or count ([wide, deep, tall]);
                 trap (room: [wide, deep, tall] of the tank in the known slip; count: a number), teach, ask, why, win,
                 say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no feeding), rounds (3 to 6).
                 To re-theme: fish ['🐟', ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
  var MW = 5, MD = 4, MH = 5;
  function tank(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('tank', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], kind = 0, FISH = K.themed(spec.fish, ['🐟', '🦀', '🐢', '🐚', '🦆', '🐸']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var dimsOk = function (t) { return Array.isArray(t) && t.length === 3 && whole(t[0]) && whole(t[1]) && whole(t[2]) && t[0] >= 1 && t[0] <= MW && t[1] >= 1 && t[1] <= MD && t[2] >= 1 && t[2] <= MH; };
    var taps = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };

    function read(o, name) {
      var r;
      if (o.room != null) {
        var w, d, h, found = null;
        for (h = 1; h <= MH && !found; h++) for (w = 1; w <= MW && !found; w++) for (d = 1; d <= MD && !found; d++) if (w * d * h === o.room && (o.tall == null || h === o.tall) && w >= d) found = [w, d, h];
        if (!whole(o.room) || !found) fail('tank', name + ' needs a `room` that some tank up to 5 wide, 4 deep and 5 tall can hold' + (o.tall != null ? ' at ' + o.tall + ' tall' : ''));
        if (!dimsOk(o.trap) || (o.trap[0] * o.trap[1] * o.trap[2] === o.room && (o.tall == null || o.trap[2] === o.tall)) || String(o.trap) === '1,1,1') fail('tank', name + ' needs a `trap`: [wide, deep, tall] that is not a right answer');
        r = { build: true, room: o.room, tall: o.tall == null ? null : o.tall, sample: o.sample || found, trap: o.trap };
      } else if (dimsOk(o.count)) {
        var v = o.count[0] * o.count[1] * o.count[2];
        if (!whole(+o.trap) || +o.trap < 1 || +o.trap > 199 || +o.trap === v) fail('tank', name + ' needs a `trap` number that is not the answer');
        r = { build: false, dims: o.count, ans: v, trap: +o.trap };
      } else fail('tank', name + ' needs `room`: a number or `count`: [wide, deep, tall]');
      return r;
    }
    // the lesson: the hand works layer by layer. how: what to do (the example that opens the game). lines: why it works
    function teachIt(r) {
      var t = r.build ? r.sample : r.dims, a = t[0] * t[1], h = t[2], by = [], i; for (i = 1; i <= h; i++) by.push(i * a);
      var up = h + (h === 1 ? ' layer: ' : ' layers: ') + by.join(', ') + '.';
      if (r.build) return { plan: null, how: ['Wide and deep make the bottom layer.', { at: t[0] + t[1] - 2, say: 'Tall stacks more layers. Stop at ' + r.room + ' cubes.' }],
        lines: ['Start with one layer. ' + t[0] + ' wide and ' + t[1] + ' deep is ' + a + ' cubes.', { at: t[0] + t[1] - 2, say: 'Now stack it. Every layer adds ' + a + ' more.' }, { at: t[0] + t[1] + h - 3, say: up + ' So ' + t.join(' × ') + ' = ' + r.room + '.' }] };
      return { plan: [{ tap: 'lift' }].concat(by.map(function () { return { tap: 'one', times: a }; })), how: ['Lift pulls the layers apart, so no cube can hide.', { at: 1, say: 'Now buy one water for every cube.' }],
        lines: ['Some cubes hide in the back. Lift shows them all.', { at: 1, say: 'One layer is ' + t[0] + ' × ' + t[1] + ': ' + a + ' cubes. Every layer is the same.' }, { at: 1 + r.ans, say: up + ' So ' + r.ans + ' cubes.' }] };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Full help, and nothing in it is counted
      var r = read(o, name), onDone = null, onMissed = null;
      var teach = demo ? 2 : solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = index === 0 && !solo && !demo && spec.play !== false, opened = false, again = false, TODO = (r.build ? 'Build a tank that holds the cubes.' : 'Buy water for every cube.');
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('tank', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askFor = function () { return str(o.ask || (r.build ? FISH[kind] + ' needs ' + r.room + ' cubes.' + (r.tall != null ? ' ' + r.tall + ' tall!' : ' Build it!') : 'How many cubes fill it?')); };
      var dimSteps = function (t) { return taps('moreW', t[0] - 1).concat(taps('moreD', t[1] - 1), taps('moreH', t[2] - 1)); };
      var numSteps = function (n) { return taps('ten', Math.floor(n / 10)).concat(taps('one', n % 10)); };
      var steps = function (slip) { return (gate0 && !again ? [{ tap: 'pick1' }, { tap: 'pet', times: 3 }] : []).concat(r.build ? dimSteps(slip ? r.trap : r.sample) : numSteps(slip ? r.trap : r.ans)); };
      var L = teachIt(r);
      return {
        demo: !!demo, how: L.how, lines: L.lines, askNow: function () { return r.build ? 'A sea friend needs ' + r.room + ' cubes of water.' + (r.tall != null ? ' The tank must be ' + r.tall + ' tall.' : '') : 'How many cubes fill it?'; },
        id: 'tank' + (index + 1), phase: solo ? 'solo' : 'guided', action: r.build ? 'Fill it!' : 'Pour!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last tank. You can do it!' : (gate0 ? 'Pick a friend. Feed it! Then ' : '') + (r.build ? (gate0 ? 'build' : 'Build') + ' a tank that holds the cubes.' : (gate0 ? 'buy' : 'Buy') + ' water for every cube.')),
        gated: gate0, opening: 2, comeBack: function () { if (!opened) return; again = this.back = true; if (!o.say) this.say = TODO; },   // after a lesson the opening step is not asked again, if the child has done it
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.build ? 'Yes! That tank holds ' + r.room + '.' : 'Yes! ' + r.dims[0] + ' × ' + r.dims[1] + ' × ' + r.dims[2] + ' = ' + r.ans + '.')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, fed = 0, dm = r.build ? [1, 1, 1] : r.dims.slice(), n = 0, hist = [], lifted = false, poured = false, moved = false, won = false, wave = 0, help = false, k;
          var started = function () { return step === 2; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#d9f3ff 0%, #c4ebff 70%, #f1dfb3 70%, #e6cf97 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🐬', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The dolphin' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a friend!', 'Feed it! Tap 3 times.'];
          var ask = stage.label({ id: 'ask', text: started() ? askFor() : LINES[step], x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { key: '1,1,1', n: 0, moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var view = stage.sprite({ html: '', w: 100, h: 66, x: 50, y: 59, z: 3, label: 'The tank' }); view.el.style.pointerEvents = 'none';
          var geo = null, viewSvg = function () {
            // cubes drawn back to front so three faces of the stack show. In a count round, `lifted` pulls the layers apart.
            var w = dm[0], d = dm[1], h = dm[2], slab = lifted ? (w + d) * 0.5 : 0, u = Math.min(9, 62 / (0.87 * (w + d)), (60 - (h - 1) * (lifted ? 1.4 : 0)) / ((w + d) * 0.5 + h + (h - 1) * slab)), gap = lifted ? slab * u + 1.4 : 0, ux = u * 0.87, uy = u * 0.5, out = '', i, j, kk;
            var ox = 50 + (d - w) * ux / 2, oy = 33 - ((w + d) * uy - h * u - (h - 1) * gap) / 2;
            var pt = function (a, b, c, lift) { return (ox + (a - b) * ux).toFixed(2) + ',' + (oy + (a + b) * uy - c * u - lift).toFixed(2); };
            var full = r.build ? w * d * h : poured || (demo && !won) ? Math.min(n, w * d * h) : w * d * h, dry = !r.build && poured && n < w * d * h;
            geo = { ox: ox, top: 26 + oy - h * u - (h - 1) * gap, foot: ox + (w - d) * ux, low: 26 + oy + (w + d) * uy, a: ox - d * ux, b: ox + w * ux, k: uy / ux };
            for (j = 0; j < h; j++) for (kk = 0; kk < d; kk++) for (i = 0; i < w; i++) {
              var idx = j * w * d + kk * w + i, wet = idx < full, lift = j * gap, P = function (a, b, c) { return pt(a, b, c, lift); };
              var top = wet ? '#9fe0ff' : dry ? '#ffd9cf' : '#eef7fb', left = wet ? '#57b9ea' : dry ? '#f3b3a3' : '#d7e6ee', right = wet ? '#3f93d2' : dry ? '#e2907c' : '#c3d6e0', st = 'stroke="' + K.LINE + '" stroke-width=".28" stroke-linejoin="round"';
              out += '<polygon points="' + P(i, kk, j + 1) + ' ' + P(i + 1, kk, j + 1) + ' ' + P(i + 1, kk + 1, j + 1) + ' ' + P(i, kk + 1, j + 1) + '" fill="' + top + '" ' + st + '/>'
                + '<polygon points="' + P(i, kk + 1, j + 1) + ' ' + P(i + 1, kk + 1, j + 1) + ' ' + P(i + 1, kk + 1, j) + ' ' + P(i, kk + 1, j) + '" fill="' + left + '" ' + st + '/>'
                + '<polygon points="' + P(i + 1, kk, j + 1) + ' ' + P(i + 1, kk + 1, j + 1) + ' ' + P(i + 1, kk + 1, j) + ' ' + P(i + 1, kk, j) + '" fill="' + right + '" ' + st + '/>';
            }
            return '<svg viewBox="0 0 100 66" style="width:100%;height:100%">' + (started() ? out : '') + '</svg>';
          };
          var note = stage.sprite({ html: '', w: 80, h: 8, x: 50, y: 92.5, z: 8, label: 'What the tank holds' }); note.el.style.pointerEvents = 'none';
          var pet = stage.sprite({ id: 'pet', emoji: FISH[kind], size: 9.6, x: 86, y: 34, z: 7, hidden: gate, float: true, label: 'Your sea friend', tap: function (sp) {
            if (step !== 1) { if (started() && !won) sp.pop(); return; }
            fed += 1; sp.pop(); sound('pop'); stage.burst(86, 30, ['💧']);
            if (fed >= 3) { step = 2; opened = true; sound('ding'); feel('😍'); keys.forEach(function (s) { s.show(); }); ask.set(askFor()); if (made[index].started) made[index].started(); } draw();
          } });
          var keys = [], key = function (id, text, x, w, hot, label, fn, size) { var sp = stage.sprite({ id: id, html: tile(text, hot, size || 4.6), w: w, h: 12, x: x, y: 104, z: 9, hidden: gate, label: label, tap: function () { if (won || !started()) return; fn(); } }); keys.push(sp); return sp; };
          var outs = [];
          if (r.build) {
            [['w', 'wide', 0], ['d', 'deep', 1], ['h', 'tall', 2]].forEach(function (g, gi) {
              var x0 = 4 + gi * 31.4, turn = function (dv) { var lim = [MW, MD, MH][g[2]], next = dm[g[2]] + dv; if (next < 1 || next > lim) { view.shake(); sound('no'); return; } dm[g[2]] = next; moved = true; wave += 1; ask.set(askFor()); draw(); view.pop(); sound(dv > 0 ? 'pop' : 'tick'); };
              key('less' + g[0].toUpperCase(), '−', x0 + 4.9, 9.8, false, 'Less ' + g[1], function () { turn(-1); });
              var out = stage.sprite({ html: '', w: 10.6, h: 12, x: x0 + 15.1, y: 104, z: 8, hidden: gate }); out.el.style.pointerEvents = 'none'; keys.push(out); outs.push(out);
              key('more' + g[0].toUpperCase(), '+', x0 + 25.3, 9.8, true, 'More ' + g[1], function () { turn(1); });
            });
          } else {
            key('lift', '↕ Lift', 13, 22, false, 'Pull the layers apart, or push them back', function () { lifted = !lifted; draw(); view.pop(); sound('pop'); }, 4);
            var buy = function (dv) { if (n + dv > 199) { sound('no'); return; } hist.push(n); n += dv; moved = true; poured = false; wave += 1; ask.set(askFor()); draw(); sound('pop'); };
            key('ten', '💧×10', 39, 24, true, 'Ten cubes of water', function () { buy(10); }, 4); key('one', '💧', 63, 16, true, 'One cube of water', function () { buy(1); });
            key('undo', '↩', 85, 16, false, 'Take the last cubes back', function () { if (!hist.length) { sound('no'); return; } n = hist.pop(); moved = n > 0; poured = false; wave += 1; ask.set(askFor()); draw(); sound('tick'); });
          }
          // a tap on the picture buys one water, and it has to land on the cubes
          if (!r.build) K.touch(stage, { x: 3, y: 28, w: 94, h: 60, z: 9, on: function () { return started() && !won; }, tap: function (x, y) { return geo && x > geo.a && x < geo.b && y > geo.top + Math.abs(x - geo.ox) * geo.k && y < geo.low - Math.abs(x - geo.foot) * geo.k ? 'one' : null; } });
          var bag = r.build ? null : stage.sprite({ html: '', w: 50, h: 9.6, x: 50, y: 117, z: 8, hidden: gate }); if (bag) { bag.el.style.pointerEvents = 'none'; keys.push(bag); }
          var dots = [];
          if (gate) FISH.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 106, z: 12, label: 'Pick this sea friend', tap: function () {
              if (step !== 0) return; kind = i; step = 1; dots.forEach(function (dd) { dd.hide(); }); pet.set({ emoji: FISH[kind] }); pet.show(); pet.pop(); sound('ding'); ask.set(LINES[1]); draw();
            } }));
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : FISH[kind], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Tank ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            view.set({ html: viewSvg(), w: 100, h: 66 });
            var box = function (t) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:2cqw;font:700 4.6cqw/1 Fredoka,sans-serif;color:' + INK + '">' + t + '</div>'; };
            outs.forEach(function (sp, i) { sp.set({ html: box(dm[i] + '<span style="font-size:2.3cqw;margin-top:.3cqw">' + ['wide', 'deep', 'tall'][i] + '</span>'), w: 10.6, h: 12 }); });
            var show = started() && (teach >= 1 || help);
            note.set({ html: show ? '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:700 3.8cqw/1 Fredoka,sans-serif;color:' + INK + '">' + dm[0] + ' × ' + dm[1] + ' × ' + dm[2] + (r.build && (teach >= 2 || help) ? ' = ' + dm[0] * dm[1] * dm[2] : '') + '</div>' : '', w: 80, h: 8 });
            if (bag) bag.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:1.6cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.8cqw/1 Fredoka,sans-serif;color:#ffd45c"><span style="font-size:4.2cqw">💧</span>' + (n || '?') + '</div>', w: 50, h: 9.6 });
            state.data.key = String(dm); state.data.n = n; state.data.moved = moved; state.data.started = started();
            var at = null, i;
            if (!solo && !won && !poured && !demo) {
              if (step === 0) at = [15, 113]; else if (step === 1) at = [90, 42];
              else if (r.build) { if (teach >= 2) { for (i = 0; i < 3; i++) if (dm[i] !== r.sample[i]) { at = [4 + i * 31.4 + (dm[i] < r.sample[i] ? 25.3 : 4.9) + 3, 111]; break; } } else if (!moved) at = [32.3, 111]; }
              else if (!moved) at = [teach >= 1 && !lifted ? 17 : 43, 111];
            }
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1);
            mark(false); sound('no'); help = true; feel('🤔'); host.shake();
            if (r.build) { draw(); view.shake(); ask.set(solo ? 'That tank does not fit!' : r.tall != null && dm[2] !== r.tall ? 'It is ' + dm[2] + ' tall. It must be ' + r.tall + '!' : dm[0] + ' × ' + dm[1] + ' × ' + dm[2] + ' = ' + dm[0] * dm[1] * dm[2] + '. ' + FISH[kind] + ' needs ' + r.room + '!'); sk.after(4200, function () { if (mine !== wave || won) return; ask.set(askFor()); }); return; }
            poured = true; draw(); view.pop(); if (n > r.ans) stage.burst(50, 40, ['💦', '💦']);
            ask.set(solo ? (n < r.ans ? 'Not enough water!' : 'It spilled!') : n < r.ans ? (r.ans - n) + (r.ans - n === 1 ? ' cube short!' : ' cubes short!') : (n - r.ans) + (n - r.ans === 1 ? ' spills out! 💦' : ' spill out! 💦'));
            sk.after(4400, function () { if (mine !== wave || won) return; poured = false; draw(); ask.set(askFor()); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; poured = true; lifted = false; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: FISH[kind] }).pop();
            draw(); view.pop(); pet.moveTo(50, 52); pet.pop(); stage.burst(50, 52, ['💧', '✨', FISH[kind]]);
            ask.set((r.build ? r.room : r.ans) + ' cubes. Splash! ' + FISH[kind]);
            if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('All tanks full! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', FISH[kind], '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); if (!d || !d.data.started) return false; if (!r.build) return d.data.n === r.ans; var t = d.data.key.split(',').map(Number); return t[0] * t[1] * t[2] === r.room && (r.tall == null || t[2] === r.tall); },
        solution: function () { return demo && L.plan ? L.plan : steps(false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && (r.build ? d.data.key === String(r.trap) : d.data.n === r.trap)); },
          say: str(o.why || (r.build ? 'Count the cubes in one layer. Then times how many layers.' : 'Some cubes are hidden. Count one layer, then every layer.')),
          steps: function () { return steps(true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
    }
    var used = [], last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister tank for a lesson: two layers or more, and a size this game does not ask
    var demo = function (i) {
      var r = read(used[i], 'a lesson'), t = r.tall || 3, asked = used.map(function (q) { return String(q.room || q.count); }), o = null;
      (i % 2 ? [[2, 2, t], [3, 2, t], [3, 3, t]] : [[3, 2, t], [2, 2, t], [3, 3, t]]).forEach(function (q) { var v = q[0] * q[1] * q[2]; if (o || asked.indexOf(r.build ? String(v) : String(q)) >= 0) return; o = r.build ? { room: v, sample: q, trap: [1, 1, q[2] === 5 ? 4 : 5] } : { count: q, trap: 1 }; if (r.tall != null) o.tall = r.tall; o.hints = ['One layer first.']; });
      var D = build(o || used[i], Math.min(i, last - 1), false, 'a lesson', true); D.same = !o; return D;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🐟', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🐟', rounds: made };
  }
  S.shell.add('tank', tank);
})();
