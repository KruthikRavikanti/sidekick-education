/* Sidekick game shell: wordtrain. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ wordtrain
     Word Train, for sounds and letters. A train has one car for each letter of a short word. The child sees the
     picture of the word and says it, then taps letter tiles to load the cars, left to right. Tapping a car unloads it.

       word: 'pig', pic: '🐷', tiles: ['p', 'i', 'g', 'a', 'n', 't'], trap: 'pan'
       from: 'cat', word: 'hat', pic: '🎩', tiles: [...], trap: 'hot'      the train starts loaded with `from`:
                                                                         change only what has to change

     A miss plays out: the train reads the word that was built, silly words included. The game starts with play:
     pick an engine driver and toot the horn three times (`play: false` skips it). A speaker button says the word
     again. Where a device has no voice the picture and (in rounds 1 and 2, and after a miss) the printed word carry it.

     Round keys: word (3 or 4 letters), pic, tiles (5 or 6 letters), from, trap (same length), teach, ask, why, win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), drivers (six emoji). */
  S.shell.add('wordtrain', function (spec) {
    return K.build('wordtrain', spec, {
      picks: ['🐻', '🦊', '🐸', '🐱', '🐶', '🤖'], pickKey: 'drivers', pickLabel: 'Pick this driver', lines: ['Pick a driver!', 'Toot the horn! Tap 3 times.'], intro: 'Pick a driver. Toot the horn!',
      host: '🧑‍✈', hostLabel: 'The station master', bg: 'linear-gradient(#e4f6ff 0%, #cfeccb 100%)', emoji: '🚂', done: 'Every word train left the station!', last: 'Last train. You can do it!',
      read: function (o, name) {
        var w = String(o.word || ''), t = String(o.trap || ''), f = o.from ? String(o.from) : '', tiles = o.tiles, has = function (s) { return s.split('').every(function (ch) { return tiles.indexOf(ch) >= 0; }); };
        if (!/^[a-z]{3,4}$/.test(w) || !Array.isArray(tiles) || tiles.length < 5 || tiles.length > 6) fail('wordtrain', name + ' needs a `word` of 3 or 4 small letters and 5 or 6 `tiles`');
        if (t.length !== w.length || t === w || (f && (f.length !== w.length || f === w || f === t))) fail('wordtrain', name + ' needs a `trap` (and `from`) as long as the word and different from it');
        var need = function (s) { return f ? s.split('').filter(function (ch, i) { return ch !== f.charAt(i); }).join('') : s; };
        if (!has(need(w)) || !has(need(t))) fail('wordtrain', name + ': the tiles must hold every letter the word and the trap need');
        return { word: w, trap: t, from: f, tiles: tiles, pic: o.pic || '' };
      },
      data: function (G) { return { made: G.r.from || '' }; },
      say: function (G) { return G.r.from ? 'Look at the new picture. Change only the letter that has to change.' : 'Look at the picture. Say the word slowly. Load its letters, first to last.'; },
      ask: function (G) { return G.r.from ? 'Change it to the new word!' : 'Build the word!'; }, action: 'All aboard!',
      win: function (G) { return 'Yes! ' + G.r.word.split('').join(' - ') + ' spells ' + G.r.word + '.'; },
      why: function (G) { return G.r.from ? 'Say both words slowly. Which sound is different? Change just that car.' : 'Say the word slowly. Listen for the first sound, the middle sound and the last sound.'; },
      how: function (G) { var r = G.r; return r.from ? ['The train says ' + r.from + '. We need ' + r.word + '. Tap the car that changes.', { at: 1, say: 'Now tap the new letter. Leave the other cars alone.' }] : ['The sign shows the word. Say it slowly: ' + r.word + '.', { at: 1, say: 'Tap its letters, from the first sound to the last.' }]; },
      lesson: function (G) {
        var r = G.r, w = r.word, c = w.split(''), n = c.length, v = w.search(/[aeiou]/), i, last = n - 1; if (r.from) {
          for (i = 0; r.from.charAt(i) === w.charAt(i);) i += 1; var rest = c.filter(function (ch, k) { return k !== i; });
          return ['Say both: ' + r.from + ', ' + w + '. Only the ' + (i === 0 ? 'first' : i === last ? 'last' : 'middle') + ' sound is new.', { at: 1, say: 'Off goes the ' + r.from.charAt(i) + '. On goes the ' + c[i] + '!' }, { at: 2, say: 'The ' + rest.join(' and the ') + ' stay on. ' + c.join(' - ') + ': ' + w + '!' }];
        }
        var out = ['Say it slowly: ' + w + '. The first sound is ' + c[0] + '.']; if (v === 2) out.push({ at: 1, say: 'Then ' + c[1] + '. The two slide together: ' + c[0] + c[1] + '.' });
        out.push({ at: v, say: 'In the middle you hear ' + c[v] + '.' });
        if (last - v === 1) out.push({ at: last, say: 'And at the end, ' + c[last] + '. ' + c.join(' - ') + ': ' + w + '!' });
        else out.push({ at: v + 1, say: w.slice(v + 1) === 'ck' || c[last] === c[last - 1] ? 'The last sound is ' + c[last] + '. Here it needs two letters: ' + c[last - 1] + ', ' + c[last] + '.' : 'At the end, two sounds: ' + c[last - 1] + ', then ' + c[last] + '.' });
        return out;
      },
      steps: function (G, slip) {
        var r = G.r, goal = slip ? r.trap : r.word, out = [], i;
        for (i = 0; i < goal.length; i++) { if (r.from && goal.charAt(i) === r.from.charAt(i)) continue; if (r.from) out.push({ tap: 'c' + (i + 1) }); out.push({ tap: 'l' + (r.tiles.indexOf(goal.charAt(i)) + 1) }); }
        return out;
      },
      check: function (r, d) { return d.made === r.word; }, trap: function (r, d) { return d.made === r.trap; },
      ready: function (r, d) { return d.moved && d.made.length === r.word.length && d.made.indexOf(' ') < 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.word.length, cars = [], load = (r.from || '').split(''), gone = false, said = '';
        while (load.length < n) load.push('');
        var cx = function (i) { return 33 + i * (n === 4 ? 16.6 : 19.5); };
        var hearIt = function () { K.speak(r.from ? 'Change ' + r.from + ' to ' + r.word + '.' : r.word + '.'); };
        X.g(st.sprite({ id: 'hear', emoji: '🔊', size: 9.4, x: 12, y: 36, z: 8, label: 'Hear the word', tap: function (sp) { sp.pop(); hearIt(); } }));
        var sign = X.g(st.sprite({ html: '', w: 62, h: 17, x: 56, y: 36, z: 5, label: 'The word to build' })); sign.el.style.pointerEvents = 'none';
        var rail = X.g(st.sprite({ html: '<div style="width:100%;height:100%;background:#7a6a58;border-radius:99px"></div>', w: 96, h: 1.6, x: 50, y: 69, z: 3 })); rail.el.style.pointerEvents = 'none';
        var engine = X.play({ emoji: '🚂', size: 14, x: 13, y: 61, keep: true, label: 'The engine', onTap: function () { sound('toot'); st.burst(13, 50, ['💨']); }, after: function (sp) { sp.pop(); sound('toot'); } });
        var driver = X.g(st.sprite({ emoji: X.pick(), size: 5.6, x: 13.5, y: 54, z: 10 })); driver.el.style.pointerEvents = 'none';
        for (var i = 0; i < n; i++) (function (i) { cars.push(X.g(st.sprite({ id: 'c' + (i + 1), html: '', w: n === 4 ? 15.4 : 18, h: 15, x: cx(i), y: 60.5, z: 6, label: 'Car ' + (i + 1), tap: X.act(function (sp) { if (!load[i]) { if (r.from) { load[i] = r.from.charAt(i); sound('pop'); sp.pop(); } return; } load[i] = ''; d.moved = true; said = ''; sound('tick'); sp.pop(); }) }))); })(i);   // an empty car of a changed word takes its old letter back
        r.tiles.forEach(function (ch, i) { X.g(st.sprite({ id: 'l' + (i + 1), html: K.tile(ch, true, 6.4), w: 13.4, h: 13.4, x: 11.5 + i * 15.4, y: 88, z: 6, label: 'Letter ' + ch, tap: X.act(function (sp) { var at = load.indexOf(''); if (at < 0) { sound('no'); cars[n - 1].shake(); return; } load[at] = ch; d.moved = true; said = ''; sound('pop'); sp.pop(); cars[at].pop(); }) })); });
        return {
          picked: function () { driver.set({ emoji: X.pick() }); },
          begin: function () { hearIt(); },
          draw: function () {
            var print = X.teach >= 1 || X.help;
            sign.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:3cqw;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:3cqw;font:700 7cqw/1 Fredoka,sans-serif;color:' + INK + '">' + (r.from ? '<span style="opacity:.55">' + r.from + '</span><span style="font-size:5cqw">→</span>' : '') + '<span style="font-size:10cqw">' + r.pic + '</span>' + (print ? '<span>' + r.word + '</span>' : '') + (said ? '<span style="font-size:3.6cqw;font-weight:600">' + said + '</span>' : '') + '</div>', w: 62, h: 17 });
            cars.forEach(function (c, i) { c.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:' + (load[i] ? '#ffd45c' : '#ffffff') + ';border:.6cqw ' + (load[i] ? 'solid ' : 'dashed ') + INK + ';border-radius:2cqw 2cqw 1cqw 1cqw;font:700 8cqw/1 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">' + (load[i] || '') + '</div>', w: n === 4 ? 15.4 : 18, h: 15 }); if (!gone) c.moveTo(cx(i), 60.5); });
            d.made = load.map(function (ch) { return ch || ' '; }).join('');
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            for (var i = 0; i < n; i++) { if (load[i] === r.word.charAt(i)) continue; if (load[i]) return [cx(i) + 4, 69]; if (load.indexOf('') === i) return [11.5 + r.tiles.indexOf(r.word.charAt(i)) * 15.4 + 4, 96]; return [cx(load.indexOf('')) + 4, 69]; }
            return null;
          },
          miss: function () {
            var made = load.join(''); K.speak(made + '.'); said = ''; engine.shake(); st.burst(13, 50, ['💨']);
            if (r.from) { load = r.from.split(''); d.moved = false; }   // a changed word rolls back to where it started, so its own letters are never lost
            X.say(X.solo ? 'That train says "' + made + '".' : 'That says "' + made + '". ' + (r.from ? 'Back to "' + r.from + '". ' : '') + 'Say it slowly!'); X.later(4600, function () { X.say(X.askFor()); });
          },
          win: function () {
            K.speak(r.word + '.'); sound('toot'); st.burst(13, 50, ['💨', '✨']); X.say(r.word + '! All aboard!');
            if (!X.demo) X.sk.after(900, function () { gone = true; [engine, driver].concat(cars).forEach(function (sp) { sp.el.style.transition = 'left 1.6s ease-in, top 1.6s'; sp.moveTo(119, sp.y); }); });
          }
        };
      }
    });
  });
})();
