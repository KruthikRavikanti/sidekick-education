/* Sidekick game shell: dewlock. Dewdrop Lock. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A round lock of glass rings in a garden. Every ring has one hole, hidden under frost. Spin the gold bead of a ring as far as its tag
   says and the hole comes to the top. Then let the dewdrop go and WATCH: it falls through every hole and wakes the flower in the middle,
   or it splats on the ring that is off, slides round the outside and lands on the snail.
     part: [[1, 4], [1, 2]], step: 45, trap: [45, 90]     tags in parts of a turn; the ring reads out in degrees
     deg: [90, 120], step: 30, trap: [120, 90]            tags in degrees; the ring reads out in parts of a turn
     add: [[30, 45], [60, 15]], step: 15, trap: [45, 15]  one turn and then another: 30 and 45 more
     more: [[40, 130]], step: 10, trap: [130]             the wind turned it 40 already; it must stand at 130 in all
   One entry for a ring, 1 to 3 rings, the outside one first. trap: where the slip leaves every ring, in degrees.
   Round keys: one of the four above, step (10, 15, 30 or 45), trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky ('moon', 'dawn'), blooms (six emoji), play (false: no warm-up), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'moon', RAD = Math.PI / 180, CX = 50, CY = 60, R0 = 32, INK = '#1d2b4f';
  var SKIES = { moon: ['#141c48', '#27407a', '#3f7f8f', '#8fd0b4', '#fff3cf'], dawn: ['#5a4a93', '#b77fae', '#f3aaa0', '#ffe0b0', '#fff2c4'] }, GLASS = ['#ff86ae', '#4fcabf', '#ffbe4a'], DARK = ['#b8315f', '#12766e', '#9a6200'];

  /* ---------------------------------------------------------------- Mossy the snail: her face, and all of her asleep under a leaf */
  var snailFace = function (m) {
    var g = P.grad(['#fbf3d0', '#e6d38e', '#c4a95a'], 'ball'), h = P.grad(['#ffd9ea', '#e58fb8', '#a85a92'], 'ball'), eye = function (x) { return D.line(x < 50 ? 42 : 58, 40, x, 22, '#d9c376', 6) + D.circ(x, 20, 9.500, '#ffffff', 'stroke="#c4a95a" stroke-width="1.500"') + (m === 'yay' ? '<path d="M' + (x - 5) + ' 22q5 -7 10 0" fill="none" stroke="#33264d" stroke-width="3" stroke-linecap="round"/>' : D.circ(x + 1, 20.500, m === 'oh' ? 6 : 4.800, '#33264d') + D.circ(x + 2.800, 18.400, 1.800, '#ffffff')); };
    return g.def + h.def + D.circ(66, 70, 32, h.url) + '<path d="M66 70m0 -4q9 0 9 8 0 12 -13 12 -17 0 -17 -18 0 -22 24 -22 25 0 25 26" fill="none" stroke="#ffe9f3" stroke-width="4" stroke-linecap="round" opacity=".85"/>' + eye(34) + eye(66) + '<path d="M24 62q0 -26 26 -26t26 26q0 38 -26 40 -26 -2 -26 -40z" fill="' + g.url + '"/>' + D.oval(33, 66, 5.500, 3.600, '#ff9f8a', 'opacity=".6"') + D.oval(67, 66, 5.500, 3.600, '#ff9f8a', 'opacity=".6"')
      + (m === 'yay' ? '<path d="M40 62q10 4 20 0 -1 13 -10 13t-10 -13z" fill="#8c2f4c"/>' : m === 'oh' ? D.oval(50, 68, 5, 6, '#8c2f4c') : '<path d="M42 64q8 8 16 0" fill="none" stroke="#33264d" stroke-width="3" stroke-linecap="round"/>') + '<path d="M50 39q-16 -2 -20 -14 18 -4 20 14zM50 39q12 -4 14 -13 -13 -1 -14 13z" fill="#7cc76a" stroke="#4d9a4a" stroke-width="1"/>';
  };
  var snail = function (x, y, s, wet) { var h = P.grad(['#ffd9ea', '#e58fb8', '#a85a92'], 'ball'); return P.at(x, y, s, h.def + D.oval(0, 0.400, 9, 1.200, 'rgba(10,20,50,.3)') + '<path d="M-9 0q0 -3.400 4 -3.400h9.600l2 -3.200q2.800 -1.600 4 .8 1.200 3.200 -2.400 5.800z" fill="#ecdc9c" stroke="#c4a95a" stroke-width=".4"/>' + D.circ(-1.400, -5.600, 5.400, h.url) + '<path d="M-1.400 -5.600q1.800 -.6 1.800 1.200 0 2.200 -2.600 2.200 -3 0 -3 -3.400 0 -4 4.400 -4 4.600 0 4.600 5" fill="none" stroke="#ffe9f3" stroke-width=".9" stroke-linecap="round"/>' + (wet ? D.line(7.600, -6, 7, -9.200, '#d9c376', 0.900) + D.line(9.600, -6, 10.400, -9, '#d9c376', 0.900) + D.circ(7, -9.600, 1.300, '#ffffff') + D.circ(10.500, -9.400, 1.300, '#ffffff') + D.circ(7.200, -9.500, 0.700, '#33264d') + D.circ(10.700, -9.300, 0.700, '#33264d') + D.oval(9.400, -3.800, 0.700, 0.900, '#8c2f4c') : '<path d="M7.200 -4.800q.7 .7 1.400 0M9.400 -4.600q.6 .6 1.200 0" fill="none" stroke="#33264d" stroke-width=".45" stroke-linecap="round"/>' + K.txt(13, -8.500, 'z', 3.600, '#ffffff'))); };
  var drop = function (x, y, r, sx) { var g = P.grad(['#ffffff', '#c6f1ff', '#59b9e8'], 'ball'); return g.def + '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (sx || 1).toFixed(2) + ' ' + (1 / (sx || 1)).toFixed(2) + ')">' + D.circ(0, 0, r * 1.900, '#bdf0ff', 'opacity=".28"') + '<path d="M0 ' + (-r * 1.500).toFixed(2) + 'Q' + (r * 1.100).toFixed(2) + ' ' + (-r * 0.300).toFixed(2) + ' ' + (r * 0.980).toFixed(2) + ' ' + (r * 0.200).toFixed(2) + 'A' + r + ' ' + r + ' 0 0 1 ' + (-r * 0.980).toFixed(2) + ' ' + (r * 0.200).toFixed(2) + 'Q' + (-r * 1.100).toFixed(2) + ' ' + (-r * 0.300).toFixed(2) + ' 0 ' + (-r * 1.500).toFixed(2) + 'z" fill="' + g.url + '" stroke="#ffffff" stroke-width=".3"/>' + D.oval(-r * 0.350, -r * 0.200, r * 0.220, r * 0.320, '#ffffff') + '</g>'; };

  K.look('dewlock', { world: 'night|none|0||bell|4', host: '🐌', fx: 'splash', face: function (m) { return snailFace(m); }, art: function (p) {
    var c = SKIES[sky], T = p.T, y = p.top + 90, g = P.grad(c.slice(0, 4)), s = g.def + D.rect(0, 0, 100, T, g.url), i, x, z, md = P.mix(c[2], '#1d5a4a', 0.55), dk = P.mix(c[1], '#123a3a', 0.62);
    s += P.glow(50, p.top + 58, 62, c[4], 0.42); for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 20), 0.15 + p.rnd() * 0.4, '#fff', 'opacity="' + (0.3 + p.rnd() * 0.6).toFixed(2) + '"'); s += sky === 'moon' ? P.moon(60, 12, 5) : P.sun(60, 13, 5, '#fff0b8');
    // far trees, then an arch of leaves that frames the lock
    for (i = 0; i < 9; i++) { x = i * 12.500 + p.rnd() * 5; z = 26 + p.rnd() * 22; s += D.oval(x, y - 6, 9 + p.rnd() * 5, z, md, 'opacity=".4"'); }
    for (i = 0; i < 30; i++) { var a = (-200 + i * 7.600) * RAD, rx = 50 + Math.cos(a) * (47 + (i % 3) * 3), ry = p.top + 60 + Math.sin(a) * (54 + (i % 2) * 4), big = 6 + (i * 7) % 5; s += '<path transform="translate(' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ') rotate(' + (a / RAD + 60 + (i * 47) % 70).toFixed(0) + ')" d="M0 0q' + big * 0.600 + ' ' + -big * 0.700 + ' ' + big * 1.500 + ' 0q' + -big * 0.900 + ' ' + big * 0.700 + ' ' + -big * 1.500 + ' 0z" fill="' + [dk, md, P.mix(md, '#9be0a0', 0.25)][i % 3] + '"/>'; }
    s += D.path('M0 ' + (y - 2) + 'Q28 ' + (y - 9) + ' 54 ' + (y - 1) + 'T100 ' + (y - 4) + 'V' + T + 'H0Z', md) + D.path('M0 ' + (y + 5) + 'Q30 ' + (y + 1) + ' 60 ' + (y + 6) + 'T100 ' + (y + 3) + 'V' + T + 'H0Z', dk) + P.grass(0, y + 2, 100, P.mix(md, '#9be0a0', 0.2), 40) + P.grass(0, T - 1, 100, P.mix(dk, '#0b2030', 0.2), 40);
    if (p.H < 100) for (i = 0; i < 5; i++) s += drop([12, 26, 74, 88, 82][i], [66, 38, 34, 62, 84][i], [3, 2, 2.600, 3.400, 1.800][i]);
    return s;
  } });

  /* ---------------------------------------------------------------- glass rings. Angles run clockwise from the top, in degrees */
  var at = function (a, r) { return [CX + Math.sin(a * RAD) * r, CY - Math.cos(a * RAD) * r]; }, xy = function (q) { return q[0].toFixed(2) + ' ' + q[1].toFixed(2); };
  // a piece of a ring between two angles
  var band = function (a0, a1, r1, r2) { if (a1 - a0 >= 359.900) return 'M' + xy(at(0, r2)) + 'A' + r2 + ' ' + r2 + ' 0 1 1 ' + xy(at(180, r2)) + 'A' + r2 + ' ' + r2 + ' 0 1 1 ' + xy(at(0, r2)) + 'ZM' + xy(at(0, r1)) + 'A' + r1 + ' ' + r1 + ' 0 1 0 ' + xy(at(180, r1)) + 'A' + r1 + ' ' + r1 + ' 0 1 0 ' + xy(at(0, r1)) + 'Z'; var big = a1 - a0 > 180 ? 1 : 0; return 'M' + xy(at(a0, r2)) + 'A' + r2 + ' ' + r2 + ' 0 ' + big + ' 1 ' + xy(at(a1, r2)) + 'L' + xy(at(a1, r1)) + 'A' + r1 + ' ' + r1 + ' 0 ' + big + ' 0 ' + xy(at(a0, r1)) + 'Z'; };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, part = function (t) { if (!t) return '0'; var g = gcd(t, 360); return t / g + '/' + 360 / g + ' turn'; }, PART = part;
  // one line at a time in a lesson: a line for every press, and the ones left over after the last press
  var pace = function (lines, steps) { var n = steps.reduce(function (a, q) { return a + (q.times || 1); }, 0), L = lines.length; return lines.map(function (l, q) { return typeof l === 'object' ? l : { at: q ? (n >= L ? Math.floor(q * n / L) : Math.min(n, q)) : 0, say: l }; }); };

  S.shell.add('dewlock', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'moon';
    // who is waiting for the flower. It changes from round to round
    var WHO = ['Mossy wants the flower awake.', 'The bees want breakfast!', 'A moth lost her way home.', 'The ants planned a picnic!', 'The whole garden is waiting!'];
    return K.build('dewlock', spec, {
      picks: ['🌸', '🌻', '🌷', '🌹', '🌼', '🌺'], pickKey: 'blooms', pickLabel: 'Hide this flower in the lock', lines: ['Pick a flower to wake up!', 'Tap the glass 3 times!'], intro: 'Pick a flower. Then ring the glass!',
      host: '🐌', hostLabel: 'Mossy the snail', emoji: '💧', done: 'The whole garden is awake!', last: 'Last lock. You can do it!', askSize: 4.500, cheerAt: [50, 60],
      read: function (o, name) {
        var kind = ['part', 'deg', 'add', 'more'].filter(function (k) { return o[k]; })[0], list = o[kind], st = o.step, r, no = function (t) { fail('dewlock', name + ' ' + t); }; if (!kind || !Array.isArray(list) || list.length < 1 || list.length > 3) no('needs `part`, `deg`, `add` or `more` with 1 to 3 rings'); if ([10, 15, 30, 45].indexOf(st) < 0) no('needs `step`: 10, 15, 30 or 45');
        r = { kind: kind, list: list, step: st, trap: o.trap, from: list.map(function (q) { return kind === 'more' ? q[0] : 0; }), need: list.map(function (q) { return kind === 'part' ? 360 * q[0] / q[1] : kind === 'deg' ? q : kind === 'add' ? q.reduce(function (a, b) { return a + b; }, 0) : q[1]; }) };
        if (!r.need.concat(r.from).every(function (v) { return v >= 0 && v < 360 && v % st === 0; }) || r.need.some(function (v, i) { return v === r.from[i]; })) no(': every turn must be steps of ' + st + ' degrees, less than a whole turn'); if (!Array.isArray(o.trap) || o.trap.length !== list.length || !o.trap.every(function (v) { return v >= 0 && v < 360 && v % st === 0; }) || String(o.trap) === String(r.need) || String(o.trap) === String(r.from)) no('needs a `trap`: degrees for every ring, not the answer');
        r.tag = list.map(function (q) { return kind === 'part' ? q[0] + '/' + q[1] + ' turn' : kind === 'deg' ? q + '°' : kind === 'add' ? q.join('° + ') + '°' : q[1] + '° in all'; }); return r;
      },
      data: function (G) { return { t: G.r.from.slice(), sel: 0 }; },
      say: function (G) { return G.r.list.length > 1 ? 'Spin every ring as far as its tag says!' : 'Grab the ring and spin it!'; },
      ask: function (G) {
        var r = G.r, q = r.list[0], one = r.list.length === 1; if (r.kind === 'part') return one ? 'Mossy wants the flower awake. Spin the ring {' + q[0] + '/' + q[1] + '} of a turn!' : WHO[G.index % 5] + ' How far must each ring turn?';
        if (r.kind === 'deg') return one ? 'The tag says ' + q + ' degrees. How much of a turn is that?' : WHO[G.index % 5] + ' What part of a turn is each tag?'; if (r.kind === 'add') return one ? 'Spin it ' + q[0] + ' degrees, and then ' + q.slice(1).join(' and ') + ' more!' : WHO[G.index % 5] + ' Turn each ring, then turn on!';
        return one ? 'The wind turned it ' + q[0] + ' degrees. It must stand at ' + q[1] + '!' : 'The wind turned them a bit. Finish every turn!';
      },
      action: 'Let it drop!',
      win: function (G) { var r = G.r; return r.list.map(function (q, i) { return r.kind === 'part' ? q[0] + '/' + q[1] + ' turn = ' + r.need[i] + '°' : r.kind === 'deg' ? q + '° = ' + part(q) : r.kind === 'add' ? q.join('° + ') + '° = ' + r.need[i] + '°' : q[0] + '° + ' + (q[1] - q[0]) + '° = ' + q[1] + '°'; }).slice(0, 2).join(', ') + '. Plip!'; },
      why: function (G) { var r = G.r, q = r.list[0]; return r.kind === 'part' ? 'A whole turn is 360 degrees. Cut it in ' + q[1] + ' equal parts.' : r.kind === 'deg' ? 'A whole turn is 360 degrees. How many of these fit in it?' : r.kind === 'add' ? 'Put the turns side by side. Both of them count!' : 'The first bit counts too. How many more to get there?'; },
      how: function (G) { var r = G.r, n = r.list.length; return pace(['A hole hides in ' + (n > 1 ? 'every ring.' : 'the ring.') + ' The frost covers it.', r.kind === 'more' ? 'The gold bead moved a bit. Spin on to what the tag says.' : 'Spin the gold bead as far as the tag says.', 'Then the hole is on top, and the drop falls in!'], this.steps(G, false)); },
      lesson: function (G) {
        var r = G.r, q = r.list[0], n = r.need[0], out; if (r.kind === 'part') out = ['Once around is 360 degrees.', 'Cut it in ' + q[1] + ' parts: 360 ÷ ' + q[1] + ' = ' + 360 / q[1] + '.', q[0] > 1 ? q[0] + ' of those: ' + q[0] + ' × ' + 360 / q[1] + ' = ' + n + ' degrees.' : 'So ' + q.join('/') + ' of a turn is ' + n + ' degrees.'];
        else if (r.kind === 'deg') { var g = gcd(n, 360); out = ['Once around is 360 degrees.', 360 / g + ' parts of ' + g + ' fill the whole turn.', n + ' degrees is ' + part(n).replace(' turn', ' of a turn') + '.']; }
        else if (r.kind === 'add') out = ['First turn ' + q[0] + ' degrees.', 'Then go on, ' + q.slice(1).join(' and ') + ' more. They sit side by side.', q.join(' + ') + ' = ' + n + ' degrees in all.']; else out = ['The bead is at ' + q[0] + ' already.', 'It must get to ' + n + '. ' + n + ' − ' + q[0] + ' = ' + (n - q[0]) + '.', 'So spin ' + (n - q[0]) + ' degrees more.'];
        var k = Math.abs(n - r.from[0]) / r.step; return pace([out[0], { at: Math.max(1, Math.floor(k / 2)), say: out[1] }, { at: k + (r.list.length > 1 ? 0 : 0), say: out[2] }], this.steps(G, false));
      },
      steps: function (G, slip) { var r = G.r, out = []; (slip ? r.trap : r.need).forEach(function (v, i) { var k = (v - r.from[i]) / r.step, turn = 360 / r.step; if (k > turn * 0.750) k -= turn; if (!k) return; if (i) out.push({ tap: 's' + i }); out.push({ tap: k > 0 ? 'more' : 'less', times: Math.abs(k) }); }); return out; },
      check: function (r, d) { return r.need.every(function (v, i) { return d.t[i] === v; }); }, trap: function (r, d) { return r.trap.every(function (v, i) { return d.t[i] === v; }); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.list.length, V = K.view(X, 0, 22, 100, 102, 3, true), warm = 0, spin = 0, run = 0, melt = 0, ball = null, hold = null, wet = 0, stuck = -1, open = false, guide = function () { return X.teach >= 2 || X.help; }, live = function () { return X.started() && !X.won() && !X.busy; };
        var th = n === 1 ? 9 : n === 2 ? 8.600 : 6.900, RG = r.list.map(function (q, i) { var o = R0 - i * (th + 1.300); return [o - th, o]; }), core = RG[n - 1][0] - 1, bead = n === 3 ? 3.200 : 3.800, pick = function () { return X.pick(); }, tagX = function (i) { return n === 1 ? 50 : n === 2 ? 27 + i * 46 : 18 + i * 32; }, tagW = n === 1 ? 60 : n === 2 ? 43 : 30;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 60, x: 50, y: 60, label: 'The glass lock', hand: [62, 74], onTap: function (k) { warm = k; fx.boom(st, 'ring', 50, 60, { size: 1.200 + k * 0.500, colors: [GLASS[k - 1]] }); fx.boom(st, 'spark', 50, 60, { n: 8 + k * 6, colors: ['#ffffff', GLASS[k - 1]] }); var from = spin, mine = run += 1, i = 0, go = function () { if (mine !== run) return; i += 1; spin = from + 120 * (1 - Math.pow(1 - i / 14, 3)); paint(); if (i < 14) X.sk.after(36, go); }; if (!fx.calm) go(); } });
        var touched = function () { run += 1; melt = 0; ball = null; wet = 0; stuck = -1; }, setT = function (i, v) { v = ((v % 360) + 360) % 360; if (v === d.t[i]) return; d.t[i] = v; d.moved = d.t.some(function (q, j) { return q !== r.from[j]; }); sound('tick'); if (d.t[i] === r.need[i] && guide()) { sound('ding'); fx.boom(st, 'spark', at(v, 1)[0], CY, { n: 1 }); } };
        r.list.forEach(function (q, i) { K.hot(X, 's' + i, tagX(i), 101.500, tagW, 11.500, 'The tag of ring ' + (i + 1), function () { touched(); d.sel = i; sound('pop'); }); });
        X.key('less', '◀ Back', 27, 38, false, 'Turn the ring back a little', function () { touched(); setT(d.sel, d.t[d.sel] - r.step); }, 4.800, 114.500, 10.500); X.key('more', 'Spin ▶', 73, 38, true, 'Turn the ring on a little', function () { touched(); setT(d.sel, d.t[d.sel] + r.step); }, 4.800, 114.500, 10.500);
        K.hot(X, 'snail', 86, 89, 15, 10, 'Mossy the snail', function () { wet = wet ? 0 : 1; sound('toot'); fx.note(st, 86, 78, ['Mm?', 'Five more minutes!', 'Is it raining?'][Math.floor(Math.random() * 3)], '#ffffff'); });
        // a finger grabs the ring under it (or the bead nearby) and turns it, as you would turn a real one
        var ang = function (x, y) { return Math.atan2(x - CX, CY - y) / RAD; };
        var el = K.touch(st, { x: 14, y: 25, w: 72, h: 69, z: 12, on: live, relative: true, value: function () { return 0; }, set: function () {},
          start: function (p) { var q = Math.hypot(p[0] - CX, p[1] - CY), i, b = 0, best = 99, e; for (i = 0; i < n; i++) { e = Math.abs(q - (RG[i][0] + RG[i][1]) / 2); if (e < best) { best = e; b = i; } } for (i = 0; i < n; i++) { e = at(d.t[i], (RG[i][0] + RG[i][1]) / 2); if (Math.hypot(e[0] - p[0], e[1] - p[1]) < bead + 1.500) { b = i; best = 0; } } if (best > th / 2 + 1.200) { hold = null; air(p[0], p[1]); return; } touched(); if (d.sel !== b) sound('pop'); d.sel = b; hold = { i: b, last: ang(p[0], p[1]), sum: 0, t0: d.t[b] }; X.say(X.askFor()); X.draw(); },
          want: function (x, y) { var h = hold; if (!h || Math.hypot(x - CX, y - CY) < 3) return 0; var a = ang(x, y), dv = a - h.last; while (dv > 180) dv -= 360; while (dv < -180) dv += 360; h.last = a; h.sum += dv; X.wave += 1; setT(h.i, h.t0 + Math.round(h.sum / r.step) * r.step); X.draw(); X.hand.hide(); st.changed(); return 0; } });
        if (el) ['pointerup', 'pointercancel'].forEach(function (ev) { el.addEventListener(ev, function () { hold = null; }); });
        fx.weather(st, sky === 'moon' ? 'fireflies' : 'petals', { rate: 0.350, z: 2 });

        // a tap on nothing shows a small empty ring, and does nothing
        var puff = null, air = function (x, y) { puff = [x, y]; sound('tick'); paint(); X.sk.after(380, function () { puff = null; paint(); }); }, ringAt = function () { return puff ? D.circ(puff[0], puff[1], 3.200, 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.600 1.200" opacity=".9"') : ''; };
        var ringOf = function (i, t, gone) { // the glass itself: fern marks turn with it, so a spin can be seen
          var a = RG[i][0], b = RG[i][1], c = GLASS[i], g = P.grad([P.light(c, 0.6), P.light(c, 0.15), P.dark(c, 0.12)]), mid = (a + b) / 2, half = Math.asin(3 / mid) / RAD, h = t - r.need[i], s = g.def, j, sel = X.started() && d.sel === i && !X.won() && n > 1 && !ball; s += D.path(gone > 0 ? band(h + half * gone, h + 360 - half * gone, a, b) : band(0, 360, a, b), g.url, 'fill-rule="evenodd" fill-opacity=".62" stroke="#ffffff" stroke-width="' + (sel ? 1 : 0.500) + '"');
          for (j = 0; j < 12; j++) { if (gone > 0 && Math.abs((((j * 30 + 15 + t - h) % 360) + 540) % 360 - 180) < half + 6) continue; s += '<g transform="rotate(' + (j * 30 + 15 + t) + ' ' + CX + ' ' + CY + ')"><path d="M' + CX + ' ' + (CY - a - 1.200) + 'V' + (CY - b + 1.400) + 'M' + CX + ' ' + (CY - mid + 1) + 'l-1.800 -1.600M' + CX + ' ' + (CY - mid + 1) + 'l1.800 -1.600M' + CX + ' ' + (CY - mid - 0.800) + 'l-1.300 -1.300M' + CX + ' ' + (CY - mid - 0.800) + 'l1.300 -1.300" fill="none" stroke="#ffffff" stroke-width=".45" stroke-linecap="round" opacity=".75"/></g>'; }
          s += '<path d="M' + xy(at(-58, b - 1.300)) + 'A' + (b - 1.300) + ' ' + (b - 1.300) + ' 0 0 1 ' + xy(at(-24, b - 1.300)) + '" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity=".8"/>'; if (gone > 0) s += '<g class="k-glow">' + D.line(at(h - half, a)[0], at(h - half, a)[1], at(h - half, b)[0], at(h - half, b)[1], '#fff6b8', 1.100) + D.line(at(h + half, a)[0], at(h + half, a)[1], at(h + half, b)[0], at(h + half, b)[1], '#fff6b8', 1.100) + '</g>'; return s;
        };
        var paint = function () {
          var s = '', i, j, won = X.won(), g = guide(), play = X.started(), rim = P.grad(['#e6e2f2', '#a9a6c9', '#6f6d98']), q, fl = X.memo.fl || [];
          [[8, 90], [17, 93.500], [7.500, 34], [92.500, 34]].forEach(function (p, k) { if (!fl[k] || k === X.index) return; s += P.glow(p[0], p[1] - 2, 10, '#fff3c4', 0.550) + D.pic(fl[k], p[0], p[1], 11, 'class="k-bob" style="animation-delay:-' + k * 0.600 + 's"'); });
          // stone rim and deep water in the lock
          s += rim.def + D.circ(CX, CY + 1.200, R0 + 3, 'rgba(8,14,40,.4)') + D.circ(CX, CY, R0 + 2.600, rim.url) + D.circ(CX, CY, R0 + 0.700, '#16305e') + P.glow(CX, CY, R0, open ? '#fff1b0' : '#7fd8ff', open ? 0.950 : 0.500);
          for (i = 0; i < 360; i += 30) { q = at(i, R0 + 1.700); s += D.circ(q[0], q[1], i % 90 ? 0.500 : 0.900, INK); }
          for (i = 0; i < n; i++) s += ringOf(i, play ? d.t[i] : spin * (i % 2 ? -1 : 1), play ? (open || ball ? Math.max(melt, 0.01) : melt) : 0);
          if (play) for (i = 0; i < n; i++) { // how far each ring has turned: an arc of light from the top to its gold bead
            var a = RG[i][0], b = RG[i][1], t = d.t[i], f = r.from[i], m = (a + b) / 2, cuts = r.kind === 'add' && (g || won) ? r.list[i].reduce(function (z, v) { z.push(z[z.length - 1] + v); return z; }, [0]) : r.kind === 'more' ? [0, f, 999] : [0, 999];
            for (j = 0; j < cuts.length - (cuts[cuts.length - 1] === 999 ? 1 : 0) || (j === 0); j++) { var lo = cuts[j], hi = Math.min(t, cuts[j + 1] == null ? 999 : cuts[j + 1]); if (lo == null || hi <= lo) continue; s += D.path(band(lo, hi, a + 1.200, b - 1.200), j % 2 ? '#ffffff' : '#fff27a', 'opacity=".78"'); }
            if (g && !won && !ball && (X.teach >= 2 || X.help)) s += D.path(band(0, r.need[i], a + 0.500, b - 0.500), 'none', 'stroke="' + INK + '" stroke-width=".7" stroke-dasharray="1.800 1.400" class="k-glow"');
            q = at(0, a); var q2 = at(0, b); s += D.line(q[0], q[1], q2[0], q2[1], '#ffffff', 0.900); q = at(t, m); s += D.circ(q[0], q[1] + 0.700, bead, 'rgba(10,20,50,.35)') + D.circ(q[0], q[1], bead, d.sel === i && !won ? '#ffd23f' : '#f0b93a', 'stroke="#ffffff" stroke-width="' + (d.sel === i && !won ? 1 : 0.500) + '"') + D.circ(q[0] - bead * 0.300, q[1] - bead * 0.350, bead * 0.300, '#ffffff', 'opacity=".85"');
          }
          // the flower asleep in the middle
          if (open) s += P.glow(CX, CY, 26, '#fff3b0', 0.950) + D.pic(pick(), CX, CY, Math.min(30, core * 2.400), 'class="k-pop"'); else { var bs = Math.min(1.500, core / 9.500); s += D.circ(CX, CY, core, 'rgba(255,255,255,.2)', 'stroke="#ffffff" stroke-width=".4"') + '<g class="k-bob">' + P.at(CX, CY + 5 * bs, bs, '<path d="M0 3q-.8 -3 0 -6" stroke="#4d9a4a" stroke-width="1.300" fill="none"/><path d="M0 1q4.500 -3 6 -.4 -3 2.600 -6 .4zM0 1q-4.500 -3 -6 -.4 3 2.600 6 .4z" fill="#6cbf5e"/><path d="M-4.600 -4q-1 -6 4.600 -9.500 5.600 3.500 4.600 9.500 -4.600 3.600 -9.200 0z" fill="#ffb3cf"/><path d="M-1.800 -2.600q-2.600 -6 1.800 -10.900 4.400 4.900 1.800 10.900z" fill="#ffd0e2"/><path d="M-4.600 -4q4.600 4.600 9.200 0 .4 3.400 -4.600 3.600 -5 -.2 -4.600 -3.600z" fill="#7cc76a"/><path d="M-2.200 -6.600q.8 .9 1.600 0M.6 -6.600q.8 .9 1.600 0" fill="none" stroke="#7a3358" stroke-width=".5" stroke-linecap="round"/>') + '</g>'; }
          // help on the rim: what a quarter, a half and three quarters are
          if (play && !won && (g || X.teach >= 1)) (r.kind === 'deg' ? ['1/4', '1/2', '3/4'] : ['90°', '180°', '270°']).forEach(function (w, k) { var p = at(90 * (k + 1), R0 + 5.600); if (k === 1) p[1] = CY + R0 + 0.900; s += D.rect(p[0] - 5.200, p[1] - 2.900, 10.400, 5.600, '#ffffff', 2.600, 'opacity=".95"') + K.txt(p[0], p[1] + 1.250, w, 3.700, INK); });
          // where the hole really is, after a try
          if (stuck >= 0 && melt >= 1) { var w0 = d.t[stuck] - r.need[stuck], hp = at(w0, (RG[stuck][0] + RG[stuck][1]) / 2); s += D.circ(hp[0], hp[1], 5, 'none', 'stroke="#fff6b8" stroke-width="1" class="k-glow"'); hp[1] += hp[1] > 78 ? -8 : 8; hp[0] = Math.max(16, Math.min(84, hp[0])); s += D.rect(hp[0] - 9.500, hp[1] - 3.300, 19, 6.400, INK, 3) + K.txt(hp[0], hp[1] + 1.350, 'the hole', 4, '#fff6b8'); }
          // the leaf with the drop, and the snail
          s += '<path d="M12 25q14 -5 26 -1 8 2 12.500 3.400 -10 3.800 -20 2.200 -11 -1.600 -18.500 -4.600z" fill="#7cc76a" stroke="#4d9a4a" stroke-width=".4"/><path d="M13 25.200q18 0 36 2.200" fill="none" stroke="#d8f2b4" stroke-width=".5"/>'; if (!ball && !open) s += drop(CX - 1.500, 25.400, 2.500);
          if (play || X.step() === 0) s += snail(84, 93.500, 0.900, wet); if (ball) s += drop(ball[0], ball[1], ball[2] || 2.300, ball[3]);
          if (play) for (i = 0; i < n; i++) { var tx = tagX(i), on = d.sel === i && !won && n > 1, now = r.kind === 'deg' ? part(d.t[i]) : d.t[i] + '°'; s += D.rect(tx - tagW / 2, 96.200, tagW, 11.600, DARK[i], 3, 'stroke="' + (on ? '#fff27a' : '#ffffff') + '" stroke-width="' + (on ? 1.300 : 0.500) + '"') + (n === 1 ? K.txt(tx - 14, 103.700, r.tag[i], r.tag[i].length > 11 ? 4 : 5, '#ffffff') + D.rect(tx + 5, 98, 22.500, 8, '#ffffff', 2.400) + K.txt(tx + 16.250, 103.800, now, now.length > 7 ? 4 : 5, DARK[i]) : K.txt(tx, 100.950, r.tag[i], n === 2 ? 4.500 : 4.100, '#ffffff') + D.rect(tx - 12, 102.200, 24, 4.900, '#ffffff', 2) + K.txt(tx, 106.050, now, 4.200, DARK[i])); }
          V.set(s + ringAt());
        };
        // let the drop go and follow it
        var fall = function (then) {
          var i, bad = -1; for (i = 0; i < n; i++) if (d.t[i] !== r.need[i]) { bad = i; break; } var path = [[CX, 24.500]], ev = [], a; for (i = 0; i < n; i++) { if (i === bad) break; path.push([CX, CY - RG[i][1] - 0.500]); ev[path.length - 1] = 'pass' + i; path.push([CX, CY - RG[i][0] + 0.500]); }
          if (bad < 0) { path.push([CX, CY - 4]); ev[path.length - 1] = 'home'; } else { var rr = RG[bad][1] + (bad ? 0.600 : 2.200); path.push([CX, CY - rr]); ev[path.length - 1] = 'splat'; for (a = 6; a <= (bad ? 180 : 132); a += 6) path.push(at(a, rr)); if (!bad) { path.push([84, 88]); ev[path.length - 1] = 'snail'; } else ev[path.length - 1] = 'pool'; }
          var mine = run += 1, k = 0, f = 0, go = function () {
            if (mine !== run) return; if (melt < 1) { melt = Math.min(1, melt + (fx.calm ? 1 : 0.140)); paint(); X.sk.after(36, go); return; }
            var p = path[k], q = path[k + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 0.1, slide = bad >= 0 && k > path.length - 2 - (bad ? 30 : 23) && ev[k + 1] !== 'splat' && k >= 1 && p[0] !== CX || ev[k] === 'splat'; f += (fx.calm ? 99 : slide ? 2.400 : 1.900) / L; if (f < 1) { ball = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, bad > 0 && slide ? 1.700 : 2.300, slide ? 1.150 : 0.860]; paint(); X.sk.after(36, go); return; }
            f = 0; k += 1; ball = [q[0], q[1], bad > 0 && slide ? 1.700 : 2.300, 1]; var e = ev[k]; if (e && e.slice(0, 4) === 'pass') { sound('pop'); fx.boom(st, 'ring', CX, q[1] + 3, { size: 0.700, colors: [GLASS[+e.slice(4)]] }); fx.boom(st, 'spark', CX, q[1] + 3, { n: 8, colors: ['#ffffff', GLASS[+e.slice(4)]] }); } if (e === 'splat') { stuck = bad; sound('no'); fx.boom(st, 'splash', CX, q[1], { n: 18, size: 0.700 }); ball[3] = 1.700; paint(); } if (e === 'snail') { wet = 1; ball = null; sound('toot'); fx.boom(st, 'splash', 85, 86, { n: 16, size: 0.700 }); fx.note(st, 82, 80, 'Hey!', '#ffffff'); } if (e === 'pool') fx.boom(st, 'splash', q[0], q[1], { n: 10, size: 0.500 });
            paint(); if (k < path.length - 1) X.sk.after(e === 'splat' && !fx.calm ? 420 : 36, go); else if (then) then(bad);
          }; go();
        };
        return {
          draw: paint,
          point: function () { if (hold || ball || !(guide() || X.teach) || X.solo || (!guide() && d.moved)) return null; for (var i = 0; i < n; i++) if (d.t[i] !== r.need[i]) { if (d.sel !== i) return [tagX(i) + 2, 106]; return d.t[i] < r.need[i] ? [76, 120] : [30, 120]; } return null; },
          miss: function () {
            var i, bad = 0; for (i = n - 1; i >= 0; i--) if (d.t[i] !== r.need[i]) bad = i; var short = d.t[bad] < r.need[bad], nm = n > 1 ? ['The outside ring', n > 2 ? 'The middle ring' : 'The inside ring', 'The inside ring'][bad] : 'The ring'; X.say(bad ? 'So close! It is stuck in there.' : 'Splat! Poor Mossy.'); fall(function () { var v = d.t[bad], w = r.need[bad], part = function (t) { return PART(t).replace(' ', '\u00a0'); }; X.say(!v ? nm + ' did not turn yet. Give it a spin!' : r.kind === 'part' ? (+part(v).split(/\D/)[1] < 13 ? v + '° is ' + part(v) + '. The tag says ' + r.tag[bad].replace(' ', '\u00a0') + '.' : v + '° is ' + (short ? 'less' : 'more') + ' than ' + r.tag[bad] + '.') : r.kind === 'deg' ? part(v) + ' is ' + v + '°. The tag says ' + w + '°.' : v + '°, but ' + (r.kind === 'more' ? 'it must stand at ' + w + '°' : r.tag[bad] + ' is ' + w + '°') + (short ? '. Spin on!' : '. Too far!')); }); X.later(7200, function () { touched(); X.say(X.askFor()); });
          },
          win: function () {
            var fl = (X.memo.fl || []).slice(); while (fl.length <= X.index) fl.push(null); fl[X.index] = pick(); X.memo.fl = fl; X.say('Plip, plip, plip!'); hold = null;
            fall(function () { ball = null; open = true; paint(); sound('ding'); fx.punch(st, CX, CY, 1.080); fx.boom(st, 'petal', CX, CY, { n: 34, size: 1.200 }); fx.boom(st, 'star', CX, CY, { n: 18, colors: ['#ffffff', '#fff3b0', '#ffb3cf'] }); X.say(X.index === X.total - 1 ? 'Good morning, garden!' : 'Good morning, flower!'); if (X.index === X.total - 1) fx.finale(X, ['#ffffff', '#ffb3cf', '#8fe6da', '#ffe08a']); });
          }
        };
      }
    });
  });
})();
