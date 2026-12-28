/* Sidekick game shell: blanket. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ blanket
     A nap room, for measuring length with same-size units. A very long, sleepy pet lies on a mat. The child lays
     blocks end to end under it, from nose to tail, and a blanket is cut as long as the row of blocks.

       long: 6                 the pet is 6 blocks long and starts at the edge of the mat
       long: 5, shift: 3       the pet lies 3 blocks in from the edge. The row of blocks starts at the edge, so the
                               child first slides the row to line up with the nose, then counts to the tail.

       long: 6, loose: true    the blocks land loose, with a gap after each one, so fewer of them reach the tail.
                               A squish button pushes them together; then the child sees more are needed.

     A miss plays out: a blanket as long as the blocks is laid on the pet from its nose. Too short and the tail
     sticks out, too long and it drags on the floor. Loose blocks make a blanket in strips, with cold gaps. The game starts with play: pick a pet and rock it to sleep with three
     taps (`play: false` skips it). Something to keep: every snug pet has a dream, and the dreams line up on the row at the top.
     The ask is read aloud where the device has a voice, and a speaker button repeats it.

     Teaching fades. `teach: 2` (round 1): the blocks are numbered and a hand points at the next button.
     `teach: 1` (round 2): the blocks are numbered. After that the blocks are plain until a miss.

     Round keys: long (2 to 11), shift (0 to 6; long + shift up to 12), loose (not with shift; the trap is then
                 how many loose blocks reach the tail, so the gaps come out right),
                 trap (how many blocks the known slip lays, with the row left at the edge; not a right answer),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6).
                 To re-theme: pets ['🐱', ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
  var N = 12, U = 7, X0 = 8, HUE = ['#ff8fb1', '#6ec6ff', '#ffc83d', '#58d6c9', '#b48cf2', '#ffa25c'], FUR = ['#f4b860', '#c98f5a', '#b9825a', '#f6f1e7', '#f08a4b', '#8fd16a'], DREAMS = ['🍪', '🐟', '🧀', '🥕', '🍦', '🧁'];
  function blanket(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('blanket', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], kind = 0, PETS = K.themed(spec.pets, ['🐱', '🐶', '🐻', '🐰', '🦊', '🐸']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, taps = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };

    function read(o, name) {
      var sh = o.shift == null ? 0 : o.shift;
      if (!whole(o.long) || o.long < 2 || o.long > 11 || !whole(sh) || sh < 0 || sh > 6 || o.long + sh > N) fail('blanket', name + ' needs `long` (2 to 11) and `shift` (0 to 6) that fit on a mat of 12');
      if (!whole(o.trap) || o.trap < 1 || o.trap > N || (sh === 0 && o.trap === o.long)) fail('blanket', name + ' needs a `trap`: a number of blocks, 1 to 12, that is not a right answer');
      if (o.loose && (sh || o.trap >= o.long || o.trap < 2)) fail('blanket', name + ' with `loose` needs no shift and a `trap` smaller than `long`');
      return { long: o.long, shift: sh, trap: o.trap, loose: !!o.loose };
    }
    // what a tutor would say while the hand plays the same kind of round
    function tell(r) {
      var n = r.long + (r.long === 1 ? ' block' : ' blocks');
      if (r.loose) return ['These blocks land apart. Cold air gets in!', { at: r.trap, say: 'Squish! Now they touch, and there is room for more.' }, { at: 99, say: 'No cold spots. ' + n + ', nose to tail.' }];
      if (r.shift) return ['The first block lands at the edge. The nose is not there!', { at: 1, say: 'Slide it under the nose, so both start together.' }, { at: 1 + r.shift, say: 'Now count on, up to the tail.' }, { at: 99, say: n + ' from nose to tail. Nothing extra.' }];
      return ['Start at the nose. Every block is the same size.', { at: r.long - 1, say: 'Look at the tail. One more block fits.' }, { at: 99, say: 'It ends right at the tail. Stop! ' + n + '.' }];
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('blanket', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askFor = function () { return str(o.ask || 'How long am I? Lay the blocks!'); };
      var steps = function (slip) { return (gate0 && !again ? [{ tap: 'pick1' }, { tap: 'play', times: 3 }] : []).concat(slip ? taps('more', r.trap) : (r.loose ? taps('more', r.trap).concat([{ tap: 'squish' }], taps('more', r.long - r.trap)) : r.shift ? taps('more', 1).concat(taps('east', r.shift), taps('more', r.long - 1)) : taps('more', r.long))); };
      me = {
        gated: gate0, askNow: askFor, comeBack: function () { again = true; this.back = true; }, lines: tell(r),
        how: r.loose ? ['The + key lays a block, but they land apart.', { at: r.trap, say: 'Squish them with the arrows. Then lay more!' }] : r.shift ? ['The + key lays a block. The arrow keys slide the row.', { at: 1, say: 'Put the first block under the nose.' }, { at: 1 + r.shift, say: 'Then lay blocks up to the tail.' }] : ['The + key lays one block. Start at the nose.', { at: r.long - 1, say: 'Stop when the blocks reach the tail.' }],
        id: 'blanket' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Tuck in!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last nap. You can do it!' : (gate0 ? 'Pick a pet. Rock it to sleep! Then lay' : 'Lay') + ' blocks from its nose to its tail.' + (r.loose ? ' They must touch!' : '')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || 'Yes! ' + r.long + ' blocks, nose to tail.'),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, rocks = 0, p = 0, c = 0, tight = !r.loose, pitch = r.loose ? (r.long - 1) / (r.trap - 1) : 1, moved = false, won = false, wave = 0, help = again, laid = false, k;
          var started = function () { return step === 2; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#e3ecff 0%, #cfdcfb 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🧸', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The nap teddy' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a pet!', 'Rock it to sleep! Tap 3 times.'];
          var ask = stage.label({ id: 'ask', text: started() ? askFor() : LINES[step], x: 53, y: 15.5, w: 62, size: 4.4, z: 5 });
          K.ear(stage, function () { return started() ? askFor() : LINES[step]; }); if (started()) K.speak(askFor());
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { p: 0, c: 0, tight: !r.loose, moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var view = stage.sprite({ html: '', w: 100, h: 60, x: 50, y: 62, z: 3, label: 'The pet on its mat and the row of blocks' }); view.el.style.pointerEvents = 'none';
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : DREAMS[k % DREAMS.length], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Nap ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          var headX = X0 + r.shift * U + 6.8, pet = stage.sprite({ id: 'play', emoji: PETS[kind], size: 11.5, x: gate ? 50 : headX, y: gate ? 56 : 52, z: 7, hidden: gate, label: 'Your long pet', tap: function (sp) {
            if (step !== 1) { if (!won) sp.pop(); return; }
            rocks += 1; sp.shake(); sound('pop'); stage.burst(50, 46, ['💤']);
            if (rocks >= 3) { step = 2; sp.el.classList.remove('lk-big'); sound('ding'); feel('😴'); sp.moveTo(headX, 52); keys.forEach(function (q) { q.show(); }); ask.set(askFor()); K.speak(askFor()); if (me.started) me.started(); } draw();
          } });
          var slide = r.shift > 0, keys = [], key = function (id, text, x, w, hot, label, fn, size) { keys.push(stage.sprite({ id: id, html: tile(text, hot, size || 5), w: w, h: 12, x: x, y: 106, z: 9, hidden: gate, label: label, tap: function () { if (won || !started()) return; wave += 1; laid = false; ask.set(askFor()); fn(); draw(); } })); };
          var bump = function () { view.shake(); sound('no'); };
          if (slide) {
            key('west', '◀', 10, 14, false, 'Slide the row of blocks left', function () { if (p <= 0) return bump(); p -= 1; moved = true; sound('tick'); });
            key('east', '▶', 26, 14, false, 'Slide the row of blocks right', function () { if (p + Math.max(c, 1) >= N) return bump(); p += 1; moved = true; sound('tick'); });
          }
          key('less', '−', slide ? 50 : r.loose ? 14 : 20, slide || r.loose ? 18 : 26, false, 'Take a block away', function () { if (c <= 0) return bump(); c -= 1; moved = c > 0 || p > 0; sound('tick'); }, 7);
          key('more', '+', slide ? 79 : r.loose ? 43 : 66, slide ? 32 : r.loose ? 30 : 48, true, 'Lay one more block', function () { if (tight ? p + c >= N : c * pitch + 1 > N) return bump(); c += 1; moved = true; sound('pop'); }, 7);
          if (r.loose) key('squish', '▶◀', 80, 30, false, 'Squish the blocks together so they touch', function () { if (tight || c < 2) return bump(); tight = true; sound('ding'); view.pop(); }, 5.4);
          if (gate) pet.el.classList.add('lk-big');   // big until it sleeps
          var dots = [];
          if (gate) PETS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 106, z: 12, label: 'Pick this pet', tap: function () {
              if (step !== 0) return; kind = i; step = 1; dots.forEach(function (dd) { dd.hide(); }); pet.set({ emoji: PETS[kind] }); pet.show(); pet.pop(); sound('ding'); ask.set(LINES[1]); draw();
            } }));
          });
          var draw = function () {
            var out = '', i, fur = FUR[kind % FUR.length], bx = X0 + r.shift * U, bw = r.long * U, num = teach >= 1 || help, hue = HUE[kind % HUE.length];
            if (started()) {
              out += '<rect x="4" y="27" width="92" height="5" rx="2.5" fill="#b9c6e6"/>';                                                     // the mat
              out += '<path d="M' + (bx + bw - 1) + ' 20 q5 -7 2.2 -12" fill="none" stroke="' + K.LINE + '" stroke-width="3.4" stroke-linecap="round"/><path d="M' + (bx + bw - 1) + ' 20 q5 -7 2.2 -12" fill="none" stroke="' + fur + '" stroke-width="2.4" stroke-linecap="round"/>';   // the tail
              out += '<rect x="' + bx + '" y="15" width="' + bw + '" height="12" rx="6" fill="' + fur + '" stroke="' + K.LINE + '" stroke-width=".55"/>';
              var step1 = tight ? 1 : pitch, bxs = function (i) { return X0 + (p + i * step1) * U; };
              if (laid && c > 0) for (i = 0; i < (tight ? 1 : c); i++) {                                                                      // the blanket, laid from the nose; loose blocks make strips
                var qx = bx + (tight ? 0 : i * step1 * U), qw = Math.min(tight ? c * U : U, 96 - qx);
                out += '<rect x="' + qx + '" y="12.5" width="' + qw + '" height="16.5" rx="2.5" fill="' + hue + '" fill-opacity=".92" stroke="' + K.LINE + '" stroke-width=".55"/><path d="M' + qx + ' 18h' + qw + 'M' + qx + ' 23.5h' + qw + '" stroke="#ffffff" stroke-width="1.1" opacity=".7"/>';
              }
              out += '<line x1="' + X0 + '" y1="36" x2="' + X0 + '" y2="47" stroke="' + K.LINE + '" stroke-width=".4" stroke-dasharray="1 1"/>';
              for (i = 0; i < c; i++) {
                out += '<rect x="' + (bxs(i) + 0.25) + '" y="37" width="' + (U - 0.5) + '" height="8.6" rx="1.3" fill="#6ec6ff" stroke="' + K.LINE + '" stroke-width=".5"/>';
                if (num) out += '<text x="' + (bxs(i) + U / 2) + '" y="43.2" font-size="4.4" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">' + (i + 1) + '</text>';
              }
              if (num || help) out += '<path d="M' + bx + ' 29v7M' + (bx + bw) + ' 29v7" stroke="#e8590c" stroke-width=".6" stroke-dasharray="1.2 1"/>';   // nose and tail lines
            }
            view.set({ html: '<svg viewBox="0 0 100 60" style="width:100%;height:100%">' + out + '</svg>', w: 100, h: 60 });
            state.data.p = p; state.data.c = c; state.data.tight = tight; state.data.moved = moved; state.data.started = started();
            var at = null, xs = slide ? { west: 12, east: 28, less: 52, more: 82 } : r.loose ? { less: 16, more: 46, squish: 83 } : { less: 23, more: 70 };
            if (!solo && !won && !laid) {
              if (step === 0) at = [15, 113]; else if (step === 1) at = [54, 64];
              else if (teach >= 2) { if (slide && c < 1) at = [xs.more, 113]; else if (p < r.shift) at = [xs.east, 113]; else if (p > r.shift) at = [xs.west, 113]; else if (!tight && c >= r.trap) at = [xs.squish, 113]; else if (c < r.long) at = [xs.more, 113]; else if (c > r.long) at = [xs.less, 113]; }
              else if (!moved) at = [xs.more, 113];
            }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), tail = r.shift + r.long;
            mark(false); sound('no'); help = true; laid = true; feel('🤔'); host.shake(); draw(); view.pop();
            var edge = p !== r.shift, cold = function (x) { stage.burst(x, 46, ['🥶']); pet.shake(); };
            if (!tight) { ask.set(solo ? 'Brr! Cold spots!' : 'Brr! Cold spots! Squish the blocks together.'); cold(X0 + (r.shift + r.long / 2) * U); }
            else if (c < r.long) { ask.set(solo ? 'Brr! Too short!' : 'Brr! My tail sticks out. ' + (edge ? 'Start at my nose!' : (r.long - c) + ' more!')); cold(X0 + tail * U); }
            else if (c > r.long) ask.set(solo ? 'Too long! It drags.' : 'Too long! ' + (edge && p < r.shift ? 'Start at my nose, not the edge.' : (c - r.long) + ' too many.'));
            else ask.set(solo ? 'Line up the blocks first!' : 'Slide the blocks under my nose to be sure!');
            sk.after(4600, function () { if (mine !== wave || won) return; laid = false; draw(); ask.set(askFor()); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; laid = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var dream = DREAMS[index % DREAMS.length], sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: dream }).pop();
            draw(); view.pop(); stage.burst(X0 + (r.shift + r.long / 2) * U, 44, ['💤', '✨', '💤']);
            var cloud = stage.sprite({ emoji: '💭', size: 13, x: Math.min(86, headX + 11), y: 37, z: 12, float: true }), wish = stage.sprite({ emoji: dream, size: 6, x: Math.min(86, headX + 11.4), y: 35.6, z: 13, float: true }); cloud.el.style.pointerEvents = 'none'; wish.el.style.pointerEvents = 'none'; cloud.pop();
            ask.set(r.long + ' blocks long! Sweet dreams. 💤'); if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 34);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('Everyone is asleep! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '💤', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.p === r.shift && d.data.c === r.long && d.data.tight); },
        solution: function () { return steps(false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.p === 0 && d.data.c === r.trap && (!r.loose || !d.data.tight)); },
          say: str(o.why || (r.loose ? 'Blocks must touch, with no space between. Squish them, then see how many more fit.' : r.shift ? 'Line the first block up with the nose. Then count blocks to the tail.' : 'Lay blocks until they reach the tail. Then stop.')),
          steps: function () { return steps(true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved && d.data.c > 0); }
      };
      return me;
    }
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1)); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for the lesson: the same kind of question, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0 && o.long !== mine.long; }).sort(function (a, b) { var w = function (o) { return o.long; }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return !!o.shift + '' + !!o.loose; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '💤', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '💤', rounds: made };
  }
  S.shell.add('blanket', blanket);
})();
