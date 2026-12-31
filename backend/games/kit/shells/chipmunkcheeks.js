/* Sidekick game shell: chipmunkcheeks. Chipmunk Cheeks: Nibs, a chipmunk with very big cheeks, and his Grandpa under the snow. It sits on core.js, look.js, pieces.js.
   In Nibs' cheeks every thing takes one space, all in a row, so two groups are SEEN as one long whole.
     kind: 'hatch', a: 5, b: 2, of: ['nut', 'berry']     put together. He has 5 nuts in one cheek and 2 berries in the other. Slide the roof hatch open 7 spaces wide.
                                                         Too small and he is stuck: his bottom hangs in Grandpa's soup. Too wide and the snow falls in too.
                                                         The trap (5 take away 2 is 3) makes itself. The smaller group always goes in the left cheek.
     pick: true                                          the second group still lies in the snow: the child picks it up first
     scarf: true                                         he has a scarf round his cheeks with the two numbers on it, so nothing can be counted off
     kind: 'tell', first: 5, away: 2, by: 'feather'      a story to act out for Grandpa, who slept: put 5 in, tickle 2 out, then pull the blanket off a baby for every one
     kind: 'tell', first: 3, come: 4, by: 'hedgehog'     that is still in there. The trap (as many babies as flew away, or as came) makes itself.
                                                         by, with away: feather, pepper, granny. by, with come: hedgehog, bird, mouse. A small film shows the story first
   Things for `of`: nut, berry, apple, duck, sock, ball, carrot, cookie, cheese, bear, key, egg.
   Round keys: kind, a, b, of, pick, scarf (a and b 1 to 9, together up to 10, not the same); first, away or come, by (never more than 10 in there); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji from the list below), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#43281c', PLACE = 'hatch', U = 8.2;
  var IT = { nut: ['🌰', 'nut', 'nuts'], berry: ['🍓', 'berry', 'berries'], apple: ['🍎', 'apple', 'apples'], duck: ['🦆', 'duck', 'ducks'], sock: ['🧦', 'sock', 'socks'], ball: ['⚽', 'ball', 'balls'], carrot: ['🥕', 'carrot', 'carrots'], cookie: ['🍪', 'cookie', 'cookies'], cheese: ['🧀', 'cheese', 'cheeses'], bear: ['🧸', 'teddy bear', 'teddy bears'], key: ['🔑', 'key', 'keys'], egg: ['🥚', 'egg', 'eggs'] };
  var SNACK = { '🌰': 'nuts', '🍓': 'berries', '🥜': 'peanuts', '🍪': 'cookies', '🍄': 'mushrooms', '🥕': 'carrots' };
  var OUT = { feather: ['🪶', 'A feather tickled him.'], pepper: ['🧂', 'Pepper! Achoo!'], granny: ['👵', 'Granny hugged him hard.'] }, IN = { hedgehog: ['🦔', 'Hedgehog'], bird: ['🐦', 'Bird'], mouse: ['🐭', 'Mouse'] };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var many = function (n, k) { return n + ' ' + IT[k][n === 1 ? 1 : 2]; }, rep = function (e, n) { var a = []; while (n-- > 0) a.push(e); return a; };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };

  // ---- a chipmunk head, 0, 0 is the tip of the nose. old: Grandpa, grey, with glasses, a moustache and a night cap
  var head = function (mood, old, look) {
    var f = old ? '#a9a19a' : '#d98b4a', d = old ? '#7f766f' : '#9a5426', g = P.grad([P.light(f, 0.28), f, P.dark(f, 0.12)], 'ball'), t = g.def, wow = mood === 'wow', yay = mood === 'yay', zz = mood === 'sleep';
    t += D.circ(-7.600, -13, 3.300, d) + D.circ(7.600, -13, 3.300, d) + D.circ(-7.600, -12.700, 1.900, '#ffc7b0') + D.circ(7.600, -12.700, 1.900, '#ffc7b0') + D.oval(0, -6.500, 10.200, 9.200, g.url);
    t += D.path('M0 -15.600q-1.300 4 0 8.500q1.300 -4.500 0 -8.500z', d) + D.path('M-3.700 -15q-2 3 -1.200 6M3.700 -15q2 3 1.200 6', 'none', 'stroke="' + d + '" stroke-width="1.100"') + D.path('M-9.600 -8q4 -3.500 8 1.500q-4 4 -7.600 2zM9.600 -8q-4 -3.500 -8 1.500q4 4 7.600 2z', '#fff1dc');
    [-4.700, 4.700].forEach(function (x) { if (zz || yay) t += D.path('M' + (x - 1.900) + ' ' + (zz ? -6.800 : -6) + 'q1.900 ' + (zz ? 2 : -2.600) + ' 3.800 0', 'none', 'stroke="' + INK + '" stroke-width="1"'); else t += D.circ(x, -6.600, wow ? 2.900 : 2.400, wow ? '#ffffff' : INK) + (wow ? D.circ(x, -6.600, 1.100, INK) : D.circ(x + 0.700 + (look || 0), -7.400, 0.800, '#ffffff')); });
    if (old) t += [-4.700, 4.700].map(function (x) { return D.circ(x, -6.600, 3.700, 'rgba(255,255,255,.22)', 'stroke="#5a4a42" stroke-width=".7"'); }).join('') + D.line(-1, -6.600, 1, -6.600, '#5a4a42', 0.700) + D.path('M-9 -13q8 -11 19 -4q5 3 4 8q-3 -5 -7 -5.500q-8 -2.500 -16 1.500z', '#5b8fd6') + D.circ(14, -8.500, 2, '#ffffff') + D.path('M-9.800 -12.200q9.500 -5.500 19.600 -.4', 'none', 'stroke="#ffffff" stroke-width="2.400"');
    t += D.oval(0, 0.300, 1.900, 1.300, INK) + D.oval(-0.500, -0.100, 0.500, 0.300, '#ffffff'); if (old) t += D.path('M0 1.500q-3 -1.200 -6 1.800q-2 1.600 -4 .6q1.500 4 5.500 3.200q3.200 -.6 4.500 -3.200q1.300 2.600 4.500 3.200q4 .8 5.500 -3.200q-2 1 -4 -.6q-3 -3 -6 -1.800z', '#ffffff', 'stroke="#d9d2cc" stroke-width=".4"') + (wow ? D.oval(0, 6.600, 1.700, 2, '#7a2b3c') : '');
    return t;
  };
  // ---- Nibs. (x, y) is the middle of his cheeks, L and R what is in them. s 1: one thing is U wide. o: mood, see (the things show), scarf [two numbers], hang (his legs kick), hx (the head sits a bit to one side)
  var nibs = function (x, y, s, L, R, o) {
    o = o || {}; var a = L.length, b = R.length, all = L.concat(R), i, f = P.grad(['#f2b57c', '#d98b4a', '#b56a30']), t = f.def, hx = o.hx || 0, x0 = -a * U, x1 = b * U, kick = o.hang ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:.5s"' : '';
    t += '<g transform="translate(' + hx + ' 0)">' + (o.hang ? '' : D.path('M8 17q12 2 11 -9q-1 -8 -7 -8q4 5 1 9q-3 4 -7 3z', '#9a5426') + D.path('M10 14.500q7 0 6.500 -7', 'none', 'stroke="#fff1dc" stroke-width="1.400"')) + '<g ' + kick + '>' + D.oval(-4.500, 20, 3.700, 1.900, '#9a5426') + D.oval(4.500, 20, 3.700, 1.900, '#9a5426') + (o.hang ? D.circ(0, 15.500, 1.900, '#fff1dc') : '') + '</g>' + D.oval(0, 10.500, 8.600, 9.600, f.url) + D.oval(0, 11.500, 5.400, 7.600, '#fff1dc') + (o.hang ? D.path('M-2.600 15.500q2.600 2 5.200 0', 'none', 'stroke="#e0b98c" stroke-width=".7"') : '') + '</g>';
    if (!all.length) t += D.oval(hx - 5, 1, 5, 4, '#f2c793') + D.oval(hx + 5, 1, 5, 4, '#f2c793');
    else if (o.scarf) {
      t += D.rect(x0, -5.200, x1 - x0, 10.600, '#c63d4f', 4.800) + D.rect(x0, -5.200, x1 - x0, 3, '#e0606f', 1.500); for (i = x0 + 2.600; i < x1 - 1.500; i += 4.100) t += D.line(i, -4.700, i, 4.900, '#ffd9a0', 0.700, 'opacity=".6"');
      [[Math.min(x0 / 2, -14.500), o.scarf[0]], [Math.max(x1 / 2, 14.500), o.scarf[1]]].forEach(function (q) { t += D.line(q[0] < 0 ? Math.max(q[0], x0 + 2) : Math.min(q[0], x1 - 2), 4, q[0], 8, '#8e2436', 0.900) + D.circ(q[0], 11.500, 5.700, '#fffaf0', 'stroke="#8e2436" stroke-width="1"') + K.txt(q[0], 14.500, q[1], 8.400, INK); });
    } else {
      t += D.rect(x0 + 0.500, -4.400, x1 - x0 - 1, 8.800, '#e6a566', 4); for (i = 0; i < all.length; i++) { var c = x0 + (i + 0.500) * U; t += D.circ(c, 0, 4.700, '#f2c793', 'stroke="#c98547" stroke-width=".5"') + (o.see ? D.pic(all[i], c, 0, 6.900) : D.oval(c - 1.300, -1.900, 1.500, 0.900, '#ffffff', 'opacity=".6"')); }
      if (a && b) t += D.line(0, -4.300, 0, 4.300, '#9a5426', 0.900);
    }
    t += '<g transform="translate(' + hx + ' -3.600)">' + head(o.mood || 'calm', false, o.look) + '</g>' + D.rect(hx - 1.700, -2.300, 1.600, 2.700, '#ffffff', 0.400, 'stroke="#d9c7ae" stroke-width=".25"') + D.rect(hx + 0.100, -2.300, 1.600, 2.700, '#ffffff', 0.400, 'stroke="#d9c7ae" stroke-width=".25"');
    return P.at(x, y, s, t, o.more);
  };
  // Grandpa in his chair. (x, y) is the middle of the floor under it, about 30 tall
  var gramps = function (x, y, s, mood, o) {
    o = o || {}; var c = P.grad(['#5fae8d', '#3f8a6c']), t = c.def + D.oval(0, 0.300, 15, 1.600, 'rgba(30,10,5,.3)') + D.rect(-12.500, -25, 25, 24, c.url, 6) + D.rect(-15, -12, 6, 12, '#4c9a7a', 2.500) + D.rect(9, -12, 6, 12, '#4c9a7a', 2.500) + D.oval(0, -6, 8, 7, '#a9a19a') + D.oval(0, -5.500, 5, 5.500, '#efe6da') + D.oval(-4, -0.500, 3, 1.500, '#7f766f') + D.oval(4, -0.500, 3, 1.500, '#7f766f');
    t += '<g transform="translate(0 -14)">' + head(mood, true, -0.900) + '</g>'; if (o.hat) t += o.hat; if (o.snow) t += D.path('M-11 -28q2 -9 11 -9t11 9q4 1 3 5h-28q-1 -4 3 -5z', '#ffffff', 'stroke="#cfe3f2" stroke-width=".6"') + D.oval(-7, -12, 4, 2, '#ffffff') + D.oval(8, -10, 4, 2, '#ffffff');
    return P.at(x, y, s, t, o.more);
  };
  var bowl = function (x, y, s) { return P.at(x, y, s, D.path('M-7 -6h14q-1 6 -4.500 6h-5q-3.500 0 -4.500 -6z', '#f7f3ea', 'stroke="#c9bfae" stroke-width=".5"') + D.oval(0, -6, 7, 1.700, '#ff9d4d', 'stroke="#c9bfae" stroke-width=".6"') + D.circ(-2.500, -6.200, 0.800, '#6cc05a') + D.circ(2, -5.800, 0.800, '#e4572e')); };
  // a baby under the blanket. up: awake, mouth wide open. fed: chewing. (x, y) is where the head comes out
  var baby = function (x, y, up, fed, i, fresh) {
    if (!up) return ''; var c = ['#e39a5c', '#d98b4a', '#eab07a'][i % 3], t = D.circ(-3, -7.600, 1.500, '#9a5426') + D.circ(3, -7.600, 1.500, '#9a5426') + D.oval(0, -4, 4.200, 4.300, c) + D.path('M0 -8.200q-.6 1.600 0 3.200q.6 -1.600 0 -3.200z', '#9a5426') + (fed ? D.path('M-2.700 -5q.8 -1.100 1.600 0M1.100 -5q.8 -1.100 1.600 0', 'none', 'stroke="' + INK + '" stroke-width=".6"') + D.oval(-2.200, -2.600, 1.900, 1.600, '#f6cfa0') + D.oval(2.200, -2.600, 1.900, 1.600, '#f6cfa0') : D.circ(-1.900, -5.600, 0.800, INK) + D.circ(1.900, -5.600, 0.800, INK) + D.oval(0, -2.500, 1.700, 1.800, '#7a2b3c') + D.oval(0, -1.600, 1, 0.600, '#ff8a9a'));
    return P.at(x, y, 1, '<g class="' + (fed ? 'k-bob' : fresh ? 'k-pop' : '') + '">' + t + '</g>');
  };

  K.look('chipmunkcheeks', { world: 'none|none|0||wood|-2', host: '🐿', fx: 'whoosh',
    face: function (mood) { var m = mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm', id = 'chf' + (face += 1), old = PLACE === 'tell'; return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="' + (old ? '#ffdf9e' : '#bfe6fb') + '"/><g clip-path="url(#' + id + ')">' + (old ? P.at(48, 68, 3.200, head(m, true)) : nibs(50, 72, 2.900, ['🌰'], ['🌰'], { mood: m, see: 1 })) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, s = '', i, g = P.grad(['#5a86c9', '#9cc8ee', '#e8f5ff']), e = P.grad(['#8a5a3a', '#6b4129', '#55311f']), w = P.grad(['#c98f5c', '#a96f42']); s += g.def + e.def + w.def;
      if (PLACE === 'tell') {   // the burrow, all of it
        s += D.rect(0, 0, 100, T, e.url) + D.path('M-4 ' + (T + 4) + 'V' + (t + 6) + 'Q8 -4 50 -4T104 ' + (t + 6) + 'V' + (T + 4) + 'z', w.url) + P.glow(50, t + 30, 62, '#ffe2a0', 0.550);
        for (i = 0; i < 7; i++) s += D.path('M' + (4 + i * 16) + ' -2q' + (i % 2 ? 3 : -3) + ' 6 ' + (i % 3 - 1) + ' ' + (9 + (i * 5) % 7), 'none', 'stroke="#7a4a2c" stroke-width="1.300"');
        s += D.circ(16, 15, 8.500, '#7a4a2c') + D.circ(16, 15, 7, '#a9d5f5') + D.path('M9.500 17.500q6.500 -3 13 0q-1.500 4.500 -6.500 4.500t-6.500 -4.500z', '#ffffff') + D.line(16, 8, 16, 22, '#7a4a2c', 1) + D.line(9, 15, 23, 15, '#7a4a2c', 1) + p.pic('🧦', 34, 13, 7) + D.line(30, 9.500, 50, 9.500, '#7a4a2c', 0.500) + p.pic('🧦', 44, 13, 7) + D.rect(62, 5, 15, 13, '#fff6df', 1, 'stroke="#7a4a2c" stroke-width="1.400"') + p.pic('🌰', 69.500, 11.500, 8);
        s += D.rect(0, t + 77, 100, T, '#8f5c37') + D.oval(46, t + 80, 46, 5.500, '#d9654f') + D.oval(46, t + 80, 41, 4.300, '#f2a65e') + D.oval(46, t + 80, 35, 3.200, '#d9654f');
        return s;
      }
      // the snow outside, and the room under it
      s += D.rect(0, 0, 100, t + 66, g.url) + P.sun(86, 14, 5) + P.cloud(24, 12, 1) + P.cloud(58, 18, 0.700) + P.mountain(16, t + 48, 50, 26, '#8fa8d6') + P.mountain(82, t + 48, 56, 30, '#7f9bcf') + D.path('M0 ' + (t + 44) + 'Q24 ' + (t + 33) + ' 52 ' + (t + 42) + 'T100 ' + (t + 38) + 'V' + (t + 70) + 'H0z', '#dcedfb');
      [[5, 46, 1], [13, 44, 0.750], [95, 43, 1.050], [87, 45, 0.700]].forEach(function (q) { s += P.pine(q[0], t + q[1], q[2], '#3f8a7a') + D.path('M' + q[0] + ' ' + (t + q[1] - 17 * q[2]) + 'l3 4.500h-6z', '#ffffff'); });
      s += D.path('M0 ' + (t + 58) + 'Q14 ' + (t + 57) + ' 26 ' + (t + 55) + 'T50 ' + (t + 54.500) + 'T76 ' + (t + 55.500) + 'T100 ' + (t + 57) + 'V' + (t + 70) + 'H0z', '#ffffff');
      s += D.rect(0, t + 64, 100, T, e.url) + D.path('M-3 ' + (T + 4) + 'V' + (t + 80) + 'Q-2 ' + (t + 68.500) + ' 12 ' + (t + 68.500) + 'H88Q102 ' + (t + 68.500) + ' 103 ' + (t + 80) + 'V' + (T + 4) + 'z', w.url) + P.glow(70, t + 86, 40, '#ffe2a0', 0.700) + D.rect(0, t + 104, 100, T, '#8f5c37') + D.oval(36, t + 106, 34, 3.200, '#d9654f') + D.oval(36, t + 106, 29, 2.300, '#f2a65e');
      return s;
    } }); var face = 0;

  var KIND = {
    // ------------------------------------------------------------------ slide the hatch: one space for everything in BOTH cheeks
    hatch: {
      read: function (o, no) {
        var of = o.of || ['nut', 'berry']; if (!int(o.a, 1, 9) || !int(o.b, 1, 9) || o.a === o.b || o.a + o.b > 10) no('needs `a` and `b` (1 to 9), not the same, together up to 10'); if (!IT[of[0]] || !IT[of[1]] || of[0] === of[1]) no('needs `of`: two of ' + Object.keys(IT).join(', '));
        return { a: o.a, b: o.b, of: of, ans: o.a + o.b, trap: Math.abs(o.a - o.b), pick: !!o.pick, scarf: !!o.scarf, sort: o.pick ? 'pick' : o.scarf ? 'scarf' : 'plain' };
      },
      data: function (r) { return { n: 0, got: r.pick ? 0 : r.b }; }, action: 'Jump in!',
      say: function (r) { return r.pick ? 'Pick up what lies in the snow. Then slide the hatch open.' : 'Slide the hatch open. Make one space for everything in his cheeks.'; },
      ask: function (r) { return r.pick ? many(r.a, r.of[0]) + ' in his cheek. ' + many(r.b, r.of[1]) + ' in the snow. All must fit!' : 'He has ' + many(r.a, r.of[0]) + ' and ' + many(r.b, r.of[1]) + '. Open the hatch for all of them!'; },
      win: function (r) { return 'Plop! ' + r.a + ' and ' + r.b + ' make ' + r.ans + '.'; },
      why: function (r) { return 'Only ' + r.trap + (r.trap === 1 ? ' fits' : ' fit') + '. Make room for one cheek, and then for the other cheek too.'; },
      tell: function (r, d) { return d.n === r.trap ? null : d.n > r.ans ? 'Too wide! Count what is in his cheeks. One space each.' : 'Too small! Count this cheek, and then the other cheek too.'; },
      how: function (r) { var o = r.pick ? [{ at: 0, say: 'Put the ' + IT[r.of[1]][r.b === 1 ? 1 : 2] + ' in his cheek.' }] : []; return o.concat([{ at: r.pick ? r.b : 0, say: 'Slide the hatch open. Everything needs one space.' }, { at: (r.pick ? r.b : 0) + r.ans, say: 'Both cheeks fit. Jump in!' }]); },
      lesson: function (r) { var k = r.pick ? r.b : 0, s = Math.min(r.a, r.b), b = Math.max(r.a, r.b); return (r.pick ? ['First he picks up the ' + IT[r.of[1]][r.b === 1 ? 1 : 2] + '.'] : []).concat([{ at: k, say: 'One cheek has ' + s + '. Open ' + (s === 1 ? '1 space.' : s + ' spaces.') }, { at: k + s, say: 'The other cheek must come in too! ' + b + ' more.' }, { at: k + r.ans, say: s + ' and ' + b + ' make ' + r.ans + '. Now all of him fits.' }]); },
      steps: function (r, slip) { return (r.pick ? [{ tap: 'grab', times: r.b }] : []).concat([{ tap: 'open', times: slip ? r.trap : r.ans }]); },
      check: function (r, d) { return d.n === r.ans && d.got === r.b; }, trap: function (r, d) { return d.n === r.trap && d.got === r.b; }, ready: function (r, d) { return d.n > 0 && d.got === r.b; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, X0 = 9, TOP = 62, ph = 'hill', k = 0, run = 0, snow = false, splash = false, small = r.a < r.b ? 0 : 1, F = null, cx = r.pick ? 33 : 50;
        var side = function (w) { return rep(IT[r.of[w]][0], w ? d.got : r.a); }, wide = function (n) { return X0 + n * U; }, home = function () { run += 1; ph = 'hill'; k = 0; snow = false; splash = false; };
        var slide = function (v) { if (v < 0 || v > 10) { sound('no'); return; } if (ph !== 'hill') home(); if (v > d.n) sound('tick'); else sound('pop'); fx.boom(st, 'dust', wide(v), 66, { n: 5, colors: ['#ffffff', '#e4f2ff'] }); d.n = v; d.moved = v > 0; if (X.teach >= 1 || X.help) fx.note(st, wide(v) - 4, 58, v, '#ffffff'); };
        X.key('shut', '◀', 21, 36, false, 'Slide the hatch shut, one space', function () { slide(d.n - 1); }, 6.500, 114.500); X.key('open', '▶', 72, 50, true, 'Slide the hatch open, one more space', function () { slide(d.n + 1); }, 6.500, 114.500);
        K.touch(st, { x: 4, y: 58, w: 94, h: 18, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return ph === 'hill' ? [Math.min(95, wide(d.n) + 4), 66] : null; }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(10, Math.round((x - X0 - 2) / U))); }, set: function (v) { slide(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        if (r.pick) { K.hot(X, 'grab', 82, 48, 10, 10, 'Pick it up', function () { if (d.got >= r.b) { sound('no'); return; } if (ph !== 'hill') home(); var q = F.at || [80, 48]; d.got += 1; sound('pop'); fx.fly(st, IT[r.of[1]][0], q, [cx, 46], { size: 8, ms: 320, high: 12, spin: 200 }); fx.note(st, cx, 32, d.got, '#ffffff'); }); F = K.flock(X, 'grab', [66, 42, 32, 14], r.b, { r: 7, on: function () { return d.got < r.b; } }); }
        var paint = function () {
          var s = '', i, n = d.n, won = X.won(), help = X.help || X.demo, L = side(small), R = side(1 - small), a = L.length, ox = wide(n), bx = X0 + a * U, tot = a + R.length;
          // the open hatch: light falls into the room, and every space has its own place on the rail
          if (n) s += D.poly([[X0, 63], [ox, 63], [ox + 5, 104], [X0 - 5, 104]], '#fff6d0', 'opacity=".34"') + D.rect(X0, 61, ox - X0, 8.500, '#a9d5f5');
          for (i = 0; i < n; i++) s += D.rect(X0 + i * U + 0.600, 63, U - 1.200, 6, 'rgba(255,255,255,.55)', 1.400, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.300 1"') + (help && ph === 'hill' && i < tot ? D.pic((i < a ? L : R)[0], X0 + (i + 0.500) * U, 66, 5) : '') + (X.teach >= 1 || X.help || won ? K.txt(X0 + (i + 0.500) * U, 74.500, i + 1, 4, '#fff3d6') : '');
          // the room
          var hot = ph === 'stuck' || ph === 'in', gm = ph === 'hill' ? 'calm' : ph === 'jump' ? 'calm' : won ? 'yay' : 'wow'; s += D.rect(63, 82, 34, 1.800, '#6b4129', 0.700) + D.line(67, 83, 67, 86, '#6b4129', 1) + D.line(93, 83, 93, 86, '#6b4129', 1); (X.memo.loot || []).forEach(function (e, j) { s += D.pic(e, 66.500 + j * 4.700, 79, 5.200); });
          var hx = Math.max(X0 + 3, Math.min(bx, ox - 5)), tx = ph === 'stuck' ? hx : 24; s += D.rect(tx - 12, 86, 24, 2.400, '#6b4129', 0.800) + D.line(tx - 8, 88, tx - 9, 105, '#6b4129', 1.600) + D.line(tx + 8, 88, tx + 9, 105, '#6b4129', 1.600) + D.line(tx - 8, 96, tx + 8, 96, '#6b4129', 1.200); if (ph !== 'in') s += (ph === 'stuck' ? '' : bowl(tx, 86, 0.950)) + (splash ? '' : D.path('M' + (tx - 3) + ' 78q-1.500 -1.500 0 -3t0 -3M' + (tx + 3) + ' 78q-1.500 -1.500 0 -3t0 -3', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".7" class="k-bob"'));
          // Nibs
          var y = TOP - 4.900, o = { mood: 'calm', see: help || won || ph !== 'hill' && !r.scarf || !r.scarf && X.teach >= 1 || r.pick, scarf: r.scarf && !(won && ph === 'in') && !X.help ? [a, R.length] : null }, hs = 0.740, hy = 44.500;
          if (ph === 'hill') { s += D.oval(cx, 59.200, 13, 1.300, 'rgba(60,100,150,.25)') + nibs(cx + (a - R.length) / 2 * U * hs, hy, hs, L, R, Object.assign(o, { look: 0, more: '' })); if (F) { F.sync(Math.max(1, r.b - d.got)); F.list().slice(0, r.b - d.got).forEach(function (q) { s += D.oval(q[0], q[1] + 4, 4, 0.900, 'rgba(60,100,150,.25)') + D.pic(IT[r.of[1]][0], q[0], q[1], 8.500, 'class="k-bob" style="animation-delay:-' + q[2] * 0.4 + 's"'); }); } }
          var slab = function () { return D.rect(ox, 62.500, 104 - ox, 7, '#a96f42', 0.800) + D.line(ox + 1, 66, 104, 66, '#7a4a2c', 0.500) + D.path('M' + ox + ' 63.500q-1.500 -4 2.500 -4.500q8 -2 ' + (100 - ox) * 0.5 + ' -1t' + (104 - ox) * 0.5 + ' 0v5.500z', '#ffffff') + D.rect(ox, 60.500, 2.400, 10, '#c63d4f', 1) + D.rect(-4, 62.500, X0 + 4, 7, '#a96f42', 0.800) + D.path('M-4 63.500v-4.500q8 -1.500 ' + (X0 + 3) + ' 0q1.500 2 1 4.500z', '#ffffff'); };
          if (ph === 'jump') { var e2 = k * k * (3 - 2 * k), sx = cx + (a - R.length) / 2 * U * hs; s += slab() + nibs(sx + (bx - sx) * e2, hy + (y - hy) * e2 - Math.sin(k * Math.PI) * 9, hs + (1 - hs) * e2, L, R, Object.assign(o, { mood: 'yay' })); }
          else if (ph === 'stuck') { s += slab() + nibs(bx, y, 1, L, R, Object.assign(o, { mood: 'wow', hang: true, hx: hx - bx, scarf: null, see: true })) + bowl(hx, 86, 1.350); for (i = n; i < tot; i++) s += D.circ(X0 + (i + 0.500) * U, y, 4.900, 'none', 'stroke="#ff4d4d" stroke-width="1" class="k-glow"'); s += D.rect(ox, 63.500, Math.min(99, wide(tot)) - ox, 5.600, 'none', 1, 'stroke="#ff4d4d" stroke-width=".9" stroke-dasharray="1.600 1.200"'); }
          else if (ph === 'in') { s += slab(); s += (won ? '' : '') + nibs(bx, y + 30 * k, 1, L, R, Object.assign(o, { mood: won ? 'yay' : 'wow', see: true, scarf: null })); }
          else s += slab();
          s += gramps(80, 106, 0.720, gm, { snow: snow, hat: ph === 'in' && k >= 1 && won ? P.at(1, -30, 1, '<g transform="rotate(188)">' + bowl(0, 0, 0.900) + '</g>') : '' }); if (snow) s += D.path('M' + (X0 - 6) + ' 107q6 -9 16 -9t' + (n * U * 0.5) + ' 3t' + (n * U * 0.4) + ' 6z', '#ffffff', 'stroke="#cfe3f2" stroke-width=".5"');
          if (hot && splash && ph === 'stuck') s += D.path('M' + (hx - 10) + ' 80q-3 -4 -6 -1M' + (hx + 10) + ' 80q3 -4 6 -1', 'none', 'stroke="#ff9d4d" stroke-width="1.400"');
          V.set(s);
        };
        var jump = function (then) { var me = run += 1; ph = 'jump'; k = 0; sound('toot'); tween(X, 620, function (q) { if (me !== run) return; k = q; paint(); }, function () { if (me === run) then(me); }); };
        var drop = function (me, then) { ph = 'in'; k = 0; tween(X, 420, function (q) { if (me !== run) return; k = q * q; paint(); }, function () { if (me !== run) return; k = 1; paint(); then(); }); };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo && (!X.teach || d.moved)) return null; if (r.pick && d.got < r.b) { var q = st.sprites.grab; return q ? [q.x + 3, q.y + 6] : null; } return d.n < r.ans ? [74, 120] : d.n > r.ans ? [23, 120] : null; },
          miss: function () {
            var n = d.n; jump(function (me) { if (n < r.ans) { ph = 'stuck'; splash = true; paint(); sound('no'); fx.shake(st, 1.200); fx.boom(st, 'dust', 40, 60, { n: 16, colors: ['#ffffff', '#e4f2ff'], size: 1.300 }); fx.boom(st, 'splash', Math.max(12, X0 + r.trap * U / 2), 79, { n: 30, colors: ['#ff9d4d', '#ffc48a', '#ffffff'] }); X.say('Stuck! His bottom is in Grandpa’s soup!'); } else drop(me, function () { snow = true; paint(); sound('no'); fx.shake(st, 1.200); fx.boom(st, 'smoke', X0 + n * U / 2, 96, { n: 26, size: 1.500 }); X.say('Brrr! Too wide. The snow came in too!'); }); });
            X.later(6200, function () { home(); X.say(X.askFor()); });
          },
          win: function () { jump(function (me) { drop(me, function () { sound('chop'); fx.shake(st, 0.900); fx.boom(st, 'splash', 23, 88, { n: 30, colors: ['#ff9d4d', '#ffc48a', '#ffffff'] }); X.memo.loot = (X.memo.loot || []).concat([IT[r.of[0]][0], IT[r.of[1]][0]]).slice(-7); for (var i = 0; i < r.ans; i++) (function (i) { X.sk.after(250 + i * 130, function () { sound('tick'); fx.note(st, X0 + (i + 0.500) * U, 78, i + 1, '#ffffff'); }); })(i); X.sk.after(500 + r.ans * 130, function () { fx.boom(st, 'confetti', 50, 96, { n: 50 }); paint(); }); }); }); } };
      }
    },
    // ------------------------------------------------------------------ Grandpa slept: act the story out for him, then feed what is there NOW
    tell: {
      read: function (o, no) {
        var away = o.away != null, k = away ? o.away : o.come, now = away ? o.first - k : o.first + k, by = o.by || (away ? 'feather' : 'hedgehog'); if (!int(o.first, 1, 10) || !int(k, 1, 9) || now < 1 || now > 10) no('needs `first` (1 to 10) and `away` or `come`, with 1 to 10 at the end'); if (k === now) no('needs another number at the end than the one that came or went'); if (!(away ? OUT : IN)[by]) no('knows by: ' + Object.keys(away ? OUT : IN).join(', '));
        return { first: o.first, away: away, k: k, ans: now, trap: k, by: by, out: away ? by : 'feather', into: away ? 'hedgehog' : by, sort: away ? 'away' : 'come' };
      },
      data: function () { return { f: 0, o: 0, m: 0, n: 0 }; }, action: 'Dinner time!',
      say: function () { return 'Show Grandpa what happened. Then wake one baby for everything in his cheeks.'; },
      ask: function (r, G) { var w = SNACK[G.PICKS[G.memo.kind]] || 'nuts'; return 'First ' + r.first + ' ' + w + '. ' + (r.away ? OUT[r.by][1] + ' ' + r.k + ' flew out!' : 'Then ' + IN[r.by][1] + ' brought ' + r.k + ' more.'); },
      win: function (r) { return 'First ' + r.first + ', then ' + r.k + (r.away ? ' flew out. Now ' : ' more came. Now ') + r.ans + '! ' + r.first + (r.away ? ' − ' : ' + ') + r.k + ' = ' + r.ans + '.'; },
      why: function (r) { return r.away ? r.k + ' flew out. How many are in his cheeks now?' : r.k + ' came. How many are in his cheeks now, all together?'; },
      tell: function (r, d) { if (KIND.tell.trap(r, d)) return null; if (d.f !== r.first) return 'How did it start? Put in ' + r.first + ' first.'; if (d.o !== (r.away ? r.k : 0) || d.m !== (r.away ? 0 : r.k)) return r.away ? 'Then some flew out. Show Grandpa ' + r.k + '!' : 'Then some more came. Show Grandpa ' + r.k + '!'; return 'You told it well! Now one baby for everything in his cheeks.'; },
      how: function (r) { return ['First: put ' + r.first + ' in his cheeks.', { at: r.first, say: r.away ? 'Then: make ' + r.k + ' fly out.' : 'Then: ' + r.k + ' more come.' }, { at: r.first + r.k, say: 'Now: pull the blanket. One baby for each!' }]; },
      lesson: function (r) { return ['A story has a first, a then, and a now. First: ' + r.first + '.', { at: r.first, say: r.away ? 'Then ' + r.k + ' flew out. They are gone!' : 'Then ' + r.k + ' more came. They go in too.' }, { at: r.first + r.k, say: 'Now look in his cheeks: ' + r.ans + '. That feeds ' + (r.ans === 1 ? '1 baby.' : r.ans + ' babies.') }]; },
      steps: function (r, slip) { return [{ tap: 'first', times: r.first }, { tap: r.away ? 'out' : 'more', times: r.k }].concat(rep({ tap: 'baby' }, slip ? r.trap : r.ans)); },
      check: function (r, d) { return d.f === r.first && d.o === (r.away ? r.k : 0) && d.m === (r.away ? 0 : r.k) && d.n === r.ans; }, trap: function (r, d) { return d.f === r.first && d.o === (r.away ? r.k : 0) && d.m === (r.away ? 0 : r.k) && d.n === r.trap; }, ready: function (r, d) { return d.f > 0 && d.o + d.m > 0 && d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, film = null, run = 0, shot = 0, bonk = 0, mood = 'calm', gm = 'calm', NX = 43, NY = 54.500, NS = 0.950, BX = 7.600, BW = 8.500, BY = 113, puff = 0, over = false, tilt = 0;
        var food = function () { return X.pick(); }, now = function (q) { return q.f + q.m - q.o; }, floor = function (i) { return [29 + i * 7, 79.500 + (i % 2) * 1.800]; }, bx = function (i) { return BX + i * BW; };
        var stop = function () { run += 1; film = null; shot = 0; bonk = 0; over = false; mood = 'calm'; gm = 'calm'; tilt = 0; };
        var act = function (fn) { return function () { if (film || over) stop(); fn(); }; };
        var inn = function (key, from) { return act(function () { if (now(d) >= 10) { sound('no'); X.say('No more room in there!'); return; } if (key === 'm' && !d.f) { sound('no'); X.say('What was there first?'); return; } d[key] += 1; d.moved = true; sound('pop'); fx.fly(st, food(), from, [NX, NY - 3], { size: 8, ms: 300, high: 14, spin: 160 }); if (X.help || X.demo) fx.note(st, NX, 34, now(d), '#ffffff'); else if (X.teach) fx.note(st, NX, 34, d[key], '#ffffff'); }); };
        K.hot(X, 'first', 15, 91, 27, 15, 'Put one more in his cheeks. This was first', inn('f', [15, 88])); K.hot(X, 'more', 85, 91, 27, 15, IN[r.into][1] + ' brings one more', inn('m', [85, 88]));
        K.hot(X, 'out', 50, 91, 27, 15, 'Make one fly out', act(function () { if (now(d) < 1) { sound('no'); X.say(d.f ? 'His cheeks are empty!' : 'What was there first?'); return; } var i = d.o; d.o += 1; d.moved = true; sound('toot'); puff += 1; mood = 'wow'; var q = floor(i); fx.fly(st, food(), [NX, NY], q, { size: 8, ms: 420, high: 26, spin: 420 }); fx.boom(st, 'spark', NX, NY - 2, { n: 12, colors: ['#ffffff', '#ffe27a'] }); X.later(420, function () { mood = 'calm'; }); }));
        // each of the three can be carried up to him as well, not only tapped
        [['first', 15], ['out', 50], ['more', 85]].forEach(function (q) { K.touch(st, { x: q[1] - 13.5, y: 83.5, w: 27, h: 15, z: 11, on: function () { return X.started() && !X.won(); }, tap: q[0], up: q[0], down: q[0], left: q[0], right: q[0] }); });
        var next = K.hot(X, 'baby', BX + 4, 110, 10, 13, 'Pull the blanket off one more baby', act(function () { wake(d.n + 1); }));
        X.key('undo', '↩', 92.500, 13, false, 'Take the last thing back', act(function () { if (d.n) { d.n -= 1; sound('tick'); return; } if (d.o) d.o -= 1; else if (d.m) d.m -= 1; else if (d.f) d.f -= 1; else { sound('no'); return; } sound('tick'); }), 5, 32, 10);
        X.key('film', '🎬', 7.500, 13, false, 'See the story again', function () { stop(); d.f = d.o = d.m = d.n = 0; show(); }, 6, 32, 10);
        var told = function () { return d.f > 0 && d.o + d.m > 0; };
        var wake = function (v) { if (!told()) { sound('no'); X.say(d.f ? 'And then? What happened?' : 'What was there first?'); return; } if (v < 0 || v > 10) { sound('no'); return; } if (v > d.n) { sound('pop'); if (X.teach >= 1 || X.help) fx.note(st, bx(v - 1) + 4, 98, v, '#ffffff'); } else sound('tick'); d.n = v; d.moved = true; };
        K.touch(st, { x: 3, y: 102.500, w: 94, h: 16, z: 11, dir: 'h', on: function () { return X.started() && !X.won() && !film && told(); }, at: function () { return over ? null : [Math.min(96, BX - 1 + d.n * BW + 2), 111]; }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(10, Math.floor((x - BX) / BW) + 1)); }, set: function (v) { act(function () { wake(v); })(); X.say(X.askFor()); X.draw(); st.changed(); } });
        // the film: what really happened while Grandpa slept. Any touch stops it
        var show = function () {
          if (fx.calm || X.demo) return; var me = run += 1, t = 350, q = film = { f: 0, o: 0, m: 0 }, i, at = function (ms, fn) { X.sk.after(ms, function () { if (me === run && !X.won()) { fn(); X.draw(); } }); }; gm = 'sleep';
          for (i = 0; i < r.first; i++) at(t += 170, function () { q.f += 1; sound('pop'); }); t += 700;
          for (i = 0; i < r.k; i++) (function (i) { at(t += 360, function () { if (r.away) { q.o += 1; mood = 'wow'; sound('toot'); tilt = i % 2 ? 1 : -1; fx.fly(st, food(), [NX, NY], floor(i), { size: 8, ms: 420, high: 24, spin: 420 }); } else { q.m += 1; sound('pop'); fx.fly(st, food(), [85, 88], [NX, NY - 3], { size: 8, ms: 320, high: 16 }); } }); })(i);
          at(t += 1300, function () { stop(); sound('ding'); gm = 'wow'; X.say('Huh? What did I miss? Show me!'); }); at(t + 2400, function () { X.say(X.askFor()); });
        };
        var tool = function (x, e, w, on, extra) { return '<g opacity="' + (on ? 1 : 0.450) + '">' + D.oval(x, 98.500, 12, 1.500, 'rgba(40,15,5,.3)') + extra + D.rect(x - 11, 95.200, 22, 5.600, '#fff6df', 2, 'stroke="#7a4a2c" stroke-width=".5"') + K.txt(x, 99.400, w, 4.100, INK) + '</g>'; };
        var paint = function () {
          next.moveTo(bx(Math.min(9, d.n)) + 4, 110, { jump: true }); var q = film || d, c = Math.max(0, now(q) - shot), e = food(), help = X.help || X.demo, won = X.won(), s = '', i, L = rep(e, Math.ceil(c / 2)), R = rep(e, Math.floor(c / 2)), t = told();
          var gp = gramps(87, 78, 0.780, gm, {}); s += (gm === 'sleep' ? K.txt(72, 40, 'z', 5, '#ffffff', 'middle', ' class="k-bob"') + K.txt(76, 34.500, 'z', 7, '#ffffff', 'middle', ' class="k-bob"') : ''); for (i = 0; i < bonk; i++) s += D.pic(e, 78 + (i % 3) * 7, 49 - Math.floor(i / 3) * 5, 6, 'class="k-shake"');
          for (i = 0; i < q.o; i++) s += D.pic(e, floor(i)[0], floor(i)[1], 6.600);
          s += nibs(NX + (L.length - R.length) / 2 * U * NS, NY, NS, L, R, { mood: film && r.away && q.o ? 'wow' : mood, see: help || film || won || over || X.teach >= 1, hx: -(L.length - R.length) / 2 * U }) + gp;
          if (film) s += D.rect(1.500, 25.500, 97, 57, 'none', 3, 'stroke="#ffe27a" stroke-width="1.200" stroke-dasharray="3 2"') + (q.o || q.m ? D.pic((r.away ? OUT : IN)[r.by][0], r.away ? NX : 78, r.away ? 40 : 74, 11, 'class="k-shake"') : '');
          if (help && !film && !won) [[32, 'first', r.first, e, true], [54, 'then', r.k, (r.away ? OUT : IN)[r.by][0], false]].forEach(function (b) { s += D.rect(b[0] - 10, 26, 20, 9.500, '#fff6df', 2, 'stroke="#7a4a2c" stroke-width=".5"') + K.txt(b[0] - 9, 30, b[1], 2.900, '#a06a40', 'start') + K.txt(b[0] - 5.500, 34.500, b[2], 5, INK) + D.pic(b[3], b[0] + 5, 31, 6.500) + (b[4] || !r.away ? D.arrow(b[0] - 1.500, 27.800, b[0] - 1.500, 33.500, '#58a05a', 0.700) : D.arrow(b[0] - 1.500, 33.500, b[0] - 1.500, 27.800, '#e4572e', 0.700)); });
          // three things to tell it with: what was there, what makes them fly out, who brings more
          var heap = ''; for (i = 0; i < 6; i++) heap += D.pic(e, 15 + [-6, 0, 6, -3, 3, 0][i], [91, 91, 91, 87.500, 87.500, 84.500][i], 6.200);
          s += tool(15, e, 'first', true, heap) + tool(50, '', 'out', d.f > 0 && !film, D.pic(OUT[r.out][0], 50, 89, 11.500, puff % 2 ? 'class="k-shake"' : '')) + tool(85, '', 'in', d.f > 0 && !film, D.pic(IN[r.into][0], 80, 88.500, 12.500) + D.path('M85.500 95q-1.500 -8 3 -8.500q-1 -2 1 -2.500q2.500 .5 1.500 2.500q4.500 .5 3 8.500z', '#c9a06a', 'stroke="#8a6238" stroke-width=".5"') + D.pic(e, 89.700, 91, 4.500));
          // the long bed: the blanket is pulled off one baby after the other
          s += '<g opacity="' + (t || over || won ? 1 : 0.550) + '">' + D.rect(2.500, 105, 95, 14.500, '#6b4129', 3) + D.rect(4, 106.500, 92, 11.500, '#fff6df', 2.400); for (i = 0; i < 10; i++) { s += D.oval(bx(i) + 4, 114.500, 3.900, 2.300, '#ffffff', 'stroke="#e0d2b8" stroke-width=".3"') + baby(bx(i) + 4, 115.500, i < d.n, (over || won) && i < shot, i, i === d.n - 1 && !over); }
          var ex = BX - 1 + d.n * BW; if (d.n < 10) { var bl = P.grad(['#7d9bea', '#5b78cf']); s += bl.def + D.path('M' + ex + ' 105.500q3 -2 6 0H96.500q1.500 6 0 12.500H' + ex + 'q-1.500 -6 0 -12.500z', bl.url, 'stroke="#46609f" stroke-width=".5"'); for (i = d.n; i < 10; i++) s += D.path('M' + (bx(i) + 1) + ' 109q3 -3 6 0', 'none', 'stroke="#a9bdf5" stroke-width=".8"') + D.pic('⭐', bx(i) + 4, 113.500, 3); }
          s += '</g>'; V.set(s);
        };
        // squeeze his cheeks: everything flies to the babies, one each
        var feed = function (then) {
          var me = run += 1, c = now(d), i; film = null; over = true; shot = 0; bonk = 0; mood = 'wow'; X.draw();
          for (i = 0; i < c; i++) (function (i) { X.sk.after(300 + i * 260, function () { if (me !== run) return; var ok = i < d.n; sound(ok ? 'pop' : 'no'); shot = i + 1; paint(); fx.fly(st, food(), [NX, NY], ok ? [bx(i) + 4, 111] : [86, 50], { size: 7, ms: 300, high: 16, spin: 300, then: function () { if (me !== run) return; if (!ok) { bonk = i + 1 - d.n; gm = 'wow'; fx.shake(st, 0.500); } paint(); } }); }); })(i);
          X.sk.after(700 + c * 260, function () { if (me === run) { mood = 'calm'; then(); paint(); } });
        };
        if (X.step() === 2) X.sk.after(60, function () { if (!d.moved) { show(); X.draw(); } });
        return { draw: paint, begin: function () { show(); },
          point: function () { if (film || over || (!X.help && !X.demo && (!X.teach || d.moved))) return null; if (d.f < r.first) return [17, 94]; if (r.away && d.o < r.k) return [52, 94]; if (!r.away && d.m < r.k) return [87, 94]; return d.n < r.ans ? [Math.min(90, bx(d.n) + 5), 114] : d.n > r.ans ? [93, 36] : null; },
          miss: function () {
            var good = d.f === r.first && d.o === (r.away ? r.k : 0) && d.m === (r.away ? 0 : r.k); gm = 'wow';
            if (!good) { X.say('Hm, was it like that? Let us look again!'); X.later(1900, function () { d.f = d.o = d.m = d.n = 0; stop(); show(); if (!film) X.say(X.askFor()); }); return; }
            var left = now(d) - d.n; feed(function () { X.say(left > 0 ? 'Bonk! ' + left + (left === 1 ? ' was' : ' were') + ' still in there. Poor Grandpa!' : -left === 1 ? 'One baby got nothing. Too many babies!' : -left + ' babies got nothing. Too many babies!'); X.later(4800, function () { stop(); X.say(X.askFor()); }); });
          },
          win: function () { gm = 'yay'; feed(function () { mood = 'yay'; fx.boom(st, 'confetti', 50, 104, { n: 50 }); sound('ding'); }); } };
      }
    }
  };

  S.shell.add('chipmunkcheeks', function (spec) {
    PLACE = (spec.rounds || [{}])[0].kind === 'tell' ? 'tell' : 'hatch'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('chipmunkcheeks', spec, {
      picks: ['🌰', '🍓', '🥜', '🍪', '🍄', '🥕'], pickKey: 'snacks', pickLabel: 'Nibs eats this', lines: ['Pick a snack for Nibs!', 'Stuff his cheeks! Tap 3 times.'], intro: 'Pick a snack for Nibs. Then stuff his cheeks!',
      host: '🐿', hostLabel: PLACE === 'tell' ? 'Grandpa' : 'Nibs', emoji: '🐿️', done: 'All full! Good night.', last: 'Last one. You can do it!', askSize: 4.200, cheerAt: [50, 34], height: 122,
      read: function (o, nm) { var no = function (t) { fail('chipmunkcheeks', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: hatch or tell'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r, G); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 98, 3), n = 0, toy = function (m) { var e = X.pick(); return '<svg viewBox="-34 -24 68 48" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + nibs(0, 0, 1, rep(e, n), rep(e, n), { mood: m, see: 1 }) + '</svg>'; };
        X.play({ html: toy('calm'), w: 84, h: 60, x: 50, y: 64, label: 'Nibs', hand: [56, 72], onTap: function (k, s) { n = k; X.sk.after(10, function () { s.set({ html: toy(k < 3 ? 'wow' : 'yay'), w: 84, h: 60 }); }); fx.boom(X.stage, 'star', 50, 60, { n: 8 + k * 4 }); fx.punch(X.stage, 50, 64, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 98, 3, true), H = KIND[X.r.kind].scene(X, V), draw = H.draw, win = H.win; H.draw = function () { V0.set(X.step() === 0 ? nibs(50, 62, 1.250, [], [], { mood: 'calm' }) : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy('calm'), w: 84, h: 60 }); };
        H.win = function () { win(); if (X.solo) X.sk.after(1500, function () { fx.finale(X, ['#ffb057', '#7d9bea', '#58c08a', '#ff7a59']); }); };
        return H;
      }
    });
  });
})();
