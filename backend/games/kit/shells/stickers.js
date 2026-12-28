/* Sidekick game shell: stickers. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ stickers
     A sticker shop, for multiplying a bigger number by a small one. Every sheet holds the same number of stickers,
     drawn as squares of a hundred, strips of ten and singles. The child packs a box with enough for every sheet.

       sheets: [4, 23]            "4 sheets of 23. Pack the box!" The child adds hundreds, strips and singles.
                                  Ten singles snap into a strip and ten strips into a square, so regrouping happens
                                  in the picture. The box is right when it holds 4 x 23.
       sheets: [4, 23], parts: true
                                  The piles are kept apart and nothing snaps: the strips pile must hold 4 lots of 20
                                  and the singles pile 4 lots of 3 (80 + 12). On a win the piles join into 92.

     A miss plays out: the box is shared over the sheets one by one. Too few leaves a sheet with holes, too many
     leaves stickers over. The game starts with play: pick a sticker and peel three (`play: false` skips it).
     Something to keep: the child's sticker goes on the row at the top for every round.

     Teaching fades. `teach: 2` (round 1): each sheet says its number and the box lists the parts (4 x 20, 4 x 3).
     `teach: 1` (round 2): each sheet says its number. After that nothing is written until a miss.

     Round keys: sheets ([2 to 6 sheets, 11 to 399 on each], product up to 999), parts,
                 trap (a number that is not the product), teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6).
                 To re-theme: stickers ['⭐', ...] (six).
     With `parts: true` each pile is built one tap at a time, so keep sheets x tens and sheets x ones at 20 or less.
     The last round is the solo one and may be { alt: [...] }. */
  var HUE = ['#ffc83d', '#ff8fb1', '#6ec6ff', '#ffa25c', '#b48cf2', '#58d6c9'];
  function stickers(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('stickers', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], kind = 0, PICKS = K.themed(spec.stickers, ['⭐', '🌈', '🚀', '🐱', '🦋', '💎']);
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var taps = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };

    function read(o, name) {
      var s = o.sheets;
      if (!Array.isArray(s) || s.length !== 2 || !whole(s[0]) || !whole(s[1]) || s[0] < 2 || s[0] > 6 || s[1] < 11 || s[1] > 399 || s[0] * s[1] > 999) fail('stickers', name + ' needs `sheets`: [2 to 6, 11 to 399] with a product up to 999');
      var n = s[0], m = s[1], H = Math.floor(m / 100), T = Math.floor(m / 10) % 10, O = m % 10, ans = n * m;
      if (!whole(o.trap) || o.trap < 1 || o.trap > 999 || o.trap === ans) fail('stickers', name + ' needs a `trap`: a number that is not the product');
      if (o.parts && (n * T > 20 || n * O > 20 || n * H > 20 || (!H && o.trap > 209))) fail('stickers', name + ' has a pile that needs more than 20 taps with `parts`');
      return { n: n, m: m, H: H, T: T, O: O, ans: ans, trap: o.trap, parts: !!o.parts };
    }
    // what a tutor would say while the hand plays the same kind of round
    function tell(r) {
      var a = r.n * r.H * 100, b = r.n * r.T * 10, c = r.n * r.O, s = function (v, w) { return v + ' ' + w + (v === 1 ? '' : 's'); }, n1 = r.n * r.H, n2 = n1 + r.n * r.T, l = [];
      if (r.H) l.push(s(r.n, 'sheet') + ' with ' + s(r.H, 'hundred') + ' each. That is ' + a + '.');
      if (r.T) l.push({ at: n1, say: (r.H ? 'Then the strips' : s(r.n, 'sheet') + ' with ' + s(r.T, 'strip') + ' each') + ': ' + r.n + ' × ' + r.T + ' is ' + s(r.n * r.T, 'strip') + '.' });
      l.push({ at: n2, say: r.parts || c < 10 ? 'Now the singles: ' + r.n + ' × ' + r.O + ' is ' + c + '.' : 'Singles: ' + r.n + ' × ' + r.O + ' is ' + c + '. Ten of them make a strip!' });
      return l.concat([{ at: 99, say: [a, b, c].filter(Boolean).join(' + ') + ' = ' + r.ans + '.' }]);
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('stickers', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), big = r.ans >= 100 || r.trap >= 100;
      var askFor = function () { return str(o.ask || (r.n + ' sheets of ' + r.m + '. Pack the box!')); };
      var digits = function (v) { return taps('hund', Math.floor(v / 100)).concat(taps('ten', Math.floor(v / 10) % 10), taps('one', v % 10)); };
      var steps = function (slip) {
        var out = gate0 && !again ? [{ tap: 'pick1' }, { tap: 'play', times: 3 }] : [];
        if (slip) return out.concat(r.parts && !r.H ? taps('ten', Math.floor(r.trap / 10)).concat(taps('one', r.trap % 10)) : digits(r.trap));
        return out.concat(r.parts ? taps('hund', r.n * r.H).concat(taps('ten', r.n * r.T), taps('one', r.n * r.O))
          : demo ? taps('hund', r.n * r.H).concat(taps('ten', r.n * r.T), taps('ten', Math.floor(r.n * r.O / 10)), taps('one', r.n * r.O % 10))   // sheet by sheet, the way a person would explain it
          : digits(r.ans));
      };
      me = {
        gated: gate0, askNow: askFor, comeBack: function () { again = true; this.back = true; }, lines: tell(r),
        how: ['A strip is 10 stickers. A small square is 1.', { at: 1, say: r.parts ? 'Strips for all ' + r.n + ' sheets first. Then the singles.' : 'Pack enough for all ' + r.n + ' sheets.' }],
        id: 'stickers' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Share them!', scene: 'paper', height: 124,
        say: o.say || (solo ? 'Last box. You can do it!' : (gate0 ? 'Pick a sticker. Peel 3! Then pack' : 'Pack') + (r.parts ? ' the strips for every sheet. Then the singles.' : ' enough stickers for every sheet.')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || 'Yes! ' + r.n + ' × ' + r.m + ' = ' + r.ans + '.'),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, peeled = 0, h = 0, t = 0, o1 = 0, hist = [], moved = false, won = false, wave = 0, help = again, shared = false, joined = false, k;
          var started = function () { return step === 2; }, sum = function () { return h * 100 + t * 10 + o1; };
          stage.block({ x: 0, y: 0, w: 100, h: 124, color: 'linear-gradient(#fff1f7 0%, #ffe3ee 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🧑‍🎨', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The sticker maker' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a sticker!', 'Peel 3! Tap the sheet.'];
          var ask = stage.label({ id: 'ask', text: started() ? askFor() : LINES[step], x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { h: 0, t: 0, o: 0, sum: 0, moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var view = stage.sprite({ html: '', w: 100, h: 70, x: 50, y: 60, z: 3, label: 'The sheets and the box' }); view.el.style.pointerEvents = 'none';
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : PICKS[kind], size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Box ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          // one drawing routine for a sheet and for the box: squares of a hundred, strips of ten, singles in columns
          var pile = function (hh, tt, oo, x, y, w, hgt, tint) {
            var cols = hh * 10.7 + tt * 1.55 + Math.ceil(oo / 10) * 1.55, c = Math.min(hgt / 10, cols ? w / cols : 9, 2.3), out = '', cx = x + (w - cols * c) / 2, i, j, st = 'stroke="' + K.LINE + '" stroke-width="' + Math.min(0.28, c * 0.2).toFixed(2) + '"';
            for (i = 0; i < hh; i++) { out += '<rect x="' + cx.toFixed(2) + '" y="' + y + '" width="' + (10 * c).toFixed(2) + '" height="' + (10 * c).toFixed(2) + '" rx="' + (c * 0.5).toFixed(2) + '" fill="' + tint + '" ' + st + '/>'; if (c >= 0.9) for (j = 1; j < 10; j++) out += '<path d="M' + (cx + j * c).toFixed(2) + ' ' + y + 'v' + (10 * c).toFixed(2) + 'M' + cx.toFixed(2) + ' ' + (y + j * c).toFixed(2) + 'h' + (10 * c).toFixed(2) + '" stroke="' + K.LINE + '" stroke-width=".1" opacity=".5"/>'; cx += 10.7 * c; }
            for (i = 0; i < tt; i++) { out += '<rect x="' + cx.toFixed(2) + '" y="' + y + '" width="' + (1.15 * c).toFixed(2) + '" height="' + (10 * c).toFixed(2) + '" rx="' + (c * 0.4).toFixed(2) + '" fill="' + tint + '" ' + st + '/>'; if (c >= 0.9) for (j = 1; j < 10; j++) out += '<path d="M' + cx.toFixed(2) + ' ' + (y + j * c).toFixed(2) + 'h' + (1.15 * c).toFixed(2) + '" stroke="' + K.LINE + '" stroke-width=".1" opacity=".5"/>'; cx += 1.55 * c; }
            for (i = 0; i < oo; i++) out += '<rect x="' + (cx + Math.floor(i / 10) * 1.55 * c).toFixed(2) + '" y="' + (y + (9 - i % 10) * c + 0.05 * c).toFixed(2) + '" width="' + (1.15 * c).toFixed(2) + '" height="' + (0.9 * c).toFixed(2) + '" rx="' + (c * 0.3).toFixed(2) + '" fill="' + tint + '" ' + st + '/>';
            return out;
          };
          var sw = Math.min(24, (92 - (r.n - 1) * 2) / r.n), sx0 = 50 - (r.n * sw + (r.n - 1) * 2) / 2;
          var keys = [], key = function (id, text, x, w, hot, label, fn, size) { var sp = stage.sprite({ id: id, html: tile(text, hot, size || 4.4), w: w, h: 12, x: x, y: 106, z: 9, hidden: gate, label: label, tap: function () { if (won || !started()) return; fn(); } }); keys.push(sp); return sp; };
          var note = function (text) { if (solo) return; var mine = wave; ask.set(text); sk.after(1700, function () { if (mine !== wave || won) return; ask.set(askFor()); }); };
          var add = function (what) {
            if (sum() + (what === 'h' ? 100 : what === 't' ? 10 : 1) > 999 || (r.parts && (what === 'h' ? h : what === 't' ? t : o1) >= 20)) { view.shake(); sound('no'); return; }
            hist.push([h, t, o1]); wave += 1; shared = false; moved = true; ask.set(askFor());
            if (what === 'h') h += 1; else if (what === 't') t += 1; else o1 += 1;
            sound('pop');
            if (!r.parts) {
              if (o1 >= 10) { o1 -= 10; t += 1; sound('ding'); stage.burst(52, 80, ['✨']); note('10 singles snap into 1 strip!'); }
              if (t >= 10) { t -= 10; h += 1; sound('ding'); stage.burst(30, 80, ['✨']); note('10 strips snap into 1 hundred!'); }
            }
            draw();
          };
          var both = r.parts ? r.H > 0 : big || r.H > 0;
          key('undo', '↩', both ? 10 : 14, both ? 14 : 18, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } var p = hist.pop(); h = p[0]; t = p[1]; o1 = p[2]; moved = sum() > 0; wave += 1; shared = false; ask.set(askFor()); draw(); sound('tick'); });
          if (both) key('hund', '▦ 100', 33, 26, true, 'A square of one hundred stickers', function () { add('h'); }, 4.2);
          key('ten', '▮ 10', both ? 60.5 : 46, both ? 24 : 34, true, 'A strip of ten stickers', function () { add('t'); });
          key('one', '▪ 1', both ? 85 : 81, both ? 20 : 26, true, 'One sticker', function () { add('o'); });
          var peel = stage.sprite({ id: 'play', html: '', w: 44, h: 22, x: 50, y: 58, z: 9, hidden: true, label: 'A sheet of stickers to peel', tap: function (sp) {
            if (step !== 1) return; peeled += 1; sp.pop(); sound('pop'); stage.burst(30 + peeled * 10, 52, [PICKS[kind]]);
            if (peeled >= 3) { step = 2; sp.hide(); sound('ding'); feel('😍'); keys.forEach(function (s) { s.show(); }); ask.set(askFor()); if (me.started) me.started(); } draw();
          } });
          var dots = [];
          if (gate) PICKS.forEach(function (e, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + e + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 106, z: 12, label: 'Pick this sticker', tap: function () {
              if (step !== 0) return; kind = i; step = 1; dots.forEach(function (dd) { dd.hide(); }); peel.show(); peel.pop(); sound('ding'); ask.set(LINES[1]); draw();
            } }));
          });
          var draw = function () {
            var out = '', i, tint = HUE[kind % HUE.length], lab = teach >= 1 || help, full = Math.floor(sum() / r.m), txt = function (x, y, s, size, anchor, fill) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="' + (anchor || 'middle') + '" fill="' + (fill || INK) + '" font-family="Fredoka,sans-serif">' + s + '</text>'; };
            if (step === 1) peel.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:space-evenly;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:3cqw;box-shadow:0 1cqw 0 ' + K.EDGE + ';font-size:9cqw;line-height:1;cursor:pointer">' + [0, 1, 2].map(function (q) { return '<span style="opacity:' + (q < peeled ? '.18' : '1') + '">' + PICKS[kind] + '</span>'; }).join('') + '</div>', w: 44, h: 22 });
            if (started()) {
              for (i = 0; i < r.n; i++) {
                var x = sx0 + i * (sw + 2), ok = shared && (i < full), short = shared && i === full && sum() < r.ans;
                out += '<rect x="' + x.toFixed(2) + '" y="2" width="' + sw.toFixed(2) + '" height="27" rx="2" fill="' + (ok ? '#e2f8df' : short ? '#ffe7df' : '#fffdf7') + '" stroke="' + K.LINE + '" stroke-width=".5"' + (short ? ' stroke-dasharray="1.4 1"' : '') + '/>';
                out += '<g opacity="' + (shared && !ok ? '.3' : '1') + '">' + pile(r.H, r.T, r.O, x + 1.4, 5, sw - 2.8, 21, shared && !ok ? '#d8d8d8' : tint) + '</g>';
                if (ok) out += txt(x + sw - 3, 7, '✔', 4.6, 'middle', '#17803d');
                if (lab) out += txt(x + sw / 2, 33.4, r.m, 3.6);
              }
              // the box
              out += '<rect x="5" y="36.5" width="90" height="31" rx="3" fill="#fff7e2" stroke="' + K.LINE + '" stroke-width=".6"/><rect x="67" y="38.5" width="26" height="27" rx="2.4" fill="#1f2d3a"/>';
              out += pile(h, t, o1, 8, 41, 56, 22, tint);
              var words = r.parts && !joined ? [h ? h * 100 : null, t * 10, o1].filter(function (v) { return v != null; }).join(' + ') : String(sum());
              out += txt(80, (teach >= 2 || help) && !won ? 47.5 : 54.4, sum() ? words : '?', words.length > 9 ? 3.6 : words.length > 5 ? 4.6 : 7, 'middle', '#ffd45c');
              if ((teach >= 2 || help) && !won) { var lines = []; if (r.H) lines.push(r.n + ' × ' + r.H * 100); if (r.T) lines.push(r.n + ' × ' + r.T * 10); if (r.O) lines.push(r.n + ' × ' + r.O); lines.forEach(function (s, q) { out += txt(80, 53.2 + q * 4 + (3 - lines.length) * 2, s, 3, 'middle', '#ffffff'); }); }
            }
            view.set({ html: '<svg viewBox="0 0 100 70" style="width:100%;height:100%">' + out + '</svg>', w: 100, h: 70 });
            state.data.h = h; state.data.t = t; state.data.o = o1; state.data.sum = sum(); state.data.moved = moved; state.data.started = started();
            var at = null, need;
            if (!solo && !won && !shared) {
              var xs = both ? { undo: 12, hund: 36, ten: 63, one: 87 } : { undo: 17, ten: 50, one: 84 };
              if (step === 0) at = [15, 113]; else if (step === 1) at = [54, 68];
              else if (teach >= 2) {
                need = r.parts ? [r.n * r.H, r.n * r.T, r.n * r.O] : [Math.floor(r.ans / 100), Math.floor(r.ans / 10) % 10, r.ans % 10];
                if (r.parts ? (h > need[0] || t > need[1] || o1 > need[2]) : sum() > r.ans) at = [xs.undo, 113];
                else if (r.parts ? t < need[1] : sum() + 10 <= r.ans && h >= need[0]) at = [xs.ten, 113];
                else if (h < need[0]) at = [xs.hund, 113];
                else if (r.parts ? o1 < need[2] : sum() < r.ans) at = [xs.one, 113];
              } else if (!moved) at = [xs.ten, 113];
            }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), v = sum(), full = Math.floor(v / r.m);
            mark(false); sound('no'); help = true; shared = true; feel('🤔'); host.shake(); draw(); view.pop();
            if (solo) ask.set(v < r.ans ? 'Not enough stickers!' : 'Too many stickers!');
            else if (r.parts && v === r.ans) ask.set('Right total! Now make each pile: ' + r.n + ' × ' + r.T * 10 + ' and ' + r.n + ' × ' + r.O + '.');
            else if (r.parts && t !== r.n * r.T) ask.set('Strips: every sheet has ' + r.T * 10 + '. You need ' + r.n + ' lots!');
            else if (r.parts && o1 !== r.n * r.O) ask.set('Singles: every sheet has ' + r.O + '. You need ' + r.n + ' lots!');
            else ask.set(v < r.ans ? 'That fills ' + full + (full === 1 ? ' sheet. ' : ' sheets. ') + (r.ans - v) + ' short!' : (v - r.ans) + ' stickers left over!');
            sk.after(4800, function () { if (mine !== wave || won) return; shared = false; draw(); ask.set(askFor()); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; shared = true; joined = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide();
            var sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: PICKS[kind] }).pop();
            draw(); view.pop(); stage.burst(50, 40, [PICKS[kind], '✨', PICKS[kind]]);
            ask.set(r.n + ' × ' + r.m + ' = ' + r.ans + '! ' + PICKS[kind]);
            if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('Every box packed! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', PICKS[kind], '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); if (!d || !d.data.started) return false; return r.parts ? d.data.h === r.n * r.H && d.data.t === r.n * r.T && d.data.o === r.n * r.O : d.data.sum === r.ans; },
        solution: function () { return steps(false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.sum === r.trap); },
          say: str(o.why || (r.parts ? 'Every sheet has strips and singles. Times both by the number of sheets.' : 'Count the singles on all the sheets. Ten of them make a new strip!')),
          steps: function () { return steps(true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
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
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).sort(function (a, b) { var w = function (o) { return o.sheets[0] * o.sheets[1]; }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return !!o.parts + '' + (o.sheets[1] > 99); }) || by(function (o) { return !!o.parts; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '⭐', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '⭐', rounds: made };
  }
  S.shell.add('stickers', stickers);
})();
