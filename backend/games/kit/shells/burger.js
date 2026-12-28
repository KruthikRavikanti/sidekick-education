/* Sidekick game shell: burger. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ burger
     Paragraph Burger, for writing that hangs together. The top bun is the main sentence: an opinion, or a topic.
     The child taps the sentence cards that belong under it (reasons for the opinion, or facts about the topic) and
     each one becomes a filling. Cards that do not belong stay off. Then the burger is served.

       top:   'Dogs are the best pets.'
       cards: ['Dogs play fetch with you.', 'Fish live in water.', ...]      five or six sentence cards
       fits:  [1, 3, 4]                                                       the ones that belong (counted from 1)
       trap:  [1, 2, 3]                                                       the cards picked in the known slip

     A miss plays out: a filling that does not belong slides out of the burger, and a thin burger gets a hungry
     look. The game starts with play: pick a cook and heat the grill with three taps (`play: false` skips it).

     Round keys: top, cards (5 or 6), fits (2 to 4), trap, kind ('reasons' or 'facts': the word used in the lines),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), cooks (six emoji). */
  var FILL = ['#8fd16a', '#ff7b6b', '#ffd45c', '#b9825a', '#f6a6c1', '#c9e58f'];
  S.shell.add('burger', function (spec) {
    return K.build('burger', spec, {
      picks: ['🧑‍🍳', '🐻', '🐷', '🦊', '🐼', '🤖'], pickKey: 'cooks', pickLabel: 'Pick this cook', lines: ['Pick a cook!', 'Heat the grill! Tap 3 times.'], intro: 'Pick a cook. Heat the grill!',
      ear: true, host: '🧑', hostLabel: 'A hungry customer', bg: 'linear-gradient(#fff3e0 0%, #ffe2bd 100%)', emoji: '🍽', done: 'Kitchen closed. Everyone is full!', last: 'Last burger. You can do it!',
      read: function (o, name) {
        var c = o.cards, f = (o.fits || []).slice().sort(), t = (o.trap || []).slice().sort(), ok = function (l) { return l.length && l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= c.length; }); };
        if (typeof o.top !== 'string' || !Array.isArray(c) || c.length < 5 || c.length > 6) fail('burger', name + ' needs a `top` sentence and 5 or 6 `cards`');
        if (!ok(f) || f.length < 2 || f.length > 4 || !ok(t) || String(f) === String(t)) fail('burger', name + ' needs `fits` (2 to 4 cards) and a different `trap`');
        return { top: o.top, cards: c, fits: f, trap: t, word: o.kind === 'facts' ? 'fact' : 'reason' };
      },
      data: function () { return { key: '' }; }, height: 132,
      say: function (G) { return 'Tap every card that is a ' + G.r.word + ' for the top bun. Leave the rest. Then serve it.'; },
      ask: function (G) { return G.r.word === 'fact' ? 'Add the facts about my topic!' : 'Add the reasons for my opinion!'; }, action: 'Serve it!',
      win: function (G) { return 'Yes! ' + G.r.fits.length + ' good ' + G.r.word + 's make a full burger.'; },
      why: function (G) { return G.r.word === 'fact' ? 'A fact belongs only if it tells about the topic on the top bun.' : 'A reason has to say why the opinion is true. A true sentence about something else is not a reason.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r, f = r.word === 'fact'; return [f ? 'Read the top bun first. That is the topic.' : 'Read the top bun first. That is what I think.', { at: 1, say: f ? 'Tap each card that tells about it. It goes in!' : 'Tap each card that says WHY. It goes in!' }, { at: r.fits.length, say: 'The other cards stay out.' }]; },
      lesson: function (G) {
        var r = G.r, yes = r.cards[r.fits[0] - 1], no = r.cards[r.trap.concat(r.cards.map(function (c, i) { return i + 1; })).filter(function (v) { return r.fits.indexOf(v) < 0; })[0] - 1], low = function (t) { return (/^I /.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)).replace(/[.!]$/, ''); }, about = /^All about /.test(r.top) ? low(r.top.slice(10)) : '';
        if (r.word === 'fact') return ['The topic is ' + (about || 'on the top bun') + '. Is the card about that?', { at: 1, say: '“' + yes + '” Yes! In it goes.' }, { at: r.fits.length, say: '“' + no + '” True, but not about ' + (about || 'the topic') + '. Out!' }];
        return ['Say the bun, then “because”, then a card.', { at: 1, say: '“Because ' + low(yes) + '.” Yes, that is why!' }, { at: r.fits.length, say: '“Because ' + low(no) + '”? No! That one stays out.' }];
      },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.fits).map(function (v) { return { tap: 'c' + v }; }); },
      check: function (r, d) { return d.key === r.fits.join(','); }, trap: function (r, d) { return d.key === r.trap.join(','); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.cards.length, on = r.cards.map(function () { return false; }), cards = [], mood = '';
        var sign = X.g(st.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 2cqw;background:#f2b266;border:.4cqw solid ' + K.EDGE + ';border-radius:6cqw 6cqw 2cqw 2cqw;font:700 ' + (r.top.length > 34 ? 3.5 : 4) + 'cqw/1.1 Fredoka,sans-serif;color:' + INK + '">' + r.top + '</div>', w: 70, h: 11, x: 40, y: 31.5, z: 6, label: 'The top bun: ' + r.top })); sign.el.style.pointerEvents = 'none';
        var stack = X.g(st.sprite({ html: '', w: 70, h: 20, x: 40, y: 47.5, z: 5, label: 'The fillings' })); stack.el.style.pointerEvents = 'none';
        var eater = X.g(st.sprite({ emoji: '😋', size: 11, x: 88, y: 42, z: 6, label: 'The customer' })); eater.el.style.pointerEvents = 'none';
        r.cards.forEach(function (t, i) {
          cards.push(X.g(st.sprite({ id: 'c' + (i + 1), html: '', w: 45, h: 16, x: 26.5 + (i % 2) * 47, y: 71 + Math.floor(i / 2) * 18, z: 6, label: 'Card: ' + t, tap: X.act(function (sp) { on[i] = !on[i]; d.moved = true; mood = ''; sound(on[i] ? 'pop' : 'tick'); sp.pop(); stack.pop(); }) })));
        });
        var cook = X.play({ emoji: '🔥', size: 15, x: 50, y: 64, label: 'The grill', onTap: function () { st.burst(50, 52, ['💨']); } });
        return {
          draw: function () {
            var picked = on.map(function (v, i) { return v ? i : -1; }).filter(function (v) { return v >= 0; }), h = picked.length ? Math.min(4, 13 / picked.length) : 0, out = '';
            picked.forEach(function (i, k) { out += '<div style="height:' + h + 'cqw;margin:.25cqw 2cqw;background:' + FILL[i % FILL.length] + ';border:.45cqw solid ' + INK + ';border-radius:1.6cqw"></div>'; });
            stack.set({ html: '<div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:flex-start">' + out + '<div style="height:4cqw;margin:.25cqw 0 0;background:#f2b266;border:.4cqw solid ' + K.EDGE + ';border-radius:1.6cqw 1.6cqw 5cqw 5cqw"></div></div>', w: 70, h: 20 });
            cards.forEach(function (c, i) { c.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:0 1.4cqw;background:' + (on[i] ? '#fff3c4' : '#ffffff') + ';border:' + (on[i] ? '.9cqw solid ' + FILL[i % FILL.length] : '.5cqw solid ' + INK) + ';border-radius:2.2cqw;font:500 3.8cqw/1.12 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + r.cards[i] + '</div>', w: 45, h: 16 }); });
            eater.set({ emoji: mood || '😋' }); d.key = picked.map(function (i) { return i + 1; }).join(',');
          },
          point: function () {
            if (X.teach >= 2) { for (var i = 0; i < n; i++) if (on[i] !== (r.fits.indexOf(i + 1) >= 0)) return [30 + (i % 2) * 47, 78 + Math.floor(i / 2) * 18]; return null; }
            return X.teach >= 1 && !d.moved ? [30, 78] : null;
          },
          miss: function () {
            var bad = [], left = 0, i; for (i = 0; i < n; i++) { var fit = r.fits.indexOf(i + 1) >= 0; if (on[i] && !fit) bad.push(i); if (!on[i] && fit) left += 1; }
            bad.forEach(function (j) { on[j] = false; cards[j].shake(); }); mood = '🤔'; stack.shake();
            X.say(X.solo ? (bad.length ? 'Something slid out of the burger!' : 'This burger is too thin!') : bad.length ? 'That one is not a ' + r.word + ' for the bun. It slid out!' : 'Too thin! ' + left + ' more ' + r.word + (left === 1 ? '' : 's') + ' will fit.');
            X.later(4800, function () { mood = ''; X.say(X.askFor()); });
          },
          win: function () { mood = '😍'; st.burst(88, 34, ['😋', '✨']); eater.pop(); X.say('Yum! Every bite fits the bun.'); }
        };
      }
    });
  });
})();
