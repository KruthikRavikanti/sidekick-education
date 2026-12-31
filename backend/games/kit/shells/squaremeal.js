/* Sidekick game shell: squaremeal. Square Meal, a very stiff restaurant with one very square guest (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Sir Edgar Square, food critic, eats only perfect squares. His dog is called Cube. Four jobs:
     kind: 'plate', legs: [3, 4]              two square lasagnas, 3 and 4 wide, become ONE square dish: two cuts, two swings. Order the plate for it. 9 + 16 = 25, so 5 wide.
                                              The trap makes itself: 3 + 4 = 7 wide. With cut: true the child also slides the knife to the spot where both cuts are equally long
     kind: 'sauce', legs: [2, 3]              one scoop for each 1 by 1 square of the new dish: 13. The trap makes itself: (2 + 3) squared = 25. The new width need not be whole
     kind: 'second', leg: 5, plate: 13        the plate is there, one lasagna too. How wide is the second one? 12. The trap makes itself: 13 - 5 = 8
     kind: 'box', wedges: [[13, 5, 12], [4, 5, 6]]    2 to 4 wrapped cheese triangles, sides as they are written on the paper. Turn the square corner into the corner of the
                                              lunch box, or give the wedge to the dog. The trap makes itself: only the first two numbers are tested against the last one, so
                                              13, 5, 12 goes to the dog. At least one right triangle must have its longest side NOT at the end
                                              packed: true: the new cook packed it with the very mistake, and the child repairs it
   Whole numbers up to 40 for legs, with a whole plate for 'plate' and 'second'. Wedges up to 70, halves allowed.
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), menu (six emoji: what is on the menu), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, RED = '#d9482b', GREEN = '#4f9450', BRASS = '#c8963e', DARK = '#1f2a2c', serial = 0;
  var T = K.look('squaremeal', { sound: 'pluck|-2', fx: 'chomp', sleek: { bg: ['#fbf3e2', '#efdcb8'], acc: RED, acc2: '#2f6f62', light: true, pattern: 'none', crew: { style: 'crop', gear: 'none', skin: '#8d5a3b', hair: '#1d1a22', top: '#1f2a2c' } },
    art: function (p) { var s = '', i, j, y = p.top + 66, h = p.T - y; for (i = 0; i < 5; i++) s += D.rect(2 + i * 20, p.top + 1, 16, 58, 'none', 0, 'stroke="#e3cb9c" stroke-width=".6"') + D.rect(4 + i * 20, p.top + 3, 12, 54, 'none', 0, 'stroke="#e9d5ac" stroke-width=".4"'); s += D.rect(0, y - 2, 100, 2.4, '#2f6f62'); for (j = 0; j < Math.ceil(h / 10); j++) for (i = 0; i < 10; i++) s += D.rect(i * 10, y + 0.4 + j * 10, 10, 10, (i + j) % 2 ? '#f3e6cb' : '#dcc498'); return s; } });
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, sq = function (v) { return K.nice(f2(v * v)); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var ease = function (k) { return k * k * (3 - 2 * k); };

  // ---- Sir Edgar Square. (x, y) is the bottom middle, 30 tall. mood: flat, wow, yay
  var sir = function (x, y, s, mood) {
    var w = mood === 'wow', j = mood === 'yay', t = D.rect(-10, -13, 20, 13, DARK, 0.6) + D.poly([[-4, -13], [4, -13], [4, -4], [-4, -4]], '#ffffff') + D.rect(-3.4, -12.6, 2.8, 2.8, RED) + D.rect(0.6, -12.6, 2.8, 2.8, RED) + D.rect(-0.7, -12, 1.4, 1.4, '#8f2a16') + D.rect(-0.6, -8, 1.2, 1.2, DARK) + D.rect(-0.6, -5.800, 1.2, 1.2, DARK);
    t += D.rect(-9.6, -22, 2.4, 3.4, '#e0a884') + D.rect(7.2, -22, 2.4, 3.4, '#e0a884') + D.rect(-7.6, -27.6, 15.2, 14.6, '#f0c3a0', 0.5) + D.rect(-7.6, -30, 15.2, 4, '#5a4636', 0.3);
    t += '<g transform="' + (w ? 'rotate(-9) translate(1 .6)' : '') + '">' + D.rect(-6.2, -23.6, 5, 5, '#ffffff', 0, 'stroke="' + DARK + '" stroke-width=".8"') + D.rect(1.2, -23.6, 5, 5, '#ffffff', 0, 'stroke="' + DARK + '" stroke-width=".8"') + D.line(-1.2, -21.6, 1.2, -21.6, DARK, 0.7) + '</g>';
    t += j ? D.path('M-5 -21h2.600M2.400 -21h2.600', 'none', 'stroke="' + DARK + '" stroke-width="1"') : D.rect(-4.4 + (w ? 0 : 0.8), -22 + (w ? 0 : 0.5), w ? 1.9 : 1.6, w ? 1.900 : 1.6, DARK) + D.rect(3 + (w ? 0 : 0.8), -22 + (w ? 0 : 0.5), w ? 1.900 : 1.6, w ? 1.9 : 1.6, DARK);
    t += D.rect(-6, w ? -26.200 : -25.2, 4.600, 0.9, '#5a4636') + D.rect(1.4, w ? -26.2 : -25.2, 4.6, 0.9, '#5a4636') + D.rect(-1, -19.600, 2, 2, '#e0a884') + D.rect(-4, -17.4, 8, 1.5, '#5a4636') + (w ? D.rect(-1.4, -15.7, 2.8, 2.3, '#7a2a1a') : D.rect(-1.700, -15.100, 3.4, 0.7, '#7a2a1a')) + (j ? D.rect(1.7, -15.8, 0.7, 0.8, '#7a2a1a') + D.rect(-7, -18.600, 1.8, 1.8, '#ee9d86') + D.rect(5.2, -18.600, 1.8, 1.8, '#ee9d86') : '');
    return P.at(x, y, s, t);
  };
  // ---- Cube, the dog. (x, y) is the floor under him, 13 tall
  var cube = function (x, y, s, mood) { var b = '#b98350', c = '#8a5a30', t = D.rect(4, -8, 9, 5.4, b) + D.rect(5, -3, 1.8, 3, c) + D.rect(10.4, -3, 1.8, 3, c) + D.rect(12.4, -11, 1.4, 4, b) + D.rect(-4, -9.6, 9.4, 9, P.light(b, 0.1)) + D.rect(-5, -10.6, 2.6, 5, c) + D.rect(3.8, -10.6, 2.6, 5, c) + D.rect(-1.4, -4.6, 3.4, 2, DARK) + (mood === 'yay' ? D.path('M-2.600 -6.600h1.600M1.800 -6.600h1.600', 'none', 'stroke="' + DARK + '" stroke-width=".7"') + D.rect(-0.2, -2.300, 1.6, 2.2, '#ee7a7a') : D.rect(-2.4, -7.4, 1.2, 1.2, DARK) + D.rect(2, -7.4, 1.2, 1.2, DARK)); return P.at(x, y, s, t); };
  var mouse = function (x, y, s) { return P.at(x, y, s, D.path('M-3 -.6q-3 .4 -3.6 -2', 'none', 'stroke="#c99" stroke-width=".5"') + D.oval(0, -2, 3.2, 2.1, '#8b8f98') + D.circ(-1, -4.4, 1.3, '#a9adb6') + D.circ(1.9, -4.5, 1.3, '#a9adb6') + D.circ(2, -2.600, 0.400, DARK) + D.circ(3.2, -1.900, 0.450, '#e88') + D.rect(-1.400, -1.4, 3, 2.1, '#a0522d', 0.3) + D.path('M-.6 -1.400v-.7h1.400v.7', 'none', 'stroke="#a0522d" stroke-width=".4"')); };
  var card = function (x, y, w, h, on) { return D.rect(x + 0.5, y + 0.8, w, h, 'rgba(60,40,10,.18)', 0.8) + D.rect(x, y, w, h, '#fffdf6', 0.8, 'stroke="' + (on || BRASS) + '" stroke-width=".5"'); };

  // ---- the food: squares of a and b side by side on the floor line, cut from the point p to the two far corners, the two cut-off pieces swung by k (0 to 1).
  // Drawn in units with y up. n: that many little squares are under white sauce
  var food = function (a, b, p, k, U, n) {
    var id = 'sm' + (serial += 1), q = a + b, w = f2(0.35 / U * 100) / 100, s = '', i, m = [[[0, 0], [p, 0], [0, a]], [[p, 0], [q, 0], [q, b]], b > 0 ? [[0, a], [p, 0], [q, b], [a, b], [a, a]] : [[0, a], [p, 0], [a, a]]];
    var one = function (x, z, c, from) { var o = D.rect(x, 0, z, z, c), j, g = from; if (n) for (j = 0; j < z * z && j + from < n; j++) o += D.rect(x + j % z + 0.06, z - 1 - Math.floor(j / z) + 0.06, 0.88, 0.88, '#fff7e0'); for (j = 1; j < z; j++) o += '<path d="M' + (x + j) + ' 0V' + z + 'M' + x + ' ' + j + 'H' + (x + z) + '" stroke="#ffe7b0" stroke-opacity=".75" stroke-width="' + w + '"/>'; return o + '<rect x="' + (x + w / 2) + '" y="' + w / 2 + '" width="' + (z - w) + '" height="' + (z - w) + '" fill="none" stroke="rgba(70,25,5,.55)" stroke-width="' + f2(w * 1.6) + '"/>'; };
    if (!(b > 0)) return one(0, a, RED, 0);
    var both = one(0, a, RED, 0) + (b > 0 ? one(a, b, GREEN, a * a) : '');
    for (i = 0; i < 3; i++) s += '<clipPath id="' + id + i + '"><polygon points="' + m[i].map(function (v) { return v.join(); }).join(' ') + '"/></clipPath>';
    var piece = function (i, tr) { return '<g transform="' + tr + '"><g clip-path="url(#' + id + i + ')">' + both + '</g></g>'; };
    return s + piece(2, '') + piece(0, 'rotate(' + 90 * k + ' 0 ' + a + ')') + piece(1, 'rotate(' + -90 * k + ' ' + q + ' ' + b + ')');
  };
  var goodCut = function (r, d) { return !r.cut || d.p === r.b; };

  var DISH = {
    data: function (r) { return { n: 0, p: r.cut ? r.a : r.b }; }, action: function (r) { return r.kind === 'sauce' ? 'Pour it' : 'Serve it'; },
    say: function (r) { return r.kind === 'plate' ? (r.cut ? 'Put the knife where both cuts are equally long, then pull the plate.' : 'Pull the plate as wide as the new dish will be.') : r.kind === 'sauce' ? 'Pull the sauce out of the bottle, scoop by scoop.' : 'Pull the second lasagna wide enough to fill the plate.'; },
    ask: function (r) { return r.kind === 'plate' ? 'He eats one square dish, not two. How wide is its plate?' : r.kind === 'sauce' ? 'One scoop covers a 1 by 1 square. How many cover the new dish?' : 'His plate is ' + r.c + ' wide. One lasagna is ' + r.a + ' wide. How wide is the other?'; },
    win: function (r) { return r.kind === 'plate' ? sq(r.a) + ' + ' + sq(r.b) + ' = ' + sq(r.c) + ' little squares, and that is ' + r.c + ' by ' + r.c + '.' : r.kind === 'sauce' ? sq(r.a) + ' + ' + sq(r.b) + ' = ' + r.ans + '. Nothing was added, nothing was eaten.' : sq(r.c) + ' − ' + sq(r.a) + ' = ' + sq(r.b) + ', and that is ' + r.b + ' by ' + r.b + '.'; },
    why: function (r) { return r.kind === 'second' ? 'Widths do not add up, areas do. The plate holds ' + sq(r.c) + ' little squares. The first dish brings ' + sq(r.a) + '.' : 'Widths do not add up, areas do. There are ' + sq(r.a) + ' and ' + sq(r.b) + ' little squares to eat, not ' + sq(r.a + r.b) + '.'; },
    tell: function (r, d) { if (DISH.trap(r, d)) return null; if (!goodCut(r, d)) return 'One cut is longer than the other, so the sides do not match. Slide the knife.'; return r.kind === 'sauce' ? 'That is ' + d.n + ' scoops. Count the little squares in both dishes.' : r.kind === 'plate' ? 'A plate ' + d.n + ' wide holds ' + sq(d.n) + ' little squares. How many are there to eat?' : 'Now there are ' + sq(r.a) + ' + ' + sq(d.n) + ' = ' + (sq(r.a) + sq(d.n)) + ' little squares. The plate holds ' + sq(r.c) + '.'; },
    how: function (r) { return r.kind === 'plate' ? ['Two cuts, and the cut pieces swing round.', { at: 1, say: 'That makes one square. Pull the plate as wide as it will be.' }] : r.kind === 'sauce' ? ['The two dishes will become one square.', { at: 1, say: 'Pull out one scoop for each little square of it.' }] : ['Both dishes together must fill the plate.', { at: 1, say: 'Pull the second one wide enough.' }]; },
    lesson: function (r) { return r.kind === 'second' ? [{ at: 0, say: 'The plate has room for ' + r.c + ' × ' + r.c + ' = ' + sq(r.c) + ' little squares.' }, { at: 0, say: 'The first dish brings ' + sq(r.a) + '. So ' + sq(r.b) + ' are missing.' }, { at: r.b, say: r.b + ' × ' + r.b + ' = ' + sq(r.b) + '. The second one is ' + r.b + ' wide.' }] : [{ at: 0, say: 'We cut and turn, but we never add or eat anything.' }, { at: 0, say: 'So the new dish has ' + sq(r.a) + ' + ' + sq(r.b) + ' = ' + (sq(r.a) + sq(r.b)) + ' little squares.' }, { at: r.ans, say: r.kind === 'sauce' ? 'One scoop for each of them: ' + r.ans + '.' : r.c + ' × ' + r.c + ' = ' + sq(r.c) + ', so it is ' + r.c + ' wide.' }]; },
    steps: function (r, slip) { var out = [], v = slip ? r.trap : r.ans; while (v > 0) { out.push({ tap: 'more', times: Math.min(12, v) }); v -= 12; } if (r.cut) out.push({ tap: r.b > r.a ? 'kr' : 'kl', times: Math.abs(r.b - r.a) }); return out; },
    check: function (r, d) { return d.n === r.ans && goodCut(r, d); }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, V) { return dish(X, V); }
  };
  var longest = function (w) { return w.indexOf(Math.max.apply(0, w)); }, isRight = function (w) { var m = Math.max.apply(0, w); return Math.abs(w[0] * w[0] + w[1] * w[1] + w[2] * w[2] - 2 * m * m) < 1e-6; };
  // corner k of a wedge lies between side k and side k + 1, so side k + 2 is across. The square corner is across from the longest side
  var corner = function (w) { return isRight(w) ? (longest(w) + 1) % 3 : -1; }, slipOf = function (w) { return isRight(w) && longest(w) === 2 ? 0 : -1; }, pair = function (w) { var m = longest(w); return [w[(m + 1) % 3], w[(m + 2) % 3], w[m]]; };
  var sums = function (w) { var q = pair(w); return [q[0] + '² + ' + q[1] + '² = ' + K.nice(f2(q[0] * q[0] + q[1] * q[1])), q[2] + '² = ' + sq(q[2])]; };
  var KIND = {
    plate: { read: function (o, no) { var a = (o.legs || [])[0], b = (o.legs || [])[1], c = Math.sqrt(a * a + b * b); if (!int(a, 1, 40) || !int(b, 1, 40) || a === b || c % 1) no('needs `legs`, two whole numbers with a whole square, like [3, 4]'); return { a: a, b: b, c: c, ans: c, trap: a + b, cut: !!o.cut, sort: o.cut ? 'cut' : 'plain' }; } },
    sauce: { read: function (o, no) { var a = (o.legs || [])[0], b = (o.legs || [])[1]; if (!int(a, 1, 5) || !int(b, 1, 5) || a === b) no('needs `legs`, two different numbers up to 5'); return { a: a, b: b, c: Math.sqrt(a * a + b * b), ans: a * a + b * b, trap: (a + b) * (a + b), sort: '' }; } },
    second: { read: function (o, no) { var a = o.leg, c = o.plate, b = Math.sqrt(c * c - a * a); if (!int(a, 1, 40) || !int(c, 2, 41) || !int(b, 1, 40) || b === c - a) no('needs `leg` and `plate`, like 5 and 13, with a whole answer'); return { a: a, b: b, c: c, ans: b, trap: c - a, sort: '' }; } },
    box: {
      read: function (o, no) { var w = o.wedges; if (!Array.isArray(w) || w.length < 2 || w.length > 4) no('needs 2 to 4 `wedges`'); w.forEach(function (q) { var m = pair(q); if (q.length !== 3 || q.some(function (v) { return !(v > 0 && v <= 70 && v * 2 % 1 === 0); }) || m[0] + m[1] <= m[2] || longest(q) !== q.lastIndexOf(m[2])) no('needs three real sides up to 70 for a wedge, one of them the longest: ' + q); }); if (!w.some(function (q) { return isRight(q) && longest(q) < 2; })) no('needs a right triangle whose longest side is not written last'); return { w: w, ans: w.map(corner), slip: w.map(slipOf), sort: w.length, packed: o.packed === true }; },
      data: function (r) { return { at: r.packed ? r.slip.slice() : r.w.map(function () { return null; }) }; }, action: function () { return 'Close the box'; },
      say: function () { return 'Tap a wedge to turn it, or swipe it down for the dog.'; },
      ask: function (r) { return r.packed ? 'The new cook packed this one. Is it right? Fix it!' : 'Turn every square corner into a corner of his lunch box.'; },
      win: function (r) { var q = pair(r.w.filter(function (w) { return isRight(w) && longest(w) < 2; })[0]); return q[0] + '² + ' + q[1] + '² = ' + q[2] + '². The longest side lies across from the square corner.'; },
      why: function (r) { var w = r.w.filter(function (q) { return isRight(q) && longest(q) < 2; })[0], q = pair(w); return 'In ' + w.join(', ') + ' the longest side is ' + q[2] + '. So test ' + q[0] + '² + ' + q[1] + '² against ' + q[2] + '².'; },
      tell: function (r, d) { if (KIND.box.trap(r, d)) return null; var i; for (i = 0; i < r.w.length; i++) if (d.at[i] !== r.ans[i]) { var w = r.w[i], q = pair(w); if (r.ans[i] < 0) return 'With ' + w.join(', ') + ': ' + sums(w)[0] + ', but ' + sums(w)[1] + '. No square corner.'; if (d.at[i] < 0) return 'Try ' + w.join(', ') + ' again. ' + q[2] + ' is the longest side, so it stands alone.'; return 'In ' + w.join(', ') + ' the longest side is ' + q[2] + '. The square corner is across from it.'; } return null; },
      how: function (r) { return ['Tap a wedge, and the next corner turns down.', { at: 1, say: 'Swipe it down if no corner is square. The dog takes it.' }]; },
      lesson: function (r) { var i, j = 0, k, all = KIND.box.steps(r).length; for (i = 0; i < r.w.length; i++) if (isRight(r.w[i]) && longest(r.w[i]) < 2) break; var w = r.w[i], q = pair(w); for (k = 0; k < i; k++) j += r.ans[k] < 0 ? 1 : r.ans[k] + 1; if (r.packed) j = 0; return [{ at: j, say: 'Find the longest side first, wherever it is written. In ' + w.join(', ') + ' it is ' + q[2] + '.' }, { at: j, say: 'Test the other two: ' + sums(w)[0] + ', and ' + sums(w)[1] + '. A square corner!' }, { at: r.packed ? all : j + r.ans[i] + 1, say: 'That corner is where ' + q[0] + ' and ' + q[1] + ' meet, across from ' + q[2] + '.' }]; },
      steps: function (r, slip) { var out = []; if (r.packed) { if (slip) return r.slip[0] < 0 ? [{ tap: 'dog0', times: 2 }] : [{ tap: 'turn0', times: 3 }]; r.ans.forEach(function (v, i) { var s = r.slip[i]; if (v === s) return; if (s < 0 || v < 0) out.push({ tap: 'dog' + i }); var k = v < 0 ? 0 : s < 0 ? v + 1 : (v - s + 3) % 3; if (k) out.push({ tap: 'turn' + i, times: k }); }); return out; } (slip ? r.slip : r.ans).forEach(function (v, i) { out.push(v < 0 ? { tap: 'dog' + i } : v ? { tap: 'turn' + i, times: v + 1 } : { tap: 'turn' + i }); }); return out; },
      check: function (r, d) { return r.ans.every(function (v, i) { return d.at[i] === v; }); }, trap: function (r, d) { return r.slip.every(function (v, i) { return d.at[i] === v; }); }, ready: function (r, d) { return d.at.every(function (v) { return v !== null; }); },
      scene: function (X, V) { return box(X, V); }
    }
  };
  ['plate', 'sauce', 'second'].forEach(function (k) { KIND[k] = Object.assign({}, DISH, KIND[k]); });

  // ==================================================================== two dishes become one
  function dish(X, V) {
    var r = X.r, d = X.d, st = X.stage, kind = r.kind, two = kind === 'second', X0 = 34, BY = 88, all = two ? r.a + r.c : r.a + r.b, U = 61 / all, cap = kind === 'sauce' ? r.trap + 6 : two ? r.c : Math.floor(63 / U), SU = 61 / cap, run = 0, ph = 'cook', k = 0, lay = 0, mood = '';
    var B = function () { return two ? d.n : r.b; }, cutAt = function () { return two ? d.n : d.p; };
    var back = function () { if (ph !== 'cook') { run += 1; ph = 'cook'; k = 0; lay = 0; mood = ''; } };
    var set = function (by) { return function () { back(); var v = d.n + by; if (v < 0 || v > cap) { sound('no'); return; } d.n = v; d.moved = true; sound(kind === 'sauce' ? 'pop' : 'tick'); }; }, knife = function (by) { return function () { back(); var v = d.p + by; if (v < 1 || v > all - 1) { sound('no'); return; } d.p = v; d.moved = true; sound('chop'); }; };
    X.key('less', '−', 66, 15, false, kind === 'sauce' ? 'One scoop less' : 'One narrower', set(-1), 7, 113, 11.5); X.key('more', '+', 86, 20, true, kind === 'sauce' ? 'One scoop more' : 'One wider', set(1), 7, 113, 11.5);
    if (r.cut) { X.key('kl', '◀', 10, 15, false, 'Slide the knife to the left', knife(-1), 5, 113, 11.5); X.key('kr', '▶', 27, 15, false, 'Slide the knife to the right', knife(1), 5, 113, 11.5); }
    var on = function () { return X.started() && !X.won() && ph === 'cook'; }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    if (two) K.touch(st, { x: 31, y: 26, w: 69, h: 64, z: 12, on: on, value: function () { return d.n; }, want: function (px) { return clip(Math.round((px - X0) / U) - r.a, 1, cap); }, inc: 'more', dec: 'less', at: function () { return [Math.min(95, X0 + (r.a + d.n) * U + 1), BY - Math.max(6, d.n * U / 2)]; } });
    else K.touch(st, { x: 31, y: 94, w: 69, h: 12.5, z: 12, on: on, value: function () { return d.n; }, want: function (px) { return clip(Math.round((px - X0) / (kind === 'sauce' ? SU : U)), 0, cap); }, inc: 'more', dec: 'less', at: function () { return [Math.min(95.5, X0 + d.n * (kind === 'sauce' ? SU : U) + 1), 99]; } });
    // a poke at the food: the two cut pieces lift a little and fall back. So a child sees what will swing, and not how wide it gets
    if (!two) K.touch(st, { x: 31, y: 28, w: 69, h: r.cut ? 33 : 62, z: 11, on: on, start: function () { var me = run; sound('chop'); tween(X, 800, function (t) { if (me !== run || ph !== 'cook') return; k = t < 1 ? Math.sin(t * Math.PI) * 0.17 : 0; paint(); }); } });
    if (r.cut) K.touch(st, { x: 31, y: 62, w: 69, h: 31.5, z: 12, on: on, value: function () { return d.p; }, want: function (px) { return clip(Math.round((px - X0) / U), 1, all - 1); }, inc: 'kr', dec: 'kl' });
    var wall = function () { var s = '', i, n = X.memo.meals || 0; for (i = 0; i < 4; i++) { var x = 3.5 + (i % 2) * 13, y = 27 + Math.floor(i / 2) * 11.5; s += D.rect(x, y, 10.6, 10, i < n ? '#fffdf6' : 'rgba(255,253,246,.45)', 0, 'stroke="' + BRASS + '" stroke-width=".8"'); if (i < n) s += D.poly([[x + 3.3, y + 2], [x + 8, y + 3], [x + 7, y + 7.8], [x + 2.300, y + 6.8]], i % 2 ? GREEN : RED, 'stroke="#fff" stroke-width=".4"'); } return s; };
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var won = X.won(), help = X.help || X.demo, s = wall(), b = B(), p = cutAt(), i, cook = ph === 'cook' && !won, zo = 1 - k * (1 - Math.min(1, 60 / U / Math.max(r.a + p, r.a + 2 * b - p, 1))); ['less', 'more', 'kl', 'kr'].forEach(function (id) { var sp = st.sprites[id]; if (sp) { if (cook) sp.show(); else sp.hide(); } });
      s += sir(16, 80, 0.92, mood) + D.rect(2, 79, 28, 2.4, '#ffffff') + D.rect(3, 81.4, 26, 8, '#f4ead6') + [0, 1, 2, 3, 4, 5].map(function (j) { return D.rect(3 + j * 4.4, 81.400, 2.2, 8, 'rgba(217,72,43,.16)'); }).join('') + cube(13, 104, 1, mood === 'wow' && ph === 'done' ? 'yay' : '');
      if (ph === 'table' || (ph === 'done' && lay)) { V.set(s + table()); return; }
      s += D.rect(31.5, 25.5, 67.5, 66, '#c58b52', 1.4) + D.rect(31.5, 25.5, 67.5, 66, 'none', 1.4, 'stroke="#8a5a2a" stroke-width=".8"') + [36, 49, 61, 74].map(function (y) { return D.path('M35 ' + y + 'q18 1.800 30 0t31 .5', 'none', 'stroke="#a8713c" stroke-width=".4" opacity=".7"'); }).join('');
      s += '<g transform="translate(' + X0 + ' ' + BY + ') scale(' + f2(U * zo) + ' ' + -f2(U * zo) + ')">' + food(r.a, b, p, k, U, ph === 'cook' ? 0 : kind === 'sauce' ? d.n : 0) + '</g>';
      var at = function (x, y) { return [X0 + x * U * zo, BY - y * U * zo]; }, A0 = at(0, r.a), P0 = at(p, 0), Q0 = at(r.a + b, b);
      if (cook) {
        // both widths, and the two cuts
        s += D.text(X0 + r.a * U / 2, BY - r.a * U - 1.6, r.a, 5.4, '#ffffff', 'middle', '#5a2d10') + (two ? D.text(X0 + (r.a + Math.max(b, 1.2) / 2) * U, BY - Math.max(b * U, 15) - 1.6, d.n || '?', 5.4, '#ffe08a', 'middle', '#5a2d10') : D.text(X0 + (r.a + b / 2) * U, BY - b * U - 1.6, b, 5.4, '#ffffff', 'middle', '#5a2d10'));
        if (!two || b > 0) s += D.line(P0[0], P0[1], A0[0], A0[1], '#ffffff', 0.8, 'stroke-dasharray="1.700 1.200"') + (b > 0 ? D.line(P0[0], P0[1], Q0[0], Q0[1], '#ffffff', 0.8, 'stroke-dasharray="1.700 1.200"') : '');
        if (help) { s += D.text(X0 + r.a * U / 2, BY - r.a * U / 2 + 2.500, sq(r.a), 6.5, '#ffffff', 'middle', '#7a2512'); if (b) s += D.text(X0 + (r.a + b / 2) * U, BY - b * U / 2 + 2.5, sq(b), 6.5, '#ffffff', 'middle', '#24532a'); }
        if (r.cut) s += D.path('M' + P0[0] + ' ' + (BY + 0.2) + 'l-1.300 2.200v2.600h2.600v-2.600z', '#e8eef0', 'stroke="#6d7d84" stroke-width=".4"') + D.rect(P0[0] - 5.500, BY + 2.700, 11, 2.900, DARK, 1) + D.path('M' + (P0[0] - 3.500) + ' ' + (BY + 3.400) + 'l-.9 .75.9 .75M' + (P0[0] + 3.500) + ' ' + (BY + 3.400) + 'l.9 .75-.9 .75', 'none', 'stroke="#ffffff" stroke-width=".5"');
        else s += D.rect(31.500, BY, 67.500, 0.500, '#8a5a2a');
        // the plate from the side, in the scale of the board. Or the sauce
        if (kind === 'sauce') { s += D.rect(X0 - 1, 96, 63, 6, 'rgba(255,253,246,.8)', 3, 'stroke="' + BRASS + '" stroke-width=".4"') + D.rect(X0 - 1, 96, 1 + d.n * SU, 6, '#fff1c4', 3, 'stroke="#d8b45a" stroke-width=".5"'); for (i = 1; i < d.n; i++) s += D.line(X0 + i * SU, 97, X0 + i * SU, 101, '#d8b45a', 0.25); }
        else { var w = (two ? r.c : d.n) * U; s += D.rect(X0, 98.600, w, 1.300, '#ffffff', 0.600, 'stroke="#8fa0a6" stroke-width=".4"') + D.poly([[X0 + w * 0.12, 99.900], [X0 + w * 0.88, 99.900], [X0 + w * 0.800, 101.600], [X0 + w * 0.200, 101.600]], '#dfe6e8', 'stroke="#8fa0a6" stroke-width=".3"'); for (i = 0; i <= (two ? r.c : d.n); i++) s += D.line(X0 + i * U, 96.800, X0 + i * U, 98, '#8a6a3a', 0.300); }
        s += card(38, 107.500, 17, 11.500, RED) + (kind === 'second' ? K.txt(46.500, 112, 'plate', 3.200, T.soft) + K.txt(46.500, 117.300, r.c + ' wide', 4.200, DARK) : K.txt(46.500, 112, kind === 'sauce' ? 'scoops' : 'plate', 3.200, T.soft) + K.txt(46.500, 117.300, (d.n || '?') + (kind === 'sauce' ? '' : ' wide'), kind === 'sauce' ? 5 : 4.200, RED));
      } else if (k >= 1) {
        var ok = p === b; if (ok) s += D.poly([at(b, 0), at(0, r.a), at(r.a, r.a + b), at(r.a + b, b)], 'none', 'stroke="#fff3c4" stroke-width="1" class="k-pop"');
        if (kind === 'sauce' && ok) { if (d.n > r.ans) { var m = Math.min(1, (d.n - r.ans) / r.ans); var fy = 97 - 6 * m; s += cube(14, fy + 2, 1.1, 'yay') + D.path('M-2 ' + f2(fy) + 'q8 -4 17 0t17 0 17 0 17 0 17 0 17 0v30h-104z', '#fff1c4', 'stroke="#d8b45a" stroke-width=".6"') + D.text(66, 99, d.n - r.ans + ' scoops too many', 4.200, DARK, 'middle', '#fff1c4'); } else s += card(48, 95.500, 36, 8) + K.txt(66, 101.200, d.n < r.ans ? r.ans - d.n + ' squares are dry' : sq(r.a) + ' + ' + sq(b) + ' = ' + r.ans, 4.400, DARK); }
      }
      V.set(s);
    }
    // from above: the new square on the plate, both to the same scale
    function table() {
      var b = B(), c = Math.sqrt(r.a * r.a + b * b), W = two ? r.c : d.n, S = 60 / Math.max(W, c), cx = 65, cy = 59, s = D.rect(31.5, 25.5, 67.5, 67, '#2f6f62', 1.4), i, th = Math.atan2(b, r.a) * 57.29578, e = 1 - Math.pow(1 - lay, 3), w = W * S;
      s += D.rect(cx - w / 2 - 0.4, cy - w / 2 + 1, w + 0.8, w + 0.8, 'rgba(0,0,0,.25)', 1) + D.rect(cx - w / 2, cy - w / 2, w, w, '#ffffff', 0.600, 'stroke="#b8c6ca" stroke-width=".6"'); for (i = 1; i < W; i++) s += D.line(cx - w / 2 + i * S, cy - w / 2, cx - w / 2 + i * S, cy + w / 2, '#d5dee0', 0.25) + D.line(cx - w / 2, cy - w / 2 + i * S, cx + w / 2, cy - w / 2 + i * S, '#d5dee0', 0.25);
      s += '<g opacity="' + f2(Math.min(1, e * 1.5)) + '" transform="translate(' + cx + ' ' + f2(cy - (1 - e) * 24) + ') scale(' + f2(S) + ' ' + -f2(S) + ') rotate(' + f2(-th * e) + ') translate(' + -(r.a + b) / 2 + ' ' + -(r.a + b) / 2 + ')">' + food(r.a, b, b, 1, S, 0) + '</g>';
      if (lay >= 1) { s += card(33, 95, 64, 9) + K.txt(65, 101.200, sq(r.a) + ' + ' + sq(b) + ' = ' + (sq(r.a) + sq(b)) + (X.won() ? ' = ' + r.c + ' × ' + r.c : ', plate: ' + sq(W)), 4.300, DARK); if (Math.abs(W - c) > 1e-6 && W > c) s += K.txt(cx, cy + w / 2 - (w - c * S) / 4 + 1.200, 'nothing here', Math.min(3.800, (w - c * S) / 2.600), '#7d9096'); }
      return s;
    }
    var serve = function (then) { var me = run += 1, ok = cutAt() === B(); ph = 'swing'; k = 0; lay = 0; mood = ''; sound('chop'); tween(X, 900, function (t) { if (me !== run) return; k = ease(t); paint(); }, function () { if (me !== run) return; k = 1; sound('pop'); if (!ok || kind === 'sauce') { ph = 'done'; mood = X.won() ? 'yay' : 'wow'; paint(); then(ok); return; } ph = 'table'; tween(X, 520, function (t) { if (me !== run) return; lay = t; paint(); }, function () { if (me !== run) return; lay = 1; ph = 'done'; mood = X.won() ? 'yay' : 'wow'; paint(); sound('ding'); then(ok); }); }); };
    return { draw: paint,
      point: function () { if (ph !== 'cook' || (d.moved && !X.help)) return null; if (!X.help) return X.teach >= 2 ? (two ? [X0 + r.a * U + 6, BY - 1] : [X0 + 5, 104]) : null; if (r.cut && d.p !== r.b) return d.p < r.b ? [30, 119] : [13, 119]; return d.n < r.ans ? [89, 119] : d.n > r.ans ? [69, 119] : null; },
      miss: function () {
        serve(function (ok) { sound('no'); fx.shake(st, 0.8); if (!ok) { X.say('It has ears. He does not eat things with ears.'); return; }
          if (kind === 'sauce') { fx.boom(st, 'splash', 66, 92, { n: 24, colors: ['#fff1c4', '#ffe08a'] }); X.say(d.n > r.ans ? 'Sauce everywhere. The dog has learned to swim.' : 'Some of it is dry. He put his fork down, very slowly.'); return; }
          var c = Math.sqrt(r.a * r.a + B() * B()), W = two ? r.c : d.n; if (W > c) X.say(two ? '"Is this dinner, or a stamp on a letter?"' : '"Is this a plate, or a parking lot?"'); else { fx.boom(st, 'smoke', 65, 92, { n: 10 }); X.say('It hangs over the edge. Cube says thank you.'); } });
        X.later(7600, function () { back(); X.say(X.askFor()); });
      },
      win: function () { serve(function () { fx.boom(st, 'confetti', 65, 60, { n: 34, colors: [RED, GREEN, BRASS, '#ffffff'] }); fx.boom(st, 'star', 16, 55, { n: 8 }); }); X.say(['"Square." That is his highest praise.', 'He smiled. About one millimeter.', '"Four corners. I counted twice."', 'He wrote one word in his notebook: "Yes."', '"The squarest meal of my life."'][X.solo ? 4 : Math.min(3, X.memo.meals || 0)]); if (!X.demo) X.memo.meals = (X.memo.meals || 0) + 1; if (X.solo) X.sk.after(2400, function () { fx.finale(X, [RED, GREEN, BRASS, '#ffffff']); }); } };
  }

  // ==================================================================== a lunch box with square corners
  function box(X, V) {
    var r = X.r, d = X.d, st = X.stage, n = r.w.length, big = n === 2, CH = big ? 34 : 30.5, run = 0, ph = 'pack', open = 0, spin = r.w.map(function (w, i) { return d.at[i] === null ? -0.75 : d.at[i]; }), R = 15;
    var cell = function (i) { return [i % 2 ? 50.800 : 3.200, 27 + Math.floor(i / 2) * (CH + 0.800)]; }, foot = function (i) { var c = cell(i); return [c[0] + 3.400, c[1] + CH - 3]; }, FY = big ? 107 : 112;
    var back = function () { if (ph !== 'pack') { run += 1; ph = 'pack'; open = 0; } };
    var roll = function (i, to, then) { var from = spin[i], me = {}; spin.me = spin.me || []; spin.me[i] = me; tween(X, 230, function (t) { if (spin.me[i] !== me) return; spin[i] = from + (to - from) * ease(t); paint(); }, then); };
    if (r.packed) setTimeout(function () { if (st.el && st.el.isConnected) st.changed(); }, 60);   // it is packed already, so it can be closed at once
    var bowl = [big ? 60 : 59, FY - 3], carry = null, low = 29 + Math.ceil(n / 2) * (CH + 0.800);
    r.w.forEach(function (w, i) {
      var c = cell(i), q = foot(i), turn = function (by) { return function () { back(); var was = d.at[i]; if (was === -1) { d.at[i] = null; spin[i] = -0.75; sound('pop'); return; } var to = was === null ? (by > 0 ? 0 : 2) : (was + by + 3) % 3; d.at[i] = to; d.moved = true; sound('tick'); if (was === null && by < 0) spin[i] = 2.25; if (was !== null && by > 0 && to === 0) spin[i] -= 3; if (was !== null && by < 0 && to === 2) spin[i] += 3; roll(i, to); }; };
      K.hot(X, 'turn' + i, q[0] + 10, q[1] - 10, 17, 17, 'Turn the wedge ' + w.join(', '), turn(1)); K.hot(X, 'back' + i, q[0] + 24, q[1] - 12, 9.600, 9.600, 'Turn it the other way', turn(-1));
      K.hot(X, 'dog' + i, c[0] + 40, q[1] - 3.500, 10, 10, 'Give the wedge to the dog, or take it back', function () { back(); if (d.at[i] === -1) { d.at[i] = null; spin[i] = -0.75; sound('pop'); return; } d.at[i] = -1; d.moved = true; sound('chop'); fx.fly(st, '🧀', [q[0] + 11, q[1] - 11], bowl, { size: 11, ms: 420, high: 10 }); });
      var el = K.touch(st, { x: c[0], y: c[1], w: 46, h: CH, z: 12, on: function () { return X.started() && !X.won() && ph === 'pack'; }, left: 'back' + i, right: 'turn' + i, up: 'back' + i, down: 'dog' + i, tap: function (px, py) { if (d.at[i] === -1) return 'dog' + i; if (px > c[0] + 34 && py > q[1] - 10) return 'dog' + i; return px < q[0] + 28 && py > q[1] - 28 ? 'turn' + i : null; } });
      // a wedge can be carried down to the dog, whichever way the finger goes
      if (el) { var at = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
        el.addEventListener('pointerdown', function (e) { carry = X.started() && !X.won() && ph === 'pack' && d.at[i] !== -1 ? { i: i, from: at(e), to: at(e) } : null; });
        el.addEventListener('pointermove', function (e) { if (carry) { carry.to = at(e); paint(); } });
        el.addEventListener('pointerup', function (e) { var c2 = carry; carry = null; if (c2 && at(e)[1] > low) { e.stopImmediatePropagation(); st.sprites['dog' + i].el.click(); } else if (c2) paint(); }, true); el.addEventListener('pointercancel', function () { carry = null; paint(); }); }
    });
    // a wedge in its paper: all three corners look the same. turn t: corner t points into the corner of the box
    var parcel = function (i, t) {
      var q = foot(i), w = r.w[i], cx = q[0] + R * 0.707, cy = q[1] - R * 0.707, at = function (deg, rad) { return [cx + rad * Math.cos(deg * 0.0174533), cy - rad * Math.sin(deg * 0.0174533)]; }, s = '', k, lx = 99, ly = 0, base = 225 - 120 * t, id = 'sp' + (serial += 1), v; [0, 1, 2].forEach(function (j) { var p = at(base + 120 * j, R); lx = Math.min(lx, p[0]); ly = Math.max(ly, p[1]); }); cx += q[0] - lx; cy += q[1] - ly; v = [0, 1, 2].map(function (j) { return at(base + 120 * j, R); });
      s += '<clipPath id="' + id + '"><polygon points="' + v.map(function (p) { return f2(p[0]) + ',' + f2(p[1]); }).join(' ') + '"/></clipPath>' + D.poly(v, '#fff6e0', 'stroke="#b98a4a" stroke-width="1"') + '<g clip-path="url(#' + id + ')"><g transform="rotate(' + f2(-base) + ' ' + f2(cx) + ' ' + f2(cy) + ')">'; for (k = -4; k < 5; k++) s += D.rect(cx - 17, cy + k * 3.600, 34, 1.500, 'rgba(217,72,43,.16)') + D.rect(cx + k * 3.600, cy - 17, 1.500, 34, 'rgba(217,72,43,.16)'); s += '</g></g>' + D.poly(v, 'none', 'stroke="#b98a4a" stroke-width=".8"');
      // corner j lies between side j and side j + 1: going down from it lies side j, up from it side j + 1
      for (k = 0; k < 3; k++) { var m = at(base + 120 * k - 60, 5.300); s += D.text(m[0], m[1] + 1.700, w[k], String(w[k]).length > 2 ? 4 : 4.800, DARK, 'middle', '#fffaf0'); } return s;
    };
    // the real shape, to scale, with corner k in the corner of the box
    var real = function (i, o) {
      var q = foot(i), w = r.w[i], k = d.at[i], u = w[k], v = w[(k + 1) % 3], a = w[(k + 2) % 3], co = (u * u + v * v - a * a) / (2 * u * v), an = Math.acos(Math.max(-1, Math.min(1, co))), vx = v * Math.cos(an), vy = v * Math.sin(an), sc = Math.min(38 / Math.max(u, vx, u - vx), (CH - 7) / vy), fit = Math.abs(co) < 1e-9, A = [q[0], q[1]], B = [q[0] + u * sc, q[1]], C = [q[0] + vx * sc, q[1] - vy * sc], s = '', g = P.grad(['#ffd968', '#f2ab2e']);
      s += g.def + '<g transform="translate(0 ' + f2((1 - o) * -10) + ')" opacity="' + f2(o) + '">' + D.poly([A, B, C], g.url, 'stroke="#b9741a" stroke-width=".7"') + [[0.3, 0.22, 1.300], [0.55, 0.18, 0.9], [0.25, 0.5, 0.9]].map(function (h) { return D.circ(A[0] + (B[0] - A[0]) * h[0] + (C[0] - A[0]) * h[1], A[1] + (C[1] - A[1]) * h[1], h[2], '#d98e1e', 'opacity=".55"'); }).join('') + '</g>';
      if (o < 1) return s; if (fit) return s + D.path('M' + q[0] + ' ' + (q[1] - 4) + 'h4v4', 'none', 'stroke="#ffffff" stroke-width=".9"'); if (co <= 0) return s; var ms = Math.max(0.6, Math.min(1, vx * sc / 9)), mx = Math.max(3.4 * ms, vx * sc * 0.8 - 3 * ms); return s + mouse(q[0] + mx, Math.max(q[1] - CH + 9, q[1] - Math.min(mx, vx * sc) * Math.tan(an)), ms);
    };
    var held = function (i) { return carry && carry.i === i && Math.hypot(carry.to[0] - carry.from[0], carry.to[1] - carry.from[1]) > 3; };
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var won = X.won(), help = X.help || X.demo, s = '', i, pack = ph === 'pack' && !won, seen = open >= 1, rows = Math.ceil(n / 2), H = rows * (CH + 0.800), given = d.at.filter(function (v) { return v === -1; }).length, lost = r.ans.some(function (v, j) { return v >= 0 && d.at[j] === -1; });
      s += D.rect(1.600, 25.400, 96.800, H + 2.400, '#9fb2b8', 1.600, 'stroke="#5f7278" stroke-width=".8"');
      for (i = 0; i < rows * 2; i++) {
        var c = cell(i), q = foot(i); s += D.rect(c[0], c[1], 46, CH, '#e9f0f1', 0.300) + D.path('M' + c[0] + ' ' + (c[1] + CH) + 'V' + c[1] + 'h46', 'none', 'stroke="#7f949b" stroke-width=".7"'); if (i >= n) { s += sir(c[0] + 23, c[1] + CH, 0.900, seen ? (won ? 'yay' : 'wow') : ''); continue; }
        s += D.path('M' + (q[0] - 0.700) + ' ' + (c[1] + 3) + 'V' + (q[1] + 0.700) + 'H' + (c[0] + 44), 'none', 'stroke="#2f6f62" stroke-width="1.400"') + D.path('M' + (q[0] - 0.7) + ' ' + (q[1] - 3) + 'h3.700v3.700', 'none', 'stroke="#2f6f62" stroke-width=".5"');
        if (d.at[i] === -1) s += seen ? (r.ans[i] < 0 ? K.txt(c[0] + 21, c[1] + CH / 2 + 8, 'for the dog', 4, T.soft) : K.txt(c[0] + 23, c[1] + CH / 2 + 8, 'That one fits!', 4.200, RED)) : K.txt(c[0] + 21, c[1] + CH / 2 + 3, 'for the dog', 4, T.soft); else s += pack ? (held(i) ? '' : parcel(i, spin[i])) : real(i, ease(open));
        s += card(c[0] + 17, c[1] + 1.300, 27.500, 6.600, seen ? (d.at[i] === r.ans[i] ? '#2f6f62' : RED) : BRASS) + K.txt(c[0] + 30.700, c[1] + 6.200, r.w[i].join(', '), 4.300, DARK);
        if (seen || (help && d.at[i] !== -1)) sums(r.w[i]).forEach(function (t, j) { s += D.text(c[0] + 45, c[1] + 11.800 + j * 4, t, 3.100, '#2f6f62', 'end', '#e9f0f1'); });
        if (pack) s += D.rect(c[0] + 35.500, q[1] - 8.500, 9.300, 8.600, '#fffdf6', 1.400, 'stroke="' + (d.at[i] === -1 ? RED : BRASS) + '" stroke-width=".7"') + cube(c[0] + 38, q[1] - 1.200, 0.480, '');
      }
      // the dog, his square bowl, and whoever waits
      if (n !== 3) s += sir(big ? 22 : 20, FY + (big ? 2 : 1), big ? 1.050 : 0.560, seen ? (won ? 'yay' : 'wow') : ''); s += D.rect(bowl[0] - 8, FY - 5, 16, 5, '#2f6f62', 0.400) + K.txt(bowl[0], FY - 1.200, 'CUBE', 3.600, '#ffffff'); for (i = 0; i < given; i++) s += D.poly([[bowl[0] - 7.500 + i * 3.600, FY - 5], [bowl[0] - 1.500 + i * 3.600, FY - 5], [bowl[0] - 5 + i * 3.600 + (i % 2) * 2, FY - 10]], '#fff6e0', 'stroke="#b98a4a" stroke-width=".5"'); s += cube(big ? 80 : 78, FY, big ? 1.300 : 1.050, given || seen ? 'yay' : ''); if (pack && carry && held(carry.i)) s += '<g transform="translate(' + f2(carry.to[0] - carry.from[0]) + ' ' + f2(carry.to[1] - carry.from[1]) + ')">' + parcel(carry.i, spin[carry.i]) + '</g>'; V.set(s);
    }
    var close = function (then) { var me = run += 1; ph = 'open'; open = 0.001; sound('toot'); tween(X, 700, function (t) { if (me !== run) return; open = Math.max(0.001, t); paint(); }, function () { if (me !== run) return; open = 1; paint(); then(); }); };
    return { draw: paint,
      point: function () { if (ph !== 'pack') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [foot(0)[0] + 14, foot(0)[1] - 3] : null; for (var i = 0; i < n; i++) if (d.at[i] !== r.ans[i]) return r.ans[i] < 0 ? [cell(i)[0] + 43, foot(i)[1] + 2] : [foot(i)[0] + 14, foot(i)[1] - 3]; return null; },
      miss: function () { close(function () { sound('no'); fx.shake(st, 0.7); var in_ = r.w.some(function (w, i) { return d.at[i] >= 0 && d.at[i] !== r.ans[i]; }); X.say(in_ ? 'A crack! A mouse moves in, with a suitcase.' : 'Cube got one that fits the box. He is not sorry.'); }); X.later(7600, function () { back(); X.say(X.askFor()); }); },
      win: function () { close(function () { fx.boom(st, 'confetti', 50, 50, { n: 36, colors: [RED, GREEN, BRASS, '#ffffff'] }); sound('yes'); }); X.say(['Click. The lid shuts. He pats it, once.', '"No cracks. No mice. No comment."', 'He carries it level, like a trophy.', 'The mouse reads the sign: no vacancy.', '"Even my lunch has corners."'][X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) X.sk.after(2300, function () { fx.finale(X, [RED, GREEN, BRASS, '#ffffff']); }); } };
  }

  S.shell.add('squaremeal', function (spec) {
    var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('squaremeal', spec, {
      picks: ['🍅', '🧀', '🌽', '🥕', '🍄', '🥦'], pickKey: 'menu', pickLabel: 'This is on the menu', lines: ['What is on the menu?', 'It is still round. Tap 3 times.'], intro: 'Pick what goes in. Then make it square!', pickY: 106,
      hostLabel: 'The waiter', emoji: '🍽️', done: 'His review: "Square."', last: 'Last course. The kitchen is quiet now.', askSize: 4.200, cheerAt: [66, 30],
      read: function (o, nm) { var no = function (t) { fail('squaremeal', nm + ' ' + t); }, r; if (!KIND[o.kind]) no('needs `kind`: ' + Object.keys(KIND).join(', ')); r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; }, height: function (G) { return G.r.kind === 'box' ? 115 : 121; }, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), why: of('why'), how: of('how'), lesson: of('lesson'), win: of('win'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        // the warm-up: a round lasagna gets a corner knocked in with every tap, until it is square enough for him
        var toy = function (k) { var rx = [15, 10, 5, 0.600][k], m = k === 3 ? 'yay' : ''; return '<svg viewBox="-36 -34 72 68" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.rect(-17, -8, 34, 34, '#ffffff', 1, 'stroke="#b8c6ca" stroke-width=".7"') + D.rect(-15, -6, 30, 30, RED, rx, 'stroke="#7a2512" stroke-width="1"') + [-8, 0, 8].map(function (v) { return D.line(v, k === 3 ? -5 : -2, v, k === 3 ? 23 : 20, '#ffe7b0', 0.500) + D.line(k === 3 ? -14 : -11, v + 9, k === 3 ? 14 : 11, v + 9, '#ffe7b0', 0.500); }).join('') + D.pic(X.pick(), 0, 9, 13) + sir(-24, 27, 0.900, m) + cube(24, 27, 1, m) + '</svg>'; };
        X.play({ html: toy(0), w: 72, h: 68, x: 50, y: 66, label: 'Make it square', hand: [56, 86], onTap: function (k, sp) { sp.set({ html: toy(k), w: 72, h: 68 }); fx.boom(X.stage, 'spark', 50, 76, { n: 14, colors: ['#ffe7b0', RED] }); } });
        var V0 = K.view(X, 0, 24, 100, 97, 2, true), V = K.view(X, 0, 24, 100, X.r.kind === 'box' ? 91 : 97, 3), sc = KIND[X.r.kind].scene(X, V), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? D.rect(6, 88, 88, 2.500, '#ffffff') + D.rect(8, 90.500, 84, 7, '#f4ead6') + sir(50, 88, 2, '') + cube(80, 88, 1.500, '') : ''); draw(); };
        sc.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 72, h: 68 }); }; return sc;
      }
    });
  });
}());
