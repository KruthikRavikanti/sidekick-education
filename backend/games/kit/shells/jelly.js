/* Sidekick game shell: jelly. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ jelly
     Jelly Tower, a lesson shell for volume as base × height. A jelly mold has the same shape all the way up, so
     the jelly in it is one layer (as big as the base) times the number of layers. That holds for any base: a
     rectangle, a triangle, an odd shape, or a circle.

     It teaches before it asks. Round 1 opens with a four-picture lesson: the base seen from above, one layer of
     jelly on it, layer on layer all the same, and "volume = base × height, for any base".
     Then the child pours the layers by hand, one tap each, and fills in how many cubes of jelly (`teach: 2`).
     Round 2 lets the jelly rise in the mold as the dial turns; after that the mold stays empty until a miss.

       base: [3, 2], tall: 4          a 3 by 2 base, 4 layers: 24 cubes.                    trap: 9  (added the sides)
       area: 7, tall: 3               an odd base that covers 7 squares: 21.                trap: 10
       tri: [4, 3], tall: 5           a triangle base (half of 4 × 3 = 6): 30.              trap: 60
       cyl: 2, tall: 3                a round mold, radius 2: π × 12 (the dial is the number in front of π).
                                      Add across: true to label it "4 across" instead.      trap: 48

     A miss plays out: the mold is not full and wobbles, or the jelly runs over the top.

     Round keys: tall (1 to 9) with one of base [long, wide], area, tri [base, height] or cyl (radius);
                 across; trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no lesson), rounds (3 to 6), flavors (six emoji). */
  var HEX = ['#ff8787', '#ffe066', '#b197fc', '#ffa94d', '#74c0fc', '#8ce99a'];
  var CAPS = ['A jelly mold. Look at its base from above.', 'One layer of jelly covers the base: 6 cubes.', 'Pour more layers. Every layer is the same as the first.', 'Volume = base × height. It works for ANY base shape!'];
  S.shell.add('jelly', function (spec) {
    return K.build('jelly', spec, {
      picks: ['🍓', '🍋', '🍇', '🍊', '🫐', '🥝'], pickKey: 'flavors', pickLabel: 'Make this flavor', lines: ['Pick your jelly flavor!', 'Watch the jelly trick!'], intro: 'Pick a flavor. Watch the trick!', playTaps: 4,
      host: '🐧', hostLabel: 'The jelly chef', bg: 'linear-gradient(#f3f0ff 0%, #e5dbff 100%)', emoji: '🍮', done: 'A whole tower of jelly!', last: 'Last mold. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, kind = o.base ? 'rect' : o.tri ? 'tri' : o.cyl != null ? 'cyl' : 'area', B, a = o.base || o.tri || [];
        if (!int(o.tall, 1, 9)) fail('jelly', name + ' needs `tall` (1 to 9)');
        if (kind === 'rect') { if (!int(a[0], 1, 7) || !int(a[1], 1, 5)) fail('jelly', name + ': `base` is [long, wide]'); B = a[0] * a[1]; }
        else if (kind === 'tri') { if (!int(a[0], 1, 8) || !int(a[1], 1, 6) || (a[0] * a[1]) % 2) fail('jelly', name + ': `tri` is [base, height] with an even product'); B = a[0] * a[1] / 2; }
        else if (kind === 'cyl') { if (!int(o.cyl, 1, 5)) fail('jelly', name + ': `cyl` is a radius from 1 to 5'); B = o.cyl * o.cyl; }
        else { if (!int(o.area, 2, 20)) fail('jelly', name + ' needs `base`, `tri`, `cyl` or `area`'); B = o.area; }
        if (B * o.tall > 99 || !int(o.trap, 1, 199) || o.trap === B * o.tall) fail('jelly', name + ' needs a volume up to 99 and a `trap` that is not the answer');
        return { kind: kind, a: a, R: o.cyl || 0, across: !!o.across, B: B, tall: o.tall, ans: B * o.tall, trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return 'How much jelly fills the mold? One layer, times how many layers.'; },
      ask: function (G) { var r = G.r; return G.teach >= 2 ? 'Pour the layers. Then: how much jelly?' : r.kind === 'cyl' ? (G.solo ? 'A round mold, ' + r.tall + ' tall. Jelly = π × ?' : 'One layer is π × r × r. It is ' + r.tall + ' tall. Jelly = π × ?') : 'The mold is ' + r.tall + ' tall. How many cubes of jelly?'; }, action: 'Set it!',
      win: function (G) { var r = G.r, a = r.a; return 'Yes! ' + (r.kind === 'rect' ? a[0] + ' × ' + a[1] + ' = ' + r.B + ' in a layer. ' : r.kind === 'tri' ? 'Half of ' + a[0] + ' × ' + a[1] + ' is ' + r.B + ' in a layer. ' : r.kind === 'cyl' ? 'A layer is π × ' + r.R + ' × ' + r.R + '. ' : '') + (r.kind === 'cyl' ? 'π × ' : '') + r.B + ' × ' + r.tall + ' = ' + (r.kind === 'cyl' ? 'π × ' : '') + r.ans + '.'; },
      why: function (G) { var r = G.r, a = r.a; return r.kind === 'rect' && r.trap === a[0] + a[1] + r.tall ? 'Do not add the sides. One layer is ' + a[0] + ' × ' + a[1] + ' cubes, and there are ' + r.tall + ' layers.' : r.kind === 'tri' ? 'The base is a triangle: HALF of ' + a[0] + ' × ' + a[1] + '. Then times the layers.' : r.kind === 'cyl' ? (r.trap === 4 * r.ans ? 'Use the radius, not the whole way across: π × r × r, times the layers.' : 'A layer is the whole round top: π × r × r. Then times the layers.') : 'Every layer has as many cubes as the base. Multiply by the layers.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { return ['Tap pour. Each pour fills one whole layer.', { at: G.r.tall, say: 'The mold is full. ' + (G.r.kind === 'cyl' ? 'Now set the number that goes after π.' : 'Now set the sign to all the cubes.') }]; },
      lesson: function (G) {
        var r = G.r, a = r.a, B = r.B, cyl = r.kind === 'cyl', by = [], i; for (i = 1; i <= r.tall; i++) by.push(i * B);
        return [cyl ? (r.across ? 'It is ' + 2 * r.R + ' across. Half of that is the radius: ' + r.R + '.' : 'From the middle to the edge is ' + r.R + '. That is the radius.') : r.kind === 'tri' ? a[0] + ' × ' + a[1] + ' is ' + 2 * B + '. The triangle is only half: ' + B + '.' : r.kind === 'rect' ? 'The base is ' + a[0] + ' × ' + a[1] + '. So one layer is ' + B + ' cubes.' : 'The base has ' + B + ' squares. So one layer is ' + B + ' cubes.',
          { at: 1, say: cyl ? 'One layer is π × ' + r.R + ' × ' + r.R + ', so π × ' + B + '.' : 'Every layer is the same: ' + B + ' more each time.' },
          { at: r.tall, say: r.tall + ' layers of ' + (cyl ? 'π × ' : '') + B + ': ' + (by.length < 5 ? by.join(', ') + '.' : r.tall + ' × ' + B + ' = ' + r.ans + '.') + (cyl ? ' So π × ' + r.ans + '.' : '') }];
      },
      steps: function (G, slip) { var r = G.r; return (!slip && G.teach >= 2 ? [{ tap: 'pour', times: r.tall }] : []).concat(K.dialSteps(slip ? r.trap : r.ans)); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, tools = X.teach >= 2, poured = 0, col = function () { return HEX[X.memo.kind] || HEX[0]; };
        var view = st.sprite({ html: '', w: 100, h: 62, x: 50, y: 56, z: 3, label: 'The mold' }); view.el.style.pointerEvents = 'none';
        var W = K.watch(X, CAPS);
        var read = X.g(st.sprite({ html: '', w: 56, h: 9.5, x: tools ? 40 : 50, y: 94, z: 6, label: 'Your number' })); read.el.style.pointerEvents = 'none';
        var D = K.dial(X, { tapeX: tools ? 40 : 50, cap: 199 });
        if (tools) X.key('pour', 'pour 🫗', 84, 28, true, 'Pour one more layer', function () { if (poured >= r.tall) { sound('no'); return; } poured += 1; sound(poured === r.tall ? 'ding' : 'pop'); }, 4, 94, 10);
        // the base seen from above, inside the box [x, y, w, h]
        var top = function (kind, a, R, B, box, label) {
          var s = '', i, j, u, x0, y0;
          if (kind === 'rect' || kind === 'tri') { u = Math.min(11, box[2] / a[0], box[3] / a[1]); x0 = box[0] + (box[2] - a[0] * u) / 2; y0 = box[1] + (box[3] - a[1] * u) / 2;
            if (kind === 'rect') { for (i = 0; i < a[0]; i++) for (j = 0; j < a[1]; j++) s += '<rect x="' + (x0 + i * u) + '" y="' + (y0 + j * u) + '" width="' + u + '" height="' + u + '" fill="' + col() + '" stroke="' + K.LINE + '" stroke-width=".35"/>'; }
            else { for (i = 0; i <= a[0]; i++) s += '<line x1="' + (x0 + i * u) + '" y1="' + y0 + '" x2="' + (x0 + i * u) + '" y2="' + (y0 + a[1] * u) + '" stroke="rgba(31,45,58,.18)" stroke-width=".25"/>'; for (j = 0; j <= a[1]; j++) s += '<line x1="' + x0 + '" y1="' + (y0 + j * u) + '" x2="' + (x0 + a[0] * u) + '" y2="' + (y0 + j * u) + '" stroke="rgba(31,45,58,.18)" stroke-width=".25"/>'; s += '<path d="M' + x0 + ' ' + (y0 + a[1] * u) + ' h' + a[0] * u + ' L' + x0 + ' ' + y0 + ' z" fill="' + col() + '" stroke="' + K.LINE + '" stroke-width=".5"/>'; }
            if (label) s += K.txt(x0 + a[0] * u / 2, y0 + a[1] * u + 4.2, a[0], 3.8, '#d6336c') + K.txt(x0 - 1.4, y0 + a[1] * u / 2 + 1.2, a[1], 3.8, '#d6336c', 'end'); }
          else if (kind === 'cyl') { u = Math.min(box[2], box[3]) / 2 - 1; x0 = box[0] + box[2] / 2; y0 = box[1] + box[3] / 2; s += '<circle cx="' + x0 + '" cy="' + y0 + '" r="' + u + '" fill="' + col() + '" stroke="' + K.LINE + '" stroke-width=".5"/>' + (r.across ? '<line x1="' + (x0 - u) + '" y1="' + y0 + '" x2="' + (x0 + u) + '" y2="' + y0 + '" stroke="#d6336c" stroke-width=".8"/>' + K.txt(x0, y0 - 1.6, 2 * R + ' across', 3.8, '#d6336c') : '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (x0 + u) + '" y2="' + y0 + '" stroke="#d6336c" stroke-width=".8"/>' + K.txt(x0 + u / 2, y0 - 1.6, 'r = ' + R, 3.8, '#d6336c')); }
          else { var cols = B <= 6 ? 3 : B <= 12 ? 4 : 5, rows = Math.ceil(B / cols); u = Math.min(7, box[2] / cols, box[3] / rows); x0 = box[0] + (box[2] - cols * u) / 2; y0 = box[1] + (box[3] - rows * u) / 2; for (i = 0; i < B; i++) { var cc = i % cols, rr = Math.floor(i / cols); s += '<rect x="' + (x0 + (rr % 2 ? cols - 1 - cc : cc) * u) + '" y="' + (y0 + rr * u) + '" width="' + u + '" height="' + u + '" fill="' + col() + '" stroke="' + K.LINE + '" stroke-width=".35"/>'; } }
          return s;
        };
        // the mold from the side: `tall` layers, filled up to `fill` layers (it may be a fraction, or more than the mold holds)
        var side = function (x, y, w, tall, fill, tags) {
          var u = Math.min(7.5, 40 / tall), yb = y + 44, s = '', i, f = Math.min(fill, tall);
          if (fill > tall) s += '<path d="M' + (x - 3) + ' ' + (yb - tall * u) + ' q' + (w / 2 + 3) + ' ' + (-5) + ' ' + (w + 6) + ' 0 v5 q-2 3 -4 0 v-3 h' + (-(w - 2)) + ' v6 q-2 3 -4 0 z" fill="' + col() + '" stroke="' + K.LINE + '" stroke-width=".4"/>';
          if (f > 0) s += '<rect x="' + x + '" y="' + (yb - f * u) + '" width="' + w + '" height="' + f * u + '" fill="' + col() + '"/>';
          for (i = 1; i < tall; i++) s += '<line x1="' + x + '" y1="' + (yb - i * u) + '" x2="' + (x + w) + '" y2="' + (yb - i * u) + '" stroke="rgba(31,45,58,.3)" stroke-width=".3" stroke-dasharray="1.2 1"/>';
          s += '<path d="M' + x + ' ' + (yb - tall * u - 1) + ' V' + yb + ' H' + (x + w) + ' V' + (yb - tall * u - 1) + '" fill="none" stroke="' + K.LINE + '" stroke-width=".8"/>';
          if (tags) for (i = 0; i < Math.floor(f + 0.001); i++) s += K.txt(x + w / 2, yb - (i + 0.5) * u + 1.3, tags, Math.min(3.8, u * 0.62));
          return s + K.txt(x + w + 2, yb - tall * u / 2 + 1.2, tall + ' tall', 3.8, '#1c7ed6', 'start');
        };
        return {
          draw: function () {   // the sum is written out only after a real try: the opening example also turns X.help on, and then round 1 gave its answer away
            var out = '', f, tried = X.sk.round && X.sk.round.attempts > 0, shown = (X.help && tried) || X.won(), pre = r.kind === 'cyl' ? 'π × ' : '';
            if (W.on()) {
              f = W.at();
              out += K.txt(24, 6, 'from above', 3.4) + top('rect', [3, 2], 0, 6, [8, 10, 32, 30], false) + (f >= 1 ? K.txt(24, 46, 'base = 6', 4.2, '#d6336c') : '');
              out += K.txt(66, 6, 'from the side', 3.4) + side(52, 6, 28, 4, f === 0 ? 0 : f === 1 ? 1 : 4, f >= 1 ? '6' : '');
              if (f === 3) out += K.txt(50, 59, 'volume = base × height = 6 × 4 = 24', 4.2, '#1c7ed6');
            } else if (X.started()) {
              var live = (X.teach >= 1 || X.help || X.won()) && d.n > 0, fill = tools && !shown ? poured : shown ? d.n / r.B : live ? d.n / r.B : 0, aid = X.teach >= 1 || shown;
              out += K.txt(24, 5.4, 'the base, from above', 3.3) + top(r.kind, r.a, r.R, r.B, [6, 9, 36, 30], true);
              out += K.txt(24, 47.6, r.kind === 'area' ? 'base = ' + r.B + ' squares' : aid ? (shown || X.teach >= 2 ? 'one layer = ' + pre + r.B : 'one layer = ?') : '', 3.8, '#d6336c');
              out += side(54, 4, 26, r.tall, fill, (tools || shown) ? pre + r.B : '');
              if (tools && !shown) out += K.txt(50, 59.6, poured ? poured + (poured === 1 ? ' layer: ' : ' layers: ') + pre + poured * r.B + (poured < r.tall ? '. Keep pouring!' : '. Full!') : 'Tap pour!', 3.8, '#1c7ed6');
              else if (shown) out += K.txt(50, 59.6, pre + r.B + ' × ' + r.tall + ' = ' + pre + r.ans, 4.2, '#1c7ed6');
            }
            view.set({ html: out ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.3cqw/1 Fredoka,sans-serif;color:#ffd45c">jelly = ' + pre + (d.n || '?') + (r.kind === 'cyl' ? '' : ' cubes') + '</div>', w: 56, h: 9.5 });
            W.show();
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (tools && poured < r.tall) return [88, 101]; return D.point(r.ans); },
          miss: function () { X.say(d.n < r.ans ? 'Wobble! The mold is not full.' : 'Splat! Jelly runs over the top.'); X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { st.burst(66, 50, [X.pick(), '✨']); X.say('Set and wobbly! The mold is full.'); }
        };
      }
    });
  });
})();
