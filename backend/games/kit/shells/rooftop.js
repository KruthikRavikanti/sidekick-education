/* Sidekick game shell: rooftop. Rooftop Run, parkour across a city on a summer morning (grade 8). It sits on core.js, look.js, pieces.js.
   The city stands on a grid, one window row to a unit, and everything is drawn to scale. Along is orange, up is blue, the straight leap is pink.
   When a try does not fit, an umbrella opens. Every time.
     walk: [[1, 2], [4, 6]], trap: [4, 5]       lay a plank along and a ladder up (or down) from the first roof to the second. 3 and 4.
     leap: [[1, 2], [4, 6]], trap: 7            cut the cable for the straight leap: stretch one square until it holds the tiles of both leg squares. 5.
     box: [3, 4, 12], trap: [7, 19]             a glass tower 3 by 4 by 12. First the rope across the floor (5), then the rope up to the far corner (13).
     ladder: 10, up: 8, trap: 2                 a ladder 10 long has to touch a ledge 8 up. Drag its foot. 6.
   Every length must come out whole. Points from -9 to 15.   Round keys: one line above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), gear (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PI = Math.PI, serial = 0;
  var no = function (t) { K.fail('rooftop', t); };
  var ALONG = '#f2651d', UP = '#1f6fe0', LEAP = '#d81b72', INK = '#16233a', PAPER = '#ffffff';
  var WALLS = ['#f7b8a0', '#f9d58c', '#a9d6c4', '#c9c0ea', '#f3a9b5', '#b9d4f2'];

  var T = K.look('rooftop', { sound: 'pluck|2', fx: 'whoosh', host: '🪁', sleek: { bg: ['#aee0fb', '#ffe6bf'], acc: ALONG, acc2: UP, light: true, pattern: 'none', crew: { style: 'cap', gear: 'none', skin: '#c68a5e', top: UP } }, art: function (p) {
    var H = p.T, t = p.top, g = P.grad(['#7cc7f4', '#bfe7fb', '#ffeccb', '#ffd9a8']), s = g.def + D.rect(0, 0, 100, H, g.url), i, r = 5, x = -2;
    s += D.circ(80, t + 3, 17, '#fff3c4', 'opacity=".55"') + D.circ(80, t + 3, 9, '#fff7dc') + P.cloud(20, t - 9, 1.15, '#ffffff', 'opacity=".95"') + P.cloud(52, t + 1, 0.75, '#ffffff', 'opacity=".8"') + P.cloud(95, t + 27, 0.8, '#ffffff', 'opacity=".75"');
    // two rows of far towers in the morning haze
    for (i = 0; i < 15; i++) { r = (r * 37 + 11) % 97; var w = 5 + r % 6, h = 26 + r % 25; s += D.rect(x, t + 100 - h - 22, w, h + 50, '#b9d9ee', 0.6) + (r % 3 === 0 ? D.rect(x + w / 2 - 0.3, t + 72 - h, 0.6, 6, '#b9d9ee') : ''); x += w + 0.6; }
    for (i = 0, x = -4, r = 9; i < 12; i++) { r = (r * 41 + 7) % 97; w = 7 + r % 6; h = 14 + r % 18; s += D.rect(x, t + 100 - h, w, h + 50, '#d8dcea', 0.6); for (var k = 0; k < h / 5; k++) s += D.rect(x + 1.2, t + 101.6 - h + k * 5, w - 2.4, 1.2, '#ffffff', 0.3, 'opacity=".5"'); x += w + 0.8; }
    return s + D.rect(0, t + 100, 100, H, '#efc792') + D.rect(0, t + 100, 100, 1.2, '#fff3dc');
  } });
  var COAT = ['#ff5a2c', '#7a4be0', '#10a37f', '#e0218a', '#2468d8', '#d99100'];

  // the runner, side on, feet at (x, y), about 9 tall at s 1. pose: stand run climb hang float cheer sit
  var runner = function (x, y, s, pose, c, left, pic) {
    var skin = '#8d5a3b', leg = '#22304c', shoe = '#ffffff', L = function (d, col, w) { return D.path(d, 'none', 'stroke="' + col + '" stroke-width="' + w + '"'); }, o = '', sh = function (a, b) { return D.oval(a + 0.35, b, 1, 0.5, shoe, 'stroke="' + LEAP + '" stroke-width=".25"'); };
    var P1 = { stand: ['M-.3 -3.6L-.7 -.3M.4 -3.6L.8 -.3', [-0.7, -0.2, 0.8, -0.2], 'M-.6 -6.4L-1.500 -4.200M.6 -6.4L1.500 -4.200'], run: ['M-.2 -3.6L-2.200 -2.400 -3.600 -3M.3 -3.6L2 -2.600 2.400 -.4', [-3.800, -2.800, 2.500, -0.3], 'M-.4 -6.300L-2.300 -5.200 -2.800 -6.500M.5 -6.300L2 -5 3.200 -6'], climb: ['M-.2 -3.600L.9 -2.400 .6 -.5M.3 -3.6L1.500 -3 1.300 -1.900', [0.6, -0.4, 1.4, -1.8], 'M0 -6.300L1.200 -7.500 1.500 -9M.4 -6.300L1.700 -6.200 1.900 -7.500'], hang: ['M-.3 -3.600L-1.400 -1.800 -2.400 -1.400M.3 -3.600L-.4 -1.500 -1.400 -.7', [-2.500, -1.300, -1.400, -0.5], 'M-.4 -6.300L-.3 -10M.4 -6.300L.4 -10'], cheer: ['M-.3 -3.600L-1.300 -.3M.4 -3.600L1.400 -.3', [-1.300, -0.2, 1.400, -0.2], 'M-.6 -6.300L-2.200 -8.600M.6 -6.300L2.200 -8.600'] }; P1.float = [P1.stand[0].replace('-.7 -.3', '-1.200 -.6'), [-1.2, -0.5, 0.8, -0.2], 'M-.6 -6.300L-1.300 -5M.6 -6.300L1.300 -8.600'];
    var q = P1[pose] || P1.stand; o += L(q[0], leg, 1.35) + sh(q[1][0], q[1][1]) + sh(q[1][2], q[1][3]) + '<rect x="-1.300" y="-7" width="2.600" height="4" rx="1.100" fill="' + c + '"/>' + L(q[2], P.dark(c, 0.12), 1.05) + (pic ? D.pic(pic, -2, -5.4, 3.4) : '') + D.circ(0.2, -8.3, 1.35, skin) + '<path d="M-1.300 -8.500q.1 -1.600 1.600 -1.600 1.400 0 1.500 1.300l1 .2q0 .5 -.6 .5h-3.300z" fill="' + P.dark(c, 0.3) + '"/>' + D.circ(1, -8.1, 0.2, '#1b1420');
    if (pose === 'float') o += L('M1.300 -8.600V-13.500', '#5b4636', 0.4) + '<path d="M-4 -13q.6 -4.800 5.300 -4.800t5.300 4.800q-1.300 -1.200 -2.600 0 -1.300 -1.200 -2.700 0 -1.300 -1.200 -2.600 0 -1.300 -1.200 -2.700 0z" fill="#ffcf3a"/><path d="M-1.400 -13q.8 -4.400 2.700 -4.800 1.800 .5 2.700 4.800 -1.300 -1.200 -2.700 0 -1.300 -1.200 -2.700 0z" fill="#ff7a59"/>';
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (left ? -s : s) + ' ' + s + ')">' + o + '</g>';
  };
  var kite = function (x, y, s, c, i) { return '<g class="k-bob" style="animation-delay:-' + (i * 0.7) + 's"><g transform="translate(' + x + ' ' + y + ') rotate(' + (i % 2 ? 18 : -16) + ') scale(' + s + ')"><path d="M0 4q2 2 0 4t0 4" fill="none" stroke="' + INK + '" stroke-width=".35"/><path d="M-1 6.500l2 .8 -2 .8zM1.200 9.200l-2 .8 2 .8z" fill="' + c + '"/><path d="M0 -4.600L3.200 0 0 4.200 -3.200 0z" fill="' + c + '"/><path d="M0 -4.600L3.200 0H0z" fill="#ffffff" opacity=".45"/><path d="M0 4.200L-3.200 0H0z" fill="#000000" opacity=".12"/></g></g>'; };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, root = function (v) { var q = Math.round(Math.sqrt(v)); return q * q === v ? q : 0; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var num = function (v) { return String(v).replace('-', '−'); }, spot = function (p) { return '(' + num(p[0]) + ', ' + num(p[1]) + ')'; };
  var tag = function (x, y, t, c, size) { size = size || 4.2; var w = String(t).length * size * 0.6 + 2.6; return D.rect(x - w / 2, y - size * 0.72, w, size * 1.42, PAPER, 1.5, 'stroke="' + c + '" stroke-width=".6"') + K.txt(x, y + size * 0.36, t, size, c); };

  S.shell.add('rooftop', function (spec) {
    return K.build('rooftop', spec, {
      picks: ['🪁', '🧢', '🎧', '🎒', '🛹', '📻'], pickKey: 'gear', pickLabel: 'Take this along', lines: ['Pick what you carry.', 'Warm up. Tap the runner 3 times.'], intro: 'Pick what you carry. Warm up with 3 taps.', hostLabel: 'The route planner', emoji: '🪁', done: 'You crossed the whole city.', last: 'Last roof. No help this time.', askSize: 4, cheerAt: [50, 31],
      read: function (o, nm) {
        var r = { kind: o.walk ? 'walk' : o.leap ? 'leap' : o.box ? 'box' : o.ladder ? 'ladder' : '', trap: Array.isArray(o.trap) ? o.trap : [o.trap] }, q = o.walk || o.leap; if (!r.kind) no(nm + ' needs one of walk, leap, box, ladder');
        if (q) { if (q.length !== 2 || !q.every(function (p) { return p.length === 2 && int(p[0], -9, 15) && int(p[1], -9, 15); })) no(nm + ' needs two points'); r.a = q[0]; r.b = q[1]; r.dx = q[1][0] - q[0][0]; r.dy = q[1][1] - q[0][1]; r.legs = [Math.abs(r.dx), Math.abs(r.dy)]; r.L = root(r.dx * r.dx + r.dy * r.dy); if (!r.legs[0] || !r.legs[1] || !r.L) no(nm + ': the legs and the leap must be whole numbers over 0'); r.ans = r.kind === 'walk' ? r.legs : [r.L]; r.top = r.kind === 'walk' ? 16 : r.legs[0] + r.legs[1] + 2; }
        if (r.kind === 'box') { r.box = o.box; if (o.box.length !== 3 || !o.box.every(function (v) { return int(v, 1, 30); })) no(nm + ' needs `box`: three whole edges'); r.f = root(o.box[0] * o.box[0] + o.box[1] * o.box[1]); r.g = root(r.f * r.f + o.box[2] * o.box[2]); if (!r.f || !r.g) no(nm + ': both ropes must come out whole'); r.ans = [r.f, r.g]; r.top = o.box[0] + o.box[1] + o.box[2] + 1; }
        if (r.kind === 'ladder') { r.len = o.ladder; r.up = o.up; r.ans = [root(o.ladder * o.ladder - o.up * o.up)]; r.top = o.ladder; if (!int(o.ladder, 3, 26) || !int(o.up, 1, 25) || !r.ans[0]) no(nm + ': the foot must be a whole number out'); }
        if (r.trap.length !== r.ans.length || !r.trap.every(function (v) { return int(v, 1, r.top); }) || String(r.trap) === String(r.ans)) no(nm + ' needs a `trap` like the answer ' + r.ans + ', 1 to ' + r.top); return r;
      },
      data: function (G) { var r = G.r; return { v: r.kind === 'ladder' ? [r.len] : r.ans.map(function () { return 1; }), cur: 0 }; },
      say: function (G) { return { walk: 'Drag the plank and the ladder at the bottom. Together they must reach the other roof.', leap: 'Drag the pink square bigger. It has to hold every tile of the other two.', box: 'Set the floor rope first. Then set the rope up to the far corner.', ladder: 'Drag the foot of the ladder. The top has to touch the ledge.' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return r.kind === 'walk' ? 'Get from A to B. How long is each leg?' : r.kind === 'leap' ? 'How long is the straight leap from A to B?' : r.kind === 'box' ? 'Tower: ' + r.box.join(' by ') + '. Corner to far corner?' : 'A ' + r.len + ' foot ladder, a ledge ' + r.up + ' up. Where does the foot go?'; },
      action: function (G) { return { walk: 'Run it', leap: 'Leap', box: 'Send it', ladder: 'Swing it up' }[G.r.kind]; },
      win: function (G) { var r = G.r; return r.kind === 'walk' ? r.legs[0] + ' along and ' + r.legs[1] + (r.dy > 0 ? ' up' : ' down') + '. Those are the legs of the triangle.' : r.kind === 'leap' ? r.legs[0] * r.legs[0] + ' + ' + r.legs[1] * r.legs[1] + ' = ' + r.L * r.L + ', and ' + r.L + ' × ' + r.L + ' = ' + r.L * r.L + '. The leap is ' + r.L + '.' : r.kind === 'box' ? 'Floor: ' + r.box[0] + ' and ' + r.box[1] + ' make ' + r.f + '. Then ' + r.f + ' and ' + r.box[2] + ' make ' + r.g + '.' : r.len * r.len + ' − ' + r.up * r.up + ' = ' + r.ans[0] * r.ans[0] + '. The foot is ' + r.ans[0] + ' out.'; },
      why: function (G) { var r = G.r; return r.kind === 'walk' ? 'Count the spaces you cross, not the points you touch.' : r.kind === 'leap' ? r.legs[0] + ' + ' + r.legs[1] + ' is the way round the corner. Add the squares: ' + r.legs[0] * r.legs[0] + ' + ' + r.legs[1] * r.legs[1] + '.' : r.kind === 'box' ? 'Adding edges is walking round. Find the right triangle on the floor first.' : 'Do not just take away. ' + r.up + ' × ' + r.up + ' plus foot × foot makes ' + r.len + ' × ' + r.len + '.'; },
      // "Watch one first!": what the parts are and what to do
      how: function (G) { return { walk: ['The plank goes along. The ladder goes up or down.', 'Drag them longer. One piece for each space.'], leap: ['Orange tiles are the along square. Blue tiles are the up square.', 'Drag the pink square bigger, until every tile fits.'], box: ['The green rope lies on the floor. The pink rope goes up.', 'Set the green one first. Then tap the pink card.'], ladder: ['The ladder is pink. Its foot stands on the ground.', 'Drag the foot until the top touches the ledge.'] }[G.r.kind]; },
      // "Let's do one together": the idea from zero, with the numbers of the round
      lesson: function (G) {
        var r = G.r, a = r.ans, q = function (v) { return v * v; };
        if (r.kind === 'walk') return ['Along: from ' + num(r.a[0]) + ' to ' + num(r.b[0]) + ' is ' + a[0] + ' spaces. That is the plank.', (r.dy > 0 ? 'Up' : 'Down') + ': from ' + num(r.a[1]) + ' to ' + num(r.b[1]) + ' is ' + a[1] + ' spaces. That is the ladder.', 'Count the spaces you cross, not the points.'];
        if (r.kind === 'leap') return ['The legs are ' + r.legs[0] + ' along and ' + r.legs[1] + (r.dy > 0 ? ' up.' : ' down.'), r.legs[0] + ' × ' + r.legs[0] + ' is ' + q(r.legs[0]) + ' tiles. ' + r.legs[1] + ' × ' + r.legs[1] + ' is ' + q(r.legs[1]) + '. Together: ' + q(r.L) + '.', 'Which square holds ' + q(r.L) + '? ' + r.L + ' × ' + r.L + '. The leap is ' + r.L + '.'];
        if (r.kind === 'box') return ['Lie down first: ' + q(r.box[0]) + ' + ' + q(r.box[1]) + ' = ' + q(r.f) + ', and that is ' + r.f + ' × ' + r.f + '.', 'So the floor rope is ' + r.f + '. Now stand up: ' + q(r.f) + ' + ' + q(r.box[2]) + ' = ' + q(r.g) + '.', q(r.g) + ' is ' + r.g + ' × ' + r.g + '. The rope up is ' + r.g + '.'];
        return ['The ladder is the long side: ' + r.len + ' × ' + r.len + ' = ' + q(r.len) + '.', 'Going up uses ' + r.up + ' × ' + r.up + ' = ' + q(r.up) + '. That leaves ' + q(a[0]) + '.', a[0] + ' × ' + a[0] + ' = ' + q(a[0]) + ', so the foot goes ' + a[0] + ' out.'];
      },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = [], add = function (id, n) { if (n > 0) out.push({ tap: id, times: n }); };
        if (r.kind === 'walk') { add('moreA', v[0] - 1); add('moreB', v[1] - 1); return out; }
        if (r.kind === 'ladder') { var k0 = r.len - v[0]; add('less5', Math.floor(k0 / 5)); add('less', k0 % 5); return out; }
        v.forEach(function (n, i) { if (r.kind === 'box') out.push({ tap: 'rope' + (i + 1) }); add('more5', Math.floor((n - 1) / 5)); add('more', (n - 1) % 5); }); return out;
      },
      check: function (r, d) { return r.ans.every(function (v, i) { return d.v[i] === v; }); }, trap: function (r, d) { return r.trap.every(function (v, i) { return d.v[i] === v; }); },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, kind = r.kind, V = K.view(X, 0, 26, 100, 74, 3, true), act = null, taps = 0, id = 'rr' + (serial += 1), low = 1, grab = 0;
    var C = function () { return COAT[X.memo.kind] || COAT[0]; }, live = function () { return X.teach >= 1 || X.help || X.won(); };
    var man = function (x, y, s, pose, left) { return runner(x, y, s, pose, C(), left, X.pick()); };
    var KITES = [[7, 34], [93, 33], [16, 42], [85, 43], [5, 52], [94, 54], [50, 31]], kites = function () { var s = '', i, n = X.index + (X.won() ? 1 : 0) + (X.won() && X.index === X.total - 1 ? 3 : 0); for (i = 0; i < Math.min(n, KITES.length); i++) s += kite(KITES[i][0], KITES[i][1], 0.95, COAT[(i + X.memo.kind) % 6], i); return s; };
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 92, h: 50, x: 50, y: 66, label: 'The runner', hand: [30, 72], onTap: function (n, sp) { var was = taps; taps = n; run(X, 420, function (k) { hop = was + (n - was) * k; if (X.step() === 1) V.set(roofs()); }); fx.boom(st, 'dust', 16 + (n - 1) * 24, 73, {}); } }); var hop = 0;
    var reset = function () { act = null; };
    var set = function (i, v) { if (v < low || v > r.top) { sound('no'); return false; } d.v[i] = v; d.moved = true; return true; };
    var by = function (i, dv) { return function () { reset(); var j = i == null ? d.cur : i, v = lim(d.v[j] + dv, low, r.top); if (v === d.v[j]) { sound('no'); return; } set(j, v); sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); }; };
    var touch = function (o) { o.on = function () { return X.started() && !X.won(); }; var s0 = o.set; o.set = function (v) { reset(); X.wave += 1; X.say(X.askFor()); s0(v); sound('tick'); X.draw(); st.changed(); }; K.touch(st, o); };

    // ---- the city on a grid. box: the part of the picture it gets
    var city = function (bx, by0, bw, bh) {
      var x0 = Math.min(0, r.a[0], r.b[0]) - 1.4, x1 = Math.max(0, r.a[0], r.b[0]) + 1.4, y0 = Math.min(0, r.a[1], r.b[1]) - 0.9, y1 = Math.max(r.a[1], r.b[1]) + 1.6, u = Math.min(bw / (x1 - x0), bh / (y1 - y0)), ox = bx + (bw - u * (x1 - x0)) / 2 - x0 * u, oy = by0 + bh + y0 * u; return { u: u, x: function (v) { return ox + v * u; }, y: function (v) { return oy - v * u; }, x0: x0, x1: x1, y0: y0, y1: y1, bx: bx, bw: bw, top: by0, bot: by0 + bh };
    };
    var house = function (M, px, py, c, w, k) { var x = M.x(px) - w / 2, y = M.y(py), h = M.bot - y, g = P.grad([P.light(c, 0.2), c, P.dark(c, 0.1)], 'flat'), s = g.def, i, n = Math.ceil(h / M.u), cols = Math.max(2, Math.round(w / 3.2)), j; s += D.rect(x, y, w, h, g.url) + D.rect(x - 0.7, y - 0.1, w + 1.4, 1.1, P.dark(c, 0.28), 0.4); for (i = 0; i < n; i++) for (j = 0; j < cols; j++) { var wy = y + (i + 0.36) * M.u + 0.7, wh = M.u * 0.42; if (wy + wh > M.bot - 0.4) continue; s += D.rect(x + (j + 0.5) * w / cols - w / cols * 0.27, wy, w / cols * 0.54, wh, (i * 3 + j + k) % 4 ? '#eaf7ff' : '#ffe9a8', 0.3, 'opacity=".9"'); } return s; };
    var ground = function (M) {
      var s = '', i, gx = 'rgba(22,60,110,.17)'; for (i = Math.ceil(M.x0); i <= M.x1; i++) s += D.line(M.x(i), M.y(M.y1), M.x(i), M.bot, gx, 0.25); for (i = Math.ceil(M.y0); i <= M.y1; i++) s += D.line(M.x(M.x0), M.y(i), M.x(M.x1), M.y(i), gx, 0.25); return s;
    };
    var axes = function (M) {
      var s = '', i, sy = M.y(0), sx = M.x(0), step = M.u < 4.2 ? 2 : 1, z = Math.min(3, Math.max(2.5, M.u * 0.8)); s += D.line(M.x(M.x0), sy, M.x(M.x1), sy, INK, 0.55) + D.line(sx, M.y(M.y1), sx, M.bot, INK, 0.55);
      for (i = Math.ceil(M.x0); i <= M.x1; i++) if (i && i % step === 0) s += D.line(M.x(i), sy - 0.7, M.x(i), sy + 0.7, INK, 0.4) + D.text(M.x(i), sy + 3.3, num(i), z, INK, 'middle', '#ffffff'); for (i = Math.ceil(M.y0); i <= M.y1; i++) if (i && i % step === 0) s += D.line(sx - 0.7, M.y(i), sx + 0.7, M.y(i), INK, 0.4) + D.text(sx - 1.2, M.y(i) + 1, num(i), z, INK, 'end', '#ffffff'); return s;
    };
    var pin = function (M, p, n, side) { var x = M.x(p[0]), y = M.y(p[1]), t = n + ' ' + spot(p), w = t.length * 2.15 + 2.4, cx = lim(x + side * (w / 2 + 2.6), w / 2 + 0.6, 99.4 - w / 2), y1 = y; if (n === 'A') y += 9; y = lim(y, M.top + 5.6, M.bot + 1.6); return D.circ(x, y1, 1.5, PAPER, 'stroke="' + INK + '" stroke-width=".7"') + D.rect(cx - w / 2, y - 7.4, w, 5.4, INK, 1.4) + K.txt(cx, y - 3.4, t, 3.7, '#ffffff'); };
    var plank = function (x1, y, x2, n) { var s = '', i, w = (x2 - x1) / Math.max(1, n), g = P.grad(['#ffc58a', ALONG]); for (i = 0; i < n; i++) s += D.rect(Math.min(x1 + i * w, x1 + (i + 1) * w) + 0.15, y - 0.9, Math.abs(w) - 0.3, 1.9, g.url, 0.5); return g.def + s; };
    var rungs = function (x, y1, y2, n) { var s = D.line(x - 1.25, y1, x - 1.25, y2, UP, 0.75) + D.line(x + 1.25, y1, x + 1.25, y2, UP, 0.75), i, h = (y2 - y1) / Math.max(1, n); for (i = 0; i < n; i++) s += D.line(x - 1.25, y1 + (i + 0.33) * h, x + 1.25, y1 + (i + 0.33) * h, UP, 0.55) + D.line(x - 1.25, y1 + (i + 0.67) * h, x + 1.25, y1 + (i + 0.67) * h, UP, 0.55) + D.line(x - 1.7, y1 + (i + 1) * h, x + 1.7, y1 + (i + 1) * h, P.dark(UP, 0.35), 0.7); return s; };
    var corner = function (x, y, sx, sy, c) { return D.path('M' + (x + sx * 2.3) + ' ' + y + 'v' + sy * 2.3 + 'h' + -sx * 2.3, 'none', 'stroke="' + (c || INK) + '" stroke-width=".6"'); };
    // the wash on a line between two roofs, and the street cat of this city: a pigeon on a wire
    var body = {}, sg = kind === 'walk' || kind === 'leap' ? [r.dx > 0 ? 1 : -1, r.dy > 0 ? 1 : -1] : [1, 1];

    if (kind === 'walk') {
      var M = city(3, r.a[1] > r.b[1] ? 31 : 28, 94, r.a[1] > r.b[1] ? 50.5 : 53.5), bw = Math.max(5.6, Math.min(12, M.u * 1.7, Math.abs(r.dx) * M.u * 0.62)), pc = 42 / 16, bars = [[5, 'plank', 'along', ALONG], [53, 'ladder', r.dy > 0 ? 'up' : 'down', UP]];
      X.key('lessA', '−', 13, 20, false, 'One plank less', by(0, -1), 7); X.key('moreA', '+', 36, 20, false, 'One plank more', by(0, 1), 7); X.key('lessB', '−', 64, 20, false, 'One ladder piece less', by(1, -1), 7); X.key('moreB', '+', 87, 20, false, 'One ladder piece more', by(1, 1), 7);
      bars.forEach(function (b, i) { touch({ x: b[0] - 3, y: 84.6, w: 47, h: 14.8, z: 8, dir: 'h', at: function () { return [Math.min(b[0] + 41, b[0] + d.v[i] * pc), 95.4]; }, value: function () { return d.v[i]; }, want: function (px) { return lim(Math.round((px - b[0]) / pc), 1, 16); }, set: function (v) { set(i, v); } }); });
      body.draw = function () {
        var s = ground(M), E = [r.a[0] + sg[0] * d.v[0], r.a[1] + sg[1] * d.v[1]], ax = M.x(r.a[0]), ay = M.y(r.a[1]), ex = M.x(E[0]), ey = M.y(E[1]), k = act ? act.k : 0, won = X.won(), show = live() || act, two = lim(k * 2, 0, 1), up = lim(k * 2 - 1, 0, 1), i;
        s += house(M, r.a[0], r.a[1], WALLS[X.index % 6], bw, 1) + house(M, r.b[0], r.b[1], WALLS[(X.index + 2) % 6], bw, 2) + axes(M);
        if (won) s += D.poly([[ax, ay], [ex, ay], [ex, ey]], LEAP, 'opacity=".22"') + D.line(ax, ay, ex, ey, LEAP, 0.9, 'stroke-dasharray="1.8 1.2"');
        if (show) { s += plank(ax, ay, ex, d.v[0]) + rungs(ex, ay, ey, d.v[1]) + corner(ex, ay, -sg[0], -sg[1]); if (X.teach >= 2 || X.help) { for (i = 1; i <= d.v[0]; i++) s += D.text(M.x(r.a[0] + sg[0] * (i - 0.5)), ay + (sg[1] > 0 ? 4 : -2), i, 3, ALONG, 'middle', '#fff'); for (i = 1; i <= d.v[1]; i++) s += D.text(ex + (sg[0] > 0 ? 3.4 : -3.4), M.y(r.a[1] + sg[1] * (i - 0.5)) + 1, i, 3, UP, 'middle', '#fff'); } }
        s += pin(M, r.a, 'A', r.dx > 0 ? (ax < 26 ? 0.1 : -1) : (ax > 74 ? -0.1 : 1)) + pin(M, r.b, 'B', r.dx > 0 ? 1 : -1);
        var z = Math.max(0.85, Math.min(1.25, M.u / 4.4)), left = sg[0] < 0;
        if (!act) s += man(ax, ay - 0.8, z, 'stand', left); else if (act.fall != null) s += man(ex + Math.sin(act.fall * 7) * 2, lim(ey - 1 + act.fall * 10, 40, 84), z, 'float', left); else s += k < 0.5 ? man(ax + (ex - ax) * two, ay - 0.8, z, 'run', left) : k < 1 ? man(ex - sg[0] * 1.4, ay + (ey - ay) * up + 1, z, 'climb', left) : man(ex, ey - 0.8, z, won ? 'cheer' : 'stand', left);
        // the kit bag: planks and ladder pieces, one for each unit
        s += D.rect(1.5, 83, 97, 15.4, 'rgba(255,255,255,.9)', 2.4, 'stroke="rgba(22,35,58,.2)" stroke-width=".4"');
        bars.forEach(function (b, j) { var j2, x = b[0], n = d.v[j], g = P.grad(['#ffc58a', ALONG]); s += K.txt(x, 87, b[1], 3.4, INK, 'start') + K.txt(x + 42, 87.2, n + ' ' + b[2], 4, b[3], 'end') + D.rect(x, 88.6, 42, 4.6, 'rgba(22,35,58,.08)', 1); for (j2 = 1; j2 < 16; j2++) s += D.line(x + j2 * pc, 89, x + j2 * pc, 92.8, 'rgba(22,35,58,.16)', 0.2); s += g.def; for (j2 = 0; j2 < n; j2++) s += j ? D.rect(x + j2 * pc + 0.1, 88.7, pc - 0.2, 0.9, UP, 0.3) + D.rect(x + j2 * pc + 0.1, 92.2, pc - 0.2, 0.9, UP, 0.3) + D.line(x + (j2 + 0.33) * pc, 89.2, x + (j2 + 0.33) * pc, 92.6, UP, 0.45) + D.line(x + (j2 + 0.72) * pc, 89.2, x + (j2 + 0.72) * pc, 92.6, UP, 0.45) : D.rect(x + j2 * pc + 0.12, 88.9, pc - 0.24, 4, g.url, 0.5); });
        return s;
      };
      body.point = function () { var i = d.v[0] !== r.ans[0] ? 0 : d.v[1] !== r.ans[1] ? 1 : -1; return i < 0 ? null : [(i ? 67 : 16) + (d.v[i] < r.ans[i] ? 23 : 0), 113]; };
      body.go = function (won) { act = { k: 0 }; run(X, 1500, function (k) { if (!act) return; act.k = k; V.set(kites() + body.draw()); }, function () { if (won || !act) return; act.fall = 0; sound('no'); run(X, 1800, function (k) { if (!act) return; act.fall = k; V.set(kites() + body.draw()); }); }); };
      body.miss = function () { var a = d.v[0] - r.ans[0], b = d.v[1] - r.ans[1]; return a > 0 && b > 0 ? (r.dy > 0 ? 'Past the roof and up in the clouds. Umbrella!' : 'Past the roof and through the street. Umbrella!') : a ? (a > 0 ? 'The plank runs right past the roof. Umbrella!' : 'The plank stops short. Umbrella!') : b > 0 ? (r.dy > 0 ? 'The ladder is longer than the building. Umbrella!' : 'The ladder goes right through the roof. Umbrella!') : 'The ladder ends in thin air. Umbrella!'; };
    }

    if (kind === 'leap') {
      var N = city(3, r.a[1] > r.b[1] ? 32 : 29.5, 94, r.a[1] > r.b[1] ? 28.5 : 31), cap = r.top, sq = [r.legs[0] * r.legs[0], r.legs[1] * r.legs[1]], t = Math.min(33.6 / cap, 88 / (r.legs[0] + r.legs[1] + cap + 2)), base = 97.4, sw = Math.max(5, Math.min(9, N.u * 1.7, Math.abs(r.dx) * N.u * 0.6)), cx0 = 5 + (r.legs[0] + r.legs[1] + 2) * t + (88 - (r.legs[0] + r.legs[1] + cap + 2) * t) * 0.72;
      X.key('less5', '− 5', 11, 18, false, 'Five shorter', by(0, -5), 5); X.key('less', '− 1', 31, 18, false, 'One shorter', by(0, -1), 5); X.key('more', '+ 1', 69, 18, false, 'One longer', by(0, 1), 5); X.key('more5', '+ 5', 89, 18, false, 'Five longer', by(0, 5), 5); var sign = K.readout(X, 50, 106, 17, 12);
      touch({ x: cx0 - 4, y: 61, w: 103 - cx0, h: 38.5, z: 8, dir: 'turn', at: function () { return [Math.min(96, cx0 + d.v[0] * t + 2), Math.max(63, base - d.v[0] * t - 2)]; }, value: function () { return d.v[0]; }, want: function (px, py) { return lim(Math.round((Math.max(px - cx0, base - py) - 1.2) / t), 1, cap); }, set: function (v) { set(0, v); } });
      var tiles = function (x, y, n, c, op) { return D.rect(x, y - n * t, n * t, n * t, c, 0.3, 'opacity="' + (op || 1) + '"'); }, mesh = function (x, y, n, c) { var s = '', i; for (i = 0; i <= n; i++) s += D.line(x + i * t, y, x + i * t, y - n * t, c, 0.22) + D.line(x, y - i * t, x + n * t, y - i * t, c, 0.22); return s; };
      // count tiles laid row by row from the bottom of an n wide square, starting after `from` tiles
      var fill = function (x, y, n, from, count, c) { var s = '', i = from, e = Math.min(n * n, from + count); while (i < e) { var row = Math.floor(i / n), col = i % n, m = Math.min(n - col, e - i); s += D.rect(x + col * t, y - (row + 1) * t, m * t, t, c); i += m; } return s; };
      body.draw = function () {
        var s = ground(N), n = d.v[0], ax = N.x(r.a[0]), ay = N.y(r.a[1]), bx = N.x(r.b[0]), bY = N.y(r.b[1]), won = X.won(), show = live() || act, k = act ? act.k : 0, pour = act ? lim(k * 2, 0, 1) : X.teach >= 1 || X.help ? 1 : 0, zip = lim(k * 2 - 1, 0, 1), i, j;
        s += house(N, r.a[0], r.a[1], WALLS[(X.index + 3) % 6], sw, 1) + house(N, r.b[0], r.b[1], WALLS[(X.index + 5) % 6], sw, 2) + axes(N);
        if (show) s += D.line(ax, ay, bx, ay, ALONG, 1.3) + D.line(bx, ay, bx, bY, UP, 1.3) + corner(bx, ay, -sg[0], -sg[1]) + tag((ax + bx) / 2, ay + (sg[1] > 0 ? 3.6 : -3.6), r.legs[0], ALONG, 3.6) + tag(bx + sg[0] * 4, (ay + bY) / 2, r.legs[1], UP, 3.6);
        var kk = n / r.L, end = [ax + (bx - ax) * Math.min(1, kk), ay + (bY - ay) * Math.min(1, kk)], sag = kk > 1 && act ? Math.min(16, Math.sqrt(kk * kk - 1) * r.L * N.u * 0.5) * zip : 0, on = function (q) { return [ax + (end[0] - ax) * q, ay + (end[1] - ay) * q + sag * 4 * q * (1 - q)]; };
        if (act || X.teach >= 2) s += D.path('M' + ax + ' ' + ay + 'Q' + (ax + end[0]) / 2 + ' ' + ((ay + end[1]) / 2 + sag * 2) + ' ' + end[0] + ' ' + end[1], 'none', 'stroke="' + LEAP + '" stroke-width="' + (act ? 1.1 : 0.8) + '"' + (act ? '' : ' stroke-dasharray="1.6 1.2"')); else s += D.line(ax, ay, bx, bY, LEAP, 0.5, 'stroke-dasharray=".6 1.8" opacity=".8"');
        s += pin(N, r.a, 'A', r.dx > 0 ? (ax < 26 ? 0.1 : -1) : (ax > 74 ? -0.1 : 1)) + pin(N, r.b, 'B', r.dx > 0 ? 1 : -1);
        var left = sg[0] < 0, q2 = won ? zip : lim(zip, 0, kk > 1 ? 0.5 : 1), pz = on(q2); if (act && act.fall != null) s += man(pz[0] + Math.sin(act.fall * 7) * 1.5, lim(pz[1] + 6 + act.fall * 7, 40, 62), 0.8, 'float', left); else if (act && zip > 0 && !(won && zip >= 1)) s += man(pz[0], pz[1] + 8.2, 0.8, 'hang', left); else s += won && zip >= 1 ? man(bx, bY - 0.4, 0.85, 'cheer', left) : man(ax, ay - 0.4, 0.85, 'stand', left);
        // the tile deck: the two leg squares and the leap square, one tile for each little square
        s += D.rect(1.5, 62.3, 97, 37.4, 'rgba(255,255,255,.92)', 2.4, 'stroke="rgba(22,35,58,.2)" stroke-width=".4"');
        var xs = [5, 5 + (r.legs[0] + 2) * t], c2 = [ALONG, UP], gone = act ? pour : 0;
        for (i = 0; i < 2; i++) { var L = r.legs[i], fs = Math.min(5, L * t * 0.42); if (show) { s += tiles(xs[i], base, L, c2[i], 0.18) + fill(xs[i], base, L, 0, Math.round(sq[i] * (1 - gone)), c2[i]) + mesh(xs[i], base, L, 'rgba(255,255,255,.75)') + (L * t > 7 ? K.txt(xs[i] + L * t / 2, base - L * t / 2 + fs * 0.36, sq[i], fs, gone > 0.6 ? c2[i] : '#ffffff') : '') + K.txt(xs[i] + L * t / 2, base - L * t - 1.2, L * t > 8 ? L + ' × ' + L : L, 3, c2[i]); } else s += D.rect(xs[i], base - 12, 11, 12, 'none', 1, 'stroke="' + c2[i] + '" stroke-width=".6" stroke-dasharray="1.6 1.2"') + K.txt(xs[i] + 5.5, base - 4.2, '?', 6, c2[i]) + K.txt(xs[i] + 5.5, base - 13.4, i ? 'up' : 'along', 3, c2[i]); if (!show && i === 0) xs[1] = 19; }
        s += tiles(cx0, base, n, '#ffd9e8') + (pour ? fill(cx0, base, n, 0, Math.round(sq[0] * pour), ALONG) + fill(cx0, base, n, Math.round(sq[0] * pour), Math.round(sq[1] * pour), UP) : '') + mesh(cx0, base, n, pour ? 'rgba(255,255,255,.75)' : 'rgba(216,27,114,.45)') + D.rect(cx0, base - n * t, n * t, n * t, 'none', 0.3, 'stroke="' + LEAP + '" stroke-width=".9"');
        s += D.text(cx0, base - n * t - (n * t < 21 ? 8 : 1.4), n + ' × ' + n + ' = ' + n * n, 3.4, LEAP, 'start', '#ffffff'); var over = sq[0] + sq[1] - n * n; if (pour === 1 && over > 0 && (X.teach >= 1 || X.help || act)) s += K.txt(cx0 - 1.4, 66.6, over + ' left over', 3.1, UP, 'end');
        return s;
      };
      body.after = function () { sign.set(d.v[0], 'leap', 5.2); };
      body.point = function () { var g = r.L - d.v[0]; return !g ? null : [g >= 5 ? 92 : g > 0 ? 72 : g <= -5 ? 14 : 34, 113]; };
      body.go = function (won) { act = { k: 0 }; run(X, 2000, function (k) { if (!act) return; act.k = k; V.set(kites() + body.draw()); }, function () { if (won || !act) return; act.fall = 0; sound('no'); run(X, 1600, function (k) { if (!act) return; act.fall = k; V.set(kites() + body.draw()); }); }); };
      body.miss = function () { var g = d.v[0] - r.L; return g > 0 ? 'So much cable it sags. Look at the empty tiles.' : 'Too short! ' + (r.L * r.L - d.v[0] * d.v[0]) + ' tiles do not fit.'; };
    }

    if (kind === 'box') {
      // the tower can be turned with a finger. yaw 45 shows the floor's long way from left to right
      var B = r.box, yaw = 45, bu = Math.min(66 / r.f, 43 / (B[2] + 0.42 * r.f)), mx = 50, my = 73 - 0.21 * r.f * bu, at = function (x, y, z) { var a = yaw * PI / 180, px = x - B[0] / 2, py = y - B[1] / 2; return [mx + (px * Math.cos(a) + py * Math.sin(a)) * bu, my + (0.42 * (px * Math.sin(a) - py * Math.cos(a)) - z) * bu]; }, y0 = 45;
      K.touch(st, { x: 12, y: 28, w: 76, h: 48, z: 6, relative: true, on: function () { return X.started() && !act; }, start: function (p) { y0 = yaw - p[0] * -1.6; }, value: function () { return yaw; }, want: function (x) { return Math.round(y0 - x * 1.6); }, set: function (v) { yaw = v; V.set(kites() + body.draw()); } });
      X.key('less5', '− 5', 14, 21, false, 'Five shorter', by(null, -5), 5); X.key('less', '− 1', 38, 21, false, 'One shorter', by(null, -1), 5); X.key('more', '+ 1', 62, 21, false, 'One longer', by(null, 1), 5); X.key('more5', '+ 5', 86, 21, false, 'Five longer', by(null, 5), 5);
      [0, 1].forEach(function (i) { K.hot(X, 'rope' + (i + 1), 26 + i * 48, 89, 46, 21, i ? 'The rope up to the far corner' : 'The rope across the floor', function () { d.cur = i; sound('tick'); }); });
      var from = 0; touch({ x: 3, y: 78.5, w: 94, h: 21, z: 11, relative: true, start: function (p) { d.cur = p[0] < 50 ? 0 : 1; from = d.v[d.cur] - p[0] / 2.4; X.draw(); }, value: function () { return d.v[d.cur]; }, want: function (x) { return lim(Math.round(from + x / 2.4), 1, r.top); }, set: function (v) { set(d.cur, v); } });
      // the true shape of a right triangle, lying flat, with the child's rope laid on its slope
      var card = function (i, legs, n, on) {
        var x = 3 + i * 48, y = 78.5, c = i ? LEAP : '#0d8f72', big = Math.max(legs[0], legs[1]), sm = Math.min(legs[0], legs[1]), L = r.ans[i], sum = legs[0] * legs[0] + ' + ' + legs[1] * legs[1] + ' = ?', z = Math.min((sum.length > 11 ? 15 : 18) / big, 10 / sm), x0 = x + 3.4, y0 = y + 17, x1 = x0 + big * z, y1 = y0 - sm * z, kk = n / L, know = X.teach >= 1 || X.help || act, first = i === 1 && !act && !X.help && X.teach < 2 ? d.v[0] : null, lt = [legs[0] >= legs[1] ? legs[0] : legs[1], sm], s = D.rect(x, y, 46, 21, PAPER, 2.2, 'stroke="' + (on ? c : 'rgba(22,35,58,.22)') + '" stroke-width="' + (on ? 1.1 : 0.5) + '"');
        s += D.poly([[x0, y0], [x1, y0], [x1, y1]], c, 'opacity=".14"') + D.line(x0, y0, x1, y0, INK, 0.7) + D.line(x1, y0, x1, y1, INK, 0.7) + corner(x1, y0, -1, -1); if (know) { s += D.line(x0, y0, x1, y1, c, 0.35, 'stroke-dasharray=".8 .8"') + D.line(x0, y0, x0 + (x1 - x0) * Math.min(kk, 1.16), y0 + (y1 - y0) * Math.min(kk, 1.16), c, 1.5) + D.circ(x0 + (x1 - x0) * Math.min(kk, 1.16), y0 + (y1 - y0) * Math.min(kk, 1.16), 0.9, c); } else s += D.line(x0, y0, x1, y1, c, 0.9, 'stroke-dasharray="1.4 1.1"');
        s += K.txt((x0 + x1) / 2, y0 + 3.1, lt[0], 3.2, INK) + K.txt(x1 + 1.2, (y0 + y1) / 2 + 1, lt[1], 3.2, INK, 'start') + K.txt(x + 2.4, y + 4.6, i ? 'rope up' : 'floor rope', 3.3, c, 'start') + K.txt(x + 43.5, y + 7.4, n, 6.4, c, 'end'); if (X.teach >= 1 || X.help) s += K.txt(x + 43.8, y + 12, sum, sum.length > 11 ? 2.6 : 3, INK, 'end') + K.txt(x + 43.5, y + 16, n + '² = ' + n * n, 3.3, c, 'end'); return s;
      };
      body.draw = function () {
        var s = '', i, j, O = at(0, 0, 0), Q = at(B[0], B[1], 0), R = at(B[0], B[1], B[2]), glass = '#8fd0f0', n = d.v, know = X.teach >= 1 || X.help || act, k = act ? act.k : 0, won = X.won(), GREEN = '#0d8f72', p = function (a, b, q) { return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };
        var sn = Math.sin(yaw * PI / 180), cs = Math.cos(yaw * PI / 180), A1 = at(B[0], 0, 0), A2 = at(0, B[1], 0), fxn = sn > 0 ? B[0] : 0, fyn = cs > 0 ? 0 : B[1], up = function (x, y) { return at(x, y, B[2]); }, wallX = function (x) { return [at(x, 0, 0), at(x, B[1], 0), up(x, B[1]), up(x, 0)]; }, wallY = function (y) { return [at(0, y, 0), at(B[0], y, 0), up(B[0], y), up(0, y)]; }, edge = function (a, b, w, c) { return D.line(a[0], a[1], b[0], b[1], c || '#1c4f78', w); };
        s += D.oval(mx, my + 1.2, r.f * 0.56 * bu, r.f * 0.26 * bu, 'rgba(22,35,58,.16)') + D.poly([O, A1, Q, A2], '#ffe7b8') + D.poly(wallX(B[0] - fxn), glass, 'opacity=".3"') + D.poly(wallY(B[1] - fyn), glass, 'opacity=".24"');
        for (i = 1; i < B[0]; i++) s += edge(at(i, 0, 0), at(i, B[1], 0), 0.2, 'rgba(22,35,58,.2)'); for (i = 1; i < B[1]; i++) s += edge(at(0, i, 0), at(B[0], i, 0), 0.2, 'rgba(22,35,58,.2)');
        s += D.poly([O, A1, Q], GREEN, 'opacity=".28"') + D.poly([O, Q, R], LEAP, 'opacity="' + (d.cur === 1 || act ? 0.26 : 0.1) + '"');
        var fe = p(O, Q, Math.min(n[0] / r.f, 1.25)), ge = p(O, R, Math.min(n[1] / r.g, 1.25));
        if (know) s += D.line(O[0], O[1], Q[0], Q[1], GREEN, 0.4, 'stroke-dasharray="1 1"') + D.line(O[0], O[1], R[0], R[1], LEAP, 0.4, 'stroke-dasharray="1 1"') + D.line(O[0], O[1], fe[0], fe[1], GREEN, 1.4) + (d.cur === 1 || act ? D.line(O[0], O[1], ge[0], ge[1], LEAP, 1.5) : ''); else s += D.line(O[0], O[1], Q[0], Q[1], GREEN, 1, 'stroke-dasharray="1.6 1.2"') + D.line(O[0], O[1], R[0], R[1], LEAP, 1, 'stroke-dasharray="1.6 1.2"');
        // the two glass walls nearest to you, the roof, the window rows and every edge
        s += D.poly(wallY(fyn), glass, 'opacity=".16"') + D.poly(wallX(fxn), '#ffffff', 'opacity=".2"') + D.poly([up(0, 0), up(B[0], 0), R, up(0, B[1])], '#d6efff', 'opacity=".5"');
        for (j = 1; j < B[2]; j++) s += edge(at(0, fyn, j), at(B[0], fyn, j), 0.25, 'rgba(255,255,255,.75)') + edge(at(fxn, 0, j), at(fxn, B[1], j), 0.25, 'rgba(255,255,255,.75)');
        [[0, 0], [B[0], 0], [B[0], B[1]], [0, B[1]]].forEach(function (c, q, all) { var z = all[(q + 1) % 4], hid = c[0] !== fxn && c[1] !== fyn, low2 = c[0] !== fxn && z[0] !== fxn || c[1] !== fyn && z[1] !== fyn; s += edge(at(c[0], c[1], 0), up(c[0], c[1]), hid ? 0.35 : 0.65, hid ? '#4c86ad' : '') + edge(at(c[0], c[1], 0), at(z[0], z[1], 0), low2 ? 0.35 : 0.65, low2 ? '#4c86ad' : '') + edge(up(c[0], c[1]), up(z[0], z[1]), 0.65); });
        var l0 = p(at(0, fyn, 0), at(B[0], fyn, 0), 0.5), l1 = p(at(fxn, 0, 0), at(fxn, B[1], 0), 0.5), far = [[0, 0], [B[0], 0], [B[0], B[1]], [0, B[1]]].sort(function (a, b) { return at(b[0], b[1], 0)[0] - at(a[0], a[1], 0)[0]; })[0], l2 = p(at(far[0], far[1], 0), up(far[0], far[1]), 0.5), out = function (q) { return q[0] < mx ? -2.6 : 2.6; };
        s += tag(l0[0] + out(l0), l0[1] + 2.4, B[0], INK, 3.6) + tag(l1[0] + out(l1), l1[1] + 2.4, B[1], INK, 3.6) + tag(l2[0] + 4, l2[1], B[2], INK, 3.6);
        if (!act && !won && X.teach >= 1) s += D.path('M7.5 37.500a6 2.600 0 1 0 10.500 -1.200', 'none', 'stroke="' + INK + '" stroke-width="1"') + D.poly([[15.6, 36.6], [19.8, 37], [18.2, 33.2]], INK) + D.text(13.5, 48.6, 'spin it', 3.2, INK, 'middle', '#ffffff');
        s += D.circ(O[0], O[1], 1.3, PAPER, 'stroke="' + INK + '" stroke-width=".6"') + D.line(R[0], R[1], R[0], R[1] - 7, INK, 0.5) + D.poly([[R[0], R[1] - 7], [R[0] + 5.6, R[1] - 5.4], [R[0], R[1] - 3.8]], LEAP);
        var hq = act ? p(O, R, won ? k : Math.min(k, n[1] / r.g, 1)) : null, side2 = O[0] <= mx ? -4.4 : 4.4; if (act && act.fall != null) s += man(hq[0] + Math.sin(act.fall * 7) * 1.6, hq[1] + 6 + act.fall * 8, 0.85, 'float'); else if (act && k > 0.02 && !(won && k >= 1)) s += man(hq[0] + 0.4, hq[1] + 8, 0.8, 'hang', R[0] < O[0]); else s += won ? man(R[0] - 3, R[1] + 0.2, 0.9, 'cheer') : man(O[0] + side2, O[1] + 1.4, 0.95, 'stand', side2 > 0);
        return s + card(0, [B[0], B[1]], n[0], d.cur === 0) + card(1, [(X.teach >= 2 || X.help) && n[0] === r.f || act || won ? r.f : n[0], B[2]], n[1], d.cur === 1);
      };
      body.point = function () { var i = d.v[0] !== r.f ? 0 : d.v[1] !== r.g ? 1 : -1, g; if (i < 0) return null; if (d.cur !== i) return [30 + i * 48, 94]; g = r.ans[i] - d.v[i]; return [g >= 5 ? 89 : g > 0 ? 65 : g <= -5 ? 17 : 41, 113]; };
      body.go = function (won) { act = { k: 0 }; run(X, 1700, function (k) { if (!act) return; act.k = k; V.set(kites() + body.draw()); }, function () { if (won || !act) return; act.fall = 0; sound('no'); run(X, 1800, function (k) { if (!act) return; act.fall = k; V.set(kites() + body.draw()); }); }); };
      body.miss = function () { return d.v[0] !== r.f ? 'The floor rope is off, so the rest is too. Umbrella!' : d.v[1] < r.g ? 'Floor rope: perfect. The rope up stops short.' : 'Floor rope: perfect. The rope up is too long.'; };
    }

    if (kind === 'ladder') {
      low = 1; var u2 = Math.min(56 / (r.len + 1), 62 / (r.len + 2)), wx = 78, gy = 93, gx = function (v) { return wx - v * u2; };
      X.key('less5', '− 5', 14, 21, false, 'Five feet closer', by(0, -5), 5); X.key('less', '− 1', 38, 21, false, 'One foot closer', by(0, -1), 5); X.key('more', '+ 1', 62, 21, false, 'One foot out', by(0, 1), 5); X.key('more5', '+ 5', 86, 21, false, 'Five feet out', by(0, 5), 5);
      touch({ x: 3, y: 30, w: 94, h: 68, z: 7, dir: 'h', at: function () { return [gx(d.v[0]), gy + 3.4]; }, value: function () { return d.v[0]; }, want: function (x) { return lim(Math.round((wx - x) / u2), 1, r.len); }, set: function (v) { set(0, v); } });
      body.draw = function () {
        var s = '', i, b = d.v[0], hi = Math.sqrt(Math.max(0, r.len * r.len - b * b)), show = live() && !act, k = act ? act.k : show ? 1 : 0, th = Math.acos(Math.min(1, b / r.len)) * k, tx = gx(b) + Math.cos(th) * r.len * u2, ty = gy - Math.sin(th) * r.len * u2, g = P.grad(['#f3a27f', '#d97a5c'], 'flat'), won = X.won(), ly = gy - r.up * u2, step = r.len > 14 ? 2 : 1;
        if (!show && !act) { tx = gx(b) + r.len * u2 * 0; ty = gy; }
        s += D.rect(0, gy, 100, 8, '#c9a574') + D.rect(0, gy, 100, 1, '#fff3dc') + g.def + D.rect(wx, 27, 24, gy - 27, g.url) + D.rect(wx - 1, 27, 26, 1.8, '#a8543c');
        for (i = 0; i < 11; i++) for (var j = 0; j < 4; j++) s += D.rect(wx + 1.6 + j * 5.6 + (i % 2) * 2, 31 + i * 5.7, 4.6, 2.2, 'rgba(120,40,20,.13)', 0.3);
        // feet up the wall and along the ground
        for (i = 1; i <= r.len; i++) if (gy - i * u2 > 30) s += D.line(wx, gy - i * u2, wx + (i % 5 ? 1.2 : 2.2), gy - i * u2, INK, 0.35) + (i % step === 0 && Math.abs(i - r.up) > 0.6 ? K.txt(wx + 3, gy - i * u2 + 1, i, 2.9, INK, 'start') : ''); for (i = 1; i <= r.len; i++) s += D.line(gx(i), gy, gx(i), gy + (i % 5 ? 1.2 : 2.2), INK, 0.35) + (i % step === 0 && Math.abs(gx(i) - gx(b)) > 3.4 ? K.txt(gx(i), gy + 4.8, i, 2.9, INK) : '');
        s += D.rect(wx - 6, ly, 10, 1.6, UP, 0.5) + D.pic('🪁', wx - 3, ly - 4.6, 8) + tag(wx + 12.5, ly + 0.6, r.up + ' up', UP, 3.6);
        if (show && X.teach >= 2 || X.help || won) s += D.poly([[gx(b), gy], [wx, gy], [wx, gy - hi * u2]], LEAP, 'opacity=".13"') + corner(wx, gy, -1, -1); s += D.line(gx(b), gy - 0.3, wx, gy - 0.3, ALONG, 1) + tag(b * u2 < 16 ? gx(b) - 9 : (gx(b) + wx) / 2, gy - 3.6, b + ' out', ALONG, 3.6);
        // the ladder: its length never changes
        var lad = function (x1, y1, x2, y2) { var a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * 1.1, ny = Math.cos(a) * 1.1, o = D.line(x1 + nx, y1 + ny, x2 + nx, y2 + ny, LEAP, 0.9) + D.line(x1 - nx, y1 - ny, x2 - nx, y2 - ny, LEAP, 0.9), q; for (q = 0; q < r.len; q++) { var f = (q + 0.5) / r.len; o += D.line(x1 + (x2 - x1) * f + nx, y1 + (y2 - y1) * f + ny, x1 + (x2 - x1) * f - nx, y1 + (y2 - y1) * f - ny, LEAP, 0.6); } return o; };
        if (show || act) { s += lad(gx(b), gy - 0.6, tx, ty - 0.6) + tag((gx(b) + tx) / 2 - 7, (gy + ty) / 2 - (hi < r.len * 0.4 ? 9 : 3), r.len + ' long', LEAP, 3.6); if (show && Math.abs(hi - r.up) > 0.01) s += D.line(wx - 6, ty, wx, ty, LEAP, 0.4, 'stroke-dasharray="1 .8"'); }
        else s += lad(6, 34, 6 + r.len * u2, 34) + tag(6 + r.len * u2 / 2, 39.4, r.len + ' long', LEAP, 3.6) + D.line(gx(b), gy - 9, gx(b), gy - 1, LEAP, 0.8) + D.poly([[gx(b) - 1.6, gy - 3], [gx(b) + 1.6, gy - 3], [gx(b), gy - 0.4]], LEAP);
        var c0 = act && act.climb != null ? act.climb : 0, mx = gx(b) + (tx - gx(b)) * c0 * 0.94, my = gy + (ty - gy) * c0 * 0.94; if (act && act.fall != null) s += man(wx - 14 + Math.sin(act.fall * 7) * 1.6, lim(ty + 4 + act.fall * 26, 44, gy), 1, 'float'); else s += c0 > 0 ? man(mx - 1, my + 1, 1, won && c0 >= 1 ? 'cheer' : 'climb') : man(Math.max(5, gx(b) - (b * u2 < 16 ? 19 : 6)), gy, 1.05, 'stand');
        return s;
      };
      body.point = function () { var g = r.ans[0] - d.v[0]; return !g ? null : [g >= 5 ? 89 : g > 0 ? 65 : g <= -5 ? 17 : 41, 113]; };
      body.go = function (won) { act = { k: 0 }; run(X, 900, function (k) { if (!act) return; act.k = k; V.set(kites() + body.draw()); }, function () { if (!act) return; sound('chop'); act.climb = 0; run(X, 1100, function (k) { if (!act) return; act.climb = k; V.set(kites() + body.draw()); }, function () { if (won || !act) return; act.fall = 0; sound('no'); run(X, 1400, function (k) { if (!act) return; act.fall = k; V.set(kites() + body.draw()); }); }); }); };
      body.miss = function () { return d.v[0] < r.ans[0] ? 'Too close in. The top shoots past the ledge.' : 'Too far out. The top never gets to the ledge.'; };
    }

    // the warm-up: three hops across the roofs
    var roofs = function () { var s = '', i, tops = [73, 68, 74, 66], k = lim(hop, 0, 3), j = Math.min(2, Math.floor(k)), f = k - j; for (i = 0; i < 4; i++) { var c = WALLS[i], g = P.grad([P.light(c, 0.2), c], 'flat'), x = 5 + i * 24, q, z; s += g.def + D.rect(x, tops[i], 18, 40, g.url) + D.rect(x - 0.8, tops[i] - 0.2, 19.6, 1.5, P.dark(c, 0.3), 0.5); for (q = 0; q < 4; q++) for (z = 0; z < 3; z++) s += D.rect(x + 2.4 + z * 4.9, tops[i] + 4.4 + q * 6.2, 3, 3.6, (q + z + i) % 3 ? '#eaf7ff' : '#ffe9a8', 0.3); } s += P.barrel(16, 73, 0.9, '#c07a45') + D.path('M41 58Q53 62 66 57', 'none', 'stroke="' + INK + '" stroke-width=".35"'); ['#ff7a59', '#ffd23f', '#1f6fe0'].forEach(function (c, i2) { s += '<path d="M' + (45 + i2 * 6) + ' ' + (59.2 + (i2 === 1 ? 0.9 : i2 ? 0.3 : 0)) + 'h4.200l1 1.800 -1.200 .6v3.600h-3.800v-3.600l-1.200 -.6z" fill="' + c + '"/>'; }); s += D.line(41, 58, 41, 68, INK, 0.5) + D.line(66, 57, 66, 74, INK, 0.5) + D.pic('🐦', 91, 63.4, 5.4); var y0 = tops[j], y1 = tops[Math.min(3, j + 1)]; return s + man(14 + k * 24, y0 + (y1 - y0) * f - Math.sin(f * PI) * 14 - 0.4, 1.75, f > 0.02 && f < 0.98 ? 'run' : k >= 3 ? 'cheer' : 'stand'); };
    return {
      draw: function () { if (!X.started()) { V.set(roofs()); return; } V.set(kites() + body.draw()); if (body.after) body.after(); },
      point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help ? body.point() : null; },
      miss: function () { body.go(false); X.say(body.miss()); X.later(6200, function () { act = null; X.say(X.askFor()); }); },
      win: function () {
        var end = X.index === X.total - 1, late = fx.calm ? 10 : kind === 'ladder' ? 1900 : 1500; body.go(true); X.say(end ? 'The whole city, roof to roof.' : ['Clean landing. Up goes a kite.', 'Smooth. The laundry did not even move.', 'The pigeons gave that a nine.', 'Straight across. No umbrella.'][X.index % 4]);
        X.sk.after(late, function () { fx.punch(st, 50, 56, 1.05); fx.boom(st, 'confetti', 50, 62, { n: 60, colors: [C(), UP, '#ffd23f', LEAP] }); fx.boom(st, 'star', 78, 42, { colors: ['#ffffff', '#ffd23f'] }); if (end) fx.finale(X, [C(), UP, LEAP, '#ffd23f']); });
      }
    };
  };
})();
