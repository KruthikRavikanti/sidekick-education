/* Sidekick game shell: mirror. Mirror Maze, for symmetry, lines and angles. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A crystal hall at night. Cubby, a square jelly made of light, lives between two beams, and his body is drawn from their angle. Close the beams and he is
   squeezed thin, open them too far and he slumps back. Only a square corner lets him be a real square. So acute, right and obtuse are something you can see.
     wing: ['x.', 'xx', '.x']       half of a glass butterfly is lit. The child sweeps a finger over the other half until both sides
                                    match across her body. trap: the rows of the known slip.
     beam: 'parallel', fixed: 30    one rail leans at 30 degrees. The child turns the second one, 15 degrees at a time, and Cubby's
                                    wagon rides on both. It only runs when they stay the same way apart.
     beam: 'perp', fixed: 30        the two beams have to cross at square corners: four little Cubbies sit in them, all square or not.
     beam: 'right' | 'acute' | 'obtuse'   two beams from one point: turn one to make that kind of angle.
     beam: 'acute', edge: true      the BIGGEST acute angle the beam can make (75), or with 'obtuse' the SMALLEST obtuse one (105):
                                    one click either side of a square corner, so only one answer fits. trap: the angle of the known slip.
   A miss plays out: the wing folds over and the panes that do not match crack; the wagon runs until the rails come together and gets
   stuck; Cubby says how he feels between the beams. A win lights one crystal of the hall, and it stays lit.
   Round keys: wing (2 to 4 rows of 2 or 3 tiles) and trap (rows); or beam, fixed (a multiple of 15) and trap (angle);
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), gems (six emoji).
   Plain 'acute' and 'obtuse' have many right answers, so on the last round use them with edge: true. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RAD = Math.PI / 180;
  var FIX = '#ff9a5c', TURN = '#6ff0b0', GLOW = '#ffd45c', LAMPS = ['#ff7d9c', '#ffd166', '#74f0a7', '#6cc9ff', '#c79bff', '#ffa65c'], n2 = function (v) { return +v.toFixed(2); };
  // a beam of light from one point to another. k: how much bigger the picture is (a line keeps its width when we step back)
  var beam = function (x0, y0, x1, y1, c, k) { k = k || 1; return D.line(n2(x0), n2(y0), n2(x1), n2(y1), c, 4.4 / k, 'opacity=".16" stroke-linecap="round"') + D.line(n2(x0), n2(y0), n2(x1), n2(y1), c, 2.4 / k, 'opacity=".45" stroke-linecap="round"') + D.line(n2(x0), n2(y0), n2(x1), n2(y1), c, 1.3 / k, 'stroke-linecap="round"') + D.line(n2(x0), n2(y0), n2(x1), n2(y1), '#ffffff', 0.45 / k, 'opacity=".8" stroke-linecap="round"'); };
  // Cubby between two beams that leave (x, y) at a0 and a1 degrees: a body with four sides of length s. Square only when a1 - a0 is 90
  var cubby = function (x, y, a0, a1, s, o) {
    o = o || {}; var g = P.grad(o.c || ['#c8fff0', '#57dcc4', '#1f9fae']), u = [Math.cos(a0 * RAD), -Math.sin(a0 * RAD)], v = [Math.cos(a1 * RAD), -Math.sin(a1 * RAD)], w = s * 0.075, a = a1 - a0, at = function (q, r) { return [x + u[0] * q + v[0] * r, y + u[1] * q + v[1] * r]; }, m = s * 0.1;
    var pts = [at(m, m), at(s - m, m), at(s - m, s - m), at(m, s - m)], c = at(s / 2, s / 2), mood = o.mood || (a < 60 ? 'wow' : a < 90 ? 'sad' : a === 90 ? 'happy' : 'sleep'), k = s / 11.5, out = g.def + '<path d="M' + pts.map(function (q) { return n2(q[0]) + ' ' + n2(q[1]); }).join('L') + 'Z" fill="' + g.url + '" stroke="#1f9fae" stroke-width="' + n2(w * 2 + 0.7) + '" stroke-linejoin="round"/><path d="M' + pts.map(function (q) { return n2(q[0]) + ' ' + n2(q[1]); }).join('L') + 'Z" fill="' + g.url + '" stroke="#57dcc4" stroke-width="' + n2(w * 2) + '" stroke-linejoin="round"/>';
    var h0 = at(s * 0.2, s * 0.84), h1 = at(s * 0.52, s * 0.84); if (a > 25 && a < 155) out += D.line(n2(h0[0]), n2(h0[1]), n2(h1[0]), n2(h1[1]), '#ffffff', s * 0.055, 'opacity=".75" stroke-linecap="round"');
    // the face leans and flattens with him. When there is no room left, only his eyes stick out
    if (o.plain) out += P.face(c[0], c[1] - 0.6 * k, 0.62 * k, mood); else if (a > 25 && a < 155) out += '<g transform="matrix(' + [u[0] * k, u[1] * k, -v[0] * k, -v[1] * k, c[0], c[1]].map(n2).join(' ') + ')">' + D.oval(-3.7, 2.3, 1, 0.6, '#ff9fb8', 'opacity=".7"') + D.oval(3.7, 2.3, 1, 0.6, '#ff9fb8', 'opacity=".7"') + P.face(0, -0.7, 1, mood) + '</g>';
    else out += P.face(c[0], c[1] - 2.6, 0.9, a < 90 ? 'wow' : 'sleep');
    if (o.gem) { var top = at(s / 2, s); out += '<g class="k-pop">' + D.pic(o.gem, n2(top[0]), n2(top[1] - 4.6), 9) + '</g>'; }
    return '<g ' + (o.more || '') + '>' + out + '</g>';
  };
  var plate = function (x, y, t, on) { var w = t.length * 2.15 + 5; return D.rect(n2(x - w / 2), n2(y - 3), n2(w), 6, on ? GLOW : 'rgba(20,28,66,.72)', 3, 'stroke="' + (on ? '#ffffff' : '#8fa0dc') + '" stroke-width=".45"') + K.txt(n2(x), n2(y + 1.4), t, 4, on ? '#3b2a05' : '#dfe6ff'); };
  // the crystals under the ceiling: one for each round, and a won one stays lit
  var crystals = function (X, now) { var n = X.total, i, s = '', lit = X.memo.lit || {}; for (i = 0; i < n; i++) { var x = 50 + (i - (n - 1) / 2) * 17, c = LAMPS[i % 6], on = lit[i]; s += D.line(x, 25, x, 28.2, '#8fa0dc', 0.4) + (on ? P.glow(x, 31.4, i === now ? 17 : 9, c, 0.75) : '') + '<g ' + (i === now ? 'class="k-pop"' : '') + '>' + D.poly([[x, 27.6], [x + 2.5, 30.4], [x, 35.6], [x - 2.5, 30.4]], on ? c : '#4b5a94', 'stroke="' + (on ? '#ffffff' : '#7f8fc9') + '" stroke-width=".4" stroke-linejoin="round"') + D.poly([[x, 27.6], [x + 0.9, 30.6], [x, 35.6], [x - 2.5, 30.4]], '#ffffff', 'opacity="' + (on ? 0.4 : 0.12) + '"') + '</g>'; } return s; };
  K.look('mirror', { world: 'night|none|0||bell|-5', host: '🧑‍🔧', fx: 'zing', art: function (p) {
    var T = p.T, y = p.top, g = P.grad(['#141b45', '#24306b', '#3b4a93']), f = P.grad(['#3a4588', '#232c60', '#171d44']), c = P.grad(['#5a69b0', '#8494d6', '#47559b'], 'flat'), in1 = P.grad(['#0f1638', '#1c2760', '#34438c']), s = g.def + f.def + c.def + in1.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, x, fl = y + 90;
    // three tall windows in the back wall, with the night outside
    for (i = 0; i < 3; i++) { x = 9 + i * 29; s += D.path('M' + x + ' ' + fl + 'V' + (y + 32) + 'q0 -20 12.500 -25 12.500 5 12.500 25V' + fl + 'z', in1.url, 'stroke="#46559f" stroke-width=".8"') + D.line(x + 12.5, y + 8, x + 12.5, fl, '#2f3d80', 0.5) + D.line(x, y + 58, x + 25, y + 58, '#2f3d80', 0.5); }
    for (i = 0; i < 26; i++) { x = 10 + (i * 37.7) % 80; s += D.circ(x, y + 12 + (i * 23.3) % 60, 0.25 + (i % 3) * 0.14, '#ffffff', 'opacity="' + (0.35 + (i % 4) * 0.15) + '"'); }
    s += P.glow(27, y + 43, 14, '#dfe6ff', 0.35) + D.circ(27, y + 43, 4.2, '#f3f5ff', 'opacity=".8"') + D.circ(25.8, y + 42.2, 0.9, '#cdd6f7') + D.circ(28.4, y + 44.4, 0.7, '#cdd6f7');
    // columns, ceiling and a floor that shines
    [1.5, 98.5].forEach(function (q) { s += D.rect(q - 4, y + 4, 8, 87, c.url) + D.rect(q - 5.4, y + 2, 10.8, 4, '#9aa8e2', 0.8) + D.rect(q - 5.4, fl - 3, 10.8, 4, '#9aa8e2', 0.8); });
    s += D.rect(0, y - 3, 100, 4.6, '#4757a0') + D.rect(0, y + 1, 100, 0.9, '#9aa8e2') + '<rect y="' + fl + '" width="100" height="' + Math.max(0, T - fl) + '" fill="' + f.url + '"/>' + D.rect(0, fl, 100, 0.9, '#9aa8e2', 0, 'opacity=".8"'); for (i = -3; i <= 13; i++) s += D.line(50 + (i - 5) * 9, fl + 1, 50 + (i - 5) * 22, T, '#5a69b0', 0.35, 'opacity=".55"'); [6, 15, 28].forEach(function (q) { s += D.line(0, fl + q, 100, fl + q, '#5a69b0', 0.35, 'opacity=".45"'); });
    return s;
  } });

  S.shell.add('mirror', function (spec) {
    return K.build('mirror', spec, {
      picks: ['💎', '⭐', '🌟', '💖', '💛', '🪙'], pickKey: 'gems', pickLabel: 'Pick this gem', lines: ['Pick a gem for Cubby!', 'Poke Cubby! Tap 3 times.'], intro: 'Pick a gem. Poke Cubby!',
      host: '🧑‍🔧', hostLabel: 'The light keeper', emoji: '💎', cheerAt: [50, 44], done: 'The whole hall shines!', last: 'Last hall. You can do it!',
      read: function (o, name) {
        if (Array.isArray(o.wing)) {
          var rows = o.wing, w = rows[0] ? rows[0].length : 0, ok = function (l) { return Array.isArray(l) && l.length === rows.length && l.every(function (s) { return typeof s === 'string' && s.length === w && /^[x.]+$/.test(s); }); };
          if (rows.length < 2 || rows.length > 4 || w < 2 || w > 3 || !ok(rows) || !ok(o.trap)) fail('mirror', name + ' needs `wing` and `trap`: 2 to 4 rows of 2 or 3 tiles written with x and .');
          var flip = rows.map(function (s) { return s.split('').reverse().join(''); });
          if (o.trap.join() === flip.join() || o.trap.join('').indexOf('x') < 0) fail('mirror', name + ': the `trap` must light something and must not be the mirror image');
          return { kind: 'wing', rows: rows, w: w, h: rows.length, want: flip.join('|'), trap: o.trap.join('|') };
        }
        var kinds = { parallel: 1, perp: 1, right: 1, acute: 1, obtuse: 1 }, f = o.fixed || 0;
        if (!kinds[o.beam] || f % 15 || f < 0 || f > 165 || typeof o.trap !== 'number' || o.trap % 15 || o.trap < 0 || o.trap > 180) fail('mirror', name + ' needs `wing`, or `beam` (parallel, perp, right, acute, obtuse) with `fixed` and `trap` as multiples of 15');
        var lines = o.beam === 'parallel' || o.beam === 'perp', edge = !!o.edge && (o.beam === 'acute' || o.beam === 'obtuse'), r = { kind: o.beam + (edge ? ' edge' : ''), beam: o.beam, fixed: lines ? f : 0, lines: lines, trap: o.trap, edge: edge };
        r.fits = function (a) { var dlt = ((a - r.fixed) % 180 + 180) % 180; return o.beam === 'parallel' ? dlt === 0 : o.beam === 'perp' ? dlt === 90 : o.beam === 'right' ? a === 90 : edge ? a === (o.beam === 'acute' ? 75 : 105) : o.beam === 'acute' ? a > 0 && a < 90 : a > 90 && a < 180; };
        r.start = lines ? (r.fixed + 45) % 180 : 0; r.goal = lines ? (o.beam === 'parallel' ? r.fixed : (r.fixed + 90) % 180) : o.beam === 'right' ? 90 : edge ? (o.beam === 'acute' ? 75 : 105) : o.beam === 'acute' ? 45 : 135;
        if (r.fits(o.trap) || o.trap === r.start) fail('mirror', name + ' needs a `trap` angle that is not right and not the start');
        return r;
      },
      data: function (G) { return G.r.kind === 'wing' ? { key: '' } : { a: G.r.start }; },
      say: function (G) { var r = G.r; return r.kind === 'wing' ? 'Sweep over the glass to light it. Both wings must match.' : r.beam === 'parallel' ? 'Turn the green rail. The wagon needs both rails to lean the same.' : r.beam === 'perp' ? 'Turn the green beam. The two must cross at square corners.' : 'Turn the green beam with your finger.'; },
      ask: function (G) {
        var r = G.r, easy = G.teach >= 1; return r.kind === 'wing' ? 'She cannot fly on one wing. Light the other one to match!' : r.beam === 'parallel' ? 'Cubby’s wagon needs two parallel rails. Turn the green one!' : r.beam === 'perp' ? 'Perpendicular beams, please! Cubbies love square corners.'
          : r.edge ? (r.beam === 'acute' ? 'Make the BIGGEST acute angle you can!' : 'Make the SMALLEST obtuse angle you can!') : r.beam === 'right' ? (easy ? 'Cubby wants to be square again. Make a right angle!' : 'Make a right angle!') : r.beam === 'acute' ? (easy ? 'Squish! Cubby loves a squeeze. Make an acute angle!' : 'Make an acute angle!') : (easy ? 'Cubby is tired. Let him lean back in an obtuse angle!' : 'Cubby is tired. Make an obtuse angle!');
      }, action: function (G) { var r = G.r; return r.kind === 'wing' ? 'Fly!' : r.beam === 'parallel' ? 'Roll!' : 'Light it!'; },
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r;
        if (r.kind === 'wing') return ['Her body is the mirror. Light the glass on this side.', { at: 1, say: 'Near her body stays near. Far stays far.' }];
        if (r.lines) return [r.beam === 'parallel' ? 'The orange rail stays. Turn the green one.' : 'The orange beam stays. Turn the green one.', { at: 1, say: r.beam === 'parallel' ? 'Stop when both lean the same way.' : 'Stop when they would cross at a square corner.' }];
        return ['Cubby is squeezed flat! Turn the green beam up.', { at: 2, say: r.beam === 'right' ? 'Stop when he is a real square.' : r.beam === 'acute' ? 'Acute is small. Stop while he is still squeezed.' : 'Obtuse is wide. Go on until he leans back.' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, i, n = 0, far = [];
        if (r.kind === 'wing') {
          for (i = r.w - 1; i >= 0; i--) if (r.rows[0].charAt(i) === 'x') far.push(r.w - i); n = r.want.split('x').length - 1;
          return ['Count steps from her body. The top light is ' + (far.length ? far.join(' and ') : 'not') + ' away.', { at: Math.max(1, far.length), say: 'Same steps on the other side. Near stays near.' }, { at: n, say: 'Fold her wings and they match!' }];
        }
        if (r.beam === 'parallel') return ['Parallel lines lean exactly the same way.', { at: 1, say: 'Copy the lean of the orange one.' }, { at: 9, say: 'Same way apart, all along. They never, ever cross.' }];
        if (r.beam === 'perp') return ['Perpendicular means a square corner, like a page.', { at: 1, say: 'Keep turning. It still leans too much.' }, { at: 9, say: 'There! A square corner is 90 degrees.' }];
        if (r.beam === 'right') return ['A right angle is a square corner, like on a door.', { at: 1, say: 'Each turn opens it 15 degrees more.' }, { at: 6, say: 'Cubby is a square now. That is 90 degrees.' }];
        if (r.edge) return r.beam === 'acute' ? ['Acute must stay under 90. How close can we get?', { at: 5, say: '75! One more turn is 90. That is a right angle.' }] : ['Obtuse must be over 90. How small can it be?', { at: 6, say: '90 is a square corner. Not obtuse yet!' }, { at: 7, say: '105 is just past it. The smallest obtuse one!' }];
        return r.beam === 'acute' ? ['Acute is a cute little angle, under 90 degrees.', { at: 3, say: '45 is less than 90. Cubby is squeezed: acute.' }] : ['Obtuse is a wide angle, over 90 degrees.', { at: 6, say: 'Cubby is square: 90. Go past it!' }, { at: 9, say: '135 is more than 90. He leans back: obtuse.' }];
      },
      win: function (G) { var r = G.r; return r.kind === 'wing' ? 'Yes! Both sides match across the mirror line.' : r.beam === 'parallel' ? 'Yes! Parallel lines lean the same way and never cross.' : r.beam === 'perp' ? 'Yes! Perpendicular lines cross at a square corner.' : r.beam === 'right' ? 'Yes! A right angle is a square corner, 90 degrees.' : r.edge ? (r.beam === 'acute' ? 'Yes! Almost a square corner, but still smaller: acute.' : 'Yes! Just past a square corner is already obtuse.') : r.beam === 'acute' ? 'Yes! Acute is smaller than a square corner.' : 'Yes! Obtuse is wider than a square corner.'; },
      why: function (G) { var r = G.r; return r.kind === 'wing' ? 'Glass next to her body stays next to it. Glass far away is far away on the other side too.' : r.lines ? (r.beam === 'parallel' ? 'Parallel lines lean exactly the same way.' : 'Turn a quarter turn from the first beam: that is a square corner.') : r.edge ? 'A square corner is neither. Acute stops just before it. Obtuse starts just after it.' : 'Is Cubby a square? Smaller is acute, wider is obtuse.'; },
      steps: function (G, slip) {
        var r = G.r, out = [];
        if (r.kind === 'wing') { (slip ? r.trap : r.want).split('|').forEach(function (s, y) { s.split('').forEach(function (ch, x) { if (ch === 'x') out.push({ tap: 'c' + (y + 1) + (x + 1) }); }); }); return out; }
        var goal = slip ? r.trap : r.goal, span = r.lines ? 180 : 195, n = ((goal - r.start) % span + span) % span / 15; if (!r.lines) n = (goal - r.start) / 15; else if (n > 6) n -= 12;
        return n > 0 ? [{ tap: 'more', times: n }] : [{ tap: 'less', times: -n }];
      },
      check: function (r, d) { return r.kind === 'wing' ? d.key === r.want : r.fits(d.a); }, trap: function (r, d) { return r.kind === 'wing' ? d.key === r.trap : d.a === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 76), flash = false, now = -1, C = 11.5, cells = [], lit = [];
        var X0 = 50, Y0 = 86, L = 37, A = [30, 62], B = [70, 62], dir = function (a) { return [Math.cos(a * RAD), -Math.sin(a * RAD)]; };
        if (r.kind === 'wing') {
          var CY = 63, gx = function (x) { return 52.4 + x * C + C / 2; }, gy = function (y) { return CY - r.h * C / 2 + y * C + C / 2; }, stroke = null, swept = 0;
          var flip = function (x, y) { lit[y][x] = !lit[y][x]; d.moved = true; flash = false; sound(lit[y][x] ? 'pop' : 'tick'); };
          for (var y = 0; y < r.h; y++) { lit.push([]); for (var x = 0; x < r.w; x++) (function (x, y) { lit[y].push(false); var c = X.g(st.sprite({ id: 'c' + (y + 1) + (x + 1), html: '', w: C - 0.4, h: C - 0.4, x: gx(x), y: gy(y), z: 6, label: 'Glass in row ' + (y + 1) + ', ' + (x + 1) + ' from her body', tap: X.act(function (sp) { if (Date.now() - swept < 120) return; flip(x, y); sp.pop(); }) })); c.el.style.touchAction = 'none'; cells.push(c); })(x, y); }
          // a finger that sweeps over the glass lights every pane on its way (or puts them out, if the first one was lit)
          var pane = function (e) { var q = st.toUnits(e.clientX, e.clientY), i = Math.floor((q.x - 52.4) / C), j = Math.floor((q.y - (CY - r.h * C / 2)) / C); return i >= 0 && i < r.w && j >= 0 && j < r.h ? [i, j] : null; };
          st.el.addEventListener('pointerdown', function (e) { var q = X.started() && !X.won() && !st.locked && !X.demo ? pane(e) : null; stroke = q ? { from: q, on: !lit[q[1]][q[0]], go: false } : null; });
          st.el.addEventListener('pointermove', function (e) { if (!stroke) return; var q = pane(e); if (!stroke.go && q && q[0] === stroke.from[0] && q[1] === stroke.from[1]) return; var hit = false; [stroke.go ? null : stroke.from, q].forEach(function (c) { if (c && lit[c[1]][c[0]] !== stroke.on) { flip(c[0], c[1]); cells[c[1] * r.w + c[0]].pop(); hit = true; } }); stroke.go = true; if (hit) { X.draw(); st.changed(); } });
          ['pointerup', 'pointercancel'].forEach(function (t) { st.el.addEventListener(t, function () { if (stroke && stroke.go) swept = Date.now(); stroke = null; }, true); });
        } else {
          var turn = function (dv) { return function () { var a = d.a + dv; if (r.lines) a = (a + 180) % 180; else if (a < 0 || a > 180) { sound('no'); return; } d.a = a; d.moved = true; flash = false; sound(!r.lines && a === 90 ? 'ding' : 'tick'); }; };
          X.key('less', '↻ turn', 26, 40, false, 'Turn the beam the other way', turn(-15), 4.6, 107); X.key('more', 'turn ↺', 74, 40, true, 'Turn the beam', turn(15), 4.6, 107);
          var cx0 = r.lines ? B[0] : X0, cy0 = r.lines ? B[1] : Y0;
          K.touch(st, { x: 2, y: 36, w: 96, h: 58, z: 5, on: function () { return X.started() && !X.won(); }, value: function () { return d.a; }, inc: 'more', dec: 'less', dir: 'turn', at: function () { if (flash && r.lines) return null; var q = d.a * RAD, l = r.lines ? 18 : L; return [cx0 + Math.cos(q) * l, cy0 - Math.sin(q) * l]; }, want: function (x, y) { var a = Math.atan2(cy0 - y, x - cx0) * 180 / Math.PI; if (r.lines) return Math.round(((a + 360) % 180) / 15) * 15 % 180; if (a < -90) a = 180; return Math.max(0, Math.min(180, Math.round(a / 15) * 15)); } });
        }
        X.play({ html: '<svg viewBox="-13 -24 26 26" style="width:100%;height:100%;overflow:visible">' + cubby(-11, 0, 0, 90, 22, {}) + '</svg>', w: 34, h: 34, x: 50, y: 62, label: 'Cubby, a square jelly', onTap: function () { sound('toot'); fx.boom(st, 'bubble', 50, 58, { n: 12, colors: ['#c8fff0', '#57dcc4', '#ffffff'] }); } });
        // a slide from one place to another inside the picture. With calm motion it is simply there
        var slide = function (x0, y0, x1, y1, ms, body) { return '<g transform="translate(' + n2(x1) + ' ' + n2(y1) + ')">' + (fx.calm ? '' : '<animateTransform attributeName="transform" type="translate" from="' + n2(x0) + ' ' + n2(y0) + '" to="' + n2(x1) + ' ' + n2(y1) + '" dur="' + ms + 'ms" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .7 1"/>') + body + '</g>'; };
        // Cubby's wagon: an axle as long as the rails are apart where it starts, turned to stand across them
        var wagon = function (len, lean, mood, k) { return '<g transform="rotate(' + -lean + ') scale(' + n2(k || 1) + ')">' + D.rect(-6, -len / 2 - 1.6, 12, len + 3.2, '#8a5a34', 2, 'stroke="#5e3818" stroke-width=".6"') + D.rect(-4.6, -len / 2 + 1, 9.2, Math.max(2, len - 2), '#c98d57', 1.4) + [[-3.4, -1], [3.4, -1], [-3.4, 1], [3.4, 1]].map(function (q) { return D.circ(q[0], q[1] * len / 2, 1.9, '#3b4a93', 'stroke="#dfe6ff" stroke-width=".7"'); }).join('') + '</g>' + '<g transform="scale(' + n2(k || 1) + ')">' + cubby(-4.6, 4.6, 0, 90, 9.2, { plain: true, mood: mood }) + '</g>'; };
        var cross = function () { var p = dir(r.fixed), q = dir(d.a), den = p[0] * q[1] - p[1] * q[0]; if (Math.abs(den) < 1e-6) return null; var t = ((B[0] - A[0]) * q[1] - (B[1] - A[1]) * q[0]) / den; return [A[0] + p[0] * t, A[1] + p[1] * t]; };
        var pin = function (x, y, c, k) { return D.circ(x, y, 2.6 / (k || 1), '#ffffff', 'stroke="' + c + '" stroke-width="' + 1.1 / (k || 1) + '"'); };
        var lines = function () {
          var p = dir(r.fixed), q = dir(d.a), run = flash || X.won(), far = run ? 400 : 18, x = run ? cross() : null, s = '', k = 1, mx = 0, my = 0, gapAt = Math.abs((B[0] - A[0]) * Math.sin(r.fixed * RAD));
          if (x) { var xs = [A[0], B[0], x[0]], ys = [A[1], B[1], x[1]], x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys); k = Math.min(1, 78 / Math.max(1, x1 - x0), 44 / Math.max(1, y1 - y0)); mx = k < 1 || y0 < 40 || y1 > 92 || x0 < 6 || x1 > 94 ? 50 - (x0 + x1) / 2 * k : 50 - 50 * k; my = k < 1 || y0 < 40 || y1 > 92 ? 66 - (y0 + y1) / 2 * k : 62 - 62 * k; }
          var T = function (z) { return [z[0] * k + mx, z[1] * k + my]; };
          if (run && r.beam === 'parallel' && !x) for (var i = -5; i <= 5; i++) { var c = [50 + p[0] * i * 11, 62 + p[1] * i * 11], nx = -p[1] * gapAt / 2, ny = p[0] * gapAt / 2; s += D.line(n2(c[0] - nx * 1.12), n2(c[1] - ny * 1.12), n2(c[0] + nx * 1.12), n2(c[1] + ny * 1.12), '#8a5a34', 2.2, 'opacity=".85" stroke-linecap="round"'); }
          s += beam(A[0] - p[0] * far, A[1] - p[1] * far, A[0] + p[0] * far, A[1] + p[1] * far, FIX, k) + beam(B[0] - q[0] * far, B[1] - q[1] * far, B[0] + q[0] * far, B[1] + q[1] * far, TURN, k) + pin(A[0], A[1], FIX, k) + pin(B[0], B[1], TURN, k);
          s = '<g transform="translate(' + n2(mx) + ' ' + n2(my) + ') scale(' + n2(k) + ')">' + s + '</g>';
          if (r.beam === 'parallel') {
            if (!run) s += '<g class="k-bob">' + '<g transform="translate(50 91)">' + wagon(11, 90, d.moved ? 'happy' : 'sad', 0.8) + '</g></g>';
            else if (!x) s += slide(50 - p[0] * 26, 62 - p[1] * 26, 50 + p[0] * 12, 62 + p[1] * 12, 1500, wagon(gapAt, r.fixed, 'happy', 1));
            else {
              // the rails come together: the wagon rolls towards the crossing until there is no room for it
              var m = T([50, 62]), z = T(x), dx = m[0] - z[0], dy = m[1] - z[1], far2 = Math.hypot(dx, dy); if (far2 < 3) { dx = 0; dy = -1; } else { dx /= far2; dy /= far2; } var from = Math.max(far2, 27), h = Math.atan2(-dy, dx) / RAD, tx = Math.max(20, Math.min(80, z[0] - dx * 13)), ty = Math.max(40, Math.min(95, z[1] - dy * 12 + 1.6));
              s += P.glow(z[0], z[1], 7, '#ff8a5c', 0.9) + D.circ(n2(z[0]), n2(z[1]), 1.8, '#ff8a5c', 'stroke="#ffffff" stroke-width=".6"') + slide(z[0] + dx * from, z[1] + dy * from, z[0] + dx * 13, z[1] + dy * 13, 900, '<g class="k-shake">' + wagon(Math.max(6, Math.min(16, gapAt * k * 0.62)), h, 'wow', 0.9) + '</g>') + D.text(n2(tx), n2(ty), 'they cross!', 4.6, '#ffffff', 'middle', '#a8431c');
            }
          } else if (run && x) {
            // one little Cubby in each of the four corners
            var o = T(x), lo = Math.min(r.fixed, d.a), hi = Math.max(r.fixed, d.a), w = hi - lo, ok = w === 90; [[lo, hi], [hi, lo + 180], [lo + 180, hi + 180], [hi + 180, lo + 360]].forEach(function (g) { s += cubby(o[0], o[1], g[0], g[1], 11, { plain: true, more: ok ? 'class="k-pop"' : 'class="k-shake"', mood: ok ? 'happy' : g[1] - g[0] < 90 ? 'wow' : 'sleep' }); }); s += D.circ(n2(o[0]), n2(o[1]), 1.5, '#ffffff');
          } else if (run) s += plate(50, 88, 'they never cross', true);
          else s += '<g class="k-bob">' + cubby(45, 95, 0, 90, 10, { plain: true, mood: 'happy' }) + '</g>';
          return s;
        };
        var corner = function () {
          var a = d.a, q = dir(a), help = X.teach >= 2 || X.help || X.won(), s = '', won = X.won(), kindOf = a === 90 ? 'right' : a < 90 ? 'acute' : 'obtuse';
          if (won) s += P.glow(50, 74, 46, GLOW, 0.5);
          s += D.oval(X0, Y0 + 5.6, 24, 1.8, 'rgba(8,12,34,.4)') + beam(X0, Y0, X0 + L, Y0, FIX) + beam(X0, Y0, X0 + q[0] * (won ? 60 : L), Y0 + q[1] * (won ? 60 : L), TURN);
          s += cubby(X0, Y0, 0, a, 22, { mood: won ? 'happy' : null, gem: won ? X.pick() : null, more: won ? 'class="k-bob"' : '' });
          // his own shape when nobody squeezes him: a square to compare with
          if (X.teach >= 1 || X.help) s += D.path('M' + X0 + ' ' + (Y0 - 22) + 'h22v22', 'none', 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.8 1.3" opacity=".9"');
          s += D.rect(X0 - 2, Y0, 4, 7, '#b0741c', 1) + D.rect(X0 - 5, Y0 + 5.4, 10, 2, '#e2a93b', 1) + D.circ(X0, Y0, 3.2, '#e2a93b', 'stroke="#fff3c4" stroke-width=".7"') + D.circ(X0, Y0, 1.3, '#ffffff');
          if (help) s += plate(X0 + 35, Y0 - 34, 'acute', a > 0 && kindOf === 'acute') + plate(X0, Y0 - 45.500, 'right', kindOf === 'right') + plate(X0 - 35, Y0 - 34, 'obtuse', a < 180 && kindOf === 'obtuse');
          if (help && a > 0) s += D.text(X0 - 15, Y0 + 7, a + '°', 5.4, GLOW, 'middle', '#1b2550');
          if (!won && !X.solo) { var c = [X0 + (1 + q[0]) * 11, Y0 + q[1] * 11]; if (a > 0 && a <= 45) s += D.text(c[0] + 19, Y0 - 6 + q[1] * 5, 'Eep!', 4.6, '#ffffff', 'middle', '#1f7f8e'); if (a >= 135) s += D.text(c[0] - 3, c[1] - (a > 155 ? 9 : 13), 'Aaah...', 4.6, '#ffffff', 'middle', '#1f7f8e'); }
          return s;
        };
        // the butterfly: her body is the mirror line. fold: the lit half turned over onto the other side
        var bug = function (mood) { var t = CY - r.h * C / 2, b = CY + r.h * C / 2; return D.path('M49.400 ' + (t - 1) + 'q-1 -6 -6 -7.500M50.600 ' + (t - 1) + 'q1 -6 6 -7.500', 'none', 'stroke="#ffd9ef" stroke-width=".8" stroke-linecap="round"') + D.circ(43.2, t - 8.6, 1.2, '#ff8ac0') + D.circ(56.8, t - 8.6, 1.2, '#ff8ac0') + D.rect(47.8, t + 1, 4.4, b - t + 1, '#b04a8c', 2.2, 'stroke="#ffd9ef" stroke-width=".5"') + D.line(50, t + 7, 50, b, '#9fe0ff', 0.7, 'stroke-dasharray="2 1.4"') + D.circ(50, t + 1, 4.4, '#d96bb0', 'stroke="#ffd9ef" stroke-width=".5"') + P.face(50, t + 0.4, 0.78, mood); };
        var glass = function (x, y, on, i, bad) { var c = LAMPS[(i * 2) % 5]; return D.rect(n2(x + 0.3), n2(y + 0.3), C - 0.6, C - 0.6, on ? c : 'rgba(120,140,210,.22)', 2.2, 'stroke="' + (bad ? '#ff8a5c' : on ? '#ffffff' : '#9fb0ee') + '" stroke-width="' + (bad ? 1.2 : 0.5) + '"' + (on ? '' : ' stroke-dasharray="1.4 1"')) + (on ? D.path('M' + n2(x + 2) + ' ' + n2(y + 4.6) + 'q.4 -2.400 3 -2.700', 'none', 'stroke="#ffffff" stroke-width=".9" stroke-linecap="round" opacity=".85"') : '') + (bad ? D.path('M' + n2(x + 5) + ' ' + n2(y + 1) + 'l-1.500 3.500 3 1.500 -2 4', 'none', 'stroke="#ffffff" stroke-width=".6"') : ''); };
        var wings = function () {
          var s = '', x, y, top = CY - r.h * C / 2, want = r.want.split('|'), won = X.won(), half = '', other = '';
          for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++) { half += glass(47.6 - (r.w - x) * C, top + y * C, r.rows[y].charAt(x) === 'x', y); if (won) other += glass(52.4 + x * C, top + y * C, lit[y][x], y); }
          s += P.glow(50, CY, 40, '#ff9fd8', won ? 0.55 : 0.25);
          if (won) s += '<style>@keyframes mzl{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.35)}}.mzl{transform-origin:50px ' + CY + 'px;animation:mzl .5s ease-in-out 5}</style><g class="' + (fx.calm ? '' : 'k-bob') + '"><g class="' + (fx.calm ? '' : 'mzl') + '">' + half + other + '</g>' + bug('happy') + D.pic(X.pick(), 50, top - 10, 8) + '</g>';
          else { s += half + bug(flash ? 'wow' : d.moved ? 'happy' : 'sad'); if (flash) s += '<style>@keyframes mzf{0%{transform:scaleX(1)}100%{transform:scaleX(-1)}}.mzf{transform-origin:50px ' + CY + 'px;transform:scaleX(-1);animation:mzf .8s ease-in-out}</style><g opacity=".5" class="mzf">' + half + '</g>'; }
          cells.forEach(function (sp, i) { var cy = Math.floor(i / r.w), cx = i % r.w, on2 = lit[cy][cx], bad = flash && on2 !== (want[cy].charAt(cx) === 'x'); sp.set({ html: won ? '' : '<svg viewBox="0 0 ' + C + ' ' + C + '" style="width:100%;height:100%;cursor:pointer">' + glass(0, 0, on2, cy, bad) + '</svg>', w: C - 0.4, h: C - 0.4 }); });
          d.key = lit.map(function (row) { return row.map(function (v) { return v ? 'x' : '.'; }).join(''); }).join('|');
          return s;
        };
        return {
          draw: function () { V.set(X.started() ? '<defs><clipPath id="mzc"><rect x="0" y="24" width="100" height="75.500"/></clipPath></defs><g clip-path="url(#mzc)">' + crystals(X, now) + (r.kind === 'wing' ? wings() : r.lines ? lines() : corner()) + '</g>' : ''); },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || flash) return null;
            if (r.kind === 'wing') { var want = r.want.split('|'), i; for (i = 0; i < cells.length; i++) { var cy = Math.floor(i / r.w), cx = i % r.w; if (lit[cy][cx] !== (want[cy].charAt(cx) === 'x')) return [cells[i].x + 3, cells[i].y + 7]; } return null; }
            return r.fits(d.a) ? null : !d.moved ? [cx0 + Math.cos(d.a * RAD) * (r.lines ? 18 : L) + 2, cy0 - Math.sin(d.a * RAD) * (r.lines ? 18 : L) + 6] : r.lines && ((r.goal - d.a) % 180 + 180) % 180 > 90 ? [32, 114] : !r.lines && d.a > r.goal ? [32, 114] : [80, 114];
          },
          miss: function () {
            flash = true; fx.shake(st, 0.7);
            if (r.kind === 'wing') X.say(X.solo ? 'She only spins in a circle! The wings do not match yet.' : 'Fold her wing over. The cracked glass does not match!');
            else if (r.lines) { X.say(r.beam === 'parallel' ? (X.solo ? 'Crunch! The wagon is stuck.' : 'Crunch! The rails come together. Parallel ones never do.') : !cross() ? 'These two never cross at all. We need a crossing!' : X.solo ? 'Hey! These corners are not square.' : 'Two are squeezed, two lean back. No square corners yet!'); if (r.beam === 'parallel') X.sk.after(900, function () { if (flash) { sound('chop'); fx.shake(st, 1); } }); }
            else if (r.edge && d.a !== 90 && (r.beam === 'acute' ? d.a < 90 : d.a > 90)) X.say(X.solo ? 'Right kind, but not as close as it can get.' : r.beam === 'acute' ? 'Acute, yes! But it can open more and still be acute.' : 'Obtuse, yes! But it can close more and still be obtuse.');
            else X.say(X.solo ? 'Look at Cubby. Is he squeezed, square or leaning back?' : d.a === 90 ? 'Cubby is a perfect square. That is a right angle!' : d.a < 90 ? 'Cubby is squeezed! Smaller than a square corner is acute.' : 'Cubby leans way back! Wider than a square corner is obtuse.');
            X.later(5200, function () { flash = false; X.say(X.askFor()); });
          },
          win: function () {
            flash = false; if (!X.demo) { (X.memo.lit = X.memo.lit || {})[X.index] = true; now = X.index; } var c = LAMPS[X.index % 6], lx = 50 + (X.index - (X.total - 1) / 2) * 17;
            X.say(r.kind === 'wing' ? 'Up she goes! Both wings match.' : r.beam === 'parallel' ? 'Choo choo! The rails never meet.' : r.beam === 'perp' ? 'Four square corners, four happy Cubbies!' : r.beam === 'right' ? 'Ta-da! Cubby is square.' : r.beam === 'acute' ? 'Squished, and proud of it!' : 'Aaah. That is a comfy angle.');
            fx.boom(st, 'spark', 50, r.kind === 'wing' ? 60 : 66, { n: 26, colors: [GLOW, '#ffffff', c] }); X.sk.after(500, function () { sound('ding'); fx.boom(st, 'star', lx, 32, { n: 16, colors: [c, '#ffffff'] }); });
            if (X.index === X.total - 1) fx.finale(X, LAMPS);
          }
        };
      }
    });
  });
})();
