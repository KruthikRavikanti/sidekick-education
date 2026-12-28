/* Sidekick game shell: smoothie. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ smoothie
     A smoothie bar, for adding fractions. The game starts with making a smoothie, before any math: pick a
     fruit and run the blender. Then orders come in.

       add: [[a, b], [c, d]]    "1/2 cup and 1/3 cup. How full?" Two pours go into one tall jug, one on top of the
                                other. The jug has a ruler the child re-rules (halves, thirds ... twelfths) and a
                                clip that slides up and down the marks. The answer is where the clip sits: the clip
                                has to be at the top of the smoothie. Nothing is typed.

     Rounds 1 and 2 pour first, so the child can see the top and has to find marks that land on it: that is what
     a common bottom number is. From round 3 the jug is empty and the child sets the marks and the clip first, then
     pours to find out (`see: true` or `false` on a round overrides this).
     A miss plays out: the smoothie rises to where it really ends, above or below the clip.
     Any marks that land on the top are right (3/6 for 1/2), so equal fractions come for free.
     Something to keep: every order adds a cup to the row at the top.

     Teaching fades. `teach: 2` (round 1): the clip reads out its fraction and each pour is labeled. `teach: 1`
     (round 2): the clip only. After that the clip says nothing until a miss.

     Round keys: add (two fractions with bottoms from 2 to 12, adding up to 1 or less, with a common bottom of 12 or less),
                 trap ([marks, clip] in the known slip), see, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no smoothie making), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  function smoothie(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('smoothie', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], fruit = 0;
    var FRUITS = [['🍓', '#f2647c'], ['🍌', '#f7d55a'], ['🥭', '#f5a03a'], ['🫐', '#7b6fd6'], ['🥝', '#93c95a'], ['🍑', '#f7a58d']];
    var NAMES = ['', '', 'halves', 'thirds', 'fourths', 'fifths', 'sixths', 'sevenths', 'eighths', 'ninths', 'tenths', 'elevenths', 'twelfths'];
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };

    function read(o, name) {
      var f = o.add, ok = Array.isArray(f) && f.length === 2;
      if (ok) f.forEach(function (x) { if (!Array.isArray(x) || !whole(x[0]) || !whole(x[1]) || x[1] < 2 || x[1] > 12 || x[0] < 1 || x[0] >= x[1]) ok = false; });
      if (!ok) fail('smoothie', name + ' needs `add`: [[a, b], [c, d]], two fractions less than 1');
      var a = f[0][0], b = f[0][1], c = f[1][0], d = f[1][1], den = b * d / gcd(b, d), num = a * den / b + c * den / d, t = o.trap;
      if (den > 12 || num > den) fail('smoothie', name + ' must add up to 1 or less, with a common bottom number of 12 or less');
      if (!Array.isArray(t) || !whole(t[0]) || !whole(t[1]) || t[0] < 2 || t[0] > 12 || t[1] < 1 || t[1] > t[0] || t[1] * den === num * t[0]) fail('smoothie', name + ' needs a `trap`: [marks, clip] that is not the answer');
      return { a: a, b: b, c: c, d: d, den: den, num: num, trap: t };
    }
    function build(o, index, solo, name, demo) {
      var r = read(o, name), onDone = null, onMissed = null, again = false;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate = index === 0 && !solo && !demo && spec.play !== false, see = o.see == null ? index < 2 && !solo : !!o.see;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('smoothie', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || ('{' + r.a + '/' + r.b + '} and {' + r.c + '/' + r.d + '} cup. How full?'));
      var play = function (m, k) { var out = []; if (m > 2) out.push({ tap: 'marksMore', times: m - 2 }); if (k > 0) out.push({ tap: 'up', times: k }); return out; };
      var steps = function (m, k) { return (gate && !again ? [{ tap: 'pick1' }, { tap: 'play', times: 4 }] : []).concat(play(m, k)); };
      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      var fr = function (a, b) { return '{' + a + '/' + b + '}'; }, by = function (n) { for (var l = [], v = n; v <= r.den; v += n) l.push(v); return l.join(', '); }, cuts = r.den - 2, A = r.a * r.den / r.b, C2 = r.c * r.den / r.d, all = cuts + r.num, One = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
      var how = ['Two pours are in the jug. Tap + marks to cut it in equal parts.', { at: cuts, say: 'Now slide the red clip up to the top.' }];
      var lines = r.b === r.d ? ['Both pours are ' + NAMES[r.b] + '. The pieces are the same size!', { at: 1, say: 'So cut the jug in ' + NAMES[r.b] + ' too.' }, { at: cuts, say: 'Count the pieces: ' + r.a + ' + ' + r.c + ' = ' + r.num + '.' }, { at: all, say: 'Still ' + NAMES[r.b] + '! Pouring does not make a piece smaller.' }].filter(function (l) { return cuts > 1 || l.at !== 1 || /^Count/.test(l.say); })
        : [One(NAMES[r.b]) + ' and ' + NAMES[r.d] + '? Different sizes! Find marks that fit both.', { at: 1, say: 'Count by ' + r.b + ': ' + by(r.b) + '. By ' + r.d + ': ' + by(r.d) + '. Both hit ' + r.den + '!' }, { at: cuts, say: fr(r.a, r.b) + ' is ' + A + ' small ' + (A > 1 ? 'pieces' : 'piece') + '. ' + fr(r.c, r.d) + ' is ' + C2 + '.' }, { at: all, say: A + ' + ' + C2 + ' = ' + r.num + ' pieces. So ' + fr(r.num, r.den) + ' of the jug.' }];
      return {
        how: how, lines: lines, askNow: function () { return askText; }, gated: gate, comeBack: function () { again = true; this.back = true; },   // after a lesson: no opening step this time, and the help stays on
        id: 'order' + (index + 1), phase: solo ? 'solo' : 'guided', action: see ? 'Serve!' : 'Pour!', scene: 'paper', height: 126,
        say: o.say || (solo ? 'Last order. You can do it!' : gate ? 'Pick a fruit! Then blend it. Then change the marks. Slide the clip to the top.' : see ? 'Change the marks. Slide the clip to the top.' : 'Guess first! Set the clip, then pour.'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || ('Yes! {' + r.a + '/' + r.b + '} + {' + r.c + '/' + r.d + '} = {' + r.num + '/' + r.den + '}.')),
        setup: function (stage, sk) {
          var open = gate && !again, step = open ? 0 : 2, whirs = 0, m = 2, k = 0, moved = false, won = false, wave = 0, help = again, poured = see, k2, JX = 50, JT = 30, JH = 58, JW = 30;
          var started = function () { return step === 2; }, B = function () { return FRUITS[(fruit + 1) % FRUITS.length]; };
          stage.block({ x: 0, y: 0, w: 100, h: 126, color: 'linear-gradient(#fff1d6 0%, #ffe6bd 74%, #7fc9c0 74%, #68b8ae 100%)', round: 0, z: 1 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🐻', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The customer' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a fruit!', 'Blend it!'];
          var ask = stage.label({ id: 'ask', text: started() ? askText : LINES[step], x: 58, y: 15.5, w: 72, size: 4.4, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 2400, function () { if (mine !== wave || won) return; ask.set(started() ? askText : LINES[step]); }); };
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { m: 2, k: 0, moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var frac = function (a, b, size) { return '<span style="display:inline-flex;flex-direction:column;align-items:center;font:700 ' + size + 'cqw/1 Fredoka,sans-serif"><span>' + a + '</span><span style="width:100%;height:.35cqw;background:currentColor;margin:.25cqw 0"></span><span>' + b + '</span></span>'; };

          // ---- making a smoothie: pick a fruit, then run the blender
          var blender = stage.sprite({ id: 'play', html: '', w: 44, h: 50, x: 50, y: 58, z: 8, hidden: !open, label: 'The blender. Tap to blend.', tap: function (sp) {
            if (step !== 1) { tell('Pick a fruit first!'); return; }
            whirs += 1; sp.shake(); sound('chop'); stage.burst(50, 44, [FRUITS[fruit][0]]);
            if (whirs >= 4) { step = 2; sound('yes'); feel('😋'); sp.hide(); tools.forEach(function (t) { t.show(); }); ask.set(askText); stage.burst(50, 56, ['🥤', '✨']); if (made[index].started) made[index].started(); }
            paint();
          } });
          var dots = [];
          if (open) FRUITS.forEach(function (f, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + f[0] + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 104, z: 12, label: 'Pick this fruit', tap: function () {
              if (step !== 0) return; fruit = i; step = 1; dots.forEach(function (d) { d.hide(); }); sound('ding'); feel('😀'); ask.set(LINES[1]); paint();
            } }));
          });

          // ---- the jug, its ruler and the clip
          var jug = stage.sprite({ html: '', w: 76, h: JH + 8, x: JX, y: JT + JH / 2, z: 3, hidden: open, label: 'The jug' }); jug.el.style.pointerEvents = 'none';
          var jugHtml = function () {
            var A = FRUITS[fruit], Bc = B(), ha = poured ? r.a / r.b * JH : 0, hb = poured ? r.c / r.d * JH : 0, i, marks = '', showClip = teach >= 1 || help;
            for (i = 0; i <= m; i++) marks += '<span style="position:absolute;left:0;right:0;bottom:' + (i / m * JH).toFixed(3) + 'cqw;height:0;border-top:.35cqw solid rgba(5,74,41,' + (i === 0 || i === m ? 0.9 : 0.55) + ')"></span>';
            // the name of each pour: dark on a white tag, above the marks, so it reads on every fruit
            var lab = function (h, base, a, b) { var q = Math.min(3.6, (h - 2) / 2.5); return teach >= 2 && poured && h > 5 ? '<span style="position:absolute;left:50%;transform:translate(-50%,50%);bottom:' + (base + h / 2).toFixed(2) + 'cqw;padding:.4cqw 1.6cqw;border-radius:1.4cqw;background:#ffffff;color:' + INK + ';line-height:0">' + frac(a, b, q.toFixed(2)) + '</span>' : ''; };
            return '<div style="position:relative;width:100%;height:100%">'
              + '<div style="position:absolute;left:' + (38 - JW / 2) + 'cqw;top:4cqw;width:' + JW + 'cqw;height:' + JH + 'cqw;box-sizing:content-box;border:.5cqw solid ' + K.EDGE + ';border-top:none;border-radius:0 0 3cqw 3cqw;background:rgba(255,255,255,.75);overflow:hidden">'
              + '<span style="position:absolute;left:0;right:0;bottom:0;height:' + ha.toFixed(3) + 'cqw;background:' + A[1] + ';transition:height .7s ease"></span><span style="position:absolute;left:0;right:0;bottom:' + ha.toFixed(3) + 'cqw;height:' + hb.toFixed(3) + 'cqw;background:' + Bc[1] + ';transition:height .7s ease .35s, bottom .7s ease"></span>'
              + marks + lab(ha, 0, r.a, r.b) + lab(hb, ha, r.c, r.d) + '</div>'
              // the clip: an arrow on the right of the jug, at mark k
              + '<div style="position:absolute;left:' + (38 + JW / 2 + 1.2) + 'cqw;top:' + (4 + JH - k / m * JH - 4.2).toFixed(3) + 'cqw;height:8.4cqw;display:flex;align-items:center;transition:top .2s ease"><span style="width:0;height:0;border-top:2.6cqw solid transparent;border-bottom:2.6cqw solid transparent;border-right:4cqw solid #e2543f"></span><span style="min-width:8cqw;height:8.4cqw;padding:0 1.4cqw;box-sizing:border-box;border-radius:1.6cqw;background:#e2543f;color:#ffffff;display:flex;align-items:center;justify-content:center">' + (showClip ? frac(k, m, 3.4) : '') + '</span></div>'
              + '<div style="position:absolute;left:0;width:' + (38 - JW / 2 - 1.5) + 'cqw;top:4cqw;height:' + JH + 'cqw;display:flex;align-items:center;justify-content:flex-end"><span style="padding:.3cqw 1.6cqw .4cqw;border-radius:99px;background:#ffffff;border:.35cqw solid ' + INK + ';font:700 3.2cqw/1.2 Fredoka,sans-serif;color:' + INK + '">' + NAMES[m] + '</span></div></div>';
          };
          var set = function (dm, dk) {
            if (won || !started()) return;
            var nm = m + dm, nk = dm ? 0 : k + dk; if (nm < 2 || nm > 12 || nk < 0 || nk > nm) { jug.shake(); sound('no'); return; }
            m = nm; k = nk; moved = true; if (!see) poured = false; wave += 1; ask.set(askText); paint(); sound(dm ? 'chop' : 'tick');
          };
          var key = function (id, text, x, w, hot, label, fn) { return stage.sprite({ id: id, html: tile(text, hot, 4.4), w: w, h: 13, x: x, y: 104, z: 9, hidden: open, label: label, tap: fn }); };
          var tools = [jug, key('marksLess', '− marks', 13, 22, false, 'Fewer marks on the jug', function () { set(-1, 0); }), key('marksMore', '+ marks', 37, 22, true, 'More marks on the jug', function () { set(1, 0); }),
            key('down', '▼', 66, 15, false, 'Slide the clip down one mark', function () { set(0, -1); }), key('up', '▲', 86, 15, true, 'Slide the clip up one mark', function () { set(0, 1); })];
          for (k2 = 0; k2 < total; k2++) stage.sprite({ id: 'star' + k2, emoji: tally[k2] === undefined ? '⚪' : '🥤', size: 3.8, x: 96.6 - (total - 1 - k2) * 5, y: 4.4, z: 6, label: 'Order ' + (k2 + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var paint = function () {
            if (open && step < 2) blender.set({ html: '<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;opacity:' + (step === 1 ? 1 : 0.4) + ';cursor:pointer"><div style="width:26cqw;height:30cqw;box-sizing:border-box;border:.5cqw solid ' + K.EDGE + ';border-radius:2cqw 2cqw 5cqw 5cqw;background:linear-gradient(0deg,' + FRUITS[fruit][1] + ' ' + (whirs * 25) + '%,rgba(255,255,255,.8) ' + (whirs * 25) + '%);display:flex;align-items:center;justify-content:center;font-size:11cqw;line-height:1">' + (step === 1 && whirs < 4 ? FRUITS[fruit][0] : '') + '</div><div style="width:32cqw;height:9cqw;box-sizing:border-box;border:.5cqw solid ' + K.EDGE + ';border-radius:2cqw;background:#5d6b7a;display:flex;align-items:center;justify-content:center;color:#ffd45c;font:700 4cqw/1 Fredoka,sans-serif">' + (step === 1 ? '●○○○○'.slice(0, 0) + new Array(whirs + 1).join('●') + new Array(5 - whirs).join('○') : '') + '</div></div>', w: 44, h: 50 });
            jug.set({ html: jugHtml(), w: 76, h: JH + 8 });
            state.data.m = m; state.data.k = k; state.data.moved = moved; state.data.started = started();
            var at = null, need = m * r.num % r.den !== 0;
            if (!solo && !won) {
              if (step === 0) at = [15, 111]; else if (step === 1) at = [56, 74];
              else if (teach >= 2 ? need : !moved) at = [41, 111];
              else if (teach >= 2 ? k * r.den !== r.num * m : k === 0) at = [(teach >= 2 && k * r.den > r.num * m ? 66 : 86) + 3, 111];
            }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          paint();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), high = k * r.den > r.num * m;
            mark(false); help = true; feel('🤔'); host.shake(); poured = true; paint(); sound(see ? 'no' : 'tick');
            sk.after(see ? 0 : 900, function () { if (mine !== wave || won) return; if (!see) sound('no'); });
            ask.set(solo ? (high ? 'Too high!' : 'Too low!') : high ? 'Your clip is too high!' : 'Your clip is too low!');
            sk.after(4400, function () { if (mine !== wave || won) return; if (!see) poured = false; paint(); ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; poured = true; mark(sk.round.attempts <= 1); feel('😋'); hand.hide(); paint();
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: '🥤' }).pop();
            sk.after(see ? 0 : 900, function () { sound('yes'); stage.burst(JX, JT + 10, ['🥤', '✨', FRUITS[fruit][0]]); });
            ask.set('{' + k + '/' + m + '} cup. Slurp!');
            if (!demo) K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1900, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('All served! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '🥤', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.k > 0 && d.data.k * r.den === r.num * d.data.m); },
        solution: function () { return steps(r.den, r.num); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.m === r.trap[0] && d.data.k === r.trap[1]); },
          say: str(o.why || (r.b === r.d ? 'The pieces are the same size. Only count how many.' : 'The pieces are different sizes. Find marks that fit both.')),
          steps: function () { return steps(r.trap[0], r.trap[1]); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved && d.data.k > 0); }
      };
    }
    // a sister round for the opening example and for "Let's do one together": the same kind of problem with other numbers, full help, and nothing in it is counted
    var used = [], sort = function (x) { return x.add[0][1] === x.add[1][1]; }, sister = function (i, easy) {
      var me = used[i], list = rounds.slice(0, last), back = list.slice(0, i).reverse(), on = list.slice(i + 1), pool = easy ? on.concat(back) : back.concat((rounds[last].alt || []).filter(function (x) { return x !== me; }), on);
      var best = pool.filter(function (x) { return sort(x) === sort(me); })[0], D = build(Object.assign({}, best || me, { teach: 2, see: true }), Math.min(i, last - 1), false, 'a lesson', true); D.same = !best; return D;
    };
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🥤', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🥤', rounds: made };
  }
  S.shell.add('smoothie', smoothie);
})();
