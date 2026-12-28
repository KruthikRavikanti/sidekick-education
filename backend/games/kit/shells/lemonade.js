/* Sidekick game shell: lemonade. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ lemonade
     Lemonade Stand, for word problems told in pictures. A customer's order is shown as things with price tags.
     The child rings up what it costs on the till, in tens and ones. With `paid`, the customer hands over a bill
     and the child rings up the change.

       order: [[3, 2]]                 3 cups at $2 each: ring up 6
       order: [[3, 2], [1, 4]]         3 cups at $2 and 1 cookie at $4: ring up 10 (two steps)
       order: [[3, 4]], paid: 20       the customer pays with $20: ring up the change, 8
       trap: 5                         the number the known slip rings up

     A miss plays out: the customer checks the till and says too much or too little. Every right order drops its
     money into the jar, and the stand gets a new decoration for each first-try order. The game starts with play:
     pick what the stand sells first and squeeze three lemons (`play: false` skips it). Teaching fades: round 1
     writes each line's cost as it is (3 × $2 = $6), round 2 writes 3 × $2, then only the pictures.

     Round keys: order (1 or 2 lines of [how many 1 to 8, price 1 to 9]), paid, trap, teach, ask, why, win, say, hint, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), treats (six emoji). */
  var WHO = ['🧒', '👧', '👦', '👵', '👴', '👩', '🧑'], DECOR = ['🌻', '🎵', '🌈', '🪁', '🌟', '🏆'];
  var hits = function (v) { return Math.floor(v / 10) + v % 10; };   // how many presses ring up v dollars
  S.shell.add('lemonade', function (spec) {
    return K.build('lemonade', spec, {
      picks: ['🍪', '🧁', '🥐', '🍦', '🍬', '🥧'], pickKey: 'treats', pickLabel: 'Sell this treat too', lines: ['Pick a treat to sell with your lemonade!', 'Squeeze 3 lemons! Tap 3 times.'], intro: 'Pick a treat to sell. Squeeze the lemons!',
      host: '🧑‍🌾', hostLabel: 'The neighbor', bg: 'linear-gradient(#fffbd6 0%, #ffe98f 100%)', emoji: '🥤', done: 'Sold out! What a day.', last: 'Last customer. You can do it!', askSize: 4.1,
      star: function () { return '🪙'; },
      read: function (o, name) {
        var l = o.order, int = function (v) { return typeof v === 'number' && v % 1 === 0; };
        if (!Array.isArray(l) || l.length < 1 || l.length > 2 || !l.every(function (q) { return Array.isArray(q) && int(q[0]) && q[0] >= 1 && q[0] <= 8 && int(q[1]) && q[1] >= 1 && q[1] <= 9; })) fail('lemonade', name + ' needs `order`: 1 or 2 lines of [how many (1 to 8), price (1 to 9)]');
        var total = l.reduce(function (a, q) { return a + q[0] * q[1]; }, 0), ans = o.paid != null ? o.paid - total : total;
        if ((o.paid != null && (!int(o.paid) || o.paid <= total)) || ans > 99 || !int(o.trap) || o.trap < 1 || o.trap > 99 || o.trap === ans) fail('lemonade', name + ' needs an answer up to 99 (with `paid` more than the cost) and a `trap` that is not the answer');
        return { order: l, total: total, paid: o.paid == null ? 0 : o.paid, ans: ans, trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return G.r.paid ? 'Add up the order. Take it away from the money I gave you. Ring up what is left.' : 'Look at each drink and its price. Ring up what it all costs.'; },
      ask: function (G) { return G.r.paid ? 'I pay with $' + G.r.paid + '. What is my change?' : 'How much is my order?'; }, action: 'Ka-ching!',
      win: function (G) { var r = G.r, parts = r.order.map(function (q) { return q[0] + ' × $' + q[1]; }).join(' + '); return 'Yes! ' + parts + ' = $' + r.total + (r.paid ? ', and $' + r.paid + ' − $' + r.total + ' = $' + r.ans : '') + '.'; },
      why: function (G) { return G.r.paid ? 'First find what the order costs. Then take that away from the bill.' : G.r.order.length > 1 ? 'There are two parts to the order. Find each cost, then add them.' : 'Each one costs the same. Count the price once for every one.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r, a = r.order[0]; return r.paid ? ['The tag is the price of one cup. They pay with $' + r.paid + '.', { at: 1, say: 'Ring up only what they get back.' }] : r.order.length > 1 ? ['Two rows, two prices. Ring up the cups first.', { at: hits(a[0] * a[1]), say: 'Now ring up the treats too. Same till!' }] : ['The yellow tag is the price of one cup.', { at: 1, say: 'Ring up every cup with + $10 and + $1.' }]; },
      lesson: function (G) {
        var r = G.r, a = r.order[0], b = r.order[1], c = a[0] * a[1], l = [], i; for (i = 1; i <= a[0]; i++) l.push(i * a[1]);
        if (r.paid) return ['Two little jobs. First, the cups: ' + a[0] + ' × $' + a[1] + ' = $' + r.total + '.', { at: 1, say: 'They pay $' + r.paid + '. The stand keeps $' + r.total + '.' }, { at: hits(r.ans), say: 'The rest goes back: $' + r.paid + ' − $' + r.total + ' = $' + r.ans + '.' }];
        if (b) return ['Two rows, so two little jobs. Cups: ' + a[0] + ' × $' + a[1] + ' = $' + c + '.', { at: hits(c), say: 'Not done yet! Treats: ' + b[0] + ' × $' + b[1] + ' = $' + b[0] * b[1] + '.' }, { at: hits(c) + hits(b[0] * b[1]), say: 'Both in one till: $' + c + ' + $' + b[0] * b[1] + ' = $' + r.total + '.' }];
        return [a[0] + ' + ' + a[1] + '? Nope! You can not add cups to dollars.', { at: 1, say: 'Every cup costs $' + a[1] + '. Count by ' + a[1] + ', once for each cup.' }, { at: hits(c), say: l.join(', ') + '. That is ' + a[0] + ' × $' + a[1] + '.' }];
      },
      steps: function (G, slip) { var r = G.r, out = [], ringUp = function (v) { if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); }; if (!slip && !r.paid) r.order.forEach(function (q) { ringUp(q[0] * q[1]); }); else ringUp(slip ? r.trap : r.ans); return out; },   // one row of the order after the other
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, memo = X.memo, hist = [], face = '';
        memo.jar = memo.jar || 0;
        var card = X.g(st.sprite({ html: '', w: 74, h: 34, x: 59, y: 47, z: 5, label: 'The order' })); card.el.style.pointerEvents = 'none';
        var who = X.g(st.sprite({ emoji: WHO[(X.index * 3 + r.total) % WHO.length], size: 12, x: 12, y: 42, z: 6, label: 'The customer' })); who.el.style.pointerEvents = 'none';
        var till = X.g(st.sprite({ html: '', w: 44, h: 13, x: 30, y: 78, z: 6, label: 'The till' })); till.el.style.pointerEvents = 'none';
        var jar = X.g(st.sprite({ html: '', w: 40, h: 13, x: 76, y: 78, z: 6, label: 'The money jar' })); jar.el.style.pointerEvents = 'none';
        var ring = function (dv) { return function () { if (d.n + dv > 99) { sound('no'); return; } hist.push(d.n); d.n += dv; d.moved = true; face = ''; sound('pop'); till.pop(); }; };
        X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } d.n = hist.pop(); d.moved = d.n > 0; face = ''; sound('tick'); }, 5);
        X.key('ten', '+ $10', 43, 34, true, 'Ring up ten dollars', ring(10), 4.8); X.key('one', '+ $1', 80, 30, true, 'Ring up one dollar', ring(1), 4.8);
        X.play({ emoji: '🍯', size: 16, x: 50, y: 62, label: 'The lemon squeezer', onTap: function () { st.burst(50, 50, ['💧']); } });
        return {
          draw: function () {
            var icons = ['🥤', X.pick()], lines = r.order.map(function (q, i) {
              var pics = ''; for (var k = 0; k < q[0]; k++) pics += '<span style="font-size:' + (q[0] > 5 ? 5 : 6.4) + 'cqw;line-height:1;margin-right:-.6cqw">' + icons[i] + '</span>';
              var note = X.teach >= 2 || X.help ? q[0] + ' × $' + q[1] + ' = $' + q[0] * q[1] : X.teach >= 1 ? q[0] + ' × $' + q[1] : '';
              return '<div style="display:flex;align-items:center;gap:1.4cqw;flex-wrap:wrap">' + pics + '<span style="background:#ffd45c;border:.45cqw solid ' + INK + ';border-radius:1.4cqw;padding:.3cqw 1.4cqw;font:700 4.4cqw/1.1 Fredoka,sans-serif;margin-left:1cqw">$' + q[1] + ' each</span>' + (note ? '<span style="font:600 3.9cqw/1 Fredoka,sans-serif;opacity:.8">' + note + '</span>' : '') + '</div>';
            }).join('');
            card.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:1.4cqw;padding:1.4cqw 2.4cqw;background:#ffffff;border:.4cqw solid ' + K.EDGE + ';border-radius:3cqw;color:' + INK + '">' + lines + (r.paid ? '<div style="font:700 4.4cqw/1 Fredoka,sans-serif">💵 pays with $' + r.paid + '</div>' : '') + '</div>', w: 74, h: 34 });
            till.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:2.4cqw;font:700 6.4cqw/1 Fredoka,sans-serif;color:#ffd45c">$' + (d.n || '?') + '</div>', w: 44, h: 13 });
            jar.set({ html: '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;gap:1cqw;font:700 4cqw/1 Fredoka,sans-serif;color:' + INK + '"><span style="font-size:7cqw">🪙</span>$' + memo.jar + '<span style="font-size:4.6cqw;margin-left:1cqw">' + DECOR.slice(0, memo.wins).join('') + '</span></div>', w: 40, h: 13 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; return d.n > r.ans ? [15, 113] : r.ans - d.n >= 10 ? [47, 113] : [84, 113]; },
          miss: function () { who.shake(); st.burst(12, 32, ['🤔']); X.say(X.solo ? (d.n < r.ans ? 'Hmm, that is too little.' : 'Hmm, that is too much.') : d.n < r.ans ? 'That is too little! ' + (r.paid ? 'Count my change again.' : 'Count every one.') : 'That is too much!' + (r.order.length > 1 || r.paid ? ' Take it one step at a time.' : ' Count again.')); X.later(4600, function () { X.say(X.askFor()); }); },
          win: function () { memo.jar += r.total; who.pop(); st.burst(76, 70, ['🪙', '🪙', '✨']); sound('ding'); X.say('Thank you! $' + r.total + ' goes in the jar.'); }
        };
      }
    });
  });
})();
