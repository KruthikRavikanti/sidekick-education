/* Sidekick game shell: pizza. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ pizza
     Pizza Party, for fractions as sharing. Pizzas at the top, friends below. Three jobs:

       share: [3, 4]       3 pizzas for 4 friends. The child sets how many slices to cut each pizza into and how
                           many slices each friend gets, so that every slice is eaten and everyone gets the same.
                           Many answers are right (cut in 4, give 3 each; cut in 8, give 6 each). trap: [cuts, each]
       eat: [6, 2, 3]      6 friends each eat 2/3 of a pizza. The child orders the pizzas (4). trap: a number
       feed: [3, 4]        3 pizzas cut into fourths, one slice each. How many friends can eat? (12) trap: a number

     A miss plays out: the slices are dealt. Slices left on the table or friends with an empty plate show what is off.
     The game starts with play: pick a topping and toss the dough three times (`play: false` skips it).
     Teaching fades: round 1 writes what each friend gets as a fraction while the numbers change, round 2 writes it
     only for the first friend, then nothing until a miss.

     Round keys: share ([1 to 5 pizzas, 2 to 8 friends]); or eat ([friends up to 10, a, b] with a whole-number
                 answer up to 10); or feed ([1 to 5 pizzas, 2 to 8 slices], answer up to 16); trap; teach, ask, why, win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), toppings (six emoji). */
  S.shell.add('pizza', function (spec) {
    return K.build('pizza', spec, {
      picks: ['🍅', '🧀', '🥓', '🌿', '🫐', '🥕'], pickKey: 'toppings', pickLabel: 'Pick this topping', lines: ['Pick a topping!', 'Toss the dough! Tap 3 times.'], intro: 'Pick a topping. Toss the dough!',
      host: '🧑‍🍳', hostLabel: 'The pizza cook', bg: 'linear-gradient(#fff0e0 0%, #ffd9b8 100%)', emoji: '🍽', done: 'The party is over. Not a crumb left!', last: 'Last party. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, q, ans;
        if (Array.isArray(o.share)) { q = o.share; if (!int(q[0]) || !int(q[1]) || q[0] < 1 || q[0] > 5 || q[1] < 2 || q[1] > 8) fail('pizza', name + ' needs `share`: [1 to 5 pizzas, 2 to 8 friends]');
          if (!Array.isArray(o.trap) || o.trap.length !== 2 || !(o.trap[0] >= 1 && o.trap[0] <= 8) || !(o.trap[1] >= 1 && o.trap[1] <= 12) || o.trap[1] * q[1] === q[0] * o.trap[0]) fail('pizza', name + ' needs a `trap`: [cuts, slices each] that is not a fair share of everything');
          return { kind: 'share', P: q[0], F: q[1], trap: o.trap }; }
        if (Array.isArray(o.eat)) { q = o.eat; ans = q[0] * q[1] / q[2]; if (!int(q[0]) || q[0] < 2 || q[0] > 10 || !int(q[1]) || !int(q[2]) || q[2] < 2 || q[2] > 8 || q[1] < 1 || q[1] >= q[2] || !int(ans) || ans > 10) fail('pizza', name + ' needs `eat`: [friends, a, b] where friends × a/b is a whole number of pizzas up to 10');
          if (!int(o.trap) || o.trap < 1 || o.trap > 10 || o.trap === ans) fail('pizza', name + ' needs a `trap` from 1 to 10 that is not the answer'); return { kind: 'eat', F: q[0], a: q[1], b: q[2], ans: ans, trap: o.trap }; }
        if (Array.isArray(o.feed)) { q = o.feed; ans = q[0] * q[1]; if (!int(q[0]) || !int(q[1]) || q[0] < 1 || q[0] > 5 || q[1] < 2 || q[1] > 8 || ans > 16) fail('pizza', name + ' needs `feed`: [pizzas, slices in each] with up to 16 slices in all');
          if (!int(o.trap) || o.trap < 1 || o.trap > 16 || o.trap === ans) fail('pizza', name + ' needs a `trap` from 1 to 16 that is not the answer'); return { kind: 'feed', P: q[0], b: q[1], ans: ans, trap: o.trap }; }
        fail('pizza', name + ' needs `share`, `eat` or `feed`');
      },
      data: function (G) { return { a: G.r.kind === 'share' ? 1 : 0, b: 0 }; },
      say: function (G) { var k = G.r.kind; return k === 'share' ? 'Tap a pizza to cut it into slices. Then tap a friend to share them out. Leave nothing over.' : k === 'eat' ? 'Tap to add a pizza. Get just enough for everyone.' : 'Tap to add a friend. Each friend gets one slice.'; },
      ask: function (G) { var r = G.r; return r.kind === 'share' ? r.P + (r.P === 1 ? ' pizza' : ' pizzas') + ' for ' + r.F + ' friends. Share it all!' : r.kind === 'eat' ? r.F + ' friends eat {' + r.a + '/' + r.b + '} each. How many pizzas?' : r.P + (r.P === 1 ? ' pizza' : ' pizzas') + ', {1/' + r.b + '} each. How many friends?'; }, action: 'Serve!',
      win: function (G) { var r = G.r; return r.kind === 'share' ? 'Yes! ' + r.P + ' ÷ ' + r.F + ' = ' + r.P + '/' + r.F + ' of a pizza each.' : r.kind === 'eat' ? 'Yes! ' + r.F + ' × ' + r.a + '/' + r.b + ' = ' + r.ans + ' pizzas.' : 'Yes! ' + r.P + ' ÷ 1/' + r.b + ' = ' + r.ans + ' friends.'; },
      why: function (G) { var r = G.r; return r.kind === 'share' ? 'Cut every pizza into as many slices as there are friends. Then each friend gets one slice from every pizza.' : r.kind === 'eat' ? 'Count the slices everyone needs in all. How many whole pizzas is that?' : 'Each pizza gives ' + r.b + ' slices. How many slices in all the pizzas?'; },
      // the words for "Watch one first!" (how) and for "Let's do one together" (lesson), made from the numbers on the table
      how: function (G) {
        var r = G.r; if (r.kind === 'share') return ['Tap + cut, or a pizza. It cuts them all.', { at: r.F - 1, say: 'Tap + slice, or a friend. Everyone gets one more.' }, { at: r.F - 1 + r.P, say: 'No slice is left on the table. Serve!' }];
        return r.kind === 'eat' ? ['Every friend wants ' + r.a + (r.a === 1 ? ' slice. ' : ' slices. ') + 'A pizza has ' + r.b + '.', { at: 1, say: 'Tap + pizza until there is enough for everyone.' }] : ['The pizzas are cut. A friend eats one slice.', { at: r.b, say: 'Tap + friend until every slice has a friend.' }];
      },
      lesson: function (G) {
        var r = G.r, l = [], i, n; if (r.kind === 'share') return [r.F + ' friends, so cut every pizza into ' + r.F + ' equal slices.', { at: r.F - 1, say: 'Each friend takes 1 slice from every pizza. That is ' + r.P + '.' }, { at: r.F - 1 + r.P, say: r.P + ' slices make {' + r.P + '/' + r.F + '}' + (r.P > r.F ? '. More than a whole pizza!' : ' of a pizza. Nothing is left!') }];
        if (r.kind === 'eat') { n = r.F * r.a; for (i = 1; i <= r.ans; i++) l.push(i * r.b); return ['{' + r.a + '/' + r.b + '} of a pizza is ' + r.a + ' of its ' + r.b + ' slices.', { at: 1, say: r.F + ' friends, ' + r.a + (r.a === 1 ? ' slice' : ' slices') + ' each. That is ' + n + ' slices.' }, { at: 2, say: 'One pizza gives ' + r.b + '. Count: ' + l.join(', ') + '.' }]; }
        return ['One pizza has ' + r.b + ' slices, so it feeds ' + r.b + ' friends.', { at: r.b, say: 'Pizza 1 is shared out. Go on with pizza 2!' }, { at: r.ans, say: r.P + ' pizzas, ' + r.b + ' slices each: ' + r.ans + ' slices for ' + r.ans + ' friends.' }];
      },
      steps: function (G, slip) {
        var r = G.r, t = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; };
        if (r.kind === 'share') { var c = slip ? r.trap[0] : r.F, e = slip ? r.trap[1] : r.P; return t('moreA', c - 1).concat(t('more', e)); }
        return t('more', slip ? r.trap : r.ans);
      },
      check: function (r, d) { return r.kind === 'share' ? d.b > 0 && d.b * r.F === r.P * d.a : d.b === r.ans; },
      trap: function (r, d) { return r.kind === 'share' ? d.a === r.trap[0] && d.b === r.trap[1] : d.b === r.trap; },
      ready: function (r, d) { return d.b > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, k = r.kind, served = false;
        var table = X.g(st.sprite({ html: '', w: 100, h: 62, x: 50, y: 58, z: 3, label: 'The pizzas and the friends' })); table.el.style.pointerEvents = 'none';
        var read = X.g(st.sprite({ html: '', w: k === 'share' ? 62 : 44, h: 10.5, x: 50, y: 92.5, z: 6 })); read.el.style.pointerEvents = 'none';
        var turn = function (key, dv, lo, hi) { return function () { var v = d[key] + dv; if (v < lo || v > hi) { sound('no'); read.shake(); return; } d[key] = v; d.moved = true; served = false; sound(dv > 0 ? 'pop' : 'tick'); }; };
        if (k === 'share') { X.key('lessA', '−', 9, 13, false, 'Fewer cuts', turn('a', -1, 1, 8), 7); X.key('moreA', '+ cut', 27, 20, true, 'Cut into more slices', turn('a', 1, 1, 8), 4.4); X.key('less', '−', 70, 13, false, 'One slice fewer each', turn('b', -1, 0, 12), 7); X.key('more', '+ slice', 88, 20, true, 'One more slice each', turn('b', 1, 0, 12), 4.2); }
        else { var what = k === 'eat' ? 'pizza' : 'friend'; X.key('less', '− ' + what, 16, 30, false, 'One ' + what + ' fewer', turn('b', -1, 0, k === 'eat' ? 10 : 16), 4.4); X.key('more', '+ ' + what, 84, 30, true, 'One more ' + what, turn('b', 1, 0, k === 'eat' ? 10 : 16), 4.4); }
        K.touch(st, { x: 4, y: 26, w: 92, h: 58, z: 5, on: function () { return X.started() && !X.won(); }, tap: function (x, y) {   // the finger has to land on a pizza or on a friend
          var P = k === 'eat' ? d.b : r.P, F = k === 'feed' ? d.b : r.F, per = F > 8 ? Math.ceil(F / 2) : F, row = F > 8 && y > 66 ? 1 : 0;
          var on = function (n, step, cy, ry) { var i; if (!n) return Math.abs(x - 50) < 16 && Math.abs(y - cy) < ry; for (i = 0; i < n; i++) if (Math.abs(x - 50 - (i - (n - 1) / 2) * step) <= Math.max(5, step / 2 - 0.5) && Math.abs(y - cy) <= ry) return true; return false; };
          if (k !== 'feed' && on(P, Math.min(20, 92 / Math.max(P, 1)), 38, 9.5)) return k === 'share' ? 'moreA' : 'more';
          return k !== 'eat' && on(F > 8 ? (row ? F - per : per) : F, Math.min(13, 92 / Math.max(per, 1)), F ? 60 + row * 13 : 64, F > 8 ? 6.5 : 8) ? 'more' : null; } });
        X.play({ emoji: '🥞', size: 16, x: 50, y: 62, label: 'The dough', onTap: function () { st.burst(50, 48, ['✨']); } });
        var disc = function (cx, cy, R, cuts, gone) {
          var out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#f2b266" stroke="' + K.LINE + '" stroke-width=".5"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 1.2) + '" fill="#ffd45c"/>', i;
          for (i = 0; i < cuts; i++) { var a0 = i / cuts * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / cuts * 2 * Math.PI - Math.PI / 2, x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0), x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
            if (i < gone) out += '<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + R + ' ' + R + ' 0 ' + (cuts === 1 ? 1 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z" fill="#fff6e0" stroke="' + K.LINE + '" stroke-width=".3" stroke-dasharray="1 1"/>';
            else if (R >= 6) { var am = (a0 + a1) / 2, rr = cuts === 1 ? 0 : R * 0.6; out += K.txt(cx + rr * Math.cos(am), cy + rr * Math.sin(am) + Math.min(1.3, R * 0.12), X.pick(), Math.max(2.2, Math.min(4.2, R * (cuts > 8 ? 0.26 : 0.36)))); }
            if (cuts > 1) out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x0.toFixed(2) + '" y2="' + y0.toFixed(2) + '" stroke="' + K.LINE + '" stroke-width=".4"/>'; }
          if (cuts === 1 && gone >= 1) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#fff6e0" stroke="' + K.LINE + '" stroke-width=".3" stroke-dasharray="1 1"/>';
          return out;
        };
        return {
          draw: function () {
            var P = k === 'eat' ? d.b : r.P, F = k === 'feed' ? d.b : r.F, cuts = k === 'share' ? d.a : r.b, each = k === 'share' ? d.b : k === 'eat' ? r.a : 1, total = P * cuts, need = F * each, dealt = served ? Math.min(total, need) : 0, out = '', i;
            var R = Math.min(8.5, 40 / Math.max(P, 1)), gapP = Math.min(20, 92 / Math.max(P, 1));
            for (i = 0; i < P; i++) out += disc(50 + (i - (P - 1) / 2) * gapP, 11, R, cuts, Math.max(0, Math.min(cuts, dealt - i * cuts)));
            if (!P) out += K.txt(50, 13, 'no pizzas yet', 3.6, '#8a6a4a');
            var perRow = F > 8 ? Math.ceil(F / 2) : F, gapF = Math.min(13, 92 / Math.max(perRow, 1)), fed = served ? Math.floor(dealt / Math.max(each, 1)) : F, show = X.teach >= 2 || X.help ? F : X.teach >= 1 ? 1 : 0;
            for (i = 0; i < F; i++) {
              var row = F > 8 ? Math.floor(i / perRow) : 0, col = F > 8 ? i % perRow : i, n = F > 8 ? (row ? F - perRow : perRow) : F, x = 50 + (col - (n - 1) / 2) * gapF, y = 34 + row * 13, hungry = served && i >= fed;
              out += '<text x="' + x + '" y="' + y + '" font-size="' + (F > 8 ? 6.4 : 7.4) + '" text-anchor="middle">' + (hungry ? '🥶' : '🧒') + '</text>';
              if (each > 0 && !hungry) out += (i < show || (served && k !== 'share') ? '<text x="' + x + '" y="' + (y + 5.2) + '" font-size="3.3" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Fredoka,sans-serif">' + each + '/' + cuts + '</text>' : '<circle cx="' + x + '" cy="' + (y + 3.6) + '" r="1.5" fill="#ffd45c" stroke="' + K.LINE + '" stroke-width=".3"/>');
            }
            if (!F) out += K.txt(50, 38, 'no friends yet', 3.6, '#8a6a4a');
            table.set({ html: X.started() ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.4cqw/1.05 Fredoka,sans-serif;color:#ffd45c;text-align:center">' + (k === 'share' ? 'cut in ' + d.a + ', ' + d.b + ' each' : k === 'eat' ? (d.b || '?') + (d.b === 1 ? ' pizza' : ' pizzas') : (d.b || '?') + (d.b === 1 ? ' friend' : ' friends')) + '</div>', w: k === 'share' ? 62 : 44, h: 10.5 });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (k === 'share') { if (d.a !== r.F && d.b * r.F !== r.P * d.a) return d.a < r.F ? [30, 113] : [11, 113]; var want = r.P * d.a / r.F; return d.b === want ? null : d.b < want ? [91, 113] : [72, 113]; }
            return d.b === r.ans ? null : d.b < r.ans ? [89, 113] : [17, 113];
          },
          miss: function () {
            var P = k === 'eat' ? d.b : r.P, F = k === 'feed' ? d.b : r.F, cuts = k === 'share' ? d.a : r.b, each = k === 'share' ? d.b : k === 'eat' ? r.a : 1, total = P * cuts, need = F * each; served = true; table.pop();
            X.say(X.solo ? (need > total ? 'Not enough to go round!' : 'There is pizza left on the table!') : need > total ? (k === 'feed' ? (need - total) + ' friends got no slice!' : 'Not enough! ' + (need - total) + ' slices short.') : (total - need) + (total - need === 1 ? ' slice is' : ' slices are') + ' left on the table. ' + (k === 'share' ? 'Share it all!' : k === 'eat' ? 'That is too many pizzas.' : 'More friends can eat!'));
            X.later(5000, function () { served = false; X.say(X.askFor()); });
          },
          win: function () { served = true; table.pop(); st.burst(50, 50, ['😋', '✨', '😋']); X.say('Everyone got the same and the pans are empty!'); }
        };
      }
    });
  });
})();
