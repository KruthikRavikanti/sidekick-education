/* Sidekick game shell: mirror. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ mirror
     Mirror Maze, for symmetry, lines and angles. Three jobs in a hall of light:

       wing: ['x.', 'xx', '.x']       half of a glass butterfly is lit. The child lights the other half so the two
                                      sides match across the mirror line. trap: the rows of the known slip.
       beam: 'parallel', fixed: 30    a laser crosses the hall at 30 degrees. The child turns a second laser, 15
       beam: 'perp', fixed: 30        degrees a tap, until the two are parallel (or meet at a square corner).
       beam: 'right' | 'acute' | 'obtuse'   two rays from one point: turn one to make that kind of angle.
       beam: 'acute', edge: true      the BIGGEST acute angle the laser can make (75), or with 'obtuse' the SMALLEST
                                      obtuse one (105): one click either side of a square corner, so only one answer fits.
                                      trap: the angle of the second laser in the known slip.

     A miss plays out: the mirror folds the wing over and the tiles that do not match flash; two lasers that are not
     parallel are run on until they cross; an angle is checked against a square corner. The game starts with play:
     pick a gem and polish it three times (`play: false` skips it).

     Round keys: wing (2 to 4 rows of 2 or 3 tiles) and trap (rows); or beam, fixed (a multiple of 15) and trap (angle);
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), gems (six emoji).
     Plain 'acute' and 'obtuse' have many right answers, so on the last round use them with edge: true. */
  S.shell.add('mirror', function (spec) {
    return K.build('mirror', spec, {
      picks: ['💎', '⭐', '🌟', '💖', '💛', '🪙'], pickKey: 'gems', pickLabel: 'Pick this gem', lines: ['Pick a gem!', 'Polish it! Tap 3 times.'], intro: 'Pick a gem. Polish it!',
      host: '🧑‍🔧', hostLabel: 'The light keeper', bg: 'linear-gradient(#1f2d3a 0%, #2c4257 100%)', emoji: '💎', done: 'Every gem is lit!', last: 'Last hall. You can do it!',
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
      say: function (G) { var r = G.r; return r.kind === 'wing' ? 'Tap tiles on the other side to light them. Both sides must match.' : r.lines ? 'Drag the green laser to turn it. Make the two ' + (r.beam === 'parallel' ? 'parallel: they must never cross.' : 'perpendicular: they must cross at a square corner.') : 'Drag the green laser to turn it. Make ' + (r.beam === 'right' ? 'a right angle.' : r.edge ? (r.beam === 'acute' ? 'the biggest acute angle you can.' : 'the smallest obtuse angle you can.') : r.beam === 'acute' ? 'an acute angle.' : 'an obtuse angle.'); },
      ask: function (G) { var r = G.r; return r.kind === 'wing' ? 'Finish the other wing!' : r.beam === 'parallel' ? 'Make the lasers parallel!' : r.beam === 'perp' ? 'Make a square corner crossing!' : r.beam === 'right' ? 'Make a right angle!' : r.edge ? (r.beam === 'acute' ? 'Make the BIGGEST acute angle you can!' : 'Make the SMALLEST obtuse angle you can!') : r.beam === 'acute' ? 'Make an acute angle!' : 'Make an obtuse angle!'; }, action: 'Light it!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r;
        if (r.kind === 'wing') return ['The dotted line is a mirror. Tap tiles on this side.', { at: 1, say: 'Both wings must match, like a real butterfly.' }];
        if (r.lines) return ['The orange laser stays still. Turn the green one.', { at: 1, say: r.beam === 'parallel' ? 'Stop when both lean the same way.' : 'Stop when they would make a square corner.' }];
        return ['The blue dots show a square corner. Turn the green laser.', { at: 1, say: r.beam === 'right' ? 'Stop right on the square corner.' : r.beam === 'acute' ? 'Acute is smaller. Stop before the square corner.' : 'Obtuse is wider. Go past the square corner.' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, i, n = 0, far = [];
        if (r.kind === 'wing') {
          for (i = r.w - 1; i >= 0; i--) if (r.rows[0].charAt(i) === 'x') far.push(r.w - i); n = r.want.split('x').length - 1;
          return ['Count steps from the mirror. The top light is ' + (far.length ? far.join(' and ') : 'not') + ' away.', { at: Math.max(1, far.length), say: 'Same steps on the other side. Near stays near.' }, { at: n, say: 'Fold it on the line and the wings match!' }];
        }
        if (r.beam === 'parallel') return ['Parallel lines lean exactly the same way.', { at: 1, say: 'Copy the lean of the orange one.' }, { at: 9, say: 'Like train tracks: they never, ever cross.' }];
        if (r.beam === 'perp') return ['Perpendicular means a square corner, like a page.', { at: 1, say: 'Keep turning. It still leans too much.' }, { at: 9, say: 'There! A square corner is 90 degrees.' }];
        if (r.beam === 'right') return ['A right angle is a square corner, like on a door.', { at: 1, say: 'Each turn opens it 15 degrees more.' }, { at: 6, say: 'Straight up! That is 90 degrees.' }];
        if (r.edge) return r.beam === 'acute' ? ['Acute must stay under 90. How close can we get?', { at: 5, say: '75! One more turn is 90. That is a right angle.' }] : ['Obtuse must be over 90. How small can it be?', { at: 6, say: '90 is a square corner. Not obtuse yet!' }, { at: 7, say: '105 is just past it. The smallest obtuse one!' }];
        return r.beam === 'acute' ? ['Acute is a cute little angle, under 90 degrees.', { at: 3, say: '45 is less than 90. It fits inside a square corner.' }] : ['Obtuse is a wide angle, over 90 degrees.', { at: 6, say: 'This is the square corner, 90. Go past it!' }, { at: 9, say: '135 is more than 90. Nice and wide.' }];
      },
      win: function (G) { var r = G.r; return r.kind === 'wing' ? 'Yes! Both sides match across the mirror line.' : r.beam === 'parallel' ? 'Yes! Parallel lines lean the same way and never cross.' : r.beam === 'perp' ? 'Yes! Perpendicular lines cross at a square corner.' : r.beam === 'right' ? 'Yes! A right angle is a square corner, 90 degrees.' : r.edge ? (r.beam === 'acute' ? 'Yes! Almost a square corner, but still smaller: acute.' : 'Yes! Just past a square corner is already obtuse.') : r.beam === 'acute' ? 'Yes! Acute is smaller than a square corner.' : 'Yes! Obtuse is wider than a square corner.'; },
      why: function (G) { var r = G.r; return r.kind === 'wing' ? 'A tile next to the mirror line stays next to it. A tile far from the line is far on the other side too.' : r.lines ? (r.beam === 'parallel' ? 'Parallel lines lean exactly the same way.' : 'Turn a quarter turn from the first laser: that is a square corner.') : r.edge ? 'A square corner is neither. Acute stops just before it. Obtuse starts just after it.' : 'Compare with a square corner. Smaller is acute, bigger is obtuse.'; },
      steps: function (G, slip) {
        var r = G.r, out = [];
        if (r.kind === 'wing') { (slip ? r.trap : r.want).split('|').forEach(function (s, y) { s.split('').forEach(function (ch, x) { if (ch === 'x') out.push({ tap: 'c' + (y + 1) + (x + 1) }); }); }); return out; }
        var goal = slip ? r.trap : r.goal, span = r.lines ? 180 : 195, n = ((goal - r.start) % span + span) % span / 15; if (!r.lines) n = (goal - r.start) / 15; else if (n > 6) n -= 12;
        return n > 0 ? [{ tap: 'more', times: n }] : [{ tap: 'less', times: -n }];
      },
      check: function (r, d) { return r.kind === 'wing' ? d.key === r.want : r.fits(d.a); }, trap: function (r, d) { return r.kind === 'wing' ? d.key === r.trap : d.a === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, gem = null, flash = false, C = 11.5, cells = [], lit = [];
        var hall = X.g(st.sprite({ html: '', w: 100, h: 66, x: 50, y: 60, z: 3, label: 'The hall of light' })); hall.el.style.pointerEvents = 'none';
        if (r.kind === 'wing') {
          var gx = function (x) { return 50 + 1 + x * C + C / 2; }, gy = function (y) { return 60 - r.h * C / 2 + y * C + C / 2; };
          for (var y = 0; y < r.h; y++) { lit.push([]); for (var x = 0; x < r.w; x++) (function (x, y) { lit[y].push(false); cells.push(X.g(st.sprite({ id: 'c' + (y + 1) + (x + 1), html: '', w: C - 0.6, h: C - 0.6, x: gx(x), y: gy(y), z: 6, label: 'Tile in row ' + (y + 1) + ', ' + (x + 1) + ' from the mirror', tap: X.act(function (sp) { lit[y][x] = !lit[y][x]; d.moved = true; flash = false; sound(lit[y][x] ? 'pop' : 'tick'); sp.pop(); }) }))); })(x, y); }
        } else {
          var turn = function (dv) { return function () { var a = d.a + dv; if (r.lines) a = (a + 180) % 180; else if (a < 0 || a > 180) { sound('no'); return; } d.a = a; d.moved = true; flash = false; sound('tick'); }; };
          X.key('less', '↻ turn', 26, 40, false, 'Turn the laser the other way', turn(-15), 4.6); X.key('more', 'turn ↺', 74, 40, true, 'Turn the laser', turn(15), 4.6);
          var cx0 = r.lines ? 68 : 40, cy0 = r.lines ? 60 : 75;
          K.touch(st, { x: 4, y: 28, w: 92, h: 62, z: 5, on: function () { return X.started() && !X.won(); }, value: function () { return d.a; }, inc: 'more', dec: 'less', dir: 'turn', at: function () { var q = d.a * Math.PI / 180, L = r.lines ? 17 : 31; return [cx0 + Math.cos(q) * L, cy0 - Math.sin(q) * L]; }, want: function (x, y) { var a = Math.atan2(cy0 - y, x - cx0) * 180 / Math.PI; if (r.lines) return Math.round(((a + 360) % 180) / 15) * 15 % 180; if (a < -90) a = 180; return Math.max(0, Math.min(180, Math.round(a / 15) * 15)); } });
        }
        gem = X.play({ emoji: X.pick(), size: 14, x: 50, y: 62, label: 'The gem', onTap: function () { st.burst(50, 50, ['✨']); } });
        var prize = X.g(st.sprite({ emoji: X.pick(), size: 7, x: 90, y: 33, z: 6 })); prize.el.style.pointerEvents = 'none';
        return {
          picked: function () { prize.set({ emoji: X.pick() }); },
          draw: function () {
            var out = '', x, y;
            if (r.kind === 'wing') {
              var top = 33 - r.h * C / 2;
              out += '<line x1="50" y1="' + (top - 4) + '" x2="50" y2="' + (top + r.h * C + 4) + '" stroke="#9fe0ff" stroke-width=".9" stroke-dasharray="2 1.4"/>';
              for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++) { var on = r.rows[y].charAt(x) === 'x', lx = 49 - (r.w - x) * C; out += '<rect x="' + (lx + 0.3) + '" y="' + (top + y * C + 0.3) + '" width="' + (C - 0.6) + '" height="' + (C - 0.6) + '" rx="1.6" fill="' + (on ? '#ffd45c' : '#3a5068') + '" stroke="#9fb6c9" stroke-width=".3"/>'; }
              hall.set({ html: X.started() ? '<svg viewBox="0 0 100 66" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 66 });
              var want = r.want.split('|');
              cells.forEach(function (sp, i) { var cy = Math.floor(i / r.w), cx = i % r.w, on2 = lit[cy][cx], bad = flash && on2 !== (want[cy].charAt(cx) === 'x'); sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:1.6cqw;background:' + (bad ? '#ff8a5c' : on2 ? '#ffd45c' : '#3a5068') + ';border:.4cqw ' + (on2 ? 'solid' : 'dashed') + ' #9fb6c9;cursor:pointer"></div>', w: C - 0.6, h: C - 0.6 }); });
              d.key = lit.map(function (row) { return row.map(function (v) { return v ? 'x' : '.'; }).join(''); }).join('|');
              return;
            }
            var ray = function (cx, cy, a, len, both, color) { var q = a * Math.PI / 180, dx = Math.cos(q) * len, dy = -Math.sin(q) * len; return '<line x1="' + (both ? cx - dx : cx) + '" y1="' + (both ? cy - dy : cy) + '" x2="' + (cx + dx) + '" y2="' + (cy + dy) + '" stroke="' + color + '" stroke-width="1.3" stroke-linecap="round"/>'; };
            if (r.lines) { var L = flash || X.won() ? 60 : 17; out += ray(32, 33, r.fixed, L, true, '#ff8a5c') + ray(68, 33, d.a, L, true, '#7ef0a0') + '<circle cx="32" cy="33" r="1.6" fill="#fff"/><circle cx="68" cy="33" r="1.6" fill="#fff"/>'; }
            else { out += ray(40, 48, 0, 34, false, '#ff8a5c') + ray(40, 48, d.a, 34, false, '#7ef0a0'); if (d.a > 0) { var q = d.a * Math.PI / 180; out += '<path d="M52 48 A12 12 0 ' + (d.a > 180 ? 1 : 0) + ' 0 ' + (40 + 12 * Math.cos(q)).toFixed(2) + ' ' + (48 - 12 * Math.sin(q)).toFixed(2) + '" fill="none" stroke="#ffd45c" stroke-width=".8"/>'; } if (X.teach >= 1 || X.help) out += '<path d="M40 41 h7 v7" fill="none" stroke="#9fe0ff" stroke-width=".6" stroke-dasharray="1.2 1"/>'; out += '<circle cx="40" cy="48" r="1.8" fill="#fff"/>'; if (X.teach >= 2 || X.help) out += K.txt(64, 60, d.a + '°', 4.6, '#ffd45c'); }
            hall.set({ html: X.started() ? '<svg viewBox="0 0 100 66" style="width:100%;height:100%;overflow:hidden">' + out + '</svg>' : '', w: 100, h: 66 });
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            if (r.kind === 'wing') { var want = r.want.split('|'), i; for (i = 0; i < cells.length; i++) { var cy = Math.floor(i / r.w), cx = i % r.w; if (lit[cy][cx] !== (want[cy].charAt(cx) === 'x')) return [cells[i].x + 3, cells[i].y + 7]; } return null; }
            return r.fits(d.a) ? null : r.lines && ((r.goal - d.a) % 180 + 180) % 180 > 90 ? [32, 113] : [80, 113];
          },
          miss: function () {
            flash = true; hall.shake();
            if (r.kind === 'wing') X.say(X.solo ? 'The two sides do not match yet.' : 'Fold it at the mirror line. The orange tiles do not match!');
            else if (r.lines) X.say(X.solo ? 'Not yet. Watch where the beams go.' : r.beam === 'parallel' ? 'Look! Run them on and they cross. Parallel lines never cross.' : 'They do not cross at a square corner.');
            else if (r.edge && d.a !== 90 && (r.beam === 'acute' ? d.a < 90 : d.a > 90)) X.say(X.solo ? 'Right kind, but not as close as it can get.' : r.beam === 'acute' ? 'That is acute, but it can open wider and still be acute.' : 'That is obtuse, but it can close up more and still be obtuse.');
            else X.say(X.solo ? 'Check it against a square corner.' : d.a === 90 ? 'That is exactly a square corner: a right angle.' : d.a < 90 ? 'That is smaller than a square corner: acute.' : 'That is wider than a square corner: obtuse.');
            X.later(4800, function () { flash = false; X.say(X.askFor()); });
          },
          win: function () { flash = false; prize.spin(); st.burst(90, 26, ['✨', '⭐', '✨']); X.say('The gem lights up!'); }
        };
      }
    });
  });
})();
