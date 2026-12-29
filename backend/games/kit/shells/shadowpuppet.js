/* Sidekick game shell: shadowpuppet. Shadow Puppets. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A tent at night, a warm sheet, a lamp. Luna the moth shows shadows. When the shapes fill the outline the puppet wakes up and moves.
     puppet: 'house'      drag flat shapes onto the sheet (tap one to turn it) until they fill the outline. Any way that fills it counts.
                          puppets: bus, house, boat, cat, rocket, fish, mushroom, sundae, flag. trap: some shapes are still missing.
     tower: [['cyl', 'cone']]      a clay tower in one color. Which solid blocks are hiding in it? Stack them: one list for each column, from the
                          ground up. blocks: cube, box (as tall as 2 cubes), cyl, cone. 2 cubes and 1 box are the same.
                          slip: [['cube', 'cone']] what a child builds who only sees "a tower".
   Round keys: puppet or tower; tray (puppet: more shapes, such as ['half'] ; tower: the blocks to choose from), name (what the tower is), teach, ask, why,
               win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), night ('plum', 'teal'), guests (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, NIGHT = 'plum';
  var NIGHTS = { plum: ['#1a0f2e', '#3d1f52', '#7a2b52', '#c2374f', '#8d1f3d'], teal: ['#071d2b', '#0f3d4d', '#1d6a6d', '#e08a2c', '#a8561a'] };

  K.look('shadowpuppet', { world: 'night|none|0||wood|-4', host: '🦋', fx: 'whoosh',
    face: function (m) {
      var eye = function (x) { return m === 'yay' ? '<path d="M' + (x - 8) + ' 50q8 -10 16 0" fill="none" stroke="#33203f" stroke-width="4" stroke-linecap="round"/>' : '<circle cx="' + x + '" cy="49" r="' + (m === 'oh' ? 12 : 10.500) + '" fill="#fff"/><circle cx="' + x + '" cy="50" r="7" fill="#33203f"/><circle cx="' + (x + 2.600) + '" cy="47" r="2.600" fill="#fff"/>'; }, wing = m === 'yay' ? -8 : 0;
      return '<g transform="translate(9 9) scale(.84)"><g transform="translate(0 ' + wing + ')"><path d="M36 60Q2 20 -4 46q-4 26 40 34zM64 60Q98 20 104 46q4 26 -40 34z" fill="#b69bf0"/><path d="M32 62Q10 36 6 50q-2 16 26 22zM68 62q22 -26 26 -12 2 16 -26 22z" fill="#f6d9ff"/><circle cx="14" cy="53" r="5" fill="#ff9f6b"/><circle cx="86" cy="53" r="5" fill="#ff9f6b"/></g>'
        + '<path d="M40 24Q34 4 18 4M60 24Q66 4 82 4" fill="none" stroke="#6b4a86" stroke-width="3" stroke-linecap="round"/><path d="M34 14l-7 5M30 8l-7 6M66 14l7 5M70 8l7 6" stroke="#6b4a86" stroke-width="2.600" stroke-linecap="round"/><path d="M22 102q2 -30 28 -30t28 30z" fill="#fff3e0"/><path d="M27 84q23 -12 46 0l-2 -9q-21 -10 -42 0z" fill="#ffffff"/>'
        + '<ellipse cx="50" cy="50" rx="31" ry="29" fill="#fff3e0"/><path d="M22 40q6 -16 28 -18 22 2 28 18 -8 -6 -14 -4 -6 -8 -14 -6 -8 -2 -14 6 -6 -2 -14 4z" fill="#ffffff"/>' + eye(37) + eye(63) + '<ellipse cx="25" cy="60" rx="5" ry="3.400" fill="#ff8fa8" opacity=".6"/><ellipse cx="75" cy="60" rx="5" ry="3.400" fill="#ff8fa8" opacity=".6"/>'
        + (m === 'yay' ? '<path d="M41 62q9 4 18 0 -1 11 -9 11t-9 -11z" fill="#8c2f3c"/>' : m === 'oh' ? '<ellipse cx="50" cy="67" rx="4" ry="5" fill="#8c2f3c"/>' : '<path d="M43 63q7 6 14 0" fill="none" stroke="#33203f" stroke-width="2.800" stroke-linecap="round"/>') + '</g>';
    },
    art: function (p) {
      var c = NIGHTS[NIGHT] || NIGHTS.plum, T = p.T, t = p.top, g = P.grad([c[0], c[1], c[2]]), w = P.grad(['#7a4522', '#4a2612']), i, s = g.def + w.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
      for (i = 0; i < 34; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 4), 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.4 + p.rnd() * 0.5).toFixed(2) + '"');
      // the tent: stripes that run to the top, a string of bulbs
      for (i = 0; i < 9; i++) s += D.poly([[50, t - 34], [i * 12.5 - 6, t + 90], [i * 12.5, t + 90]], '#fff', 'opacity=".045"');
      s += P.glow(50, t + 52, 62, '#ffb45e', 0.55);
      // the frame of the sheet and the sheet
      var sheet = P.grad(['#ffe7b0', '#ffd183', '#ffb65c']); s += sheet.def + D.rect(7, t + 24.6, 86, 58.4, '#3b1c0d', 3) + D.rect(7, t + 23.8, 86, 58.4, '#8a5128', 3) + D.rect(8.2, t + 25, 83.6, 1, '#c98a52', 0.5) + D.rect(10, t + 27, 80, 52.4, sheet.url, 1.4) + P.glow(50, t + 48, 38, '#fffbe6', 0.95) + D.path('M22 ' + (t + 27) + 'q3 26 -1 52M66 ' + (t + 27) + 'q-3 24 2 52', 'none', 'stroke="#e79a45" stroke-width=".5" opacity=".35"');
      // curtains, tied back
      [[0, 1], [100, -1]].forEach(function (q) { var x = q[0], k = q[1], cg = P.grad([c[3], c[4], P.dark(c[4], 0.25)]); s += cg.def + D.path('M' + x + ' ' + (t + 14) + 'H' + (x + 15 * k) + 'Q' + (x + 15 * k) + ' ' + (t + 48) + ' ' + (x + 4 * k) + ' ' + (t + 60) + 'Q' + (x + 9 * k) + ' ' + (t + 74) + ' ' + (x + 8 * k) + ' ' + (t + 92) + 'H' + x + 'Z', cg.url); for (i = 1; i < 4; i++) s += D.path('M' + (x + 3.6 * i * k) + ' ' + (t + 14) + 'Q' + (x + 3.4 * i * k) + ' ' + (t + 46) + ' ' + (x + (1 + i * 0.7) * k) + ' ' + (t + 60), 'none', 'stroke="#000" stroke-width=".6" opacity=".22"'); s += D.oval(x + 2.6 * k, t + 60, 3.6, 1.5, '#ffd23f') + D.circ(x + 5 * k, t + 62.400, 1.1, '#ffd23f'); });
      s += D.rect(0, t + 88, 100, T - t - 88, w.url) + D.rect(0, t + 88, 100, 1.2, '#c98a52'); for (i = 0; i < 6; i++) s += D.line(0, t + 95 + i * 7, 100, t + 95 + i * 7, '#2a1208', 0.4, 'opacity=".5"');
      for (i = 0; i < 9; i++) { var bx = 6 + i * 11, by = t - 1 + 3 * Math.sin(i / 8 * Math.PI); s += D.circ(bx, by + 1.6, 1.3, ['#ffe27a', '#ff9f6b', '#ffd0e6'][i % 3]) + P.glow(bx, by + 1.6, 4, '#ffe27a', 0.5); }
      return s + D.path('M0 ' + (t - 2) + 'Q50 ' + (t + 5) + ' 100 ' + (t - 2), 'none', 'stroke="#2a1208" stroke-width=".4"');
    } });

  /* ---------------------------------------------------------------- flat shapes. Units: a small square is 2 by 2. Turn 0 to 3 is a quarter turn each */
  var arc = function () { var o = [], i; for (i = 0; i <= 24; i++) o.push([-2 * Math.cos(i / 24 * Math.PI), 1 - 2 * Math.sin(i / 24 * Math.PI)]); return o; };
  var FLAT = { sq: [[-1, -1], [1, -1], [1, 1], [-1, 1]], box: [[-2, -2], [2, -2], [2, 2], [-2, 2]], rect: [[-2, -1], [2, -1], [2, 1], [-2, 1]], tri: [[-1, 1], [1, 1], [-1, -1]], roof: [[-2, 1], [2, 1], [0, -1]], half: arc() };
  var NAME = { sq: 'square', box: 'square', rect: 'rectangle', tri: 'triangle', roof: 'triangle', half: 'half circle', cube: 'cube', cyl: 'cylinder', cone: 'cone' }, PAINT = { sq: '#4cc9f0', box: '#4cc9f0', rect: '#b388eb', tri: '#ff9f43', roof: '#ff5d73', half: '#3bceac' };
  var BNAME = { cube: 'cube', box: 'box', cyl: 'cylinder', cone: 'cone' };
  var AREA = { sq: 4, box: 16, rect: 8, tri: 2, roof: 4, half: 2 * Math.PI };
  // every puppet: the shapes [kind, x, y, turn] that fill it, and how they lie on the shelf
  var PUPPETS = {
    bus: { w: 4, h: 2, at: [['sq', -1, 0, 0], ['sq', 1, 0, 0]], shelf: [0, 0], big: 'a rectangle', from: 'Two squares' },
    house: { w: 4, h: 6, at: [['box', 0, 1, 0], ['roof', 0, -2, 0]], shelf: [0, 0], big: 'a house', from: 'A square and a triangle' },
    boat: { w: 6, h: 6, at: [['tri', -2, 2, 2], ['sq', 0, 2, 0], ['tri', 2, 2, 1], ['roof', 1, -1, 1]], shelf: [2, 0, 1, 0], big: 'a boat', from: 'Three triangles and a square' },
    cat: { w: 4, h: 6, at: [['rect', 0, 0, 0], ['rect', 0, 2, 0], ['tri', -1, -2, 0], ['tri', 1, -2, 3]], shelf: [0, 1, 0, 1], big: 'a cat', from: 'Two rectangles and two triangles' },
    rocket: { w: 8, h: 6, at: [['roof', 0, -2, 0], ['box', 0, 1, 0], ['tri', -3, 2, 3], ['tri', 3, 2, 0]], shelf: [0, 0, 1, 0], big: 'a rocket', from: 'Three triangles and a square' },
    fish: { w: 6, h: 4, at: [['roof', -1, -1, 0], ['roof', -1, 1, 2], ['roof', 2, 0, 3]], shelf: [0, 0, 0], big: 'a fish', from: 'Three triangles' },
    mushroom: { w: 6, h: 4, at: [['half', 0, -1, 0], ['sq', 0, 1, 0], ['tri', -2, 1, 3], ['tri', 2, 1, 0]], shelf: [2, 0, 0, 0], big: 'a mushroom', from: 'A half circle, a square and two triangles' },
    sundae: { w: 4, h: 4, at: [['half', 0, -1, 0], ['roof', 0, 1, 2]], shelf: [0, 0], big: 'an ice cream', from: 'A half circle and a triangle' }
  };
  var turned = function (kind, k) { return FLAT[kind].map(function (p) { var x = p[0], y = p[1], i, t; for (i = 0; i < (k % 4); i++) { t = x; x = -y; y = t; } return [x, y]; }); };
  var moved = function (kind, x, y, k) { return turned(kind, k).map(function (p) { return [p[0] + x, p[1] + y]; }); };
  var inside = function (p, x, y) { var i, k = p.length - 1, o = false; for (i = 0; i < p.length; k = i++) if ((p[i][1] > y) !== (p[k][1] > y) && x < (p[k][0] - p[i][0]) * (y - p[i][1]) / (p[k][1] - p[i][1]) + p[i][0]) o = !o; return o; };
  // look at many small points: how much of the outline is dark, how much shadow falls outside, how much is dark twice
  var judge = function (pup, list) {
    var goal = pup.at.map(function (q) { return moved(q[0], q[1], q[2], q[3]); }), mine = list.map(function (q) { return moved(q[0], q[1], q[2], q[3]); }), x, y, need = 0, got = 0, out = 0, twice = 0;
    for (x = -6.86; x < 7; x += 0.25) for (y = -6.89; y < 7; y += 0.25) { var g = goal.some(function (p) { return inside(p, x, y); }), n = mine.filter(function (p) { return inside(p, x, y); }).length; if (g) need += 1; if (g && n) got += 1; if (!g && n) out += 1; if (n > 1) twice += 1; }
    return { need: need, got: got, out: out, twice: twice, full: got >= need * 0.985 && out <= need * 0.015 && twice <= need * 0.02 };
  };
  var dOf = function (p) { return 'M' + p.map(function (q) { return (Math.round(q[0] * 100) / 100) + ' ' + (Math.round(q[1] * 100) / 100); }).join('L') + 'Z'; };
  /* ---------------------------------------------------------------- solid blocks: x is the middle of the front, y the ground, s the size of a cube */
  var HIGH = { cube: 1, box: 2, cyl: 1, cone: 1 }, SOLID = { cube: '#4cc9f0', box: '#b388eb', cyl: '#3bceac', cone: '#ff5d73' };
  var block = function (kind, x, y, s, c, clay) {
    var h = HIGH[kind] * s, d = s * 0.26, r = s * 0.13, g;
    if (kind === 'cube' || kind === 'box') { g = P.grad([P.light(c, 0.22), c, P.dark(c, 0.08)]); if (clay) g = { def: '', url: P.light(c, 0.08) }; return g.def + D.poly([[x + s / 2, y], [x + s / 2 + d, y - d], [x + s / 2 + d, y - h - d], [x + s / 2, y - h]], P.dark(c, 0.3)) + D.poly([[x - s / 2, y - h], [x - s / 2 + d, y - h - d], [x + s / 2 + d, y - h - d], [x + s / 2, y - h]], P.light(c, 0.45)) + D.rect(x - s / 2, y - h, s, h + 0.05, g.url); }
    g = P.grad([P.dark(c, 0.2), P.light(c, 0.35), c, P.dark(c, 0.32)], 'flat'); var X = x + d / 2, Y = y - d / 2;
    if (kind === 'cyl') return g.def + D.path('M' + (X - s / 2) + ' ' + (Y - h) + 'V' + Y + 'A' + s / 2 + ' ' + r + ' 0 0 0 ' + (X + s / 2) + ' ' + Y + 'V' + (Y - h) + 'Z', g.url) + D.oval(X, Y - h, s / 2, r, P.light(c, 0.45));
    return g.def + D.path('M' + X + ' ' + (Y - h * 1.12) + 'L' + (X - s / 2) + ' ' + Y + 'A' + s / 2 + ' ' + r + ' 0 0 0 ' + (X + s / 2) + ' ' + Y + 'Z', g.url);
  };
  var units = function (cols) { return cols.map(function (c) { return c.map(function (k) { return k === 'box' ? 'cube cube' : k; }).join(' '); }).join('|'); };
  var serial = 0;

  S.shell.add('shadowpuppet', function (spec) {
    NIGHT = NIGHTS[spec.night] ? spec.night : 'plum';
    return K.build('shadowpuppet', spec, {
      picks: ['🐱', '🐰', '🦊', '🐸', '🦉', '🐻'], pickKey: 'guests', pickLabel: 'This friend sits in front', lines: ['Who sits in the front row?', 'Tap the little mouse 3 times!'], intro: 'Pick a friend for the front row. Then tap the little mouse!',
      host: '🦋', hostLabel: 'Luna the moth', emoji: '🎭', done: 'What a show!', last: 'Last shadow. The whole tent is watching!', askSize: 4.4, cheerAt: [50, 34],
      read: function (o, name) {
        var bad = function (m) { fail('shadowpuppet', name + ' ' + m); };
        if (o.puppet) { var u = PUPPETS[o.puppet]; if (!u) bad('needs `puppet`: ' + Object.keys(PUPPETS).join(', ')); var tray = u.at.map(function (q, i) { return [q[0], u.shelf[i]]; }).concat((o.tray || []).map(function (k) { if (!FLAT[k]) bad('has a shape nobody knows: ' + k); return [k, 0]; })); return { kind: 'flat', pup: u, id: o.puppet, tray: tray, u: Math.min(11, 66 / u.w, 43 / u.h) }; }
        if (!Array.isArray(o.tower) || o.tower.length > 3) bad('needs `puppet` or `tower`'); var all = o.tower.concat(o.slip || []); if (!o.slip || all.some(function (c) { return !Array.isArray(c) || c.some(function (k) { return !HIGH[k]; }) || c.slice(0, -1).indexOf('cone') >= 0 || c.reduce(function (a, k) { return a + HIGH[k]; }, 0) > 4; }) || units(o.tower) === units(o.slip)) bad('needs `tower` and `slip`: columns of cube, box, cyl, cone, 4 high at most, a cone only on top');
        return { kind: 'solid', cols: o.tower, slip: o.slip, tray: o.tray || ['cube', 'cyl', 'cone', 'box'], name: o.name || 'a tower' };
      },
      data: function (G) { return G.r.kind === 'flat' ? { p: G.r.tray.map(function (t) { return [0, 0, t[1], 0]; }) } : { c: G.r.cols.map(function () { return []; }) }; },
      say: function (G) { return G.r.kind === 'flat' ? 'Drag shapes onto the sheet. Tap a shape to turn it!' : 'Drag blocks next to the clay tower!'; },
      ask: function (G) { var r = G.r; return r.kind === 'flat' ? (r.id === 'bus' ? 'Fill the shadow with 2 squares!' : 'Wake up the ' + r.pup.big.replace(/^an? /, '') + '! Fill it with shapes.') : 'Which blocks hide in the clay? Build it!'; },
      action: 'Lamp on!',
      win: function (G) { var r = G.r; if (r.kind === 'flat') return r.pup.from + ' make' + (/^A square and|^Two|^Three|and/.test(r.pup.from) ? ' ' : 's ') + r.pup.big + '!'; var n = {}; r.cols.forEach(function (c) { c.forEach(function (k) { n[k] = 1; }); }); return 'Yes! You found the parts: ' + Object.keys(n).map(function (k) { return BNAME[k]; }).join(', ') + '.'; },
      why: function (G) { return G.r.kind === 'flat' ? 'Light comes through! Smaller shapes can fill that part.' : 'Look at each part of the clay. Flat sides, round or pointy?'; },
      how: function (G) { return G.r.kind === 'flat' ? ['Drag a shape into the dotted outline.', 'Tap a shape and it turns.', 'No light may shine through!'] : ['The clay hides solid blocks. Look at each part.', 'Stack the same blocks on your side, bottom first.']; },
      lesson: function (G) {
        var r = G.r; if (r.kind === 'flat') return ['Big shapes are made of smaller shapes.', 'Find a part you know. Here is a ' + NAME[r.pup.at[0][0]] + '.', { at: 1, say: 'What is left? Fill it with the next shape.' }, { at: r.pup.at.length, say: r.pup.from + ': no light comes through!' }];
        var c = r.cols[0], w = function (k) { return BNAME[k]; }; return ['Start at the bottom. ' + ({ cyl: 'Round sides, flat top: a cylinder.', cube: 'Flat square sides: a cube.', box: 'Flat sides and tall: a box.', cone: 'Round, with a tip: a cone.' })[c[0]], c.length > 1 ? { at: 1, say: 'On top of it: a ' + w(c[1]) + '.' } : 'Now the next one.'];
      },
      steps: function (G, slip) {
        var r = G.r, out = []; if (r.kind === 'flat') { r.pup.at.forEach(function (q, i) { if (slip && i) return; var n = ((q[3] - r.tray[i][1]) % 4 + 4) % 4; if (n && q[0] !== 'sq' && q[0] !== 'box' && !(q[0] === 'rect' && n === 2)) out.push({ tap: 'p' + i, times: n }); out.push({ drag: 'p' + i, toXY: [50 + q[1] * r.u, 54 + q[2] * r.u] }); }); return out; }
        (slip ? r.slip : r.cols).forEach(function (c, i) { c.forEach(function (k) { (r.tray.indexOf(k) < 0 && k === 'box' ? ['cube', 'cube'] : [k]).forEach(function (e) { out.push({ drag: e, to: 'col' + i }); }); }); }); return out;
      },
      check: function (r, d) { return r.kind === 'flat' ? judge(r.pup, placed(r, d)).full : units(d.c) === units(r.cols); },
      trap: function (r, d) { if (r.kind === 'flat') { var l = placed(r, d), j; if (!l.length) return false; j = judge(r.pup, l); return !j.full && j.got < j.need * 0.985; } return d.c.some(function (c) { return c.length; }) && units(d.c) !== units(r.cols); },
      ready: function (r, d) { return r.kind === 'flat' ? d.p.some(function (q) { return q[3]; }) : d.c.some(function (c) { return c.length; }); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 80, 3, true), TOP = K.view(X, 0, 24, 100, 80, 13, true), lit = false, sp = [], cy = 54, u = r.u || 1, id = 'sh' + (serial += 1), fresh = -1, SHADE = '#35170f', taps = 0, wide = r.kind === 'solid' ? r.cols.length : 1, sz = r.kind === 'solid' && r.cols.some(function (c) { return units([c]).split(' ').length > 3; }) ? 10.4 : wide === 3 ? 10.6 : 12, x0 = function (side, i) { return (wide === 1 ? (side ? 73 : 36) : side ? 69 : 30) + (i - (wide - 1) / 2) * sz - sz * 0.12; }, GR = 75;
        var live = function () { return X.started() && !X.won() && !X.busy; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 76, h: 48, x: 50, y: 54, label: 'A little mouse in front of the lamp', hand: [56, 78], onTap: function (n) { taps = n; sound(n === 3 ? 'toot' : 'ding'); fx.flash(st, '#fff0c0'); if (n === 3) fx.shake(st, 1.4); } });
        /* ---- flat shapes */
        if (r.kind === 'flat') {
          st.zone({ id: 'sheet', x: 9, y: 26, w: 82, h: 56, look: 'ghost', showLabel: false, label: 'The sheet', layout: 'free', accepts: 'shape', z: 2, onDrop: function (s) { s.zoneRef._remove(s); s.drop(true); } }).el.style.opacity = 0;
          st.zone({ id: 'shelf', x: 2, y: 86, w: 96, h: 34, look: 'ghost', showLabel: false, label: 'The shelf', layout: 'free', accepts: 'shape', z: 2, onDrop: function (s) { s.zoneRef._remove(s); s.drop(false); } }).el.style.opacity = 0;
          var n = r.tray.length, wide1 = r.tray.map(function (t) { var tall = t[1] % 2; return t[0] === 'box' ? 4 : t[0] === 'sq' || t[0] === 'tri' ? 2 : tall ? 2 : 4; }), m0 = Math.min(5.6, u, (94 - 2.6 * n) / wide1.reduce(function (a, b) { return a + b; }, 0)), room = wide1.map(function (w) { return Math.max(10, w * m0) + 2.6; }), sum = room.reduce(function (a, b) { return a + b; }, 0), home = function (i) { return [50 - sum / 2 + room.slice(0, i).reduce(function (a, b) { return a + b; }, 0) + room[i] / 2, 104]; };
          r.tray.forEach(function (t, i) {
            var h0 = home(i), slid = false, s = X.g(st.sprite({ id: 'p' + i, html: '', w: 12, h: 12, x: h0[0], y: h0[1], z: 10, drag: true, kind: 'shape', label: 'A ' + NAME[t[0]] + '. Tap to turn it.' })), at = null;
            var set = function (q) { d.p = d.p.map(function (e, k) { return k === i ? q : e; }); d.moved = true; lit = false; };
            // pull to the nearest place where the whole shape lies in the outline and on nothing else
            var pull = function (x, y, k) { var best = null, far = 1.5, a, b, others = d.p.map(function (e, j) { return j !== i && e[3] ? [r.tray[j][0], e[0], e[1], e[2]] : null; }).filter(Boolean), area = AREA[t[0]] * 16; for (a = Math.floor(x) - 1; a <= x + 2; a++) for (b = Math.floor(y) - 1; b <= y + 2; b++) { var dist = Math.sqrt((a - x) * (a - x) + (b - y) * (b - y)); if (dist >= far) continue; var j = judge(r.pup, others.concat([[t[0], a, b, k]])), alone = judge(r.pup, [[t[0], a, b, k]]); if (alone.out < area * 0.04 && j.twice < area * 0.04) { best = [a, b]; far = dist; } } return best || [Math.round(x), Math.round(y)]; };
            s.drop = function (on) { if (!live()) return; X.wave += 1; X.say(X.askFor()); var q = d.p[i]; if (on) { var c = pull((s.x - 50) / u, (s.y - cy) / u, q[2]); set([c[0], c[1], q[2], 1]); sound('pop'); fresh = i; if (!q[3]) fx.note(st, 50 + c[0] * u, cy + c[1] * u - 6, NAME[t[0]], '#fff3b0'); fx.boom(st, 'dust', 50 + c[0] * u, cy + c[1] * u, { n: 8, colors: ['#fff3c4', '#ffd183'] }); } else { set([0, 0, q[2], 0]); sound('tick'); } X.draw(); };
            s.el.addEventListener('pointerdown', function (e) { at = [e.clientX, e.clientY]; slid = false; }); s.el.addEventListener('pointermove', function (e) { if (at && Math.abs(e.clientX - at[0]) + Math.abs(e.clientY - at[1]) > 8) slid = true; });
            s.el.addEventListener('click', function () { at = null; if (slid || !(live() || X.demo)) { slid = false; return; } var q = d.p[i]; X.wave += 1; X.say(X.askFor()); set([q[0], q[1], (q[2] + 1) % 4, q[3]]); d.moved = d.p.some(function (e2) { return e2[3]; }); sound('tick'); s.spin(); X.draw(); st.changed(); });
            sp.push(s);
          });
        }
        /* ---- solid blocks */
        if (r.kind === 'solid') {
          var hist = [], cw = wide === 1 ? 34 : 11.4;
          r.cols.forEach(function (c, i) { st.zone({ id: 'col' + i, x: (wide === 1 ? 70 : x0(1, i) + sz * 0.12) - cw / 2, y: 28, w: cw, h: 52, look: 'ghost', showLabel: false, label: 'Tower ' + (i + 1), layout: 'free', accepts: 'block', z: 2, onDrop: function (s) { s.zoneRef._remove(s); s.moveTo(s.homeX, s.homeY, { jump: true }); s.pop(); if (!live()) return; X.wave += 1; X.say(X.askFor()); put(i, s.value); X.draw(); } }).el.style.opacity = 0; });
          var tallOf = function (c) { return c.reduce(function (a, k) { return a + HIGH[k]; }, 0); };
          var put = function (i, k) {
            var c = d.c[i], top = c[c.length - 1], y = GR - tallOf(c) * sz; lit = false;
            if (top === 'cone') { sound('toot'); X.say('Whoops! The tip is too pointy. It slides off.'); fx.fly(st, '', [x0(1, i), y - 4], [x0(1, i) + (i ? 16 : -16), 100], { html: '<svg viewBox="-9 -22 20 24" style="width:100%;overflow:visible">' + block(k, 0, 0, 10, SOLID[k]) + '</svg>', size: 16, spin: 420, ms: 800, high: 8 }); return; }
            if (tallOf(c) + HIGH[k] > 4) { sound('no'); X.say('That is as high as it goes!'); return; }
            d.c = d.c.map(function (e, j) { return j === i ? e.concat([k]) : e; }); d.moved = true; hist.push(i); fresh = i; sound('pop'); fx.boom(st, 'dust', x0(1, i), y, { n: 10 }); fx.note(st, x0(1, i), y - sz * HIGH[k], BNAME[k], '#fff3b0');
          };
          r.tray.forEach(function (k, i) { var m = r.tray.length, s = X.g(st.sprite({ id: k, html: '<svg viewBox="-9.500 -26 21 32" style="width:100%;height:100%;overflow:visible">' + block(k, 0, 0, 12, SOLID[k]) + '<g>' + D.rect(-9, 1.4, 20, 6, '#fff3d6', 2) + K.txt(1, 5.8, BNAME[k], 4.300, '#4a2612') + '</g></svg>', w: 19, h: 29, x: 50 + (i - (m - 1) / 2) * 23.5, y: 100, z: 10, drag: true, kind: 'block', value: k, label: 'A ' + (BNAME[k]) })); sp.push(s); });
          X.key('off', '↩', 92, 13, false, 'Take the last block off', function () { if (!hist.length) { sound('no'); return; } var i = hist.pop(); d.c = d.c.map(function (e, j) { return j === i ? e.slice(0, -1) : e; }); d.moved = d.c.some(function (e) { return e.length; }); lit = false; sound('tick'); }, 6, 117.5, 10.4); st.sprites.off.moveTo(92.6, 78, { jump: true });
        }

        /* ---- drawing */
        var S1 = function (p, more) { return '<path d="' + dOf(p.map(function (q) { return [50 + q[0] * u, cy + q[1] * u]; })) + '" ' + more + '/>'; };
        // the crowd: dark heads along the bottom of the sheet. Two more come after every round
        var crowd = function () { var e = ['🐭', '🐶', '🐼', '🐷', '🐵', '🐧', '🦁', '🐨', '🐹', '🐮'], n = Math.min(10, X.index * 2 + (X.won() ? 2 : 0)), i, s = '', x; for (i = 0; i < n; i++) { x = 50 + (i % 2 ? 1 : -1) * (11 + Math.floor(i / 2) * 7.4); s += D.pic(e[i], x, 82.6, 8, 'class="k-bob" style="filter:brightness(.' + (X.won() ? '75' : '28') + ');animation-delay:-' + (i * 0.31).toFixed(2) + 's;animation-duration:' + (X.won() ? 0.6 : 2.8) + 's"'); } return s + (X.step() > 0 ? D.pic(X.pick(), 50, 81.6, 11, 'class="k-bob" style="' + (X.won() ? 'animation-duration:.6s' : 'filter:brightness(.55)') + '"') : ''); };
        // what the finished puppet gets: bright holes in the shadow, and a way to move
        var LIFE = {
          bus: function () { var s = '', i; for (i = 0; i < 3; i++) s += D.rect(50 - 1.6 * u + i * 1.12 * u, cy - 0.62 * u, 0.86 * u, 0.7 * u, '#fff3c4', 0.8); return s + D.circ(50 - 1.1 * u, cy + u, 0.42 * u, SHADE) + D.circ(50 + 1.1 * u, cy + u, 0.42 * u, SHADE) + D.circ(50 - 1.1 * u, cy + u, 0.16 * u, '#ffd183') + D.circ(50 + 1.1 * u, cy + u, 0.16 * u, '#ffd183'); },
          house: function () { return D.rect(50 - 1.4 * u, cy + 0.1 * u, u, u, '#fff3c4', 0.5) + D.rect(50 + 0.4 * u, cy + 0.1 * u, u, u, '#fff3c4', 0.5) + D.rect(50 - 0.45 * u, cy + 1.6 * u, 0.9 * u, 1.4 * u, '#fff3c4', 0.6) + D.circ(50, cy - 1.7 * u, 0.36 * u, '#fff3c4'); },
          boat: function () { return D.circ(50 - 1.2 * u, cy + 1.9 * u, 0.28 * u, '#fff3c4') + D.circ(50, cy + 1.9 * u, 0.28 * u, '#fff3c4') + D.circ(50 + 1.2 * u, cy + 1.9 * u, 0.28 * u, '#fff3c4') + D.path('M' + (50 - 4 * u) + ' ' + (cy + 3.3 * u) + 'q' + u * 0.5 + ' ' + -u * 0.5 + ' ' + u + ' 0t' + u + ' 0 ' + u + ' 0 ' + u + ' 0 ' + u + ' 0 ' + u + ' 0 ' + u + ' 0 ' + u + ' 0', 'none', 'stroke="' + SHADE + '" stroke-width="1.6"'); },
          cat: function () { return D.oval(50 - 0.9 * u, cy + 0.3 * u, 0.42 * u, 0.55 * u, '#fff3c4') + D.oval(50 + 0.9 * u, cy + 0.3 * u, 0.42 * u, 0.55 * u, '#fff3c4') + D.oval(50 - 0.9 * u, cy + 0.35 * u, 0.14 * u, 0.45 * u, SHADE) + D.oval(50 + 0.9 * u, cy + 0.35 * u, 0.14 * u, 0.45 * u, SHADE) + D.path('M50 ' + (cy + 1.4 * u) + 'l-2 -2h4zM50 ' + (cy + 1.4 * u) + 'q-2.600 3.600 -6 1.600M50 ' + (cy + 1.4 * u) + 'q2.600 3.600 6 1.600', 'none', 'stroke="#fff3c4" stroke-width="1"') + D.path('M' + (50 - 1.9 * u) + ' ' + (cy + 1.2 * u) + 'l-9 -2M' + (50 - 1.9 * u) + ' ' + (cy + 1.7 * u) + 'l-9 1.400M' + (50 + 1.9 * u) + ' ' + (cy + 1.2 * u) + 'l9 -2M' + (50 + 1.9 * u) + ' ' + (cy + 1.7 * u) + 'l9 1.400', 'none', 'stroke="' + SHADE + '" stroke-width=".8"'); },
          rocket: function () { return D.circ(50, cy + 0.2 * u, 0.7 * u, '#fff3c4') + D.circ(50, cy + 0.2 * u, 0.36 * u, SHADE) + D.path('M' + (50 - 1.2 * u) + ' ' + (cy + 3.2 * u) + 'q' + 1.2 * u + ' ' + 2.6 * u + ' ' + 2.4 * u + ' 0z', '#ff7b2e', 'class="k-glow"'); },
          fish: function () { return D.circ(50 - 2 * u, cy - 0.2 * u, 0.32 * u, '#fff3c4') + D.path('M' + (50 - 0.6 * u) + ' ' + (cy - 0.7 * u) + 'q' + 0.7 * u + ' ' + 0.7 * u + ' 0 ' + 1.4 * u + 'M' + (50 + 0.2 * u) + ' ' + (cy - 0.5 * u) + 'q' + 0.5 * u + ' ' + 0.5 * u + ' 0 ' + u, 'none', 'stroke="#fff3c4" stroke-width="1"'); },
          mushroom: function () { return D.circ(50 - 0.9 * u, cy - 0.7 * u, 0.34 * u, '#fff3c4') + D.circ(50 + 0.2 * u, cy - 1.3 * u, 0.4 * u, '#fff3c4') + D.circ(50 + 1.1 * u, cy - 0.5 * u, 0.26 * u, '#fff3c4') + D.circ(50 - 0.35 * u, cy + 0.8 * u, 0.16 * u, '#fff3c4') + D.circ(50 + 0.35 * u, cy + 0.8 * u, 0.16 * u, '#fff3c4') + D.path('M' + (50 - 0.3 * u) + ' ' + (cy + 1.2 * u) + 'q' + 0.3 * u + ' ' + 0.3 * u + ' ' + 0.6 * u + ' 0', 'none', 'stroke="#fff3c4" stroke-width=".9"'); },
          sundae: function () { return D.path('M' + (50 - u) + ' ' + (cy + 0.2 * u) + 'l' + u * 1.2 + ' ' + u * 1.2 + 'M' + (50 + u) + ' ' + (cy + 0.2 * u) + 'l' + -u * 1.2 + ' ' + u * 1.2, 'none', 'stroke="#fff3c4" stroke-width=".9"') + D.circ(50, cy - 2.2 * u, 0.4 * u, SHADE); }
        };
        var MOVE = { bus: 'shbus 2.2s ease-in-out .9s 1 both', rocket: 'shup 2.4s ease-in .9s 1 both', boat: 'shrock 1.8s ease-in-out .9s 3', fish: 'shbus 2.4s ease-in-out .9s 1 both', cat: 'shrock 1.2s ease-in-out .9s 3', house: 'shjump .7s ease-out .9s 2', mushroom: 'shjump .7s ease-out .9s 3', sundae: 'shrock 1.2s ease-in-out .9s 3' };
        var css = '<style>@keyframes shbus{0%,100%{transform:translateX(0)}30%{transform:translateX(-16px)}70%{transform:translateX(16px)}}@keyframes shup{0%,100%{transform:translateY(0)}12%{transform:translateY(2px)}60%{transform:translateY(-14px)}}@keyframes shrock{0%,100%{transform:rotate(0)}30%{transform:rotate(-7deg)}70%{transform:rotate(7deg)}}@keyframes shjump{0%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}}</style>';
        var tag = function (x, y, t, s) { return D.text(x, y, t, s || 4, '#4a1c0c', 'middle', '#fff3d6'); };

        return {
          draw: function () {
            var s = css, won = X.won(), i, t = ''; if (X.step() < 2) { if (X.step() === 1) { var e = ['', '🐇', '🦉', '🦖'][taps]; s += D.pic('🐭', 50, 74, 8) + P.glow(50, 78, 10, '#fff3c4', 0.8); if (e) s = D.pic(e, 50, 50 - taps * 1.5, 24 + taps * 9, 'class="k-pop" style="filter:brightness(0);opacity:.78"') + s; } V.set(s); TOP.set(''); return; }
            if (r.kind === 'flat') {
              var goal = r.pup.at.map(function (q) { return moved(q[0], q[1], q[2], q[3]); }), show = lit && !won;
              if (!won) { goal.forEach(function (p) { s += S1(p, 'fill="none" stroke="#7a3b12" stroke-width="2.4" stroke-linejoin="round" stroke-dasharray="2.6 1.8"'); }); goal.forEach(function (p) { s += S1(p, 'fill="' + (show ? '#ffffff' : '#ffc873') + '" stroke="' + (show ? '#ffffff' : '#ffc873') + '" stroke-width=".3"' + (show ? ' class="k-glow"' : '')); }); if (X.teach >= 2 || X.help) goal.forEach(function (p) { s += S1(p, 'fill="none" stroke="#c9762b" stroke-width=".6" stroke-dasharray="1.2 1.2"'); }); if (show) for (i = 0; i < 5; i++) s += D.poly([[50, 24], [20 + i * 15, 104], [26 + i * 15, 104]], '#fff', 'opacity=".12"'); }
              else {
                var g = '', mine = d.p.map(function (q, k) { return q[3] ? [r.tray[k][0], q] : null; }).filter(Boolean); mine.forEach(function (q) { g += S1(moved(q[0], q[1][0], q[1][1], q[1][2]), 'fill="' + SHADE + '" stroke="' + SHADE + '" stroke-width=".5" stroke-linejoin="round"'); }); mine.forEach(function (q, k) { g += S1(moved(q[0], q[1][0], q[1][1], q[1][2]), 'fill="' + PAINT[q[0]] + '" stroke="#fff3c4" stroke-width="1" stroke-linejoin="round" opacity="0"><animate attributeName="opacity" values="0;1;1;.42" keyTimes="0;.1;.8;1" dur="1.6s" begin="' + (k * 0.12) + 's" fill="freeze"/></path><path d="M0 0"'); });
                s += '<g style="transform-box:fill-box;transform-origin:50% 100%;animation:' + (fx.calm ? 'none' : MOVE[r.id]) + '">' + g + '<g class="k-pop" style="animation-delay:1.500s">' + LIFE[r.id]() + '</g></g>';
              }
              sp.forEach(function (q, k) {
                var a = d.p[k], kind = r.tray[k][0], poly = turned(kind, a[2]), on = a[3], m = on ? u : m0, xs = poly.map(function (z) { return z[0]; }), ys = poly.map(function (z) { return z[1]; }), W = (Math.max.apply(null, xs) - Math.min.apply(null, xs)) * m, H = (Math.max.apply(null, ys) - Math.min.apply(null, ys)) * m, w = Math.max(10, W), h = Math.max(10, H), pp = poly.map(function (z) { return [z[0] * m, z[1] * m]; }), gr = P.grad([P.light(PAINT[kind], 0.35), PAINT[kind], P.dark(PAINT[kind], 0.12)]);
                if (won && on) { q.hide(); return; } if (X.started()) q.show();
                q.set({ html: '<svg viewBox="' + [-w / 2, -h / 2, w, h].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + (on ? '<path d="' + dOf(pp) + '" fill="' + SHADE + '" fill-opacity=".9" stroke="#ffb65c" stroke-width=".7" stroke-linejoin="round"' + (fresh === k ? ' class="k-pop"' : '') + '/>' : gr.def + '<path d="' + dOf(pp) + '" transform="translate(0 .9)" fill="' + P.dark(PAINT[kind], 0.4) + '"/><path d="' + dOf(pp) + '" fill="' + gr.url + '" stroke="#fff" stroke-width=".6" stroke-linejoin="round"/>') + '</svg>', w: w, h: h });
                if (!q.el.classList.contains('sk-held')) { var hm = home(k); q.setHome(hm[0], hm[1]); if (on) q.moveTo(50 + a[0] * u, cy + a[1] * u, { jump: true }); else q.moveTo(hm[0], hm[1], { jump: true }); }
              });
              if (!won && r.pup.at.some(function (q, k) { return q[3] !== r.tray[k][1] && q[0] !== 'sq'; })) t += P.plank(50, 91.400, 42, 5.400, 'tap a shape: it turns', 3.300);
            } else {
              var draw = function (cols, side, clay, shadow) { var o = ''; cols.forEach(function (c, i) { var y = GR; c.forEach(function (k, j) { var bx = x0(side, i), b = block(k, bx + (shadow ? 3.4 : 0), y - (shadow ? 2.4 : 0), sz, shadow ? '#35170f' : clay ? '#b77fd0' : SOLID[k], clay); o += side && !shadow && i === fresh && j === c.length - 1 ? '<g class="k-fall" style="animation-duration:.3s">' + b + '</g>' : b; y -= HIGH[k] * sz; }); }); return o; };
              s += D.rect(10.4, 28, 39, 50.800, '#7a3b12', 1, 'opacity=".1"') + D.line(49.6, 29, 49.6, 78, '#c9762b', 0.6, 'stroke-dasharray="1.600 1.600"') + D.oval(30, GR + 1.4, 18, 2.4, '#7a3b12', 'opacity=".35"') + D.oval(70, GR + 1.4, 18, 2.4, '#7a3b12', 'opacity=".35"');
              s += '<g opacity=".3">' + draw(r.cols, 0, true, true) + draw(d.c, 1, false, true) + '</g>'; if (won) { s += draw(r.cols, 0, false); } else s += draw(r.cols, 0, true); s += draw(d.c, 1, false);
              if (!d.c.some(function (c) { return c.length; })) r.cols.forEach(function (c, i) { s += D.rect(x0(1, i) - sz / 2 + 0.8, GR - sz + 0.8, sz - 1.6, sz - 1.4, 'none', 1, 'stroke="#7a3b12" stroke-width=".7" stroke-dasharray="1.600 1.300" class="k-glow"'); });
              if (X.teach >= 2 || X.help) r.cols.forEach(function (c, i) { var y = GR; if (won) return; c.slice(0, -1).forEach(function (k) { y -= HIGH[k] * sz; s += D.line(x0(0, i) - sz / 2, y, x0(0, i) + sz / 2, y, '#fff3c4', 0.7, 'stroke-dasharray="1.2 1"'); }); });
              t += P.plank(19, 31.600, 16, 5.400, 'clay', 3.700) + P.plank(59.500, 31.600, 16, 5.400, 'yours', 3.700);
              if (won && wide === 1) { var y9 = GR; r.cols[0].forEach(function (k, j) { t += '<g class="k-pop" style="animation-delay:' + j * 0.25 + 's">' + tag(19.500, y9 - HIGH[k] * sz * 0.4 + 1, BNAME[k], 4) + '</g>'; y9 -= HIGH[k] * sz; }); }
              if (won) r.cols.forEach(function (c, i) { t += '<g class="k-pop" style="animation-delay:.9s">' + P.face(x0(1, i) + (c[0] === 'cyl' ? 1.4 : 0), GR - (c[0] === 'box' ? 1.300 : 0.62) * sz, sz * 0.085, 'happy') + '</g>'; });
              if (won) r.cols.forEach(function (c, i) { if (c[c.length - 1] !== 'cone') return; var y = GR - c.reduce(function (a, k) { return a + HIGH[k]; }, 0) * sz - sz * 0.28; t += '<g class="k-pop" style="animation-delay:.6s">' + P.flag(x0(1, i) + sz * 0.13, y + 1.4, 0.5, '#ffd23f') + '</g>'; });
            }
            V.set(s); TOP.set(t + crowd()); fresh = -1;
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || lit) return null; var i, q, a;
            if (r.kind === 'flat') { for (i = 0; i < r.pup.at.length; i++) { q = r.pup.at[i]; a = d.p[i]; if (!a[3]) return [home(i)[0] + 2, home(i)[1] + 6]; } return null; }
            for (i = 0; i < r.cols.length; i++) { var w = units([r.cols[i]]).split(' '), h = units([d.c[i]]).split(' ').filter(Boolean); if (h.length < w.length) { a = st.sprites[w[h.length]]; return a ? [a.homeX + 3, a.homeY + 8] : null; } } return null;
          },
          miss: function () {
            lit = true; fx.flash(st, '#fff3c4'); var line; if (r.kind === 'flat') { var j = judge(r.pup, placed(r, d)); line = j.out > j.need * 0.02 ? 'Something sticks out. Is that a nose?' : j.got < j.need * 0.985 ? 'Light shines through! Fill the bright part.' : 'Two shapes sit on top of each other.'; }
            else { var need = r.cols.reduce(function (a, c) { return a + c.reduce(function (b, k) { return b + HIGH[k]; }, 0); }, 0), have = d.c.reduce(function (a, c) { return a + c.reduce(function (b, k) { return b + HIGH[k]; }, 0); }, 0); line = have < need ? 'Your tower is shorter than the clay.' : have > need ? 'Your tower is bigger than the clay.' : 'Same height, but look: other blocks!'; }
            X.say(line); X.later(4600, function () { lit = false; X.say(X.askFor()); });
          },
          win: function () {
            lit = false; fx.flash(st, '#fff3c4'); sound('ding'); if (r.kind === 'solid') fx.punch(st, 68, 60, 1.05); X.say(r.kind === 'flat' ? r.id === 'bus' ? 'It wakes up! A rectangle bus!' : 'It wakes up! ' + r.pup.big.charAt(0).toUpperCase() + r.pup.big.slice(1) + '!' : 'Hidden blocks found!');
            X.sk.after(900, function () { sound('toot'); fx.boom(st, 'star', 50, 52, { n: 22, colors: ['#fff3c4', '#ffd23f', '#ff9f6b'] }); }); X.sk.after(1500, function () { [14, 86].forEach(function (x) { fx.boom(st, 'petal', x, 40, { n: 16, colors: ['#ff5d73', '#ffd23f', '#ffffff'] }); }); }); if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#ff5d73', '#b388eb']);
          }
        };
      }
    });
  });
  // the shapes on the sheet now: [kind, x, y, turn]
  function placed(r, d) { return d.p.map(function (q, i) { return q[3] ? [r.tray[i][0], q[0], q[1], q[2]] : null; }).filter(Boolean); }
})();
