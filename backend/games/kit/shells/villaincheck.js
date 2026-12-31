/* Sidekick game shell: villaincheck. Villain Coat Check: the annual gala of villains, seen from the coat check. Two facts about every guest: a cape or not, and a cat (or a top hat) or not. It sits on core.js, look.js, pieces.js.
   GAME ONE, the coat check. Every cape needs a hook, every cat a basket. A guest with both needs one of each, so the 12 with both count in both totals.
     kind: 'list', both: 9, cape: 7, cat: 5, none: 4      a guest list in words. Pull out a rail of hooks and a shelf of baskets. trap: 7 and 5, without the ones who bring both
     kind: 'table', the same keys                         the same facts in a two-way table with empty totals
     kind: 'part', the same keys                          the list says how many guests there are in all, and not how many have only a cape
     thing: 'cat' (default) or 'hat'                      what the shelf is for
   GAME TWO, the ride home. Each group gets a limo, and the whole limo is 100% of that group.
     kind: 'limo', both: 12, cape: 8, cat: 4, none: 6     12 of 20 with a cape have a cat (60%), 4 of 10 without a cape (40%). Pull the wall in each limo so that everybody has equal room, then
                                                          tap the headline: more often with a cape, without one, or no difference. trap: 12 of the 16 cats and 4 of the 16 cats (75% and 25%)
   Limits: at most 40 on the rail and on the shelf, 80 guests. limo: groups of 5 to 80 (a group over 20 is drawn as 20 heads), all four percents a multiple of 5, and the trap at least 5 away.
   Round keys: kind and the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), night ('gala' | 'street'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, NIGHT = 'gala', GOLD = '#f0c05a', MINT = '#6fe0c0', INK = '#1b1020', PAPER = '#fbf3e2';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var many = function (id, n) { var out = []; for (var i = 0; i < n; i++) out.push({ tap: id }); return out; };
  var word = function (x, y, t, size, c, anchor) { return K.txt(x, y, t, size, c || PAPER, anchor || 'middle'); };

  // ---- the guests. (x, y) is where they stand, 30 tall. n: which one. o: cape, thing, only the top half (bust), sx: squashed
  var SKIN = ['#e8c39e', '#9a6a4b', '#c9e3b4', '#b9c6e8', '#c68a5e', '#e6b8d0'], SUIT = ['#3b2a4a', '#24404f', '#4a2230', '#2f3b2a', '#3a3550'], CAPE = ['#d93a52', '#7a4fd0', '#1f9b8a', '#e07b2c', '#3f6fd6', '#b83a90'];
  var from = function (r, i) { return r.p[i] === 50 ? 80 : 50; };
  var cat = function (x, y, k, c, mood) { c = c || '#f3eee6'; var d = P.dark(c, 0.250); return P.at(x, y, k, D.path('M3 -1q3.500 0 3 -4', 'none', 'stroke="' + c + '" stroke-width="1.100"') + D.oval(0, -2, 3.200, 2.300, c) + D.path('M-2.500 -6.500l-.300 -2.500 1.900 1.200zM2.500 -6.500l.300 -2.500 -1.900 1.200z', c) + D.oval(0, -5.200, 2.900, 2.300, c) + (mood === 'smug' ? D.path('M-1.900 -5.400h1.400M.500 -5.400h1.400', 'none', 'stroke="' + INK + '" stroke-width=".5"') : D.circ(-1.100, -5.400, 0.450, INK) + D.circ(1.100, -5.400, 0.450, INK)) + D.path('M-.600 -4.400q.600 .500 1.200 0', 'none', 'stroke="' + INK + '" stroke-width=".3"') + D.path('M-1.200 -7.200v.900M0 -7.400v1M1.200 -7.200v.900', 'none', 'stroke="' + d + '" stroke-width=".4"')); };
  var hat = function (x, y, k) { return P.at(x, y, k, D.rect(-3, -6.500, 6, 6, '#241a30', 0.500, 'stroke="#594a70" stroke-width=".3"') + D.rect(-3, -2.200, 6, 1.200, '#d93a52') + D.oval(0, -0.500, 4.700, 1, '#241a30', 'stroke="#594a70" stroke-width=".3"')); };
  var CATS = ['#f3eee6', '#3a3340', '#e09a4a', '#a7adbd', '#d9c39a'];
  var villain = function (x, y, k, n, o) {
    var sk = SKIN[n % 6], su = SUIT[n % 5], ca = CAPE[(n * 5 + 1) % 6], s = '', hair = ['#1b1622', '#e9e4ee', '#6a3a24', '#1b1622'][n % 4], top = -20;
    if (o.cape) s += o.bust ? D.path('M-5.500 -8l1.500 -6h8l1.500 6v3h-11z', ca) : D.path('M-3.500 -14.500q3.500 -2 7 0l4 14.500q-7.500 2 -15 0z', ca) + D.path('M-2 -13.500l-3 13.700M2 -13.500l3 13.700', 'none', 'stroke="' + P.dark(ca, 0.250) + '" stroke-width=".5"');
    if (!o.bust) s += D.rect(-2.400, -6, 1.900, 6, INK, 0.400) + D.rect(0.500, -6, 1.900, 6, INK, 0.400);
    s += D.path('M-3 -14q3 -1.500 6 0l.800 ' + (o.bust ? 9 : 8.500) + 'h-7.600z', su) + D.path('M-1.100 -14.300l1.100 3.500 1.100 -3.500z', '#f4eee6'); if (o.cape) s += D.path('M-4.500 -12.500l-.900 -5.500 3.800 3.500zM4.500 -12.500l.900 -5.500 -3.800 3.500z', P.light(ca, 0.150));
    s += D.oval(0, top + 2.500, 3, 3.500, sk) + D.circ(-1.100, top + 2.200, 0.450, INK) + D.circ(1.100, top + 2.200, 0.450, INK);
    s += [D.path('M-2.600 ' + (top + 4) + 'q1.300 1 2.600 0 1.300 1 2.600 0 .600 -1 1.200 -.800M-2.600 ' + (top + 4) + 'q-.600 -1 -1.200 -.800', 'none', 'stroke="' + INK + '" stroke-width=".5"') + D.path('M-3 ' + (top + 1) + 'q3 -4.500 6 0l-3 -1.200z', hair), D.circ(1.100, top + 2.200, 1.050, 'none', 'stroke="' + GOLD + '" stroke-width=".35"') + D.path('M-3 ' + (top + 1) + 'q0 -3 3 -3.300t3 3.300q-1.500 -1.600 -3 -1.600t-3 1.600z', hair), D.rect(-2.500, top + 1.500, 5, 1.300, INK, 0.500) + D.circ(-1.100, top + 2.200, 0.400, '#ffffff') + D.circ(1.100, top + 2.200, 0.400, '#ffffff'), D.path('M-3.200 ' + (top + 2) + 'q-1.500 -5.500 3.200 -5.500t3.200 5.500l-1.200 -2.500h-4z', hair) + D.path('M-.700 ' + (top + 5) + 'l.700 1.600 .700 -1.600z', hair)][n % 4];
    s += D.path('M-1.900 ' + (top + 1.100) + 'l1.500 .600M1.900 ' + (top + 1.100) + 'l-1.500 .600', 'none', 'stroke="' + INK + '" stroke-width=".4"') + (n % 4 === 1 || n % 4 === 2 ? D.path('M-1 ' + (top + 4.500) + 'q1.300 .500 2 -.400', 'none', 'stroke="' + INK + '" stroke-width=".35"') : '');
    if (o.thing === 'cat') s += cat(0, top - 0.200, 0.750, CATS[(n * 3) % 5], 'smug'); if (o.thing === 'hat') s += hat(0, top + 0.300, 0.750);
    return P.at(x, y, 1, '<g transform="scale(' + f2(k * (o.sx || 1)) + ' ' + f2(k) + ')">' + s + '</g>', o.more);
  };
  // Colin from the coat check. He wears what has no place: capes, and cats or hats on his head
  var colin = function (x, y, k, capes, things, thing, mood) {
    var s = D.oval(0, 0.300, 8, 1.200, 'rgba(0,0,0,.35)'), i, w; for (i = Math.min(12, capes); i > 0; i--) { w = 5.500 + i * 0.850; s += D.path('M' + -w * 0.550 + ' -17q' + w * 0.550 + ' -3 ' + w * 1.100 + ' 0l' + w * 0.550 + ' 17q-' + w * 1.100 + ' 2.500 -' + w * 2.200 + ' 0z', CAPE[i % 6], 'stroke="' + P.dark(CAPE[i % 6], 0.300) + '" stroke-width=".4"'); }
    s += D.rect(-3, -8, 2.500, 8, INK, 0.500) + D.rect(0.500, -8, 2.500, 8, INK, 0.500) + D.path('M-4 -18q4 -1.800 8 0l.800 11h-9.600z', '#8c2f45') + D.path('M-1.500 -18.300l1.500 4.500 1.500 -4.500z', '#ffffff') + D.path('M0 -17.300l-1.700 -1v2zM0 -17.300l1.700 -1v2z', INK) + D.circ(0, -12.500, 0.350, GOLD) + D.circ(0, -10.300, 0.350, GOLD) + D.path('M-4 -17q-2.300 3 -1.700 8M4 -17q2.300 3 1.700 8', 'none', 'stroke="#8c2f45" stroke-width="1.900"');
    if (capes) s += D.path('M-5.500 -15.500l-1.200 -6 4.500 4.200zM5.500 -15.500l1.200 -6 -4.500 4.200z', CAPE[1]);
    s += D.oval(0, -22.500, 3.500, 4.200, '#e2b48d') + D.path('M-3.500 -23.500q0 -4 3.500 -4t3.500 4q-1.800 -2 -3.500 -2t-3.500 2z', '#5a3a26') + (mood === 'fine' ? D.path('M-2.100 -22.800q.700 -.900 1.400 0M.700 -22.800q.700 -.900 1.400 0M-1.300 -20.200q1.300 1.200 2.600 0', 'none', 'stroke="' + INK + '" stroke-width=".5"') : D.circ(-1.300, -22.700, 0.500, INK) + D.circ(1.300, -22.700, 0.500, INK) + D.line(-1.200, -20, 1.200, -20, INK, 0.450));
    for (i = 0; i < Math.min(7, things); i++) s += thing === 'hat' ? hat((i % 2 ? 0.600 : -0.500), -25.800 - i * 2.700, 0.800) : cat((i % 3 - 1) * 0.800, -26 - i * 3.600, 0.720, CATS[i % 5], 'smug');
    return P.at(x, y, k, s);
  };

  K.look('villaincheck', { sound: 'pluck|-4', fx: 'thud', sleek: { bg: ['#1d1024', '#4a1a35'], acc: GOLD, acc2: MINT, light: false, pattern: 'none', crew: { style: 'crop', gear: 'none', skin: '#e2b48d', hair: '#5a3a26', top: '#8c2f45' } }, art: function (p) {
    var t = p.top, H = p.T, s, i, w = P.grad(['#2b1433', '#5a2140', '#7a2c45']), y;
    if (NIGHT === 'street') { w = P.grad(['#10142e', '#28234f', '#5a3161']); s = w.def + D.rect(0, 0, 100, H, w.url); for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * (t + 40), 0.150 + p.rnd() * 0.300, '#ffffff', 'opacity=".7"'); s += P.moon(8, t + 1.500, 3.800); for (i = 0; i < 9; i++) s += P.tower(6 + i * 11.500, t + 54, 9.500, 22 + (i * 17) % 26, ['#241c40', '#2c2150', '#1f1a3a'][i % 3], true, i + 3); return s + D.rect(0, t + 54, 100, H, '#171326'); }
    s = w.def + D.rect(0, 0, 100, H, w.url); for (i = 0; i < 9; i++) for (y = 0; y < 14; y++) s += D.path('M' + (i * 12.500 + (y % 2 ? 6 : 0)) + ' ' + (y * 9 + 3) + 'q2 -3 4 0 -2 3 -4 0z', '#ffffff', 'opacity=".05"');
    s += D.path('M30 0q20 9 40 0M50 4v4', 'none', 'stroke="' + GOLD + '" stroke-width=".6"') + [38, 44, 50, 56, 62].map(function (x, k) { return D.circ(x, 7 + (k === 2 ? 2.500 : k % 2 ? 1.500 : 0), 0.900, '#fff0b8') + P.glow(x, 8, 5, '#ffe9a0', 0.350); }).join('');
    y = t + 116; s += D.rect(0, y, 100, H - y, '#3a1722') + D.rect(0, y, 100, 0.800, GOLD, 0, 'opacity=".6"'); return s;
  } });

  var THING = { cat: { one: 'cat', many: 'cats', place: 'baskets', spot: 'basket' }, hat: { one: 'top hat', many: 'top hats', place: 'boxes', spot: 'box' } };
  // ---- the two-way table. v: [[both, cape only], [cat only, none]], sums: true writes the totals. mark: which totals shine
  var table = function (x, y, w, r, v, o) {
    var c0 = w * 0.270, cw = (w - c0) / 3, h = o.h || 6.600, s = D.rect(x, y, w, h * 4, PAPER, 1.400), i, j, U = THING[r.thing], cell = function (i, j, t, c) { return (c ? D.rect(x + c0 + j * cw + 0.400, y + (i + 1) * h + 0.400, cw - 0.800, h - 0.800, c, 0.800) : '') + K.txt(x + c0 + (j + 0.500) * cw, y + (i + 1.700) * h, t, 4, INK); };
    s += D.rect(x, y, w, h, '#8c2f45', 1.400) + D.rect(x, y + h - 1.400, w, 1.400, '#8c2f45'); [U.one, 'no ' + U.one, 'total'].forEach(function (t, j) { s += word(x + c0 + (j + 0.500) * cw, y + h * 0.680, t, t.length > 8 ? 2.850 : 3.300, PAPER); }); ['cape', 'no cape', 'total'].forEach(function (t, i) { s += K.txt(x + 2, y + (i + 1.680) * h, t, 3.400, INK, 'start'); });
    for (i = 1; i < 4; i++) s += D.line(x + 0.600, y + i * h, x + w - 0.600, y + i * h, '#c9b89a', i === 3 ? 0.600 : 0.300); for (j = 0; j < 3; j++) s += D.line(x + c0 + j * cw, y + 0.600, x + c0 + j * cw, y + 4 * h - 0.600, '#c9b89a', j === 2 ? 0.600 : 0.300);
    for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) s += cell(i, j, v[i][j], o.tint ? [[MINT, GOLD], [GOLD, '']][i][j] : ''); var R = [v[0][0] + v[0][1], v[1][0] + v[1][1]], C = [v[0][0] + v[1][0], v[0][1] + v[1][1]];
    s += cell(0, 2, o.sums ? R[0] : '?', o.sums && o.tint ? '#ffe2a0' : '') + cell(1, 2, o.sums ? R[1] : '', '') + cell(2, 0, o.sums ? C[0] : '?', o.sums && o.tint ? '#ffe2a0' : '') + cell(2, 1, o.sums ? C[1] : '', '') + cell(2, 2, o.sums ? R[0] + R[1] : o.all || '', ''); return s;
  };

  /* ================================================================ game one: the rail and the shelf */
  var RX = 8, RS = 3.480, RAIL = 63.5, SHELF = 79;
  var cells = function (r) { return [[r.both, r.cape], [r.cat, r.none]]; };
  var rackKind = function (how) {
    return {
      height: 124, action: 'Open the doors!',
      read: function (o, no) { var r = { both: o.both, cape: o.cape, cat: o.cat, none: o.none, thing: o.thing || 'cat' }; if (![o.both, o.cape, o.cat, o.none].every(function (v) { return int(v, 0, 40); }) || !o.both || !o.cape || !o.cat) no('needs `both`, `cape`, `cat` (1 to 40) and `none` (0 to 40)'); if (!THING[r.thing]) no("`thing` is 'cat' or 'hat'"); r.a = o.both + o.cape; r.b = o.both + o.cat; r.all = r.a + o.cat + o.none; if (r.a > 40 || r.b > 40 || r.all > 80) no('has more than 40 capes or things, or more than 80 guests'); r.cap = Math.max(r.a, r.b) > 25 ? 40 : 25; return r; },
      data: function () { return { a: 1, b: 1 }; },
      say: function (r) { return 'Pull out the rail and the shelf. One hook for each cape, one ' + THING[r.thing].spot + ' for each ' + THING[r.thing].one + '.'; },
      ask: function (r) { return how === 'table' ? 'The totals are missing. How many hooks and how many ' + THING[r.thing].place + '?' : how === 'part' ? 'One line of the list is missing. How many hooks and ' + THING[r.thing].place + '?' : 'Here come the guests. How many hooks and how many ' + THING[r.thing].place + '?'; },
      win: function (r) { return r.both + ' + ' + r.cape + ' = ' + r.a + ' capes. ' + r.both + ' + ' + r.cat + ' = ' + r.b + ' ' + THING[r.thing].many + '. The ' + r.both + ' with both count in both totals.'; },
      why: function (r) { return 'You left out the ' + r.both + ' who bring both. Each of them needs a hook AND a ' + THING[r.thing].spot + '.'; },
      tell: function (r, d) { var U = THING[r.thing]; if (d.a === r.cape && d.b === r.cat) return null; if (d.a !== r.a && d.b !== r.b) return 'Count the capes: with and without a ' + U.one + '. Then all the ' + U.many + '.'; return d.a !== r.a ? 'The ' + U.many + ' are fine. Now all the capes: with a ' + U.one + ' and without.' : 'The capes are fine. Now all the ' + U.many + ': with a cape and without.'; },
      how: function (r) { return ['Pull the end of the rail. Every step is one more hook.', { at: 2, say: 'The shelf below is for the ' + THING[r.thing].many + '.' }]; },
      lesson: function (r) { var U = THING[r.thing], out = [r.both + ' guests bring a cape AND a ' + U.one + '. They need a place in both rows.']; if (how === 'part') out.push({ at: 1, say: 'Only a cape: ' + r.all + ' - ' + r.both + ' - ' + r.cat + ' - ' + r.none + ' = ' + r.cape + '.' }); out.push({ at: 1, say: 'Capes: ' + r.both + ' + ' + r.cape + ' = ' + r.a + '.' }); out.push({ at: 2, say: 'All the ' + U.many + ': ' + r.both + ' + ' + r.cat + ' = ' + r.b + '.' }); return out; },
      steps: function (r, slip) { var a = (slip ? r.cape : r.a) - 1, b = (slip ? r.cat : r.b) - 1, out = []; [['a', a], ['b', b]].forEach(function (q) { out = out.concat(many(q[0] + '5', Math.floor(q[1] / 5)), many(q[0] + '1', q[1] % 5)); }); return out; },
      check: function (r, d) { return d.a === r.a && d.b === r.b; }, trap: function (r, d) { return d.a === r.cape && d.b === r.cat; }, ready: function (r, d) { return !!(d.ma && d.mb); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, U = THING[r.thing], end = null, q = 0, RS = r.cap > 25 ? 2.180 : 3.480, small = RS / 3.480;
        var list = function () {
          if (how === 'table' || end || X.help) { var v = cells(r); if (how === 'part' && !X.won()) v[0][1] = '?'; return table(13, 26, 74, r, v, { sums: X.won(), tint: !!(end || X.help), all: how === 'part' ? r.all : 0 }); }
          var L = [[r.both, 'with a cape and a ' + U.one, MINT], how === 'part' ? [r.all, 'guests in all', PAPER] : [r.cape, 'with a cape, no ' + U.one, PAPER], [r.cat, 'with a ' + U.one + ', no cape', PAPER], [r.none, 'with neither (accountants)', PAPER]], s = D.rect(13, 25.500, 74, 27, PAPER, 1.600) + D.rect(13, 25.500, 74, 1.400, GOLD, 0.700); if (X.index % 2) L = [L[2], L[0], L[3], L[1]];
          L.forEach(function (l, i) { var y = 32.200 + i * 6; s += K.txt(24, y, l[0], 4.800, '#8c2f45', 'end') + K.txt(27, y - 0.100, l[1], 4, INK, 'start'); }); return s;
        };
        var paint = function () {
          var out = list(), i, a = Math.round(q * r.a), b = Math.round(q * r.b), hx = function (i) { return RX + (i + 0.500) * RS; }, W = function (n) { return n * RS; };
          // the rail with its hooks, and the capes that hang there
          out += D.rect(RX - 3, RAIL - 6.600, W(d.a) + 4, 1.500, '#d8b27a', 0.700); for (i = 0; i < d.a; i++) out += D.path('M' + f2(hx(i)) + ' ' + (RAIL - 5.400) + 'v1.300q0 1.200 1 1.200', 'none', 'stroke="' + (i % 5 === 4 ? GOLD : '#f4e6cc') + '" stroke-width=".5"');
          for (i = 0; i < Math.min(a, d.a); i++) out += D.path('M' + f2(hx(i) - 0.700 * small) + ' ' + (RAIL - 3.900) + 'h' + f2(1.400 * small) + 'l' + f2(small) + ' 8.200q' + f2(-1.700 * small) + ' .800 ' + f2(-3.400 * small) + ' 0z', i < r.both ? MINT : GOLD, 'stroke="' + INK + '" stroke-width=".3"');
          out += D.rect(RX - 3, SHELF + 3, W(d.b) + 4, 1.500, '#a86f45', 0.500); for (i = 0; i < d.b; i++) out += D.path('M' + f2(hx(i) - 1.500 * small) + ' ' + (SHELF + 0.600) + 'h' + f2(3 * small) + 'l-.300 2.400h' + f2(0.600 - 3 * small) + 'z', i % 5 === 4 ? GOLD : '#d8b27a', 'stroke="' + INK + '" stroke-width=".25"');
          for (i = 0; i < Math.min(b, d.b); i++) out += r.thing === 'hat' ? hat(hx(i), SHELF + 1.500, 0.380 * small) + D.circ(hx(i), SHELF - 2.600, 0.800, i < r.both ? MINT : GOLD) : cat(hx(i), SHELF + 1.700, 0.470 * (0.4 + 0.6 * small), i < r.both ? MINT : GOLD);
          out += grip(RX + W(d.a) + 3.600, RAIL - 5.800, d.a) + grip(RX + W(d.b) + 3.600, SHELF + 2, d.b);
          // Colin, and the guests at the door
          var ca = Math.max(0, a - d.a), cb = Math.max(0, b - d.b), over = end && !ca && !cb && !X.won() && q >= 1;
          for (i = 0; i < 4; i++) { var gone = q > (i + 1) * 0.220; if (!gone) out += villain(9 + i * 11.500, 118.500, 1.120, (X.index * 3 + i) % 12, { cape: i !== 3, thing: i === 0 || i === 2 ? r.thing : '' }); }
          if (end && q >= 1 && !X.won()) out += '<g class="k-bob">' + villain(16, 118.500, 1.120, (X.index * 3) % 12, { cape: false }) + '</g>' + word(16, 88, over ? 'Hm.' : 'My cape!', 4, PAPER);
          out += D.rect(56, 108, 44, 10, '#6a2a3a', 1) + D.rect(54.500, 106.600, 46, 2, GOLD, 0.800); out += colin(77, 112, 0.850, ca, cb, r.thing, X.won() ? 'fine' : '') + D.rect(60, 108, 36, 10, '#6a2a3a') + D.rect(54.500, 106.600, 46, 2, GOLD, 0.800) + word(78, 114.300, 'COAT CHECK', 3.600, GOLD);
          if (ca) out += tagAt(61, 101, ca + ' capes'); if (cb) out += tagAt(93, 88, cb + ' ' + (r.thing === 'hat' ? 'hats' : 'cats')); V.set(out);
        };
        var grip = function (x, y, n) { x = Math.min(95, x); return D.circ(x, y, 3.900, GOLD, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(x, y + 1.500, n, 4.200, INK); }, tagAt = function (x, y, t) { var w = t.length * 2 + 4; x = Math.min(99 - w / 2, x); return D.rect(x - w / 2, y - 3, w, 5.800, PAPER, 2.800) + K.txt(x, y + 1.200, t, 3.600, INK); };
        var clear = function () { if (end) { end = null; q = 0; X.wave += 1; X.say(X.askFor()); } };
        var setter = function (k) { return function (v) { clear(); v = clamp(v, 1, r.cap); if (v === d[k]) return; d[k] = v; d['m' + k] = true; d.moved = true; sound(v % 5 ? 'tick' : 'pop'); }; }, SET = { a: setter('a'), b: setter('b') };
        [['a', RAIL - 5.800, 'hook'], ['b', SHELF + 2, U.spot]].forEach(function (e) {
          K.hot(X, e[0] + '5', 60, e[1], 9.6, 9.6, 'Five more', function () { SET[e[0]](d[e[0]] + 5); }); K.hot(X, e[0] + '1', 30, e[1], 9.6, 9.6, 'One ' + e[2] + ' more', function () { SET[e[0]](d[e[0]] + 1); });
          K.touch(st, { x: 0, y: e[1] - 7.500, w: 100, h: 15, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, value: function () { return end ? -1 : d[e[0]]; }, want: function (x) { return clamp(Math.round((x - 3.600 - RX) / RS), 1, r.cap); }, set: function (v) { SET[e[0]](v); X.draw(); st.changed(); } });
        });
        var open = function (then) { end = true; q = 0; X.busy = true; sound('pop'); var beat = 0; tween(X, 1500, function (k) { q = k; if (Math.floor(k * 8) > beat) { beat += 1; sound('tick'); } paint(); }, function () { X.busy = false; q = 1; paint(); if (then) then(); }); };
        return {
          draw: function () { [['a', RAIL - 5.800], ['b', SHELF + 2]].forEach(function (e) { [5, 1].forEach(function (n) { var sp = st.sprites[e[0] + n], x = Math.min(95, RX + Math.min(r.cap, d[e[0]] + n) * RS + 3.600); if (sp && Math.abs(sp.x - x) > 0.1) sp.moveTo(x, e[1], { jump: true }); }); }); paint(); },
          point: function () { if (end) return null; if (X.help) return d.a !== r.a ? [RX + r.a * RS + 4, RAIL - 2] : d.b !== r.b ? [RX + r.b * RS + 4, SHELF + 6] : null; if (X.teach < 1) return null; return !d.ma ? [RX + d.a * RS + 5, RAIL - 2] : !d.mb ? [RX + d.b * RS + 5, SHELF + 6] : null; },
          miss: function () { open(function () { var ca = r.a - d.a, cb = r.b - d.b; X.say(ca > 0 && cb > 0 ? 'No place for ' + ca + ' capes and ' + cb + ' ' + U.many + '. Colin wears them.' : ca > 0 ? ca + ' capes have no hook. Colin wears them all.' : cb > 0 ? cb + ' ' + U.many + ' have no ' + U.spot + '. They like Colin.' : (ca < 0 ? -ca + ' empty hooks. ' : '') + (cb < 0 ? -cb + ' empty ' + U.place + '. ' : '') + 'Colin counts them. Twice.'); fx.shake(st, 0.800); sound('no'); if (ca > 0 || cb > 0) fx.boom(st, 'smoke', 78, 96, { n: 14, colors: [GOLD, MINT, '#ffffff'] }); }); X.later(7200, function () { end = null; q = 0; X.say(X.askFor()); }); },
          win: function () { open(function () { fx.boom(st, 'star', 78, 84, { n: 20 }); sound('ding'); if (X.index === X.total - 1) fx.finale(X, [GOLD, MINT, '#ffffff']); }); } };
      }
    };
  };

  /* ================================================================ game two: the limos */
  var LX = 9, LW = 80, LY = [66, 91];
  var HEAD = ['?', 'GUESTS WITH A CAPE', 'GUESTS WITH NO CAPE', 'NO DIFFERENCE'];
  var limo = {
    height: 130, action: 'Drive!',
    read: function (o, no) {
      var r = { both: o.both, cape: o.cape, cat: o.cat, none: o.none, thing: o.thing || 'cat' }; if (![o.both, o.cape, o.cat, o.none].every(function (v) { return int(v, 1, 79); })) no('needs `both`, `cape`, `cat` and `none`, 1 to 79'); if (!THING[r.thing]) no("`thing` is 'cat' or 'hat'");
      var n = r.n = [o.both + o.cape, o.cat + o.none], c = r.all = o.both + o.cat; r.p = [o.both * 100 / n[0], o.cat * 100 / n[1]]; r.q = [o.both * 100 / c, o.cat * 100 / c]; if (n[0] < 5 || n[0] > 80 || n[1] < 5 || n[1] > 80 || !r.p.concat(r.q).every(function (v) { return v % 5 === 0; }) || Math.abs(r.p[0] - r.q[0]) < 5 || Math.abs(r.p[1] - r.q[1]) < 5) no('needs groups of 5 to 80, percents that are multiples of 5, and a trap at least 5 away'); r.seats = [0, 1].map(function (i) { return n[i] > 20 ? [20, r.p[i] / 5] : [n[i], i ? o.cat : o.both]; });
      var way = function (v) { return v[0] > v[1] ? 1 : v[0] < v[1] ? 2 : 3; }; r.v = way(r.p); r.w = way(r.q); return r;
    },
    data: function (r) { return { a: from(r, 0), b: from(r, 1), v: 0 }; },   // a wall that has to end at 50 starts at 80: the button waits for a move
    say: function () { return 'Pull the wall in each limo. Then tap the headline.'; },
    ask: function (r) { return 'What percent of each limo is for guests with a ' + THING[r.thing].one + '?'; },
    win: function (r) { return r.p[0] + '% with a cape, ' + r.p[1] + '% without. ' + (r.v === 3 ? 'No difference, no association.' : 'So there is an association.'); },
    why: function (r) { return r.q[0] + '% is ' + r.both + ' of all ' + r.all + ' ' + THING[r.thing].many + '. But this limo holds the ' + r.n[0] + ' with a cape: ' + r.both + ' of ' + r.n[0] + '.'; },
    tell: function (r, d) { if (d.a === r.q[0] && d.b === r.q[1]) return null; var U = THING[r.thing]; if (d.a !== r.p[0]) return 'Top limo: ' + r.both + ' of its ' + r.n[0] + ' guests have a ' + U.one + '. What percent is that?'; if (d.b !== r.p[1]) return 'Lower limo: ' + r.cat + ' of its ' + r.n[1] + ' guests have a ' + U.one + '. What percent is that?'; return 'The walls are perfect. Now compare ' + r.p[0] + '% and ' + r.p[1] + '% for the headline.'; },
    how: function (r) { return ['The left part of each limo is for guests with a ' + THING[r.thing].one + '. Pull the wall.', { at: 2, say: 'Then compare the two walls and tap the headline.' }]; },
    lesson: function (r) { return ['The whole limo is 100% of its own group: ' + r.n[0] + ' guests with a cape.', { at: 1, say: r.both + ' of these ' + r.n[0] + ' is ' + r.p[0] + '%. Below: ' + r.cat + ' of ' + r.n[1] + ' is ' + r.p[1] + '%.' }, { at: 2, say: 'Now compare the percents, not the counts: ' + r.p[0] + '% and ' + r.p[1] + '%.' }]; },
    steps: function (r, slip) { var p = slip ? r.q : r.p, out = []; ['a', 'b'].forEach(function (k, i) { var n = (p[i] - from(r, i)) / 5; if (!n) out.push({ tap: k + 'up' }, { tap: k + 'dn' }); else out = out.concat(many(k + (n > 0 ? 'up' : 'dn'), Math.abs(n))); }); return out.concat(many('news', slip ? r.w : r.v)); },
    check: function (r, d) { return d.a === r.p[0] && d.b === r.p[1] && d.v === r.v; }, trap: function (r, d) { return d.a === r.q[0] && d.b === r.q[1]; }, ready: function (r, d) { return !!(d.ma && d.mb && d.v); },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, U = THING[r.thing], end = null, dx = 0, hop = 0;
      var car = function (i) {
        var y = LY[i], p = d[i ? 'b' : 'a'], wx = LX + LW * p / 100, n = r.seats[i][0], m = r.seats[i][1], s = '', j, k = Math.min(0.760, LW / n / 8.200), room, bad = end && p !== r.p[i], body = i ? '#3b4a7a' : '#7a2440';
        s += D.oval(50, y + 8.600, 47, 1.300, 'rgba(0,0,0,.45)') + D.path('M4 ' + (y + 6) + 'v-7q0 -2 2 -2.300l1 -10q.200 -2.500 3 -2.500h80q2.500 0 3.500 2.500l2 10q3 .5 3 3v6.300z', body, 'stroke="' + P.light(body, 0.350) + '" stroke-width=".5"') + D.rect(LX, y - 14.300, LW, 14, '#f3e7c8', 1);
        s += D.rect(LX, y - 14.300, LW * p / 100, 14, MINT, 1, 'opacity=".55"') + D.rect(wx, y - 14.300, LW - LW * p / 100, 14, GOLD, 1, 'opacity=".40"');
        if (end) for (j = 0; j < n; j++) { var has = j < m; room = has ? LW * p / 100 / m : LW * (1 - p / 100) / (n - m); var x = has ? LX + (j + 0.500) * room : wx + (j - m + 0.500) * room; s += villain(x, y + 3.500 - (hop && j % 2 ? hop : 0), k, j * 7 + i * 3 + X.index, { cape: !i, thing: has ? U.one === 'cat' ? 'cat' : 'hat' : '', bust: true, sx: clamp(room / (8.200 * k), 0.180, 1.350) }); }
        else s += (p > 12 ? (r.thing === 'hat' ? hat(LX + LW * p / 200, y - 4, 1) : cat(LX + LW * p / 200, y - 3.500, 1.050, '#ffffff')) : '') + (p < (r.thing === 'hat' ? 80 : 85) ? K.txt(wx + (LX + LW - wx) / 2, y - 5, 'no ' + U.one, r.thing === 'hat' && p > 65 ? 3.100 : 3.800, INK) : '');
        s += D.path('M4 ' + (y + 6) + 'v-5.800h94v5.800z', body) + D.rect(4, y + 0.200, 94, 0.700, P.light(body, 0.400)); for (j = 0; j <= 10; j++) s += D.line(LX + LW * j / 10, y + 1.200, LX + LW * j / 10, y + (j % 5 ? 2.200 : 3), PAPER, 0.350);
        s += [18, 81].map(function (x) { return D.circ(x, y + 6.300, 3, '#0d0912') + D.circ(x, y + 6.300, 1.400, '#cfd3e6'); }).join('') + word(50, y + 5.200, (i ? 'NO CAPE' : 'CAPE') + ': ' + r.n[i] + ' guests = 100%', 3.200, PAPER) + D.circ(97.600, y + 1.500, 0.900, '#fff3b0');
        s += D.rect(wx - 0.700, y - 14.800, 1.400, 15, INK, 0.600) + D.rect(wx - 6, y - 17.400, 12, 6, bad ? '#ffb3a8' : PAPER, 3, 'stroke="' + INK + '" stroke-width=".4"') + K.txt(wx, y - 13, p + '%', 4, INK); return '<g transform="translate(' + f2(dx * (i ? 0.900 : 1)) + ' ' + f2(end ? Math.sin(dx * 1.300 + i) * 0.300 : 0) + ')">' + s + '</g>';
      };
      var paint = function () {
        V.set(table(6, 24.500, 88, r, cells(r), { sums: true, h: 5.100, tint: false }) + D.rect(0, 100.500, 100, 1, '#3b3357') + D.path('M0 101h100', 'none', 'stroke="#5b5180" stroke-width=".4" stroke-dasharray="6 4"') + car(0) + car(1)
          + D.rect(7, 105.500, 86, 20.500, '#efe4c9', 1) + D.rect(8.500, 106.800, 83, 0.500, INK) + K.txt(50, 112.100, 'THE EVIL TIMES: WHO HAS A ' + U.one.toUpperCase() + ' MORE OFTEN?', r.thing === 'hat' ? 3 : 3.300, INK) + D.rect(15, 114, 70, 9.500, d.v ? '#8c2f45' : '#cbbd9d', 1.600) + K.txt(50, 120.500, d.v ? HEAD[d.v] : 'tap to print', d.v ? 4.800 : 4.200, d.v ? PAPER : INK));
      };
      var clear = function () { if (end) { end = null; dx = 0; X.wave += 1; X.say(X.askFor()); } };
      var set = function (k, v) { clear(); v = clamp(v, 5, 95); if (v === d[k] && d['m' + k]) return; d[k] = v; d['m' + k] = true; d.moved = true; sound(v % 25 ? 'tick' : 'pop'); };
      ['a', 'b'].forEach(function (k, i) {
        K.hot(X, k + 'up', 60, LY[i] - 6, 9.6, 9.6, 'The wall 5 percent to the right', function () { set(k, d[k] + 5); }); K.hot(X, k + 'dn', 40, LY[i] - 6, 9.6, 9.6, 'The wall 5 percent to the left', function () { set(k, d[k] - 5); });
        K.touch(st, { x: 2, y: LY[i] - 18.500, w: 96, h: 21, z: 12, on: function () { return X.started() && !X.won() && !X.busy && !X.demo; }, value: function () { return end || !d['m' + k] ? -1 : d[k]; }, want: function (x) { return clamp(Math.round((x - LX) / LW * 20) * 5, 5, 95); }, set: function (v) { set(k, v); X.draw(); st.changed(); } });
      });
      K.hot(X, 'news', 50, 118.700, 72, 11, 'The headline: tap to change it', function () { clear(); d.v = d.v % 3 + 1; d.moved = true; sound('chop'); fx.boom(st, 'dust', 50, 126, { n: 5, colors: ['#efe4c9', '#cbbd9d'] }); });
      var ride = function (then) { end = true; X.busy = true; sound('pop'); tween(X, 1300, function (q) { hop = Math.abs(Math.sin(q * 14)) * (1 - q) * 1.300; dx = q < 1 ? Math.sin(q * Math.PI * 5) * (1 - q) * 2.500 : 0; paint(); }, function () { X.busy = false; hop = 0; dx = 0; paint(); if (then) then(); }); };
      return {
        draw: function () { ['a', 'b'].forEach(function (k, i) { [['up', 5], ['dn', -5]].forEach(function (e) { var sp = st.sprites[k + e[0]], x = LX + LW * clamp(d[k] + e[1], 5, 95) / 100; if (sp && Math.abs(sp.x - x) > 0.1) sp.moveTo(x, LY[i] - 6, { jump: true }); }); }); paint(); },
        point: function () { if (end) return null; if (X.help) return d.a !== r.p[0] ? [LX + LW * r.p[0] / 100 + 1, LY[0] - 5] : d.b !== r.p[1] ? [LX + LW * r.p[1] / 100 + 1, LY[1] - 5] : d.v !== r.v ? [72, 121] : null; if (X.teach < 1) return null; return !d.ma ? [LX + LW * d.a / 100 + 1, LY[0] - 5] : !d.mb ? [LX + LW * d.b / 100 + 1, LY[1] - 5] : !d.v ? [72, 121] : null; },
        miss: function () { ride(function () { var i = d.a !== r.p[0] ? 0 : d.b !== r.p[1] ? 1 : -1, p = i ? d.b : d.a, m = i ? r.cat : r.both, big = i >= 0 && p > r.p[i]; X.say(i < 0 ? 'Everybody has room. But the headline is not true.' : big ? (r.n[i] - m) + ' without a ' + U.one + ' are squashed flat. The ' + U.many + ' have room to dance.' : m + ' with a ' + U.one + ' are squashed flat. The others stretch their legs.'); fx.shake(st, 0.900); sound('no'); }); X.later(7600, function () { end = null; X.say(X.askFor()); }); },
        win: function () { ride(function () { fx.boom(st, 'star', 50, 60, { n: 22 }); sound('ding'); tween(X, 1500, function (q) { dx = 1.300 * Math.sin(q * 12) * (1 - q); paint(); }); if (X.index === X.total - 1) fx.finale(X, [GOLD, MINT, '#ffffff']); }); } };
    }
  };
  var KIND = { list: rackKind('list'), table: rackKind('table'), part: rackKind('part'), limo: limo }, of = function (r) { return KIND[r.kind]; };

  S.shell.add('villaincheck', function (spec) {
    var ride = (spec.rounds || []).some(function (o) { return o.kind === 'limo'; }); NIGHT = spec.night === 'street' || (!spec.night && ride) ? 'street' : 'gala';
    return K.build('villaincheck', spec, {
      picks: ['🍩', '🥨', '🧁', '🍪', '☕', '🍎'], pickKey: 'snacks', pickLabel: 'Take this snack', lines: ['A long night for Colin. Pick him a snack.', 'Ring for Colin. 3 times.'], intro: 'Pick a snack for Colin.', emoji: '🎩', host: '🎩', done: ride ? 'Everybody is home.' : 'The gala can begin.', last: ride ? 'Last two limos.' : 'Last guests of the night.', askSize: 4.100,
      height: function (G) { return of(G.r).height; }, action: function (G) { return of(G.r).action; },
      read: function (o, nm) { var no = function (t) { fail('villaincheck', nm + ' (' + (o.kind || 'no kind') + ') ' + t); }; if (!KIND[o.kind]) no("needs `kind`: 'list', 'table', 'part' or 'limo'"); var r = KIND[o.kind].read(o, no); r.kind = o.kind; return r; },
      data: function (G) { return of(G.r).data(G.r); }, say: function (G) { return of(G.r).say(G.r); }, ask: function (G) { return of(G.r).ask(G.r); }, win: function (G) { return of(G.r).win(G.r); }, why: function (G) { return of(G.r).why(G.r); }, tell: function (G, d) { return of(G.r).tell(G.r, d); },
      how: function (G) { return of(G.r).how(G.r); }, lesson: function (G) { return of(G.r).lesson(G.r); }, steps: function (G, slip) { return of(G.r).steps(G.r, slip); }, check: function (r, d) { return of(r).check(r, d); }, trap: function (r, d) { return of(r).trap(r, d); }, ready: function (r, d) { return of(r).ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 22, 100, 108), H = of(X.r).scene(X, V), draw = H.draw, n = 0;
        // the warm-up: ring for Colin. Every ring brings him one cat more
        if (X.gate) { var W = K.view(X, 0, 22, 100, 102, 4, true), paint = function () { W.set(X.step() > 1 ? '' : D.oval(50, 95, 30, 4, 'rgba(0,0,0,.3)') + colin(50, 95, 1.500, n, n, 'cat', n > 2 ? '' : 'fine')); }; X.play({ html: '<div class="lk-hot"></div>', w: 40, h: 50, x: 50, y: 72, label: 'Ring for Colin', hand: [57, 84], onTap: function (k) { n = k; fx.boom(X.stage, 'star', 50, 60, { n: 6 }); paint(); } }); H.draw = function () { paint(); draw(); }; }
        return H;
      }
    });
  });
})();
