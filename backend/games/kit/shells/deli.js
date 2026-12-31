/* Sidekick game shell: deli. Sub Shop. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A long sub lies on the board above a ruler, and a hungry animal in a stretchy sweater orders a length. The knife follows the finger along
   the real sub. Chop! Then the customer eats what was cut, bite by bite, one bite for every space on the ruler. The back feet stay where the
   sub starts, so the animal gets just as long as the piece, with a numbered stripe for every bite: that IS the length, and it need not be the
   number under the knife. Too short: "Only 3!" Too long: it is full before the end. Just right: BOING, and a burp. The long customers stay on the shelf.

     length: 5, from: 2      cut a piece of 5. The sub starts at `from` on the ruler (0 when left out).      trap: the knife at 5
     measure: true           twins. One has a piece already. It lies on a ruler of its own, `from` 3, `length` 4. The other one wants a piece just as
                             long: cut the new sub, which starts at 0. They eat in step and lie down side by side.   trap: the knife at 7, where the piece ends

     Halves, fourths and tenths work the same way: the last bite is a half bite, or every bite is a fourth and each whole has its own color.
     Help fades: teach 2 (round 1) counts the spaces under the ruler while the knife moves, teach 1 (round 2) shows where the sub starts and the
     spaces without numbers, then nothing until a miss.

     Round keys: length (how long the piece must be), from (where the sub starts, default 0), trap (the knife position of the known slip: default
                 `length` when the sub starts after 0), max (end of the ruler, default 12), end (where the sub ends, default max - 1),
                 step (1, 0.5, 0.25 or 0.1), unit ('inch', 'centimeter', 'meter'...), teach, measure: true (twins; not in the last round),
                 ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, unit, max, step, decimal: true (write 1.5, not 1½), play (false: no filling first), rounds (3 to 6).
     The last round is the solo order and may be { alt: [...] }. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, str = K.str, sound = K.sound, SHELF = [], num = 0;
  var TX = 8, TW = 84, KY = 57, SY = 63.500, RY = 80.500, RA = 40.500;   // the ruler, the knife, the top of the sub, the ruler under it, the twin's own ruler
  var f2 = function (v) { return Math.round(v * 100) / 100; };
  var EATERS = ['🐻', '🐰', '🦊', '🐼', '🐸', '🐨'], FUR = ['#c08552', '#f1e8e2', '#f0813d', '#ffffff', '#7ccb58', '#a9b6c4'], IN = ['#e8bd92', '#ffbccb', '#fff1de', '#2f3038', '#dcf5b8', '#eef3f7'];
  var KNIT = [['#e63946', '#ffd9d2'], ['#3f8fd2', '#d9efff'], ['#8e5bd0', '#eadcff'], ['#2f9e74', '#d6f5e3'], ['#f2901f', '#ffe9c2'], ['#e4577f', '#ffdbe7']];

  var NEXT = ['#2f77c0', '#e4577f', '#f2901f', '#e4577f', '#2f77c0', '#2f77c0'];   // the color of every second whole

  /* ---------------------------------------------------------------- a customer, seen from the side. The sweater reaches from x0 to x1 and not a bit
     further: that is the length. o: mood (look, eat, sad, full, yum), stripes (where each bite ends, counted from x0), marks (what is written on
     each stripe), whole (stripes in one whole: the color changes after it), up (how high the feet stand), k (size of everything but the length) */
  function eater(i, x0, x1, y, o) {
    o = o || {}; i = i % 6; var c = FUR[i], n = IN[i], w = KNIT[(i + (o.twin ? 3 : 0)) % 6], k = o.k || 1, top = y - 13 * k, bh = 9.4 * k, s = '', g = P.grad([P.light(c, 0.25), P.dark(c, 0.08)]), j, a, b, m = o.mood || 'look', leg = i === 3 ? '#2f3038' : P.dark(c, 0.12), id = 'dl' + (num += 1);
    var foot = function (x) { return D.rect(x - 1.7 * k, y - 5 * k, 3.4 * k, 4.6 * k, leg, 1.5 * k) + D.oval(x + 0.6 * k, y - 0.9 * k, 2.6 * k, 1.1 * k, leg); };
    s += g.def + D.oval((x0 + x1) / 2, y + 0.2, (x1 - x0) / 2 + 4, 1.2, 'rgba(60,25,8,.28)');
    // the tail
    if (i === 2) s += D.path('M' + (x0 + 1) + ' ' + (top + 6 * k) + 'q-9 ' + 1 * k + ' -8.500 -7q6 .5 9.500 4z', c) + D.path('M' + (x0 - 7.5) + ' ' + (top - 0.6) + 'q.4 3.500 2.600 4.800l1.400 -3.400z', '#fff'); else if (i !== 4) s += D.circ(x0 - 0.8, top + 3 * k, 2 * k, i === 3 ? '#fff' : i === 1 ? '#fff' : c);
    s += foot(x0 + 2.6 * k) + foot(x0 + 6.4 * k) + foot(x1 - 6 * k) + foot(x1 - 2.2 * k);
    // the sweater
    s += '<clipPath id="' + id + '"><rect x="' + f2(x0) + '" y="' + f2(top) + '" width="' + f2(Math.max(0.1, x1 - x0)) + '" height="' + f2(bh) + '" rx="' + 2.6 * k + '"/></clipPath><g clip-path="url(#' + id + ')">' + D.rect(x0, top, x1 - x0, bh, w[0]);
    (o.stripes || []).forEach(function (e, q) { a = x0 + (q ? o.stripes[q - 1] : 0); b = Math.min(x1, x0 + e); if (a >= x1) return; var blk = o.whole ? Math.floor(q / o.whole) : 0, col = blk % 2 ? [NEXT[i], P.light(NEXT[i], 0.76)] : w; s += D.rect(a, top, b - a, bh, q % 2 ? col[1] : col[0]); });
    s += D.rect(x0, top, x1 - x0, 1.5 * k, '#ffffff', 0, 'opacity=".28"') + D.rect(x0, top + bh - 1.6 * k, x1 - x0, 1.6 * k, '#3a1208', 0, 'opacity=".16"') + '</g>';
    (o.marks || []).forEach(function (t, q) { a = x0 + (q ? o.stripes[q - 1] : 0); b = x0 + o.stripes[q]; if (b > x1 + 0.05) return; var blk = o.whole ? Math.floor(q / o.whole) : 0; s += K.txt((a + b) / 2, top + bh * 0.72, t, Math.min(6, (b - a) * 0.86), q % 2 ? P.dark(blk % 2 ? NEXT[i] : w[0], 0.35) : '#ffffff'); });
    if (!(o.stripes || []).length && o.k == null) s += K.txt((x0 + x1) / 2, top + bh * 0.72, o.sign || '', 5.6, '#fff');
    // the head, looking right
    var hx = x1 + 5.4 * k, hy = top - 0.2 * k, eat = m === 'eat', h = '', eyeY = i === 4 ? -6.4 : -2.8, dark = '#33190f';
    if (i === 0) h += D.circ(-4.6, -6.6, 2.9, c) + D.circ(-4.6, -6.6, 1.6, n) + D.circ(1.6, -7.6, 2.4, P.dark(c, 0.1));
    if (i === 1) h += '<g transform="rotate(-16)">' + D.oval(-3, -13, 2.3, 7.4, P.dark(c, 0.06)) + D.oval(-3, -12.6, 1.1, 5.4, n) + D.oval(2, -12.6, 2.3, 7.2, c) + D.oval(2, -12.2, 1.1, 5.2, n) + '</g>';
    if (i === 2) h += D.poly([[-7, -3], [-6.6, -12.6], [-0.4, -7]], c) + D.poly([[-5.6, -5], [-5.8, -10.4], [-2.2, -7]], '#4a2a1c') + D.poly([[0, -6.6], [3.4, -11.6], [5, -5]], P.dark(c, 0.12));
    if (i === 3) h += D.circ(-5, -6.6, 2.9, n) + D.circ(2.4, -7.4, 2.4, n);
    if (i === 4) h += D.circ(0.6, -6.4, 3.5, c);
    if (i === 5) h += D.circ(-6.4, -5, 4.2, c) + D.circ(-6.4, -5, 2.6, n) + D.circ(3.6, -7, 2.6, P.dark(c, 0.08));
    h += D.circ(0, 0, 7.2, g.url);
    // the mouth: a dark hole, an upper lip and a jaw that swings
    var jaw = function (deg, body) { return '<g ' + (eat && !fx.calm ? 'style="transform-origin:0px 2px;animation:dljaw .15s ease-in-out infinite alternate"' : 'transform="rotate(' + deg + ' 0 2)"') + '>' + body + '</g>'; }, open = eat ? 24 : m === 'full' ? 0 : m === 'look' ? 12 : 0, snout = i === 2 ? 5.6 : i === 4 ? 4.6 : 4, muz = i === 3 || i === 1 ? '#ffffff' : i === 4 ? c : P.light(n, 0.15);
    if (eat || m === 'look') h += D.oval(4.4, 2.2, 5, eat ? 4.2 : 2.8, '#7a2331') + jaw(open, D.oval(4, 4.2, 5.4, 2.4, i === 3 ? '#e9e9ee' : P.dark(c, 0.06)) + (m === 'look' ? D.oval(8, 4, 1.7, 1.1, '#ff8fa3') : '')) + D.oval(5.4, -0.2, snout, 2.7, muz);
    else h += D.oval(5, 1.4, snout, 3.4, muz) + (m === 'sad' ? D.path('M4.500 3.800q2 -2 4 -.4', 'none', 'stroke="' + dark + '" stroke-width=".8"') : m === 'full' ? D.circ(3.4, 2, 3.2, P.light(c, 0.12)) + D.path('M6 3q1.400 .8 2.600 0', 'none', 'stroke="' + dark + '" stroke-width=".8"') : D.path('M3.600 2.400q3 2.800 5.400 -.4', 'none', 'stroke="' + dark + '" stroke-width=".8"'));
    if (i !== 4) h += D.oval(5 + snout - 0.6, -1.4, 1.5, 1.2, i === 1 ? '#ff8fa3' : '#33190f'); else h += D.circ(7.6, -1.6, 0.4, '#2d6b34');
    if (i === 3) h += D.oval(1, eyeY, 2.9, 2.7, n);
    h += m === 'yum' || m === 'full' ? D.path('M-.600 ' + (eyeY + 0.3) + 'q1.600 -2 3.200 0', 'none', 'stroke="' + (i === 3 ? '#fff' : dark) + '" stroke-width=".9"') : D.circ(1, eyeY, 1.8, '#fff') + D.circ(1.5, eyeY + (m === 'sad' ? 0.5 : 0), 1.15, dark) + D.circ(1.9, eyeY - 0.4, 0.4, '#fff') + (m === 'sad' ? D.path('M-1 ' + (eyeY - 2.4) + 'l3 .9', 'none', 'stroke="' + dark + '" stroke-width=".7"') : '');
    h += D.circ(-1.4, 1.4, 1.5, '#ff6f7f', 'opacity=".35"');
    return s + '<g transform="translate(' + f2(hx) + ' ' + f2(hy) + ') scale(' + k + ')">' + (o.bob && !fx.calm ? '<g class="k-bob" style="animation-duration:1.500s">' + h + '</g>' : h) + '</g>';
  }

  /* ---------------------------------------------------------------- the sub from x0 to x1, its top at y, 15 high. fill: the emoji of the extra filling */
  function sub(x0, x1, y, fill) {
    var w = x1 - x0, t = P.grad(['#f8d08a', '#e2a04c', '#c97f33']), b = P.grad(['#eab568', '#c47d34']), s = t.def + b.def, i, r = 5, e = 1.2;
    s += D.path('M' + f2(x0) + ' ' + (y + 11) + 'H' + f2(x1) + 'v1.400q0 2.600 -3.500 2.600H' + f2(x0 + 3.5) + 'q-3.500 0 -3.500 -2.600z', b.url, 'stroke="#a1642a" stroke-width=".4"');
    s += D.rect(x0 + e, y + 9.6, w - 2 * e, 1.9, { '🥓': '#c0463a', '🥒': '#5fae4a', '🍤': '#ff9b7a', '🥚': '#fff6d8', '🧅': '#d9a7dd', '🌶️': '#d3322c' }[fill] || '#c0463a', 0.8);
    for (i = 0; i < w - 5; i += 5.2) s += D.oval(x0 + 3.2 + i, y + 10.2, 2.1, 0.7, { '🥓': '#ffb7a0', '🥒': '#c9ecb0', '🍤': '#ffd0bd', '🥚': '#ffc21a', '🧅': '#f6e3f8', '🌶️': '#ff7a5c' }[fill] || '#ffb7a0');
    s += D.rect(x0 + e, y + 8.4, w - 2 * e, 1.5, '#ffce3a', 0.4); for (i = 3; i < w - 6; i += 9.4) s += D.path('M' + f2(x0 + i) + ' ' + (y + 9.8) + 'l2.400 2.400 2.400 -2.400z', '#ffce3a');
    for (i = 2.4; i < w - 1.6; i += 4.6) s += D.oval(x0 + i, y + 7.8, 2.2, 0.95, '#e8503c') + D.oval(x0 + i, y + 7.6, 1.5, 0.5, '#ff8a70');
    var d = 'M' + f2(x0 + 0.4) + ' ' + (y + 5.6), up = 1; for (i = 0; i < w - 1.6; i += 1.9) { d += 'q.95 ' + (up ? 2.8 : 1.2) + ' 1.900 0'; up = 1 - up; } s += D.path(d + 'V' + (y + 5) + 'H' + f2(x0 + 0.4) + 'z', '#79c257', 'stroke="#57a03c" stroke-width=".3"');
    s += D.path('M' + f2(x0) + ' ' + (y + 6) + 'V' + (y + 4.6) + 'q0 -4.600 5 -4.600H' + f2(x1 - 5) + 'q5 0 5 4.600v1.400z', t.url, 'stroke="#b8742f" stroke-width=".4"') + D.rect(x0 + 4, y + 1, w - 8, 0.8, '#fff', 0.4, 'opacity=".5"');
    for (i = 3.5; i < w - 2.5; i += 3.1) { r = (r * 73 + 41) % 101; s += '<ellipse cx="' + f2(x0 + i) + '" cy="' + f2(y + 2.2 + r % 3 * 0.8) + '" rx=".62" ry=".36" fill="#fff6dc" transform="rotate(' + (r % 60 - 30) + ' ' + f2(x0 + i) + ' ' + f2(y + 2.2) + ')"/>'; }
    return s;
  }

  K.look('deli', { world: 'wall:#ffe9b8:tiles|none|0||wood|4', host: '🐻', fx: 'chomp',
    art: function (p) {
      var T = p.T, y = p.top, i, s, wall = P.grad(['#ffd98a', '#fff0c8']), wood = P.grad(['#c98549', '#a9632f']), front = P.grad(['#2f7f9e', '#1f5470']), x = 3;
      s = wall.def + wood.def + front.def + D.rect(0, 0, 100, T, wall.url); for (i = 0; i < 12; i++) s += D.line(0, 14 + i * 8, 100, 14 + i * 8, '#fff', 0.5, 'opacity=".55"'); for (i = 0; i < 13; i++) s += D.line(4 + i * 8, 0, 4 + i * 8, y + 60, '#fff', 0.5, 'opacity=".55"');
      // the awning
      for (i = 0; i < 10; i++) s += D.path('M' + i * 10 + ' 0h10v9.500a5 3.600 0 0 1 -10 0z', i % 2 ? '#fff7ea' : '#e4483f') + D.path('M' + i * 10 + ' 9.500a5 3.600 0 0 0 10 0', 'none', 'stroke="rgba(90,30,10,.2)" stroke-width=".6"');
      // the shelf of long customers: everybody who has eaten, as long as they got
      s += D.rect(0, y + 4.6, 70, 1.8, '#b97a48', 0.6) + D.rect(0, y + 6.4, 70, 0.8, 'rgba(60,28,8,.25)');
      SHELF.forEach(function (q) { if (!q) return; var w = q[1] * 0.26; x += q[0] === 2 ? 2.6 : 1; s += eater(q[0], x, x + w, y + 4.8, { k: 0.34, mood: 'yum', stripes: q[2].map(function (v) { return v * 0.26; }), whole: q[3], twin: q[4] }); x += w + 4.4; });
      if (!SHELF.some(Boolean)) s += P.jar(8, y + 4.6, 6, 8, 0.8, '#7cc05a', '#b97a48') + P.jar(17, y + 4.6, 6, 8, 0.7, '#e8503c', '#b97a48') + P.jar(26, y + 4.6, 6, 8, 0.9, '#ffce3a', '#b97a48');
      // the counter
      s += D.rect(0, y + 47, 100, T, wood.url) + D.rect(0, y + 47, 100, 1.2, '#e8b27a') + D.rect(0, y + 101, 100, T, front.url) + D.rect(0, y + 100, 100, 1.8, '#ffd98a'); for (i = 0; i < 6; i++) s += D.rect(i * 17 + 1, y + 105, 14, 40, 'rgba(255,255,255,.08)', 1.6);
      return s;
    } });

  S.shell.add('deli', function (spec) {
    SHELF = [];
    var fmt = function (n) { if (spec.decimal) return String(Math.round(n * 10) / 10); var w = Math.floor(n + 1e-9), f = Math.round((n - w) * 4), part = ['', '¼', '½', '¾'][f]; return (w || !part ? String(w) : '') + part; };
    var units = function (n, unit) { return n < 1 ? fmt(n) + ' of ' + (/^[aeiou]/.test(unit) ? 'an ' : 'a ') + unit : fmt(n) + ' ' + unit + (n === 1 ? '' : unit === 'inch' ? 'es' : 's'); };
    var ASKS = ['One {n} sub, please!', 'I am SO hungry. A {n} sub, please!', 'Just a {n} one for me.', 'My tummy wants a {n} sub!', 'A {n} sub, and not a crumb more!', 'Could I have a {n} sub?'];
    var list = function (n) { for (var l = [], i = 1; i <= n; i++) l.push(i); return l.join(', '); };
    return K.build('deli', spec, {
      picks: ['🥓', '🥒', '🍤', '🥚', '🧅', '🌶️'], pickKey: 'fillings', pickLabel: 'Put this on the subs', lines: ['Pick a filling!', 'Pile it up! Tap 3 times.'], intro: 'Pick a filling. Pile it up!',
      host: function (G) { return EATERS[G.index % 6]; }, hostLabel: 'The customer', emoji: '🥪', done: 'Lunch rush done!', last: 'Last order, all by yourself!', askSize: 4.6, cheerAt: [50, 34], height: 120, star: function () { return '🥪'; },
      read: function (o, name) {
        var max = +(o.max != null ? o.max : spec.max != null ? spec.max : 12), step = +(o.step != null ? o.step : spec.step != null ? spec.step : 1), from = o.from == null ? 0 : +o.from, len = +o.length, end = o.end == null ? max - 1 : +o.end;
        var on = function (v) { return Math.abs(v / step - Math.round(v / step)) < 1e-6; }, twin = !!o.measure;
        if ([1, 0.5, 0.25, 0.1].indexOf(step) < 0 || !(max / step >= 6 && max / step <= 24)) fail('deli', name + ' needs `step` 1, 0.5, 0.25 or 0.1 and a ruler of 6 to 24 steps');
        if (twin && /last round/.test(name) && !/variant/.test(name)) fail('deli', 'the last round cannot be a `measure` round');
        var trap = o.trap == null ? (twin ? from + len : from > 0 ? len : len + step) : +o.trap; if (twin) end = Math.max(max - step, trap, len);
        if (!(len > 0) || !(from >= 0) || !on(len) || !on(from) || !on(end) || (!twin && from + len >= end) || end > max || (twin && !(from > 0 && from + len <= max))) fail('deli', name + ' needs `from` + `length` to land before the end of the sub');
        if (twin ? (trap === len || !(trap > 0) || !on(trap) || trap > max) : (!on(trap) || trap <= from || trap > end || trap === from + len)) fail('deli', name + ' needs a `trap` knife spot inside the sub that is not the answer (got ' + trap + ')');
        var nice = function (v) { return Number(v.toFixed(6)); };
        return { max: max, step: step, from: from, len: len, end: end, twin: twin, start: twin ? 0 : from, cut: nice(twin ? len : from + len), trap: nice(trap), unit: str(o.unit || spec.unit || 'inch'), kind: twin ? 'twin' : (from > 0 ? 'late' : 'zero') + (len % 1 > 0 ? 'part' : '') };
      },
      data: function (G) { return { k: G.r.max }; },
      say: function (G) { var r = G.r; return r.twin ? 'Cut the new sub just as long as the piece on top.' : r.from > 0 ? 'Look where this sub starts. Slide the knife, then chop!' : 'Slide the knife along the sub. Then chop!'; },
      ask: function (G) { var r = G.r; return r.twin ? 'My twin got this piece. Cut me one just as long!' : ASKS[G.index % 6].replace('{n}', fmt(r.len) + '-' + r.unit); },
      action: 'Chop!',
      win: function (G) { var r = G.r; return r.twin ? 'Yes! From ' + fmt(r.from) + ' to ' + fmt(r.from + r.len) + ' is ' + units(r.len, r.unit) + '.' : 'Perfect cut! From ' + fmt(r.from) + ' to ' + fmt(r.cut) + ' is ' + units(r.len, r.unit) + '.'; },
      why: function (G) {
        var r = G.r; return r.twin ? 'The top piece ends at the ' + fmt(r.from + r.len) + ', but starts at the ' + fmt(r.from) + '. Count the spaces in between.' : r.from > 0 ? 'The sub starts at the ' + fmt(r.from) + ', not at 0. From ' + fmt(r.from) + ' to ' + fmt(r.trap) + ' is only ' + units(r.trap - r.from, r.unit) + '.' : 'That piece is ' + units(r.trap, r.unit) + '. Each space on the ruler is one ' + (r.step === 1 ? r.unit : 'step') + '.';
      },
      how: function (G) { var r = G.r; return r.twin ? ['Look at the top piece: where it starts, where it ends.', { at: 1, say: 'Cut the new sub just as long.' }] : ['Put the knife where the sub starts.', { at: 1, say: 'Now slide it along the sub. Every space counts.' }]; },
      lesson: function (G) {
        var r = G.r, w = Math.floor(r.len + 1e-6), rest = Math.round((r.len - w) / r.step), many = Math.round(1 / r.step), start = r.start > 0 ? 'The sub starts at the ' + fmt(r.start) + ', not at 0!' : 'This sub starts at 0.', at2 = 1 + (rest && w ? 1 : 0);
        if (r.twin) return ['The top piece starts at the ' + fmt(r.from) + ', not at 0. Count the spaces: ' + list(w) + (rest ? ' and a bit' : '') + '.', { at: at2, say: 'The new sub starts at 0. So ' + units(r.len, r.unit) + ' ends at the ' + fmt(r.len) + '.' }];
        if (r.step === 0.25) return ['Every small step is one fourth of a ' + r.unit + '.', { at: 1, say: w ? '4 steps make 1 whole. So ' + w + (w > 1 ? ' wholes are ' : ' whole is ') + '{' + 4 * w + '/4}.' : 'Count the small steps.' }, { at: at2, say: rest ? 'Do not stop! {' + (4 * w + rest) + '/4} is ' + rest + ' more ' + (rest > 1 ? 'steps' : 'step') + '.' : 'That is {' + 4 * w + '/4}.' }];
        if (rest) return [start + ' The knife goes there first.', { at: 1, say: w ? 'Wholes first: ' + list(w) + '.' : 'Now the small marks.' }, { at: at2, say: r.step === 0.5 ? 'Then one small mark more. That is the half!' : 'Then ' + rest + ' small ' + (rest > 1 ? 'marks' : 'mark') + ' more. Each is one of ' + many + '.' }];
        return [start + ' The knife goes there first.', { at: 1, say: 'Count the spaces, not the lines: ' + list(w) + '.' }, { at: 2, say: w + (w > 1 ? ' spaces' : ' space') + ', so ' + units(r.len, r.unit) + '. It ends at the ' + fmt(r.cut) + '.' }];
      },
      steps: function (G, slip) {
        var r = G.r, to = function (v) { return { drag: 'knife', toXY: [TX + v / r.max * TW, KY] }; }, w = Math.floor(r.len + 1e-6), out = []; if (slip) return [to(r.trap)];
        if (G.demo) { out.push(to(r.start)); if (w && w < r.len) out.push(to(r.start + w)); } return out.concat([to(r.cut)]);
      },
      check: function (r, d) { return d.k === r.cut; }, trap: function (r, d) { return d.k === r.trap; },
      ready: function (r, d) { return !!d.moved && d.k > r.start && d.k <= r.end; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, who = X.index % 6, V = K.view(X, 0, 24, 100, 96, 3, true), E = K.view(X, 0, 24, 100, 96, 14, true), run = 0, act = 0, eaten = 0, tail = 0, mood = 'look', slid = 0, piled = 0, burp = false, lift = 0, goal = 99;
        var at = function (v) { return TX + v / r.max * TW; }, u = TW / r.max, live = function () { return X.started() && !X.won() && !X.busy; }, fill = function () { return X.PICKS[X.memo.kind] || '🥓'; };
        var css = '<style>@keyframes dljaw{from{transform:rotate(4deg)}to{transform:rotate(34deg)}}</style>';
        // the bites of a piece: wholes and a half bite, or every fourth, or every tenth. ends: where each one ends, words: what is written on it
        var bites = function (len) { var ends = [], words = [], v = 0, b = r.step === 0.5 ? 1 : r.step, n = 0; while (v < len - 1e-6) { var q = Math.min(b, len - v); v = Number((v + q).toFixed(6)); n += 1; ends.push(v); words.push(q < b - 1e-6 ? '½' : String(n)); } return { ends: ends, words: words, whole: r.step === 0.25 ? 4 : r.step === 0.1 ? 10 : 0 }; };
        var tween = function (ms, fn, done) { var me = (run += 1), t0 = null, go; if (fx.calm) { fn(1); if (done) done(); return; } go = function (t) { if (me !== run || !V.sprite.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (done) done(); }; window.requestAnimationFrame(go); };
        var stop = function () { run += 1; act = 0; eaten = 0; tail = 0; slid = 0; mood = 'look'; burp = false; };

        /* ---- pile the filling on: the top of the bun comes down with every tap */
        X.play({ html: '<div style="width:100%;height:100%;border-radius:4cqw"></div>', w: 84, h: 44, x: 50, y: 62, label: 'The open sub. Tap to pile it up.', hand: [56, 66], onTap: function (n) { piled = n; sound(n === 3 ? 'ding' : 'pop'); fx.boom(st, 'splash', 50, 66, { n: 10, size: 0.6, colors: ['#79c257', '#e8503c', '#ffce3a'] }); if (n === 3) { fx.punch(st, 50, 66, 1.05); fx.boom(st, 'star', 50, 60, { n: 14 }); } } });
        /* ---- the knife. It follows the finger anywhere on the sub, the board or the ruler */
        var KN = '<svg viewBox="0 0 12 14" style="width:100%;height:100%;overflow:visible;pointer-events:none"><g data-k="1">' + D.path('M3.600 11h4.800v21q0 3 -2.400 5.200q-2.400 -2.200 -2.400 -5.200z', '#e8eef3', 'stroke="#7d8a96" stroke-width=".5"') + D.path('M4.600 12v19', 'none', 'stroke="#fff" stroke-width=".9"') + D.path('M6 36.800V12', 'none', 'stroke="#b3c0cb" stroke-width=".35"') + D.rect(2.8, 9.6, 6.4, 2.2, '#c9a24a', 0.7) + D.rect(2.9, -2.4, 6.2, 12.6, '#7a4526', 2.4, 'stroke="#43210f" stroke-width=".5"') + D.rect(3.9, -1.2, 1.2, 9.6, '#c98a5e', 0.6) + D.circ(6.4, 1, 0.75, '#f1dcb8') + D.circ(6.4, 6, 0.75, '#f1dcb8') + '</g></svg>';
        var knife = X.g(st.sprite({ id: 'knife', html: KN, w: 12, h: 14, x: at(r.max), y: KY, z: 12, drag: true, kind: 'knife', label: 'The knife. Slide it along the sub. Arrow keys work too.' }));
        // one place on the board for every mark of the ruler, for a tap on the knife and then a tap on a place
        var held = false, z0; for (z0 = 0; z0 <= Math.round(r.max / r.step); z0++) st.zone({ id: 'mark' + z0, x: at(z0 * r.step) - u * r.step / 2, y: 46, w: u * r.step, h: 54, look: 'ghost', showLabel: false, label: 'The mark at ' + fmt(z0 * r.step), layout: 'free', accepts: 'knife', z: 2, onDrop: function (sp, z) { z._remove(sp); if (live()) put(held ? sp.x : z.x + z.w / 2, true); held = false; } }).el.style.opacity = 0;
        var near = function (px) { return Number(Math.max(0, Math.min(r.max, Math.round((px - TX) / TW * r.max / r.step) * r.step)).toFixed(6)); };
        var place = function () { if (!knife.el.classList.contains('sk-held')) { knife.moveTo(at(d.k), KY, { jump: true }); knife.setHome(at(d.k), KY); } };
        var put = function (px, done) { var v = near(px), was = d.k; if (v === was && !act && !done) return; if (act) stop(); d.k = v; d.moved = true; X.wave += 1; if (v !== was) sound('tick'); X.say(X.askFor()); X.draw(); if (done) st.changed(); };
        knife.el.addEventListener('pointermove', function () { if (!knife.el.classList.contains('sk-held') || !live()) return; held = true; put(knife.x); knife.x = at(d.k); knife.y = KY; knife._place(false); });
        knife.el.addEventListener('pointerup', function () { if (held && live()) st.changed(); held = false; place(); });
        knife.el.addEventListener('keydown', function (e) { var dv = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!dv || !live()) return; e.preventDefault(); put(at(d.k + dv * r.step), true); });
        K.touch(st, { x: 0, y: 48, w: 100, h: 50, z: 13, on: live, value: function () { return act ? -1 : d.k; }, want: near, set: function (v) { put(at(v), true); } });

        /* ---- the picture */
        var ruler = function (y, h) {
          var s = D.rect(TX - 4.6, y + 1, TW + 9.2, h, 'rgba(60,25,8,.3)', 1.4) + D.rect(TX - 4.6, y, TW + 9.2, h, '#ffe07a', 1.4, 'stroke="#c99a2a" stroke-width=".5"') + D.rect(TX - 4.6, y + h - 1.6, TW + 9.2, 1.4, '#e9bf4a', 0.6), n = Math.round(r.max / r.step), e = Math.round(1 / r.step), i;
          for (i = 0; i <= n; i++) { var big = i % e === 0, half = e > 2 && i % e === e / 2; s += D.line(at(i * r.step), y + 0.3, at(i * r.step), y + h * (big ? 0.42 : half ? 0.32 : 0.24), '#5b3a10', big ? 0.7 : 0.45); if (big) s += K.txt(at(i * r.step), y + h * 0.86, Math.round(i * r.step), h * 0.42, '#5b3a10'); } return s;
        };
        // hops under the ruler, one for every space from the start of the sub
        var hops = function (a, len, y, words, down) { var b = bites(len), s = '', x = a, w0 = down ? 1 : -1; b.ends.forEach(function (v, i) { var q = a + v, m = (at(x) + at(q)) / 2, gap = at(q) - at(x), hi = Math.min(3.4, gap * 0.5), c = !b.whole ? '#1d6fb8' : Math.floor(i / b.whole) % 2 ? NEXT[who] : KNIT[who][0]; s += D.path('M' + f2(at(x) + 0.5) + ' ' + y + 'Q' + f2(m) + ' ' + f2(y + w0 * hi * 2) + ' ' + f2(at(q) - 0.5) + ' ' + y, 'none', 'stroke="' + c + '" stroke-width=".9"'); if (words) s += D.text(m, y + (down ? hi + 4.4 : -hi - 1.2), b.words[i], Math.min(5, gap * 0.8), P.dark(c, 0.35), 'middle', '#fff4da'); x = q; }); return s; };
        var sizeTag = function (len) { return r.step === 0.25 ? '{' + Math.round(len * 4) + '/4}' : fmt(len); };
        var bubble = function (x, y, t) { return '<g class="k-pop">' + D.rect(x - t.length * 1.6 - 2, y - 4.6, t.length * 3.2 + 4, 8.4, '#fff', 3.6, 'stroke="#c9a27c" stroke-width=".5"') + D.poly([[x - 4, y + 3], [x - 7, y + 7], [x - 0.6, y + 3.4]], '#fff') + K.txt(x, y + 1.7, t, 5.2, '#1f6f55') + '</g>'; };
        var paintEat = function () {
          var s = css, x0 = at(r.start) + tail, piece = d.k - r.start, x1 = at(r.start) + Math.min(eaten, piece) * u, b = bites(Math.max(Math.min(piece, goal), 0));
          if (!X.started()) { E.set(''); return; }
          if (act >= 1 && r.twin) {   // the first twin eats in step with the other one, then lies down where the other one starts
            var ta = Math.min(eaten, r.len), f3 = bites(r.len), xa = at(r.from + ta); s += '<clipPath id="dlt' + X.index + '"><rect x="' + f2(xa) + '" y="20" width="' + f2(at(r.from + r.len) - xa) + '" height="24"/></clipPath><g clip-path="url(#dlt' + X.index + ')"><g transform="translate(0 ' + (RA - 12.4) + ') scale(1 .82)">' + sub(at(r.from), at(r.from + r.len), 0, fill()) + '</g></g>';
            if (act >= 2) s += '<g transform="translate(' + f2(-slid * r.from * u) + ' 0)">' + eater(who, at(r.from), Math.max(xa, at(r.from) + 5), RA + 0.3, { k: 0.8, mood: ta < r.len ? 'eat' : 'yum', stripes: f3.ends.map(function (v) { return v * u; }), marks: f3.words.map(function (t, i) { return f3.ends[i] <= ta + 1e-6 ? t : ''; }), whole: f3.whole }) + '</g>';
          }
          if (act >= 1) {   // the piece in front of the mouth, then the customer
            var a = at(r.start) + Math.min(eaten, piece) * u, c = at(d.k), push = mood === 'full' ? 12 : 0; if (c - a > 0.3) s += '<g transform="translate(' + push + ' 0)"><clipPath id="dlp' + X.index + '"><rect x="' + f2(a) + '" y="50" width="' + f2(c - a) + '" height="40"/></clipPath><g clip-path="url(#dlp' + X.index + ')">' + sub(at(r.start), at(r.end), SY, fill()) + '</g></g>';
            if (act >= 2) { var short = tail > 0; s += eater(who, Math.min(x0, x1 - 6), Math.max(x1, x0 + 6), RY + 0.4, { mood: mood === 'eat' && eaten >= piece - 1e-6 ? 'yum' : mood, stripes: short ? [] : b.ends.map(function (v) { return v * u; }), marks: short ? [] : b.words.map(function (t, i) { return b.ends[i] <= Math.min(eaten, piece) + 1e-6 ? t : ''; }), whole: b.whole, sign: '', twin: r.twin }); }
            if (burp) s += bubble(Math.min(84, x1 + 6), 48, 'BURP!');
          }
          E.set(s);
        };
        var draw = function () {
          var s = '', step = X.step(), won = X.won(), i;
          if (step < 2) {   // the open sub
            var gap = [13, 8, 4, 0][piled], F = fill(); s += D.rect(4, 46, 92, 44, '#a9632f', 4) + D.rect(4, 44.4, 92, 44, '#e6b579', 4) + D.rect(5.4, 45.8, 89.2, 41, '#f0c791', 3.4) + '<g transform="translate(-2 ' + (-18 + 0) + ') scale(1.04 1.3)">'; s += '</g>';
            var full = sub(14, 86, 0, F), cid = 'dls' + X.index; s += '<g transform="translate(0 56) scale(1 1.5)"><clipPath id="' + cid + 'a"><rect x="0" y="-2" width="100" height="6.6"/></clipPath><clipPath id="' + cid + 'b"><rect x="0" y="4.6" width="100" height="20"/></clipPath><g clip-path="url(#' + cid + 'b)">' + full + '</g><g transform="translate(0 ' + -gap + ')"><g clip-path="url(#' + cid + 'a)">' + full + '</g></g></g>';
            if (step === 1) for (i = 0; i < piled * 5; i++) s += D.pic(F, 20 + (i * 37 % 60), 57 - (i % 3) * 2 - (3 - piled) * 2, 7); V.set(s); E.set(''); return;
          }
          var rest = st.sprites.play; if (rest && rest.y !== 15) { rest.el.style.setProperty('--w', 10); rest.el.style.setProperty('--h', 10); rest.moveTo(50, 15, { jump: true }); }   // the open sub of the warm-up is out of the way
          // the cutting board
          var top = r.twin ? 53 : 49.5; s += D.rect(1.6, top + 1.4, 96.8, 102.4 - top, 'rgba(60,25,8,.35)', 4) + D.rect(1.6, top, 96.8, 102 - top, '#e2ad6e', 4) + D.rect(2.8, top + 1.2, 94.4, 99.6 - top, '#efc48d', 3.2) + D.path('M8 ' + (top + 5) + 'q40 3 84 0M6 98q40 -3 88 .5', 'none', 'stroke="#d9a562" stroke-width=".5"') + ruler(RY, 12.6);
          // the sub, or what is left of it
          if (!act) s += sub(at(r.start), at(r.end), SY, fill()); else if (r.end - d.k > 0.01) s += '<g transform="translate(' + (fx.calm ? 1.6 : lift) + ' 0)"><clipPath id="dlr' + X.index + '"><rect x="' + f2(at(d.k)) + '" y="50" width="80" height="40"/></clipPath><g clip-path="url(#dlr' + X.index + ')">' + sub(at(r.start), at(r.end), SY, fill()) + '</g></g>';
          var show = X.teach >= 1 || X.help;
          if (show && !won) { s += D.line(at(r.start), 54.5, at(r.start), RY + 0.6, '#8a5a2a', 0.7) + D.circ(at(r.start), 54, 2, '#7cc05a') + D.circ(at(r.start) + 0.3, 54, 0.8, '#d9364f'); if (r.start > 0 || X.teach >= 2) s += D.text(at(r.start) + (r.start > 1 * 0 && at(r.start) > 20 ? -3.4 : 3.4), 55.6, 'start', 4.2, '#1f6f55', at(r.start) > 20 ? 'end' : 'start', '#fff4da'); }
          if ((show || won) && d.k > r.start && d.k <= r.end && (d.moved || won)) s += hops(r.start, d.k - r.start, RY + 12.8, X.teach >= 2 || X.help || won, true);
          if (r.twin) {
            s += ruler(RA, 9) + (X.help && !act ? hops(r.from, r.len, RA + 9.2, true, true) : '');
            if (!act) s += '<g transform="translate(0 ' + (RA - 12.4) + ') scale(1 .82)">' + sub(at(r.from), at(r.from + r.len), 0, fill()) + '</g>';
            if (act < 2) s += eater(who, 9, 16, 119.4, { k: 0.78, mood: 'yum' }) + eater(who, 38, 45, 119.4, { k: 0.78, mood: 'look', twin: true, bob: true });
          } else {
            if (act < 2) s += eater(who, 12, 24, 49.8, { mood: 'look', bob: true });
            // the order on a chalk board
            s += D.line(66, 24, 66, 28, '#7a4a2a', 0.6) + D.line(92, 24, 92, 28, '#7a4a2a', 0.6) + D.rect(59, 27, 38, 20.500, '#8a5a2a', 2) + D.rect(60.2, 28.2, 35.6, 18.1, '#2c4a44', 1.4);
            if (r.step === 0.25) s += D.frac(70, 36.6, Math.round(r.len * 4), 4, 6.6, '#ffffff') + K.txt(85, 36.4, 'of a', 4.2, '#ffe9a8') + K.txt(85, 41.4, r.unit, 4.6, '#ffe9a8'); else s += K.txt(78, 38.4, fmt(r.len), 10, '#ffffff') + K.txt(78, 44, r.unit + (r.len === 1 ? '' : r.unit === 'inch' ? 'es' : 's'), 4.6, '#ffe9a8');
          }
          V.set(s); paintEat(); place(); if (X.started()) X.go(r.twin ? [79, 111, 38, 13] : [50, 111, 60, 13], 'Chop!'); if (X.demo && st.game) st.game.checkButton.disabled = !(d.moved && d.k > r.start && d.k <= r.end);   // in a lesson the hand presses the same button
          if (won || act >= 2) knife.hide(); else if (X.started()) knife.show();
        };
        // chop, then eat bite by bite. to: how far it gets, after: what comes then
        var meal = function (to, after) {
          var b = bites(to), n = b.ends.length, bt = r.step === 0.25 ? 210 : r.step === 0.1 ? 110 : 330, seen = 0, g = knife.el.querySelector('[data-k]'); act = 1; goal = to; eaten = 0; tail = 0; mood = 'look'; sound('chop'); fx.boom(st, 'dust', at(d.k), SY + 12, { n: 12, colors: ['#f8d08a', '#79c257', '#fff6dc'] });
          if (g && g.animate && !fx.calm) g.animate([{ transform: 'translateY(-7px)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0px)' }], { duration: 260 });
          tween(420, function (k) { lift = 1.6 * k; }, function () {
            act = 2; mood = 'eat'; draw();
            tween(n * bt, function (k) { eaten = to * k; var c = b.ends.filter(function (v) { return v <= eaten + 1e-6; }).length; if (c > seen) { seen = c; sound(c % 2 ? 'chop' : 'pop'); fx.boom(st, 'dust', at(r.start + eaten) + 6, RY - 2, { n: 5, size: 0.7, colors: ['#f8d08a', '#79c257', '#e8503c'] }); } paintEat(); }, function () { eaten = to; act = 3; after(); });
          });
        };
        return {
          draw: draw,
          point: function () { if (act || !(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; return d.k !== r.cut ? [at(d.k) + 1, KY + 3] : null; },
          miss: function () {
            var got = d.k - r.start, over = got > r.len; X.say('Chomp, chomp, chomp!');
            meal(r.twin ? Math.max(got, r.len) : over ? r.len : got, function () {
              mood = r.twin ? 'sad' : over ? 'full' : 'sad'; sound('no'); draw();
              var say = function () { X.say(r.twin ? (over ? 'Oops! Now I am longer than my twin.' : 'No fair! My twin is longer.') : over ? 'I am full! That was more than ' + sizeTag(r.len) + '.' : 'Only ' + sizeTag(got) + '! My tummy wants ' + sizeTag(r.len) + '.'); };
              say(); if (r.twin) tween(700, function (k) { slid = k; draw(); });
              X.later(4600, function () { stop(); X.say(X.askFor()); });
            });
          },
          win: function () {
            X.say('Chomp, chomp, chomp!'); if (!X.demo) SHELF[X.index] = [who, r.len * u, bites(r.len).ends.map(function (v) { return v * u; }), bites(r.len).whole, r.twin];
            meal(r.len, function () {
              mood = 'yum'; sound('ding'); X.say(r.twin ? 'Look! Twins again!' : 'Yum! ' + sizeTag(r.len) + ', and not a crumb more.'); draw(); fx.boom(st, 'star', at(r.start + r.len) + 4, RY - 14, { n: 12 });
              if (r.twin) { tween(800, function (k) { slid = k; draw(); }, function () { sound('yes'); fx.boom(st, 'confetti', 40, 60, { n: 30 }); }); return; }
              X.sk.after(1300, function () { sound('toot'); tween(620, function (k) { var e = 1 - Math.pow(1 - k, 3) * Math.cos(k * 14); tail = Math.max(0, r.len * u - 9) * Math.min(1.12, e); paintEat(); }, function () { burp = true; X.say('Boing! Excuse me.'); sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'splash', at(r.start + r.len) + 10, 58, { n: 12, size: 0.7, colors: ['#79c257', '#ffce3a', '#e8503c'] }); paintEat(); }); });
            });
            if (X.index === X.total - 1 && !X.demo) X.sk.after(3600, function () { fx.finale(X); });
          }
        };
      }
    });
  });
})();
