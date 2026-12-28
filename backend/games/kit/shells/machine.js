/* Sidekick game shell: machine. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;
  var law = function (r) { return r.m === 1 && r.b && !r.rule ? '+ ' + r.b : '× ' + r.m + (r.b ? ' + ' + r.b : ''); };   // a rule that only adds is said as "+ 4", never as "× 1 + 4"

  /* ------------------------------------------------------------------ machine
     Mystery Machine, for rules and patterns. A machine follows a hidden rule (times something, then plus something).
     The child feeds it numbers and watches what comes out: each feed adds a row to a table. Then:

       rule: [3, 1], feeds: [1, 2, 3, 5], q: 6      "What comes out for 6?"  The child dials the output (19).
       rule: [3, 1], feeds: [1, 2, 3, 5], find: 'rule'   The child builds the rule itself on two dials: × 3, + 1.
       trap: 10  (or [1, 4] for a rule)             what the known slip sets

     Feeding is free: there is no penalty and no limit, and the child can answer at any time. A miss plays out: the
     machine really runs the asked number (or the built rule next to the real one for an input) so the two can be
     compared. The game starts with play: pick a machine mascot and crank the handle three times (`play: false`
     skips it). Teaching fades: round 1 starts with two rows already in the table and a hand on the feed chips,
     round 2 starts with one row, then the table starts empty.

     Round keys: rule ([times 1 to 9, plus 0 to 9]), feeds (3 or 4 numbers), q (with an answer up to 99) or
                 find: 'rule'; trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), mascots (six emoji). */
  S.shell.add('machine', function (spec) {
    return K.build('machine', spec, {
      picks: ['🤖', '🦉', '🐸', '🦊', '🐼', '🐯'], pickKey: 'mascots', pickLabel: 'Pick this mascot', lines: ['Pick a mascot for the machine!', 'Crank the handle! Tap 3 times.'], intro: 'Pick a mascot. Crank the handle!',
      host: '👩‍🔬', hostLabel: 'The inventor', bg: 'linear-gradient(#e6f0ff 0%, #cbdcf7 100%)', emoji: '🏭', done: 'Every rule is cracked!', last: 'Last machine. You can do it!',
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, m = (o.rule || [])[0], b = (o.rule || [])[1], f = o.feeds;
        if (!int(m) || !int(b) || m < 1 || m > 9 || b < 0 || b > 9 || (m === 1 && b === 0) || !Array.isArray(f) || f.length < 3 || f.length > 4 || !f.every(function (v) { return int(v) && v >= 0 && v <= 20; })) fail('machine', name + ' needs `rule`: [times 1 to 9, plus 0 to 9] and 3 or 4 `feeds`');
        if (o.find === 'rule') { if (!Array.isArray(o.trap) || o.trap.length !== 2 || !(o.trap[0] >= 1 && o.trap[0] <= 9) || !(o.trap[1] >= 0 && o.trap[1] <= 9) || (o.trap[0] === m && o.trap[1] === b) || (o.trap[0] === 1 && o.trap[1] === 0)) fail('machine', name + ' needs a `trap`: [times, plus] that is not the rule'); return { m: m, b: b, feeds: f, rule: true, trap: o.trap }; }
        var ans = m * o.q + b; if (!int(o.q) || ans > 99 || f.indexOf(o.q) >= 0 || !int(o.trap) || o.trap < 1 || o.trap > 99 || o.trap === ans) fail('machine', name + ' needs `q` (not one of the feeds, answer up to 99) and a `trap` that is not the answer');
        return { m: m, b: b, feeds: f, rule: false, q: o.q, ans: ans, trap: o.trap };
      },
      data: function () { return { n: 0, m: 1, b: 0 }; }, height: 128,
      say: function (G) { return G.r.rule ? 'Tap a number to feed the machine. Watch what comes out. Then build its rule.' : 'Tap a number to feed the machine. Watch what comes out. Then work out the new one.'; },
      ask: function (G) { return G.r.rule ? 'My rule: times what, then plus what?' : 'What comes out for ' + G.r.q + '?'; }, action: G_action,
      // the example that opens the game: what to do, and what the parts are
      how: function (G) { var r = G.r, a = r.feeds[0], y = r.m * a + r.b; if (r.rule) return ['Tap a number to feed it. See what pops out.', { at: 2, say: r.m > 1 ? '1 more in, ' + r.m + ' more out. So times ' + r.m + '.' : 'Every number comes out ' + r.b + ' bigger. So plus ' + r.b + '.' }].concat(r.m > 1 && r.b ? [{ at: 1 + r.m, say: 'But ' + a + ' makes ' + y + ', not ' + r.m * a + '. So plus ' + r.b + ' too.' }] : []); return ['Tap a number to feed it. See what pops out.', { at: 2, say: 'See it? The rule is ' + law(r) + '. Use it on ' + r.q + '.' }]; },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, a = r.feeds[0], y = r.m * a + r.b, all = 99;
        if (r.m === 1) return ['Feed it ' + a + ', then ' + r.feeds[1] + '. How much bigger do they get?', { at: 2, say: a + ' makes ' + y + '. It just adds ' + r.b + ' every time.' }].concat(r.rule ? [{ at: all, say: 'So the rule is × 1 and + ' + r.b + '.' }] : [{ at: 3, say: 'So ' + r.q + ' makes ' + r.q + ' + ' + r.b + ' = ' + r.ans + '.' }]);
        var l = ['Feed it ' + a + ', then ' + r.feeds[1] + '. Watch what comes out.', { at: 2, say: '1 more in, ' + r.m + ' more out. That is the × ' + r.m + '.' }], late = r.rule ? 1 + r.m : 3;
        if (r.b) l.push({ at: late, say: 'But ' + a + ' makes ' + y + ', not ' + r.m * a + '. So + ' + r.b + ' too.' });
        if (!r.rule) l.push({ at: all, say: r.q + ' × ' + r.m + (r.b ? ' + ' + r.b : '') + ' = ' + r.ans + '.' }); else if (!r.b) l.push({ at: all, say: a + ' × ' + r.m + ' is ' + y + '. It fits! Nothing to add.' });
        return l;
      },
      win: function (G) { var r = G.r; return 'Yes! The rule is ' + law(r) + (r.rule ? '.' : ', so ' + r.q + ' gives ' + r.ans + '.'); },
      why: function () { return 'Feed it numbers that are next to each other, like 1, 2, 3. How much does the output grow each time?'; },
      steps: function (G, slip) {
        var r = G.r, t = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, out = slip ? [] : [{ tap: 'in1' }, { tap: 'in2' }];
        if (r.rule) { var g = slip ? r.trap : [r.m, r.b]; return out.concat(t('moreM', g[0] - 1), t('moreB', g[1]), g[0] === 1 && g[1] === 0 ? [] : []); }
        var v = slip ? r.trap : r.ans; return out.concat(t('ten', Math.floor(v / 10)), t('one', v % 10));
      },
      check: function (r, d) { return r.rule ? d.m === r.m && d.b === r.b : d.n === r.ans; }, trap: function (r, d) { return r.rule ? d.m === r.trap[0] && d.b === r.trap[1] : d.n === r.trap; },
      ready: function (r, d) { return r.rule ? d.m !== 1 || d.b !== 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, rows = [], hist = [], test = null, f = function (x) { return r.m * x + r.b; };
        var seed = X.teach >= 2 ? 2 : X.teach >= 1 ? 1 : 0; for (var i = 0; i < seed; i++) rows.push(r.feeds[r.feeds.length - 1 - i]);
        var box = X.g(st.sprite({ html: '', w: 100, h: 44, x: 50, y: 50, z: 3, label: 'The machine and its table' })); box.el.style.pointerEvents = 'none';
        var pet = X.g(st.sprite({ emoji: X.pick(), size: 7, x: 24, y: 34, z: 6 })); pet.el.style.pointerEvents = 'none';
        r.feeds.forEach(function (v, i) { X.g(st.sprite({ id: 'in' + (i + 1), html: K.tile(v, false, 5.4), w: 14, h: 11.5, x: 30 + i * 17, y: 80, z: 6, label: 'Feed the machine ' + v, tap: X.act(function (sp) { if (rows.indexOf(v) < 0) rows.push(v); if (rows.length > 5) rows.shift(); test = null; sound('pop'); sp.pop(); st.burst(24, 44, ['💨']); }) })); });
        var feedLabel = X.g(st.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font:700 3.4cqw/1 Fredoka,sans-serif;color:' + INK + '">feed it:</div>', w: 16, h: 8, x: 78, y: 80, z: 5 })); feedLabel.el.style.pointerEvents = 'none'; feedLabel.moveTo(10.5, 80, { jump: true });
        var read = X.g(st.sprite({ html: '', w: 44, h: 10.5, x: 50, y: 93, z: 6, label: 'Your answer' })); read.el.style.pointerEvents = 'none';
        if (r.rule) {
          var turn = function (key, dv, lo, hi) { return function () { var v = d[key] + dv; if (v < lo || v > hi) { sound('no'); read.shake(); return; } d[key] = v; d.moved = true; test = null; sound(dv > 0 ? 'pop' : 'tick'); }; };
          X.key('lessM', 'times ▼', 12, 22, false, 'Times one fewer', turn('m', -1, 1, 9), 3.8, 108); X.key('moreM', 'times ▲', 36, 22, true, 'Times one more', turn('m', 1, 1, 9), 3.8, 108); X.key('lessB', 'plus ▼', 64, 22, false, 'Plus one fewer', turn('b', -1, 0, 9), 3.8, 108); X.key('moreB', 'plus ▲', 88, 22, true, 'Plus one more', turn('b', 1, 0, 9), 3.8, 108);
        } else {
          var ring = function (dv) { return function () { if (d.n + dv > 99) { sound('no'); return; } hist.push(d.n); d.n += dv; d.moved = true; test = null; sound('pop'); read.pop(); }; };
          X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } d.n = hist.pop(); d.moved = d.n > 0; test = null; sound('tick'); }, 5, 108); X.key('ten', '+10', 44, 34, true, 'Ten more', ring(10), 5, 108); X.key('one', '+1', 81, 30, true, 'One more', ring(1), 5, 108); K.padNote(X, 108, 10, 1); K.tape(X, 93, { w: 48, set: function () { hist.push(d.n); test = null; } });
        }
        X.play({ emoji: '🏭', size: 17, x: 50, y: 60, label: 'The machine handle', onTap: function () { st.burst(50, 48, ['💨']); } });
        return {
          picked: function () { pet.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', shown = rows.slice().sort(function (a, b) { return a - b; });
            out += '<rect x="6" y="6" width="38" height="30" rx="4" fill="#7f8ea3" stroke="' + K.LINE + '" stroke-width=".6"/><rect x="11" y="11" width="28" height="13" rx="2" fill="#1f2d3a"/>' + K.txt(25, 20.4, r.rule ? '× ' + d.m + ' + ' + d.b : (X.won() ? law(r) : '? ? ?'), 5, '#ffd45c') + '<rect x="0" y="27" width="8" height="5" rx="1.4" fill="#566579"/><rect x="42" y="27" width="8" height="5" rx="1.4" fill="#566579"/>' + K.txt(4, 25.6, 'in', 2.8, INK) + K.txt(46, 25.6, 'out', 2.8, INK);
            out += '<rect x="56" y="2" width="40" height="40" rx="3" fill="#fffdf7" stroke="' + K.LINE + '" stroke-width=".5"/>' + K.txt(66, 8.4, 'in', 3.4) + K.txt(86, 8.4, 'out', 3.4) + '<line x1="58" y1="10.4" x2="94" y2="10.4" stroke="' + K.LINE + '" stroke-width=".4"/><line x1="76" y1="4" x2="76" y2="40" stroke="' + K.LINE + '" stroke-width=".3"/>';
            shown.forEach(function (v, i) { out += K.txt(66, 16.4 + i * 5.6, v, 4.2) + K.txt(86, 16.4 + i * 5.6, f(v), 4.2, '#b3541e'); });
            if (test) out += '<rect x="57" y="' + (12 + shown.length * 5.6) + '" width="38" height="6" rx="1.4" fill="#ffe1d6"/>' + K.txt(66, 16.4 + shown.length * 5.6, test[0], 4.2) + K.txt(86, 16.4 + shown.length * 5.6, test[1], 4.2, '#b3541e');
            if (!shown.length && !test) out += K.txt(76, 36, 'feed me!', 3.6, '#8a8f99');
            box.set({ html: X.started() ? '<svg viewBox="0 0 100 44" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 44 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 ' + (r.rule ? 4.2 : 4.6) + 'cqw/1 Fredoka,sans-serif;color:#ffd45c">' + (r.rule ? 'in × ' + d.m + ' + ' + d.b + ' = out' : r.q + ' → ' + (d.n || '?')) + '</div>', w: 44, h: 10.5 });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (rows.length < 3 && !d.moved) { var j = 0; while (j < r.feeds.length && rows.indexOf(r.feeds[j]) >= 0) j += 1; if (j < r.feeds.length) return [34 + j * 17, 87]; }
            if (X.teach < 2) return null;
            if (r.rule) return d.m < r.m ? [32, 115] : d.m > r.m ? [13, 115] : d.b < r.b ? [92, 115] : d.b > r.b ? [73, 115] : null;
            return d.n === r.ans ? null : d.n > r.ans ? [15, 115] : r.ans - d.n >= 10 ? [48, 115] : [85, 115];
          },
          miss: function () {
            if (r.rule) { var x = r.feeds.filter(function (v) { return d.m * v + d.b !== f(v); })[0], mine = d.m * x + d.b; test = [x, f(x)]; X.say(X.solo ? 'Your rule does not match the table.' : 'Your rule turns ' + x + ' into ' + mine + '. The machine made ' + f(x) + '!'); }
            else X.say(X.solo ? 'That is not what comes out.' : 'Not what comes out! Feed it 1, 2, 3 and see how the output grows.');
            box.shake(); st.burst(24, 44, ['💨']); X.later(5000, function () { test = null; X.say(X.askFor()); });
          },
          win: function () { if (!r.rule) test = [r.q, r.ans]; pet.spin(); st.burst(24, 40, ['✨', '⭐']); X.say('You cracked it: ' + law(r) + '!'); }
        };
      }
    });
  });
  function G_action(G) { return G.r.rule ? 'Test it!' : 'Run it!'; }
})();
