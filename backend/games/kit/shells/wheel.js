/* Sidekick game shell: wheel. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ wheel
     Paint Roller Road, a lesson shell for the way round a circle (circumference). A wheel with wet paint on its
     rim rolls along a road: one full turn paints a stripe exactly as long as the way round the wheel. Answers are
     the number in front of π.

     It teaches before it asks. Round 1 opens with a five-picture lesson: the wheel and its diameter d, the wheel
     rolling one turn, the stripe it leaves, the stripe measured in wheels (3 across and a bit: π × d), and a
     worked example (4 across paints π × 4).
     Then the child rolls a wheel by hand, a quarter turn per tap, and fills in the number (`teach: 2`).
     After that the supports fade: round 2 draws the child's stripe next to the real one as the dial turns, later
     rounds show only the wheel and the question until a miss.

       d: 4                       4 across, one turn: the stripe is π × 4.        trap: 8
       r: 5                       the radius is given: π × 10.                     trap: 5
       d: 3, turns: 2             more than one turn: π × 6.                       trap: 3
       stripe: 12, find: 'r'      one turn painted π × 12. What is the radius? 6. (find: 'd' asks for the diameter)

     A miss plays out: the child's stripe is laid next to the real one and is too short or too long.

     Round keys: d or r (with turns 1 to 5), or stripe with find ('r' or 'd') and turns; trap; teach, ask, why, win,
                 say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no lesson), rounds (3 to 6), paints (six emoji). */
  var HEX = ['#fa5252', '#fd7e14', '#fcc419', '#40c057', '#339af0', '#9775fa'];
  var CAPS = ['A wheel! Straight across the middle is d, the diameter.', 'There is wet paint on the rim. Roll it one full turn.', 'The stripe is as long as the way round the wheel.', 'That is 3 wheels and a bit. We call it π (say "pie"). Stripe = π\u00a0×\u00a0d!', 'Try it: a wheel 4 across. One turn paints π × 4. That is a bit more than 12.'];
  S.shell.add('wheel', function (spec) {
    return K.build('wheel', spec, {
      picks: ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'], pickKey: 'paints', pickLabel: 'Use this paint', lines: ['Pick your paint!', 'Watch the wheel roll!'], intro: 'Pick a paint. Watch the wheel!', playTaps: 5,
      host: '👩‍🔧', hostLabel: 'The road painter', bg: 'linear-gradient(#e7f5ff 0%, #d0ebff 100%)', emoji: '🛞', done: 'Every road has its stripe!', last: 'Last road. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, t = o.turns == null ? 1 : o.turns, D, ans;
        if (!int(t, 1, 5)) fail('wheel', name + ': `turns` goes from 1 to 5');
        if (o.stripe != null) { if (!int(o.stripe, 2, 60) || (o.find !== 'r' && o.find !== 'd') || o.stripe % (t * (o.find === 'r' ? 2 : 1))) fail('wheel', name + ' needs `stripe` with `find`: "r" or "d", and a whole-number answer'); D = o.stripe / t; ans = o.find === 'r' ? D / 2 : D; }
        else { if (!(o.d != null ? int(o.d, 1, 18) : int(o.r, 1, 9))) fail('wheel', name + ' needs `d`, `r`, or `stripe` with `find`'); D = o.d != null ? o.d : 2 * o.r; ans = D * t; }
        if (!int(o.trap, 1, 120) || o.trap === ans || ans > 99) fail('wheel', name + ' needs a `trap` that is not the answer');
        return { kind: o.stripe != null ? 'find ' + o.find : t > 1 ? 'turns' : 'one', D: D, turns: t, find: o.stripe != null ? o.find : '', by: o.d != null ? 'd' : 'r', stripe: D * t, ans: ans, trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return G.r.find ? 'The stripe is painted. Work back to the size of the wheel.' : 'How long is the stripe? Fill in the number.'; },
      ask: function (G) {
        var r = G.r, tn = r.turns === 1 ? 'One turn' : r.turns + ' turns';
        if (r.find) return tn + ' painted π × ' + r.stripe + '. What is the ' + (r.find === 'r' ? 'radius' : 'way across') + '?';
        if (G.teach >= 2) return r.turns === 1 ? 'Roll it one full turn. Stripe = π\u00a0× how far across?' : 'Roll it ' + r.turns + ' full turns. Stripe = π\u00a0×\u00a0?'; var size = r.by === 'd' ? r.D + ' across' : 'Radius ' + r.D / 2; return r.turns === 1 && !G.solo ? size + '. One turn paints π\u00a0×\u00a0ACROSS. How far across?' : size + '. ' + tn + '. Stripe = π\u00a0×\u00a0?';
      }, action: 'Paint it!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r, t = 4 * r.turns; if (r.find) return ['The stripe is there. Which wheel painted it?', { at: 1, say: 'Dial the ' + (r.find === 'r' ? 'radius: the middle to the rim.' : 'way across the wheel.') }];
        return ['Tap roll. Watch the wet paint make a stripe.', { at: t, say: r.turns > 1 ? 'Now fill in the number: across, times the turns.' : 'Now fill in the number: how far across the wheel?' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, half = r.D / 2, all = 99;
        if (r.find) {
          var one = r.turns > 1 ? r.turns + ' turns made π × ' + r.stripe + '. One turn makes π × ' + r.D + '.' : 'One turn paints π × across. So across is ' + r.D + '.';
          return r.find === 'r' ? [one, { at: 1, say: 'The radius stops in the middle. It is half of ' + r.D + '.' }, { at: all, say: half + ' and ' + half + ' make ' + r.D + '. The radius is ' + half + '.' }] : [one, { at: all, say: 'One turn is π × the way across. So it is ' + r.D + ' across.' }];
        }
        var size = r.by === 'd' ? (r.turns > 1 ? 'Once round is π × across. ' : '') + 'Across is ' + r.D + '.' : 'Radius ' + half + ' goes half way. Across is ' + half + ' + ' + half + ' = ' + r.D + '.';
        return r.turns > 1 ? [size, { at: 4, say: 'One turn paints π × ' + r.D + '. Keep rolling!' }, { at: 4 * r.turns, say: r.turns + ' turns: ' + r.turns + ' × ' + r.D + ' = ' + r.stripe + '. So π × ' + r.stripe + '.' }]
          : ['Once round is as long as 3 wheels and a bit. That is π.', { at: 4, say: size }, { at: all, say: 'The stripe is ' + r.D + ' + ' + r.D + ' + ' + r.D + ' and a bit: π × ' + r.D + '.' }];
      },
      win: function (G) { var r = G.r; return r.find ? 'Yes! π × ' + r.stripe + (r.turns > 1 ? ' ÷ ' + r.turns + ' turns' : '') + ' means ' + r.D + ' across' + (r.find === 'r' ? ', so the radius is ' + r.D / 2 + '.' : '.') : 'Yes! ' + (r.turns > 1 ? r.turns + ' × π × ' + r.D + ' = π × ' : 'One turn paints π × ') + r.stripe + ', about ' + Math.round(3.14 * r.stripe) + ' long.'; },
      why: function (G) { var r = G.r; return r.find === 'r' ? 'Stripe ÷ π is the way ACROSS. The radius is half of that.' : r.find ? 'One turn paints π × the way across. Share the stripe by the turns.' : r.turns > 1 && r.trap === r.D ? 'Every turn paints π × d again. Count the turns.' : r.by === 'r' ? 'The stripe is π × the way ACROSS. Across is 2 × r.' : 'One turn paints π × d. Just once round.'; },
      steps: function (G, slip) { var r = G.r; return (!slip && G.teach >= 2 && !r.find ? [{ tap: 'roll', times: 4 * r.turns }] : []).concat(K.dialSteps(slip ? r.trap : r.ans)); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, tools = X.teach >= 2 && !r.find, q = 0, col = function () { return HEX[X.memo.kind] || HEX[0]; };
        var view = st.sprite({ html: '', w: 100, h: 62, x: 50, y: 56, z: 3, label: 'The road' }); view.el.style.pointerEvents = 'none';
        var W = K.watch(X, CAPS);
        var read = X.g(st.sprite({ html: '', w: 56, h: 9.5, x: tools ? 40 : 50, y: 94, z: 6, label: 'Your number' })); read.el.style.pointerEvents = 'none';
        var D = K.dial(X, { tapeX: tools ? 40 : 50 });
        if (tools) X.key('roll', 'roll ⟳', 84, 28, true, 'Roll the wheel a quarter turn', function () { if (q >= 4 * r.turns) { sound('no'); return; } q += 1; sound(q % 4 ? 'tick' : 'ding'); }, 4.2, 94, 10);
        // a wheel of screen radius w that has rolled `turn` turns from x0, on a road at height y, with its stripe
        var scene = function (x0, y, w, turn, label, stripeTo) {
          var cx = x0 + turn * 2 * Math.PI * w, a = turn * 2 * Math.PI, s = '<line x1="2" y1="' + y + '" x2="98" y2="' + y + '" stroke="#868e96" stroke-width="1.4"/>', i;
          if (stripeTo > 0) s += '<line x1="' + x0 + '" y1="' + (y + 0.2) + '" x2="' + Math.min(98, x0 + stripeTo) + '" y2="' + (y + 0.2) + '" stroke="' + col() + '" stroke-width="1.8" stroke-linecap="round"/>';
          s += '<circle cx="' + cx + '" cy="' + (y - w - 0.8) + '" r="' + w + '" fill="#f8f9fa" stroke="' + col() + '" stroke-width="1.4"/>';
          for (i = 0; i < 2; i++) s += '<line x1="' + (cx - w * Math.cos(a + i * Math.PI / 2)) + '" y1="' + (y - w - 0.8 - w * Math.sin(a + i * Math.PI / 2)) + '" x2="' + (cx + w * Math.cos(a + i * Math.PI / 2)) + '" y2="' + (y - w - 0.8 + w * Math.sin(a + i * Math.PI / 2)) + '" stroke="' + (i ? '#adb5bd' : '#d6336c') + '" stroke-width="' + (i ? 0.4 : 0.9) + '"/>';
          return s + (label ? K.txt(Math.max(12, Math.min(86, cx)), y - 2 * w - 3, label, 4, '#d6336c') : '');
        };
        var ruler = function (x0, y, w, turns, tag) { var s = '', n = Math.floor(Math.PI * turns), i; for (i = 0; i <= n; i++) s += '<line x1="' + (x0 + i * 2 * w) + '" y1="' + (y - 2) + '" x2="' + (x0 + i * 2 * w) + '" y2="' + (y + 2) + '" stroke="' + K.LINE + '" stroke-width=".5"/>' + (i < n ? '<line x1="' + (x0 + i * 2 * w + 0.6) + '" y1="' + y + '" x2="' + (x0 + (i + 1) * 2 * w - 0.6) + '" y2="' + y + '" stroke="#d6336c" stroke-width=".8"/>' + (tag && w > 4 ? K.txt(x0 + (i + 0.5) * 2 * w, y + 4.8, tag, 3.2, '#d6336c') : '') : ''); return s + K.txt(Math.min(93, x0 + turns * 2 * Math.PI * w + 1), y - 2.6, '+ a bit', 2.8, '#e8590c'); };
        return {
          draw: function () {
            var out = '', w, x0 = 8, f;
            if (W.on()) {
              f = W.at(); w = 8.6;
              out += scene(x0 + w, 32, w, f === 0 ? 0 : f === 1 ? 0.5 : 1, f === 0 ? 'd' : f === 4 ? '4 across' : '', f === 0 ? 0 : (f === 1 ? 0.5 : 1) * 2 * Math.PI * w);
              if (f === 2 || f === 3) out += K.txt(x0 + w + Math.PI * w, 39, 'the stripe = once round the wheel', 3.8);
              if (f === 4) out += ruler(x0 + w, 44, w, 1, '4') + K.txt(50, 58, 'stripe = π × 4, a bit more than 12', 4.4, '#1c7ed6');
              if (f === 3) out += ruler(x0 + w, 47, w, 1, 'd') + K.txt(50, 59, 'stripe = π × d', 4.8, '#1c7ed6');
            } else if (X.started()) {
              w = Math.min(8.6, 90 / (2 + 2 * Math.PI * r.turns)); var live = (X.teach >= 1 || X.help || X.won()) && d.n > 0, shown = X.help || X.won(), full = r.turns * 2 * Math.PI * w, rolled = tools ? q / 4 : (shown || r.find ? r.turns : 0);
              var lab = r.find ? (shown ? (r.find === 'r' ? 'r = ' + r.D / 2 : r.D + ' across') : (r.find === 'r' ? 'r = ?' : '? across')) : r.by === 'd' ? r.D + ' across' : 'r = ' + r.D / 2;
              out += scene(x0 + w, 28, w, rolled, lab, tools ? q / 4 * 2 * Math.PI * w : (shown || r.find ? full : 0));
              if (r.find) out += K.txt(x0 + w + full / 2, 34, 'π × ' + r.stripe, 4, '#1c7ed6');
              if ((tools && q >= 4 * r.turns) || (shown && !r.find)) out += ruler(x0 + w, 38, w, r.turns, w > 5 ? 'across' : '') + K.txt(50, 46.6, r.turns > 1 ? r.turns + ' turns, each one π × across' : 'the stripe is π × across', 3.3, '#1c7ed6');
              else if (tools) out += K.txt(50, 42, q ? 'Keep rolling: ' + q + ' of ' + 4 * r.turns + ' quarter turns' : 'Roll the wheel!', 3.6);
              if (live) { var mine = r.find ? (r.find === 'r' ? 2 * d.n : d.n) * r.turns / r.stripe * full : d.n / r.stripe * full; out += '<line x1="' + (x0 + w) + '" y1="54" x2="' + Math.min(98, x0 + w + mine) + '" y2="54" stroke="' + col() + '" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>' + K.txt(x0 + w, 51.4, r.find ? 'the stripe YOUR wheel paints' : 'your stripe', 2.9, INK, 'start') + (X.teach >= 1 || shown ? '<line x1="' + (x0 + w + full) + '" y1="50" x2="' + (x0 + w + full) + '" y2="58" stroke="' + K.LINE + '" stroke-width=".5" stroke-dasharray="1.2 1"/>' : ''); }
            }
            view.set({ html: out ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.3cqw/1 Fredoka,sans-serif;color:#ffd45c">' + (r.find ? (r.find === 'r' ? 'radius = ' : 'across = ') + (d.n || '?') : 'stripe = π × ' + (d.n || '?') + (d.n ? '  ≈ ' + Math.round(3.14 * d.n) : '')) + '</div>', w: 56, h: 9.5 });
            W.show();
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (tools && q < 4 * r.turns) return [88, 101]; return D.point(r.ans); },
          miss: function () { var short = d.n < r.ans; X.say(r.find ? (short ? 'A wheel that small paints a shorter stripe!' : 'A wheel that big paints a longer stripe!') : short ? 'Too short! The wheel rolled further than that.' : 'Too long! The wheel stopped before that.'); X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { st.burst(60, 50, ['🎨', '✨']); X.say(r.find ? 'That wheel fits the stripe!' : 'The stripe fits: π × ' + r.stripe + '.'); }
        };
      }
    });
  });
})();
