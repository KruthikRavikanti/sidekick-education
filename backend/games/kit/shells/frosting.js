/* Sidekick game shell: frosting. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ frosting
     Frosting Factory, a lesson shell for the area of a circle (and, for mixed games, the way round its edge).
     The answer is always the number in front of π: frosting on a cookie of radius 4 is π × 16.

     The child is never asked for "π × ?" cold. The question is "how big is ONE radius square?" (or "how far across?")
     and the screen finishes the sentence: "so the top = π × 16, about 50". Only the last round asks it the short way.

     It teaches before it asks. Round 1 opens with a five-picture lesson the child steps through:
       1  a cookie and its radius r             2  the "radius square", r by r
       3  the cookie cut into wedges and lined up into an almost-rectangle, r tall
       4  that rectangle is a bit more than 3 radius squares wide: π × r × r
       5  a worked example: radius 3, one radius square is 3 × 3 = 9 little squares, so the top is π × 9
     Then the child does it by hand: cut this cookie, line the wedges up, and fill in the number (`teach: 2`).
     After that the supports fade: round 2 still draws the radius square and the frosting as the dial turns, later
     rounds show only the cookie and its size until a miss.

       r: 4                     the radius is given. Frosting = π × 16.            trap: 8
       d: 10                    the whole way across is given (it must be even). Frosting = π × 25.   trap: 100
       r: 3, edge: true         sprinkles round the edge instead: π × 6.           trap: 9
       lesson: 'edge'           (game key) the opening lesson is about the edge: unrolled, it is π × the way across

     A miss plays out: too little frosting leaves a bare ring, too much runs over the side; sprinkles stop short or
     are left over.

     Round keys: r (1 to 9) or d (2 to 18, even), edge, trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no lesson), lesson ('edge'),
                 rounds (3 to 6), flavors (six emoji). */
  var HEX = ['#ff8fab', '#ffe066', '#748ffc', '#a47148', '#ffa94d', '#8ce99a'];
  var AREA = ['A cookie! From the middle to the edge is r, the radius.', 'This square is r by r. Call it a radius square.', 'Cut the cookie into wedges and line them up. Almost a rectangle!', 'A bit more than 3 radius squares! "A bit more than 3" has a name: π (say "pie").', 'Try it: radius 3. One radius square is 3 × 3 = 9 little squares. So the top is π × 9.'];
  var EDGE = ['A cookie! Straight across the middle is the diameter.', 'Peel the edge off and pull it straight.', 'Lay the cookie along it. It fits 3 times, and a bit.', '3 and a bit is called π (say "pie"). The edge is π × across, and across is 2 × r.', 'Try it: radius 3. Across is 2 × 3 = 6. So the edge is π × 6.'];
  S.shell.add('frosting', function (spec) {
    var caps = spec.lesson === 'edge' ? EDGE : AREA;
    return K.build('frosting', spec, {
      picks: ['🍓', '🍋', '🫐', '🍫', '🍊', '🥝'], pickKey: 'flavors', pickLabel: 'Use this frosting', lines: ['Pick your frosting!', 'Watch the cookie trick!'], intro: 'Pick a frosting. Watch the trick!', playTaps: 5,
      host: '👩‍🍳', hostLabel: 'The baker', bg: 'linear-gradient(#fff4e0 0%, #ffe2bd 100%)', emoji: '🍪', done: 'Every cookie is ready!', last: 'Last cookie. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, byR = o.r != null;
        if (!(byR ? int(o.r, 1, 9) : int(o.d, 2, 18) && o.d % 2 === 0)) fail('frosting', name + ' needs `r` (1 to 9) or an even `d` (2 to 18)');
        var R = byR ? o.r : o.d / 2, ans = o.edge ? 2 * R : R * R;
        if (!int(o.trap, 1, 199) || o.trap === ans) fail('frosting', name + ' needs a `trap` that is not the answer');
        return { R: R, by: byR ? 'r' : 'd', edge: !!o.edge, ans: ans, trap: o.trap };
      },
      data: function () { return { n: 0 }; },
      say: function (G) { return G.r.edge ? 'The edge is π times the way across. Find the way across.' : 'The top is π radius squares. Find how many little squares are in ONE radius square.'; },
      ask: function (G) { var r = G.r, size = r.by === 'r' ? 'Radius ' + r.R : r.R * 2 + ' across'; if (G.teach >= 2 && !r.edge) return 'Cut it. Line it up. How big is ONE radius square?'; if (G.solo) return size + '. ' + (r.edge ? 'Sprinkles round the edge' : 'Frosting on top') + ' = π × ?'; return r.edge ? size + '. The edge is π × ACROSS. How far across?' : size + '. The top is π radius squares. How big is ONE?'; },
      action: function (G) { return G.r.edge ? 'Sprinkle it!' : 'Frost it!'; },
      win: function (G) { var r = G.r; return r.edge ? 'Yes! Across is 2 × ' + r.R + ' = ' + 2 * r.R + '. The edge is π × ' + 2 * r.R + ', about ' + Math.round(6.28 * r.R) + '.' : 'Yes! One radius square is ' + r.R + ' × ' + r.R + ' = ' + r.R * r.R + '. The top is π × ' + r.R * r.R + ', about ' + Math.round(3.14 * r.R * r.R) + '.'; },
      why: function (G) { var r = G.r; return r.edge ? (r.trap === r.R * r.R ? 'That is the frosting on top. The edge is π × the way across: 2 × r.' : 'The edge is π × the way ACROSS. Across is 2 × r.') : r.trap === 2 * r.R ? 'That is the way round the edge. The top is π × r × r.' : r.trap === 4 * r.R * r.R ? 'That used the whole way across. The radius is half of it.' : 'The top is π radius squares: π × r × r.'; },
      steps: function (G, slip) { var r = G.r; return (!slip && G.teach >= 2 && !r.edge ? [{ tap: 'cut' }, { tap: 'line' }] : []).concat(K.dialSteps(slip ? r.trap : r.ans)); },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, R = r.R, tools = X.teach >= 2 && !r.edge, cut = false, lined = false, col = function () { return HEX[X.memo.kind] || HEX[0]; };
        var view = st.sprite({ html: '', w: 100, h: 62, x: 50, y: 56, z: 3, label: 'The cookie' }); view.el.style.pointerEvents = 'none';
        var W = K.watch(X, caps);
        var read = X.g(st.sprite({ html: '', w: 56, h: 12, x: 50, y: 94, z: 6, label: 'Your number' })); read.el.style.pointerEvents = 'none';
        var D = K.dial(X, { cap: 199 });
        if (tools) { X.key('cut', '✂ cut', 11.5, 19, true, 'Cut the cookie into wedges', function () { cut = true; sound('tick'); }, 3.9, 94, 10); X.key('line', 'line up', 88.5, 19, true, 'Line the wedges up', function () { if (!cut) { sound('no'); return; } lined = true; sound('ding'); }, 3.7, 94, 10); }
        var cookie = function (cx, cy, P, wedges) { var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + P + '" fill="#f2c078" stroke="' + INK + '" stroke-width=".6"/>', i; if (wedges) for (i = 0; i < 12; i++) s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + P * Math.cos(i * Math.PI / 6)) + '" y2="' + (cy + P * Math.sin(i * Math.PI / 6)) + '" stroke="' + INK + '" stroke-width=".35"/>'; return s; };
        var row = function (x, y, P, c) { var w = Math.PI * P / 6.5, s = '', i; for (i = 0; i < 12; i++) { var up = i % 2 === 0, x0 = x + Math.floor(i / 2) * w + (up ? 0 : w / 2); s += '<path d="M' + x0 + ' ' + (up ? y + P : y) + ' h' + w + ' L' + (x0 + w / 2) + ' ' + (up ? y : y + P) + ' z" fill="' + (up ? '#f2c078' : c) + '" stroke="' + INK + '" stroke-width=".3"/>'; } return s; };
        var three = function (x, y, P, tag) { var s = '', i; for (i = 0; i < 3; i++) s += '<rect x="' + (x + i * P) + '" y="' + y + '" width="' + P + '" height="' + P + '" fill="rgba(28,126,214,.10)" stroke="#1c7ed6" stroke-width=".6" stroke-dasharray="1.6 1"/>' + K.txt(x + i * P + P / 2, y + P / 2 + 1.4, i + 1, 4.2, '#1c7ed6'); return s + '<rect x="' + (x + 3 * P) + '" y="' + y + '" width="' + 0.14 * P + '" height="' + P + '" fill="rgba(232,89,12,.3)" stroke="#e8590c" stroke-width=".4"/>' + (tag ? K.txt(x + 3.07 * P, y - 1.4, '+ a bit', 2.9, '#e8590c') : ''); };
        var across = function (x, y, L, tag) { var s = '<line x1="' + x + '" y1="' + y + '" x2="' + (x + Math.PI * L) + '" y2="' + y + '" stroke="' + col() + '" stroke-width="2" stroke-linecap="round"/>', i; for (i = 0; i <= 3; i++) s += '<line x1="' + (x + i * L) + '" y1="' + (y - 2.4) + '" x2="' + (x + i * L) + '" y2="' + (y + 2.4) + '" stroke="' + INK + '" stroke-width=".5"/>' + (i < 3 ? K.txt(x + i * L + L / 2, y + 5.4, tag, 3) : ''); return s + K.txt(x + 3.07 * L, y - 3.4, '+ a bit', 2.9, '#e8590c'); };
        return {
          draw: function () {
            var out = '', P, cx, cy, i, f;
            if (W.on()) {
              f = W.at(); P = 17; cx = 20; cy = 31;
              out += cookie(cx, cy, P, caps === AREA && (f === 2 || f === 3));
              if (caps === AREA) {
                out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + P) + '" y2="' + cy + '" stroke="#d6336c" stroke-width="1"/>' + K.txt(cx + P / 2, cy - 1.6, f === 4 ? 'r = 3' : 'r', 4.6, '#d6336c');
                if (f === 4) { var q3 = 6.4, gx = 46, gy = cy - 13, n9 = 0, a, b; for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) { n9 += 1; out += '<rect x="' + (gx + a * q3) + '" y="' + (gy + b * q3) + '" width="' + q3 + '" height="' + q3 + '" fill="rgba(28,126,214,.16)" stroke="#1c7ed6" stroke-width=".5"/>' + K.txt(gx + a * q3 + q3 / 2, gy + b * q3 + q3 / 2 + 1.2, n9, 3.4, '#1c7ed6'); } out += K.txt(gx + 9.6, gy - 2, 'one radius square', 3.3, '#1c7ed6') + K.txt(gx + 9.6, gy + 24.6, '3 × 3 = 9', 4.6, '#d6336c') + K.txt(83, cy - 3, 'the top is', 3.6) + K.txt(83, cy + 3.4, 'π × 9', 6.4, '#1c7ed6') + K.txt(83, cy + 9, 'about 28', 3.6); }
                if (f === 1) out += '<rect x="48" y="' + (cy - P) + '" width="' + P + '" height="' + P + '" fill="rgba(28,126,214,.18)" stroke="#1c7ed6" stroke-width=".7"/>' + K.txt(48 + P / 2, cy - P / 2 + 1.5, 'r × r', 4.2, '#1c7ed6') + K.txt(48 + P / 2, cy + 4.6, 'r', 3.8, '#d6336c') + K.txt(48 + P + 2.6, cy - P / 2 + 1.2, 'r', 3.8, '#d6336c');
                if (f === 2 || f === 3) out += row(43, cy - P / 2, P, col()) + K.txt(40.6, cy + 1.2, 'r', 3.8, '#d6336c');
                if (f === 3) out += three(43, cy - P / 2, P, true) + K.txt(43 + 1.57 * P, cy + P / 2 + 5.4, 'a bit more than 3 r wide', 3.8);
              } else {
                out += '<line x1="' + (cx - P) + '" y1="' + cy + '" x2="' + (cx + P) + '" y2="' + cy + '" stroke="#d6336c" stroke-width="1"/>' + K.txt(cx, cy - 1.6, f === 4 ? '6 across' : 'across', 3.6, '#d6336c');
                if (f === 0) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + P + '" fill="none" stroke="' + col() + '" stroke-width="1.6"/>';
                if (f >= 1) out += across(41, 16, 2 * P * 0.52, f === 4 ? '6' : f >= 2 ? 'across' : '') + (f >= 2 ? [0, 1, 2].map(function (k) { return '<circle cx="' + (41 + (k + 0.5) * 2 * P * 0.52) + '" cy="34" r="' + P * 0.52 + '" fill="#f2c078" stroke="' + INK + '" stroke-width=".4"/>'; }).join('') : '');
                if (f === 3) out += K.txt(68, 52, 'edge = π × across', 4, '#1c7ed6') + K.txt(68, 57.4, 'across = 2 × r', 3.6, '#d6336c');
                if (f === 4) out += K.txt(68, 51, 'across = 2 × 3 = 6', 3.8, '#d6336c') + K.txt(68, 57.6, 'edge = π × 6, about 19', 4.2, '#1c7ed6');
              }
            } else if (X.started()) {
              P = 20; cx = 25; cy = 31; var live = (X.teach >= 1 || X.help || X.won()) && d.n > 0, aid = true, grid = !X.solo || X.help || X.won(), full = X.teach >= 2 || X.help || X.won();
              var fr = P * Math.sqrt(d.n) / R;
              if (!r.edge && live && d.n > r.ans) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.min(fr, P * 1.22) + '" fill="' + col() + '" stroke="' + INK + '" stroke-width=".4"/>' + K.txt(cx + P * 0.9, cy + P + 4, '💧', 4);
              out += cookie(cx, cy, P, tools && cut && !lined);
              if (!r.edge && live && d.n <= r.ans) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + fr + '" fill="' + col() + '" stroke="' + INK + '" stroke-width=".4"/>';
              if (r.edge && live) { var dots = Math.round(Math.min(d.n / r.ans, 1) * 24); for (i = 0; i < dots; i++) out += '<circle cx="' + (cx + (P - 2) * Math.cos(i * Math.PI / 12 - Math.PI / 2)) + '" cy="' + (cy + (P - 2) * Math.sin(i * Math.PI / 12 - Math.PI / 2)) + '" r="1.3" fill="' + col() + '" stroke="' + INK + '" stroke-width=".3"/>'; if (d.n > r.ans) out += K.txt(cx, cy + P + 5, 'sprinkles left over!', 3, '#e03131'); }
              out += r.by === 'r' ? '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + P) + '" y2="' + cy + '" stroke="#d6336c" stroke-width=".9"/>' + K.txt(cx + P / 2, cy - 1.6, 'r = ' + R, 4.2, '#d6336c') : '<line x1="' + (cx - P) + '" y1="' + cy + '" x2="' + (cx + P) + '" y2="' + cy + '" stroke="#d6336c" stroke-width=".9"/>' + K.txt(cx, cy - 1.6, 2 * R + ' across', 4.2, '#d6336c');
              if (tools && lined) out += row(52, 8, 13.6, col()) + three(52, 8, 13.6, true) + K.txt(74, 28.4, 'π radius squares!', 3.9, '#1c7ed6') + K.txt(74, 34.4, 'ONE radius square is r × r:', 3.5) + K.txt(74, 41, R + ' × ' + R + ' = ?', 5, '#d6336c');
              else if (tools && cut) out += K.txt(74, 30, 'Now line the wedges up!', 3.6);
              else if (tools) out += K.txt(74, 30, 'Cut the cookie first!', 3.6);
              else if (aid && !r.edge) { var Sq = 22, u = Sq / R; out += K.txt(73, 7, 'one radius square', 3.3, '#1c7ed6') + '<rect x="62" y="9.5" width="' + Sq + '" height="' + Sq + '" fill="rgba(28,126,214,.14)" stroke="#1c7ed6" stroke-width=".7"/>'; if (grid) for (i = 1; i < R; i++) out += '<line x1="' + (62 + i * u) + '" y1="9.5" x2="' + (62 + i * u) + '" y2="' + (9.5 + Sq) + '" stroke="rgba(28,126,214,.5)" stroke-width=".25"/><line x1="62" y1="' + (9.5 + i * u) + '" x2="' + (62 + Sq) + '" y2="' + (9.5 + i * u) + '" stroke="rgba(28,126,214,.5)" stroke-width=".25"/>'; out += K.txt(73, 37.4, full ? 'r × r = ' + R + ' × ' + R + (X.help || X.won() ? ' = ' + R * R : '') : 'r × r = ?', 4, '#d6336c') + K.txt(73, 44, 'the top is π of these', 3.2); }
              else if (aid && r.edge) out += across(52, 16, 13.6, 'across') + K.txt(74, 30, 'edge = π × across', 3.8, '#1c7ed6') + K.txt(74, 36, full ? 'across = 2 × ' + R + (X.help || X.won() ? ' = ' + 2 * R : '') : 'across = ?', 4, '#d6336c');
            }
            view.set({ html: out ? '<svg viewBox="0 0 100 62" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 62 });
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6cqw;background:#1f2d3a;border-radius:3cqw;font:700 4.2cqw/1 Fredoka,sans-serif;color:#ffd45c"><span>' + (r.edge ? 'across = ' : 'one radius square = ') + (d.n || '?') + '</span><span style="font-size:3.4cqw;color:#c9d6e2">' + (d.n ? 'so the ' + (r.edge ? 'edge' : 'top') + ' = π × ' + d.n + ', about ' + Math.round(3.14 * d.n) : 'the ' + (r.edge ? 'edge is π × that' : 'top is π of those')) + '</span></div>', w: 56, h: 12 });
            W.show();
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (tools && !cut) return [15, 101]; if (tools && !lined) return [92, 101]; return D.point(r.ans); },
          miss: function () { X.say(r.edge ? (d.n < r.ans ? 'The sprinkles stop before they get all the way round!' : 'Sprinkles left over!') : d.n < r.ans ? 'A bare ring! Not enough frosting.' : 'Splat! Frosting runs over the side.'); X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { st.burst(25, 50, [X.pick(), '✨']); X.say(r.edge ? 'Sprinkles all the way round!' : 'Frosted right to the edge!'); }
        };
      }
    });
  });
})();
