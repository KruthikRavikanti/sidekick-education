/* Sidekick game shell: tiny. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ tiny
     Tiny House, for "times as big" and scale. Tiny people live under the floor and copy the things of the big
     house, some number of times smaller.

       real: 20, scale: 5        the big thing is 20 long and it is 5 times as long as the tiny copy.
                                 The child builds the tiny copy block by block (4).
       tiny: 10, scale: 5        the tiny drawing is 10 long and the real thing is 5 times as long.
                                 The child dials the real length (50).
       trap: 15                  the number the known slip makes

     A miss plays out: a copy that is too long pokes through the tiny wall, one that is too short gets a puzzled
     look from the tiny family. The game starts with play: pick a tiny neighbor and knock on the floor three times
     (`play: false` skips it). Teaching fades: round 1 cuts the big thing into equal pieces, one for each "times",
     round 2 draws the cuts without the counts, then nothing.

     Round keys: real (up to 30) and scale, with an answer up to 20; or tiny and scale, with an answer up to 99;
                 trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), neighbors (six emoji). */
  var THINGS = [['🪑', 'chair'], ['🛁', 'tub'], ['🧺', 'basket'], ['📖', 'book'], ['🧸', 'bear'], ['🪣', 'pail'], ['🗝', 'key']];
  S.shell.add('tiny', function (spec) {
    return K.build('tiny', spec, {
      picks: ['🐭', '🐞', '🐌', '🦋', '🐸', '🐿'], pickKey: 'neighbors', pickLabel: 'Pick this tiny neighbor', lines: ['Pick a tiny neighbor!', 'Knock on the floor! Tap 3 times.'], intro: 'Pick a tiny neighbor. Knock on the floor!',
      host: '👵', hostLabel: 'Gran, who lives upstairs', bg: 'linear-gradient(#fbeedd 0%, #ecd3ad 100%)', emoji: '🏠', done: 'The tiny house is all set up!', last: 'Last thing. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, s = o.scale;
        if (!int(s) || s < 2 || s > 10) fail('tiny', name + ' needs a `scale` from 2 to 10');
        if (o.real != null) { if (!int(o.real) || o.real > 30 || o.real % s || !int(o.trap) || o.trap < 1 || o.trap > 20 || o.trap === o.real / s) fail('tiny', name + ' needs `real` (up to 30, a multiple of the scale) and a `trap` from 1 to 20 that is not the answer'); return { shrink: true, real: o.real, scale: s, ans: o.real / s, trap: o.trap }; }
        if (!int(o.tiny) || o.tiny < 1 || o.tiny > 20 || o.tiny * s > 99 || !int(o.trap) || o.trap < 1 || o.trap > 99 || o.trap === o.tiny * s) fail('tiny', name + ' needs `real` or `tiny`, with an answer up to 99 and a `trap` that is not the answer');
        return { shrink: false, tiny: o.tiny, scale: s, ans: o.tiny * s, trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return G.r.shrink ? 'Tap + to build the tiny copy. It must be ' + G.r.scale + ' times shorter.' : 'The real thing is ' + G.r.scale + ' times as long as the tiny one. How long is the real one?'; },
      ask: function (G) { var r = G.r, th = THINGS[(G.index * 2 + r.scale) % THINGS.length][1]; return r.shrink ? 'The big ' + th + ' is ' + r.real + ' long. Make mine ' + r.scale + ' times smaller!' : 'My ' + th + ' is ' + r.tiny + ' long. The real one is ' + r.scale + ' times as long!'; }, action: 'Move in!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r, th = THINGS[(G.index * 2 + r.scale) % THINGS.length][1];
        return r.shrink ? ['The big ' + th + ' has ' + r.scale + ' equal parts. See the dotted lines?', { at: 1, say: 'Build a tiny one as long as 1 part.' }] : ['The blue blocks are the tiny ' + th + '. Count ' + r.tiny + '.', { at: 1, say: 'Each block down here is ' + r.scale + ' up in the big house.' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r; return r.shrink ? [r.scale + ' times as long means ' + r.scale + ' tiny ones fit along it.', { at: 1, say: 'So share ' + r.real + ' into ' + r.scale + ' equal parts. Each is ' + r.ans + '.' }, { at: r.ans, say: 'Check: ' + r.scale + ' × ' + r.ans + ' = ' + r.real + '. A perfect fit!' }]
          : ['Every 1 on the tiny one is really ' + r.scale + '.', { at: 1, say: 'There are ' + r.tiny + ' of them. That is ' + r.tiny + ' × ' + r.scale + '.' }, { at: 99, say: r.tiny + ' × ' + r.scale + ' = ' + r.ans + '. Going up to real size, we multiply.' }];
      },
      win: function (G) { var r = G.r; return r.shrink ? 'Yes! ' + r.real + ' is ' + r.scale + ' times as long as ' + r.ans + '.' : 'Yes! ' + r.scale + ' × ' + r.tiny + ' = ' + r.ans + '.'; },
      why: function (G) { return G.r.shrink ? '"' + G.r.scale + ' times as long" means ' + G.r.scale + ' copies of the tiny one fit along the big one. It is not ' + G.r.scale + ' less.' : 'Every 1 on the tiny drawing is ' + G.r.scale + ' on the real thing. Multiply.'; },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.ans, out = []; if (G.r.shrink) return [{ tap: 'more', times: v }]; if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hist = [], poke = false, th = THINGS[(X.index * 2 + r.scale) % THINGS.length], big = r.shrink ? r.real : r.ans, U = Math.min(2.9, 84 / Math.max(big, r.shrink ? 20 : r.tiny));
        var view = X.g(st.sprite({ html: '', w: 100, h: 60, x: 50, y: 58, z: 3, label: 'The big house above, the tiny house below' })); view.el.style.pointerEvents = 'none';
        var who = X.play({ emoji: X.pick(), size: 9, x: 88, y: 79, keep: true, label: 'Your tiny neighbor', onTap: function () { st.burst(88, 70, ['🎵']); }, after: function (sp) { sp.pop(); } });
        var icon = X.g(st.sprite({ emoji: th[0], size: 8, x: 90, y: 38, z: 5 })); icon.el.style.pointerEvents = 'none';
        var read = X.g(st.sprite({ html: '', w: 44, h: 10.5, x: 50, y: 93, z: 6 })); read.el.style.pointerEvents = 'none';
        var turn = function (dv, cap) { return function () { var v = d.n + dv; if (v < 0 || v > cap) { sound('no'); read.shake(); return; } hist.push(d.n); d.n = v; d.moved = true; poke = false; sound(dv > 0 ? 'pop' : 'tick'); }; };
        if (r.shrink) { X.key('less', '−', 20, 26, false, 'One block shorter', turn(-1, 20), 7, 107); X.key('more', '+', 66, 48, true, 'One block longer', turn(1, 20), 7, 107); K.tape(X, 93, { w: 50, cap: 20, set: function () { hist.push(d.n); poke = false; } }); }
        else { X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } d.n = hist.pop(); d.moved = d.n > 0; poke = false; sound('tick'); }, 5, 107); X.key('ten', '+10', 44, 34, true, 'Ten longer', turn(10, 99), 5, 107); X.key('one', '+1', 81, 30, true, 'One longer', turn(1, 99), 5, 107); K.padNote(X, 107, 10, 1); K.tape(X, 93, { w: 50, set: function () { hist.push(d.n); poke = false; } }); }
        return {
          picked: function () { who.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', i, cuts = X.teach >= 1 || X.help, nums = X.teach >= 2 || X.help, x0 = 6, topLen = r.shrink ? r.real : d.n, lowLen = r.shrink ? d.n : r.tiny, piece = r.shrink ? r.real / r.scale : r.tiny;
            out += K.txt(6, 5.4, 'big house', 3, '#8a6a4a', 'start') + '<rect x="' + x0 + '" y="8" width="' + Math.max(topLen * U, 0.1) + '" height="9" rx="2" fill="#f2b266" stroke="' + K.LINE + '" stroke-width=".5"/>';
            if (r.shrink) { if (cuts) for (i = 1; i < r.scale; i++) out += '<line x1="' + (x0 + i * piece * U) + '" y1="8" x2="' + (x0 + i * piece * U) + '" y2="17" stroke="' + K.LINE + '" stroke-width=".4" stroke-dasharray="1.2 1"/>'; if (nums) for (i = 0; i < r.scale; i++) out += K.txt(x0 + (i + 0.5) * piece * U, 14.4, i + 1, 3.2); out += K.txt(x0 + r.real * U + 2, 14.6, r.real, 4.2, INK, 'start'); if ((poke || X.won()) && d.n) for (i = 0; i < r.scale; i++) out += '<rect x="' + (x0 + i * d.n * U + 0.2) + '" y="18.4" width="' + (d.n * U - 0.4) + '" height="3.6" rx=".8" fill="' + (X.won() ? '#7bd88f' : '#ff8a5c') + '" stroke="' + K.LINE + '" stroke-width=".35"/>'; }
            else if (topLen) out += K.txt(x0 + Math.min(topLen * U, 84) + 2, 14.6, topLen, 4.2, INK, 'start');
            out += '<line x1="2" y1="24" x2="98" y2="24" stroke="#8a5a2b" stroke-width="1.6"/>' + K.txt(6, 29.6, 'tiny house', 3, '#8a6a4a', 'start') + '<rect x="4" y="31" width="' + (r.shrink ? 62 : 92) + '" height="20" rx="2" fill="rgba(255,255,255,.5)" stroke="' + K.LINE + '" stroke-width=".5"/>';
            for (i = 0; i < lowLen; i++) out += '<rect x="' + (x0 + i * U + 0.15) + '" y="36" width="' + (U - 0.3) + '" height="8" rx=".8" fill="' + (r.shrink && x0 + (i + 1) * U > 66 ? '#ff8a5c' : '#6ec6ff') + '" stroke="' + K.LINE + '" stroke-width=".35"/>';
            if (!r.shrink) { out += K.txt(x0 + r.tiny * U + 2, 42.4, r.tiny, 4.2, INK, 'start'); if (cuts) out += K.txt(50, 49.4, '1 here is ' + r.scale + ' up there', 3, '#8a6a4a'); if (nums && !X.won()) for (i = 0; i < Math.min(r.scale, 10); i++) out += '<rect x="' + (x0 + i * r.tiny * U * (84 / Math.max(r.ans * U, 84))) + '" y="8" width="' + (r.tiny * U * (84 / Math.max(r.ans * U, 84)) - 0.4) + '" height="9" rx="1.4" fill="none" stroke="' + K.LINE + '" stroke-width=".35" stroke-dasharray="1.2 1"/>'; }
            view.set({ html: X.started() ? '<svg viewBox="0 0 100 60" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 60 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.6cqw/1 Fredoka,sans-serif;color:#ffd45c">' + (r.shrink ? 'tiny one: ' : 'real one: ') + (d.n || '?') + '</div>', w: 44, h: 10.5 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; if (r.shrink) return d.n < r.ans ? [70, 114] : [23, 114]; return d.n > r.ans ? [15, 114] : r.ans - d.n >= 10 ? [48, 114] : [85, 114]; },
          miss: function () { poke = true; who.shake(); X.say(X.solo ? (d.n > r.ans ? 'Too big! It does not fit.' : 'Too small!') : r.shrink ? (d.n > r.ans ? 'Too long! ' + r.scale + ' of those do not fit along the big one.' : 'Too short! ' + r.scale + ' of those do not reach the end of the big one.') : (d.n > r.ans ? 'Too long for the real one!' : 'Too short! Every 1 down here is ' + r.scale + ' up there.')); X.later(4800, function () { poke = false; X.say(X.askFor()); }); },
          win: function () { who.spin(); st.burst(88, 70, ['💖', '✨']); X.say('A perfect fit for the tiny family!'); }
        };
      }
    });
  });
})();
