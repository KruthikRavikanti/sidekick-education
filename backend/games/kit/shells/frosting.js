/* Sidekick game shell: frosting. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ frosting
     Frosting Factory, a lesson shell for the area of a circle (and, for mixed games, the way round its edge).

     Round 1 opens with the trick, done by hand: slice a cookie, slice it again, pull the wedges into an almost-rectangle,
     and lay radius squares on it: three fit, and a bit. That number is π. (The edge lesson peels the edge off a cookie and
     lays "across" sticks along it: three fit, and a bit.)

     Then the child MAKES the answer. Frosting on top: stretch ONE square of frosting (w wide, h tall) until it is a radius
     square, then pour π of them on. Sprinkles round the edge: stretch a candy rope as long as the way across.

       r: 4                     the radius is given. The square is 4 × 4 = 16.                       trap: 8
       d: 10                    the whole way across is given (it must be even). 5 × 5 = 25.         trap: 100
       r: 3, edge: true         sprinkles round the edge instead: the rope is 6 long.                trap: 9
       lesson: 'edge'           (game key) the opening trick is about the edge

     For a frosting round the trap must be a square the child can build: some w × h with both from 1 to 10.
     A miss plays out: too little leaves a bare ring, too much runs off the side; sprinkles stop short or are left over.

     Round keys: r (1 to 9) or d (2 to 18, even), edge, trap; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no trick), lesson ('edge'),
                 rounds (3 to 6), flavors (six emoji). */
  var HEX = [['#ff9ebb', '#e0638b'], ['#ffe27a', '#e0b32e'], ['#a9b4ff', '#6b78dd'], ['#a9714c', '#7a4a2b'], ['#ffbd80', '#e38a3d'], ['#b9eeb0', '#76bd6b']];
  var AREA = ['Slice the cookie! Tap it.', 'Slice it again!', 'One more time!', 'Pull the slices into a row!', 'Almost a rectangle! Lay radius squares on it.', '3 squares and a bit fit. That number is π. Say "pie"!'];
  var RIM = ['Peel the edge off the cookie! Tap it.', 'Lay a stick on it, as long as the cookie is wide.', 'Another stick!', 'And another!', '3 sticks. Is there any edge left?', '3 and a bit! That number is π. Say "pie"!'];
  // the smallest box (longer side first) that holds exactly n squares, both sides 1 to 10
  var factor = function (n) { for (var h = Math.min(10, Math.floor(Math.sqrt(n))); h >= 1; h--) if (n % h === 0 && n / h <= 10) return [n / h, h]; return null; };
  var serial = 0;
  S.shell.add('frosting', function (spec) {
    var rim = spec.lesson === 'edge', caps = rim ? RIM : AREA;
    return K.build('frosting', spec, {
      picks: ['🍓', '🍋', '🫐', '🍫', '🍊', '🥝'], pickKey: 'flavors', pickLabel: 'Use this frosting', lines: ['Pick your frosting!', caps[0]], intro: 'Pick a frosting. Then do the cookie trick!', playTaps: 6,
      host: '👩‍🍳', hostLabel: 'The baker', bg: 'linear-gradient(#fff4e0 0%, #ffe2bd 100%)', emoji: '🍪', done: 'Every cookie is ready!', last: 'Last cookie. You can do it!', askSize: 4.3,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, byR = o.r != null;
        if (!(byR ? int(o.r, 1, 9) : int(o.d, 2, 18) && o.d % 2 === 0)) fail('frosting', name + ' needs `r` (1 to 9) or an even `d` (2 to 18)');
        var R = byR ? o.r : o.d / 2, ans = o.edge ? 2 * R : R * R;
        if (!int(o.trap, 1, 100) || o.trap === ans) fail('frosting', name + ' needs a `trap` that is not the answer');
        if (!o.edge && !factor(o.trap)) fail('frosting', name + ' needs a `trap` the child can build: w × h, both from 1 to 10');
        return { R: R, by: byR ? 'r' : 'd', edge: !!o.edge, ans: ans, trap: o.trap };
      },
      data: function () { return { n: 0, w: 1, h: 1 }; },
      say: function (G) { return G.r.edge ? 'Stretch the candy rope. Make it as long as the cookie is wide.' : 'Stretch the frosting square. Make each side as long as r. Then pour it on.'; },
      ask: function (G) { var r = G.r, size = r.by === 'r' ? 'r is ' + r.R : 'It is ' + r.R * 2 + ' across'; return size + '. ' + (r.edge ? (G.solo ? 'Edge = π × how much?' : 'How long is all the way across?') : G.solo ? 'Top = π × how many squares?' : r.by === 'r' ? 'Make a square ' + (G.teach >= 2 ? r.R + ' wide and ' + r.R + ' tall!' : 'with sides as long as r!') : 'r is only half. Make the radius square!'); },
      action: function (G) { return G.r.edge ? 'Sprinkle it!' : 'Pour it on!'; },
      win: function (G) { var r = G.r; return r.edge ? 'Yes! Across is 2 × ' + r.R + ' = ' + 2 * r.R + '. The edge is π × ' + 2 * r.R + ', about ' + Math.round(6.28 * r.R) + '.' : 'Yes! One radius square is ' + r.R + ' × ' + r.R + ' = ' + r.R * r.R + '. The top is π × ' + r.R * r.R + ', about ' + Math.round(3.14 * r.R * r.R) + '.'; },
      why: function (G) { var r = G.r; return r.edge ? (r.trap === r.R * r.R ? 'That is the frosting on top. The edge is π × the way across: 2 × r.' : 'The edge is π × the way ACROSS. Across is 2 × r.') : r.trap === 2 * r.R ? 'That is the way round the edge. The top is π × r × r.' : r.trap === 4 * r.R * r.R ? 'That used the whole way across. The radius is half of it.' : 'The top is π radius squares: π × r × r.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r, n = 2 * r.R; return r.edge ? ['The pink line is a candy rope. Sprinkles stick to it.', { at: 1, say: 'Stretch it all the way across the cookie: ' + n + '.' }] : ['This is one square of frosting. Stretch it as wide as r.', { at: r.R - 1, say: 'Now just as tall as r. Then we pour it on!' }]; },
      lesson: function (G) {
        var r = G.r, R = r.R, n = 2 * R, end = Math.floor(n / 5) + n % 5;
        if (r.edge) return ['Sprinkles go round the edge. The edge goes with ACROSS.', { at: 1, say: r.by === 'r' ? 'r only gets to the middle. Across is ' + R + ' + ' + R + ' = ' + n + '.' : n + ' is the whole way across. No doubling, no halving!' }, { at: end, say: 'That rope goes round 3 times and a bit: π × ' + n + '.' }];
        return [r.by === 'r' ? 'r goes from the middle to the edge. Here it is ' + R + '.' : 'It is ' + n + ' across. r stops in the middle, so r is ' + R + '.', { at: 1, say: 'A square with sides of ' + R + ' is ' + R + ' × ' + R + ' = ' + R * R + '. Not 2 × ' + R + '!' }, { at: 2 * (R - 1), say: 'It takes 3 of those and a bit to frost the top: π × ' + R * R + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], add = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); };
        if (r.edge) { var v = slip ? r.trap : r.ans; add('five', Math.floor(v / 5)); add('more', v % 5); return out; }
        var box = slip ? factor(r.trap) : [r.R, r.R]; add('moreW', box[0] - 1); add('moreH', box[1] - 1); return out;
      },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      ready: function (r, d) { return d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, R = r.R, id = 'fr' + (serial += 1), poured = false, taps = 0, fresh = 0, again = 0;
        var side = r.edge ? 0 : Math.max(R + 2, factor(r.trap)[0]), u = r.edge ? 20 / R : Math.min(42 / side, 21 / R), P = R * u, cx = r.edge ? 50 : 26, cy = 52, BX = 53, BY = 73;
        var col = function () { return HEX[X.memo.kind] || HEX[0]; }, live = function () { return X.started() && !X.won() && !poured && !again; };
        var view = st.sprite({ html: '', w: 100, h: 72, x: 50, y: 62, z: 3, label: 'The cookie' }); view.el.style.pointerEvents = 'none';   // its top is stage y 26
        var read = X.g(st.sprite({ html: '', w: 62, h: 12, x: 50, y: 88, z: 6, label: 'What you made' })); read.el.style.pointerEvents = 'none';
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 86, h: 46, x: 50, y: 53, label: 'The cookie', hand: [60, 60], onTap: function (n) { taps = n; fresh = n; if (n < 6) X.say(caps[n]); sound(n < 4 && !rim ? 'chop' : n === 5 ? 'yes' : 'pop'); st.burst(50, 52, n === 5 ? ['✨', '🥧'] : ['🍪']); } });
        // a tap has to land on the cookie (or on the row of slices, or on the peeled edge); a swipe across it slices too
        var onIt = function (x, y) { return rim ? Math.hypot(x - 50, y - 46.6) < 19 || y > 68 : taps < 4 ? Math.hypot(x - 50, y - 57.4) < 27 : Math.abs(x - 50) < 39 && y > 40 && y < 71; };
        if (X.gate) K.touch(st, { x: 7, y: 30, w: 86, h: 46, z: 10, on: function () { return X.step() === 1; }, tap: function (x, y) { return onIt(x, y) ? 'play' : null; }, left: 'play', right: 'play', up: 'play', down: 'play' });
        else if (X.teach < 2) X.g(st.sprite({ id: 'again', emoji: '🎬', size: 8.8, x: 91, y: 15.5, z: 8, label: 'See the trick again, one picture a tap', tap: X.act(function (sp) { again = again >= 5 ? 0 : again + 1; fresh = again; X.say(again ? caps[again] : X.askFor()); sound('tick'); sp.pop(); }) }));
        var turn = function (key, dv, cap) { return function () { var v = d[key] + dv; if (v < (key === 'n' ? 0 : 1) || v > cap) { sound('no'); read.shake(); return; } d[key] = v; if (key !== 'n') d.n = d.w * d.h; d.moved = true; poured = false; again = 0; sound(dv > 0 ? 'pop' : 'tick'); }; };
        if (r.edge) {
          X.key('less', '− 1', 17, 26, false, 'Make the rope one shorter', turn('n', -1, 100), 5, 105); X.key('more', '+ 1', 50, 32, true, 'Make the rope one longer', turn('n', 1, 100), 5, 105); X.key('five', '+ 5', 83, 26, true, 'Make the rope five longer', turn('n', 5, 100), 5, 105);
        } else {
          X.key('lessW', '− wide', 13, 22, false, 'Make the square one less wide', turn('w', -1, 10), 4, 105); X.key('moreW', '+ wide', 37, 22, true, 'Make the square one wider', turn('w', 1, 10), 4, 105);
          X.key('lessH', '− tall', 63, 22, false, 'Make the square one less tall', turn('h', -1, 10), 4, 105); X.key('moreH', '+ tall', 87, 22, true, 'Make the square one taller', turn('h', 1, 10), 4, 105);
        }
        var solo = X.solo && r.edge, rx = solo ? 10 : cx - P, ru = solo ? Math.min(6, 80 / (2 * R + 5)) : u, ry = solo ? 77 : cy, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
        if (r.edge) K.touch(st, { x: 3, y: 28, w: 94, h: 54, z: 5, on: live, dir: 'h', at: function () { return [Math.min(94, rx + Math.max(d.n, 0.4) * ru), ry]; }, value: function () { return d.n; }, want: function (x) { return clip(Math.round((x - rx) / ru), 0, Math.floor((95 - rx) / ru)); }, set: function (v) { d.n = v; d.moved = true; sound('tick'); X.draw(); st.changed(); } });
        else K.touch(st, { x: 47, y: 27, w: 52, h: 52, z: 5, on: live, dir: 'h', at: function () { return [Math.min(95, BX + d.w * u), Math.max(30, BY - d.h * u)]; }, value: function () { return d.w * 100 + d.h; }, want: function (x, y) { return clip(Math.round((x - BX) / u), 1, side) * 100 + clip(Math.round((BY - y) / u), 1, side); }, set: function (v) { d.w = Math.floor(v / 100); d.h = v % 100; d.n = d.w * d.h; d.moved = true; sound('pop'); X.draw(); st.changed(); } });

        var F = function (n) { return Number(n).toFixed(2); }, line = function (x1, y1, x2, y2, c, w, more) { return '<line x1="' + F(x1) + '" y1="' + F(y1) + '" x2="' + F(x2) + '" y2="' + F(y2) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" ' + (more || '') + '/>'; };
        var defs = function () { return '<style>@keyframes frgrow{from{transform:scale(.1)}}@keyframes frgo{from{transform:var(--from)}}@keyframes frdraw{from{stroke-dashoffset:80}}@keyframes frpop{from{opacity:0;transform:scale(.4)}}</style><defs><radialGradient id="' + id + 'c" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="#ffdf9e"/><stop offset=".68" stop-color="#eebc74"/><stop offset="1" stop-color="#c98a45"/></radialGradient><radialGradient id="' + id + 'f" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".07"/></radialGradient></defs>'; };
        var plate = function (x, y, p) { return '<ellipse cx="' + x + '" cy="' + (y + 1.6) + '" rx="' + (p + 3.4) + '" ry="' + (p + 3.2) + '" fill="rgba(84,40,10,.2)"/><circle cx="' + x + '" cy="' + y + '" r="' + (p + 3) + '" fill="#fffdf8"/><circle cx="' + x + '" cy="' + y + '" r="' + (p + 1.5) + '" fill="none" stroke="#eadfce" stroke-width=".6"/>'; };
        var cookie = function (x, y, p) { var s = '<circle cx="' + x + '" cy="' + y + '" r="' + F(p) + '" fill="url(#' + id + 'c)"/><circle cx="' + x + '" cy="' + y + '" r="' + F(p - 0.5) + '" fill="none" stroke="#b97a38" stroke-width=".8" opacity=".5"/>', i, a, q; for (i = 0; i < 26; i++) { a = i * 2.4; q = p * 0.9 * Math.sqrt((i + 0.5) / 26); s += '<circle cx="' + F(x + q * Math.cos(a)) + '" cy="' + F(y + q * Math.sin(a)) + '" r="' + F(0.35 + (i % 3) * 0.14) + '" fill="#b3712f" opacity=".45"/>'; } return s; };
        // frosting with a soft wavy rim
        var frost = function (x, y, p, grow) { var pts = '', i, a, k; for (i = 0; i <= 72; i++) { a = i / 72 * 2 * Math.PI; k = p * (1 + 0.012 * Math.sin(a * 11) + 0.006 * Math.sin(a * 17 + 1)); pts += (i ? 'L' : 'M') + F(k * Math.cos(a)) + ' ' + F(k * Math.sin(a)); } return '<g transform="translate(' + x + ' ' + y + ')"><g style="' + (grow ? 'animation:frgrow 1.3s cubic-bezier(.3,.8,.4,1)' : '') + '"><path d="' + pts + 'Z" fill="' + col()[1] + '" transform="translate(0 .7)"/><path d="' + pts + 'Z" fill="' + col()[0] + '"/><path d="' + pts + 'Z" fill="url(#' + id + 'f)"/></g></g>'; };
        var cube = function (x, y, s) { return '<rect x="' + F(x + 0.2) + '" y="' + F(y + 0.2) + '" width="' + F(s - 0.4) + '" height="' + F(s - 0.4) + '" rx="' + F(s * 0.2) + '" fill="' + col()[1] + '"/><rect x="' + F(x + 0.2) + '" y="' + F(y + 0.2) + '" width="' + F(s - 0.4) + '" height="' + F(s * 0.84) + '" rx="' + F(s * 0.2) + '" fill="' + col()[0] + '"/><ellipse cx="' + F(x + s * 0.36) + '" cy="' + F(y + s * 0.28) + '" rx="' + F(s * 0.17) + '" ry="' + F(s * 0.09) + '" fill="#fff" opacity=".7"/>'; };
        var label = function (x, y, t, size, c, anchor) { return '<g style="paint-order:stroke" stroke="#fffaf0" stroke-width="1.1" stroke-linejoin="round">' + K.txt(x, y, t, size, c, anchor) + '</g>'; };
        var BERRY = '#b0215e', SKY = '#1769b0';
        var trick = function (n) { return '<g transform="translate(-10 -1) scale(1.2)">' + scene(n) + '</g>'; }, scene = function (n) {
          var s = '', i, p = 19, y = 27, on = function (k) { return fresh === k; };
          if (rim) {
            var q = 12, L = 2 * q, x0 = 12; s += plate(50, 18, q) + cookie(50, 18, q);
            if (n < 1) return s + '<circle cx="50" cy="18" r="' + q + '" fill="none" stroke="' + col()[1] + '" stroke-width="1.8"/>';
            s += line(x0, 42, x0 + Math.PI * L, 42, col()[1], 2.6, on(1) ? 'stroke-dasharray="80" style="animation:frdraw 1s ease-out"' : '');
            s += line(50 - q, 18, 50 + q, 18, BERRY, 1) + label(50, 16.4, 'across', 3.8, BERRY);
            for (i = 0; i < Math.min(3, n - 1); i++) s += '<g style="transform-box:fill-box;transform-origin:center;' + (on(i + 2) ? 'animation:frpop .35s' : '') + '"><rect x="' + F(x0 + i * L + 0.4) + '" y="45" width="' + (L - 0.8) + '" height="5.4" rx="2.4" fill="#fff" stroke="' + BERRY + '" stroke-width=".7"/>' + K.txt(x0 + (i + 0.5) * L, 49.3, i + 1, 4.4, BERRY) + '</g>';
            if (n >= 5) s += '<rect x="' + F(x0 + 3 * L) + '" y="45" width="' + F(0.1416 * L) + '" height="5.4" rx="1" fill="#e8590c"/>' + label(x0 + 3.07 * L, 56, 'a bit', 3.8, '#c2410c', 'end') + label(44, 58, 'π = 3 and a bit', 5.4, SKY);
            return s;
          }
          var wedge = 'M0 0L' + F(-p * Math.sin(Math.PI / 12)) + ' ' + F(-p * Math.cos(Math.PI / 12)) + 'A' + p + ' ' + p + ' 0 0 1 ' + F(p * Math.sin(Math.PI / 12)) + ' ' + F(-p * Math.cos(Math.PI / 12)) + 'Z';
          if (n < 4) { s += plate(50, y, p) + cookie(50, y, p); for (i = 0; i < 2 * n; i++) { var a = (15 + [0, 90, 30, 120, 60, 150][i]) * Math.PI / 180, k = p + 1; s += '<g style="' + (on(n) && i >= 2 * n - 2 ? 'animation:frpop .3s;transform-origin:50px ' + y + 'px' : '') + '">' + line(50 - k * Math.cos(a), y - k * Math.sin(a), 50 + k * Math.cos(a), y + k * Math.sin(a), '#8a4f1c', 1) + '</g>'; } return s + (n ? '' : line(50, y, 50 + p, y, BERRY, 1.1) + label(50 + p / 2, y - 1.8, 'r', 5, BERRY)); }
          var w = p * Math.sin(Math.PI / 12), x1 = 50 - 6 * w + w / 2, top = 16;
          for (i = 0; i < 12; i++) { var up = i % 2 === 0; s += '<path d="' + wedge + '" fill="' + (up ? '#f3c883' : '#e5ab5e') + '" stroke="#a8692b" stroke-width=".45" stroke-linejoin="round" style="transform:translate(' + F(x1 + i * w) + 'px,' + F(up ? top + p : top) + 'px) rotate(' + (up ? 0 : 180) + 'deg);--from:translate(50px,' + y + 'px) rotate(' + (i * 30) + 'deg);' + (on(4) ? 'animation:frgo 1s cubic-bezier(.4,0,.2,1)' : '') + '"/>'; }
          s += line(50 - 6 * w - 3, top, 50 - 6 * w - 3, top + p, BERRY, 1.1) + label(50 - 6 * w - 6, top + p / 2 + 1.6, 'r', 5, BERRY);
          if (n >= 5) { for (i = 0; i < 3; i++) s += '<g style="transform-box:fill-box;transform-origin:center;' + (on(5) ? 'animation:frpop .4s ' + i * 0.22 + 's backwards' : '') + '"><rect x="' + F(50 - 6 * w + i * p + 0.3) + '" y="' + (top - 0.4) + '" width="' + (p - 0.6) + '" height="' + (p + 0.8) + '" rx="1.6" fill="' + col()[0] + '" fill-opacity=".8" stroke="' + col()[1] + '" stroke-width=".7"/>' + K.txt(50 - 6 * w + (i + 0.5) * p, top + p / 2 + 0.6, i + 1, 6, '#4a1c04') + K.txt(50 - 6 * w + (i + 0.5) * p, top + p / 2 + 5.4, 'r × r', 3.4, '#4a1c04') + '</g>'; s += label(50 + 6 * w + 1, top - 2.4, '+ a bit', 3.8, '#c2410c', 'end') + label(50, top + p + 9, 'π = 3 and a bit', 5.4, SKY); }
          return s;
        };
        return {
          begin: function () { fresh = 0; taps = 0; },
          draw: function () {
            var out = '', i, j, done = X.won(), show = done || poured, lab = X.teach >= 1 || X.help || done, Y = cy - 26;
            if (X.gate && X.step() < 2) out = X.step() === 1 || rim ? trick(taps) : trick(0);
            else if (again) out = trick(Math.min(again, 5));
            else if (X.started()) {
              out += plate(cx, Y, P) + cookie(cx, Y, P);
              if (!r.edge) {
                var f = P * Math.sqrt(d.n) / R;
                if (show) { if (f > P * 1.02) for (i = 0; i < 5; i++) out += '<rect x="' + F(cx - 16 + i * 7) + '" y="' + F(Y + P * 0.7) + '" width="4.4" height="' + F(P * 0.3 + 6 + (i * 5) % 7) + '" rx="2.2" fill="' + col()[1] + '"/>'; out += frost(cx, Y, Math.min(f, P * 1.16), true); if (f < P * 0.97) out += '<circle cx="' + cx + '" cy="' + Y + '" r="' + F(P) + '" fill="none" stroke="#e8590c" stroke-width=".8" stroke-dasharray="2 1.6"/>'; }
                if (done) for (i = 0; i < 26; i++) { var a2 = i * 2.4, q2 = P * 0.86 * Math.sqrt((i + 0.5) / 26); out += '<rect x="-1.1" y="-.4" width="2.2" height=".8" rx=".4" fill="' + ['#fff', '#b7ce63', '#ff9e5e', '#ffd84d', '#7b4fa0'][i % 5] + '" transform="translate(' + F(cx + q2 * Math.cos(a2)) + ' ' + F(Y + q2 * Math.sin(a2)) + ') rotate(' + i * 47 + ')"/>'; }
                if (!show || done) out += r.by === 'r' ? line(cx, Y, cx + P, Y, BERRY, 1.1) + (lab ? ticks(cx, Y, R) : '') + label(cx + P / 2, Y - 2.2, 'r = ' + R, 4.8, BERRY) : line(cx - P, Y, cx + P, Y, BERRY, 1.1) + (lab ? ticks(cx - P, Y, 2 * R) : '') + label(cx, Y - 2.2, 2 * R + ' across', 4.8, BERRY);
                out += '<rect x="' + (BX - 2) + '" y="' + F(BY - 26 - side * u - 1.4) + '" width="' + F(side * u + 4) + '" height="' + F(side * u + 3.4) + '" rx="2.4" fill="rgba(255,253,246,.72)"/>';
                for (i = 0; i <= side; i++) out += line(BX + i * u, BY - 26, BX + i * u, BY - 26 - side * u, 'rgba(140,90,50,.16)', 0.25) + line(BX, BY - 26 - i * u, BX + side * u, BY - 26 - i * u, 'rgba(140,90,50,.16)', 0.25);
                if ((X.teach >= 2 || X.help) && !done) out += '<rect x="' + BX + '" y="' + F(BY - 26 - R * u) + '" width="' + F(R * u) + '" height="' + F(R * u) + '" fill="none" stroke="' + SKY + '" stroke-width=".8" stroke-dasharray="1.8 1.3"/>';
                for (i = 0; i < Math.min(d.w, side); i++) for (j = 0; j < Math.min(d.h, side); j++) out += cube(BX + i * u, BY - 26 - (j + 1) * u, u);
              } else {
                var need = 24, dots = Math.round(Math.min(1, d.n / r.ans) * need);
                if (show) { for (i = 0; i < dots; i++) { var t = i / need * 2 * Math.PI - Math.PI / 2; out += '<g style="animation:frpop .3s ' + F(i * 0.035) + 's backwards;transform-origin:' + F(cx + (P - 1.7) * Math.cos(t)) + 'px ' + F(Y + (P - 1.7) * Math.sin(t)) + 'px"><circle cx="' + F(cx + (P - 1.7) * Math.cos(t)) + '" cy="' + F(Y + (P - 1.7) * Math.sin(t)) + '" r="1.7" fill="' + ['#ff6f91', '#b7ce63', '#ff9e5e', '#7b4fa0'][i % 4] + '"/></g>'; } if (d.n > r.ans) { for (i = 0; i < 9; i++) out += '<circle cx="' + (80 + (i % 3) * 4) + '" cy="' + F(Y + P - 2 - Math.floor(i / 3) * 4) + '" r="1.7" fill="' + ['#ff6f91', '#b7ce63', '#ff9e5e'][i % 3] + '"/>'; out += label(84, Y + P + 5, 'left over', 3.8, '#c2410c'); } }
                out += r.by === 'r' ? line(cx, Y, cx, Y - P, BERRY, 1.1) + label(cx + 2, Y - P / 2, 'r = ' + R, 4.8, BERRY, 'start') : line(cx - P, Y - 5, cx + P, Y - 5, BERRY, 1.1) + label(cx, Y - 7, 2 * R + ' across', 4.8, BERRY);
                if (solo) for (i = 0; rx + i * ru <= 94; i++) out += line(rx + i * ru, ry - 26 + 2, rx + i * ru, ry - 26 + (i % 5 ? 3 : 4), '#8a5a34', 0.4);
                var e = Math.min(95, rx + d.n * ru); if (d.n > 0) out += line(rx, ry - 26, e, ry - 26, '#a3123f', 3.2) + line(rx, ry - 26, e, ry - 26, '#ff6f91', 2.4) + line(rx, ry - 26, e, ry - 26, '#fff', 2.4, 'stroke-dasharray=".1 4.4" opacity=".75"'); else if (!solo) out += line(rx, ry - 26, cx + P, ry - 26, '#a3123f', 0.6, 'stroke-dasharray="1.6 1.6" opacity=".7"');
                if (!solo && d.n > 0 && lab) for (i = 1; i < d.n && rx + i * ru < 95; i++) out += line(rx + i * ru, ry - 27, rx + i * ru, ry - 25, '#a3123f', 0.4);
              }
            }
            view.set({ html: out ? '<svg viewBox="0 0 100 72" style="width:100%;height:100%;overflow:visible">' + defs() + out + '</svg>' : '', w: 100, h: 72 });
            var one = r.edge ? 'rope: ' + (d.n || '?') : d.w + ' × ' + d.h + ' = ' + d.w * d.h + (d.w * d.h === 1 ? ' square' : ' squares');
            read.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.7cqw;background:#245a3e;box-shadow:0 0 0 .6cqw #c98a52,0 1.3cqw 1.6cqw rgba(84,40,10,.26);border-radius:3cqw;font:700 4.6cqw/1 Fredoka,sans-serif;color:#ffd45c"><span>' + one + '</span><span style="font-size:3.6cqw;color:#e3eee8">' + (r.edge ? 'edge' : 'top') + ' = π × ' + (r.edge ? d.n || '?' : d.w * d.h) + '</span></div>', w: 62, h: 12 });
            fresh = 0;
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || again) return null;
            if (r.edge) return d.n === r.ans ? null : d.n > r.ans ? [20, 112] : r.ans - d.n >= 5 ? [86, 112] : [54, 112];
            return d.w < R ? [40, 112] : d.w > R ? [16, 112] : d.h < R ? [90, 112] : d.h > R ? [66, 112] : null;
          },
          miss: function () { poured = true; again = 0; sound(d.n < r.ans ? 'no' : 'toot'); if (!r.edge && d.n > r.ans) st.burst(cx, cy + P, ['💦', X.pick()]); X.say(r.edge ? (d.n < r.ans ? 'The sprinkles stop before they get all the way round!' : 'Too many! Sprinkles are left over.') : d.n < r.ans ? 'Look, a bare ring! The square is too small.' : 'Splat! It runs off the side. The square is too big.'); X.later(4600, function () { poured = false; X.say(X.askFor()); }); },
          win: function () { again = 0; X.sk.after(1100, function () { st.burst(cx, cy, [X.pick(), '✨', '⭐']); }); X.say(r.edge ? 'Sprinkles all the way round!' : 'Frosted right to the edge!'); }
        };
        function ticks(x, y, n) { var s = '', i; for (i = 0; i <= n; i++) s += line(x + i * u, y - 1, x + i * u, y + 1, BERRY, 0.5); return s; }
      }
    });
  });
})();
