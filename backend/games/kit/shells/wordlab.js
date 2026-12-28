/* Sidekick game shell: wordlab. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ wordlab
     Word Lab, for prefixes and suffixes. A word machine holds a root word. The child snaps a word part on the
     front, on the end, or both, to build the word a creature asks for by its meaning.

       root: 'lock', pre: ['re', 'un', 'pre'], means: 'open what was locked', want: { pre: 'un' }, trap: { pre: 're' }
       root: 'care', suf: ['ful', 'less', 'er'], means: 'without care', want: { suf: 'less' }, trap: { suf: 'ful' }
       root: 'help', pre: ['un', 're'], suf: ['ful', 'less'], means: 'not full of help', want: { pre: 'un', suf: 'ful' }, trap: { suf: 'less' }

     A miss plays out: the machine prints the word that was built and says what its part means ("re" means again).
     The game starts with play: pick a lab helper and crank the machine three times (`play: false` skips it).
     Teaching fades: round 1 shows what every part means, round 2 only the parts on the word, then nothing until a miss.

     Round keys: root, pre (up to 3 parts), suf (up to 3 parts), means, want, trap, teach, ask, why, win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), helpers (six emoji).
     Parts the shell can explain: un, re, pre, mis, dis, ful, less, er, able, ly, est. Pick roots that need no
     spelling change (care + ful, not happy + ness). */
  var MEAN = { un: 'not, or undo', re: 'again', pre: 'before', mis: 'badly', dis: 'not', ful: 'full of', less: 'without', er: 'a person who', able: 'can be', ly: 'in that way', est: 'the most' };
  S.shell.add('wordlab', function (spec) {
    return K.build('wordlab', spec, {
      picks: ['🐸', '🦊', '🐼', '🐨', '🦉', '🐯'], pickKey: 'helpers', pickLabel: 'Pick this helper', lines: ['Pick a lab helper!', 'Crank the machine! Tap 3 times.'], intro: 'Pick a helper. Crank the machine!',
      ear: true, host: '👩‍🔬', hostLabel: 'The word scientist', bg: 'linear-gradient(#eafbf3 0%, #cdeedd 100%)', emoji: '🏭', done: 'The word lab is closed for today!', last: 'Last word. You can do it!',
      read: function (o, name) {
        var pre = o.pre || [], suf = o.suf || [], w = o.want || {}, t = o.trap || {}, ok = function (l) { return Array.isArray(l) && l.length <= 3 && l.every(function (p) { return MEAN[p]; }); };
        if (typeof o.root !== 'string' || !o.root || !ok(pre) || !ok(suf) || pre.length + suf.length < 2) fail('wordlab', name + ' needs a `root` and at least two parts in `pre` and `suf` (parts it knows: ' + Object.keys(MEAN).join(', ') + ')');
        var norm = function (q) { var p = q.pre || '', s = q.suf || ''; if ((p && pre.indexOf(p) < 0) || (s && suf.indexOf(s) < 0)) fail('wordlab', name + ' uses a part that is not offered'); return p + '|' + s; };
        if (!o.means || norm(w) === '|' || norm(t) === '|' || norm(w) === norm(t)) fail('wordlab', name + ' needs `means`, a `want` and a different `trap`, each with at least one part');
        return { root: o.root, pre: pre, suf: suf, means: o.means, want: norm(w), trap: norm(t) };
      },
      data: function () { return { key: '|' }; },
      say: function () { return 'Snap the right word part onto the word. Then run the machine.'; },
      ask: function (G) { return 'Make the word for: ' + G.r.means + '.'; }, action: 'Run it!',
      win: function (G) { var p = G.r.want.split('|'); return 'Yes! "' + p[0] + G.r.root + p[1] + '" means ' + G.r.means + '.'; },
      why: function (G) { var p = G.r.want.split('|'), out = []; if (p[0]) out.push('"' + p[0] + '" means ' + MEAN[p[0]]); if (p[1]) out.push('"' + p[1] + '" means ' + MEAN[p[1]]); return out.join(', and ') + '.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r, p = r.want.split('|'); return ['The machine holds “' + r.root + '”. Tap a part to snap it on.', { at: p[0] && p[1] ? 2 : 1, say: 'Read it: “' + p[0] + r.root + p[1] + '”. That is our word!' }]; },
      lesson: function (G) {
        var r = G.r, p = r.want.split('|'), says = function (q) { return '“' + (q === 'un' ? (/undo|open/.test(r.means) ? 'undo' : 'not') : MEAN[q]) + '”'; }, two = p[0] && p[1];
        return ['Each part has a meaning. We need ' + (p[1] ? says(p[1]) + ': -' + p[1] : says(p[0]) + ': ' + p[0] + '-') + '.'].concat(two ? [{ at: 1, say: 'Now we have “' + r.root + p[1] + '”. Put ' + says(p[0]) + ' in front: ' + p[0] + '-.' }] : [])
          .concat([{ at: two ? 2 : 1, say: [p[0], r.root, p[1]].filter(Boolean).join(' + ') + ' = ' + r.means + '.' }]);
      },
      // the end part first, then the front one: "helpful", and then "not helpful"
      steps: function (G, slip) { var r = G.r, p = (slip ? r.trap : r.want).split('|'), out = []; if (p[1]) out.push({ tap: 'x' + (r.suf.indexOf(p[1]) + 1) }); if (p[0]) out.push({ tap: 'p' + (r.pre.indexOf(p[0]) + 1) }); return out; },
      check: function (r, d) { return d.key === r.want; }, trap: function (r, d) { return d.key === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, pre = '', suf = '', printed = '', chips = [];
        var word = X.g(st.sprite({ html: '', w: 92, h: 20, x: 50, y: 44, z: 5, label: 'The word on the machine' })); word.el.style.pointerEvents = 'none';
        var note = X.g(st.sprite({ html: '', w: 92, h: 10, x: 50, y: 61, z: 5 })); note.el.style.pointerEvents = 'none';
        var helper = X.g(st.sprite({ emoji: X.pick(), size: 9, x: 90, y: 30, z: 6 })); helper.el.style.pointerEvents = 'none';
        var chip = function (id, part, i, n, y, front) {
          var x = 50 + (i - (n - 1) / 2) * 29;
          chips.push({ part: part, front: front, x: x, y: y, sp: X.g(st.sprite({ id: id, html: '', w: 26, h: 12.5, x: x, y: y, z: 6, label: (front ? 'Front part ' : 'End part ') + part, tap: X.act(function (sp) { if (front) pre = pre === part ? '' : part; else suf = suf === part ? '' : part; d.moved = true; printed = ''; sound('pop'); sp.pop(); word.pop(); }) })) });
        };
        r.pre.forEach(function (p, i) { chip('p' + (i + 1), p, i, r.pre.length, r.suf.length ? 77 : 84, true); });
        r.suf.forEach(function (p, i) { chip('x' + (i + 1), p, i, r.suf.length, r.pre.length ? 93 : 84, false); });
        X.play({ emoji: '🏭', size: 17, x: 50, y: 62, label: 'The word machine', onTap: function () { st.burst(50, 50, ['💨']); } });
        var block = function (t, bg) { return t ? '<span style="display:inline-block;padding:1.4cqw 2.2cqw;margin:0 .3cqw;background:' + bg + ';border:.4cqw solid ' + K.EDGE + ';border-radius:2.2cqw;box-shadow:0 .8cqw 0 ' + K.EDGE + '">' + t + '</span>' : ''; };
        return {
          picked: function () { helper.set({ emoji: X.pick() }); },
          draw: function () {
            word.set({ html: '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:700 ' + ((pre + r.root + suf).length > 10 ? 6.4 : 8) + 'cqw/1 Fredoka,sans-serif;color:' + INK + '">' + block(pre, '#ffb38a') + block(r.root, '#ffffff') + block(suf, '#9fd3ff') + '</div>', w: 92, h: 20 });
            var parts = X.teach >= 2 || X.help ? r.pre.concat(r.suf) : X.teach >= 1 ? [pre, suf].filter(Boolean) : [];
            note.set({ html: printed ? '<div style="width:100%;height:100%;display:grid;place-items:center;font:600 4.4cqw/1.1 Fredoka,sans-serif;color:' + INK + '">' + printed + '</div>' : parts.length ? '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:1cqw 3cqw;flex-wrap:wrap;font:600 4cqw/1.15 Fredoka,sans-serif;color:' + INK + '">' + parts.map(function (p) { return '<span><b>' + p + '</b> = ' + MEAN[p] + '</span>'; }).join('') + '</div>' : '', w: 94, h: 12 });
            chips.forEach(function (c) { var on = c.front ? pre === c.part : suf === c.part; c.sp.set({ html: K.tile(c.front ? c.part + '-' : '-' + c.part, on, 5), w: 26, h: 12.5 }); });
            d.key = pre + '|' + suf;
          },
          point: function () {
            var w = r.want.split('|'), c, i;
            if (X.teach >= 2) { for (i = 0; i < chips.length; i++) { c = chips[i]; var need = (c.front ? w[0] : w[1]) === c.part, has = (c.front ? pre : suf) === c.part; if (need !== has && (need || !(c.front ? w[0] : w[1]))) return [c.x + 5, c.y + 8]; } return null; }
            return X.teach >= 1 && !d.moved ? [chips[0].x + 5, chips[0].y + 8] : null;
          },
          miss: function () {
            var made = pre + r.root + suf, w = r.want.split('|'), off = pre !== w[0] ? pre || w[0] : suf || w[1];
            printed = 'You made "' + made + '".'; word.shake(); st.burst(50, 36, ['💨']);
            X.say(X.solo ? 'That is not the word I asked for.' : '"' + off + '" means ' + MEAN[off] + '.');
            X.later(5000, function () { printed = ''; X.say(X.askFor()); });
          },
          win: function () { printed = '"' + pre + r.root + suf + '" = ' + r.means; word.pop(); helper.spin(); st.burst(50, 36, ['✨', '⭐']); X.say('The machine printed it!'); }
        };
      }
    });
  });
})();
