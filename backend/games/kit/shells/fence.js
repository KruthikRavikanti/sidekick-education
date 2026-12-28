/* Sidekick game shell: fence. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ fence
     A farm pen, for perimeter and area. The same pen is measured two ways, and the two are easy to mix up, so
     the game makes them two different things to buy.

       around: [w, h]    "Fence it in!" The child buys fence pieces, one for each step round the outside.
       inside: [w, h]    "Grass for the whole pen!" The child buys squares of grass, one for each square inside.

     The child buys in tens and ones (with an undo), then the pieces are laid. A miss plays out: too few fence
     pieces leave a gap and the animals run out through it; too few grass squares leave bare ground; extras pile up.
     The game starts with play: pick an animal and herd three of them into the pen (`play: false` skips it).
     Something to keep: every pen finished adds its animal to the row at the top.

     Teaching fades. `teach: 2` (round 1): all four sides are labeled and the squares are drawn. `teach: 1` (round 2):
     two sides are labeled and the squares are drawn. After that only two sides are labeled, until a miss.

     Round keys: around or inside ([wide, tall], 1 to 8 wide and 1 to 5 tall), trap (the number bought in the known slip),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no herding), rounds (3 to 6).
                 To re-theme: animals ['🐑', ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
  function fence(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('fence', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], kind = 0, ANIMALS = K.themed(spec.animals, ['🐑', '🐷', '🐮', '🐔', '🐐', '🦆']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var taps = function (n) { var out = []; if (n >= 10) out.push({ tap: 'ten', times: Math.floor(n / 10) }); if (n % 10) out.push({ tap: 'one', times: n % 10 }); return out; };

    function read(o, name) {
      var around = Array.isArray(o.around), pair = around ? o.around : o.inside, trap = +o.trap;
      if (!Array.isArray(pair) || pair.length !== 2 || !whole(pair[0]) || !whole(pair[1]) || pair[0] < 1 || pair[0] > 8 || pair[1] < 1 || pair[1] > 5) fail('fence', name + ' needs `around`: [wide, tall] or `inside`: [wide, tall], up to 8 wide and 5 tall');
      var ans = around ? 2 * (pair[0] + pair[1]) : pair[0] * pair[1];
      if (!whole(trap) || trap < 1 || trap > 99 || trap === ans) fail('fence', name + ' needs a `trap` from 1 to 99 that is not the answer');
      return { around: around, w: pair[0], h: pair[1], ans: ans, trap: trap };
    }
    // the lesson: the hand buys one side (or one row) at a time and the pen fills up. how: what to do. lines: why it works
    function teachIt(r) {
      var w = r.w, h = r.h, by = [], i; for (i = 1; i <= h; i++) by.push(i * w);
      var plan = r.around ? [w, h, w, h] : by.map(function () { return w; }), deep = h > 2;
      return { plan: plan.map(function (n) { return { tap: 'one', times: n }; }),
        how: r.around ? ['Buy one piece for every step round the outside.', { at: w + h, say: 'The +10 button buys ten at once.' }] : ['Buy one square of grass for every square inside.', { at: w, say: 'Row by row. The +10 button buys ten at once.' }],
        lines: r.around ? ['Walk along the top: ' + w + '. Then down the side: ' + h + ' more.', { at: w + h, say: 'Back along the bottom: ' + w + '. Then up the side: ' + h + '.' }, { at: r.ans, say: w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + r.ans + '. The inside does not count.' }]
          : ['One row has ' + w + ' squares.', { at: w, say: deep ? 'Next row: ' + w + ' more. The middle ones need grass too!' : 'The next row has ' + w + ' more. All rows are the same.' }, { at: r.ans, say: (h > 1 ? h + ' rows: ' + by.join(', ') + '. ' : '') + 'So ' + h + ' × ' + w + ' = ' + r.ans + '.' }] };
    }
    function build(o, index, solo, name, demo) {   // demo: a round the hand plays in a lesson. Full help, and nothing in it is counted
      var r = read(o, name), onDone = null, onMissed = null;
      var teach = demo ? 2 : solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = index === 0 && !solo && !demo && spec.play !== false, opened = false, again = false, TODO = r.around ? 'Fence goes round the outside.' : 'Grass goes on every square inside.';
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('fence', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (r.around ? 'Fence it in! How many pieces?' : 'Grass for the whole pen! How many squares?'));
      var steps = function (n) { return (gate0 && !again ? [{ tap: 'pick1' }, { tap: 'herd1' }, { tap: 'herd2' }, { tap: 'herd3' }] : []).concat(taps(n)); };
      var L = teachIt(r);
      return {
        demo: !!demo, askNow: function () { return askText; }, how: L.how, lines: L.lines,
        id: 'pen' + (index + 1), phase: solo ? 'solo' : 'guided', action: r.around ? 'Build!' : 'Plant!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last pen. You can do it!' : gate0 ? 'Pick an animal. Herd them in, then buy the ' + (r.around ? 'fence!' : 'grass!') : TODO),
        gated: gate0, opening: 4, comeBack: function () { if (!opened) return; again = this.back = true; if (!o.say) this.say = TODO; },   // after a lesson the opening step is not asked again, if the child has done it
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.around ? 'Yes! ' + r.w + ' + ' + r.h + ' + ' + r.w + ' + ' + r.h + ' = ' + r.ans + '.' : 'Yes! ' + r.h + ' × ' + r.w + ' = ' + r.ans + '.')),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, herded = 0, n = 0, hist = [], won = false, wave = 0, help = false, laid = false, moved = false, k;
          var started = function () { return step === 2; }, cs = Math.min(13, 76 / r.w, 44 / r.h), PW = r.w * cs, PH = r.h * cs, PX = 50 - PW / 2, PY = 57 - PH / 2;
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#bfe9ff 0%, #e3f6ff 20%, #cfe8a9 20%, #bfdd95 100%)', round: 0, z: 1 });
          stage.sprite({ emoji: '🏠', size: 5.4, x: 94.5, y: 29.5, z: 2 }); stage.sprite({ emoji: '🌳', size: 7, x: 6, y: 88, z: 2 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🧑‍🌾', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The farmer' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick an animal!', 'Tap them. Herd them in!'];
          var ask = stage.label({ id: 'ask', text: started() ? askText : LINES[step], x: 58, y: 15.5, w: 72, size: 4, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { n: 0, moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var pen = stage.sprite({ html: '', w: 100, h: 60, x: 50, y: 57, z: 3, label: 'The pen' }); pen.el.style.pointerEvents = 'none';
          var penSvg = function () {
            // drawn in stage units, shifted up by 27. The fence is one piece for each step round the outside, clockwise from the top left.
            var X = PX, Y = PY - 27, out = '', i, j, grid = teach >= 1 || help, P = 2 * (r.w + r.h), segs = [];
            for (i = 0; i < r.w; i++) segs.push([X + i * cs, Y, X + (i + 1) * cs, Y]); for (i = 0; i < r.h; i++) segs.push([X + PW, Y + i * cs, X + PW, Y + (i + 1) * cs]);
            for (i = r.w; i > 0; i--) segs.push([X + i * cs, Y + PH, X + (i - 1) * cs, Y + PH]); for (i = r.h; i > 0; i--) segs.push([X, Y + i * cs, X, Y + (i - 1) * cs]);
            for (j = 0; j < r.h; j++) for (i = 0; i < r.w; i++) { var at = j * r.w + i, green = r.around || ((laid || demo) && at < n); out += '<rect x="' + (X + i * cs) + '" y="' + (Y + j * cs) + '" width="' + cs + '" height="' + cs + '" fill="' + (green ? '#8fd07a' : laid && !won ? '#e2a58f' : '#b98c5e') + '" stroke="' + (grid ? 'rgba(5,74,41,.45)' : 'none') + '" stroke-width=".25"/>'; }
            if (!grid) { for (i = 1; i < r.w; i++) out += '<path d="M' + (X + i * cs) + ' ' + Y + ' v1.6 M' + (X + i * cs) + ' ' + (Y + PH) + ' v-1.6" stroke="' + K.LINE + '" stroke-width=".3"/>'; for (j = 1; j < r.h; j++) out += '<path d="M' + X + ' ' + (Y + j * cs) + ' h1.6 M' + (X + PW) + ' ' + (Y + j * cs) + ' h-1.6" stroke="' + K.LINE + '" stroke-width=".3"/>'; }
            segs.forEach(function (s, q) {
              var on = r.around ? (laid || demo) && q < n : true;
              out += '<path d="M' + s[0] + ' ' + s[1] + ' L' + s[2] + ' ' + s[3] + '" stroke="' + (on ? '#8a5a2b' : laid ? '#e2543f' : 'rgba(138,90,43,.35)') + '" stroke-width="' + (on ? 1.5 : 0.7) + '" stroke-linecap="round"' + (on ? '' : ' stroke-dasharray="1.4 1.4"') + '/>';
              if (on) out += '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="1" fill="#6b4226"/>';
            });
            var lab = function (x, y, t) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="4" fill="' + INK + '">' + t + '</text>'; };
            out += lab(X + PW / 2, Y - 2, r.w) + lab(X - 3.4, Y + PH / 2 + 1.4, r.h);
            if (teach >= 2 || help) out += lab(X + PW / 2, Y + PH + 5, r.w) + lab(X + PW + 3.4, Y + PH / 2 + 1.4, r.h);
            return '<svg viewBox="0 0 100 60" style="width:100%;height:100%">' + out + '</svg>';
          };
          // the animals: three wait outside until they are herded in
          var spots = [[50 - PW / 4, 57], [50 + PW / 4, 57 - PH / 5], [50, 57 + PH / 5]], herd = [];
          [0, 1, 2].forEach(function (i) {
            herd.push(stage.sprite({ id: 'herd' + (i + 1), emoji: ANIMALS[kind], size: 8.4, x: gate ? 16 + i * 12 : spots[i][0], y: gate ? 92 : spots[i][1], z: 6, hidden: gate, float: i === 1, data: { inPen: !gate }, label: 'An animal. Tap to herd it into the pen.', tap: function (sp) {
              if (step !== 1 || sp.data.inPen) return; sp.data.inPen = true; herded += 1; sp.moveTo(spots[i][0], spots[i][1]); sound('pop'); feel('😀');
              if (herded >= 3) { step = 2; opened = true; sound('ding'); keys.forEach(function (s) { s.show(); }); ask.set(askText); if (made[index].started) made[index].started(); } draw();
            } }));
          });
          var key = function (id, text, x, w, hot, label, fn) { return stage.sprite({ id: id, html: tile(text, hot, 4.4), w: w, h: 13, x: x, y: 101, z: 9, hidden: gate, label: label, tap: function () { if (won || !started()) return; fn(); } }); };
          var icon = r.around ? '🪵' : '🟩', buy = function (d) { if (n + d > 99) { sound('no'); return; } hist.push(n); n += d; moved = true; laid = false; wave += 1; ask.set(askText); draw(); sound('pop'); };
          var keys = [key('ten', '+10 ' + icon, 22, 28, true, 'Ten more', function () { buy(10); }), key('one', '+1 ' + icon, 52, 20, true, 'One more', function () { buy(1); }),
            key('undo', '↩', 80, 18, false, 'Take the last ones back', function () { if (!hist.length) { sound('no'); return; } n = hist.pop(); moved = n > 0; laid = false; wave += 1; ask.set(askText); draw(); sound('tick'); })];
          var bag = stage.sprite({ html: '', w: 60, h: 10.6, x: 50, y: 116, z: 8, hidden: gate, label: 'How many you have bought' }); bag.el.style.pointerEvents = 'none'; keys.push(bag);
          // a tap on the picture buys one more, and it has to land on the fence line (or on a square of the pen)
          K.touch(stage, { x: 3, y: 28, w: 94, h: 58, z: 9, on: function () { return started() && !won; }, tap: function (x, y) { var dx = Math.max(PX - x, x - PX - PW), dy = Math.max(PY - y, y - PY - PH), out = Math.max(dx, dy); return (r.around ? Math.abs(out) < 6.2 : out < 0.5) ? 'one' : null; } });
          var dots = [];
          if (gate) ANIMALS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 108, z: 12, label: 'Pick this animal', tap: function () {
              if (step !== 0) return; kind = i; step = 1; dots.forEach(function (d) { d.hide(); }); herd.forEach(function (sp) { sp.set({ emoji: ANIMALS[kind] }); sp.show(); sp.pop(); }); sound('ding'); ask.set(LINES[1]); draw();
            } }));
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : ANIMALS[kind], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Pen ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            pen.set({ html: penSvg(), w: 100, h: 60 });
            bag.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:1.6cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 5cqw/1 Fredoka,sans-serif;color:#ffd45c;white-space:nowrap"><span style="font-size:4.4cqw">' + icon + '</span>' + (n || '?') + '</div>', w: 60, h: 10.6 });
            state.data.n = n; state.data.moved = moved; state.data.started = started();
            var at = null, i;
            if (!solo && !won && !laid && !demo) { if (step === 0) at = [15, 115]; else if (step === 1) { for (i = 0; i < 3; i++) if (!herd[i].data.inPen) { at = [19 + i * 12, 98]; break; } } else if (!moved) at = [r.ans >= 10 ? 28 : 56, 108]; }
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), gap = r.ans - n;
            mark(false); sound('no'); help = true; laid = true; feel('😮'); host.shake(); draw(); pen.pop();
            if (r.around && gap > 0) herd.forEach(function (sp, i) { sk.after(250 * i, function () { if (mine !== wave || won) return; sp.moveTo(PX + PW + 6 + i * 3, PY + 4 + i * 7); sp.shake(); }); });
            ask.set(solo ? (gap > 0 ? (r.around ? 'A hole in the fence! They got out!' : 'Bare ground!') : 'Too many!')
              : gap > 0 ? (r.around ? gap + (gap === 1 ? ' hole' : ' holes') + '! They got out!' : gap + (gap === 1 ? ' square is' : ' squares are') + ' bare!') : -gap + ' left over!');
            sk.after(4400, function () { if (mine !== wave || won) return; laid = false; herd.forEach(function (sp, i) { sp.moveTo(spots[i][0], spots[i][1]); }); draw(); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; laid = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: ANIMALS[kind] }).pop();
            draw(); pen.pop(); herd.forEach(function (sp, i) { sp.moveTo(spots[i][0], spots[i][1]); sk.after(120 * i + 340, function () { sp.pop(); }); }); stage.burst(50, 57, ['✨', ANIMALS[kind], '💚']);
            ask.set(r.around ? r.ans + ' pieces. Safe! ' + ANIMALS[kind] : r.ans + ' squares. Yum! ' + ANIMALS[kind]);
            if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('Farm done! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', ANIMALS[kind], '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.n === r.ans); },
        solution: function () { return demo ? L.plan : steps(r.ans); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.n === r.trap); },
          say: str(o.why || (r.around ? 'Fence goes round the outside. Add all four sides.' : 'Grass covers the inside. Count every square: rows times columns.')),
          steps: function () { return steps(r.trap); } }],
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
    // a sister pen for a lesson: a small one that this game does not ask. When the slip is to count only the edge, it has squares in the middle
    var demo = function (i) {
      var r = read(used[i], 'a lesson'), edge = !r.around && r.trap === 2 * (r.w + r.h) - 4 && r.h > 2, asked = used.concat(rounds[last].alt || []).map(function (o) { return String(o.around || o.inside); });
      var p = (r.around ? [[4, 2], [6, 2], [3, 3], [5, 3]] : edge ? [[3, 3], [3, 4], [4, 3], [5, 3]] : [[4, 2], [5, 2], [3, 3], [5, 3]]).filter(function (q) { return asked.indexOf(String(q)) < 0; }), o = { trap: 1, hints: ['Look at one side, or one row, at a time.'] };
      o[r.around ? 'around' : 'inside'] = p[i % 2 && p.length > 1 ? 1 : 0] || [r.w, r.h]; var D = build(o, Math.min(i, last - 1), false, 'a lesson', true); D.same = !p.length; return D;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🐑', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🐑', rounds: made };
  }
  S.shell.add('fence', fence);
})();
