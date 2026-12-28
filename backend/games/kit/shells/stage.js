/* Sidekick game shell: stage. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ stage
     A puppet stage for word problems. The story is three tiny lines, and the child does not answer with a
     number: the child acts the story out, and the stage at the end IS the answer.

       acts: [start, change, change?]   "5 frogs. 3 come in. 2 go away." The stage opens with `start` puppets.
                                         Tapping the left curtain brings one in, tapping the right curtain sends
                                         one off. A negative change is puppets going away. Two changes make a
                                         two-step story.
       more: [a, b]                      "6 frogs. 4 rabbits. How many more frogs?" Two rows of puppets. The child
                                         taps the frogs that have no partner, and each one tapped gets a spotlight.

     A miss plays out: the story is performed properly, one puppet at a time, and then the stage is set back to
     the start for another go (in the last round it is only set back). In a `more` round the two rows pair off
     and the puppets with no partner bounce.
     One choice, asked for first: which puppet (round 1 opens with six to pick from; `play: false` skips it).
     Something to keep: every show that ends well gets a rose in the row at the top.
     Very little to read, and a hand shows the first tap of each kind in every guided round.

     Teaching fades. `teach: 2` (round 1): the stage counts its puppets and the hand stays until the story is
     done. `teach: 1` (round 2): the count only. After that nothing is counted until a miss.

     Round keys: acts or more (at most 20 puppets on stage at any time; `more` rows hold 1 to 8, a > b),
                 trap (acts: the number left on stage in the known slip; more: how many get a spotlight in the slip),
                 teach, lines (your own story lines, up to three), why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no puppet to pick), rounds (3 to 6).
                 To re-theme: puppets [['🐸', 'frogs'], ...] (six).
     The last round is the solo one and may be { alt: [...] }. */
  function stageShell(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('stage', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], kind = 0, MAX = 20;
    var PUPPETS = K.themed(spec.puppets, [['🐸', 'frogs'], ['🐰', 'rabbits'], ['🐥', 'chicks'], ['🐱', 'cats'], ['🐶', 'dogs'], ['🐵', 'monkeys']], function (v) { return Array.isArray(v) && v.length === 2 && v[0] && v[1]; });
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };

    function read(o, name) {
      var trap = +o.trap, r;
      if (Array.isArray(o.acts)) {
        var a = o.acts[0], ch = o.acts.slice(1), run = a, ok = whole(a) && a >= 0 && a <= MAX && ch.length >= 1 && ch.length <= 2;
        ch.forEach(function (d) { if (!whole(d) || d === 0) ok = false; run += d; if (run < 0 || run > MAX) ok = false; });
        if (!ok) fail('stage', name + ' needs `acts`: [start, change, change?] with 0 to ' + MAX + ' puppets on stage all the way through');
        if (run === a) fail('stage', name + ' must end with a different number of puppets than it starts with');
        r = { acts: true, start: a, ch: ch, ans: run };
        if (!whole(trap) || trap < 0 || trap > MAX || trap === run || trap === a) fail('stage', name + ' needs a `trap` from 0 to ' + MAX + ' that is not the answer or the start');
      } else if (Array.isArray(o.more) && o.more.length === 2) {
        var x = o.more[0], y = o.more[1];
        if (!whole(x) || !whole(y) || x > 8 || y < 1 || x <= y) fail('stage', name + ' needs `more`: [a, b] with a bigger than b, and at most 8');
        r = { acts: false, a: x, b: y, ans: x - y };
        if (!whole(trap) || trap < 1 || trap > x + y || trap === r.ans) fail('stage', name + ' needs a `trap` from 1 to ' + (x + y) + ' that is not the answer');
      } else fail('stage', name + ' needs `acts`: [start, change] or `more`: [a, b]');
      r.trap = trap; return r;
    }
    function build(o, index, solo, name, example) {
      var r = read(o, name), onDone = null, onMissed = null;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var opens = index === 0 && !solo && !example && spec.play !== false, again = false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('stage', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var lines = function () {
        if (Array.isArray(o.lines) && o.lines.length) return o.lines.slice(0, 3).map(str);
        var p = PUPPETS[kind], q = PUPPETS[(kind + 1) % PUPPETS.length];
        if (!r.acts) return [r.a + ' ' + p[0] + '   ' + r.b + ' ' + q[0], 'How many more ' + p[0] + '?'];
        return [r.start + ' ' + p[0] + ' on stage.'].concat(r.ch.map(function (d) { return Math.abs(d) + (d > 0 ? ' come in.' : Math.abs(d) === 1 ? ' goes away.' : ' go away.'); }));
      };
      var to = function (n) { var d = n - r.start; return d > 0 ? [{ tap: 'in', times: d }] : [{ tap: 'out', times: -d }]; };
      var spot = function (n, fromEnd) { var out = [], i; for (i = 0; i < n; i++) { var k = fromEnd ? r.a - 1 - i : i; out.push({ tap: k < r.a ? 'a' + (k + 1) : 'b' + (k - r.a + 1) }); } return out; };
      var acted = function () { return r.ch.map(function (d) { return { tap: d > 0 ? 'in' : 'out', times: Math.abs(d) }; }); };   // the story itself, line by line
      var steps = function (n, slip) { return (opens && !again ? [{ tap: 'pick1' }] : []).concat(!r.acts ? spot(n, !slip) : slip ? to(n) : acted()); };
      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var talk = function (easy) {
        var p = PUPPETS[kind][1], q = PUPPETS[(kind + 1) % PUPPETS.length][1], out = [], run = r.start;
        if (!r.acts) {
          spot(r.ans, true).forEach(function (s, k) { out.push(Object.assign(k === 0 ? { say: easy ? 'Puppets stand in pairs, one on top and one below.' : 'Pair them up: ' + r.b + (r.b === 1 ? ' pair.' : ' pairs.') + ' This one has nobody below!' } : k === 1 ? { say: easy ? 'Tap everyone who has nobody below.' : 'And this one has no partner either.' } : {}, s)); });
          return out.concat([{ wait: 200, say: easy ? 'All found. The end!' : r.ans + ' with no partner. So ' + r.ans + ' more ' + (r.ans === 1 ? p.replace(/s$/, '') : p) + ' than ' + q + '.' }]);
        }
        r.ch.forEach(function (d, k) {
          var m = Math.abs(d), id = d > 0 ? 'in' : 'out', list = [], i; for (i = 1; i <= m; i++) list.push(run + (d > 0 ? i : -i));
          var count = 'Count ' + (d > 0 ? 'on' : 'back') + ' from ' + run + ': ' + list.join(', ') + '.', does = m + (d > 0 ? (m === 1 ? ' comes in' : ' come in') : m === 1 ? ' goes away' : ' go away');
          if (easy) out.push({ tap: id, times: m, say: k ? 'Then the next line. Tap ' + id.toUpperCase() + ' for each one.' : d > 0 ? 'Read a line and act it out. IN brings one puppet in.' : 'Read a line and act it out. OUT sends one puppet off.' });
          else if (k) out.push({ tap: id, times: m, say: 'Next, ' + does + '. ' + count });
          else { out.push({ tap: id, say: run + ' ' + p + ' are here. ' + does + ', so there will be ' + (d > 0 ? 'more.' : 'fewer.') }); if (m > 1) out.push({ tap: id, times: m - 1, say: count }); }
          run += d;
        });
        return out.concat([{ wait: 200, say: easy ? 'Everyone on stage now is the answer. The end!' : r.ch.length > 1 ? r.start + r.ch.map(function (d) { return d > 0 ? ' + ' + d : ' − ' + -d; }).join('') + ' = ' + r.ans + '. Both parts are done!' : r.ch[0] > 0 ? r.start + ' and ' + r.ch[0] + ' make ' + r.ans + '. That is everybody!' : r.start + ' take away ' + -r.ch[0] + ' leaves ' + r.ans + '.' }]);
      };
      return {
        id: 'show' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'The end!', scene: 'paper', height: 104,
        say: o.say || (solo ? 'Last show. You can do it!' : (opens ? 'Pick your puppet. Then ' : '') + (r.acts ? (opens ? 'act out the story!' : 'Act out the story!') : (opens ? 'tap the ones with no partner!' : 'Tap the ones with no partner!'))),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (r.acts ? 'Yes! ' + r.ans + ' at the end.' : 'Yes! ' + r.ans + ' more.')),
        gated: opens, talk: talk, askNow: function () { return lines().join(' '); }, comeBack: function () { again = this.back = true; },   // after a lesson: no opening step again, and the help stays on
        setup: function (stage, sk) {
          var self = this, gate = opens && !again, on = r.acts ? r.start : 0, replay = false, lit = [], won = false, wave = 0, started = !gate, moved = false, help = again, pairs = false, k;
          var act = 0, after = function (k) { return r.start + r.ch.slice(0, k + 1).reduce(function (a, d) { return a + d; }, 0); };   // act: the line of the story that is being played, after(k): how many are on stage when line k is over
          var p = function () { return PUPPETS[kind][0]; }, q = function () { return PUPPETS[(kind + 1) % PUPPETS.length][0]; };
          // the theater
          stage.block({ x: 0, y: 0, w: 100, h: 104, color: '#3b2a4a', round: 0, z: 1 });
          stage.block({ x: 0, y: 33, w: 100, h: 52, color: 'linear-gradient(#ffe9b8 0%, #ffd98a 100%)', round: 0, z: 1 });
          stage.block({ x: 0, y: 85, w: 100, h: 19, color: 'repeating-linear-gradient(90deg, #b9793f 0 11.6cqw, #a56a35 11.6cqw 12cqw)', round: 0, z: 2 });
          stage.block({ x: 0, y: 30, w: 100, h: 5, color: 'radial-gradient(circle at 5cqw 0, #c2283a 4.6cqw, transparent 4.8cqw) 0 0 / 10cqw 5cqw repeat-x', round: 0, z: 4 });
          // the story card, at the top
          stage.block({ x: 3, y: 8, w: 94, h: 21, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🦉', size: 9, x: 11, y: 18.5, z: 6, float: true, label: 'The owl' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 11, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var story = function () { return lines().join('\n'); }, intro = 'Pick your puppet!';
          var ask = stage.label({ id: 'ask', text: started ? story() : intro, x: 58, y: 18.5, w: 72, size: 4.4, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 2600, function () { if (mine !== wave || won) return; ask.set(started ? story() : intro); }); };
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { n: on, moved: false, started: started, fair: true } }); state.el.style.pointerEvents = 'none';

          // acts: a curtain on each side. Left brings one in, right sends one off.
          var curtain = function (flip, arrow) { return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:' + (flip ? '0 0 0 5cqw' : '0 0 5cqw 0') + ';background:repeating-linear-gradient(90deg,#c2283a 0 2.6cqw,#a81f30 2.6cqw 5.2cqw);border:.5cqw solid #7c1322;display:flex;align-items:center;justify-content:center;cursor:pointer"><span style="width:13cqw;height:13cqw;border-radius:50%;background:' + (flip ? '#ffb3a6' : '#b8ecb0') + ';border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .7cqw 0 ' + K.EDGE + ';display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 3.6cqw/1 Fredoka,sans-serif;color:' + INK + '">' + arrow + '<span style="font-size:4.4cqw;line-height:1;margin-top:.3cqw">➡️</span></span></div>'; };
          var cast = stage.sprite({ html: '', w: 64, h: 48, x: 50, y: 60, z: 3, label: 'The puppets on stage' }); cast.el.style.pointerEvents = 'none';
          var count = stage.sprite({ html: '', w: 14, h: 8, x: 50, y: 39.5, z: 6, label: 'How many on stage' }); count.el.style.pointerEvents = 'none';
          var castHtml = function () {
            var out = '', i, size = on > 15 ? 7 : on > 10 ? 8 : 9;
            for (i = 0; i < on; i++) out += '<span style="width:' + (size + 2.4) + 'cqw;flex:none;text-align:center;font-size:' + size + 'cqw;line-height:1.2">' + p() + '</span>';
            return '<div style="width:100%;height:100%;display:flex;flex-wrap:wrap;align-content:flex-end;justify-content:center;padding-bottom:1cqw;box-sizing:border-box">' + out + '</div>';
          };
          var change = function (d) {
            if (won) return;
            if (!started) { tell('Pick your puppet first!'); return; }
            if (replay) { replay = false; on = r.start; act = 0; }          // a tap during the replay starts again from the top of the story
            var next = on + d; if (next < 0 || next > MAX) { (d > 0 ? inC : outC).shake(); sound('no'); return; }
            wave += 1; on = next; moved = true; if (act < r.ch.length && on === after(act)) act += 1; pairs = false; ask.set(story()); draw(); sound(d > 0 ? 'pop' : 'tick'); feel('👀');
            var f = stage.sprite({ emoji: p(), size: 8, x: d > 0 ? 12 : 50, y: 70, z: 30 }); sk.after(30, function () { f.moveTo(d > 0 ? 50 : 88, 70); }); sk.after(330, function () { f.remove(); });
          };
          var inC = r.acts ? stage.sprite({ id: 'in', html: curtain(false, 'IN'), w: 18, h: 52, x: 9, y: 60, z: 5, label: 'Left curtain. Tap to bring one puppet on stage.', tap: function () { change(1); } }) : null;
          var outC = r.acts ? stage.sprite({ id: 'out', html: curtain(true, 'OUT'), w: 18, h: 52, x: 91, y: 60, z: 5, label: 'Right curtain. Tap to send one puppet off stage.', tap: function () { change(-1); } }) : null;

          // more: two rows, every puppet its own sprite. A tapped puppet steps into a spotlight.
          var rows = [], face = function (e, hot, hop, dim) { return '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;' + (dim ? 'opacity:.4;' : '') + 'background:' + (hot ? 'radial-gradient(#fff3a0 0 55%, #ffd45c 56% 100%)' : 'transparent') + ';' + (hot ? 'border:.4cqw solid ' + K.EDGE + ';' : '') + 'display:flex;align-items:center;justify-content:center;font-size:7.6cqw;line-height:1;cursor:pointer' + (hop ? ';animation:sk-wiggle .5s ease-in-out infinite' : '') + '">' + e + '</div>'; };
          if (!r.acts) {
            var put = function (rowName, m, y, e) {
              for (var i = 0; i < m; i++) (function (i) {
                var id = rowName + (i + 1);
                rows.push({ id: id, row: rowName, i: i, e: e, sp: stage.sprite({ id: id, html: '', w: 10.4, h: 10.4, x: 9.5 + i * 11.6, y: y, z: 6, hidden: !started, label: 'A puppet. Tap to put it in the spotlight.', tap: function (sp) {
                  if (won || !started) return;
                  var at = lit.indexOf(id); wave += 1; pairs = false; moved = true;
                  if (at >= 0) { lit.splice(at, 1); sound('tick'); } else { lit.push(id); sound('pop'); sp.pop(); }
                  ask.set(story()); draw();
                } }) });
              })(i);
            };
            put('a', r.a, 52, function () { return p(); }); put('b', r.b, 70, function () { return q(); });
          }

          // the one choice: which puppet. Picking one opens the show.
          var dots = [];
          if (gate) PUPPETS.forEach(function (pp, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ';display:flex;align-items:center;justify-content:center;font-size:8cqw;line-height:1;cursor:pointer">' + pp[0] + '</div>', w: 13.6, h: 13.6, x: 11.5 + i * 15.4, y: 94, z: 12, label: 'Pick this puppet', tap: function () {
              if (started) return; kind = i; started = true; dots.forEach(function (d) { d.hide(); });
              rows.forEach(function (it, j) { it.sp.show(); sk.after(50 * j, function () { it.sp.pop(); }); });
              sound('ding'); feel('😀'); ask.set(story()); draw(); cast.pop(); if (self.started) self.started();
            } }));
          });

          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : '🌹', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Show ' + (k + 1) });
          var mark = function (good) { if (!example && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var point = function () {
            if (solo || won || pairs || example) { hand.hide(); return; }
            var at = null;
            if (!started) at = [15, 101];
            else if (r.acts) { if (teach >= 2 ? act < r.ch.length : !moved) at = [(teach >= 2 ? on < after(act) : r.ch[0] > 0) ? 13 : 95, 72]; }   // the hand follows the story, one line after the other
            else if (teach >= 2 ? lit.length < r.ans : !moved) { var free = rows.filter(function (it) { return it.row === 'a' && it.i >= r.b && lit.indexOf(it.id) < 0; })[0]; if (free) at = [free.sp.x + 3, 60]; }
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          var draw = function () {
            if (r.acts) { cast.set({ html: started ? castHtml() : '', w: 64, h: 48 }); count.set({ html: started && (teach >= 1 || help) ? '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:99px;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);color:#ffd45c;display:flex;align-items:center;justify-content:center;font:700 5.4cqw/1 Fredoka,sans-serif">' + on + '</div>' : '', w: 14, h: 8 }); }
            rows.forEach(function (it) { it.sp.set({ html: face(it.e(), lit.indexOf(it.id) >= 0, pairs && it.row === 'a' && it.i >= r.b, pairs && !(it.row === 'a' && it.i >= r.b)), w: 10.4, h: 10.4 }); });
            state.data.n = r.acts ? on : lit.length; state.data.moved = moved; state.data.started = started;
            state.data.fair = r.acts || lit.every(function (id) { return id.charAt(0) === 'a'; });
            point();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), t = 0;
            mark(false); sound('no'); help = true; feel('🤔'); host.shake();
            if (!r.acts) {
              // the rows pair off, top to bottom, and the ones left over bounce
              pairs = true; lit = []; draw();
              ask.set(solo ? 'Look who has no partner!' : 'Pair them up. Who is left?');
              sk.after(4200, function () { if (mine !== wave || won) return; pairs = false; draw(); ask.set(story()); });
              return;
            }
            if (solo) { on = r.start; act = 0; moved = false; draw(); ask.set('That is not how it ends!'); sk.after(2600, function () { if (mine !== wave || won) return; ask.set(story()); }); return; }
            // the story is performed properly, one puppet at a time, then the stage is set back to the start
            on = r.start; replay = true; draw(); ask.set('Watch the story!');
            r.ch.forEach(function (d) { for (var i = 0; i < Math.abs(d); i++) { t += 340; (function (s) { sk.after(t, function () { if (mine !== wave || won) return; on += s; draw(); sound(s > 0 ? 'pop' : 'tick'); }); })(d > 0 ? 1 : -1); } t += 500; });
            sk.after(t + 1500, function () { if (mine !== wave || won) return; replay = false; on = r.start; act = 0; moved = false; draw(); ask.set(story()); });
          };
          onDone = function () {
            won = true; wave += 1; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide(); help = true;
            var sticker = stage.get('star' + index); if (sticker) sticker.set({ emoji: '🌹' }).pop();
            if (!r.acts) pairs = true;
            draw(); stage.burst(50, 62, ['🌹', '👏', '✨']);
            ask.set(r.acts ? r.ans + ' ' + p() + '. The end! 👏' : r.ans + ' more ' + p() + '! 👏');
            K.cheer(stage, sk, K.streak(tally, index), 50, 40);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (v) { return v === true; }).length; ask.set('Bravo! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '🌹', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.fair && d.data.n === r.ans); },
        solution: function () { return steps(r.ans, false); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.n === r.trap); },
          say: str(o.why || (r.acts ? 'Do what the story says, one line at a time.' : 'Pair them up. Count only the ones with no partner.')),
          steps: function () { return steps(r.trap, true); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
    }
    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && Array.isArray(x.acts) === Array.isArray(used[i].acts) && (!x.acts || x.acts.slice(1).map(function (d) { return d > 0; }).join() === used[i].acts.slice(1).map(function (d) { return d > 0; }).join()); })[0] || used[i], P = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🎭', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🌹', rounds: made };
  }
  S.shell.add('stage', stageShell);
})();
