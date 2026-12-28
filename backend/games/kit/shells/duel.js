/* Sidekick game shell: duel. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ duel
     Digit Duel, for place value and comparing numbers. A rival shows a number. The child holds digit cards and lays
     them into slots to make a number that beats it. The rival's number is always the second best that the cards can
     make, so only the best order wins.

       cards: [3, 5, 2]                 make the biggest number (532). The rival shows 523.
       cards: [4, 7, 2], slots: 2       pick two of the three cards (74 beats 72)
       cards: [3, 5, 2], goal: 'small'  make the smallest (235). The rival shows 253.
       trap: 325                        the number the known slip makes

     Tap a card to lay it in the next empty slot; tap it again to take it back. A miss plays out: the two numbers
     are compared place by place and the place that decides it lights up. The game starts with play: pick a
     fighter and wake the rival with three taps (`play: false` skips it).

     Round keys: cards (2 to 4 digits from 1 to 9, all different), slots, goal ('big' or 'small'), trap,
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), fighters (six emoji).
     Use three or more cards on the last round so a lucky order is not enough. */
  var PLACE = ['ones', 'tens', 'hundreds', 'thousands'];
  S.shell.add('duel', function (spec) {
    return K.build('duel', spec, {
      picks: ['🦊', '🐸', '🐼', '🐯', '🦁', '🤖'], pickKey: 'fighters', pickLabel: 'Pick this fighter', lines: ['Pick your fighter!', 'Wake the rival! Tap 3 times.'], intro: 'Pick a fighter. Wake the rival!',
      host: '🧑‍🏫', hostLabel: 'The referee', bg: 'linear-gradient(#ffe9e2 0%, #ffd2c4 100%)', emoji: '🏆', done: 'The duel is won!', last: 'Last duel. You can do it!',
      read: function (o, name) {
        var c = o.cards, m = o.slots || (c || []).length, small = o.goal === 'small', all = [], seen = {};
        if (!Array.isArray(c) || c.length < 2 || c.length > 4 || !c.every(function (v) { return v % 1 === 0 && v >= 1 && v <= 9; }) || c.slice().sort().some(function (v, i, l) { return i && l[i - 1] === v; }) || m < 2 || m > c.length) fail('duel', name + ' needs 2 to 4 different `cards` (1 to 9) and `slots` no more than the cards');
        (function walk(pre, rest) { if (pre.length === m) { all.push(+pre.join('')); return; } rest.forEach(function (v, i) { walk(pre.concat(v), rest.slice(0, i).concat(rest.slice(i + 1))); }); })([], c);
        all.sort(function (a, b) { return small ? a - b : b - a; });
        if (all.indexOf(o.trap) < 1) fail('duel', name + ' needs a `trap`: a number the cards can make that is not the best one');
        return { cards: c, m: m, small: small, best: all[0], rival: all[1], trap: o.trap };
      },
      data: function () { return { made: '' }; },
      say: function (G) { return 'Tap your cards to lay them down. Make a number that ' + (G.r.small ? 'is smaller than' : 'beats') + ' the rival. Then fight!'; },
      ask: function (G) { return G.r.small ? 'Go lower than ' + G.r.rival + '!' : 'Beat ' + G.r.rival + '!'; }, action: 'Duel!',
      win: function (G) { return 'Yes! ' + G.r.best + (G.r.small ? ' is less than ' : ' is greater than ') + G.r.rival + '.'; },
      why: function (G) { return (G.r.small ? 'Smallest' : 'Biggest') + ' digit goes in the place that is worth the most: the one on the left.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r; return ['The dinosaur shows ' + r.rival + '. Your number goes under it.', { at: 1, say: 'Tap a card. It takes the next empty spot.' }, { at: r.m, say: r.best + (r.small ? ' is lower than ' : ' beats ') + r.rival + '. Ready to duel!' }]; },
      lesson: function (G) {
        var r = G.r, b = String(r.best), v = String(r.rival), i = 0, top = PLACE[r.m - 1], n = function (d, p) { return d + ' ' + (d === '1' ? PLACE[p].slice(0, -1) : PLACE[p]); }; while (b.charAt(i) === v.charAt(i)) i += 1;
        var p = r.m - 1 - i, one = b.charAt(i) === '1';
        return ['The left spot counts ' + top + '. It is worth the most!', { at: 1, say: r.small ? 'So the smallest card goes there. Then the next smallest: ' + b.charAt(1) + '.' : 'So the biggest card goes there. Then the next biggest: ' + b.charAt(1) + '.' },
          { at: r.m, say: (i ? r.best + ' and ' + r.rival + ' start the same. Then ' : '') + n(b.charAt(i), p) + (r.small ? ' is less than ' : one ? ' beats ' : ' beat ') + n(v.charAt(i), p) + '.' }];
      },
      steps: function (G, slip) { return String(slip ? G.r.trap : G.r.best).split('').map(function (ch) { return { tap: 'k' + (G.r.cards.indexOf(+ch) + 1) }; }); },
      check: function (r, d) { return d.made === String(r.best); }, trap: function (r, d) { return d.made === String(r.trap); },
      ready: function (r, d) { return d.made.length === r.m; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.cards.length, m = r.m, slots = [], cards = [], hot = -1, SW = 15, sx = function (i) { return 58 + (i - (m - 1) / 2) * (SW + 1.6); }, hx = function (i) { return 50 + (i - (n - 1) / 2) * 19; };
        for (var k = 0; k < m; k++) slots.push(-1);
        var board = X.g(st.sprite({ html: '', w: 100, h: 52, x: 50, y: 53, z: 3, label: 'The two numbers' })); board.el.style.pointerEvents = 'none';
        var rival = X.play({ emoji: '🦖', size: 12, x: 14, y: 38, keep: true, label: 'The rival', onTap: function () { st.burst(14, 28, ['💤']); }, after: function (sp) { sp.pop(); } });
        var me = X.g(st.sprite({ emoji: X.pick(), size: 12, x: 14, y: 66, z: 6, label: 'Your fighter' })); me.el.style.pointerEvents = 'none';
        r.cards.forEach(function (v, i) { cards.push(X.g(st.sprite({ id: 'k' + (i + 1), html: K.tile(v, true, 8), w: SW, h: 17, x: hx(i), y: 93, z: 7, label: 'Card ' + v, tap: X.act(function (sp) { var at = slots.indexOf(i); if (at >= 0) slots[at] = -1; else { at = slots.indexOf(-1); if (at < 0) { sound('no'); return; } slots[at] = i; } d.moved = true; hot = -1; sound('pop'); sp.pop(); }) }))); });
        var decide = function (mine) { var a = String(mine), b = String(r.rival), i; for (i = 0; i < m; i++) if (a.charAt(i) !== b.charAt(i)) return i; return -1; };
        return {
          picked: function () { me.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', i, rv = String(r.rival), names = X.teach >= 1 || X.help;
            for (i = 0; i < m; i++) {
              var x = sx(i) - SW / 2, lit = i === hot;
              out += '<rect x="' + x + '" y="3" width="' + SW + '" height="17" rx="2.2" fill="' + (lit ? '#ffe9a6' : '#ffffff') + '" stroke="' + (lit ? '#e8590c' : INK) + '" stroke-width="' + (lit ? 1 : 0.5) + '"/>' + K.txt(sx(i), 15.6, rv.charAt(i), 10);
              out += '<rect x="' + x + '" y="31" width="' + SW + '" height="17" rx="2.2" fill="' + (lit ? '#ffe9a6' : 'rgba(255,255,255,.5)') + '" stroke="' + (lit ? '#e8590c' : INK) + '" stroke-width="' + (lit ? 1 : 0.5) + '" stroke-dasharray="' + (slots[i] < 0 ? '1.6 1.2' : '0') + '"/>';
              if (names) out += K.txt(sx(i), 26.6, PLACE[m - 1 - i], 2.9, '#6b4a3a');
            }
            board.set({ html: X.started() ? '<svg viewBox="0 0 100 52" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 52 });
            cards.forEach(function (c, i) { var at = slots.indexOf(i); c.moveTo(at >= 0 ? sx(at) : hx(i), at >= 0 ? 66.5 : 93); });
            d.made = slots.every(function (v) { return v >= 0; }) ? slots.map(function (v) { return r.cards[v]; }).join('') : '';
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            var b = String(r.best), i; for (i = 0; i < m; i++) { var want = r.cards.indexOf(+b.charAt(i)); if (slots[i] === want) continue; if (slots[i] >= 0) return [sx(i) + 4, 75]; if (slots.indexOf(want) >= 0) return [sx(slots.indexOf(want)) + 4, 75]; return slots.indexOf(-1) === i ? [hx(want) + 4, 102] : [sx(slots.indexOf(-1)) + 4, 75]; }
            return null;
          },
          miss: function () {
            var mine = +d.made, i = decide(mine); hot = i; rival.pop(); me.shake();
            X.say(X.solo ? (mine === r.rival ? 'A tie! Not good enough.' : 'The rival wins this one!') : mine === r.rival ? 'A tie! Can you do better?' : 'Look at the ' + PLACE[m - 1 - i] + '. ' + String(r.rival).charAt(i) + (r.small ? ' is smaller than ' : ' beats ') + String(mine).charAt(i) + '!');
            X.later(5000, function () { hot = -1; X.say(X.askFor()); });
          },
          win: function () { hot = decide(r.best); me.spin(); rival.shake(); st.burst(14, 56, ['🏆', '✨']); X.say(r.best + (r.small ? ' is smaller!' : ' wins!') + ' The ' + PLACE[m - 1 - hot] + ' decide it.'); }
        };
      }
    });
  });
})();
