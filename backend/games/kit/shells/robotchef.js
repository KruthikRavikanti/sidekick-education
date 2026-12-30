/* Sidekick game shell: robotchef. Robot Chef, a diner at midnight. It sits on core.js, look.js, pieces.js.
   Bolt the robot cooks exactly what the order card says. Parentheses are lunchboxes: what is inside a box is cooked first.
   Every number is real food (dots), so a wrong order looks different from the right one: more plates, loose crumbs, a mess.
     { kind: 'cook', order: '(4 + 6) × 3' }                 push two foods together to do that step. Pushing through a box wall breaks the box.
                                                            slip (worked out by the shell): the boxes are ignored, so 22 and not 30. Use ( ) [ ] { }, up to 5 numbers
     { kind: 'write', words: 'twice the sum of 8 and 7', order: '2 × (8 + 7)', trap: '2 × 8 + 7', extra: '−' }     lay the order card with tiles, then put a box round two numbers
     { kind: 'size', order: '3 × (1,846 + 250)', box: '1,846 + 250', boxes: 3, cut: 1, crumbs: 0, trap: [1, 1, 3] }     never solve it: stack closed boxes, cut one, or add crumbs. trap: [boxes, cut, crumbs]
   A game with `cook` orders opens with the kitchen rules, P E M D A S: what each letter means and one tiny example of each (rules: false skips it). The letters
   stay on the counter while the child cooks, and the one that is up lights while there is help.
   Round keys: those above; story (one short reason for a `cook` order, shown before it); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var FOOD = ['#ff5d73', '#ffc93c', '#37c896', '#5aa9ff', '#b98bff'], BOX = { '(': '#ff7a59', '[': '#18a999', '{': '#8a5cf0' }, SHUT = { '(': ')', '[': ']', '{': '}' };

  // Bolt: a round steel head with a chef hat. Used as the helper's face (0 to 100) and, small, behind the counter
  var bolt = function (mood) {
    var g = P.grad(['#d8f6ff', '#7fd3ea', '#4a9fc4'], 'ball'), h = P.grad(['#ffffff', '#f2ecff', '#d9d2f0']), eye = mood === 'oh' ? '<g fill="#7dffcf"><circle cx="38" cy="57" r="7"/><circle cx="62" cy="57" r="7"/></g><g fill="#12304a"><circle cx="38" cy="57" r="3"/><circle cx="62" cy="57" r="3"/></g><ellipse cx="50" cy="70" rx="4.500" ry="5" fill="#ff8fa3"/>' : mood === 'yay' ? '<path d="M31 58q7 -9 14 0M55 58q7 -9 14 0" fill="none" stroke="#7dffcf" stroke-width="4" stroke-linecap="round"/><path d="M39 65h22q-2 10 -11 10t-11 -10z" fill="#ff8fa3"/>' : '<g fill="#7dffcf"><circle cx="38" cy="56" r="5"/><circle cx="62" cy="56" r="5"/></g><path d="M41 67q9 7 18 0" fill="none" stroke="#7dffcf" stroke-width="3.400" stroke-linecap="round"/>';
    return g.def + h.def + '<path d="M18 104q2 -20 32 -20t32 20z" fill="#ffffff"/><path d="M42 84h16v8q-8 5 -16 0z" fill="#ff5d73"/><rect x="8" y="50" width="9" height="16" rx="4" fill="#3d7fa3"/><rect x="83" y="50" width="9" height="16" rx="4" fill="#3d7fa3"/><rect x="14" y="34" width="72" height="50" rx="20" fill="' + g.url + '"/><rect x="24" y="44" width="52" height="34" rx="13" fill="#12304a"/>' + eye + '<circle cx="24" cy="66" r="0" fill="#fff"/><g transform="rotate(-6 50 30)"><circle cx="34" cy="19" r="11" fill="' + h.url + '"/><circle cx="66" cy="19" r="11" fill="' + h.url + '"/><circle cx="50" cy="14" r="13" fill="' + h.url + '"/><path d="M31 18h38l-2 20h-34z" fill="' + h.url + '"/><rect x="31" y="31" width="38" height="8" rx="3" fill="#ff5d73"/></g>';
  };
  K.look('robotchef', { world: 'night|none|0||chip|-2', host: '🤖', fx: 'chomp', face: bolt, art: function (p) {
    var T = p.T, y = p.top + 45, g = P.grad(['#251c5c', '#4a3696', '#a45aa8', '#ff9a8b']), c = P.grad(['#ffe9c9', '#ffd3a1', '#f3a97e']), s = g.def + c.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>', i, x;
    for (i = 0; i < 44; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 14), 0.15 + p.rnd() * 0.42, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.65) + '"');
    s += P.moon(11, p.top + 1, 4.2) + P.tower(6, y, 11, 26, '#5b4aa5', 0.8, 3) + P.tower(17, y, 9, 18, '#7a55b8', 0.7, 8) + P.tower(94, y, 12, 20, '#6b4fae', 0.8, 13) + P.tower(83, y, 9, 13, '#8a5cc0', 0.7, 21) + P.tower(70, y, 8, 17, '#5b4aa5', 0.8, 34) + P.tower(30, y, 9, 13, '#8a5cc0', 0.8, 55);
    // a string of warm bulbs, the window sill and the counter
    s += D.path('M0 13Q25 22 50 14T100 13', 'none', 'stroke="#2a1f55" stroke-width=".7"'); for (i = 0; i < 12; i++) { x = 4 + i * 8.4; var by = 14.6 + 3.4 * Math.sin(x / 100 * 6.2) + (x > 50 ? 1.4 : 0.6); s += D.circ(x, by + 1.4, 3, '#ffe27a', 'opacity=".28"') + D.circ(x, by + 1.4, 1.3, ['#fff3b0', '#ffb3c7', '#b7f5e0'][i % 3]); }
    s += D.rect(0, y, 100, T - y, c.url) + D.rect(0, y, 100, 3, '#ff7a59') + D.rect(0, y, 100, 1, '#ffb199'); for (i = 0; i < 13; i++) s += D.rect(i * 8, T - 8, 4, 8, '#ff7a59', 0, 'opacity=".55"') + D.rect(i * 8 + 4, T - 8, 4, 8, '#fff3e0', 0, 'opacity=".7"');
    return s;
  } });

  /* ---- the order as a flat list: numbers, signs and boxes. `g` holds boxes as [first number, last number, kind] */
  var flat = function (t) { var f = { n: [], o: [], g: [] }, open = [], m, re = /(\d[\d,]*)|([+−×÷])|([(\[{])|([)\]}])/g; while ((m = re.exec(t))) { if (m[1]) f.n.push(+m[1].replace(/,/g, '')); else if (m[2]) f.o.push(m[2]); else if (m[3]) open.push([f.n.length, m[3]]); else { var q = open.pop(); if (q) f.g.push([q[0], f.n.length - 1, q[1]]); } } return f; };
  var food = function (v, c) { var a = [], i; for (i = 0; i < v; i++) a.push(c); return { v: v, g: [{ d: a }], s: 1, c: String(v) }; };
  var load = function (f) { return { n: f.n.map(function (v, i) { return food(v, i % 5); }), o: f.o.slice(), g: f.g.map(function (b) { return b.slice(); }) }; };
  var clean = function (it) { return it.g.filter(function (q) { return !q.f; }).map(function (q) { return { d: q.d.filter(function (c) { return c < 10; }) }; }).filter(function (q) { return q.d.length; }); };
  // cook two foods with one sign. null: it cannot be done with whole foods
  var cook = function (a, o, b) {
    var A = clean(a), B = clean(b), g = [], v, i, all, left, pair = [a.c, b.c];
    if (o === '+') { v = a.v + b.v; g = A.length === 1 && B.length === 1 ? [{ d: A[0].d.concat(B[0].d) }] : A.concat(B); }
    else if (o === '−') { v = a.v - b.v; if (v < 0) return null; left = b.v; g = A.map(function (q) { return { d: q.d.slice() }; }); for (i = g.length - 1; i >= 0; i--) for (var j = g[i].d.length - 1; j >= 0 && left > 0; j--, left--) g[i].d[j] += 10; }
    else if (o === '×') { v = a.v * b.v; for (i = 0; i < (a.s ? a.v : b.v); i++) g = g.concat(a.s ? B : A); }
    else { if (!b.v || a.v % b.v) return null; v = a.v / b.v; all = A.reduce(function (t, q) { return t.concat(q.d); }, []); for (i = 0; i < b.v; i++) g.push({ d: all.slice(i * v, i * v + v), f: i > 0 ? 1 : 0 }); }
    if (o === '+' || o === '×') pair.sort(); return { v: v, g: g, c: '(' + pair[0] + o + pair[1] + ')' };
  };
  // the step that comes next: the deepest box first, then × and ÷, then + and −
  var next = function (f) { var best = [0, f.n.length - 1], i, deep = -1; f.g.forEach(function (b) { var k = f.g.filter(function (q) { return q[0] <= b[0] && q[1] >= b[1]; }).length; if (b[1] > b[0] && k > deep) { deep = k; best = b; } }); for (i = best[0]; i < best[1]; i++) if (f.o[i] === '×' || f.o[i] === '÷') return i; return best[0]; };
  var step = function (f, i) { var it = cook(f.n[i], f.o[i], f.n[i + 1]); if (!it) return null; var to = function (k) { return k > i ? k - 1 : k; }; return { n: f.n.slice(0, i).concat([it], f.n.slice(i + 2)), o: f.o.slice(0, i).concat(f.o.slice(i + 1)), g: f.g.map(function (b) { return [to(b[0]), to(b[1]), b[2]]; }).filter(function (b) { return b[1] > b[0]; }) }; };
  var walls = function (f, i) { return f.g.some(function (b) { return (i >= b[0] && i <= b[1]) !== (i + 1 >= b[0] && i + 1 <= b[1]); }); };
  // cook the whole order. bare: as if there were no boxes. Gives { it, path } or null
  var solve = function (f, bare) { var q = { n: f.n, o: f.o, g: bare ? [] : f.g }, path = [], i; while (q.o.length) { i = next(q); path.push(i); q = step(q, i); if (!q) return null; } return { it: q.n[0], path: path }; };

  // a pile of food: groups of dots, each group on its own plate. size(groups) in dots, then pile() draws it. slim: narrow piles, for a long order
  var size = function (g, slim) { var n = g.length || 1, big = Math.max.apply(null, g.map(function (q) { return q.d.length; }).concat([1])), c = slim ? (big <= 2 ? big : big <= 4 ? 2 : big <= 9 ? 3 : 4) : big <= 5 ? big : big <= 20 ? 5 : 10, r = Math.ceil(big / c), gc = n <= 4 ? n : n <= 10 ? Math.ceil(n / 2) : Math.ceil(n / 3), gr = Math.ceil(n / gc), pad = n > 1 ? 0.9 : 0.2; return { c: c, r: r, gc: gc, gr: gr, pad: pad, w: gc * (c + pad * 2), h: gr * (r + pad * 2) }; };
  var fit = function (g, w, h, cap) { var z = size(g); return Math.min(cap || 3, w / z.w, h / z.h); };
  var pile = function (g, x, y, u, more, slim) {   // centered on x, standing on y
    var z = size(g, slim), s = '', x0 = x - z.w * u / 2, y0 = y - z.h * u, cw = z.c + z.pad * 2, rh = z.r + z.pad * 2;
    g.forEach(function (q, k) { var gx = x0 + (k % z.gc) * cw * u, gy = y0 + Math.floor(k / z.gc) * rh * u; s += '<g' + (q.f ? ' opacity=".3"' : '') + '>'; if (g.length > 1) s += D.rect(gx + 0.12 * u, gy + 0.12 * u, (cw - 0.24) * u, (rh - 0.24) * u, '#ffffff', 0.8 * u, 'stroke="' + (q.f ? '#b9a6d6' : '#ff9e7a') + '" stroke-width="' + 0.2 * u + '"');
      q.d.forEach(function (c, i) { var px = gx + (z.pad + i % z.c + 0.5) * u, py = gy + (rh - z.pad - Math.floor(i / z.c) - 0.5) * u; s += c >= 10 ? D.circ(px, py, 0.34 * u, 'none', 'stroke="' + FOOD[c - 10] + '" stroke-width="' + 0.13 * u + '" stroke-dasharray="' + 0.3 * u + ' ' + 0.22 * u + '"') : D.circ(px, py, 0.43 * u, FOOD[c]) + D.circ(px - 0.13 * u, py - 0.15 * u, 0.13 * u, '#ffffff', 'opacity=".75"'); }); s += '</g>'; });
    return '<g ' + (more || '') + '>' + s + '</g>';
  };
  var plate = function (x, y, w, h) { return D.rect(x, y + 0.8, w, h, 'rgba(120,50,30,.25)', 3.4) + D.rect(x, y, w, h, '#fffaf0', 3.4, 'stroke="#ffb08a" stroke-width=".7"'); };
  var fresh = function (sp) { var t = Date.now(), was = sp.data.drop || 0; return t - was > 350; }, dropped = function (sp) { sp.data.drop = Date.now(); };
  var GUESTS = [['#ff9f43', 2], ['#9b5de5', 0], ['#37c896', 1], ['#5aa9ff', 3], ['#ff7ab8', 0]], SEAT = [84, 70, 57, 45, 34];

  // ---- the kitchen rules. Four stops, because M and D are one team, and so are A and S
  var RULE = [['P', '( )', 'parentheses', 'the box'], ['E', '3²', 'exponents', 'a small raised number'], ['MD', '× ÷', 'multiply and divide', 'left to right'], ['AS', '+ −', 'add and subtract', 'left to right']];
  var turnOf = function (f) { if (!f.o.length) return -1; var i = next(f); return f.g.some(function (b) { return i >= b[0] && i < b[1]; }) ? 0 : f.o[i] === '×' || f.o[i] === '÷' ? 2 : 3; };
  var strip = function (on, y, small) { var w = small ? 18 : 20, gap = 2, x = 50 - (w * 4 + gap * 3) / 2, h = small ? 6.8 : 9.4; return RULE.map(function (q, i) { var a = x + i * (w + gap), lit = i === on; return D.rect(a, y + 0.7, w, h, 'rgba(90,40,60,.28)', 2.2) + '<g ' + (lit && !fx.calm ? 'class="k-pop"' : '') + '>' + D.rect(a, y, w, h, lit ? '#ffc93c' : '#fff6e8', 2.2, 'stroke="' + (lit ? '#ffffff' : '#e8b99a') + '" stroke-width="' + (lit ? 0.9 : 0.5) + '"') + K.txt(a + w * 0.31, y + h * 0.73, q[0].split('').join(' '), h * 0.62, lit ? '#5a2200' : '#6a4bc4') + K.txt(a + w * 0.74, y + h * 0.7, q[1], h * 0.5, lit ? '#7a3a00' : '#a0719a') + '</g>'; }).join(''); };
  var CAPS = ['Bolt always cooks in this order, top to bottom.', 'P goes first. Open the box: 4\u00a0+\u00a06\u00a0=\u00a010.', 'E is next: 3² means 3\u00a0×\u00a03. None of those tonight!', 'M and D are a team. Go left to right.', 'A and S are a team too. They go last, left to right.'];
  // one line of a small sum, big and centered. `mark`: [first, last] the part to do now
  var sum = function (parts, y, z, mark) { var w = parts.map(function (t) { return t.length * z * 0.56 + z * 0.4; }), x = 50 - w.reduce(function (a, b) { return a + b; }, 0) / 2, out = '', a = 0, b = 0, t2 = ''; parts.forEach(function (t, i) { if (mark && i === mark[0]) a = x; t2 += K.txt(x + w[i] / 2, y, t, z, mark && i >= mark[0] && i <= mark[1] ? '#5a2200' : '#4a2f8f'); x += w[i]; if (mark && i === mark[1]) b = x; }); if (mark) out += D.rect(a - 0.4, y - z * 0.96, b - a + 0.8, z * 1.3, '#ffe08a', 2.4, 'stroke="#ffb02e" stroke-width=".8"'); return out + t2; };
  var down = function (y) { return D.path('M50 ' + y + 'v4.600m-2.400 -2.400l2.400 2.600 2.400 -2.600', 'none', 'stroke="#ff7a59" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"'); };
  var page = function (n) {
    var s = plate(4, 27, 92, 58), i;
    if (n === 0) { RULE.forEach(function (q, k) { var y = 30.500 + k * 13.300, two = q[0].length > 1; s += '<g class="k-pop" style="animation-delay:' + k * 0.18 + 's">' + q[0].split('').map(function (c, j) { return D.rect(8 + j * 11.500, y + 0.8, 10.500, 10.500, '#4a2f8f', 2.400) + D.rect(8 + j * 11.500, y, 10.500, 10.500, '#6a4bc4', 2.400) + K.txt(13.250 + j * 11.500, y + 8, c, 8, '#ffffff'); }).join('') + D.text(two ? 33.500 : 22, y + 5, q[2], 5, '#4a2f8f', 'start') + D.text(two ? 33.500 : 22, y + 9.600, q[3], 3.900, '#a0607a', 'start') + K.txt(87, y + 8, q[1], 7, '#ff7a59') + '</g>'; }); return s; }
    s += strip(n - 1, 30);
    if (n === 1) s += sum(['(', '4', '+', '6', ')', '×', '3'], 55, 10, [0, 4]) + down(59.500) + sum(['10', '×', '3', '=', '30'], 77, 9);
    if (n === 2) { s += sum(['3²', '=', '3', '×', '3', '=', '9'], 55, 10, [0, 0]); for (i = 0; i < 9; i++) s += D.circ(44.500 + (i % 3) * 5.500, 64 + Math.floor(i / 3) * 5.800, 2.300, FOOD[Math.floor(i / 3)]) + D.circ(43.900 + (i % 3) * 5.500, 63.300 + Math.floor(i / 3) * 5.800, 0.700, '#ffffff', 'opacity=".75"'); }
    if (n === 3) s += sum(['12', '÷', '3', '×', '2'], 55, 10, [0, 2]) + down(59.500) + sum(['4', '×', '2', '=', '8'], 77, 9);
    if (n === 4) s += sum(['10', '−', '4', '+', '2'], 55, 10, [0, 2]) + down(59.500) + sum(['6', '+', '2', '=', '8'], 77, 9);
    return s;
  };

  var KIND = {
    cook: {
      read: function (o, bad) { var f = flat(o.order), ans, slip; if (f.n.length < 3 || f.n.length > 5 || f.o.length !== f.n.length - 1 || !f.g.length) bad('needs an `order` with 3 to 5 numbers and at least one box'); ans = solve(load(f)); slip = solve(load(f), true); if (!ans || !slip || ans.it.v === slip.it.v || ans.it.v > 60 || slip.it.v > 60) bad('`' + o.order + '` must work out in whole foods (60 at most), and give another number when the boxes are ignored'); return { order: o.order, story: o.story, f: f, ans: ans.it.v, path: ans.path, trap: slip.it.v, slip: slip.path }; },
      data: function (r) { return { f: load(r.f), broke: 0 }; }, say: 'Push two foods together. The inside box goes first!', action: 'Serve it!',
      ask: function (r) { return (r.story || 'Cook this order:') + '\n' + r.order.replace(/ /g, '\u00a0'); }, win: function (r) { return 'Perfect! ' + r.order + ' = ' + r.ans + '.'; }, why: 'The box inside always cooks first.',
      steps: function (r, slip) { return (slip ? r.slip : r.path).map(function (i) { return { tap: 'op' + i }; }); },
      lesson: function (r) { var f = load(r.f); return r.path.map(function (i, k) { var t = f.n[i].v + ' ' + f.o[i] + ' ' + f.n[i + 1].v, q = step(f, i), had = f.g.length; f = q; t += ' = ' + q.n[i].v + '.'; return k === 0 ? 'P goes first, the deepest box: ' + t : { at: k, say: (had ? 'P again, the next box: ' : /[×÷]/.test(r.path.length && t) ? 'No box is left. M and D: ' : 'No box is left. A and S: ') + t }; }); },
      how: function (r) { var f = r.f, i = r.path[0], q = step(load(f), i); return ['P goes first, that is the box. Push ' + f.n[i] + ' and ' + f.n[i + 1] + ' together.', { at: 1, say: q.n.length > 2 ? 'Now the next box. Then the rest.' : 'The box is done. Now push the last two together.' }]; },
      check: function (r, d) { return d.f.n.length === 1 && d.f.n[0].v === r.ans; }, trap: function (r, d) { return d.f.n.length === 1 && d.f.n[0].v === r.trap; }, ready: function (r, d) { return d.f.n.length === 1; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, past = [], last = -1, grab = -1, dx = 0, gx = 0, L = null, ops = [], crack = 0, mood = 'happy', shown = false;
        // where everything sits: food piles as wide as they need, signs between, a little wall for each side of a box
        var lay = function (f) {
          var many = f.n.length, slim = many > 4, OW = many > 3 ? 8.8 : 10.4, BR = many > 4 ? 2.6 : 3, room = many > 1 ? 22 : 25, u = many > 1 ? 5.4 : 6, k, i, x, W, hi, cell, out = { x: [], ox: [], b: [], ow: OW, slim: slim };
          for (k = 0; k < 40; k++) { cell = f.n.map(function (it) { return Math.max(String(it.v).length > 1 ? 10 : 7.8, size(it.g, slim).w * u + 0.8); }); W = cell.reduce(function (a, b) { return a + b; }, 0) + f.o.length * OW + f.g.length * BR * 2; hi = Math.max.apply(null, f.n.map(function (it) { return size(it.g, slim).h * u; })); if (W <= 95.500 && hi <= room) break; u *= 0.96; }
          out.u = u; out.hi = Math.max(hi, 9); out.w = cell; x = 50 - W / 2;
          var at = f.g.map(function (b, j) { return [b, j]; }), near0 = function (q) { return q[0][1] - q[0][0]; };
          for (i = 0; i < many; i++) {
            at.filter(function (q) { return q[0][0] === i; }).sort(function (a, b) { return near0(b) - near0(a); }).forEach(function (q) { out.b[q[1]] = [x, 0]; x += BR; }); out.x[i] = x + cell[i] / 2; x += cell[i];
            at.filter(function (q) { return q[0][1] === i; }).sort(function (a, b) { return near0(a) - near0(b); }).forEach(function (q) { x += BR; out.b[q[1]][1] = x; }); if (i < f.o.length) { out.ox[i] = x + OW / 2; x += OW; }
          }
          return out;
        };
        // a sign you can press: the picture is as wide as there is room for, the place to touch is always big
        var signKey = function (t, hot) { var p = (10.6 - L.ow + 1) / 2; return '<div style="width:100%;height:100%;box-sizing:border-box;padding:0 ' + fx2(p) + 'cqw">' + K.tile(t, hot, 6.4) + '</div>'; }, fx2 = function (v) { return Math.round(v * 100) / 100; };
        var go = function (i) { return function () { if (i >= d.f.o.length) return; var hit = walls(d.f, i), q = step(d.f, i), a = d.f.n[i], b = d.f.n[i + 1], o = d.f.o[i]; if (!q) { sound('no'); fx.shake(st, 0.7); X.say(o === '−' ? 'Bzzt! ' + a.v + ' is too few to take ' + b.v + ' away.' : 'Bzzt! ' + a.v + ' will not split into ' + b.v + ' equal plates.'); return; } past.push(d.f); d.f = q; d.moved = true; last = i; mood = hit ? 'wow' : 'chew'; shown = false; var px = lay(q).x[i]; if (hit) { d.broke += 1; sound('chop'); fx.shake(st, 1); fx.boom(st, 'smoke', px, 74, { n: 12 }); X.say('Crunch! You broke a box open.'); } else { sound(q.g.length < past[past.length - 1].g.length ? 'ding' : 'pop'); fx.boom(st, 'spark', px, 70, { n: 12, colors: ['#ffe27a', '#ffffff'] }); fx.note(st, px, 60, a.v + ' ' + o + ' ' + b.v + ' = ' + q.n[i].v, '#ffe27a'); } }; };
        for (var i = 0; i < 4; i++) ops.push(X.key('op' + i, r.f.o[i] || '+', 50, 10, true, 'Do this step', go(i), 6.4, 86, 10.4));
        X.key('undo', '↩ Undo', 50, 34, false, 'Take the last step back', function () { if (!past.length) { sound('no'); return; } d.f = past.pop(); last = -1; mood = 'happy'; shown = false; d.moved = past.length > 0; sound('tick'); }, 4.8, 112);
        var tag = function (x, y, t, c) { return D.rect(x - 7, y - 3.2, 14, 5.8, P.dark(c, 0.25), 2.9) + K.txt(x, y + 1.1, t, 4.2, '#ffffff'); };
        var near = function (x) { var b = 0, k; for (k = 0; k < L.x.length; k++) if (Math.abs(L.x[k] - x) < Math.abs(L.x[b] - x)) b = k; return b; };
        var el = K.touch(st, { x: 2, y: 50, w: 96, h: 44, z: 8, on: function () { return X.started() && !X.won() && d.f.o.length > 0; }, start: function (p) { grab = near(p[0]); gx = p[0]; dx = 0; }, value: function () { return 0; },
          want: function (px) { if (grab < 0 || !L) return 0; dx = px - gx; var j = dx > 0 ? grab + 1 : grab - 1, k = dx > 0 ? grab : grab - 1; if (L.x[j] == null) { dx = Math.max(-3, Math.min(3, dx)); X.draw(); return 0; } if (Math.abs(dx) > Math.abs(L.x[j] - L.x[grab]) * 0.55) { grab = -1; dx = 0; var sp = st.sprites['op' + k]; if (sp) sp.el.click(); return 0; } X.draw(); return 0; }, set: function () {} });
        if (el) el.addEventListener('pointerup', function () { if (grab >= 0) { grab = -1; dx = 0; X.draw(); } });
        return {
          draw: function () {
            var f = d.f, s = '', done = X.won(), i, k; L = lay(f); s += plate(1.5, 49.500, 97, 47); if (X.rules && (!X.solo || X.help)) s += strip(!done && (X.teach >= 1 || X.help) ? turnOf(f) : -1, 98.600, true);
            f.g.map(function (b, j) { return [b, j, b[1] - b[0]]; }).sort(function (a, b) { return b[2] - a[2]; }).forEach(function (q) { var b = q[0], e = L.b[q[1]], c = BOX[b[2]], k2 = f.g.filter(function (z) { return z !== b && z[0] >= b[0] && z[1] <= b[1]; }).length, up = 3 * k2, t = 74.5 - L.hi - up * 0.8, bt = 93 + up * 0.32, now = X.teach >= 1 && !X.won() && f.o.length && next(f) >= b[0] && next(f) < b[1] && k2 === 0;
              s += D.rect(e[0], t, e[1] - e[0], bt - t, P.light(c, 0.78), 2.4, 'stroke="' + c + '" stroke-width="' + (now ? 1.5 : 0.9) + '"' + (now ? ' class="k-glow"' : '')) + D.rect(e[0], t, e[1] - e[0], bt - t, 'none', 2.4, 'stroke="' + c + '" stroke-width=".9"') + D.rect((e[0] + e[1]) / 2 - 4, t - 1.8, 8, 2.2, c, 1.1) + K.txt(e[0] + 1.700, 88.6, b[2], 7.4, P.dark(c, 0.3)) + K.txt(e[1] - 1.700, 88.6, SHUT[b[2]], 7.4, P.dark(c, 0.3)) + (now ? tag((e[0] + e[1]) / 2, t - 2.2, 'first', c) : ''); });
            f.n.forEach(function (it, j) { var x = L.x[j] + (j === grab ? dx : 0), w = String(it.v).length > 1 ? 9.8 : 7.6; s += '<g ' + (j === last && !fx.calm ? 'class="k-pop"' : '') + '>' + pile(it.g, x, 79, L.u, '', L.slim) + D.rect(x - w / 2, 81, w, 9.8, '#4a2f8f', 2) + D.rect(x - w / 2, 81, w, 8.8, '#6a4bc4', 2) + K.txt(x, 87.800, it.v, 6.2, '#ffffff') + '</g>'; });
            V.set(s); for (k = 0; k < 4; k++) { if (!X.started() || k >= f.o.length) ops[k].hide(); else { ops[k].set({ html: signKey(f.o[k], !X.teach || next(f) === k || X.won()), w: 10.6, h: 10.4 }); ops[k].moveTo(L.ox[k], 86, { jump: true }); ops[k].show(); } }
          },
          mood: function () { return mood; },
          point: function () { if (!X.started() || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved)) || !d.f.o.length) return null; return d.broke && past.length && walls(past[past.length - 1], last) ? [60, 118] : [L.ox[next(d.f)] + 2, 94]; },
          miss: function () { mood = 'wow'; X.say(d.f.n.length > 1 ? 'Not cooked yet! Keep pushing.' : d.broke ? 'What a mess! Undo, and keep the boxes whole.' : 'Hmm, not this order. Undo and look again.'); fx.boom(st, 'splash', 50, 66, { n: 40, colors: FOOD, size: 1.4 }); },
          win: function () { mood = 'happy'; X.say('Order up! That is ' + r.ans + '.'); fx.boom(st, 'spark', 50, 66, { n: 34, colors: FOOD }); }
        };
      }
    },
    write: {
      read: function (o, bad) { var f = flat(o.order), t = flat(o.trap || ''), a = f.n.length === 3 && solve(load(f)), b = t.n.length === 3 && solve(load(t)); if (!a || !b || f.g.length > 1 || a.it.c === b.it.c) bad('needs `words`, an `order` and a different `trap`, each with 3 numbers and at most one box'); if (!o.words) bad('needs `words`'); return { words: o.words, order: o.order, f: f, trapF: t, key: a.it.c, trapKey: b.it.c, ans: a.it, tiles: K.mix(f.n.map(String).concat(f.o, o.extra ? [o.extra] : []), o.order) }; },
      data: function () { return { put: [-1, -1, -1, -1, -1], box: -1 }; }, say: 'Lay the tiles on the card. Then drag the box around two numbers.', action: 'Cook it!',
      ask: function (r) { return 'Order: ' + r.words + '.'; }, win: function (r) { return 'Bolt read it just right: ' + r.order + ' = ' + r.ans.v + '.'; }, why: function (r) { return r.f.g.length ? 'Bolt needs a box around the part to do first.' : 'This one needs no box. × already goes first.'; },
      lesson: function (r) { var f = r.f, b = f.g[0]; if (!b) return ['× always goes before + and −.', f.n[0] + ' ' + f.o[0] + ' ' + f.n[1] + ' comes first on its own.', 'Then ' + f.o[1] + ' ' + f.n[2] + '. No box is needed!']; return ['This part goes first: ' + f.n[b[0]] + ' ' + f.o[b[0]] + ' ' + f.n[b[1]] + '.', b[0] ? 'Then ' + f.n[0] + ' ' + f.o[0] + ' all of that.' : 'Then all of that ' + f.o[1] + ' ' + f.n[2] + '.', { at: 5, say: 'So we put a box around the first part.' }]; },
      how: function (r) { return ['Put each number and sign in its spot.', { at: 5, say: r.f.g.length ? 'This part goes first, so it gets the box.' : 'Now Bolt can read it.' }]; },
      now: function (r, d) { if (d.put.indexOf(-1) >= 0) return null; var t = d.put.map(function (i) { return r.tiles[i]; }), f = { n: [+t[0], +t[2], +t[4]], o: [t[1], t[3]], g: d.box >= 0 ? [[d.box, d.box + 1, '(']] : [] }; return f; },
      key: function (r, d) { var f = KIND.write.now(r, d), q = f && solve(load(f)); return q ? q.it.c : ''; },
      steps: function (r, slip) { var f = slip ? r.trapF : r.f, used = [], row = [String(f.n[0]), f.o[0], String(f.n[1]), f.o[1], String(f.n[2])], out = row.map(function (t, j) { for (var k = 0; k < r.tiles.length; k++) if (r.tiles[k] === t && used.indexOf(k) < 0) break; used.push(k); return { drag: 't' + k, to: 'card', at: [(14 + j * 18 - 3) / 94, 0.5] }; }); if (f.g.length) out.push({ drag: 'box', to: 'card', at: [((f.g[0][0] ? 68 : 32) - 3) / 94, 0.5] }); return out; },
      check: function (r, d) { return KIND.write.key(r, d) === r.key; }, trap: function (r, d) { return KIND.write.key(r, d) === r.trapKey; }, ready: function (r, d) { return d.put.indexOf(-1) < 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, me = KIND.write, tiles = [], cooked = null, mood = 'happy', SLOT = [14, 32, 50, 68, 86], TY = 107, isNum = function (t) { return /\d/.test(t); };
        var hop = function () { d.moved = true; cooked = null; mood = 'happy'; X.wave += 1; X.say(X.askFor()); X.draw(); }, okay = function () { return X.started() && !X.won(); };
        var lift = function (k) { var j = d.put.indexOf(k); if (j >= 0) d.put[j] = -1; return j; };
        var lay = function (k, x) { var from = lift(k), num = isNum(r.tiles[k]), j, best = -1; for (j = num ? 0 : 1; j < 5; j += 2) if (x == null ? d.put[j] < 0 && best < 0 : best < 0 || Math.abs(SLOT[j] - x) < Math.abs(SLOT[best] - x)) best = j; if (best < 0) { sound('no'); if (from >= 0) d.put[from] = k; return; } var was = d.put[best]; d.put[best] = k; if (was >= 0 && from >= 0) d.put[from] = was; sound('pop'); };
        var land = function (sp, onCard) { if (!okay()) { X.draw(); return; } if (sp.id === 'box') { if (onCard) { d.box = sp.y > 60 && sp.y < 97 ? (sp.x < 50 ? 0 : 1) : d.box === 0 ? 1 : 0; sound('ding'); } else { d.box = -1; sound('tick'); } } else { var k = +sp.id.slice(1); if (onCard) lay(k, sp.y > 60 && sp.y < 97 ? sp.x : null); else { lift(k); sound('tick'); } } hop(); };
        st.zone({ id: 'floor', x: 0, y: 25, w: 100, h: 99, look: 'ghost', layout: 'free', label: 'The counter', showLabel: false, z: 1, onDrop: function (sp) { dropped(sp); land(sp, false); } });
        st.zone({ id: 'card', x: 3, y: 72, w: 94, h: 22, look: 'ghost', layout: 'free', label: 'The order card', showLabel: false, z: 2, onDrop: function (sp) { dropped(sp); land(sp, true); } });
        var tap = function (fn) { return function (sp) { st._pick(null); if (!okay() || !fresh(sp)) return; fn(sp); hop(); }; };
        r.tiles.forEach(function (t, k) { tiles.push(X.g(st.sprite({ id: 't' + k, html: K.tile(t, !isNum(t), 6.4), w: 11.4, h: 11, x: 7.4 + k * 12.2, y: TY, z: 12, drag: true, kind: 'tile', label: t, tap: tap(function () { if (d.put.indexOf(k) >= 0) { lift(k); sound('tick'); } else lay(k, null); }) }))); });
        var box = X.g(st.sprite({ id: 'box', html: '', w: 22, h: 12, x: 86, y: TY, z: 9, drag: true, kind: 'box', label: 'A box for the part that goes first', tap: tap(function () { d.box = d.box === 1 ? -1 : d.box + 1; sound(d.box < 0 ? 'tick' : 'ding'); }) }));
        return {
          draw: function () {
            var s = plate(1.5, 49.500, 97, 48), j, c, done = X.won(), f = me.now(r, d), wish = r.ans.g, u;
            // what the guest dreams of, while it still helps
            if ((X.teach >= 2 || X.help || done) && X.started()) { s += D.rect(31, 27, 40, 18.500, '#ffffff', 5, 'stroke="#d9c7ff" stroke-width=".7"') + D.circ(74, 41, 1.6, '#ffffff') + D.circ(76.500, 43.500, 1, '#ffffff'); u = fit(wish, 36, 15, 2.2); s += pile(wish, 51, 36 + size(wish).h * u / 2, u); }
            if (cooked || done) { var it = cooked || r.ans; u = fit(it.g, 78, 19.500, 3); s += pile(it.g, 44, 71, u, fx.calm ? '' : 'class="k-pop"') + D.rect(86, 58, 11, 10, '#4a2f8f', 2) + K.txt(91.500, 65.200, it.v, 6.4, '#ffe27a'); }
            else for (j = 0; j < 5; j += 2) if (d.put[j] >= 0) { c = food(+r.tiles[d.put[j]], j / 2).g; u = fit(c, 17, 17, 3.4); s += pile(c, SLOT[j], 71, u); }
            for (j = 0; j < 5; j++) if (d.put[j] < 0) s += D.rect(SLOT[j] - (j % 2 ? 5.2 : 6.4), 77.500, j % 2 ? 10.4 : 12.8, 11, 'rgba(106,75,196,.1)', j % 2 ? 5.2 : 2, 'stroke="#9d86dd" stroke-width=".7" stroke-dasharray="1.6 1.300"');
            if (d.put.every(function (v) { return v < 0; }) && X.started() && !done) s += K.txt(50, 63, 'numbers in the squares, signs in the circles', 3.7, '#8a5a78');
            V.set(s);
            tiles.forEach(function (sp, k) { j = d.put.indexOf(k); sp.moveTo(j >= 0 ? SLOT[j] : 7.4 + k * 12.2, j >= 0 ? 83 : TY); });
            var on = d.box >= 0, w = on ? 53 : 22, h = on ? 18.4 : 12, col = BOX['('];
            box.set({ html: '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:100%;overflow:visible">' + D.rect(0.6, 1.6, w - 1.2, h - 2.2, on ? 'rgba(255,122,89,.22)' : P.light(col, 0.7), 3, 'stroke="' + col + '" stroke-width="1.200"') + D.rect(w / 2 - 4, 0, 8, 2.4, col, 1.2) + K.txt(on ? 2.6 : 5, h / 2 + 3.4, '(', on ? 9 : 8, P.dark(col, 0.2)) + K.txt(on ? w - 2.6 : w - 5, h / 2 + 3.4, ')', on ? 9 : 8, P.dark(col, 0.2)) + (on ? '' : K.txt(w / 2, h / 2 + 1.700, 'box', 4, P.dark(col, 0.3))) + '</svg>', w: w, h: h });
            box.moveTo(on ? (d.box ? 68 : 32) : 86, on ? 83 : TY); box.el.style.zIndex = on ? 5 : 9;
          },
          mood: function () { return mood; },
          point: function () { if (!X.started() || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var row = [String(r.f.n[0]), r.f.o[0], String(r.f.n[1]), r.f.o[1], String(r.f.n[2])], j, k; for (j = 0; j < 5; j++) if (d.put[j] < 0) { for (k = 0; k < r.tiles.length; k++) if (r.tiles[k] === row[j] && d.put.indexOf(k) < 0) return [9 + k * 12.2, TY + 8]; } return r.f.g.length && d.box < 0 ? [88, TY + 8] : null; },
          miss: function () { var f = me.now(r, d), q = f && solve(load(f)); cooked = q ? q.it : null; mood = 'wow'; X.say(!f ? 'The card is not full yet!' : !q ? 'Bzzt! Bolt cannot cook that.' : 'Bolt made ' + q.it.v + '. The guest wanted this!'); if (!q) fx.boom(st, 'smoke', 16, 36, { n: 20 }); else fx.shake(st, 0.8); X.later(5200, function () { cooked = null; mood = 'happy'; X.say(X.askFor()); }); },
          win: function () { mood = 'happy'; X.say('Yum! Exactly what they wanted.'); fx.boom(st, 'spark', 50, 62, { n: 34, colors: FOOD }); }
        };
      }
    },
    size: {
      read: function (o, bad) { var t = o.trap || [], v = [o.boxes || 1, o.cut || 1, o.crumbs || 0], ok = function (a) { return a.length === 3 && a[0] >= 1 && a[0] <= 5 && a[1] >= 1 && a[1] <= 6 && a[2] >= 0 && a[2] <= 9; }; if (!o.order || !o.box || !ok(v) || !ok(t) || v.join() === t.join()) bad('needs `order`, `box`, how many `boxes` (1 to 5), `cut` (1 to 6), `crumbs` (0 to 9), and a different `trap` [boxes, cut, crumbs]'); return { order: o.order, box: o.box, want: v, trap: t }; },
      data: function () { return { b: 0, k: 1, c: 0 }; }, say: 'Keep the box shut! Drag boxes, crumbs or the cutter to the tray.', action: 'Serve it!',
      ask: function (r) { return 'Box shut! The guest wants\n' + r.order.replace(/ /g, '\u00a0'); },
      win: function (r) { var v = r.want, n = ['', '', 'half', 'one third', 'one fourth', 'one fifth', 'one sixth']; return v[1] > 1 ? 'Yes! That is ' + n[v[1]] + ' as much as the box.' : v[2] && v[0] === 1 ? 'Yes! That is the box and just ' + v[2] + ' more.' : v[2] ? 'Yes! ' + v[0] + ' boxes and ' + v[2] + ' more.' : 'Yes! That is ' + v[0] + ' times as much as the box.'; },
      why: function (r) { var v = r.want; return v[1] > 1 ? '÷ ' + v[1] + ' cuts the box into ' + v[1] + ' equal parts. Keep one.' : v[2] && v[0] === 1 ? '+ ' + v[2] + ' is just ' + v[2] + ' little crumbs more.' : v[2] ? '× makes more boxes. + adds crumbs.' : '× ' + v[0] + ' means ' + v[0] + ' whole boxes, not ' + v[0] + ' crumbs.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.want, out = [], i; for (i = 0; i < v[0]; i++) out.push({ drag: 'srcBox', to: 'tray' }); for (i = 1; i < v[1]; i++) out.push({ drag: 'srcCut', to: 'tray' }); for (i = 0; i < v[2]; i++) out.push({ drag: 'srcCrumb', to: 'tray' }); return out; },
      lesson: function (r) { var v = r.want, out = ['One box is ' + r.box + '. We keep it shut.']; out.push(v[0] > 1 ? '× ' + v[0] + ' means ' + v[0] + ' whole boxes.' : 'We start with one whole box.'); if (v[1] > 1) out.push('÷ ' + v[1] + ' cuts it into ' + v[1] + ' equal parts. We keep one.'); if (v[2]) out.push({ at: v[0], say: '+ ' + v[2] + ' is only ' + v[2] + ' little crumbs more.' }); return out; },
      how: function (r) { var v = r.want; return [v[0] > 1 ? '× ' + v[0] + ' means ' + v[0] + ' boxes. Drag them to the tray.' : 'Drag one shut box to the tray.'].concat(v[1] > 1 ? [{ at: 1, say: '÷ ' + v[1] + ' means ' + v[1] + ' equal parts. Drop the cutter on it.' }] : [], v[2] ? [{ at: v[0], say: '+ ' + v[2] + ' means ' + v[2] + ' crumbs.' }] : []); },
      check: function (r, d) { return [d.b, d.k, d.c].join() === r.want.join(); }, trap: function (r, d) { return [d.b, d.k, d.c].join() === r.trap.join(); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, look = false, last = '', mood = 'happy', BW = 27, BH = 7.6, base = 94, src = {}, TY = 107;
        var closed = function (x, y, w, h, text, dim) { var g = P.grad(['#ffa587', '#ff7a59', '#e65a3c']); return g.def + D.rect(x, y + 0.6, w, h, '#a83a22', 1.6) + D.rect(x, y, w, h, g.url, 1.6, dim ? 'opacity=".35"' : '') + D.rect(x, y, w, h * 0.24, '#ffd0c0', 1.4, 'opacity=".75"') + (text ? K.txt(x + w / 2, y + h * 0.72, text, Math.min(4, w * 1.35 / text.length), '#ffffff') : ''); };
        var cookie = function (x, y, s) { return D.circ(x, y, s, '#c98242') + D.circ(x, y - s * 0.1, s * 0.86, '#eab06a') + D.circ(x - s * 0.3, y - s * 0.3, s * 0.2, '#7a4522') + D.circ(x + s * 0.35, y + 0.1, s * 0.18, '#7a4522') + D.circ(x - s * 0.1, y + s * 0.4, s * 0.17, '#7a4522'); };
        // a tower on the tray: b boxes, each cut in k equal parts with one part kept, and c crumbs beside it
        var tower = function (x, b, k, c, cls) { var s = '', i, j, y; for (i = 0; i < b; i++) { y = base - (i + 1) * BH; if (k === 1) s += '<g ' + (cls && i === b - 1 ? 'class="k-fall"' : '') + '>' + closed(x, y, BW, BH - 0.9, r.box) + '</g>'; else for (j = 0; j < k; j++) s += j === 0 ? closed(x, y, BW / k - 0.5, BH - 0.9, '') : D.rect(x + j * BW / k, y, BW / k - 0.5, BH - 0.9, 'rgba(255,122,89,.10)', 1, 'stroke="#ff7a59" stroke-width=".5" stroke-dasharray="1.2 1"'); } for (i = 0; i < c; i++) s += '<g ' + (cls && i === c - 1 ? 'class="k-pop"' : '') + '>' + cookie(x + BW + 2.6 + (i % 3) * 3.6, base - 1.9 - Math.floor(i / 3) * 3.6, 1.6) + '</g>'; return s; };
        var add = function (what) { if (!X.started() || X.won()) return; look = false; X.wave += 1; X.say(X.askFor()); mood = 'happy'; if (what === 'srcBox') { if (d.b >= 5) { sound('no'); return; } d.b += 1; sound('chop'); fx.boom(st, 'dust', 67, base - d.b * BH + 5, { n: 8 }); } else if (what === 'srcCrumb') { if (d.c >= 9) { sound('no'); return; } d.c += 1; sound('pop'); } else { if (!d.b) { sound('no'); X.say('Put a box on the tray first!'); return; } if (d.k >= 6) { sound('no'); return; } d.k += 1; sound('chop'); fx.shake(st, 0.5); fx.note(st, 66, base - d.b * BH - 5, d.k + ' equal parts', '#ffe27a'); } d.moved = true; last = what; };
        var tray = st.zone({ id: 'tray', x: 37, y: 47, w: 61, h: 51, look: 'ghost', layout: 'free', label: 'Your tray', showLabel: false, z: 2, onDrop: function (sp) { dropped(sp); add(sp.id); if (sp.zoneRef) sp.zoneRef._remove(sp); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.draw(); } });
        var art = { srcBox: '<svg viewBox="0 0 30 12" style="width:100%;height:100%;overflow:visible">' + closed(1, 1, 28, 9.4, r.box) + '</svg>', srcCrumb: '<svg viewBox="0 0 14 12" style="width:100%;height:100%;overflow:visible">' + cookie(7, 6, 4.4) + '</svg>', srcCut: '<svg viewBox="0 0 16 12" style="width:100%;height:100%;overflow:visible">' + D.rect(1, 1.4, 14, 3, '#6a4bc4', 1.5) + D.poly([[2, 4.4], [14, 4.4], [13, 10.6], [3, 10.6]], '#e8f3fb', 'stroke="#8fb3cc" stroke-width=".5"') + D.line(4, 6.4, 7, 6.4, '#ffffff', 0.7) + '</svg>' };
        [['srcBox', 17, 30, 'One more whole box'], ['srcCrumb', 45, 14, 'One little crumb'], ['srcCut', 64, 16, 'Cut into one more equal part']].forEach(function (q) { src[q[0]] = X.g(st.sprite({ id: q[0], html: art[q[0]], w: q[2], h: 12, x: q[1], y: TY - 1, z: 12, drag: true, kind: 'part', label: q[3], tap: function (sp) { st._pick(null); if (!X.started() || X.won() || !fresh(sp)) return; add(q[0]); X.draw(); } })); });
        X.key('clear', '↩', 88, 17, false, 'Clear the tray', function () { if (!d.b && !d.c) { sound('no'); return; } d.b = 0; d.c = 0; d.k = 1; d.moved = false; look = false; last = ''; sound('tick'); }, 6, TY - 1, 12);
        return {
          draw: function () {
            var s = plate(1.5, 48, 33, 49.500) + plate(37, 48, 61.500, 49.500), done = X.won(), v = r.want;
            s += K.txt(18, 53, look || done ? 'the order' : 'one box', 3.8, '#8a4a5a') + K.txt(67.5, 53, 'your tray', 3.8, '#8a4a5a') + D.rect(3, base, 30, 1.2, '#c98a52', 0.6) + D.rect(39, base, 57.500, 1.2, '#c98a52', 0.6);
            if (look || done) s += '<g ' + (fx.calm ? '' : 'class="k-pop"') + '><g transform="translate(' + (v[2] ? 0 : 0) + ' 0) scale(1)">' + (v[2] ? '<g transform="translate(3.500 ' + base + ') scale(.72) translate(0 ' + (-base) + ')">' + tower(0, v[0], v[1], v[2]) + '</g>' : tower(4.5, v[0], v[1], 0)) + '</g></g>'; else s += tower(4.5, 1, 1, 0) + K.txt(18, base - 11, '🔒', 6);
            s += d.b || d.c ? tower(50, d.b, d.k, d.c, last && !fx.calm) : D.rect(50, base - BH, BW, BH - 0.9, 'none', 1.6, 'stroke="#ffb08a" stroke-width=".8" stroke-dasharray="1.8 1.4"') + K.txt(63.500, base - 13, 'drop here', 3.8, '#b08a90');
            if (d.k > 1 && d.b) s += K.txt(63.500, base - d.b * BH - 2.4, '1 of ' + d.k + ' equal parts', 3.6, '#8a4a5a');
            s += D.text(17, 115, 'whole box', 3.500, '#6a2c1a', 'middle', '#ffdcb8') + D.text(45, 115, 'crumb = 1', 3.500, '#6a2c1a', 'middle', '#ffdcb8') + D.text(64, 115, 'cutter', 3.500, '#6a2c1a', 'middle', '#ffdcb8') + D.text(88, 115, 'clear', 3.500, '#6a2c1a', 'middle', '#ffdcb8');
            V.set(s); last = '';
          },
          mood: function () { return mood; },
          point: function () { if (!X.started() || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.b < r.want[0] ? [22, TY + 5] : d.k < r.want[1] ? [67, TY + 5] : d.c < r.want[2] ? [48, TY + 5] : d.b > r.want[0] || d.c > r.want[2] || d.k > r.want[1] ? [91, TY + 6] : null; },
          miss: function () { look = true; mood = 'wow'; var v = r.want; X.say(v[1] > 1 && d.k === 1 ? 'Look for the ÷ in the order. It makes the food smaller.' : d.b < v[0] ? (d.c > v[2] ? 'Only crumbs more? The guest is still hungry!' : 'Not tall enough! Look at the order.') : d.b > v[0] ? 'Whoa, way too much food!' : 'So close! Look at the order again.'); if (d.b > v[0]) fx.shake(st, 1.4); X.later(5200, function () { look = false; mood = 'happy'; X.say(X.askFor()); }); },
          win: function () { mood = 'happy'; X.say('Same as the order, and nobody solved it!'); fx.boom(st, 'spark', 67, 70, { n: 34, colors: FOOD }); }
        };
      }
    }
  };

  S.shell.add('robotchef', function (spec) {
    var rules = spec.rules !== false && (spec.rounds || []).some(function (o) { return o && o.kind === 'cook'; });
    var of = function (G) { return KIND[G.r.kind]; }, val = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('robotchef', spec, {
      picks: ['🍓', '🍋', '🫐', '🍒', '🍪', '🥨'], pickKey: 'snacks', pickLabel: 'Bolt\'s favorite snack', lines: ['Pick a snack for Bolt!', rules ? 'Bolt\'s kitchen rules: PEMDAS!' : 'Wake Bolt up! Tap him 3 times.'], intro: rules ? 'Pick a snack for Bolt. Read his rules.' : 'Pick a snack for Bolt. Wake him up!', playTaps: rules ? CAPS.length : 3,
      host: '🤖', hostLabel: 'Bolt, the robot chef', emoji: '🍽️', done: 'Every guest is full and happy!', last: 'Last order of the night. You can do it!', askSize: 4.5, cheerAt: [50, 30],
      read: function (o, name) { if (!KIND[o.kind]) fail('robotchef', name + ' needs a `kind`: ' + Object.keys(KIND).join(', ')); var r = KIND[o.kind].read(o, function (t) { fail('robotchef', name + ' ' + t); }); r.kind = o.kind; return r; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say; }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return val(of(G).why, G.r); },
      steps: function (G, slip) { return of(G).steps(G.r, slip); }, lesson: function (G) { return KIND[G.r.kind].lesson(G.r); }, how: function (G) { return KIND[G.r.kind].how(G.r); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { var k = KIND[r.kind]; return k.ready ? k.ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, B = K.view(X, 0, 24, 100, 24, 2, true), V = K.view(X, 0, 26, 100, 98, 3, true), taps = 0, was = '', me, W = null; X.rules = rules; me = KIND[X.r.kind].scene(X, V);
        if (rules) W = K.watch(X, CAPS); else X.play({ html: '<div style="width:100%;height:100%"></div>', w: 52, h: 58, x: 50, y: 68, label: 'Bolt, fast asleep', hand: [62, 78], onTap: function (n) { taps = n; sound(n === 3 ? 'toot' : 'pop'); fx.boom(st, 'spark', 50, 52, { n: 8 + n * 10, colors: ['#7dffcf', '#ffffff'] }); } });
        var JOKE = ['Beep! That tickles my bolts.', 'I ate a clock. It was time consuming!', 'My favorite food? Micro chips!'], HUNGRY = ['Is it ready yet? My tummy is singing!', 'I can smell it from the moon!', 'I brought my own spoon!'], jk = X.index;
        K.hot(X, 'bolt', 16, 38, 18, 16, 'Bolt the robot', function () { sound('toot'); fx.punch(st, 16, 38, 1.05); fx.boom(st, 'smoke', 16, 31, { n: 8, size: 0.7 }); X.say(JOKE[jk++ % 3]); }); K.hot(X, 'guest', 85, 38, 17, 16, 'A hungry guest', function () { sound('no'); fx.boom(st, 'bubble', 85, 34, { n: 6 }); X.say(HUNGRY[jk++ % 3]); });
        // the diner fills up: one more guest every round, and Bolt behind the counter
        var room = function () { var m = me.mood(), key = [m, X.won(), X.started(), X.memo.kind].join(), s = '', i, n = X.index + 1, yay = X.won(); if (key === was) return; was = key; if (X.started()) { for (i = n - 1; i >= 0; i--) s += P.monster(SEAT[i], 46.500, i ? 0.62 : 0.86, GUESTS[i][0], i ? 'chew' : yay ? 'happy' : m === 'wow' ? 'wow' : 'happy', GUESTS[i][1]); s += '<g ' + (m === 'chew' ? 'class="k-shake"' : '') + '><g transform="translate(5.500 27.500) scale(.2)">' + bolt(yay ? 'yay' : m === 'wow' ? 'oh' : 'idle') + '</g></g>' + D.pic(X.pick(), 27, 43, 6); } B.set(s); };
        return {
          draw: function () { room(); if (W && W.on()) { if (X.started()) { me.draw(); ['op0', 'op1', 'op2', 'op3', 'undo'].forEach(function (k) { if (st.sprites[k]) st.sprites[k].hide(); }); } V.set(page(W.at())); W.show(); return; } if (W) { W.show(); if (X.started() && st.sprites.undo) st.sprites.undo.show(); } if (X.started()) me.draw(); else if (W) V.set(plate(12, 88, 76, 8) + '<g transform="translate(26 42) scale(.48)">' + bolt('idle') + '</g>'); else V.set(plate(12, 88, 76, 8) + P.glow(50, 62, 20 + taps * 8, '#7dffcf', 0.25 + taps * 0.18) + '<g transform="translate(26 42) scale(.48)">' + bolt(taps > 1 ? 'yay' : taps ? 'oh' : 'idle') + (taps ? '' : '<rect x="24" y="44" width="52" height="34" rx="13" fill="#12304a"/><path d="M31 58q7 6 14 0M55 58q7 6 14 0" fill="none" stroke="#7dffcf" stroke-width="3.400" stroke-linecap="round"/>') + '</g>' + (taps ? '' : K.txt(77, 48, 'z', 5, '#ffffff') + K.txt(82, 41, 'Z', 7, '#ffffff')) + (X.step() > 0 ? D.pic(X.pick(), 78, 82, 11, 'class="k-bob"') : '')); },
          point: function () { return me.point(); }, miss: function () { me.miss(); },
          win: function () { me.win(); fx.punch(st, 50, 62, 1.05); fx.fly(st, X.pick(), [50, 64], [84, 38], { size: 9, high: 16, ms: 700, spin: 360 }); if (X.index === X.total - 1) fx.finale(X, FOOD.concat(['#ffffff'])); }
        };
      }
    });
  });
})();
