/* Sidekick game shell: reader. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ reader
     Robot Reader, for capital letters and punctuation. A sentence sits on word cards. Tap a word to give it a big
     first letter (or take it away). Tap the little card after a word to put a mark there. Then the reader reads the
     sentence exactly as it is written: with no stop it runs out of breath, a period on a question sounds flat.

       want:  'Where is my hat?'        the sentence written right
       start: 'where is my hat'         how it starts (default: all small letters and no marks)
       marks: ['.', '?']                the marks a little card cycles through. [] means the marks are already
                                        there and only capitals are in play. [','] is a comma round.
       trap:  'Where is my hat.'        the sentence as the known slip leaves it

     The game starts with play: pick a reader and wind it up with three taps (`play: false` skips it).
     The ask and the finished sentence are read aloud where the device has a voice.
     Teaching fades: round 1 a hand points at the next card to fix, round 2 at the first card, then nothing.

     Round keys: want, start, marks, trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), readers (six emoji).
     Keep sentences to 9 words or fewer so the cards stay big enough to tap. */
  var ENDS = { '.': 1, '?': 1, '!': 1 };
  function parse(text) { return String(text).trim().split(/\s+/).map(function (t) { var m = /[.?!,]$/.test(t) ? t.slice(-1) : '', w = m ? t.slice(0, -1) : t; return { low: w.toLowerCase(), cap: w.charAt(0) !== w.charAt(0).toLowerCase(), mark: m }; }); }
  var show = function (tok, cap) { return cap ? tok.low.charAt(0).toUpperCase() + tok.low.slice(1) : tok.low; };
  S.shell.add('reader', function (spec) {
    return K.build('reader', spec, {
      picks: ['🤖', '🦜', '🦉', '🐸', '🦊', '🐻'], pickKey: 'readers', pickLabel: 'Pick this reader', lines: ['Pick a reader!', 'Wind it up! Tap 3 times.'], intro: 'Pick a reader. Wind it up!',
      ear: true, host: '🧑‍🏫', hostLabel: 'The teacher', bg: 'linear-gradient(#e8f4ff 0%, #d3e8fb 100%)', emoji: '🤖', done: 'Every sentence fixed!', last: 'Last sentence. You can do it!',
      read: function (o, name) {
        var want = parse(o.want || ''), start = parse(o.start || String(o.want || '').toLowerCase().replace(/[.?!,]/g, '')), trap = parse(o.trap || ''), marks = Array.isArray(o.marks) ? o.marks : ['.', '?'], same = function (a, b) { return a.length === b.length && a.every(function (t, i) { return t.low === b[i].low; }); };
        if (want.length < 2 || want.length > 9) fail('reader', name + ' needs `want`: a sentence of 2 to 9 words');
        if (!same(want, start) || !same(want, trap)) fail('reader', name + ': `start` and `trap` must use the same words as `want`');
        var cyc = [''].concat(marks), key = function (l) { return l.map(function (t) { return (t.cap ? 'C' : 'c') + t.mark; }).join('|'); };
        want.forEach(function (t, i) { [t, start[i], trap[i]].forEach(function (q) { if (q.mark !== start[i].mark && cyc.indexOf(q.mark) < 0) fail('reader', name + ' uses a mark that `marks` does not offer: ' + q.mark); }); if (cyc.indexOf(start[i].mark) < 0 && (t.mark !== start[i].mark || trap[i].mark !== start[i].mark)) fail('reader', name + ': a mark outside `marks` cannot change'); });
        if (key(trap) === key(want) || key(start) === key(want)) fail('reader', name + ' needs a `start` and a `trap` that differ from `want`');
        return { kind: cyc.length > 1 ? null : want.some(function (t, i) { return t.low === 'i' && t.cap !== start[i].cap && i && !ENDS[want[i - 1].mark]; }) ? 'me' : 'first', want: want, start: start, trap: trap, cyc: cyc, key: key, wantKey: key(want), trapKey: key(trap) };
      },
      data: function (G) { return { key: G.r.key(G.r.start) }; },
      say: function (G) { return G.r.cyc.indexOf(',') > 0 ? 'Tap the little card after a word to put a comma there. Then let the reader read it.' : G.r.cyc.length > 1 ? 'Tap a word for a big letter. Tap a little card for a mark. Then let the reader read it.' : 'Tap the words that need a big first letter. Then let the reader read it.'; },
      ask: function () { return 'Fix my sentence!'; }, action: 'Read it!',
      win: function (G) { return 'Yes! "' + G.r.want.map(function (t) { return show(t, t.cap) + t.mark; }).join(' ') + '"'; },
      why: function (G) { return G.r.cyc.indexOf(',') > 0 ? 'A comma goes after each thing in a list, so the reader can take a tiny breath.' : G.r.cyc.length > 1 ? 'A telling sentence ends with a period. An asking sentence ends with a question mark.' : 'The first word, names and the word I get a big letter.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) {
        var r = G.r, many = r.want.filter(function (t, i) { return t.cap !== r.start[i].cap || t.mark !== r.start[i].mark; }).length > 1;   // with two things to mend the hand goes on to the next one, so the line does too
        return r.cyc.indexOf(',') > 0 ? ['Tap the little card after a word. A comma pops up.', { at: 1, say: many ? 'Now the next one. A second tap takes it away.' : 'Tap it again to take the comma away.' }]
          : r.cyc.length > 1 ? ['Tap the little card after a word. A mark pops up.', { at: 1, say: 'Tap it again and the mark changes.' }] : ['Tap a word. Its first letter grows big.', { at: 1, say: many ? 'Now the next one. A second tap makes it small.' : 'Tap it again to make it small.' }];
      },
      lesson: function (G) {   // one line for each fix, in the order of the steps
        var r = G.r, out = [], at = 0, from = 0, comma = r.cyc.indexOf(',') > 0, things = 1 + r.want.filter(function (t) { return t.mark === ','; }).length;
        r.want.forEach(function (t, i) {
          var s = r.start[i], first = i === from, w = show(t, true), said;
          if (t.cap !== s.cap) { out.push({ at: at, say: first ? '“' + w + '” starts the sentence, so big ' + w.charAt(0) + '.' : t.low === 'i' ? 'The word I is always big, even in the middle.' : '“' + w + '” is a name, so big ' + w.charAt(0) + '.' }); at += 1; }
          if (t.mark !== s.mark) {
            said = '“' + r.want.slice(from, i + 1).map(function (q) { return show(q, q.cap); }).join(' ') + '”';
            out.push({ at: at, say: comma ? (at ? 'Next thing, next comma. It goes before the “and” too.' : 'This is a list of ' + things + ' things. A comma keeps them apart.') : t.mark === '?' ? 'You can answer ' + said + '. So it asks: ?' : said + ' needs no answer. It just tells: a period.' });
            at += (r.cyc.indexOf(t.mark) - r.cyc.indexOf(s.mark) + r.cyc.length) % r.cyc.length;
          }
          if (ENDS[t.mark]) from = i + 1;
        });
        var asks = r.want.some(function (t) { return t.mark === '?'; }), tells = r.want.some(function (t) { return t.mark === '.'; });
        out.push({ at: at, say: comma ? 'Now you see ' + things + ' things, not one long mush.' : r.cyc.length < 2 ? (r.kind === 'me' ? 'First word: big. The word I: big. The rest stay small.' : 'The word I is always big too.') : asks && tells ? 'Asking: ? Telling: a period.' : asks ? 'If it only tells you something, it gets a period.' : 'If you could answer it, it would get a ?' });
        return out;
      },
      steps: function (G, slip) {
        var r = G.r, goal = slip ? r.trap : r.want, out = [];
        goal.forEach(function (t, i) { if (t.cap !== r.start[i].cap) out.push({ tap: 'w' + (i + 1) }); var n = (r.cyc.indexOf(t.mark) - r.cyc.indexOf(r.start[i].mark) + r.cyc.length) % r.cyc.length; if (t.mark !== r.start[i].mark && n) out.push({ tap: 's' + (i + 1), times: n }); });
        return out;
      },
      check: function (r, d) { return d.key === r.wantKey; }, trap: function (r, d) { return d.key === r.trapKey; },
      scene: function (X) {
        var r = X.r, st = X.stage, now = r.start.map(function (t) { return { low: t.low, cap: t.cap, mark: t.mark }; }), slots = r.cyc.length > 1;
        var SW = 9.8, ww = now.map(function (t) { return Math.max(11, (t.low.length + (slots ? 0 : t.mark.length)) * 2.7 + 3.6); });
        var pair = K.flow(now, { y: 36, widths: ww.map(function (w) { return slots ? w + 0.8 + SW : w; }), rowH: 12.8, gap: 2 }), pos = [], words = [], dots = [], rows = pair.rows, ry = 36 + rows * 12.8 + 12;
        pair.forEach(function (p, i) { if (slots) { pos[i * 2] = { x: p.x - (0.8 + SW) / 2, y: p.y, w: ww[i] }; pos[i * 2 + 1] = { x: p.x + p.w / 2 - SW / 2, y: p.y, w: SW }; } else pos[i] = { x: p.x, y: p.y, w: ww[i] }; });
        var face = function (text, on, hot, size) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;font:700 ' + size + 'cqw/1 Fredoka,sans-serif;color:' + INK + ';background:' + (hot ? '#ffe9a6' : on ? '#ffffff' : '#f3f0e6') + ';border:.55cqw solid ' + (hot ? '#e8590c' : INK) + ';border-radius:2.4cqw;box-shadow:0 .7cqw 0 ' + K.EDGE + ';cursor:pointer">' + text + '</div>'; };
        now.forEach(function (t, i) {
          var p = pos[slots ? i * 2 : i];
          words.push(X.g(st.sprite({ id: 'w' + (i + 1), html: '', w: p.w, h: 11, x: p.x, y: p.y, z: 6, label: 'Word ' + (i + 1) + ': ' + t.low, tap: X.act(function (sp) { t.cap = !t.cap; X.d.moved = true; sound(t.cap ? 'pop' : 'tick'); sp.pop(); }) })));
          if (slots) { var q = pos[i * 2 + 1], lock = r.cyc.indexOf(r.start[i].mark) < 0; dots.push(X.g(st.sprite({ id: 's' + (i + 1), html: '', w: q.w, h: 11, x: q.x, y: q.y, z: 6, label: 'The mark after word ' + (i + 1), tap: X.act(function (sp) { if (lock) return; t.mark = r.cyc[(r.cyc.indexOf(t.mark) + 1) % r.cyc.length]; X.d.moved = true; sound('pop'); sp.pop(); }) }))); }
        });
        var bot = X.play({ emoji: X.pick(), size: 15, x: 26, y: ry, keep: true, label: 'Your reader', onTap: function () { st.burst(26, ry - 9, ['🎵']); }, after: function (sp) { sp.pop(); } });
        var bubble = X.g(st.sprite({ html: '', w: 56, h: 16, x: 66, y: ry, z: 6, label: 'What the reader says' })); bubble.el.style.pointerEvents = 'none';
        var built = function () { return now.map(function (t) { return show(t, t.cap) + t.mark; }).join(' '); }, heard = '';
        // what is off, in the order a reader would trip over it
        var trouble = function () {
          var i, w = r.want;
          for (i = 0; i < now.length; i++) {
            var first = i === 0 || ENDS[w[i - 1].mark];
            if (w[i].cap && !now[i].cap) return [i, 'w', first ? 'A sentence starts with a big letter.' : now[i].low === 'i' ? 'The word I is always a big letter.' : 'A name gets a big letter.'];
            if (!w[i].cap && now[i].cap) return [i, 'w', 'That word does not need a big letter.'];
            if (w[i].mark && !now[i].mark) return [i, 's', w[i].mark === ',' ? 'I need a little pause there. Add a comma.' : 'No stop! I ran out of breath.'];
            if (!w[i].mark && now[i].mark) return [i, 's', 'I stopped too soon!'];
            if (w[i].mark !== now[i].mark) return [i, 's', w[i].mark === '?' ? 'That is an asking sentence. It needs a question mark.' : w[i].mark === '.' ? 'That is a telling sentence. It needs a period.' : 'That mark does not fit there.'];
          }
          return null;
        };
        return {
          picked: function () { bot.set({ emoji: X.pick() }); },
          draw: function () {
            now.forEach(function (t, i) { var bad = X.help && !X.won() && X.d.flag === 'w' + i; words[i].set({ html: face(show(t, t.cap) + (slots ? '' : t.mark), true, bad, t.low.length > 7 ? 3.9 : 4.7), w: pos[slots ? i * 2 : i].w, h: 11 }); if (slots) dots[i].set({ html: face(t.mark || '<span style="opacity:.25">·</span>', !!t.mark, X.help && !X.won() && X.d.flag === 's' + i, 6.4), w: pos[i * 2 + 1].w, h: 11 }); });
            bubble.set({ html: heard ? '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 2cqw;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';border-radius:3cqw;font:600 3.5cqw/1.15 Fredoka,sans-serif;color:' + INK + '">' + heard + '</div>' : '', w: 56, h: 16 });
            X.d.key = r.key(now);
          },
          point: function () {
            var t = trouble(); if (!t) return null;
            if (X.teach >= 2 || (X.teach >= 1 && !X.d.moved)) { var p = pos[slots ? t[0] * 2 + (t[1] === 's' ? 1 : 0) : t[0]]; return [p.x + 3, p.y + 7]; }
            return null;
          },
          miss: function () {
            var t = trouble(); heard = '"' + built() + '"'; K.speak(built()); bot.shake();
            if (t) { X.d.flag = t[1] + t[0]; X.say(X.solo ? 'Hmm. That did not sound right.' : t[2]); if (/breath/.test(t[2])) st.burst(26, ry - 9, ['🥵', '💨']); }
            X.later(5200, function () { heard = ''; X.d.flag = ''; X.say(X.askFor()); });
          },
          win: function () { heard = '"' + built() + '"'; K.speak(built()); bot.spin(); st.burst(26, ry - 9, ['🎵', '✨']); X.say('That sounds just right!'); }
        };
      }
    });
  });
})();
