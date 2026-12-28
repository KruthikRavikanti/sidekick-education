/* Sidekick game shell: giftwrap. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ giftwrap
     Gift Wrap, for surface area. A box has to be wrapped and paper is sold by the square. The child dials how many
     squares to buy: enough for all six faces and none left over.

       box: [4, 3, 2]        long, wide, tall. The paper needed is 2 × (12 + 8 + 6) = 52.
       trap: 24              the number the known slip buys (here: how much fits inside)

     A miss plays out: a bare patch shows, or paper is left over. The game starts with play: pick the paper and
     tap the box three times to unfold it (`play: false` skips it). Teaching fades: round 1 lays the box out flat
     and writes each face's size and area on it, round 2 lays it flat with the sizes only, then the box stays
     folded and the child has to remember the faces that cannot be seen.

     Round keys: box [long, wide, tall] (1 to 6 each, needing up to 99 squares), trap; teach, ask, why, win, say,
                 hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), papers (six emoji). */
  var PAIR = ['#ffc9de', '#bfe3ff', '#d8f5a2'];
  S.shell.add('giftwrap', function (spec) {
    return K.build('giftwrap', spec, {
      picks: ['🎀', '⭐', '🌸', '🐞', '🍭', '🌈'], pickKey: 'papers', pickLabel: 'Use this wrapping paper', lines: ['Pick your wrapping paper!', 'Unfold the box! Tap 3 times.'], intro: 'Pick the paper. Unfold the box!',
      host: '🧝', hostLabel: 'The gift-wrap elf', bg: 'linear-gradient(#fff0f6 0%, #ffe3ec 100%)', emoji: '🎁', done: 'Every gift is wrapped!', last: 'Last gift. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var b = o.box, int = function (v, a, c) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= c; };
        if (!Array.isArray(b) || b.length !== 3 || !b.every(function (v) { return int(v, 1, 6); })) fail('giftwrap', name + ' needs `box`: [long, wide, tall], 1 to 6 each');
        var l = b[0], w = b[1], h = b[2], sa = 2 * (l * w + l * h + w * h);
        if (sa > 99 || !int(o.trap, 1, 99) || o.trap === sa) fail('giftwrap', name + ' needs a box that takes up to 99 squares, and a `trap` that is not the answer');
        return { l: l, w: w, h: h, ans: sa, trap: o.trap, vol: l * w * h };
      },
      data: function () { return { n: 0 }; },
      say: function () { return 'The box is opened out flat. Count the squares on every side. Buy that many paper squares.'; },
      ask: function (G) { var r = G.r; return 'The box is ' + r.l + ' long, ' + r.w + ' wide, ' + r.h + ' tall. How many squares?'; }, action: 'Wrap it!',
      // the example that opens the game: what to do, and what the parts are
      how: function () { return ['This is the box, opened out flat. It has 6 faces.', { at: 1, say: 'Buy one paper square for every square you see.' }]; },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, a = r.l * r.w, b = r.l * r.h, c = r.w * r.h, half = r.ans / 2, all = 99;
        if (r.trap === half) return ['You can see 3 faces: ' + a + ', ' + b + ' and ' + c + '. That is ' + half + '.', { at: 1, say: 'Each one has a twin hiding on the other side.' }, { at: all, say: 'Twice ' + half + ' is ' + r.ans + '. Now nothing is bare!' }];
        return ['Paper covers the outside. That is 6 faces.', { at: 1, say: a === b && b === c ? 'All 6 are the same: ' + a + ' squares each.' : 'Same color, same size: ' + a + ' + ' + a + ', ' + b + ' + ' + b + ', ' + c + ' + ' + c + '.' }, { at: all, say: a === b && b === c ? '6 × ' + a + ' = ' + r.ans + ' squares.' : 2 * a + ' + ' + 2 * b + ' + ' + 2 * c + ' = ' + r.ans + ' squares.' }];
      },
      win: function (G) { var r = G.r; return 'Yes! 2 × (' + r.l * r.w + ' + ' + r.l * r.h + ' + ' + r.w * r.h + ') = ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.trap === r.vol ? 'That is how much fits INSIDE the box. Paper covers the outside: add up the 6 faces.' : 'A box has 6 faces. The back, the bottom and the far side need paper too.'; },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.ans, out = []; if (v >= 10) out.push({ tap: 'ten', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'one', times: v % 10 }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hist = [], flag = '', l = r.l, w = r.w, h = r.h;
        var view = X.g(st.sprite({ html: '', w: 100, h: 62, x: 50, y: 57, z: 3, label: 'The box' })); view.el.style.pointerEvents = 'none';
        var read = X.g(st.sprite({ html: '', w: 56, h: 10, x: 50, y: 95, z: 6, label: 'The squares you are buying' })); read.el.style.pointerEvents = 'none';
        X.play({ emoji: '🎁', size: 16, x: 50, y: 60, label: 'The box', onTap: function (n, sp) { sp.spin(); st.burst(50, 50, ['📄']); } });
        var bump = function (dv) { return function () { if (d.n + dv > 99) { sound('no'); read.shake(); return; } hist.push(d.n); d.n += dv; d.moved = true; flag = ''; sound('pop'); read.pop(); }; };
        X.key('undo', '↩', 12, 16, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } d.n = hist.pop(); d.moved = d.n > 0; flag = ''; sound('tick'); }, 5, 108); X.key('ten', '+10', 44, 34, true, 'Ten more squares', bump(10), 5, 108); X.key('one', '+1', 81, 30, true, 'One more square', bump(1), 5, 108); K.padNote(X, 108, 10, 1); K.tape(X, 95, { w: 56, set: function () { hist.push(d.n); flag = ''; } });
        var face = function (x, y, a, b, u, c, tag, bare) {
          var s = '<rect x="' + x + '" y="' + y + '" width="' + a * u + '" height="' + b * u + '" fill="' + (bare ? '#ffffff' : c) + '" stroke="' + K.LINE + '" stroke-width=".5"' + (bare ? ' stroke-dasharray="1.4 1"' : '') + '/>', i;
          for (i = 1; i < a; i++) s += '<line x1="' + (x + i * u) + '" y1="' + y + '" x2="' + (x + i * u) + '" y2="' + (y + b * u) + '" stroke="rgba(31,45,58,.25)" stroke-width=".25"/>';
          for (i = 1; i < b; i++) s += '<line x1="' + x + '" y1="' + (y + i * u) + '" x2="' + (x + a * u) + '" y2="' + (y + i * u) + '" stroke="rgba(31,45,58,.25)" stroke-width=".25"/>';
          if (tag) s += K.txt(x + a * u / 2, y + b * u / 2 + 1.2, tag, Math.min(4.2, a * u / (String(tag).length * 0.6), b * u * 0.8));
          return s;
        };
        return {
          draw: function () {
            var out = '', flat = X.teach >= 1 || X.help || X.won(), nums = X.teach >= 2 || X.help || X.won(), u, x0, y0, tag = function (a, b) { return nums ? a + '×' + b + '=' + a * b : a + '×' + b; }, bare = flag === 'bare';
            if (flat) {
              u = Math.min(92 / (2 * h + 2 * l), 56 / (2 * h + w), 10); x0 = 50 - (2 * h + 2 * l) * u / 2; y0 = 31 - (2 * h + w) * u / 2;
              out += face(x0 + h * u, y0, l, h, u, PAIR[2], tag(l, h)) + face(x0, y0 + h * u, h, w, u, PAIR[1], tag(h, w)) + face(x0 + h * u, y0 + h * u, l, w, u, PAIR[0], tag(l, w)) + face(x0 + (h + l) * u, y0 + h * u, h, w, u, PAIR[1], tag(h, w), bare) + face(x0 + (2 * h + l) * u, y0 + h * u, l, w, u, PAIR[0], tag(l, w), bare) + face(x0 + h * u, y0 + (h + w) * u, l, h, u, PAIR[2], tag(l, h), bare);
            } else {
              u = Math.min(60 / (l + w * 0.5), 44 / (h + w * 0.5), 11); var k = u * 0.5; x0 = 50 - (l * u + w * k) / 2; y0 = 31 - (h * u + w * k) / 2 + w * k;
              out += face(x0, y0, l, h, u, PAIR[2], '') + '<path d="M' + x0 + ' ' + y0 + ' l' + w * k + ' ' + (-w * k) + ' h' + l * u + ' l' + (-w * k) + ' ' + w * k + ' z" fill="' + PAIR[0] + '" stroke="' + K.LINE + '" stroke-width=".5"/><path d="M' + (x0 + l * u) + ' ' + y0 + ' l' + w * k + ' ' + (-w * k) + ' v' + h * u + ' l' + (-w * k) + ' ' + w * k + ' z" fill="' + PAIR[1] + '" stroke="' + K.LINE + '" stroke-width=".5"/>';
              out += K.txt(x0 + l * u / 2, y0 + h * u + 4.4, l + ' long', 3.6) + K.txt(x0 - 1.6, y0 + h * u / 2 + 1, h + ' tall', 3.6, INK, 'end') + K.txt(x0 + l * u + w * k / 2 + 2.4, y0 + h * u - w * k / 2 + 3.6, w + ' wide', 3.6, INK, 'start') + K.txt(x0 + l * u / 2 + w * k / 2, y0 - w * k / 2 + 1.4, X.pick(), 5);
            }
            for (var q = 0; q < d.n; q++) out += '<rect x="' + (2 + (q % 10) * 1.9) + '" y="' + (2 + Math.floor(q / 10) * 1.9) + '" width="1.6" height="1.6" rx=".3" fill="' + (flag === 'over' && q >= r.ans ? '#e03131' : '#ff8fab') + '" stroke="' + K.LINE + '" stroke-width=".15"/>';
            if (flag === 'over') out += K.txt(86, 8, '📄📄', 5) + K.txt(86, 13, 'left over', 3, '#e03131');
            view.set({ html: X.started() ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.5cqw/1 Fredoka,sans-serif;color:#ffd45c">paper squares: ' + (d.n || '?') + '</div>', w: 56, h: 10 });
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; return d.n > r.ans ? [15, 115] : r.ans - d.n >= 10 ? [48, 115] : [85, 115]; },
          miss: function () { flag = d.n < r.ans ? 'bare' : 'over'; X.say(d.n < r.ans ? (X.solo ? 'Oh no, a bare patch!' : 'Oh no, a bare patch! Count all 6 faces.') : (X.solo ? 'Paper left over!' : 'Paper left over! Only the 6 faces need paper.')); X.later(5200, function () { flag = ''; X.say(X.askFor()); }); },
          win: function () { st.burst(50, 50, ['🎀', X.pick(), '✨']); X.say('Wrapped! All 6 faces take ' + r.ans + ' squares.'); }
        };
      }
    });
  });
})();
