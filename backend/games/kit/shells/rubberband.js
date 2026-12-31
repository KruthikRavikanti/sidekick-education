/* Sidekick game shell: rubberband. The Rubber Band, a boy band from 1998 that shares ONE very long elastic sweater (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Two jobs, two pictures:
     kind: 'stretch', x: [1, 2, 4], y: [3, 6, 12]       every singer looks out of a hole of the sweater (x) and has a spotlight on the stage (y). The child puts the left end
                                of the sweater on the nail at 0 or carries it somewhere else, and pulls the right end. Pulling multiplies all of them: with the end at 0 and
                                × 3 everybody stands in the light, so the table is proportional. The trap makes itself: the whole sweater carried over by 2, only the first
                                one is in the light, and a pigeon takes the other solos
                                x: [1, 3, 4], y: [4, 6, 7] and y = 2x + 1 are not proportional: the end has to leave 0. Trap: nailed to 0 and pulled for the first singer only
       as: 'graph'              the pairs are dots on a small graph and not a table
     kind: 'pocket', dot: [4, 10], want: 1, food: 'taco'     the dot says 4 singers, 10 tacos. Drag it to what ONE singer gets, (1, 2.5). The trap keeps the 10: all four
                                stuff 10 into their pocket, and the seams go.   want: 0      nobody is there: (0, 0)
   Things for `food`: taco, donut, pretzel, cherry, dollar.
   Round keys: kind; x (2 to 4 numbers from 1 to 8, going up), y (up to 20, y = kx + b with b from 0 to 7 and k in halves up to 6), as; dot (2 to 8 singers, up to 50), want, food;
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), knits (six emoji: what is on the sweater), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PINK = '#e0347d', TEAL = '#138a99', INK = '#23202b', serial = 0;
  var T = K.look('rubberband', { sound: 'pluck|4', fx: 'zing', host: '🎤', sleek: { bg: ['#ffe48a', '#ffb09c'], acc: PINK, acc2: '#19a7b8', light: true, pattern: 'none', crew: { style: 'curls', gear: 'phones', skin: '#8d5a3b', hair: '#1d1a22', top: '#19a7b8' } },
    art: function (p) { var s = '', i, r = 5, c = ['#19a7b8', '#e0347d', '#ffffff', '#f7863b']; for (i = 0; i < 26; i++) { r = (r * 57 + 23) % 211; var x = (r * 7) % 100, y = (i * 29 + r) % p.T, k = i % 4, q = c[(i + r) % 4]; s += '<g opacity=".34" transform="translate(' + x + ' ' + y + ') rotate(' + r * 3 + ')">' + (k === 0 ? D.path('M-4 0l2 -2.400 2 2.400 2 -2.400 2 2.400', 'none', 'stroke="' + q + '" stroke-width="1"') : k === 1 ? D.poly([[0, -2], [2, 1.600], [-2, 1.600]], q) : k === 2 ? D.circ(0, 0, 1.700, 'none', 'stroke="' + q + '" stroke-width=".9"') : D.rect(-3, -0.600, 6, 1.200, q, 0.600)) + '</g>'; } return s; } });
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, half = function (v) { return v * 2 % 1 === 0; }, list = function (l) { return l.length < 2 ? String(l[0]) : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var FOOD = { taco: ['🌮', 'taco', 'tacos'], donut: ['🍩', 'donut', 'donuts'], pretzel: ['🥨', 'pretzel', 'pretzels'], cherry: ['🍒', 'cherry', 'cherries'], dollar: ['💵', 'dollar', 'dollars'] }, some = function (n, f) { return n + ' ' + (n === 1 ? f[1] : f[2]); };

  // ---- a singer: feet at (x, y), 33 tall. i: which one. part: 'legs' (under the sweater) or 'head' (above it). o: mood sing, wow, yay
  var SKIN = ['#f0c3a0', '#8d5a3b', '#e2ab82', '#5e3a26', '#c68a5e', '#f0c3a0'], HAIR = ['#f6d25a', '#1d1a22', '#7a3b1b', '#1d1a22', '#f4f1e6', '#b5482a'];
  var singer = function (x, y, s, i, part, o) {
    o = o || {}; i = i % 6; var t = '', sk = SKIN[i], h = HAIR[i], wow = o.mood === 'wow', yay = o.mood === 'yay' || o.mood === 'sing', step = o.step || 0;
    if (part === 'legs') return P.at(x, y, s, D.oval(0, 0.200, 4, 0.800, 'rgba(40,10,30,.22)') + D.path('M-2.700 -13l' + (-0.500 - step) + ' 12h2.900l.5 -9 .5 9h2.900l' + (-0.500 + step) + ' -12z', ['#3d4f86', '#2b2b33', '#6a7fb8', '#7b5a3c', '#2b2b33', '#3d4f86'][i]) + D.rect(-4 - step, -1.400, 3.700, 1.600, '#ffffff', 0.700) + D.rect(0.400 + step, -1.400, 3.700, 1.600, '#ffffff', 0.700));
    if (i === 1 || i === 3) t += D.path('M-4.300 -28q-1.500 -6.500 4.300 -6.500t4.300 6.500l.3 5h-2.200l-.4 -5h-4l-.4 5h-2.200z', h);
    t += D.rect(-1.100, -25, 2.200, 3, sk) + D.circ(0, -28.300, 3.900, sk) + D.circ(-3.900, -28, 0.800, sk) + D.circ(3.900, -28, 0.800, sk);
    t += [D.path('M-4 -29.300l-.2 -3.400 1.500 1 .7 -2.300 1.500 1.500 1 -2 1.200 2 1.500 -1.300 .2 2.300 1.200 -.6 -.5 2.800q-4 -2.500 -8.100 0z', h), D.path('M-4.200 -28.500q0 -5.300 4.200 -5.300t4.200 5.300q-1 -3.300 -4.200 -3.600 -3.200 .3 -4.200 3.600z', h), D.path('M-4.300 -28.800q-.2 -4.900 4.300 -4.900t4.300 4.900l-1.200 -1.700h-6.200z', '#e0347d') + D.rect(-6.800, -30.200, 4, 1.100, '#b81f60', 0.500), [-3, -1.500, 0, 1.500, 3].map(function (q) { return D.circ(q, -32 + q * q * 0.120, 1.500, h); }).join(''), D.path('M-4.300 -27.800q-.6 -6 4.300 -6t4.300 6l-1 -.2v-1.700h-6.600v1.700z', h), D.path('M-4.100 -29q.3 -5 5 -4.600 3.600 .5 3.200 4.600 -1.500 -2.400 -4 -2.300t-4.200 2.300z', h)][i];
    t += wow ? D.circ(-1.400, -28.300, 1, '#ffffff') + D.circ(1.400, -28.300, 1, '#ffffff') + D.circ(-1.400, -28.300, 0.450, INK) + D.circ(1.400, -28.300, 0.450, INK) : o.mood === 'yay' ? D.path('M-2.200 -28.200q.8 -1.200 1.600 0M.6 -28.200q.8 -1.200 1.600 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') : D.circ(-1.400, -28.400, 0.550, INK) + D.circ(1.400, -28.400, 0.550, INK);
    t += o.mood === 'sing' ? D.oval(0, -26, 1.100, 1.200, '#7a1f45') : wow ? D.oval(0, -26, 0.700, 0.800, '#7a1f45') : D.path('M-1.300 -26.300q1.300 1.200 2.600 0', 'none', 'stroke="#7a1f45" stroke-width=".55"'); if (yay && o.mood === 'sing') t += D.path('M4 -20q2.500 -2 -1.500 -5', 'none', 'stroke="' + sk + '" stroke-width="1.500"') + D.circ(2.200, -25.400, 0.900, '#3a3f4c');
    return P.at(x, y, s, t);
  };
  // ---- the sweater from x0 to x1. The knit is stretched with it: n stripes, whatever the length
  var sweater = function (x0, x1, y, h, n, pic, o) {
    o = o || {}; var g = P.grad(['#ff6aa8', '#e0347d', '#b81f60']), t = g.def, i, w = x1 - x0, k = w / n; serial += 1; t += '<clipPath id="rb' + serial + '"><rect x="' + f2(x0) + '" y="' + y + '" width="' + f2(w) + '" height="' + h + '" rx="2.600"/></clipPath>' + D.rect(x0, y, w, h, g.url, 2.600) + '<g clip-path="url(#rb' + serial + ')">';
    for (i = 0; i < n; i++) { var a = x0 + i * k; t += D.path('M' + f2(a) + ' ' + f2(y + h * 0.340) + 'l' + f2(k / 4) + ' -1.500 ' + f2(k / 4) + ' 1.500 ' + f2(k / 4) + ' -1.500 ' + f2(k / 4) + ' 1.500M' + f2(a) + ' ' + f2(y + h * 0.800) + 'l' + f2(k / 4) + ' -1.500 ' + f2(k / 4) + ' 1.500 ' + f2(k / 4) + ' -1.500 ' + f2(k / 4) + ' 1.500', 'none', 'stroke="' + (i % 2 ? '#ffe48a' : '#ffffff') + '" stroke-width="1"'); }
    t += D.rect(x0, y + h - 1.900, w, 1.900, '#8f1549', 0, 'opacity=".55"') + '</g>'; [x0, x1].forEach(function (q, j) { t += D.rect(q - (j ? 0.600 : 1.600), y - 0.600, 2.200, h + 1.200, TEAL, 0.900); }); return t;
  };
  var pigeon = function (x, y, s, mood) { return P.at(x, y, s, D.oval(0, 0.200, 4, 0.700, 'rgba(40,10,30,.25)') + D.path('M-1 0v-2.500M1.500 0v-2.500', 'none', 'stroke="#e8772e" stroke-width=".7"') + D.path('M-7 -3.500l4 -2q-.5 -5 3.500 -6.500l1 -3q3.500 -1.800 4 1.500 .2 2 -1 4 0 7.500 -6.500 7.500 -3 0 -5 -1.500z', '#8d99b3') + D.path('M-4 -5q3 -2.500 6 -.5 -1.500 3.500 -6 .5z', '#6b7793') + D.path('M1 -11.500q2 1.500 4 .5l-.5 1.800q-2 1 -3.800 -.3z', '#3fae8c') + D.poly([[5.300, -13.800], [7.600, -13], [5.300, -12.500]], '#f2b632') + D.circ(3.500, -13.800, 0.900, '#ffffff') + D.circ(mood === 'sad' ? 3.400 : 3.700, mood === 'sad' ? -13.500 : -13.800, 0.450, INK)); };
  var crowd = function (y, n) { return P.crowd(0, y, 100, Math.min(16, 6 + n * 3), true, 7); };
  // n things in rows, centered at x, standing on y. A half is a half
  var heap = function (e, n, x, y, w, z) { var per = Math.max(1, Math.floor(w / z)), k = Math.ceil(n), s = '', i, row, inRow, px, py; for (i = 0; i < k; i++) { row = Math.floor(i / per); inRow = Math.min(per, k - row * per); px = x + (i % per - (inRow - 1) / 2) * z; py = y - z * 0.500 - row * z * 0.820; if (i === k - 1 && n % 1) { serial += 1; s += '<clipPath id="rh' + serial + '"><rect x="' + f2(px - z) + '" y="' + f2(py - z) + '" width="' + f2(z) + '" height="' + f2(2 * z) + '"/></clipPath><g clip-path="url(#rh' + serial + ')">' + D.pic(e, px, py, z) + '</g>'; } else s += D.pic(e, px, py, z); } return s; };

  var KIND = {
    // ------------------------------------------------------------------ is it only stretched, or was it carried as well?
    stretch: {
      read: function (o, no) {
        var x = o.x, y = o.y; if (!Array.isArray(x) || !Array.isArray(y) || x.length !== y.length || x.length < 2 || x.length > 4 || !x.every(function (v, i) { return int(v, 1, 8) && (!i || v > x[i - 1]); })) no('needs `x`, 2 to 4 whole numbers from 1 to 8 going up, and as many `y`'); var k = (y[1] - y[0]) / (x[1] - x[0]), b = K.nice(y[0] - k * x[0]), n = x.length;
        if (!(k > 0) || k > 6 || !half(k) || !int(b, 0, 7) || !y.every(function (v, i) { return Math.abs(v - k * x[i] - b) < 1e-9 && v <= 20; })) no('needs y = kx + b with k in halves up to 6, b from 0 to 7, and y up to 20'); var t = b ? [0, y[0] / x[0]] : [y[0] - x[0], 1]; if (!half(t[1]) || t[1] > 6 || !int(t[0], 0, 7) || (t[0] === b && t[1] === k) || t[0] + t[1] * x[x.length - 1] > 20) no('gives no clean slip: the first pair must need a whole or half stretch up to 6, or be carried 1 to 7, and then the last singer must still stand on the stage (20)');
        return { x: x, y: y, k: k, b: b, t: t, graph: o.as === 'graph', last: x[n - 1], sort: (b ? (k === 1 ? 'moved' : 'both') : 'pure') + (o.as === 'graph' ? ' graph' : '') };
      },
      data: function () { return { b: 8, k: 1 }; }, action: 'Lights!', height: 124,
      say: 'Drag the left end of the sweater. Then pull the right end. Everybody needs a spotlight.', ask: function (r) { return 'Is it proportional? Then the end stays on the nail at 0.'; },
      win: function (r) { return r.b ? r.y[0] + ' ÷ ' + r.x[0] + ' and ' + r.y[1] + ' ÷ ' + r.x[1] + ' are not the same. Not proportional, so the end had to leave 0.' : 'y ÷ x is ' + r.k + ' for everybody. Proportional: one pull from 0 does it.'; },
      why: function (r) { return r.b ? '× ' + r.t[1] + ' is right for the first one only. Try it on ' + r.x[1] + ': that should be ' + r.y[1] + '.' : 'You carried everybody ' + r.t[0] + ' over. That works for one. But ' + r.y[1] + ' is ' + r.k + ' times ' + r.x[1] + '.'; },
      tell: function (r, d) { if (KIND.stretch.trap(r, d)) return null; var h = r.x.filter(function (v, i) { return Math.abs(d.b + d.k * v - r.y[i]) < 1e-9; }).length; return h ? 'Only ' + h + ' of ' + r.x.length + ' in the light. One pull has to work for all of them.' : 'Nobody in the light. Singer ' + r.x[0] + ' belongs at ' + r.y[0] + ', singer ' + r.last + ' at ' + r.y[r.y.length - 1] + '.'; },
      how: function (r) { return ['Every singer sticks in one hole of the sweater. That is x.', { at: 1, say: 'Drag the left end: on the nail at 0, or somewhere else.' }, { at: 8 - r.b, say: 'Pull the right end. Everybody slides along.' }]; },
      lesson: function (r) { var n = 8 - r.b, q = r.x.map(function (v, i) { return K.nice(r.y[i] / v); }); return r.b ? [r.y[0] + ' ÷ ' + r.x[0] + ' is ' + f2(q[0]) + ', but ' + r.y[1] + ' ÷ ' + r.x[1] + ' is ' + f2(q[1]) + '.', { at: 2, say: 'Not the same number, so it is not proportional.' }, { at: n, say: 'The end leaves 0. Carry it to ' + r.b + (r.k === 1 ? ' and do not pull.' : ', then pull to × ' + r.k + '.') }] : [r.x.map(function (v, i) { return r.y[i] + ' ÷ ' + v; }).join(', ') + ': always ' + r.k + '.', { at: 3, say: 'The same number each time, so it is proportional: the end goes on 0.' }, { at: n, say: 'Pull to × ' + r.k + ' and all of them are in the light.' }]; },
      steps: function (r, slip) { var b = slip ? r.t[0] : r.b, k = slip ? r.t[1] : r.k, out = [{ tap: 'endL', times: 8 - b }]; if (k > 1) out.push({ tap: 'pull', times: Math.round((k - 1) * 2) }); if (k < 1) out.push({ tap: 'slack', times: Math.round((1 - k) * 2) }); return out; },
      check: function (r, d) { return d.b === r.b && d.k === r.k; }, trap: function (r, d) { return d.b === r.t[0] && d.k === r.t[1]; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) { return stretch(X, V); }
    },
    // ------------------------------------------------------------------ what one of them gets
    pocket: {
      read: function (o, no) { var a = (o.dot || [])[0], b = (o.dot || [])[1], w = o.want; if (!int(a, 2, 8) || !int(b, 1, 50) || !half(b / a)) no('needs `dot`, 2 to 8 singers and a number up to 50 that gives whole or half things for one'); if (w !== 0 && w !== 1) no('needs `want`, 1 or 0'); if (o.food && !FOOD[o.food]) no('knows these: ' + Object.keys(FOOD).join(', ')); return { a: a, b: b, u: b / a, want: w, ans: w * b / a, f: FOOD[o.food || 'taco'], top: Math.ceil(b * 1.120 + 0.500), sort: w ? 'one' : 'none' }; },
      data: function (r) { return { x: r.a, y: r.b }; }, action: function (r) { return r.want ? 'Fill the pockets' : 'Knock on the door'; }, height: 121,
      say: 'Drag the pink dot. Sideways: how many singers. Up and down: how much food.', ask: function (r) { return r.want ? r.a + ' singers, ' + some(r.b, r.f) + '. Show what ONE singer gets.' : 'Everybody has gone home. Show that on the graph.'; },
      win: function (r) { return r.want ? '(1, ' + r.u + ') means: one singer gets ' + some(r.u, r.f) + '. That is the unit rate.' : '(0, 0) means: no singers, no ' + r.f[2] + '.'; },
      why: function (r) { return r.want ? 'The ' + r.b + ' is for all ' + r.a + ' of them. What is left for one?' : 'The ' + r.b + ' was for ' + r.a + ' singers. Who eats that when nobody is there?'; },
      tell: function (r, d) { if (KIND.pocket.trap(r, d)) return null; if (d.x !== r.want) return '(' + d.x + ', ' + d.y + ') is about ' + (d.x === 1 ? '1 singer' : d.x + ' singers') + '. We asked for ' + (r.want ? 'one' : 'nobody at all') + '.'; return r.want ? 'If one gets ' + d.y + ', then ' + r.a + ' of them get ' + K.nice(d.y * r.a) + '. The dot says ' + r.b + '.' : 'Nobody is there, but ' + some(d.y, r.f) + (d.y === 1 ? ' is' : ' are') + ' on the table.'; },
      how: function (r) { return ['Across counts singers. Up counts ' + r.f[2] + '.', { at: 1, say: 'Drag the dot, and the table on the right changes.' }]; },
      lesson: function (r) { return r.want ? [some(r.b, r.f) + ' are for ' + r.a + ' singers together.', { at: r.a - 1, say: 'One singer gets ' + r.b + ' ÷ ' + r.a + ' = ' + r.u + '.' }, { at: r.a, say: 'So the dot for one is (1, ' + r.u + ').' }] : ['Nobody there: go to 0 singers.', { at: r.a, say: '0 singers need 0 ' + r.f[2] + '. That is (0, 0).' }]; },
      steps: function (r, slip) { var out = [{ tap: 'fewer', times: r.a - r.want }], dy = Math.round((r.b - r.ans) * 2); if (!slip && dy) { if (dy >= 10) out.push({ tap: 'down5', times: Math.floor(dy / 10) }); if (dy % 10) out.push({ tap: 'down', times: dy % 10 }); } return out; },
      check: function (r, d) { return d.x === r.want && d.y === r.ans; }, trap: function (r, d) { return d.x === r.want && d.y === r.b; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) { return pocket(X, V); }
    }
  };

  // ==================================================================== one sweater, all the singers
  function stretch(X, V) {
    var r = X.r, d = X.d, st = X.stage, X0 = 8, U = 4.250, FY = 93, SY = 70, SH = 13, run = 0, ph = 'set', on = [], n = r.x.length, sees = [d.b, d.k], busy = false, t = 0, held = '';
    var px = function (v) { return X0 + v * U; }, where = function (i) { return sees[0] + sees[1] * r.x[i]; }, fits = function (b, k) { return b + k * r.last <= 20.001; }, hit = function (i) { return Math.abs(d.b + d.k * r.x[i] - r.y[i]) < 1e-9; };
    var back = function () { if (ph !== 'set') { run += 1; ph = 'set'; on = []; } };
    var ease = function () { if (fx.calm) { sees = [d.b, d.k]; return; } if (busy) return; busy = true; window.requestAnimationFrame(function go() { if (!st.el.isConnected) { busy = false; return; } var a = d.b - sees[0], b = d.k - sees[1]; t += 0.350; sees = [sees[0] + a * 0.260, sees[1] + b * 0.260]; if (Math.abs(a) < 0.010 && Math.abs(b) < 0.004) { sees = [d.b, d.k]; busy = false; t = 0; } else window.requestAnimationFrame(go); paint(); }); };
    var set = function (b, k) { back(); if (b < 0 || b > 8 || k < 0.500 || k > 6) { sound('no'); return false; } if (!fits(b, k)) { sound('no'); X.say('The stage ends there. Somebody would fall into the drums.'); return false; } var nail = b === 0 && d.b !== 0; d.b = b; d.k = k; d.moved = true; sound(nail ? 'chop' : 'tick'); if (nail) { fx.boom(st, 'spark', px(0), SY + 6, { n: 14, colors: ['#ffffff', '#ffe48a', TEAL] }); fx.shake(st, 0.500); } ease(); return true; };
    X.key('endL', '◀', 11, 17, false, 'Left end one step to the left', function () { set(d.b - 1, d.k); }, 5.600, 115, 11.500); X.key('endR', '▶', 30, 17, false, 'Left end one step to the right', function () { set(d.b + 1, d.k); }, 5.600, 115, 11.500);
    X.key('slack', '◀', 70, 17, false, 'Let the sweater go a little', function () { set(d.b, d.k - 0.500); }, 5.600, 115, 11.500); X.key('pull', '▶', 89, 17, false, 'Pull the sweater longer', function () { set(d.b, d.k + 0.500); }, 5.600, 115, 11.500);
    // a finger on the sweater: the left third takes the left end, the rest pulls
    K.touch(st, { x: 1, y: 56, w: 98, h: 42, z: 12, dir: 'h', on: function () { return X.started() && !X.won() && ph === 'set'; }, relative: true, start: function (p) { var mid = px(d.b) + (px(d.b + d.k * r.last) - px(d.b)) * 0.450; held = p[0] < mid ? 'L' : 'R'; from = [p[0], d.b, d.k]; }, value: function () { return held === 'L' ? d.b : d.k * 2; }, want: function (x) { var m = (x - from[0]) / U; return held === 'L' ? Math.max(0, Math.min(8, Math.round(from[1] + m))) : Math.max(1, Math.min(12, Math.round((from[2] + m / r.last) * 2))); }, set: function (v) { var b = held === 'L' ? v : d.b, k = held === 'L' ? d.k : v / 2; if (!fits(b, k)) return; if (set(b, k)) { X.say(X.askFor()); X.draw(); st.changed(); } } }); var from = [0, 0, 0];
    var table = function () {
      var s = '', i, w = 12.500, x0 = 92 - n * w; if (r.graph) { var gx = 40, gy = 48, ux = 38 / (r.last + 0.800), uy = 19.500 / (r.y[n - 1] * 1.080); s += D.rect(18, 25, 64, 26.500, '#ffffff', 1.600, 'stroke="' + INK + '" stroke-width=".5"') + D.line(gx, gy, gx + 39, gy, INK, 0.500) + D.line(gx, gy, gx, 27, INK, 0.500) + K.txt(28, 34, 'spotlight', 3.300, PINK) + K.txt(28, 38, 'y', 3.800, PINK) + K.txt(75, 47, 'hole x', 3.200, TEAL); for (i = 0; i < n; i++) { var a = gx + r.x[i] * ux, b = gy - r.y[i] * uy; s += D.line(gx, b, a, b, '#c9c3cf', 0.250) + D.line(a, gy, a, b, '#c9c3cf', 0.250) + D.circ(a, b, 1.100, PINK) + K.txt(a + (i ? -1.600 : 1.900), b + (i ? -1.200 : 1.200), '(' + r.x[i] + ', ' + r.y[i] + ')', 3.600, INK, i ? 'end' : 'start'); } return s; }
      s += D.rect(7, 27, 86, 21, '#ffffff', 1.600, 'stroke="' + INK + '" stroke-width=".5"') + D.line(8.500, 37.500, 91.500, 37.500, '#d8d2dd', 0.500) + K.txt(11, 34.300, 'hole in the sweater, x', 3.600, TEAL, 'start') + K.txt(11, 44.700, 'spotlight on stage, y', 3.600, PINK, 'start');
      for (i = 0; i < n; i++) s += D.line(x0 + i * w, 28.500, x0 + i * w, 46.500, '#d8d2dd', 0.400) + K.txt(x0 + (i + 0.500) * w, 35, r.x[i], 6, TEAL) + K.txt(x0 + (i + 0.500) * w, 45.300, r.y[i], 6, PINK); return s;
    };
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var s = '', i, won = X.won(), show = ph !== 'set', help = X.help || X.demo, x0 = px(sees[0]), x1 = px(sees[0] + sees[1] * r.last) + 3.800, wob = Math.sin(t * 2) * (busy ? 0.900 : 0); ['endL', 'endR', 'slack', 'pull'].forEach(function (id) { var sp = st.sprites[id]; if (sp) { if (show) sp.hide(); else sp.show(); } });
      s += table() + D.rect(0, FY, 100, 9.500, '#6b3f5e') + D.rect(0, FY, 100, 1, '#ffffff', 0, 'opacity=".6"'); for (i = 0; i <= 20; i++) s += D.line(px(i), FY + 1, px(i), FY + (i % 2 ? 2.400 : 3.400), '#ffe48a', 0.450) + (i % 2 ? '' : K.txt(px(i), FY + 7.600, i, 3.800, '#ffe48a'));
      // the nail at 0
      s += D.rect(X0 - 5.500, SY - 4, 2.500, FY - SY + 4, '#8a6238', 0.500) + D.rect(X0 - 6.500, SY + 3, 5, 6.500, '#fff6d8', 0.800, 'stroke="#8a6238" stroke-width=".5"') + K.txt(X0 - 4, SY + 8.200, '0', 5, INK);
      for (i = 0; i < n; i++) s += singer(px(where(i)), FY, 1, i, 'legs', { step: wob });
      s += sweater(x0, x1, SY, SH, r.last * 2, X.pick());
      for (i = 0; i < n; i++) { var a = px(where(i)), lit = on.indexOf(i) >= 0; s += D.oval(a, SY + 0.300, 3.200, 1, '#8f1549') + singer(a, FY, 1, i, 'head', { mood: show ? (won ? 'sing' : lit ? (hit(i) ? 'sing' : 'wow') : '') : busy ? 'wow' : '' }) + D.rect(a - 3, SY + 3.300, 6, 6.400, '#ffffff', 1.400, 'opacity=".95"') + K.txt(a, SY + 8.300, r.x[i], 5.200, TEAL); }
      if (d.b === 0 && Math.abs(sees[0]) < 0.300) s += D.line(X0 - 6.500, SY + 1.300, X0 + 1.500, SY + 1.300, '#5b6472', 1.300) + D.circ(X0 + 1.500, SY + 1.300, 1.500, '#aab4c2', 'stroke="#5b6472" stroke-width=".4"');
      else s += P.at(x0 - 3.500, FY, 0.720, D.path('M-2.500 0l.5 -9h4l.5 9h-2l-.5 -6 -.5 6z', '#2b2b33') + D.rect(-3, -18, 6, 10, '#2b2b33', 2) + D.path('M1 -16l5 1.500', 'none', 'stroke="#c68a5e" stroke-width="2"') + D.circ(0, -21, 3.200, '#c68a5e') + D.path('M-3.300 -21a3.300 3.300 0 0 1 6.600 0q-3 -1.500 -6.600 0z', '#1d1a22') + D.path('M-3.400 -20.500q-.6 3 2 3.300', 'none', 'stroke="#19a7b8" stroke-width=".7"'));
      s += D.line(x1 + 1, SY + SH / 2, 100, SY + SH / 2, '#8a6238', 0.800) + D.circ(x1 + 2.200, SY + SH / 2, 1.300, '#8a6238');
      if (help && !show) for (i = 0; i < n; i++) s += D.path('M' + (px(r.y[i]) - 2) + ' 54.500h4l1.200 4h-6.400z', '#5b6472') + D.path('M' + px(r.y[i]) + ' 59v' + (FY - 59), 'none', 'stroke="' + PINK + '" stroke-width=".5" stroke-dasharray="1.200 1.200"') + K.txt(px(r.y[i]), 53.500, r.y[i], 3.800, PINK);
      if (!show) s += K.txt(20.500, 107.600, d.b ? 'left end at ' + d.b : 'nailed to 0', 3.800, INK) + K.txt(79.500, 107.600, 'stretched × ' + d.k, 3.800, INK);
      else { // the light goes out, and only the spots burn
        s += D.rect(0, 51.800, 100, 72, '#1a1030', 0, 'opacity=".78"') + K.txt(0, 0, '', 1); on.forEach(function (j) { var q = px(r.y[j]), ok = hit(j); serial += 1; s += '<clipPath id="rs' + serial + '"><path d="M' + (q - 1.500) + ' 52L' + (q - 5) + ' ' + (FY + 1.500) + 'h10L' + (q + 1.500) + ' 52z"/></clipPath>' + D.path('M' + (q - 1.500) + ' 52L' + (q - 5) + ' ' + (FY + 0.500) + 'q5 2.500 10 0L' + (q + 1.500) + ' 52z', '#fff3b8', 'opacity=".5"') + '<g clip-path="url(#rs' + serial + ')">' + (ok ? singer(q, FY, 1, j, 'legs') + sweater(x0, x1, SY, SH, r.last * 2) + singer(q, FY, 1, j, 'head', { mood: 'sing' }) + D.rect(q - 3, SY + 3.300, 6, 6.400, '#ffffff', 1.400) + K.txt(q, SY + 8.300, r.x[j], 5.200, TEAL) : pigeon(q - 0.300, FY, 0.640)) + '</g>' + K.txt(q, FY + 7.600, r.y[j], 4.400, ok ? '#8ff0c8' : '#ff9fb8'); });
        for (i = 0; i < n; i++) if (!hit(i)) { var e = px(where(i)); if (!on.some(function (j) { return Math.abs(px(r.y[j]) - e) < 4; })) s += D.circ(e - 1.400, FY - 28.300, 0.900, '#ffffff') + D.circ(e + 1.400, FY - 28.300, 0.900, '#ffffff') + D.circ(e - 1.400, FY - 28.300, 0.400, INK) + D.circ(e + 1.400, FY - 28.300, 0.400, INK); }
        s += crowd(118.500, (X.memo.gigs || 0)); }
      V.set(s);
    }
    var gig = function (then) { var me = run += 1, i = 0; ph = 'show'; on = []; sees = [d.b, d.k]; sound('chop'); paint(); var go = function () { if (me !== run) return; if (i >= n) { then(me); return; } on.push(i); sound(hit(i) ? 'ding' : 'no'); if (hit(i)) fx.boom(st, 'star', px(r.y[i]), 60, { n: 8, colors: ['#fff3b8', '#ffffff', '#ff6aa8'] }); i += 1; paint(); X.sk.after(480, go); }; X.sk.after(450, go); };
    return { draw: paint,
      point: function () { if (ph !== 'set') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [px(d.b) + 4, SY + 12] : null; if (d.b !== r.b) return d.b > r.b ? [13, 120] : [32, 120]; return d.k === r.k ? null : d.k < r.k ? [91, 120] : [72, 120]; },
      miss: function () { gig(function (me) { var m = r.x.filter(function (v, i) { return !hit(i); }).length; X.say(m === n ? 'Nobody is in the light. The pigeons are a hit.' : (m > 1 ? m + ' singers are' : 'One singer is') + ' in the dark. ' + (m > 1 ? 'Pigeons take the solos.' : 'A pigeon takes the solo.')); }); X.later(7200, function () { back(); X.say(X.askFor()); }); },
      win: function () { gig(function () { sound('yes'); fx.boom(st, 'confetti', 50, 100, { n: 60 }); }); if (!X.demo) X.memo.gigs = (X.memo.gigs || 0) + 1; X.say(['Harmony! And only one laundry bill.', 'The fans scream. So does the sweater.', 'Key change! Nobody can sit down anyway.', 'Every light has a singer. No pigeons today.'][X.index % 4]); if (X.solo) X.sk.after(2300, function () { fx.finale(X, ['#ff6aa8', '#ffe48a', '#19a7b8', '#ffffff']); }); } };
  }

  // ==================================================================== a dot, and what it puts on the table
  function pocket(X, V) {
    var r = X.r, d = X.d, st = X.stage, MX = Math.max(6, r.a), OX = 12, OY = 84, UX = 42 / MX, UY = 51 / r.top, FINE = r.top > 26 && r.ans % 1 === 0 ? 1 : 2, run = 0, ph = 'set', eat = 0, e = r.f[0];
    var back = function () { if (ph !== 'set') { run += 1; ph = 'set'; } }, set = function (x, y) { back(); if (x < 0 || x > MX || y < 0 || y > r.top) { sound('no'); return; } var was = d.x; d.x = x; d.y = y; d.moved = true; sound(x !== was ? 'pop' : 'tick'); };
    X.key('fewer', '◀', 12, 17, false, 'One singer fewer', function () { set(d.x - 1, d.y); }, 5.600, 110, 11.500); X.key('moreX', '▶', 31, 17, false, 'One singer more', function () { set(d.x + 1, d.y); }, 5.600, 110, 11.500);
    X.key('down5', '−5', 55, 16, false, 'Five less', function () { set(d.x, Math.max(0, d.y - 5)); }, 4.800, 110, 11.500); X.key('down', '▼', 73, 16, false, 'Half a piece less', function () { set(d.x, d.y - 0.500); }, 5.200, 110, 11.500); X.key('upY', '▲', 91, 16, false, 'Half a piece more', function () { set(d.x, d.y + 0.500); }, 5.200, 110, 11.500);
    K.touch(st, { x: 3, y: 27, w: 56, h: 66, z: 12, on: function () { return X.started() && !X.won() && ph === 'set'; }, value: function () { return d.x * 1000 + d.y * 2; }, want: function (px, py) { var x = Math.max(0, Math.min(MX, Math.round((px - OX) / UX))), y = Math.max(0, Math.min(r.top, Math.round((OY - py) / UY * FINE) / FINE)); return x * 1000 + y * 2; }, set: function (v) { X.act(function () { set(Math.floor(v / 1000), v % 1000 / 2); })(); st.changed(); } });
    var step = r.top > 30 ? 10 : r.top > 22 ? 5 : r.top > 14 ? 4 : r.top > 7 ? 2 : 1;
    function paint() {
      if (X.step() < 2) { V.set(''); return; }
      var s = '', i, won = X.won(), show = ph !== 'set', help = X.help || X.demo; ['fewer', 'moreX', 'down5', 'down', 'upY'].forEach(function (id) { var sp = st.sprites[id]; if (sp) { if (show) sp.hide(); else sp.show(); } });
      if (show) { V.set(r.want ? feast() : empty()); return; }
      // the graph
      s += D.rect(3, 25.500, 56, 69, '#ffffff', 1.800, 'stroke="' + INK + '" stroke-width=".5"'); for (i = 1; i <= MX; i++) s += D.line(OX + i * UX, OY, OX + i * UX, OY - r.top * UY, '#ece7ef', 0.350) + K.txt(OX + i * UX, OY + 4.600, i, 3.700, TEAL); for (i = step; i <= r.top; i += step) s += D.line(OX, OY - i * UY, OX + 44, OY - i * UY, '#ece7ef', 0.350) + K.txt(OX - 1.200, OY - i * UY + 1.300, i, 3.700, PINK, 'end');
      s += D.line(OX, OY, OX + 45.500, OY, INK, 0.600) + D.line(OX, OY, OX, OY - r.top * UY - 1.500, INK, 0.600) + K.txt(OX - 1.200, OY + 4.600, '0', 3.700, INK, 'end') + K.txt(OX + 23, OY + 9, 'singers', 3.800, TEAL) + K.txt(OX + 1.500, 29.800, r.f[2], 3.800, PINK, 'start');
      if (help) s += D.line(OX, OY, OX + r.a * UX * 1.100, OY - r.b * UY * 1.100, '#19a7b8', 0.700, 'stroke-dasharray="1.600 1.200"');
      s += D.circ(OX + r.a * UX, OY - r.b * UY, 1.900, '#ffffff', 'stroke="' + INK + '" stroke-width=".7"') + (d.x === r.a && d.y === r.b ? '' : K.txt(OX + r.a * UX - 2.600, OY - r.b * UY - 1.300, '(' + r.a + ', ' + r.b + ')', 3.800, INK, 'end'));
      var x = OX + d.x * UX, y = OY - d.y * UY; s += D.line(OX, y, x, y, PINK, 0.600, 'stroke-dasharray="1.200 1"') + D.line(x, OY, x, y, TEAL, 0.600, 'stroke-dasharray="1.200 1"') + D.circ(x, y, 4.200, PINK, 'opacity=".22"') + D.circ(x, y, 2.500, PINK, 'stroke="#ffffff" stroke-width=".7"');
      // what the dot says, on a table
      s += D.rect(61, 25.500, 36, 69, '#fff6d8', 1.800, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(79, 32.500, d.x === 1 ? '1 singer' : d.x ? d.x + ' singers' : 'nobody', 4.900, TEAL) + K.txt(79, 38.500, some(d.y, r.f), 4.900, PINK); var gap = d.x ? Math.min(9, 31 / d.x) : 0; for (i = 0; i < d.x; i++) s += singer(79 + (i - (d.x - 1) / 2) * gap, 78, 0.780, i, 'head', {}); if (d.x) s += sweater(79 - d.x * gap / 2 - 1.500, 79 + d.x * gap / 2 + 1.500, 60, 9, Math.max(3, d.x * 2)); s += D.rect(62.500, 68.500, 33, 2, '#8a6238', 0.600) + D.rect(65, 70.500, 1.800, 16, '#8a6238') + D.rect(91, 70.500, 1.800, 16, '#8a6238') + D.oval(79, 87.500, 14, 0.001, 'none');
      var z = d.y > 28 ? 3.300 : d.y > 15 ? 4.400 : d.y > 8 ? 5.200 : 6.600; s += '<g>' + D.rect(63.500, 71.500, 31, 20.500, '#ffffff', 2, 'stroke="#d8c9a6" stroke-width=".5"') + (d.y ? heap(e, d.y, 79, 91.500, 29, z) : K.txt(79, 83.500, 'empty', 4, '#b7a98a')) + '</g>'; V.set(s);
    }
    // every singer gets that much, and the pockets have to hold it
    function feast() {
      var s = '', i, g = eat, y = d.y, fat = r.u ? y / r.u : 1, won = X.won(), n = r.a, gap = 84 / n, FY = 100, R = Math.min(gap * 0.560, 5 * Math.sqrt(Math.max(0.150, 1 + (fat - 1) * g))), all = K.nice(y * n), recs = X.memo.gigs || 0; s += D.rect(0, 25, 100, 78, '#fff6d8', 0, 'opacity=".55"') + D.rect(0, FY, 100, 22, '#6b3f5e') + D.rect(0, FY, 100, 1, '#ffffff', 0, 'opacity=".6"');
      for (i = 0; i < Math.min(5, recs); i++) s += D.rect(10 + i * 17, 27, 11, 12.500, '#ffffff', 0.600, 'stroke="#c9a24a" stroke-width=".7"') + D.circ(15.500 + i * 17, 33, 4.300, '#f2c14e') + D.circ(15.500 + i * 17, 33, 1.300, '#ffffff');
      for (i = 0; i < n; i++) s += singer(8 + (i + 0.500) * gap, FY, 1, i, 'legs', { step: fat > 1.500 ? 1.200 * g : 0 });
      s += sweater(8, 92, 75, 14, n * 3); for (i = 0; i < n; i++) s += D.oval(8 + (i + 0.500) * gap, 75.300, 3.200, 1, '#8f1549') + singer(8 + (i + 0.500) * gap, FY + 2, 1, i, 'head', { mood: g < 1 || won ? 'yay' : 'wow' });
      // the pockets: a cloth bag each, with the food looking out at the top. Too much, and the seam goes
      for (i = 0; i < n; i++) {
        var x = 8 + (i + 0.500) * gap, k = Math.ceil(Math.min(y, 5) * g), sag = Math.min(15, R * 1.700), b = P.grad(['#5fd0db', '#19a7b8', '#0f7583']), j; s += b.def; for (j = 0; j < k; j++) s += D.pic(e, x + (j - (k - 1) / 2) * Math.min(3.600, R * 0.500), 79.500 - (j % 2) * 1.300, 5.200);
        s += D.path('M' + f2(x - R * 0.820) + ' 80.500h' + f2(R * 1.640) + 'q' + f2(R * 0.420) + ' ' + f2(sag * 0.600) + ' ' + f2(-R * 0.350) + ' ' + f2(sag) + 'h' + f2(-R * 0.940) + 'q' + f2(-R * 0.770) + ' ' + f2(-sag * 0.400) + ' ' + f2(-R * 0.350) + ' ' + f2(-sag) + 'z', b.url, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.300 .8"');
        if (fat > 1 && g >= 1) { s += D.path('M' + f2(x - R * 0.500) + ' ' + f2(80 + sag) + 'l1.500 -2.600 1.500 2 1.500 -2.800 1.800 3.400z', '#0b4a54'); for (j = 0; j < 4; j++) s += D.pic(e, x + (j - 1.500) * gap * 0.240, FY - 0.500 - (j % 2) * 1.800, 5); }
      }
      s += D.rect(10, 105.500, 80, 12, '#ffffff', 2, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(50, 113.600, n + ' × ' + y + ' = ' + some(all, r.f) + (all === r.b ? '' : ', not ' + r.b), 5.400, all === r.b ? '#0f7a55' : '#b81f60'); return s;
    }
    // the dressing room at night
    function empty() {
      var s = D.rect(0, 25, 100, 97, '#1f1a3a'), i, y = d.y, there = d.x; s += P.moon(82, 38, 6) + D.rect(70, 29, 24, 20, 'none', 0.600, 'stroke="#6a5f97" stroke-width="1.400"') + D.line(82, 29, 82, 49, '#6a5f97', 0.900) + D.rect(0, 100, 100, 22, '#3a2f5c') + D.rect(18, 82, 64, 2.600, '#8a6238', 0.800) + D.rect(24, 84, 2.400, 16, '#8a6238') + D.rect(73, 84, 2.400, 16, '#8a6238') + D.path('M12 52q9 -5 18 0l2 24h-22z', PINK) + D.path('M12 58l2.500 -1.500 2.500 1.500 2.500 -1.500 2.500 1.500 2.500 -1.500 2.500 1.500', 'none', 'stroke="#ffe48a" stroke-width="1"') + D.line(21, 46, 21, 52, '#aab4c2', 0.800);
      if (y) s += heap(e, Math.max(0, Math.round(y * (1 - eat) * 2) / 2), 52, 82, 46, y > 10 ? 6 : 8); var n = y ? 4 : 1; for (i = 0; i < n; i++) s += pigeon(y ? 34 + i * 12 : 60, y ? 100 : 82, 0.900, y ? '' : 'sad'); for (i = 0; i < there; i++) s += singer(40 + i * 9, 100, 0.900, i, 'legs') + D.rect(36.500 + i * 9, 78, 7, 11, '#5b5480', 2) + singer(40 + i * 9, 100, 0.900, i, 'head', { mood: 'wow' });
      s += D.rect(14, 105.500, 72, 12, '#ffffff', 2) + K.txt(50, 113.600, (there ? there === 1 ? '1 singer' : there + ' singers' : 'nobody') + ', ' + some(y, r.f), 5.400, !there && !y ? '#0f7a55' : '#b81f60'); return s;
    }
    var go = function (then) { var me = run += 1, beat = 0; ph = 'eat'; eat = 0; sound('toot'); tween(X, 1700, function (k) { if (me !== run) return; eat = k; var b = Math.floor(k * 8); if (b !== beat) { beat = b; sound('pop'); } paint(); }, function () { if (me !== run) return; eat = 1; paint(); then(); }); };
    return { draw: paint,
      point: function () { if (ph !== 'set') return null; if (!X.help) return X.teach >= 2 && !d.moved ? [OX + d.x * UX + 2, OY - d.y * UY + 4] : null; if (d.x !== r.want) return d.x > r.want ? [14, 115] : [33, 115]; return d.y === r.ans ? null : d.y > r.ans ? (d.y - r.ans >= 5 ? [57, 115] : [75, 115]) : [93, 115]; },
      miss: function () { go(function () { sound('no'); var y = d.y; if (r.want) { if (y > r.u) { fx.shake(st, 1.400); fx.boom(st, 'smoke', 50, 80, { n: 10 }); X.say(y + ' each? RRRIP. There go the pockets.'); } else X.say(y ? 'That was not much. The pockets are nearly empty.' : 'Nothing at all? Even the pigeons look sorry.'); } else X.say(d.x ? 'Shh. There should be nobody here.' : 'Nobody came, so the pigeons had dinner. Coo.'); }); X.later(7000, function () { back(); X.say(X.askFor()); }); },
      win: function () { go(function () { sound('yes'); if (r.want) fx.boom(st, 'confetti', 50, 80, { n: 46 }); else fx.boom(st, 'star', 60, 70, { n: 12 }); }); if (!X.demo) X.memo.gigs = (X.memo.gigs || 0) + 1; X.say(r.want ? ['Every pocket full, and the sweater holds.', 'Not a crumb left over.', 'Fair pockets. Nobody left the band today.'][X.index % 3] : 'Nobody there, nothing on the table. One sad pigeon.'); if (X.solo) X.sk.after(2300, function () { fx.finale(X, ['#ff6aa8', '#ffe48a', '#19a7b8', '#ffffff']); }); } };
  }

  S.shell.add('rubberband', function (spec) {
    var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('rubberband', spec, {
      picks: ['⭐', '🦩', '🍕', '🐸', '⚡', '🍒'], pickKey: 'knits', pickLabel: 'This goes on the sweater', lines: ['One sweater for all of them. Pick a badge.', 'Pull it! Tap 3 times.'], intro: 'Pick a badge for the sweater. Then on stage!', pickY: 106,
      hostLabel: 'The tour manager', emoji: '🎤', done: 'What a tour!', last: 'Last concert. You run it alone.', askSize: 4.300, cheerAt: [50, 56],
      read: function (o, nm) { var no = function (t) { fail('rubberband', nm + ' ' + t); }, r; if (!KIND[o.kind]) no('needs `kind`: ' + Object.keys(KIND).join(' or ')); r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; }, height: of('height'), data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), why: of('why'), how: of('how'), lesson: of('lesson'), win: of('win'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var toy = function (k) { var g = 7 + k * 5.500, i, s = ''; for (i = 0; i < 4; i++) s += singer((i - 1.500) * g, 0, 1, i, 'legs'); s += sweater(-1.500 * g - 5, 1.500 * g + 5, -23, 13, 14); for (i = 0; i < 4; i++) s += D.oval((i - 1.500) * g, -22.700, 3.200, 1, '#8f1549') + singer((i - 1.500) * g, 0, 1, i, 'head', { mood: k === 3 ? 'sing' : 'wow' }) + D.pic(X.pick(), (i - 1.500) * g, -16.500, 6); return '<svg viewBox="-46 -40 92 44" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.rect(-46, 0, 92, 1, '#ffffff') + s + '</svg>'; };
        X.play({ html: toy(0), w: 92, h: 44, x: 50, y: 68, label: 'Pull the sweater', hand: [80, 78], onTap: function (k, sp) { tween(X, 260, function (q) { sp.set({ html: toy(k - 1 + q + Math.sin(q * 3.140) * 0.250), w: 92, h: 44 }); }); sound('toot'); } });
        var V0 = K.view(X, 0, 24, 100, 97, 2, true), V = K.view(X, 0, 24, 100, 100, 3), sc = KIND[X.r.kind].scene(X, V), draw = sc.draw;
        sc.draw = function () { var s = '', i; if (X.step() === 0) { for (i = 0; i < 4; i++) s += singer(20 + i * 20, 94, 1.500, i, 'legs'); s += sweater(9, 91, 60, 19, 16); for (i = 0; i < 4; i++) s += D.oval(20 + i * 20, 60.300, 4.600, 1.500, '#8f1549') + singer(20 + i * 20, 94, 1.500, i, 'head', { mood: 'sing' }); } V0.set(s); draw(); };
        sc.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 92, h: 44 }); }; return sc;
      }
    });
  });
}());
