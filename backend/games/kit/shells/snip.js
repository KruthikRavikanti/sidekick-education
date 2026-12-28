/* Sidekick game shell: snip. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ snip
     Quilt Shop, a lesson shell for the area of a parallelogram and of a triangle. Cloth is sold by the square and
     every patch lies on squared paper. The child dials how many squares of cloth the patch takes.

     It teaches before it asks. Round 1 opens with a four-picture lesson: a slanted patch with its base and its
     straight-up height, the corner snipped off one end and slid to the other, the rectangle that makes
     (base × height), and a triangle as half of a slanted patch (base × height ÷ 2).
     Then the child does it by hand (`teach: 2`): snip and slide this patch, or give this triangle its twin, and
     count the cloth. Round 2 keeps the scissors as a tool; after that the child has only the patch and its numbers.

       para: [5, 4], lean: 3, side: 5        base 5, height 4, the top leans 3 to the right, the slanted side is 5.
                                              It takes 20 squares.   trap: 25  (base × the slanted side)
       tri: [6, 4], peak: 3, side: 5         base 6, height 4, the peak is 3 along from the left corner.
                                              It takes 12 squares.   trap: 24  (forgot to halve)
       tri: [4, 4], peak: 0                  a right triangle: half a rectangle

     A miss plays out: the patch gets cut up to show what it really takes, and there is a hole or cloth left over.

     Round keys: para [base, height] with lean (1 to 4), or tri [base, height] with peak (0 to base + 3); side
                 (a label for the slanted side); trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no lesson), rounds (3 to 6), cloths (six emoji). */
  var HEX = ['#ffc9de', '#ffe8a1', '#ffc9c9', '#bfe3ff', '#d0bfff', '#c3fae8'];
  var CAPS = ['A slanted patch. Its base is b. Its height h goes straight up.', 'Snip the corner off one end. Slide it to the other end.', 'A rectangle! Same cloth, so the area is base × height.', 'A triangle is half of a slanted patch: base × height ÷ 2.'];
  S.shell.add('snip', function (spec) {
    // a game with slanted patches only does not tell about triangles yet: one new idea at a time
    var caps = (spec.rounds || []).some(function (o) { return (o.alt || [o]).some(function (q) { return q.tri; }); }) ? CAPS : CAPS.slice(0, 3);
    return K.build('snip', spec, {
      picks: ['🌸', '⭐', '🍓', '🐟', '🌙', '🍀'], pickKey: 'cloths', pickLabel: 'Sew with this cloth', lines: ['Pick your cloth!', 'Watch the scissors trick!'], intro: 'Pick a cloth. Watch the trick!', playTaps: caps.length,
      host: '🧶', hostLabel: 'The quilt maker', bg: 'linear-gradient(#fff5f5 0%, #ffe3e3 100%)', emoji: '✂️', done: 'The quilt is finished!', last: 'Last patch. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, p = o.para || o.tri, tri = !o.para;
        if (!Array.isArray(p) || !int(p[0], 1, 10) || !int(p[1], 1, 8)) fail('snip', name + ' needs `para` or `tri`: [base, height]');
        var k = tri ? o.peak : o.lean, ans = tri ? p[0] * p[1] / 2 : p[0] * p[1];
        if (!(tri ? int(k, 0, p[0] + 3) : int(k, 1, 4)) || ans % 1 || ans > 99 || !int(o.trap, 1, 99) || o.trap === ans) fail('snip', name + ' needs `' + (tri ? 'peak' : 'lean') + '`, a whole-number area, and a `trap` that is not the answer');
        return { tri: tri, b: p[0], h: p[1], k: k, side: o.side || 0, ans: ans, trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function () { return 'Turn the patch into a box you can count. How many squares is it?'; },
      ask: function (G) { var r = G.r; return G.teach >= 2 ? (r.tri ? 'Give it a twin. Then: how much is half?' : 'Snip it. Slide it. Then count the cloth!') : 'How many squares for this patch?'; }, action: 'Sew it!',
      win: function (G) { var r = G.r; return r.tri ? 'Yes! ' + r.b + ' × ' + r.h + ' ÷ 2 = ' + r.ans + ' squares.' : 'Yes! ' + r.b + ' × ' + r.h + ' = ' + r.ans + ' squares.'; },
      why: function (G) { var r = G.r; return r.side && (r.trap === r.b * r.side || r.trap === r.b * r.side / 2) ? 'The height goes STRAIGHT up. The slanted side is longer than the height.' : r.tri ? 'A triangle is only HALF of base × height.' : 'Snip and slide: it is a rectangle, base × height.'; },
      how: function (G) { var r = G.r; return r.tri ? ['Tap + twin: the same triangle, turned round.', { at: 1, say: 'Two of them take ' + r.b * r.h + ' squares. We want one.' }, { at: 2, say: 'Tap +10 and +1 to get ' + r.ans + '. Sew it!' }] : ['Tap snip. The scissors cut the slanted corner off.', { at: 1, say: 'Slide it to the other end. Now it is a box!' }, { at: 2, say: 'Tap +10 and +1 until you have ' + r.ans + ' squares.' }]; },
      lesson: function (G) { var r = G.r; return r.tri ? ['Slanted edges cut squares in bits. A twin helps!', { at: 1, say: 'Two triangles make ' + (r.k ? 'a slanted patch' : 'a box') + ': ' + r.b + ' × ' + r.h + ' = ' + r.b * r.h + '.' }, { at: 2, say: 'We sew only one of the two. Half of ' + r.b * r.h + ' is ' + r.ans + '.' }] : ['Slanted edges cut squares in bits. So snip!', { at: 1, say: 'Slide the corner over. Same cloth, but now a box.' }, { at: 2, say: r.b + ' wide, ' + r.h + ' tall (the blue line): ' + r.b + ' × ' + r.h + ' = ' + r.ans + '.' }]; },
      steps: function (G, slip) { var r = G.r; return (!slip && G.teach >= 2 ? (r.tri ? [{ tap: 'twin' }] : [{ tap: 'snip' }, { tap: 'slide' }]) : []).concat(K.dialSteps(slip ? r.trap : r.ans)); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, tools = X.teach >= 1, s = 0, flag = '', col = function () { return HEX[X.memo.kind] || HEX[0]; };
        var view = st.sprite({ html: '', w: 100, h: 62, x: 50, y: 56, z: 3, label: 'The patch' }); view.el.style.pointerEvents = 'none';
        var W = K.watch(X, caps);
        var read = X.g(st.sprite({ html: '', w: 50, h: 9.5, x: 50, y: 94, z: 6, label: 'Your number' })); read.el.style.pointerEvents = 'none';
        var D = K.dial(X, { tapeW: 50, after: function () { flag = ''; } });
        if (tools && r.tri) X.key('twin', '+ twin', 88, 21, true, 'Give the triangle a twin, turned round', function () { s = s ? 0 : 2; sound('ding'); }, 3.9, 94, 10);
        if (tools && !r.tri) { X.key('snip', '✂ snip', 11.5, 20, true, 'Snip the corner off', function () { s = s ? 0 : 1; sound('tick'); }, 3.9, 94, 10); X.key('slide', 'slide →', 88.5, 20, true, 'Slide the corner to the other end', function () { if (!s) { sound('no'); return; } s = 2; sound('ding'); }, 3.7, 94, 10); }
        // draw one patch on squared paper. state: 0 whole, 1 corner snipped, 2 slid into a rectangle (or, for a triangle, twinned)
        var patch = function (b, h, k, tri, state, side, labels, box) {
          var wide = tri ? Math.max(b, k) + (state === 2 ? b : 0) : b + k, u = Math.min(11, box[2] / wide, box[3] / h), x0 = box[0] + (box[2] - wide * u) / 2, yb = box[1] + box[3] - (box[3] - h * u) / 2, i, out = '', P = function (x, y) { return (x0 + x * u).toFixed(2) + ' ' + (yb - y * u).toFixed(2); }, poly = function (pts, fill, dash, sw) { return '<path d="M' + pts.map(function (p) { return P(p[0], p[1]); }).join(' L') + ' Z" fill="' + fill + '" stroke="' + K.LINE + '" stroke-width="' + (sw || 0.6) + '"' + (dash ? ' stroke-dasharray="1.6 1.2"' : '') + '/>'; };
          for (i = 0; i <= wide; i++) out += '<line x1="' + (x0 + i * u) + '" y1="' + yb + '" x2="' + (x0 + i * u) + '" y2="' + (yb - h * u) + '" stroke="rgba(31,45,58,.16)" stroke-width=".25"/>';
          for (i = 0; i <= h; i++) out += '<line x1="' + x0 + '" y1="' + (yb - i * u) + '" x2="' + (x0 + wide * u) + '" y2="' + (yb - i * u) + '" stroke="rgba(31,45,58,.16)" stroke-width=".25"/>';
          if (tri) { out += poly([[0, 0], [b, 0], [k, h]], col()); if (state === 2) out += poly([[b, 0], [b + k, h], [k, h]], 'rgba(255,255,255,.7)', true); }
          else if (state === 0) out += poly([[0, 0], [b, 0], [b + k, h], [k, h]], col());
          else { out += poly([[k, 0], [b, 0], [b + k, h], [k, h]], col()); out += state === 1 ? poly([[-0.25, -0.0], [k - 0.25, 0], [k - 0.25, h]], '#fff3bf', true) : poly([[b, 0], [b + k, 0], [b + k, h]], '#fff3bf', false); }
          var hx = tri ? Math.min(Math.max(k, 0), wide) : k;
          out += '<line x1="' + (x0 + hx * u) + '" y1="' + yb + '" x2="' + (x0 + hx * u) + '" y2="' + (yb - h * u) + '" stroke="#1c7ed6" stroke-width=".7" stroke-dasharray="1.4 1"/>';
          if (labels) {
            out += K.txt(x0 + (tri || state < 2 ? b / 2 : k + b / 2) * u, yb + 4.4, labels[0], 4, '#d6336c') + K.txt(x0 + hx * u + (tri && k >= b ? 1.6 : 1.6), yb - h * u / 2 + 1.2, labels[1], 4, '#1c7ed6', 'start');
            if (side && labels[2] && !(tri && k === 0)) out += K.txt(x0 + (k / 2) * u - 2, yb - h * u / 2 - 0.6, labels[2], 3.8, '#868e96', 'end');
          }
          return out;
        };
        return {
          draw: function () {
            var out = '', f, shown = X.won() || (X.help && X.sk.round.attempts > 0);   // help is also on after the opening example, and that must not show the answer
            if (W.on()) {
              f = W.at();
              if (f < 3) out += patch(5, 3, 2, false, f, 0, ['base b', 'height h'], [8, 6, 84, 42]) + (f === 2 ? K.txt(50, 58, 'area = base × height', 4.6, '#1c7ed6') : '');
              else out += patch(5, 3, 2, true, 2, 0, ['base b', 'h'], [8, 6, 84, 42]) + K.txt(50, 58, 'area = base × height ÷ 2', 4.6, '#1c7ed6');
            } else if (X.started()) {
              var state = shown ? 2 : s, q;
              out += patch(r.b, r.h, r.k, r.tri, state, r.side, [String(r.b), String(r.h), r.side ? String(r.side) : ''], [18, 4, 78, 44]);
              for (q = 0; q < d.n; q++) out += '<rect x="' + (2 + (q % 7) * 2.1) + '" y="' + (3 + Math.floor(q / 7) * 2.1) + '" width="1.8" height="1.8" rx=".3" fill="' + (flag === 'over' && q >= r.ans ? '#e03131' : col()) + '" stroke="' + K.LINE + '" stroke-width=".15"/>';
              if (state === 2) out += K.txt(57, 58.6, r.tri ? 'both together: ' + r.b + ' × ' + r.h + (shown ? ' = ' + r.b * r.h + '. Half is ' + r.ans : '. You need half!') : 'a rectangle: ' + r.b + ' × ' + r.h + (shown ? ' = ' + r.ans : ''), 3.6, '#1c7ed6');
              else if (tools && X.teach >= 2) out += K.txt(57, 58.6, r.tri ? 'Tap + twin!' : s ? 'Now slide it!' : 'Tap snip!', 3.6);
            }
            view.set({ html: out ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.3cqw/1 Fredoka,sans-serif;color:#ffd45c">cloth: ' + (d.n || '?') + ' squares</div>', w: 50, h: 9.5 });
            W.show();
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (X.teach >= 2 && r.tri && s < 2) return [91, 101]; if (X.teach >= 2 && !r.tri && s === 0) return [15, 101]; if (X.teach >= 2 && !r.tri && s === 1) return [92, 101]; return D.point(r.ans); },
          miss: function () { flag = d.n < r.ans ? 'hole' : 'over'; X.say(d.n < r.ans ? 'A hole in the patch! Not enough cloth.' : 'Cloth left over! That was too much.'); X.later(5200, function () { flag = ''; X.say(X.askFor()); }); },
          win: function () { st.burst(55, 50, [X.pick(), '✨']); X.say('Sewn in! ' + r.ans + ' squares exactly.'); }
        };
      }
    });
  });
})();
