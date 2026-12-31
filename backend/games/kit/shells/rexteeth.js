/* Sidekick game shell: rexteeth. Grandpa Rex's Teeth, a porch in front of a volcano (grades 4 and 5). It sits on core.js, look.js, pieces.js.
   Grandpa Rex has false teeth. They jump out of their glass and eat a corn cob all by themselves, like a typewriter: ding at the end of every line. His hot
   breath pops every kernel. The cob is drawn kernel by kernel, so 23 rows of 31 really are 713 kernels. The big teeth eat 10 rows at a time.
     order: [23, 31], given: true       order popcorn boxes for the big teeth (2 bites of 10 rows of 31). The small teeth's order is there already   answer 620   trap 62
     order: [34, 21]                    order for both teeth: 4 rows of 21 and 30 rows of 21                                      answer 84 and 630           trap 84 and 63
                                        The slip: the 2 in 23 is used as 2, not as 20. The shell works out every number itself.
     boxes: [21, 14]                    the cob is cut at the tens, 21 across and 14 down. Dab a box on every bite: a tub holds 100, a bag 10, a cup 1
     boxes: [22, 13], given: true       only the big square bites still need a box
                                        The slip: ten by ten is thought to be 10, so the big square bites get bags. 20 × 10 = 20.
   Popcorn that finds no room buries Grandpa Rex up to his glasses.
   Limits: order: 11 to 39 rows of 11 to 49, the big teeth under 1000. boxes: 11 to 39 each way, at most 26 bites, not a whole ten on a side. With given: up to 59 each way, so 23 × 45 and 47 × 52 fit.
   Round keys: order or boxes, given; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toppings (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2140';
  var f2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, uid = 0;

  /* ---------------------------------------------------------------- Grandpa Rex. Neck on 0, 0. Mouth to the right. mood: gums, yay, oh, sad */
  var rex = function (x, y, k, mood) {
    var a = P.grad(['#8fc46a', '#5c9b4d']), b = P.grad(['#c9a0dc', '#8d5fb0']), open = mood === 'yay' ? 5 : mood === 'oh' ? 7 : mood === 'sad' ? 1.2 : 3, s = a.def + b.def;
    s += D.path('M-15 32Q-19 8 -9 -2L6 -2Q15 8 13 32Z', b.url, 'stroke="#6b4390" stroke-width=".7"') + D.path('M-3 0Q0 12 -1 32H4Q5 12 5 0Z', '#f7ecd0') + [8, 15, 22].map(function (v) { return D.circ(6.6, v, 0.9, '#ffd45e', 'stroke="#a5722a" stroke-width=".3"'); }).join('');
    s += [[-13.5, 5], [-15.6, 12], [-16.4, 19]].map(function (q) { return D.poly([[q[0], q[1] - 2.6], [q[0] - 3.4, q[1]], [q[0] + 0.2, q[1] + 2.6]], '#e8794d'); }).join('');
    // the jaw, then the big head
    s += '<g transform="rotate(' + open * 2.4 + ' -3 -9)">' + D.path('M-5 -9Q-4 -2.500 4 -2.200L16 -3.200Q19.500 -4 18.600 -6.600L-3 -9Z', '#6fae58', 'stroke="#3f7a3a" stroke-width=".6"') + D.path('M0 -7.600L17 -6.200', 'none', 'stroke="#f29a9f" stroke-width="1.900"') + '</g>';
    s += D.path('M-3 -8L15 -8.600L13 -5Q4 -4.500 -3 -7Z', '#8c2f45') + D.path('M-9 -2Q-13 -14 -8 -21Q-2 -28 7 -23.500Q10 -20.500 15 -19.500Q21.500 -18 20.800 -12Q20.300 -8.700 16 -8.600L0 -8.300Q-1 -4 5 -2Z', a.url, 'stroke="#3f7a3a" stroke-width=".6"') + D.path('M3 -9L18 -9.200', 'none', 'stroke="#f29a9f" stroke-width="1.700"') + D.circ(18.4, -15.6, 0.8, '#3f7a3a');
    s += [[-9.8, -18], [-11.2, -12.4]].map(function (q) { return D.poly([[q[0], q[1] - 2.4], [q[0] - 3.2, q[1] + 0.4], [q[0] + 0.4, q[1] + 2.4]], '#e8794d'); }).join('');
    // glasses, brow and the last three hairs
    s += D.circ(5, -17, 3.7, 'rgba(255,255,255,.92)', 'stroke="#33313d" stroke-width="1"') + D.line(1.4, -17.4, -8, -16, '#33313d', 0.9) + (mood === 'yay' ? D.path('M3 -16.600q2 -2.600 4 0', 'none', 'stroke="#33313d" stroke-width=".9"') : D.circ(5.9, mood === 'oh' ? -17 : -16.6, mood === 'oh' ? 1.9 : 1.4, '#33313d') + D.circ(6.4, -17.2, 0.5, '#ffffff')) + D.path(mood === 'sad' ? 'M1.500 -21.800q3.500 -.4 6.500 -1.600' : 'M1.500 -22.600q3.500 -2 7 .2', 'none', 'stroke="#f2f0ea" stroke-width="1.800"') + D.path('M-3 -25q-1 -3 .8 -4M-.6 -26q.2 -3 2.400 -3.600M-5.200 -23.600q-2.200 -2 -1.200 -4', 'none', 'stroke="#f2f0ea" stroke-width=".7"');
    // very small arms
    s += [[8, 10], [4, 11.5]].map(function (q, i) { return D.path('M' + q[0] + ' ' + q[1] + (mood === 'yay' ? 'q4 -1 4.600 -5' : mood === 'oh' ? 'q4 -1 6 -4' : 'q3 2.600 5.600 .6'), 'none', 'stroke="' + (i ? '#a87cc4' : '#7d50a2') + '" stroke-width="3"') + (mood === 'yay' ? D.circ(q[0] + 4.7, q[1] - 5.6, 1.4, '#7fb95f') : mood === 'oh' ? D.circ(q[0] + 6.3, q[1] - 4.4, 1.4, '#7fb95f') : D.circ(q[0] + 6, q[1] + 0.4, 1.4, '#7fb95f')); }).join('');
    return P.at(x, y, k, s);
  };
  // a set of false teeth, w wide and h tall, middle at x, y. gap (0 to 1): how far open
  var teeth = function (x, y, w, h, gap) {
    var s = '', i, n = 6, half = h * (0.36 + 0.14 * gap), tw = w / n, th = h * 0.26; [-1, 1].forEach(function (d) { s += D.path('M' + f2(x - w / 2) + ' ' + f2(y + d * (half - th * 0.6)) + 'Q' + f2(x) + ' ' + f2(y + d * (half + h * 0.16)) + ' ' + f2(x + w / 2) + ' ' + f2(y + d * (half - th * 0.6)) + 'V' + f2(y + d * (half - th)) + 'H' + f2(x - w / 2) + 'Z', '#ff7f93', 'stroke="#c9405c" stroke-width="' + f2(Math.max(0.2, h * 0.02)) + '"'); for (i = 0; i < n; i++) s += D.rect(x - w / 2 + i * tw + tw * 0.06, d < 0 ? y - half + th * 0.45 : y + half - th * 1.45, tw * 0.88, th, '#ffffff', tw * 0.28, 'stroke="#cdbfcf" stroke-width="' + f2(Math.max(0.12, h * 0.012)) + '"'); }); return s; };
  var corn = function (x, y, r, k) { return D.circ(x - r * 0.45, y + r * 0.2, r * 0.62, k % 3 ? '#fff6dc' : '#ffefc0') + D.circ(x + r * 0.45, y + r * 0.1, r * 0.58, '#fffaf0') + D.circ(x, y - r * 0.4, r * 0.62, '#ffffff') + D.circ(x + r * 0.05, y + r * 0.3, r * 0.26, '#f0b64a'); };
  // the glass by the rocking chair. on: these teeth take the order now
  var glass = function (x, y, w, h, on) { return (on ? D.rect(x - w / 2 - 1.4, y - h - 1.4, w + 2.8, h + 2.6, '#fff3b0', 3, 'stroke="#ff8a3d" stroke-width="1"') : '') + D.path('M' + (x - w / 2) + ' ' + (y - h) + 'L' + (x - w / 2 + 1.4) + ' ' + y + 'H' + (x + w / 2 - 1.4) + 'L' + (x + w / 2) + ' ' + (y - h) + 'Z', 'rgba(160,222,240,.75)', 'stroke="#ffffff" stroke-width=".8"') + D.line(x - w / 2 + 0.6, y - h * 0.8, x + w / 2 - 0.6, y - h * 0.8, '#ffffff', 0.6) + D.circ(x + w * 0.24, y - h * 0.5, 0.6, '#ffffff') + D.circ(x - w * 0.3, y - h * 0.3, 0.8, '#ffffff'); };
  // what the popcorn goes in: 100 a tub, 10 a bag, 1 a paper cup
  var BOX = { 100: { c: '#e4473f', d: '#a82630', t: '100' }, 10: { c: '#2f86d1', d: '#1c5a99', t: '10' }, 1: { c: '#f2a51f', d: '#b06d0c', t: '1' } };
  var box = function (x, y, w, h, v, label) { var b = BOX[v], s = D.path('M' + f2(x - w / 2) + ' ' + f2(y - h) + 'H' + f2(x + w / 2) + 'L' + f2(x + w * 0.38) + ' ' + f2(y) + 'H' + f2(x - w * 0.38) + 'Z', '#fffaf0', 'stroke="' + b.d + '" stroke-width="' + f2(Math.min(0.6, w * 0.06)) + '"'), i; for (i = 0; i < 3; i++) { var a = -0.5 + (i * 2 + 0.5) / 6, c = a + 1 / 6; s += D.poly([[x + w * a, y - h], [x + w * c, y - h], [x + w * c * 0.76, y], [x + w * a * 0.76, y]], b.c); } return s + D.oval(x, y - h, w / 2, h * 0.13, P.light(b.c, 0.55), 'stroke="' + b.d + '" stroke-width="' + f2(Math.min(0.5, w * 0.05)) + '"') + (label ? D.circ(x, y - h * 0.46, h * 0.31, '#fffaf0', 'stroke="' + b.d + '" stroke-width=".4"') + K.txt(x, y - h * 0.46 + h * 0.13, b.t, h * (v === 100 ? 0.3 : 0.38), b.d) : ''); };

  K.look('rexteeth', { world: 'none|none|0||wood|-2', host: '🦕', fx: 'chomp', art: function (p) {
    var T = p.T, y = p.top + 60, g = P.grad(['#ff9e6b', '#ffc98a', '#ffe9b8']), v = P.grad(['#8a4b6b', '#5d3157']), w = P.grad(['#b9743f', '#8f5228']), s = g.def + v.def + w.def, i;
    s += D.rect(0, 0, 100, T, g.url) + P.sun(16, p.top - 14, 5, '#fff0a0') + D.path('M44 ' + y + 'L62 ' + (p.top - 5) + 'q6 3 13 0L98 ' + y + 'Z', v.url) + D.path('M62 ' + (p.top - 5) + 'q6 3 13 0l2.600 7.500q-3 5 -4.200 .4 -1.600 8 -4 1.600 -2.600 5 -4.200 -1 -3 3 -5.800 -1.200z', '#ff5a36') + D.path('M64 ' + (p.top - 4.4) + 'q5 2.200 9.400 0l1.200 3.600q-5.400 3 -11.800 .2z', '#ffc23d');
    [[66, p.top - 11, 4], [71, p.top - 16, 5.4], [64, p.top - 20, 4.4]].forEach(function (q) { s += D.circ(q[0], q[1], q[2], '#fff2e2', 'opacity=".75"'); });
    s += D.path('M0 ' + (y - 8) + 'Q20 ' + (y - 20) + ' 46 ' + (y - 6) + 'T100 ' + (y - 9) + 'V' + T + 'H0Z', '#7fa65a') + D.path('M0 ' + (y - 2) + 'Q30 ' + (y - 10) + ' 60 ' + (y - 1) + 'T100 ' + (y - 3) + 'V' + T + 'H0Z', '#638f49');
    [[3, y - 6, 1.1], [94, y - 5, 1.3]].forEach(function (q) { for (i = 0; i < 7; i++) s += D.path('M' + q[0] + ' ' + q[1] + 'q' + (i - 3) * 2 * q[2] + ' ' + -7 * q[2] + ' ' + (i - 3) * 4.4 * q[2] + ' ' + (-3 - (3 - Math.abs(i - 3)) * 2.4) * q[2], 'none', 'stroke="' + (i % 2 ? '#3f7a3a' : '#4f9148') + '" stroke-width="1.700"'); });
    s += D.rect(0, y, 100, T - y, w.url); for (i = 0; i < 9; i++) s += D.line(0, y + 5 + i * 6.4, 100, y + 5 + i * 6.4, '#6e3b1c', 0.5) + D.circ(8 + (i * 37) % 86, y + 2.4 + i * 6.4, 0.5, '#6e3b1c'); return s + D.rect(0, y - 1, 100, 1.8, '#d99a5e');
  } });

  var tens = function (n) { return Math.floor(n / 10); }, ones = function (n) { return n % 10; }, sum = function (a) { return a[0] * 100 + a[1] * 10 + a[2]; }, digits = function (n) { return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10]; }, comma = function (n) { return n > 999 ? Math.floor(n / 1000) + ',' + ('00' + n % 1000).slice(-3) : String(n); };
  var tween = function (X, ms, fn, then) { var t0 = 0, live = true; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (!live || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(go); else if (then) then(); }; requestAnimationFrame(go); return function () { live = false; }; };
  // the four parts of a cut cob: which box fits, how many bites across and down
  var parts = function (r) { var A = tens(r.w), B = tens(r.h), a = ones(r.w), b = ones(r.h); return [{ v: 100, c: A, r: B, w: 10, h: 10 }, { v: 10, c: a, r: B, w: 1, h: 10 }, { v: 10, c: A, r: b, w: 10, h: 1 }, { v: 1, c: a, r: b, w: 1, h: 1 }]; };
  var NAMES = { 100: ['tub', 'tubs'], 10: ['bag', 'bags'], 1: ['cup', 'cups'] };

  S.shell.add('rexteeth', function (spec) {
    return K.build('rexteeth', spec, {
      picks: ['🧈', '🍯', '🧂', '🍫', '🧀', '🌶️'], pickKey: 'toppings', pickLabel: 'Popcorn topping', lines: ['What goes on the popcorn?', 'Wake up the teeth! Tap 3 times.'], intro: 'Pick what goes on the popcorn. Then wake up the teeth.', host: '🦕', hostLabel: 'His grandkid', emoji: '🍿', done: 'Movie night! Grandpa Rex is full.', last: 'Last cob! You know how his teeth work.', askSize: 4.2, cheerAt: [50, 45], height: 122, pickY: 108,
      like: function (r) { return r.kind; },
      read: function (o, name) {
        var no = function (t) { fail('rexteeth', name + ' ' + t); }, q = o.order || o.boxes, r; if (!Array.isArray(q) || q.length !== 2 || q.some(function (v) { return v % 1 || v < 11 || v % 10 === 0; })) no('needs `order` or `boxes` with two numbers from 11 up, no whole tens');
        if (o.order) { r = { kind: o.given ? 'big' : 'both', job: 'order', rows: q[0], per: q[1], given: !!o.given }; if (r.rows > 39 || r.per > 49) no('is too much corn: at most 39 rows of 49'); r.small = ones(r.rows) * r.per; r.big = tens(r.rows) * 10 * r.per; r.slip = tens(r.rows) * r.per; if (r.big > 999) no('needs more than 9 tubs for the big teeth'); if (r.slip === r.small) no('has the same number twice. Choose other digits'); return r; }
        r = { kind: o.given ? 'square' : 'four', job: 'boxes', w: q[0], h: q[1], given: !!o.given }; var most = r.given ? 59 : 39; if (r.w > most || r.h > most) no('is too much corn: at most ' + most + ' each way'); if (r.given && tens(r.w) * tens(r.h) > 25) no('has more than 25 big bites'); r.z = parts(r); r.n = r.z.map(function (p) { return p.c * p.r; }); r.all = r.n.reduce(function (a, b) { return a + b; }, 0); if (r.all > 26 && !r.given) no('has ' + r.all + ' bites. At most 26'); return r;
      },
      data: function (G) { var r = G.r; return r.job === 'order' ? { big: [0, 0, 0], small: r.given ? digits(r.small) : [0, 0, 0], on: 'big' } : { hold: 0, z: r.z.map(function (p, i) { var a = [], k; for (k = 0; k < r.n[i]; k++) a.push(r.given && i ? p.v : 0); return a; }) }; },
      say: function (G) { return G.r.job === 'order' ? 'Pull up boxes until all the popcorn fits.' : 'Pick a box and dab it on the bites it fits.'; },
      ask: function (G) { var r = G.r; return r.job === 'order' ? r.rows + ' rows of ' + r.per + ' kernels. ' + (r.given ? 'How many do the big teeth pop?' : 'Order boxes for both sets of teeth!') : r.given ? 'Which box holds one big square bite?' : 'A cob of ' + r.w + ' by ' + r.h + '. Give every bite a box!'; },
      action: 'Chomp!',
      win: function (G) { var r = G.r; if (r.job === 'order') return comma(r.big) + ' + ' + r.small + ' = ' + comma(r.big + r.small) + '. So ' + r.rows + ' × ' + r.per + ' = ' + comma(r.big + r.small) + '.'; var q = r.z.map(function (p, i) { return r.n[i] * p.v; }); return q.map(comma).join(' + ') + ' = ' + comma(r.w * r.h) + '. So ' + r.w + ' × ' + r.h + ' = ' + comma(r.w * r.h) + '.'; },
      why: function (G) { var r = G.r; return r.job === 'order' ? 'The ' + tens(r.rows) + ' in ' + r.rows + ' means ' + tens(r.rows) * 10 + ' rows, not ' + tens(r.rows) + (tens(r.rows) === 1 ? ' row.' : ' rows.') : 'One big bite is 10 rows of 10. That is 100 kernels, not 10.'; },
      tell: function (G, d) {
        var r = G.r; if (this.trap(r, d)) return null;
        if (r.job === 'order') { if (sum(d.big) !== r.big) return 'The big teeth: ' + tens(r.rows) * 10 + ' rows of ' + r.per + '. Try ' + tens(r.rows) + ' × ' + r.per + ', then ten times that.'; return 'The small teeth: ' + ones(r.rows) + (ones(r.rows) === 1 ? ' row' : ' rows') + ' of ' + r.per + '.'; }
        if (d.z[0].some(function (v) { return v !== 100; })) return 'Look at one big bite: 10 rows of 10 kernels.'; if (d.z[3].some(function (v) { return v !== 1; })) return 'The tiniest bites are just 1 kernel each.'; return 'A long thin bite is 10 kernels in a line.';
      },
      how: function (G) { var r = G.r; return r.job === 'order' ? ['The big teeth eat 10 rows in one bite.', 'Pull up tubs, bags and single cups.'] : ['A tub holds 100, a bag 10, a cup 1.', 'Dab the right one on each bite.']; },
      lesson: function (G) {
        var r = G.r, t = r.job === 'order' && tens(r.rows); if (r.job === 'order') return ['The ' + t + ' in ' + r.rows + ' is ' + t * 10 + ' rows. That is ' + t + (t === 1 ? ' big bite.' : ' big bites.'), t + ' × ' + r.per + ' = ' + r.slip + '. Rows of ten: ' + r.slip + ' × 10 = ' + r.big + '.', 'So the big teeth need ' + r.big + ', not ' + r.slip + '.'];
        return ['One big bite is 10 rows of 10: 100 kernels.', 'So ' + tens(r.w) * 10 + ' × ' + tens(r.h) * 10 + ' is ' + r.n[0] + (r.n[0] === 1 ? ' tub: ' : ' tubs: ') + r.n[0] * 100 + '.', r.given ? 'Not ' + r.n[0] * 10 + '. Ten tens make a hundred!' : 'Thin bites hold 10. Tiny ones hold 1.'];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], put = function (n) { digits(n).forEach(function (v, i) { if (v) out.push({ tap: ['up100', 'up10', 'up1'][i], times: v }); }); };
        if (r.job === 'order') { put(slip ? r.slip : r.big); if (!r.given) { out.push({ tap: 'small' }); put(r.small); } return out; }
        var n = r.n, dabs = function (v, k) { out.push({ tap: 'box' + v }); while (k-- > 0) out.push({ tap: 'spot' }); };   // the spot moves on after every dab
        if (r.given) dabs(slip ? 10 : 100, n[0]); else if (slip) { dabs(10, n[0] + n[1] + n[2]); dabs(1, n[3]); } else { dabs(100, n[0]); dabs(10, n[1] + n[2]); dabs(1, n[3]); } return out;
      },
      check: function (r, d) { return r.job === 'order' ? sum(d.big) === r.big && sum(d.small) === r.small : r.z.every(function (p, i) { return d.z[i].every(function (v) { return v === p.v; }); }); },
      trap: function (r, d) { return r.job === 'order' ? sum(d.big) === r.slip && sum(d.small) === r.small : r.z.every(function (p, i) { return d.z[i].every(function (v) { return v === (i ? p.v : 10); }); }); },
      ready: function (r, d) { return d.moved && (r.job === 'order' ? sum(d.big) > 0 && sum(d.small) > 0 : d.z.every(function (z) { return z.every(Boolean); })); },
      scene: function (X) { return X.r.job === 'order' ? order(X) : boxes(X); }
    });
  });

  /* ---------------------------------------------------------------- shared by both games: the cob, the running teeth and the heap of popcorn */
  // a piece of cob, u for one kernel. bare: already eaten
  var cob = function (x, y, w, h, u, bare) { uid += 1; var id = 'kx' + uid; return '<defs><pattern id="' + id + '" patternUnits="userSpaceOnUse" x="' + f2(x) + '" y="' + f2(y) + '" width="' + f2(u) + '" height="' + f2(u) + '">' + D.rect(0, 0, u, u, bare ? '#f3e2b5' : '#d98a17') + (bare ? D.circ(u / 2, u / 2, u * 0.2, '#cfae6c') : '<rect x="' + f2(u * 0.06) + '" y="' + f2(u * 0.06) + '" width="' + f2(u * 0.88) + '" height="' + f2(u * 0.88) + '" rx="' + f2(u * 0.34) + '" fill="#ffd23f"/><circle cx="' + f2(u * 0.36) + '" cy="' + f2(u * 0.34) + '" r="' + f2(u * 0.14) + '" fill="#fff6c4"/>') + '</pattern></defs>' + D.rect(x, y, w * u, h * u, 'url(#' + id + ')'); };
  var husk = function (x, y, h, d) { return D.path('M' + x + ' ' + y + 'q' + d * 8 + ' ' + h * 0.1 + ' ' + d * 8.6 + ' ' + h * 0.5 + 'q-' + (d < 0 ? '-' : '') + '.4 ' + h * 0.4 + ' ' + -d * 8.6 + ' ' + h * 0.5 + 'z', '#77ad45', 'stroke="#4d7f2c" stroke-width=".5"') + D.path('M' + x + ' ' + (y + h * 0.5) + 'h' + d * 7, 'none', 'stroke="#4d7f2c" stroke-width=".5"') + D.rect(d > 0 ? x + 7.6 : x - 11, y + h * 0.5 - 1.3, 3.4, 2.6, '#9ac15f', 1); };
  // popcorn up to level k (0 to 1) of the porch
  var heap = function (k) { if (k <= 0) return ''; var top = 101 - k * 58, s = D.path('M-2 103V' + f2(top + 5) + 'Q16 ' + f2(top - 5) + ' 34 ' + f2(top + 2) + 'T72 ' + f2(top + 1) + 'T102 ' + f2(top + 4) + 'V103Z', '#fff0c8'), i, j; for (j = 0; top + 3 + j * 6 < 103; j++) for (i = 0; i < 17; i++) s += corn(i * 6.4 - 2 + (j % 2) * 3.2, top + 2 + j * 6 + Math.sin(i * 1.7 + j) * 1.6 - (j ? 0 : 2 * Math.sin(i * 0.5)), 3.1, i + j); return s; };
  var kids = function (X, x0, x1, y) { var s = '', i, n = X.memo.kids || 0; for (i = 0; i < n; i++) s += D.pic(i % 2 ? '🦕' : '🦖', x0 + 5 + i * Math.min(9.5, (x1 - x0 - 8) / 4), y - 3.2, 8.4); return s; };
  var wakeUp = function (X) {
    var hop = 0; X.play({ html: '<div style="width:100%;height:100%"></div>', w: 40, h: 40, x: 60, y: 76, label: 'The teeth in their glass', hand: [68, 84], onTap: function (n) { sound(n < 3 ? 'chop' : 'ding'); fx.boom(X.stage, 'splash', 60, 62, { n: 10 + n * 8 }); for (var i = 0; i < n * 2; i++) fx.fly(X.stage, '🍿', [60, 60], [14 + (i * 31) % 76, 34 + (i * 17) % 20], { size: 7, spin: 200, ms: 600 + i * 60 }); hop = n; tween(X, 500, function (k) { me.jump = Math.sin(k * Math.PI) * 14 * n / 2; me.gap = Math.abs(Math.sin(k * 14)); me.draw(); }); } });
    var me = { jump: 0, gap: 0.2, draw: function () {}, svg: function () { return rex(18, 66, 1.05, hop ? 'oh' : 'gums') + glass(60, 96, 30, 30, X.step() === 1) + teeth(60, 84 - me.jump, 22, 17, me.gap) + (X.step() === 1 ? K.txt(60, 58 - me.jump * 0.2, hop ? '' : 'zzz', 6, '#ffffff') : ''); } }; return me;
  };

  /* ---------------------------------------------------------------- game 1: order boxes for two sets of teeth */
  function order(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 79, 3, true), W = K.view(X, 0, 24, 100, 79, 12, true), warm = wakeUp(X), live = function () { return X.started() && !X.won(); };
    var A = tens(r.rows), B = ones(r.rows), u = Math.min(46 / r.per, 28 / r.rows, 2.4), cw = r.per * u, ch = r.rows * u, cx = 43 + (46 - cw) / 2, cy = 32.5 + (28 - ch) / 2, eaten = 0, bites = A + B, run = null, end = null, level = 0;
    var COL = [{ v: 100, x: 43, w: 16, h: 11 }, { v: 10, x: 65, w: 13, h: 9 }, { v: 1, x: 86, w: 9, h: 7 }], STEP = 2.55, BASE = 98.6;
    var home = function () { if (run) { run(); run = null; } eaten = 0; end = null; level = 0; W.set(''); };
    var put = function (i, n) { n = clamp(n, 0, 9); if (n === d[d.on][i]) return false; if (r.given && d.on === 'small') return false; home(); d[d.on][i] = n; d.moved = true; return true; };
    var last = [];
    COL.forEach(function (c, i) {
      X.key('up' + c.v, '+' + c.v, c.x, 20.5, false, c.v + ' more', function () { if (put(i, d[d.on][i] + 1)) { last.push(i); sound('pop'); } else sound('no'); }, 5, 111);
      var y0 = 0, n0 = 0; K.touch(st, { x: c.x - 10.6, y: 67, w: 21.2, h: 34, z: 8, dir: 'v', relative: true, on: live, at: function () { return end ? null : [c.x, topOf(i, d[d.on][i]) - 4.4]; }, start: function (p) { y0 = p[1]; n0 = d[d.on][i]; }, value: function () { return d[d.on][i]; }, want: function (x, y) { return clamp(n0 + Math.round((y0 - y) / STEP), 0, 9); }, set: function (v) { if (put(i, v)) { last.push(i); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } } });
    });
    X.key('back', '−', 13, 20.5, false, 'Take the last box back', function () { var i = last.length ? last.pop() : 0; if (!d[d.on][i]) i = d[d.on][2] ? 2 : d[d.on][1] ? 1 : 0; if (put(i, d[d.on][i] - 1)) sound('tick'); else sound('no'); }, 6, 111);
    if (!r.given) ['big', 'small'].forEach(function (k, i) { K.hot(X, k, i ? 24.6 : 9.4, 85, 13.6, 26, k === 'big' ? 'Order for the big teeth' : 'Order for the small teeth', function () { home(); if (d.on !== k) { d.on = k; last = []; } sound('chop'); }); });
    function topOf(i, n) { return n ? BASE - COL[i].h - (n - 1) * STEP : BASE - 1; }
    var ord = function (k) { return sum(d[k]); };
    var draw = function () {
      if (!X.started()) { V.set(warm.svg()); return; }
      var s = '', i, j, help = X.demo || X.help || X.won(), mood = end === 'over' ? 'oh' : end === 'empty' ? 'sad' : X.won() && end ? 'yay' : 'gums', bigRows = Math.min(eaten, A) * 10, smallRows = Math.max(0, eaten - A);
      s += rex(16, 58, 0.98, mood) + kids(X, cx, 96, cy);
      s += husk(cx + cw - 0.5, cy, ch, 1) + D.rect(cx - 1, cy - 1, cw + 2, ch + 2, '#a8650f', 2.4) + cob(cx, cy, r.per, r.rows, u, false); if (bigRows) s += cob(cx, cy, r.per, bigRows, u, true); if (smallRows) s += cob(cx, cy + A * 10 * u, r.per, smallRows, u, true);
      for (i = 1; i <= A; i++) s += D.line(cx - 2.6, cy + i * 10 * u, cx + cw + 1, cy + i * 10 * u, '#b3123c', 0.7, i < A ? 'stroke-dasharray="1.6 1.1"' : '');
      // what each set of teeth will eat, at the left of the cob
      s += D.path('M' + f2(cx - 2.2) + ' ' + f2(cy + 0.3) + 'h-1.600V' + f2(cy + A * 10 * u - 0.4) + 'h1.600', 'none', 'stroke="#b3123c" stroke-width=".9"') + D.path('M' + f2(cx - 2.2) + ' ' + f2(cy + A * 10 * u + 0.4) + 'h-1.600V' + f2(cy + ch) + 'h1.600', 'none', 'stroke="#1c5a99" stroke-width=".9"');
      s += D.text(cx + cw / 2, cy + Math.min(5 * u, A * 5 * u) + 1.6, help ? A * 10 + ' rows' : 'big teeth', 4.4, '#b3123c', 'middle', '#fff6e0'); s += D.text(cx + cw / 2, cy + ch + 5.2, r.per + ' in each row', 3.7, INK, 'middle', '#fff6e0');
      // the order board: the digit in front of the kernels is the one these teeth take care of
      s += D.rect(2, 63.4, 29.4, 7.4, '#fffaf0', 1.8, 'stroke="#8a4f22" stroke-width=".6"') + K.txt(7.2, 68.9, A, 5.4, '#b3123c') + K.txt(10.6, 68.9, B, 5.4, '#1c5a99') + K.txt(20.4, 68.9, '× ' + r.per, 5.4, INK);
      [['big', 9.4, 11.6, 10.4, '#b3123c'], ['small', 24.6, 4.6, 3.8, '#1c5a99']].forEach(function (q) { var on = d.on === q[0], out = run && (q[0] === 'big' ? eaten < A : eaten >= A && eaten < bites); s += glass(q[1], 91, 12.6, 16, on && !X.won()) + (out ? '' : teeth(q[1], q[0] === 'big' ? 83.6 : 86.4, q[2], q[3], 0.25)); s += D.rect(q[1] - 7, 92.8, 14, 6.6, on ? '#fff3b0' : '#fffaf0', 1.4, 'stroke="' + q[4] + '" stroke-width=".6"') + K.txt(q[1], 97.7, ord(q[0]) || '?', 4.8, q[4]); });
      var n = d[d.on]; COL.forEach(function (c, i) { s += D.oval(c.x, BASE + 0.4, 8.6, 1.3, 'rgba(50,20,10,.35)'); if (!n[i]) s += D.rect(c.x - c.w / 2, BASE - c.h, c.w, c.h, 'rgba(255,250,240,.22)', 1.6, 'stroke="#fff3dc" stroke-width=".6" stroke-dasharray="1.5 1.1"') + K.txt(c.x, BASE - c.h / 2 + 1.8, c.v, 4.4, '#fff3dc'); for (j = n[i] - 1; j >= 0; j--) s += box(c.x, BASE - j * STEP, c.w, c.h, c.v, !j); if (n[i] && end && end !== 'empty') for (j = 0; j < 3; j++) s += corn(c.x + (j - 1) * c.w * 0.26, topOf(i, n[i]) - 0.6 - (j === 1 ? 1 : 0), Math.min(2.4, c.w * 0.2), j); });
      V.set(s);
    };
    warm.draw = function () { if (!X.started()) V.set(warm.svg()); };
    // the teeth do the whole cob by themselves
    var eat = function (then) {
      home(); var t1 = 560, t2 = Math.min(300, 1300 / B), all = A * t1 + B * t2, was = 0;
      run = tween(X, all, function (k) {
        var t = k * all, big = t < A * t1, i = big ? Math.floor(t / t1) : A + Math.min(B, Math.floor((t - A * t1) / t2)), q = big ? t % t1 / t1 : (t - A * t1) % t2 / t2, h = big ? 10 * u : u, y = cy + (big ? i * 10 : A * 10 + i - A) * u + h / 2, x = cx + q * cw;
        if (i > was) { was = i; eaten = i; sound(i % 2 ? 'ding' : 'tick'); fx.boom(st, 'smoke', cx + cw, y - h, { n: i <= A ? 12 : 4, size: i <= A ? 0.7 : 0.35, colors: ['#ffffff', '#fff0c8', '#ffd23f'] }); draw(); }
        W.set(k < 1 ? cob(cx, y - h / 2, 1, big ? 10 : 1, u, true) + D.rect(cx, y - h / 2, Math.max(0, x - cx), h, '#f3e2b5', 0, 'opacity=".9"') + teeth(x, y, Math.max(6, big ? h * 0.95 : 6), Math.max(5, big ? h * 1.15 : 5), Math.abs(Math.sin(t / 45))) : '');
      }, function () { run = null; eaten = bites; W.set(''); then(); });
    };
    var made = r.big + r.small;
    return {
      draw: draw,
      point: function () { if (end || run) return null; if (!X.help && !X.demo) return X.teach && !d.moved ? [COL[1].x + 3, 90] : null; var goal = digits(r[d.on]), i; for (i = 0; i < 3; i++) if (d[d.on][i] < goal[i]) return [COL[i].x + 5, 117]; for (i = 0; i < 3; i++) if (d[d.on][i] > goal[i]) return [COL[i].x + 3, topOf(i, d[d.on][i])]; return !r.given && d.on === 'big' && sum(d.small) !== r.small ? [27, 92] : null; },
      begin: function () { draw(); },
      miss: function () {
        var have = ord('big') + ord('small'), over = made - have; X.say('Ding! Ding! There he goes...');
        eat(function () { if (X.won()) return; if (over > 0) { end = 'over'; sound('toot'); fx.shake(st, 1.2); tween(X, 700, function (k) { level = Math.min(1, 0.3 + over / made * 0.75) * k; W.set(heap(level)); }); X.say(over + ' kernels have no box! Dig out Grandpa.'); } else { end = over < 0 ? 'empty' : 'mixed'; sound('no'); X.say(over < 0 ? (-over) + ' empty places. Grandpa wants more corn.' : 'The boxes went to the other teeth!'); } draw(); });
        X.later(8200, home);
      },
      win: function () { X.memo.kids = Math.min(5, (X.memo.kids || 0) + 1); X.say('Ding! Ding! Every kernel has a box.'); eat(function () { end = 'right'; draw(); fx.boom(st, 'confetti', 60, 66, { n: 40 }); fx.fly(st, X.pick(), [60, 40], [64, 74], { size: 10, spin: 360 }); if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#e4473f', '#ffffff']); }); }
    };
  }

  /* ---------------------------------------------------------------- game 2: a box for every bite */
  function boxes(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 79, 3, true), W = K.view(X, 0, 24, 100, 79, 12, true), warm = wakeUp(X), live = function () { return X.started() && !X.won(); };
    var GAP = 3, u = Math.min(55 / r.w, 46 / r.h, 2.9), W1 = tens(r.w) * 10 * u, H1 = tens(r.h) * 10 * u, cw = r.w * u + GAP, ch = r.h * u + GAP, cx = 36 + (62 - cw) / 2, cy = 32 + (49 - ch) / 2, org = [[cx, cy], [cx + W1 + GAP, cy], [cx, cy + H1 + GAP], [cx + W1 + GAP, cy + H1 + GAP]], popped = 0, end = null, run = null, fresh = '', peek = null;
    var home = function () { if (run) { run(); run = null; } popped = 0; end = null; W.set(''); };
    var place = function (z, i) { var p = r.z[z], c = i % p.c, q = Math.floor(i / p.c); return { x: org[z][0] + c * p.w * u, y: org[z][1] + q * p.h * u, w: p.w * u, h: p.h * u }; };
    var mid = function (z, i) { var b = place(z, i); return [b.x + b.w / 2, b.y + b.h / 2]; };
    // the next bite without a box; once all have one, the first that holds the other kind
    var next = function () { var z, i; for (z = 0; z < 4; z++) for (i = 0; i < r.n[z]; i++) if (!d.z[z][i]) return [z, i]; for (z = 0; z < 4; z++) for (i = 0; i < r.n[z]; i++) if (d.hold && d.z[z][i] !== d.hold && d.z[z][i] !== r.z[z].v) return [z, i]; return [0, 0]; };
    var dab = function (z, i) { if (!d.hold) { peek = [z, i]; sound('tick'); return false; } peek = null; if (d.z[z][i] === d.hold || (r.given && z)) return false; home(); d.z[z][i] = d.hold; d.moved = true; fresh = z + '.' + i; sound(d.hold === 100 ? 'chop' : d.hold === 10 ? 'pop' : 'tick'); return true; };
    var spot = K.hot(X, 'spot', 50, 50, 9.6, 9.6, 'The next bite', function () { var q = next(); dab(q[0], q[1]); }, 7);
    [100, 10, 1].forEach(function (v, i) { X.g(st.sprite({ id: 'box' + v, html: '<svg viewBox="-11 -16 22 17" style="width:100%;height:100%;overflow:visible">' + D.rect(-10.6, -15.6, 21.2, 16.4, '#fff6e0', 3, 'stroke="#8a4f22" stroke-width=".6"') + box(0, -0.4, [15, 12, 8.6][i], [13, 11, 8.6][i], v, true) + '</svg>', w: 25, h: 18, x: [18, 50, 82][i], y: 108.6, z: 9, label: 'A box for ' + v, tap: X.act(function () { d.hold = v; sound('ding'); }) })); });
    var hit = function (x, y) { var best = null, far = 3.4, z, i; for (z = 0; z < (r.given ? 1 : 4); z++) for (i = 0; i < r.n[z]; i++) { var b = place(z, i), dx = Math.max(b.x - x, 0, x - b.x - b.w), dy = Math.max(b.y - y, 0, y - b.y - b.h), e = Math.sqrt(dx * dx + dy * dy); if (e < far) { far = e; best = [z, i]; if (!e) return best; } } return best; }, at = -1;
    K.touch(st, { x: 33, y: 29, w: 66, h: 55, z: 11, on: live, start: function (p) { at = -1; if (!hit(p[0], p[1])) K.nope(st, p[0], p[1]); }, value: function () { return at; }, want: function (x, y) { var q = hit(x, y); return q ? q[0] * 100 + q[1] : null; }, set: function (v) { at = v; if (dab(Math.floor(v / 100), v % 100)) { X.say(X.askFor()); } else if (peek) X.say(['This bite is 10 rows of 10. Pick a box!', 'This bite is one line of 10. Pick a box!', 'This bite is one line of 10. Pick a box!', 'This bite is 1 kernel. Pick a box!'][peek[0]]); X.draw(); st.changed(); } });
    // a box can be carried to a bite as well: pressing it picks it, letting go over the cob dabs it there
    [100, 10, 1].forEach(function (v, i) { K.touch(st, { x: [5.5, 37.5, 69.5][i], y: 99.6, w: 25, h: 18, z: 10, on: live, start: function () { var e = st.sprites['box' + v]; if (e) e.el.click(); }, tap: function (x, y) { if (y > 88) return undefined; var q = hit(x, y); if (!q) return null; if (dab(q[0], q[1])) X.say(X.askFor()); X.draw(); st.changed(); return undefined; } }); });
    var held = function (z) { return d.z[z].reduce(function (a, b) { return a + b; }, 0); };
    var draw = function () {
      if (!X.started()) { V.set(warm.svg()); return; }
      var s = '', z, i, p, b, v, help = X.teach >= 1 || X.help || X.won(), mood = end === 'over' ? 'oh' : end === 'empty' ? 'sad' : X.won() && end ? 'yay' : 'gums', count = 0;
      s += rex(15, 58, 0.92, mood) + kids(X, cx, 98, cy - (help ? 3.4 : 0)) + husk(cx + cw - 0.5, cy, ch, 1).replace('<path', '<path opacity=".98"');
      s += D.rect(cx - 1.2, cy - 1.2, cw + 2.4, ch + 2.4, '#a8650f', 2.4);
      for (z = 0; z < 4; z++) { p = r.z[z]; s += cob(org[z][0], org[z][1], p.c * p.w, p.r * p.h, u, false); for (i = 0; i < r.n[z]; i++) { b = place(z, i); v = d.z[z][i]; count += 1; if (count <= popped) s += cob(b.x, b.y, p.w, p.h, u, true); s += D.rect(b.x + 0.15, b.y + 0.15, b.w - 0.3, b.h - 0.3, 'none', Math.min(1, b.w * 0.2), 'stroke="' + (z ? '#8f4a0a' : '#b3123c') + '" stroke-width="' + (z === 3 ? 0.3 : 0.6) + '"'); if (v) { var bh = z === 0 ? b.h * 0.62 : z === 3 ? b.h * 0.94 : clamp(Math.max(b.w, b.h) * 0.24, (z === 2 ? p.r : p.c) > 4 ? 3.2 : 4.4, (z === 2 ? p.r : p.c) > 4 ? 3.6 : 6.4), bw = v === 100 ? bh * 1.12 : v === 10 ? bh * 0.8 : bh * 0.62; if (z === 0 && v !== 100) bh *= v === 10 ? 0.6 : 0.36; if (z === 0) bw = bh * (v === 1 ? 0.8 : 1.05); var c0 = i % p.c - (p.c - 1) / 2, q0 = Math.floor(i / p.c) - (p.r - 1) / 2, ox = z === 2 ? q0 * b.w * Math.min(0.24, 0.66 / Math.max(1, p.r - 1)) : 0, oy = z === 1 ? c0 * b.h * Math.min(0.24, 0.66 / Math.max(1, p.c - 1)) : 0; s += '<g' + (fresh === z + '.' + i && !end && !run ? ' class="k-pop"' : '') + '>' + box(b.x + b.w / 2 + ox, b.y + b.h / 2 + bh / 2 + oy, bw, bh, v, z === 0) + '</g>'; } } }
      // a bite that is touched before a box is picked shows itself
      if (peek && !d.hold) { b = place(peek[0], peek[1]); s += D.rect(b.x, b.y, b.w, b.h, 'rgba(255,255,255,.45)', 0.8, 'class="k-pop" stroke="#ff3d7f" stroke-width="1"'); }
      // how long the sides are, in tens and ones
      s += D.text(cx + W1 / 2, cy - 2.4, tens(r.w) * 10, 4.2, '#b3123c', 'middle', '#fff6e0') + D.text(cx + W1 + GAP + ones(r.w) * u / 2, cy - 2.4, ones(r.w), 4.2, '#1c5a99', 'middle', '#fff6e0') + D.text(cx - 2.2, cy + H1 / 2 + 1.4, tens(r.h) * 10, 4.2, '#b3123c', 'end', '#fff6e0') + D.text(cx - 2.2, cy + H1 + GAP + ones(r.h) * u / 2 + 1.4, ones(r.h), 4.2, '#1c5a99', 'end', '#fff6e0');
      // the four amounts on the porch floor, one after the other
      for (z = 0; z < 4; z++) { var x = 13.4 + z * 24.4, w = z < 2 ? tens(r.h) * 10 : ones(r.h), t = z % 2 ? ones(r.w) : tens(r.w) * 10, on = held(z); s += D.rect(x - 11.6, 86.4, 23.2, 11.6, '#fffaf0', 1.8, 'stroke="' + (z ? '#8a4f22' : '#b3123c') + '" stroke-width=".7"') + K.txt(x, 90.7, t + ' × ' + w, 3.7, '#7a5a4a') + K.txt(x, 96.6, on || '?', 5.2, z ? INK : '#b3123c') + (z < 3 ? K.txt(x + 12.2, 94.4, '+', 4.2, '#fff3dc') : ''); }
      V.set(s); var q = next(), m = mid(q[0], q[1]); if (spot.x !== m[0] || spot.y !== m[1]) spot.moveTo(m[0], m[1], { jump: true });
      [100, 10, 1].forEach(function (v) { var e = st.get('box' + v); if (e) { e.el.style.transition = 'filter .15s'; e.el.style.filter = d.hold === v ? 'drop-shadow(0 0 1.200cqw #fff27a) drop-shadow(0 0 .6cqw #ff7a00)' : 'none'; e.el.style.opacity = !d.hold || d.hold === v ? 1 : 0.82; var frame = e.el.querySelector('rect'); if (frame) { frame.setAttribute('stroke', d.hold === v ? '#ff7a00' : '#8a4f22'); frame.setAttribute('stroke-width', d.hold === v ? '1.4' : '.6'); } } });
    };
    warm.draw = function () { if (!X.started()) V.set(warm.svg()); };
    var eat = function (then) {
      home(); fresh = ''; var all = Math.min(3000, 900 + r.all * 110), was = 0; run = tween(X, all, function (k) {
        var n = Math.min(r.all, Math.floor(k * r.all)), q = [0, 0], c = n; if (n > was) { was = n; popped = n; sound(n % 4 ? 'tick' : 'ding'); draw(); } if (k >= 1) { W.set(''); return; }
        while (q[0] < 3 && c >= r.n[q[0]]) { c -= r.n[q[0]]; q[0] += 1; } var b = place(q[0], c), h = Math.max(6, b.h * 1.1), w = Math.max(6, Math.min(b.w * 1.1, h * 1.4)); W.set(teeth(b.x + b.w / 2, b.y + b.h / 2, w, Math.min(h, w * 1.5), Math.abs(Math.sin(k * 40))));
      }, function () { run = null; popped = r.all; W.set(''); then(); });
    };
    return {
      draw: draw,
      point: function () { if (end || run) return null; var q = next(), m; if (!X.help && !X.demo) { if (!X.teach || d.moved) return null; m = mid(q[0], q[1]); return d.hold ? [m[0] + 2, m[1] + 4] : [36, 114]; } var v = r.z[q[0]].v; if (d.z.every(function (z) { return z.every(Boolean); }) && d.z[0].every(function (e) { return e === 100; })) return null; if (d.hold !== v) return [{ 100: 21, 10: 53, 1: 85 }[v], 114]; m = mid(q[0], q[1]); return [m[0] + 2, m[1] + 4]; },
      begin: function () { draw(); },
      miss: function () {
        var over = 0, less = 0; r.z.forEach(function (p, z) { d.z[z].forEach(function (v) { if (v < p.v) over += p.v - v; else less += v - p.v; }); }); X.say('Chomp! Chomp! There he goes...');
        eat(function () { if (X.won()) return; if (over) { end = 'over'; sound('toot'); fx.shake(st, 1.2); tween(X, 700, function (k) { W.set(heap(Math.min(1, 0.42 + over / (r.w * r.h) * 0.6) * k)); }); X.say(over + ' kernels have no box! Dig out Grandpa.'); } else { end = 'empty'; sound('no'); X.say('So much room, so little popcorn.'); } draw(); });
        X.later(7600, home);
      },
      win: function () { X.memo.kids = Math.min(5, (X.memo.kids || 0) + 1); X.say('Chomp! Every bite fits its box.'); eat(function () { end = 'right'; draw(); fx.boom(st, 'confetti', 62, 60, { n: 40 }); fx.fly(st, X.pick(), [60, 40], [40, 92], { size: 10, spin: 360 }); if (X.index === X.total - 1) fx.finale(X, ['#ffd23f', '#e4473f', '#ffffff']); }); }
    };
  }
})();
