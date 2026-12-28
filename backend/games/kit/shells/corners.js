/* Sidekick game shell: corners. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ corners
     Corner Tear, a lesson shell for the angles of a triangle. Tear the three corners off any paper triangle, put
     them point to point, and they make a straight line: 180 degrees. So when two corners are known, the third is
     whatever is left of the straight line.

     It teaches before it asks. Round 1 opens with a four-picture lesson: a triangle with its three corners
     colored, the corners torn off, the corners put together, and the straight line they make.
     Then the child tears the known corners off a new triangle, sees the opening that is left on the straight line,
     and dials how big it is (`teach: 2`). Round 2 keeps the straight line on screen and shows the child's corner
     growing in it; after that there is only the triangle and its numbers until a miss.

       two: [60, 70]            two corners are known. The third is 50.            trap: 130
       right: 30                a right triangle: a square corner and 30. The third is 60.     trap: 150
       iso: 40                  the top is 40 and the two base corners match. Each is 70.      trap: 140
       big: true / small: true  draw the triangle large or small (the sum does not change)

     A miss plays out: the three corners are put on the straight line and leave an opening, or bend past it.

     Round keys: two [left, right], right, or iso; big, small; trap (all multiples of 5); teach, ask, why, win, say,
                 hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no lesson), rounds (3 to 6), papers (six emoji). */
  var HEX = ['#ffc9c9', '#ffd8a8', '#fff3bf', '#d3f9d8', '#d0ebff', '#e5dbff'], TONE = ['#fa5252', '#339af0', '#40c057'];
  var CAPS = ['Any triangle has three corners. Color them.', 'Tear the three corners off.', 'Put them together, point to point.', 'They always make a straight line. That is 180 degrees!'];
  S.shell.add('corners', function (spec) {
    var rad = function (v) { return v * Math.PI / 180; };
    return K.build('corners', spec, {
      picks: ['🟥', '🟧', '🟨', '🟩', '🟦', '🟪'], pickKey: 'papers', pickLabel: 'Use this paper', lines: ['Pick your paper!', 'Watch the corner trick!'], intro: 'Pick a paper. Watch the trick!', playTaps: 4,
      host: '🦉', hostLabel: 'The paper folder', bg: 'linear-gradient(#f1f8ff 0%, #dbeeff 100%)', emoji: '📐', done: 'Every corner is found!', last: 'Last triangle. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var ang = function (v) { return typeof v === 'number' && v % 5 === 0 && v >= 10 && v <= 160; }, L, Rr, T, kind, ans;
        if (Array.isArray(o.two)) { kind = 'two'; L = o.two[0]; Rr = o.two[1]; T = 180 - L - Rr; ans = T; if (!ang(L) || !ang(Rr) || !ang(T)) fail('corners', name + ': `two` needs two corners that leave a third of 10 or more'); }
        else if (o.right != null) { kind = 'right'; L = 90; Rr = o.right; T = 90 - Rr; ans = T; if (!ang(Rr) || !ang(T)) fail('corners', name + ': `right` is the other known corner, 10 to 80'); }
        else { kind = 'iso'; T = o.iso; L = Rr = (180 - T) / 2; ans = L; if (!ang(T) || !ang(L)) fail('corners', name + ' needs `two`, `right` or `iso` (a top corner that leaves two matching corners)'); }
        if (!ang(o.trap) || o.trap === ans) fail('corners', name + ' needs a `trap` (a multiple of 5) that is not the answer');
        return { kind: kind, L: L, R: Rr, T: T, ans: ans, trap: o.trap, size: o.big ? 1.25 : o.small ? 0.62 : 1 };
      },
      data: function () { return { n: 0 }; },
      say: function () { return 'Three corners make a straight line: 180. Find the missing corner.'; },
      ask: function (G) { var r = G.r; return G.teach >= 2 ? 'Tear off the corners you know. What is left?' : r.kind === 'two' ? 'Corners of ' + r.L + '° and ' + r.R + '°. How big is the third?' : r.kind === 'right' ? 'A square corner and ' + r.R + '°. How big is the third?' : 'The top is ' + r.T + '°. The two others match. How big is each?'; }, action: 'Check it!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r, n = r.kind === 'iso' ? 1 : 2; return ['Tap tear. A corner you know jumps to the straight line.', { at: n, say: 'The empty part is ' + (n === 1 ? 'for two matching corners. Dial one.' : 'the missing corner. Dial its size.') }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, used = r.kind === 'iso' ? r.T : r.L + r.R, left = 180 - used;
        if (r.kind === 'iso') return ['All 3 corners make a straight line: 180. The top is ' + r.T + '.', { at: 1, say: '180 − ' + r.T + ' leaves ' + left + ' for the two matching corners.' }, { at: 2, say: 'Share it fairly. Half of ' + left + ' is ' + r.ans + ' each.' }];
        return [r.kind === 'right' ? 'A triangle has 180 in all. The little square is 90.' : 'All 3 corners make a straight line. That is 180.', { at: 2, say: r.L + ' and ' + r.R + ' use up ' + used + ' of the 180.' }, { at: 3, say: '180 − ' + used + ' = ' + left + '. That fills the empty part.' }];
      },
      win: function (G) { var r = G.r; return 'Yes! ' + r.L + ' + ' + r.T + ' + ' + r.R + ' = 180.'; },
      why: function (G) { var r = G.r; return r.kind === 'right' ? 'The square corner is 90 already. The other two share the other 90.' : r.kind === 'iso' ? 'Take the top away from 180. The two matching corners SHARE what is left.' : r.trap === r.L + r.R ? 'That is the two you know, added. The third is what is LEFT to 180.' : 'Big or small, the three corners always make 180.'; },
      steps: function (G, slip) { var r = G.r; return (!slip && G.teach >= 2 ? [{ tap: 'tear', times: r.kind === 'iso' ? 1 : 2 }] : []).concat(K.dialSteps(slip ? r.trap : r.ans, 10, 5)); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, tools = X.teach >= 2, torn = 0, need = r.kind === 'iso' ? 1 : 2, col = function () { return HEX[X.memo.kind] || HEX[0]; };
        var view = st.sprite({ html: '', w: 100, h: 62, x: 50, y: 56, z: 3, label: 'The triangle' }); view.el.style.pointerEvents = 'none';
        var W = K.watch(X, CAPS);
        var read = X.g(st.sprite({ html: '', w: 56, h: 9.5, x: tools ? 40 : 50, y: 94, z: 6, label: 'Your number' })); read.el.style.pointerEvents = 'none';
        var D = K.dial(X, { tapeX: tools ? 40 : 50, big: 10, small: 5, cap: 180 });
        if (tools) X.key('tear', 'tear ✋', 84, 28, true, 'Tear off a corner you know', function () { if (torn >= need) { sound('no'); return; } torn += 1; sound('tick'); }, 4, 94, 10);
        // a wedge of the straight-line fan: from angle a0 to a1 (degrees, 0 is the left end of the line)
        var wedge = function (cx, cy, R, a0, a1, fill, tag, dash) { var p = function (t) { return (cx - R * Math.cos(rad(t))).toFixed(2) + ' ' + (cy - R * Math.sin(rad(t))).toFixed(2); }, m = (a0 + a1) / 2; return '<path d="M' + cx + ' ' + cy + ' L' + p(a0) + ' A' + R + ' ' + R + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p(a1) + ' Z" fill="' + fill + '" stroke="' + K.LINE + '" stroke-width=".45"' + (dash ? ' stroke-dasharray="1.4 1"' : '') + '/>' + (tag ? K.txt(cx - R * 0.62 * Math.cos(rad(m)), cy - R * 0.62 * Math.sin(rad(m)) + 1.2, tag, 3.4) : ''); };
        // the triangle with base corners L and R, in the box; marks: what to write in each corner (left, top, right); gone: corners already torn off
        var tri = function (L, Rr, box, marks, gone, k) {
          var tl = Math.tan(rad(Math.min(L, 89.9))), tr = Math.tan(rad(Rr)), wBase = box[2] * k, hh = wBase * tl * tr / (tl + tr), s;
          if (hh > box[3] * k) { wBase *= box[3] * k / hh; hh = box[3] * k; }
          var x0 = box[0] + (box[2] - wBase) / 2, yb = box[1] + box[3] - (box[3] - hh) / 2, ax = L >= 90 ? x0 : x0 + wBase * tr / (tl + tr), ay = yb - hh, x1 = x0 + wBase, c = 5.2;
          s = '<path d="M' + x0 + ' ' + yb + ' L' + x1 + ' ' + yb + ' L' + ax + ' ' + ay + ' Z" fill="' + col() + '" stroke="' + K.LINE + '" stroke-width=".7"/>';
          var arc = function (px, py, from, to, fill, off) { var p = function (t) { return (px + c * Math.cos(rad(t))).toFixed(2) + ' ' + (py - c * Math.sin(rad(t))).toFixed(2); }; return '<path d="M' + px + ' ' + py + ' L' + p(from) + ' A' + c + ' ' + c + ' 0 0 0 ' + p(to) + ' Z" fill="' + fill + '" stroke="' + K.LINE + '" stroke-width=".4"' + (off ? ' opacity=".18"' : '') + '/>'; };
          var topFrom = 180 + L, topTo = 360 - Rr;
          s += L === 90 && marks[0] === '□' ? '<rect x="' + x0 + '" y="' + (yb - 3.6) + '" width="3.6" height="3.6" fill="' + TONE[0] + '" stroke="' + K.LINE + '" stroke-width=".4"' + (gone[0] ? ' opacity=".18"' : '') + '/>' : arc(x0, yb, 0, L, TONE[0], gone[0]);
          s += arc(x1, yb, 180 - Rr, 180, TONE[1], gone[2]) + arc(ax, ay, topFrom, topTo, TONE[2], gone[1]);
          s += K.txt(x0 + 7.4, yb - 1.6, marks[0] === '□' ? '' : marks[0], 3.7, INK, 'start') + K.txt(x1 - 7.4, yb - 1.6, marks[2], 3.7, INK, 'end') + K.txt(ax + (L >= 90 ? 4 : 0), ay + 10.4, marks[1], 3.7);
          return s;
        };
        return {
          draw: function () {
            var out = '', f, shown = X.help || X.won(), q = function (v) { return v + '°'; };
            if (W.on()) {
              f = W.at();
              out += tri(55, 70, [4, 3, 46, 34], ['', '', ''], f >= 1 ? [1, 1, 1] : [0, 0, 0], 1);
              if (f === 1) out += wedge(72, 16, 9, 0, 55, TONE[0]) + wedge(86, 30, 9, 0, 55, TONE[2]) + wedge(64, 34, 9, 0, 70, TONE[1]);
              if (f >= 2) out += '<line x1="52" y1="34" x2="96" y2="34" stroke="' + K.LINE + '" stroke-width="' + (f === 3 ? 1.2 : 0.5) + '"/>' + wedge(74, 34, 15, 0, 55, TONE[0]) + wedge(74, 34, 15, 55, 110, TONE[2]) + wedge(74, 34, 15, 110, 180, TONE[1]);
              if (f === 3) out += K.txt(74, 42, 'a straight line: 180°', 4.2, '#1c7ed6');
            } else if (X.started()) {
              var marks = r.kind === 'two' ? [q(r.L), shown ? q(r.T) : '?', q(r.R)] : r.kind === 'right' ? ['□', shown ? q(r.T) : '?', q(r.R)] : [shown ? q(r.L) : '?', q(r.T), shown ? q(r.R) : '?'];
              var gone = r.kind === 'iso' ? [0, torn >= 1, 0] : [torn >= 1, 0, torn >= 2];
              out += tri(r.L, r.R, [3, 3, 50, 36], marks, tools ? gone : [0, 0, 0], r.size > 1 ? 1 : r.size);
              if (r.size !== 1) out += K.txt(28, 45, r.size > 1 ? 'a giant triangle' : 'a tiny triangle', 3.2, '#868e96');
              var fan = tools || X.teach >= 1 || shown, cx = 77, cy = 34, Rf = 17;
              if (fan) {
                out += '<line x1="' + (cx - Rf - 2) + '" y1="' + cy + '" x2="' + (cx + Rf + 2) + '" y2="' + cy + '" stroke="' + K.LINE + '" stroke-width="1"/>' + K.txt(cx, cy + 5, 'straight line: 180°', 3.2, '#1c7ed6');
                var a = 0, put = function (deg, tone, tag) { out += wedge(cx, cy, Rf, a, Math.min(a + deg, 180), tone, tag); a += deg; };
                if (r.kind === 'iso') { if (!tools || torn >= 1 || shown) put(r.T, TONE[2], q(r.T)); if (d.n) { put(d.n, TONE[0], q(d.n)); put(d.n, TONE[1], q(d.n)); } }
                else { if (!tools || torn >= 1 || shown) put(r.L, TONE[0], r.kind === 'right' ? '90°' : q(r.L)); if (!tools || torn >= 2 || shown) put(r.R, TONE[1], q(r.R)); if (d.n) put(d.n, TONE[2], q(d.n)); }
                if (a > 180) out += K.txt(cx, cy - Rf - 2, 'past the line!', 3.2, '#e03131'); else if (a < 180 && (d.n || (tools && torn >= need))) out += wedge(cx, cy, Rf, a, 180, 'none', a < 150 ? '?' : '', true);
              }
              if (tools && torn < need) out += K.txt(50, 58.6, torn ? 'Tear the other one too!' : 'Tap tear!', 3.8);
              else if (tools && !shown) out += K.txt(50, 58.6, r.kind === 'iso' ? 'The opening is for TWO matching corners.' : 'How big is the opening that is left?', 3.6, '#1c7ed6');
            }
            view.set({ html: out ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:99px;font:700 4.3cqw/1 Fredoka,sans-serif;color:#ffd45c">' + (r.kind === 'iso' ? 'each one: ' : 'the corner: ') + (d.n ? d.n + '°' : '?') + '</div>', w: 56, h: 9.5 });
            W.show();
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (tools && torn < need) return [88, 101]; return D.point(r.ans); },
          miss: function () { var sum = r.kind === 'iso' ? r.T + 2 * d.n : r.L + r.R + d.n; X.say(sum < 180 ? 'An opening! The corners do not reach the straight line.' : 'Too much! The corners bend past the straight line.'); X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { st.burst(77, 46, ['✨', '📐']); X.say('A perfect straight line: 180!'); }
        };
      }
    });
  });
})();
