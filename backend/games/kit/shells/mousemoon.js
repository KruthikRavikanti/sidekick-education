/* Sidekick game shell: mousemoon. Mouse Moon: the moon is made of cheese and mice live on it. It sits on core.js, look.js, pieces.js.
   Four jobs, each played another way. All cheeses are drawn to scale and all slices of one cheese are equal.
     feed: 3                       3 mice, a WHOLE cheese for each: 3 as a fraction. Set the cutter, then hand the slices to the mice. 3/1, 6/2, 9/3 all count.
                                   trap: one slice for each mouse, 3/3 (made by itself)
     feed: 2, cut: 4               the cutter is stuck on fourths: 2 = 8/4.                                    trap: one slice for each mouse
     crank: [2, 3, 5]              an order of 2 3/5. One click of the crank is one slice of 1/5, one full turn is a whole cheese: 13 clicks.   trap: 23 clicks
     crank: [2, 3, 5], more: [1, 4]    2 3/5 lie there already. Crank in 1 4/5 more: 22 fifths.                trap: 14 more clicks
     crank: [3, 1, 4], less: [1, 3]    crank 1 3/4 back into the machine: 6 fourths stay.                      trap: 13 clicks back
     hop: [3, 2, 5]                Pip jumps 3 times, 2/5 of a mile each. Put the pillow where he lands: 6/5.  trap: 3 2/5
                                   laid: true   the pillow lies at the trap already, the child mends it. laid: 'right': it lies right
     hop: [3, 1, 2], whole: 2      each jump is 2 1/2 miles: 7 1/2.                                        trap: 3 × 2 × 1/2
     pot: [2, 1, 2], of: [1, 2]    a recipe of 2 1/2 cheeses, make 1/2 of it: melt 2 wholes and a half, then pull the ladder of 2 equal steps to fit: 5/4.
                                   trap: two halves in the pot, so half of that is 1/2
                                   words: ['full tank', 'burns']   the two words on the card, for another story
   Limits: feed 1 to 6, cut 2 to 8. crank: bottoms 2 to 8, at most 45 slices. hop: up to 5 jumps, top + times x bottom at most 44, with whole (1 to 5) at most 44 small steps in all. pot: up to 3 wholes and a part, shares up to fourths.
   Round keys: one of the four above with its extras; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), badges (six emoji), sky ('deep', 'rose', 'teal' or 'gold'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, sky = 'deep', ground = 80, INK = '#3b2a4a';
  var SKIES = { deep: ['#0c1033', '#24336e', '#5a5fb0'], rose: ['#2a1140', '#6d2f73', '#e07f8f'], teal: ['#06212f', '#0f5560', '#5fb8a0'], gold: ['#2b1a3f', '#7a3f5e', '#f0a45f'] };
  var SUITS = ['#ff6b6b', '#4d9de0', '#3bceac', '#b388eb', '#ff9f43', '#f15bb5'], FURS = ['#c9b8a8', '#a7a3b5', '#d9a577', '#efe6dc', '#8f7f86', '#cdb48f'];
  var NAMES = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths' }, ONE = { 2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth' };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
  // 2 {3/5} for a line of text; 13 fifths; the parts of n/d as a mixed number
  var mixed = function (w, a, b) { return (w ? w + (a ? ' ' : '') : '') + (a ? '{' + a + '/' + b + '}' : w ? '' : '0'); }, asMix = function (n, d) { return mixed(Math.floor(n / d), n % d, d); }, parts = function (n, d) { return n + ' ' + (n === 1 ? ONE[d] : NAMES[d]); };

  /* ---------------------------------------------------------------- the mice */
  // a mouse in a space suit, about 14 wide and 20 tall, standing on (x, y). mood: happy, wow, sad, chew, yay. o: suit, fur, badge, arms ('up'), ears (only the ears and eyes)
  var mouse = function (x, y, s, mood, o) {
    o = o || {}; var f = o.fur || FURS[0], u = o.suit || SUITS[0], g = P.grad([P.light(f, 0.3), f, P.dark(f, 0.12)], 'ball'), w = P.grad(['#ffffff', '#dfe4f2']), m = mood || 'happy', b = '';
    var ear = function (k) { return D.circ(k * 5, -17.200, 3.500, f) + D.circ(k * 5, -17, 2.200, '#ffb3c1'); }, eye = function (k) { return m === 'yay' || m === 'chew' ? '<path d="M' + (k * 2.100 - 1) + ' -11.600q1 -1.400 2 0" fill="none" stroke="' + INK + '" stroke-width=".600" stroke-linecap="round"/>' : D.oval(k * 2.100, -12, m === 'wow' ? 1.350 : 0.900, m === 'wow' ? 1.600 : 1.200, m === 'wow' ? '#ffffff' : INK, m === 'wow' ? 'stroke="' + INK + '" stroke-width=".350"' : '') + D.circ(k * 2.100 + (m === 'wow' ? 0 : 0.300), m === 'wow' ? -11.900 : -12.500, m === 'wow' ? 0.600 : 0.350, m === 'wow' ? INK : '#ffffff'); };
    b += g.def + w.def + D.oval(0, 0.300, 5.500, 0.900, 'rgba(30,15,45,.25)') + (o.tail === false ? '' : D.path('M4 -2q6 1 6 -3.500t3 -3', 'none', 'stroke="#f0a0b0" stroke-width=".900"'));
    b += o.arms === 'up' ? D.line(-4, -5.500, -7.500, -9.500, '#e8ecf6', 2) + D.line(4, -5.500, 7.500, -9.500, '#e8ecf6', 2) + D.circ(-7.800, -10, 1.200, u) + D.circ(7.800, -10, 1.200, u) : D.line(-3.800, -5.500, -5.800, -2.800, '#d5dbea', 2) + D.line(3.800, -5.500, 5.800, -2.800, '#d5dbea', 2) + D.circ(-6, -2.400, 1.100, u) + D.circ(6, -2.400, 1.100, u);
    b += D.rect(-4.300, -8, 8.600, 7.400, w.url, 3) + D.rect(-3.700, -1.600, 3.100, 2, u, 0.900) + D.rect(0.600, -1.600, 3.100, 2, u, 0.900) + D.rect(-4.300, -3.800, 8.600, 0.900, u) + (o.badge ? D.pic(o.badge, 0, -5.600, 2.600) : D.circ(0, -5.600, 0.900, u));
    b += ear(-1) + ear(1) + D.oval(0, -12, 5.600, 5, g.url) + D.oval(0, -9.900, 2.700, 1.900, P.light(f, 0.550)) + eye(-1) + eye(1) + D.oval(0, -10.800, 0.900, 0.650, '#ff7d95') + D.path('M-2.600 -10h-3M-2.500 -9.300l-2.800 .900M2.600 -10h3M2.500 -9.300l2.800 .900', 'none', 'stroke="' + P.dark(f, 0.35) + '" stroke-width=".220"');
    b += m === 'wow' ? D.oval(0, -8.700, 0.800, 1, '#7a2f42') : m === 'sad' ? '<path d="M-1.300 -8.300q1.300 -1.200 2.600 0" fill="none" stroke="' + INK + '" stroke-width=".450" stroke-linecap="round"/>' : m === 'chew' ? D.circ(-2.800, -9, 1.300, P.light(f, 0.4)) + D.circ(2.800, -9, 1.300, P.light(f, 0.4)) : '<path d="M-1.500 -9.500q1.500 ' + (m === 'yay' ? 2.800 : 1.400) + ' 3 0" fill="' + (m === 'yay' ? '#7a2f42' : 'none') + '" stroke="' + INK + '" stroke-width=".400" stroke-linejoin="round"/>';
    if (!o.bare) b += '<ellipse cx="0" cy="-13" rx="8.600" ry="8" fill="rgba(190,225,255,.16)" stroke="#e9f3ff" stroke-width=".700"/>' + D.path('M-6 -15.500q1.300 -3 4 -3.800', 'none', 'stroke="#ffffff" stroke-width=".900" opacity=".900"');
    return o.more ? '<g ' + o.more + '>' + P.at(x, y, s, b) + '</g>' : P.at(x, y, s, b);
  };
  K.look('mousemoon', { world: 'space|none|0||pluck|2', host: '🐭', fx: 'chomp', face: function (m) { return mouse(50, 118, 5.4, m === 'yay' ? 'yay' : m === 'oh' ? 'wow' : 'happy', { suit: '#ff9f43', tail: false }); }, art: function (p) {
    var c = SKIES[sky] || SKIES.deep, T = p.T, y = p.top + ground, g = P.grad(c), e = P.grad(['#8fe0ff', '#3b8fe0', '#1c4f9c'], 'ball'), q = P.grad(['#ffe27a', '#f6bd3a', '#dc8f1f']), h = P.grad(['#e9a93c', '#c27a2c']), s = g.def + e.def + q.def + h.def + D.rect(0, 0, 100, T, g.url), i, x, z, r;
    for (i = 0; i < 80; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 2), 0.15 + p.rnd() * 0.45, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.65).toFixed(2) + '"');
    // Earth, far away
    s += P.glow(16, p.top - 6, 22, '#8fd0ff', 0.5) + D.circ(16, p.top - 6, 9, e.url) + D.path('M10 ' + (p.top - 11) + 'q4 -3 7 0 1 4 -3 5 -5 1 -4 -5zM18 ' + (p.top - 4) + 'q4 -2 5 1 -1 5 -4 5 -3 -2 -1 -6z', '#6fcf7c', 'opacity=".900"') + D.path('M9 ' + (p.top - 3) + 'q6 2 12 -1', 'none', 'stroke="#ffffff" stroke-width="1" opacity=".600"');
    s += '<g transform="rotate(-18 58 ' + (p.top - 9) + ')">' + D.circ(58, p.top - 9, 3, '#f2a6c0') + '<ellipse cx="58" cy="' + (p.top - 9) + '" rx="6.500" ry="1.500" fill="none" stroke="#ffe0ec" stroke-width=".800"/></g>';
    // hills and ground of cheese, full of holes
    s += D.path('M0 ' + (y + 2) + 'V' + (y - 9) + 'Q14 ' + (y - 17) + ' 30 ' + (y - 8) + 'T62 ' + (y - 10) + 'T100 ' + (y - 13) + 'V' + (y + 4) + 'z', h.url, 'opacity=".750"'); [[14, -8, 2.4], [24, -4, 1.3], [48, -6, 1.700], [72, -8, 2.200], [90, -7, 1.600]].forEach(function (v) { s += D.oval(v[0], y + v[1], v[2], v[2] * 0.75, '#8f5320', 'opacity=".450"'); });
    s += D.path('M0 ' + y + 'Q25 ' + (y - 3.500) + ' 50 ' + (y - 0.5) + 'T100 ' + (y - 1.500) + 'V' + T + 'H0z', q.url) + D.path('M0 ' + y + 'Q25 ' + (y - 3.500) + ' 50 ' + (y - 0.500) + 'T100 ' + (y - 1.500), 'none', 'stroke="#fff3b0" stroke-width="1"');
    for (i = 0; i < 15; i++) { x = (i * 38.2 + 7) % 100; z = y + 5 + ((i * 23) % Math.max(8, T - y - 6)); r = 1.500 + (i * 7) % 4; s += D.oval(x, z, r * 1.500, r * 0.75, '#c47c1c', 'opacity=".550"') + D.oval(x, z + r * 0.18, r * 1.300, r * 0.550, '#a8621a', 'opacity=".600"'); }
    return s;
  } });

  /* ---------------------------------------------------------------- cheese */
  // slices from..to (in parts of d) of a cheese seen from the top, centered at x, y. o: cuts false, ghost, more
  var wheel = function (x, y, R, d, k, o) {
    o = o || {}; var s = '', i, a0, a1, am, pt = function (r, a) { return (x + r * Math.sin(a)).toFixed(2) + ' ' + (y - r * Math.cos(a)).toFixed(2); }, T = Math.PI * 2, from = o.from || 0;
    for (i = from; i < k; i++) {
      a0 = i / d * T; a1 = (i + 1) / d * T; am = (a0 + a1) / 2; var seg = function (r) { return d === 1 ? '' : 'M' + x + ' ' + y + 'L' + pt(r, a0) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI + 1e-6 ? 1 : 0) + ' 1 ' + pt(r, a1) + 'z'; }, last = i === k - 1 && o.pop && !fx.calm;
      s += last ? '<g class="k-pop">' : ''; s += d === 1 ? D.circ(x, y + R * 0.1, R, '#b8701c') + D.circ(x, y, R, '#f0a22e') + D.circ(x, y, R * 0.88, '#ffd84d') : D.path(seg(R), '#f0a22e', 'stroke="#fff6cf" stroke-width="' + (R * 0.075).toFixed(2) + '"') + D.path(seg(R * 0.86), '#ffd84d');
      (d === 1 ? [0.6, 2.6, 4.4] : [am]).forEach(function (a, j) { var q = pt(R * 0.56, a).split(' '); s += D.circ(+q[0], +q[1], R * Math.min(0.16, 0.5 / d + 0.04), '#e8a528'); if (d < 5) { q = pt(R * 0.3, a + 0.3).split(' '); s += D.circ(+q[0], +q[1], R * 0.07, '#e8a528'); } }); s += last ? '</g>' : '';
    } return o.more ? '<g ' + o.more + '>' + s + '</g>' : s;
  };
  var ghost = function (x, y, R, c) { return D.circ(x, y, R, 'rgba(255,255,255,.12)', 'stroke="' + (c || '#fff3c4') + '" stroke-width=".500" stroke-dasharray="1.500 1.200"'); };
  // one slice lying down, for a pile: about 7 wide
  var wedge = function (x, y, s, a, more) { return (more ? '<g ' + more + '>' : '') + P.at(x, y, s, '<g transform="rotate(' + (a || 0) + ')"><path d="M-4 1.500L3.600 -2.200 3.800 1.500z" fill="#ffd84d" stroke="#fff6cf" stroke-width=".300"/><path d="M-4 1.500h7.800v2.200h-7.800z" fill="#f0a22e"/><circle cx="1.600" cy=".200" r=".700" fill="#e8a528"/><circle cx="-.600" cy="2.500" r=".600" fill="#d98a1c"/></g>') + (more ? '</g>' : ''); };
  var pad = function (x, y, w, h, c) { return D.rect(x, y + 0.8, w, h, 'rgba(30,15,45,.35)', 2.4) + D.rect(x, y, w, h, c || '#fffaf0', 2.4, 'stroke="#f0b34a" stroke-width=".600"'); };
  // a mixed number drawn big, centered at x. y is the middle
  var big = function (x, y, w, a, b, z, c) { var f = String(w).length * z * 0.62; if (!a) return K.txt(x, y + z * 0.36, w, z, c || INK); if (!w) return D.frac(x, y - z * 0.05, a, b, z * 0.62, c || INK); return K.txt(x - z * 0.32, y + z * 0.36, w, z, c || INK) + D.frac(x + f * 0.62, y - z * 0.05, a, b, z * 0.6, c || INK); };
  // something to drag that can also just be tapped
  var source = function (X, id, html, w, h, x, y, zone, label, put) {
    var st = X.stage, dn = null, slid = false, sp = X.g(st.sprite({ id: id, html: html, w: w, h: h, x: x, y: y, z: 14, drag: true, kind: id, label: label, tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; put(); X.draw(); } }));
    sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
    [].concat(zone || []).forEach(function (z, i) { st.zone(Object.assign({ look: 'ghost', layout: 'free', showLabel: false, z: 4, accepts: id }, z, { onDrop: function (s) { s.home(); if (!X.won() && X.started()) put(i); X.draw(); } })); }); return sp;
  };
  var svg = function (box, s) { return '<svg viewBox="' + box + '" style="width:100%;height:100%;overflow:visible">' + s + '</svg>'; };
  var soon = function (X, ms, fn) { X.later(ms || 4800, function () { if (fn) fn(); X.say(X.askFor()); }); };
  // the mice who came to watch: one more after every round, down at the bottom edge
  var fans = function (X, y) { var n = X.index + (X.won() ? 1 : 0), s = '', i; for (i = 0; i < n; i++) s += mouse(12 + i * 19, y, 0.46, X.won() ? 'yay' : 'happy', { suit: SUITS[(i + 1) % 6], fur: FURS[(i + 1) % 6], arms: X.won() ? 'up' : '', more: X.won() && !fx.calm ? 'class="k-bob"' : '' }); return s; };

  var JOBS = {
    /* -------------------------------------------------------------- a whole cheese for each mouse */
    feed: {
      ground: 60,
      read: function (o, no) { if (!int(o.feed, 1, 6) || o.cut != null && !int(o.cut, 2, 8) || o.feed === 1 && !o.cut) no('needs `feed` (1 to 6 mice) and, if the cutter is stuck, `cut` (2 to 8). One mouse needs a `cut`'); return { kind: o.cut ? 'stuck' : 'free', n: o.feed, cut: o.cut || 0, d: o.cut || 1 }; },
      data: function (r) { var p = [], i; for (i = 0; i < r.n; i++) p.push(0); return { d: r.cut || (r.n === 2 ? 3 : 2), p: p }; },
      say: function (r) { return r.cut ? 'Tap a mouse to hand over a slice. Fill every plate!' : 'Set the cutter. Then tap a mouse to hand over a piece.'; },
      ask: function (r) { return r.cut ? (r.n === 1 ? 'One mouse, one whole cheese. The cutter is stuck on ' + r.cut + '!' : r.n + ' mice want ' + r.n + ' whole cheeses. The cutter is stuck on ' + r.cut + '!') : r.n + ' mice want ' + r.n + ' whole cheeses. Cut them any way you like!'; },
      action: 'Dinner!',
      win: function (r) { return r.cut ? r.n + (r.n === 1 ? ' whole is ' : ' wholes are ') + r.n * r.cut + ' ' + NAMES[r.cut] + ': {' + r.n * r.cut + '/' + r.cut + '} = ' + r.n + '.' : r.n + ' whole cheeses! Uncut, that is {' + r.n + '/1} = ' + r.n + '.'; },
      why: function (r) { return r.cut ? r.n + (r.n === 1 ? ' slice is' : ' slices are') + ' only {' + r.n + '/' + r.cut + '}. A whole cheese is all ' + r.cut + ' slices.' : 'All those slices make one cheese: {' + r.n + '/' + r.n + '} = 1. They want ' + r.n + ' cheeses!'; },
      how: function (r) { return r.cut ? ['The cutter makes ' + r.cut + ' slices from every cheese.', 'So one plate needs ' + r.cut + ' slices to be whole.'] : ['Turn the cutter down to 1. Now the cheese is not cut at all.', { at: 1, say: 'One piece is one whole cheese. Give each mouse one!' }]; },
      lesson: function (r) { return r.cut ? ['One whole cheese is ' + r.cut + ' slices: {' + r.cut + '/' + r.cut + '} = 1.', { at: r.cut, say: r.n === 1 ? 'All ' + r.cut + ' are there. That is 1.' : r.n + ' whole cheeses need ' + r.n + ' times ' + r.cut + ' slices.' }] : ['The bottom number says how many pieces one cheese has.', { at: 1, say: 'Not cut: 1 piece in each cheese. ' + r.n + ' pieces are {' + r.n + '/1}.' }]; },
      steps: function (r, slip) { var out = [], s = r.cut ? r.cut : r.n === 2 ? 3 : 2, t = r.cut ? r.cut : slip ? r.n : 1, i; if (t !== s) out.push({ tap: t > s ? 'more' : 'fewer', times: Math.abs(t - s) }); for (i = 0; i < r.n; i++) out.push({ tap: 'm' + i, times: slip ? 1 : t }); return out; },
      check: function (r, d) { return d.p.every(function (k) { return k === d.d; }); }, trap: function (r, d) { return d.d > 1 && (r.cut ? true : d.d === r.n) && d.p.every(function (k) { return k === 1; }); }, ready: function (r, d) { return d.p.some(function (k) { return k > 0; }); },
      tell: function (r, d) { var over = d.p.some(function (k) { return k > d.d; }), none = d.p.some(function (k) { return !k; }); return over ? 'Somebody has more than one cheese. One whole cheese each!' : none ? 'Somebody has an empty plate!' : JOBS.feed.trap(r, d) ? null : 'A whole cheese is all ' + d.d + ' slices. Look at the plates.'; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, R = r.n === 1 ? 14 : Math.min(12, 43 / r.n), at = function (i) { return 50 + (i - (r.n - 1) / 2) * (r.n === 1 ? 0 : Math.min(30, 96 / r.n)); }, PY = 76, jam = false, hist = [], fresh = -1, sm = Math.min(1.25, R / 9 + 0.35), sum = function () { return d.p.reduce(function (a, b) { return a + b; }, 0); };
        var give = function (i) { if (i == null) return; if (d.p[i] >= d.d * 2) { sound('no'); X.say('That mouse can not hold any more!'); return; } d.p[i] += 1; hist.push(i); fresh = i; jam = false; d.moved = true; sound('pop'); fx.fly(st, '', [50, 101], [at(i), PY], { html: svg('0 0 20 20', wheel(10, 10, 9, d.d, 1)), size: R * 1.8, ms: 330, high: 12 }); if (d.p[i] === d.d) { sound('ding'); fx.boom(st, 'spark', at(i), PY, { n: 14 }); } };
        for (var i = 0; i < r.n; i++) (function (i) { K.hot(X, 'm' + i, at(i), 64, Math.min(28, 96 / r.n - 0.6), 40, 'Mouse ' + (i + 1), function () { give(i); }); })(i);
        // the piece that comes out of the cutter: drag it onto a plate, or tap a mouse
        var pieceSvg = function () { return svg('-10.500 -10.500 21 21', wheel(0, 0, 10, d.d, 1)); }, piece = source(X, 'piece', pieceSvg(), 17, 17, 50, 101.5, d.p.map(function (z, k) { var w = Math.min(28, 96 / r.n - 0.6); return { id: 'p' + k, x: at(k) - w / 2, y: 44, w: w, h: 42, label: 'Plate ' + (k + 1) }; }), 'A piece of cheese', function (k) { if (k == null) { var z = d.p.map(function (v, j) { return v < d.d ? j : -1; }).filter(function (j) { return j >= 0; })[0]; k = z == null ? 0 : z; } give(k); });
        var cutTo = function (v) { return function () { var t = d.d + v; if (t < 1 || t > 8) { sound('no'); return; } d.d = t; if (sum()) { d.p = d.p.map(function () { return 0; }); hist = []; X.say('New cut, clean plates!'); } d.moved = true; jam = false; fresh = -1; sound('chop'); fx.boom(st, 'dust', 17, 103, { n: 8, colors: ['#ffd84d', '#fff3b0'] }); piece.set({ html: pieceSvg(), w: 17, h: 17 }); }; };
        if (!r.cut) { X.key('fewer', '−', 6.5, 11, false, 'Fewer slices in one cheese', cutTo(-1), 6, 103); X.key('more', '+', 33, 11, false, 'More slices in one cheese', cutTo(1), 6, 103); }
        X.key('back', '↩', 67, 13, false, 'Take the last piece back', function () { if (!hist.length) { sound('no'); return; } d.p[hist.pop()] -= 1; d.moved = hist.length > 0; fresh = -1; jam = false; sound('tick'); }, 5, 103);
        return {
          draw: function () {
            var s = '', i, n = sum(), done = X.won(), calm = fx.calm;
            for (i = 0; i < r.n; i++) { var x = at(i), k = d.p[i], full = k === d.d, over = k > d.d; s += mouse(x, PY - R * 0.62, sm, done ? 'yay' : jam ? (full ? 'chew' : over ? 'wow' : 'sad') : full ? 'yay' : over ? 'wow' : 'happy', { suit: SUITS[(i + X.memo.kind) % 6], fur: FURS[i % 6], arms: done ? 'up' : '', badge: i ? '' : X.pick(), more: done && !calm ? 'class="k-bob" style="animation-delay:-' + i * 0.3 + 's"' : jam && !full && !calm ? 'class="k-shake"' : '' });
              s += D.oval(x, PY + R + 1.4, R * 0.9, 1.2, 'rgba(90,40,10,.35)') + D.circ(x, PY, R + 1.6, '#ffffff') + D.circ(x, PY, R + 0.7, '#e6ebf7') + ghost(x, PY, R * 0.98, '#b9c2da') + wheel(x, PY, R * 0.98, d.d, Math.min(k, d.d), { pop: i === fresh && k <= d.d }); if (over) s += wheel(x, PY - R * 0.62 - 19 * sm, R * 0.8, d.d, k - d.d); }
            // the cutter: one cheese and how it is cut
            s += pad(1.5, 86.5, 36.5, 9, '#fffaf0') + K.txt(19.8, 92.6, d.d === 1 ? 'not cut' : 'cut in ' + d.d, 4.3, INK) + D.rect(11, 110.5, 18, 2, '#7a4a2a', 1) + D.circ(19.8, 103, 7.4, '#b8701c') + wheel(19.8, 103, 7.2, d.d, d.d) + (r.cut ? D.rect(12.5, 100.700, 14.6, 5, '#ff6b6b', 1.4) + K.txt(19.8, 104.6, 'stuck', 3.9, '#ffffff') : '');
            // the fraction so far: pieces over pieces in one cheese
            s += pad(76, 88, 22, 23) + D.frac(87, 98.4, n || '?', d.d, 8.4, INK);
            // why it is not enough: every slice they got, put together
            if (jam && n && !done) { var w = Math.ceil(n / d.d), q = Math.min(9, 40 / w); s += '<g class="' + (calm ? '' : 'k-pop') + '">' + D.rect(50 - w * (q + 1) - 3, 26.6, w * (q + 1) * 2 + 6, q * 2 + (n % d.d ? 3 : 8.400), 'rgba(20,12,50,.86)', 3, 'stroke="#ffd84d" stroke-width=".600"'); for (i = 0; i < w; i++) s += ghost(50 + (i - (w - 1) / 2) * (q + 1) * 2, 28 + q, q) + wheel(50 + (i - (w - 1) / 2) * (q + 1) * 2, 28 + q, q, d.d, Math.min(d.d, n - i * d.d)); if (n % d.d === 0) s += K.txt(50, 33.200 + q * 2, '= ' + n / d.d, 5, '#ffd84d'); s += '</g>'; }
            V.set(s + fans(X, 126));
          },
          point: function () { if (!X.help && !X.demo && !(X.teach >= 1 && !d.moved)) return null; if (X.help && !r.cut && d.d !== 1 && !sum()) return [9, 108]; for (var i = 0; i < r.n; i++) if (d.p[i] < (X.help ? d.d : 1)) return [at(i) + 3, 80]; return d.p.some(function (k) { return k > d.d; }) ? [69, 108] : null; },
          miss: function () { var n = sum(), full = d.p.filter(function (k) { return k === d.d; }).length; jam = true; fresh = -1; fx.shake(st, 0.7); fx.boom(st, 'smoke', 50, 60, { n: 14 }); X.say(n === d.d && r.n > 1 ? 'One cheese for ' + r.n + ' mice? They squabble!' : n < d.d ? 'Not even one whole cheese. Rumble, says a tummy.' : full ? 'Only ' + full + (full === 1 ? ' plate is' : ' plates are') + ' just right.' : 'No plate is just right yet.'); soon(X, 5600, function () { jam = false; }); },
          win: function () { ['piece', 'back', 'more', 'fewer'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); for (var i = 0; i < r.n; i++) fx.boom(st, 'spark', at(i), PY, { n: 12 }); X.say(['Munch! Nobody squabbles tonight.', 'So full they float.', 'Burp. That echoed off the Earth.', 'Dinner is served. All of it.', 'A feast! The moon has one more hole now.'][X.index % 5]); if (X.index === X.total - 1) X.sk.after(700, function () { fx.finale(X, ['#ffd84d', '#ff6b6b', '#8fe0ff']); }); }
        };
      }
    },
    /* -------------------------------------------------------------- crank out the order */
    crank: {
      ground: 86,
      read: function (o, no) {
        var q = o.crank, z = o.more || o.less, d, s, k, t; if (!Array.isArray(q) || !int(q[0], 1, 6) || !int(q[2], 2, 8) || !int(q[1], 1, q[2] - 1) || z && (!int(z[0], 1, 6) || !int(z[1], 1, q[2] - 1)) || o.more && o.less) no('needs `crank`: [wholes, top, bottom] and maybe `more` or `less`: [wholes, top]');
        d = q[2]; s = z ? q[0] * d + q[1] : 0; k = z ? z[0] * d + z[1] : q[0] * d + q[1]; t = z ? z[0] * 10 + z[1] : q[0] * 10 + q[1];
        var r = { kind: o.more ? 'more' : o.less ? 'less' : 'make', w: q[0], a: q[1], d: d, z: z || q, s: s, k: k, ans: o.less ? s - k : s + k, trap: o.less ? Math.max(0, s - t) : s + t }; if (r.ans < 1 || r.ans > 45 || r.trap > 45 || r.trap === r.ans) no('needs an answer and a slip from 1 to 45 slices'); r.cap = Math.min(45, Math.max(r.ans, r.trap) + d); return r;
      },
      data: function (r) { return { n: r.s }; },
      say: function (r) { return r.kind === 'less' ? 'Turn the crank backwards. One click takes one slice in.' : 'Turn the crank. One click is one slice, one turn is one cheese!'; },
      ask: function (r) { var one = mixed(r.w, r.a, r.d), two = mixed(r.z[0], r.z[1], r.d); return r.kind === 'make' ? 'Crumb ordered ' + one + ' cheeses. Crank them out!' : r.kind === 'more' ? one + ' cheeses are out. Crumb wants ' + two + ' more!' : one + ' cheeses are out. ' + two + ' must go back in!'; },
      action: 'Serve it!',
      win: function (r) { return r.kind === 'make' ? 'That is ' + r.w * r.d + ' and ' + r.a + ' slices: ' + mixed(r.w, r.a, r.d) + ' = {' + r.ans + '/' + r.d + '}.' : r.s + (r.kind === 'more' ? ' + ' : ' − ') + r.k + ' = ' + r.ans + ' slices. That is ' + asMix(r.ans, r.d) + (r.ans % r.d ? '.' : ' cheeses.'); },
      why: function (r) { return 'You cranked ' + Math.abs(r.trap - r.s) + (r.kind === 'less' ? ' back' : '') + '. ' + mixed(r.z[0], r.z[1], r.d) + ' is ' + r.z[0] + ' whole and ' + parts(r.z[1], r.d) + ': ' + r.k + ' slices.'; },
      how: function (r) { return ['One full turn is one whole cheese, ' + r.d + ' slices.', { at: r.z[0], say: 'That was the ' + r.z[0] + '. Now ' + r.z[1] + ' single ' + (r.z[1] === 1 ? 'click.' : 'clicks.') }]; },
      lesson: function (r) { return ['The ' + r.z[0] + ' in ' + mixed(r.z[0], r.z[1], r.d) + ' means whole cheeses. ' + (r.z[0] === 1 ? 'One turn!' : r.z[0] + ' turns!'), { at: r.z[0], say: 'That is ' + r.z[0] * r.d + ' slices. Then ' + r.z[1] + ' more: ' + r.k + '.' }].concat(r.kind === 'make' ? [] : [{ at: r.z[0] + r.z[1], say: r.s + (r.kind === 'more' ? ' + ' : ' − ') + r.k + ' = ' + r.ans + '. That is ' + asMix(r.ans, r.d) + '.' }]); },
      steps: function (r, slip) { var v = Math.abs((slip ? r.trap : r.ans) - r.s), up = r.kind !== 'less', o = []; if (Math.floor(v / r.d)) o.push({ tap: up ? 'turn' : 'unturn', times: Math.floor(v / r.d) }); if (v % r.d) o.push({ tap: up ? 'click' : 'unclick', times: v % r.d }); return o; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.moved; },
      tell: function (r, d) { return d.n === r.trap ? null : 'That is ' + d.n + ' slices, or ' + asMix(d.n, r.d) + '. ' + (d.n < r.ans ? 'Too few!' : 'Too many!'); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, cx = 25, cy = 64, RR = 16.5, show = null, spin = d.n, cols = 3, room = function (i) { return [56.5 + (i % cols) * 16.5, 35.5 + Math.floor(i / cols) * 15.6]; }, live = function () { return X.started() && !X.won(); }, tidy = X.teach >= 1;
        var loose = function (i) { var k = i % 7, row = Math.floor(i / 7); return [54.5 + k * 6.3 + (row % 2) * 2.4, 76 - row * 5.8, (i * 47) % 40 - 20]; };
        var set = function (v) { var up = v > d.n; d.n = v; d.moved = v !== r.s; show = null; sound(v % r.d ? 'tick' : 'ding'); if (up) fx.boom(st, 'spark', 44, 78, { n: 5, colors: ['#ffd84d', '#fff3b0'] }); }, by = function (k) { return function () { var v = d.n + k; if (v < 0 || v > r.cap) { sound('no'); X.say(v < 0 ? 'No more slices to take in!' : 'The machine is out of cheese!'); return; } set(v); }; };
        [['unturn', '− turn', -r.d], ['unclick', '− click', -1], ['click', '+ click', 1], ['turn', '+ turn', r.d]].forEach(function (a, j) { X.key(a[0], a[1], 13.5 + j * 24.3, 22.500, false, a[1] + (Math.abs(a[2]) > 1 ? ', one whole cheese' : ', one slice'), by(a[2]), 4.300, 109.5); });
        K.touch(st, { x: cx - 23, y: cy - 23, w: 46, h: 46, z: 9, dir: 'turn', on: live, at: function () { var a = d.n / r.d * Math.PI * 2; return [cx + Math.sin(a) * RR, cy - Math.cos(a) * RR]; }, value: function () { return d.n; },
          want: function (x, y) { if (Math.hypot(x - cx, y - cy) < 4) return d.n; var a = Math.atan2(x - cx, cy - y) / (Math.PI * 2) * r.d, k = Math.round(a - d.n), dv = ((k % r.d) + r.d) % r.d; if (dv > r.d / 2) dv -= r.d; return Math.max(0, Math.min(r.cap, d.n + dv)); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, n = d.n, done = X.won(), W = Math.ceil(n / r.d), need = Math.ceil(r.ans / r.d), calm = fx.calm, neat = tidy || X.help || done || show, a = n / r.d * 360, over = show === 'over';
            // the order
            s += pad(3, 26, 44, 14.500) + (r.kind === 'make' ? big(25, 33.300, r.w, r.a, r.d, 10.500) : big(14, 33.300, r.w, r.a, r.d, 9) + K.txt(25, 36, r.kind === 'more' ? '+' : '−', 8, '#e0503f') + big(36, 33.300, r.z[0], r.z[1], r.d, 9));
            // the machine
            var m = P.grad(['#8fa6d8', '#5b6fae', '#3f4f86']), c = P.grad(['#ffffff', '#cfd8ee']); s += m.def + c.def + D.oval(26, 99, 24, 2, 'rgba(90,40,10,.4)') + D.rect(4, 82, 43, 16.5, m.url, 3) + D.rect(4, 84, 43, 1.2, 'rgba(255,255,255,.4)') + D.poly([[43, 76], [54, 84], [54, 88], [43, 86]], '#3f4f86') + D.circ(cx, cy, RR + 5.500, m.url) + D.circ(cx, cy, RR + 3, c.url);
            for (i = 0; i < r.d; i++) { var t = i / r.d * Math.PI * 2; s += D.line(cx + Math.sin(t) * (RR + 0.500), cy - Math.cos(t) * (RR + 0.500), cx + Math.sin(t) * (RR + 3), cy - Math.cos(t) * (RR + 3), '#3f4f86', 1); } s += wheel(cx, cy, 11, r.d, n % r.d) + D.circ(cx, cy, 11.4, 'none', 'stroke="#aab8dc" stroke-width=".500" stroke-dasharray="1.200 1"');
            s += '<g transform="rotate(' + a + ' ' + cx + ' ' + cy + ')">' + D.line(cx, cy, cx, cy - RR, '#ff6b6b', 2.4) + '</g>' + D.circ(cx, cy, 2.600, '#d8434e') + D.rect(8, 86.5, 35, 9.5, '#141a3a', 2) + K.txt(25.5, 93.200, n + (n === 1 ? ' slice' : ' slices'), 5.200, '#ffd84d');
            // Crumb, waiting for dinner
            s += mouse(75, 100, 1.05, done ? 'yay' : over ? 'wow' : show ? 'sad' : 'happy', { suit: SUITS[X.memo.kind], badge: X.pick(), arms: done ? 'up' : '' });
            // the cheese that is out: wheels that fill up, or a loose heap once the child knows the trick
            if (neat) for (i = 0; i < Math.min(W, 9); i++) { var q = room(i), g = over && i >= need; s += (g ? '<g class="' + (calm ? '' : 'k-shake') + '">' : '') + ghost(q[0], q[1], 7) + wheel(q[0], q[1], 7, r.d, Math.min(r.d, n - i * r.d), { pop: i === W - 1 && !show && !done }) + (g ? '</g>' : ''); } else for (i = -1; i < n; i++) { if (i < 0) { s += D.path('M56 81.500l-2.500 5h5zM93 81.500l-2.500 5h5z', '#ff9a3d', calm ? '' : 'class="k-glow"') + D.rect(50.5, 79.300, 48, 2.800, '#dfe6f7', 1.400) + D.rect(50.5, 79.300, 48, 1, '#ffffff', 0.5); continue; } var z = loose(i); s += wedge(z[0], z[1], 0.95, z[2], i === n - 1 && !calm ? 'class="k-fall"' : ''); }
            if (over) for (i = 0; i < Math.min(16, n - r.ans); i++) s += wedge(62 + (i % 5) * 6.6 + (Math.floor(i / 5) % 2) * 2, 98.500 - Math.floor(i / 5) * 4.400, 1.15, (i * 53) % 50 - 25, calm ? '' : 'class="k-fall" style="animation-delay:' + (0.2 + i * 0.05).toFixed(2) + 's"');
            V.set(s + fans(X, 126));
          },
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [64, 115] : null; var v = r.ans - d.n; return !v ? null : v >= r.d ? [89, 115] : v > 0 ? [64, 115] : v <= -r.d ? [16, 115] : [40, 115]; },
          miss: function () { var v = d.n - r.ans; show = v > 0 ? 'over' : 'under'; if (v > 0) { X.later(300, function () { fx.shake(st, 1); sound('chop'); }); X.say(v > 2 ? 'Cheese avalanche! Where is Crumb?' : 'Oops, a slice on the head.'); } else X.say(d.n ? 'That is all? Crumb looks sad.' : 'All gone! Crumb got nothing.'); soon(X, 5600, function () { show = null; }); },
          win: function () { ['turn', 'click', 'unturn', 'unclick'].forEach(function (id) { st.sprites[id].hide(); }); fx.boom(st, 'spark', 74, 50, { n: 34 }); fx.punch(st, 74, 60, 1.05); X.say(['Just what Crumb ordered!', 'Yum. Not one slice too many.', 'The crank only squeaked twice.', 'Back in the machine. Squeeeak!', 'Crumb gives it five whiskers.'][X.index % 5]); if (X.index === X.total - 1) X.sk.after(700, function () { fx.finale(X, ['#ffd84d', '#ff6b6b', '#8fe0ff']); }); }
        };
      }
    },
    /* -------------------------------------------------------------- three jumps of two fifths */
    hop: {
      ground: 77,
      read: function (o, no) { var q = o.hop; if (!Array.isArray(q) || !int(q[0], 2, 5) || !int(q[2], 2, 8) || !int(q[1], 1, q[2] - 1) || q[0] * q[2] + q[1] > 44) no('needs `hop`: [jumps, top, bottom], such as [3, 2, 5]'); if (o.whole != null) { var A = o.whole * q[2] + q[1], W = Math.ceil(q[0] * A / q[2]) + 1; if (!int(o.whole, 1, 5) || W * q[2] > 44) no('needs `whole` from 1 to 5, and at most 44 small steps on the line'); return { kind: 'hopmixed', w: o.whole, top: q[1], t: q[0], a: A, d: q[2], ans: q[0] * A, trap: q[0] * o.whole * q[1], W: W, laid: o.laid || '' }; } return { laid: o.laid || '', kind: 'hop', t: q[0], a: q[1], d: q[2], ans: q[0] * q[1], trap: q[0] * q[2] + q[1], W: q[0] + 1 }; },
      data: function (r, demo) { return { n: r.laid === 'right' && !demo ? r.ans : r.laid && !demo ? r.trap : 0 }; }, ready: function (r, d) { return d.moved || !!r.laid; },
      say: function () { return 'Slide the pillow to the spot where Pip will land.'; },
      one: function (r) { return r.w ? r.w + ' {' + r.top + '/' + r.d + '}' : '{' + r.a + '/' + r.d + '}'; },
      ask: function (r) { return r.laid ? 'Crumb put the pillow down for ' + r.t + ' × ' + JOBS.hop.one(r) + '. Will Pip land on it?' : r.w ? 'Pip jumps ' + r.t + ' times, ' + JOBS.hop.one(r) + ' miles each. Where does he land?' : 'Pip jumps ' + r.t + ' times. Each jump is {' + r.a + '/' + r.d + '} of a mile. Where does he land?'; },
      action: 'Jump, Pip!',
      win: function (r) { return r.w ? r.t + ' × ' + JOBS.hop.one(r) + ' = ' + asMix(r.ans, r.d) + '. The ' + r.w + ' and the {' + r.top + '/' + r.d + '} both count ' + r.t + ' times.' : r.t + ' jumps of ' + parts(r.a, r.d) + ' are ' + parts(r.ans, r.d) + ': {' + r.ans + '/' + r.d + '}' + (r.ans > r.d ? ', or ' + asMix(r.ans, r.d) + '.' : '.'); },
      why: function (r) { return r.w ? 'That is ' + r.t + ' × ' + r.w + ' × {' + r.top + '/' + r.d + '}. But ' + JOBS.hop.one(r) + ' is ' + r.w + ' AND {' + r.top + '/' + r.d + '}!' : 'That is ' + r.t + ' whole miles and {' + r.a + '/' + r.d + '}. But every jump is only {' + r.a + '/' + r.d + '}!'; },
      how: function (r) { return [r.w ? 'One jump is ' + r.w + (r.w > 1 ? ' whole miles' : ' whole mile') + ' and {' + r.top + '/' + r.d + '} more.' : 'One jump is {' + r.a + '/' + r.d + '} of a mile: ' + r.a + (r.a === 1 ? ' small step.' : ' small steps.'), r.t + ' jumps like that. Put the pillow at the end.']; },
      lesson: function (r) { var l = [], i; for (i = 1; i <= r.t; i++) l.push(i * r.a); return ['Every jump is ' + r.a + (r.a === 1 ? ' step' : ' steps') + ' of {1/' + r.d + '}.', { at: Math.ceil(r.ans / 2), say: 'Count the jumps: ' + l.join(', ') + '.' }, { at: r.ans, say: r.t + ' × {' + r.a + '/' + r.d + '} = {' + r.ans + '/' + r.d + '}.' }]; },
      steps: function (r, slip, demo) { var v = slip ? r.trap : r.ans, o = []; if (r.laid && !demo) { v -= r.laid === 'right' ? r.ans : r.trap; if (!v) return [{ tap: 'off' }, { tap: 'on' }]; var back = v < 0; v = Math.abs(v); if (v > 4) o.push({ tap: back ? 'near' : 'far', times: Math.floor(v / 5) }); if (v % 5) o.push({ tap: back ? 'off' : 'on', times: v % 5 }); return o; } if (Math.floor(v / 5)) o.push({ tap: 'far', times: Math.floor(v / 5) }); if (v % 5) o.push({ tap: 'on', times: v % 5 }); return o; },
      check: function (r, d) { return d.n === r.ans && (r.laid !== 'right' || !!(d.moved || d.went)); }, trap: function (r, d) { return d.n === r.trap; },
      tell: function (r, d) { return d.n === r.trap ? null : r.w ? 'Every jump is ' + r.w + (r.w > 1 ? ' miles' : ' mile') + ' and {' + r.top + '/' + r.d + '}. He makes ' + r.t + ' of them.' : 'Pip lands at {' + r.ans + '/' + r.d + '}. Count ' + r.a + (r.a === 1 ? ' step' : ' steps') + ' for every jump.'; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 7, u = 86 / (r.W * r.d), GY = 81, px = function (n) { return x0 + n * u; }, jumps = 0, fly = false, landed = '', live = function () { return X.started() && !X.won(); }, hi = Math.min(30, 17 + r.a * u * 0.6);
        var stop = function () { jumps = 0; fly = false; landed = ''; }, set = function (v) { d.n = v; d.moved = v > 0; stop(); sound(v % r.d ? 'tick' : 'pop'); }, by = function (k) { return function () { var v = Math.max(0, Math.min(r.W * r.d, d.n + k)); if (v === d.n) { sound('no'); return; } set(v); }; };
        [['near', '◀ ◀', -5], ['off', '◀', -1], ['on', '▶', 1], ['far', '▶ ▶', 5]].forEach(function (a, j) { X.key(a[0], a[1], 14 + j * 24, 21, false, 'Move the pillow ' + Math.abs(a[2]) + (a[2] < 0 ? ' back' : ' on'), by(a[2]), 4.6, 110); });
        K.touch(st, { x: 1, y: 60, w: 98, h: 43, z: 9, dir: 'h', on: live, at: function () { return [Math.min(96, Math.max(4, px(d.n))), GY + 17]; }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(r.W * r.d, Math.round((x - x0) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var pip = function (mood, arms) { return mouse(0, 0, 1, mood, { suit: SUITS[X.memo.kind], badge: X.pick(), arms: arms }); };
        // the jumps for real, one after the other. `when` waits on the right clock for a miss or a win
        var go = function (when, then) { stop(); var one = function () { if (jumps >= r.t) { fly = false; then(); X.draw(); return; } fly = true; sound('toot'); X.draw(); var a = px(jumps * r.a), b = px((jumps + 1) * r.a), mine = X.wave; fx.boom(st, 'dust', a, GY, { n: 8, colors: ['#ffe9a6', '#f6bd3a'] }); fx.fly(st, '', [a, GY - 10], [b, GY - 10], { html: svg('-9 -21 18 22', pip('yay', 'up')), size: 18, high: hi, ms: fx.calm ? 1 : 560, then: function () { if (mine !== X.wave) return; jumps += 1; fx.note(st, b, GY - 27, jumps, '#ffd84d'); when(90, one); } }); }; one(); };
        return {
          draw: function () {
            var s = '', i, done = X.won(), calm = fx.calm, all = X.demo || X.help || done, x, mx = px(jumps * r.a);
            // the order, and one jump drawn to scale
            s += pad(27, 27, 46, 15) + (r.w ? K.txt(39, 38, r.t + ' ×', 9.5, INK) + K.txt(52.5, 38, r.w, 9.5, INK) + D.frac(60.5, 33.800, r.top, r.d, 7, INK) : K.txt(43.500, 38, r.t + ' ×', 9.5, INK) + D.frac(56, 33.800, r.a, r.d, 7, INK));
            // miles along the ground, cut in equal steps
            for (i = 0; i < r.W; i++) s += D.rect(px(i * r.d), GY, r.d * u, 5, i % 2 ? '#fff3c4' : '#ffe08a', 0) ; s += D.rect(x0, GY, r.W * r.d * u, 5, 'none', 0.6, 'stroke="#7a4a1a" stroke-width=".700"');
            for (i = 0; i <= r.W * r.d; i++) { x = px(i); s += D.line(x, GY, x, GY + (i % r.d ? 2.600 : 5), '#7a4a1a', i % r.d ? 0.350 : 0.800); if (i % r.d === 0) s += D.text(x, GY + 11.200, String(i / r.d), 5.200, INK, 'middle', '#ffe9a6'); } s += D.text(93, GY - 1.600, 'miles', 3.400, INK, 'end', '#ffe9a6');
            // the arcs: the first one always, the others while there is help. Jumps that are done stay on
            for (i = 0; i < r.t; i++) { var on = i < jumps, a = px(i * r.a), b = px((i + 1) * r.a); if (on || (i === 0 && !r.w) || all) s += D.path('M' + a + ' ' + (GY - 1) + 'Q' + (a + b) / 2 + ' ' + (GY - 1 - hi * 1.900) + ' ' + b + ' ' + (GY - 1), 'none', 'stroke="' + (on ? '#ff6b6b' : '#ffffff') + '" stroke-width="' + (on ? 1.100 : 0.700) + '"' + (on ? '' : ' stroke-dasharray="1.500 1.400" opacity=".800"')); }
            // the pillow and its flag
            x = px(d.n); s += '<g class="' + (landed === 'soft' && !calm ? 'k-pop' : '') + '">' + D.path('M' + (x - 6.500) + ' ' + GY + 'q-1.500 -1.500 0 -3 -1.500 -2.500 1.500 -2.500 5 -1.500 10 0 3 0 1.500 2.500 1.500 1.500 0 3 -6.500 1.200 -13 0z', '#ff9ec4', 'stroke="#d8638f" stroke-width=".500"') + D.path('M' + (x - 4) + ' ' + (GY - 3.900) + 'q4 -1 8 0', 'none', 'stroke="#ffd9e8" stroke-width=".800"') + '</g>' + D.line(x, GY, x, GY + 5, '#d8434e', 1.200);
            if (d.n && (X.teach >= 1 || X.help || done || landed)) s += pad(Math.max(1, Math.min(87, x - 6)), GY - 21, 12, 13, '#ffe9a6') + (r.w ? (function (cx, w, a) { return (w ? K.txt(cx - (a ? 2.600 : 0), GY - 12.600, w, 6.600, INK) : '') + (a ? D.frac(cx + (w ? 2.200 : 0), GY - 15, a, r.d, 4.200, INK) : ''); })(Math.max(7, Math.min(93, x)), Math.floor(d.n / r.d), d.n % r.d) : D.frac(Math.max(7, Math.min(93, x)), GY - 15, d.n, r.d, 4.600, INK));
            if (!fly) s += '<g transform="translate(' + mx.toFixed(2) + ' ' + (GY - (landed === 'soft' ? 4 : 0.500)) + ')' + (landed === 'hard' ? ' rotate(82)' : '') + '">' + pip(landed === 'hard' ? 'wow' : landed === 'soft' ? 'yay' : 'happy', landed === 'soft' ? 'up' : '') + '</g>';
            if (landed === 'hard') s += D.pic('⭐', mx + 8, GY - 15, 4) + D.pic('⭐', mx + 14, GY - 17, 5);
            V.set(s + fans(X, 126));
          },
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [64, 116] : null; var v = r.ans - d.n; return !v ? null : v >= 5 ? [88, 116] : v > 0 ? [64, 116] : v <= -5 ? [16, 116] : [40, 116]; },
          miss: function () { var far = Math.abs(d.n - r.ans) > r.d; X.say('Boing...'); go(function (ms, fn) { X.later(ms, fn); }, function () { landed = 'hard'; sound('chop'); fx.shake(st, 0.9); fx.boom(st, 'dust', px(r.ans) + 5, GY - 2, { n: 20, size: 1.3, colors: ['#ffe9a6', '#f6bd3a', '#ffffff'] }); X.say(far ? 'Splat! The pillow is way over there.' : 'Splat! So close to the pillow.'); soon(X, 5200, stop); }); },
          win: function () { ['near', 'off', 'on', 'far'].forEach(function (id) { st.sprites[id].hide(); }); go(function (ms, fn) { X.sk.after(ms, fn); }, function () { landed = 'soft'; sound('ding'); fx.boom(st, 'petal', px(r.ans), GY - 6, { n: 26, colors: ['#ffffff', '#ffd9e8', '#ff9ec4'] }); X.say(['Pomf! Right on the pillow.', 'Feathers everywhere. Worth it.', 'Pip bows. The Earth claps.', 'Perfect landing, tail and all.', 'Pip is the champion of the moon!'][X.index % 5]); if (X.index === X.total - 1) X.sk.after(600, function () { fx.finale(X, ['#ffd84d', '#ff9ec4', '#8fe0ff']); }); }); }
        };
      }
    },
    /* -------------------------------------------------------------- half of a recipe of two and a half */
    pot: {
      ground: 88,
      read: function (o, no) {
        var q = o.pot, f = o.of; if (!Array.isArray(q) || !int(q[0], 1, 3) || !int(q[2], 2, 4) || !int(q[1], 1, q[2] - 1) || !Array.isArray(f) || !int(f[1], 2, 4) || !int(f[0], 1, f[1] - 1)) no('needs `pot`: [1 to 3 wholes, top, bottom] and `of`: [top, bottom], bottoms up to 4');
        // everything is counted in small steps: `u` of them make one whole cheese
        var b = q[2], full = q[0] * b + q[1], u = b * f[1], g; g = gcd(gcd(full * f[0], q[0] * q[1] * f[0]), gcd(u, gcd(f[1] * q[1], f[1] * b))); u /= g; if (u * (q[0] + 1) > 48) no('cuts the pot into too many small steps');
        return { kind: 'pot', w: q[0], a: q[1], b: b, x: f[0], y: f[1], u: u, piece: u * q[1] / b, amount: u * full / b, ans: u * full * f[0] / (b * f[1]), slipIn: u * q[0] * q[1] / b, trap: u * q[0] * q[1] * f[0] / (b * f[1]), H: q[0] + 1, words: Array.isArray(o.words) ? o.words : ['recipe', 'eats'] };
      },
      data: function () { return { w: 0, h: 0, m: 0 }; },
      say: function () { return 'Melt all of it first. Then pull the ladder until its steps just fit.'; },
      ask: function (r) { return 'The recipe is ' + mixed(r.w, r.a, r.b) + ' cheeses. Crumb eats {' + r.x + '/' + r.y + '} of the pot!'; },
      action: 'Dip it!',
      win: function (r) { return '{' + r.x + '/' + r.y + '} of ' + mixed(r.w, r.a, r.b) + ' is ' + JOBS.pot.name(r.ans, r.u) + (r.ans > r.u && r.ans % r.u ? ', or ' + JOBS.pot.top(r.ans, r.u) + '.' : r.ans % r.u ? ' of a cheese.' : r.ans === r.u ? ' whole cheese.' : ' cheeses.'); },
      name: function (n, u) { var g = gcd(n, u); return asMix(n / g, u / g); }, top: function (n, u) { var g = gcd(n, u); return '{' + n / g + '/' + u / g + '}'; },
      why: function (r) { return mixed(r.w, r.a, r.b) + ' is not ' + r.w + ' times {' + r.a + '/' + r.b + '}. It is ' + r.w + ' whole ' + (r.w === 1 ? 'cheese' : 'cheeses') + ' and {' + r.a + '/' + r.b + '} more.'; },
      how: function (r) { return ['It takes ' + r.w + ' whole and {' + r.a + '/' + r.b + '}. Drop them in the pot.', { at: r.w + 1, say: 'The ladder has ' + r.y + ' equal steps. Pull it to the top of the cheese.' }]; },
      lesson: function (r) { return [mixed(r.w, r.a, r.b) + ' means ' + r.w + ' whole ' + (r.w === 1 ? 'cheese' : 'cheeses') + ' AND {' + r.a + '/' + r.b + '} more.', { at: r.w + 1, say: 'Now ' + r.y + ' equal steps must reach the top.' }, { at: r.w + 2, say: (r.x === 1 ? 'One step' : r.x + ' steps') + ' of ' + r.y + ' is ' + JOBS.pot.name(r.ans, r.u) + '.' }]; },
      steps: function (r, slip) { var o = slip ? [{ tap: 'part', times: r.w }] : [{ tap: 'whole', times: r.w }, { tap: 'part' }], v = slip ? r.trap : r.ans; o.push({ tap: 'up', times: v }); return o; },
      check: function (r, d) { return d.w * r.u + d.h * r.piece === r.amount && d.m === r.ans; }, trap: function (r, d) { return d.w * r.u + d.h * r.piece === r.slipIn && d.h > 0; }, ready: function (r, d) { return d.w + d.h > 0 && d.m > 0; },
      tell: function (r, d) { var v = d.w * r.u + d.h * r.piece; return JOBS.pot.trap(r, d) ? null : v !== r.amount ? 'The card says ' + mixed(r.w, r.a, r.b) + '. The pot holds ' + JOBS.pot.name(v, r.u) + '.' : 'The cheese is right! Pull the ladder until ' + r.y + ' steps just reach the top.'; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, tx = 50, tw = 25, by = 93, th = 60, u = th / (r.H * r.u), cap = r.H * r.u, hist = [], dip = false, last = '', live = function () { return X.started() && !X.won(); }, amount = function () { return d.w * r.u + d.h * r.piece; };
        var add = function (f, v) { return function () { if (amount() + v > cap) { sound('no'); X.say('The pot is full!'); return; } d[f] += 1; hist.push(f); last = f; d.moved = true; dip = false; sound('chop'); fx.boom(st, 'splash', tx, by - amount() * u, { n: 16, colors: ['#ffd84d', '#ffb52e', '#fff3b0'] }); }; };
        source(X, 'whole', svg('-10.500 -10.500 21 21', wheel(0, 0, 10, 1, 1)), 19, 19, 17, 57, null, 'One whole cheese', add('w', r.u));
        source(X, 'part', svg('-10.500 -10.500 21 21', ghost(0, 0, 9.6) + wheel(0, 0, 10, r.b, r.a)), 19, 19, 17, 83, null, 'A part of a cheese', add('h', r.piece));
        st.zone({ id: 'potzone', x: 33, y: 28, w: 36, h: 68, look: 'ghost', layout: 'free', showLabel: false, label: 'The pot', z: 4, accepts: ['whole', 'part'], onDrop: function (sp) { sp.home(); if (!X.won() && X.started()) (sp.id === 'whole' ? add('w', r.u) : add('h', r.piece))(); X.draw(); } });
        X.key('back', '↩', 17, 16, false, 'Take the last cheese out', function () { if (!hist.length) { sound('no'); return; } d[hist.pop()] -= 1; last = ''; d.moved = d.w + d.h > 0; dip = false; sound('tick'); }, 5, 109);
        var top = function () { return Math.round(cap * r.x / r.y); }, set = function (v) { d.m = v; d.moved = true; dip = false; last = ''; sound('tick'); }, by1 = function (k) { return function () { var v = d.m + k; if (v < 0 || v > top()) { sound('no'); return; } set(v); }; };
        X.key('down', '▼ ladder', 49, 26, false, 'Push the ladder down one mark', by1(-1), 4, 109); X.key('up', '▲ ladder', 79, 26, false, 'Pull the ladder up one mark', by1(1), 4, 109);
        // the handle is the top of the ladder: r.y steps, and r.x of them are the share
        K.touch(st, { x: 63, y: 29, w: 15, h: 68, z: 11, dir: 'v', on: live, at: function () { return [70, by - d.m * r.y / r.x * u]; }, value: function () { return d.m; }, want: function (x, y) { return Math.max(0, Math.min(top(), Math.round((by - y) / u * r.x / r.y))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', i, v = amount(), done = X.won(), calm = fx.calm, step = d.m / r.x, g = P.grad(['#ffe27a', '#ffc12e', '#f09a1c'], 'flat'), lit = P.grad(['#ff9a5c', '#e8503f'], 'flat'), fit = v && Math.abs(step * r.y - v) < 1e-6;
            // the recipe card
            s += pad(75, 27, 23.5, 27) + K.txt(86.700, 32.800, r.words[0], 3.900, '#a8621a') + big(86.700, 38.800, r.w, r.a, r.b, 8.500) + D.line(78, 45.600, 95.500, 45.600, '#e8c98a', 0.5) + K.txt(82, 51.500, r.words[1], 3.700, '#a8621a') + D.frac(91.500, 49, r.x, r.y, 3.700, INK);
            if (!done) s += K.txt(17, 71.200, '1 cheese', 4, '#fff3c4') + D.text(17, 97.600, r.a + '/' + r.b + ' cheese', 4, INK, 'middle', '#ffe9a6');
            // the pot: a tall glass, one mark for every whole cheese and small ones between
            s += D.oval(tx, by + 3, 18, 2.200, 'rgba(90,40,10,.450)') + D.path('M' + (tx - 9) + ' ' + (by + 2) + 'l-3 4M' + (tx + 9) + ' ' + (by + 2) + 'l3 4', 'none', 'stroke="#4a3459" stroke-width="2"') + D.rect(tx - tw / 2 - 1, by - th - 3, tw + 2, th + 5, 'rgba(225,240,255,.260)', 3, 'stroke="#ffffff" stroke-width="1"') + g.def + lit.def;
            if (v) s += D.rect(tx - tw / 2, by - v * u, tw, v * u, g.url, 1) + D.oval(tx, by - v * u, tw / 2, 1.300, '#fff0a8');
            for (i = 0; i < d.w; i++) s += D.line(tx - tw / 2, by - (i + 1) * r.u * u, tx + tw / 2, by - (i + 1) * r.u * u, '#d9861c', 0.500, 'stroke-dasharray="1.600 1.200"'); for (i = 1; i < d.h; i++) s += D.line(tx - tw / 2, by - (d.w * r.u + i * r.piece) * u, tx + tw / 2, by - (d.w * r.u + i * r.piece) * u, '#d9861c', 0.500, 'stroke-dasharray="1.600 1.200"');
            for (i = 0; i <= cap; i++) s += D.line(tx - tw / 2, by - i * u, tx - tw / 2 + (i % r.u ? 2.200 : 5), by - i * u, i % r.u ? 'rgba(74,52,89,.650)' : INK, i % r.u ? 0.300 : 0.700); for (i = 0; i <= r.H; i++) s += D.text(tx - tw / 2 - 3.600, by - i * r.u * u + 1.700, String(i), 5, '#ffffff', 'middle', INK);
            // the ladder in the pot: equal steps, the ones Crumb eats are red
            if (d.m) { for (i = 0; i < r.y; i++) { var y1 = by - (i + 1) * step * u, on = i < r.x; s += D.rect(tx - 1, y1 + 0.300, 11.500, step * u - 0.600, on ? lit.url : 'rgba(255,255,255,.500)', 0.900, 'stroke="' + (fit ? '#3bceac' : '#ffffff') + '" stroke-width=".700"'); if (step * u > 5) s += K.txt(tx + 4.700, y1 + step * u / 2 + 1.500, String(i + 1), 4.200, on ? '#ffffff' : INK); } }
            if (d.m && (X.teach >= 1 || X.help || dip || done)) s += D.line(tx - tw / 2, by - d.m * u, tx + 10.500, by - d.m * u, '#e8503f', 0.900);
            // Crumb with a cracker, and what comes out of the pot
            s += mouse(87, 98, 1.05, done ? 'yay' : dip ? 'sad' : 'happy', { suit: SUITS[X.memo.kind], badge: X.pick(), arms: done ? 'up' : '' }); if (dip || done) s += pad(75.500, 57, 22.500, 14, '#ffe9a6') + (d.m % r.u ? (function () { var k = gcd(d.m, r.u); return big(86.700, 64, Math.floor(d.m / r.u), d.m % r.u / k, r.u / k, 8.500); })() : big(86.700, 64, d.m / r.u, 0, 1, 8.500));
            if (dip && !done && v !== r.amount) s += D.line(tx - tw / 2 - 1, by - r.amount * u, tx + tw / 2 + 1, by - r.amount * u, '#ff5a5a', 1, 'stroke-dasharray="2 1.500"') + D.text(tx, by - r.amount * u - 1.800, r.words[0], 4, '#ffffff', 'middle', '#c9333f');
            if (last && !calm) s += wheel(tx, by - v * u - 3, 5, last === 'w' ? 1 : r.b, last === 'w' ? 1 : r.a, { more: 'class="k-fall"' });
            V.set(s + fans(X, 126));
          },
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [21, 63] : null; if (d.w > r.w || d.h > 1) return [20, 114]; return d.w < r.w ? [21, 63] : d.h < 1 ? [21, 89] : d.m < r.ans ? [82, 115] : d.m > r.ans ? [52, 115] : null; },
          miss: function () { var v = amount(); dip = true; last = ''; fx.boom(st, 'smoke', tx, by - v * u, { n: 10 }); X.say(v < r.amount ? 'Clonk. The cracker hit the bottom of the pot!' : v > r.amount ? 'Blub! Way too much cheese in there.' : 'The cheese is right. But the steps do not fit yet.'); if (v < r.amount) X.later(300, function () { sound('chop'); }); soon(X, 5600, function () { dip = false; }); },
          win: function () { ['whole', 'part', 'back', 'up', 'down'].forEach(function (id) { st.sprites[id].hide(); }); fx.boom(st, 'splash', tx, by - d.m * u, { n: 40, size: 1.3, colors: ['#ffd84d', '#ffb52e', '#fff3b0'] }); X.say(['Dip, drip, yum!', 'Crumb licks the ladder too.', 'The best fondue on the moon.', 'Not one drop over.', 'Even the Earth smells it!'][X.index % 5]); if (X.index === X.total - 1) X.sk.after(700, function () { fx.finale(X, ['#ffd84d', '#ff6b6b', '#8fe0ff']); }); }
        };
      }
    }
  };

  S.shell.add('mousemoon', function (spec) {
    var first = (spec.rounds || [])[0] || {}, jobOf = function (o) { return o.feed ? 'feed' : o.crank ? 'crank' : o.hop ? 'hop' : 'pot'; }; sky = SKIES[spec.sky] ? spec.sky : 'deep'; ground = JOBS[jobOf(first)].ground;
    var J = function (G) { return JOBS[G.r.job]; }, via = function (k) { return function (G) { var v = J(G)[k]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('mousemoon', spec, {
      picks: ['🚀', '⭐', '🍓', '🪐', '🌶', '🎈'], pickKey: 'badges', pickLabel: 'A badge for the space suit', lines: ['Pick a badge for the space suit!', 'Take 3 bites of the moon!'], intro: 'Pick a badge. Then take 3 bites!', host: '🐭', hostLabel: 'Captain Crumb', emoji: '🧀', done: 'Mission yum!', last: 'Last one. You can do it!', askSize: 4.2, cheerAt: [50, 32],
      read: function (o, name) { var job = jobOf(o), r = JOBS[job].read(o, function (m) { fail('mousemoon', name + ' ' + m); }); r.job = job; return r; },
      data: function (G) { return J(G).data(G.r, G.demo); }, say: via('say'), ask: via('ask'), action: via('action'), win: via('win'), why: via('why'), how: via('how'), lesson: via('lesson'),
      tell: function (G, d) { return J(G).tell(G.r, d); }, steps: function (G, slip) { return J(G).steps(G.r, slip, G.demo); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready ? JOBS[r.job].ready(r, d) : d.moved; },
      scene: function (X) { if (X.r.laid === 'right' && !X.demo) { var D0 = X.d, see = function (e) { if (!X.stage.el.isConnected) { document.removeEventListener('click', see, true); return; } if (e.target.closest && e.target.closest('.sk-check')) D0.went = true; }; document.addEventListener('click', see, true); } if ((X.r.laid) && !X.demo) X.sk.after(80, function () { if (X.started() && !X.won()) X.stage.changed(); });
        var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), n = 0, bite = function () { return svg('0 0 60 60', wheel(30, 30, 27, 3, 3, { from: n }) + (n ? '' : '') + mouse(30, 59, 1.7, ['happy', 'chew', 'chew', 'yay'][n], { suit: SUITS[X.memo.kind], badge: X.pick(), arms: n === 3 ? 'up' : '' })); };
        var toy = function () { return '<div style="pointer-events:none;width:100%;height:100%">' + bite() + '</div>'; }; X.play({ html: toy(), w: 58, h: 58, x: 50, y: 62, label: 'A cheese', hand: [66, 50], onTap: function (k, sp) { n = k; sp.set({ html: toy(), w: 58, h: 58 }); fx.boom(st, 'dust', 50, 52, { n: 16, colors: ['#ffd84d', '#fff3b0', '#f0a22e'] }); } });
        var H = JOBS[X.r.job].scene(X, V), draw = H.draw; H.draw = function () { if (X.started()) draw(); else V.set(X.step() === 0 ? P.at(21, 34, 0.970, wheel(30, 30, 27, 3, 3, { from: 0 }) + mouse(30, 59, 1.7, 'happy', { suit: SUITS[X.memo.kind], badge: X.pick() })) : ''); }; H.begin = function () { X.draw(); }; return H;
      }
    });
  });
})();
