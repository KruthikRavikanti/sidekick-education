/* Sidekick game shell: feelings. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ feelings
     Feelings HQ, for reading how a character feels. A few lines tell what happened to a character. The child sets
     the feelings desk to how the character feels (two arrows flip through feelings) and taps the lines that show it.

       who: '👧', name: 'Mia'
       parts: ['Mia dropped her big pink cake.', 'Her lip shook.', 'A tear ran down her cheek.']
       feel: 'sad', clues: [2, 3]              the feeling, and the lines that show it (counted from 1)
       feels: ['happy', 'sad', 'mad', 'sleepy']  the feelings on the desk (default: happy, sad, mad, scared)
       trap: { feel: 'sad', clues: [1, 2, 3] }   the known slip. `clues: []` is allowed: right feeling, no proof

     A miss plays out: the character wears the feeling that was set, and it does not fit. The game starts with play:
     pick a desk worker and press the big button three times (`play: false` skips it). A speaker button reads the lines.

     tell: ['...', '...', '...']             what a tutor says about this one: a line for each clue, then one for the feeling

     Round keys: who, name, parts (3 or 4 lines), feel, clues, feels, trap, tell, teach, ask, why, win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), workers (six emoji).
     Feelings the shell can show: happy, sad, mad, scared, surprised, sleepy. */
  var FACE = { happy: '😀', sad: '😢', mad: '😠', scared: '😨', surprised: '😲', sleepy: '😴' };
  S.shell.add('feelings', function (spec) {
    return K.build('feelings', spec, {
      picks: ['🤖', '🦊', '🐼', '🐸', '🦉', '🐨'], pickKey: 'workers', pickLabel: 'Pick this desk worker', lines: ['Pick a desk worker!', 'Press the big button! Tap 3 times.'], intro: 'Pick a desk worker. Press the button!',
      ear: true, host: '🧑‍🚀', hostLabel: 'The desk chief', bg: 'linear-gradient(#f1e8ff 0%, #dfd0fb 100%)', emoji: '💭', done: 'Feelings HQ is closed for the night!', last: 'Last one. You can do it!',
      read: function (o, name) {
        var feels = o.feels || ['happy', 'sad', 'mad', 'scared'], p = o.parts, c = (o.clues || []).slice().sort(), t = o.trap || {}, tc = (t.clues || []).slice().sort(), ok = function (l) { return l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= p.length; }); };
        if (!Array.isArray(p) || p.length < 3 || p.length > 4 || !o.name) fail('feelings', name + ' needs a `name` and 3 or 4 `parts`');
        if (feels.length < 3 || feels.length > 5 || !feels.every(function (f) { return FACE[f]; }) || feels.indexOf(o.feel) < 0 || feels.indexOf(t.feel) < 0) fail('feelings', name + ' needs `feel` and `trap.feel` from `feels` (3 to 5 of: ' + Object.keys(FACE).join(', ') + ')');
        if (!c.length || !ok(c) || !ok(tc) || (t.feel === o.feel && String(tc) === String(c))) fail('feelings', name + ' needs `clues` and a `trap` that is not the right desk');
        return { who: o.who || '🧒', name: o.name, parts: p, feels: feels, feel: feels.indexOf(o.feel) + 1, clues: c, trapFeel: feels.indexOf(t.feel) + 1, trapClues: tc };
      },
      data: function () { return { feel: 0, pins: '' }; }, height: 128,
      say: function (G) { return 'Read what happened. Tap the lines that show how ' + G.r.name + ' feels. Then pick the feeling with the arrows.'; },
      ask: function (G) { return 'How does ' + G.r.name + ' feel? Tap the clues!'; }, action: 'Send it!',
      win: function (G) { return 'Yes! ' + G.r.name + ' feels ' + G.r.feels[G.r.feel - 1] + '. The clues show it.'; },
      why: function () { return 'Look for what the character does with their face, body or voice. That shows the feeling.'; },
      how: function (G) { var r = G.r; return ['One line tells what happened. That is not a feeling.', { at: 1, say: 'Tap the lines where a face or a body shows it.' }, { at: r.clues.length, say: 'Then tap ▶ until the desk shows that feeling.' }]; },
      lesson: function (G) { var r = G.r, k = r.clues.length, t = G.o.tell; return t ? t.map(function (l, i) { return { at: Math.min(i, k), say: l }; }) : ['What does ' + r.name + ' DO? This line shows it.', { at: 1, say: 'Here is one more thing ' + r.name + ' does.' }, { at: k, say: 'Who acts like that? Somebody who feels ' + r.feels[r.feel - 1] + '.' }]; },
      steps: function (G, slip) { var r = G.r, out = []; (slip ? r.trapClues : r.clues).forEach(function (v) { out.push({ tap: 'f' + v }); }); return out.concat([{ tap: 'next', times: slip ? r.trapFeel : r.feel }]); },   // first the clues, then the feeling they show
      check: function (r, d) { return d.feel === r.feel && d.pins === r.clues.join(','); }, trap: function (r, d) { return d.feel === r.trapFeel && d.pins === r.trapClues.join(','); },
      ready: function (r, d) { return d.feel > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.parts.length, m = r.feels.length + 1, on = r.parts.map(function () { return false; }), lines = [], shown = '', rowH = n === 4 ? 11.6 : 13, y0 = n === 4 ? 39 : 41;
        var who = X.g(st.sprite({ emoji: r.who, size: 9, x: 9, y: 31, z: 6, label: r.name })); who.el.style.pointerEvents = 'none';
        X.g(st.sprite({ id: 'hear', emoji: '🔊', size: 8.8, x: 91, y: 31, z: 8, label: 'Hear the lines read aloud', tap: function (sp) { sp.pop(); K.speak(r.parts.join(' ')); } }));
        r.parts.forEach(function (t, i) { lines.push(X.g(st.sprite({ id: 'f' + (i + 1), html: '', w: 92, h: rowH - 1.6, x: 50, y: y0 + i * rowH, z: 6, label: 'Line: ' + t, tap: X.act(function (sp) { on[i] = !on[i]; d.moved = true; shown = ''; sound(on[i] ? 'pop' : 'tick'); sp.pop(); }) }))); });
        var dy = y0 + n * rowH + 5.5, desk = X.g(st.sprite({ html: '', w: 58, h: 14, x: 50, y: dy, z: 6, label: 'The feelings desk' })); desk.el.style.pointerEvents = 'none';
        var flip = function (dv) { return function () { d.feel = (d.feel + dv + m) % m; d.moved = true; shown = ''; sound('tick'); desk.pop(); }; };
        X.key('prev', '◀', 11.5, 15, false, 'The feeling before', flip(-1), 5, dy, 13); X.key('next', '▶', 88.5, 15, true, 'The next feeling', flip(1), 5, dy, 13);
        var worker = X.g(st.sprite({ emoji: X.pick(), size: 6, x: 50, y: dy + 12, z: 5 })); worker.el.style.pointerEvents = 'none';
        X.play({ emoji: '💡', size: 16, x: 50, y: 62, label: 'The big button', onTap: function () { st.burst(50, 50, ['✨']); } });
        return {
          picked: function () { worker.set({ emoji: X.pick() }); },
          draw: function () {
            lines.forEach(function (sp, i) { sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;padding:0 2.6cqw 0 ' + (i === 0 ? 13 : 2.6) + 'cqw;background:' + (on[i] ? '#fff3c4' : '#ffffff') + ';border:' + (on[i] ? '.9cqw solid #e0a800' : '.5cqw solid ' + INK) + ';border-radius:2.2cqw;font:500 ' + (r.parts[i].length > 38 ? 3.4 : 3.8) + 'cqw/1.12 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + r.parts[i] + '</div>', w: 92, h: rowH - 1.6 }); });
            var f = d.feel ? r.feels[d.feel - 1] : '';
            desk.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:2.4cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:3cqw;font:700 5cqw/1 Fredoka,sans-serif;color:#ffd45c"><span style="font-size:8cqw">' + (f ? FACE[f] : '❔') + '</span>' + (f || 'feels?') + '</div>', w: 58, h: 14 });
            who.set({ emoji: shown || r.who }); d.pins = on.map(function (v, i) { return v ? i + 1 : 0; }).filter(Boolean).join(',');
          },
          point: function () {
            if (X.teach >= 2) for (var i = 0; i < n; i++) if (on[i] !== (r.clues.indexOf(i + 1) >= 0)) return [80, y0 + i * rowH + 6];
            return (X.teach >= 2 ? d.feel !== r.feel : X.teach >= 1 && !d.moved) ? [92, dy + 8] : null;
          },
          miss: function () {
            if (d.feel !== r.feel) { shown = FACE[r.feels[d.feel - 1]]; who.pop(); X.say(X.solo ? 'Hmm. That feeling does not fit.' : r.name + ' does not look ' + r.feels[d.feel - 1] + '. Read the clues again.'); }
            else {
              var bad = [], left = 0, i; for (i = 0; i < n; i++) { var fit = r.clues.indexOf(i + 1) >= 0; if (on[i] && !fit) bad.push(i); if (!on[i] && fit) left += 1; }
              bad.forEach(function (j) { on[j] = false; lines[j].shake(); });
              X.say(X.solo ? (bad.length ? 'One line does not show a feeling.' : 'What shows it? Tap the proof.') : bad.length ? 'That line tells what happened. It does not show the feeling.' : left + ' more line' + (left === 1 ? ' shows' : 's show') + ' how ' + r.name + ' feels.');
            }
            X.later(4800, function () { shown = ''; X.say(X.askFor()); });
          },
          win: function () { shown = FACE[r.feels[r.feel - 1]]; who.pop(); worker.spin(); st.burst(50, dy - 9, ['✨', '💖']); X.say('Message sent! ' + r.name + ' feels ' + r.feels[r.feel - 1] + '.'); }
        };
      }
    });
  });
})();
