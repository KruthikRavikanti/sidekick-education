/* Sidekick game shell: frog. Frog Hops, a misty morning pond and a hungry frog called Plop (multiples, factors, dividing). It sits on core.js, look.js, pieces.js.
   The finger IS the jump: drag Plop along and he hops after it, always the same size. Then he slurps. Under the bug: gulp, and his tummy grows.
   Anywhere else his tongue comes back with a sock.
     fly: 32, jump: 8       each jump is 8 pads. Hop him until he sits under the bug: 4 jumps                                  trap: 8 (jumps)
     fly: 24, hops: 4       he gets 4 jumps, all the same. Pull the first one longer, the others stretch too: 6                trap: 8 (pads)
     meet: [4, 6]           two frogs, 4 and 6 pads a jump. Hop them until they sit on the same pad for the first time: 12     trap: 24 (a later pad they share)
   Teaching fades: round 1 names every landing (5, 10, 15), round 2 numbers fewer pads. Then the mist comes in: the child sees how MANY jumps, not where they
   land, so the counting happens in the head. Slurp blows the mist away. After a miss it stays clear.
   Round keys: fly (4 to 40) with hops or jump (2 to 10); or meet ([a, b], first shared pad up to 40); trap; mist (true or false, default: when teach is 0);
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6), frogs (six emoji: who rides on Plop's back). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, INK = '#143b3a', GREEN = '#6cc24a', BLUE = '#4aa8e8', PY = 72;

  K.look('frog', { world: 'none|none|0||bubble|0', host: '🦉', fx: 'splash', art: function (p) {
    var H = p.T, t = p.top, sky = P.grad(['#ffd9b8', '#ffe9c9', '#d9f2e6']), w = P.grad(['#8fdcd6', '#4fb8bd', '#23808f']), s = sky.def + w.def + D.rect(0, 0, 100, H, sky.url), i, r = 11;
    s += D.circ(76, t + 5, 19, '#fff6d8', 'opacity=".45"') + D.circ(76, t + 5, 10, '#fff8e2') + P.cloud(18, t - 9, 1, '#fff8ee') + P.cloud(52, t - 14, 0.7, '#fff8ee', 'opacity=".85"');
    s += D.path('M0 ' + (t + 31) + 'q14 -13 30 -5t32 -3 38 -2v20H0z', '#a5d3b4') + D.path('M0 ' + (t + 34) + 'q20 -9 42 -3t58 -5v16H0z', '#7dbf92');
    [[5, 33, 0.95], [16, 31, 0.7], [93, 31, 1], [83, 32, 0.66]].forEach(function (q, i) { s += P.tree(q[0], t + q[1] + 3, q[2], ['#5eaf76', '#74be7e', '#4f9f6b', '#82c98a'][i]); });
    s += D.rect(0, t + 37, 100, H, w.url) + D.path('M0 ' + (t + 37.4) + 'q25 -1.600 50 0t50 0', 'none', 'stroke="#eafaf2" stroke-width=".8" opacity=".8"');
    // the sun on the water, and slow ripples
    for (i = 0; i < 11; i++) s += D.oval(76 + (i % 2 ? 2.4 : -2), t + 40 + i * 4.4, 9 - i * 0.6, 0.55, '#fff6d8', 'opacity="' + (0.5 - i * 0.035).toFixed(2) + '"');
    for (i = 0; i < 26; i++) { r = (r * 47 + 13) % 101; s += D.path('M' + (r * 0.96) + ' ' + (t + 42 + (i * 3.4) % (H - t - 44)) + 'q2.4 -1.100 4.800 0', 'none', 'stroke="#ffffff" stroke-width=".4" opacity=".4"'); }
    // cattails in the corners
    [[3, 122, 20], [7, 126, 15], [96, 122, 22], [92, 127, 15], [98.500, 126, 14]].forEach(function (q) { s += D.path('M' + q[0] + ' ' + (t + q[1]) + 'q-1 ' + -q[2] * 0.6 + ' .6 ' + -q[2], 'none', 'stroke="#3d8f5f" stroke-width=".9"') + D.path('M' + q[0] + ' ' + (t + q[1]) + 'q4 ' + -q[2] * 0.3 + ' 3.600 ' + -q[2] * 0.75, 'none', 'stroke="#55a873" stroke-width=".9"') + D.rect(q[0] - 0.500, t + q[1] - q[2] - 4, 2.2, 5, '#8a5a34', 1.1); });
    return s;
  } });

  /* ---- the frog. (x, y) is where he sits. o: mood (idle yay oh chew), air (0 sits, 1 flies), fat (0 to 5 bugs), c (color), hat (what came back on the tongue), rider */
  var frog = function (x, y, s, o) {
    o = o || {}; var c = o.c || GREEN, dk = P.dark(c, 0.28), lt = P.light(c, 0.62), a = o.air || 0, f = 1 + (o.fat || 0) * 0.075, m = o.mood || 'idle', g = P.grad([P.light(c, 0.25), c, P.dark(c, 0.12)]), b = g.def, ex = 2.9, ey = -10.6 - (f - 1) * 3;
    b += a ? D.path('M-4 -3q-4.500 2 -6.500 6.500l2.600 .6M4 -3q-2.500 3 -4.600 7l2.600 .8', 'none', 'stroke="' + dk + '" stroke-width="1.9"') : D.oval(-5 * f, -2.4, 3.3, 2.7, dk) + D.oval(5 * f, -2.4, 3.3, 2.7, dk) + D.path('M' + (-6.4 * f) + ' -.2h4.600M' + (6.4 * f) + ' -.2h-4.600', 'none', 'stroke="' + dk + '" stroke-width="1.300"');
    b += D.oval(0, -4.9 * (1 + (f - 1) * 0.6), 5.7 * f, 4.9 * (1 + (f - 1) * 0.6), g.url) + D.oval(0, -3.500 * (1 + (f - 1) * 0.500), 4 * f, 3.2 * (1 + (f - 1) * 0.5), lt);
    b += D.path('M-3 -1.500l-.6 1.500M3 -1.500l.6 1.500', 'none', 'stroke="' + dk + '" stroke-width="1.200"') + D.circ(-ex, ey, 2.300, g.url) + D.circ(ex, ey, 2.300, g.url) + D.circ(-ex, ey - 0.200, 1.650, '#ffffff') + D.circ(ex, ey - 0.200, 1.650, '#ffffff');
    b += m === 'yay' ? D.path('M' + (-ex - 1) + ' ' + ey + 'q1 -1.400 2 0M' + (ex - 1) + ' ' + ey + 'q1 -1.400 2 0', 'none', 'stroke="#143b3a" stroke-width=".7"') : D.circ(-ex + (m === 'oh' ? 0 : 0.45), ey - (o.up ? 0.7 : 0.1), 0.9, '#143b3a') + D.circ(ex + (m === 'oh' ? 0 : 0.45), ey - (o.up ? 0.7 : 0.1), 0.9, '#143b3a') + D.circ(-ex + 0.7, ey - (o.up ? 1 : 0.4), 0.28, '#ffffff') + D.circ(ex + 0.7, ey - (o.up ? 1 : 0.4), 0.28, '#ffffff');
    b += D.circ(-4.200, -6.6, 0.9, '#ff9aa8', 'opacity=".7"') + D.circ(4.200, -6.6, 0.9, '#ff9aa8', 'opacity=".7"') + (m === 'yay' ? D.path('M-2.600 -7.600q2.600 3.400 5.200 0z', '#a63a4a') : m === 'oh' ? D.oval(0, -6.8, 0.9, 1.1, '#a63a4a') : m === 'chew' ? D.path('M-2.600 -7q1.300 -1 2.600 0t2.600 0', 'none', 'stroke="#143b3a" stroke-width=".6"') : D.path('M-3 -7.400q3 2.200 6 0', 'none', 'stroke="#143b3a" stroke-width=".6"'));
    if (o.hat) b += D.pic(o.hat, 0, ey - 4.2, 7.4); else if (o.rider) b += D.pic(o.rider, -0.2, ey - 3.6 - a * 1.5, 4.8);
    return P.at(x, y, s, b);
  };
  // the bug: smug, and very sure that nobody can reach it
  var bug = function (x, y, more) { return '<g transform="translate(' + x + ' ' + y + ') scale(1.45)"><g ' + (more || 'class="k-bob"') + '>' + D.oval(-2.300, -2.600, 2.700, 1.500, '#e8fbff', 'opacity=".9" stroke="#7fb8c9" stroke-width=".3" transform="rotate(28 -2.300 -2.600)"') + D.oval(2.300, -2.600, 2.700, 1.500, '#e8fbff', 'opacity=".9" stroke="#7fb8c9" stroke-width=".3" transform="rotate(-28 2.300 -2.600)"') + D.oval(0, 0, 2.700, 2.500, '#6a4fa3') + D.path('M-2.500 .6q2.500 1.200 5 0M-1.900 1.700q1.900 .9 3.800 0', 'none', 'stroke="#ffd45c" stroke-width=".6"') + D.circ(-1, -0.9, 0.95, '#ffffff') + D.circ(1.100, -0.9, 0.95, '#ffffff') + D.circ(-0.8, -0.7, 0.42, '#1d1433') + D.circ(1.300, -0.7, 0.42, '#1d1433') + D.path('M-.8 .5q.9 .7 1.800 -.1', 'none', 'stroke="#1d1433" stroke-width=".35"') + '</g></g>'; };
  var leaf = function (x, y, r, c) { return D.oval(x, y + r * 0.2, r, r * 0.6, 'rgba(10,60,60,.25)') + D.path('M' + x + ' ' + y + 'l' + r * 0.86 + ' ' + -r * 0.24 + 'a' + r + ' ' + r * 0.6 + ' 0 1 1 ' + -r * 0.26 + ' ' + -r * 0.12 + 'z', c, 'stroke="#2f8a5a" stroke-width=".25"'); };
  // where Plop has landed, a water lily opens
  var lily = function (x, y, r, c, more) { var s = '', i; for (i = -2; i <= 2; i++) s += D.oval(0, -r * 0.55, r * 0.34, r * 0.62, i % 2 ? c : P.light(c, 0.35), 'transform="rotate(' + i * 30 + ')"'); return '<g transform="translate(' + x + ' ' + y + ')"><g ' + (more || '') + '>' + s + D.circ(0, -r * 0.16, r * 0.26, '#ffd23f') + '</g></g>'; };
  var badge = function (x, y, t, size, c, ink) { var w = String(t).length * size * 0.6 + 2.4; return D.rect(x - w / 2, y - size * 0.82, w, size * 1.24, c || '#ffffff', size * 0.4, 'stroke="#143b3a" stroke-width=".35"') + K.txt(x, y, t, size, ink || INK); };
  // things a tongue finds when there is no bug: sat on his head until the next try
  var CATCH = [['🧦', 'a wet sock'], ['🥾', 'an old boot'], ['🍌', 'a banana'], ['🧤', 'a glove'], ['🩴', 'a flip-flop']];
  var play = function (X, ms, step, done) { var me = { on: true }; if (fx.calm) { step(1); if (done) done(); return me; } var t0 = null, tick = function (t) { if (!me.on || !X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); return me; };
  var int = function (v) { return typeof v === 'number' && v % 1 === 0; }, gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, many = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }, list = function (j, n) { var l = [], i; for (i = 1; i <= n; i++) l.push(i * j); return l.join(', '); };

  S.shell.add('frog', function (spec) {
    return K.build('frog', spec, {
      picks: ['🐌', '🐢', '🦆', '🦀', '🐟', '🐞'], pickKey: 'frogs', pickLabel: 'This one rides on the frog', lines: ['Who rides on Plop?', 'Poke Plop! Tap 3 times.'], intro: 'Pick who rides on Plop the frog. Poke him!',
      host: '🦉', hostLabel: 'The pond owl', emoji: '🐸', done: 'What a morning at the pond!', last: 'Last pond, full of mist. You can do it!', cheerAt: [50, 30],
      star: function (G) { return G.r.kind === 'meet' ? '🪷' : '🪰'; },
      read: function (o, name) {
        var mist = o.mist;
        if (Array.isArray(o.meet)) {
          var a = o.meet[0], b = o.meet[1], l = int(a) && int(b) && a > 1 && b > 1 ? a * b / gcd(a, b) : 0;
          if (!l || l > 40 || a === b || !int(o.trap) || o.trap < 1 || o.trap > 40 || o.trap === l) K.fail('frog', name + ' needs `meet`: two different jumps whose first shared pad is 40 or less, and a `trap` pad that is not it');
          // the slip in jumps. A trap that is no shared pad: each frog sits as close to it as he can
          var sa = Math.max(1, Math.min(Math.floor(40 / a), Math.round(o.trap / a))), sb = Math.max(1, Math.min(Math.floor(40 / b), Math.round(o.trap / b))); if (sa * a === l && sb * b === l) sb = sb > 1 ? sb - 1 : 2;
          return { kind: 'meet', a: a, b: b, ans: l, na: l / a, nb: l / b, sa: sa, sb: sb, max: Math.min(40, Math.ceil((Math.max(l, sa * a, sb * b) + 3) / 5) * 5), trap: o.trap, mist: mist };
        }
        var known = o.hops != null ? o.hops : o.jump, ans = o.fly / known;
        if (!int(o.fly) || o.fly < 4 || o.fly > 40 || !int(known) || known < 2 || known > 10 || !int(ans) || ans < 1 || ans > 10 || !int(o.trap) || o.trap < 1 || o.trap > 10 || o.trap === ans) K.fail('frog', name + ' needs `fly` (up to 40) with `hops` or `jump` (2 to 10) that divides it, and a `trap` from 1 to 10 that is not the answer');
        return { kind: o.hops != null ? 'jump' : 'hops', fly: o.fly, known: known, ans: ans, max: Math.min(44, Math.ceil((o.fly + 6) / 5) * 5), trap: o.trap, mist: mist };
      },
      data: function (G) { return G.r.kind === 'meet' ? { a: 0, b: 0 } : { n: 0 }; },
      say: function (G) { var r = G.r, fog = r.mist != null ? r.mist : G.teach === 0; return r.kind === 'meet' ? (fog ? 'The mist hides the pads. Count where each frog is!' : 'Drag the frogs. Stop when they share a pad for the first time.') : r.kind === 'jump' ? 'Pull the first jump longer or shorter. The others copy it!' : fog ? 'The mist hides the pads. Count his jumps in your head!' : 'Drag Plop along. Stop right under the bug!'; },
      ask: function (G) { var r = G.r; return r.kind === 'meet' ? 'Green jumps ' + r.a + ' pads. Blue jumps ' + r.b + '. Where do they meet first?' : r.kind === 'jump' ? r.known + ' jumps to the bug on pad ' + r.fly + '. How big is each jump?' : 'Each jump is ' + r.known + ' pads. How many jumps to the bug on pad ' + r.fly + '?'; },
      action: function (G) { return G.r.kind === 'meet' ? 'Same pad!' : G.r.kind === 'jump' ? 'Hop and slurp!' : 'Slurp!'; },
      win: function (G) { var r = G.r; return r.kind === 'meet' ? 'Yes! ' + r.ans + ' is the first pad both frogs land on.' : 'Yes! ' + (r.kind === 'jump' ? r.known + ' × ' + r.ans : r.ans + ' × ' + r.known) + ' = ' + r.fly + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'meet' ? 'Count by ' + r.a + '. Count by ' + r.b + '. Which number is on both lists first?' : 'Think: ' + (r.kind === 'jump' ? r.known + ' × ? = ' + r.fly : '? × ' + r.known + ' = ' + r.fly) + '. Skip count to check.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) {
        var r = G.r; return r.kind === 'meet' ? ['Green always jumps ' + r.a + ' pads. Blue always jumps ' + r.b + '.', { at: 2, say: 'Hop the one who is not as far yet.' }]
          : r.kind === 'jump' ? ['Plop gets ' + r.known + ' jumps, all the same size.', { at: 1, say: 'Pull the first one longer. The others copy it!' }]
          : ['Plop always jumps ' + r.known + ' pads. Drag him along!', { at: Math.max(1, r.ans - 1), say: 'Stop right under the bug. Then slurp!' }];
      },
      lesson: function (G) {
        var r = G.r, div = /÷/.test(G.o.ask || '');
        if (r.kind === 'meet') return ['Green counts by ' + r.a + ': ' + list(r.a, r.na) + '.', { at: 2, say: 'Blue counts by ' + r.b + ': ' + list(r.b, r.nb) + '.' }, { at: 99, say: r.ans + ' is the first number on both lists.' }];
        if (r.kind === 'jump') return [r.fly + ' pads, shared by ' + r.known + ' equal jumps.', { at: 1, say: 'Jumps of 1 only get to ' + r.known + '. Make them longer!' }, { at: r.ans, say: list(r.ans, r.known) + '. So ' + (div ? r.fly + ' ÷ ' + r.known + ' = ' + r.ans : r.known + ' × ' + r.ans + ' = ' + r.fly) + '.' }];
        return ['How many ' + r.known + 's fit in ' + r.fly + '? Count by ' + r.known + '.', { at: 1, say: 'One jump gets to ' + r.known + '. Keep counting!' }, { at: r.ans, say: list(r.known, r.ans) + '. ' + r.ans + ' jumps, so ' + r.fly + ' ÷ ' + r.known + ' = ' + r.ans + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], a = 0, b = 0, na, nb; if (r.kind === 'jump') return [{ tap: 'more', times: slip ? r.trap : r.ans }]; if (r.kind === 'hops') { for (a = slip ? r.trap : r.ans; a > 0; a--) out.push({ tap: 'more' }); return out; } na = slip ? r.sa : r.na; nb = slip ? r.sb : r.nb;
        while (a < na || b < nb) { var g = b >= nb || (a < na && a * r.a <= b * r.b), id = g ? 'hopA' : 'hopB'; if (g) a += 1; else b += 1; out.push({ tap: id }); } return out;
      },
      check: function (r, d) { return r.kind === 'meet' ? d.a === r.na && d.b === r.nb : d.n === r.ans; }, trap: function (r, d) { return r.kind === 'meet' ? d.a === r.sa && d.b === r.sb : d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'meet' ? d.a > 0 && d.b > 0 : d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, memo = X.memo, meet = r.kind === 'meet', live = function () { return X.started() && !X.won(); }, busy = false, fogOn = (r.mist != null ? r.mist : X.teach === 0) && !X.help, clear = fogOn ? 0 : 1;
        memo.fed = memo.fed || 0; memo.choir = memo.choir || 0; var fat = memo.fed;
        var x0 = 9, wide = 82, px = function (v) { return v > r.max ? 97 : x0 + v / r.max * wide; }, step = wide / r.max;
        // two lanes when two frogs meet, one lane for Plop alone. at: what is drawn now, which runs after what is true
        var LANE = meet ? [{ k: 'a', j: r.a, y: 58, c: GREEN, s: 0.82 }, { k: 'b', j: r.b, y: 85, c: BLUE, s: 0.82 }] : [{ k: 'n', j: r.known, y: PY, c: GREEN, s: 1 }], hops = function (L) { return d[L.k]; }, now = LANE.map(function () { return { x: 0, air: 0, h: 0, run: null }; });
        var mood = 'idle', hat = '', tongue = null, bugAt = meet ? null : [px(r.fly), 44.5], gone = false, shown = 0, glow = false, off = null;
        // a try plays out in a few steps. A child who grabs him in the middle of it is right: everything stops and it is the child's turn again
        var gen = 0, act = function (ms, stp, then) { var g = gen; return play(X, ms, function (k) { if (g === gen) stp(k); }, function () { if (g === gen && then) then(); }); }, soon = function (ms, fn) { var g = gen; X.sk.after(ms, function () { if (g === gen) fn(); }); };
        var halt = function () { if (!busy) return; gen += 1; busy = false; tongue = null; shown = 0; fogOn = false; clear = 1; mood = 'idle'; now.forEach(function (q, i) { if (q.run) q.run.on = false; q.h = q.air = 0; q.x = r.kind === 'jump' ? 0 : hops(LANE[i]) * LANE[i].j; }); };
        var V = K.view(X, 0, 26, 100, 78, 3), V2 = K.view(X, 0, 26, 100, 78, 6), size = function () { return r.kind === 'jump' ? d.n : r.known; };
        var MX = meet ? 40 : 34;   // in the mist he hops on the spot, so nobody can see how far he got
        var foggy = function () { return fogOn && !X.won() && clear < 1 && r.kind !== 'jump'; };
        var spot = function (i) { var L = LANE[i], q = now[i]; return foggy() && hops(L) ? [MX, L.y] : [px(q.x), L.y]; };
        // one hop from pad u to pad v, a real arc
        var leap = function (i, u, v, ms, then) {
          var q = now[i], L = LANE[i]; if (q.run) q.run.on = false; q.run = act(ms, function (k) { q.x = u + (v - u) * k; q.h = Math.sin(Math.PI * k) * Math.min(15, 5 + Math.abs(v - u) * step * 0.28); q.air = k > 0.08 && k < 0.92 ? 1 : 0; paint2(); }, function () { q.x = v; q.h = q.air = 0; paint2(); var p = spot(i); if (v > 0 && !fx.calm) fx.boom(st, 'splash', p[0], L.y + 0.500, { n: 9, size: 0.500 }); if (then) then(); });
        };
        var hop = function (i, dv) { return function () { halt(); var L = LANE[i], n = hops(L), top = meet ? Math.floor(r.max / L.j) : 10; if (n + dv < 0 || n + dv > top) { sound('no'); fx.shake(st, 0.4); if (n + dv > top) X.say('The pond ends here!'); return; } d[L.k] = n + dv; d.moved = true; hat = ''; mood = 'idle'; glow = false; sound(dv > 0 ? 'pop' : 'tick'); leap(i, now[i].x > r.max + 9 ? n * L.j : n * L.j, (n + dv) * L.j, 260); if (dv > 0 && !foggy() && X.teach >= 1 && !fx.calm && (n + 1) * L.j <= r.max) fx.note(st, px((n + 1) * L.j), L.y - 17, (n + 1) * L.j, '#ffffff'); }; };
        var pull = function (dv) { return function () { halt(); var v = d.n + dv; if (v < 0 || v > 10) { sound('no'); return; } d.n = v; d.moved = true; hat = ''; mood = 'idle'; sound(dv > 0 ? 'pop' : 'tick'); }; };

        // keys for keyboards and robots lie on the frogs themselves. One small key takes a jump back
        var AREA = [];
        if (r.kind === 'jump') {
          X.key('less', '−', 11, 14, false, 'Make each jump one pad shorter', pull(-1), 6.4, 110, 11.5); X.key('more', '+', 27, 14, false, 'Make each jump one pad longer', pull(1), 6.4, 110, 11.5);
          K.touch(st, { x: 5, y: PY - 20, w: 90, h: 30, z: 11, dir: 'h', on: live, value: function () { return d.n; }, inc: 'more', dec: 'less', at: function () { return [px(d.n || 2), PY + 1]; }, want: function (x) { return Math.max(1, Math.min(10, Math.round((x - x0) / step))); } });
        } else LANE.forEach(function (L, i) {
          var id = meet ? 'hop' + 'AB'.charAt(i) : 'more', back = meet ? 'back' + 'AB'.charAt(i) : 'less', n0 = 0, p0 = null, far = false, lastY = 0, W = meet ? 20 : 24, H = meet ? 19 : 27;
          var h = K.hot(X, id, px(0) + 2, L.y - 6, W, H - 4, (meet ? ['The green', 'The blue'][i] + ' frog hops ' + L.j + ' pads' : 'Plop hops ' + L.j + ' pads'), hop(i, 1)); X.key(back, '↩', meet ? 9 + i * 82 : 10, 13, false, 'One jump back' + (meet ? [' for green', ' for blue'][i] : ''), hop(i, -1), 5.4, 110, 11.5);
          var el = K.touch(st, { x: 0, y: L.y - H + 5, w: W, h: H, z: 12, on: live, relative: true, start: function (p) { n0 = hops(L); p0 = p; far = false; }, value: function () { return hops(L); }, inc: id, dec: back, want: function (x, y) { if (Math.abs(x - p0[0]) > 3 || Math.abs(y - p0[1]) > 3) far = true; return Math.max(0, Math.min(meet ? Math.floor(r.max / L.j) : 10, n0 + Math.round((x - p0[0]) / (foggy() ? 14 : L.j * step)))); } });
          // he follows the finger to the nearest pad he can reach. A tap, or a flick up, is one hop
          if (el) el.addEventListener('pointerup', function (e) { if (p0 && live() && hops(L) === n0 && (!far || lastY - e.clientY > 12)) st.sprites[id].el.click(); p0 = null; }); if (el) el.addEventListener('pointerdown', function (e) { lastY = e.clientY; }); AREA.push({ h: h, el: el, W: W });
        });
        var place = function () { AREA.forEach(function (A, i) { var n = hops(LANE[i]), p = foggy() && n ? [MX] : [px(n * LANE[i].j)], x = Math.max(A.W / 2, Math.min(100 - A.W / 2, p[0])); if (off !== i + '|' + x || AREA.length > 1) { A.h.moveTo(x, LANE[i].y - 6, { jump: true }); if (A.el) A.el.style.left = 'calc(' + (x - A.W / 2) + '*1cqw)'; } if (AREA.length === 1) off = i + '|' + x; }); };

        // the warm-up: Plop does not like to be poked, or does he
        var big = function (n) { return '<svg viewBox="-16 -26 32 32" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + leaf(0, 0.6, 14, '#58b877') + frog(0, 0, 1.25 + n * 0.12, { fat: n * 1.6, mood: n > 2 ? 'yay' : n ? 'oh' : 'idle', rider: X.pick() }) + '</svg>'; };
        X.play({ html: big(0), w: 56, h: 56, x: 50, y: 66, label: 'Plop the frog', hand: [58, 74], onTap: function (n, sp) { sp.set({ html: big(n), w: 56, h: 56 }); X.say(['Rrribbit.', 'RRRIBBIT.', 'Rrr... SPLASH!'][n - 1]); fx.boom(st, 'splash', 50, 78, { n: 8 + n * 10, size: 0.5 + n * 0.25 }); if (n === 3) sound('toot'); } });

        var eq = /(\d+|\?) ÷ (\d+|\?) = (\d+|\?)/.exec(X.G.o.ask || ''), sign = meet ? LANE.map(function (L, i) { return K.readout(X, i ? 72 : 28, 96.500, 40, 8.600); }) : [K.readout(X, 50, 95, 60, 10.500)];
        var line = function (L, y, lab) {   // one row of pads, with a lily on every pad where this frog has been
          var s = '', v, n = hops(L), j = r.kind === 'jump' ? d.n : L.j, seen = r.kind === 'jump' ? (lab >= 2 || shown ? Math.min(shown || 99, r.known) : d.n ? 1 : 0) : foggy() ? 0 : n;
          for (v = 0; v <= r.max; v++) s += leaf(px(v), y, Math.min(v % 5 ? 2 : 2.5, step * (v % 5 ? 0.47 : 0.6)), v % 5 ? '#7bd195' : '#3f9d68');
          for (v = 1; v <= seen; v++) { if (!j || v * j > r.max) break; var a = px((v - 1) * j), b = px(v * j); s += D.path('M' + a + ' ' + (y - 2) + 'Q' + (a + b) / 2 + ' ' + (y - 4 - Math.min(16, 5 + (b - a) * 0.42)) + ' ' + b + ' ' + (y - 2), 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.6 1.500" opacity=".9"') + lily(b, y, Math.min(3.4, j * step * 0.42, 2.2 + step * 0.3), L.c === BLUE ? '#8fc7ff' : '#ff9ec2', v === seen && !fx.calm && r.kind !== 'jump' ? 'class="k-pop"' : ''); }
          return s;
        };
        var nums = function (y, lab) {
          var s = '', v, on = {}, size1 = step > 2.6 ? 3.6 : 3.2, last = -9; LANE.forEach(function (L) { var j = r.kind === 'jump' ? d.n : L.j, n = r.kind === 'jump' ? (lab >= 2 || shown ? r.known : 1) : hops(L), i; if (j && (lab || shown || !foggy())) for (i = 1; i <= n; i++) if (i * j <= r.max) on[i * j] = (on[i * j] || 0) + 1; });
          for (v = 0; v <= r.max; v++) { var f = v === r.fly, tell = f || v === 0 || on[v] || (lab >= 1 && v % (r.max > 30 ? 10 : 5) === 0); if (!tell || f) continue; if (!on[v] && v && (Object.keys(on).concat(r.fly == null ? [] : r.fly).some(function (q) { return Math.abs(q - v) * step < 7.4 && +q !== v; }))) continue; if (on[v] && Math.abs(v - (r.fly == null ? 99 : r.fly)) * step < 7.4) continue; if ((v - last) * step < String(v).length * size1 * 0.6 + 0.6) continue; last = v; s += on[v] === 2 && (glow || X.won() || X.teach >= 1) ? P.glow(px(v), y - 1.300, 9, '#fff0a0', 0.9) + badge(px(v), y, v, 4.2, '#ffd45c') : D.text(px(v), y, v, on[v] ? 3.8 : size1, on[v] ? '#0f3d3c' : '#2c6d72', 'middle', on[v] ? '#ffffff' : '#c9f0ea'); }
          return s;
        };
        var cover = function () {   // the morning mist: soft, white, and it leaves the bug and the start in sight
          if (!(fogOn && clear < 1)) return ''; var s = '', i, o = 1 - clear, g = P.grad(['#f4fbfa', '#ffffff', '#eef8f7']), a = r.kind === 'jump' ? Math.min(94, px(d.n || 1) + 6) : x0 + 7, top = meet ? 44 : PY - 13, h = meet ? 47 : 27; s = g.def + D.rect(a, top + 3, 104 - a, h - 6, g.url, 6, 'opacity=".95"');
          for (i = 0; i < 9; i++) { var x = a + 4 + i * (98 - a) / 8; s += D.oval(x, top + 4 + (i % 2) * 2, 9, 5, '#ffffff', 'opacity=".95" class="k-bob" style="animation-delay:-' + i * 0.4 + 's"') + D.oval(x, top + h - 4 - (i % 3), 9, 4.6, '#f6fcfb', 'opacity=".95"'); }
          for (i = 0; i < 6; i++) s += D.path('M' + (a + 8 + (i * 31) % (84 - a)) + ' ' + (top + 9 + i * (h - 16) / 6) + 'q4 -2.200 8 0t8 0', 'none', 'stroke="#d3e9e8" stroke-width="1.100" opacity=".8"'); return '<g opacity="' + o.toFixed(2) + '" transform="translate(' + (clear * 30).toFixed(1) + ' 0)">' + s + '</g>';
        };
        var paint = function () {
          var s = '', lab = shown ? 2 : X.won() || X.help ? 2 : foggy() ? 0 : fogOn ? 0 : X.teach >= 2 ? 2 : 1, i;
          // friends that came to live on the far bank, one for every pad found
          for (i = 0; i < memo.choir; i++) s += frog(36 + i * 9, 39.6 + (i % 2) * 1.2, 0.42, { c: ['#8fd16a', '#5fb8e8', '#f2b84b', '#e58ab8', '#9d8be8'][i % 5], mood: X.won() ? 'yay' : 'idle' });
          if (meet && (X.won() || glow)) s += D.rect(px(r.ans) - 3.4, 56, 6.8, 31, '#fff0a0', 3.4, 'opacity=".5"');
          LANE.forEach(function (L) { s += line(L, L.y, lab); }); s += nums(meet ? 67.5 : PY + 9.6, lab);
          if (!meet) { s += D.line(bugAt[0], 50, bugAt[0], PY - 1, '#ffffff', 0.5, 'stroke-dasharray=".8 1.400" opacity="' + (lab >= 1 ? 0.9 : 0) + '"'); }
          s += cover(); if (!meet) s += badge(bugAt[0], PY + 9.8, r.fly, 5, '#ffd45c'); V.set(s);
        };
        var paint2 = function () {
          var s = '', fog = foggy(), i; if (tongue) s += D.path('M' + tongue.x + ' ' + tongue.y + 'Q' + (tongue.x + tongue.tx) / 2 + ' ' + (tongue.y + tongue.ty) / 2 + ' ' + (tongue.x + (tongue.tx - tongue.x) * tongue.k) + ' ' + (tongue.y + (tongue.ty - tongue.y) * tongue.k), 'none', 'stroke="#ff6f8d" stroke-width="1.700"') + D.circ(tongue.x + (tongue.tx - tongue.x) * tongue.k, tongue.y + (tongue.ty - tongue.y) * tongue.k, 1.5, '#ff6f8d');
          if (!meet && !gone) s += bug(bugAt[0], bugAt[1]);
          LANE.forEach(function (L, i) {
            var q = now[i], p = spot(i), up = !meet && !gone && Math.abs(px(q.x) - bugAt[0]) < 6; s += frog(p[0], L.y - q.h, L.s, { c: L.c, air: q.air, fat: meet ? 0 : fat, mood: X.won() && mood === 'idle' ? 'yay' : mood, hat: i ? '' : hat, rider: i ? '' : X.pick(), up: up });
            if (fog && hops(L)) s += D.oval(MX, L.y + 0.4, 10, 3.6, '#ffffff', 'opacity=".96"') + D.oval(MX - 6, L.y + 0.8, 6, 2.8, '#f6fcfb') + D.oval(MX + 7, L.y + 0.6, 6, 2.9, '#f6fcfb') + (q.air ? '' : '<g class="k-pop">' + badge(MX + 17, L.y - 6, 'jump ' + hops(L), 4.4, '#ffffff') + '</g>');
          });
          V2.set(s);
        };
        // the end of a try: the mist blows away, he sits (or hops) where the child's number takes him, and out comes the tongue
        var lift = function (then) { if (!fogOn || clear >= 1) { then(); return; } sound('air'); busy = true; act(700, function (k) { clear = k; paint(); paint2(); }, function () { clear = 1; paint(); paint2(); then(); }); };
        var walk = function (then) { if (r.kind !== 'jump') { then(); return; } busy = true; var i = 0, j = d.n, go = function () { if (i >= r.known) { soon(160, then); return; } i += 1; shown = i; paint(); sound('pop'); leap(0, (i - 1) * j, i * j, Math.min(330, 1500 / r.known), go); }; now[0].x = 0; go(); };
        var slurp = function (hit) {
          var at = px(size() * (r.kind === 'jump' ? r.known : d.n)), f = 1 + fat * 0.075, what = CATCH[(X.index + (memo.socks = (memo.socks || 0) + 1)) % CATCH.length]; mood = 'oh'; tongue = { x: at, y: PY - 8 * f, tx: hit ? bugAt[0] : at, ty: hit ? bugAt[1] : 34, k: 0 }; sound('air');
          act(240, function (k) { tongue.k = k; paint2(); }, function () {
            if (hit) { gone = true; sound('pop'); fx.boom(st, 'star', bugAt[0], bugAt[1], { n: 12, size: 0.7 }); } act(240, function (k) { tongue.k = 1 - k; paint2(); }, function () {
              tongue = null; if (hit) { mood = 'chew'; paint2(); X.sk.after(520, function () { mood = 'yay'; if (!X.demo) fat += 1; paint2(); fx.punch(st, at, PY - 5, 1.06); fx.boom(st, 'bubble', at, PY - 14, { n: 9 }); sound('toot'); if (X.index === X.total - 1 && !X.demo) burp(at); }); }
              else { mood = 'oh'; hat = what[0]; sound('chop'); paint2(); fx.boom(st, 'splash', at, PY - 14, { n: 8, size: 0.6 }); var pad = size() * (r.kind === 'jump' ? r.known : d.n); X.say((X.solo ? 'Slurp! That is ' + what[1] + '. ' : 'Slurp! ' + what[1].charAt(0).toUpperCase() + what[1].slice(1) + '. ') + (pad > r.max ? 'He is far past the bug!' : 'He is on ' + pad + '. The bug is on ' + r.fly + '!')); } }); });
        };
        // five bugs later: he is so round that he lifts off
        var burp = function (at) { X.say('Five bugs. Plop is so full that he floats!'); play(X, 2600, function (k) { now[0].h = 26 * k * k * (3 - 2 * k) + Math.sin(k * 14) * 1.5 * k; paint2(); }, function () { fx.finale(X, ['#6cc24a', '#ffd23f', '#ff9ec2', '#ffffff']); }); };
        LANE.forEach(function (L, i) { now[i].x = hops(L) * L.j || 0; }); if (r.kind === 'jump') now[0].x = 0;
        return {
          draw: function () { if (!X.started()) return; if (X.help && fogOn && !busy && !X.won()) { fogOn = false; clear = 1; } paint(); paint2(); place();
            if (meet) { LANE.forEach(function (L, i) { var n = hops(L), lab = !foggy() || X.won(); sign[i].set(many(n, 'jump') + ' of ' + L.j, '', 3.9); }); X.go([50, 110, 60, 12], 'Same pad!'); }
            else { var n = d.n, t = r.kind === 'jump' ? r.known + ' jumps of ' + (n || '?') : many(n || 0, 'jump') + ' of ' + r.known, sub = r.kind === 'hops' && n && !foggy() && n * r.known <= r.max && (X.teach >= 1 || X.help || X.won()) ? list(r.known, n) : r.kind === 'jump' && n && (X.teach >= 2 || X.help || X.won()) && n * r.known <= r.max ? list(n, r.known) : ''; sign[0].set(t, sub ? '<span style="font-size:3.5cqw;letter-spacing:.1cqw;opacity:1">' + sub + '</span>' : '', sub ? 4.2 : 4.8); 
              // a question with a hole in it, like 15 ÷ ? = 3: the number the child is making drops into the hole. It keeps its question mark until the bug is eaten
              if (eq) sign[0].set(eq[0].replace('?', '<span style="display:inline-block;min-width:7cqw;padding:0 1cqw;border-radius:1.6cqw;background:#ffd45c;color:#143b3a;text-align:center">' + (n ? n + (X.won() ? '' : '?') : '?') + '</span>'), '<span style="font-size:3.5cqw;opacity:1">' + (sub || t) + '</span>', 5.2);
              X.go(r.kind === 'jump' ? [66, 110, 58, 12] : [58, 110, 76, 12], r.kind === 'jump' ? 'Hop and slurp!' : 'Slurp!'); } },
          point: function () {
            if (busy || !(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null;
            if (meet) { if (d.a === r.na && d.b === r.nb) return null; if (d.a * r.a > r.ans) return [12, 116]; if (d.b * r.b > r.ans) return [94, 116]; var g = d.a < r.na && (d.a * r.a <= d.b * r.b || d.b >= r.nb), p = spot(g ? 0 : 1); return [p[0] + 5, (g ? 58 : 85) - 1]; }
            if (r.kind === 'jump') return d.n === r.ans ? null : d.n > r.ans ? [14, 116] : [px(d.n || 2) + 4, PY + 6]; if (d.n === r.ans) return null; return d.n > r.ans ? [13, 116] : [spot(0)[0] + 6, PY - 1];
          },
          miss: function () {
            var end = function () { busy = false; X.later(r.kind === 'jump' ? 4200 : 5000, function () { mood = 'idle'; shown = 0; glow = false; if (r.kind === 'jump') { now[0].x = 0; hat = ''; } X.say(X.askFor()); }); };
            if (meet) { lift(function () { busy = false; var A = d.a * r.a, B = d.b * r.b; glow = true; shown = 0; mood = 'oh'; paint(); paint2(); fx.shake(st, 0.7); X.say(A === B ? 'They both sit on ' + A + ', but they met before that!' : 'Hello? Green is on ' + A + '. Blue is on ' + B + '.'); end(); }); return; }
            X.say(r.kind === 'jump' ? 'Hop...' : 'Slurp...'); lift(function () { walk(function () { slurp(false); end(); }); });
          },
          win: function () {
            busy = true;
            if (meet) { lift(function () { var x = px(r.ans); mood = 'yay'; glow = true; paint(); paint2(); leap(0, r.ans, r.ans, 420); leap(1, r.ans, r.ans, 420, function () { fx.boom(st, 'petal', x, 72, { n: 24 }); fx.boom(st, 'star', x, 66, { n: 12 }); if (!X.demo) { memo.choir += 1; paint(); } if (X.index === X.total - 1 && !X.demo) { X.sk.after(500, function () { X.say('Five new friends. The whole pond sings!'); }); fx.finale(X, ['#6cc24a', '#4aa8e8', '#ff9ec2', '#ffffff']); } }); X.say('Same pad! They meet on ' + r.ans + '.'); }); return; }
            X.say(r.kind === 'jump' ? 'Hop...' : 'Slurp...'); if (!X.demo) memo.fed += 1; lift(function () { walk(function () { X.say('Gulp! Right on pad ' + r.fly + '.'); slurp(true); }); });
          }
        };
      }
    });
  });
})();
