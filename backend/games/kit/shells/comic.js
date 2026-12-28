/* Sidekick game shell: comic. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ comic
     Comic Cutter, for telling events in order. The panels of a little comic are mixed up on the table. The child
     taps them one by one into the strip (First, Next, Then, Last). Tapping a panel in the strip sends it back.
     Then the comic is played in the child's order.

       panels: [{ e: '🌱', t: 'Plant a seed.' }, { e: '💧', t: 'Water it.' }, { e: '🌻', t: 'It blooms!' }]   in story order
       mix:    [3, 1, 2]        how they lie on the table at the start (story numbers)
       trap:   [1, 3, 2]        the order the known slip puts them in (story numbers)

     A miss plays out: the comic runs in the order it was built and stops at the panel that came too soon.
     The game starts with play: pick a comic maker and shake the box three times (`play: false` skips it).
     The panels are read aloud in order on a win where the device has a voice.

     Round keys: panels (3 or 4), mix, trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), makers (six emoji). */
  var WORDS = { 3: ['First', 'Next', 'Last'], 4: ['First', 'Next', 'Then', 'Last'] };
  S.shell.add('comic', function (spec) {
    return K.build('comic', spec, {
      picks: ['🧑‍🎨', '🦊', '🐼', '🐸', '🦉', '🤖'], pickKey: 'makers', pickLabel: 'Pick this comic maker', lines: ['Pick a comic maker!', 'Shake the box! Tap 3 times.'], intro: 'Pick a comic maker. Shake the box!',
      ear: true, host: '🧒', hostLabel: 'A comic fan', bg: 'linear-gradient(#fff8d9 0%, #ffe9a8 100%)', emoji: '📖', done: 'The comic book is done!', last: 'Last comic. You can do it!',
      read: function (o, name) {
        var p = o.panels, n = Array.isArray(p) ? p.length : 0, perm = function (l) { return Array.isArray(l) && l.length === n && l.slice().sort().join() === p.map(function (_, i) { return i + 1; }).join(); };
        if (n < 3 || n > 4 || !p.every(function (q) { return q && q.e && q.t; })) fail('comic', name + ' needs 3 or 4 `panels`, each { e: emoji, t: caption }');
        if (!perm(o.mix) || !perm(o.trap) || o.trap.join() === p.map(function (_, i) { return i + 1; }).join()) fail('comic', name + ' needs `mix` and `trap`: the story numbers 1 to ' + n + ' in some order, and the trap not in story order');
        return { panels: p, n: n, mix: o.mix, trap: o.trap };
      },
      data: function () { return { order: '' }; },
      say: function () { return 'Tap the panels in the order the story happens. Then play the comic.'; },
      ask: function () { return 'What happens first? Then what?'; }, action: 'Play it!',
      win: function (G) { return 'Yes! ' + G.r.panels.map(function (q) { return q.t; }).join(' '); },
      why: function () { return 'Think about what has to happen before the next thing can happen.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses (a round's own `teachMe` lines tell it for that very story)
      how: function () { return ['Tap what happens first. It jumps into the strip.', { at: 1, say: 'Then tap what comes right after, to the very end.' }]; },
      lesson: function (G) { var p = G.r.panels, n = p.length; return ['What can happen before all the rest? "' + p[0].t + '"', { at: 1, say: 'Now that can happen: "' + p[1].t + '"' }, { at: n - 1, say: 'And how does it end? "' + p[n - 1].t + '"' }]; },
      steps: function (G, slip) { var r = G.r; return (slip ? r.trap : r.panels.map(function (_, i) { return i + 1; })).map(function (s) { return { tap: 'p' + (r.mix.indexOf(s) + 1) }; }); },
      check: function (r, d) { return d.order === r.panels.map(function (_, i) { return i + 1; }).join(','); }, trap: function (r, d) { return d.order === r.trap.join(','); },
      ready: function (r, d) { return d.order.split(',').filter(Boolean).length === r.n; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.n, W = n === 4 ? 21.5 : 27, strip = [], cards = [], lit = -1, stop = -1;
        var xs = function (i) { return 50 + (i - (n - 1) / 2) * (W + 1.6); };
        var labels = X.g(st.sprite({ html: '', w: 100, h: 44, x: 50, y: 84, z: 3 })); labels.el.style.pointerEvents = 'none';
        r.mix.forEach(function (story, slot) {
          var q = r.panels[story - 1];
          cards.push({ story: story, home: slot, sp: X.g(st.sprite({ id: 'p' + (slot + 1), html: '', w: W, h: 27, x: xs(slot), y: 42, z: 6, label: 'Panel: ' + q.t, tap: X.act(function (sp) { var at = strip.indexOf(story); if (at >= 0) strip.splice(at, 1); else strip.push(story); d.moved = true; lit = -1; stop = -1; sound(at >= 0 ? 'tick' : 'pop'); }) })) });
        });
        X.play({ emoji: '📦', size: 17, x: 50, y: 60, label: 'The comic box', onTap: function () { st.burst(50, 48, ['✨']); } });
        var face = function (c, k) { var q = r.panels[c.story - 1], hot = k >= 0 && k === lit, bad = k >= 0 && k === stop; return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8cqw;background:' + (bad ? '#ffe1d6' : hot ? '#fff3c4' : '#ffffff') + ';border:' + (bad ? '.9cqw solid #e8590c' : hot ? '.9cqw solid #e0a800' : '.6cqw solid ' + INK) + ';border-radius:2cqw;box-shadow:0 .8cqw 0 ' + K.EDGE + ';cursor:pointer"><span style="font-size:9cqw;line-height:1">' + q.e + '</span><span style="font:600 ' + (n === 4 ? 3.2 : 3.6) + 'cqw/1.08 Fredoka,sans-serif;color:' + INK + ';text-align:center;padding:0 .6cqw">' + q.t + '</span></div>'; };
        var playOut = function (upTo, done) { var k = 0, mine = X.wave, next = function () { if (mine !== X.wave) return; if (k > upTo) { done(); return; } lit = k; cards.forEach(function (c) { if (strip.indexOf(c.story) === k) c.sp.pop(); }); X.draw(); sound('tick'); k += 1; X.sk.after(480, next); }; next(); };
        return {
          draw: function () {
            var out = ''; (WORDS[n]).forEach(function (w, i) { out += '<rect x="' + (xs(i) - W / 2) + '" y="8" width="' + W + '" height="27" rx="2" fill="rgba(255,255,255,.45)" stroke="' + K.LINE + '" stroke-width=".4" stroke-dasharray="1.4 1.2"/>' + K.txt(xs(i), 5.6, w, 3.6); });
            labels.set({ html: X.started() ? '<svg viewBox="0 0 100 44" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 44 });
            cards.forEach(function (c) { var k = strip.indexOf(c.story); c.sp.moveTo(k >= 0 ? xs(k) : xs(c.home), k >= 0 ? 83.5 : 42); c.sp.set({ html: face(c, k), w: W, h: 27 }); });
            d.order = strip.join(',');
          },
          point: function () {
            if (X.teach >= 2 || (X.teach >= 1 && !d.moved)) { var i, k; for (k = 0; k < n; k++) if (strip[k] !== k + 1) { if (strip[k] !== undefined) { i = cards.filter(function (c) { return c.story === strip[k]; })[0]; return [xs(k) + 4, 92]; } i = cards.filter(function (c) { return c.story === k + 1; })[0]; return [xs(i.home) + 4, 51]; } }
            return null;
          },
          miss: function () {
            var k = 0; while (k < n && strip[k] === k + 1) k += 1;
            playOut(k, function () { stop = k; lit = -1; X.say(X.solo ? 'Wait! That came too soon.' : 'Wait! "' + r.panels[strip[k] - 1].t + '" came too soon.'); X.draw(); });
            X.later(6500, function () { stop = -1; X.say(X.askFor()); });
          },
          win: function () { playOut(n - 1, function () { lit = -1; X.hand.hide(); }); K.speak(r.panels.map(function (q, i) { return WORDS[n][i] + ', ' + q.t; }).join(' ')); st.burst(50, 62, ['✨', '⭐']); X.say('What a story!'); }
        };
      }
    });
  });
})();
