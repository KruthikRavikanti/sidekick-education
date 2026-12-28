/* Sidekick game shell: marchingband. Marching Band. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Main Street is asleep. A band of mice plays on the town green, and every good song wakes up one more shop.
   A goose wants to be in the band. Wherever a number is too big, the goose takes the extra spot.
   One round is one job, named by its first key:
     horns: [3, 4]              load one horn for every mouse in 3 rows of 4.                    trap: 3 (counts the rows)
     drums: [3, 4]              hang one numbered drum for each row: 4 + 4 + 4.                  trap: [3, 4]
     floats: [3, 4]             3 floats with 4 mice on each.                                    trap: [5, 4, 3] (groups that are not equal)
     field: [4, 5]              drag the rope into 4 rows of 5.                                  trap: [4, 4]
     jumps: [6, 5]              jump down the street: 6 jumps of 5.                              trap: [6, 5] (one jump of 6, one of 5)
     sign: [4, 6], on: 'rows'   spin the big sign until it says 4 × 6 = 24. on: rows or floats.  trap: always 4 + 6 = 10
     turn: [6, 4], blank        turn the band sideways, then finish 4 × 6 = ?. blank: 'total' or 'factor'.   trap: 20
     photos: 24, start: 5       photograph every full rectangle of 24 mice.                      trap: [3] (the pairs left out, by the smaller number)
     roads: [9, 2]              a prime band only fits Skinny Street, a composite one takes Wide Street, 1 goes solo. trap: every odd number is called prime
   Round keys: the job, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, time (day dawn gold night fall spring street), play (false: no warm-up), horns (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, doc = document;
  var INK = '#3b2114', COATS = ['#e23b45', '#2f6fdb', '#f08c00', '#8a4fd3', '#0c9a9a', '#e0529c', '#5a9e2f', '#b5521b', '#4357ad', '#c2185b'], FUR = ['#c9ad97', '#b79f92', '#dcc7b0', '#a99aa0'];
  var WORD = { '🎺': ['trumpet', 'trumpets'], '🎷': ['sax', 'saxes'], '🥁': ['drum', 'drums'], '🪕': ['banjo', 'banjos'], '🎻': ['violin', 'violins'], '🎸': ['guitar', 'guitars'] };
  var SHOPS = [['PIES', '🥧', '#ff9db0'], ['HATS', '🎩', '#ffd166'], ['CHEESE', '🧀', '#8fd8ee'], ['SOCKS', '🧦', '#b9e48f'], ['TUBAS', '🎺', '#cdb4ff']];
  var AWAKE = ['The pie shop woke up!', 'The hat shop woke up!', 'The cheese shop woke up!', 'The sock shop woke up!', 'The whole street is awake!'];
  var TIMES = {
    day: { sky: ['#66c1ff', '#bfe9ff', '#fff3d6'], land: ['#93d86c', '#57ad48'], hill: '#a8dc98', mow: 0.14 }, dawn: { sky: ['#6f7fd6', '#f0a3c2', '#ffe2bd'], land: ['#9ad6a4', '#4a9d79'], hill: '#c79bc4', mow: 0.12 },
    gold: { sky: ['#ff8f66', '#ffc987', '#fff0c9'], land: ['#c9d66a', '#86ad45'], hill: '#eaa873', mow: 0.14 }, night: { sky: ['#12163f', '#2b2c74', '#5d4d9e'], land: ['#2f7f62', '#124438'], hill: '#262a63', mow: 0.05, dark: true },
    fall: { sky: ['#7fc4ea', '#d6ecf2', '#fff1d8'], land: ['#e9bf6a', '#c08a3e'], hill: '#d9885a', mow: 0.13, leaves: true }, spring: { sky: ['#8ad3f2', '#d9f3ff', '#fff0f6'], land: ['#a9e08a', '#68b957'], hill: '#f3b9d3', mow: 0.16 },
    street: { sky: ['#5fc6e8', '#c9f0f2', '#fff6dc'], land: ['#f0dfc6', '#d2b48f'], hill: '#9fd3a6', mow: 0.2, stones: true }
  }, NOW = TIMES.day;

  // ---------------------------------------------------------------- painted things
  // a mouse in uniform, standing on (0, 0), about 9 wide and 21 tall. o: c coat, f fur, mood idle happy hum sleep oh, item, dim
  var mouse = function (o) {
    var k = o.dim ? function (c) { return P.mix(c, '#151a45', 0.66); } : function (c) { return c; }, c = k(o.c || COATS[0]), f = k(o.f || FUR[0]), w = k('#ffffff'), g = k('#ffd23f'), e = k(INK), m = o.mood || 'idle', s = '';
    s += D.oval(0, 0.2, 3.9, 0.9, 'rgba(20,10,35,.24)') + D.oval(-1.6, -0.4, 1.7, 0.9, k('#4a3146')) + D.oval(1.6, -0.4, 1.7, 0.9, k('#4a3146')) + D.rect(-2.7, -3.4, 2.4, 2.8, w, 0.6) + D.rect(0.3, -3.4, 2.4, 2.8, w, 0.6);
    s += D.path('M-3.2 -2.700q-.6 -4.800 1 -6h4.400q1.600 1.200 1 6z', c) + D.path('M-2.300 -8.300l4.500 5.300M2.300 -8.300l-4.500 5.300', 'none', 'stroke="' + w + '" stroke-width=".85"') + D.circ(0, -5.700, 0.8, g);
    s += D.circ(-3.500, -13, 2.200, P.dark(f, 0.12)) + D.circ(3.500, -13, 2.200, P.dark(f, 0.12)) + D.circ(-3.500, -13, 1.300, k('#ffb3c4')) + D.circ(3.500, -13, 1.300, k('#ffb3c4')) + D.circ(0, -10.800, 3.500, f) + D.oval(0, -9.300, 2, 1.500, P.light(f, 0.45));
    s += m === 'sleep' ? D.path('M-2.300 -10.900q.8 .8 1.600 0M.7 -10.900q.8 .8 1.600 0', 'none', 'stroke="' + e + '" stroke-width=".5"') : m === 'happy' ? D.path('M-2.300 -10.600q.8 -1.200 1.600 0M.7 -10.600q.8 -1.200 1.600 0', 'none', 'stroke="' + e + '" stroke-width=".55"') : D.circ(-1.450, -10.900, 0.56, e) + D.circ(1.450, -10.900, 0.56, e);
    s += D.circ(0, -9.800, 0.58, k('#ff7a99')) + (m === 'happy' ? D.path('M-1.100 -8.800q1.100 1.700 2.200 0z', k('#8c2f3c')) : m === 'hum' ? D.circ(-2.100, -9.300, 0.9, k('#ff9db0')) + D.circ(2.100, -9.300, 0.9, k('#ff9db0')) + D.line(-0.7, -8.500, 0.7, -8.500, e, 0.4) : m === 'oh' ? D.oval(0, -8.400, 0.6, 0.8, k('#8c2f3c')) : D.path('M-.9 -8.700q.9 .7 1.800 0', 'none', 'stroke="' + e + '" stroke-width=".4"'));
    s += D.path('M0 -18.300q-1.700 -1.400 .2 -3q1.700 1.600 -.2 3z', w) + D.poly([[-2.400, -13.300], [2.400, -13.300], [2.900, -18.400], [-2.900, -18.400]], c) + D.poly([[-2.400, -13.300], [-1.300, -13.300], [-1.600, -18.400], [-2.900, -18.400]], P.light(c, 0.3)) + D.oval(0, -18.400, 2.900, 0.65, P.light(c, 0.38)) + D.rect(-2.600, -14.500, 5.200, 1.200, g, 0.4) + D.circ(0, -16.500, 0.85, g) + D.path('M-2.900 -13.500q2.900 1.500 5.800 0l-.4 1q-2.500 1.100 -5 0z', k('#2b2033'));
    if (o.item) s += D.circ(0.4, -5.400, 3.700, 'rgba(255,255,255,.4)') + D.pic(o.item, 0.4, -5.600, 8.800); else s += D.path('M-3 -7.800q-1.900 1.600 -.7 3.700M3 -7.800q1.900 1.600 .7 3.700', 'none', 'stroke="' + P.dark(c, 0.18) + '" stroke-width="1.400"') + D.circ(-3.600, -3.900, 0.75, w) + D.circ(3.600, -3.900, 0.75, w);
    return s;
  };
  // the goose. He is not in the band.
  var goose = function (o) {
    o = o || {}; var h = o.honk; return D.oval(0, 0.2, 5, 0.9, 'rgba(20,10,35,.24)') + D.path('M-1.600 -2.200v2M1.400 -2.200v2M-2.400 0h1.800M.6 0h1.800', 'none', 'stroke="#f08c00" stroke-width=".8"') + D.path('M-7 -7.600q1.200 3 0 3.200 2 3 6.400 3t5.800 -4.200q.2 -4 -2.600 -4.600 -4 -.4 -6.200 2.400z', '#ffffff') + D.path('M3 -7q.4 -5.600 1.500 -8.200', 'none', 'stroke="#ffffff" stroke-width="2.700"') + D.circ(4.900, -15.500, 2.150, '#ffffff') + D.path('M-4.600 -6.400q3 -2.400 5.400 .2 -2.200 2.800 -5.400 -.2z', '#d5deea')
      + (h ? D.poly([[6.500, -16.600], [10.400, -17.800], [6.900, -15.500]], '#ff9f1c') + D.poly([[6.600, -15.200], [10.200, -13.500], [6.300, -14.300]], '#f08c00') : D.poly([[6.600, -16.300], [10, -15.200], [6.500, -14.300]], '#ff9f1c')) + D.circ(5.500, -16, 0.45, INK) + (h ? D.path('M4.700 -17.200l1.500 .5', 'none', 'stroke="' + INK + '" stroke-width=".4"') : '') + D.poly([[2.200, -9.800], [4, -9], [2.400, -8]], '#e23b45') + D.poly([[5.800, -9.600], [4, -9], [5.600, -7.800]], '#e23b45') + (o.item ? D.pic(o.item, 11.500, -13.500, 7) : '') + (o.hat ? D.rect(3.300, -20.700, 3.200, 3.400, '#e23b45', 0.3) + D.rect(3.100, -18.200, 3.600, 0.8, '#ffd23f', 0.2) : '');
  };
  // a big friendly sign with light bulbs all around it
  var sign = function (x, y, w, h, on, c, slim) {
    var s = D.rect(x - w / 2, y - h / 2 + 0.9, w, h, 'rgba(40,16,8,.35)', 2.600) + D.rect(x - w / 2, y - h / 2, w, h, c || '#d62839', 2.600) + D.rect(x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, on ? '#fff8e2' : '#fdf0d5', 1.600), i, n = Math.round((w - 3) / 4.600), m = Math.max(1, Math.round((h - 3) / 4.600)), b = function (px, py, k) { return D.circ(px, py, 0.72, k % 2 === (on ? 0 : 1) ? '#fff6b8' : '#ffc93c', on && k % 2 ? 'class="k-glow"' : ''); };
    for (i = 0; i <= n; i++) { var px = x - w / 2 + 1.200 + i * (w - 2.400) / n; s += b(px, y - h / 2 + 1, i) + b(px, y + h / 2 - 1, i + 1); } if (!slim) for (i = 1; i < m; i++) { var py = y - h / 2 + 1 + i * (h - 2) / m; s += b(x - w / 2 + 1.100, py, i) + b(x + w / 2 - 1.100, py, i + 1); } return s;
  };
  // the bass drum with a number on it
  var drum = function (x, y, r, t, c, more) { return '<g ' + (more || '') + '>' + D.circ(x, y + r * 0.16, r, 'rgba(40,16,8,.3)') + D.circ(x, y, r, c || '#d62839') + D.circ(x, y, r * 0.8, '#fffaf0') + D.circ(x, y, r * 0.8, 'none', 'stroke="#ffd23f" stroke-width="' + (r * 0.09).toFixed(2) + '"') + K.txt(x, y + r * 0.42, t, r * 1.200, INK) + '</g>'; };
  // a parade float: a deck on wheels with bunting
  var cart = function (x, y, w, c) { var i, s = D.oval(x, y + 5.600, w * 0.48, 1, 'rgba(40,16,8,.25)') + D.rect(x - w / 2, y, w, 3.600, c, 1.200) + D.rect(x - w / 2, y, w, 1.100, P.light(c, 0.4), 0.55), n = Math.round(w / 3.400); for (i = 0; i < n; i++) s += D.poly([[x - w / 2 + i * w / n, y + 1.200], [x - w / 2 + (i + 1) * w / n, y + 1.200], [x - w / 2 + (i + 0.5) * w / n, y + 3.300]], i % 2 ? '#ffffff' : '#ffd23f'); [-0.32, 0.32].forEach(function (k) { s += D.circ(x + w * k, y + 4.300, 1.700, '#4a3146') + D.circ(x + w * k, y + 4.300, 0.75, '#ffd23f'); }); return s; };
  var flag = function (x, y, t, size, w) { return P.plank(x, y, w || Math.max(9, String(t).length * (size || 4) * 0.56 + 3), (size || 4) + 2, t, size || 4); };
  var shop = function (i, open, y) {
    var a = SHOPS[i], x = i * 20, c = open ? a[2] : P.mix(a[2], NOW.dark ? '#1a1d4d' : '#8088a8', NOW.dark ? 0.78 : 0.62), s = D.rect(x + 0.3, y + 5, 19.400, 13.300, c) + D.rect(x, y + 4.400, 20, 1.500, P.dark(c, 0.18), 0.4), k;
    if (open) { s += D.rect(x + 2, y + 11, 9.200, 6.300, '#fff3b0', 0.6) + D.pic(a[1], x + 6.600, y + 14, 5.800) + D.rect(x + 13, y + 11, 4.600, 7.300, '#7a4522', 0.8) + D.rect(x + 13.700, y + 11.700, 3.200, 2.800, '#fff3b0', 0.4) + D.circ(x + 16.700, y + 15.600, 0.4, '#ffd23f'); }
    else { s += D.rect(x + 2, y + 11, 15.800, 7.300, P.dark(c, 0.22), 0.5); for (k = 0; k < 4; k++) s += D.line(x + 2.400, y + 12.300 + k * 1.650, x + 17.400, y + 12.300 + k * 1.650, P.dark(c, 0.38), 0.4); }
    for (k = 0; k < 6; k++) s += D.path('M' + (x + 1 + k * 3) + ' ' + (y + 8.700) + 'h3v1.800a1.500 1.200 0 0 1 -3 0z', k % 2 ? '#ffffff' : open ? '#e23b45' : P.dark(c, 0.3), open ? '' : 'opacity=".7"');
    s += open ? sign(x + 10, y + 4.100, 19.200, 8.600, true, null, true) + K.txt(x + 10, y + 5.500, a[0], a[0].length > 5 ? 3.700 : 4.300, '#b3152c') : D.rect(x + 1.200, y + 0.6, 17.600, 7.400, P.dark(c, 0.3), 1.800) + D.rect(x + 2.400, y + 1.800, 15.200, 5, P.dark(c, 0.12), 1.200) + K.txt(x + 10, y + 5.500, a[0], a[0].length > 5 ? 3.500 : 4.100, P.dark(c, 0.34));
    return s;
  };

  K.look('marchingband', {
    world: 'none|none|0||bell|0', host: '🦭', fx: 'bell',
    art: function (p) {
      var t = NOW, T = p.T, y = p.top + 40, a = P.grad(t.sky), b = P.grad(t.land), s = a.def + b.def + D.rect(0, 0, 100, y + 3, a.url), i, r;
      if (t.dark) { for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 14), 0.16 + p.rnd() * 0.36, '#ffffff', 'opacity="' + (0.4 + p.rnd() * 0.6).toFixed(2) + '"'); s += P.moon(54, p.top + 0.5, 4.600); } else s += P.cloud(33, p.top - 2, 1) + P.sun(54, p.top + 1, 4.200) + P.cloud(72, p.top - 7, 0.8) + P.cloud(94, p.top + 4, 1);
      s += D.path('M0 ' + (y - 9) + 'Q20 ' + (y - 24) + ' 44 ' + (y - 12) + 'T100 ' + (y - 15) + 'V' + (y + 2) + 'H0Z', t.hill);
      if (p.H < 100) for (i = 0; i < 5; i++) s += shop(i, true, y - 17.500);
      s += D.rect(0, y, 100, T - y, b.url); for (i = -9; i < 9; i += 2) s += D.poly([[50 + i * 7, y], [50 + (i + 1) * 7, y], [50 + (i + 1) * 17, T], [50 + i * 17, T]], '#ffffff', 'opacity="' + t.mow + '"');
      if (t.stones) for (i = 0; i < 46; i++) { r = p.rnd(); s += D.oval(p.rnd() * 100, y + 4 + r * r * (T - y - 6), 1.300 + r * 2.600, 0.5 + r, '#b8946b', 'opacity=".28"'); } else s += P.grass(0, y + 3, 100, t.dark ? '#24654f' : t.leaves ? '#d9a24e' : '#6bbd57', 40);
      if (t.leaves) for (i = 0; i < 26; i++) s += D.oval(p.rnd() * 100, y + 6 + p.rnd() * (T - y - 8), 1.200, 0.7, ['#d9480f', '#f08c00', '#c92a2a'][i % 3], 'opacity=".7" transform="rotate(' + Math.round(p.rnd() * 40 - 20) + ' 50 100)"');
      s += D.rect(0, y - 0.4, 100, 1.900, t.stones ? '#ffffff' : '#fff6dd', 0, 'opacity=".9"') + D.rect(0, y + 1.500, 100, 0.9, 'rgba(60,28,8,.2)');
      if (t.dark) s += P.beam(2, y - 32, 40, T - 30, 34, '#fff6c9') + P.beam(98, y - 32, 60, T - 30, 34, '#fff6c9');
      return s + (t.stones ? '' : P.grass(0, T - 0.5, 100, t.dark ? '#0f3a30' : t.leaves ? '#a8742f' : '#4b9a3f', 40));
    },
    // Major Tusk, the drum major
    face: function (m) {
      var g = P.grad(['#c99684', '#a8715f'], 'ball'), h = P.grad(['#f2555f', '#d62839', '#a31327']), e = m === 'yay' ? D.path('M23 58q8 -11 16 0M61 58q8 -11 16 0', 'none', 'stroke="#3b2114" stroke-width="4.600"') : '<g class="lk-blink" style="transform-origin:50px 56px">' + D.oval(31, 56, m === 'oh' ? 6 : 5, m === 'oh' ? 7.500 : 6.200, '#3b2114') + D.oval(69, 56, m === 'oh' ? 6 : 5, m === 'oh' ? 7.500 : 6.200, '#3b2114') + D.circ(33, 53.500, 2, '#fff') + D.circ(71, 53.500, 2, '#fff') + '</g>';
      return g.def + h.def + D.path('M8 108q3 -22 42 -22t42 22z', '#d62839') + D.path('M8 108q1 -12 13 -17l5 17zM92 108q-1 -12 -13 -17l-5 17z', '#ffd23f') + D.oval(50, 64, 41, 31, g.url) + D.path('M76 24q15 -6 12 -24 -15 3 -15 19z', '#ffffff', 'stroke="#d8dfea" stroke-width="1"') + D.poly([[24, 6], [76, 6], [72, 34], [28, 34]], h.url) + D.oval(50, 6, 26, 4.500, '#f58a90') + D.rect(26, 27, 48, 7, '#ffd23f', 2) + D.circ(50, 16.500, 6.500, '#ffd23f') + D.path('M50 11.500l1.600 3.300 3.600 .4 -2.700 2.400 .8 3.600 -3.300 -1.800 -3.300 1.800 .8 -3.600 -2.700 -2.400 3.600 -.4z', '#d62839') + D.path('M22 34q28 9 56 0l2 6q-30 10 -60 0z', '#2b2033')
        + D.path('M40 84q-3 14 2 20 6 -7 5 -19zM60 84q3 14 -2 20 -6 -7 -5 -19z', '#ffffff', 'stroke="#d8cdbf" stroke-width="1"') + (m === 'yay' ? D.path('M43 84q7 13 14 0z', '#8c2f3c') : m === 'oh' ? D.oval(50, 88, 4.500, 5.500, '#8c2f3c') : '') + D.oval(36.500, 76, 18.500, 13, '#f0dccb') + D.oval(63.500, 76, 18.500, 13, '#f0dccb') + D.oval(50, 66, 7.500, 5, '#4a2c2c') + [[28, 75], [35, 80], [41, 74], [59, 74], [65, 80], [72, 75]].map(function (q) { return D.circ(q[0], q[1], 1.400, '#a8715f'); }).join('') + D.path('M20 74L4 69M20 80L4 83M80 74L96 69M80 80L96 83', 'none', 'stroke="#fff6e6" stroke-width="2"') + e;
    }
  });

  // ---------------------------------------------------------------- the band: every mouse is one group that glides to its place
  var troupe = function (X, z) {
    var NS = 'http://www.w3.org/2000/svg', sp = X.g(X.stage.sprite({ html: '<svg viewBox="0 26 100 100" style="width:100%;height:100%;overflow:visible"></svg>', w: 100, h: 100, x: 50, y: 76, z: z || 5, label: 'The band' })), svg = sp.el.querySelector('svg'), list = []; sp.el.style.pointerEvents = 'none';
    var api = { list: list,
      // items: { x, y, s, svg, wait, r (turn) }
      set: function (items, ms) {
        while (list.length > items.length) svg.removeChild(list.pop().g);
        items.forEach(function (m, i) {
          var n = list[i], fresh = !n; if (fresh) { n = { g: doc.createElementNS(NS, 'g'), key: null }; n.b = doc.createElementNS(NS, 'g'); n.g.appendChild(n.b); svg.appendChild(n.g); list.push(n); }
          var tf = 'translate(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px) rotate(' + (m.r || 0) + 'deg) scale(' + m.s.toFixed(3) + ')'; if (fresh && m.from && !fx.calm) { n.g.style.transform = 'translate(' + m.from[0] + 'px,' + m.from[1] + 'px) scale(' + m.s.toFixed(3) + ')'; void svg.getBoundingClientRect(); }
          n.g.style.transition = fx.calm || ms === 0 || (fresh && !m.from) ? 'none' : 'transform ' + (ms || 430) + 'ms cubic-bezier(.4,.1,.3,1) ' + (m.wait || 0) + 'ms'; n.g.style.transform = tf; if (n.key !== m.svg) { n.b.innerHTML = m.svg; n.key = m.svg; }
        });
      },
      hop: function (i, wait, high) { var n = list[i]; if (!n || fx.calm || !n.b.animate) return; n.b.animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(' + -(high || 4) + 'px) rotate(' + (i % 2 ? 5 : -5) + 'deg)' }, { transform: 'translateY(0px)' }], { duration: 340, delay: wait || 0, easing: 'ease-out' }); }
    };
    return api;
  };
  // where rows and columns go inside a box. at(r, c) is the spot under a mouse's feet
  var grid = function (rows, cols, b, big) {
    var tight = rows > 6 ? 10.800 : 14.300, cw = Math.min(b.w / cols, 15), ch = Math.min(b.h / (rows - 1 + 21 / tight), 24), s = Math.min(cw / (cols > 10 ? 7.400 : 9.200), ch / tight, big || 1.250), h, top;
    cw = cols > 10 ? cw : Math.min(cw, s * 12.500); ch = Math.min(ch, s * 21); h = (rows - 1) * ch + 21 * s; top = b.y + (b.h - h) / 2;
    return { s: s, cw: cw, ch: ch, x0: b.x + b.w / 2 - cols * cw / 2, y0: top, w: cols * cw, h: h, at: function (r, c) { return [b.x + b.w / 2 + (c - (cols - 1) / 2) * cw, top + 21 * s + r * ch]; }, mid: function (r) { return top + 21 * s + r * ch - 8 * s; } };
  };
  // n mice try to stand in some rows. The ones that do not fit stand in a last short line of their own
  var lineup = function (n, rows, b) {
    var cols = Math.floor(n / rows), left = n - rows * cols, G = grid(rows + (left ? 1 : 0), Math.max(cols, left), b, 1.150), out = [], i, a;
    for (i = 0; i < n; i++) { var over = i >= rows * cols, r = over ? rows : Math.floor(i / cols), c = over ? i - rows * cols : i % cols; a = G.at(r, 0); out.push({ x: b.x + b.w / 2 + (c - ((over ? left : cols) - 1) / 2) * G.cw, y: a[1] + (left ? (over ? 1.200 : -1) : 0), r: r, c: c, over: over }); }
    return { s: G.s, cw: G.cw, cols: cols, left: left, spots: out, x: b.x + b.w / 2 - cols * G.cw / 2, w: cols * G.cw, y: G.y0 - (left ? 1 : 0), h: 21 * G.s + (rows - 1) * G.ch };
  };
  var one = function (r, c, o) { return mouse(Object.assign({ c: COATS[r % 10], f: FUR[(r * 3 + c) % 4] }, o || {})); };
  // floats in one or two lines: spot k on float i
  var fleet = function (n, b, each) { var per = n <= 3 ? n : Math.ceil(n / 2), lines = n <= 3 ? 1 : 2, fw = Math.min(b.w / per - 3, 30), fh = b.h / lines, wide = each > 6 ? Math.ceil(each / 2) : 3, cw = Math.min(fw / wide, 9.500), s = Math.min(cw / 8.400, (fh - 8) / 32, 0.98); return { w: fw, s: s, at: function (i) { var l = Math.floor(i / per), inLine = l ? n - per : per; return [b.x + b.w / 2 + ((i % per) - (inLine - 1) / 2) * (b.w / per), b.y + (l + 1) * fh - 8]; }, spot: function (i, k, cnt) { var a = this.at(i), rows = Math.max(1, Math.ceil(cnt / wide)), first = cnt - (rows - 1) * wide, row = k < first ? 0 : 1 + Math.floor((k - first) / wide), inRow = row ? wide : first, c = row ? (k - first) % wide : k; return [a[0] + (c - (inRow - 1) / 2) * cw, a[1] + 0.6 - (rows - 1 - row) * s * 9]; },
      // the steps the back lines stand on
      steps: function (i, cnt, c) { var a = this.at(i), rows = Math.ceil(cnt / wide), j, o = ''; for (j = rows - 1; j > 0; j--) o += D.rect(a[0] - fw / 2 + 1.200, a[1] - j * s * 9 + 0.4, fw - 2.400, s * 9 + 0.6, P.dark(c, 0.12 + j * 0.1), 0.8) + D.rect(a[0] - fw / 2 + 1.200, a[1] - j * s * 9 + 0.4, fw - 2.400, 1, P.light(c, 0.25), 0.5); return o; } }; };
  // press or drag a thing from the shelf: both press its own key. hit(x, y) says whether the drop counts
  var grab = function (X, sp, html, size, hit) {
    var el = sp.el, st = X.stage, from = null, ghost = null, eat = false; el.style.touchAction = 'none'; el.style.cursor = 'grab';
    var put = function (e) { var p = st.toUnits(e.clientX, e.clientY); ghost.style.left = 'calc(' + (p.x - size / 2) + '*1cqw)'; ghost.style.top = 'calc(' + (p.y - size / 2) + '*1cqw)'; return p; }, end = function () { if (ghost) ghost.remove(); ghost = null; from = null; el.style.opacity = ''; };
    el.addEventListener('pointerdown', function (e) { if (!X.started() || X.won()) return; from = [e.clientX, e.clientY]; eat = false; try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
    el.addEventListener('pointermove', function (e) { if (!from) return; if (!ghost) { if (Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) < 9) return; ghost = doc.createElement('div'); ghost.style.cssText = 'z-index:48;pointer-events:none;width:' + size + 'cqw;height:' + size + 'cqw'; ghost.innerHTML = html(); st.el.appendChild(ghost); el.style.opacity = '.45'; sound('tick'); } put(e); });
    el.addEventListener('pointerup', function (e) { var g = ghost, p = g ? put(e) : null; end(); if (!g) return; eat = false; if (hit(p.x, p.y)) el.click(); else sound('no'); eat = true; setTimeout(function () { eat = false; }, 60); }); el.addEventListener('pointercancel', end);
    el.addEventListener('click', function (e) { if (eat) { eat = false; e.stopImmediatePropagation(); } }, true);
  };
  // one wheel of the big sign: swipe it, or tap its top or bottom half
  var reel = function (X, id, x, y, w, h, label, step) {
    K.hot(X, id + 'Up', x, y - h / 4, w, h / 2, label + ', next', function () { step(1); }); K.hot(X, id + 'Dn', x, y + h / 4, w, h / 2, label + ', back', function () { step(-1); });
    K.touch(X.stage, { x: x - w / 2, y: y - h / 2, w: w, h: h, z: 12, on: function () { return X.started() && !X.won(); }, tap: function (px, py) { return py < y ? id + 'Up' : id + 'Dn'; }, scrub: { y: [id + 'Dn', id + 'Up'] }, per: 5 });
    return function (t, tag, hot) { return D.rect(x - w / 2, y - h / 2, w, h, '#4a1c2c', 2) + D.rect(x - w / 2 + 0.7, y - h / 2 + 5, w - 1.400, h - 10, hot ? '#fff3b0' : '#fffaf0', 1.200) + D.poly([[x - 2.200, y - h / 2 + 3.700], [x + 2.200, y - h / 2 + 3.700], [x, y - h / 2 + 1.300]], '#ffd23f') + D.poly([[x - 2.200, y + h / 2 - 3.700], [x + 2.200, y + h / 2 - 3.700], [x, y + h / 2 - 1.300]], '#ffd23f') + K.txt(x, y + 3.300, t, 9.500, INK) + (tag ? K.txt(x, y + h / 2 + 4.400, tag, 3.500, '#7a1c2c') : ''); };
  };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, pair = function (o, k, no, a, b) { var v = o[k]; if (!Array.isArray(v) || v.length !== 2 || !int(v[0], 1, a) || !int(v[1], 1, b)) no('needs `' + k + ': [rows, in each]`, up to ' + a + ' and ' + b); return v; };
  var fac = function (n) { var out = [], a; for (a = 1; a * a <= n; a++) if (n % a === 0) out.push(a); return out; }, same = function (a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }, taps = function (list) { return list.filter(function (s) { return s.times > 0; }); }, rep = function (n, v) { var a = []; while (a.length < n) a.push(v); return a; };

  var JOBS = {
    /* ------------------------------------------------ load one horn for every mouse */
    horns: {
      read: function (o, no) { var v = pair(o, 'horns', no, 5, 5), n = v[0] * v[1]; if (!int(o.trap, 1, 30) || o.trap === n) no('needs a `trap` from 1 to 30 that is not ' + n); return { rows: v[0], cols: v[1], n: n, trap: o.trap }; },
      data: function () { return { n: 0 }; }, say: function (G) { return G.teach >= 2 ? 'Tap a row to count it. Then slide over the shelf to load.' : 'Slide over the shelf to load.'; }, action: 'Play!',
      ask: function (r, G) { return r.rows + ' rows of ' + r.cols + '. One ' + WORD[G.PICKS[G.memo.kind]][0] + ' for each mouse!'; }, win: function (r) { return r.rows + ' rows of ' + r.cols + ' is ' + rep(r.rows, r.cols).join(' + ') + ' = ' + r.n + '.'; }, why: function (r) { return r.trap === r.rows ? r.trap + ' is how many rows. Count the mice in every row.' : 'Count every row. Each row has ' + r.cols + '.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.n; return (slip ? [] : rep(r.rows, 0).map(function (z, i) { return { tap: 'row' + (i + 1) }; })).concat(taps([{ tap: 'five', times: Math.floor(v / 5) }, { tap: 'more', times: v % 5 }])); },
      how: function (r) { return [{ at: 0, say: 'Tap a row to count its mice.' }, { at: r.rows, say: 'This shelf goes to the band. Load one for each mouse.' }]; },
      lesson: function (r, G) { return [{ at: 0, say: 'Count row by row. Every row has ' + r.cols + ' mice.' }, { at: 1, say: rep(r.rows, r.cols).join(' + ') + ' is ' + r.n + ' mice.' }, { at: r.rows, say: r.n + ' mice need ' + r.n + ' ' + WORD[G.PICKS[G.memo.kind]][1] + '. Load ' + r.n + '!' }]; },
      check: function (r, d) { return d.n === r.n; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, G = grid(r.rows, r.cols, { x: 11, y: 43, w: 48, h: 56 }), told = [], shown = false, kx = function (k) { return 73.600 + (k % 5) * 5.200; }, ky = function (k) { return 80 - Math.floor(k / 5) * 6.400; }, i, num = K.readout(X, 84, 91.500, 25, 9);
        var add = function (v) { return function () { shown = false; if (d.n + v < 0 || d.n + v > 30) { sound('no'); return; } d.n += v; d.moved = true; sound(v > 0 ? 'pop' : 'tick'); }; };
        for (i = 0; i < r.rows; i++) (function (k) { K.hot(X, 'row' + (k + 1), G.x0 + G.w / 2 - 2, G.mid(k), G.w + 12, G.ch, 'Row ' + (k + 1), function () { told[k] = true; for (var c = 0; c < r.cols; c++) B.hop(k * r.cols + c, c * 70); sound('pop'); fx.note(st, G.x0 + G.w + 2, G.mid(k) - 2, '+' + r.cols, '#fff3b0'); }); })(i);
        X.key('less', '− 1', 24, 22, false, 'One less', add(-1), 5, 108); X.key('more', '+ 1', 50, 22, false, 'One more', add(1), 5, 108); X.key('five', '+ 5', 76, 22, false, 'Five more', add(5), 5, 108);
        K.touch(st, { x: 70, y: 44, w: 28, h: 41, z: 11, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (px, py) { var row = Math.floor((83.200 - py) / 6.400), c = Math.floor((px - 71) / 5.200); return row < 0 ? 0 : Math.min(5, row) * 5 + Math.max(0, Math.min(4, c)) + 1; }, set: function (v) { shown = false; d.n = v; d.moved = true; sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var on = shown || X.won(), show = X.teach >= 1 || X.help || X.won(), items = [], s = '', run = 0, q, c, e = X.pick();
            for (i = 0; i < r.rows; i++) { for (c = 0; c < r.cols; c++) { q = i * r.cols + c; var a = G.at(i, c), has = on && q < d.n; items.push({ x: a[0], y: a[1], s: G.s, svg: one(i, c, { mood: on ? (has ? 'happy' : 'hum') : 'idle', item: has ? e : '' }) }); } if (told[i]) { run += r.cols; if (show) s += flag(G.x0 + G.w + 5, G.mid(i), run, 4.200, 8.500); } if (on && d.n < (i + 1) * r.cols) s += D.text(G.x0 + G.w + 3.500, G.at(i, r.cols - 1)[1] - G.s * 14, 'hm', 3.600, '#7a4a8a'); s += flag(6.200, G.mid(i), i + 1, 4.200, 7); }
            if (on && d.n > r.n) items.push({ x: 62, y: 98, s: 0.95, svg: goose({ honk: true, item: e }), from: [110, 98] });
            B.set(items);
            s += D.rect(69.800, 44, 28.400, 41, '#8a5228', 2) + D.rect(71, 45.200, 26, 38, '#5f3617', 1.200); for (i = 0; i < 6; i++) s += D.rect(71, 82.600 - i * 6.400, 26, 0.9, '#c98a52'); s += D.circ(74.500, 86.300, 2.200, '#4a3146') + D.circ(93.500, 86.300, 2.200, '#4a3146') + D.circ(74.500, 86.300, 0.9, '#ffd23f') + D.circ(93.500, 86.300, 0.9, '#ffd23f');
            for (i = 0; i < 30; i++) if (i < d.n) { if (!on) s += D.pic(e, kx(i), ky(i), 5.400); } else s += D.circ(kx(i), ky(i) + 0.4, 0.6, 'rgba(255,240,210,.28)');
            V.set(s); num.set(String(d.n), '', 6);
          },
          point: function () { if (X.teach >= 2 || X.help) for (i = 0; i < r.rows; i++) if (!told[i]) return [G.x0 + G.w / 2, G.at(i, 0)[1] - 3]; var v = r.n - d.n; return !v ? null : v >= 5 ? [79, 112] : v > 0 ? [53, 112] : [27, 112]; },
          miss: function () { shown = true; told = []; sound('toot'); X.say(d.n > r.n ? 'Too many! The goose took ' + (d.n - r.n === 1 ? 'one' : 'the extras') + '.' : (r.n - d.n) + ' mice have none. They hum instead!'); for (i = 0; i < Math.min(d.n, r.n); i++) B.hop(i, i * 60); X.later(5200, function () { shown = false; X.say(X.askFor()); }); }
        };
      }
    },
    /* ------------------------------------------------ one numbered drum calls one row */
    drums: {
      read: function (o, no) { var v = pair(o, 'drums', no, 5, 5), t = o.trap, a = rep(v[0], v[1]); if (!Array.isArray(t) || !t.length || t.length > 5 || !t.every(function (x) { return int(x, 1, 6); }) || same(t, a)) no('needs a `trap`: 1 to 5 drum numbers that are not ' + a.join(', ')); var opts = [v[1], v[0]].concat(t), k = 2; opts = opts.filter(function (x, i) { return opts.indexOf(x) === i; }); while (opts.length < 4) { if (opts.indexOf(k) < 0) opts.push(k); k += 1; } return { rows: v[0], cols: v[1], n: v[0] * v[1], ans: a, trap: t, opts: opts.slice(0, 4).sort() }; },
      data: function () { return { line: [] }; }, say: 'Drag drums up to the pole. One drum calls one row.', action: 'March!',
      ask: function (r) { return 'Wake ' + r.rows + ' rows of ' + r.cols + '. What do the drums say?'; }, win: function (r) { return r.ans.join(' + ') + ' = ' + r.n + '. One ' + r.cols + ' for each row.'; }, why: function (r) { return 'Every row has ' + r.cols + '. So every drum says ' + r.cols + '.'; },
      steps: function (r, slip) { return (slip ? r.trap : r.ans).map(function (v) { return { tap: 'drum' + v }; }); },
      how: function (r) { return [{ at: 0, say: 'One drum wakes one row. This drum is for row 1.' }, { at: 1, say: 'The number says how many mice wake up.' }, { at: r.rows, say: 'The whole band is up. Press March!' }]; },
      lesson: function (r) { return [{ at: 0, say: 'Row 1 has ' + r.cols + ' mice. So its drum says ' + r.cols + '.' }, { at: 1, say: 'The next row has ' + r.cols + ' too. It needs its own drum.' }, { at: r.rows, say: r.ans.join(' + ') + ' = ' + r.n + '. One ' + r.cols + ' for each row.' }]; },
      check: function (r, d) { return same(d.line, r.ans); }, trap: function (r, d) { return same(d.line, r.trap); }, ready: function (r, d) { return d.line.length > 0; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, G = grid(r.rows, r.cols, { x: 16, y: 41.500, w: 72, h: 44.500 }), shown = false, dx = function (k) { return 10 + k * 15.200; }, last = -1;
        var hang = function (v) { return function () { if (d.line.length >= 5) { sound('no'); X.say('The pole is full!'); return; } d.line.push(v); d.moved = true; shown = false; last = d.line.length - 1; sound('chop'); fx.boom(st, 'ring', dx(last), 93, { colors: ['#fff3b0'], size: 0.8 }); var k = last; if (k < r.rows) for (var c = 0; c < Math.min(v, r.cols); c++) B.hop(k * r.cols + c, 90 + c * 70); }; };
        r.opts.forEach(function (v, k) { var face = '<svg viewBox="0 0 14 14" style="width:100%;height:100%">' + drum(7, 6.600, 6, v, '#b5521b') + '</svg>', sp = X.g(st.sprite({ id: 'drum' + v, html: face, w: 15, h: 15, x: 13 + k * 18.500, y: 110, z: 10, label: 'Drum ' + v, tap: X.act(hang(v)) })); grab(X, sp, function () { return face; }, 15, function (x, y) { return y < 102; }); });
        X.key('undo', '↩', 89, 15, false, 'Take the last drum down', function () { shown = false; if (!d.line.length) { sound('no'); return; } d.line.pop(); d.moved = d.line.length > 0; last = -1; sound('tick'); }, 5, 110);
        K.touch(st, { x: 2, y: 86, w: 96, h: 15, z: 8, on: function () { return X.started() && !X.won() && d.line.length > 0; }, tap: function (px, py) { for (var k = 0; k < d.line.length; k++) if (Math.abs(px - dx(k)) < 7 && Math.abs(py - 94) < 7.500) return 'undo'; return null; } });
        return {
          draw: function () {
            var on = shown || X.won() || X.teach >= 1 || X.help, items = [], s = '', i, c, sum = d.line.reduce(function (a, b) { return a + b; }, 0), geese = 0;
            for (i = 0; i < r.rows; i++) { var v = d.line[i] || 0; for (c = 0; c < r.cols; c++) { var a = G.at(i, c), up = on && c < v; items.push({ x: a[0], y: a[1] - (up ? 0.6 : 0), s: G.s, svg: one(i, c, { mood: X.won() ? 'happy' : up ? 'idle' : 'sleep' }) }); if (!up && c === r.cols - 1) s += K.txt(a[0] + 4 * G.s + 1.500, a[1] - 15 * G.s, 'z', 4, NOW.dark ? '#dfe6ff' : '#4a4f8c') + K.txt(a[0] + 4 * G.s + 4, a[1] - 18 * G.s, 'z', 2.800, '#4a4f8c'); } if (on && v > r.cols) geese += v - r.cols; s += flag(6.500, G.mid(i), 'row ' + (i + 1), 3.200, 11); }
            for (i = r.rows; i < d.line.length; i++) geese += on ? d.line[i] : 0;
            if (geese) items.push({ x: 90, y: 84, s: 0.95, svg: goose({ honk: shown }), from: [112, 84] });
            B.set(items);
            s += D.rect(3, 101.600, 78, 17.400, 'rgba(90,50,24,.28)', 3) + D.rect(2.500, 117, 79, 2.600, '#a9703d', 1) + D.rect(2.500, 117, 79, 0.9, '#dca468', 0.5) + D.line(2, 87.400, 98, 87.400, '#7a4a2a', 1.300) + D.circ(2.500, 87.400, 1.200, '#ffd23f') + D.circ(97.500, 87.400, 1.200, '#ffd23f');
            for (i = 0; i < 5; i++) if (i < d.line.length) { s += D.line(dx(i), 87.400, dx(i), 90, '#7a4a2a', 0.6) + drum(dx(i), 94, 5.700, d.line[i], i < r.rows ? COATS[i] : '#6b7487', i === last || X.won() ? 'class="k-pop" style="animation-delay:' + (X.won() ? i * 0.18 : 0) + 's"' : ''); if (i) s += D.text(dx(i) - 7.600, 96, '+', 5.600, '#7a1c2c'); } else if (i === d.line.length && !X.won()) s += D.circ(dx(i), 94, 5.200, 'rgba(255,250,240,.35)', 'stroke="#7a4a2a" stroke-width=".5" stroke-dasharray="1.500 1.200"');
            if (d.line.length && (X.won() || X.teach >= 1 || X.help)) s += sign(d.line.length < 5 ? dx(d.line.length) + (X.won() ? 3 : 15.500) : 89.500, 94, d.line.length < 5 ? 16 : 14, 11, X.won()) + K.txt(d.line.length < 5 ? dx(d.line.length) + (X.won() ? 3 : 15.500) : 89.500, 96.100, '= ' + sum, d.line.length < 5 ? 5.800 : 4.800, '#b3152c');
            V.set(s);
          },
          point: function () { if (d.line.some(function (v) { return v !== r.cols; }) || d.line.length > r.rows) return [92, 116]; return d.line.length < r.rows ? [16 + r.opts.indexOf(r.cols) * 18.500, 114] : null; },
          miss: function () { shown = true; sound('toot'); X.say(d.line.length < r.rows ? 'Row ' + (d.line.length + 1) + ' is still asleep. Call every row!' : d.line.length > r.rows ? 'Too many drums! Only the goose came.' : 'Some mice are still asleep. Look at each row.'); X.later(5200, function () { shown = false; X.say(X.askFor()); }); }
        };
      }
    },
    /* ------------------------------------------------ equal groups on parade floats */
    floats: {
      read: function (o, no) { var v = pair(o, 'floats', no, 6, 6), t = o.trap, a = rep(v[0], v[1]); if (!Array.isArray(t) || !t.length || t.length > 6 || !t.every(function (x) { return int(x, 0, 6); }) || same(t, a)) no('needs a `trap`: how many mice on each float'); return { a: v[0], b: v[1], n: v[0] * v[1], ans: a, trap: t }; },
      data: function () { return { f: [] }; }, say: 'Bring in floats. Then tap a float to put a mouse on.', action: 'Roll out!',
      ask: function (r) { return 'The mayor wants ' + r.a + ' × ' + r.b + ' on floats. Load them!'; }, win: function (r) { return r.a + ' floats with ' + r.b + ' on each: ' + r.a + ' × ' + r.b + ' = ' + r.n + '.'; }, why: function (r) { return 'The floats must be equal. Put ' + r.b + ' on every one.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans; return [{ tap: 'float', times: v.length }].concat(taps(v.map(function (n, i) { return { tap: 'f' + (i + 1), times: n }; }))); },
      how: function (r) { return [{ at: 0, say: 'First bring in ' + r.a + ' floats.' }, { at: r.a, say: 'Tap a float. A mouse jumps on!' }, { at: r.a + r.b, say: 'Every float gets the same number.' }]; },
      lesson: function (r) { return [{ at: 0, say: r.a + ' × ' + r.b + ' means ' + r.a + ' equal groups. Bring ' + r.a + ' floats.' }, { at: r.a, say: 'Every float gets the same: ' + r.b + ' mice.' }, { at: r.a + r.n - 1, say: r.ans.join(' + ') + ' = ' + r.n + '. So ' + r.a + ' × ' + r.b + ' = ' + r.n + '.' }]; },
      check: function (r, d) { return same(d.f, r.ans); }, trap: function (r, d) { return same(d.f, r.trap); }, ready: function (r, d) { return d.f.length > 0 && d.f.some(function (v) { return v > 0; }); },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, box = { x: 3, y: 42, w: 94, h: 58 }, rolled = false, hist = [], i, lay = function () { return fleet(Math.max(1, d.f.length), box, Math.max.apply(null, [3].concat(d.f))); };
        // six see-through buttons that move with the floats
        for (i = 0; i < 6; i++) (function (k) { K.hot(X, 'f' + (k + 1), 50, 60, 20, 20, 'Float ' + (k + 1), function () { rolled = false; if (k >= d.f.length) return; if (d.f[k] >= 6) { sound('no'); X.say('This float is full!'); return; } d.f[k] += 1; hist.push(k); d.moved = true; sound('pop'); }); })(i);
        X.key('float', '+ float', 24, 34, true, 'One more float', function () { rolled = false; if (d.f.length >= 6) { sound('no'); return; } d.f.push(0); hist.push(-1); d.moved = true; sound('toot'); }, 5, 110); X.key('undo', '↩', 88, 16, false, 'Take the last one back', function () { rolled = false; if (!hist.length) { sound('no'); return; } var k = hist.pop(); if (k < 0) d.f.pop(); else d.f[k] -= 1; sound('tick'); }, 5, 110);
        return {
          draw: function () {
            var L = lay(), s = '', items = [], k, avg = d.f.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, d.f.length), show = X.teach >= 2 || X.help || X.won();
            for (i = 0; i < 6; i++) { var h = st.sprites['f' + (i + 1)]; h.el.style.transition = 'none'; if (i < d.f.length) { var a = L.at(i); h.set({ html: '<div class="lk-hot"></div>', w: L.w, h: 26 }); h.moveTo(a[0], a[1] - 6, { jump: true }); h.show(); } else h.hide(); }
            d.f.forEach(function (n, f) { var a = L.at(f), tilt = rolled ? Math.max(-9, Math.min(9, (n - avg) * 7)) : 0; s += '<g transform="rotate(' + tilt.toFixed(1) + ' ' + a[0] + ' ' + a[1] + ')">' + L.steps(f, n, COATS[f]) + cart(a[0], a[1], L.w, COATS[f]) + '</g>' + D.circ(a[0], a[1] + 7.600, 3.300, '#fffaf0', 'stroke="' + COATS[f] + '" stroke-width=".9"') + K.txt(a[0], a[1] + 9.300, n, 4.600, INK); for (k = 0; k < n; k++) { var q = L.spot(f, k, n); items.push({ x: q[0], y: q[1] + (rolled ? Math.sin(tilt / 57.3) * (q[0] - a[0]) : 0), s: L.s, r: tilt, svg: one(f, k, { mood: X.won() ? 'happy' : rolled && tilt ? 'oh' : 'idle' }), from: [108, 96] }); } });
            if (!d.f.length) s += D.text(50, 68, 'No floats yet', 5, '#8a6a4a');
            s += show ? sign(60, 110, 30, 12, X.won()) + K.txt(60, 109.600, r.a + ' × ' + r.b + (X.won() ? ' = ' + r.n : ''), 5, '#b3152c') + K.txt(60, 113.400, r.a + ' floats of ' + r.b, 2.900, INK) : sign(60, 110, 30, 12, false) + K.txt(60, 112.200, r.a + ' × ' + r.b, 6, '#b3152c');
            V.set(s); B.set(items);
          },
          point: function () { if (d.f.length < r.a) return [28, 115]; if (d.f.length > r.a) return [92, 116]; var L = lay(); for (i = 0; i < d.f.length; i++) if (d.f[i] !== r.b) { if (d.f[i] > r.b) return [92, 116]; var a = L.at(i); return [a[0], a[1] - 5]; } return null; },
          miss: function () { rolled = true; sound('toot'); var eq = d.f.every(function (v) { return v === d.f[0]; }); X.say(!eq ? 'Wobble! The floats are not equal.' : d.f.length === r.b && d.f[0] === r.a ? 'That is ' + r.b + ' floats of ' + r.a + '. Make ' + r.a + ' floats of ' + r.b + '.' : 'That is ' + d.f.length + ' floats of ' + d.f[0] + '.'); X.later(5200, function () { rolled = false; X.say(X.askFor()); }); },
          win: function () { d.f.forEach(function (n, f) { for (var k = 0; k < n; k++) B.hop(f * n + k, f * 160 + k * 40); }); }
        };
      }
    },
    /* ------------------------------------------------ drag the rope into rows and columns */
    field: {
      read: function (o, no) { var v = pair(o, 'field', no, 6, 8), t = o.trap; if (!Array.isArray(t) || !int(t[0], 1, 6) || !int(t[1], 1, 8) || same(t, v)) no('needs a `trap: [rows, in each]`'); return { a: v[0], b: v[1], n: v[0] * v[1], trap: t }; },
      data: function () { return { a: 1, b: 2 }; }, say: 'Drag the rope corner. The mice line up in rows.', action: 'Line up!',
      ask: function (r) { return 'The TV camera wants ' + r.a + ' × ' + r.b + ' in rows!'; }, win: function (r) { return r.a + ' rows of ' + r.b + ': ' + r.a + ' × ' + r.b + ' = ' + r.n + '.'; }, why: function (r) { return 'You need ' + r.a + ' rows with ' + r.b + ' in every row.'; },
      steps: function (r, slip) { var v = slip ? r.trap : [r.a, r.b]; return taps([{ tap: 'aMore', times: v[0] - 1 }, { tap: 'bMore', times: v[1] - 2 }, { tap: 'bLess', times: 2 - v[1] }]); },
      how: function (r) { return [{ at: 0, say: 'Drag the rope corner down for more rows.' }, { at: r.a - 1, say: 'Drag it sideways for more in each row.' }]; },
      lesson: function (r) { return [{ at: 0, say: 'The first number is the rows. Make ' + r.a + ' rows.' }, { at: r.a - 1, say: 'The next number is how many in each row: ' + r.b + '.' }, { at: r.a + r.b - 3, say: r.a + ' rows of ' + r.b + ' is ' + r.n + ' mice.' }]; },
      check: function (r, d) { return d.a === r.a && d.b === r.b; }, trap: function (r, d) { return d.a === r.trap[0] && d.b === r.trap[1]; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, x0 = 16, y0 = 49, cw = 9.900, ch = 8.300, i, step = function (k, v, top) { return function () { if (d[k] + v < 1 || d[k] + v > top) { sound('no'); return; } d[k] += v; d.moved = true; sound(v > 0 ? 'pop' : 'tick'); }; };
        X.key('aLess', '−', 10, 14, false, 'One row less', step('a', -1, 6), 6, 111); X.key('aMore', '+', 40, 14, false, 'One more row', step('a', 1, 6), 6, 111); X.key('bLess', '−', 60, 14, false, 'One less in each row', step('b', -1, 8), 6, 111); X.key('bMore', '+', 90, 14, false, 'One more in each row', step('b', 1, 8), 6, 111);
        K.touch(st, { x: 12, y: 43, w: 87, h: 57, z: 9, relative: true, on: function () { return X.started() && !X.won(); }, at: function () { return [Math.min(95.500, x0 + d.b * cw + 2.400), y0 + d.a * ch + 3]; }, value: function () { return d.a * 10 + d.b; }, want: function (px, py) { return Math.max(1, Math.min(6, Math.round((py - y0) / ch))) * 10 + Math.max(1, Math.min(8, Math.round((px - x0) / cw))); }, set: function (v) { d.a = Math.floor(v / 10); d.b = v % 10; d.moved = true; sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', items = [], c; for (i = 0; i < d.a; i++) { s += K.txt(x0 - 3, y0 + (i + 0.72) * ch, (i + 1), 4, NOW.dark ? '#fff' : '#5b3a1c'); for (c = 0; c < d.b; c++) items.push({ x: x0 + (c + 0.5) * cw, y: y0 + (i + 1) * ch - 0.5, s: 0.6, svg: one(i, c, { mood: X.won() ? 'happy' : 'idle' }), from: [106, y0 + (i + 1) * ch] }); }
            s = D.rect(x0, y0 - 5, d.b * cw, d.a * ch + 5.600, 'rgba(255,255,255,.28)', 1.400, 'stroke="#ffffff" stroke-width="1.300" stroke-dasharray="2.600 1.200"') + s; [[0, -2], [1, -2], [0, 1], [1, 1]].forEach(function (q) { s += D.circ(x0 + q[0] * d.b * cw, q[1] < 0 ? y0 - 5 : y0 + d.a * ch + 0.6, 1.300, '#ffd23f'); });
            s += D.rect(3, 103.500, 44, 15, 'rgba(255,250,240,.7)', 3) + D.rect(53, 103.500, 44, 15, 'rgba(255,250,240,.7)', 3) + K.txt(25, 110.700, d.a, 7, '#b3152c') + K.txt(25, 115.800, d.a === 1 ? 'row' : 'rows', 3.600, INK) + K.txt(75, 110.700, d.b, 7, '#b3152c') + K.txt(75, 115.800, 'in each', 3.600, INK) + K.txt(50, 113, '×', 6, INK);
            V.set(s); B.set(items);
          },
          point: function () { return d.a < r.a ? [43, 116] : d.a > r.a ? [13, 116] : d.b < r.b ? [92, 116] : d.b > r.b ? [63, 116] : null; },
          miss: function () { X.say(d.a === r.b && d.b === r.a ? 'That is ' + d.a + ' rows of ' + d.b + '. Turn it: ' + r.a + ' rows of ' + r.b + '.' : 'That is ' + d.a + ' × ' + d.b + '. We want ' + r.a + ' × ' + r.b + '.'); }
        };
      }
    },
    /* ------------------------------------------------ skip counting: equal jumps down the street */
    jumps: {
      read: function (o, no) { var v = pair(o, 'jumps', no, 10, 10), t = o.trap, a = rep(v[0], v[1]); if (!Array.isArray(t) || !t.length || same(t, a)) no('needs a `trap`: the jumps the slip would make'); return { a: v[0], b: v[1], n: v[0] * v[1], ans: a, trap: t, top: Math.ceil((v[0] * v[1] + v[1]) / 10) * 10 }; },
      data: function () { return { hops: [], len: 1 }; }, say: 'Slide the spot to set the jump. Then press Boing!', action: 'Ta-da!',
      ask: function (r) { return 'Dot jumps ' + r.a + ' × ' + r.b + '. Where does she land?'; }, win: function (r) { return rep(r.a, 0).map(function (z, i) { return (i + 1) * r.b; }).join(', ') + '. So ' + r.a + ' × ' + r.b + ' = ' + r.n + '.'; }, why: function (r) { return r.a + ' × ' + r.b + ' is ' + r.a + ' jumps. Every jump is ' + r.b + '.'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = [], at = 1, i = 0; while (i < v.length) { var n = 1; while (v[i + n] === v[i]) n += 1; if (v[i] !== at) out.push({ tap: v[i] > at ? 'longer' : 'shorter', times: Math.abs(v[i] - at) }); at = v[i]; out.push({ tap: 'hop', times: n }); i += n; } return out; },
      how: function (r) { return [{ at: 0, say: 'This number says how long one jump is.' }, { at: r.b - 1, say: 'Press Boing! Dot jumps and lands on a number.' }]; },
      lesson: function (r) { return [{ at: 0, say: 'Every jump must be the same: ' + r.b + ' long.' }, { at: r.b - 1, say: 'Now jump ' + r.a + ' times. Count by ' + r.b + ': ' + [1, 2, 3].map(function (k) { return k * r.b; }).join(', ') + '.' }, { at: r.b - 1 + r.a, say: r.a + ' jumps of ' + r.b + ' land on ' + r.n + '.' }]; },
      check: function (r, d) { return same(d.hops, r.ans); }, trap: function (r, d) { return same(d.hops, r.trap); }, ready: function (r, d) { return d.hops.length > 0; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, x0 = 7, u = 86 / r.top, y = 86, pos = function () { return d.hops.reduce(function (a, b) { return a + b; }, 0); };
        var len = function (v) { return function () { if (d.len + v < 1 || d.len + v > 10) { sound('no'); return; } d.len += v; sound('tick'); }; };
        X.key('undo', '↩', 11, 15, false, 'Take a jump back', function () { if (!d.hops.length) { sound('no'); return; } d.hops.pop(); sound('tick'); }, 5, 111); X.key('shorter', '−', 30, 14, false, 'A shorter jump', len(-1), 6, 111); X.key('longer', '+', 58, 14, false, 'A longer jump', len(1), 6, 111);
        X.key('hop', 'Boing!', 82, 28, true, 'Jump', function () { var p = pos(); if (p + d.len > r.top || d.hops.length >= 12) { sound('no'); X.say('The street ends there!'); return; } d.hops.push(d.len); d.moved = true; sound('pop'); fx.boom(st, 'dust', x0 + (p + d.len) * u, y, { n: 8 }); }, 5.200, 111);
        K.touch(st, { x: 3, y: 50, w: 94, h: 48, z: 8, relative: true, on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + Math.min(r.top, pos() + d.len) * u, y + 5.500]; }, value: function () { return d.len; }, want: function (px) { return Math.max(1, Math.min(10, Math.round((px - x0) / u) - pos())); }, set: function (v) { d.len = v; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = D.rect(x0 - 4, y, 94, 3.600, '#a9794d', 1.200) + D.rect(x0 - 4, y, 94, 1, '#fff6dd', 0.5), i, p = 0, col, show = X.teach >= 1 || X.help || X.won(); for (i = 0; i <= r.top; i++) s += D.line(x0 + i * u, y + (i % 5 ? 1.200 : 0.6), x0 + i * u, y + 3, '#5f3617', i % 5 ? 0.25 : 0.6); s += K.txt(x0, y + 8, 0, 4, INK);
            d.hops.forEach(function (h, k) { col = COATS[k % 10]; var a = x0 + p * u, b = x0 + (p + h) * u, hi = 12 + h * u * 1.050; s += D.path('M' + a + ' ' + y + 'Q' + (a + b) / 2 + ' ' + (y - hi * 1.700) + ' ' + b + ' ' + y, 'none', 'stroke="' + col + '" stroke-width="1.500"') + (show || h * u > 9 ? D.circ((a + b) / 2, y - hi * 0.86, 2.700, '#fffaf0', 'stroke="' + col + '" stroke-width=".6"') + K.txt((a + b) / 2, y - hi * 0.86 + 1.300, h, 3.600, INK) : ''); p += h; s += D.rect(b - 0.9, y - 0.4, 1.800, 4.200, col, 0.6) + (h * u > 5 || k === d.hops.length - 1 ? K.txt(b, y + 8, p, 4, INK) : ''); });
            if (!X.won() && p + d.len <= r.top) { var q = x0 + p * u, z = x0 + (p + d.len) * u, hh = 12 + d.len * u * 1.050; s += D.path('M' + q + ' ' + y + 'Q' + (q + z) / 2 + ' ' + (y - hh * 1.700) + ' ' + z + ' ' + y, 'none', 'stroke="#fff" stroke-width="1.200" stroke-dasharray="1.600 1.600"'); }
            s += sign(44, 111, 15, 13, false) + K.txt(44, 111.700, d.len, 6.400, '#b3152c') + K.txt(44, 115.300, 'long', 2.900, INK) + flag(20, 48.500, d.hops.length + (d.hops.length === 1 ? ' jump' : ' jumps'), 4.400, 24);
            V.set(s); B.set([{ x: x0 + p * u, y: y - 6, s: 0.98, svg: '<g>' + drum(0, 1.200, 4.600, '', '#e23b45') + '</g>' + '<g transform="translate(0 -2)">' + mouse({ c: '#e23b45', mood: X.won() ? 'happy' : d.hops.length ? 'oh' : 'idle' }) + '</g>' }], 380);
          },
          point: function () { var k = d.hops.length, bad = d.hops.some(function (v) { return v !== r.b; }); if (bad || k > r.a) return [14, 116]; if (d.len < r.b && k < r.a) return [61, 116]; if (d.len > r.b && k < r.a) return [33, 116]; return k < r.a ? [86, 116] : null; },
          miss: function () { var eq = d.hops.every(function (v) { return v === d.hops[0]; }); X.say(!eq ? 'The jumps are not equal. That lands on ' + pos() + '.' : d.hops[0] === r.b ? 'That is ' + d.hops.length + ' jumps. You need ' + r.a + '.' : 'Each jump should be ' + r.b + '.'); B.hop(0, 0, 6); }
        };
      }
    },
    /* ------------------------------------------------ spin the big sign: the lights show what it says */
    sign: {
      read: function (o, no) { var v = pair(o, 'sign', no, 8, 9), on = o.on || 'rows'; if (on !== 'rows' && on !== 'floats') no('`on` is rows or floats'); return { a: v[0], b: v[1], n: v[0] * v[1], on: on, sum: v[0] + v[1] }; },
      data: function () { return { a: 1, b: 1, op: '?', t: 0, u: 0 }; }, say: function (G) { return 'Swipe the wheels. ' + (G.r.on === 'rows' ? 'Rows first. Then how many in each row.' : 'Floats first. Then how many on each.'); }, action: 'Light it!',
      ask: function (r) { return r.on === 'rows' ? 'It is dark! What must the sign say to light these rows?' : 'It is dark! What must the sign say to light these floats?'; }, win: function (r) { return r.a + (r.on === 'rows' ? ' rows of ' : ' floats of ') + r.b + ' is ' + r.a + ' × ' + r.b + ' = ' + r.n + '.'; }, why: function (r) { return r.a + ' + ' + r.b + ' lights only ' + r.sum + ' mice. Equal groups need ×.'; },
      steps: function (r, slip) { var t = slip ? r.sum : r.n; return taps([{ tap: 'aUp', times: r.a - 1 }, { tap: slip ? 'opDn' : 'opUp', times: 1 }, { tap: 'bUp', times: r.b - 1 }, { tap: 'tUp', times: Math.floor(t / 10) }, { tap: 'uUp', times: t % 10 }]); },
      how: function (r) { var w = r.on === 'rows' ? 'row' : 'float'; return [{ at: 0, say: 'The first wheel is how many ' + w + 's.' }, { at: r.a, say: 'This wheel is how many in each ' + w + '.' }, { at: r.a + r.b - 1, say: 'The last wheels are all the mice together.' }]; },
      lesson: function (r) { var w = r.on === 'rows' ? 'row' : 'float'; return [{ at: 0, say: 'First count the ' + w + 's. There are ' + r.a + '.' }, { at: r.a - 1, say: 'Equal groups need ×. Every ' + w + ' has ' + r.b + '.' }, { at: r.a + r.b - 1, say: rep(Math.min(r.a, 5), r.b).join(' + ') + (r.a > 5 ? ' and so on' : '') + ' is ' + r.n + '.' }]; },
      check: function (r, d) { return d.op === '×' && d.a === r.a && d.b === r.b && d.t * 10 + d.u === r.n; }, trap: function (r, d) { return d.op === '+' && d.a === r.a && d.b === r.b && d.t * 10 + d.u === r.sum; }, ready: function (r, d) { return d.op !== '?' && d.t + d.u > 0; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, rows = r.on === 'rows', G = rows ? grid(r.a, r.b, { x: 13, y: 41.500, w: 81, h: 46.500 }) : fleet(r.a, { x: 3, y: 41.500, w: 94, h: 47 }, r.b), lit = false, y = 103.500, spin = function (k, top, low) { return function (v) { lit = false; d[k] = d[k] + v > top ? low : d[k] + v < low ? top : d[k] + v; d.moved = true; sound('tick'); }; }, OPS = ['?', '×', '+'];
        var fa = reel(X, 'a', 15, y, 16, 21, rows ? 'How many rows' : 'How many floats', spin('a', 10, 1)), fo = reel(X, 'op', 32.500, y, 13, 21, 'Plus or times', function (v) { lit = false; d.op = OPS[(OPS.indexOf(d.op) + v + 3) % 3]; if (d.op === '?') d.op = v > 0 ? '×' : '+'; d.moved = true; sound('pop'); }), fb = reel(X, 'b', 50, y, 16, 21, 'How many in each', spin('b', 10, 1)), ft = reel(X, 't', 73, y, 13, 21, 'Tens', spin('t', 9, 0)), fu = reel(X, 'u', 87, y, 13, 21, 'Ones', spin('u', 9, 0));
        var count = function () { return d.op === '×' ? d.a * d.b : d.op === '+' ? d.a + d.b : 0; };
        return {
          draw: function () {
            var on = lit || X.won(), s = '', items = [], i, c, k = 0, extra = 0, cnt = 0;
            for (i = 0; i < r.a; i++) { if (!rows) { var f = G.at(i); s += G.steps(i, r.b, P.mix(COATS[i], '#151a45', 0.4)) + cart(f[0], f[1], G.w, P.mix(COATS[i], '#151a45', on ? 0.2 : 0.4)); } else s += flag(6.500, G.mid(i), i + 1, 3.800, 7);
              for (c = 0; c < r.b; c++) { var a = rows ? G.at(i, c) : G.spot(i, c, r.b), is = on && (d.op === '×' ? i < d.a && c < d.b : k < d.a + d.b); k += 1; if (is) { cnt += 1; s += D.oval(a[0], a[1], 5.200 * G.s, 1.700 * G.s, '#fff3b0', 'opacity=".9"') + P.glow(a[0], a[1] - 9 * G.s, 11 * G.s, '#fff3b0', 0.55); } items.push({ x: a[0], y: a[1], s: G.s, svg: one(i, c, { dim: on && !is, mood: is ? 'happy' : on ? 'oh' : 'idle' }) }); } }
            extra = on ? count() - cnt : 0; if (extra > 0) items.push({ x: 90, y: 84, s: 0.95, svg: goose({ honk: true }), from: [112, 84] });
            B.set(items);
            s += D.rect(1.500, 90, 97, 32, '#d62839', 3.600) + D.rect(3, 91.500, 94, 29, '#ffe9bf', 2.600); for (i = 0; i < 20; i++) s += D.circ(3.200 + i * 4.930, 90.900, 0.75, i % 2 ? '#fff6b8' : '#ffc93c', on && i % 2 ? 'class="k-glow"' : '') + D.circ(3.200 + i * 4.930, 121.200, 0.75, i % 2 ? '#ffc93c' : '#fff6b8');
            s += fa(d.a, rows ? 'rows' : 'floats') + fo(d.op, '', d.op === '?') + fb(d.b, rows ? 'in each row' : 'on each') + K.txt(62.800, y + 3, '=', 8, INK) + ft(d.t || (d.u ? '' : '?'), '') + fu(d.t || d.u ? d.u : '?', '') + K.txt(80, y + 14.900, 'mice', 3.500, '#7a1c2c');
            V.set(s);
          },
          point: function () { if (d.a !== r.a) return [18, d.a < r.a ? 101 : 112]; if (d.op !== '×') return [36, 101]; if (d.b !== r.b) return [53, d.b < r.b ? 101 : 112]; var t = Math.floor(r.n / 10), u = r.n % 10; return d.t !== t ? [76, d.t < t ? 101 : 112] : d.u !== u ? [90, d.u < u ? 101 : 112] : null; },
          miss: function () {
            lit = true; var c = count(), t = d.t * 10 + d.u; sound('toot'); X.say(d.op === '+' ? 'Plus lights only ' + c + '. The rest stand in the dark!' : d.a === r.b && d.b === r.a ? 'That says ' + d.a + (rows ? ' rows' : ' floats') + ' of ' + d.b + '. Swap them!' : c !== r.n ? 'That lights ' + c + '. The band has ' + (c > r.n ? 'fewer' : 'more') + '!' : 'The lights are right. Now count all the mice.'); fx.flash(st, 'rgba(10,12,50,.8)');
            X.later(6000, function () { lit = false; X.say(X.askFor()); });
          },
          win: function () { fx.flash(st, 'rgba(255,246,200,.9)'); }
        };
      }
    },
    /* ------------------------------------------------ turn the whole band sideways: nobody leaves */
    turn: {
      read: function (o, no) { var v = pair(o, 'turn', no, 9, 9), k = o.blank || 'total', n = v[0] * v[1], ans = k === 'total' ? n : v[0]; if (k !== 'total' && k !== 'factor') no('`blank` is total or factor'); if (!int(o.trap, 1, k === 'total' ? 99 : 10) || o.trap === ans) no('needs a `trap` that is not ' + ans); return { a: v[0], b: v[1], n: n, blank: k, ans: ans, trap: o.trap }; },
      data: function () { return { q: 0, t: 0, u: 0 }; }, say: 'Swipe the band to turn it. Then finish the sign.', action: 'Show time!',
      ask: function (r) { return r.blank === 'total' ? r.a + ' × ' + r.b + ' = ' + r.n + ' mice. They turn sideways. What is ' + r.b + ' × ' + r.a + '?' : r.a + ' × ' + r.b + ' is the same as ' + r.b + ' × what?'; }, win: function (r) { return r.a + ' × ' + r.b + ' = ' + r.b + ' × ' + r.a + '. Both are ' + r.n + '.'; }, why: function () { return 'Turning the band does not add mice. Nobody left!'; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans; return taps([{ tap: 'turn', times: 1 }, { tap: 'tUp', times: Math.floor(v / 10) }, { tap: 'uUp', times: v % 10 }]); },
      how: function (r) { return [{ at: 0, say: 'Swipe the band. Rows turn into lines!' }, { at: 1, say: 'Now finish the sign with the wheels.' }]; },
      lesson: function (r) { return [{ at: 0, say: 'Here are ' + r.a + ' rows of ' + r.b + '. Watch them turn!' }, { at: 1, say: 'Now it is ' + r.b + ' rows of ' + r.a + '. Nobody left!' }, { at: 2, say: 'So ' + r.b + ' × ' + r.a + ' is ' + r.n + ' too.' }]; },
      check: function (r, d) { return d.t * 10 + d.u === r.ans; }, trap: function (r, d) { return d.t * 10 + d.u === r.trap; }, ready: function (r, d) { return d.t + d.u > 0; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, box = { x: 13, y: 46, w: 70, h: 45 }, G0 = grid(r.a, r.b, box, 1.100), G1 = grid(r.b, r.a, box, 1.100), pay = 0, y = 107, one10 = r.blank === 'factor', spin = function (k, top) { return function (v) { pay = 0; d[k] = (d[k] + v + top + 1) % (top + 1); d.moved = true; sound('tick'); }; };
        X.key('turn', '<svg viewBox="0 0 12 12" style="width:9cqw;height:9cqw"><path d="M2.600 7.600a3.800 3.800 0 1 0 1 -4.600" fill="none" stroke="#b3152c" stroke-width="1.600" stroke-linecap="round"/><path d="M1.800 1.200l.8 3.400 3.300 -1z" fill="#b3152c"/></svg>', 91, 15, false, 'Turn the band sideways', function () { d.q = 1 - d.q; pay = 0; sound('toot'); for (var i = 0; i < r.n; i++) B.hop(i, i * 12, 3); }, 5, 53, 15);
        K.touch(st, { x: 12, y: 42, w: 71, h: 46, z: 8, on: function () { return X.started() && !X.won(); }, scrub: { x: ['turn', 'turn'], y: ['turn', 'turn'] }, per: 22, tap: function (px, py) { var G = d.q ? G1 : G0; return px > G.x0 - 3 && px < G.x0 + G.w + 3 && py > G.y0 - 2 && py < G.y0 + G.h + 3 ? 'turn' : null; } });
        var ft = one10 ? null : reel(X, 't', 74, y, 14, 21, 'Tens', spin('t', 9)), fu = reel(X, 'u', one10 ? 82 : 89, y, one10 ? 18 : 14, 21, one10 ? 'The number' : 'Ones', one10 ? function (v) { pay = 0; var n = d.t * 10 + d.u + v; if (n > 10) n = 1; if (n < 1) n = 10; d.t = Math.floor(n / 10); d.u = n % 10; d.moved = true; sound('tick'); } : spin('u', 9));
        return {
          draw: function () {
            var G = d.q ? G1 : G0, items = [], i, c, s = '', done = X.won(), R = d.q ? r.b : r.a, C = d.q ? r.a : r.b, v = d.t * 10 + d.u, less = pay && !one10 ? r.n - v : 0, k = 0;
            for (i = 0; i < r.a; i++) for (c = 0; c < r.b; c++) { var a = d.q ? G.at(c, r.a - 1 - i) : G.at(i, c); items.push({ x: a[0], y: a[1], s: G.s, wait: (i + c) * 22, svg: one(i, c, { mood: done ? 'happy' : less > 0 && k >= r.n - less ? 'hum' : pay ? 'oh' : 'idle' }) }); k += 1; }
            if (pay && !one10 && v > r.n) items.push({ x: 90, y: 86, s: 1, svg: goose({ honk: true, hat: true }), from: [112, 86] });
            B.set(items, 620);
            s += flag(6.700, 65, R, 5.400, 9.500) + K.txt(6.700, 73, R === 1 ? 'row' : 'rows', 3.500, NOW.dark ? '#fff' : INK) + flag(48, 43.200, C + ' in each row', 3.600, 28);
            s += D.rect(1.500, 93, 97, 29, '#d62839', 3.400) + D.rect(3, 94.500, 94, 26, '#ffe9bf', 2.400); for (i = 0; i < 20; i++) s += D.circ(3.200 + i * 4.930, 93.900, 0.7, i % 2 ? '#fff6b8' : '#ffc93c', done && i % 2 ? 'class="k-glow"' : '') + D.circ(3.200 + i * 4.930, 121.200, 0.7, i % 2 ? '#ffc93c' : '#fff6b8');
            s += K.txt(33, 104, r.a + ' × ' + r.b + (one10 ? '' : ' = ' + r.n), 6.800, '#8a6a5a') + K.txt(one10 ? 42 : 40, 115.800, (one10 ? '= ' : '') + r.b + ' × ' + (one10 ? '' : r.a + ' ='), 9, '#b3152c');
            s += (ft ? ft(d.t || (d.u ? '' : '?'), '') : '') + fu(d.t || d.u ? (one10 ? v : d.u) : '?', ''); V.set(s);
          },
          point: function () { var v = d.t * 10 + d.u; if (!d.q && !v) return [94, 58]; if (v === r.ans) return null; if (one10) return [85, v < r.ans ? 104 : 116]; var t = Math.floor(r.ans / 10); return d.t !== t ? [77, d.t < t ? 104 : 116] : [92, d.u < r.ans % 10 ? 104 : 116]; },
          miss: function () { pay = 1; var v = d.t * 10 + d.u; sound('toot'); X.say(one10 ? r.b + ' × ' + v + ' is ' + r.b * v + '. We have ' + r.n + ' mice.' : v < r.n ? 'Only ' + v + '? Nobody went home!' : v + '? The goose does not count!'); X.later(5200, function () { pay = 0; X.say(X.askFor()); }); }
        };
      }
    },
    /* ------------------------------------------------ photograph every full rectangle */
    photos: {
      read: function (o, no) { var n = o.photos, f = fac(n), t = o.trap, s = o.start || 5; if (!int(n, 6, 60) || f.length < 2) no('needs `photos`, a number from 6 to 60'); if (!Array.isArray(t) || !t.length || !t.every(function (x) { return f.indexOf(x) >= 0; }) || t.length >= f.length) no('needs a `trap`: the pairs left out, some of ' + f.join(', ')); return { n: n, f: f, miss: t, start: int(s, 1, 10) ? s : 5, trap: f.filter(function (x) { return t.indexOf(x) < 0; }) }; },
      data: function (G) { return { rows: G.r.start, got: [] }; }, say: 'Drag down for more rows. Snap every full rectangle!', action: 'That is all!',
      ask: function (r) { return 'Photo day! Find every way to line up ' + r.n + ' mice.'; }, win: function (r) { return r.n + ' is ' + r.f.map(function (a) { return a + ' × ' + r.n / a; }).join(', ') + '.'; }, why: function (r) { return r.miss[0] === 1 ? 'One long line counts too: 1 × ' + r.n + '.' : 'Try every number of rows. ' + r.miss[0] + ' rows works too.'; },
      steps: function (r, slip) { var at = r.start, out = []; (slip ? r.trap : r.f).forEach(function (a) { if (a !== at) out.push({ tap: a > at ? 'more' : 'less', times: Math.abs(a - at) }); at = a; out.push({ tap: 'snap' }); }); return out; },
      how: function (r) { return [{ at: 0, say: 'Change the rows until nobody is left over.' }, { at: Math.abs(r.start - 1), say: 'Full? Snap a photo. It hangs on the string.' }, { at: Math.abs(r.start - 1) + 2, say: 'Now look for another way.' }]; },
      lesson: function (r) { var n = 0, at = r.start, marks = r.f.map(function (a) { n += Math.abs(a - at) + 1; at = a; return n; }); return [{ at: 0, say: 'One long line always works: 1 × ' + r.n + '.' }, { at: marks[0], say: 'Now 2 rows, 3 rows, 4 rows. Nobody left over? Snap!' }, { at: marks[marks.length - 1] - 1, say: r.f[r.f.length - 1] + ' × ' + r.n / r.f[r.f.length - 1] + ' is the last. ' + (r.f[r.f.length - 1] * r.f[r.f.length - 1] === r.n ? 'More rows only turn an old photo.' : r.n / r.f[r.f.length - 1] + ' × ' + r.f[r.f.length - 1] + ' is the same photo, turned.') }]; },
      check: function (r, d) { return same(d.got.slice().sort(function (a, b) { return a - b; }), r.f); }, trap: function (r, d) { return same(d.got.slice().sort(function (a, b) { return a - b; }), r.trap); }, ready: function (r, d) { return d.got.length > 0; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, bomb = false, fresh = -1, move = function (v) { return function () { bomb = false; if (d.rows + v < 1 || d.rows + v > 10) { sound('no'); return; } d.rows += v; d.moved = true; sound(r.n % d.rows ? 'tick' : 'ding'); }; };
        X.key('less', '− row', 19, 27, false, 'One row less', move(-1), 4.600, 111); X.key('more', '+ row', 81, 27, false, 'One more row', move(1), 4.600, 111);
        X.key('snap', '📸 Snap', 50, 31, true, 'Take a photo', function () { var a = d.rows, b = r.n / a; fx.flash(st, 'rgba(255,255,255,.95)'); sound('chop'); if (b % 1) { bomb = true; X.say((r.n % a) + (r.n % a === 1 ? ' mouse is' : ' mice are') + ' left over. And the goose got in!'); return; } a = Math.min(a, b); if (d.got.indexOf(a) >= 0) { X.say(a === d.rows ? 'You have that photo.' : 'Same photo, turned sideways!'); return; } d.got.push(a); fresh = a; d.moved = true; X.say(a + ' × ' + r.n / a + '! What else?'); }, 4.800, 111);
        K.touch(st, { x: 2, y: 43, w: 96, h: 41, z: 8, dir: 'v', relative: true, on: function () { return X.started() && !X.won(); }, at: function () { return [93.500, 44 + d.rows * 3.700]; }, value: function () { return d.rows; }, want: function (px, py) { return Math.max(1, Math.min(10, Math.round((py - 44) / 3.700))); }, set: function (v) { bomb = false; d.rows = v; sound(r.n % v ? 'tick' : 'ding'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var L = lineup(r.n, d.rows, { x: 14, y: 46, w: 76, h: 39 }), full = !L.left, items = [], s = '', i, show = X.teach >= 2 || X.help, n = show || X.won() ? r.f.length : Math.max(d.got.length + 1, 1);
            L.spots.forEach(function (q, k) { items.push({ x: q.x, y: q.y, s: L.s, wait: (k % 7) * 12, svg: one(q.r, q.c, { mood: X.won() ? 'happy' : q.over ? 'oh' : 'idle' }) }); });
            if (bomb) items.push({ x: 50 + (L.left / 2 + 0.5) * L.cw + 5, y: L.spots[r.n - 1].y, s: Math.max(0.7, L.s), svg: goose({ honk: true }), from: [110, 70] });
            B.set(items, 380);
            s = D.rect(L.x - 1.500, L.y - 1, L.w + 3, L.h + 2, full ? 'rgba(255,243,176,.5)' : 'rgba(255,255,255,.16)', 1.600, full ? 'stroke="#ffd23f" stroke-width=".9"' : 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.500 1.200"') + flag(6.800, 57, d.rows, 5.400, 9.500) + K.txt(6.800, 65, d.rows === 1 ? 'row' : 'rows', 3.500, INK) + flag(50, 42.800, L.cols + ' in each', 3.500, 22) + (full ? '' : D.text(50 - (L.left / 2) * L.cw - 2, L.spots[r.n - 1].y - 5 * L.s, L.left + ' left over', 4, '#b3152c', 'end'));
            // the string of photos
            s += D.path('M2 87.500Q50 90.500 98 87.500', 'none', 'stroke="#7a4a2a" stroke-width=".7"'); for (i = 0; i < Math.min(6, n); i++) { var x = 10 + i * 16.200, g = d.got[i], j, k, w; s += '<g' + (g === fresh && g ? ' class="k-pop"' : '') + '>' + D.rect(x - 6.900, 88.800, 13.800, 14.200, g ? '#ffffff' : 'rgba(255,255,255,.3)', 0.8, g ? 'stroke="#d8cdbf" stroke-width=".3"' : 'stroke="#7a4a2a" stroke-width=".4" stroke-dasharray="1.200 1"') + D.rect(x - 1, 87.600, 2, 2.600, '#e0a35c', 0.4); if (g) { w = Math.min(12 / (r.n / g), 7 / g, 2); s += D.rect(x - 6.200, 89.900, 12.400, 7.600, '#bfe3a4', 0.4); for (j = 0; j < g; j++) for (k = 0; k < r.n / g; k++) s += D.circ(x + (k - (r.n / g - 1) / 2) * w, 93.700 + (j - (g - 1) / 2) * w, w * 0.42, COATS[j % 10]); s += K.txt(x, 101.700, g + ' × ' + r.n / g, 3.900, INK); } else if (show) s += K.txt(x, 97.600, '?', 5, '#8a6a4a'); s += '</g>'; }
            V.set(s);
          },
          point: function () { if (bomb) return null; for (var i = 0; i < r.f.length; i++) if (d.got.indexOf(r.f[i]) < 0) return d.rows === r.f[i] ? [54, 116] : d.rows > r.f[i] ? [22, 116] : [85, 116]; return null; },
          miss: function () { X.say(d.got.length + ' photos. There is ' + (r.f.length - d.got.length === 1 ? 'one more way!' : 'more to find!')); }
        };
      }
    },
    /* ------------------------------------------------ prime bands take Skinny Street */
    roads: {
      read: function (o, no) { var v = o.roads; if (!Array.isArray(v) || !v.length || v.length > 4 || !v.every(function (n) { return int(n, 1, 57); })) no('needs `roads`: 1 to 4 numbers from 1 to 57'); var ans = v.map(function (n) { return n === 1 ? 'solo' : fac(n).length === 1 ? 'skinny' : 'wide'; }), trap = v.map(function (n, i) { return n % 2 ? 'skinny' : ans[i]; }); if (same(ans, trap)) no('needs a 1 or an odd composite number, for the slip'); return { v: v, ans: ans, trap: trap }; },
      data: function () { return { sent: [], rows: 1 }; }, say: 'Try rows. Full rows take Wide Street. Only one line? Skinny Street!', action: 'Off they go!',
      ask: function (r) { return r.v.length > 1 ? r.v.length + ' bands march home. Which street fits each one?' : r.v[0] + ' mice march home. Which street fits?'; },
      win: function (r) { return r.v.map(function (n, i) { return n + ' is ' + { solo: 'just 1, so neither', skinny: 'prime', wide: 'composite' }[r.ans[i]]; }).join('. ') + '.'; }, why: function (r) { var i, n; for (i = 0; i < r.v.length; i++) if (r.ans[i] !== r.trap[i]) { n = r.v[i]; return n === 1 ? '1 is not prime. It has only one factor.' : n + ' is odd, but ' + fac(n)[1] + ' × ' + n / fac(n)[1] + ' works. Try rows!'; } return 'Try rows of 2, 3, 5 and 7.'; },
      steps: function (r, slip) { var out = [], at = 1; r.v.forEach(function (n, i) { var go = (slip ? r.trap : r.ans)[i], want = go === 'wide' ? fac(n)[1] : at; if (want !== at) out.push({ tap: want > at ? 'more' : 'less', times: Math.abs(want - at) }); out.push({ tap: go }); at = 1; }); return out; },
      how: function (r) { return [{ at: 0, say: 'Try to make full rows, nobody left over.' }, { at: 1, say: 'Then tap the street that fits this band.' }]; },
      lesson: function (r) { var n = 0; return r.v.map(function (v, i) { var at = n, f = fac(v)[1]; n += r.ans[i] === 'wide' ? f : 1; return { at: at, say: r.ans[i] === 'solo' ? '1 is all alone. It is not prime.' : r.ans[i] === 'skinny' ? v + ' never fills more rows. One line only: prime.' : v + (v % 2 ? ' is odd. But look: ' : ' makes ') + f + ' full rows of ' + v / f + '. Composite!' }; }); },
      check: function (r, d) { return same(d.sent, r.ans); }, trap: function (r, d) { return same(d.sent, r.trap); }, ready: function (r, d) { return d.sent.length === r.v.length; },
      scene: function (X, V, B) {
        var r = X.r, d = X.d, st = X.stage, cur = function () { return d.sent.length < r.v.length ? r.v[d.sent.length] : 0; }, move = function (v) { return function () { if (!cur()) return; if (d.rows + v < 1 || d.rows + v > Math.min(8, cur())) { sound('no'); return; } d.rows += v; d.moved = true; sound(cur() % d.rows || d.rows >= cur() ? 'tick' : 'ding'); }; }, SX = { skinny: 17, wide: 50, solo: 83 };
        var send = function (k) { return function () { var n = cur(); if (!n) { sound('no'); return; } if (k === 'wide' && !(d.rows > 1 && d.rows < n && n % d.rows === 0)) { sound('no'); X.say(n === 1 ? 'One mouse cannot make rows!' : d.rows === n ? 'That is still one long line!' : 'Wide Street wants full rows. Show me!'); fx.shake(st, 0.6); return; } d.sent.push(k); d.moved = true; d.rows = 1; sound('toot'); fx.boom(st, 'dust', SX[k], 96, { n: 14 }); }; };
        K.hot(X, 'skinny', SX.skinny, 95, 31, 17, 'Skinny Street, prime, one line only', send('skinny')); K.hot(X, 'wide', SX.wide, 95, 31, 17, 'Wide Street, composite, more full rows', send('wide')); K.hot(X, 'solo', SX.solo, 95, 31, 17, 'Solo spot, for just 1', send('solo'));
        X.key('less', '− row', 20, 27, false, 'One row less', move(-1), 4.600, 112); X.key('more', '+ row', 50, 27, false, 'One more row', move(1), 4.600, 112); X.key('undo', '↩', 82, 18, false, 'Call the last band back', function () { if (!d.sent.length) { sound('no'); return; } d.sent.pop(); d.rows = 1; sound('tick'); }, 5, 112);
        K.touch(st, { x: 2, y: 43, w: 96, h: 41, z: 8, dir: 'v', relative: true, on: function () { return X.started() && !X.won() && cur() > 0; }, at: function () { return cur() > 1 ? [94, 44 + d.rows * 4.500] : null; }, value: function () { return d.rows; }, want: function (px, py) { return Math.max(1, Math.min(8, cur(), Math.round((py - 44) / 4.500))); }, set: function (v) { d.rows = v; d.moved = true; sound(cur() % v || v >= cur() ? 'tick' : 'ding'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var n = cur(), s = '', items = [], full, L;
            if (n) {
              L = lineup(n, d.rows, { x: 17, y: 45.500, w: 72, h: 34.500 }); full = !L.left; L.spots.forEach(function (q, k) { items.push({ x: q.x, y: q.y, s: L.s, wait: (k % 6) * 14, svg: one(q.r, q.c, { mood: q.over ? 'oh' : 'idle' }), from: [-8, 70] }); });
              if (d.rows > 1) s += D.rect(L.x - 1.500, L.y - 1, L.w + 3, L.h + 2, full ? 'rgba(255,243,176,.55)' : 'rgba(255,255,255,.16)', 1.600, full ? 'stroke="#ffd23f" stroke-width=".9"' : 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.500 1.200"') + flag(53, 42.800, L.cols + ' in each', 3.500, 21); if (L.left) s += D.text(53 - (L.left / 2) * L.cw - 2, L.spots[n - 1].y - 5 * L.s, L.left + ' left over', 4, '#b3152c', 'end');
              s += drum(8, 52, 6.200, n, '#e23b45') + flag(8, 66, d.rows + (d.rows === 1 ? ' row' : ' rows'), 3.500, 13); r.v.slice(d.sent.length + 1).forEach(function (w, j) { s += drum(77 + j * 8, 43.300, 3.700, w, '#8a6a4a'); });
            } else ['skinny', 'wide', 'solo'].forEach(function (k) {
              // every band marches off down its own street
              var on = []; d.sent.forEach(function (w, j) { if (w === k) on.push(r.v[j]); }); on.forEach(function (m, j) { var bw = 31 / on.length, bx = SX[k] - 15.500 + j * bw, rows = k === 'wide' ? fac(m)[1] : m, G = grid(rows, m / rows, { x: bx, y: 45.500, w: bw, h: 34.500 }, 1), i; for (i = 0; i < m; i++) { var a = G.at(Math.floor(i / (m / rows)), i % (m / rows)), z = k === 'skinny' ? Math.max(0.44, Math.min(0.9, 2.600 / m + 0.2)) : G.s; if (k === 'skinny') a = [bx + bw / 2, 45.500 + 21 * z + (34 - 21 * z) * (m > 1 ? i / (m - 1) : 0.5)]; items.push({ x: a[0], y: a[1], s: z, wait: (i % 8) * 20, svg: one(k === 'wide' ? Math.floor(i / (m / rows)) : j * 2 + (k === 'solo' ? 3 : 1), i, { mood: X.won() ? 'happy' : 'idle' }), from: [50, 70] }); } });
            });
            B.set(items, 420);
            [['skinny', 'SKINNY', '1 line only', 'prime', '#2f6fdb'], ['wide', 'WIDE', 'more full rows', 'composite', '#0c9a9a'], ['solo', 'SOLO', 'just 1 mouse', 'neither', '#8a4fd3']].forEach(function (q) { var x = SX[q[0]]; s += D.rect(x - 15.500, 88.100, 31, 16.800, 'rgba(40,16,8,.3)', 2.400) + D.rect(x - 15.500, 87.500, 31, 16.400, q[4], 2.400) + D.rect(x - 14.300, 88.700, 28.600, 14, 'none', 1.600, 'stroke="#ffffff" stroke-width=".5" opacity=".7"') + K.txt(x, 93, q[1], 4.600, '#ffffff') + K.txt(x, 96.700, q[2], 3.100, '#fff3b0') + K.txt(x, 101, q[3], 3.900, '#ffffff');
              var at = 0; d.sent.forEach(function (k, j) { if (k !== q[0]) return; s += '<g' + (j === d.sent.length - 1 && !X.won() ? ' class="k-pop"' : '') + '>' + D.circ(x - 10.500 + at * 8.200, 85, 3.900, '#fffaf0', 'stroke="' + q[4] + '" stroke-width=".9"') + K.txt(x - 10.500 + at * 8.200, 86.500, r.v[j], 4.200, INK) + '</g>'; at += 1; }); });
            V.set(s);
          },
          point: function () { var n = cur(); if (!n) return null; var want = r.ans[d.sent.length]; for (var i = 0; i < d.sent.length; i++) if (d.sent[i] !== r.ans[i]) return [86, 117]; if (want === 'solo') return [86, 99]; if (want === 'skinny') return [20, 99]; var f = fac(n)[1]; return d.rows === f ? [53, 99] : d.rows < f ? [53, 117] : [23, 117]; },
          miss: function () { var i, n; for (i = 0; i < r.v.length; i++) if (d.sent[i] !== r.ans[i]) break; n = r.v[i]; d.sent = d.sent.slice(0, i); d.rows = r.ans[i] === 'wide' ? fac(n)[1] : 1; X.say(n === 1 ? 'One mouse is all alone. It needs the solo spot!' : r.ans[i] === 'wide' ? n + ' came back. Look, ' + d.rows + ' full rows!' : n + ' came back. It only fits in one line.'); }
        };
      }
    }
  };

  S.shell.add('marchingband', function (spec) {
    NOW = TIMES[spec.time] || TIMES.day;
    var J = function (G) { return JOBS[G.r.job]; }, of = function (k) { return function (G) { var v = J(G)[k]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('marchingband', spec, {
      picks: ['🎺', '🎷', '🥁', '🪕', '🎻', '🎸'], pickKey: 'horns', pickLabel: 'The band plays this', lines: ['What does your band play?', 'Something is stuck in the tuba! Tap it!'], intro: 'Pick what the band plays. Then tap the tuba!',
      host: '🦭', hostLabel: 'Major Tusk, the drum major', emoji: '🎺', done: 'Main Street is wide awake!', last: 'Last song. You lead the band!', askSize: 4.500, cheerAt: [50, 34], pickY: 109, finale: 4600,
      read: function (o, name) { var k, job = ''; for (k in JOBS) if (o[k] != null) job = k; var no = function (m) { fail('marchingband', name + ' ' + m); }; if (!job) no('needs a job: ' + Object.keys(JOBS).join(', ')); var r = JOBS[job].read(o, no); r.job = job; return r; },
      data: function (G) { return J(G).data(G); }, say: function (G) { var v = J(G).say; return typeof v === 'function' ? v(G) : v; }, ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: function (G) { return J(G).lesson(G.r, G); }, how: function (G) { return J(G).how(G.r, G); }, steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready(r, d); },
      scene: function (X) {
        var st = X.stage, street = K.view(X, 0, 22, 100, 20, 2, true), show = K.view(X, 0, 26, 100, 98, 3, true), V = K.view(X, 0, 26, 100, 98, 4), B = troupe(X, 5), woke = 0, H;
        // the tuba is stuck: three taps and the goose comes out
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 62, h: 56, x: 50, y: 74, label: 'The tuba', hand: [58, 80], onTap: function (n) { woke = n; sound(n === 3 ? 'toot' : 'no'); fx.shake(st, 0.4 + n * 0.3); fx.boom(st, n === 3 ? 'petal' : 'smoke', 60, 52, { n: 10 + n * 6, colors: ['#ffffff', '#eef3fb'] }); if (n === 3) fx.fly(st, '', [60, 54], [104, 30], { html: '<svg viewBox="-9 -20 22 22" style="width:100%">' + goose({ honk: true }) + '</svg>', size: 26, ms: 1000, high: 10 }); } });
        H = JOBS[X.r.job].scene(X, V, B); if (NOW.leaves) fx.weather(st, 'leaves', { rate: 0.35, z: 3 }); if (NOW === TIMES.spring) fx.weather(st, 'petals', { rate: 0.4, z: 3 });
        return {
          draw: function () {
            var s = '', i, open = X.index + (X.won() ? 1 : 0); for (i = 0; i < 5; i++) s += '<g' + (X.won() && i === X.index ? ' class="k-pop"' : '') + '>' + shop(i, i < open, 22.500) + '</g>'; street.set(s);
            if (!X.started()) { var c = P.grad(['#ffe88a', '#f2b11d', '#c07a08'], 'flat'), g = '';
              if (X.step() === 0) { for (i = 0; i < 3; i++) g += '<g class="k-bob" style="animation-delay:-' + i * 0.6 + 's"><g transform="translate(' + (22 + i * 28) + ' ' + (92 + (i === 1 ? 2 : 0)) + ') scale(1.950)">' + mouse({ c: COATS[i], f: FUR[i], mood: 'happy', item: X.PICKS[(i * 2) % 6] }) + '</g></g>'; }
              else { g = c.def + '<g class="k-bob">' + D.oval(50, 98, 24, 2.200, 'rgba(40,16,8,.25)') + (woke ? '<g transform="translate(' + (woke > 1 ? 58 : 59) + ' ' + (woke > 1 ? 58 : 65) + ') scale(1.500)">' + goose({ honk: woke > 1 }) + '</g>' : '') + D.path('M36 66q-8 0 -8 9v8q0 12 13 12h12q13 0 13 -12v-22', 'none', 'stroke="' + c.url + '" stroke-width="8"') + D.path('M52 66v12q0 5 -5 5h-8', 'none', 'stroke="#f7c948" stroke-width="4"') + D.path('M46 46q14 6 34 0 -4 14 -10 20h-10q-10 -6 -14 -20z', c.url) + D.oval(63, 46, 17, 4, woke ? '#8a5a08' : '#a86d0c') + D.oval(63, 45.400, 17, 3.600, 'none', 'stroke="#ffe88a" stroke-width="1.400"') + [44, 49, 54].map(function (x) { return D.rect(x - 1.400, 68, 2.800, 11, '#fff3b0', 1.200) + D.circ(x, 67, 1.700, '#ffffff'); }).join('') + D.path('M36 66h-7l-3 -2', 'none', 'stroke="#f7c948" stroke-width="3.400"') + (woke < 2 ? '' : '') + '</g><g transform="translate(16 97) scale(1.350)">' + mouse({ c: COATS[1], mood: woke ? 'oh' : 'idle', item: X.pick() }) + '</g><g transform="translate(86 97) scale(1.350)">' + mouse({ c: COATS[0], f: FUR[2], mood: woke ? 'oh' : 'idle', item: X.pick() }) + '</g>'; }
              show.set(g); return; }
            show.set(''); H.draw();
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !X.d.moved) ? H.point() : null; },
          miss: function () { fx.boom(st, 'smoke', 50, 60, { n: 8 }); H.miss(); },
          win: function () {
            var n = B.list.length, x = X.index * 20 + 10, i; for (i = 0; i < n; i++) B.hop(i, 120 + (i % 24) * 45, 5); if (H.win) H.win(); sound('toot'); for (i = 0; i < 5; i++) (function (k) { X.sk.after(140 + k * 150, function () { fx.fly(st, ['🎵', '🎶'][k % 2], [20 + k * 15, 66], [x, 30], { size: 8, ms: 620, high: 8 }); }); })(i);
            X.sk.after(900, function () { fx.boom(st, 'confetti', x, 32, { n: 40 }); fx.boom(st, 'ring', x, 30, { colors: ['#ffd23f'] }); }); X.say(AWAKE[X.index % 5]); if (X.index === X.total - 1) { fx.finale(X); X.sk.after(1500, function () { X.say('Fine. The goose can join the band!'); sound('toot'); fx.fly(st, '', [-12, 92], [116, 92], { html: '<svg viewBox="-11 -23 26 26" style="width:100%">' + goose({ honk: true, hat: true, item: X.pick() }) + '</svg>', size: 34, ms: 3400, high: 5 }); }); }
          }
        };
      }
    });
  });
})();
