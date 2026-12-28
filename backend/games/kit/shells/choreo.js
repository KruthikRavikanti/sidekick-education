/* Sidekick game shell: choreo. A dance crew on a rooftop at sundown, filmed by a drone straight above (grade 8). It sits on core.js, look.js, pieces.js.
   The floor is 12 by 12 tiles, (0, 0) in the middle. A dance move is a slide, a turn or a flip, and the crew holds its shape. Every number below is in tiles.
   A move:  { slide: [4, -1] }   { turn: 90, at: [0, 0] } (plus is counterclockwise)   { flip: 'v', at: 1 } (the line x = 1)   { flip: 'h', at: 0 } (the line y = 0)
   Five kinds of round:
     pole: [[-4, 1], [1, 1]], move, trap: [6]              a glow pole from one corner to the next. Stretch the landing pole to the length it will have.
     pole: [[-4, 1], [-1, 1], [-4, 5]], move, trap: [4, 3] two poles from the same corner. Lengths must come out whole (3, 4, 5 slants are fine).
     fan: 40, at: [-3, 0], base: 0, move, trap: 140        a folding fan. Each fold is 10 degrees. Open the landing fan as wide as the first one.
     lanes: [[-5, 3], [-1, 3]], space: 2, move, trap: [2, 1]  a lane of dancers and a second lane `space` to its left. Set both ends of the landing lane.
                                                           held: 1  only one end is loose, the other has landed right (a first round; then trap[0] is `space` too).
     steps: [[-4, 1], [-2, 1], [-4, 4]], moves: [m, m?], trap: [m, m?], given: 1    write the step cards (1 or 2) that take the crew to the teal marks. given: 1 locks card 1.
     spin: [2, 5], turn: 90, trap: [5, -2]                 a dancer on the end of an arm. Put the light where the turn round (0, 0) will land.
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), crews (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PI = Math.PI;
  var no = function (t) { K.fail('choreo', t); };
  var SKIN = ['#8d5a3b', '#f0c3a0', '#c68a5e', '#5e3a26', '#e2ab82'], HAIR = ['#1d1a22', '#3b2419', '#7a3b1b', '#26202e'], TEAL = '#2de2c5', SAND = '#ffd9a0';

  // one person seen from the drone: shadow, arms, shoulders, a cap with its brim. turn 0 looks up the screen
  var mate = function (x, y, s, c, turn, hands, i, more) {
    var sk = SKIN[i % 5], o = D.oval(x + 1.5 * s, y + 1.5 * s, 3.1 * s, 2 * s, 'rgba(15,0,18,.42)');
    (hands || []).forEach(function (h) { o += D.line(x, y, h[0], h[1], P.dark(c, 0.15), 1.5 * s) + D.line((x + h[0]) / 2, (y + h[1]) / 2, h[0], h[1], sk, 1.15 * s) + D.circ(h[0], h[1], 0.72 * s, sk); });
    return '<g ' + (more || '') + '>' + o + '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (turn || 0).toFixed(1) + ') scale(' + s + ')">' + D.oval(0, 0, 2.9, 1.5, c) + D.oval(-0.5, -0.4, 2, 0.7, '#ffffff', 'opacity=".25"') + D.circ(0, 0, 1.5, HAIR[i % 4]) + (i % 3 === 1 ? D.circ(0, 0.5, 0.75, HAIR[i % 4]) + D.circ(0, 1.5, 0.8, HAIR[i % 4]) : '<path d="M-1.2 -.5q1.2 -2.6 2.4 0z" fill="' + P.dark(c, 0.35) + '"/>' + D.circ(0, 0.1, 1.2, P.light(c, 0.12)) + D.circ(0, 0.1, 0.25, P.dark(c, 0.3))) + '</g></g>';
  };
  // the roof pigeon. It has opinions
  var bird = function (x, y, s, turn, cool) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + turn + ') scale(' + s + ')">' + D.oval(0.8, 0.9, 1.6, 2.4, 'rgba(15,0,18,.4)') + '<path d="M-.8 1.8h1.6l.7 2.6h-3z" fill="#5d6b86"/>' + D.oval(0, 0, 1.6, 2.4, '#8b9ab8') + '<path d="M-1.6 -.6q-1 2 .7 3.2zM1.6 -.6q1 2 -.7 3.2z" fill="#6c7a98"/>' + D.circ(0, -2.5, 1.05, '#4d8a86') + '<path d="M-.35 -3.4h.7l-.35 1.2z" transform="translate(0 -.9)" fill="#ffb627"/>' + (cool ? D.rect(-1.1, -3.1, 2.2, 0.7, '#111', 0.2) : D.circ(-0.55, -2.8, 0.2, '#fff') + D.circ(0.55, -2.8, 0.2, '#fff')) + '</g>'; };

  var T = K.look('choreo', { sound: 'pluck|-2', fx: 'whoosh', host: '🪩', sleek: { bg: ['#2b0d26', '#4b1733'], acc: '#ffb627', acc2: TEAL, light: false, pattern: 'none', crew: { style: 'braids', gear: 'phones', skin: '#5e3a26', top: TEAL } }, art: function (p) {
    var H = p.T, t = p.top, g = P.grad(['#a34a4a', '#7c3350', '#4a1b3f']), w = P.grad(['#54e6dd', '#1b9cc0']), i, s = g.def + w.def + D.rect(0, 0, 100, H, g.url);
    for (i = 0; i < 13; i++) s += D.rect(i * 8 + 0.2, 0, 7.6, H, i % 2 ? 'rgba(255,214,160,.05)' : 'rgba(20,0,25,.08)') + D.line(i * 8, 0, i * 8, H, 'rgba(25,3,28,.35)', 0.35);
    for (i = 0; i < 26; i++) { var q = p.rnd() * 100, r = p.rnd() * H; s += D.line(Math.floor(q / 8) * 8 + 0.4, r, Math.floor(q / 8) * 8 + 7.6, r, 'rgba(25,3,28,.32)', 0.35); }
    s += D.poly([[0, 0], [60, 0], [0, H * 0.72]], 'rgba(255,190,110,.13)') + D.poly([[0, 0], [26, 0], [0, H * 0.32]], 'rgba(255,215,140,.14)');
    // the pool down the right side, with a ring float
    s += D.rect(86, t + 31, 18, 40, '#f3dcc0', 3) + D.rect(87.6, t + 32.6, 16, 36.8, w.url, 2); for (i = 0; i < 6; i++) s += D.path('M88.5 ' + (t + 37 + i * 5.6) + 'q1.6 -1.4 3.2 0t3.2 0 3.2 0 3.2 0', 'none', 'stroke="#fff" stroke-width=".4" opacity=".5"');
    s += D.circ(94.6, t + 60, 3.2, 'none', 'stroke="#ff7a9c" stroke-width="2.4"') + D.circ(94.6, t + 60, 3.2, 'none', 'stroke="#fff" stroke-width="2.4" stroke-dasharray="2.5 2.5"');
    // plants, a speaker stack and a cooler on the left
    var pot = function (x, y, c) { var o = D.circ(x + 0.8, y + 0.9, 3.6, 'rgba(15,0,18,.4)') + D.circ(x, y, 2.4, '#d9805a'), k; for (k = 0; k < 9; k++) o += '<ellipse cx="' + x + '" cy="' + (y - 2.5) + '" rx=".95" ry="2.5" fill="' + (k % 2 ? c : P.light(c, 0.2)) + '" transform="rotate(' + k * 40 + ' ' + x + ' ' + y + ')"/>'; return o; };
    s += pot(6, t + 32, '#3f9b62') + pot(6.5, t + 92, '#4fae58') + pot(93.6, t + 91, '#58b368');
    [38.6, 84].forEach(function (y) { s += D.rect(2.6, t + y + 0.9, 9, 6.4, 'rgba(15,0,18,.4)', 1) + D.rect(2, t + y, 9, 6.4, '#241a2e', 1) + D.rect(2, t + y, 9, 1.2, '#4b3a5c', 0.6) + D.circ(4.6, t + y + 3.9, 1.6, '#120c18') + D.circ(8.6, t + y + 3.9, 1.6, '#120c18') + D.circ(4.6, t + y + 3.9, 0.6, '#ffb627') + D.circ(8.6, t + y + 3.9, 0.6, '#ffb627'); });
    // a string of bulbs over the floor
    s += D.path('M0 ' + (t + 24.4) + 'Q25 ' + (t + 29) + ' 50 ' + (t + 25) + 'T100 ' + (t + 24.4), 'none', 'stroke="#2b0d26" stroke-width=".5"'); for (i = 0; i < 12; i++) { var bx = 4 + i * 8.4, by = t + 25.4 + Math.abs(Math.sin(bx / 50 * PI)) * 1.3; s += D.circ(bx, by + 0.8, 1.9, '#ffe9a8', 'opacity=".22"') + D.circ(bx, by + 0.8, 0.75, '#fff3c4'); }
    return s;
  } });
  var CREW = { '🔥': ['#ff6a3d', 'Orange'], '⭐': ['#ffd23f', 'Yellow'], '🌙': ['#a98bff', 'Purple'], '🍉': ['#ff4d6d', 'Red'], '🌊': ['#4aa8ff', 'Blue'], '🌸': ['#ff9ad5', 'Pink'] }, crew = function (e) { return CREW[e] || CREW['🔥']; };

  // ---- moves
  var rot = function (v, a) { a = a * PI / 180; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; };
  var go = function (m, p, k) { if (k == null) k = 1; if (m.slide) return [p[0] + m.slide[0] * k, p[1] + m.slide[1] * k]; if (m.turn != null) { var q = rot([p[0] - m.at[0], p[1] - m.at[1]], m.turn * k); return [q[0] + m.at[0], q[1] + m.at[1]]; } var f = Math.cos(PI * k); return m.flip === 'v' ? [m.at + (p[0] - m.at) * f, p[1]] : [p[0], m.at + (p[1] - m.at) * f]; };
  var goAll = function (ms, p) { return ms.reduce(function (q, m) { return go(m, q); }, p); };
  var len = function (a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); };
  var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, dot = function (p) { return Array.isArray(p) && p.length === 2 && int(p[0]) && int(p[1]) && Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6; };
  var num = function (v) { return String(v).replace('-', '−'); }, spot = function (p) { return '(' + num(p[0]) + ', ' + num(p[1]) + ')'; };
  var words = function (m, long) {
    if (m.slide) { var a = m.slide[0], b = m.slide[1], o = []; if (a) o.push(Math.abs(a) + (a > 0 ? ' right' : ' left')); if (b) o.push(Math.abs(b) + (b > 0 ? ' up' : ' down')); return o.length ? 'Slide ' + o.join(', ') : 'Slide: how far?'; }
    if (m.turn != null) return m.turn === 0 ? 'Turn round ' + spot(m.at) + ': how much?' : Math.abs(m.turn) === 180 ? 'Turn 180°' + (long === false ? '' : ' round ' + spot(m.at)) : 'Turn ' + Math.abs(m.turn) + '° ' + (m.turn > 0 ? 'counterclockwise' : 'clockwise') + (long === false ? '' : ' round ' + spot(m.at));
    return 'Flip over ' + (m.at === 0 ? (m.flip === 'v' ? 'the y-axis' : 'the x-axis') : (m.flip === 'v' ? 'x = ' : 'y = ') + num(m.at));
  };
  var okMove = function (m, nm) { if (!m || !(m.slide ? m.slide.length === 2 : m.turn != null ? m.turn % 15 === 0 || Math.abs(m.turn) < 180 : /^[vh]$/.test(m.flip) && int(m.at)) || (m.turn != null && !dot(m.at))) no(nm + ' has a move that is not a slide, a turn or a flip'); return m; };

  // one smooth motion: step(k) runs with k from 0 to 1, then done()
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var icon = function (d) { return '<svg viewBox="0 0 24 24" style="width:6.4cqw;height:6.4cqw;display:block" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; };
  var IC = { l: 'M19 12H5M11 6l-6 6 6 6', r: 'M5 12h14M13 6l6 6-6 6', u: 'M12 19V5M6 11l6-6 6 6', d: 'M12 5v14M6 13l6 6 6-6', ccw: 'M5 11a7.5 7.5 0 1 1 2 6M4.500 5v6h6', cw: 'M19 11a7.5 7.5 0 1 0-2 6M19.500 5v6h-6', pl: 'M10 12H3M6 8l-4 4 4 4M21 12a3.500 3.500 0 1 1-7 0 3.500 3.500 0 1 1 7 0', pr: 'M14 12h7M18 8l4 4-4 4M10 12a3.500 3.500 0 1 1-7 0 3.500 3.500 0 1 1 7 0', pu: 'M12 10V3M8 6l4-4 4 4M15.500 17.500a3.500 3.500 0 1 1-7 0 3.500 3.500 0 1 1 7 0', pd: 'M12 14v7M8 18l4 4 4-4M15.500 6.500a3.500 3.500 0 1 1-7 0 3.500 3.500 0 1 1 7 0', line: 'M12 3v18M7 8l-4 4 4 4M17 8l4 4-4 4', lineh: 'M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4' };

  // lanes with one loose end: a round that says so, and the example that opens the game
  var held = function (G) { return !!G.r.held || (G.r.kind === 'lanes' && G.demo && G.index === 0); };
  S.shell.add('choreo', function (spec) {
    return K.build('choreo', spec, {
      picks: ['🔥', '⭐', '🌙', '🍉', '🌊', '🌸'], pickKey: 'crews', pickLabel: 'Pick this crew', lines: ['Pick your crew.', 'Drop the beat. Tap the record 3 times.'], intro: 'Pick your crew. Then tap the record 3 times.', hostLabel: 'The choreographer', emoji: '🪩', done: 'The whole block saw that.', last: 'Last move. No help this time.', askSize: 4, cheerAt: [50, 31],
      read: function (o, nm) {
        var r = { kind: o.pole ? 'pole' : o.fan != null ? 'fan' : o.lanes ? 'lanes' : o.steps ? 'steps' : o.spin ? 'spin' : '', move: o.move, trap: o.trap }, i;
        if (!r.kind) no(nm + ' needs one of pole, fan, lanes, steps, spin');
        if (r.kind === 'pole') { r.pts = o.pole; if (!o.pole.every(dot) || o.pole.length < 2 || o.pole.length > 3) no(nm + ': `pole` is a corner and 1 or 2 ends'); r.ans = o.pole.slice(1).map(function (q) { return Math.round(len(o.pole[0], q) * 1e6) / 1e6; }); if (!r.ans.every(function (v) { return int(v) && v >= 2 && v <= 8; })) no(nm + ': the lengths must be whole, 2 to 8'); }
        if (r.kind === 'fan') { r.at = o.at; r.base = o.base || 0; r.ans = [o.fan]; r.trap = [o.trap]; if (!(o.fan % 10 === 0 && o.fan >= 20 && o.fan <= 170) || !dot(o.at) || !(o.trap % 10 === 0 && o.trap > 10 && o.trap <= 180)) no(nm + ' needs `fan` and `trap` in tens and `at`'); }
        if (r.kind === 'lanes') { r.pts = o.lanes; r.space = o.space; r.held = o.held ? 1 : 0; r.ans = [o.space, o.space]; if (r.held && (!Array.isArray(o.trap) || o.trap[0] !== o.space)) no(nm + ': with `held` the first number of the trap is `space`'); if (!o.lanes.every(dot) || !(int(o.space) && o.space >= 1 && o.space <= 4)) no(nm + ' needs `lanes` and `space` 1 to 4'); }
        if (/pole|fan|lanes/.test(r.kind)) { okMove(o.move, nm); if (!Array.isArray(r.trap) || r.trap.length !== r.ans.length || r.trap.every(function (v, j) { return v === r.ans[j]; })) no(nm + ' needs a `trap` like the answer ' + r.ans); }
        if (r.kind === 'steps') { r.pts = o.steps; r.moves = o.moves; r.given = o.given || 0; if (!o.steps.every(dot) || o.steps.length !== 3 || !Array.isArray(o.moves) || !Array.isArray(o.trap) || o.trap.length !== o.moves.length) no(nm + ' needs 3 `steps` corners, `moves` and a `trap` of as many moves'); o.moves.concat(o.trap).forEach(function (m) { okMove(m, nm); }); r.goal = r.pts.map(function (q) { return goAll(o.moves, q).map(Math.round); }); r.slip = r.pts.map(function (q) { return goAll(o.trap, q).map(Math.round); }); if (!r.goal.every(dot) || String(r.goal) === String(r.slip)) no(nm + ': the crew must stay on the floor and the trap must land somewhere else'); }
        if (r.kind === 'spin') { r.p = o.spin; r.turn = o.turn; r.move = { turn: o.turn, at: [0, 0] }; if (!dot(o.spin) || !(o.turn % 90 === 0 && o.turn)) no(nm + ' needs `spin` and `turn` in quarter turns'); r.ans = go(r.move, o.spin).map(function (v) { return Math.round(v) || 0; }); if (!dot(o.trap) || String(o.trap) === String(r.ans)) no(nm + ' needs a `trap` tile'); }
        for (i in r.ans) if (r.kind !== 'spin' && r.ans[i] < 1) no(nm + ' has an answer under 1');
        return r;
      },
      data: function (G) { var r = G.r; if (r.kind === 'steps') return { c: r.moves.map(function (m, i) { return i < r.given ? store(m) : { k: 'slide', s: [0, 0], f: ['v', 3], t: [0, 2, 2] }; }), cur: r.given }; if (r.kind === 'spin') return { x: 0, y: 0 }; return { v: r.kind === 'fan' ? [10] : r.kind === 'lanes' ? lanes0(G) : r.ans.map(function () { return 1; }) }; },
      say: function (G) { return { pole: 'Drag the teal pole to stretch it. It has to fit when the crew lands.', fan: 'Drag the teal fan open. It has to match when the crew lands.', lanes: held(G) ? 'Drag the loose dancer. The two beams may never cross.' : 'Drag both ends of the teal lane. The two beams may never cross.', steps: 'Pick slide, flip or turn. Then drag on the floor to set it.', spin: 'Drag the light to a tile. The dancer has to land in it.' }[G.r.kind]; },
      ask: function (G) {
        var r = G.r, m = r.move, w = m && (m.flip ? 'Flip over the dashed line' : m.turn != null ? words(m, false) + ' round the pin' : words(m));
        if (r.kind === 'pole') return w + '. Set the landing pole' + (r.ans.length > 1 ? 's' : '') + '.';
        if (r.kind === 'fan') return w + '. How wide is the fan now?';
        if (r.kind === 'lanes') return held(G) ? 'One end came loose. Pull it back, so the beams never cross.' : 'They ' + (m.slide ? 'slide' : m.flip ? 'flip' : 'turn ' + Math.abs(m.turn) + '°') + ' as one. Set both ends, so the beams never cross.';
        if (r.kind === 'steps') return r.moves.length > 1 ? 'Two steps take the crew to teal. Write ' + (r.given ? 'step 2.' : 'both.') : 'One move takes the crew to teal. Write it.';
        return words(r.move, false) + ' round (0, 0). Light the landing tile.';
      },
      action: function () { return 'Dance it'; },
      win: function (G) {
        var r = G.r, a = r.ans;
        if (r.kind === 'pole') return a.length > 1 ? 'Still ' + a[0] + ' and ' + a[1] + '. A move changes the place, never the length.' : 'Still ' + a[0] + '. A move changes the place, never the length.';
        if (r.kind === 'fan') return a[0] + '° before the move, ' + a[0] + '° after. The angle came along unchanged.';
        if (r.kind === 'lanes') return 'Still ' + r.space + ' apart at both ends. Parallel lanes stay parallel.';
        if (r.kind === 'steps') return r.moves.map(function (m) { return words(m); }).join('. Then: ') + '. ' + (r.moves.length > 1 ? 'Exact enough to copy.' : r.moves[0].slide ? 'How far and which way: that is a slide.' : r.moves[0].flip ? 'A flip needs its line.' : 'A turn needs a center, a size and a direction.');
        return spot(r.p) + ' lands on ' + spot(a) + '. ' + (Math.abs(r.turn) === 180 ? 'Both numbers changed sign.' : 'Along became up, and up became along.');
      },
      why: function (G) {
        var r = G.r;
        if (r.kind === 'pole') return 'The dancers never let go. The pole lands with the length it started with.';
        if (r.kind === 'fan') return 'Count the folds. The fan flies over as it is, so no fold is added or lost.';
        if (r.kind === 'lanes') return 'Measure both ends. The lanes started ' + r.space + ' apart, so they land ' + r.space + ' apart.';
        if (r.kind === 'steps') return 'Pick one dancer. Follow that same dancer from the start to the teal mark.';
        return Math.abs(r.turn) === 180 ? 'Half a turn goes straight through the middle. Both numbers swap sides.' : 'Follow the arrow. ' + (r.turn > 0 ? 'Counterclockwise' : 'Clockwise') + ' goes the other way.';
      },
      // "Watch one first!": what the parts are and what to do
      how: function (G) { return { pole: ['Orange is the crew now. Teal waits where they land.', 'Drag the teal pole longer. Then press Dance it and watch.'], fan: ['Orange is the fan now. Teal waits where it lands.', 'Drag the teal fan open. Each fold is 10 degrees.'], lanes: held(G) ? ['The two lanes move as one. But one teal end came loose.', 'Drag the loose dancer until both ends are the same.'] : ['Lane 1 has landed already. Lane 2 is the teal one.', 'Drag both its ends. Count the tiles in between.'], steps: ['The crew must reach the teal marks: A to A, B to B, C to C.', 'Pick a step. Then drag on the floor, or use the arrows.'], spin: ['The dancer rides the arm round the middle.', 'Drag the light to the tile where she will land.'] }[G.r.kind].map(function (t) { return t.replace('Orange', crew(G.PICKS[G.memo.kind])[1]); }); },
      // "Let's do one together": the idea from zero, with the numbers of the round
      lesson: function (G) {
        var r = G.r, a = r.ans, m = r.move, low = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
        if (r.kind === 'pole') return a.length > 1 ? ['Pole A is ' + a[0] + ' long. Pole B is ' + a[1] + ' long.', 'The move carries both. Nothing stretches, nothing swaps.', 'So A lands ' + a[0] + ' long, and B lands ' + a[1] + ' long.'] : ['Count the lit pieces. The pole is ' + a[0] + ' long.', 'The dancers never let go, so it cannot stretch or shrink.', 'It lands ' + a[0] + ' long. Pull the teal pole to ' + a[0] + '.'];
        if (r.kind === 'fan') return ['Each fold is 10°. This fan has ' + a[0] / 10 + ' folds, so ' + a[0] + '°.', 'The whole fan moves at once. No fold is added or lost.', 'So it lands ' + a[0] + '° wide. Open ' + a[0] / 10 + ' folds.'];
        if (r.kind === 'lanes') return ['The lanes start ' + r.space + ' apart, at both ends.', 'They move as one, so they land ' + r.space + ' apart, at both ends.', held(G) ? 'One end is ' + r.space + '. Pull the loose end to ' + r.space + ' too.' : 'Set both ends to ' + r.space + '. Now they never cross.'];
        if (r.kind === 'steps') {
          var w = r.moves.map(function (q) { return words(q); }), last = r.moves[r.moves.length - 1];
          if (r.moves.length > 1) return ['Step 1: ' + low(w[0]) + '. Now they face the right way.', 'Then follow A, all the way to the teal A.', 'That is step 2: ' + low(w[1]) + '.'];
          return last.slide ? ['Follow one dancer: from A to the teal A.', 'Count every tile A crosses: ' + w[0].slice(6) + '.', 'The others move the same way. That is the whole card.'] : last.flip ? ['A and the teal A sit the same distance from one line.', 'That line is the mirror. Here it is ' + w[0].slice(10) + '.', 'So the card says: ' + low(w[0]) + '.'] : ['Everyone swings round one point. Here it is ' + spot(last.at) + '.', 'A swings to the teal A: ' + Math.abs(last.turn) + '° ' + (last.turn > 0 ? 'counterclockwise' : 'clockwise') + '.', 'A turn needs all three: size, direction and center.'];
        }
        var way = ['right', 'up', 'left', 'down'], k = ((m.turn / 90) % 4 + 4) % 4, i = r.p[0] > 0 ? 0 : 2, j = r.p[1] > 0 ? 1 : 3, x = Math.abs(r.p[0]), y = Math.abs(r.p[1]);
        return [spot(r.p) + ' means ' + (x ? x + ' ' + way[i] : '') + (x && y ? ', then ' : '') + (y ? y + ' ' + way[j] : '') + '.', 'The turn swings the whole L. ' + (x ? way[i].charAt(0).toUpperCase() + way[i].slice(1) + ' turns into ' + way[(i + k) % 4] + '. ' : '') + (y ? way[j].charAt(0).toUpperCase() + way[j].slice(1) + ' turns into ' + way[(j + k) % 4] + '.' : ''), 'So she lands ' + [[x, (i + k) % 4], [y, (j + k) % 4]].filter(function (q) { return q[0]; }).sort(function (p, q) { return p[1] % 2 - q[1] % 2; }).map(function (q) { return q[0] + ' ' + way[q[1]]; }).join(' and ') + ': ' + spot(a) + '.'];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], add = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); }, v = slip ? r.trap : r.ans, d0 = r.kind === 'fan' ? [10] : r.kind === 'lanes' ? lanes0(G) : [1, 1];
        if (/pole|fan|lanes/.test(r.kind)) { v.forEach(function (n, i) { var k = (n - d0[i]) / (r.kind === 'fan' ? 10 : 1); add((k > 0 ? 'more' : 'less') + 'AB'[i], Math.abs(k)); }); return out; }
        if (r.kind === 'spin') { add(v[0] > 0 ? 'r' : 'l', Math.abs(v[0])); add(v[1] > 0 ? 'u' : 'd', Math.abs(v[1])); return out; }
        (slip ? r.trap : r.moves).forEach(function (m, i) {
          if (i < r.given) return; if (r.moves.length > 1 && !r.given) out.push({ tap: 'card' + (i + 1) });
          if (m.slide) { out.push({ tap: 'tabSlide' }); add(m.slide[0] > 0 ? 'sr' : 'sl', Math.abs(m.slide[0])); add(m.slide[1] > 0 ? 'su' : 'sd', Math.abs(m.slide[1])); }
          else if (m.turn != null) { out.push({ tap: 'tabTurn' }); add(m.turn > 0 ? 'tccw' : 'tcw', Math.abs(m.turn) / 90); add(m.at[0] > 2 ? 'tr' : 'tl', Math.abs(m.at[0] - 2)); add(m.at[1] > 2 ? 'tu' : 'td', Math.abs(m.at[1] - 2)); }
          else { out.push({ tap: 'tabFlip' }); if (m.flip === 'h') out.push({ tap: 'fturn' }); add(m.at > 3 ? 'fmore' : 'fless', Math.abs(m.at - 3)); }
        }); return out;
      },
      check: function (r, d) { return r.kind === 'steps' ? String(land(r, d)) === String(r.goal) : r.kind === 'spin' ? d.x === r.ans[0] && d.y === r.ans[1] : r.ans.every(function (v, i) { return d.v[i] === v; }); },
      trap: function (r, d) { return r.kind === 'steps' ? String(land(r, d)) === String(r.slip) : r.kind === 'spin' ? d.x === r.trap[0] && d.y === r.trap[1] : r.trap.every(function (v, i) { return d.v[i] === v; }); },
      scene: function (X) { return scene(X); }
    });
  });
  // where the two ends of the landing lane start
  var lanes0 = function (G) { var s = G.r.space; return held(G) ? [s, s > 2 ? 1 : 4] : s > 2 ? [4, 1] : [1, 4]; };
  // a step card in the state, and the move it says
  var store = function (m) { return { k: m.slide ? 'slide' : m.turn != null ? 'turn' : 'flip', s: m.slide ? m.slide.slice() : [0, 0], f: m.flip ? [m.flip, m.at] : ['v', 3], t: m.turn != null ? [m.turn, m.at[0], m.at[1]] : [0, 2, 2] }; };
  var move = function (c) { return c.k === 'slide' ? { slide: c.s } : c.k === 'flip' ? { flip: c.f[0], at: c.f[1] } : { turn: c.t[0], at: [c.t[1], c.t[2]] }; };
  var land = function (r, d) { var ms = d.c.map(move); return r.pts.map(function (q) { return goAll(ms, q).map(function (v) { return Math.round(v) || 0; }); }); };

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, kind = r.kind, V = K.view(X, 0, 26, 100, 73, 3, true), F = kind === 'steps' ? { u: 4.7, cx: 50, cy: 57 } : { u: 5.4, cx: 50, cy: 62.4 };
    var taps = 0, act = null, zoom = 1, lit = false, shades = X.index >= X.total - 1, C = function () { return crew(X.pick())[0]; };
    var pt = function (p) { return [F.cx + p[0] * F.u, F.cy - p[1] * F.u]; }, tile = function (x, y) { return [(x - F.cx) / F.u, (F.cy - y) / F.u]; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 64, h: 60, x: 50, y: 62, label: 'The record', hand: [60, 70], onTap: function (n) { taps = n; fx.boom(st, 'ring', 50, 62, { colors: [C()], size: 1 + n * 0.6 }); fx.punch(st, 50, 62, 1.03); } });

    // ---- the floor
    var floor = function (axes) {
      var h = 6 * F.u, x0 = F.cx - h, y0 = F.cy - h, w = 2 * h, g = P.grad(['#2c1240', '#1a0a2b']), s = g.def, i, j, a, on = lit || X.won();
      s += D.rect(x0 - 0.6, y0 + 0.6, w + 4, w + 3.4, 'rgba(15,0,18,.4)', 2) + D.rect(x0 - 1.6, y0 - 1.6, w + 3.2, w + 3.2, '#100518', 2, 'stroke="' + (on ? C() : '#f0a35e') + '" stroke-width=".5"') + D.rect(x0, y0, w, w, g.url, 0.6);
      if (on) for (i = 0; i < 12; i++) for (j = 0; j < 12; j++) { a = (i * 7 + j * 13 + i * j) % 9; if (a < 4) s += D.rect(x0 + i * F.u + 0.3, y0 + j * F.u + 0.3, F.u - 0.6, F.u - 0.6, [C(), TEAL, '#ffb627', '#ffffff'][a], 0.5, 'opacity="' + (a === 3 ? 0.14 : 0.3) + '"' + (a === 1 ? ' class="k-glow"' : '')); }
      for (i = 0; i <= 12; i++) s += D.line(x0 + i * F.u, y0, x0 + i * F.u, y0 + w, 'rgba(255,225,190,.16)', 0.28) + D.line(x0, y0 + i * F.u, x0 + w, y0 + i * F.u, 'rgba(255,225,190,.16)', 0.28);
      if (axes) { s += D.line(x0, F.cy, x0 + w, F.cy, 'rgba(255,235,210,.75)', 0.45) + D.line(F.cx, y0, F.cx, y0 + w, 'rgba(255,235,210,.75)', 0.45); [-6, -4, -2, 2, 4, 6].forEach(function (v) { s += K.txt(F.cx + v * F.u + (v === -6 ? 1.6 : v === 6 ? -1.4 : 0), F.cy + 3.1, num(v), 2.7, 'rgba(255,235,210,.85)') + K.txt(F.cx - 1, F.cy - v * F.u + (v === 6 ? 3 : v === -6 ? -0.6 : 1), num(v), 2.7, 'rgba(255,235,210,.85)', 'end'); }); }
      return s;
    };
    // the neighbors on the roof: more of them after every round
    var crowd = function () { var s = '', n = 3 + X.index * 3 + (X.won() ? 3 : 0), i, up = X.won(), at = [[12.6, 52], [6, 58], [13, 65], [5.4, 70], [12.4, 77], [6.6, 51], [88.5, 34], [94.6, 37], [5.8, 64], [12.6, 58.6], [88, 40], [5, 77.4], [13, 71], [94.4, 30.4], [12.8, 35.5], [12.6, 91.6], [87.6, 89], [88.4, 95]]; for (i = 0; i < Math.min(n, at.length); i++) { var p = at[i], c = ['#e85d75', '#f7b32b', '#5bc0be', '#8f7bff', '#f28f3b', '#9bc53d'][i % 6]; s += mate(p[0], p[1], 0.82, c, p[0] < 50 ? 90 : -90, up ? [[p[0] + (p[0] < 50 ? 2.6 : -2.6), p[1] - 1.8], [p[0] + (p[0] < 50 ? 2.6 : -2.6), p[1] + 1.8]] : [], i + 2, up && !fx.calm ? 'class="k-shake" style="animation-delay:-' + (i * 0.13).toFixed(2) + 's"' : ''); } return s + bird(90.5 + (X.index % 2) * 4, 78.5, 1.3, up ? 160 : -40 - X.index * 25, shades); };
    // a pole made of light: one lit piece for each tile of length, so it can be counted at any slant
    var pole = function (a, b, n, c, op) { var A = pt(a), B = pt(b), s = D.line(A[0], A[1], B[0], B[1], c, 4.6, 'opacity=".28"') + D.line(A[0], A[1], B[0], B[1], '#17081f', 2.9), i, q = function (k) { return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; }, e = 0.35 / F.u / Math.max(1, n); for (i = 0; i < n; i++) { var u = q(i / n + e), v = q((i + 1) / n - e); s += '<line x1="' + u[0].toFixed(2) + '" y1="' + u[1].toFixed(2) + '" x2="' + v[0].toFixed(2) + '" y2="' + v[1].toFixed(2) + '" stroke="' + (i % 2 ? P.light(c, 0.5) : c) + '" stroke-width="2"/>'; } return '<g' + (op ? ' opacity="' + op + '"' : '') + '>' + s + '</g>'; };
    var tag = function (p, t, c, dx, dy, name) {
      var q = pt(p), nw = name ? name.length * 1.75 + 1.2 : 0, w = String(t).length * 2.5 + 3 + nw; q = [q[0] + (dx || 0) * (name ? (w / 2 + 2) / 5 : 1), q[1] + (dy || 0)]; if (name) q[0] = lim(q[0], w / 2 + 1, 99 - w / 2);
      return D.rect(q[0] - w / 2, q[1] - 2.9, w, 5.8, '#17081f', 1.6, 'stroke="' + c + '" stroke-width=".5"') + (name ? K.txt(q[0] - w / 2 + 1.4, q[1] + 1.1, name, 3.1, c, 'start') : '') + K.txt(q[0] + nw / 2, q[1] + 1.55, t, 4.3, '#ffffff');
    };
    // a dancer at one end of a pole, just outside it, holding on
    var holder = function (p, from, c, i, op) { var L = len(p, from) || 1, u = [(p[0] - from[0]) / L, (p[1] - from[1]) / L], q = pt([p[0] + u[0] * 0.55, p[1] + u[1] * 0.55]), h = pt(p), a = Math.atan2(-(h[0] - q[0]) * -1, h[1] - q[1]) * -180 / PI + 180; return mate(q[0], q[1], 1.05, c, a, [h], i, op ? 'opacity="' + op + '"' : ''); };
    // where a move happens: the pin, the mirror line or the arrow
    var mark = function (m, from, k) {
      var s = '', h = 6 * F.u + 1.4, a, b;
      if (m.turn != null) { a = pt(m.at); s += D.circ(a[0], a[1], 2.1, '#17081f', 'stroke="#ffb627" stroke-width=".9"') + D.circ(a[0], a[1], 0.8, '#ffb627'); if (from && m.turn) { var R = Math.min(9.4, Math.max(5.5, len(from, m.at) * F.u * 0.5)), t0 = Math.atan2(from[1] - m.at[1], from[0] - m.at[0]), t1 = t0 + m.turn * PI / 180 * (Math.abs(m.turn) > 150 ? 0.94 : 0.9), P0 = [a[0] + R * Math.cos(t0), a[1] - R * Math.sin(t0)], P1 = [a[0] + R * Math.cos(t1), a[1] - R * Math.sin(t1)], sg = m.turn > 0 ? 1 : -1, tx = [-Math.sin(t1) * sg, -Math.cos(t1) * sg]; s += D.path('M' + P0[0].toFixed(2) + ' ' + P0[1].toFixed(2) + 'A' + R + ' ' + R + ' 0 ' + (Math.abs(m.turn) > 180 ? 1 : 0) + ' ' + (m.turn > 0 ? 0 : 1) + ' ' + P1[0].toFixed(2) + ' ' + P1[1].toFixed(2), 'none', 'stroke="#ffb627" stroke-width="1"') + D.poly([[P1[0] + tx[0] * 2.4, P1[1] + tx[1] * 2.4], [P1[0] + Math.cos(t1) * 1.7, P1[1] - Math.sin(t1) * 1.7], [P1[0] - Math.cos(t1) * 1.7, P1[1] + Math.sin(t1) * 1.7]], '#ffb627'); } }
      else if (m.flip) { a = m.flip === 'v' ? [pt([m.at, 0])[0], F.cy - h] : [F.cx - h, pt([0, m.at])[1]]; b = m.flip === 'v' ? [a[0], F.cy + h] : [F.cx + h, a[1]]; s += D.line(a[0], a[1], b[0], b[1], '#ffb627', 2.4, 'opacity=".25"') + D.line(a[0], a[1], b[0], b[1], '#ffb627', 0.9, 'stroke-dasharray="2.6 1.8"'); }
      else if (from && (m.slide[0] || m.slide[1])) { a = pt(from); b = pt(go(m, from)); s += D.arrow(a[0], a[1], b[0], b[1], '#ffb627', 0.9); }
      return s;
    };
    var touch = function (o) { o.on = function () { return X.started() && !X.won(); }; var set = o.set; o.set = function (v) { act = null; lit = false; zoom = 1; X.wave += 1; X.say(X.askFor()); set(v); d.moved = true; X.draw(); st.changed(); }; return K.touch(st, o); };
    var key = function (id, t, x, w, label, fn, size, y, h) { return X.key(id, t, x, w, false, label, function () { act = null; lit = false; zoom = 1; fn(); }, size || 5, y || 107, h); };
    var A2 = null, body = {}, out = {};

    /* ---------------------------------------------------------------- poles, fans and lanes: the landing thing has 1 or 2 numbers */
    if (kind === 'pole' || kind === 'fan' || kind === 'lanes') {
      var m = r.move, top = kind === 'fan' ? 180 : kind === 'lanes' ? 5 : 8, low = kind === 'fan' ? 10 : 1, by = kind === 'fan' ? 10 : 1, two = r.ans.length > 1, c0, dir, lane0, lane1, nrm, turnTo, flipIt;
      if (kind === 'pole') { c0 = go(m, r.pts[0]); dir = r.pts.slice(1).map(function (q, i) { var e = go(m, q); return [(e[0] - c0[0]) / r.ans[i], (e[1] - c0[1]) / r.ans[i]]; }); }
      if (kind === 'fan') { c0 = go(m, r.at); var e0 = go(m, [r.at[0] + Math.cos(r.base * PI / 180), r.at[1] + Math.sin(r.base * PI / 180)]); turnTo = Math.atan2(e0[1] - c0[1], e0[0] - c0[0]) * 180 / PI; flipIt = m.flip ? -1 : 1; }
      if (kind === 'lanes') { var La = r.pts[0], Lb = r.pts[1], Ll = len(La, Lb), n0 = [-(Lb[1] - La[1]) / Ll, (Lb[0] - La[0]) / Ll], up2 = [[La[0] + n0[0] * r.space, La[1] + n0[1] * r.space], [Lb[0] + n0[0] * r.space, Lb[1] + n0[1] * r.space]]; lane0 = [go(m, La), go(m, Lb)]; lane1 = up2; var nx = go(m, up2[0]); nrm = [(nx[0] - lane0[0][0]) / r.space, (nx[1] - lane0[0][1]) / r.space]; }
      var bump = function (i, dv) { return function () { var v = d.v[i] + dv; if (v < low || v > top) { sound('no'); return; } d.v[i] = v; d.moved = true; sound(dv > 0 ? 'pop' : 'tick'); if (kind === 'fan' && v === 180) { fx.boom(st, 'star', pt(c0)[0], pt(c0)[1], { colors: [TEAL, '#ffffff', '#ffb627'] }); X.say('Full peacock. Gorgeous. Not the move, though.'); peek = true; } }; }, peek = false;
      // the two ends of the teal lane: a white circle and a yellow diamond, on the dancer and on the keys that move this dancer
      var loose = kind === 'lanes' && held(X.G), ENDS = ['#ffffff', '#ffe14d'], badge = function (j, x, y, s, fill) { return j ? D.poly([[x, y - s * 1.25], [x + s * 1.25, y], [x, y + s * 1.25], [x - s * 1.25, y]], fill, 'stroke="' + ENDS[1] + '" stroke-width="' + s * 0.26 + '"') : D.circ(x, y, s, fill, 'stroke="' + ENDS[0] + '" stroke-width="' + s * 0.26 + '"'); };
      var face2 = function (j, dv) { var a = [nrm[0] * dv, -nrm[1] * dv], c = [10 - a[0] * 2.7, 6 - a[1] * 2.5]; return '<svg viewBox="0 0 20 12" style="width:20cqw;height:12cqw;display:block">' + badge(j, c[0], c[1], 2.3, 'rgba(255,255,255,.14)') + mate(c[0], c[1], 0.8, TEAL, Math.atan2(a[0], -a[1]) * 180 / PI, [], 1 + j) + D.arrow(c[0] + a[0] * 3.1, c[1] + a[1] * 3.1, c[0] + a[0] * 6.4, c[1] + a[1] * 6.4, ENDS[j], 0.8) + '</svg>'; };
      if (kind === 'lanes') (loose ? [1] : [0, 1]).forEach(function (i) { var n = 'AB'[i], x = loose ? 27 : 14 + i * 48, w = loose ? 40 : 21; key('less' + n, face2(i, -1), x, w, 'Move this dancer one tile closer', bump(i, -1)); key('more' + n, face2(i, 1), loose ? 73 : 37 + i * 48, w, 'Move this dancer one tile away', bump(i, 1)); });
      else if (two) ['A', 'B'].forEach(function (n, i) { key('less' + n, n + ' −', 14 + i * 48, 21, 'Pole ' + n + ' one shorter', bump(i, -1)); key('more' + n, n + ' +', 37 + i * 48, 21, 'Pole ' + n + ' one longer', bump(i, 1)); });
      else { key('lessA', '−', 20, 30, kind === 'fan' ? 'Close one fold' : 'One tile shorter', bump(0, -by), 7); key('moreA', '+', 80, 30, kind === 'fan' ? 'Open one fold' : 'One tile longer', bump(0, by), 7); }
      var sign = two ? null : K.readout(X, 50, 107, 26, 12), endAt = function (i) { return kind === 'pole' ? [c0[0] + dir[i][0] * d.v[i], c0[1] + dir[i][1] * d.v[i]] : [lane0[i][0] + nrm[0] * d.v[i], lane0[i][1] + nrm[1] * d.v[i]]; }, ray = function (i) { return kind === 'pole' ? [c0, dir[i]] : [lane0[i], nrm]; }, grab = 0;
      touch({ x: 16, y: 28, w: 68, h: 68, z: 7, dir: 'turn',
        start: function (p) { if (!two) return; var q = tile(p[0], p[1]); grab = len(q, endAt(0)) <= len(q, endAt(1)) ? 0 : 1; if (kind === 'lanes') grab = Math.abs((q[0] - lane0[0][0]) * (lane0[1][0] - lane0[0][0]) + (q[1] - lane0[0][1]) * (lane0[1][1] - lane0[0][1])) < len(lane0[0], lane0[1]) * len(lane0[0], lane0[1]) / 2 ? 0 : 1; if (loose) grab = 1; },
        value: function () { return d.v[grab]; }, want: function (x, y) { var q = tile(x, y); if (kind === 'fan') { var a = (Math.atan2(q[1] - c0[1], q[0] - c0[0]) * 180 / PI - turnTo) * flipIt; a = ((a % 360) + 360) % 360; if (a > 270) a = 0; return lim(Math.round(a / 10) * 10, low, top); } var R = ray(grab); return lim(Math.round((q[0] - R[0][0]) * R[1][0] + (q[1] - R[0][1]) * R[1][1]), low, top); },
        set: function (v) { var dv = v - d.v[grab]; bump(grab, dv)(); } });
      // a folding fan: from angle a, n folds of ten degrees, opening counterclockwise when s is 1
      var fan = function (c, a, deg, s, col, op) { var o = '', R = 3.5 * F.u, q = pt(c), i, k = Math.round(deg / 10), at = function (t, rr) { t = t * PI / 180; return [q[0] + rr * Math.cos(t), q[1] - rr * Math.sin(t)]; }, eye = deg === 180 && op !== 0.45; for (i = 0; i < k; i++) { var p1 = at(a + s * i * 10, R), p2 = at(a + s * (i + 1) * 10, R), pm = at(a + s * (i + 0.5) * 10, R * 1.07), pe = at(a + s * (i + 0.5) * 10, R * 0.8); o += D.path('M' + q[0].toFixed(2) + ' ' + q[1].toFixed(2) + 'L' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + 'Q' + pm[0].toFixed(2) + ' ' + pm[1].toFixed(2) + ' ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2) + 'Z', i % 2 ? col : P.light(col, 0.42)) + (eye ? D.circ(pe[0], pe[1], 1.2, '#ffb627') + D.circ(pe[0], pe[1], 0.6, '#1b3a8f') : ''); } for (i = 0; i <= k; i++) { var e = at(a + s * i * 10, R * (i === 0 || i === k ? 1.04 : 0.98)); o += D.line(q[0], q[1], e[0], e[1], i === 0 || i === k ? '#ffffff' : P.dark(col, 0.35), i === 0 || i === k ? 0.75 : 0.32); } var h0 = at(a, R * 0.42), h1 = at(a + s * deg, R * 0.42), fc = at(a + s * deg / 2 + 180, 2.6); return '<g opacity="' + (op || 1) + '">' + D.circ(q[0] + 0.8, q[1] + 0.8, 2, 'rgba(15,0,18,.4)') + o + mate(fc[0], fc[1], 1.05, P.dark(col, 0.18), 90 - (a + s * deg / 2), [h0, h1], col === TEAL ? 1 : 3) + '</g>'; };
      var arcTag = function (c, a, deg, s, col, t, name) { var q = pt(c), a1 = (a + s * deg / 2) * PI / 180, R = 3.5 * F.u + 1; return tag(tile(q[0] + R * Math.cos(a1), q[1] - R * Math.sin(a1)), t, col, Math.cos(a1) * 4, -Math.sin(a1) * 3.6, name); };
      var lane = function (a, b, c, i, op, k) { var A = pt(a), B = pt(b), s = D.line(A[0], A[1], B[0], B[1], c, 3.6, 'opacity=".3"') + D.line(A[0], A[1], B[0], B[1], P.light(c, 0.35), 1.1), j, t = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / PI; for (j = 0; j < 3; j++) { var q = [A[0] + (B[0] - A[0]) * (0.1 + j * 0.4), A[1] + (B[1] - A[1]) * (0.1 + j * 0.4)]; s += mate(q[0], q[1], 1, c, t + 90, [], i + j); } return '<g' + (op ? ' opacity="' + op + '"' : '') + '>' + s + '</g>'; };
      // the city from higher up, for the moment the lanes turn into beams
      var city = (function () { var s = D.rect(-90, -60, 280, 260, '#3a1430'), i, j, a = 7; for (i = 0; i < 9; i++) for (j = 0; j < 8; j++) { a = (a * 41 + 17) % 97; if (i === 4 && (j === 3 || j === 4)) continue; s += D.rect(-86 + i * 31, -54 + j * 32, 26, 27, ['#5a2342', '#6d2c46', '#4d1f45', '#7a3a4a'][a % 4], 2) + D.rect(-82 + i * 31 + a % 9, -50 + j * 32 + a % 7, 7, 6, 'rgba(255,220,170,.16)', 0.8) + D.circ(-68 + i * 31, -36 + j * 32, 2.4, 'rgba(255,220,170,.12)'); } for (i = 0; i < 40; i++) { a = (a * 41 + 17) % 97; s += D.circ(i % 2 ? -57.500 + (i % 9) * 31 : a * 2.6 - 80, i % 2 ? a * 2.4 - 50 : -25 + (i % 7) * 32, 0.9, i % 3 ? '#ffdf9a' : '#ff7a5c'); } return s; })();
      body.draw = function () {
        var s = '', k = act ? act.k : 0, cr = C(), i, show = X.teach >= 2 || X.help || X.won(), mv = function (q) { return go(m, q, k); }, p0 = kind === 'fan' ? r.at : r.pts[0];
        if (kind === 'pole') {
          s += mark(m, m.slide ? r.pts[0] : r.pts[r.pts.length - 1]);
          if (show) r.pts.slice(1).forEach(function (q) { if (m.turn != null) { var o = '', j; for (j = 0; j <= 16; j++) { var z = pt(go(m, q, j / 16)); o += (j ? 'L' : 'M') + z[0].toFixed(2) + ' ' + z[1].toFixed(2); } s += D.path(o, 'none', 'stroke="' + cr + '" stroke-width=".6" stroke-dasharray=".6 1.8" opacity=".9"'); } });
          dir.forEach(function (u, j) { var a = pt(c0), b = pt([c0[0] + u[0] * 9, c0[1] + u[1] * 9]), f = 6 * F.u, z = 1; [[b[0] - a[0], F.cx], [b[1] - a[1], F.cy]].forEach(function (w, h) { if (w[0]) z = Math.min(z, Math.max((w[1] + f - a[h]) / w[0], (w[1] - f - a[h]) / w[0])); }); s += D.line(a[0], a[1], a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z, TEAL, 0.4, 'stroke-dasharray="1.2 1.4" opacity=".7"'); });
          r.pts.slice(1).forEach(function (q, j) { s += pole(r.pts[0], q, r.ans[j], cr, act ? 0.3 : 0); });
          dir.forEach(function (u, j) { s += pole(c0, endAt(j), d.v[j], TEAL); });
          s += dir.length > 1 ? mate(pt(c0)[0], pt(c0)[1], 1.05, TEAL, 0, [], 1) : holder(c0, endAt(0), TEAL, 1); dir.forEach(function (u, j) { s += holder(endAt(j), c0, TEAL, 4 + j); });
          if (act) { r.pts.slice(1).forEach(function (q, j) { s += pole(mv(r.pts[0]), mv(q), r.ans[j], cr); }); }
          if (!act || k < 1 || true) { var P0 = act ? mv(r.pts[0]) : r.pts[0]; r.pts.slice(1).forEach(function (q, j) { s += holder(act ? mv(q) : q, P0, cr, 2 + j); }); s += r.pts.length > 2 ? mate(pt(P0)[0], pt(P0)[1], 1.05, cr, 0, [], 0) : holder(P0, act ? mv(r.pts[1]) : r.pts[1], cr, 0); }
          r.pts.slice(1).forEach(function (q, j) { var h = [(r.pts[0][0] + q[0]) / 2, (r.pts[0][1] + q[1]) / 2], g = side(r.pts[0], q, r.pts); s += tag(h, (two ? 'AB'[j] + ' ' : '') + r.ans[j], cr, g[0], g[1], two ? '' : 'start'); var e = endAt(j), h2 = [(c0[0] + e[0]) / 2, (c0[1] + e[1]) / 2], g2 = side(c0, [c0[0] + dir[j][0], c0[1] + dir[j][1]], two ? [c0, [c0[0] + dir[0][0], c0[1] + dir[0][1]], [c0[0] + dir[1][0], c0[1] + dir[1][1]]] : [c0]); s += tag(h2, (two ? 'AB'[j] + ' ' : '') + d.v[j], TEAL, g2[0], g2[1], two ? '' : 'landing'); });
        } else if (kind === 'fan') {
          s += mark(m, r.at) + fan(r.at, r.base, r.ans[0], 1, cr, act ? 0.35 : 1) + arcTag(r.at, r.base, r.ans[0], 1, cr, r.ans[0] + '°', 'start');
          s += fan(c0, turnTo, d.v[0], flipIt, TEAL) + arcTag(c0, turnTo, d.v[0], flipIt, TEAL, d.v[0] + '°', 'landing');
          if (act) { if (m.flip) { var z0 = pt([m.at, m.at]), f = Math.cos(PI * k); s += '<g transform="' + (m.flip === 'v' ? 'translate(' + z0[0] + ' 0) scale(' + f + ' 1) translate(' + -z0[0] + ' 0)' : 'translate(0 ' + z0[1] + ') scale(1 ' + f + ') translate(0 ' + -z0[1] + ')') + '">' + fan(r.at, r.base, r.ans[0], 1, cr, 0.86) + '</g>'; } else s += fan(mv(r.at), r.base + (m.turn || 0) * k, r.ans[0], 1, cr, 0.86); }
        } else {
          var a0 = r.pts[0], b0 = r.pts[1], ends = [endAt(0), endAt(1)], far = zoom < 0.98, ext = function (a, b, c, k2) { var A = pt(a), B = pt(b), L = Math.sqrt(Math.pow(B[0] - A[0], 2) + Math.pow(B[1] - A[1], 2)), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L; return D.line(A[0] - ux * k2, A[1] - uy * k2, B[0] + ux * k2, B[1] + uy * k2, c, 3.6, 'opacity=".35"') + D.line(A[0] - ux * k2, A[1] - uy * k2, B[0] + ux * k2, B[1] + uy * k2, P.light(c, 0.5), 1.3); };
          if (act) s += ext(lane0[0], lane0[1], cr, act.beam * 190) + ext(ends[0], ends[1], TEAL, act.beam * 190);
          if (act && !act.hit && d.v[0] !== r.space) s += lane(go(m, lane1[0]), go(m, lane1[1]), cr, 2, 0.95) + pole(lane0[0], go(m, lane1[0]), r.space, SAND) + pole(lane0[1], go(m, lane1[1]), r.space, SAND);
          s += mark(m, a0) + lane(a0, b0, cr, 0, act ? 0.3 : 0) + lane(lane1[0], lane1[1], cr, 2, act ? 0.3 : 0) + pole(a0, lane1[0], r.space, SAND, act ? 0.3 : 0) + pole(b0, lane1[1], r.space, SAND, act ? 0.3 : 0);
          s += lane(lane0[0], lane0[1], cr, 0);
          if (!act) [0, 1].forEach(function (j) { var e = pt(lane0[j]), f2 = pt([lane0[j][0] + nrm[0] * 5.4, lane0[j][1] + nrm[1] * 5.4]); s += D.line(e[0], e[1], f2[0], f2[1], TEAL, 0.4, 'stroke-dasharray="1.2 1.4" opacity=".6"'); });
          // while the round teaches, thin beams already show where the lanes are heading
          if (!act && (show || X.teach >= 2)) { var h6 = 6 * F.u; s += '<clipPath id="chf"><rect x="' + (F.cx - h6) + '" y="' + (F.cy - h6) + '" width="' + 2 * h6 + '" height="' + 2 * h6 + '"/></clipPath><g clip-path="url(#chf)" opacity=".6">' + ext(lane0[0], lane0[1], cr, 90) + ext(ends[0], ends[1], TEAL, 90) + '</g>'; }
          s += pole(lane0[0], ends[0], d.v[0], SAND) + pole(lane0[1], ends[1], d.v[1], SAND) + lane(ends[0], ends[1], TEAL, 1);
          if (!act) (loose ? [1] : [0, 1]).forEach(function (j) { var e = pt(ends[j]); s += '<g class="' + (loose && d.v[1] !== d.v[0] ? 'k-glow' : '') + '">' + badge(j, e[0], e[1], 3, 'rgba(255,255,255,.16)') + '</g>' + mate(e[0], e[1], 1.15, TEAL, Math.atan2(nrm[0], nrm[1]) * 180 / PI, [], 1 + j); });
          var w0 = [(b0[0] - a0[0]) / len(a0, b0), (b0[1] - a0[1]) / len(a0, b0)], w1 = [(lane0[1][0] - lane0[0][0]) / len(a0, b0), (lane0[1][1] - lane0[0][1]) / len(a0, b0)], off = function (w, sg) { return [w[0] * 4.6 * sg, -w[1] * 4.6 * sg]; };
          if (!far) { [[a0, lane1[0], -1], [b0, lane1[1], 1]].forEach(function (z) { var q = off(w0, z[2]); s += tag([(z[0][0] + z[1][0]) / 2, (z[0][1] + z[1][1]) / 2], r.space, cr, q[0], q[1]); }); [0, 1].forEach(function (j) { var q = off(w1, j ? 1 : -1); s += tag([(lane0[j][0] + ends[j][0]) / 2, (lane0[j][1] + ends[j][1]) / 2], d.v[j], loose && !j ? TEAL : ENDS[j], q[0] * (loose && !j ? 1.1 : 1.35), q[1] * (loose && !j ? 1.1 : 1.4)); }); }
          if (act && act.hit) { var hq = pt(act.hit); if (act.beam > 0.6) s += '<g class="k-pop">' + D.circ(hq[0], hq[1], 9, '#ffb627', 'opacity=".35"') + '<path d="' + burst(hq[0], hq[1], 9, 4.6, 10) + '" fill="#ffb627"/><path d="' + burst(hq[0], hq[1], 5.4, 2.8, 10) + '" fill="#fff6d8"/></g>'; }
          if (!far) [[lane0[0], lane0[1], -1, cr, 'lane 1'], [ends[0], ends[1], 1, TEAL, 'lane 2']].forEach(function (z) { var a = pt([(z[0][0] + z[1][0]) / 2 + nrm[0] * z[2] * 1.1, (z[0][1] + z[1][1]) / 2 + nrm[1] * z[2] * 1.1]); s += D.text(lim(a[0], 23, 77), a[1] + 1.2, z[4], 3.4, z[3], 'middle', '#17081f'); });
          s = '<g transform="translate(' + 50 * (1 - zoom) + ' ' + 62 * (1 - zoom) + ') scale(' + zoom + ')">' + (far ? city + D.rect(-6, 24, 112, 80, '#7c3350', 2, 'stroke="#f3dcc0" stroke-width="1.4"') : '') + (far ? floor(false) : '') + s + '</g>';
          return (far ? '<clipPath id="chz"><rect x="0" y="26" width="100" height="73"/></clipPath><g clip-path="url(#chz)">' + s + '</g>' : crowd() + floor(false) + s);
        }
        return crowd() + floor(false) + s;
      };
      var side = function (a, b, all) { var u = [b[0] - a[0], b[1] - a[1]], L = len(a, b) || 1, n = [-u[1] / L, u[0] / L], q = [0, 0], g; all.forEach(function (z) { q[0] += z[0] / all.length - (a[0] + b[0]) / 2 / all.length; q[1] += z[1] / all.length - (a[1] + b[1]) / 2 / all.length; }); g = n[0] * q[0] + n[1] * q[1] > 0.001 ? -1 : 1; return [n[0] * 5 * g, -n[1] * 4.6 * g]; };
      var burst = function (x, y, R, q, n) { var o = '', i; for (i = 0; i < n * 2; i++) { var a = i / n * PI, z = i % 2 ? q : R; o += (i ? 'L' : 'M') + (x + z * Math.cos(a)).toFixed(2) + ' ' + (y + z * Math.sin(a)).toFixed(2); } return o + 'Z'; };
      body.after = function () { if (sign) sign.set(d.v[0] + (kind === 'fan' ? '°' : ''), kind === 'fan' ? (d.v[0] / 10) + (d.v[0] === 10 ? ' fold' : ' folds') : 'tiles long', 5.2); };
      body.point = function () { var i = d.v.findIndex(function (v, j) { return v !== r.ans[j]; }); if (i < 0) return null; var up = d.v[i] < r.ans[i]; if (kind === 'lanes') { if (act) return null; var e = pt(endAt(i)); var below = !loose && Math.abs(lane0[1][1] - lane0[0][1]) > Math.abs(lane0[1][0] - lane0[0][0]); return below ? [e[0] + 6, e[1] + 3.4] : [e[0] + 0.5, e[1] + 5.6]; } return two ? [(up ? 40 : 17) + i * 48, 113] : [up ? 83 : 23, 113]; };
      body.dance = function (won) {
        act = { k: kind === 'lanes' ? 1 : 0, beam: 0 };
        if (kind === 'lanes') {
          var L = len(r.pts[0], r.pts[1]), e = d.v, slope = (e[1] - e[0]) / L, z = slope ? -e[0] / slope : null; if (z != null) { var w = [(lane0[1][0] - lane0[0][0]) / L, (lane0[1][1] - lane0[0][1]) / L]; act.hit = [lane0[0][0] + w[0] * z, lane0[0][1] + w[1] * z]; }
          var back = won ? 0.4 : slope === 0 ? 0.8 : Math.max(0.2, Math.min(0.5, 30 / Math.max(40, len(act.hit, [0, 0]) * F.u + 14)));
          run(X, 1500, function (k) { if (!act) return; act.beam = k; zoom = 1 - (1 - back) * Math.min(1, k * 1.4); V.set(body.draw()); }, function () { if (act && act.hit) { sound('chop'); fx.shake(st, 1.4); } }); return;
        }
        run(X, 1100, function (k) { if (!act) return; act.k = k; V.set(body.draw()); }, function () { if (act && !won) { sound('chop'); fx.shake(st, 1.1); } });
      };
      body.missLine = function () {
        if (kind === 'pole') { var j = d.v[0] !== r.ans[0] ? 0 : 1; return d.v[j] < r.ans[j] ? 'Too short! The catcher grabbed thin air.' : 'Too long! The catcher is out by the snacks.'; }
        if (kind === 'fan') return d.v[0] < r.ans[0] ? 'The crew landed with more folds than that.' : 'The crew landed with fewer folds than that.';
        return d.v[0] !== d.v[1] ? 'Zap! Follow the beams. They cross.' : 'They never cross. But the crew lands ' + r.space + ' apart, not ' + d.v[0] + '.';
      };
    }

    /* ---------------------------------------------------------------- write the step card */
    if (kind === 'steps') {
      var card = function () { return d.c[d.cur]; }, tabs = {}, P2 = {}, chips = [], face = function (sp, t, on, size, w, h) { sp.set({ html: K.tile(t, on, size), w: w, h: h }); };
      [['Slide', 'slide', 17], ['Flip', 'flip', 50], ['Turn', 'turn', 83]].forEach(function (q) { tabs[q[1]] = key('tab' + q[0], q[0], q[2], 30, q[0] + ' the crew', function () { card().k = q[1]; sound('tick'); }, 4.8, 101.6, 9.6); });
      var P1 = function (tab, id, ic, x, w, label, fn) { var sp = key(id, icon(IC[ic]), x, w, label, function () { if (fn() === false) sound('no'); else { d.moved = true; sound('pop'); } }, 5, 113.4, 11); (P2[tab] = P2[tab] || []).push(sp); return sp; };
      var nud = function (a, i, dv, lo, hi) { return function () { var v = card()[a][i] + dv; if (v < lo || v > hi) return false; card()[a][i] = v; }; };
      P1('slide', 'sl', 'l', 14, 21, 'Slide one left', nud('s', 0, -1, -10, 10)); P1('slide', 'sr', 'r', 38, 21, 'Slide one right', nud('s', 0, 1, -10, 10)); P1('slide', 'su', 'u', 62, 21, 'Slide one up', nud('s', 1, 1, -10, 10)); P1('slide', 'sd', 'd', 86, 21, 'Slide one down', nud('s', 1, -1, -10, 10));
      var ft = P1('flip', 'fturn', 'line', 17, 28, 'Turn the mirror line', function () { card().f[0] = card().f[0] === 'v' ? 'h' : 'v'; }), fl = P1('flip', 'fless', 'l', 53, 28, 'Move the line down or left', nud('f', 1, -1, -6, 6)), fm = P1('flip', 'fmore', 'r', 84, 28, 'Move the line up or right', nud('f', 1, 1, -6, 6));
      P1('turn', 'tccw', 'ccw', 9.4, 14.6, 'A quarter turn counterclockwise', function () { var v = card().t[0] + 90; card().t[0] = v > 180 ? v - 360 : v; }); P1('turn', 'tcw', 'cw', 25.6, 14.6, 'A quarter turn clockwise', function () { var v = card().t[0] - 90; card().t[0] = v < -180 ? v + 360 : v; });
      P1('turn', 'tl', 'pl', 43, 14, 'Move the pin left', nud('t', 1, -1, -6, 6)); P1('turn', 'tr', 'pr', 58.5, 14, 'Move the pin right', nud('t', 1, 1, -6, 6)); P1('turn', 'tu', 'pu', 74, 14, 'Move the pin up', nud('t', 2, 1, -6, 6)); P1('turn', 'td', 'pd', 89.5, 14, 'Move the pin down', nud('t', 2, -1, -6, 6));
      r.moves.forEach(function (m, i) { var sp = X.g(st.sprite({ id: 'card' + (i + 1), html: '', w: r.moves.length > 1 ? 46.5 : 80, h: 9.6, x: r.moves.length > 1 ? 26 + i * 48 : 50, y: 91.2, z: 9, label: 'Step card ' + (i + 1), tap: X.act(function () { if (i < r.given) { sound('no'); return; } d.cur = i; act = null; sound('tick'); }) })); chips.push(sp); });
      // hands on the floor: slide pulls the crew, flip moves the line, turn moves the pin
      var from = null, was = [0, 0], two2 = function () { var c = card(); return c.k === 'slide' ? c.s : c.k === 'flip' ? [c.f[1], c.f[1]] : [c.t[1], c.t[2]]; }, code = function (v) { return (v[0] + 20) * 100 + v[1] + 20; };
      touch({ x: 21, y: 28.5, w: 58, h: 57, z: 7, relative: true, start: function (p) { from = tile(p[0], p[1]); was = two2().slice(); }, value: function () { return code(two2()); },
        want: function (x, y) { var q = tile(x, y), c = card(), m = c.k === 'slide' ? 10 : 6, a = lim(was[0] + Math.round(q[0] - from[0]), -m, m), b = lim(was[1] + Math.round(q[1] - from[1]), -m, m); if (c.k === 'flip') a = b = c.f[0] === 'v' ? a : b; return code([a, b]); },
        set: function (v) { var c = card(), a = Math.floor(v / 100) - 20, b = v % 100 - 20; if (c.k === 'slide') c.s = [a, b]; else if (c.k === 'flip') c.f[1] = a; else { c.t[1] = a; c.t[2] = b; } sound('tick'); } });
      var tri = function (q, c, op, names, hold) { var a = q.map(pt), s = D.poly(a, c, 'opacity="' + (hold ? 0.2 : 0.32) + '"') + D.poly(a, 'none', 'stroke="' + c + '" stroke-width="' + (hold ? 0.8 : 1.3) + '"' + (hold ? ' stroke-dasharray="1.8 1.4"' : '')); q.forEach(function (z, i) { var w = a[i], mid = [(a[0][0] + a[1][0] + a[2][0]) / 3, (a[0][1] + a[1][1] + a[2][1]) / 3]; s += hold ? D.circ(w[0], w[1], 2.5, '#17081f', 'stroke="' + c + '" stroke-width=".7"') : mate(w[0], w[1], 0.95, c, Math.atan2(mid[0] - w[0], w[1] - mid[1]) * 180 / PI, [], i); if (names) s += K.txt(w[0], w[1] + 1.3, 'ABC'[i], 3.6, hold ? c : '#ffffff', 'middle', ' style="paint-order:stroke" stroke="#17081f" stroke-width=".9"'); }); return '<g opacity="' + (op || 1) + '">' + s + '</g>'; };
      body.draw = function () {
        var s = '', ms = d.c.map(move), cr = C(), mid = r.pts, live = X.teach >= 2 || X.help, i, at = r.pts;
        s += tri(r.goal, TEAL, 1, true, true);
        for (i = 0; i < d.cur; i++) at = at.map(function (q) { return go(ms[i], q); });
        var idle = ms[d.cur].slide ? !(ms[d.cur].slide[0] || ms[d.cur].slide[1]) : false;
        if (act) { var now = r.pts, n = act.k * ms.length; for (i = 0; i < ms.length; i++) { var kk = lim(n - i, 0, 1); now = now.map(function (q) { return go(ms[i], q, kk); }); } s += tri(r.pts, cr, 0.3, false) + tri(now, cr, 1, true); }
        else { s += tri(r.pts, cr, d.cur ? 0.45 : 1, true); if (d.cur) s += tri(at, cr, 0.9, true); if (live && !idle) s += tri(at.map(function (q) { return go(ms[d.cur], q); }), '#ffb627', 0.62, false); }
        s += mark(ms[d.cur], ms[d.cur].turn != null || ms[d.cur].slide ? at[0] : null);
        return crowd() + floor(true) + '<clipPath id="chs"><rect x="0" y="26" width="100" height="60.4"/></clipPath><g clip-path="url(#chs)">' + s + '</g>';
      };
      body.after = function () {
        var on = X.started(), c = card(); ['slide', 'flip', 'turn'].forEach(function (k) { face(tabs[k], k.charAt(0).toUpperCase() + k.slice(1), c.k === k, 4.8, 30, 9.6); P2[k].forEach(function (sp) { if (on && c.k === k) sp.show(); else sp.hide(); }); });
        var h = c.f[0] === 'h'; face(ft, icon(IC[h ? 'lineh' : 'line']), false, 5, 28, 11); face(fl, icon(IC[h ? 'd' : 'l']), false, 5, 28, 11); face(fm, icon(IC[h ? 'u' : 'r']), false, 5, 28, 11);
        chips.forEach(function (sp, i) { var e = i === d.cur, m = move(d.c[i]), t = words(m).replace('counterclockwise round', 'counterclockwise<br>round').replace(' clockwise round', ' clockwise<br>round'); if (chips.length < 2) t = t.replace('<br>', ' '); sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;gap:1.4cqw;align-items:center;justify-content:center;border-radius:2cqw;background:#fff3dc;border:.7cqw solid ' + (e ? '#ffb627' : 'rgba(255,255,255,.25)') + ';opacity:' + (e || i < r.given ? 1 : 0.8) + ';color:#2b0d26;font:700 ' + (chips.length > 1 ? (t.length > 24 ? 3 : 3.5) : t.length > 30 ? 3.6 : 4.2) + 'cqw/1.12 Lexend,Fredoka,sans-serif;text-align:center">' + (chips.length > 1 ? '<b style="background:#2b0d26;color:#fff;border-radius:50%;width:4.6cqw;height:4.6cqw;line-height:4.6cqw;flex:none">' + (i + 1) + '</b>' : '') + '<span>' + t + '</span></div>', w: chips.length > 1 ? 46.5 : 80, h: 9.6 }); });
      };
      body.point = function () { var c = card(), g = r.moves[d.cur], z = store(g); if (String(land(r, d)) === String(r.goal)) return null; if (c.k !== z.k) return [{ slide: 20, flip: 53, turn: 86 }[z.k], 108]; if (z.k === 'slide') return c.s[0] !== z.s[0] ? [c.s[0] < z.s[0] ? 41 : 17, 119.5] : [c.s[1] < z.s[1] ? 65 : 89, 119.5]; if (z.k === 'flip') return c.f[0] !== z.f[0] ? [20, 119.5] : [c.f[1] < z.f[1] ? 87 : 56, 119.5]; return c.t[1] !== z.t[1] ? [c.t[1] < z.t[1] ? 61 : 46, 119.5] : c.t[2] !== z.t[2] ? [c.t[2] < z.t[2] ? 77 : 92, 119.5] : [z.t[0] > 0 ? 12 : 28, 119.5]; };
      body.dance = function (won) {
        act = { k: 0 }; var off = land(r, d).filter(function (q) { return q[0] > 6; }).length;
        run(X, 1000 * d.c.length, function (k) { if (!act) return; act.k = k; V.set(body.draw()); }, function () { if (won || !act) return; if (off) { sound('no'); fx.boom(st, 'splash', 92, 60, { n: 40, size: 1.3 }); } else fx.shake(st, 0.8); });
      };
      body.missLine = function () { var l = land(r, d); if (l.some(function (q) { return q[0] > 6; })) return 'Splash. The copy crew danced into the pool.'; if (l.some(function (q) { return q[0] < -6 || Math.abs(q[1]) > 6; })) return 'The copy crew danced right off the floor.'; return String(l) === String(r.pts) ? 'The card says stay put. So they did.' : 'The copy crew did what the card says. Not the teal marks.'; };
    }

    /* ---------------------------------------------------------------- spin on the arm */
    if (kind === 'spin') {
      var nudge = function (dx, dy) { return function () { if (Math.abs(d.x + dx) > 6 || Math.abs(d.y + dy) > 6) { sound('no'); return; } d.x += dx; d.y += dy; d.moved = true; sound('pop'); }; };
      key('l', icon(IC.l), 14, 21, 'Light one tile left', nudge(-1, 0)); key('r', icon(IC.r), 38, 21, 'Light one tile right', nudge(1, 0)); key('u', icon(IC.u), 62, 21, 'Light one tile up', nudge(0, 1)); key('d', icon(IC.d), 86, 21, 'Light one tile down', nudge(0, -1));
      touch({ x: 16, y: 28, w: 68, h: 69, z: 7, dir: 'turn', value: function () { return d.x * 100 + d.y; }, want: function (x, y) { var q = tile(x, y); return lim(Math.round(q[0]), -6, 6) * 100 + lim(Math.round(q[1]), -6, 6); }, set: function (v) { var y = ((v % 100) + 150) % 100 - 50; d.x = Math.round((v - y) / 100); d.y = y; sound('tick'); } });
      // the arm goes along the floor, then up or down: an L that turns as one piece
      var ell = function (a, op, t) {
        var o = pt([0, 0]), e = pt(rot([r.p[0], 0], a)), f = pt(rot(r.p, a)), s = D.line(o[0], o[1], e[0], e[1], '#ffb627', 1.5) + D.line(e[0], e[1], f[0], f[1], '#ff7ab8', 1.5), flat = Math.abs(e[1] - o[1]) < 1 && r.p[0] || Math.abs(e[1] - f[1]) > 1 && !r.p[0], g = a > 1 || a < -1;
        var put = function (p, q, n, w, c, lie, sg) { if (n && lie && p === o && !g) { var rt = q[0] > p[0] ? 1 : -1; return D.text(p[0] + rt * 4.4, p[1] + (sg > 0 ? 5.2 : -1.8), n + ' ' + w, 3.7, c, rt > 0 ? 'start' : 'end', '#17081f'); } return !n ? '' : D.text((p[0] + q[0]) / 2 + (lie ? 0 : sg * 1.7), (p[1] + q[1]) / 2 + (lie ? (sg > 0 ? 5.2 : -1.8) : 1.4), n + (g ? '' : ' ' + w), 3.7, c, lie ? 'middle' : sg > 0 ? 'start' : 'end', '#17081f'); };
        if (t) s += put(o, e, Math.abs(r.p[0]), r.p[0] > 0 ? 'right' : 'left', '#ffb627', flat, e[1] + o[1] > f[1] + e[1] || !flat && e[0] > f[0] ? 1 : -1) + put(e, f, Math.abs(r.p[1]), r.p[1] > 0 ? 'up' : 'down', '#ff7ab8', !flat, flat ? (e[0] >= o[0] ? 1 : -1) : e[1] > o[1] ? 1 : -1);
        return '<g opacity="' + op + '">' + s + '</g>';
      };
      var arm = function (a, op) { var q = pt(rot(r.p, a)), o = pt([0, 0]); return '<g opacity="' + (op || 1) + '">' + D.line(o[0], o[1], q[0], q[1], '#e9dcf2', 1.3) + mate(q[0], q[1], 1.15, C(), -a + Math.atan2(o[0] - q[0], q[1] - o[1]) * 0, [], 0) + '</g>'; };
      body.draw = function () {
        var s = '', a = act ? r.turn * act.k : 0, o = pt([0, 0]), L = pt([d.x, d.y]), show = X.teach >= 2 || X.help || X.won(), away = d.x || d.y, near = r.p[0] * r.p[1] === 0;
        s += mark(r.move, r.p);
        s += P.glow(L[0], L[1], 7.4, TEAL, 0.95) + D.circ(L[0], L[1], 3.4, 'none', 'stroke="' + TEAL + '" stroke-width=".9"') + D.circ(L[0], L[1], 0.8, '#ffffff');
        if (show) { s += ell(0, act ? 0.3 : 1, true); if (!act) s += ell(r.turn / 3, 0.28) + ell(r.turn * 2 / 3, 0.28) + ell(r.turn, 0.6, true); }
        if (act) s += arm(0, 0.25) + (show ? ell(a, 1) : ''); s += arm(a);
        // the deck in the middle
        s += D.circ(o[0] + 0.5, o[1] + 0.6, 3.6, 'rgba(15,0,18,.5)') + '<g transform="rotate(' + -a * 2 + ' ' + o[0] + ' ' + o[1] + ')">' + D.circ(o[0], o[1], 3.5, '#17081f', 'stroke="' + C() + '" stroke-width=".6"') + D.circ(o[0], o[1], 2.4, 'none', 'stroke="rgba(255,255,255,.25)" stroke-width=".3"') + D.circ(o[0], o[1], 1.3, C()) + D.line(o[0], o[1] - 2.8, o[0], o[1] - 1.7, '#fff', 0.4) + '</g>';
        var from = pt(r.p), dy = r.p[1] > 4 ? 6.4 : -4.6; s += D.text(lim(from[0] + (r.p[0] >= 0 ? 3 : -3), 20, 80), from[1] + (r.p[1] > 4 ? 1.4 : r.p[1] < 0 ? 6.6 : -3.2), spot(r.p), 4.2, '#ffffff', r.p[0] > 3 ? 'middle' : r.p[0] >= 0 ? 'start' : 'end', '#17081f');
        if (away) s += D.text(lim(L[0], 25, 75), L[1] + (d.y < -4 ? -5 : 8.6), spot([d.x, d.y]), 4.6, TEAL, 'middle', '#17081f');
        return crowd() + floor(true) + s;
      };
      body.point = function () { return d.x !== r.ans[0] ? [d.x < r.ans[0] ? 41 : 17, 113] : d.y !== r.ans[1] ? [d.y < r.ans[1] ? 65 : 89, 113] : null; };
      body.dance = function (won) { act = { k: 0 }; var goal = won ? 1 : 0.34; run(X, won ? 1300 : 900, function (k) { if (!act) return; act.k = k * goal; V.set(body.draw()); }, function () { if (!won && act) { fx.shake(st, 0.8); } }); };
      body.missLine = function () { return d.x === r.trap[0] && d.y === r.trap[1] && Math.abs(r.turn) !== 180 ? 'Spotlight on nobody. She is turning the other way.' : 'Spotlight on nobody. Watch which way the arm swings.'; };
    }

    // the roof is alive: the pigeon, the pool and the two speakers answer a finger, any time
    var ruf = function () { X.wave += 1; X.later(2300, function () { X.say(X.askFor()); }); };
    st.el.addEventListener('click', function (e) {
      if (X.demo || X.step() < 2) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, bx = 90.5 + (X.index % 2) * 4, n;
      if (Math.abs(x - bx) < 5 && Math.abs(y - 78.5) < 5.5) {
        n = X.memo.coo = (X.memo.coo || 0) + 1; sound(n % 5 ? 'toot' : 'yes'); fx.boom(st, 'petal', bx, 77, { n: n % 5 ? 7 : 26, size: 0.9, colors: ['#8b9ab8', '#c3cde0', '#ffffff'] });
        X.say(['Coo. That was a 4 out of 10.', 'The pigeon would like a solo.', 'The pigeon knows this dance. Badly.', 'Coo. Fine. 6 out of 10.', 'That was its cousin. Same attitude.'][(n - 1) % 5]); ruf();
        if (n % 5 === 0) fx.fly(st, '', [bx, 78], [8, 32], { html: '<svg viewBox="-5 -5 10 10" style="width:100%;height:100%;overflow:visible">' + bird(0, 0, 1.2, -70, true) + '</svg>', size: 11, high: 22, ms: 1500 });
      } else if (x > 87 && y > 32 && y < 70) { sound('pop'); fx.boom(st, 'splash', x, y, { n: 20, size: 0.8, colors: ['#c9fbff', '#ffffff', '#54e6dd'] }); }
      else if (x < 12 && ((y > 37 && y < 47) || (y > 82.5 && y < 92))) { sound('chop'); fx.boom(st, 'ring', 4.6, y < 60 ? 42.5 : 88, { size: 0.8, colors: [C()] }); fx.boom(st, 'ring', 8.6, y < 60 ? 42.5 : 88, { size: 0.8, colors: [C()] }); fx.shake(st, 0.6); }
    });

    /* ---------------------------------------------------------------- the frame */
    var deck = function () { var s = '', i, c = C(), on = X.step() === 1 ? taps : 0; s += D.rect(17, 31, 66, 63, 'rgba(15,0,18,.45)', 5) + D.rect(16, 30, 66, 62, '#241431', 5, 'stroke="#5e3a63" stroke-width=".8"'); for (i = 0; i < 16; i++) { var h = 2 + (on ? ((i * 7 + on * 5) % 6) * 1.1 * (0.5 + on * 0.25) : 0); s += D.rect(20 + i * 3.7, 89.4 - h, 2.4, h, i / 16 < on / 3 ? c : '#4b3556', 0.6); } s += D.circ(46, 58, 23.4, '#0f0616') + '<g' + (on ? ' class="k-spin" style="animation-duration:' + (5 - on) + 's"' : '') + '>' + D.circ(46, 58, 22.6, '#1a0d24'); for (i = 0; i < 6; i++) s += D.circ(46, 58, 10 + i * 2.2, 'none', 'stroke="rgba(255,255,255,' + (0.07 + (i % 2) * 0.05) + ')" stroke-width=".4"'); s += D.poly([[46, 58], [38, 37], [44, 35.4]], 'rgba(255,255,255,.12)') + D.poly([[46, 58], [54, 79], [48, 80.6]], 'rgba(255,255,255,.12)') + D.circ(46, 58, 7.6, c) + D.pic(X.pick(), 46, 57.4, 8) + '</g>'; return s + D.circ(75, 38, 3.4, '#5e4a68') + D.path('M75 38L74 60L' + (62 - on * 1.4) + ' 70', 'none', 'stroke="#e9dcf2" stroke-width="1.5"') + D.rect(59 - on * 1.4, 68.6, 5, 3, c, 0.8) + D.circ(75, 38, 1.6, '#e9dcf2'); };
    return {
      draw: function () { if (!X.started()) { V.set(crowd() + deck()); return; } V.set(body.draw()); if (body.after) body.after(); },
      point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help ? body.point() : null; },
      miss: function () { body.dance(false); X.say(body.missLine()); X.later(kind === 'lanes' ? 5200 : 4600, function () { act = null; zoom = 1; X.say(X.askFor()); }); },
      win: function () {
        var c = C(), end = X.index === X.total - 1; lit = true; body.dance(true); X.say(end ? 'One take. Even the pigeon is clapping.' : ['Clean landing. Again!', 'The roof next door is cheering.', 'Now that is how you land.', 'The pigeon is taking notes.'][X.index % 4]);
        X.sk.after(fx.calm ? 10 : 1000, function () { fx.flash(st, 'rgba(255,255,255,.45)'); fx.boom(st, 'confetti', 50, 70, { n: 60, colors: [c, TEAL, '#ffb627', '#ffffff'] }); fx.boom(st, 'spark', 22, 40, { colors: [c, '#ffffff'] }); fx.boom(st, 'spark', 78, 40, { colors: [TEAL, '#ffffff'] }); });
        if (end) X.sk.after(900, function () { fx.finale(X, [c, TEAL, '#ffb627']); });
      }
    };
  };
})();
