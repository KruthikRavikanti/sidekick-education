/* Sidekick game shell: casefile. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ casefile
     Case Board, for answering from what the text says. A small mystery, three suspects and four notes. The child
     taps the suspect and pins the notes that prove it. Notes that are true but prove nothing stay off the board.

       q: 'Who ate the pie?'
       suspects: [{ e: '🐶', n: 'Dog' }, { e: '🐱', n: 'Cat' }, { e: '🦜', n: 'Bird' }], who: 1
       notes: ['Muddy paw prints go to the dog bed.', 'The kitchen clock is blue.', 'The pie was apple.', 'There are crumbs on the dog bed.']
       clues: [1, 4]                               the notes that prove it (counted from 1)
       trap: { who: 2, clues: [1, 4] }             the known slip. `clues: []` is allowed: right suspect, no proof

     A miss plays out: a suspect with no note pointing at it has an alibi, and a note that proves nothing falls off
     the board. The game starts with play: pick a detective and stamp the case file three times (`play: false`
     skips it). A speaker button reads the notes aloud.

     tell: ['...', '...', '...']                 what a tutor says about this case: one line for each clue, then one for the suspect

     Round keys: q, suspects (3), who, notes (4), clues, trap, tell, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), detectives (six emoji). */
  S.shell.add('casefile', function (spec) {
    return K.build('casefile', spec, {
      picks: ['🦉', '🦊', '🐸', '🐼', '🐶', '🐱'], pickKey: 'detectives', pickLabel: 'Pick this detective', lines: ['Pick a detective!', 'Stamp the case file! Tap 3 times.'], intro: 'Pick a detective. Stamp the file!',
      ear: true, host: '🧔', hostLabel: 'The chief', bg: 'linear-gradient(#f4ead6 0%, #e2d0aa 100%)', emoji: '🗝', done: 'Every case is closed!', last: 'Last case. You can do it!',
      read: function (o, name) {
        var s = o.suspects, nn = o.notes, c = (o.clues || []).slice().sort(), t = o.trap || {}, tc = (t.clues || []).slice().sort(), ok = function (l) { return l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= 4; }); };
        if (!o.q || !Array.isArray(s) || s.length !== 3 || !s.every(function (x) { return x && x.e && x.n; }) || !(o.who >= 1 && o.who <= 3)) fail('casefile', name + ' needs `q`, three `suspects` ({ e, n }) and `who`');
        if (!Array.isArray(nn) || nn.length !== 4 || !c.length || !ok(c) || !ok(tc) || !(t.who >= 1 && t.who <= 3) || (t.who === o.who && String(tc) === String(c))) fail('casefile', name + ' needs four `notes`, `clues`, and a `trap` that is not the right board');
        return { q: o.q, suspects: s, who: o.who, notes: nn, clues: c, trapWho: t.who, trapClues: tc };
      },
      data: function () { return { who: 0, pins: '' }; }, height: 126,
      say: function () { return 'Read the notes. Pin the ones that prove it. Then tap who did it.'; },
      ask: function (G) { return G.r.q + ' Pin the proof!'; }, action: 'Case closed!',
      win: function (G) { return 'Yes! The notes point to ' + G.r.suspects[G.r.who - 1].n + '.'; },
      why: function () { return 'A note is proof only if it points to who did it. Find where the notes say so.'; },
      how: function (G) { var k = G.r.clues.length; return ['All four notes are true. Only some prove who did it.', { at: 1, say: 'Tap a note to pin it. Pin the ones that point to someone.' }, { at: k, say: 'Then tap the one they point to.' }]; },
      lesson: function (G) { var r = G.r, k = r.clues.length, t = G.o.tell; return t ? t.map(function (l, i) { return { at: Math.min(i, k), say: l }; }) : ['Read this note. Which of the three does it point to?', { at: 1, say: 'Here is one more that points the same way.' }, { at: k, say: 'They all point to ' + r.suspects[r.who - 1].n + '. The others prove nothing.' }]; },
      steps: function (G, slip) { var r = G.r, out = []; (slip ? r.trapClues : r.clues).forEach(function (v) { out.push({ tap: 'f' + v }); }); return out.concat([{ tap: 's' + (slip ? r.trapWho : r.who) }]); },   // first the notes, then the name: the answer comes from the notes
      check: function (r, d) { return d.who === r.who && d.pins === r.clues.join(','); }, trap: function (r, d) { return d.who === r.trapWho && d.pins === r.trapClues.join(','); },
      ready: function (r, d) { return d.who > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, on = [false, false, false, false], sus = [], notes = [], alibi = 0;
        r.suspects.forEach(function (s, i) { sus.push(X.g(st.sprite({ id: 's' + (i + 1), html: '', w: 24, h: 17, x: 17 + i * 27, y: 35.5, z: 6, label: 'Suspect: ' + s.n, tap: X.act(function (sp) { d.who = d.who === i + 1 ? 0 : i + 1; d.moved = true; alibi = 0; sound('pop'); sp.pop(); }) }))); });
        X.g(st.sprite({ id: 'hear', emoji: '🔊', size: 8.8, x: 92, y: 35.5, z: 8, label: 'Hear the notes read aloud', tap: function (sp) { sp.pop(); K.speak(r.q + ' ' + r.notes.join(' ')); } }));
        r.notes.forEach(function (t, i) { notes.push(X.g(st.sprite({ id: 'f' + (i + 1), html: '', w: 45, h: 17.5, x: 26.5 + (i % 2) * 47, y: 59 + Math.floor(i / 2) * 19.5, z: 6, label: 'Note: ' + t, tap: X.act(function (sp) { on[i] = !on[i]; d.moved = true; sound(on[i] ? 'pop' : 'tick'); sp.pop(); }) }))); });
        var det = X.g(st.sprite({ emoji: X.pick(), size: 8, x: 50, y: 97, z: 5 })); det.el.style.pointerEvents = 'none';
        X.play({ emoji: '🔖', size: 16, x: 50, y: 62, label: 'The case file', onTap: function () { st.burst(50, 50, ['✨']); } });
        return {
          picked: function () { det.set({ emoji: X.pick() }); },
          draw: function () {
            sus.forEach(function (sp, i) { var s = r.suspects[i], sel = d.who === i + 1; sp.set({ html: '<div style="position:relative;width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:' + (sel ? '#ffd45c' : '#ffffff') + ';border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;box-shadow:0 .8cqw 0 ' + K.EDGE + ';cursor:pointer"><span style="font-size:8cqw;line-height:1">' + s.e + '</span><span style="font:700 3.2cqw/1.1 Fredoka,sans-serif;color:' + INK + '">' + s.n + '</span>' + (alibi === i + 1 ? '<span style="position:absolute;top:-1.6cqw;right:-2cqw;transform:rotate(8deg);background:#ff8a5c;border:.4cqw solid ' + K.EDGE + ';border-radius:1.6cqw;padding:.4cqw 1.2cqw;font:700 2.8cqw/1 Fredoka,sans-serif;color:' + INK + '">alibi!</span>' : '') + '</div>', w: 24, h: 17 }); });
            notes.forEach(function (sp, i) { sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 1.4cqw;background:' + (on[i] ? '#d8f5c8' : '#fffdf2') + ';border:' + (on[i] ? '.9cqw solid #2f9e44' : '.5cqw solid ' + INK) + ';border-radius:1.4cqw;font:500 3.8cqw/1.12 Fredoka,sans-serif;color:' + INK + ';cursor:pointer;transform:rotate(' + (i % 2 ? 0.8 : -0.8) + 'deg)">' + (on[i] ? '📌 ' : '') + r.notes[i] + '</div>', w: 45, h: 17.5 }); });
            d.pins = on.map(function (v, i) { return v ? i + 1 : 0; }).filter(Boolean).join(',');
          },
          point: function () {
            if (X.teach >= 2) for (var i = 0; i < 4; i++) if (on[i] !== (r.clues.indexOf(i + 1) >= 0)) return [30 + (i % 2) * 47, 67 + Math.floor(i / 2) * 19.5];
            return X.teach >= 2 && d.who !== r.who ? [17 + (r.who - 1) * 27 + 4, 45] : X.teach === 1 && !d.moved ? [30, 67] : null;
          },
          miss: function () {
            if (d.who !== r.who) { alibi = d.who; sus[d.who - 1].shake(); X.say(X.solo ? 'No note points that way.' : 'No note points to ' + r.suspects[d.who - 1].n + '. Read them again.'); }
            else {
              var bad = [], left = 0, i; for (i = 0; i < 4; i++) { var fit = r.clues.indexOf(i + 1) >= 0; if (on[i] && !fit) bad.push(i); if (!on[i] && fit) left += 1; }
              bad.forEach(function (j) { on[j] = false; notes[j].shake(); });
              X.say(X.solo ? (bad.length ? 'One note fell off the board.' : 'Who says so? Pin the proof.') : bad.length ? 'That note is true, but it does not prove who did it.' : 'Who says so? ' + left + ' more note' + (left === 1 ? ' proves' : 's prove') + ' it.');
            }
            X.later(4800, function () { alibi = 0; X.say(X.askFor()); });
          },
          win: function () { alibi = 0; sus[r.who - 1].spin(); det.pop(); st.burst(17 + (r.who - 1) * 27, 28, ['✨', '🔖']); X.say('Case closed! It was ' + r.suspects[r.who - 1].n + '.'); }
        };
      }
    });
  });
})();
