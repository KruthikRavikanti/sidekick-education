/* Sidekick game shell: underpants. Underpants First: Mayor Bruno is a bear who is always late, so he dresses in a hurry. It sits on core.js, look.js, pieces.js.
   The sum hangs on a clothesline. What comes first in the sum comes first on the bear.
     dress: '20 - (1 + 4) x 3'           pull the laundry bags off the line, one sign at a time, down to the bear behind the screen. Whatever is inside goes on, on top of
                                         what he has on already. The two numbers beside the sign become one. After the last bag the child turns the size of it (0 to 99).
                                         2 to 4 signs, with ( ) or also [ ] and { }. The trap makes itself: brackets first, and then simply from left to right
     band: '2 + 3 x 4 - 1', size: 19     the coat must come out in size 19. Stretch a red elastic from one number to another: it is a pair of brackets. 4 or 5 numbers.
                                         [ ] may be there already: then the elastic goes inside it. Every place that gives the size is right.
                                         The trap: brackets around something that comes first anyway, so nothing changes
   Signs: + - x / (or the real ones). Round keys: one of the above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), gifts (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2a4a', RED = '#e23d4f', f2 = function (v) { return Math.round(v * 100) / 100; };

  // ---------------------------------------------------------------- the sum. nums, ops (op i stands between number i and i + 1), groups { a, b, ch }: from number a to number b
  var parse = function (t) {
    var s = String(t).replace(/[×*]/g, 'x').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, ''), o = { n: [], ops: [], g: [] }, open = [], i = 0, m; while (i < s.length) { m = /^\d+/.exec(s.slice(i)); if (m) { o.n.push(+m[0]); i += m[0].length; continue; } if ('+-x/'.indexOf(s[i]) >= 0) o.ops.push(s[i]); else if ('([{'.indexOf(s[i]) >= 0) open.push({ a: o.n.length, ch: s[i] }); else if (')]}'.indexOf(s[i]) >= 0 && open.length) { var q = open.pop(); q.b = o.n.length - 1; o.g.push(q); } else return null; i += 1; }
    return o.ops.length === o.n.length - 1 && !open.length ? o : null;
  };
  var SIGN = { '+': '+', '-': '−', x: '×', '/': '÷' }, CLOSE = { '(': ')', '[': ']', '{': '}' }, make = function (a, op, b) { var v = op === '+' ? a + b : op === '-' ? a - b : op === 'x' ? a * b : b ? a / b : NaN; return v < 0 ? -1 : v % 1 || isNaN(v) ? null : v; };
  var inside = function (e, i) { return e.g.filter(function (g) { return g.a <= i && i < g.b; }).length; };
  // the order of the signs. how: 'right', or 'slip': inside the brackets first, but no times before plus
  var order = function (e, how) { return e.ops.map(function (o, i) { return i; }).sort(function (p, q) { var d = inside(e, q) - inside(e, p), t = function (i) { return how === 'right' && 'x/'.indexOf(e.ops[i]) >= 0 ? 0 : 1; }; return d || t(p) - t(q) || p - q; }); };
  // play signs in this order: the line after that. seg: { a, b, v }; stop: a step that has no answer here
  var after = function (e, seq) { var seg = e.n.map(function (v, i) { return { a: i, b: i, v: v }; }), last = null, k, i, l, r, v; for (k = 0; k < seq.length; k++) { i = seq[k]; l = seg.filter(function (s) { return s.b === i; })[0]; r = seg.filter(function (s) { return s.a === i + 1; })[0]; v = make(l.v, e.ops[i], r.v); if (v == null || v < 0) return { seg: seg, stop: v == null ? 'rip' : 'low' }; last = l.v + ' ' + SIGN[e.ops[i]] + ' ' + r.v; seg.splice(seg.indexOf(l), 2, { a: l.a, b: r.b, v: v }); } return { seg: seg, last: last, v: seg.length === 1 ? seg[0].v : null }; };
  var words = function (e) { var s = ''; e.n.forEach(function (v, i) { e.g.filter(function (g) { return g.a === i; }).sort(function (p, q) { return q.b - p.b; }).forEach(function (g) { s += g.ch; }); s += v; e.g.filter(function (g) { return g.b === i; }).sort(function (p, q) { return q.a - p.a; }).forEach(function (g) { s += CLOSE[g.ch]; }); if (i < e.ops.length) s += ' ' + SIGN[e.ops[i]] + ' '; }); return s; };
  var band = function (e, a, b) { return { n: e.n, ops: e.ops, g: e.g.concat([{ a: a, b: b, ch: '(' }]) }; }, solve = function (e) { return after(e, order(e, 'right')); };

  // ---------------------------------------------------------------- Mayor Bruno. His feet are on (0, 0), he is 46 tall. worn: which clothes, in the order he put them on
  var FUR = '#a9683a', heart = function (x, y, s) { return D.path('M' + x + ' ' + (y + s) + 'q' + -1.3 * s + ' ' + -s + ' ' + -0.9 * s + ' ' + -1.6 * s + 'q.5 ' + -0.5 * s + ' ' + 0.9 * s + ' .3q.4 ' + -0.8 * s + ' ' + 0.9 * s + ' -.3q.4 ' + 0.6 * s + ' ' + -0.9 * s + ' ' + 1.6 * s + 'z', RED); };
  var CLOTHES = {
    under: function (on) { var w = on ? 14 : 11.5, t = on ? -20 : -16; return D.path('M' + -w + ' ' + t + 'h' + 2 * w + 'l-.8 7.500q-5 .5 -7 5h-6.400q-2 -4.500 -7 -5z', '#ffffff', 'stroke="#c9bfd6" stroke-width=".7"') + D.rect(-w, t - 0.500, 2 * w, 2, RED, 1) + heart(-6, t + 5, 1.500) + heart(0, t + 8, 1.500) + heart(6, t + 5, 1.500); },
    legs: function (on) { var w = on ? 14 : 11.8, t = on ? -28 : -17; return D.path('M' + -w + ' ' + t + 'h' + 2 * w + 'l-.6 ' + (-t - 1.500) + 'h-9.600l-1.600 -7 -1.600 7h-9.600z', '#3d5aa8', 'stroke="#26396f" stroke-width=".8"') + D.line(-w + 1.800, t + 3, -w + 2, -2, '#ffd23f', 1) + D.line(w - 1.800, t + 3, w - 2, -2, '#ffd23f', 1) + D.rect(-w, t - 0.500, 2 * w, 2.600, '#7a4a2a', 0.600) + D.rect(-2, t - 0.900, 4, 3.400, '#ffd23f', 0.600) + (on ? D.line(-7, t, -5, t - 5, '#7a4a2a', 1.500) + D.line(7, t, 5, t - 5, '#7a4a2a', 1.500) : ''); },
    coat: function () { return D.path('M-9 -29.500q9 -3 18 0l4.500 21.500q-13.500 3.500 -27 0z', RED, 'stroke="#99202f" stroke-width=".8"') + D.path('M-9.500 -29q-7 4 -7.500 13l4.500 .8q.6 -5 3.600 -7zM9.500 -29q7 4 7.500 13l-4.500 .8q-.6 -5 -3.600 -7z', RED, 'stroke="#99202f" stroke-width=".8"') + D.line(0, -30, 0, -7, '#99202f', 0.700) + D.path('M-6 -30.500l6 5 6 -5 -2 -1.500h-8z', '#ffffff') + [-22, -17, -12].map(function (y) { return D.circ(-2.300, y, 1, '#ffd23f') + D.circ(2.300, y, 1, '#ffd23f'); }).join('') + D.rect(-17.300, -17.500, 5, 2.200, '#ffd23f', 0.600) + D.rect(12.300, -17.500, 5, 2.200, '#ffd23f', 0.600); },
    chain: function () { return D.path('M-7 -30q7 13 14 0', 'none', 'stroke="#c98d10" stroke-width="2.200"') + D.path('M-7 -30q7 13 14 0', 'none', 'stroke="#ffd23f" stroke-width="1.400" stroke-dasharray="1.600 .6"') + D.circ(0, -22.300, 2.800, '#ffd23f', 'stroke="#c98d10" stroke-width=".6"') + K.txt(0, -21, 'M', 3.600, '#8a5a00') + D.rect(-7.500, -48.500, 15, 2, '#2b2440', 0.800) + D.path('M-5 -48l-.6 -9.500h11.200l-.6 9.500z', '#3b3258') + D.rect(-5.300, -51.200, 10.600, 2.200, RED); }
  }, KIT = ['under', 'legs', 'coat', 'chain'];
  var bruno = function (x, y, s, worn, mood, more) {
    var g = P.grad(['#c98a55', FUR, '#7f4a24'], 'ball'), t = g.def, wow = mood === 'wow', only = more === 'head', legs = ''; legs += D.rect(-9.500, -9, 7.500, 9, FUR, 3) + D.rect(2, -9, 7.500, 9, FUR, 3) + D.oval(-6.500, -0.600, 5, 1.800, '#8a5228') + D.oval(6.500, -0.600, 5, 1.800, '#8a5228');
    legs += wow ? D.path('M-9 -25q-9 -3 -8 -13M9 -25q9 -3 8 -13', 'none', 'stroke="' + FUR + '" stroke-width="5"') : D.path('M-9 -26q-6 4 -6 11.500M9 -26q6 4 6 11.500', 'none', 'stroke="' + FUR + '" stroke-width="5"'); legs += D.oval(0, -17.500, 11.500, 13, g.url) + D.oval(0, -16, 7, 9, '#dfb07c'); if (!only) t += legs;
    t += D.circ(-7.500, -44, 3.400, FUR) + D.circ(7.500, -44, 3.400, FUR) + D.circ(-7.500, -44, 1.800, '#dfb07c') + D.circ(7.500, -44, 1.800, '#dfb07c') + D.oval(0, -38, 10, 9, g.url);
    worn.forEach(function (w, i) { t += '<g class="k-pop">' + CLOTHES[w](w === 'under' ? worn.slice(0, i).indexOf('legs') >= 0 || worn.slice(0, i).indexOf('coat') >= 0 : worn.slice(0, i).indexOf('coat') >= 0) + '</g>'; });
    t += D.oval(0, -34.300, 5.600, 4, '#ecc79a') + D.oval(0, -36.600, 2, 1.400, '#3a2418') + D.circ(-4, -40, 1.300, '#ffffff') + D.circ(4, -40, 1.300, '#ffffff') + D.circ(-4, -39.900, wow ? 0.600 : 0.900, '#241a30') + D.circ(4, -39.900, wow ? 0.600 : 0.900, '#241a30') + D.path('M0 -34.800q-3.500 -.8 -6.500 1.600 3.600 1.300 6.500 -.4 2.900 1.700 6.500 .4 -3 -2.400 -6.500 -1.600z', '#5a2f18') + (wow ? D.oval(0, -31.300, 1.300, 1.500, '#7a2436') : D.path('M-2 -31.800q2 1.600 4 0', 'none', 'stroke="#7a2436" stroke-width=".7"')) + (mood === 'zz' ? D.rect(-6, -41.500, 12, 3, '#b9763f') + D.path('M-5.400 -39.500q1.400 1 2.800 0M2.600 -39.500q1.400 1 2.800 0', 'none', 'stroke="#241a30" stroke-width=".7"') : '');
    return '<g transform="translate(' + f2(x) + ' ' + f2(y) + ') scale(' + f2(s) + ')"><g ' + (only ? '' : more || '') + '>' + t + '</g></g>';
  };
  var say = function (x, y, t, tail, size) { size = size || 3.800; var w = t.length * size * 0.530 + 5; x = Math.max(w / 2 + 1.500, Math.min(98.500 - w / 2, x)); return D.poly([[Math.max(x - w / 2 + 2, Math.min(x + w / 2 - 5, tail[0] - 1.500)), y + 1], [Math.max(x - w / 2 + 5, Math.min(x + w / 2 - 2, tail[0] + 1.500)), y + 1], tail], '#ffffff') + D.rect(x - w / 2, y - size, w, size * 2, '#ffffff', 2.500, 'stroke="#d8c9e6" stroke-width=".4"') + K.txt(x, y + size * 0.360, t, size, INK); };
  var crowd = function (n, y, wow) { var who = ['🐭', '🐸', '🐰', '🦊', '🐭', '🐰', '🐸', '🦊', '🐰', '🐭'], xs = [8, 92, 19, 81, 3, 97, 13, 87, 25, 75], s = '', i; for (i = Math.min(10, n) - 1; i >= 0; i--) s += D.pic(who[i], xs[i], y - (i > 3 ? 6 : 0) - (i % 2), 9, 'class="' + (wow ? 'k-shake' : 'k-bob') + '" style="animation-delay:-' + i * 0.300 + 's"'); return s; };

  K.look('underpants', { world: 'none|none|0||chip|1', host: '🐻', fx: 'whoosh', face: function (m) { return '<circle cx="50" cy="50" r="47" fill="#ffd9a0"/>' + bruno(50, 170, 3.050, [], m === 'oh' ? 'wow' : 'happy', 'head') + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(['#ffe3c2', '#ffcfae']), s = g.def + D.rect(0, 0, 100, T, g.url), i, fl = P.grad(['#c98a5a', '#9a5f38']); for (i = 0; i < 13; i++) s += D.rect(i * 8, 0, 4, T, '#ffffff', 0, 'opacity=".22"');
    // a big window: the parade is waiting outside
    s += D.rect(3, t + 20, 94, 53, '#ffffff', 3, 'stroke="#c98a5a" stroke-width="1.600"') + D.rect(5, t + 22, 90, 49, '#aee3f7', 2) + P.cloud(20, t + 32, 0.700) + P.cloud(78, t + 29, 0.900) + [[8, 11, '#f59f7f'], [20, 15, '#ffd27a'], [70, 14, '#9fd6a8'], [83, 18, '#f7a6bd']].map(function (q) { return D.rect(q[0], t + 60 - q[1], 11, q[1] + 11, q[2]) + D.poly([[q[0] - 1, t + 60 - q[1]], [q[0] + 5.500, t + 54 - q[1]], [q[0] + 12, t + 60 - q[1]]], P.dark(q[2], 0.25)) + D.rect(q[0] + 3.500, t + 64 - q[1], 4, 4, '#fff6d8'); }).join('') + D.rect(5, t + 62, 90, 9, '#8ccf7a');
    s += P.bunting(6, t + 24, 88, 13, [RED, '#ffd23f', '#3bb6a8', '#7a6ff0']) + P.at(0, 0, 1, fl.def) + D.rect(0, t + 73, 100, T - t - 73, fl.url) + D.rect(0, t + 73, 100, 1.200, '#e8b98a'); for (i = 0; i < 5; i++) s += D.line(0, t + 80 + i * 8, 100, t + 80 + i * 8, '#83502e', 0.300, 'opacity=".5"'); return s + D.oval(50, t + 86, 40, 7, '#7a6ff0') + D.oval(50, t + 86, 36, 5.600, 'none', 'stroke="#ffd23f" stroke-width=".8"');
  } });

  // ---------------------------------------------------------------- the clothesline. where: the places of everything that still hangs on it
  var LY = 37, layout = function (e, seg, bagW) {
    var tight = e.n.length > 4 && bagW > 9, items = [], w = 0, add = function (kind, id, wide) { items.push({ kind: kind, id: id, x: w + wide / 2, w: wide }); w += wide + 0.400; }, live = e.g.filter(function (g) { var cut = seg.some(function (s) { return (s.a < g.a && s.b >= g.a) || (s.b > g.b && s.a <= g.b); }), one = seg.some(function (s) { return s.a <= g.a && s.b >= g.b; }); return !cut && !one; });
    seg.forEach(function (s, i) { live.filter(function (g) { return g.a === s.a; }).sort(function (p, q) { return q.b - p.b; }).forEach(function (g) { add(g.ch, 0, 3.600); }); add('n', i, Math.max(tight ? 6.200 : 7.500, String(s.v).length * (tight ? 3.400 : 3.600) + (tight ? 2.200 : 3))); live.filter(function (g) { return g.b === s.b; }).sort(function (p, q) { return q.a - p.a; }).forEach(function (g) { add(CLOSE[g.ch], 0, 3.600); }); if (i < seg.length - 1) add('op', s.b, bagW); });
    var x0 = 50 - (w - 0.400) / 2; items.forEach(function (q) { q.x += x0; }); return items;
  };
  var peg = function (x, y) { return D.rect(x - 0.700, y - 2.300, 1.400, 4, '#d29a5c', 0.400, 'stroke="#8a5a2c" stroke-width=".25"'); }, tag = function (x, y, w, t, c) { return D.rect(x - w / 2, y + 0.800, w, 10, c || '#fffdf4', 1.600, 'stroke="#c9a27c" stroke-width=".6"') + peg(x, y) + K.txt(x, y + 8, t, String(t).length > 2 ? 5.400 : 6.200, INK); };
  var rope = D.path('M0 ' + (LY - 1.200) + 'Q50 ' + (LY + 1.600) + ' 100 ' + (LY - 1.200), 'none', 'stroke="#8a5a2c" stroke-width=".9"');
  var bag = function (op) { return '<svg viewBox="-6 -6 12 14" style="width:100%;height:100%;overflow:visible">' + D.path('M-1.800 -3.400Q-6.300 -1 -5.400 4 -4.600 7.500 0 7.500T5.400 4Q6.300 -1 1.800 -3.400z', '#7a6ff0', 'stroke="#4a3fb0" stroke-width=".5"') + D.path('M-2.600 -5.800q2.600 1.400 5.200 0l-1 2.600h-3.200z', '#a79ffb', 'stroke="#4a3fb0" stroke-width=".4"') + D.line(-2, -3.200, 2, -3.200, '#ffd23f', 0.900) + K.txt(0, 5.400, SIGN[op], 8.200, '#ffffff') + '</svg>'; };
  var screenArt = function () { var s = '', i; for (i = 0; i < 4; i++) s += D.rect(22 + i * 14, 60 + (i % 2) * 0.800, 14, 38, i % 2 ? '#3bb6a8' : '#48c9ba', 1, 'stroke="#23796f" stroke-width=".7"') + D.rect(24 + i * 14, 63, 10, 32, 'none', 1, 'stroke="#a9efe4" stroke-width=".5"') + P.flower(29 + i * 14, 95, 0.750, i % 2 ? '#ffd23f' : '#ff9fb8'); return s; };

  var DRESS = {
    read: function (o, no) { var e = parse(o.dress), r, s; if (!e || e.ops.length < 2 || e.ops.length > 4 || !e.g.length) no('needs `dress`: 2 to 4 signs with brackets, such as "20 - (1 + 4) x 3"'); r = order(e, 'right'); s = order(e, 'slip'); var a = after(e, r), b = after(e, s); if (a.v == null || a.v > 99) no('has an answer that is no whole number from 0 to 99'); if (b.v == null || b.v > 99 || b.v === a.v) no('has no trap: brackets first and then from left to right must give another whole number up to 99, it gives ' + b.v); return { e: e, right: r, bad: s, ans: a.v, slip: b.v, n: e.ops.length }; },
    data: function () { return { seq: [], n: 0, set: false }; }, say: function () { return 'Pull the bag that goes first down to Bruno.'; }, ask: function (r) { return 'What goes on first? What size comes out?'; }, action: 'Ta-da!',
    end: function (r, d) { return after(r.e, d.seq); },
    win: function (r) { return words(r.e) + ' = ' + r.ans + '. Underpants first!'; }, why: function (r) { var i = 0, m; while (r.right[i] === r.bad[i]) i += 1; m = r.e.ops[r.right[i]]; return 'Brackets first, yes! But then ' + (m === '/' ? 'dividing' : 'times') + ' still comes before ' + (r.e.ops[r.bad[i]] === '+' ? 'plus.' : 'minus.'); },
    tell: function (r, d) { var a = DRESS.end(r, d); if (DRESS.trap(r, d)) return null; if (a.v !== r.ans) return 'Look at the brackets. What is inside goes on first, like underpants.'; return 'He is dressed the right way! Now count again: ' + a.last + '.'; },
    how: function (r) { return ['Every sign is a bag with clothes. Pull one down.', { at: 1, say: 'Two numbers became one. Pull the next bag.' }, { at: r.n, say: 'Then turn the wheels to the size of the last one.' }]; },
    lesson: function (r) { var q = r.right[0], out = ['The brackets are the underpants. They go first.'], m = r.e.ops[r.right[1]]; out.push({ at: 1, say: (m === 'x' ? 'Next is times, before plus and minus.' : m === '/' ? 'Next is dividing, before plus and minus.' : 'Then go on from there.') }); out.push({ at: r.n, say: 'Last: ' + after(r.e, r.right).last + ' = ' + r.ans + '.' }); return out; },
    steps: function (r, slip) { var v = slip ? r.slip : r.ans, out = (slip ? r.bad : r.right).map(function (i) { return { drag: 'op' + i, to: 'bear' }; }); if (Math.floor(v / 10)) out.push({ tap: 'tu', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'ou', times: v % 10 }); if (!v) out.push({ tap: 'ou' }, { tap: 'od' }); return out; },
    check: function (r, d) { return d.n === r.ans && DRESS.end(r, d).v === r.ans; }, trap: function (r, d) { return DRESS.end(r, d).v === r.slip; }, ready: function (r, d) { return d.seq.length === r.n && d.set; }, height: 126
  };
  var BAND = {
    read: function (o, no) {
      var e = parse(o.band), k, a, b, v, good = [], idle = [], plain, lo = 0, hi; if (!e || e.n.length < 4 || e.n.length > 5 || typeof o.size !== 'number') no('needs `band` with 4 or 5 numbers and a `size`'); hi = e.n.length - 1; if (e.g.length) { if (e.g.length > 1) no('may have one pair of brackets already, no more'); lo = e.g[0].a; hi = e.g[0].b; } plain = solve(e).v; if (plain == null || plain === o.size) no('must have an answer without the elastic, and not the size');
      for (a = lo; a <= hi; a++) for (b = a + 1; b <= hi; b++) { if (a === lo && b === hi) continue; v = solve(band(e, a, b)).v; if (v === o.size) good.push([a, b]); else if (v === plain) idle.push([a, b]); } if (!good.length) no('cannot make size ' + o.size); if (!idle.length) no('has no trap: some brackets must change nothing'); return { e: e, size: o.size, plain: plain, good: good, idle: idle.sort(function (p, q) { var t = function (s) { return s[1] - s[0] === 1 && 'x/'.indexOf(e.ops[s[0]]) >= 0 ? 0 : 1; }; return t(p) - t(q); }), lo: lo, hi: hi, nested: !!e.g.length };
    },
    data: function () { return { a: -1, b: -1 }; }, end: function (r, d) { return d.a < d.b ? solve(band(r.e, d.a, d.b)) : solve(r.e); },
    say: function () { return 'Stretch the red elastic over the part that must go first.'; }, ask: function (r) { return 'The coat must be size ' + r.size + '. What goes first?'; }, action: 'Get dressed!',
    win: function (r) { return words(band(r.e, r.good[0][0], r.good[0][1])) + ' = ' + r.size + '. It fits!'; }, why: function (r) { return 'That part goes first anyway, so it is still ' + r.plain + '. Put the brackets where they change something.'; },
    tell: function (r, d) { if (BAND.trap(r, d)) return null; var q = BAND.end(r, d); return q.v == null ? 'No coat has that size. Try the elastic in another place.' : words(band(r.e, d.a, d.b)) + ' = ' + q.v + '. Bruno needs ' + r.size + '.'; },
    how: function () { return ['The elastic is a pair of brackets.', { at: 1, say: 'Pull it from the first number to the last one.' }]; },
    lesson: function (r) { var g = r.good[0], e = band(r.e, g[0], g[1]), i = order(e, 'right')[0], one = after(e, [i]); return ['Without the elastic it is ' + r.plain + '. Too ' + (r.plain < r.size ? 'small.' : 'big.'), { at: 1, say: 'Now ' + one.last + ' goes first.' }, { at: 2, say: 'So the coat is size ' + r.size + '. It fits!' }]; },
    steps: function (r, slip) { var q = slip ? r.idle[0] : r.good[0]; return [{ tap: 'n' + q[0] }, { tap: 'n' + q[1] }]; },
    check: function (r, d) { return d.a < d.b && BAND.end(r, d).v === r.size; }, trap: function (r, d) { return d.a < d.b && BAND.end(r, d).v === r.plain; }, ready: function (r, d) { return d.a >= 0 && d.a < d.b; }, height: 112
  };
  var kd = function (r) { return r.kind === 'dress' ? DRESS : BAND; };

  S.shell.add('underpants', function (spec) {
    return K.build('underpants', spec, {
      picks: ['🎺', '🥁', '🎈', '🍯', '🦋', '🎉'], pickKey: 'gifts', pickLabel: 'For the parade', lines: ['What will the crowd bring today?', 'Bruno is late! Tap 3 times.'], intro: 'Pick something for the crowd. Then wake up Bruno.', pickY: 104,
      host: '🐻', hostLabel: 'Mayor Bruno', emoji: '🩲', done: 'The parade can start!', last: 'Last one. You can do it!', askSize: 4.300, cheerAt: [50, 40],
      read: function (o, nm) { var no = function (t) { fail('underpants', nm + ' ' + t); }, r = o.dress ? DRESS.read(o, no) : o.band ? BAND.read(o, no) : no('needs `dress` or `band`'); r.kind = o.dress ? 'dress' : 'band'; return r; },
      like: function (r) { return r.kind === 'dress' ? 'dress' + r.n : r.nested ? 'nested' : 'band'; }, height: function (G) { return kd(G.r).height; }, data: function (G) { return kd(G.r).data(); }, say: function (G) { return kd(G.r).say(); }, ask: function (G) { return kd(G.r).ask(G.r); }, action: function (G) { return kd(G.r).action; },
      win: function (G) { return kd(G.r).win(G.r); }, why: function (G) { return kd(G.r).why(G.r); }, tell: function (G, d) { return kd(G.r).tell(G.r, d); }, how: function (G) { return kd(G.r).how(G.r); }, lesson: function (G) { return kd(G.r).lesson(G.r); }, steps: function (G, slip) { return kd(G.r).steps(G.r, slip); },
      check: function (r, d) { return kd(r).check(r, d); }, trap: function (r, d) { return kd(r).trap(r, d); }, ready: function (r, d) { return kd(r).ready(r, d); },
      scene: function (X) {
        var toy = function (k) { return '<svg viewBox="-40 -64 80 68" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + bruno(0, 2, 1, [[], [], ['chain'], ['coat', 'chain']][k], k ? 'wow' : 'zz', k ? 'class="k-shake"' : '') + say([22, -20, 22, 0][k], [-58, -56, -30, -66][k], ['Zzz...', 'I am late!', 'A hat!', 'Where are my underpants?'][k], [[8, -48], [-6, -48], [14, -34], [3, -58]][k], 5) + '</svg>'; };
        X.play({ html: toy(0), w: 80, h: 68, x: 50, y: 64, label: 'Bruno', hand: [58, 74], onTap: function (k, sp) { sp.set({ html: toy(Math.min(3, k)), w: 80, h: 68 }); sound(k < 3 ? 'pop' : 'toot'); fx.boom(X.stage, 'dust', 50, 94, { n: 10 }); } });
        var V9 = K.view(X, 0, 24, 100, 90, 3, true), H = X.r.kind === 'dress' ? dressScene(X) : bandScene(X), inner = H.draw; H.draw = function () { V9.set(X.step() === 0 ? bruno(50, 95, 1, [], 'zz') + say(74, 42, 'Zzz...', [58, 50], 5) : ''); inner(); }; return H;
      }
    });
  });

  // ================================================================== pull the bags down
  function dressScene(X) {
    var r = X.r, e = r.e, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 102, 3), F = K.view(X, 0, 24, 100, 102, 12), out = false, live = function () { return X.started() && !X.won(); }, bagW = e.n.length > 4 ? 9.600 : 10.500, WY = 112;
    var tidy = function () { if (out) { out = false; X.say(X.askFor()); } }, done = function () { return d.seq.length === r.n; };
    e.ops.forEach(function (op, i) { X.g(st.sprite({ id: 'op' + i, html: bag(op), w: bagW, h: 13, x: 50, y: LY + 6.500, z: 14, drag: true, kind: 'bag', label: 'The bag with ' + SIGN[op] })); });
    var pull = function (i) {
      var t = after(e, d.seq.concat([i])); st.sprites['op' + i].home(); if (t.stop) { sound('no'); fx.shake(st, 0.700); X.say(t.stop === 'rip' ? 'Rrrip! That does not come out even. Put it back.' : 'There is no size under 0. Put it back.'); X.later(2600, function () { X.say(X.askFor()); }); return; }
      d.seq = d.seq.concat([i]); d.moved = true; sound('whoosh'); fx.boom(st, 'dust', 50, 60, { n: 12 }); if (done()) { sound('ding'); X.say('And what size is that? ' + after(e, d.seq).last + ' is ...'); }
    };
    st.zone({ id: 'bear', x: 14, y: 52, w: 72, h: 46, look: 'ghost', layout: 'free', label: 'Bruno behind the screen', showLabel: false, accepts: 'bag', onDrop: function (sp) { var i = +sp.id.slice(2); if (!live() || d.seq.indexOf(i) >= 0) { sp.home(); return; } X.wave += 1; pull(i); X.draw(); st.changed(); } });
    var turn = function (k) { return function () { tidy(); if (!done()) { sound('no'); X.say('First pull all the bags down.'); return; } var t = Math.floor(d.n / 10), o = d.n % 10; if (Math.abs(k) === 10) t = (t + k / 10 + 10) % 10; else o = (o + k + 10) % 10; d.n = t * 10 + o; d.set = true; d.moved = true; sound('tick'); }; };
    [['tu', 43, -1, 10, 'Tens up'], ['td', 43, 1, -10, 'Tens down'], ['ou', 57, -1, 1, 'Ones up'], ['od', 57, 1, -1, 'Ones down']].forEach(function (q) { K.hot(X, q[0], q[1], WY + q[2] * 8.700, 13, 9.600, q[4], turn(q[3]), 13); });
    [['t', 43], ['o', 57]].forEach(function (q) { var from = 0, y0 = 0, get = function () { return q[0] === 't' ? Math.floor(d.n / 10) : d.n % 10; }; K.touch(st, { x: q[1] - 6.500, y: WY - 4.6, w: 13, h: 9.2, z: 14, dir: 'v', on: function () { return live() && done(); }, relative: true, start: function (p) { from = get(); y0 = p[1]; }, value: get, want: function (x, y) { return Math.max(0, Math.min(9, from + Math.round((y0 - y) / 4))); }, set: function (v) { X.wave += 1; tidy(); d.n = q[0] === 't' ? v * 10 + d.n % 10 : Math.floor(d.n / 10) * 10 + v; d.set = true; d.moved = true; sound('tick'); X.draw(); st.changed(); } }); });
    X.key('undo', '↩ Again', 16, 24, false, 'Hang all bags up again', function () { if (!d.seq.length) { sound('no'); return; } out = false; d.seq = []; d.n = 0; d.set = false; d.moved = false; sound('pop'); }, 4.600, WY, 12);
    return {
      draw: function () {
        if (X.step() < 2) { V.set(''); F.set(''); return; } var s = '', t = after(e, d.seq), items = layout(e, t.seg, bagW), show = out || X.won(), ok = t.v === r.ans, worn = d.seq.map(function (i) { return KIT[r.n < 3 ? [0, 2][r.right.indexOf(i)] : r.right.indexOf(i)]; }), fin = done();
        s += crowd(2 + X.index * 2, 84, show && !(ok && d.n === r.ans)) + rope;
        items.forEach(function (q) { if (q.kind === 'n') { var g = t.seg[q.id], one = g.a < g.b; s += tag(X.won() ? 84 : q.x, LY, q.w, X.won() ? r.ans : fin ? '?' : g.v, one ? '#ffe9a8' : ''); } else if (q.kind !== 'op') s += K.txt(q.x, LY + 9, q.kind, 11, RED); });
        e.ops.forEach(function (op, i) { var q = items.filter(function (z) { return z.kind === 'op' && z.id === i; })[0], sp = st.sprites['op' + i]; if (!q || show) { sp.hide(); return; } if (Math.abs(sp.x - q.x) > 0.05) sp.moveTo(q.x, LY + 6.500, { jump: true }); if (X.started()) sp.show(); });
        s += bruno(50, show ? 97 : 92, 0.920, show ? worn : [], show && !(ok && d.n === r.ans) ? 'wow' : 'happy', show ? 'class="k-pop"' : 'class="k-bob"'); V.set(s);
        // the screen stands in front of him. When it falls it lies on the floor
        s = show ? '' : screenArt() + (fin ? D.rect(28, 68, 44, 11, '#fffdf4', 2, 'stroke="' + RED + '" stroke-width=".8"') + K.txt(50, 75.800, t.last + ' = ?', 6.200, INK) : D.text(50, 77, d.seq.length ? ['', 'One is on.', 'Two are on.', 'Three are on.'][d.seq.length] : 'Privacy, please!', 5.400, '#ffffff', 'middle', '#23796f'));
        if (show && X.won()) s += say(28, 57, 'Hooray for Bruno!', [18, 74]) + D.pic(X.pick(), 76, 64, 8, 'class="k-bob"') + D.pic(X.pick(), 24, 66, 7, 'class="k-bob"'); else if (show) s += say(27, 57, !ok ? 'Look at his trousers!' : d.n > r.ans ? 'What a big coat!' : 'What a tiny coat!', [18, 74]);
        // the size wheels
        s += '<g opacity="' + (fin ? 1 : 0.4) + '">' + D.rect(34, WY - 13.500, 32, 27, '#fffdf4', 3, 'stroke="#c9a27c" stroke-width=".8"') + [[43, Math.floor(d.n / 10)], [57, d.n % 10]].map(function (q) { return D.rect(q[0] - 6, WY - 4.600, 12, 9.200, '#ffe9a8', 1.500, 'stroke="#c98d10" stroke-width=".6"') + K.txt(q[0], WY + 3, fin ? q[1] : '', 8.500, INK) + D.path('M' + (q[0] - 3) + ' ' + (WY - 7.500) + 'l3 -3 3 3M' + (q[0] - 3) + ' ' + (WY + 7.500) + 'l3 3 3 -3', 'none', 'stroke="' + RED + '" stroke-width="1.600"'); }).join('') + '</g>' + D.text(81, WY + 1.600, 'size', 5, '#ffffff', 'middle', '#7f4a24'); F.set(s);
      },
      point: function () { if (out) return null; var t = after(e, d.seq), at = function (i) { var q = layout(e, t.seg, bagW).filter(function (z) { return z.kind === 'op' && z.id === i; })[0]; return q ? [q.x + 2, LY + 14] : null; }; if (!X.help && !X.demo) return X.teach >= 1 && done() && !d.set ? [47, WY - 3] : null; if (!done()) { var k = r.right[d.seq.length], good = d.seq.every(function (q, i) { return q === r.right[i]; }); return good ? at(k) : [20, WY + 5]; } if (t.v !== r.ans) return [20, WY + 5]; if (Math.floor(d.n / 10) !== Math.floor(r.ans / 10)) return [47, WY - 3]; return d.n === r.ans ? null : [61, WY - 3]; },
      miss: function () { out = true; var ok = after(e, d.seq).v === r.ans; X.say(ok ? 'The size is not right yet.' : 'Oh dear. The whole town is looking.'); sound(ok ? 'thud' : 'toot'); fx.shake(st, 0.800); if (!ok) fx.boom(st, 'smoke', 50, 80, { n: 12 }); X.later(6500, function () { tidy(); if (after(e, d.seq).v !== r.ans) { d.seq = []; d.n = 0; d.set = false; } setTimeout(function () { if (st.el.isConnected) st.changed(); }, 30); }); },
      win: function () { X.say(['Perfect. And only 40 minutes late!', 'What a handsome bear!', 'Nobody saw the hearts. Phew.'][X.index % 3]); fx.boom(st, 'confetti', 50, 60, { n: 40 }); if (X.solo) fx.finale(X, [RED, '#ffd23f', '#3bb6a8', '#7a6ff0']); }
    };
  }

  // ================================================================== stretch the elastic
  function bandScene(X) {
    var r = X.r, e = r.e, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 88, 3), out = false, base = e.n.map(function (v, i) { return { a: i, b: i, v: v }; }), items = layout(e, base, 7.600), nums = items.filter(function (q) { return q.kind === 'n'; }), anchor = -1;
    var tidy = function () { if (out) { out = false; X.say(X.askFor()); } }, near = function (x) { var b = r.lo, i; for (i = r.lo; i <= r.hi; i++) if (Math.abs(nums[i].x - x) < Math.abs(nums[b].x - x)) b = i; return b; };
    var to = function (k) { tidy(); if (anchor < 0) { anchor = k; d.a = d.b = k; } else { d.a = Math.min(anchor, k); d.b = Math.max(anchor, k); } if (d.a === r.lo && d.b === r.hi) { if (k === r.hi) d.b = r.hi - 1; else d.a = r.lo + 1; X.say(r.nested ? 'The big brackets are there already. Go smaller.' : 'All of it? Then nothing goes first. Go smaller.'); } d.moved = true; sound('tick'); };
    // a tap on one number and a tap on another do the same as a pull
    nums.forEach(function (q, i) { if (i >= r.lo && i <= r.hi) K.hot(X, 'n' + i, q.x, LY + 6, 9.600, 12, 'Number ' + e.n[i], function () { if (d.a < d.b) anchor = -1; to(i); }, 6); });
    K.touch(st, { x: 1, y: LY - 5, w: 98, h: 22, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, start: function (p) { if (out || d.a < d.b || anchor < 0) anchor = -1; }, value: function () { return -1; }, want: function (x) { return near(x); }, set: function (v) { if (anchor >= 0 && !out && v === (d.a === anchor ? d.b : d.a) && (d.a !== d.b || v === anchor)) return; X.wave += 1; X.say(X.askFor()); to(v); X.draw(); st.changed(); } });
    return {
      draw: function () {
        if (X.step() < 2) { V.set(''); return; } var s = '', show = out || X.won(), q = BAND.end(r, d), fits = q.v === r.size, on = d.a >= 0, k, big;
        s += crowd(2 + X.index * 2, 84, show && !fits) + rope;
        items.forEach(function (i) { var hot = i.kind === 'n' && on && i.id >= d.a && i.id <= d.b; if (i.kind === 'n') s += tag(i.x, LY, i.w, e.n[i.id], hot ? '#ffd6da' : ''); else if (i.kind === 'op') s += K.txt(i.x, LY + 8.200, SIGN[e.ops[i.id]], 7, INK); else s += K.txt(i.x, LY + 9, i.kind, 11, '#4a3fb0'); });
        if (on) { var x0 = nums[d.a].x - nums[d.a].w / 2 - 1.300, x1 = nums[d.b].x + nums[d.b].w / 2 + 1.300; s += D.rect(x0, LY - 1.200, x1 - x0, 14.400, 'none', 4.500, 'stroke="#99202f" stroke-width="2.600"') + D.rect(x0, LY - 1.200, x1 - x0, 14.400, 'none', 4.500, 'stroke="' + RED + '" stroke-width="1.700"') + D.rect(x0, LY - 1.200, x1 - x0, 14.400, 'none', 4.500, 'stroke="#ffffff" stroke-width=".4" stroke-dasharray="1.200 1.200" opacity=".8"') + (d.a === d.b ? D.path('M' + (x1 + 2) + ' ' + (LY + 3) + 'l2.500 3 -2.500 3M' + (x0 - 2) + ' ' + (LY + 3) + 'l-2.500 3 2.500 3', 'none', 'stroke="' + RED + '" stroke-width="1.300" class="k-glow"') : ''); }
        // the elastic waits for a finger
        if (!on && !show) s += '<g class="k-bob">' + D.rect(83, 98, 12, 6, 'none', 3, 'stroke="#99202f" stroke-width="2.200"') + D.rect(83, 98, 12, 6, 'none', 3, 'stroke="' + RED + '" stroke-width="1.400"') + '</g>' + (X.teach >= 1 ? D.path('M36 ' + (LY + 15.500) + 'h28M39 ' + (LY + 13.500) + 'l-3 2 3 2M61 ' + (LY + 13.500) + 'l3 2 -3 2', 'none', 'stroke="' + RED + '" stroke-width="1.200" class="k-glow"') : '');
        // what he needs, and what comes out
        if (!show) { s += bruno(50, 92, 0.920, [], 'happy', 'class="k-bob"') + screenArt() + D.text(50, 76, 'I need size ' + r.size, 6.200, '#ffffff', 'middle', '#23796f'); if (X.help || X.demo || X.teach >= 2) s += D.text(50, 84, 'Without elastic: size ' + r.plain, 4.200, '#ffffff', 'middle', '#23796f'); }
        else if (q.v == null) s += bruno(50, 97, 0.820, ['under'], 'wow', 'class="k-shake"') + say(26, 57, 'No coat at all!', [18, 74]) + D.pic('🦋', 66, 58, 6, 'class="k-bob"');
        else {
          k = fits ? 1 : q.v < r.size ? Math.max(0.380, Math.min(0.700, q.v / r.size)) : Math.max(1.450, Math.min(1.900, q.v / r.size)); big = k > 1.2;
          s += bruno(50, 97, 0.820, ['under', 'legs'], fits ? 'happy' : 'wow') + P.at(50, 97, 0.820, '<g class="k-pop">' + (fits ? CLOTHES.coat() : big ? P.at(0, 13 * k - 13, k, CLOTHES.coat()) : P.at(0, -24 + 19 * k, k, CLOTHES.coat())) + (fits ? CLOTHES.chain() : '') + '</g>') + (big ? bruno(50, 97, 0.820, [], 'wow', 'head') : '');
          s += D.rect(64, 88.500, 22, 8, '#fffdf4', 1.500, 'stroke="' + (fits ? '#2f9e6b' : RED) + '" stroke-width=".8"') + K.txt(75, 94.300, 'size ' + q.v, 4.800, INK) + say(27, 55, fits ? 'It fits! Hooray!' : big ? 'Is that a tent?' : 'Is that for a doll?', [18, 74]); if (fits) s += D.pic(X.pick(), 78, 62, 8, 'class="k-bob"');
        }
        V.set(s);
      },
      point: function () { if (out) return null; var g = r.good[0]; if (!X.help && !X.demo) return null; if (BAND.check(r, d)) return null; if (d.a === d.b && (d.a === g[0] || d.a === g[1])) return [nums[d.a === g[0] ? g[1] : g[0]].x + 2, LY + 12]; return [nums[g[0]].x + 2, LY + 12]; },
      miss: function () { out = true; var q = BAND.end(r, d); X.say(q.v == null ? 'The tailor scratches his head.' : q.v < r.size ? 'Oof! He cannot breathe in there.' : 'Hello? Mayor? Are you in there?'); sound('thud'); fx.shake(st, 0.800); fx.boom(st, 'dust', 50, 80, { n: 14 }); X.later(6500, tidy); },
      win: function () { X.say(['Like it was made for him!', 'The best dressed bear in town.', 'On time? No. Handsome? Yes.'][X.index % 3]); fx.boom(st, 'confetti', 50, 60, { n: 40 }); if (X.solo) fx.finale(X, [RED, '#ffd23f', '#3bb6a8', '#7a6ff0']); }
    };
  }
})();
