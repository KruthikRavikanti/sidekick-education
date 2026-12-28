/* Sidekick game shell: toys. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, INK = K.INK;

  /* ------------------------------------------------------------------ toys
     Back in Place, for slides, turns and flips. The toys came alive and have to be back on their outlines before
     the door opens. The child moves one toy with six keys: left, right, up, down, a quarter turn to the right and
     a flip (left side to right side).

       shape: [[0,0],[0,1],[0,2],[1,2]]     the toy's squares (the first one is its head), in a box up to 4 by 4
       at: [1, 1]                           where its box starts: squares from the left, squares from the top
       moves: ['R3', 'D2']                  what puts it back in place: R, L, U, D with a count, T (turn), F (flip)
       trap: ['R2', 'D3']                   the moves the known slip makes
       rule: true                           the outline is hidden and the ask gives the slide as a rule:
                                            "x + 3, y − 2". (x is left and right, y is up and down, up is plus.)

     A miss plays out: the toy freezes where it is, shows it does not fit, and hops back to the start. The game
     starts with play: pick a toy and wind it up three times (`play: false` skips it). Teaching fades: round 1 says
     the moves in words and a hand points at the next key, round 2 points until the first tap, then nothing.

     Round keys: shape, at, moves, trap, rule; teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), toys (six emoji).
     The room is 8 squares wide and 6 tall. A toy that would leave the room stays at the wall. */
  var W = 8, H = 6, KEYS = { R: 'right', L: 'left', U: 'up', D: 'down', T: 'turn', F: 'flip' };
  function box(c) { var w = 0, h = 0; c.forEach(function (p) { w = Math.max(w, p[0] + 1); h = Math.max(h, p[1] + 1); }); return [w, h]; }
  function clamp(s) { var b = box(s.c); s.x = Math.max(0, Math.min(W - b[0], s.x)); s.y = Math.max(0, Math.min(H - b[1], s.y)); return s; }
  function step(s, k) {
    var b = box(s.c), c = s.c, x = s.x, y = s.y;
    if (k === 'right') x += 1; else if (k === 'left') x -= 1; else if (k === 'up') y -= 1; else if (k === 'down') y += 1;
    else if (k === 'turn') c = c.map(function (p) { return [b[1] - 1 - p[1], p[0]]; }); else if (k === 'flip') c = c.map(function (p) { return [b[0] - 1 - p[0], p[1]]; });
    return clamp({ c: c, x: x, y: y });
  }
  function taps(moves) { var out = []; moves.forEach(function (m) { var k = KEYS[m.charAt(0)], n = +m.slice(1) || 1; if (!k) return; for (var i = 0; i < n; i++) out.push(k); }); return out; }
  function run(s, moves) { taps(moves).forEach(function (k) { s = step(s, k); }); return s; }
  function key(s) { return s.c.map(function (p) { return (p[0] + s.x) + '.' + (p[1] + s.y); }).sort().join(' '); }
  function look(s) { return s.c.map(function (p) { return p[0] + '.' + p[1]; }).sort().join(' '); }
  S.shell.add('toys', function (spec) {
    var words = function (moves) { return moves.map(function (m) { var n = +m.slice(1) || 1; return { R: n + ' right', L: n + ' left', U: n + ' up', D: n + ' down', T: 'turn', F: 'flip' }[m.charAt(0)]; }).join(', then '); };
    return K.build('toys', spec, {
      picks: ['🧸', '🤖', '🦖', '🚀', '🦄', '🐙'], pickKey: 'toys', pickLabel: 'Play with this toy', lines: ['Pick your toy!', 'Wind it up! Tap 3 times.'], intro: 'Pick a toy. Wind it up!',
      host: '🚪', hostLabel: 'The door. Someone is coming!', bg: 'linear-gradient(#fef3d7 0%, #f8dcc0 100%)', emoji: '🧸', done: 'Every toy is back in place!', last: 'Last toy. You can do it!', askSize: 4.1,
      read: function (o, name) {
        var cell = function (p) { return Array.isArray(p) && p.length === 2 && p.every(function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v <= 3; }); }, mv = function (m) { return Array.isArray(m) && m.length && m.every(function (q) { return typeof q === 'string' && /^([RLUD][1-7]|T|F)$/.test(q); }); };
        if (!Array.isArray(o.shape) || o.shape.length < 2 || o.shape.length > 6 || !o.shape.every(cell) || !Array.isArray(o.at) || !(o.at[0] >= 0 && o.at[0] < W && o.at[1] >= 0 && o.at[1] < H) || !mv(o.moves) || !mv(o.trap)) fail('toys', name + ' needs `shape`, `at`, `moves` and `trap`');
        var s0 = clamp({ c: o.shape, x: o.at[0], y: o.at[1] }), goal = run(s0, o.moves), bad = run(s0, o.trap);
        if (key(goal) === key(s0) || key(bad) === key(goal) || key(bad) === key(s0) || taps(o.moves).length > 14 || taps(o.trap).length > 18) fail('toys', name + ': the moves must leave the start, and the `trap` must end somewhere else again');
        var dx = 0, dy = 0; o.moves.forEach(function (m) { var n = +m.slice(1) || 0, c = m.charAt(0); dx += c === 'R' ? n : c === 'L' ? -n : 0; dy += c === 'U' ? n : c === 'D' ? -n : 0; });
        var has = function (c) { return o.moves.indexOf(c) >= 0 ? c : ''; };   // kind: a lesson picks another round that needs the same thing, a turn or a flip
        return { kind: o.rule ? null : has('T') + has('F'), s0: s0, goal: goal, goalKey: key(goal), trapKey: key(bad), startKey: key(s0), moves: o.moves, trapMoves: o.trap, rule: !!o.rule, dx: dx, dy: dy, tools: o.moves.concat(o.trap).some(function (m) { return m === 'T' || m === 'F'; }) };
      },
      data: function (G) { return { key: G.r.startKey }; },
      say: function (G) { return G.r.rule ? 'Swipe the toy. x is left and right. y is up and down. Do both parts of the rule.' : G.r.tools ? 'Get the toy onto its outline. Swipe to slide it. Turn it or flip it if you need to.' : 'Swipe the toy onto its outline.'; },
      ask: function (G) { var r = G.r, sg = function (v) { return v < 0 ? ' − ' + (-v) : ' + ' + v; }; return r.rule ? 'Rule: x' + sg(r.dx) + ',  y' + sg(r.dy) + (G.teach >= 2 ? '. That is ' + words(r.moves) + '.' : '') : G.teach >= 2 ? 'Back in place: ' + words(r.moves) + '!' : 'Quick! Back onto the outline!'; }, action: 'Freeze!',
      win: function (G) { var t = G.r.moves.map(function (m) { var n = +m.slice(1) || 1; return { R: n + ' right', L: n + ' left', U: n + ' up', D: n + ' down', T: 'a quarter turn', F: 'a flip' }[m.charAt(0)]; }).join(', then '); return 'Yes! ' + t.charAt(0).toUpperCase() + t.slice(1) + ' did it.'; },
      why: function (G) { var r = G.r; return r.rule ? 'x moves it left and right. y moves it up and down. Plus y is UP.' : r.moves.indexOf('F') >= 0 ? 'Turning cannot do this one. It is a mirror picture: it needs a flip.' : r.tools ? 'A quarter turn swaps tall and wide. Look where the head ends up.' : 'Count the squares over, then the squares up or down.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r; return r.rule ? ['x is left and right. The arrows slide the toy.', { at: Math.abs(r.dx), say: 'y is up and down. Now do that part.' }] : ['⟳ turns the toy. ⇄ flips it. Arrows slide it.', { at: taps(r.moves).length, say: 'It covers the blue outline. That is its place!' }]; },
      lesson: function (G) {
        var r = G.r, at = 0, out = [], left = r.moves.slice(), sg = function (v) { return v < 0 ? ' − ' + (-v) : ' + ' + v; };
        if (r.rule) return ['x' + sg(r.dx) + ': x goes sideways. ' + (r.dx < 0 ? 'Minus is left' : 'Plus is right') + ', so ' + Math.abs(r.dx) + (r.dx < 0 ? ' left.' : ' right.'), { at: Math.abs(r.dx), say: 'y' + sg(r.dy) + ': y goes up and down. ' + (r.dy < 0 ? 'Minus is down' : 'Plus is up') + ', so ' + Math.abs(r.dy) + (r.dy < 0 ? ' down.' : ' up.') }];
        while (left.length) {
          var m = left.shift(), c = m.charAt(0);
          if (c === 'T' && left[0] === 'T') { left.shift(); out.push({ at: at, say: 'The outline is upside down. Two quarter turns do that.' }); at += 2; }
          else if (c === 'T') { out.push({ at: at, say: 'The outline lies on its side. A quarter turn does that.' }); at += 1; }
          else if (c === 'F') { out.push({ at: at, say: 'The outline is a mirror picture. Only a flip does that.' }); at += 1; }
          else { out.push({ at: at, say: left.some(function (q) { return /T|F/.test(q); }) ? 'Slide it over.' : 'Now it faces the right way. Slide it home.' }); at += +m.slice(1); while (left.length && /[RLUD]/.test(left[0])) at += +left.shift().slice(1); }
        }
        return out.concat([{ at: at, say: 'New place, same toy. Its size and shape never change.' }]);
      },
      steps: function (G, slip) { return taps(slip ? G.r.trapMoves : G.r.moves).map(function (k) { return { tap: k }; }); },
      check: function (r, d) { return d.key === r.goalKey; }, trap: function (r, d) { return d.key === r.trapKey; },
      ready: function (r, d) { return d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, s = r.s0, ghost = null, done = 0, plan = taps(r.moves), C = 10.2, OX = 9.2, OY = 1.5;
        var room = X.g(st.sprite({ html: '', w: 100, h: 67, x: 50, y: 59, z: 3, label: 'The playroom' })); room.el.style.pointerEvents = 'none';
        X.play({ emoji: X.pick(), size: 15, x: 50, y: 62, label: 'Your toy', onTap: function (n, sp) { sp.spin(); st.burst(50, 52, ['⚙️']); } });
        var go = function (k) { return function () { var n = step(s, k); if (key(n) === key(s) && look(n) === look(s)) { sound('no'); return; } s = n; ghost = null; if (plan[done] === k) done += 1; else done = -99; d.moved = key(s) !== r.startKey || look(s) !== look(r.s0); sound(k === 'turn' || k === 'flip' ? 'ding' : 'tick'); }; };
        var kw = r.tools ? 15 : 22.5, names = r.tools ? ['left', 'right', 'up', 'down', 'turn', 'flip'] : ['left', 'right', 'up', 'down'], face = { left: '←', right: '→', up: '↑', down: '↓', turn: '⟳', flip: '⇄' }, tips = { left: 'One square left', right: 'One square right', up: 'One square up', down: 'One square down', turn: 'A quarter turn to the right', flip: 'Flip it left to right' };
        var kx = function (i) { return r.tools ? 9.5 + i * 16.2 : 14 + i * 24; };
        K.touch(st, { x: 8, y: 25, w: 84, h: 74, z: 8, on: function () { return X.started() && !X.won(); }, left: 'left', right: 'right', up: 'up', down: 'down', tap: r.tools ? function (x, y) { var cx = Math.floor((x - OX) / C) - s.x, cy = Math.floor((y - 25.5 - OY) / C) - s.y; return s.c.some(function (p) { return p[0] === cx && p[1] === cy; }) ? 'turn' : null; } : null });   // a tap turns the toy, but only a tap on the toy
        names.forEach(function (k, i) { X.key(k, face[k], kx(i), kw, k === 'turn' || k === 'flip', tips[k], go(k), 6.4, 110, 13); });
        var cells = function (q, fill, stroke, dash, head) { return q.c.map(function (p, i) { var x = OX + (p[0] + q.x) * C, y = OY + (p[1] + q.y) * C; return '<rect x="' + (x + 0.5) + '" y="' + (y + 0.5) + '" width="' + (C - 1) + '" height="' + (C - 1) + '" rx="1.6" fill="' + fill + '" stroke="' + stroke + '" stroke-width=".6"' + (dash ? ' stroke-dasharray="1.8 1.2"' : '') + '/>' + (i === 0 ? (head ? K.txt(x + C / 2, y + C / 2 + 2.4, head, 6.6) : '<circle cx="' + (x + C / 2) + '" cy="' + (y + C / 2) + '" r="1.5" fill="' + stroke + '"/>') : ''); }).join(''); };
        return {
          draw: function () {
            var out = '<rect x="' + OX + '" y="' + OY + '" width="' + W * C + '" height="' + H * C + '" rx="2" fill="#fffdf7" stroke="' + K.LINE + '" stroke-width=".6"/>', i, outline = !r.rule || X.help || X.won();
            for (i = 1; i < W; i++) out += '<line x1="' + (OX + i * C) + '" y1="' + OY + '" x2="' + (OX + i * C) + '" y2="' + (OY + H * C) + '" stroke="rgba(31,45,58,.12)" stroke-width=".3"/>';
            for (i = 1; i < H; i++) out += '<line x1="' + OX + '" y1="' + (OY + i * C) + '" x2="' + (OX + W * C) + '" y2="' + (OY + i * C) + '" stroke="rgba(31,45,58,.12)" stroke-width=".3"/>';
            if (r.rule) out += K.txt(OX + W * C / 2, OY + H * C + 3.6, 'x: left and right', 2.8, '#5c6b78') + K.txt(4.6, OY + 6, 'y', 3.2, '#5c6b78') + K.txt(4.6, OY + 10.4, '↑ +', 2.8, '#5c6b78');
            if (r.rule) out += cells(r.s0, 'none', '#adb5bd', true, '');
            if (outline) out += cells(r.goal, X.won() ? '#d3f9d8' : 'rgba(77,171,247,.12)', '#1c7ed6', true, '');
            if (ghost) out += cells(ghost, 'rgba(255,107,107,.25)', '#e03131', true, '');
            out += cells(s, '#ffd45c', INK, false, X.pick());
            room.set({ html: X.started() ? '<svg viewBox="0 0 100 67" style="width:100%;height:100%">' + out + '</svg>' : '', w: 100, h: 67 });
            d.key = key(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || done < 0 || done >= plan.length) return null; var i = names.indexOf(plan[done]); return i < 0 ? null : [kx(i) + 3, 118]; },
          miss: function () { ghost = s; s = r.s0; done = 0; d.moved = false; X.say(X.solo ? 'Not on the outline! Back to the start.' : r.rule ? 'Not there! x is left and right, y is up and down. Back to the start.' : 'It does not fit the outline! Back to the start.'); X.later(5200, function () { ghost = null; X.say(X.askFor()); }); },
          win: function () { st.burst(50, 50, ['✨', X.pick()]); X.say('Frozen in place. Just in time!'); }
        };
      }
    });
  });
})();
