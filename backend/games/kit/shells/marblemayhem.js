/* Sidekick game shell: marblemayhem. Marble Mayhem, a marble run on a garage wall that does algebra (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The child hangs gates on the rails and lets go. A marble carries a number, every gate it rolls under changes that number,
   and at the end it can only drop into the hole of its own number. Wrong track: the marble comes out as something else, and Biscuit the cat bats it off the wall.
     run: "home"    Several marbles, one track. Every marble must land in its own hole, so the track IS the equation.
                    { x: "h", y: "p", from: [1, 2, 3], m: 9, b: 0, gates: ["×9", "+8", "+9", "×3"], slots: 1, trap: ["+8"] }
                    from: the marbles, m and b: the rule y = mx + b. trap: gates that bring the first marble home and lose the others
                    old: ["+2", "×3"], order: ["×", "+"]    the same holes as an older track, 3(x + 2), but this time multiply first: 3x + 6. order: what each place takes
     run: "back"    The marble already rolled through the machine and came out as `out`. Hang the undo gates on the way back and it rolls home to x.
                    Then it rolls through the machine again, as proof. { machine: ["×3", "+5"], out: 20, gates: ["−5", "÷3", "+5"], fix: ["−5", "÷3"], trap: ["÷3", "−5"], eq: "3x + 5 = 20" }
   Gates: "+5" "−5" "×3" "÷3" (real minus, times and divide signs).
   Round keys: the ones above, max (end of the number line, default 5 past the biggest hole), tick; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), teams (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice;
  var GLASS = [['#ffd1c4', '#ff5a3c', '#9c1f0c'], ['#c9f7ee', '#1fc7b0', '#0b6b5f'], ['#ffe9b0', '#ffb21f', '#a35f00'], ['#e2d6ff', '#8f6bff', '#43259c']], OPC = { '+': '#1fc7b0', '−': '#4d9dff', '×': '#ff8a1f', '÷': '#ff5fa2' }, WOOD = '#ffd166', INK = '#14181f';

  var T = K.look('marblemayhem', { sound: 'wood|-3', fx: 'whoosh', host: '🔧', sleek: { bg: ['#0f1f57', '#2446a8'], acc: '#ff8a1f', acc2: '#1fc7b0', pattern: 'none', crew: { style: 'braids', gear: 'visor', skin: '#8d5a3b', top: '#ff8a1f' } }, art: function (p) {
    // a garage at night: a peg board full of tools, one work lamp, a string of warm light over the bench
    var s = '', y = p.top, H = p.T, i, j, w = P.grad(['#0f1f57', '#17307c']), b = P.grad(['#2f5bd0', '#2449b0', '#1c3a92']), t = P.grad(['#c07f45', '#8d5729']);
    s += w.def + b.def + t.def + '<rect width="100" height="' + H + '" fill="' + w.url + '"/>' + D.rect(1.6, y - 14.4, 96.8, 113, b.url, 2.4, 'stroke="#6c93f2" stroke-width=".6"'); for (j = 0; j < 28; j++) for (i = 0; i < 24; i++) s += D.circ(4 + i * 4, y - 12 + j * 4, 0.46, '#173080');
    s += P.glow(50, y + 40, 62, '#7fb0ff', 0.34) + P.glow(50, y + 2, 34, '#ffd79a', 0.3);
    [['🔧', 9, 10], ['✂️', 21, 8.4], ['📏', 33, 10], ['🪛', 45, 9], ['🔨', 57, 9.4], ['🧲', 69, 8.4]].forEach(function (q) { s += D.circ(q[1], y - 10.6, 0.7, '#8d97a8') + p.pic(q[0], q[1], y - 5.4, q[2]); });
    s += D.rect(0, y + 98.4, 100, H, t.url) + D.rect(0, y + 98.4, 100, 1.2, '#e0a868'); for (i = 0; i < 4; i++) s += D.path('M0 ' + (y + 104 + i * 6) + 'q26 ' + (i % 2 ? 1.6 : -1.6) + ' 52 0t48 0', 'none', 'stroke="#6f421c" stroke-width=".4" opacity=".5"');
    return s;
  } });

  var tx = function (x, y, t, s, c, a) { return K.txt(x, y, t, s, c || T.ink, a); };
  // what a gate does to a number, and how to say a number on a small ball
  function gate(t) { var m = /^([+−×÷])(\d+)$/.exec(t); if (!m) return null; var n = +m[2]; return { op: m[1], n: n, t: t, f: function (v) { return m[1] === '+' ? v + n : m[1] === '−' ? v - n : m[1] === '×' ? v * n : v / n; } }; }
  var fits = function (kind, t) { return kind === '×' ? /[×÷]/.test(t) : /[+−]/.test(t); };
  var pass = function (v, list) { return list.reduce(function (a, t) { return t ? gate(t).f(a) : a; }, v); }, shown = function (v) { var r = Math.round(v * 10) / 10; return String(r).replace('-', '−'); }, whole = function (v) { return Math.abs(v - Math.round(v)) < 1e-6; };
  // the track, written as an equation: 9h, then 9h + 2, or 2(x + 3)
  function write(x, list) { var s = x, sum = false; list.forEach(function (t) { if (!t) return; var g = gate(t); if (g.op === '+' || g.op === '−') { s += ' ' + g.op + ' ' + g.n; sum = true; } else if (g.op === '×') { s = sum ? g.n + '(' + s + ')' : /^\d/.test(s) ? g.n + ' × ' + s : g.n + s; sum = false; } else { s = sum ? '(' + s + ') ÷ ' + g.n : s + ' ÷ ' + g.n; sum = false; } }); return s; }
  function defs() { return '<defs>' + GLASS.map(function (g, i) { return '<radialGradient id="mbl' + i + '" cx=".34" cy=".28" r=".9"><stop offset="0" stop-color="' + g[0] + '"/><stop offset=".42" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></radialGradient>'; }).join('') + '</defs>'; }
  function marble(x, y, r, i, t, spin) { t = t == null ? '' : String(t); return D.oval(x, y + r * 1.02, r * 0.8, r * 0.2, 'rgba(0,0,0,.3)') + D.circ(x, y, r, 'url(#mbl' + i % 4 + ')') + '<path d="M' + nice(-r * 0.7) + ' ' + nice(r * 0.1) + 'q' + nice(r * 0.7) + ' ' + nice(-r * 0.8) + ' ' + nice(r * 1.4) + ' 0" transform="translate(' + nice(x) + ' ' + nice(y) + ') rotate(' + Math.round(spin || 0) + ')" fill="none" stroke="#ffffff" stroke-width="' + nice(r * 0.22) + '" opacity=".4"/>' + D.oval(x - r * 0.34, y - r * 0.46, r * 0.26, r * 0.17, '#ffffff', 'opacity=".85"') + (t ? '<g style="paint-order:stroke" stroke="rgba(20,24,31,.75)" stroke-width="' + nice(r * 0.3) + '" stroke-linejoin="round">' + tx(x, y + r * 0.42, t, Math.min(r * 1.24, r * 2.7 / t.length), '#ffffff') + '</g>' : ''); }
  // a gate on the rail: two posts and a sign. The number under it is what the marble is when it comes out
  function sign(t, w, h) { var g = gate(t), c = OPC[g.op]; return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;display:block;overflow:visible">' + D.rect(0.4, 1.3, w - 0.8, h - 1.4, P.dark(c, 0.45), 2.2) + D.rect(0.4, 0.4, w - 0.8, h - 1.4, c, 2.2, 'stroke="#ffffff" stroke-width=".6"') + D.rect(1.6, 1.2, w - 3.2, 1.3, '#ffffff', 0.6, 'opacity=".35"') + D.circ(2.4, h / 2 - 0.2, 0.5, INK) + D.circ(w - 2.4, h / 2 - 0.2, 0.5, INK) + tx(w / 2, h * 0.68, g.op + ' ' + g.n, g.n > 9 ? 5.2 : 6, INK) + '</svg>'; }
  var rail = function (x1, y1, x2, y2) { var s = D.line(x1, y1 + 2.6, x2, y2 + 2.6, 'rgba(8,16,50,.4)', 3) + D.line(x1, y1 + 0.5, x2, y2 + 0.5, '#d9791c', 3.2) + D.line(x1, y1 - 0.3, x2, y2 - 0.3, WOOD, 2) + D.line(x1, y1 - 1, x2, y2 - 1, '#fff1c2', 0.5), i, n = 6; for (i = 0; i <= n; i++) s += D.circ(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n + 1.1, 0.5, '#8a4208'); return s; };

  S.shell.add('marblemayhem', function (spec) {
    // an equation never breaks over two lines: its blanks are no-break blanks
    (spec.rounds || []).forEach(function (o) { (o.alt || [o]).forEach(function (q) { if (q.ask) q.ask = q.ask.replace(/ ([+−×÷=]) /g, '\u00a0$1\u00a0'); }); });
    return K.build('marblemayhem', spec, {
      picks: ['🪐', '🔥', '🌵', '🧊', '🍉', '⚡'], pickKey: 'teams', pickLabel: 'Pick this team', lines: ['Pick your marble team.', 'Polish the marble. 3 taps.'], intro: 'Pick your marble team. Then polish the marble!', host: '🔧', hostLabel: 'The commentator', emoji: '🔧', done: 'The whole garage is cheering.', last: 'Final run. No help this time.', askSize: 4, cheerAt: [50, 47],
      read: function (o, name) {
        var bad = function (t) { return !t || !gate(t); }, back = o.run === 'back', n, w, r; if (!/^(home|back)$/.test(o.run) || !Array.isArray(o.gates) || o.gates.some(bad) || o.gates.length > 5 || !Array.isArray(o.trap)) fail('marblemayhem', name + ' needs run (home or back), gates (up to 5, such as "×9") and trap');
        if (back) {
          if (!Array.isArray(o.machine) || o.machine.length !== 2 || o.machine.some(bad) || !Array.isArray(o.fix) || o.fix.length !== 2) fail('marblemayhem', name + ' (back) needs machine and fix, two gates each'); var x = pass(o.out, o.fix); if (Math.abs(pass(x, o.machine) - o.out) > 1e-6 || !whole(x)) fail('marblemayhem', name + ': fix does not bring ' + o.out + ' home'); if (Math.abs(pass(o.out, o.trap) - x) < 1e-6) fail('marblemayhem', name + ': trap also works');
          r = { run: 'back', from: [o.out], want: [x], machine: o.machine, x: x, out: o.out, fix: o.fix, slots: 2, vx: 'x', eq: o.eq || '' };
        } else {
          n = o.slots || 2; if (!Array.isArray(o.from) || o.from.length < 2 || o.from.length > 4 || !(o.m > 0)) fail('marblemayhem', name + ' (home) needs from (2 to 4 marbles), m and b'); w = o.from.map(function (v) { return o.m * v + (o.b || 0); }); var all = [], g = o.gates, may = function (l) { return !o.order || l.every(function (t, i) { return t && fits(o.order[i], t); }); }; g.forEach(function (a, i) { all.push(n > 1 ? [a, ''] : [a]); if (n > 1) g.forEach(function (c, j) { if (i !== j) all.push([a, c]); }); }); all = all.filter(may); if (o.old && (o.old.some(bad) || o.from.some(function (v, i) { return pass(v, o.old) !== w[i]; }))) fail('marblemayhem', name + ': old and mx + b do not agree');
          var ok = function (l) { return o.from.every(function (v, i) { return Math.abs(pass(v, l) - w[i]) < 1e-6; }); }, fix = o.fix || all.filter(ok)[0]; if (!fix || !ok(fix)) fail('marblemayhem', name + ': no track with these gates brings every marble home'); if (ok(o.trap)) fail('marblemayhem', name + ': trap brings them all home');
          r = { run: 'home', from: o.from, want: w, m: o.m, b: o.b || 0, fix: fix, slots: n, vx: o.x || 'x', vy: o.y || 'y', old: o.old || null, order: o.order || null };
        }
        r.gates = o.gates; r.trap = o.trap.concat(['', '']).slice(0, r.slots); r.fix = r.fix.concat(['', '']).slice(0, r.slots); var top = Math.max.apply(null, back ? [o.out] : r.want); r.max = o.max || Math.ceil((top + 3) / 5) * 5; r.tick = o.tick || (r.max > 30 ? 10 : 5); return r;
      },
      data: function (G) { return { s: G.r.slots > 1 ? ['', ''] : [''] }; },
      say: function (G) { return G.r.run === 'back' ? 'Hang the undo gates on the way back. Then let the marble roll home.' : G.r.old ? 'Build a new track that lands in the same holes as the old one.' : 'Hang gates over the rails. Every marble rolls under the same gates.'; },
      ask: function (G) { return G.r.run === 'back' ? G.r.eq + '. Roll it back to find x.' : 'Build one track that brings every marble home.'; },
      action: 'Let go',
      win: function (G) { var r = G.r; return r.run === 'back' ? 'x = ' + r.x + '. It rolled through again and came out as ' + r.out + '.' : r.old ? write(r.vx, r.old) + ' = ' + write(r.vx, r.fix) + '. Two tracks, the same holes every time.' : r.vy + ' = ' + write(r.vx, r.fix) + '. One rule brings every marble home.'; },
      why: function (G) { var r = G.r; return r.run === 'back' ? 'The last thing done is undone first, like shoes before socks.' : r.old ? (r.order[0] === '×' ? 'The ' + gate(r.fix[0]).n + ' multiplies everything in the bracket, not only the ' + r.vx + '.' : 'The ' + gate(r.old[1]).n + ' has to be shared too: ' + gate(r.old[1]).n + ' ÷ ' + gate(r.old[0]).n + '.') : 'That works for one marble. The rule has to work for all of them.'; },
      how: function (G) { var r = G.r; return r.old ? ['The old track is written on the right. This one goes in another order.', { at: 1, say: 'Every marble still has to land in the same hole.' }] : r.run === 'back' ? ['The machine is on top. The marble came out of it as ' + r.out + '.', 'Hang undo gates on the way back. The marble meets the right one first.'] : ['Rolling under a gate changes the number on a marble.', { at: 1, say: 'Each marble has to end up as the number on its flag.' }]; },
      lesson: function (G) {
        var r = G.r, a, b, v; if (r.run === 'back') { a = gate(r.fix[0]); b = gate(r.fix[1]); v = a.f(r.out); return ['The machine did ' + r.machine[0] + ' first and ' + r.machine[1] + ' last.', 'Undo the last one first: ' + r.out + ' ' + a.op + ' ' + a.n + ' = ' + shown(v) + '.', 'Then undo the other one: ' + shown(v) + ' ' + b.op + ' ' + b.n + ' = ' + r.x + '. So x is ' + r.x + '.']; }
        if (r.old) { a = gate(r.old[0]); b = gate(r.old[1]); return r.order[0] === '×' ? [write(r.vx, r.old) + ' means ' + b.n + ' groups of ' + r.vx + ' ' + a.op + ' ' + a.n + '.', 'So the ' + r.vx + ' comes ' + b.n + ' times, and the ' + a.n + ' comes ' + b.n + ' times too.', { at: 1, say: b.n + ' × ' + a.n + ' = ' + a.n * b.n + '. After × ' + b.n + ' comes ' + a.op + ' ' + a.n * b.n + '.' }] : [write(r.vx, r.old) + ' is ' + a.n + ' equal groups.', 'Share the ' + b.n + ' too: ' + b.n + ' ÷ ' + a.n + ' = ' + b.n / a.n + ' in each group.', { at: 1, say: 'So first ' + b.op + ' ' + b.n / a.n + ', then × ' + a.n + '.' }]; }
        var L = ['When ' + r.vx + ' goes up by 1, ' + r.vy + ' goes up by ' + r.m + '. So we need × ' + r.m + '.']; if (r.b) L.push(r.from[r.from.length - 1] + ' × ' + r.m + ' is ' + r.from[r.from.length - 1] * r.m + '. It has to be ' + r.want[r.want.length - 1] + ', so then ' + (r.b > 0 ? '+ ' + r.b : '− ' + -r.b) + '.'); else L.push(r.from.map(function (q, i) { return q + ' becomes ' + r.want[i]; }).join(', ') + '.'); L.push({ at: r.slots, say: 'The track says ' + r.vy + ' = ' + (r.m === 1 ? '' : r.m) + r.vx + (r.b ? (r.b > 0 ? ' + ' : ' − ') + Math.abs(r.b) : '') + '.' }); if (r.b) L[1] = { at: 1, say: L[1] }; return L;
      },
      steps: function (G, slip) { var r = G.r, used = {}; return (slip ? r.trap : r.fix).map(function (t, i) { if (!t) return null; var j = r.gates.findIndex(function (g, k) { return g === t && !used[k]; }); used[j] = 1; return { drag: 'g' + j, to: 'slot' + i }; }).filter(Boolean); },
      check: function (r, d) { return r.from.every(function (v, i) { return Math.abs(pass(v, d.s) - r.want[i]) < 1e-6; }) && d.s.some(Boolean); },
      trap: function (r, d) { return d.s.join() === r.trap.join(); },
      ready: function (r, d) { return r.run === 'back' ? d.s.every(Boolean) : d.s.some(Boolean); },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, back = r.run === 'back', n = r.slots, V = K.view(X, 0, 26, 100, 72, 3, true), TOP = K.view(X, 20, -1, 54, 9.4, 3, true), MV = K.view(X, 0, 26, 100, 72, 20, true), taps = 0, spin = 0, run = null, cat = [93, 0], result = null, tiles = [], Z = [], nap = true;
        var hx = function (v) { return 9 + 78 * v / r.max; }, LY = 84, SX = back ? [66, 34] : [50, 50], SY = back ? [55.6, 55.6] : [34.6, 55];
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 56, x: 50, y: 62, label: 'The marble', hand: [60, 72], onTap: function (k) { taps = k; fx.boom(st, 'star', 44, 52, { n: 6 + k * 5, colors: ['#ffffff', '#ffe9b0', '#ff8a1f'] }); var a = spin; (function go(q) { spin = a + 360 * (1 - Math.pow(1 - q, 3)); X.draw(); if (q < 1 && !fx.calm) X.sk.after(30, function () { go(Math.min(1, q + 0.05)); }); })(fx.calm ? 1 : 0); } });
        // the slots over the rails, and the gates on the bench
        for (var i = 0; i < n; i++) Z.push(st.zone({ id: 'slot' + i, x: SX[i] - 10.5, y: SY[i] - 7, w: 21, h: 14, look: 'ghost', capacity: 1, swap: true, accepts: r.order ? (function (k) { return function (sp) { return fits(k, sp.value); }; })(r.order[i]) : null, onReject: r.order ? function () { sound('no'); X.say('That place takes another kind of gate.'); } : null, label: 'Place ' + (i + 1) + ' over the rail', showLabel: false }));
        if (X.step() < 2) Z.forEach(function (z) { z.el.style.visibility = 'hidden'; }); var gn = r.gates.length;
        r.gates.forEach(function (t, k) { tiles.push(X.g(st.sprite({ id: 'g' + k, html: sign(t, 17, 11), w: 17, h: 11, x: 50 + (k - (gn - 1) / 2) * 18.6, y: 109, z: 14, drag: true, value: t, label: 'Gate ' + t }))); });
        st.on('change', function () { var now = Z.map(function (z) { return z.sprites[0] ? z.sprites[0].value : ''; }); if (now.join() === d.s.join()) return; d.s = now; d.moved = now.some(Boolean); X.wave += 1; run = null; result = null; nap = true; sound('pop'); X.say(X.askFor()); X.draw(); });
        // where a marble rolls: a list of corners, and the gates it meets on the way
        var road = function (v) {
          var pts, gs, out; if (!back) { pts = [[8, 39.6], [92, 43], [95.4, 47], [95, 56], [91, 59.4], [9, 63], [4.6, 67], [5, 78], [8, LY - 2.6]]; gs = [[1, 50, d.s[0]]]; if (n > 1) gs.push([5, 50, d.s[1]]); out = pass(v, d.s); }
          else { pts = [[92, 60.2], [8, 63.4], [4.4, 59], [4.4, 44], [8, 40.4], [92, 43.4], [96, 48], [96, 77], [91.6, LY - 2.6]]; gs = [[1, 66, d.s[0]], [1, 34, d.s[1]], [5, 34, r.machine[0]], [5, 66, r.machine[1]]]; out = pass(pass(v, d.s), r.machine); }
          pts.push([Math.max(-8, Math.min(108, hx(out))), LY - 2.6]); var L = [0], j; for (j = 1; j < pts.length; j++) L.push(L[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1])); gs = gs.filter(function (g) { return g[2]; }).map(function (g) { var a = pts[g[0] - 1], b = pts[g[0]], k = (g[1] - a[0]) / (b[0] - a[0]); return { s: L[g[0] - 1] + (L[g[0]] - L[g[0] - 1]) * k, t: g[2], x: g[1], y: a[1] + (b[1] - a[1]) * k }; });
          return { v: v, pts: pts, L: L, gs: gs, out: out, home: L[4], len: L[L.length - 1] };
        };
        var at = function (R, s) { var j = 1; while (j < R.L.length - 1 && R.L[j] < s) j += 1; var k = Math.max(0, Math.min(1, (s - R.L[j - 1]) / Math.max(0.01, R.L[j] - R.L[j - 1]))), a = R.pts[j - 1], b = R.pts[j]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }, worth = function (R, s) { return R.gs.reduce(function (a, g) { return s >= g.s ? gate(g.t).f(a) : a; }, R.v); };
        // let go: every marble rolls, one after the other
        var roll = function (which, end) {
          var list = which.map(function (k) { var R = road(r.from[k]); R.i = k; R.hit = 0; R.good = back ? Math.abs(R.out - r.out) < 1e-6 : Math.abs(R.out - r.want[k]) < 1e-6; return R; }), w = X.wave, t0 = Date.now(), done = function () { run = list.map(function (R) { return { R: R, s: R.len, end: true }; }); result = list; if (end) end(list); X.draw(); }; result = null; nap = false;
          if (fx.calm) { done(); return; } (function go() { if (X.wave !== w) return; var t = (Date.now() - t0) / 1000, busy = false; run = list.map(function (R, j) { var q = Math.max(0, t - j * 0.5), s = Math.min(R.len, 62 * q + 34 * q * q); while (R.hit < R.gs.length && s >= R.gs[R.hit].s) { var g = R.gs[R.hit]; R.hit += 1; sound(/[+−]/.test(g.t) ? 'tick' : 'pop'); fx.boom(st, 'spark', g.x, g.y - 1, { n: 8, colors: [OPC[g.t.charAt(0)], '#ffffff'] }); } if (s < R.len) busy = true; else if (!R.end) { R.end = true; if (R.good) { sound('ding'); fx.boom(st, 'ring', hx(R.out), LY, { colors: ['#5ee0a0'] }); } else { sound('no'); fx.shake(st, 0.6); } } return { R: R, s: s, end: s >= R.len }; }); paintBalls(); if (busy) X.sk.after(28, go); else done(); })();
        };
        var paintBalls = function () {
          var s = '', on = X.started(), b; if (!on) { MV.set(''); return; }
          if (run) run.forEach(function (q) { var R = q.R, p = at(R, q.s), v = worth(R, q.s), o = Math.abs(R.out) > 1e6 ? 0 : 1; if (q.end) { if (R.good) p = [hx(R.out), LY + 0.6]; else if (!whole(R.out)) p = [hx(R.out), LY - 3.4]; } if (o) s += marble(p[0], p[1] - (q.end ? 0.6 : 1.2), q.end ? 3.6 : 4.3, R.i, shown(v), q.s * 14); });
          // the ones still waiting
          r.from.forEach(function (v, k) { if (run && run.some(function (q) { return q.R.i === k; })) return; b = back ? [91.4, 58.4] : [7 + (r.from.length - 1 - k) * 9, 37.8 + (r.from.length - 1 - k) * 0.35]; s += marble(b[0], b[1], 4.3, k, v, 20 * k); });
          MV.set(s);
        };
        return {
          begin: function () { Z.forEach(function (z) { z.el.style.visibility = ''; }); },
          draw: function () {
            var s = defs(), i, on = X.started(), won = X.won(), show = X.teach >= 2 || X.help || won, k = X.memo.home || 0; if (X.demo) k = 0;
            // a rack of marbles that made it, over the ask card
            var rk = D.rect(20.6, 6.4, 53, 1.5, WOOD, 0.7) + D.rect(20.6, 7.7, 53, 0.6, '#6f421c', 0.3), got = X.index * 3 + (won ? 3 : 0); for (i = 0; i < Math.min(15, got); i++) rk += marble(23.2 + i * 3.4, 4.7, 1.6, i, null, i * 40); TOP.set(on ? defs() + rk : '');
            if (!on) { V.set(s + P.glow(50, 60, 36, '#ff8a1f', 0.3) + rail(16, 80, 84, 80) + marble(50, 60, 18, 2, null, spin) + (X.step() ? D.pic(X.pick(), 50, 61, 15, 'opacity=".95"') : '') + tx(50, 92, X.step() ? ['Not very shiny yet', 'Shinier', 'I can see my face', ''][taps] : 'one dusty marble', 3.8, T.soft)); paintBalls(); return; }
            // the two rails and the bends between them
            if (back) {
              s += rail(3, 43.6, 97, 47.2) + rail(97, 63.8, 3, 67.2) + D.path('M1.600 66V45', 'none', 'stroke="#9db9ff" stroke-width="1.800" opacity=".7"') + D.path('M98.600 48v36', 'none', 'stroke="#9db9ff" stroke-width="1.800" opacity=".7"'); [[34, r.machine[0], 45], [66, r.machine[1], 46]].forEach(function (g) { s += D.rect(g[0] - 7.6, 31, 1.2, g[2] - 30.4, '#e8efff', 0.4) + D.rect(g[0] + 6.4, 31, 1.2, g[2] - 30.4, '#e8efff', 0.4) + '<svg x="' + (g[0] - 8.5) + '" y="28.600" width="17" height="11" viewBox="0 0 17 11">' + sign(g[1], 17, 11) + '</svg>'; });
              s += tx(86, 40.4, 'machine ▶', 3.4, '#dbe6ff') + D.rect(2.4, 28.6, 13, 9.6, '#0b1740', 2, 'stroke="#ffb21f" stroke-width=".6"') + tx(8.9, 35.4, won || run && run[0] && run[0].s >= run[0].R.home ? 'x = ' + shown(pass(r.out, d.s)) : 'x = ?', 3.7, '#ffd98a') + tx(13.6, 55.4, '◀ way back', 3.4, '#dbe6ff');
            } else s += rail(2, 43, 97, 46.8) + rail(98, 62.8, 3, 66.4) + D.path('M98 47.500q2.400 7 .4 14.500', 'none', 'stroke="#9db9ff" stroke-width="1.800" opacity=".7"') + D.path('M2 67q-1.600 8 1 15.500', 'none', 'stroke="#9db9ff" stroke-width="1.800" opacity=".7"') + tx(3.4, 31.6, r.vx + ' goes in', 3.5, '#ffe9a8', 'start');
            // empty places and hung gates
            for (i = 0; i < n; i++) { var ry = back ? (i ? 65.4 : 64.4) : i ? 64.4 : 44.8; s += D.rect(SX[i] - 7.6, SY[i] - 3, 1.2, ry - SY[i] + 2.4, '#e8efff', 0.4) + D.rect(SX[i] + 6.4, SY[i] - 3, 1.2, ry - SY[i] + 2.4, '#e8efff', 0.4); if (!d.s[i]) s += D.rect(SX[i] - 8.5, SY[i] - 5.5, 17, 11, 'rgba(255,255,255,.08)', 2.2, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.800 1.400"' + (d.s.indexOf('') === i ? ' class="k-glow"' : '')) + tx(SX[i], SY[i] + 1.5, back ? (i ? '2nd' : '1st') : r.order ? (r.order[i] === '×' ? '× first' : '+ first').replace('first', i ? 'next' : 'first') : 'gate', 3.8, '#ffffff'); }
            if (show && back && !run) { var v1 = d.s[0] ? pass(r.out, [d.s[0]]) : null, v2 = d.s[0] && d.s[1] ? pass(v1, [d.s[1]]) : null; if (v1 != null) s += tx(50, 61.6, shown(v1), 4.4, '#ffe9a8'); if (v2 != null) s += tx(18, 62.4, shown(v2), 4.4, '#ffe9a8'); }
            // the number line of holes. A flag stands at every hole that waits for a marble
            s += rail(4, LY + 2.4, 96, LY + 2.4); for (i = 0; i <= r.max; i += r.tick) s += D.line(hx(i), LY + 4, hx(i), LY + 5.4, '#ffffff', 0.4) + tx(hx(i), LY + 8.8, i, 3.3, T.soft); (back ? [r.out] : r.want).forEach(function (w, j) { var c = GLASS[j % 4][1], ok = result && result.some(function (R) { return R.good && (back || R.i === j); }); s += D.oval(hx(w), LY + 1.5, 3.2, 1.5, '#0b0e13', 'stroke="' + c + '" stroke-width=".7"') + D.line(hx(w), LY - 0.2, hx(w), LY - 8.4, '#dfe5ee', 0.5) + D.rect(hx(w) - 4.4, LY - 12.4, 8.8, 5.4, ok ? '#5ee0a0' : c, 1, 'stroke="#ffffff" stroke-width=".5"') + tx(hx(w), LY - 8.4, w, 4, INK); });
            if (!back) s += tx(96, LY - 13.6, r.vy + ' comes out', 3.5, '#ffe9a8', 'end');
            // Biscuit the cat is the referee. She sleeps until a marble comes to the wrong place
            var lost = result && result.filter(function (R) { return !R.good; })[0], cx = lost ? Math.max(9, Math.min(91, hx(Math.max(0, Math.min(r.max, lost.out))) + 6)) : 93.4; s += D.pic('🐈', cx, LY - (lost ? 3.6 : 2.4), lost ? 10 : 8.6) + (nap ? tx(97, LY - 8, 'z', 3, T.soft) + tx(98.4, LY - 11, 'z', 2.2, T.soft) : '');
            // the track, written down
            if (!back) { var e = r.vy + ' = ' + (d.s.some(Boolean) ? write(r.vx, d.s) : '...'); s += D.rect(5, 50.4, 33, 7.4, won ? '#0f9d63' : '#0b1740', 1.8, 'stroke="' + (won ? '#5ee0a0' : '#ff8a1f') + '" stroke-width=".6"') + tx(21.5, 55.7, e, Math.min(4.6, 30 / e.length / 0.56), '#ffffff'); }
            if (r.old) { var oe = r.vy + ' = ' + write(r.vx, r.old); s += D.rect(62, 50.4, 33, 7.4, 'rgba(255,255,255,.16)', 1.8, 'stroke="#ffffff" stroke-width=".5"') + tx(78.5, 55.7, oe, Math.min(4.6, 30 / oe.length / 0.56), '#ffffff') + tx(78.5, 61.4, 'old track', 3.2, '#dbe6ff') + tx(21.5, 61.4, 'new track', 3.2, '#dbe6ff'); }
            V.set(s); paintBalls();
          },
          point: function () { if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || run) return null; for (var i = 0; i < n; i++) if (r.fix[i] && d.s[i] !== r.fix[i]) { var j = r.gates.findIndex(function (g, k) { return g === r.fix[i] && !(tiles[k].zone && d.s[+tiles[k].zone.slice(4)] === r.fix[+tiles[k].zone.slice(4)]); }); return j >= 0 ? [tiles[j].x, tiles[j].y] : null; } return null; },
          miss: function () {
            roll(r.from.map(function (v, i) { return i; }), function (list) { var ok = list.filter(function (R) { return R.good; }), lost = list.filter(function (R) { return !R.good; }), R = lost[0]; X.say(back ? 'It went back in as ' + shown(pass(r.out, d.s)) + ' and came out as ' + shown(R.out) + ', not ' + r.out + '.' : ok.length ? 'Marble ' + r.from[ok[0].i] + ' is home, but marble ' + r.from[R.i] + ' came out as ' + shown(R.out) + '.' : 'Marble ' + r.from[R.i] + ' came out as ' + shown(R.out) + '. Its hole is ' + r.want[R.i] + '.'); if (!fx.calm) X.sk.after(500, function () { lost.forEach(function (q, j) { if (run !== null && !X.won()) fx.fly(st, '', [hx(Math.max(-2, Math.min(r.max + 2, q.out))), LY - 3], [104, 30 + j * 14], { html: '<svg viewBox="-4 -4 8 8" style="width:100%">' + D.circ(0, 0, 3.4, GLASS[q.i % 4][1]) + D.oval(-1.2, -1.5, 0.9, 0.6, '#ffffff') + '</svg>', size: 7, high: 20, ms: 700, spin: 500 }); }); if (run) { run = run.filter(function (q) { return q.R.good; }); r.from.length && paintBalls(); } }); });
            X.say(back ? 'There it goes. Watch the number on the marble.' : 'Three, two, one. Watch the numbers change!'); X.later(9000, function () { run = null; result = null; nap = true; X.say(X.askFor()); });
          },
          win: function () { X.say(back ? 'Rolling home. Then once more through, as proof!' : 'And they are off!'); roll(r.from.map(function (v, i) { return i; }), function (list) { list.forEach(function (R) { fx.boom(st, 'firework', hx(R.out), LY - 14, { size: 0.7, colors: [GLASS[R.i % 4][1], '#ffffff', '#ffd98a'] }); }); fx.boom(st, 'confetti', 50, LY, { n: 40 }); X.say(X.index === X.total - 1 ? 'Biscuit approves. She has never approved of anything.' : back ? 'Home, and it checks out!' : 'Every marble is home!'); }); if (X.index === X.total - 1) X.sk.after(fx.calm ? 1 : 3200, function () { fx.finale(X, ['#ff8a1f', '#1fc7b0', '#ffffff']); }); }
        };
      }
    });
  });
})();
