/* Sidekick game shell: choco. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ choco
     A chocolate workshop, for fractions of a bar. The game starts with making the chocolate, before any math:
     scoop the beans, grind them, pick a flavor and pour. The bar the child made is the bar the fractions are cut
     from, for the whole game.

       of: [[a, b]]            "Give a/b of the bar." The whole bar is the child's.
       of: [[a, b], [c, d]]    "c/d is yours. Give a/b of it." The bar is scored into d columns; c of them are the
                               child's and the rest are still in foil. This is a/b x c/d as an area: rows by columns.

     The child cuts the bar into rows with the knife (and can join rows back), then taps the rows to give away.
     No number is typed: the answer is the cut bar. Any cut that shows the same share is right (4 of 6 rows for 2/3).
     A miss is read back as a fraction ("That is 2/4. They want 2/3!") and the piece count shows from then on.
     Something to keep: every share that comes out right adds a chocolate to the row at the top.
     Very little to read, and a hand shows the next tap in every guided round.

     Teaching fades. `teach: 2` (round 1): the bar says how many rows are given and how many pieces that is.
     `teach: 1` (round 2): the rows only. After that nothing is written until a miss.

     Round keys: of (fractions less than 1 with bottoms from 2 to 6), trap ([rows cut, rows given] in the known slip),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no chocolate making), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  function choco(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('choco', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], flavor = 0, MAXCUT = 6;
    var FLAVORS = [['#6b3f24', '#4d2b17', 'Milk'], ['#3a2114', '#24130b', 'Dark'], ['#f1e2c4', '#cdb98f', 'White'], ['#e58fb0', '#b9617f', 'Berry']];
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var frac = function (a, b, size) { return '<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .5cqw;font:700 ' + (size || 3.4) + 'cqw/1 Fredoka,sans-serif"><span>' + a + '</span><span style="width:100%;height:.35cqw;background:currentColor;margin:.25cqw 0"></span><span>' + b + '</span></span>'; };

    function read(o, name) {
      var f = o.of, ok = Array.isArray(f) && (f.length === 1 || f.length === 2);
      if (ok) f.forEach(function (x) { if (!Array.isArray(x) || !whole(x[0]) || !whole(x[1]) || x[1] < 2 || x[1] > 6 || x[0] < 1 || x[0] >= x[1]) ok = false; });
      if (!ok) fail('choco', name + ' needs `of`: [[a, b]] or [[a, b], [c, d]], fractions less than 1 with bottoms from 2 to 6');
      var t = o.trap, r = { a: f[0][0], b: f[0][1], c: f[1] ? f[1][0] : 1, d: f[1] ? f[1][1] : 1 };
      if (!Array.isArray(t) || !whole(t[0]) || !whole(t[1]) || t[0] < 1 || t[0] > MAXCUT || t[1] < 1 || t[1] > t[0] || t[1] * r.b === r.a * t[0] || (t[0] === 1)) fail('choco', name + ' needs a `trap`: [rows cut, rows given] that is not the right share');
      r.trap = t; return r;
    }
    function build(o, index, solo, name, example) {
      var r = read(o, name), onDone = null, onMissed = null;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var opens = index === 0 && !solo && !example && spec.play !== false, again = false, opened = false, part = r.d > 1, WHO = ['Gran', 'a hungry pirate', 'the bus driver', 'a sleepy dragon', 'your best friend', 'the mail carrier'][index % 6];
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('choco', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || (part ? '{' + r.c + '/' + r.d + '} is yours. Give {' + r.a + '/' + r.b + '} of it to ' + WHO + '!' : 'Give {' + r.a + '/' + r.b + '} of the bar to ' + WHO + '!'));
      var play = function (cuts, give) { var out = [], i; if (cuts > 1) out.push({ tap: 'cut', times: cuts - 1 }); for (i = 0; i < give; i++) out.push({ tap: 'row' + (i + 1) }); return out; };
      var talk = function (easy) {
        var out = play(r.b, r.a), f = '{' + r.a + '/' + r.b + '}', rows = r.a + ' of the ' + r.b + ' rows', end = easy ? 'All wrapped up. Share!' : part ? 'Count the little pieces: ' + r.a * r.c + ' of ' + r.b * r.d + ' in the whole bar.' : r.a === 1 ? 'One of ' + r.b + ' equal rows. That is ' + f + '.' : rows.replace('the ', '') + ', all the same size: ' + f + '.';
        out[0] = Object.assign({ say: easy ? 'Tap Cut. The knife makes one more row each time.' : part ? 'No foil means yours. They want ' + f + ' of that: cut ' + r.b + ' rows.' : 'The bottom number is ' + r.b + '. Cut ' + r.b + ' rows, all the same size.' }, out[0]);
        out[1] = Object.assign({ say: easy ? 'Now tap the rows you want to give away.' : part ? 'Give ' + rows + '. That is ' + f + ' of your part.' : 'The top number is ' + r.a + '. Give ' + r.a + (r.a === 1 ? ' row.' : ' rows.') }, out[1]);
        return out.concat([{ wait: 200, say: end }]);
      };
      var steps = function (cuts, give) { return (opens && !again ? [{ tap: 'beans', times: 3 }, { tap: 'grind', times: 5 }, { tap: 'flavor1' }] : []).concat(play(cuts, give)); };
      return {
        id: 'bar' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Share!', scene: 'paper', height: 126,
        say: o.say || (solo ? 'Last bar. You can do it!' : opens ? 'First make the chocolate! Then cut it and share.' : 'Cut the bar with the knife. Tap the rows to give.'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (part ? 'Yes! {' + r.a + '/' + r.b + '} of {' + r.c + '/' + r.d + '} is {' + (r.a * r.c) + '/' + (r.b * r.d) + '}.' : 'Yes! That is {' + r.a + '/' + r.b + '}.')),
        talk: talk, askNow: function () { return askText; }, gated: opens, opening: 3, comeBack: function () { if (opens && !opened) return; again = this.back = true; },   // after a lesson: the opening step stays if the child has not had it yet, and the help stays on
        setup: function (stage, sk) {
          var gate = opens && !again, step = gate ? 0 : 3, scoops = 0, turns = 0, cuts = 1, give = [], won = false, wave = 0, help = again, k, BX = 50, BY = 59.5, BW = 80, BH = 61.2;
          var started = function () { return step === 3; };
          stage.block({ x: 0, y: 0, w: 100, h: 126, color: 'linear-gradient(#ffe9c9 0%, #ffe0b0 72%, #c98f5a 72%, #b47a48 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🧑‍🍳', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The chocolate maker' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Scoop the beans!', 'Grind them!', 'Pick a flavor!'];
          var ask = stage.label({ id: 'ask', text: started() ? askText : LINES[step], x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 2400, function () { if (mine !== wave || won) return; ask.set(started() ? askText : LINES[step]); }); };
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { cuts: 1, give: 0, moved: false, started: started() } }); state.el.style.pointerEvents = 'none';

          // ---- making the chocolate: three stations, one at a time
          var station = function (emoji, sub, on, done) { return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:4cqw;background:' + (done ? '#d9f2d0' : '#ffffff') + ';border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .9cqw 0 ' + K.EDGE + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1cqw;opacity:' + (on || done ? 1 : 0.35) + ';cursor:pointer"><span style="font-size:13cqw;line-height:1' + (on ? ';animation:sk-wiggle .9s ease-in-out infinite' : '') + '">' + emoji + '</span><span style="font:700 3.6cqw/1 Fredoka,sans-serif;color:' + INK + '">' + sub + '</span></div>'; };
          var dotsOf = function (n, m) { var out = '', i; for (i = 0; i < m; i++) out += i < n ? '●' : '○'; return out; };
          var make = [], bowl = null;
          if (gate) {
            make.push(stage.sprite({ id: 'beans', html: '', w: 40, h: 34, x: 27, y: 50, z: 8, label: 'The sack of cocoa beans. Tap to scoop.', tap: function (sp) {
              if (step !== 0) { tell(step > 0 ? 'Beans are done!' : ''); return; }
              scoops += 1; sp.pop(); sound('pop'); stage.burst(27, 50, ['🫘']); if (scoops >= 3) { step = 1; sound('ding'); ask.set(LINES[1]); feel('😀'); } paint();
            } }));
            make.push(stage.sprite({ id: 'grind', html: '', w: 40, h: 34, x: 73, y: 50, z: 8, label: 'The grinder. Tap to turn it.', tap: function (sp) {
              if (step !== 1) { tell(step < 1 ? 'First the beans!' : 'All ground up!'); return; }
              turns += 1; sp.spin(); sound('chop'); if (turns >= 5) { step = 2; sound('ding'); ask.set(LINES[2]); feel('😋'); } paint();
            } }));
            bowl = stage.sprite({ html: '', w: 50, h: 16, x: 50, y: 80, z: 7, label: 'The bowl' }); bowl.el.style.pointerEvents = 'none';
            FLAVORS.forEach(function (f, i) {
              make.push(stage.sprite({ id: 'flavor' + (i + 1), html: '', w: 16, h: 16, x: 17 + i * 22, y: 104, z: 8, label: f[2] + ' chocolate', tap: function () {
                if (step !== 2) { tell(step < 1 ? 'First the beans!' : 'First grind them!'); return; }
                flavor = i; step = 3; sound('yes'); feel('🤩'); make.forEach(function (m) { m.hide(); }); bowl.hide();
                tools.forEach(function (t) { t.show(); }); ask.set(askText); paint(); bar.pop(); stage.burst(BX, BY, ['✨', '🍫']); opened = true; if (made[index].started) made[index].started();
              } }));
            });
          }

          // ---- the bar, the knife and the rows
          var bar = stage.sprite({ html: '', w: BW + 4, h: BH + 4, x: BX, y: BY, z: 3, label: 'Your chocolate bar', hidden: gate }); bar.el.style.pointerEvents = 'none';
          var rowsSp = [], tools = [bar];
          var rowTap = function (i) { return function (sp) {
            if (won || !started() || i >= cuts) return;
            var at = give.indexOf(i); wave += 1; if (at >= 0) { give.splice(at, 1); sound('tick'); } else { give.push(i); sound('pop'); }
            ask.set(askText); paint(); bar.pop();
          }; };
          for (k = 0; k < MAXCUT; k++) { rowsSp.push(stage.sprite({ id: 'row' + (k + 1), html: '<div style="width:100%;height:100%;cursor:pointer"></div>', w: BW, h: BH, x: BX, y: BY, z: 6, hidden: true, label: 'Row ' + (k + 1) + ' of the bar. Tap to give it.', tap: rowTap(k) })); }
          var recut = function (d) {
            if (won || !started()) return; var next = cuts + d; if (next < 1 || next > MAXCUT) { bar.shake(); sound('no'); return; }
            cuts = next; give = []; wave += 1; ask.set(askText); paint(); bar.pop(); sound(d > 0 ? 'chop' : 'tick');
          };
          var join = stage.sprite({ id: 'join', html: tile('↩', false, 5), w: 15, h: 13, x: 12, y: 102, z: 9, hidden: gate, label: 'Join two rows back together', tap: function () { recut(-1); } });
          var cut = stage.sprite({ id: 'cut', html: tile('🔪 Cut', true, 4.4), w: 34, h: 13, x: 78, y: 102, z: 9, hidden: gate, label: 'Cut the bar into one more row', tap: function () { recut(1); } });
          var info = stage.sprite({ html: '', w: 38, h: 13, x: 41, y: 102, z: 8, hidden: gate, label: 'How many rows' }); info.el.style.pointerEvents = 'none';
          var note = stage.sprite({ html: '', w: 90, h: 9.4, x: 50, y: 116.6, z: 8, hidden: gate, label: 'What you are giving' }); note.el.style.pointerEvents = 'none';
          tools.push(join, cut, info, note);
          var barHtml = function () {
            var f = FLAVORS[flavor], out = '', i, j, rh = BH / cuts;
            for (i = 0; i < cuts; i++) {
              var on = give.indexOf(i) >= 0;
              out += '<div style="display:flex;height:' + rh.toFixed(3) + 'cqw">';
              for (j = 0; j < r.d; j++) {
                var mine = j < r.c;
                out += '<span style="flex:1;box-sizing:border-box;margin:.3cqw;border-radius:1cqw;' + (mine ? 'background:' + (on ? 'linear-gradient(#ffe89a,#ffd45c)' : 'linear-gradient(' + f[0] + ',' + f[1] + ')') + ';border:.35cqw solid ' + (on ? INK : 'rgba(0,0,0,.35)') + ';box-shadow:inset 0 .6cqw 0 rgba(255,255,255,.18)' : 'background:repeating-linear-gradient(45deg,#d9dee3 0 1.2cqw,#bfc6cd 1.2cqw 2.4cqw);border:.35cqw solid #9aa3ab;opacity:' + (on ? 0.55 : 1)) + ';display:flex;align-items:center;justify-content:center;font-size:' + Math.min(4.6, rh * 0.5).toFixed(2) + 'cqw;line-height:1">' + (mine && on ? '🎁' : '') + '</span>';
              }
              out += '</div>';
            }
            return '<div style="width:100%;height:100%;box-sizing:border-box;padding:1.7cqw;border-radius:3cqw;background:' + f[1] + ';border:.4cqw solid ' + K.EDGE + ';box-shadow:0 1cqw 0 rgba(0,0,0,.2)">' + out + '</div>';
          };
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : '🍫', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Bar ' + (k + 1) });
          var mark = function (good) { if (!example && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var paint = function () {
            if (gate && step < 3) {
              make[0].set({ html: station('🫘', dotsOf(scoops, 3), step === 0, step > 0), w: 40, h: 34 });
              make[1].set({ html: station('⚙️', dotsOf(turns, 5), step === 1, step > 1), w: 40, h: 34 });
              bowl.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border:.4cqw solid ' + K.EDGE + ';border-top:none;border-radius:0 0 8cqw 8cqw;background:linear-gradient(0deg,#6b3f24 ' + (turns * 20) + '%,#fffdf7 ' + (turns * 20) + '%);display:flex;align-items:flex-start;justify-content:center;font-size:4.6cqw;line-height:1.3">' + (step === 0 || (step === 1 && turns < 5) ? new Array(scoops + 1).join('🫘') : '') + '</div>', w: 50, h: 16 });
              FLAVORS.forEach(function (f, i) { make[2 + i].set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:linear-gradient(' + f[0] + ',' + f[1] + ');border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';opacity:' + (step === 2 ? 1 : 0.35) + ';cursor:pointer"></div>', w: 16, h: 16 }); });
            }
            bar.set({ html: barHtml(), w: BW + 4, h: BH + 4 });
            rowsSp.forEach(function (sp, i) { if (started() && i < cuts) { sp.set({ html: '<div style="width:100%;height:100%;cursor:pointer"></div>', w: BW, h: BH / cuts }); sp.show(); sp.moveTo(BX, BY - BH / 2 + (i + 0.5) * BH / cuts, { jump: true }); } else sp.hide(); });
            info.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;font:700 4cqw/1 Fredoka,sans-serif;color:' + INK + '">' + cuts + (cuts === 1 ? ' row' : ' rows') + '</div>', w: 38, h: 13 });
            var show = teach >= 1 || help, pieces = teach >= 2 || help;
            note.set({ html: show && give.length ? '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:1cqw;color:' + INK + ';font:700 3.6cqw/1 Fredoka,sans-serif;white-space:nowrap">🎁 ' + give.length + ' of ' + cuts + ' rows' + (pieces && part ? ' = ' + (give.length * r.c) + ' of ' + (cuts * r.d) + ' pieces' : '') + '</div>' : '', w: 90, h: 9.4 });
            state.data.cuts = cuts; state.data.give = give.length; state.data.moved = give.length > 0; state.data.started = started();
            var at = null;
            if (!solo && !won && !example) {
              if (step === 0) at = [33, 64]; else if (step === 1) at = [79, 64]; else if (step === 2) at = [21, 112];
              else if (teach >= 2 ? cuts !== r.b : cuts === 1 && !give.length) at = cuts > r.b && teach >= 2 ? [15, 109] : [84, 109];
              else if (teach >= 2 ? give.length < r.a : !give.length) { var free = 0; while (give.indexOf(free) >= 0) free += 1; at = [BX + 20, BY - BH / 2 + (free + 0.5) * BH / cuts + 4]; }
            }
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          paint();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1);
            mark(false); sound('no'); help = true; feel('🤔'); host.shake(); bar.shake(); paint();
            ask.set(solo ? 'Not the right share!' : 'That is {' + give.length + '/' + cuts + '}. They want {' + r.a + '/' + r.b + '}!');
            sk.after(4200, function () { if (mine !== wave || won) return; ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; mark(sk.round.attempts <= 1); feel('😋'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: '🍫' }).pop();
            paint(); bar.pop(); stage.burst(BX, BY, ['🍫', '✨', '😋']);
            ask.set(part ? (give.length * r.c) + ' of ' + (cuts * r.d) + ' pieces. Yum!' : give.length + ' of ' + cuts + ' rows. Yum!');
            K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('All shared! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '🍫', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.give > 0 && d.data.give * r.b === r.a * d.data.cuts); },
        solution: function () { return steps(r.b, r.a); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.cuts === r.trap[0] && d.data.give === r.trap[1]); },
          say: str(o.why || ('Cut it into ' + r.b + ' equal rows. Then give ' + r.a + (r.a === 1 ? ' of them.' : ' of them.'))),
          steps: function () { return steps(r.trap[0], r.trap[1]); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
    }
    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, k) { read(x, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && x.of.length === used[i].of.length && (x.of[0][0] === 1) === (used[i].of[0][0] === 1); })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🍫', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🍫', rounds: made };
  }
  S.shell.add('choco', choco);
})();
