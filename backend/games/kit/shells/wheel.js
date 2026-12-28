/* Sidekick game shell: wheel. Paint Roller Road. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The way round a circle (circumference). A wheel with wet paint on its rim rolls along a road, and one full turn paints a stripe exactly
   as long as the way round the wheel: π × the way across. The road is marked in steps of π, so the number in front of π is a place on the road.
   Nothing is typed. The child plants a FLAG where the wheel will stop, or pulls the WHEEL bigger or smaller until it would paint the stripe that is there.
   Then "Roll it!": the wheel rolls and paints, and everybody sees if it stops at the flag.
     d: 4                       4 across, one turn: the flag goes on π × 4.      trap: 8
     r: 5                       the radius is given: π × 10.                     trap: 5
     d: 3, turns: 2             more than one turn: π × 6.                       trap: 3
     stripe: 12, find: 'r'      one turn painted π × 12. Which radius? 6. (find: 'd' asks for the way across)      trap: 12
     stripe: 20, find: 'd', turns: 2      two turns painted it, so 10 across.    trap: 20
   It teaches first: round 1 opens with three pictures (the way across, one full turn, the stripe is 3 wheels and a bit). A small 🎬 key shows them again later.
   With full help (teach 2) one turn: the 3 wheels and a bit lie under the road. More turns: the first turn is painted already, so the only question is where the next ones end.
   Give round 2 the same keys as round 1: the example that opens the game is made from it.
   Round keys: d or r (with turns 1 to 5), or stripe with find ('r' or 'd') and turns; trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no lesson), rounds (3 to 6), paints (six emoji). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2f2a4a', PI = Math.PI;
  var HEX = ['#fa5252', '#fd7e14', '#fcc419', '#40c057', '#339af0', '#9775fa'], ACROSS = '#d6336c', RY = 76;
  var CAPS = ['Straight across the middle: that is d, the diameter.', 'There is wet paint on the rim. One full turn paints a stripe.', 'The stripe is 3 wheels and a bit. That is π (say "pie"). Stripe = π\u00a0×\u00a0d!'];
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, small = function (t, w) { return '<span style="display:grid;justify-items:center;line-height:1">' + t + '<small style="font-size:3cqw;opacity:.8;margin-top:.7cqw">' + w + '</small></span>'; };
  var many = function (n) { return n === 1 ? 'one turn' : n + ' turns'; }, Many = function (n) { return n === 1 ? 'One turn' : n + ' turns'; };

  S.shell.add('wheel', function (spec) {
    return K.build('wheel', spec, {
      picks: ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'], pickKey: 'paints', pickLabel: 'Use this paint', lines: ['Pick your paint!', 'Watch the wheel roll!'], intro: 'Pick a paint. Watch the wheel!', playTaps: 3,
      host: '👩‍🔧', hostLabel: 'The road painter', bg: 'linear-gradient(#e7f5ff 0%, #d0ebff 100%)', emoji: '🛞', done: 'Every road has its stripe!', last: 'Last road. You can do it!', askSize: 4.1, cheerAt: [50, 34], finale: 3600,
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, t = o.turns == null ? 1 : o.turns, A, ans;
        if (!int(t, 1, 5)) fail('wheel', name + ': `turns` goes from 1 to 5');
        if (o.stripe != null) { if (!int(o.stripe, 2, 60) || (o.find !== 'r' && o.find !== 'd') || o.stripe % (t * (o.find === 'r' ? 2 : 1))) fail('wheel', name + ' needs `stripe` with `find`: "r" or "d", and a whole-number answer'); A = o.stripe / t; ans = o.find === 'r' ? A / 2 : A; }
        else { if (!(o.d != null ? int(o.d, 1, 18) : int(o.r, 1, 9))) fail('wheel', name + ' needs `d`, `r`, or `stripe` with `find`'); A = o.d != null ? o.d : 2 * o.r; ans = A * t; }
        if (!int(o.trap, 1, 120) || o.trap === ans || ans > 99) fail('wheel', name + ' needs a `trap` that is not the answer');
        var r = { kind: o.stripe != null ? 'find ' + o.find : t > 1 ? 'turns' : 'one', A: A, turns: t, find: o.stripe != null ? o.find : '', by: o.d != null ? 'd' : 'r', stripe: A * t, ans: ans, trap: o.trap };
        // forward: how many steps of π the road is long. backward: the biggest wheel, and the one that waits on the road
        if (r.find) { r.max = Math.max(ans, o.trap) + 2; r.n0 = Math.max(1, Math.round(ans * 0.4)); if (r.n0 === o.trap || r.n0 === ans) r.n0 = ans + 1; } else { r.max = Math.max(Math.ceil(ans * 1.3), o.trap + 1, ans + 2); r.n0 = r.max; }
        return r;
      },
      data: function (G) { return { n: G.r.n0 }; },
      say: function (G) { return G.r.find ? 'Pull the wheel bigger or smaller.' : 'Drag the flag along the road.'; },
      ask: function (G) {
        var r = G.r, size = r.by === 'd' ? r.A + ' across' : 'Radius ' + r.A / 2;
        if (r.find) return Many(r.turns) + ' painted π × ' + r.stripe + '. ' + (r.find === 'r' ? 'What is the radius of the wheel?' : 'How far across is the wheel?');
        if (G.teach >= 2 && r.turns > 1) return 'One turn is painted. Where does turn ' + r.turns + ' end?';
        return size + ', ' + many(r.turns) + '. Where does the wheel stop?';
      }, action: 'Roll it!',
      // the example that opens the game: what to do, and what the parts are
      how: function (G) {
        var r = G.r; if (r.find) return ['The stripe is there. Which wheel painted it?', 'Pull the wheel until it fits.'];
        return r.turns > 1 ? ['One turn paints π × ' + r.A + '.', 'Every turn paints that much again.', { at: 99, say: r.turns + ' × ' + r.A + ' = ' + r.stripe + '. The flag goes there!' }]
          : ['One turn is 3 wheels long, and a bit. That is π.', { at: 99, say: 'The wheel is ' + r.A + ' across. So it stops at π × ' + r.A + '.' }];
      },
      // what a tutor would say while the hand plays the same kind of round
      lesson: function (G) {
        var r = G.r, half = r.A / 2, all = 99;
        if (r.find) {
          var one = r.turns > 1 ? r.turns + ' turns made π × ' + r.stripe + '. One turn makes π × ' + r.A + '.' : 'One turn paints π × across. So across is ' + r.A + '.';
          return r.find === 'r' ? [one, { at: all, say: 'The radius stops in the middle. Half of ' + r.A + ' is ' + half + '.' }] : [one, { at: all, say: 'One turn is π × the way across. So it is ' + r.A + ' across.' }];
        }
        var size = r.by === 'd' ? (r.turns > 1 ? 'Once round is π × across. ' : '') + 'Across is ' + r.A + '.' : 'Radius ' + half + ' goes half way. Across is ' + half + ' + ' + half + ' = ' + r.A + '.';
        return r.turns > 1 ? [size, { at: Math.floor((r.n0 - r.ans) / 2), say: 'One turn paints π × ' + r.A + '. Keep going!' }, { at: all, say: r.turns + ' turns: ' + r.turns + ' × ' + r.A + ' = ' + r.stripe + '. So π × ' + r.stripe + '.' }]
          : ['Once round is as long as 3 wheels and a bit. That is π.', size, { at: all, say: 'The stripe is ' + r.A + ' + ' + r.A + ' + ' + r.A + ' and a bit: π × ' + r.A + '.' }];
      },
      win: function (G) { var r = G.r; return r.find ? 'Yes! π × ' + r.stripe + (r.turns > 1 ? ' ÷ ' + r.turns + ' turns' : '') + ' means ' + r.A + ' across' + (r.find === 'r' ? ', so the radius is ' + r.A / 2 + '.' : '.') : 'Yes! ' + (r.turns > 1 ? r.turns + ' × π × ' + r.A + ' = π × ' : 'One turn paints π × ') + r.stripe + ', about ' + Math.round(PI * r.stripe) + ' long.'; },
      why: function (G) { var r = G.r; return r.find === 'r' ? 'Stripe ÷ π is the way ACROSS. The radius is half of that.' : r.find ? 'One turn paints π × the way across. Share the stripe by the turns.' : r.turns > 1 && r.trap === r.A ? 'Every turn paints π × ' + r.A + ' again. Count the turns.' : r.by === 'r' ? 'The stripe is π × the way ACROSS. Across is 2 × the radius.' : 'One turn paints π × ' + r.A + '. Just once round.'; },
      steps: function (G, slip) { var v = (slip ? G.r.trap : G.r.ans) - G.r.n0, n = Math.abs(v), out = []; while (n > 0) { out.push({ tap: v > 0 ? 'more' : 'less', times: Math.min(20, n) }); n -= 20; } return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, find = r.find, V = K.view(X, 0, 24, 100, 76, 3, true), W = K.watch(X, CAPS), act = null, runs = 0, hop = 0, wet = 0;
    var X0 = find ? 27 : 13, U = find ? 60 / r.stripe : (95 - X0) / r.max;                                     // U: how long π × 1 is on the screen
    var top = find ? Math.max(r.ans, r.trap, Math.min(r.max, Math.floor(44 * PI / U / (find === 'r' ? 2 : 1)))) : r.max;   // no wheel taller than the sky
    var col = function () { return HEX[X.memo.kind] || HEX[0]; }, dark = function () { return ['#c92a2a', '#d9480f', '#e8890c', '#2b8a3e', '#1864ab', '#6741d9'][X.memo.kind] || '#c92a2a'; };
    var acrossNow = function () { return find === 'r' ? 2 * d.n : find ? d.n : r.A; }, rad = function (a) { return a * U / (2 * PI); };
    var help = function () { return X.help || X.won(); }, full = X.teach >= 2;

    // ---- drawing
    // a wheel that stands on the road at x, turned by a (in turns). line: 'd' the way across, 'r' the radius
    var wheel = function (x, w, a, line, c) {
      var cy = RY - w - 0.6, t = a * 2 * PI, i, s = D.oval(x, RY + 0.4, w * 0.8, 0.9, 'rgba(40,30,70,.25)') + D.circ(x, cy, w + 0.5, c) + D.circ(x, cy, Math.max(0.3, w - Math.min(1.5, w * 0.2)), '#fffdf6') + D.circ(x, cy, w * 0.78, '#e9ecf5');
      for (i = 0; i < 4; i++) s += D.line(x - w * 0.76 * Math.cos(t + i * PI / 4), cy - w * 0.76 * Math.sin(t + i * PI / 4), x + w * 0.76 * Math.cos(t + i * PI / 4), cy + w * 0.76 * Math.sin(t + i * PI / 4), '#b9c0d6', 0.5);
      s += D.line(line === 'r' ? x : x - w * Math.cos(t), line === 'r' ? cy : cy - w * Math.sin(t), x + w * Math.cos(t), cy + w * Math.sin(t), ACROSS, Math.min(1.5, 0.7 + w * 0.08));
      return s + D.circ(x, cy, Math.min(1.7, 0.6 + w * 0.12), INK) + '<ellipse cx="' + (x - w * 0.45).toFixed(2) + '" cy="' + (cy - w * 0.55).toFixed(2) + '" rx="' + (w * 0.2).toFixed(2) + '" ry="' + (w * 0.1).toFixed(2) + '" fill="#fff" opacity=".8" transform="rotate(-40 ' + (x - w * 0.45).toFixed(2) + ' ' + (cy - w * 0.55).toFixed(2) + ')"/>';
    };
    var rider = function (x, w, roll) { var y = RY - 2 * w - 4.1 - (roll ? Math.abs(Math.sin(roll * 14)) * 1.6 : 0); return '<g data-h="' + hop + '" ' + (hop ? 'class="k-pop"' : '') + '>' + D.pic('🐹', x, y, 7.4) + '</g>'; };
    // wet paint on the road, from x1 to x2, with a few drips
    var paint = function (x1, x2, c, y, h, drips) { var s, x, i; x2 = Math.min(101, x2); if (x2 <= x1) return ''; s = D.rect(x1, y, x2 - x1, h, c, h / 2) + D.rect(x1 + 0.8, y + 0.45, Math.max(0, x2 - x1 - 1.6), 0.5, '#ffffff', 0.25, 'opacity=".55"'); if (drips) for (x = x1 + 3, i = 0; x < x2 - 1.5; x += 5.3 + (i * 7) % 4, i++) s += D.rect(x, y + h - 1, 1, 1.6 + (i * 5) % 3 * 0.7, c, 0.5); return s; };
    var road = function () { var s = D.rect(-1, RY, 102, 10, '#596078') + D.rect(-1, RY - 0.4, 102, 1, '#e9ecf5') + D.rect(-1, RY + 9.4, 102, 0.8, '#3d435a'), x; for (x = 1; x < 100; x += 9) s += D.rect(x, RY + 6.2, 5, 0.9, '#f1f3f9', 0.4, 'opacity=".5"'); return s; };
    // behind it all a rainbow grows, one band for every road that is done
    var rainbow = function () { var n = Math.min(6, X.index + (X.won() ? 1 : 0)), i, s = ''; for (i = 0; i < n; i++) s += D.path('M' + (4 + i * 3.4) + ' ' + RY + 'A' + (46 - i * 3.4) + ' ' + (46 - i * 3.4) + ' 0 0 1 ' + (96 - i * 3.4) + ' ' + RY, 'none', 'stroke="' + HEX[(X.memo.kind + i) % 6] + '" stroke-width="3.3" opacity=".42"' + (X.won() && i === n - 1 ? ' class="k-pop"' : '')); return s; };
    var bush = function () { return P.house(80, RY, 0.62, '#ffe8cc', '#e8590c') + P.tree(92, RY, 0.62) + P.bush(68, RY, 0.7); };
    var flag = function (x, t, c) { var lx = x > 82 ? x - 17 : x; return D.oval(x, RY + 0.6, 2.2, 0.8, 'rgba(40,30,70,.35)') + D.line(x, RY + 0.6, x, RY - 22, '#7a4a2a', 1.1) + D.circ(x, RY - 22.4, 1, '#ffd43b') + D.path('M' + lx + ' ' + (RY - 21.4) + 'q4.3 -1.4 8.500 0t8.500 0v8.400q-4.300 1.400 -8.500 0t-8.500 0z', c, 'stroke="#ffffff" stroke-width=".6"') + K.txt(lx + 8.5, RY - 15.4, t, 4.6, '#ffffff'); };
    var ticks = function () { var s = '', i, ev = r.max <= 14 ? 1 : r.max <= 26 ? 2 : 5; for (i = 0; i <= r.max; i++) s += D.line(X0 + i * U, RY + 10.4, X0 + i * U, RY + (i % ev ? 11.8 : 13), INK, i % ev ? 0.3 : 0.6); for (i = 0; i <= r.max; i += ev) if (i) s += D.text(X0 + i * U, RY + 17, i, 3.7, i === d.n && X.started() ? dark() : INK, 'middle', '#eefbe6'); return s + D.text(X0 - 4, RY + 17, 'π ×', 3.7, INK, 'middle', '#eefbe6'); };
    // the wheel's own pink line, laid down 3 times, and a bit
    var three = function (x0, a, y, t) { var s = '', i, z = a * 2; for (i = 0; i < 3; i++) s += D.rect(x0 + i * z + 0.3, y, z - 0.6, 3.6, ACROSS, 1) + (z > 9 ? K.txt(x0 + (i + 0.5) * z, y + 2.8, t, 2.8, '#ffffff') : ''); return s + D.rect(x0 + 3 * z + 0.2, y, Math.max(0.6, (PI - 3) * z - 0.3), 3.6, '#fd7e14', 0.5) + D.text(Math.min(93, x0 + PI * z + 1), y + 2.9, 'a bit', 2.9, '#d9480f', 'start', '#eefbe6'); };
    var arcs = function (n) { var s = '', i, z = r.A * U; for (i = 0; i < n; i++) s += D.path('M' + (X0 + i * z).toFixed(2) + ' ' + (RY - 0.8) + 'q' + (z / 2).toFixed(2) + ' ' + (-Math.min(20, 9 + z * 0.3)).toFixed(2) + ' ' + z.toFixed(2) + ' 0', 'none', 'stroke="#ffffff" stroke-width="2"') + D.path('M' + (X0 + i * z).toFixed(2) + ' ' + (RY - 0.8) + 'q' + (z / 2).toFixed(2) + ' ' + (-Math.min(20, 9 + z * 0.3)).toFixed(2) + ' ' + z.toFixed(2) + ' 0', 'none', 'stroke="' + dark() + '" stroke-width="1"') + (z > 7 ? D.text(X0 + (i + 0.5) * z, RY - Math.min(20, 9 + z * 0.3) / 2 - 2.4, z > 15 ? 'turn ' + (i + 1) : i + 1, 3.6, dark(), 'middle', '#ffffff') : ''); return s; };

    // ---- rolling
    var stop = function () { act = null; runs += 1; };
    var roll = function (a, turns, done) {
      runs += 1; var id = runs, t0 = null, ms = Math.min(3000, 1000 * turns + 300), beat = 0; act = { k: 0, a: a, turns: turns, down: false }; sound('chop');
      var end = function () { act.k = turns; act.down = true; V.set(draw()); done(); }; if (fx.calm) { end(); return; }
      var tick = function (t) { if (id !== runs || !act || !st.el.isConnected) return; if (t0 == null) t0 = t; var f = Math.min(1, (t - t0) / ms); act.k = turns * (f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f)); while (beat < Math.floor(act.k * 4 + 0.001)) { beat += 1; sound(beat % 4 ? 'tick' : 'ding'); if (beat % 4 === 0) fx.boom(st, 'petal', X0 + beat / 4 * a * U, RY - 2, { n: 8, colors: [col(), '#ffffff'] }); } if (f < 1) { V.set(draw()); window.requestAnimationFrame(tick); } else end(); }; window.requestAnimationFrame(tick);
    };
    var set = function (v) { v = lim(v, 1, top); if (v === d.n) { sound('no'); return; } stop(); sound(v > d.n ? 'pop' : 'tick'); d.n = v; d.moved = true; };
    X.key('less', small(find ? '−' : '◀', find ? 'wheel' : 'flag'), 27, 40, false, find ? 'A smaller wheel' : 'Flag one step back', function () { set(d.n - 1); }, 5.2, 108, 13);
    X.key('more', small(find ? '+' : '▶', find ? 'wheel' : 'flag'), 73, 40, false, find ? 'A bigger wheel' : 'Flag one step on', function () { set(d.n + 1); }, 5.2, 108, 13);
    // hands: drag the flag along the road, or pull the wheel up by its rim
    K.touch(st, { x: 1, y: find ? 26 : 48, w: 98, h: find ? 62 : 47, z: 8, dir: find ? 'v' : 'h', on: function () { return X.started() && !X.won() && !W.on(); }, value: function () { return d.n; },
      at: function () { return act ? null : find ? [X0 + 6 + rad(acrossNow()) * 0.8, RY - rad(acrossNow()) * 1.7 - 1] : [X0 + d.n * U, RY + 5]; },
      want: function (x, y) { return find ? lim(Math.round((RY - y) * PI / U / (find === 'r' ? 2 : 1)), 1, top) : lim(Math.round((x - X0) / U), 1, top); },
      set: function (v) { X.wave += 1; X.say(X.askFor()); set(v); X.draw(); st.changed(); } });
    // poke the hamster: it hops
    if (!find) K.hot(X, 'rider', X0 - 1, RY - 2 * rad(r.A) - 4, 11, 11, 'The hamster on the wheel', function () { hop += 1; sound('yes'); fx.boom(st, 'star', X0, RY - 2 * rad(r.A) - 6, { n: 6 }); });

    var label = function (x, w, t) { var y = RY - w - 0.6; return w > 9.5 ? D.text(x, y + w * 0.52, t, 4.2, ACROSS, 'middle', '#ffffff') : D.text(Math.max(13, x), RY - 2 * w - (find ? 9.4 : 9.2), t, 4.4, ACROSS, 'middle', '#ffffff'); };
    var draw = function () {
      var c = col(), s = rainbow() + bush() + road(), a = act ? act.a : acrossNow(), w = rad(a), k = act ? act.k : 0, x = X0 + k * a * U, won = X.won(), i, line = find ? find : r.by, name = line === 'r' ? 'radius ' + a / 2 : a + ' across';
      if (find) {
        // the stripe that is there, and the wheel in the child's hands
        s += paint(X0, X0 + r.stripe * U, c, RY + 0.2, 3, true) + D.path('M' + X0 + ' ' + (RY + 12) + 'v2.4h' + (r.stripe * U) + 'v-2.4', 'none', 'stroke="' + INK + '" stroke-width=".6"') + D.text(X0 + r.stripe * U / 2, RY + 19, many(r.turns) + ': π × ' + r.stripe, 4.6, INK, 'middle', '#eefbe6');
        if (act) s += paint(X0, x, dark(), RY + 4.2, 3, false); else if (help()) for (i = 0; i < r.turns; i++) s += paint(X0 + i * a * U + 0.3, X0 + (i + 1) * a * U - 0.3, dark(), RY + 4.2, 3, false);
        s += wheel(x, w, k, line, c) + rider(x, w, act && !act.down ? k : 0) + label(x, w, name);
        return s;
      }
      s += ticks();
      if (r.turns > 1 && (full || help()) && (!act || act.down)) { s += paint(X0, X0 + r.A * U, c, RY + 0.2, 3, true) + arcs(won ? r.turns : Math.max(1, Math.floor(d.n / r.A + 0.001))); }
      if (r.turns === 1 && (full || help())) s += three(X0, w, RY + 18.6, r.A);
      if (act) s += paint(X0, x, c, RY + 0.2, 3, true); else if (won) s += paint(X0, X0 + r.stripe * U, c, RY + 0.2, 3, true);
      if (act && !act.down && act.turns > 1) for (i = 1; i <= Math.floor(k + 0.001); i++) s += D.text(X0 + (i - 0.5) * a * U, RY - 3, 'turn ' + i, 3.2, dark(), 'middle', '#ffffff');
      var fxAt = X0 + d.n * U; s += flag(fxAt, 'π × ' + d.n, dark()) + wheel(x, w, k, line, c) + rider(x, w, act && !act.down ? k : 0) + (k && x > fxAt - 16 && x < fxAt + 26 ? '' : label(x, w, name));
      return s;
    };
    // the three pictures. In the second one the wheel really rolls
    var lesson = function (f) {
      var w = 9.4, x0 = 16, c = col(), k = f === 0 ? 0 : f === 2 ? 1 : wet, x = x0 + k * 2 * PI * w, s = bush() + road();
      if (k) s += paint(x0, x, c, RY + 0.2, 3, k > 0.99);
      s += wheel(x, w, k, 'd', c) + rider(x, w, k > 0 && k < 1 ? k : 0) + (f === 1 ? '' : D.text(x, RY - 2 * w - 9.4, 'd', 6, ACROSS, 'middle', '#ffffff')); if (f === 2) for (var i = 0; i < 3; i++) s += D.circ(x0 + (2 * i + 1) * w - 0, RY - w - 0.6, w - 0.4, 'none', 'stroke="' + ACROSS + '" stroke-width=".5" stroke-dasharray="1.4 1.2" opacity=".75"');
      return s + (f === 2 ? three(x0, w, RY + 4.6, 'd') : '');
    };
    var spun = -1, turnOnce = function () { spun = 1; if (fx.calm) { wet = 1; return; } var t0 = null, tick = function (t) { if (!st.el.isConnected || !W.on() || W.at() !== 1) return; if (t0 == null) t0 = t; var f = Math.min(1, (t - t0) / 1500); wet = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f); V.set(lesson(1)); if (f < 1) window.requestAnimationFrame(tick); else sound('ding'); }; wet = 0; window.requestAnimationFrame(tick); };
    // the frame's how-to line at the top turns its page on a tap of the Next key, but that key draws itself anew on every tap and the tap gets lost. One more, for the frame only
    var turnPage = function () { X.sk.after(20, function () { var p = st.sprites.play; if (p) p.el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); }); };
    return {
      begin: turnPage,
      draw: function () {
        if (W.on()) { var f = W.at(); if (f === 1 && spun !== 1) turnOnce(); if (f !== 1) spun = f; V.set(lesson(f)); } else V.set(X.started() ? draw() : bush() + road());
        W.show();
      },
      point: function () { if (W.on() || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; return [d.n < r.ans ? 76 : 30, 114]; },
      miss: function () {
        X.say(find ? 'Off it rolls. Look at its paint!' : 'Off it rolls. Will it stop at the flag?');
        roll(acrossNow(), r.turns, function () { var low = d.n < r.ans; fx.shake(st, 0.9); sound('toot'); X.say(find ? (low ? 'A wheel that small paints a shorter stripe.' : 'Whoa! A wheel that big paints a longer stripe.') : low ? 'It rolled right past the flag!' : 'It stopped before the flag.'); });
        X.later(7000, function () { stop(); X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1; X.say('Off it rolls...'); roll(acrossNow(), r.turns, function () {
          var x = X0 + r.stripe * U; sound('yes'); X.say(end ? 'What a road! Every stripe fits.' : find ? 'That wheel fits the stripe!' : ['Right at the flag!', 'It stops on the spot. The hamster bows.', 'Perfect parking!'][X.index % 3]); hop += 1; fx.punch(st, x, RY, 1.06); fx.boom(st, 'confetti', x, RY - 14, { n: 46, colors: HEX }); fx.boom(st, 'splash', x, RY, { n: 18, colors: [col(), '#ffffff'] }); V.set(draw()); if (end) fx.finale(X, HEX);
        });
      }
    };
  };
})();
