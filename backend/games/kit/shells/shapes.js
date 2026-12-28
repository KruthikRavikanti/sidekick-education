/* Sidekick game shell: shapes. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ shapes
     A pegboard and a stretchy band, for shapes. The child makes a shape pet: tap pegs and the band stretches
     round them, in the order tapped. A robot asks for a pet by its properties ("4 sides. 4 square corners.") and
     the child builds one. Any shape with those properties is right, wherever it sits and whatever its size, so a
     tilted square is still a square. When the pet is right it gets eyes and bounces.

       want: { sides: 4, right: 4, equal: true, tilt: true }
           sides   how many sides (3 to 6)
           right   how many square corners, exactly (leave out if it does not matter)
           equal   true: all sides the same length
           tilt    true: no side may run straight across or straight up (a shape standing on a corner)
       sample: [[col, row], ...]   one shape that is right (the robot's own answer, and where the hand points)
       trap:   [[col, row], ...]   the shape made in the known slip

     The board is 6 pegs across and 5 down; [0, 0] is the top left peg. Tapping a peg in the band again takes it out.
     A miss plays out: the robot inspects the pet out loud ("5 sides! I want 4.") and its count stays on screen.
     The game starts with play, before any question: pick a band color and stretch it round three pegs (`play:
     false` skips it). Something to keep: every pet made joins the row at the top.

     Teaching fades. `teach: 2` (round 1): the robot counts sides and square corners as the child builds, and square
     corners are marked. `teach: 1` (round 2): sides only. After that nothing is counted until a miss.

     Round keys: want, sample, trap, teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no free play), rounds (3 to 6).
     The last round is the solo one and may be { alt: [...] }. */
  var COLS = 6, ROWS = 5;
  function look(pts) {            // what shape do these pegs make, in order?
    var n = pts.length, i, v = [];
    for (i = 0; i < n; i++) {     // drop pegs that sit on a straight line between their neighbours
      var a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
      if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) !== 0) v.push(b);
    }
    var out = { sides: v.length, right: 0, equal: true, tilt: true, ok: v.length >= 3, v: v, corners: [] }, m = v.length, area = 0, first = null;
    if (!out.ok) return out;
    var cross = function (p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); };
    var hit = function (p1, p2, p3, p4) { var d1 = cross(p3, p4, p1), d2 = cross(p3, p4, p2), d3 = cross(p1, p2, p3), d4 = cross(p1, p2, p4); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); };
    for (i = 0; i < m; i++) {
      var p = v[(i + m - 1) % m], q = v[i], s = v[(i + 1) % m], len = (s[0] - q[0]) * (s[0] - q[0]) + (s[1] - q[1]) * (s[1] - q[1]);
      if ((p[0] - q[0]) * (s[0] - q[0]) + (p[1] - q[1]) * (s[1] - q[1]) === 0) { out.right += 1; out.corners.push(i); }
      if (first === null) first = len; else if (len !== first) out.equal = false;
      if (s[0] === q[0] || s[1] === q[1]) out.tilt = false;
      area += q[0] * s[1] - s[0] * q[1];
      for (var j = i + 2; j < m; j++) if (!(i === 0 && j === m - 1) && hit(q, s, v[j], v[(j + 1) % m])) out.ok = false;
    }
    if (area === 0) out.ok = false;
    return out;
  }
  function fits(w, L) { return L.ok && L.sides === w.sides && (w.right == null || L.right === w.right) && (!w.equal || L.equal) && (!w.tilt || L.tilt); }

  function shapes(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('shapes', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], used = [], band = 0, BANDS = ['#e2543f', '#f6b93b', '#3f93d2', '#3fb66b', '#8a5bd6', '#ff7eb6'];
    var pegsOk = function (list) { return Array.isArray(list) && list.length >= 3 && list.length <= 8 && list.every(function (p) { return Array.isArray(p) && p[0] % 1 === 0 && p[1] % 1 === 0 && p[0] >= 0 && p[0] < COLS && p[1] >= 0 && p[1] < ROWS; }) && new Set(list.map(String)).size === list.length; };
    var idOf = function (p) { return 'peg' + (p[1] * COLS + p[0] + 1); };

    function read(o, name) {
      var w = o.want;
      if (!w || !(w.sides >= 3 && w.sides <= 6)) fail('shapes', name + ' needs `want`: { sides: 3 to 6, right, equal, tilt }');
      if (!pegsOk(o.sample) || !fits(w, look(o.sample))) fail('shapes', name + ' needs a `sample` of pegs that makes the shape asked for');
      if (!pegsOk(o.trap) || fits(w, look(o.trap))) fail('shapes', name + ' needs a `trap` of pegs that does not make the shape asked for');
      return { want: w, sample: o.sample, trap: o.trap };
    }
    // what a tutor would say while the hand plays the same kind of round
    function tell(r) {
      var w = r.want, n = w.sides, p = r.sample, L = look(p), k = Math.abs(p[1][0] - p[0][0]) || Math.abs(p[1][1] - p[0][1]), nums = ['1', '2', '3', '4', '5', '6'].slice(0, n).join(', ');
      if (w.right == null) return ['Every peg you tap is one corner of the pet.', { at: 1, say: n + ' corners make ' + n + ' sides. So tap ' + n + ' pegs.' }, { at: 99, say: 'Run round the band: ' + nums + '. ' + n + ' sides!' }];
      if (n === 3 && w.right === 1 && w.tilt) {
        var i = L.corners[0], q = L.v[i], way = function (t) { var x = Math.abs(t[0] - q[0]), y = t[1] - q[1], a = x, b = Math.abs(y), c; while (b) { c = a % b; a = b; b = c; } return [x / a, Math.abs(y) / a, y > 0 ? 'down' : 'up']; }, s1 = way(L.v[(i + 2) % 3]), s2 = way(L.v[(i + 1) % 3]);
        return ['It has one square corner, but no side lies flat.', { at: 1, say: 'One side goes ' + s1[0] + ' over, ' + s1[1] + ' ' + s1[2] + '. The other: ' + s2[0] + ' over, ' + s2[1] + ' ' + s2[2] + '.' }, { at: 99, say: s1[0] === s1[1] ? 'Same steps, the other way. A square corner!' : 'Swap the two numbers and the corner is square!' }];
      }
      if (n === 3) return w.right ? ['A right triangle has one square corner.', { at: 1, say: 'Go straight down, then straight across.' }, { at: 99, say: 'That corner is square, like the corner of a page.' }] : ['No square corner this time. Lean both sides, like a tent.', { at: 99, say: 'No little square shows up. All 3 corners are pointy.' }];
      if (w.right === 0) return ['4 sides that match, but no square corner.', { at: 1, say: 'Lean every side. Use the same steps each time.' }, { at: 99, say: 'Same sides, no square corners. It is a rhombus!' }];
      if (w.tilt) return [w.equal ? 'A square can stand on its tip. It is still a square.' : 'A rectangle can lean. It is still a rectangle.', { at: 1, say: 'Every corner stays square when it tips over.' }, { at: 99, say: w.equal ? '4 same sides and 4 square corners. A square!' : '4 square corners. Leaning did not change them.' }];
      return [w.equal ? 'All the sides must be the same. Go ' + k + ' pegs across.' : 'A square corner fits the corner of a page.', { at: 2, say: w.equal ? 'Now ' + k + ' down, ' + k + ' back and ' + k + ' up. All the same!' : 'Straight across, straight down, straight back.' }, { at: 99, say: w.equal ? '4 same sides and 4 square corners. A square!' : 'See the little squares? All 4 corners are square.' }];
    }
    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      var r = read(o, name), w = r.want, onDone = null, onMissed = null, again = false, begun = false, me = null; if (!demo) used[index] = o;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var gate0 = !demo && index === 0 && !solo && spec.play !== false;
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('shapes', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askText = str(o.ask || ((w.equal ? w.sides + ' same sides.' : w.right == null ? 'Make a pet with ' + w.sides + ' sides!' : w.sides + ' sides.') + (w.right != null ? ' ' + (w.right === 0 ? 'No' : w.right) + ' square corner' + (w.right === 1 ? '.' : 's.') : '') + (w.tilt ? ' Tilted!' : '')));
      var madeText = !o.ask && w.right == null && !w.equal && !w.tilt ? w.sides + ' sides.' : askText;   // what the win says
      var tapAll = function (list) { return list.map(function (p) { return { tap: idOf(p) }; }); };
      var steps = function (list) { return (gate0 && !again ? [{ tap: 'pick1' }, { tap: 'peg1' }, { tap: 'peg2' }, { tap: 'peg8' }, { tap: 'go' }] : []).concat(tapAll(list)); };
      me = {
        askNow: function () { return askText; }, gated: gate0, opening: 5, comeBack: function () { if (gate0 && !begun) return; again = true; this.back = true; if (gate0) this.say = 'Tap pegs to stretch the band. Make the pet!'; }, lines: tell(r),
        how: ['Tap a peg and the band jumps to it.', { at: w.sides, say: w.right == null ? 'The robot counts the sides for you, down here.' : 'The robot counts sides and square corners, down here.' }],
        id: 'pet' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Done!', scene: 'paper', height: 122,
        say: o.say || (solo ? 'Last pet. You can do it!' : gate0 ? 'Tap pegs to stretch the band. Play first!' : 'Tap pegs to stretch the band. Make the pet!'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || 'Yes! ' + madeText),
        setup: function (stage, sk) {
          var gate = gate0 && !again, step = gate ? 0 : 2, pegs = [], won = false, wave = 0, help = again, moved = false, k, PX = function (c) { return 17.5 + c * 13; }, PY = function (rw) { return 33 + rw * 13; };
          var started = function () { return step === 2; };
          stage.block({ x: 0, y: 0, w: 100, h: 122, color: 'linear-gradient(#e8f0ff 0%, #dfe9ff 100%)', round: 0, z: 1 });
          stage.block({ x: 6, y: 25.5, w: 88, h: 67, color: '#d8a86a', border: '#8a5a2b', round: 4, z: 2 });
          stage.block({ x: 3, y: 8, w: 94, h: 15, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var host = stage.sprite({ emoji: '🤖', size: 9, x: 11, y: 15.5, z: 6, float: true, label: 'The robot' });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.5, y: 10.4, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var LINES = ['Pick a band!', 'Tap 3 pegs. Stretch it!'];
          var ask = stage.label({ id: 'ask', text: started() ? askText : LINES[step], x: 58, y: 15.5, w: 72, size: 4.2, z: 5 });
          var state = stage.sprite({ id: 'state', html: '', w: 1, h: 1, x: 1, y: 1, z: 1, data: { key: '', moved: false, started: started() } }); state.el.style.pointerEvents = 'none';
          var art = stage.sprite({ html: '', w: 100, h: 67, x: 50, y: 59, z: 3, label: 'The band' }); art.el.style.pointerEvents = 'none';
          var note = stage.sprite({ html: '', w: 62, h: 11, x: 37, y: 104, z: 8, label: 'What the robot counts' }); note.el.style.pointerEvents = 'none';
          var artSvg = function () {
            // the picture uses the stage's own units, shifted up by 25.5
            var c = BANDS[band], L = pegs.length >= 3 ? look(pegs) : null, pts = pegs.map(function (p) { return PX(p[0]) + ',' + (PY(p[1]) - 25.5); }).join(' '), out = '', i;
            if (pegs.length >= 3) out += '<polygon points="' + pts + '" fill="' + c + '" fill-opacity="' + (won ? 0.85 : 0.28) + '" stroke="' + c + '" stroke-width="1.6" stroke-linejoin="round"/>';
            else if (pegs.length === 2) out += '<polyline points="' + pts + '" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round"/>';
            if (L && L.ok && (teach >= 2 || help)) L.corners.forEach(function (ci) { var q = L.v[ci], m = L.v.length, a = L.v[(ci + m - 1) % m], b = L.v[(ci + 1) % m], u = function (t) { var d = Math.sqrt((t[0] - q[0]) * (t[0] - q[0]) + (t[1] - q[1]) * (t[1] - q[1])); return [(t[0] - q[0]) / d * 3.2, (t[1] - q[1]) / d * 3.2]; }, ua = u(a), ub = u(b), x = PX(q[0]), y = PY(q[1]) - 25.5;
              out += '<path d="M' + (x + ua[0]) + ' ' + (y + ua[1]) + ' L' + (x + ua[0] + ub[0]) + ' ' + (y + ua[1] + ub[1]) + ' L' + (x + ub[0]) + ' ' + (y + ub[1]) + '" fill="none" stroke="' + K.LINE + '" stroke-width=".6"/>'; });
            if (won && L) { var cx = 0, cy = 0; L.v.forEach(function (p) { cx += PX(p[0]); cy += PY(p[1]) - 25.5; }); cx /= L.v.length; cy /= L.v.length;
              out += '<circle cx="' + (cx - 2.6) + '" cy="' + (cy - 1) + '" r="2" fill="#fff"/><circle cx="' + (cx + 2.6) + '" cy="' + (cy - 1) + '" r="2" fill="#fff"/><circle cx="' + (cx - 2.3) + '" cy="' + (cy - .8) + '" r=".9" fill="#1f2d3a"/><circle cx="' + (cx + 2.9) + '" cy="' + (cy - .8) + '" r=".9" fill="#1f2d3a"/><path d="M' + (cx - 2.2) + ' ' + (cy + 2.6) + ' q2.2 2 4.4 0" fill="none" stroke="#1f2d3a" stroke-width=".7" stroke-linecap="round"/>'; }
            for (i = 0; i < COLS * ROWS; i++) { var on = pegs.some(function (p) { return p[1] * COLS + p[0] === i; }); out += '<circle cx="' + PX(i % COLS) + '" cy="' + (PY(Math.floor(i / COLS)) - 25.5) + '" r="' + (on ? 2.3 : 1.5) + '" fill="' + (on ? c : '#6b4226') + '" stroke="' + (on ? INK : 'none') + '" stroke-width=".5"/>'; }
            return '<svg viewBox="0 0 100 67" style="width:100%;height:100%">' + out + '</svg>';
          };
          var tapPeg = function (cr) { return function () {
            if (won || step === 0) return;
            var at = -1; pegs.forEach(function (p, i) { if (p[0] === cr[0] && p[1] === cr[1]) at = i; });
            if (at >= 0) { pegs.splice(at, 1); sound('tick'); } else { if (pegs.length >= 8) { sound('no'); return; } pegs.push(cr); sound('pop'); }
            moved = true; wave += 1; if (started()) ask.set(askText); draw();
          }; };
          for (k = 0; k < COLS * ROWS; k++) stage.sprite({ id: 'peg' + (k + 1), html: '<div style="width:100%;height:100%;cursor:pointer"></div>', w: 11, h: 11, x: PX(k % COLS), y: PY(Math.floor(k / COLS)), z: 6, label: 'A peg', tap: tapPeg([k % COLS, Math.floor(k / COLS)]) });
          var clear = stage.sprite({ id: 'clear', html: tile('✖ Clear', false, 4), w: 26, h: 12, x: 84, y: 104, z: 9, hidden: gate, label: 'Take the band off', tap: function () { if (won || !pegs.length) return; pegs = []; moved = false; wave += 1; ask.set(started() ? askText : LINES[step]); draw(); sound('tick'); } });
          // free play ends with a big button, once a band is on three pegs
          var go = gate ? stage.sprite({ id: 'go', html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#ffd45c;border:.4cqw solid ' + K.EDGE + ';border-radius:99px;box-shadow:0 1cqw 0 ' + K.EDGE + ';font:700 4.6cqw/1 Fredoka,sans-serif;color:' + INK + ';cursor:pointer">Make a pet! 🐾</div>', w: 70, h: 13, x: 50, y: 104, z: 12, hidden: true, label: 'Start making pets', tap: function () {
            if (step !== 1 || pegs.length < 3) return; step = 2; begun = true; pegs = []; moved = false; go.hide(); clear.show(); sound('ding'); feel('🤖'); ask.set(askText); draw(); if (made[index].started) made[index].started();
          } }) : null;
          var dots = [];
          if (gate) BANDS.forEach(function (c, i) {
            dots.push(stage.sprite({ id: 'pick' + (i + 1), html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:50%;background:transparent;border:1.6cqw solid ' + c + ';box-shadow:0 .8cqw 0 ' + K.EDGE + ', inset 0 0 0 .5cqw ' + INK + ';outline:.5cqw solid ' + INK + ';cursor:pointer"></div>', w: 12, h: 12, x: 11.5 + i * 15.4, y: 104, z: 12, label: 'Pick this band', tap: function () {
              if (step !== 0) return; band = i; step = 1; dots.forEach(function (d) { d.hide(); }); sound('ding'); feel('😀'); ask.set(LINES[1]); draw();
            } }));
          });
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === undefined ? '⚪' : '🐾', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Pet ' + (k + 1) });
          var mark = function (good) { if (!demo && tally[index] === undefined) tally[index] = good; };
          var hand = stage.sprite({ emoji: '👆', size: 8, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            art.set({ html: artSvg(), w: 100, h: 67 });
            var L = pegs.length >= 3 ? look(pegs) : null, show = started() && L && L.ok && (teach >= 1 || help);
            note.set({ html: show ? '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:#fffdf7;border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw;font:700 3.5cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + L.sides + ' sides' + (teach >= 2 || help ? ' · ' + L.right + ' square corner' + (L.right === 1 ? '' : 's') : '') + '</div>' : '', w: 62, h: 11 });
            if (go) { if (step === 1 && pegs.length >= 3) go.show(); else go.hide(); }
            state.data.key = pegs.map(String).join(';'); state.data.moved = moved && pegs.length >= 3; state.data.started = started(); state.data.fits = pegs.length >= 3 && fits(w, look(pegs));
            var at = null;
            if (!solo && !won) {
              if (step === 0) at = [15, 111];
              else if (step === 1) at = pegs.length >= 3 ? [70, 111] : (function () { var want = [[0, 0], [1, 0], [1, 1]][pegs.length]; return [PX(want[0]) + 3, PY(want[1]) + 6]; })();
              else if (teach >= 2 ? !state.data.fits : !pegs.length) { var next = r.sample.filter(function (p) { return !pegs.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }); })[0]; if (next && (teach >= 2 || !pegs.length)) at = [PX(next[0]) + 3, PY(next[1]) + 6]; }
            }
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();

          onMissed = function () {
            if (won) return;
            var mine = (wave += 1), L = look(pegs);
            mark(false); sound('no'); help = true; feel('🧐'); host.shake(); art.shake(); draw();
            ask.set(solo ? 'Not that pet!' : !L.ok ? 'The band is crossed!' : L.sides !== w.sides ? L.sides + ' sides! I want ' + w.sides + '.' : w.right != null && L.right !== w.right ? L.right + ' square corner' + (L.right === 1 ? '' : 's') + '! I want ' + w.right + '.' : w.equal && !L.equal ? 'The sides are not the same!' : 'It is not tilted!');
            sk.after(4200, function () { if (mine !== wave || won) return; ask.set(askText); });
          };
          onDone = function () {
            won = true; wave += 1; help = true; mark(sk.round.attempts <= 1); feel('🎉'); sound('yes'); hand.hide(); draw(); art.pop();
            var sticker = stage.get('star' + index); if (sticker && !demo) sticker.set({ emoji: '🐾' }).pop();
            stage.burst(50, 58, ['✨', '🐾', '💚']);
            ask.set('A new pet! ' + madeText);
            if (demo) return; K.cheer(stage, sk, K.streak(tally, index), 50, 30);
            if (index === total - 1) sk.after(1700, function () { var first = tally.filter(function (x) { return x === true; }).length; ask.set('So many pets! ' + first + ' of ' + total + ' first try.'); stage.burst(72, 6, ['🎉', '🐾', '⭐']); sk.confetti(); });
          };
        },
        check: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.fits); },
        solution: function () { return steps(r.sample); },
        mistakes: [{ tag: tag, when: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.key === r.trap.map(String).join(';')); },
          say: str(o.why || 'Count the sides. Check every corner.'),
          steps: function () { return steps(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var d = stage.get('state'); return !!(d && d.data.started && d.data.moved); }
      };
      return me;
    }
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (x, j) { read(x, 'the last round, variant ' + (j + 1)); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for the lesson: the same kind of question, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = rounds.slice(i + 1, last).concat(pool);
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return JSON.stringify(o.want); }) || by(function (o) { var w = o.want; return w.right + '' + !!w.equal + !!w.tilt; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🔷', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🐾', rounds: made };
  }
  S.shell.add('shapes', shapes);
})();
