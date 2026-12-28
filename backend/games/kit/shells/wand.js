/* Sidekick game shell: wand. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ wand
     Wand Shop, for adding and subtracting decimals. It is the first day at magic school and there is a supply
     list. The child pays with three kinds of coin: a gold 1, a silver 0.1 and a copper 0.01.

       buy: [1.4, 0.75]            two things on the list: pay the total (2.15)
       buy: [2.35], paid: 5        the shopkeeper is handed 5: count out the change (2.65)
       trap: 0.89                  the amount the known slip pays

     A miss plays out: the shopkeeper counts the coins and the wand fizzles. The game starts with play: pick what
     is inside your wand and wave it three times (`play: false` skips it). Teaching fades: round 1 writes the
     prices under each other with the points lined up and empty places filled with 0, round 2 lines up the points,
     then the prices are just listed.

     Round keys: buy (1 or 2 prices up to 9.99), paid, trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), cores (six emoji).
     Keep every digit of the answer and of the trap at 9 or less: they are paid one coin at a time. */
  var THINGS = ['📖', '🎩', '🧣', '🦉', '🗝', '🔔', '🕰', '🧺'];
  S.shell.add('wand', function (spec) {
    var cents = function (v) { return Math.round(v * 100); }, show = function (c) { return (c / 100).toFixed(2); }, lean = function (v) { return String(v); };
    return K.build('wand', spec, {
      picks: ['⭐', '🌙', '🔥', '💧', '🌿', '❄'], pickKey: 'cores', pickLabel: 'Put this inside your wand', lines: ['Pick what goes inside your wand!', 'Wave the wand! Tap 3 times.'], intro: 'Pick what is in your wand. Wave it!',
      host: '🧔', hostLabel: 'The shopkeeper', bg: 'linear-gradient(#efe4ff 0%, #d6c4f5 100%)', emoji: '✨', done: 'All packed for magic school!', last: 'Last shop. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var b = o.buy, ok = function (v) { return typeof v === 'number' && v > 0 && v < 10 && Math.abs(v * 100 - cents(v)) < 1e-6; };
        if (!Array.isArray(b) || b.length < 1 || b.length > 2 || !b.every(ok)) fail('wand', name + ' needs `buy`: 1 or 2 prices up to 9.99');
        var total = b.reduce(function (a, v) { return a + cents(v); }, 0), ans = o.paid != null ? cents(o.paid) - total : total;
        if ((o.paid != null && cents(o.paid) <= total) || ans <= 0 || ans > 999 || !ok(o.trap) || cents(o.trap) === ans) fail('wand', name + ' needs an answer up to 9.99 and a `trap` that is not the answer');
        return { buy: b, total: total, paid: o.paid == null ? 0 : o.paid, ans: ans, trap: cents(o.trap) };
      },
      data: function () { return { c: 0 }; },
      say: function (G) { return G.r.paid ? 'Tap coins to count out the change. Gold is 1. Silver is 0.1. Copper is 0.01.' : 'Tap coins to pay for it all. Gold is 1. Silver is 0.1. Copper is 0.01.'; },
      ask: function (G) { var r = G.r; return r.paid ? 'It costs ' + lean(r.buy[0]) + '. You gave me ' + r.paid + '. Your change?' : r.buy.length > 1 ? lean(r.buy[0]) + ' and ' + lean(r.buy[1]) + '. Pay for both!' : 'That is ' + lean(r.buy[0]) + ', please!'; }, action: 'Pay!',
      win: function (G) { var r = G.r; return r.paid ? 'Yes! ' + show(r.paid * 100) + ' − ' + show(r.total) + ' = ' + show(r.ans) + '.' : 'Yes! ' + r.buy.map(function (v) { return show(cents(v)); }).join(' + ') + ' = ' + show(r.ans) + '.'; },
      why: function () { return 'Line up the points. Ones go with ones, tenths with tenths, hundredths with hundredths.'; },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.ans, out = [], put = function (id, n) { if (n) out.push({ tap: id, times: n }); }; put('one', Math.floor(v / 100)); put('dime', Math.floor(v / 10) % 10); put('cent', v % 10); return out; },
      check: function (r, d) { return d.c === r.ans; }, trap: function (r, d) { return d.c === r.trap; },
      ready: function (r, d) { return d.c > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hist = [], n = [0, 0, 0], fizz = false;
        var list = X.g(st.sprite({ html: '', w: 56, h: 36, x: 32, y: 46, z: 5, label: 'The supply list' })); list.el.style.pointerEvents = 'none';
        var tray = X.g(st.sprite({ html: '', w: 36, h: 36, x: 79, y: 46, z: 5, label: 'The coins on the counter' })); tray.el.style.pointerEvents = 'none';
        var pay = X.g(st.sprite({ html: '', w: 60, h: 11, x: 50, y: 78, z: 6, label: 'What you have paid' })); pay.el.style.pointerEvents = 'none';
        var wand = X.play({ emoji: X.pick(), size: 13, x: 50, y: 92, keep: true, label: 'Your wand', onTap: function () { st.burst(50, 82, ['✨']); }, after: function (sp) { sp.spin(); } });
        var add = function (i, v) { return function () { if (d.c + v > 999 || n[i] >= 20) { sound('no'); return; } hist.push(i); n[i] += 1; d.c += v; d.moved = true; fizz = false; sound('pop'); tray.pop(); }; };
        X.key('undo', '↩', 9, 14, false, 'Take the last coin back', function () { if (!hist.length) { sound('no'); return; } var i = hist.pop(); n[i] -= 1; d.c -= [100, 10, 1][i]; d.moved = d.c > 0; fizz = false; sound('tick'); }, 5);
        X.key('one', '🟡 1', 31, 24, true, 'A gold coin: one', add(0, 100), 4.8); X.key('dime', '⚪ 0.1', 58, 26, true, 'A silver coin: one tenth', add(1, 10), 4.6); X.key('cent', '🟤 0.01', 86, 26, true, 'A copper coin: one hundredth', add(2, 1), 4.2);
        var stack = function (count, color, size) { var out = '', i; for (i = 0; i < count; i++) out += '<span style="display:inline-block;width:' + size + 'cqw;height:' + size + 'cqw;margin:' + (-size * 0.32) + 'cqw .1cqw 0 0;border-radius:50%;background:' + color + ';border:.35cqw solid ' + INK + '"></span>'; return '<div style="display:flex;flex-wrap:wrap;align-content:flex-start;padding-top:' + size * 0.32 + 'cqw;min-height:' + size + 'cqw">' + out + '</div>'; };
        return {
          picked: function () { wand.set({ emoji: X.pick() }); },
          draw: function () {
            var lined = X.teach >= 1 || X.help, filled = X.teach >= 2 || X.help, rows = r.paid ? [r.paid, r.buy[0]] : r.buy, sign = r.paid ? '−' : '+';
            var cell = function (v) { var s = filled ? show(cents(v)) : lean(v), p = s.split('.'); return lined ? '<span style="display:inline-block;width:6cqw;text-align:right">' + p[0] + '</span>.<span style="display:inline-block;width:8cqw;text-align:left">' + (p[1] || (filled ? '00' : '')) + '</span>' : s; };
            var body = rows.map(function (v, i) { return '<div style="display:flex;align-items:center;gap:1.6cqw"><span style="font-size:6.4cqw;line-height:1">' + (r.paid && i === 0 ? '🪙' : THINGS[(X.index * 2 + i) % THINGS.length]) + '</span><span style="width:4cqw;text-align:center">' + (i && rows.length > 1 ? sign : '') + '</span><span style="font-weight:700;font-size:6cqw">' + cell(v) + '</span></div>'; }).join('');
            list.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:1.4cqw;padding:0 2.4cqw;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;font-family:Fredoka,sans-serif;color:' + INK + '">' + body + (rows.length > 1 ? '<div style="border-top:.6cqw solid ' + INK + ';margin-top:.4cqw"></div>' : '') + '</div>', w: 56, h: 36 });
            tray.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;padding:1cqw 1.4cqw;background:#5b4636;border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw">' + stack(n[0], '#ffd45c', 5.6) + stack(n[1], '#dfe6ee', 4.4) + stack(n[2], '#c98f5a', 3.4) + '</div>', w: 36, h: 36 });
            pay.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 5cqw/1 Fredoka,sans-serif;color:#ffd45c">' + (r.paid ? 'change: ' : 'paid: ') + (d.c ? show(d.c) : '?') + (fizz ? ' 💨' : '') + '</div>', w: 60, h: 11 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.c === r.ans) return null; var left = r.ans - d.c; return left < 0 ? [12, 113] : left >= 100 ? [35, 113] : left >= 10 ? [62, 113] : [90, 113]; },
          miss: function () { fizz = true; wand.shake(); st.burst(50, 84, ['💨']); X.say(X.solo ? (d.c < r.ans ? 'Fzzt! That is too little.' : 'Fzzt! That is too much.') : 'Fzzt! ' + show(d.c) + ' is ' + (d.c < r.ans ? 'too little' : 'too much') + '. Line up the points!'); X.later(4800, function () { fizz = false; X.say(X.askFor()); }); },
          win: function () { wand.spin(); st.burst(50, 80, ['✨', '⭐', '✨']); X.say('Exactly ' + show(r.ans) + '! The wand glows.'); }
        };
      }
    });
  });
})();
