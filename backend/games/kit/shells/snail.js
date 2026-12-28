/* Sidekick game shell: snail. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ snail
     A garden path from 0 to 1, for decimals. Two jobs, both written in hundredths so 0.5 and 0.50 are one place.

       go:   0.35           "Go to 0.35!" The child's racer starts at 0 and moves with a big hop (0.1) and a small
                            step (0.01). A lens over the path shows the tenth the racer is in, cut into ten small
                            steps. `show: 'fraction'` writes the target as 35/100 (or 3/10).
       race: [0.5, 0.25, 0.4, 0.09]
                            Four racers, each with a number card. "Who goes the furthest?" The child gives the prize
                            to one, then the race is run and every racer slides as far as its number.
                            `ends: true` asks for two picks: first place, then last place.

     A miss plays out. On the path a leaf pops up at the real spot and the racer's own spot is read out. In a race
     the racers run and the child sees who really goes furthest, with every card read in hundredths (0.5 is 0.50).
     The game starts with play. Path games: pick a racer and wake it with three taps. Race games: pick a prize and
     ring the start bell three times (`play: false` skips it). Something to keep: a sticker for every round.

     Teaching fades. `teach: 2` (round 1): every tenth is numbered, the racer's spot is read out, race cards also
     show hundredths. `teach: 1` (round 2): tenths are numbered and the lens ends are labelled, race lanes get tenth marks. After that only 0,
     0.5 and 1 are written until a miss.

     Round keys: go (0.01 to 0.99), show ('fraction'); or race ([3 or 4 different numbers]), ends;
                 trap (go: a number that is not the target; race: which racer, 1 to 4, in the known slip),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6).
                 To re-theme: racers ['🐌', ...] (six), prizes ['🏆', ...] (six).
     The last round is the solo one and may be { alt: [...] }. A race game's solo round should use `ends: true`
     so that a lucky tap is not enough. */
  function snail(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('snail', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], kind = 0;
    var RACERS = K.themed(spec.racers, ['🐌', '🐢', '🐞', '🦀', '🐸', '🐇']), PRIZES = K.themed(spec.prizes, ['🏆', '⭐', '💎', '💖', '🌟', '💛']);
    var hund = function (v) { var n = Math.round(v * 100); return typeof v === 'number' && Math.abs(v * 100 - n) < 1e-6 ? n : NaN; };
    var fmt = function (n) { return n >= 100 ? '1' : n === 0 ? '0' : n % 10 === 0 ? '0.' + n / 10 : '0.' + (n < 10 ? '0' : '') + n; };
    var two = function (n) { return n >= 100 ? '1.00' : '0.' + (n < 10 ? '0' : '') + n; };
    var same = function (n) { return two(n) === fmt(n) ? '' : ' It is ' + two(n) + '.'; };
    var frac = function (n) { return n % 10 === 0 ? '{' + n / 10 + '/10}' : '{' + n + '/100}'; };

    function read(o, name) {
      if (o.go != null) {
        var g = hund(o.go), t = hund(o.trap);
        if (!(g >= 1 && g <= 99)) fail('snail', name + ' needs `go` between 0.01 and 0.99, in hundredths');
        if (!(t >= 1 && t <= 100) || t === g) fail('snail', name + ' needs a `trap`: a number on the path that is not the target');
        return { path: true, go: g, trap: t, fraction: o.show === 'fraction' };
      }
      if (Array.isArray(o.race)) {
        var vals = o.race.map(hund), i, j, win = 0, lose = 0;
        if (vals.length < 3 || vals.length > 4) fail('snail', name + ' needs 3 or 4 numbers in `race`');
        for (i = 0; i < vals.length; i++) { if (!(vals[i] >= 1 && vals[i] <= 100)) fail('snail', name + ' has a race number that is not 0.01 to 1'); for (j = 0; j < i; j++) if (vals[j] === vals[i]) fail('snail', name + ' has two racers with the same number'); if (vals[i] > vals[win]) win = i; if (vals[i] < vals[lose]) lose = i; }
        if (!(o.trap >= 1 && o.trap <= vals.length) || o.trap % 1 || o.trap - 1 === win) fail('snail', name + ' needs a `trap`: which racer (1 to ' + vals.length + ') the known slip picks, and not the winner');
        return { path: false, vals: vals, win: win, lose: lose, trap: o.trap - 1, ends: !!o.ends };
      }
      fail('snail', name + ' needs `go`: a number or `race`: [numbers]');
    }
    var first = read(rounds[0].alt ? rounds[0].alt[0] : rounds[0], 'round 1'), pathGame = first.path, PICKS = pathGame ? RACERS : PRIZES;

    // the lesson: how (what to do, for the example that opens the game) and lines (why it works), made from the numbers of the round
    function teachIt(r) {
      if (!r.path) {
        var all = r.vals.map(two).join(', ');
        return { how: ['The number says how far each one goes. Tap the biggest.', { at: 1, say: r.ends ? 'Now tap the smallest. It comes last.' : 'It gets the prize. Now let them race!' }],
          lines: ['Read them all in hundredths: ' + all + '.', { at: 1, say: r.vals[r.win] + ' hundredths is the most. So ' + fmt(r.vals[r.win]) + ' goes the furthest.' }].concat(r.ends ? [{ at: 2, say: r.vals[r.lose] + ' hundredths is the least. So ' + fmt(r.vals[r.lose]) + ' comes last.' }] : [{ at: 1, say: 'A longer number is not always a bigger one.' }]) };
      }
      var g = r.go, t = Math.floor(g / 10), h = g % 10, hops = t + (t === 1 ? ' big hop' : ' big hops'), small = h + (h === 1 ? ' small step' : ' small steps'), l;
      if (r.fraction) l = !h ? ['Look under the line: 10. So count big hops.', { at: t, say: hops + ': ' + t + ' tenths. That is ' + fmt(g) + '.' }] : !t ? ['Look under the line: 100. So count small steps.', { at: h, say: small + ': ' + h + ' hundredths. That is ' + fmt(g) + '.' }]
        : ['100 under the line: ' + g + ' small steps. Ten of them make a hop.', { at: t, say: hops + ' is ' + t * 10 + '. Now ' + h + ' more.' }, { at: t + h, say: g + ' hundredths. That is ' + fmt(g) + '.' }];
      else l = !h ? ['The path is cut in ten parts. A big hop is one part: 0.1.', { at: t, say: hops + ' is ' + fmt(g) + '. ' + two(t) + ' is only ' + t + ' small step' + (t === 1 ? '.' : 's.') }] : !t ? ['The 0 after the point says: no big hops.', { at: h, say: small + ': ' + h + ' hundredths. That is ' + fmt(g) + '.' }]
        : ['The first digit after the point: ' + hops + '.', { at: t, say: 'The next digit: ' + small + '.' }, { at: t + h, say: t + (t === 1 ? ' tenth' : ' tenths') + ' and ' + h + (h === 1 ? ' hundredth' : ' hundredths') + ' make ' + fmt(g) + '.' }];
      return { lines: l, how: ['A hop is big: one tenth, 0.1. A step is tiny: 0.01.', { at: Math.max(1, t), say: h && t ? 'The box on top zooms in on the tiny steps.' : 'Go to the number on the card. Then stop.' }] };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Full help, and nothing in it is counted
      var r = read(o, name), onDone = null, onMissed = null;
      var teach = demo ? 2 : solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = index === 0 && !solo && !demo && spec.play !== false, opened = false, again = false, TODO = (r.path ? 'Hop to the number on the card.' : 'Give the prize to the racer that goes the furthest.');
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('snail', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askFor = function () { return str(o.ask || (r.path ? 'The leaf is at ' + (r.fraction ? frac(r.go) : fmt(r.go)) + '. Hop there!' : r.ends ? 'Tap first. Then tap last.' : 'Who goes the furthest?')); };
      var other = function () { return r.trap === r.lose ? r.win : r.lose; };
      var steps = function (slip) {
        var out = gate0 && !again ? [{ tap: 'pick1' }, { tap: r.path ? 'pet' : 'bell', times: 3 }] : [], n;
        if (r.path) { n = slip ? r.trap : r.go; if (n >= 10) out.push({ tap: 'hop', times: Math.floor(n / 10) }); if (n % 10) out.push({ tap: 'step', times: n % 10 }); }
        else { out.push({ tap: 'r' + ((slip ? r.trap : r.win) + 1) }); if (r.ends) out.push({ tap: 'r' + ((slip ? other() : r.lose) + 1) }); }
        return out;
      };
      var L = teachIt(r);
      return {
        demo: !!demo, askNow: function () { return askFor().replace(/[{}]/g, ''); }, how: L.how, lines: L.lines,
        id: 'snail' + (index + 1), phase: solo ? 'solo' : 'guided', action: r.path ? 'Here!' : 'Race!', scene: 'paper', height: r.path ? 124 : 116,
        say: o.say || (solo ? 'Last one. You can do it!' : r.path ? (gate0 ? 'Pick a racer. Wake it up! Then hop' : 'Hop') + ' to the number on the card.' : (gate0 ? 'Pick a prize. Ring the bell! Then give' : 'Give') + ' the prize to the racer that goes the furthest.'),
        gated: gate0, opening: 2, comeBack: function () { if (!opened) return; again = this.back = true; if (!o.say) this.say = TODO; },   // after a lesson the opening step is not asked again, if the child has done it
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.path ? 'Yes! That is ' + fmt(r.go) + '.' : 'Yes! ' + fmt(r.vals[r.win]) + ' goes the furthest.')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, taps = 0, pos = 0, hist = [], moved = false, won = false, wave = 0, help = false, pick1 = -1, pick2 = -1, ran = false, k;
          var started = function () { return step === 2; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#e9f8d8 0%, #d6f0bd 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🦉', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The owl' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = pathGame ? ['Pick a racer!', 'Wake it up! Tap 3 times.'] : ['Pick a prize!', 'Ring the bell! Tap 3 times.'];
          var ask = stage.label({ id: 'ask', text: started() ? askFor() : LINES[step], x: 58, y: 15.5, w: 72, size: 4.4, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { pos: 0, moved: false, first: -1, last: -1, started: started() } }); state.el.style.pointerEvents = 'none';
          var VH = r.path ? 70 : 90, view = stage.sprite({ html: '', w: 100, h: VH, x: 50, y: 25 + VH / 2, z: 3, label: r.path ? 'The path from 0 to 1' : 'The race lanes' }); view.el.style.pointerEvents = 'none';
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var keys = [], key = function (id, text, x, w, hot, label, fn, size) { var sp = stage.sprite({ id: id, html: tile(text, hot, size || 4.6), w: w, h: 12, x: x, y: 106, z: 9, hidden: gate, label: label, tap: function () { if (won || !started()) return; fn(); } }); keys.push(sp); return sp; };
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : PICKS[kind], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Round ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          var dots = [], draw, begin;
          if (gate) PICKS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 106, z: 12, label: pathGame ? 'Pick this racer' : 'Pick this prize', tap: function () {
              if (step !== 0) return; kind = i; step = 1; dots.forEach(function (dd) { dd.hide(); }); sound('ding'); ask.set(LINES[1]); begin(); draw();
            } }));
          });
          var X0 = 8, XW = 84, px = function (n) { return X0 + n / 100 * XW; }, lensAt = function () { return Math.min(90, Math.floor(pos / 10) * 10); };

          if (r.path) {
            // ---------------------------------------------------------------- the path
            var leaf = stage.sprite({ emoji: '🥬', size: 7, x: px(r.go), y: 66, z: 5, hidden: true, label: 'The leaf' }); leaf.el.style.pointerEvents = 'none';
            var pet = stage.sprite({ id: 'pet', emoji: RACERS[kind], size: 9.8, x: px(0), y: 65.5, z: 7, hidden: gate, label: 'Your racer', tap: function (sp) {
              if (step !== 1) { if (started() && !won) sp.pop(); return; }
              taps += 1; sp.pop(); sound('pop'); stage.burst(px(0), 58, ['💤']);
              if (taps >= 3) { step = 2; opened = true; sound('ding'); feel('😍'); keys.forEach(function (s) { s.show(); }); ask.set(askFor()); if (made[index].started) made[index].started(); } draw();
            } });
            var mini = stage.sprite({ emoji: RACERS[kind], size: 5.4, x: 10, y: 37.5, z: 6, hidden: gate }); mini.el.style.pointerEvents = 'none';
            var tell = stage.sprite({ html: '', w: 17, h: 7.4, x: 50, y: 54, z: 8, hidden: true, label: 'Where the racer is' }); tell.el.style.pointerEvents = 'none';
            begin = function () { pet.set({ emoji: RACERS[kind] }); mini.set({ emoji: RACERS[kind] }); pet.show(); pet.pop(); };
            var go = function (dv) { if (pos + dv > 100) { pet.shake(); sound('no'); return; } hist.push(pos); pos += dv; moved = true; wave += 1; leaf.hide(); ask.set(askFor()); draw(); pet.pop(); sound(dv === 10 ? 'pop' : 'tick'); };
            key('undo', '↩', 14, 18, false, 'Go back one move', function () { if (!hist.length) { sound('no'); return; } pos = hist.pop(); moved = pos > 0; wave += 1; leaf.hide(); ask.set(askFor()); draw(); sound('tick'); });
            key('hop', 'Hop 0.1', 43, 32, true, 'A big hop of one tenth', function () { go(10); }, 4.2);
            key('step', 'Step 0.01', 79, 34, true, 'A small step of one hundredth', function () { go(1); }, 4.2);
            draw = function () {
              var lab = teach >= 1 || help, all = teach >= 2 || help, out = '', i, a = lensAt(), y0 = 39, lx = 10, lw = 80;
              // the lens: the tenth the racer is in, cut into ten small steps
              out += '<polygon points="' + px(a) + ',34 ' + lx + ',17.5 ' + (lx + lw) + ',17.5 ' + px(a + 10) + ',34" fill="rgba(255,255,255,.55)" stroke="' + K.LINE + '" stroke-width=".25" stroke-dasharray="1 1"/>';
              out += '<rect x="' + lx + '" y="9" width="' + lw + '" height="8.5" rx="2" fill="#fffdf7" stroke="' + K.LINE + '" stroke-width=".5"/>';
              for (i = 1; i < 10; i++) out += '<line x1="' + (lx + i * 8) + '" y1="9" x2="' + (lx + i * 8) + '" y2="17.5" stroke="' + K.LINE + '" stroke-width=".3"/>';
              if (pos > a) out += '<rect x="' + lx + '" y="9" width="' + ((pos - a) * 8) + '" height="8.5" rx="2" fill="#ffd45c" opacity=".75"/>';
              if (lab) out += '<text x="' + lx + '" y="6.6" font-size="3.4" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">' + fmt(a) + '</text><text x="' + (lx + lw) + '" y="6.6" font-size="3.4" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">' + fmt(a + 10) + '</text>';
              // the path
              out += '<rect x="' + X0 + '" y="' + (y0 - 4) + '" width="' + XW + '" height="6" rx="3" fill="#c9a36a" stroke="' + K.LINE + '" stroke-width=".5"/>';
              out += '<rect x="' + px(a) + '" y="' + (y0 - 4) + '" width="' + XW / 10 + '" height="6" fill="#ffd45c" opacity=".55"/>';
              for (i = 0; i <= 10; i++) {
                out += '<line x1="' + px(i * 10) + '" y1="' + (y0 - 4) + '" x2="' + px(i * 10) + '" y2="' + (y0 + 4.6) + '" stroke="' + K.LINE + '" stroke-width="' + (i % 5 ? '.35' : '.6') + '"/>';
                if (lab || i % 5 === 0) out += '<text x="' + px(i * 10) + '" y="' + (y0 + 9.4) + '" font-size="' + (i % 5 ? '3' : '3.8') + '" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">' + fmt(i * 10) + '</text>';
              }
              view.set({ html: '<svg viewBox="0 25 100 70" style="width:100%;height:100%"><g transform="translate(0 25)">' + (step >= 1 ? out : '') + '</g></svg>', w: 100, h: 70 });
              pet.moveTo(px(pos), 57.5); mini.moveTo(lx + (pos - a) * 8, 37.6); if (step >= 2) mini.show(); else mini.hide();
              if (started() && (all || help)) { tell.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.2cqw/1 Fredoka,sans-serif;color:#ffd45c">' + fmt(pos) + '</div>', w: 17, h: 7.4 }); tell.show(); tell.moveTo(Math.max(10, Math.min(90, px(pos))), 82); } else tell.hide();
              state.data.pos = pos; state.data.moved = moved; state.data.started = started();
              var at = null;
              if (!solo && !won && !demo) {
                if (step === 0) at = [15, 113]; else if (step === 1) at = [px(0) + 4, 66];
                else if (teach >= 2) { if (pos !== r.go) at = pos > r.go ? [17, 113] : r.go - pos >= 10 ? [47, 113] : [83, 113]; }
                else if (!moved) at = [r.go >= 10 ? 47 : 83, 113];   // 7/100 has no big hop in it, so the hand never shows one
              }
              if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
            };
            onMissed = function () {
              if (won) return;
              var mine = (wave += 1);
              mark(false); sound('no'); help = true; feel('🤔'); host.shake(); draw(); leaf.moveTo(px(r.go), 57.5, { jump: true }); leaf.show(); leaf.pop(); pet.shake();
              ask.set(solo ? 'The leaf is not here!' : 'You are at ' + fmt(pos) + '. The leaf is at ' + fmt(r.go) + '!');
              sk.after(4600, function () { if (mine !== wave || won) return; leaf.hide(); ask.set(askFor()); });
            };
            onDone = function () {
              won = true; wave += 1; help = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide(); draw();
              leaf.moveTo(px(r.go), 57.5, { jump: true }); leaf.show(); leaf.pop(); pet.spin(); stage.burst(px(r.go), 54, ['🥬', '✨', '😋']);
              sk.after(700, function () { leaf.hide(); });
              var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: PICKS[kind] }).pop();
              ask.set(fmt(r.go) + '! Yum! 🥬'); if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 34);
              if (index === total - 1) sk.after(1700, function () { var n1 = tally.filter(function (x) { return x === true; }).length; ask.set('Every leaf found! ' + n1 + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', PICKS[kind], '⭐']); sk.confetti(); });
            };
          } else {
            // ---------------------------------------------------------------- the race
            var n = r.vals.length, LY = n === 4 ? [39, 56, 73, 90] : [42, 62, 82], RX0 = 33, RXW = 58, rx = function (v) { return RX0 + v / 100 * RXW; }, WHO = ['🐌', '🐢', '🐞', '🦀'];
            var runners = [], cards = [], medals = [];
            var card = function (i) { var sel = i === pick1 ? '#ffe9a6' : i === pick2 ? '#d9e6ff' : '#ffffff', sub = teach >= 2 || help; return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:' + sel + ';border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;box-shadow:0 .7cqw 0 ' + K.EDGE + ';font:700 5cqw/1 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + fmt(r.vals[i]) + (sub ? '<span style="font-size:2.5cqw;margin-top:.5cqw;opacity:.8">' + two(r.vals[i]) + '</span>' : '') + '</div>'; };
            var home = function () { ran = false; runners.forEach(function (sp, i) { sp.el.style.transition = ''; sp.moveTo(RX0 - 1, LY[i] - 1, { jump: true }); }); };
            for (k = 0; k < n; k++) (function (i) {
              cards.push(stage.sprite({ id: 'r' + (i + 1), html: '', w: 18, h: 13, x: 11.5, y: LY[i], z: 9, hidden: gate, label: 'Racer ' + (i + 1) + ', number ' + fmt(r.vals[i]), tap: function () {
                if (won || !started()) return;
                wave += 1; if (ran) home();
                if (!r.ends) pick1 = i;
                else if (pick1 === i) pick1 = -1; else if (pick2 === i) pick2 = -1; else if (pick1 < 0) pick1 = i; else pick2 = i;
                moved = true; sound('pop'); ask.set(askFor()); draw(); cards[i].pop();
              } }));
              runners.push(stage.sprite({ emoji: WHO[i], size: 8.6, x: RX0 - 1, y: LY[i] - 1, z: 7, hidden: gate, label: 'Racer ' + (i + 1) })); runners[i].el.style.pointerEvents = 'none';
              medals.push(stage.sprite({ emoji: PRIZES[kind], size: 5, x: 24, y: LY[i] - 4.6, z: 10, hidden: true })); medals[i].el.style.pointerEvents = 'none';
            })(k);
            var bell = stage.sprite({ id: 'bell', emoji: '🔔', size: 12, x: 50, y: 100, z: 9, hidden: true, label: 'The start bell', tap: function (sp) {
              if (step !== 1) return; taps += 1; sp.shake(); sound('ding'); runners.forEach(function (q) { q.pop(); });
              if (taps >= 3) { step = 2; opened = true; sp.hide(); feel('😍'); cards.forEach(function (c) { c.show(); }); ask.set(askFor()); if (made[index].started) made[index].started(); } draw();
            } });
            begin = function () { runners.forEach(function (c) { c.show(); }); bell.show(); bell.pop(); };
            draw = function () {
              var out = '', i, j, ticks = teach >= 1 || help;
              for (i = 0; i < n; i++) {
                var y = LY[i] - 25 + 4.4;
                out += '<line x1="' + RX0 + '" y1="' + y + '" x2="' + (RX0 + RXW) + '" y2="' + y + '" stroke="#c9a36a" stroke-width="2.2" stroke-linecap="round"/>';
                for (j = 0; j <= 10; j++) if (ticks || j % 10 === 0) out += '<line x1="' + rx(j * 10) + '" y1="' + (y - 1.8) + '" x2="' + rx(j * 10) + '" y2="' + (y + 1.8) + '" stroke="' + K.LINE + '" stroke-width="' + (j % 5 ? '.3' : '.55') + '"/>';
              }
              out += '<text x="' + RX0 + '" y="' + (LY[n - 1] - 25 + 11.4) + '" font-size="3.6" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">0</text><text x="' + (RX0 + RXW) + '" y="' + (LY[n - 1] - 25 + 11.4) + '" font-size="3.6" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">1</text>';
              if (ticks) out += '<text x="' + rx(50) + '" y="' + (LY[n - 1] - 25 + 11.4) + '" font-size="3.2" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">0.5</text>';
              view.set({ html: '<svg viewBox="0 25 100 90" style="width:100%;height:100%"><g transform="translate(0 25)">' + (started() ? out : '') + '</g></svg>', w: 100, h: 90 });
              cards.forEach(function (c, i) { c.set({ html: card(i), w: 18, h: 13 }); });
              medals.forEach(function (m, i) { if (started() && (i === pick1 || i === pick2)) { m.set({ emoji: i === pick1 ? PRIZES[kind] : '💤' }); m.show(); } else m.hide(); });
              state.data.first = pick1; state.data.last = pick2; state.data.moved = pick1 >= 0 && (!r.ends || pick2 >= 0); state.data.started = started();
              var at = null;
              if (!solo && !won && !ran && !demo) {
                if (step === 0) at = [15, 113]; else if (step === 1) at = [57, 106];
                else if (teach >= 2) { if (pick1 !== r.win) at = [15, LY[r.win] + 7]; else if (r.ends && pick2 !== r.lose) at = [15, LY[r.lose] + 7]; }
                else if (pick1 < 0) at = [15, LY[0] + 7];
              }
              if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
            };
            var run = function () { ran = true; runners.forEach(function (sp, i) { sp.el.style.transition = 'left ' + (0.5 + r.vals[i] / 100 * 1.6).toFixed(2) + 's linear, top .3s'; sp.moveTo(rx(r.vals[i]), LY[i] - 1); }); };
            onMissed = function () {
              if (won) return;
              var mine = (wave += 1);
              mark(false); sound('no'); help = true; feel('🤔'); host.shake(); draw(); hand.hide(); run();
              var mineBad = pick1 !== r.win;
              sk.after(1900, function () { if (mine !== wave || won) return; runners[mineBad ? r.win : r.lose].pop(); ask.set(solo ? 'Look who went further!' : mineBad ? fmt(r.vals[r.win]) + ' went the furthest!' + same(r.vals[r.win]) : fmt(r.vals[r.lose]) + ' came last!' + same(r.vals[r.lose])); });
              sk.after(6200, function () { if (mine !== wave || won) return; home(); ask.set(askFor()); draw(); });
            };
            onDone = function () {
              won = true; wave += 1; help = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide(); draw(); run();
              var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: PICKS[kind] }).pop();
              sk.after(2100, function () { runners[r.win].spin(); stage.burst(rx(r.vals[r.win]), LY[r.win] - 4, [PRIZES[kind], '✨']); ask.set(fmt(r.vals[r.win]) + ' wins! ' + PRIZES[kind]); if (!demo) K.cheer(stage, sk, K.streak(tally, index), 60, 30); });
              if (index === total - 1) sk.after(3900, function () { var n1 = tally.filter(function (x) { return x === true; }).length; ask.set('Race day done! ' + n1 + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', PICKS[kind], '⭐']); sk.confetti(); });
            };
          }
          draw();
        },
        check: function (stage) { var d = stage.get('state'); if (!d || !d.data.started) return false; return r.path ? d.data.pos === r.go : d.data.first === r.win && (!r.ends || d.data.last === r.lose); },
        solution: function () { return steps(false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && (r.path ? d.data.pos === r.trap : d.data.first === r.trap)); },
          say: str(o.why || (r.path ? 'A hop is one tenth. A step is one hundredth. Which does the card ask for?' : 'More digits is not more. Line them up: read both in hundredths.')),
          steps: function () { return steps(true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
    }
    var used = [], last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { if (read(x, 'the last round, variant ' + (j + 1)).path !== pathGame) fail('snail', 'a game is all path rounds or all race rounds'); });
      if (read(pick, 'round ' + (i + 1)).path !== pathGame) fail('snail', 'a game is all path rounds or all race rounds');
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for a lesson: the same kind of number (tenths, hundredths or both), or the same kind of race, that this game does not ask
    var demo = function (i) {
      var o = used[i], r = read(o, 'a lesson'), asked = rounds.concat(rounds[last].alt || []).map(function (q) { return String(q.go || q.race); }), fresh = function (l) { l = l.filter(function (v) { return asked.indexOf(String(v)) < 0; }); return l[i % 2 && l.length > 1 ? 1 : 0]; }, n = { hints: ['Look at the tenths first.'] }, v;
      if (r.path) { v = fresh(r.go % 10 === 0 ? [0.4, 0.2, 0.5, 0.9] : r.go < 10 ? [0.06, 0.02, 0.08] : [0.34, 0.23, 0.53, 0.16]); if (v) { n.go = v; n.trap = 1; n.show = o.show; } }
      else { v = fresh([[0.24, 0.6, 0.35, 0.08], [0.7, 0.07, 0.38, 0.41], [0.06, 0.55, 0.8, 0.62]]); if (v) { n.race = v.slice(0, r.vals.length); n.ends = r.ends; n.trap = Math.max.apply(null, n.race) === n.race[0] ? 2 : 1; } }
      var D = build(v ? n : o, Math.min(i, last - 1), false, 'a lesson', true); D.same = !v; return D;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🐌', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🐌', rounds: made };
  }
  S.shell.add('snail', snail);
})();
