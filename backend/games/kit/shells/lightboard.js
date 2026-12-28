/* Sidekick game shell: lightboard. Light Board, a wall of bulbs on a music show. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Every bulb has a number. Even numbers glow gold, odd numbers glow pink, so a pattern can be SEEN, and the player runs over the lit bulbs so it can be HEARD.
   After every round one more letter of BRAVO is lit.
     next: 4, lit: 5, more: 3    a chart from 1 to 50. 4, 8, 12, 16, 20 are lit. Light the next 3.             trap (built in): 21, 22, 23
     cols: 5                     the 5s are lit up to 20. Flip the switch under every column they will use: 5 and 0.   trap (built in): only the 5
     sum: 7                      an adding table, 1 to 6 on both sides. Two 7s are lit. Light all the others: a slide.  trap (built in): straight down
     cut: 4, n: 6                4 rows of 6. Cut the wall into two halves that stay the same for EVERY number. The machine then stretches the wall.
                                 trap (built in): the up and down cut, 3 and 3 columns. It works for 6, not for 5.
     add: [6, 8]                 the same with two even numbers side by side.                                   trap (built in): the cut between them
     hunt: 3                     3 rows, any width. Every bulb wants a partner. Drag the wall to a number that leaves one alone.   trap (built in): 4
   Round keys: one of next, cols, sum, cut, add, hunt; lit, more, n; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), shoes (six emoji), set ('mint', 'sun'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var SETS = { mint: ['#c9f2e4', '#a4e3d0', '#ff7f66', '#fff3dc', '#14806f'], sun: ['#ffe7b0', '#ffd27d', '#3aa6a0', '#fff6e2', '#c2552d'] }, SET = 'mint';
  var GOLD = '#ffc928', PINK = '#ff5fa2', NIGHT = '#1d2546', EVEN = 'even', ODD = 'odd', col = function (v) { return v % 2 ? PINK : GOLD; };

  /* ------------------------------------------------------------ Bulby, the host: a bulb with headphones */
  function face(mood) {
    var oh = mood === 'oh', yay = mood === 'yay', a = P.grad(oh ? ['#eef3ff', '#c9d3ea', '#97a5c6'] : ['#fffbe0', '#ffe169', '#ffb21f'], 'ball'), i, rays = '', eye = function (x) { return yay ? '<path d="M' + (x - 6) + ' 45q6 -9 12 0" fill="none" stroke="#3b2114" stroke-width="4" stroke-linecap="round"/>' : D.oval(x, 43, oh ? 6 : 5, oh ? 8 : 6.6, '#3b2114') + D.circ(x + 1.8, 40.500, 2, '#fff'); };
    if (!oh) for (i = 0; i < 9; i++) rays += '<path d="M50 -2v-9" stroke="' + (yay ? '#ffb21f' : '#ffd75e') + '" stroke-width="' + (yay ? 6 : 4) + '" stroke-linecap="round" transform="rotate(' + (i * 30 - 120) + ' 50 42) translate(0 5)"/>';
    return a.def + '<g transform="translate(4 6) scale(.92)">' + rays + D.path('M34 70h32l-2 10h-28z', '#ffe9a8') + D.rect(34, 78, 32, 6, '#aab4cc', 2) + D.rect(35, 85, 30, 6, '#8793b3', 2) + D.rect(38, 92, 24, 6, '#6b7699', 3) + D.path('M50 10a33 33 0 0 1 20 59q-4 4 -4.500 8h-31q-.500 -4 -4.500 -8a33 33 0 0 1 20 -59z', a.url) + D.path('M28 30q5 -11 15 -14', 'none', 'stroke="#fff" stroke-width="5" opacity=".8"')
      + D.path('M17 44Q16 8 50 8t33 36', 'none', 'stroke="#ff5fa2" stroke-width="6"') + D.rect(11, 36, 11, 20, '#e0408a', 5) + D.rect(78, 36, 11, 20, '#e0408a', 5) + eye(38) + eye(62) + D.oval(30, 54, 5, 3.4, 'rgba(255,90,90,.4)') + D.oval(70, 54, 5, 3.4, 'rgba(255,90,90,.4)') + (oh ? D.oval(50, 59, 4, 5, '#7a2f3a') : '<path d="M42 54q8 ' + (yay ? 13 : 8) + ' 16 0z" fill="#8c2f3c"/>') + '</g>';
  }
  // Bulby standing: a stick body and big sneakers. beat: 0 or 1, which foot is up
  function bulby(x, y, s, mood, beat, shoe) { return P.at(x, y, s, D.oval(0, 0.4, 6, 1, 'rgba(60,20,10,.28)') + D.path('M-1.6 -6L-2.8 ' + (beat ? -2.4 : -1.2) + 'M1.6 -6L2.8 ' + (beat ? -1.2 : -2.4), 'none', 'stroke="#5b6890" stroke-width="1.2"') + D.path('M-3.6 -10l-3.400 ' + (beat ? -3.6 : 2.4) + 'M3.6 -10l3.400 ' + (beat ? 2.4 : -3.6), 'none', 'stroke="#5b6890" stroke-width="1.1"') + D.path('M-5.4 ' + (beat ? -1.4 : -0.2) + 'q0 -2 2 -2t2 2z', shoe || PINK) + D.path('M1.4 ' + (beat ? -0.2 : -1.4) + 'q0 -2 2 -2t2 2z', shoe || PINK) + '<g transform="translate(-9.500 -24.500) scale(.19)">' + face(mood) + '</g>'); }

  K.look('lightboard', { world: 'wall:#c9f2e4:dots|none|0||pluck|4', host: '💡', fx: 'zing', face: face, art: function (p) {
    var c = SETS[SET], T = p.T, cx = 50, cy = p.top + 50, s = '<rect width="100" height="' + T + '" fill="' + c[0] + '"/>', i, a, b, yf = p.H < 100 ? 56 : p.top + 101, g = P.grad([P.light(c[2], 0.12), P.dark(c[2], 0.2)]);
    for (i = 0; i < 18; i++) if (i % 2) { a = i * 20 * Math.PI / 180; b = (i + 1) * 20 * Math.PI / 180; s += D.poly([[cx, cy], [cx + Math.cos(a) * 170, cy + Math.sin(a) * 170], [cx + Math.cos(b) * 170, cy + Math.sin(b) * 170]], c[1]); }
    // round lamps, a stripe of music, a shiny floor
    (p.H < 100 ? [[7, p.top - 12, 6], [22, p.top - 19, 4], [88, p.top + 9, 5], [76, p.top - 17, 5]] : [[8, p.top - 3.500, 4.200], [25, p.top + 1.500, 2.800], [43, p.top - 4, 3.400], [61, p.top + 1, 2.800]]).forEach(function (q, k) { s += D.circ(q[0], q[1], q[2], c[3]) + D.circ(q[0], q[1], q[2] * 0.68, k % 2 ? c[2] : GOLD) + D.circ(q[0], q[1], q[2] * 0.34, c[3]); });
    s += g.def + '<rect y="' + yf + '" width="100" height="' + (T - yf) + '" fill="' + g.url + '"/>'; for (i = -8; i <= 8; i++) s += D.poly([[50 + i * 7, yf], [50 + (i + 0.5) * 7, yf], [50 + (i + 0.5) * 15, T], [50 + i * 15, T]], c[3], 'opacity=".34"'); s += D.rect(0, yf - 1.2, 100, 1.8, c[4]);
    return s;
  } });

  /* ------------------------------------------------------------ painted things */
  // one bulb with its number. on: lit, dim: a soft hint of light
  function bulb(x, y, r, v, on, c, more, dim) {
    c = c || col(v); return '<g ' + (more || '') + '>' + (on ? D.circ(x, y, r * 1.28, c, 'opacity=".34"') : '') + D.circ(x, y + r * 0.12, r, on ? P.dark(c, 0.34) : '#10162e') + D.circ(x, y, r, on ? c : dim ? '#4a5688' : '#333e6b') + D.oval(x - r * 0.3, y - r * 0.42, r * 0.42, r * 0.24, '#fff', 'opacity="' + (on ? 0.75 : 0.16) + '" transform="rotate(-28 ' + (x - r * 0.3) + ' ' + (y - r * 0.42) + ')"') + (v == null || v === '' ? '' : K.txt(x, y + r * 0.36, v, r * (String(v).length > 1 ? 0.98 : 1.12), on ? '#3b1420' : '#b9c5ee')) + '</g>';
  }
  // the brass frame of the wall with little lamps all around
  function board(x, y, w, h, live) { var o = D.rect(x - 1.6, y - 0.6, w + 3.2, h + 3.4, 'rgba(80,30,10,.3)', 4) + D.rect(x - 1.6, y - 1.6, w + 3.2, h + 3.2, '#d9952b', 4) + D.rect(x - 0.9, y - 0.9, w + 1.8, h + 1.8, '#ffd86b', 3.4) + D.rect(x, y, w, h, NIGHT, 2.8), i, n = Math.round(w / 5), m = Math.round(h / 5), dot = function (a, b, k) { return D.circ(a, b, 0.62, (k % 2 === 0) === !live ? '#fffbe8' : '#e2562f', live && !fx.calm ? 'class="k-glow" style="animation-duration:.5s;animation-delay:-' + (k % 2) * 0.25 + 's"' : ''); }; for (i = 0; i <= n; i++) o += dot(x + w * i / n, y - 0.8, i) + dot(x + w * i / n, y + h + 0.8, i + 1); for (i = 1; i < m; i++) o += dot(x - 0.8, y + h * i / m, i) + dot(x + w + 0.8, y + h * i / m, i + 1); return o; }
  // BRAVO: one more letter after every round
  function bravo(X, y) { var o = '', i, on; for (i = 0; i < X.total; i++) { on = i < X.index || X.won() && i === X.index; o += '<g' + (X.won() && i === X.index && !fx.calm ? ' class="k-pop"' : '') + '>' + (on ? P.glow(50 + (i - (X.total - 1) / 2) * 11, y, 8, GOLD, 0.8) : '') + D.circ(50 + (i - (X.total - 1) / 2) * 11, y, 4.1, on ? '#e2562f' : 'rgba(255,255,255,.55)', 'stroke="' + (on ? '#ffd86b' : '#ffffff') + '" stroke-width=".8"') + K.txt(50 + (i - (X.total - 1) / 2) * 11, y + 2, 'BRAVO!'[i], 5.4, on ? '#fff6d8' : 'rgba(60,70,100,.35)') + '</g>'; } return o; }
  var tag = function (x, y, c, t) { var w = t.length * 2.1 + 9; return D.rect(x - w / 2, y - 3.6, w, 7.2, '#fff', 3.6, 'stroke="' + c + '" stroke-width=".7"') + D.circ(x - w / 2 + 3.8, y, 2.2, c) + K.txt(x + 2.6, y + 1.5, t, 4.2, '#3b2a4a'); };
  function party(X, x, y) { var st = X.stage; fx.punch(st, x, y, 1.05); fx.boom(st, 'confetti', x, y, { n: 50, colors: [GOLD, PINK, '#3aa6a0', '#ffffff'] }); [0, 1, 2].forEach(function (k) { X.sk.after(220 + k * 260, function () { fx.boom(st, 'star', 20 + k * 30, 40 + (k % 2) * 14, { n: 14 }); }); }); if (X.index === X.total - 1) fx.finale(X, [GOLD, PINK, '#7af0dc', '#ffffff']); }
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, SHOES = ['#ff5fa2', '#3aa6a0', '#8f56e0', '#e2562f', '#2f7bf0', '#3fa65f'], same = function (a, b) { return a.slice().sort().join() === b.slice().sort().join(); };
  function warm(X) { var n = 0; X.play({ html: '<svg viewBox="0 0 30 34" style="pointer-events:none"><g class="k-bob">' + bulby(15, 32, 1.24, 'idle', 0, SHOES[X.memo.kind]) + '</g></svg>', w: 44, h: 50, x: 50, y: 62, label: 'Bulby', hand: [60, 80], onTap: function (k, sp) { n = k; sp.set({ html: '<svg viewBox="0 0 30 34" style="pointer-events:none">' + bulby(15, 32, 1.24, 'yay', k % 2, SHOES[X.memo.kind]) + '</svg>', w: 44, h: 50 }); fx.boom(X.stage, 'spark', 50, 50, { n: 12 * k }); fx.note(X.stage, 68, 44, ['Boom!', 'Chak!', 'Boom boom!'][k - 1], GOLD); } }); }

  /* ------------------------------------------------------------ finding a pattern */
  var CH = { x0: 4, y0: 37, w: 9.2, h: 10.6 };
  var at = function (r, v) { return r.k === 'sum' ? [23.5 + (v % 10 - 1) * 12, 46.4 + (Math.floor(v / 10) - 1) * 8.6] : [CH.x0 + ((v - 1) % 10 + 0.5) * CH.w, CH.y0 + (Math.floor((v - 1) / 10) + 0.5) * CH.h]; };
  var show = function (r, v) { return r.k === 'sum' ? Math.floor(v / 10) + v % 10 : v; };
  // a little reason for every sum. It changes from round to round
  var tale = function (G, l) { return l[G.index % l.length]; };
  var FIND = {
    lesson: function (r) { var l = r.lit; return r.k === 'next' ? ['From ' + l[0] + ' to ' + l[1] + ' is a jump of ' + r.v + '. Every jump is ' + r.v + '!', { at: 0, say: l[l.length - 1] + ' and ' + r.v + ' more is ' + r.want[0] + '.' }, { at: 1, say: 'Then ' + r.want.slice(1).join(', then ') + '.' }] : r.k === 'cols' ? ['Read only the last digits: ' + l.map(function (v) { return v % 10; }).join(', ') + '.', { at: 1, say: 'Count on by ' + r.v + 's. The same last digits come back!' }, { at: r.want.length, say: 'So the ' + r.v + 's use only these columns.' }] : ['1 + ' + (r.v - 1) + ', then 2 + ' + (r.v - 2) + '. Both make ' + r.v + '.', { at: 0, say: 'One down, one to the left. It is a slide!' }]; },
    read: function (o, name) {
      var k = o.next ? 'next' : o.cols ? 'cols' : 'sum', v = o[k], i, all = [], r; if (k === 'sum') { if (!int(v, 4, 10)) fail('lightboard', name + ' needs `sum` from 4 to 10'); for (i = 1; i <= 6; i++) if (v - i >= 1 && v - i <= 6) all.push(i * 10 + v - i); var lit = o.lit || 2, mid = all.slice(lit); if (mid.length < 2) fail('lightboard', name + ' leaves fewer than 2 bulbs to light'); var last = all[lit - 1], t = []; for (i = 1; i <= mid.length && last + i * 10 < 70; i++) t.push(last + i * 10); return { k: k, v: v, lit: all.slice(0, lit), want: mid, trap: t }; }
      if (!int(v, 2, 10)) fail('lightboard', name + ' needs `' + k + '` from 2 to 10'); for (i = v; i <= 50; i += v) all.push(i);
      if (k === 'cols') { var d = [], n0 = Math.max(2, Math.floor(20 / v)); all.concat(all.map(function (x) { return x + 50 * v; })).forEach(function (x) { if (d.indexOf(x % 10) < 0) d.push(x % 10); }); if (v % 10 === 0) return { k: k, v: v, lit: all.slice(0, n0), want: [0], trap: [1], all: all }; return { k: k, v: v, lit: all.slice(0, n0), want: d, trap: [v % 10], all: all }; }
      var li = o.lit || 5, m = o.more || 3; if (all.length < li + m) fail('lightboard', name + ' runs past 50'); r = { k: k, v: v, lit: all.slice(0, li), want: all.slice(li, li + m), trap: [], all: all }; for (i = 1; i <= m; i++) r.trap.push(all[li - 1] + i); return r;
    },
    data: function () { return { on: [] }; }, action: function (r) { return r.k === 'cols' ? 'Light the wall!' : 'Play it!'; },
    say: function (r) { return r.k === 'cols' ? 'Flip a switch under every column the ' + r.v + 's will use.' : r.k === 'sum' ? 'Tap every bulb that belongs in the pattern.' : 'Tap the bulbs that come next in the pattern.'; },
    how: function (r) { return r.k === 'cols' ? ['Every switch lights up one whole column.', { at: 1, say: 'Flip one for every column the ' + r.v + 's will ever use.' }] : r.k === 'sum' ? ['The top number and the side number make each bulb.', { at: 1, say: 'Tap every bulb that makes ' + r.v + '.' }] : ['The lit bulbs are a song. Find how it jumps.', { at: 1, say: 'Tap the bulbs that come next.' }]; },
    ask: function (r) { return r.k === 'cols' ? 'Save power! Flip only the switches the ' + r.v + 's will need.' : r.k === 'sum' ? 'Bulby wants a slide of ' + r.v + 's. Two are lit. Light up all the rest!' : 'Bulby\'s song goes ' + r.lit.join(', ') + '. Light the next ' + r.want.length + '!'; },
    win: function (r) { var ev = r.v % 2 === 0; return r.k === 'cols' ? 'Last digits: ' + r.all.slice(0, Math.min(5, r.all.length)).map(function (x) { return x % 10; }).join(', ') + '. ' + (ev ? 'All even!' : 'Odd, even, odd, even!') : r.k === 'sum' ? 'The ' + r.v + 's make a slide! One number goes up 1, the other goes down 1.' : 'Up by ' + r.v + ' each time. ' + (ev ? 'And every one is even!' : 'And the colors take turns: odd, even!'); },
    why: function (r) { return r.k === 'cols' ? 'Look at the last digit of every lit bulb. ' + r.lit.slice(0, 4).join(', ') + '. Then keep counting!' : r.k === 'sum' ? 'Look at the shape the ' + r.v + 's make. It is a slide, not a wall.' : 'Look how far it jumps each time. Not 1. It jumps ' + r.v + '!'; },
    steps: function (r, slip) { return (slip ? r.trap : r.want).map(function (v) { return { tap: (r.k === 'cols' ? 's' : 'b') + v }; }); }, check: function (r, d) { return same(d.on, r.want); }, trap: function (r, d) { return same(d.on, r.trap); }, ready: function (r, d) { return d.on.length > 0; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), head = -1, order = [], beat = 0, odd = -1, fresh = -1, i; warm(X);
      var cells = []; if (r.k === 'sum') { for (i = 1; i <= 6; i++) for (var j = 1; j <= 6; j++) cells.push(i * 10 + j); } else for (i = 1; i <= 50; i++) cells.push(i);
      var tapped = function (v) { if (r.lit.indexOf(v) >= 0 && r.k !== 'cols') { sound('ding'); fx.boom(st, 'ring', at(r, v)[0], at(r, v)[1], { size: 0.5, colors: ['#ffffff'] }); return; } var k = d.on.indexOf(v); if (k >= 0) d.on.splice(k, 1); else d.on.push(v); d.moved = d.on.length > 0; head = -1; order = []; odd = -1; fresh = k >= 0 ? -1 : v; beat = 1 - beat; sound(k >= 0 ? 'tick' : 'pop'); };
      if (r.k === 'cols') { for (i = 1; i <= 10; i++) (function (c) { var x = CH.x0 + (c - 0.5) * CH.w, g = c % 10; K.hot(X, 's' + g, x, 97, CH.w, 12, 'Switch for numbers that end in ' + g, function () { tapped(g); }); })(i); K.touch(st, { x: 4, y: 37, w: 92, h: 53, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x) { var c = Math.max(1, Math.min(10, Math.floor((x - CH.x0) / CH.w) + 1)); return 's' + c % 10; } }); }
      else cells.forEach(function (v) { var q = at(r, v); K.hot(X, 'b' + v, q[0], q[1], r.k === 'sum' ? 11.6 : 9.2, r.k === 'sum' ? 9.6 : 10.4, 'Bulb ' + show(r, v), function () { tapped(v); }); });
      if (r.k !== 'cols') X.key('clear', 'Lights off', 22, 34, false, 'Turn my bulbs off', function () { if (!d.on.length) { sound('no'); return; } d.on = []; d.moved = false; head = -1; order = []; odd = -1; fresh = -1; sound('chop'); }, 4.4, 109);
      // the player runs over the lit bulbs. It stumbles on the first one that breaks the pattern
      var run = function (list, good, then) { order = list; var ms = Math.min(300, 2600 / list.length), k, stop = list.length; for (k = 0; k < list.length; k++) if (!good(list[k])) { stop = k; break; } for (k = 0; k < Math.min(list.length, stop + 1); k++) (function (q) { X.sk.after(200 + q * ms, function () { if (order !== list) return; head = q; beat = q % 2; if (q === stop) { odd = list[q]; sound('no'); fx.shake(st, 1); } else { sound('pop'); fx.boom(st, 'ring', at(r, list[q])[0], at(r, list[q])[1], { size: 0.5, colors: [col(show(r, list[q]))] }); } X.draw(); }); })(k); X.sk.after(300 + (Math.min(list.length, stop + 1)) * ms, function () { if (order === list && then) then(); }); };
      return {
        draw: function () {
          var o = bravo(X, 29.4), won = X.won(), hlp = X.teach >= 2 || X.help, cols = r.k === 'cols'; if (!X.started()) { V.set(o + (X.step() ? '' : '<svg x="28" y="37" width="44" height="50" viewBox="0 0 30 34"><g class="k-bob">' + bulby(15, 32, 1.24, 'idle', 0, SHOES[X.memo.kind]) + '</g></svg>')); return; }
          if (r.k === 'sum') {
            o += board(6, 36.4, 88, 60, won); o += K.txt(12, 42.4, '+', 6, '#fff'); for (i = 1; i <= 6; i++) o += D.rect(18.8 + (i - 1) * 12, 38, 9.4, 5, '#3aa6a0', 1.4) + K.txt(23.5 + (i - 1) * 12, 41.900, i, 4, '#fff') + D.rect(8, 43.4 + (i - 1) * 8.6, 8, 6, '#3aa6a0', 1.4) + K.txt(12, 47.900 + (i - 1) * 8.6, i, 4, '#fff');
          } else {
            o += board(CH.x0, CH.y0, 92, 53, won); if (cols) d.on.forEach(function (g) { var x = CH.x0 + ((g || 10) - 1) * CH.w; o += D.rect(x + 0.5, CH.y0 + 0.6, CH.w - 1, 51.8, g % 2 ? 'rgba(255,95,162,.34)' : 'rgba(255,201,40,.32)', 2); });
          }
          var all = cols && (won || head >= 0) ? r.all : r.lit;
          cells.forEach(function (v) { var q = at(r, v), mine = !cols && d.on.indexOf(v) >= 0, lit = r.lit.indexOf(v) >= 0 || mine || won && !cols && r.want.indexOf(v) >= 0 || cols && all.indexOf(v) >= 0 && (won || order.indexOf(v) >= 0 && order.indexOf(v) <= head), hop = order[head] === v; o += bulb(q[0], q[1], r.k === 'sum' ? 3.7 : 4.05, show(r, v), lit, v === odd ? '#c9d3ea' : null, !fx.calm && (hop || v === fresh) ? 'class="k-pop"' : won && lit ? 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + v % 7 * 0.1 + 's"' : ''); if (v === odd) o += D.circ(q[0], q[1], 5.4, 'none', 'stroke="#ff5d5d" stroke-width="1"'); });
          // help: the size of one jump
          if (hlp && r.k === 'next' && !won) for (i = 1; i < Math.min(3, r.lit.length); i++) { var a = at(r, r.lit[i - 1]), b = at(r, r.lit[i]); if (a[1] === b[1]) o += D.path('M' + (a[0] + 2) + ' ' + (a[1] - 3.4) + 'Q' + (a[0] + b[0]) / 2 + ' ' + (a[1] - 7) + ' ' + (b[0] - 2) + ' ' + (b[1] - 3.4), 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.6 1"') + D.rect((a[0] + b[0]) / 2 - 3.6, a[1] - 7.6, 7.2, 4.8, '#ffffff', 2.2) + K.txt((a[0] + b[0]) / 2, a[1] - 3.7, '+' + r.v, 4.2, '#b3306a'); }
          if (hlp && r.k === 'sum' && !won) o += D.arrow(at(r, r.lit[0])[0], at(r, r.lit[0])[1], at(r, r.lit[r.lit.length - 1])[0] - 9, at(r, r.lit[r.lit.length - 1])[1] + 6.4, '#ffffff', 0.9);
          if (cols) { for (i = 1; i <= 10; i++) { var g = i % 10, on = d.on.indexOf(g) >= 0, x = CH.x0 + (i - 0.5) * CH.w; o += D.rect(x - 4, 92.2, 8, 11.4, '#fff6e2', 2, 'stroke="#d9952b" stroke-width=".5"') + D.rect(x - 1.5, 93.2, 3, 5, NIGHT, 1.5) + D.circ(x, on ? 94.4 : 97, 1.700, on ? col(g) : '#aab4cc', 'stroke="#fff" stroke-width=".4"') + K.txt(x, 102.6, g, 4, on ? '#b3306a' : '#3b2a4a'); } o += D.text(50, 110, 'last digit', 4.6, '#3b2a4a', 'middle', '#fff6e2'); }
          var ly = cols ? 117 : 104; if (cols) o += tag(16, ly - 1, GOLD, EVEN) + tag(38, ly - 1, PINK, ODD); else o += tag(52, 104.6, GOLD, EVEN) + tag(52, 113.6, PINK, ODD);
          o += bulby(85, 119.6, cols ? 0.62 : 0.86, won ? 'yay' : odd >= 0 ? 'oh' : 'idle', beat, SHOES[X.memo.kind]); V.set(o);
        },
        point: function () { if (X.teach < 1 || X.teach < 2 && d.moved) return null; var w = r.want.filter(function (v) { return d.on.indexOf(v) < 0; }); if (!w.length) return null; if (r.k === 'cols') return [CH.x0 + ((w[0] || 10) - 0.5) * CH.w, 104]; var q = at(r, w[0]); return [q[0] + 1, q[1] + 6]; },
        miss: function () {
          X.say('Listen...'); var list, good; if (r.k === 'cols') { list = r.all; good = function (v) { return d.on.indexOf(v % 10) >= 0; }; } else { list = r.lit.concat(d.on.slice().sort(function (a, b) { return a - b; })); good = function (v) { return r.lit.indexOf(v) >= 0 || r.want.indexOf(v) >= 0; }; }
          run(list, good, function () { X.say(r.k === 'cols' ? (odd >= 0 ? odd + ' needs a switch too! It ends in ' + odd % 10 + '.' : 'One switch has no light in it. Look again!') : odd >= 0 ? 'Clunk! ' + show(r, odd) + ' breaks the beat.' : 'Nice beat! But some bulbs are missing.'); X.draw(); X.later(4200, function () { head = -1; order = []; odd = -1; X.say(X.askFor()); }); });
        },
        win: function () { run(r.k === 'cols' ? r.all : r.lit.concat(r.want), function () { return true; }); X.say(r.k === 'cols' ? 'The whole wall lights up!' : 'What a beat!'); party(X, 50, 60); }
      };
    }
  };

  /* ------------------------------------------------------------ why is it always even? */
  var WALL = {
    lesson: function (r) { return r.k === 'hunt' ? [r.rows + ' rows, 2 columns: ' + r.rows * 2 + ' bulbs. All in pairs.', { at: 1, say: '3 columns: ' + r.rows * 3 + ' bulbs. One has no partner!' }] : r.k === 'add' ? [r.a + ' is all pairs. ' + r.b + ' is all pairs.', { at: 1, say: 'Split every pair: one up, one down. Always the same!' }] : ['Share the rows. ' + r.rows + ' rows is ' + r.ans + ' rows and ' + r.ans + ' rows.', { at: 1, say: 'Every new column splits ' + r.ans + ' and ' + r.ans + ' too. Always!' }]; },
    read: function (o, name) {
      if (o.hunt) { if (!int(o.hunt, 3, 7) || o.hunt % 2 === 0) fail('lightboard', name + ' needs `hunt`: 3, 5 or 7 rows'); return { k: 'hunt', rows: o.hunt, n: 2 }; }
      if (o.add) { var a = o.add[0], b = o.add[1]; if (!int(a, 2, 12) || !int(b, 2, 12) || a % 2 || b % 2 || a === b || a + b > 18) fail('lightboard', name + ' needs `add`: two different even numbers, 18 at most in all'); return { k: 'add', a: a, b: b, rows: 2, n: (a + b) / 2, ans: 1, trap: a / 2 }; }
      if (!int(o.cut, 2, 8) || o.cut % 2 || !int(o.n, 2, 8) || o.n % 2 || o.cut === 2) fail('lightboard', name + ' needs `cut`: 4, 6 or 8 rows, and `n`: an even width from 2 to 8'); return { k: 'cut', rows: o.cut, n: o.n, ans: o.cut / 2, trap: o.n / 2 };
    },
    data: function (r) { return r.k === 'hunt' ? { n: r.n } : { dir: '', at: 0 }; }, action: function (r) { return r.k === 'hunt' ? 'Found one!' : 'Test every number!'; },
    say: function (r) { return r.k === 'hunt' ? 'Drag the wall wider or thinner. Every bulb wants a partner!' : 'Swipe across the wall to cut it into two equal parts.'; },
    how: function (r) { return r.k === 'hunt' ? ['Every bulb wants a partner to dance with.', { at: 1, say: 'Drag the wall wider until one is left alone.' }] : ['Swipe across the wall to cut it.', { at: 1, say: 'Gold is one part. Blue is the other. They must match!' }]; },
    ask: function (r) { return r.k === 'hunt' ? 'Dance partners! ' + r.rows + ' rows: is it always even? Find a lonely bulb!' : r.k === 'add' ? 'Two DJs share ' + r.a + ' + ' + r.b + ' lights. Cut it fair, for ANY two even numbers!' : 'Two DJs share ' + r.rows + ' rows of lights. Cut it fair, for ANY size of wall!'; },
    win: function (r) { return r.k === 'hunt' ? r.rows + ' × an odd number leaves one alone. So ' + r.rows + ' × n is even only sometimes.' : r.k === 'add' ? 'Both numbers are made of pairs. So the total is all pairs too!' : r.rows + ' is ' + r.rows / 2 + ' and ' + r.rows / 2 + '. So it always splits into two equal parts!'; },
    why: function (r) { return r.k === 'hunt' ? 'Everyone has a partner there. Try the numbers next to it!' : r.k === 'add' ? 'That cut gives ' + r.a + ' and ' + r.b + '. Cut through the pairs!' : 'That works for ' + r.n + '. But what about ' + (r.n - 1) + '? Share the ROWS, not the columns.'; },
    steps: function (r, slip) { return r.k === 'hunt' ? [{ tap: 'wide', times: slip ? 2 : 1 }] : [{ tap: slip ? 'v' + r.trap : 'h' + r.ans }]; },
    check: function (r, d) { return r.k === 'hunt' ? d.moved && r.rows * d.n % 2 === 1 : d.dir === 'h' && d.at === r.ans; }, trap: function (r, d) { return r.k === 'hunt' ? d.n === 4 : d.dir === 'v' && d.at === r.trap; },
    scene: function (X) {
      var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), hunt = r.k === 'hunt', add = r.k === 'add', c = add ? Math.min(10.5, 79 / r.n) : Math.min(8.6, 43 / r.rows), bx = 15, by = 53.4 + (add ? 8 : (43 - r.rows * c) / 2), test = 0, tn = r.n, ta = r.a, beat = 0, flash = false, tests = 0, i, pick0 = null; warm(X);
      var stopTest = function () { test = 0; tn = r.n; ta = r.a; tests += 1; flash = false; };
      var cutTo = function (dir, k) { return function () { d.dir = dir; d.at = k; d.moved = true; stopTest(); beat = 1 - beat; sound('chop'); fx.boom(st, 'spark', dir === 'h' ? bx + r.n * c / 2 : bx + k * c, dir === 'h' ? by + k * c : by + r.rows * c / 2, { n: 20, colors: ['#ffffff', '#7af0dc'] }); }; };
      if (hunt) {
        var wide = function (dv) { return function () { var v = d.n + dv; if (v < 1 || v > 9) { sound('no'); return; } d.n = v; d.moved = true; flash = false; beat = 1 - beat; sound('pop'); }; };
        X.key('thin', '◀ thinner', 28, 40, false, 'One column less', wide(-1), 4.6, 109); X.key('wide', 'wider ▶', 72, 40, true, 'One column more', wide(1), 4.6, 109);
        K.touch(st, { x: 10, y: 44, w: 88, h: 54, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x) { return Math.max(1, Math.min(9, Math.round((x - bx) / c))); }, inc: 'wide', dec: 'thin' });
      } else {
        for (i = 1; i < r.rows; i++) K.hot(X, 'h' + i, 7.5, by + i * c, 12, 9.6, 'Cut across, under row ' + i, cutTo('h', i)); for (i = 1; i < r.n; i++) K.hot(X, 'v' + i, bx + i * c, by - 5.4, 9.6, 9.6, 'Cut down, after column ' + i, cutTo('v', i));
        K.touch(st, { x: 13, y: by - 1, w: 86, h: r.rows * c + 4, z: 11, on: function () { return X.started() && !X.won(); }, start: function (p) { pick0 = p; }, tap: function (x, y) { var dx = Math.abs(x - pick0[0]), dy = Math.abs(y - pick0[1]), hz = dx >= dy, k; if (dx + dy < 3) { var fy = (y - by) / c, fx1 = (x - bx) / c; hz = Math.abs(fy - Math.round(fy)) <= Math.abs(fx1 - Math.round(fx1)); } k = hz ? Math.max(1, Math.min(r.rows - 1, Math.round(((y + pick0[1]) / 2 - by) / c))) : Math.max(1, Math.min(r.n - 1, Math.round(((x + pick0[0]) / 2 - bx) / c))); return (hz ? 'h' : 'v') + k; } });
      }
      var cutAt = function (n) { return d.dir === 'v' && test && d.at === r.n / 2 ? Math.floor(n / 2) : d.at; };
      var halves = function (n) { var L = d.dir === 'h' ? d.at * n : Math.min(cutAt(n), n) * r.rows; return [L, r.rows * n - L]; };
      // the machine tries other numbers. The child's cut stays where it is
      var tryAll = function (list, then) { stopTest(); var id = tests, k; test = 1; for (k = 0; k < list.length; k++) (function (q) { X.sk.after(350 + q * 520, function () { if (id !== tests) return; tn = add ? (list[q][0] + list[q][1]) / 2 : list[q]; if (add) ta = list[q][0]; var h = halves(tn), ok = h[0] === h[1]; beat = q % 2; flash = !ok; sound(ok ? 'pop' : 'no'); if (!ok) { tests += 1; fx.shake(st, 1); X.draw(); then(false); return; } X.draw(); if (q === list.length - 1) then(true); }); })(k); };
      return {
        draw: function () {
          var o = bravo(X, 29.4), won = X.won(), n = hunt ? d.n : tn, i, j; if (!X.started()) { V.set(o + (X.step() ? '' : '<svg x="28" y="37" width="44" height="50" viewBox="0 0 30 34"><g class="k-bob">' + bulby(15, 32, 1.24, 'idle', 0, SHOES[X.memo.kind]) + '</g></svg>')); return; }
          // the sign of the show: what is being tested
          var t = add ? (test || won ? ta + ' + ' + (tn * 2 - ta) : r.a + ' + ' + r.b) + ' = ' + n * 2 : r.rows + ' × ' + n + ' = ' + r.rows * n; o += D.rect(14, 34.8, 72, 8.8, '#e2562f', 3, 'stroke="#ffd86b" stroke-width=".9"') + K.txt(50, 41.300, t, 6, '#fff6d8') + D.circ(20, 39.2, 1.300, '#fffbe8') + D.circ(80, 39.2, 1.300, '#fffbe8');
          var full = add ? Math.max(n, r.n) : 9; o += board(bx - 1.2, by - 1.2, full * c + 2.4, r.rows * c + 2.4, won);
          // where each bulb belongs
          for (i = 0; i < full; i++) for (j = 0; j < r.rows; j++) {
            var x = bx + (i + 0.5) * c, y = by + (j + 0.5) * c, here = i < n, first = d.dir === 'h' ? j < d.at : i < cutAt(n), extra = false; if (!here) { if (!add) o += D.circ(x, y, c * 0.36, 'rgba(255,255,255,.07)'); continue; }
            if (hunt) { var id = i * r.rows + (i % 2 ? r.rows - 1 - j : j), lone = r.rows * n % 2 && id === r.rows * n - 1; o += lone ? '<g class="k-glow">' + bulb(x, y, c * 0.42, '', true, PINK) + '</g>' + D.text(x, y + 1.300, '?', 4.6, '#fff', 'middle', '#8a1c4e') : bulb(x, y, c * 0.38, '', true, GOLD); }
            else { if (flash && d.dir === 'v') { extra = i >= cutAt(n) * 2; } o += bulb(x, y, c * 0.42, '', true, !d.dir ? (add ? (i < ta / 2 ? '#7ad7f0' : '#b9a2ff') : '#8fa0d8') : first ? GOLD : '#4cc9f0', extra ? 'class="k-shake"' : won ? 'class="k-bob" style="animation-duration:.7s;animation-delay:-' + (i + j) * 0.08 + 's"' : ''); if (extra) o += D.circ(x, y, c * 0.5, 'none', 'stroke="#ff5d5d" stroke-width=".8"'); }
          }
          if (hunt) { // a loop around every pair
            var tot = r.rows * n, spot = function (q) { var a = Math.floor(q / r.rows), b = q % r.rows; return [bx + (a + 0.5) * c, by + ((a % 2 ? r.rows - 1 - b : b) + 0.5) * c]; }; for (i = 0; i + 1 < tot; i += 2) { var a = spot(i), b = spot(i + 1); o += D.line(a[0], a[1], b[0], b[1], '#ffffff', c * 0.94, 'opacity=".22"') + D.line(a[0], a[1], b[0], b[1], '#ffffff', 0.9, 'opacity=".9"'); }
            o += D.rect(bx + n * c + 0.4, by - 2, 1.900, r.rows * c + 4, '#7af0dc', 0.9) + D.poly([[bx + n * c + 3.4, by + r.rows * c / 2 - 2.4], [bx + n * c + 6.4, by + r.rows * c / 2], [bx + n * c + 3.4, by + r.rows * c / 2 + 2.4]], '#7af0dc'); o += D.text(bx - 6.500, by + r.rows * c / 2 - 0.6, r.rows, 7, '#e2562f', 'middle', '#fff6e2') + D.text(bx - 6.500, by + r.rows * c / 2 + 4, 'rows', 3.6, '#e2562f', 'middle', '#fff6e2');
            var lonely = tot % 2; o += D.rect(22, 94.4, 56, 7.4, lonely ? PINK : GOLD, 3.6, 'stroke="#fff" stroke-width=".7"') + K.txt(50, 99.900, lonely ? '1 bulb is alone: odd' : 'all in pairs: even', 4.8, '#3b1420');
          } else {
            // the places to cut: one tick for every line between rows and columns
            if (!won) { for (i = 1; i < r.rows; i++) o += D.poly([[4.500, by + i * c - 2], [10.500, by + i * c - 2], [13, by + i * c], [10.500, by + i * c + 2], [4.500, by + i * c + 2]], d.dir === 'h' && d.at === i ? '#e2562f' : '#ffffff', 'stroke="#d9952b" stroke-width=".5"'); for (i = 1; i < r.n; i++) o += D.poly([[bx + i * c - 2, by - 8.600], [bx + i * c + 2, by - 8.600], [bx + i * c + 2, by - 4.400], [bx + i * c, by - 2], [bx + i * c - 2, by - 4.400]], d.dir === 'v' && d.at === i ? '#e2562f' : '#ffffff', 'stroke="#d9952b" stroke-width=".5"'); }
            if (d.dir) o += d.dir === 'h' ? D.line(bx - 2, by + d.at * c, bx + full * c + 2, by + d.at * c, '#7af0dc', 2.2, 'opacity=".5"') + D.line(bx - 2, by + d.at * c, bx + full * c + 2, by + d.at * c, '#ffffff', 0.9) : D.line(bx + cutAt(n) * c, by - 2, bx + cutAt(n) * c, by + r.rows * c + 2, '#7af0dc', 2.2, 'opacity=".5"') + D.line(bx + cutAt(n) * c, by - 2, bx + cutAt(n) * c, by + r.rows * c + 2, '#ffffff', 0.9);
            if (add) { var aa = test || won ? ta : r.a, bb = n * 2 - aa; o += D.text(bx + aa / 4 * c, by + 2 * c + 8.6, aa, 7, '#1f86a8', 'middle', '#fff6e2') + D.text(bx + (aa / 2 + bb / 4) * c, by + 2 * c + 8.6, bb, 7, '#7a55d8', 'middle', '#fff6e2') + D.text(bx + aa / 2 * c, by + 2 * c + 8.2, '+', 6, '#3b2a4a', 'middle', '#fff6e2'); }
            // the two parts on a little scale
            var h = d.dir ? halves(n) : ['?', '?'], eq = h[0] === h[1], hl = X.teach >= 1 || X.help || won || test || d.dir; o += D.rect(8, 103, 26, 12, GOLD, 3, 'stroke="#fff" stroke-width=".8"') + K.txt(21, 111.300, hl ? h[0] : '?', 7, '#3b1420') + D.rect(46, 103, 26, 12, '#4cc9f0', 3, 'stroke="#fff" stroke-width=".8"') + K.txt(59, 111.300, hl ? h[1] : '?', 7, '#10264a') + D.text(40, 111.600, !d.dir ? '' : eq ? '=' : '≠', 8, eq ? '#0f9d63' : '#d6334a', 'middle', '#fff6e2') + D.text(21, 120, 'one part', 4.2, '#3b2a4a', 'middle', '#fff6e2') + D.text(59, 119.600, 'other part', 4.2, '#3b2a4a', 'middle', '#fff6e2');
          }
          if (!hunt) o += bulby(87, 119.6, 0.86, won ? 'yay' : flash ? 'oh' : 'idle', beat, SHOES[X.memo.kind]); V.set(o);
        },
        point: function () { if (X.teach < 1 || d.moved && (hunt ? r.rows * d.n % 2 : d.dir === 'h' && d.at === r.ans)) return null; if (X.teach < 2 && d.moved) return null; return hunt ? [76, 116] : [8, by + r.ans * c + 1]; },
        miss: function () {
          if (hunt) { X.say(d.n + ' columns: everyone has a partner. Try the next number!'); X.later(3400, function () { X.say(X.askFor()); }); return; }
          var h = halves(r.n); if (h[0] !== h[1]) { flash = false; X.say(h[0] + ' and ' + h[1] + '. Those do not match yet!'); fx.shake(st, 0.8); X.later(3600, function () { X.say(X.askFor()); }); return; }
          X.say('It works for ' + r.n + '! Now the machine tries other numbers...'); X.wave += 1; var mine = X.wave; tryAll([r.n + (r.n < 8 ? 2 : -2), r.n + 1], function () { if (mine !== X.wave) return; var q = halves(tn); X.say('Oh! For ' + tn + ' it is ' + q[0] + ' and ' + q[1] + '. It only works sometimes!'); X.later(5200, function () { stopTest(); X.say(X.askFor()); }); });
        },
        win: function () {
          if (hunt) { X.say('Aha! ' + r.rows + ' × ' + d.n + ' = ' + r.rows * d.n + '. Not always even!'); party(X, 50, 65); return; }
          X.say('Testing every number...'); tryAll(add ? [[2, 4], [8, 4], [4, 10], [2, 16], [r.a, r.b]].filter(function (q) { return q[0] + q[1] <= r.n * 2; }) : [1, 3, 5, 7, 9, r.n], function () { X.say('It works every time. ALWAYS even!'); sound('ding'); X.draw(); }); party(X, 50, 65);
        }
      };
    }
  };

  // the voice cannot say × ÷ −, so a lesson uses words
  function aloud(l) { var f = function (t) { t = t.replace(/\s*×\s*/g, ' times ').replace(/\s*÷\s*/g, ' divided by ').replace(/−\s*/g, 'minus ').replace(/^\s+/, ''); return t.charAt(0).toUpperCase() + t.slice(1); }; return l.map(function (q) { return typeof q === 'object' ? { at: q.at, say: f(q.say) } : f(q); }); }

  S.shell.add('lightboard', function (spec) {
    SET = SETS[spec.set] ? spec.set : 'mint'; var of = function (G) { return G.r.job === 'wall' ? WALL : FIND; }, run = function (key) { return function (G) { var v = of(G)[key]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('lightboard', spec, {
      picks: ['👟', '🎧', '🎵', '🌟', '🎀', '🍬'], pickKey: 'shoes', pickLabel: 'Pick this for Bulby', lines: ['Pick a lucky charm for the show!', 'Tap Bulby 3 times. Dance!'], intro: 'Pick a lucky charm for the show. Make Bulby dance!', host: '💡', hostLabel: 'Bulby', emoji: '💡', done: 'Bravo! What a show!', last: 'Last act. The big one!', askSize: 4.5, cheerAt: [50, 97],
      read: function (o, name) { var k = ['next', 'cols', 'sum', 'cut', 'add', 'hunt'].filter(function (q) { return o[q] != null; }), wall = /^(cut|add|hunt)$/.test(k[0]); if (k.length !== 1) fail('lightboard', name + ' needs one of `next`, `cols`, `sum`, `cut`, `add`, `hunt`'); var r = (wall ? WALL : FIND).read(o, name); r.job = wall ? 'wall' : 'find'; return r; },
      lesson: function (G) { return aloud(of(G).lesson(G.r)); }, how: function (G) { return aloud(of(G).how(G.r)); }, data: run('data'), say: run('say'), ask: run('ask'), action: run('action'), win: run('win'), why: run('why'), steps: function (G, slip) { return of(G).steps(G.r, slip); },
      check: function (r, d) { return (r.job === 'wall' ? WALL : FIND).check(r, d); }, trap: function (r, d) { return (r.job === 'wall' ? WALL : FIND).trap(r, d); }, ready: function (r, d) { return r.job === 'wall' ? d.moved : FIND.ready(r, d); },
      scene: function (X) { return (X.r.job === 'wall' ? WALL : FIND).scene(X); }
    });
  });
})();
