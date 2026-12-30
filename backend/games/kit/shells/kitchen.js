/* Sidekick game shell: kitchen. Order Up, the hottest little diner in town. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Every guest wants to toast a snack with their own hot breath. The order says how much of the dish must be hot: 1/2 of the pizza. The child's dish is cut
   into other parts and just as big. A finger lays hot peppers on the slices, frosts the cake or fills the glass with hot sauce. Serve it, the guest gulps it
   down, turns red, and breathes fire: the more of the dish was hot, the longer the flame. The snack stands at exactly the fraction on the order. The same amount
   toasts it. Too little leaves it cold, too much burns it to a crisp.
     order: [1, 2], parts: 4, ans: 2, trap: 3      the amount asked for (a fraction), how many equal parts the dish has (2 to 10), how many of them to cover
     ask                                           your own order sentence, or one per dish: { pizza: '...', smoothie: '...', cake: '...' } (then `order` is optional)
   The dishes take turns. The dish changes the food and the picture, never the math.
   Help fades: with teach 2 the coals under the snack light up with every part, up to teach 1 the picture of the order is filled in, then only its cuts are shown until a miss.
   Round keys: the ones above, teach, why, win, say, hint or hints, tag.   Game keys: title, emoji, premise, outro, hint or hints, tag, guests (emoji), snacks (six emoji),
   dishes (which of 'pizza', 'smoothie', 'cake'), play (false: no warm-up), rounds (3 to 6). The last round may be { alt: [...] } and needs an answer of 2 parts or more. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, fail = K.fail, str = K.str, INK = '#4a1c04', RED = '#d9362b', HOT = '#ff5a1f', NIGHT = '#22254f';
  var n2 = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var X0 = 22, L = 64, FY = 42.6, MAT = 49.4;   // the flame: from 0 at X0 to a whole dish at X0 + L

  K.look('kitchen', { world: 'none|none|0||wood|0', host: '🐭', fx: 'whoosh', art: function (p) {
    var H = p.T, t = p.top, w = P.grad(['#e9604f', '#d8453c', '#c23a35']), n = P.grad(['#171a40', '#2b2f69', '#5a3f7f', '#b5607c']), b = P.grad(['#fff2d6', '#ffe3b0', '#f7cf8c']), s = w.def + n.def + b.def + D.rect(0, 0, 100, H, w.url), i, j, r = 9;
    for (j = 0; j < 4; j++) for (i = 0; i < 9; i++) s += D.rect(i * 12.5 - (j % 2 ? 6.2 : 0) + 0.3, 1 + j * 6.4, 11.9, 5.8, '#ffffff', 1, 'opacity="' + (0.05 + ((i * 7 + j * 5) % 4) * 0.025) + '"');
    // the sign outside the kitchen door
    s += '<g>' + D.text(24, t - 4.2, 'Order Up!', 7.4, '#fff1b8', 'middle', '#ff8a3c') + '</g>' + D.line(5, t - 1.6, 43, t - 1.6, '#ffd76a', 0.7) + D.circ(24, t - 7, 19, '#ffd76a', 'opacity=".10"');
    // the long window, and the town at night
    s += D.rect(1.5, t + 23, 97, 28, '#8a4a22', 2) + D.rect(3, t + 24.4, 94, 26, n.url, 1);
    for (i = 0; i < 34; i++) { r = (r * 57 + 23) % 211; s += D.circ(4 + (r * 7) % 92, t + 25.5 + (r % 17), 0.16 + (r % 3) * 0.12, '#fff', 'opacity=".75"'); } s += D.circ(74, t + 31, 3.6, '#fff3cf') + D.circ(75.6, t + 30.2, 3.1, '#2a2d66');
    for (i = 0; i < 12; i++) { r = (r * 57 + 23) % 211; j = 5 + r % 9; s += D.rect(3 + i * 7.9, t + 50 - j, 7.4, j, i % 2 ? '#1b1d47' : '#232556', 0.4) + (r % 3 ? D.rect(5 + i * 7.9, t + 51.5 - j, 1.3, 1.6, '#ffd76a', 0.2) : '') + (r % 2 ? D.rect(8 + i * 7.9, t + 53.6 - j, 1.3, 1.6, '#ffd76a', 0.2) : ''); }
    // the counter
    s += D.rect(0, t + 48.6, 100, H, b.url) + D.rect(0, t + 48.6, 100, 2.2, '#fff8ea') + D.rect(0, t + 50.6, 100, 0.6, '#c98a4a', 0, 'opacity=".5"');
    for (i = 0; i < 20; i++) for (j = 0; j < 13; j++) if ((i + j) % 2) s += D.rect(i * 5, t + 58 + j * 5, 5, 5, '#e9604f', 0, 'opacity="' + n2(0.05 + 0.1 * Math.min(1, Math.abs(i - 9.5) / 10) * (0.4 + j / 13)) + '"');
    s += '<ellipse cx="50" cy="' + (t + 84) + '" rx="52" ry="30" fill="#fffaf0" opacity=".45"/>';
    return s;
  } });

  /* ------------------------------------------------ food */
  var rad = function (a) { return a * Math.PI / 180; }, at = function (r, a) { return [r * Math.cos(rad(a)), r * Math.sin(rad(a))]; };
  var sector = function (r, a0, a1) { if (a1 - a0 >= 359.9) return 'M' + r + ' 0A' + r + ' ' + r + ' 0 1 1 ' + (-r) + ' 0A' + r + ' ' + r + ' 0 1 1 ' + r + ' 0Z'; var p = at(r, a0), q = at(r, a1); return 'M0 0L' + n2(p[0]) + ' ' + n2(p[1]) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + n2(q[0]) + ' ' + n2(q[1]) + 'Z'; };
  var chili = function (x, y, s, turn) { return '<g transform="translate(' + n2(x) + ' ' + n2(y) + ') rotate(' + (turn || 0) + ') scale(' + n2(s) + ')"><path d="M-2.600 -.9q1.600 -.9 2.800 .1 1.300 1.200 3.100 1.100 -1 1.500 -3.200 1.200 -2.500 -.3 -2.700 -2.400z" fill="' + RED + '" stroke="#8f1717" stroke-width=".3"/><path d="M-1.500 -.7q1.200 -.3 1.800 .5" fill="none" stroke="#ff9d86" stroke-width=".4" stroke-linecap="round"/><path d="M-2.700 -.9q-.8 -.4 -.9 -1.300" fill="none" stroke="#3f9a4a" stroke-width=".7" stroke-linecap="round"/></g>'; };
  // one slice, drawn around the middle. Slices start at the top and go round like a clock
  var slice = function (i, n, R, on, gone, more) {
    var a0 = -90 + i * 360 / n, a1 = a0 + 360 / n, span = a1 - a0, cut = ' stroke="#fff7e6" stroke-width="' + n2(R * 0.04) + '" stroke-linejoin="round"', out;
    if (gone) return '<path d="' + sector(R * 0.96, a0, a1) + '" fill="#f1e4cc" opacity=".5"/>' + D.circ(at(R * 0.5, a0 + span * 0.4)[0], at(R * 0.5, a0 + span * 0.4)[1], 0.5, '#d98f3c') + D.circ(at(R * 0.72, a0 + span * 0.7)[0], at(R * 0.72, a0 + span * 0.7)[1], 0.4, '#d98f3c');
    out = '<path d="' + sector(R, a0, a1) + '" fill="#cf7f31"' + cut + '/><path d="' + sector(n2(R * 0.87), a0, a1) + '" fill="' + (on ? '#ff9a3d' : '#ffe08f') + '"' + cut + '/>';
    if (!on) return out;
    var s = Math.min(0.052 * R, 0.2 * R * Math.sin(rad(Math.min(90, span / 2)))), g = ''; [[0.36, Math.max(1, Math.round(span / 100))], [0.66, Math.max(1, Math.round(span / 48))]].forEach(function (q, z) { for (var k = 0; k < q[1]; k++) { var an = a0 + span * (k + 0.5) / q[1], c = at(R * q[0], an); g += chili(c[0], c[1], s, an + 60 + k * 70 + z * 40); } });
    return out + '<g ' + (more || '') + '>' + g + '</g>';
  };
  var piece = function (x, y, w, h, on, gone, more) {
    if (gone) return D.rect(x + 0.4, y + h * 0.7, w - 0.8, h * 0.3, '#f1e4cc', 0.6, 'opacity=".7"') + D.circ(x + w * 0.35, y + h * 0.86, 0.5, '#c98a4a') + D.circ(x + w * 0.65, y + h * 0.92, 0.4, '#c98a4a');
    var m = Math.min(w, h), k = 0.3, o = D.rect(x + k / 2, y, w - k, h, '#c9823f', 0.9) + D.rect(x + k / 2, y + h * 0.34, w - k, h * 0.16, '#fff0cf') + D.rect(x + k / 2, y + h * 0.66, w - k, h * 0.14, '#fff0cf') + D.rect(x + k / 2, y, w - k, h * 0.2, '#e8ae66', 0.9);
    if (!on) return o; var c = x + w / 2, d = 'M' + n2(x + k / 2) + ' ' + n2(y - h * 0.1) + 'h' + n2(w - k) + 'v' + n2(h * 0.36) + 'q' + n2(-w * 0.1) + ' ' + n2(h * 0.16) + ' ' + n2(-w * 0.24) + ' 0q' + n2(-w * 0.12) + ' ' + n2(h * 0.24) + ' ' + n2(-w * 0.26) + ' 0q' + n2(-w * 0.12) + ' ' + n2(h * 0.12) + ' ' + n2(-w * 0.24) + ' 0q' + n2(-w * 0.1) + ' ' + n2(h * 0.14) + ' ' + n2(-(w - k) + w * 0.74) + ' 0z';
    return o + '<g ' + (more || '') + '>' + D.path(d, '#ff5b45') + D.line(x + 0.9, y - h * 0.02, x + w - 0.9, y - h * 0.02, '#ffb3a0', 0.7) + chili(c + 0.2, y - m * 0.08, Math.min(0.9, m * 0.14), -20) + '</g>';
  };
  // the glass: x is its middle, y its top. 24 wide, 38 tall inside. `lv` parts of n are full
  var glass = function (x, y, n, lv, lines, wob) {
    var w = 23, h = 38, x1 = x - w / 2, yb = y + h, t = yb - h * lv / n, g = P.grad(['#ff8a4a', '#f0432c', '#c9241f']), s = g.def + D.oval(x, yb + 1.4, 13, 1.4, 'rgba(90,40,10,.25)') + D.rect(x1, y - 1.2, w, h + 2.2, 'rgba(255,255,255,.62)', 2.4), k;
    if (lv > 0) s += D.path('M' + n2(x1 + 0.7) + ' ' + n2(t) + 'q' + n2(w / 4) + ' ' + n2((wob || 0) - 0.3) + ' ' + n2(w / 2 - 0.7) + ' 0t' + n2(w / 2 - 0.7) + ' 0V' + n2(yb - 1.8) + 'q0 1.800 -1.800 1.800H' + n2(x1 + 2.5) + 'q-1.800 0 -1.800 -1.800z', g.url) + D.oval(x, t, w / 2 - 0.8, 0.9, '#ffb07a') + D.circ(x - 4, t + Math.min(4, h * lv / n - 1.6), 0.7, '#ffd0a8', 'opacity=".8"') + D.circ(x + 5, t + Math.min(7, h * lv / n - 1.2), 0.5, '#ffd0a8', 'opacity=".8"');
    for (k = 1; k < n; k++) s += D.line(x1 + 0.8, yb - h * k / n, x1 + (lines ? w - 0.8 : 6), yb - h * k / n, INK, 0.45, 'opacity="' + (lines ? '.5' : '.75') + '"');
    return s + D.path('M' + n2(x1) + ' ' + n2(y - 1.6) + 'V' + n2(yb - 1.4) + 'q0 2.400 2.400 2.400h' + n2(w - 4.8) + 'q2.400 0 2.400 -2.400V' + n2(y - 1.6), 'none', 'stroke="#ffffff" stroke-width="1.4"') + D.path('M' + n2(x1) + ' ' + n2(y - 1.6) + 'V' + n2(yb - 1.4) + 'q0 2.400 2.400 2.400h' + n2(w - 4.8) + 'q2.400 0 2.400 -2.400V' + n2(y - 1.6), 'none', 'stroke="#8fb3bd" stroke-width=".5"') + D.rect(x1 + 2, y + 1, 1.2, h * 0.6, '#ffffff', 0.6, 'opacity=".7"');
  };
  // dragon fire: narrow at the mouth, wide and wild at the end. The longest tongue ends at exactly x + len
  var flame = function (x, y, len, t, w) {
    w = w || Math.min(7, 1.4 + len * 0.16); var g = P.grad(['#fff3b0', '#ffd23f', '#ff9a1f', '#ff5a1f', '#e02d1b'], 'flat'), q = function (k) { return Math.sin(t * 11 + k * 1.7); }, s = '';
    var tongue = function (c, W, e0, o) {
      var up = [], dn = [], i, m = 3, a = Math.max(0.35, 1 - 10 / Math.max(12, len)), e = x + len * e0, bx = x + len * e0 * a, d = 'M' + n2(x) + ' ' + n2(y - 0.6) + 'Q' + n2(x + len * 0.3) + ' ' + n2(y - W * 0.45) + ' ' + n2(bx - (bx - x) * 0.18) + ' ' + n2(y - W * (0.95 + q(o) * 0.08)), tip = e - bx;
      d += 'Q' + n2(bx + tip * 0.2) + ' ' + n2(y - W * 1.1) + ' ' + n2(bx + tip * (0.62 + q(o + 1) * 0.1)) + ' ' + n2(y - W * (1.3 + q(o + 2) * 0.14)) + 'Q' + n2(bx + tip * 0.3) + ' ' + n2(y - W * 0.62) + ' ' + n2(bx + tip * 0.44) + ' ' + n2(y - W * 0.42);
      d += 'Q' + n2(bx + tip * 0.7) + ' ' + n2(y - W * 0.42) + ' ' + n2(e) + ' ' + n2(y + q(o + 3) * W * 0.12) + 'Q' + n2(bx + tip * 0.62) + ' ' + n2(y + W * 0.22) + ' ' + n2(bx + tip * 0.4) + ' ' + n2(y + W * 0.46);
      d += 'Q' + n2(bx + tip * 0.6) + ' ' + n2(y + W * 0.66) + ' ' + n2(bx + tip * (0.72 + q(o + 4) * 0.1)) + ' ' + n2(y + W * (1.16 + q(o + 5) * 0.12)) + 'Q' + n2(bx + tip * 0.1) + ' ' + n2(y + W * 1.12) + ' ' + n2(bx - (bx - x) * 0.18) + ' ' + n2(y + W * (0.9 + q(o + 6) * 0.08)) + 'Q' + n2(x + len * 0.3) + ' ' + n2(y + W * 0.45) + ' ' + n2(x) + ' ' + n2(y + 0.6) + 'Z';
      return D.path(d, c);
    };
    s = g.def + D.oval(x + len * 0.55, y, len * 0.55 + 4, w * 2, '#ff9a3c', 'opacity=".2"') + tongue(g.url, w, 1, 0) + tongue('#ffd23f', w * 0.62, 0.86, 2) + tongue('#fff6c4', w * 0.32, 0.7, 4);
    for (var i = 0; i < Math.floor(len / 14); i++) s += D.circ(x + len * (0.4 + 0.16 * i) + (t * 40 + i * 9) % 12, y - w * (1.3 + 0.3 * q(i)) * (i % 2 ? 1 : -0.9), 0.5, '#ffd23f');
    return s;
  };
  var chef = function (x, y, burnt, mood) { return '<g transform="translate(' + x + ' ' + y + ')">' + D.oval(0, 0.2, 4.4, 0.8, 'rgba(60,20,0,.3)') + D.path('M-3.600 0q-.4 -4.600 3.600 -4.600t3.600 4.600z', '#ffffff', 'stroke="#d8c7b4" stroke-width=".25"') + D.circ(-3.4, -8.8, 2.1, '#a9a3b5') + D.circ(3.4, -8.8, 2.1, '#a9a3b5') + D.circ(-3.4, -8.8, 1.2, '#f4b6c2') + D.circ(3.4, -8.8, 1.2, '#f4b6c2') + D.oval(0, -6.4, 3.8, 3.3, '#c2bccd') + P.face(0, -6.9, 0.62, mood) + D.oval(0, -5.7, 0.55, 0.4, '#e4738a') + (burnt ? D.path('M-2.400 -9.600q-.8 -2.600 .6 -3.200l.6 -1.500 .9 1 .8 -1.700 .8 1.700 1.100 -.6q1.200 1.600 .2 4.300z', '#3a3238') + D.circ(0.6, -16, 0.8, '#8d8792', 'opacity=".6"') : D.rect(-2.5, -11.6, 5, 2.4, '#ffffff', 0.4, 'stroke="#d8c7b4" stroke-width=".25"') + D.path('M-2.500 -11.400q-2.200 -1.200 -.9 -3 1.300 -1.300 2.100 -.6 1.300 -1.500 2.600 0 1.500 -.6 2.200 .8 .7 1.700 -1 2.800z', '#ffffff', 'stroke="#d8c7b4" stroke-width=".25"')) + '</g>'; };
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!X.stage.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); if (step(k) === false) return; if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };

  var ALL = ['pizza', 'smoothie', 'cake'], GUESTS = ['🐰', '🐻', '🐸', '🦉', '🐷', '🐶'], NAMES = { '🐰': 'Bunny', '🐻': 'Bear', '🐸': 'Frog', '🦉': 'Owl', '🐷': 'Pig', '🐶': 'Pup', '🐱': 'Cat', '🐼': 'Panda', '🦊': 'Fox', '🐯': 'Tiger', '🦁': 'Lion', '🐨': 'Koala' };
  var SNACK = { '🍡': 'dumplings', '🌽': 'corn', '🍤': 'a shrimp', '🥨': 'a pretzel', '🧇': 'a waffle', '🍞': 'bread' }, UNIT = { pizza: ['slice', 'slices'], smoothie: ['part', 'parts'], cake: ['piece', 'pieces'] };
  var F = function (a, b) { return '{' + a + '/' + b + '}'; };

  S.shell.add('kitchen', function (spec) {
    var menu = ALL.filter(function (d) { return !Array.isArray(spec.dishes) || spec.dishes.indexOf(d) >= 0; }); if (!menu.length) fail('kitchen', '`dishes` must name pizza, smoothie or cake');
    var guests = Array.isArray(spec.guests) && spec.guests.length ? spec.guests : GUESTS, M = { kind: 0, done: [], now: 0 };
    var dishOf = function (G) { return menu[(G.demo && G.o.spot != null ? G.o.spot : G.index) % menu.length]; }, spotOf = function (G) { return G.demo && G.o.spot != null ? G.o.spot : G.index; }, whoOf = function (G) { return guests[spotOf(G) % guests.length]; }, nameOf = function (G) { return NAMES[whoOf(G)] || 'Our guest'; };
    var snackOf = function (G, j) { return G.PICKS[((G.gate || G.memo.kind ? G.memo.kind : M.kind) + (j == null ? spotOf(G) : j)) % G.PICKS.length]; };
    var cfg = {
      picks: ['🌽', '🥨', '🍡', '🧇', '🍤', '🍞'], pickKey: 'snacks', pickLabel: 'Toast this one first', lines: ['What should we toast first?', 'Feed the guest 3 hot peppers!'], intro: 'Pick a snack to toast. Then feed the guest hot peppers.',
      host: '🐭', hostLabel: 'The chef', emoji: '🍽️', done: 'Everything is toasted!', last: 'Last order. You can do it!', askSize: 4.3, cheerAt: [56, 32], height: 122, pickY: 108,
      star: function (G, j) { return snackOf(G, j); },
      read: function (o, nm) {
        var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, no = function (t) { fail('kitchen', nm + ' ' + t); };
        if (!whole(o.parts) || o.parts < 2 || o.parts > 10) no('needs `parts` from 2 to 10');
        if (!whole(o.ans) || o.ans < 1 || o.ans > o.parts) no('needs `ans` from 1 to `parts`');
        if (!whole(o.trap) || o.trap < 1 || o.trap > o.parts || o.trap === o.ans) no('needs a `trap` from 1 to `parts` that is not the answer');
        if (/last/.test(nm) && o.ans < 2) no('can be won with one lucky tap: use an answer of 2 parts or more');
        if (o.order != null && !(Array.isArray(o.order) && whole(o.order[0]) && whole(o.order[1]) && o.order[0] >= 1 && o.order[1] >= o.order[0] && o.order[1] <= 12)) no('has an `order` that is not [a, b]');
        if (o.order == null && o.ask == null) no('needs an `order` like [1, 2], or an `ask` sentence');
        if (o.order != null && o.ask == null && o.order[0] * o.parts !== o.ans * o.order[1]) no(': ' + o.order[0] + '/' + o.order[1] + ' of ' + o.parts + ' parts is not ' + o.ans + ' parts');
        return { n: o.parts, ans: o.ans, trap: o.trap, a: o.order ? o.order[0] : o.ans, b: o.order ? o.order[1] : o.parts, order: !!o.order };
      },
      data: function (G) { var on = [], i; for (i = 0; i < G.r.n; i++) on.push(0); return { on: on, c: 0 }; },
      say: function (G) { return { pizza: 'Slide over the slices to lay on hot peppers.', smoothie: 'Slide up the glass to fill it with hot sauce.', cake: 'Slide over the cake to spread hot frosting.' }[dishOf(G)]; },
      ask: function (G) { var r = G.r, f = F(r.a, r.b), t = nameOf(G) + ' wants to toast ' + (SNACK[snackOf(G)] || 'a snack') + '. '; return t + { pizza: 'Make ' + f + ' of the pizza hot!', smoothie: 'Fill the glass ' + f + ' full!', cake: 'Make ' + f + ' of the cake hot!' }[dishOf(G)]; },
      action: 'Serve!',
      win: function (G) { var r = G.r; return r.order ? 'Just right! ' + F(r.a, r.b) + (r.a === r.ans && r.b === r.n ? '.' : ' is the same as ' + F(r.ans, r.n) + '.') : 'Just right!'; },
      why: function (G) { var r = G.r; return (r.trap > r.ans ? 'That is too much. ' : 'That is not enough. ') + 'Cover the same amount as on the order.'; },
      how: function (G) { var r = G.r, d = dishOf(G); return ['The left one is the order. Make ours just as hot.', { at: Math.max(1, r.ans - 1), say: 'Ours has smaller ' + UNIT[d][1] + ', so it takes more of them.' }]; },
      lesson: function (G) {
        var r = G.r, k = r.n / r.b, u = UNIT[dishOf(G)], us = function (v) { return v + ' ' + u[v === 1 ? 0 : 1]; }; if (!r.order || k % 1 || k < 2) return null;
        return [F(r.a, r.b) + ' means: ' + r.b + ' equal parts, and we want ' + r.a + '.', { at: 1, say: 'Ours has ' + us(r.n) + '. So 1 of the ' + r.b + ' parts is ' + us(k) + '.' }, { at: r.ans, say: (r.a > 1 ? r.a + ' of those is ' + us(r.ans) + '. ' : us(r.ans) + '. ') + 'The same amount!' }];
      },
      steps: function (G, slip) { var c = slip ? G.r.trap : G.r.ans, out = [], i; if (dishOf(G) === 'smoothie') return [{ tap: 'pour', times: c }]; for (i = 0; i < c; i++) out.push({ tap: 'p' + i }); return out; },
      check: function (r, d) { return d.c === r.ans; }, trap: function (r, d) { return d.c === r.trap; }, ready: function (r, d) { return d.c > 0; },
      scene: function (X) { var G = X.G, o = X.G.o; return scene(X, { M: M, dish: dishOf(G), who: whoOf(G), snack: function (j) { return snackOf(G, j); }, spot: spotOf(G), guests: guests, ask: o.ask }); }
    };
    // one order sentence per dish
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [], per = function (o, i) { return o && o.ask && typeof o.ask === 'object' ? Object.assign({}, o, { ask: str(o.ask[menu[i % menu.length]]) }) : o; };
    rounds = rounds.map(function (o, i) { return o && Array.isArray(o.alt) ? Object.assign({}, o, { alt: o.alt.map(function (q) { return per(q, i); }) }) : per(o, i); });
    var full = Object.assign({}, spec, { rounds: rounds }), def = K.build('kitchen', full, cfg), own = def.demo, last = rounds.length - 1; rounds = full.rounds; var flat = rounds.slice(0, last).concat((rounds[last] || {}).alt || [rounds[last]]), key = function (a, b, n) { return a + '/' + b + '/' + n; };
    var asked = flat.map(function (o) { return o && o.order ? key(o.order[0], o.order[1], o.parts) : ''; });
    // the order of a lesson: the same dish, other numbers that this game does not ask
    def.demo = function (i, easy) {
      var o = i < last ? rounds[i] : flat[flat.length - 1], many = !easy && o.order && o.order[0] > 1, list = !o.order || (o.parts / o.order[1]) % 1 ? [] : many ? [[2, 3, 6], [3, 4, 8], [2, 3, 9], [2, 5, 10], [2, 4, 8]] : [[1, 2, 6], [1, 3, 9], [1, 4, 8], [1, 2, 4], [1, 2, 10]];
      var v = list.filter(function (q) { return asked.indexOf(key(q[0], q[1], q[2])) < 0; })[0]; if (!v) { M.spot = i; return own(i, easy); }
      var c = v[0] * v[2] / v[1], q = { order: [v[0], v[1]], parts: v[2], ans: c, trap: c === v[2] - 1 ? c - 1 : c + 1, spot: i, hint: 'Cover the same amount.' }; return K.build('kitchen', Object.assign({}, full, { rounds: [q, q, q], example: q, snacks: spec.snacks }), cfg).demo(0, easy);
    };
    return def;
  });

  var scene = function (X, o) {
    var r = X.r, st = X.stage, d = X.d, M = o.M, n = r.n, dish = o.dish, won = false, VL = K.view(X, 0, 24, 100, 40, 3, true), VD = K.view(X, 0, 60, 100, 62, 4), VF = K.view(X, 0, 24, 100, 40, 12, true), taps = 0, act = null, fresh = {}, finger = null, guide = false, time = 0, i;
    var CY = 83, R = 20, PX = 74, OX = 26, GY = 63.5, TX = X0 + L * r.a / r.b, ty = function () { return X.teach >= 1 || X.help || X.won(); }, live = function () { return X.started() && !X.won(); }, busy = function () { return !!act; };
    var guest = st.sprite({ id: 'guest', emoji: o.who, size: 16, x: 12, y: 38, z: 6, float: true, label: 'The guest' }), big = X.gate ? st.sprite({ emoji: o.who, size: 27, x: 26, y: 66, z: 6, float: true, label: 'The guest' }) : null, face = function (sp, m) { var c = sp && sp.el.querySelector('.lk-ch'); if (c) c.setAttribute('data-m', m); };
    guest.el.style.pointerEvents = 'none'; if (big) big.el.style.pointerEvents = 'none';

    /* ---------- the counter with the snack: how far the fire goes */
    var lane = function () {
      var s = '', k, c = act ? act.lit : X.teach >= 2 || X.help ? d.c : 0, u = L / n, k2 = act && act.end, item = act && act.end ? act.good ? 'good' : act.c / n > r.a / r.b ? 'burnt' : 'cold' : '', bob = item === 'cold' ? 'class="k-shake"' : item === 'good' ? 'class="k-bob"' : '';
      M.done.forEach(function (e, j) { if (!e) return; var x = 40 + j * 9.6; s += D.line(x, 24.6, x, 27, '#8a4a22', 0.4) + D.pic(e, x, 30, 6); });
      // the coals: a bar as long as a whole dish would reach
      s += D.rect(X0 - 0.8, MAT - 0.7, L + 1.6, 5.2, '#6b2f16', 1.4) + D.rect(X0, MAT, L, 3.8, '#3a1a12', 0.7); for (k = 0; k < n; k++) s += k < c ? D.rect(X0 + k * u + 0.2, MAT + 0.2, u - 0.4, 3.4, k % 2 ? '#ff8a2b' : '#ff6a1f', 0.6) + D.rect(X0 + k * u + 0.6, MAT + 0.5, u - 1.2, 0.9, '#ffe08a', 0.4, 'opacity=".8"') : D.rect(X0 + k * u + 0.2, MAT + 0.2, u - 0.4, 3.4, '#5a2f22', 0.6);
      // the snack on its stick, with the fraction of the order at its foot
      s += D.line(TX, 38, TX, MAT + 4, '#d9a05c', 1.1) + '<g ' + bob + (item === 'burnt' ? ' style="filter:brightness(.22) saturate(.4)"' : item === 'good' ? ' style="filter:sepia(.35) saturate(1.6)"' : '') + '>' + D.pic(o.snack(), TX, 37.6, 11) + '</g>';
      if (item === 'burnt') s += P.face(TX, 37, 0.8, 'sad', '#ffffff'); if (item === 'cold') s += D.text(TX + 7, 33.6, 'brr', 4, '#9fdcff', 'middle', NIGHT); if (item === 'good') s += P.glow(TX, 37.6, 12, '#ffe27a', 0.55);
      if (r.order) s += D.rect(TX - 4, MAT + 3.9, 8, 8.6, '#fffaf0', 1.2, 'stroke="' + INK + '" stroke-width=".4"') + D.frac(TX, MAT + 7.4, r.a, r.b, 3.5, INK);
      if (k2 && r.order && !(r.b === n)) { var ex = X0 + L * act.c / n; if (Math.abs(ex - TX) > 9) s += D.rect(ex - 4, MAT + 3.9, 8, 8.6, '#ffd9c7', 1.2, 'stroke="' + RED + '" stroke-width=".4"') + D.frac(ex, MAT + 7.4, act.c, n, 3.5, RED); }
      return s + chef(94, 49.4, act && act.end && act.c === n && !act.good, act && act.end && !act.good ? 'wow' : act && act.end ? 'happy' : 'happy');
    };
    var fire = function () { if (!act || !act.len) return act && act.red ? D.oval(12, 38.6, 7.4, 6.8, '#ff2d12', 'opacity="' + n2(act.red * 0.5) + '"') : ''; return D.oval(12, 38.6, 7.4, 6.8, '#ff2d12', 'opacity=".35"') + flame(13.4, FY, X0 - 13.4 + act.len, time); };

    /* ---------- the order (left or on top) and our dish, both the same size */
    var MIN = dish === 'cake' ? { y: 66, h: 13 } : null, CK = { y: 90, h: 17 }, partAt = function (x, y) {
      if (dish === 'pizza') { var dx = x - PX, dy = y - CY, q = Math.hypot(dx, dy); if (q > R + 2.5 || q < 1) return -1; return Math.floor(((Math.atan2(dy, dx) * 180 / Math.PI + 90 + 360) % 360) / (360 / n)) % n; }
      if (dish === 'cake') return y < CK.y - 6 || y > CK.y + CK.h + 5 || x < X0 || x >= X0 + L ? -1 : Math.floor((x - X0) / (L / n)); return -1;
    }, mid = function (k) { if (dish === 'pizza') { var p = at(R * 0.62, -90 + (k + 0.5) * 360 / n); return [PX + p[0], CY + p[1]]; } if (dish === 'cake') return [X0 + (k + 0.5) * L / n, CK.y + CK.h / 2]; return [PX - 6, GY + 38 * (1 - (k + 0.5) / n)]; };
    var tag = function (x, y, a, b, c, hot) { return D.rect(x - 6, y - 6.4, 12, 13.4, hot ? '#fff1d0' : '#ffffff', 2, 'stroke="' + (hot ? HOT : '#d9b98a') + '" stroke-width=".6"') + D.frac(x, y, a, b, 5.4, c); };
    var plate = function (x) { return D.oval(x, CY + 1.4, R + 3.4, R + 3, 'rgba(90,40,10,.22)') + D.circ(x, CY, R + 2.6, '#ffffff') + D.circ(x, CY, R + 1.2, '#f4ecdf'); };
    var table = function () {
      var s = '', k, eaten = act && act.eaten, see = ty(), c0 = 'k-pop', eq = X.won() && r.order;
      if (dish === 'pizza') {
        if (r.order) { s += plate(OX) + '<g transform="translate(' + OX + ' ' + CY + ')">'; for (k = 0; k < r.b; k++) s += slice(k, r.b, R, see && k < r.a); s += '</g>' + tag(OX, 114, r.a, r.b, INK); }
        s += plate(PX) + '<g transform="translate(' + PX + ' ' + CY + ')">'; for (k = 0; k < n; k++) s += slice(k, n, R, d.on[k], eaten && d.on[k], fresh[k] && !fx.calm ? 'class="k-pop"' : ''); s += '</g>' + tag(PX, 114, d.c, n, HOT, true);
        if (guide) s += '<path transform="translate(' + PX + ' ' + CY + ')" d="' + sector(R + 1.2, -90, -90 + 360 * r.a / r.b) + '" fill="rgba(255,255,255,.18)" stroke="#2c6fd1" stroke-width="1.1" stroke-dasharray="2.4 1.6"/>';
      } else if (dish === 'cake') {
        if (r.order) { s += D.rect(X0 - 1.4, MIN.y + MIN.h, L + 2.8, 1.8, '#ffffff', 0.9); for (k = 0; k < r.b; k++) s += piece(X0 + k * L / r.b, MIN.y, L / r.b, MIN.h, see && k < r.a); s += tag(11.5, MIN.y + 6.4, r.a, r.b, INK); }
        s += D.rect(X0 - 1.4, CK.y + CK.h, L + 2.8, 2.2, '#ffffff', 1) + D.oval(X0 + L / 2, CK.y + CK.h + 3, L / 2, 1.2, 'rgba(90,40,10,.2)'); for (k = 0; k < n; k++) s += piece(X0 + k * L / n, CK.y, L / n, CK.h, d.on[k], eaten && d.on[k], fresh[k] && !fx.calm ? 'class="k-pop"' : ''); s += tag(11.5, CK.y + 8, d.c, n, HOT, true);
        if (guide) s += D.rect(X0, CK.y - 3.4, L * r.a / r.b, CK.h + 4.4, 'rgba(255,255,255,.18)', 1, 'stroke="#2c6fd1" stroke-width="1.1" stroke-dasharray="2.4 1.6"') + D.line(TX, MIN.y, TX, CK.y + CK.h, '#2c6fd1', 0.6, 'stroke-dasharray="1.4 1.2"');
      } else {
        if (r.order) s += glass(OX, GY, r.b, see ? r.a : 0, true) + tag(OX, 114, r.a, r.b, INK); s += glass(PX - 6, GY, n, eaten ? 0 : d.c, true, finger ? Math.sin(time * 8) : 0) + tag(PX - 6, 114, d.c, n, HOT, true);
        var ly = GY + 38 * (1 - r.a / r.b); if (guide) s += D.line(OX - 13, ly, PX + 7, ly, '#2c6fd1', 0.9, 'stroke-dasharray="2.4 1.6"');
        // the bottle of hot sauce, and the straw that takes some out
        if (pouring || (finger && !act)) s += D.rect(66.9, 61, 2.2, Math.max(1, GY + 38 * (1 - d.c / n) - 61), pouring ? '#f0432c' : 'none', 1); s += (pouring || (finger && !act) ? bottle(82.6, 54.6, -112) : bottle(91, 84, 0)) + '<g opacity="' + (d.c && !eaten ? 1 : 0.35) + '">' + D.path('M75 ' + (GY + 22) + 'L78 ' + (GY - 2.4) + 'l5 -1.600', 'none', 'stroke="#ffffff" stroke-width="2.4"') + D.path('M75 ' + (GY + 22) + 'L78 ' + (GY - 2.4) + 'l5 -1.600', 'none', 'stroke="#58b8c9" stroke-width="1.6"') + '</g>';
      }
      if (eq) s += dish === 'cake' ? D.text(11.5, CK.y - 3.4, '=', 6, INK) : D.text(dish === 'pizza' ? 50 : 47, 117, '=', 9, INK);
      // the thing in the hand
      if (finger && !act) s += dish === 'pizza' ? '<g transform="translate(' + n2(finger[0]) + ' ' + n2(finger[1] - 5) + ') rotate(' + n2(Math.sin(time * 14) * 12) + ')">' + D.path('M-4 -9h8l-1 7.500q-3 1.600 -6 0z', '#8fd0dc', 'stroke="#ffffff" stroke-width=".5"') + D.oval(0, -9, 4.2, 1.3, '#c8edf3') + chili(-1, -9.4, 0.8, 20) + chili(1.6, -9.8, 0.7, -50) + '</g>' : dish === 'cake' ? '<g transform="translate(' + n2(finger[0]) + ' ' + n2(finger[1]) + ') rotate(24)">' + D.rect(-2.4, -9, 4.8, 9.4, '#dfe8ec', 1.4, 'stroke="#9fb0b8" stroke-width=".3"') + D.path('M-2.800 -2q2.800 -1.800 5.600 0l-.4 2.800q-2.400 1.400 -4.800 0z', '#ff5b45') + D.rect(-1.3, -17, 2.6, 8.4, '#8a4a22', 1.2) + '</g>' : '';
      return s;
    };
    var bottle = function (x, y, a) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + (a ? '' : D.oval(0, 11.6, 6.4, 1.1, 'rgba(90,40,10,.25)')) + D.path('M-1.500 -14h3v5.400q4.400 1.600 4.400 6v11.400q0 2 -2 2h-7.800q-2 0 -2 -2V-2.600q0 -4.400 4.400 -6z', '#e5392b', 'stroke="#9d1c17" stroke-width=".4"') + D.rect(-1.9, -16.4, 3.8, 3, '#3f9a4a', 0.8) + D.rect(-5.9, -1, 11.8, 8.4, '#fff4d6') + chili(0, 2.6, 1.3, -10) + D.line(-4.2, -3.6, -4.2, 9, '#ff9d86', 0.7, 'opacity=".7"') + '</g>'; };

    /* ---------- hands */
    var tell = function () { X.wave += 1; act = null; guide = false; X.say(X.askFor()); face(guest, 'idle'); }, count = function () { d.c = d.on.reduce(function (a, b) { return a + b; }, 0); d.moved = d.c > 0; };
    var set = function (k, v) { if (k < 0 || k >= n || d.on[k] === v) return false; d.on[k] = v; count(); fresh = {}; if (v) fresh[k] = 1; var m = mid(k); sound(v ? 'pop' : 'tick'); if (v) fx.boom(st, 'spark', m[0], m[1], { n: 6, size: 0.7, colors: ['#ff5a1f', '#ffd23f'] }); else fx.fly(st, '🌶️', m, [50, 128], { size: 6, ms: 380, high: 14 }); if (v && X.teach >= 2) fx.note(st, m[0], m[1] - 6, d.c, '#ffffff'); return true; };
    var pouring = 0, fill = function (v) { v = lim(v, 0, n); if (v === d.c) return false; if (v > d.c && !fx.calm) { clearTimeout(pouring); pouring = setTimeout(function () { pouring = 0; if (st.el.isConnected && !act) draw(); }, 420); } for (var k = 0; k < n; k++) d.on[k] = k < v ? 1 : 0; var up = v > d.c; count(); sound(up ? 'pop' : 'tick'); if (up) fx.boom(st, 'splash', PX - 6, GY + 38 * (1 - v / n), { n: 6, size: 0.5, colors: ['#ff8a4a', '#f0432c'] }); if (X.teach >= 2) fx.note(st, PX + 11, GY + 38 * (1 - v / n), d.c, '#ffffff'); return true; };
    if (dish === 'smoothie') {
      K.hot(X, 'pour', 91, 81, 14, 30, 'Pour in one part of hot sauce', function () { tell(); if (!fill(d.c + 1)) { sound('no'); X.say('The glass is full to the top!'); } }, 13); K.hot(X, 'less', 82, 60.4, 10, 10, 'Sip one part out', function () { tell(); if (!fill(d.c - 1)) sound('no'); else sound('toot'); }, 13);
    } else for (i = 0; i < n; i++) (function (k) { var m = mid(k); K.hot(X, 'p' + k, m[0], m[1], 9.6, dish === 'cake' ? 16 : 9.6, (dish === 'pizza' ? 'Slice ' : 'Piece ') + (k + 1), function () { tell(); set(k, d.on[k] ? 0 : 1); }); })(i);
    var el = document.createElement('div'), box = dish === 'pizza' ? [46, 60, 53, 61] : dish === 'cake' ? [20, 82, 68, 34] : [54, 59, 28, 47], down = null; el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'left:' + box[0] + 'cqw;top:' + box[1] + 'cqw;width:' + box[2] + 'cqw;height:' + box[3] + 'cqw;z-index:11'; st.el.appendChild(el);
    var pt = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; };
    var stroke = function (p, first) { var ch = false; finger = p; if (dish === 'smoothie') { var v = lim(Math.ceil((GY + 38 - p[1]) / (38 / n) - 0.25), 0, n); if (v !== d.c) { tell(); ch = fill(v); } } else { var k = partAt(p[0], p[1]); if (k >= 0 && down.put == null) down.put = d.on[k] ? 0 : 1; if (k >= 0 && d.on[k] !== down.put) { tell(); ch = set(k, down.put); } else if (first && k < 0) { finger = null; K.nope(st, p[0], p[1]); } } time += 0.05; draw(); if (ch) st.changed(); };
    el.addEventListener('pointerdown', function (e) { if (!live() || st.locked || down) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = { id: e.pointerId, put: null }; stroke(pt(e), true); });
    el.addEventListener('pointermove', function (e) { if (!down || e.pointerId !== down.id) return; if (!live()) { down = null; finger = null; return; } stroke(pt(e)); });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function (e) { if (!down || e.pointerId !== down.id) return; down = null; finger = null; if (live()) draw(); }); });

    /* ---------- the warm-up: three hot peppers */
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 94, h: 50, x: 50, y: 68, label: 'The guest', hand: [34, 82], onTap: function (k) { taps = k; fx.fly(st, '🌶️', [60, 96], [27, 73], { size: 9, ms: 260, high: 10 }); face(big, k === 3 ? 'oh' : 'yay'); var a = { len: 0, t: 0 }; X.sk.after(240, function () { sound(k === 3 ? 'chop' : 'toot'); if (k === 1) { fx.boom(st, 'smoke', 32, 72, { n: 8 }); fx.note(st, 44, 62, 'Hic!', '#ffffff'); return; } run(X, k === 2 ? 700 : 1500, function (q) { time += 0.03; warmLen = (k === 2 ? 22 : 66) * Math.min(1, q * 4) * (q > 0.8 ? (1 - q) * 5 : 1); draw(); }); if (k === 3) { fx.shake(st, 1.4); fx.boom(st, 'ember', 60, 72, { n: 30 }); } }); } });
    var warmLen = 0, draw = function () {
      if (!X.started()) { VL.set(D.rect(0, 24, 100, 40, 'rgba(0,0,0,0)')); VF.set((taps ? D.oval(26, 67, 12.4, 11.4, '#ff2d12', 'opacity="' + 0.13 * taps + '"') : '') + (warmLen > 1 ? flame(28, 73.4, warmLen, time, 8) : '') + chef(90, 90, taps >= 3, taps >= 3 ? 'wow' : 'happy').replace('translate(90 90)', 'translate(88 91) scale(1.7)')); return; }
      VL.set(lane()); VD.set(table()); VF.set(fire());
    };
    var place = function () { var on = X.started(); if (on) { guest.show(); if (big) big.hide(); } else { guest.hide(); if (big) big.show(); } el.style.pointerEvents = live() && on ? 'auto' : 'none'; };

    /* ---------- serve: gulp, turn red, breathe fire as far as the dish was hot */
    var serve = function (good, then) {
      var c = d.c, w0 = X.wave, me = act = { c: c, good: good, lit: 0, len: 0, red: 0 }, len = L * c / n, k = 0, ok = function () { return act === me && st.el.isConnected && (good || w0 === X.wave); }; guide = false; finger = null;
      var hot = []; for (i = 0; i < n; i++) if (d.on[i]) hot.push(mid(i)); face(guest, 'yay'); if (fx.calm) { me.eaten = true; me.lit = c; me.len = len; me.end = true; then(); return; }
      hot.forEach(function (p, j) { X.sk.after(60 + j * 110, function () { if (!ok()) return; fx.fly(st, dish === 'pizza' ? '🍕' : dish === 'cake' ? '🍰' : '🌶️', p, [13, 42], { size: 9, ms: 430, high: 16, then: function () { if (ok()) sound('chop'); } }); if (!j) { me.eaten = true; draw(); } }); });
      X.sk.after(560 + hot.length * 110, function () { if (!ok()) return; sound('tick'); run(X, 620, function (q) { if (!ok()) return false; me.red = q; draw(); }, function () { if (!ok()) return; face(guest, 'oh'); fx.boom(st, 'smoke', 6, 28, { n: 7, size: 0.6 }); fx.boom(st, 'smoke', 18, 28, { n: 7, size: 0.6 }); sound('toot'); X.sk.after(260, function () { if (!ok()) return; sound('chop'); fx.shake(st, 0.8);
        run(X, 620, function (q) { if (!ok()) return false; time += 0.02; var e = 1 - Math.pow(1 - q, 2); me.len = Math.max(1, len * e); me.lit = Math.min(c, Math.floor(e * c + 0.02)); draw(); }, function () { if (!ok()) return; me.lit = c; me.end = true; fx.boom(st, 'ember', X0 + len, FY, { n: 22 }); draw(); then(); run(X, 1700, function (q) { if (!ok()) return false; time += 0.02; me.len = len; if (q >= 1) { me.len = 0; me.red = 0.25; face(guest, me.good ? 'yay' : 'oh'); } draw(); }); }); }); }); });
    };
    return {
      picked: function () { M.kind = X.memo.kind; }, begin: function () { taps = 0; warmLen = 0; place(); },
      draw: function () { if (X.gate && X.step() > 0) M.kind = X.memo.kind; place(); draw(); fresh = {}; },
      point: function () {
        if (!(X.teach >= 2 || X.help || (X.teach === 1 && !d.moved)) || act || finger) return null; if (d.c === r.ans) return null; if (dish === 'smoothie') return d.c < r.ans ? [PX - 4, GY + 38 * (1 - (d.c + 0.6) / n)] : [84, 64];
        for (var k = 0; k < n; k++) if (d.c < r.ans ? !d.on[k] : d.on[k] && k >= r.ans) { var m = mid(k); return [m[0] + 1, m[1] + 1]; } return null;
      },
      miss: function () {
        X.say('Gulp! Here it comes.'); serve(false, function () { var more = d.c / n > r.a / r.b; if (r.order) guide = true; draw(); sound(more ? 'no' : 'tick'); if (more) fx.boom(st, 'smoke', TX, 34, { n: 12 });
          X.say(!r.order ? (more ? 'Too hot! That was too much.' : 'Too cold! That was not enough.') : X.solo ? (more ? 'Too hot! Now it is a lump of coal.' : 'Too short! It is still cold.') : more ? 'Too hot! ' + F(d.c, n) + ' is more than ' + F(r.a, r.b) + '. Burnt to a crisp!' : 'Brr! ' + F(d.c, n) + ' is less than ' + F(r.a, r.b) + '. Still cold!'); });
        X.later(8200, function () { act = null; guide = !!r.order; face(guest, 'idle'); X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1 && !X.demo; X.say('Gulp! Here it comes.');
        serve(true, function () {
          sound('ding'); fx.boom(st, 'star', TX, 36, { n: 18 }); fx.punch(st, TX, 40, 1.07); X.say((r.order && !(r.a === r.ans && r.b === n) ? F(r.a, r.b) + ' is the same as ' + F(r.ans, n) + '. ' : '') + 'Perfectly toasted!');
          if (X.demo) return; X.sk.after(1500, function () { fx.fly(st, o.snack(), [TX, 37], [40 + X.index * 9.6, 30], { size: 9, ms: 480, high: 8, then: function () { M.done[X.index] = o.snack(); draw(); } }); }); if (end) fx.finale(X, ['#ff5a1f', '#ffd23f', '#ff9a1f']);
        });
      }
    };
  };
})();
