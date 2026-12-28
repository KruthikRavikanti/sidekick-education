/* Sidekick game shell: news. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ news
     Headline Desk, for main idea and the details that back it. The child runs a kid newspaper. A short article is on
     the page. The child BUILDS the headline from two rows of chips: who or what the article is about, and what it
     says about that. With `facts`, the child also pins the fact cards that back the headline up and leaves the rest.

       story: ['Frogs start as tiny eggs.', 'Then they are tadpoles.', 'Last, they grow legs and hop.']
       topic: ['Frogs', 'Ponds', 'Legs']                                   who or what? three chips
       about: ['how they grow', 'they can hop', 'they are wet']            what about it? three chips
       main:  [1, 1]                                                       the pair that fits (each counted from 1)
       facts: ['...', '...', '...', '...'], fits: [1, 3]                   optional: four fact cards and which back it up
       trap:  { head: [1, 2] }  or  { head: [1, 1], pins: [1, 2, 3] }      the known slip

     A miss plays out: a topic that not every sentence is about gets stamped "not the topic", a part that is only
     one sentence of it gets stamped "too small", and a fact that does not fit slides off the page. The game starts
     with play: pick a mascot for the paper and ring the news bell three times (`play: false` skips it). A speaker
     button reads the article aloud where the device has a voice.

     Round keys: story (2 to 4 sentences), topic (3), about (3), main, facts (4), fits, trap, teach, ask, why, win, say,
                 hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), mascots (six emoji).
     Keep chips short (about 18 letters). Write `about` chips so they read well after any topic and a colon. */
  S.shell.add('news', function (spec) {
    return K.build('news', spec, {
      picks: ['🦉', '🦊', '🐻', '🐸', '🐱', '🐶'], pickKey: 'mascots', pickLabel: 'Pick this mascot', lines: ['Pick a mascot for your paper!', 'Ring the news bell! Tap 3 times.'], intro: 'Pick a mascot. Ring the bell!',
      ear: true, host: '🧑‍🎤', hostLabel: 'The news chief', bg: 'linear-gradient(#f3efe2 0%, #e6dfca 100%)', emoji: '📰', done: 'The paper is printed!', last: 'Last page. You can do it!',
      read: function (o, name) {
        var ok = function (l, a, b) { return Array.isArray(l) && l.length >= a && l.length <= b && l.every(function (t) { return typeof t === 'string' && t; }); };
        if (!ok(o.story, 2, 4)) fail('news', name + ' needs `story`: 2 to 4 sentences');
        var pair = function (m) { return Array.isArray(m) && m.length === 2 && m.every(function (v) { return v >= 1 && v <= 3 && v % 1 === 0; }); };
        if (!ok(o.topic, 3, 3) || !ok(o.about, 3, 3) || !pair(o.main)) fail('news', name + ' needs three `topic` chips, three `about` chips and `main`: [topic, about]');
        var facts = o.facts || null, fits = (o.fits || []).slice().sort(), t = o.trap || {}, pins = (t.pins || []).slice().sort();
        if (facts && (!ok(facts, 4, 4) || fits.length < 1 || fits.length > 3 || fits.some(function (v) { return !(v >= 1 && v <= 4); }))) fail('news', name + ' with `facts` needs four of them and `fits` (1 to 3 of them)');
        if (!pair(t.head) || (String(t.head) === String(o.main) && (!facts || String(pins) === String(fits)))) fail('news', name + ' needs a `trap` that is not the right page');
        return { story: o.story, topic: o.topic, about: o.about, main: o.main.join(''), mt: o.main[0], ma: o.main[1], head: o.topic[o.main[0] - 1] + ': ' + o.about[o.main[1] - 1], facts: facts, fits: fits, trapHead: t.head.join(''), tt: t.head[0], ta: t.head[1], trapPins: facts ? pins : [] };
      },
      data: function () { return { t: 0, a: 0, head: '00', pins: '' }; }, height: function (G) { return G.r.facts ? 128 : 124; },
      say: function (G) { return 'Read the story. Build its headline: who or what, and what about it.' + (G.r.facts ? ' Then pin the facts that back it up.' : ''); },
      ask: function (G) { return G.r.facts ? 'Build the headline. Pin its facts!' : 'Build a headline for the whole story!'; }, action: 'Print it!',
      win: function (G) { return 'Yes! "' + G.r.head + '" covers the whole story.'; },
      why: function (G) { return G.r.facts ? 'A fact backs up the headline only if it tells more about that same big idea.' : 'Who or what is EVERY sentence about? And what do they all tell about it?'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { return ['Blue chips: WHO or WHAT is the story about?', { at: 1, say: 'Yellow chips: what does it tell about that?' }].concat(G.r.facts ? [{ at: 2, say: 'Then pin the facts that tell more. Leave the rest.' }] : [{ at: 2, say: 'Now the page has a headline. Print it!' }]); },
      lesson: function (G) {
        var r = G.r, q = function (t) { return '“' + t.replace(/\.$/, '') + '”'; }, all = 'all ' + r.story.length, top = r.topic[r.mt - 1], ab = r.about[r.ma - 1], odd = r.facts && r.facts[r.trapPins.concat([1, 2, 3, 4]).filter(function (v) { return r.fits.indexOf(v) < 0; })[0] - 1];
        return [r.tt !== r.mt ? q(r.topic[r.tt - 1]) + ' fits one sentence. ' + q(top) + ' fits ' + all + '.' : 'Check each sentence. Yes, ' + all + ' are about ' + q(top) + '.',
          { at: 1, say: r.ta !== r.ma ? q(r.about[r.ta - 1]) + ' is one bit. ' + q(ab) + ' covers it all.' : 'And ' + all + ' tell the same thing: ' + q(ab) + '.' }].concat(r.facts ? [{ at: 2, say: 'Pin a fact only if it tells more about ' + q(ab) + '.' }, { at: 2 + r.fits.length, say: q(odd) + '? Not about that. No pin!' }] : [{ at: 2, say: 'A headline has to cover every sentence, not just one.' }]);
      },
      steps: function (G, slip) { var r = G.r, out = [{ tap: 't' + (slip ? r.tt : r.mt) }, { tap: 'a' + (slip ? r.ta : r.ma) }]; (slip ? r.trapPins : r.fits).forEach(function (v) { out.push({ tap: 'f' + v }); }); return out; },
      check: function (r, d) { return d.head === r.main && d.pins === r.fits.join(','); },
      trap: function (r, d) { return d.head === r.trapHead && d.pins === r.trapPins.join(','); },
      ready: function (r, d) { return d.t > 0 && d.a > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, on = [false, false, false, false], stamp = '', cards = [], tc = [], ac = [], F = !!r.facts, Y = F ? { p: 39, ph: 24, bar: 57.5, t: 69.5, a: 81.5 } : { p: 41, ph: 28, bar: 63.5, t: 78, a: 91.5 }, CX = [17, 50, 83];
        var page = X.g(st.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;padding:1.6cqw 3cqw;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:2cqw;font:500 3.8cqw/1.28 Fredoka,sans-serif;color:' + INK + ';display:flex;align-items:center"><span>' + r.story.join(' ') + '</span></div>', w: 80, h: Y.ph, x: 43, y: Y.p, z: 5, label: 'The story: ' + r.story.join(' ') })); page.el.style.pointerEvents = 'none';
        X.g(st.sprite({ id: 'hear', emoji: '🔊', size: 8.8, x: 91, y: Y.p - 6, z: 8, label: 'Hear the story read aloud', tap: function (sp) { sp.pop(); K.speak(r.story.join(' ')); } }));
        var mascot = X.g(st.sprite({ emoji: X.pick(), size: 8, x: 91, y: Y.p + 6.5, z: 6 })); mascot.el.style.pointerEvents = 'none';
        var bar = X.g(st.sprite({ html: '', w: 96, h: 10.5, x: 50, y: Y.bar, z: 6, label: 'The headline you are building' })); bar.el.style.pointerEvents = 'none';
        var chip = function (row, i) { return X.g(st.sprite({ id: row + (i + 1), html: '', w: 31, h: 10.5, x: CX[i], y: row === 't' ? Y.t : Y.a, z: 6, label: (row === 't' ? 'Who or what: ' + r.topic[i] : 'What about it: ' + r.about[i]), tap: X.act(function (sp) { d[row] = d[row] === i + 1 ? 0 : i + 1; d.moved = true; stamp = ''; sound(d[row] ? 'pop' : 'tick'); sp.pop(); }) })); };
        r.topic.forEach(function (t, i) { tc.push(chip('t', i)); }); r.about.forEach(function (t, i) { ac.push(chip('a', i)); });
        if (r.facts) r.facts.forEach(function (t, i) { cards.push(X.g(st.sprite({ id: 'f' + (i + 1), html: '', w: 46, h: 14, x: 26 + (i % 2) * 48, y: 96.5 + Math.floor(i / 2) * 15.5, z: 6, label: 'Fact: ' + t, tap: X.act(function (sp) { on[i] = !on[i]; d.moved = true; sound(on[i] ? 'pop' : 'tick'); sp.pop(); }) }))); });
        X.play({ emoji: '🔔', size: 16, x: 50, y: 62, label: 'The news bell', onTap: function () { st.burst(50, 50, ['📰']); } });
        return {
          picked: function () { mascot.set({ emoji: X.pick() }); },
          draw: function () {
            var slot = function (txt, ghost, c) { return '<span style="flex:1;min-width:0;display:grid;place-items:center;text-align:center;padding:0 1cqw;height:100%;box-sizing:border-box;border-radius:1.6cqw;background:' + (txt ? c : 'transparent') + ';border:.5cqw ' + (txt ? 'solid ' + c : 'dashed #c9d1d9') + ';font:700 ' + (txt && txt.length > 20 ? 3.1 : 3.6) + 'cqw/1.05 Fredoka,sans-serif;color:' + (txt ? INK : '#c9d1d9') + '">' + (txt || ghost) + '</span>'; };
            bar.set({ html: '<div style="position:relative;width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;gap:1.4cqw;padding:1cqw 1.4cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:2.4cqw">' + slot(d.t ? r.topic[d.t - 1] : '', 'who or what?', '#a5d8ff') + '<b style="color:#ffd45c;font:700 5cqw/1 Fredoka,sans-serif">:</b>' + slot(d.a ? r.about[d.a - 1] : '', 'what about it?', '#ffe066') + (stamp ? '<span style="position:absolute;right:-1cqw;top:-3cqw;transform:rotate(6deg);background:#ff8a5c;color:' + INK + ';border:.4cqw solid ' + K.EDGE + ';border-radius:1.6cqw;padding:.5cqw 1.6cqw;font:700 3cqw/1 Fredoka,sans-serif">' + stamp + '</span>' : '') + '</div>', w: 96, h: 10.5 });
            var face = function (txt, sel, c, deep) { return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 1cqw;background:' + (sel ? deep : c) + ';border:' + (sel ? '.9cqw' : '.5cqw') + ' solid ' + INK + ';border-radius:2.2cqw;font:600 ' + (txt.length > 18 ? 3.3 : 3.7) + 'cqw/1.08 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + txt + '</div>'; };
            tc.forEach(function (c, i) { c.set({ html: face(r.topic[i], d.t === i + 1, '#e7f5ff', '#74c0fc'), w: 31, h: 10.5 }); }); ac.forEach(function (c, i) { c.set({ html: face(r.about[i], d.a === i + 1, '#fff9db', '#ffd43b'), w: 31, h: 10.5 }); });
            d.head = d.t + '' + d.a;
            cards.forEach(function (c, i) { c.set({ html: '<div style="width:100%;height:100%;position:relative;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 1.4cqw;background:' + (on[i] ? '#d8f5c8' : '#ffffff') + ';border:' + (on[i] ? '.9cqw solid #2f9e44' : '.5cqw solid ' + INK) + ';border-radius:2.2cqw;font:500 ' + (r.facts[i].length > 44 ? 3.6 : 3.8) + 'cqw/1.12 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + (on[i] ? '<span style="position:absolute;right:-2.6cqw;top:-3cqw;font-size:4.2cqw;line-height:1">📌</span>' : '') + '<span>' + r.facts[i] + '</span>' + '</div>', w: 46, h: 14 }); });
            d.pins = on.map(function (v, i) { return v ? i + 1 : 0; }).filter(Boolean).join(',');
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (d.t !== r.mt) return [CX[r.mt - 1] + 6, Y.t + 6]; if (d.a !== r.ma) return X.teach >= 2 || !d.moved ? [CX[r.ma - 1] + 6, Y.a + 6] : null;
            if (X.teach >= 2 && r.facts) for (var i = 0; i < 4; i++) if (on[i] !== (r.fits.indexOf(i + 1) >= 0)) return [30 + (i % 2) * 48, 103 + Math.floor(i / 2) * 15.5];
            return null;
          },
          miss: function () {
            if (d.t !== r.mt) { stamp = 'not the topic'; bar.shake(); X.say(X.solo ? 'That headline does not cover it all.' : 'Is EVERY sentence about ' + r.topic[d.t - 1].toLowerCase() + '? Look again.'); }
            else if (d.a !== r.ma) { stamp = 'too small'; bar.shake(); X.say(X.solo ? 'That headline does not cover it all.' : 'That is only one small part of the story.'); }
            else {
              var bad = [], left = [], i; for (i = 0; i < 4; i++) { var fit = r.fits.indexOf(i + 1) >= 0; if (on[i] && !fit) bad.push(i); if (!on[i] && fit) left.push(i); }
              bad.forEach(function (j) { on[j] = false; cards[j].shake(); }); left.forEach(function (j) { cards[j].pop(); });
              X.say(X.solo ? (bad.length ? 'One fact fell off the page!' : 'The page needs more facts.') : bad.length ? 'That fact is not about the headline. It fell off!' : 'One more fact backs the headline up.');
            }
            X.later(4800, function () { stamp = ''; X.say(X.askFor()); });
          },
          win: function () { stamp = ''; st.burst(50, 48, ['📰', '✨', '📰']); mascot.spin(); X.say('Extra! Extra! Read all about it!'); }
        };
      }
    });
  });
})();
