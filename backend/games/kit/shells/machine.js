/* Sidekick game shell: machine. Mystery Machine. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Gulp is a hungry old machine at the edge of a pond. Drag a cup of beans into its mouth: it chews, and out jump the friends the child picked
   (frogs, ducklings, piglets). It always follows one hidden rule: times something, then plus something. Every cup writes a row on the board.

     rule: [3, 1], feeds: [1, 2, 3, 5], q: 6           "6 beans next. How many lily pads do we need?" The beans sit on a log. Pull the log's raft down
                                                       and every bean gets one more pad (times), pull the string of extra pads out at the bottom (plus).
                                                       Then Gulp eats the 6 beans. Too few pads: splash.                      trap: 10
     rule: [3, 1], feeds: [1, 2, 3, 5], find: 'rule'   build a machine that does the same. Pipes that split (times) are pulled down, a tube with
                                                       extras (plus) is pulled up. If the rule has one part, the child first picks the part that belongs
                                                       in the machine. Then both machines eat the same cups.                  trap: [1, 4]

   Feeding is free: as often as the child likes. The second job wakes up when Gulp has had two cups.
   Round keys: rule ([times 1 to 9, plus 0 to 9]), feeds (3 or 4 numbers), q (with an answer up to 99) or find: 'rule'; trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), mascots (six emoji: who jumps out). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, dusk = false;
  var COPPER = '#e58a3e', RUST = '#8a4318', MINT = '#2fb79a', INKY = '#3a2412', CREAM = '#fff9ea', PINK = '#ff6f91', H = 126, GY = 62;

  // the garden behind the inventor's shed: hills, a crooked shed with a wind wheel, washing line lamps. Morning for one game, evening for the other
  K.look('machine', { world: 'sky|none|0||chip|0', host: '👩‍🔬', fx: 'thud', art: function (p) {
    var y = p.top + 54, sky = P.grad(dusk ? ['#4a4a93', '#c56f94', '#ffc48a'] : ['#8fdcf0', '#cdf1ee', '#fff2cf']), g = P.grad(dusk ? ['#4f8f6a', '#356b57'] : ['#a5d86a', '#6fb84e']), s = sky.def + g.def + D.rect(0, 0, 100, y + 2, sky.url), i;
    if (dusk) { s += P.moon(83, 13, 4.6); for (i = 0; i < 22; i++) s += D.circ(p.rnd() * 100, p.rnd() * 34, 0.22 + p.rnd() * 0.3, '#ffffff', 'opacity=".8"'); } else s += P.sun(84, 12, 5) + P.cloud(26, 15, 0.8) + P.cloud(64, 21, 0.5);
    s += D.path('M0 ' + (y + 2) + 'V' + (y - 12) + 'q16 -11 34 -3t36 -4 30 3v30z', dusk ? '#5b6f97' : '#a9dcb0') + D.path('M0 ' + (y + 3) + 'V' + (y - 4) + 'q22 -9 46 -2t54 -3v14z', dusk ? '#4b7f78' : '#8fcf7c');
    s += P.at(9, y - 6, 0.9, '<path d="M-6 0l.6 -11 12 -1.400 .6 12.400z" fill="#c9784a"/><path d="M-8 -10.600l7 -7.400 9.400 5.600z" fill="#7c4a78"/><rect x="-2.400" y="-6.600" width="4.400" height="6.600" rx="2" fill="#6b3a1d"/><circle cx="3.800" cy="-7.600" r="1.500" fill="' + (dusk ? '#ffe27a' : '#cdeff5') + '" stroke="#6b3a1d" stroke-width=".5"/><path d="M-1 -18v-5" stroke="#6b3a1d" stroke-width=".7"/><g class="k-spin" style="animation-duration:7s"><path d="M-1 -23l-4 -1.200 1 -2zM-1 -23l1.200 -4 2 1zM-1 -23l4 1.200 -1 2zM-1 -23l-1.200 4 -2 -1z" fill="#ffd45c"/></g>');
    s += P.pine(94, y - 5, 0.8, dusk ? '#2b5f5c' : '#4aa36b') + P.pine(88, y - 4, 0.55, dusk ? '#2b5f5c' : '#5bb277') + D.rect(0, y - 1, 100, p.T - y + 1, g.url) + P.grass(0, y + 1, 100, dusk ? '#5c9f74' : '#8ccb58', 34);
    for (i = 0; i < 9; i++) s += D.circ(4 + (i * 41) % 94, y + 7 + (i * 23) % 60, 0.55, ['#fff', '#ffd45c', '#ff9ab5'][i % 3], 'opacity=".85"'); return s;
  } });

  /* ------------------------------------------------ Gulp stands on (x, y), 44 wide and 36 tall. mouth: shut, open, chew, yum. eyes: sleep, one, look, dizzy, happy */
  var gulp = function (x, y, s, o) {
    var g = P.grad(['#f7b26a', COPPER, '#b85f24']), h = P.grad(['#ffd9a0', '#d98238', '#a4521d'], 'flat'), i, b = g.def + h.def + D.oval(0, 0.3, 22, 2, 'rgba(30,20,10,.28)'), m = o.mouth || 'shut', e = o.eyes || 'look', c = o.body || g.url;
    b += D.path('M16 -9h5q3.400 0 3.400 -3.400v-1.200', 'none', 'stroke="' + RUST + '" stroke-width="7"') + D.path('M16 -9h5q3.400 0 3.400 -3.400v-1.200', 'none', 'stroke="#c8702c" stroke-width="5.400"') + D.path('M18.600 -13.400h11.600l-2.300 4.200h-7z', '#ffcf5a', 'stroke="' + RUST + '" stroke-width=".7"');
    b += D.rect(-13, -4, 8, 4.4, '#5b4a63', 1.4) + D.rect(5, -4, 8, 4.4, '#5b4a63', 1.4) + D.path('M-14 -34v-4h-1.400v-2.200h7.400v2.200h-1.400v4z', '#8f9bb8') + D.line(8, -34, 8, -37, '#6b7487', 1) + D.circ(8, -38.4, 2.1, o.lamp ? '#ffe45c' : '#ff8d7a', o.lamp ? 'class="k-glow"' : '');
    b += D.rect(-19, -34.6, 38, 32, c, 8, 'stroke="' + RUST + '" stroke-width=".9"') + D.rect(-15, -33.4, 30, 2, '#ffffff', 1, 'opacity=".35"'); for (i = 0; i < 6; i++) b += D.circ(i < 3 ? -16.8 : 16.8, -27 + (i % 3) * 9, 0.75, '#ffdca8', 'stroke="' + RUST + '" stroke-width=".3"');
    // the eyes are two gauges
    [-7, 7].forEach(function (cx, k) { var shut = e === 'sleep' || (e === 'one' && k), dx = o.see ? o.see[0] : 0.8, dy = o.see ? o.see[1] : 0.4; b += D.circ(cx, -26.6, 5.2, '#fff3da', 'stroke="' + RUST + '" stroke-width="1.100"'); if (shut) b += D.path('M' + (cx - 5) + ' -26.600a5 5 0 0 1 10 0z', '#c8702c') + D.line(cx - 4.6, -26.5, cx + 4.6, -26.5, RUST, 0.8); else if (e === 'dizzy') b += D.path('M' + (cx - 2.4) + ' -29l4.800 4.800m0 -4.800l-4.800 4.800', 'none', 'stroke="' + INKY + '" stroke-width="1.200"'); else if (e === 'happy') b += D.path('M' + (cx - 2.8) + ' -25.400q2.800 -4 5.600 0', 'none', 'stroke="' + INKY + '" stroke-width="1.300"'); else b += D.circ(cx + dx, -26.6 + dy, 2.5, INKY) + D.circ(cx + dx - 0.7, -27.4 + dy, 0.8, '#ffffff'); });
    b += D.circ(-14.4, -20.4, 1.7, PINK, 'opacity=".5"') + D.circ(14.4, -20.4, 1.7, PINK, 'opacity=".5"');
    if (m === 'open') b += D.rect(-10, -21.4, 20, 9.4, '#4a1a1f', 4.4, 'stroke="' + RUST + '" stroke-width=".8"') + D.path('M-7 -12.600q7 -4.600 14 0z', PINK) + D.path('M-8 -21h3v2.300h-3zM-4.500 -21h3v2.300h-3zM1.500 -21h3v2.300h-3zM5 -21h3v2.300h-3z', '#fffdf5');
    else if (m === 'chew') b += '<g class="k-shake">' + D.rect(-9, -19, 18, 5.4, '#4a1a1f', 2.7, 'stroke="' + RUST + '" stroke-width=".8"') + D.path('M-7.500 -16.200h15', 'none', 'stroke="#fffdf5" stroke-width="2.600" stroke-dasharray="2.600 .6"') + '</g>'; else if (m === 'yum') b += D.path('M-7 -18.600q7 7.400 14 0z', '#4a1a1f', 'stroke="' + RUST + '" stroke-width=".8"') + D.path('M-3 -15.600q3 -1.600 6 0 -3 2 -6 0z', PINK); else b += D.path('M-7 -16.800q7 ' + (e === 'sleep' ? 0.6 : 2.6) + ' 14 0', 'none', 'stroke="' + INKY + '" stroke-width="1.400"');
    // the little window in the belly hides the rule
    b += D.rect(-14, -11.4, 28, 8, '#2b2036', 2, 'stroke="' + RUST + '" stroke-width=".7"') + (o.text ? K.txt(0, -5.4, o.text, 5.4, '#ffe45c') : D.path('M-13 -10.700h26v4.200q-2.200 1.700 -4.300 0t-4.300 0 -4.300 0 -4.300 0 -4.400 0 -4.400 0z', '#d6456a') + K.txt(0, -4.5, '?', 4, '#ffe45c'));
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + b + '</g>');
  };
  var bean = function (x, y, s, more) { return P.at(x, y, s, '<g ' + (more || '') + '><path d="M-2.200 .4q-.4 -2.400 1.700 -2.500 1 0 1.500 .5 .8 .5 1.300 1.500 .3 1.900 -1.500 2.100 -2.600 .2 -3 -1.600z" fill="#8c4be0"/><path d="M-1.300 -.9q.5 -.6 1.300 -.4" fill="none" stroke="#e2c6ff" stroke-width=".55" stroke-linecap="round"/></g>'); };
  // a tin cup with v beans. It stands on its bottom
  var cup = function (v, empty) { var n = empty ? 0 : Math.min(v, 6), s = '', i; for (i = 0; i < n; i++) s += bean(-2.7 + (i % 3) * 2.7 + (i > 2 ? 0.6 : 0), -8.6 - Math.floor(i / 3) * 1.7, 1); return '<svg viewBox="-6 -12 12 12.800" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 0.1, 4.6, 0.7, 'rgba(30,20,10,.25)') + s + D.path('M4 -6.400q3 -.2 2.600 2.200 -.4 2 -3 1.800', 'none', 'stroke="#d5dbe6" stroke-width="1.100"') + D.path('M-4.500 -8.400h9l-.9 8.400h-7.200z', empty ? '#dfe4ec' : '#ffffff', 'stroke="#8f9bb8" stroke-width=".6"') + D.rect(-4.2, -5.8, 8.2, 1, PINK, 0) + K.txt(0, -0.9, v, 4.2, INKY) + '</svg>'; };
  var pad = function (x, y, w, more) { var c = P.grad(['#9fdc6c', '#4fa84a']), h = w * 0.36; return '<g ' + (more || '') + '>' + c.def + D.oval(x, y + 0.5, w / 2, h / 2, 'rgba(10,60,60,.3)') + D.path('M' + x + ' ' + y + 'L' + (x + w * 0.46).toFixed(2) + ' ' + (y - h * 0.24).toFixed(2) + 'A' + (w / 2).toFixed(2) + ' ' + (h / 2).toFixed(2) + ' 0 1 0 ' + (x + w * 0.46).toFixed(2) + ' ' + (y + h * 0.24).toFixed(2) + 'Z', c.url, 'stroke="#3f8f45" stroke-width=".3"') + '</g>'; };
  var knob = function (x, y, way, on) { var a = way === 'h' ? 'M-1 -1.300l-1.500 1.300 1.500 1.300M1 -1.300l1.500 1.300 -1.500 1.300' : 'M-1.300 -1l1.300 -1.500 1.300 1.500M-1.300 1l1.300 1.500 1.300 -1.500'; return P.at(x, y, 1, '<g class="' + (on ? 'k-glow' : '') + '">' + D.circ(0, 0.5, 4, 'rgba(40,20,5,.3)') + D.circ(0, 0, 4, '#ffd45c', 'stroke="' + RUST + '" stroke-width=".8"') + D.path(a, 'none', 'stroke="' + RUST + '" stroke-width=".95"') + '</g>'); };

  var law = function (m, b) { return m === 1 && b ? '+ ' + b : '× ' + m + (b ? ' + ' + b : ''); };   // a rule that only adds is said as "+ 4", never as "× 1 + 4"
  /* the pond: q beans on the log, rows of pads under them, extra pads on a string at the bottom */
  var pond = function (r) { var top = Math.max(r.ans, r.trap), rows = Math.min(9, Math.max(4, Math.ceil(top / r.q)) + 1), k = Math.min(9, Math.floor(r.trap / r.q)), cap = Math.max(9, r.b, r.trap - r.q * k), cw = Math.min(11, 84 / r.q); return { rows: rows, rh: 26 / rows, cw: cw, x0: 50 - r.q * cw / 2, cap: cap, step: Math.min(8.4, 74 / cap), slip: [k, r.trap - r.q * k] }; };
  var PY = 86.6, EY = 119.4, raftAt = function (r, k) { return [50, PY + 1.6 + k * pond(r).rh]; }, stringAt = function (r, e) { return [20.6 + e * pond(r).step, EY]; };
  /* the second machine: pipes from its top down, a tube from its bottom up */
  var shop = function (r) { var m = Math.min(9, Math.max(r.m, r.trap[0], 3) + 2), one = !(r.m > 1 && r.b) && !(r.trap[0] > 1 && r.trap[1]); return { one: one, m: m, sp: 22.6 / (m - 1), px: one ? 49 : 39, tx: one ? 50 : 72, py: 84, ty: 111.6, ts: 3.1 }; };
  var pipeAt = function (r, m) { var q = shop(r); return [q.px - (q.one ? 9 : 12), q.py + (m - 1) * q.sp + 4.4]; }, tubeAt = function (r, b) { var q = shop(r); return [q.tx, q.ty - b * q.ts - 3.4]; };

  S.shell.add('machine', function (spec) {
    dusk = (spec.rounds || []).some(function (o) { return o && (o.find || o.alt && o.alt[0] && o.alt[0].find); });
    return K.build('machine', spec, {
      picks: ['🐸', '🐥', '🐷', '🐢', '🐹', '🐧'], pickKey: 'mascots', pickLabel: 'This one jumps out of the machine', lines: ['Who should jump out of the machine?', 'Shh, Gulp is asleep. Tap 3 times!'], intro: 'Pick who jumps out. Then wake up Gulp!',
      host: '👩‍🔬', hostLabel: 'The inventor', emoji: '🏭', done: 'Gulp is full. Every rule is cracked!', last: 'Last one. Feed Gulp and crack it!', height: H, pickY: 112, askSize: 4.3, cheerAt: [50, 29],
      read: function (o, name) {
        var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, m = (o.rule || [])[0], b = (o.rule || [])[1], f = o.feeds;
        if (!int(m) || !int(b) || m < 1 || m > 9 || b < 0 || b > 9 || (m === 1 && b === 0) || !Array.isArray(f) || f.length < 3 || f.length > 4 || !f.every(function (v) { return int(v) && v >= 0 && v <= 20; })) fail('machine', name + ' needs `rule`: [times 1 to 9, plus 0 to 9] and 3 or 4 `feeds`');
        if (o.find === 'rule') { if (!Array.isArray(o.trap) || o.trap.length !== 2 || !(o.trap[0] >= 1 && o.trap[0] <= 9) || !(o.trap[1] >= 0 && o.trap[1] <= 9) || (o.trap[0] === m && o.trap[1] === b) || (o.trap[0] === 1 && o.trap[1] === 0)) fail('machine', name + ' needs a `trap`: [times, plus] that is not the rule'); return { m: m, b: b, feeds: f, rule: true, trap: o.trap }; }
        var ans = m * o.q + b; if (!int(o.q) || o.q < 1 || ans > 99 || f.indexOf(o.q) >= 0 || !int(o.trap) || o.trap < 1 || o.trap > 99 || o.trap === ans) fail('machine', name + ' needs `q` (not one of the feeds, answer up to 99) and a `trap` that is not the answer');
        return { m: m, b: b, feeds: f, rule: false, q: o.q, ans: ans, trap: o.trap };
      },
      like: function (r) { return r.rule ? (shop(r).one ? 'part' : 'both') : r.m > 1 && r.b ? 'two' : r.b ? 'plus' : 'times'; },
      data: function (G) { return { n: 0, k: 0, e: 0, m: 1, b: 0, fed: [], part: G.r.rule && !shop(G.r).one ? 'both' : '' }; },
      say: function (G) { return G.r.rule ? 'Drag a cup into Gulp’s mouth. Then build a machine that does the same.' : 'Drag a cup into Gulp’s mouth. Then pull out pads for the new beans.'; },
      ask: function (G) { var r = G.r; return !G.woke ? 'Feed Gulp two cups. What comes out?' : r.rule ? 'Now build one that does the same as Gulp!' : r.q + (r.q > 1 ? ' beans' : ' bean') + ' next. How many pads do we need?'; },
      action: function (G) { return G.r.rule ? 'Test it!' : 'Feed Gulp!'; },
      how: function (G) { var r = G.r, a = r.feeds[0], y = r.m * a + r.b, one = r.rule && shop(r).one, l = ['Drag a cup in. See how many come out.']; if (r.rule) return l.concat([{ at: 2, say: r.m > 1 ? '1 more bean, ' + r.m + ' more out. Take ' + r.m + ' pipes.' : 'Always ' + r.b + ' more. Take the tube!' }], r.m > 1 && r.b ? [{ at: 3, say: 'But ' + a + ' made ' + y + ', not ' + r.m * a + '. So ' + r.b + ' extra.' }] : []); return l.concat([{ at: 2, say: r.m > 1 ? 'Every bean makes ' + r.m + '. Pull down ' + r.m + ' rows.' : 'One pad for every bean.' }], r.b ? [{ at: 3, say: 'And always ' + r.b + ' extra.' }] : []); },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, a = r.feeds[0], z = r.feeds[1], y = r.m * a + r.b, one = r.rule && shop(r).one, l = [{ at: 0, say: r.rule && one ? 'Pipes split every bean. The tube just adds some.' : 'One cup is not enough. Two cups tell us the rule.' }];
        if (r.m === 1) l.push({ at: 2, say: a + ' made ' + y + ', and ' + z + ' made ' + (z + r.b) + '. Always ' + r.b + ' more. So it adds ' + r.b + '.' }); else l.push({ at: 2, say: z - a === 1 ? '1 more bean, ' + r.m + ' more out. So every bean makes ' + r.m + '.' : 'Every bean makes ' + r.m + '. ' + a + ' × ' + r.m + ' = ' + r.m * a + '.' });
        if (r.m > 1 && r.b) l.push({ at: 3, say: 'But ' + a + ' made ' + y + ', not ' + r.m * a + '. So ' + r.b + ' extra, every time.' }); if (r.m === 1 && !r.rule) l.push({ at: 3, say: r.q + ' beans, and ' + r.b + ' extra: ' + r.ans + ' pads.' }); return l;
      },
      win: function (G) { var r = G.r; return r.rule ? 'Yes! out = ' + (r.m > 1 ? r.m + ' × in' : 'in') + (r.b ? ' + ' + r.b : '') + '.' : 'Yes! ' + (r.m > 1 ? r.q + ' × ' + r.m + (r.b ? ' + ' + r.b : '') : r.q + ' + ' + r.b) + ' = ' + r.ans + '.'; },
      why: function (G) { return G.r.rule ? 'One row is not enough. The rule has to fit every row on the board.' : 'Feed it 1, then 2. How many more come out? That is what one bean makes.'; },
      steps: function (G, slip) {
        var r = G.r, out = [{ drag: 'in1', to: 'mouth' }, { drag: 'in2', to: 'mouth' }], g, q;
        if (r.rule) { g = slip ? r.trap : [r.m, r.b]; if (shop(r).one) out.push({ drag: g[0] > 1 ? 'partP' : 'partT', to: 'bay' }); if (g[0] > 1) out.push({ drag: 'pipes', toXY: pipeAt(r, g[0]) }); if (g[1]) out.push({ drag: 'tube', toXY: tubeAt(r, g[1]) }); return out; }
        q = slip ? pond(r).slip : [r.m, r.b]; if (q[0]) out.push({ drag: 'raft', toXY: raftAt(r, q[0]) }); if (q[1]) out.push({ drag: 'string', toXY: stringAt(r, q[1]) }); return out;
      },
      check: function (r, d) { return d.fed.length > 1 && (r.rule ? d.m === r.m && d.b === r.b : d.n === r.ans); }, trap: function (r, d) { return r.rule ? d.m === r.trap[0] && d.b === r.trap[1] : d.n === r.trap; },
      ready: function (r, d) { return d.fed.length > 1 && (r.rule ? d.m !== 1 || d.b !== 0 : d.n > 0); },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, G = X.G, M = X.memo, V = K.view(X, 0, 23, 100, H - 22, 4, true), run = 0, taps = 0, shown = [], mouth = 'shut', see = null, test = null, landed = -1, wet = 0, joke = 0, cups = [], parts = {}, hands = {}, q = r.rule ? shop(r) : pond(r), f = function (x) { return r.m * x + r.b; }, who = function () { return X.pick(); }, GX = 27;
    var help = function () { return X.teach >= 2 || X.help || X.won(); }, awake = function () { return d.fed.length > 1; }, live = function () { return X.started() && !X.won() && !st.locked; }; G.woke = false; M.crew = M.crew || 0; if (X.started()) X.say(X.askFor());
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 54, x: 50, y: 74, label: 'Gulp the machine, fast asleep', hand: [60, 84], onTap: function (n) { taps = n; if (n < 3) { sound(n === 1 ? 'chop' : 'toot'); fx.shake(st, 0.6 * n); fx.note(st, 50, 40, ['Zzz... mm?', 'Five more minutes!'][n - 1], '#ffffff'); return; } sound('toot'); fx.fly(st, who(), [72, 78], [104, 60], { size: 12, ms: 800, high: 26, spin: 360 }); fx.boom(st, 'smoke', 74, 76, { n: 10 }); fx.note(st, 56, 44, 'Burp! Hungry!', '#ffe45c'); } });
    var quiet = function () { run += 1; test = null; landed = -1; wet = 0; joke = 0; if (mouth !== 'open') mouth = 'shut'; }, touched = function () { if (test || landed >= 0) quiet(); X.wave += 1; X.say(X.askFor()); };

    /* ---- feeding: cups on the shelf, and the mouth */
    st.zone({ id: 'mouth', x: 5, y: 26, w: 46, h: 34, z: 5, look: 'ghost', layout: 'free', showLabel: false, label: 'Gulp’s mouth', accepts: function (sp) { return sp.kind === 'cup' && live(); }, onDrop: function (sp) { var v = sp.value; sp.home(); feed(v); } });
    r.feeds.forEach(function (v, i) { var sp = X.g(st.sprite({ id: 'in' + (i + 1), html: cup(v), w: 10.4, h: 11, x: 8.4 + i * 12.4, y: 68.6, z: 14, drag: true, kind: 'cup', value: v, label: 'A cup with ' + v + (v === 1 ? ' bean' : ' beans') })); cups.push(sp); sp.el.addEventListener('pointerdown', function () { if (live() && mouth === 'shut') { mouth = 'open'; X.draw(); } }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { X.sk.after(30, function () { if (mouth === 'open') { mouth = 'shut'; X.draw(); } }); }); }); });
    var feed = function (v) {
      var mine = ++run, n = f(v), many = Math.min(n, 12), i, slot; touched(); run = mine; if (d.fed.indexOf(v) < 0) d.fed.push(v); mouth = 'chew'; sound('chop'); fx.boom(st, 'dust', GX, 46, { n: 8, colors: ['#8c4be0', '#e2c6ff'] }); if (awake() && !G.woke) { G.woke = true; X.say(X.askFor()); } X.draw(); st.changed(); slot = d.fed.slice().sort(function (a, b) { return a - b; }).indexOf(v);
      X.sk.after(520, function () { if (mine !== run && !X.demo) { if (shown.indexOf(v) < 0) shown.push(v); X.draw(); return; } mouth = 'yum'; sound('toot'); fx.boom(st, 'smoke', 53, 47, { n: 8, size: 0.7 }); for (i = 0; i < many; i++) (function (k) { X.sk.after(k * 55, function () { fx.fly(st, who(), [52, 48], [86, 39 + slot * 6.2], { size: 6, ms: 460, high: 9 }); if (k % 2 === 0) sound('pop'); }); })(i); });
      X.sk.after(1050 + many * 55, function () { if (shown.indexOf(v) < 0) shown.push(v); sound('ding'); if (mouth === 'yum') mouth = 'shut'; X.draw(); });
    };

    /* ---- a thing the child pulls along, step by step. A tap moves it one step, the arrow keys work too */
    var pull = function (id, w, h, o) {
      var sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot"></div>', w: w, h: h, x: 50, y: 100, z: 14, drag: true, kind: 'grip', label: o.label })), el = sp.el, on = false, slid = false, ok = function () { return live() && o.on(); };
      var go = function (n) { n = Math.max(o.min || 0, Math.min(o.cap, n)); if (n === o.get()) return; var up = n > o.get(); touched(); o.set(n); d.moved = true; sound(up ? 'pop' : 'tick'); X.draw(); st.changed(); };
      sp.lay = function () { if (o.on() && X.started()) sp.show(); else sp.hide(); if (el.classList.contains('sk-held')) return; var p = o.at(o.get()); sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); };
      el.addEventListener('pointerdown', function () { on = ok(); slid = false; }); el.addEventListener('pointermove', function () { if (on && ok() && el.classList.contains('sk-held')) { slid = true; go(o.of(sp.x, sp.y)); } });
      el.addEventListener('pointerup', function () { if (on && !slid && ok()) { st._pick(null); go(o.get() + 1); } on = false; sp.lay(); });
      el.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowUp: o.up ? 1 : -1, ArrowLeft: -1, ArrowDown: o.up ? -1 : 1 }[e.key]; if (k && ok()) { e.preventDefault(); go(o.get() + k); sp.lay(); } }); sp.go = go; return sp;
    };
    var extras = function () { return awake() && !r.rule && (d.k > 0 || d.e > 0 || !q.slip[0]); };   // the second handle waits until the first one was used
    if (!r.rule) {
      hands.raft = pull('raft', 34, 10, { label: 'Pull the raft down: one more row of pads', cap: Math.min(q.rows, Math.floor(99 / r.q)), on: awake, get: function () { return d.k; }, set: function (n) { d.k = n; d.n = r.q * d.k + d.e; }, at: function (n) { return raftAt(r, n); }, of: function (x, y) { return Math.round((y - PY - 1.6) / q.rh); } });
      hands.string = pull('string', 11, 10.4, { label: 'Pull out extra pads', cap: q.cap, on: extras, get: function () { return d.e; }, set: function (n) { d.e = n; d.n = r.q * d.k + d.e; }, at: function (n) { return stringAt(r, n); }, of: function (x) { return Math.round((x - 20.6) / q.step); } });
      K.touch(st, { x: 5, y: PY - 4, w: 90, h: 31, z: 9, on: function () { return live() && awake(); }, value: function () { return d.k; }, want: function (x, y) { return Math.max(0, Math.min(q.rows, Math.floor(99 / r.q), Math.round((y - PY - 0.6) / q.rh))); }, set: function (v) { hands.raft.go(v); } });
    } else {
      var hasP = function () { return awake() && (d.part === 'both' || d.part === 'P'); }, hasT = function () { return awake() && (d.part === 'T' || (d.part === 'both' && (d.m > 1 || d.b > 0 || r.trap[0] === 1))); };
      hands.pipes = pull('pipes', 24, 10, { label: 'Pull down: one more pipe', min: 1, cap: q.m, on: hasP, get: function () { return d.m; }, set: function (n) { d.m = n; }, at: function (n) { return pipeAt(r, n); }, of: function (x, y) { return 1 + Math.round((y - 4.4 - q.py) / q.sp); } });
      hands.tube = pull('tube', 16, 10, { label: 'Pull up: one more extra', up: true, cap: 9, on: hasT, get: function () { return d.b; }, set: function (n) { d.b = n; }, at: function (n) { return tubeAt(r, n); }, of: function (x, y) { return Math.round((q.ty - 3.4 - y) / q.ts); } });
      if (q.one) {
        st.zone({ id: 'bay', x: 30, y: 78, w: 40, h: 40, z: 5, look: 'ghost', layout: 'free', showLabel: false, label: 'The empty middle of your machine', accepts: function (sp) { return sp.kind === 'part' && live() && awake(); }, onDrop: function (sp) { touched(); d.part = sp.value; d.m = 1; d.b = 0; d.moved = true; sp.home(); sound('chop'); fx.boom(st, 'spark', 50, 98, { n: 16, colors: ['#ffd45c', '#ffffff'] }); X.draw(); st.changed(); } });
        ['P', 'T'].forEach(function (k, i) { parts[k] = X.g(st.sprite({ id: 'part' + k, html: partArt(k, who()), w: 20, h: 26, x: i ? 87.4 : 12.6, y: 101, z: 13, drag: true, kind: 'part', value: k, label: i ? 'A tube that adds some extra' : 'Pipes that split every bean' })); });
      }
    }
    function partArt(k, e) { return '<svg viewBox="-10 -13 20 26" style="width:100%;height:100%;overflow:visible">' + (k === 'P' ? pipes(1, -11, 3, 7, 8, 0.62, null) + sign(0, 10.4, '×') : tube(0, 5.6, 3, 5, 0.8, e) + sign(0, 10.4, '+')) + '</svg>'; }
    function sign(x, y, t, k) { if (k) return P.at(x, y, k, sign(0, 0, t)); return D.rect(x - 4.4, y - 3.4, 8.8, 6.8, RUST, 2) + D.rect(x - 4.4, y - 4, 8.8, 6.8, '#ffd45c', 2) + K.txt(x, y + 1.6, t, 6.4, INKY); }
    // pipes: one tube in at the left, m mouths out at the right
    function pipes(x, y, m, sp, w, t, e) { var i, s = D.line(x - w, y - 2.4, x - w, y + (m - 1) * sp, RUST, 4.6 * t) + D.line(x - w, y - 2.4, x - w, y + (m - 1) * sp, '#39b7d8', 3.4 * t); for (i = 0; i < m; i++) s += D.line(x - w, y + i * sp, x + w - 2, y + i * sp, RUST, 4.6 * t) + D.line(x - w, y + i * sp, x + w - 2, y + i * sp, i % 2 ? '#39b7d8' : '#4cc9e8', 3.4 * t) + D.rect(x + w - 3.4, y + i * sp - 2.7 * t, 2.6, 5.4 * t, '#ffcf5a', 0.7, 'stroke="' + RUST + '" stroke-width=".4"') + (e ? D.pic(e, x + w + 2, y + i * sp - 0.4, Math.min(7.4, sp * 1.35), i === m - 1 ? 'class="k-pop"' : '') : ''); return s; }
    // a glass tube with n in it, one on top of the other
    function tube(x, y, n, slots, k, e) { var i, sp = 3.1 * (k || 1), h = slots * sp + 2, s = D.rect(x - 4.6, y - h, 9.2, h, 'rgba(255,255,255,.35)', 3, 'stroke="#ffffff" stroke-width=".8"'); for (i = 0; i < n; i++) s += D.pic(e, x, y - 2 - i * sp, 5.2 * (k || 1), i === n - 1 ? 'class="k-pop"' : ''); return s + D.rect(x - 3.4, y - h + 1.6, 1, h - 4, '#ffffff', 0.5, 'opacity=".7"') + D.rect(x - 5.4, y - 0.8, 10.8, 2.4, '#ffcf5a', 1, 'stroke="' + RUST + '" stroke-width=".5"'); }

    /* ---- the board with the rows, sorted */
    var board = function () {
      var rows = d.fed.slice().sort(function (a, b) { return a - b; }), ask = !r.rule, three = r.rule && test, W = 41, x = 56.6, y = 29.4, lines = Math.max(rows.length + (ask && awake() ? 1 : 0), ask ? 5 : 4), h = 9.2 + lines * 6.2, c = three ? [x + 7, x + 20, x + 33.4] : [x + 11, x + 29], i, s = D.rect(x + 4, y + h, 2, GY - y - h + 6, RUST, 0.5) + D.rect(x + W - 6, y + h, 2, GY - y - h + 6, RUST, 0.5) + D.rect(x, y + 0.9, W, h, 'rgba(40,20,5,.3)', 2.4) + D.rect(x, y, W, h, RUST, 2.4) + D.rect(x + 1.1, y + 1.1, W - 2.2, h - 2.2, CREAM, 1.6);
      s += bean(c[0], y + 5, 1.25) + D.pic(three ? '🏭' : who(), c[1], y + 4.6, 5.6) + (three ? K.txt(c[2], y + 6.2, 'yours', 3.8, '#0b7f6d') : '') + D.line(x + 3, y + 8.4, x + W - 3, y + 8.4, '#d8bd94', 0.4); if (three) s = s.replace('🏭', who());
      rows.forEach(function (v, k) { var yy = y + 13.6 + k * 6.2, seen = shown.indexOf(v) >= 0 || X.won(), mineV = three && k <= test.at ? d.m * v + d.b : null, bad = mineV != null && mineV !== f(v); if (bad) s += D.rect(x + 2, yy - 4.6, W - 4, 5.9, '#ffd3c9', 1.4); s += K.txt(c[0], yy, v, 5, INKY) + D.path('M' + (c[0] + 5) + ' ' + (yy - 1.7) + 'h' + (c[1] - c[0] - 11) + 'm-1.300 -1l1.300 1 -1.300 1', 'none', 'stroke="#c9a27c" stroke-width=".6"') + (seen ? K.txt(c[1], yy, f(v), 5, '#c2410c') : K.txt(c[1], yy, '…', 5, '#b9a489')); if (mineV != null) s += '<g>' + K.txt(c[2] - 1.9, yy, mineV, 5, bad ? '#d02c1c' : '#0b7f6d') + (bad ? '' : D.path('M' + (c[2] + 2.5) + ' ' + (yy - 1.8) + 'l1 1.100 1.700 -2.300', 'none', 'stroke="#0b9f7d" stroke-width=".9"')) + '</g>';
        if ((X.teach >= 1 || X.help) && !three && k && v - rows[k - 1] === 1 && seen && shown.indexOf(rows[k - 1]) >= 0) s += D.path('M' + (c[1] + 4.4) + ' ' + (yy - 7.6) + 'q3 2.900 0 5.800', 'none', 'stroke="#0b9f7d" stroke-width=".7"') + K.txt(c[1] + 6.2, yy - 3.3, '+' + (f(v) - f(rows[k - 1])), 3.6, '#0b7f6d', 'start'); });
      if (ask && awake()) { var y2 = y + 13.6 + rows.length * 6.2; s += D.rect(x + 2, y2 - 4.7, W - 4, 6, '#ffe694', 1.5) + K.txt(c[0], y2, r.q, 5, INKY) + D.path('M' + (c[0] + 5) + ' ' + (y2 - 1.7) + 'h7m-1.300 -1l1.300 1 -1.300 1', 'none', 'stroke="#8a6a3c" stroke-width=".7"') + K.txt(c[1], y2, X.won() ? r.ans : d.n || '?', 5.2, '#c2410c'); }
      if (!rows.length) s += D.pic(who(), x + W / 2, y + h / 2 + 4, 11, 'opacity=".22"'); for (i = 0; i < M.crew; i++) s += D.pic(who(), x + 5 + i * 7.6, y - 2, 5.6, X.won() ? 'class="k-bob"' : ''); return s;
    };
    var shelf = function () { return D.rect(2, 74, 51, 2.6, '#c98a52', 0.8) + D.rect(2, 74, 51, 0.8, '#e8b680', 0.4) + D.rect(5, 76.4, 2.4, 4, RUST, 0.4) + D.rect(47, 76.4, 2.4, 4, RUST, 0.4); };

    /* ---- the pond */
    var spotAt = function (i) { var n = r.q * d.k; if (i < n) { var c = i % r.q, k = Math.floor(i / r.q); return [q.x0 + (c + 0.5) * q.cw, PY + (k + 0.5) * q.rh + 0.6]; } return [20.6 + (i - n + 0.2) * q.step + 0.6, EY + 0.6]; };
    var wetAt = function (i) { return [18 + (i % 7) * 10.6, Math.min(110, PY + d.k * q.rh + 6) + (i % 2) * 2]; };
    var water = function () {
      var s = P.water(-2, 79, 104, H - 78, dusk ? '#3b7fa8' : '#46b6c9') + D.path('M0 80.400q12 -3 26 -1.400t30 -.4 44 .8V76H0z', dusk ? '#4f8f6a' : '#86c758'), i, j, won = X.won(), on = awake(), w = Math.min(q.cw * 0.94, q.rh * 2.3), n = r.q * d.k;
      if (!on) { [[14, 98, 11], [31, 110, 9], [72, 100, 12], [88, 114, 9], [54, 116, 7]].forEach(function (a) { s += pad(a[0], a[1], a[2]); }); return s + D.pic('🌸', 72, 96.6, 6); }
      s += D.oval(50, PY - 1, r.q * q.cw / 2 + 3, 1.4, 'rgba(10,60,60,.3)') + D.rect(q.x0 - 2.6, PY - 4.4, r.q * q.cw + 5.2, 3.8, '#a5673a', 1.9) + D.rect(q.x0 - 1.6, PY - 4, r.q * q.cw + 3.2, 0.9, '#cf9463', 0.4) + D.circ(q.x0 - 1.4, PY - 2.5, 1.3, '#e2b98c');
      if (landed < 0 && !won) for (i = 0; i < r.q; i++) s += bean(q.x0 + (i + 0.5) * q.cw, PY - 5.7, Math.min(1.5, q.cw / 5));
      for (j = 0; j < d.k; j++) for (i = 0; i < r.q; i++) s += pad(q.x0 + (i + 0.5) * q.cw, PY + (j + 0.5) * q.rh + 1.2, w, j === d.k - 1 && !won && landed < 0 ? 'class="k-pop"' : '');
      var a = raftAt(r, d.k); if (!won && landed < 0) s += D.rect(q.x0 - 1, a[1] - 0.8, r.q * q.cw + 2, 1.9, '#7a4a2a', 0.9) + D.rect(q.x0 - 1, a[1] - 1, r.q * q.cw + 2, 0.7, '#c98a52', 0.35) + knob(a[0], a[1], 'v', !d.k);
      // the extras on their string
      if (extras()) { s += D.rect(3, EY - 4.4, 13.4, 7.6, RUST, 1.6) + D.rect(3, EY - 5, 13.4, 7.6, '#d29a5c', 1.6) + K.txt(9.7, EY, 'extra', 4, '#4a2408') + D.line(16.4, EY, 22 + d.e * q.step, EY, '#fff6e2', 0.6); for (i = 0; i < d.e; i++) s += pad(20.6 + (i + 0.2) * q.step + 0.6, EY + 1.2, Math.min(8, q.step * 0.96), i === d.e - 1 && !won && landed < 0 ? 'class="k-pop"' : ''); var b = stringAt(r, d.e); if (!won && landed < 0) s += knob(b[0] + (d.e ? 0.6 : 0), b[1], 'h', !!d.k && !d.e && X.teach >= 1 && !!r.b); }
      var sit = won ? r.ans : Math.max(0, landed); for (i = 0; i < Math.min(sit, d.n); i++) { var p = spotAt(i); s += D.pic(who(), p[0], p[1] - 1.4, Math.min(6.6, w * 0.86, 8), won ? 'class="k-bob" style="animation-delay:' + (i % 6) * 0.12 + 's"' : ''); }
      if (landed >= r.ans && !won) for (i = r.ans; i < d.n; i++) { var p2 = spotAt(i); s += K.txt(p2[0], p2[1] + 1.4, '?', Math.min(5, w * 0.6), '#ffffff'); } for (i = 0; i < Math.min(wet, 7); i++) s += '<g class="k-bob" style="animation-delay:' + i * 0.2 + 's">' + D.pic(who(), wetAt(i)[0], wetAt(i)[1], 7.4) + D.path('M' + (wetAt(i)[0] - 5) + ' ' + (wetAt(i)[1] + 1.6) + 'q2.500 -1.500 5 0t5 0v3.400h-10z', dusk ? '#3b7fa8' : '#3ba9bf') + D.path('M' + (wetAt(i)[0] - 5) + ' ' + (wetAt(i)[1] + 1.6) + 'q2.500 -1.500 5 0t5 0', 'none', 'stroke="#ffffff" stroke-width=".5"') + '</g>'; return s;
    };

    /* ---- the machine the child builds */
    var mine = function () {
      var on = awake(), bx = q.one ? 29 : 12, bw = q.one ? 42 : 76, g = P.grad(['#7fe0c9', MINT, '#1c8671']), s = g.def, i, e = who(), won = X.won();
      (q.one ? [59, 69] : [69, 80]).forEach(function (ex, k) { s += D.rect(ex - 1.2, 72, 2.4, 6, '#1c8671') + D.circ(ex, 71.4, 4.6, '#fff3da', 'stroke="#12584a" stroke-width="1"') + (won ? D.path('M' + (ex - 2.5) + ' 72.400q2.500 -3.600 5 0', 'none', 'stroke="' + INKY + '" stroke-width="1.200"') : !on ? D.path('M' + (ex - 4.3) + ' 71.600a4.400 4.400 0 0 1 8.600 0z', '#1c8671') + D.line(ex - 4, 71.7, ex + 4, 71.7, '#12584a', 0.7) : D.circ(ex - 1.3, 70.9, 2.1, INKY) + D.circ(ex - 1.9, 70.2, 0.7, '#ffffff')); });
      s += D.oval(50, 123.6, bw / 2 + 4, 1.8, 'rgba(20,40,10,.35)') + D.rect(bx + 4, 119, 7, 4.8, '#5b4a63', 1.4) + D.rect(bx + bw - 11, 119, 7, 4.8, '#5b4a63', 1.4);
      s += D.rect(bx, 76, bw, 45.4, g.url, 6, 'stroke="#12584a" stroke-width=".9"') + D.rect(bx + 3, 79, bw - 6, 34.4, on ? '#fdf3dc' : '#1b5f52', 3.4, 'stroke="#12584a" stroke-width=".6"');
      if (!on) { for (i = 0; i < 5; i++) s += D.rect(bx + 3.6, 79.7 + i * 6.7, bw - 7.2, 5.9, i % 2 ? '#2aa287' : '#36b99b', 1); return s + D.path('M46 97v-3.600q0 -4 4 -4t4 4v3.600', 'none', 'stroke="#ffcf5a" stroke-width="1.700"') + D.rect(44, 96, 12, 9, '#ffcf5a', 1.8, 'stroke="' + RUST + '" stroke-width=".7"') + D.circ(50, 99.6, 1.3, RUST) + D.rect(49.4, 99.8, 1.2, 3, RUST, 0.4); }
      if (q.one && !d.part) s += D.rect(35, 82, 30, 28, 'none', 4, 'stroke="#c9a27c" stroke-width=".9" stroke-dasharray="2.400 1.800" class="k-glow"') + K.txt(50, 100, '?', 11, '#d8bd94');
      if (d.part === 'both' || d.part === 'P') { var pw = q.one ? 11 : 14; s += bean(q.px - pw, q.py - 4.4, 1.15) + pipes(q.px, q.py, d.m, q.sp, pw, Math.min(1, q.sp / 5), e); var a = pipeAt(r, d.m); if (!won) s += knob(a[0], a[1], 'v', d.m === 1); }
      if (d.part === 'T' || hasT()) { s += tube(q.tx, q.ty, d.b, 9, 1, e); if (!won) { var b = tubeAt(r, d.b); s += knob(b[0], b[1], 'v', !d.b); } }
      var t = r.rule && (d.m > 1 || d.b) ? 'in ' + (d.m > 1 ? '× ' + d.m : '') + (d.b ? (d.m > 1 ? ' + ' : '+ ') + d.b : '') + ' = out' : 'in ? = out'; if (d.part === 'both') s += sign(17.6, 84.6, '×', 0.8) + (hasT() ? sign(62, 109, '+', 0.8) : ''); s += D.rect(50 - 19, 114.8, 38, 7.4, RUST, 2) + D.rect(50 - 19, 114.2, 38, 7.4, '#2b2036', 2, 'stroke="#ffcf5a" stroke-width=".7"') + K.txt(50, 119.7, t, 4.8, '#ffe45c'); return s;
    };
    var paint = function () {
      if (!X.started()) { V.set(P.water(-2, 100, 104, 30, dusk ? '#3b7fa8' : '#46b6c9') + gulp(47, 102, 1.42, { eyes: ['sleep', 'one', 'dizzy', 'look'][taps], mouth: taps > 1 ? 'open' : 'shut', more: taps ? 'class="k-shake" data-n="' + taps + '"' : 'class="k-bob"' }) + (taps ? '' : K.txt(82, 46, 'z', 7, '#ffffff', 'middle', ' class="k-glow"') + K.txt(76, 53, 'z', 5, '#ffffff', 'middle', ' class="k-glow"'))); return; }
      var won = X.won(), s = '', i, e = won ? 'happy' : joke ? 'dizzy' : 'look'; s += (r.rule ? '' : water()) + board() + gulp(GX, GY, 0.96, { eyes: e, mouth: won ? 'yum' : mouth, lamp: won, see: mouth === 'open' ? [0, 1.6] : awake() ? [1.3, 1] : [0, 1.7], text: won ? law(r.m, r.b) : '', more: won ? 'class="k-bob"' : '' }) + shelf();
      if (r.rule) s += mine(); for (i = 0; i < Math.min(5, joke); i++) s += D.pic(who(), GX - 12 + i * 6, 27 + (i % 2), 7, 'class="k-bob" style="animation-delay:' + i * 0.13 + 's"'); V.set(s);
    };

    return {
      draw: function () {
        G.woke = awake(); cups.forEach(function (sp, i) { var got = d.fed.indexOf(sp.value) >= 0; if (X.started() && i > 1) { if (X.teach >= 2 && !awake()) sp.hide(); else sp.show(); } if (sp.done !== got) { sp.done = got; sp.set({ html: cup(sp.value, got), w: 10.4, h: 11 }); } }); Object.keys(hands).forEach(function (k) { hands[k].lay(); });
        if (parts.P) ['P', 'T'].forEach(function (k) { if (X.started() && awake() && d.part !== k && !X.won()) parts[k].show(); else parts[k].hide(); if (parts[k].who !== who()) { parts[k].who = who(); parts[k].set({ html: partArt(k, who()), w: 20, h: 26 }); } }); paint();
      },
      point: function () {
        if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (!awake()) { var c = cups.filter(function (sp) { return d.fed.indexOf(sp.value) < 0; })[0]; return c ? [c.homeX + 1, 72] : null; }
        var a; if (!r.rule) { if (d.k !== r.m) { a = raftAt(r, d.k); return [a[0] + 1, a[1] + 2]; } if (d.e !== r.b) { a = stringAt(r, d.e); return [a[0] + 1, a[1] + 1]; } return null; }
        if (q.one && d.part !== (r.m > 1 ? 'P' : 'T')) return r.m > 1 ? [13, 106] : [88, 106]; if (d.m !== r.m && r.m > 1) { a = pipeAt(r, d.m); return [a[0] + 1, a[1] + 2]; } if (d.b !== r.b) { a = tubeAt(r, d.b); return [a[0] + 1, a[1] + 2]; } return null;
      },
      miss: function () { if (r.rule) testRun(function (at) { var v = test.rows[at], a = d.m * v + d.b, b = f(v); joke = Math.max(1, a - b); sound('no'); fx.boom(st, 'smoke', 50, 74, { n: 12 }); fx.shake(st, 0.7); X.say(X.solo ? 'Yours does not match every row.' : 'For ' + v + ', yours makes ' + a + '. Gulp made ' + b + '!'); X.draw(); X.later(6000, function () { quiet(); X.say(X.askFor()); }); }); else hop(function (n) { var left = r.ans - n; if (left > 0) X.say(r.ans + ' came out. ' + left + ' got wet!'); else { X.say('Only ' + r.ans + ' came out. ' + -left + (left < -1 ? ' pads stay' : ' pad stays') + ' empty.'); joke = 1; } X.draw(); X.later(6000, function () { quiet(); X.say(X.askFor()); }); }); },
      win: function () {
        var end = X.index === X.total - 1, party = function () { M.crew = Math.min(5, M.crew + 1); sound('toot'); fx.boom(st, 'confetti', GX, 34, { n: 34 }); X.say(end ? 'Burp! Gulp loves you. Party at the pond!' : r.rule ? ['Twins! Your machine is a second Gulp.', 'Same beans, same crowd. Cracked!', 'Gulp wants to hold hands.', 'Even the bolts are jealous.'][X.index % 4] : ['Everybody has a pad. Nobody got wet!', 'Burp! That was tasty.', 'What a crowd! All dry.', 'Not one splash. Perfect!'][X.index % 4]); if (end) fx.finale(X); X.draw(); };
        if (r.rule) testRun(null, function () { party(); var i; for (i = 0; i < 9; i++) (function (k) { X.sk.after(k * 110, function () { fx.fly(st, who(), [78, 118], [104, 100 - k * 4], { size: 8, ms: 700, high: 22, spin: k % 2 ? 360 : 0 }); }); })(i); }); else { d.k = d.k; hop(party); }
      }
    };
    // both machines eat the same cups, one row after the other. bad(at) runs at the first row that is different, good() when all are the same
    function testRun(bad, good) {
      var my = ++run, rows, at = 0; r.feeds.slice(0, 4).forEach(function (v) { if (d.fed.indexOf(v) < 0) { d.fed.push(v); shown.push(v); } }); d.fed.forEach(function (v) { if (shown.indexOf(v) < 0) shown.push(v); }); rows = d.fed.slice().sort(function (a, b) { return a - b; }); test = { rows: rows, at: -1 }; X.say('Same cups for both. Ready?'); mouth = 'chew'; X.draw();
      (function next() { X.sk.after(good ? 380 : 700, function () { if (my !== run) return; if (at >= rows.length) { mouth = 'shut'; if (good) good(); return; } test.at = at; var ok = d.m * rows[at] + d.b === f(rows[at]); X.draw(); if (!ok) { mouth = 'shut'; if (bad) bad(at); return; } sound('ding'); at += 1; next(); }); })();
    }
    // Gulp eats the new beans, and everybody who comes out looks for a pad
    function hop(then) {
      var my = ++run, i, n = Math.min(r.ans, d.n), gap = Math.max(26, Math.min(110, 1500 / r.ans)); landed = 0; wet = 0; mouth = 'open'; for (i = 0; i < Math.min(r.q, 8); i++) fx.fly(st, '', [q.x0 + (i + 0.5) * q.cw, PY - 5], [GX, 46], { html: '<svg viewBox="-3 -3 6 6">' + bean(0, 0, 1) + '</svg>', size: 6, ms: 420 + i * 30, high: 10 }); X.say('Gulp! ' + r.q + (r.q > 1 ? ' beans' : ' bean') + ' go down...'); X.draw();
      X.sk.after(620, function () { if (my !== run) return; mouth = 'chew'; sound('chop'); X.draw(); }); X.sk.after(1150, function () { if (my !== run) return; mouth = 'yum'; fx.boom(st, 'smoke', 53, 47, { n: 10 }); X.draw(); });
      for (i = 0; i < r.ans; i++) (function (k) { X.sk.after(1150 + k * gap, function () { if (my !== run) return; var dry = k < n, p = dry ? spotAt(k) : wetAt((k - n) % 7); fx.fly(st, who(), [53, 48], [p[0], p[1] - 1], { size: 7, ms: 420, high: 16, then: function () { if (my !== run) return; if (dry) { landed = Math.max(landed, k + 1); if (k % 3 === 0) sound('pop'); } else { landed = Math.max(landed, k + 1); wet = k + 1 - n; sound('air'); fx.boom(st, 'splash', p[0], p[1], { n: 14 }); } X.draw(); } }); }); })(i);
      X.sk.after(1150 + r.ans * gap + 620, function () { if (my !== run) return; landed = r.ans; mouth = 'shut'; then(d.n); });
    }
  };
})();
