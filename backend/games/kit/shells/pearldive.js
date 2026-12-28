/* Sidekick game shell: pearldive. Pearl Divers. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A cat who hates getting wet dives in a submarine and drops pearls to hungry clams. The number on a shell is how many it wants.
     fill: [6, 0, 3], trap: [6, 1, 3]                      tap a clam to drop pearls in. 0 wants none at all.
     tag: [4, 0, 7], also: [1, 9], trap: [4, 1, 7]         the clams are full already (or empty): drag the right number on each.
     more: [5, 8], size: ['big', 'small'], trap: 'L'       pearls of any size: line them up, one by one, then crown the clam with more.
     fewer: [8, 5], size: [...], trap: 'R'                 the same, crown the one with fewer. Equal amounts: the crown goes on "same" ('M').
     dive: [4, 7], big: 4, want: 'greater', trap: 4        dive down the counting rope to the greater (or less) number. big: written huge.
     show: [8, 5], want: 'greater', trap: [5, 5]           drop pearls in two glass towers until they match the numbers, then crown one.
   Round keys: one of the above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), sea (reef, coral, deep, lagoon), pearls (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var sea = 'reef', INK = '#2c2348';
  // water top to bottom, far rocks, near rocks, sand top and bottom, weed, corals
  var LOOKS = {
    reef: [['#8ff0ee', '#3fc3dc', '#1f86bd'], '#46b3cf', '#2d8fb8', ['#ffe9b5', '#e9b872'], '#2fa679', ['#ff7f8e', '#ffb14e', '#ff9ed2']],
    coral: [['#ffd1e6', '#c79bea', '#6a62c4'], '#a98ada', '#8068c4', ['#ffe3c9', '#efae9b'], '#5a9fb8', ['#ff6f91', '#ffcf5c', '#7fe3d0']],
    deep: [['#3f6fd0', '#213f98', '#141c52'], '#2c4aa0', '#20327c', ['#7f86c4', '#454c8e'], '#35a08f', ['#ff8ac0', '#7df0d8', '#ffd76b']],
    lagoon: [['#e2f9b4', '#7fdcae', '#2ba39a'], '#62c3a0', '#3fa58c', ['#fff0b8', '#e6c073'], '#3f9a4d', ['#ff8f6b', '#ffd54f', '#b78cf0']]
  };
  var coral = function (x, y, s, c) { var a = P.grad([P.light(c, 0.35), c]); return P.at(x, y, s, a.def + '<path d="M0 0v-7M0 -4q-4 0 -4.500 -5M0 -5.500q3.500 -.5 4 -5.500M-3.600 -6.800q-2.600 -.2 -3 -3M0 -7q-1.500 -2 -.5 -4.500M3.600 -8q2.400 0 3 -2.500" stroke="' + a.url + '" stroke-width="2" fill="none" stroke-linecap="round"/>'); };
  var weed = function (x, y, h, c, lean) { var i, o = ''; for (i = 0; i < 3; i++) o += '<path d="M' + (x + i * 1.800) + ' ' + y + 'q' + (2 + lean) + ' -' + h * 0.25 + ' 0 -' + h * 0.5 + 't' + lean + ' -' + (h * (0.5 - i * 0.08)) + '" stroke="' + (i % 2 ? P.light(c, 0.2) : c) + '" stroke-width="1.700" fill="none" stroke-linecap="round"/>'; return o; };
  K.look('pearldive', { world: 'none|none|0||bubble|-2', host: '🐱', fx: 'splash', face: function (m) {
    var eye = m === 'yay' ? '<path d="M30 52q6 -9 12 0M58 52q6 -9 12 0" stroke="' + INK + '" stroke-width="3.400" fill="none" stroke-linecap="round"/>' : D.circ(36, 50, m === 'oh' ? 8 : 6.600, '#fff') + D.circ(64, 50, m === 'oh' ? 8 : 6.600, '#fff') + D.circ(37, 50.500, 4, INK) + D.circ(65, 50.500, 4, INK) + D.circ(38.500, 48.800, 1.400, '#fff') + D.circ(66.500, 48.800, 1.400, '#fff');
    return D.circ(50, 52, 47, '#e98f1a') + D.circ(50, 52, 47, 'none', 'stroke="#ffd76b" stroke-width="4"') + D.circ(50, 52, 38, '#bfeaf7') + '<path d="M24 40L20 14 42 28zM76 40L80 14 58 28z" fill="#7d829c"/><path d="M26 34L24 20 36 28zM74 34L76 20 64 28z" fill="#ffb3c7"/>' + D.oval(50, 56, 31, 27, '#8f94ad') + D.oval(50, 66, 15, 11, '#e4e6ef') + eye + '<path d="M46 60h8l-4 4.600z" fill="#ff7d9a"/>' + (m === 'oh' ? D.oval(50, 71, 4, 5, '#7a2f45') : '<path d="M42 67q4 5 8 0 4 5 8 0" stroke="' + INK + '" stroke-width="2.400" fill="none" stroke-linecap="round"/>') + '<path d="M28 62l-14 -2M28 67l-14 3M72 62l14 -2M72 67l14 3" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { var a = i * Math.PI / 3 + 0.500; return D.circ(50 + Math.cos(a) * 42.500, 52 + Math.sin(a) * 42.500, 2.200, '#ffe9b0'); }).join('');
  }, art: function (p) {
    var L = LOOKS[sea] || LOOKS.reef, T = p.T, w = P.grad(L[0]), sand = P.grad(L[3]), y = T > 130 ? T - 30 : T - 16, s = w.def + sand.def + '<rect width="100" height="' + T + '" fill="' + w.url + '"/>', i;
    for (i = 0; i < 5; i++) s += '<path d="M' + (4 + i * 22) + ' 0L' + (14 + i * 22) + ' 0L' + (i * 24 - 2) + ' ' + T + 'L' + (i * 24 - 22) + ' ' + T + 'Z" fill="#fff" opacity=".08"/>';
    s += D.path('M0 ' + (y - 22) + 'Q8 ' + (y - 40) + ' 17 ' + (y - 24) + 'T36 ' + (y - 12) + 'T58 ' + (y - 14) + 'T80 ' + (y - 26) + 'T100 ' + (y - 30) + 'V' + T + 'H0Z', L[1], 'opacity=".55"') + D.path('M0 ' + (y - 14) + 'Q10 ' + (y - 24) + ' 20 ' + (y - 9) + 'T48 ' + (y - 4) + 'T78 ' + (y - 10) + 'T100 ' + (y - 18) + 'V' + T + 'H0Z', L[2], 'opacity=".6"');
    for (i = 0; i < 20; i++) s += D.circ(p.rnd() * 100, p.rnd() * y, 0.4 + p.rnd() * 1.100, 'none', 'stroke="#fff" stroke-width=".25" opacity=".55"');
    s += weed(2, y + 3, 30, L[4], 1) + weed(92, y + 3, 34, L[4], -1) + D.path('M0 ' + (y + 1) + 'Q22 ' + (y - 3) + ' 48 ' + (y + 1) + 'T100 ' + y + 'V' + T + 'H0Z', sand.url);
    for (i = 0; i < 24; i++) s += D.oval(p.rnd() * 100, y + 4 + p.rnd() * (T - y - 5), 0.5 + p.rnd(), 0.35, i % 2 ? '#ffffff' : P.dark(L[3][1], 0.2), 'opacity=".4"');
    return s + coral(5, y + 5, 1, L[5][0]) + coral(96, y + 6, 1.100, L[5][1]) + (T > 130 ? p.pic('🐚', 89, T - 4, 5) + p.pic('⭐', 11, T - 4.500, 4.500) + coral(98, T, 0.8, L[5][2]) : '');
  } });

  /* ------------------------------------------------------------ pearls, clams, the cat in the submarine */
  var TINT = [['#ffffff', '#f3ecff', '#c9b8e6'], ['#fff3f8', '#ffb7d6', '#e06fa5'], ['#eefaff', '#9ad7ff', '#4c93dc'], ['#f2fff0', '#a5ecb0', '#4db26b'], ['#fffbe0', '#ffe07a', '#e0a52a'], ['#f7f0ff', '#cdb0ff', '#8c63d6']];
  var SHELL = ['#ff8fae', '#ffb04f', '#8fa2ff', '#5fcfb8'];
  var pearl = function (x, y, r, k, more) { var g = P.grad(TINT[k || 0], 'ball'); return '<g ' + (more || '') + '>' + g.def + D.circ(x, y, r, g.url, 'stroke="' + P.dark(TINT[k || 0][2], 0.12) + '" stroke-width="' + (r * 0.07).toFixed(2) + '"') + D.oval(x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.16, '#fff', 'opacity=".95"') + '</g>'; };
  // the ten places in a clam's mouth. They look a lot like teeth, and the clam knows it
  var seat = function (i) { return [-10 + (i % 5) * 5, i < 5 ? -15 : -11.200]; };
  // clam(x, y, s, o): sits on (x, y), 32 wide, 31 tall when open. o: c, n (number on the shell), k (pearls), kind, mood, shut, fresh, blank
  var clam = function (x, y, s, o) {
    var c = o.c || SHELL[0], a = P.grad([P.light(c, 0.35), c, P.dark(c, 0.14)]), b = P.grad([P.light(c, 0.2), c, P.dark(c, 0.2)]), m = o.mood || 'happy', i, t = a.def + b.def + D.oval(0, 0.2, 14, 1.800, 'rgba(20,10,60,.25)'), rib = P.dark(c, 0.16), up = o.shut ? 9.500 : 0;
    var top = '<path d="M-15.500 -11Q-18 -15 -14.600 -18 -15.600 -23 -10.600 -25 -8.600 -29.600 -3.800 -28.600 0 -31.400 3.800 -28.600 8.600 -29.600 10.600 -25 15.600 -23 14.600 -18 18 -15 15.500 -11Q0 -17 -15.500 -11z" fill="' + a.url + '"/><path d="M-9 -13.500L-11.500 -22M-3.200 -14.500L-4.300 -26M3.200 -14.500L4.300 -26M9 -13.500L11.500 -22" stroke="' + rib + '" stroke-width=".7" stroke-linecap="round" opacity=".6"/>';
    var eyes = m === 'sleep' || o.shut ? '<path d="M-6.500 -22q1.600 -1.900 3.200 0M3.300 -22q1.600 -1.900 3.200 0" stroke="' + INK + '" stroke-width=".9" fill="none" stroke-linecap="round"/>' : D.circ(-4.900, -22.600, 2.900, '#fff') + D.circ(4.900, -22.600, 2.900, '#fff') + D.circ(-4.500, m === 'wow' ? -23 : -22.200, 1.600, INK) + D.circ(5.300, m === 'wow' ? -23 : -22.200, 1.600, INK) + D.circ(-4, -23, 0.55, '#fff') + D.circ(5.800, -23, 0.55, '#fff') + (m === 'sad' ? '<path d="M-7.800 -24.600l3.800 -1.600M7.800 -24.600l-3.800 -1.600" stroke="' + INK + '" stroke-width=".7" stroke-linecap="round"/>' : '');
    t += '<g transform="translate(0 ' + up + ')">' + top + eyes + D.oval(-9.500, -19, 1.500, 0.9, '#ff5d7d', 'opacity=".5"') + D.oval(9.500, -19, 1.500, 0.9, '#ff5d7d', 'opacity=".5"') + '</g>';
    if (!o.shut) { t += '<path d="M-14.600 -11.500Q0 -20.500 14.600 -11.500 12 -6 0 -6T-14.600 -11.500z" fill="#8c2f5e"/>' + D.oval(0, -8.600, 7.500, 2.200, '#e8638f') ; for (i = 0; i < Math.min(10, o.k || 0); i++) t += pearl(seat(i)[0], seat(i)[1], 2.600, o.kind, i === o.fresh ? 'class="k-pop" style="animation-delay:.3s"' : ''); }
    t += '<path d="M-15.500 -10.500q1.900 1.900 3.900 0t3.900 0 3.900 0 3.800 0 3.900 0 3.900 0 3.700 0Q15 0 0 0T-15.500 -10.500z" fill="' + b.url + '"/>';
    if (o.n != null) t += D.oval(0, -4.700, 6.400, 4.500, '#fffaf0', 'stroke="' + rib + '" stroke-width=".6"') + K.txt(0, -4.700 + 2.700, o.n, 7.600, INK); else if (o.blank) t += D.oval(0, -4.700, 6.400, 4.500, 'rgba(255,255,255,.45)', 'stroke="#fff" stroke-width=".7" stroke-dasharray="1.400 1"') + K.txt(0, -2.200, '?', 6.600, '#ffffff');
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + t + '</g>');
  };
  var sub = function (o) { var a = P.grad(['#ffd76b', '#ffb21f', '#e07a12']), g = P.grad(['#e2f8ff', '#a8dff2']); o = o || {}; return a.def + g.def + '<g class="k-spin" style="animation-duration:.8s">' + D.oval(-15.500, 0, 1, 4, '#8a5bd0') + '</g>' + D.rect(-15.500, -1, 4, 2, '#7a4a2a', 0.8) + '<path d="M2 -9v-6h4" stroke="#e07a12" stroke-width="1.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + D.rect(5.500, -16.200, 2.600, 2.600, '#7ad4f0', 0.8) + D.rect(-5, -10.500, 11, 5, '#e98f1a', 2) + D.oval(0, 0, 13, 8, a.url) + D.path('M-12.700 1.800Q0 5.800 12.700 1.800', 'none', 'stroke="#fff3c9" stroke-width="1.200"') + D.circ(1, -0.8, 5.600, '#c9701a') + D.circ(1, -0.8, 4.700, g.url) + '<path d="M-2.200 -2.200L-2.600 -5l2.300 1.300zM4.200 -2.200L4.600 -5l-2.300 1.300z" fill="#6b6f86"/>' + D.oval(1, -0.3, 3.700, 3.200, '#8f94ad') + (o.wow ? D.circ(-0.4, -0.9, 0.9, '#fff') + D.circ(2.400, -0.9, 0.9, '#fff') : '') + D.circ(-0.4, -0.8, 0.5, INK) + D.circ(2.400, -0.8, 0.5, INK) + '<path d="M.6 .4h.8l-.4 .5zM-.2 1.300q.6 .5 1.200 0 .6 .5 1.200 0" stroke="' + INK + '" stroke-width=".3" fill="' + INK + '"/><path d="M-1.800 .2l-1.700 -.2M3.800 .2l1.700 -.2M-1.800 .8l-1.600 .3M3.800 .8l1.600 .3" stroke="#fff" stroke-width=".25"/>' + D.circ(8.800, -1.600, 1.500, '#a8dff2', 'stroke="#c9701a" stroke-width=".7"') + D.circ(-7.600, -1.200, 1.500, '#a8dff2', 'stroke="#c9701a" stroke-width=".7"') + D.rect(-3, 6.700, 6, 2.200, '#c9701a', 0.8); };
  var crown = '<svg viewBox="-8 -9 16 13" style="width:100%;height:100%;overflow:visible"><path d="M-6.500 3L-7.500 -4.500l4 3L0 -7.500l3.500 6 4 -3L6.500 3z" fill="#ffc93c" stroke="#d98a12" stroke-width=".6" stroke-linejoin="round"/><path d="M-6.500 3h13v-1.800h-13z" fill="#f0a21a"/><circle cx="-7.500" cy="-4.800" r="1" fill="#ff5d7d"/><circle cx="0" cy="-7.800" r="1.200" fill="#4cc9f0"/><circle cx="7.500" cy="-4.800" r="1" fill="#ff5d7d"/><circle cx="0" cy="-.6" r="1.100" fill="#ff5d7d"/></svg>';
  // a puffer fish that carries a number. big: it puffs itself up and the number is written huge
  var puffer = function (x, y, s, n, c, size, left, more) { var i, o = '', a = P.grad([P.light(c, 0.5), c, P.dark(c, 0.15)], 'ball'); for (i = 0; i < 14; i++) o += '<path d="M-1 -9.300L0 -11.600 1 -9.300z" fill="' + P.dark(c, 0.1) + '" transform="rotate(' + i * 360 / 14 + ')"/>'; return P.at(x, y, s, '<g ' + (more || 'class="k-bob"') + '>' + a.def + o + '<g transform="scale(' + (left ? -1 : 1) + ' 1)"><path d="M-9 0l-5 -3.600q1.400 3.600 0 7.200z" fill="' + P.dark(c, 0.12) + '"/>' + D.circ(0, 0, 9.600, a.url) + D.circ(6, -5.600, 2.200, '#fff') + D.circ(6.500, -5.500, 1.200, INK) + D.oval(9.200, -1, 1.300, 1, P.dark(c, 0.35)) + '</g>' + D.circ(0, 1.400, 6.800, '#fffaf0') + K.txt(0, 1.400 + size * 0.36 / s, n, size / s, INK) + '</g>'); };

  // the word of the question as a picture: a low and a high pile of pearls, the crown over the one that is meant
  var wordKey = function (x, y, t, more, k) {
    var i, s = D.rect(x - 10.4, y - 12, 20.8, 22.6, 'rgba(44,35,72,.25)', 3) + D.rect(x - 10.4, y - 12.6, 20.8, 22.6, '#fffaf0', 3, 'stroke="#d98a12" stroke-width=".7"');
    [[-4.9, 1, !more], [4.9, 3, more]].forEach(function (q) { s += '<g opacity="' + (q[2] ? 1 : 0.5) + '">'; for (i = 0; i < q[1]; i++) s += pearl(x + q[0], y + 1.2 - i * 3.3, 1.75, k); s += '</g>' + (q[2] ? D.pic('👑', x + q[0], y + 1.2 - q[1] * 3.3 - 0.5, 6) : ''); });
    return s + K.txt(x, y + 7.8, t, 4.7, INK);
  };
  var tell = function (t) { var m = document.querySelector('.lk-mute'); if (m && m.innerHTML.indexOf('5 5M21') >= 0) return; K.speak(t); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var HEAP = [[-9, -4], [9, -5], [0, -10], [-3, 3], [11, 5], [-12, 6], [4, 9], [-6, 12], [14, -2], [-15, -1]];

  S.shell.add('pearldive', function (spec) {
    sea = LOOKS[spec.sea] ? spec.sea : 'reef';
    return K.build('pearldive', spec, {
      picks: ['🤍', '🩷', '💙', '💚', '💛', '💜'], pickKey: 'pearls', pickLabel: 'Pearls of this color', lines: ['Pick a pearl color!', 'Tap the sub 3 times. Beep beep!'], intro: 'Pick a pearl color. Then honk the sub!',
      host: '🐱', hostLabel: 'The cat in the submarine', emoji: '🐚', done: 'Best divers in the sea!', last: 'Last dive! You can do it.', askSize: 4.8, cheerAt: [50, 34],
      read: function (o, name) {
        var kinds = ['fill', 'tag', 'more', 'fewer', 'dive', 'show'].filter(function (q) { return o[q] != null; }), kind = kinds[0], a = o[kind], ok = function (l, lo) { return Array.isArray(l) && l.every(function (v) { return int(v, lo, 10); }); };
        if (kinds.length !== 1 || !ok(a, kind === 'fill' || kind === 'tag' ? 0 : 1)) fail('pearldive', name + ' needs one of `fill`, `tag`, `more`, `fewer`, `dive`, `show` with whole numbers up to 10');
        var r = { kind: kind, a: a, trap: o.trap, want: o.want === 'less' || kind === 'fewer' ? 'less' : 'more', size: o.size || ['big', 'big'], big: o.big };
        if (kind === 'fill' || kind === 'tag') { if (a.length < 2 || a.length > 3 || !ok(o.trap, 0) || o.trap.length !== a.length || o.trap.join() === a.join()) fail('pearldive', name + ' needs 2 or 3 clams and a `trap` list that is not the answer'); if (kind === 'tag') { r.tags = K.mix(a.concat(o.also || []), 'tag' + a.join()); if (!o.trap.every(function (v, i) { return r.tags.indexOf(v) >= 0 && o.trap.indexOf(v) === i; })) fail('pearldive', name + ': every number in `trap` must be a tag, once'); } return r; }
        if (a.length !== 2) fail('pearldive', name + ' compares two numbers'); var d = a[0] - a[1]; r.ans = d === 0 ? 'M' : (d > 0) === (r.want === 'more') ? 'L' : 'R';
        if (kind === 'more' || kind === 'fewer') { if ('LRM'.indexOf(o.trap) < 0 || o.trap === r.ans) fail('pearldive', name + ' needs a `trap`: L, R or M, not the answer'); return r; }
        if (r.ans === 'M') fail('pearldive', name + ' needs two different numbers'); r.v = r.ans === 'L' ? a[0] : a[1];
        if (kind === 'dive' && (!int(o.trap, 0, 10) || o.trap === r.v)) fail('pearldive', name + ' needs a `trap` depth that is not the answer'); if (kind === 'show' && (!ok(o.trap, 0) || o.trap.join() === a.join())) fail('pearldive', name + ' needs a `trap`: the two amounts a guess would show');
        return r;
      },
      data: function (G) { return { c: G.r.a.map(function () { return 0; }), t: G.r.a.map(function () { return -1; }), crown: '', n: 0 }; },
      say: function (G) { return { fill: 'Tap a clam to feed it pearls!', tag: 'Drag a number to every clam!', more: 'Tap the clams to line up the pearls. Then drag the crown!', fewer: 'Tap the clams to line up the pearls. Then drag the crown!', dive: 'Drag the sub down the rope!', show: 'Fill the towers with pearls. Then drag the crown!' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return r.kind === 'fill' ? (G.index > 1 ? 'Snack time!' : 'Lunch time!') + ' Feed each clam its number.' : r.kind === 'tag' ? 'The clams need name tags. How many pearls?' : r.kind === 'more' ? 'Pearl hunt! Who has more? Or is it the same?' : r.kind === 'fewer' ? 'Who has fewer pearls and needs a crown?' : r.kind === 'dive' ? 'Treasure is at the number that is ' + (r.want === 'more' ? 'greater!' : 'less!') : 'Build both towers. Crown the one that is ' + (r.want === 'more' ? 'greater!' : 'less!'); },
      action: function (G) { return { fill: 'Yum!', tag: 'Check them!', more: 'Hooray!', fewer: 'Hooray!', dive: 'Open the chest!', show: 'Hooray!' }[G.r.kind]; },
      win: function (G) { var r = G.r, a = r.a, z = a.indexOf(0) >= 0, hi = Math.max(a[0], a[1]), lo = Math.min(a[0], a[1]); return r.kind === 'fill' || r.kind === 'tag' ? (z ? 'Yes! 0 means no pearls at all.' : 'Yes! Every number fits.') : r.ans === 'M' ? 'Both have ' + hi + '. That is the same!' : r.kind === 'more' ? hi + ' is more than ' + lo + '. Big or small does not matter.' : r.kind === 'fewer' ? lo + ' is fewer than ' + hi + '. Big or small does not matter.' : r.kind === 'dive' ? (r.want === 'more' ? hi + ' comes after ' + lo + ', so ' + hi + ' is greater.' : lo + ' comes before ' + hi + ', so ' + lo + ' is less.') : r.want === 'more' ? hi + ' pearls go higher than ' + lo + '. ' + hi + ' is greater.' : lo + ' pearls stay lower than ' + hi + '. ' + lo + ' is less.'; },
      why: function (G) { var r = G.r, a = r.a, i, hi = Math.max(a[0], a[1]), lo = Math.min(a[0], a[1]); if (r.kind === 'fill' || r.kind === 'tag') { for (i = 0; i < a.length; i++) if (r.trap[i] !== a[i]) return a[i] === 0 ? '0 is a real number. It means none!' : 'Count again. This clam says ' + a[i] + '.'; } return r.kind === 'more' || r.kind === 'fewer' ? (r.ans === 'M' ? 'Line them up. Nobody has one left over.' : 'Big pearls still count as one each. Line them up!') : r.kind === 'dive' ? 'Count down the rope. ' + lo + ' comes first, ' + hi + ' comes later.' : 'Count the pearls you drop. Stop at the number.'; },
      how: function (G) {
        var r = G.r, a = r.a, z = a.indexOf(0), n = a[0] + a[1], sum = a.reduce(function (p, q) { return p + q; }, 0), w = r.want === 'more' ? 'greater' : 'less';
        if (r.kind === 'fill') return ['The number says how many pearls it wants. Tap!', { at: sum, say: '0 wants none. We leave that clam alone.' }];
        if (r.kind === 'tag') return z ? ['Count the pearls. Drag that number on.', { at: z, say: 'This clam is empty. It gets 0!' }] : ['This clam is empty. It gets 0!', { at: 1, say: 'Count these pearls. Drag that number on.' }];
        if (r.kind === 'dive') return ['Every knot is a number. Down we go!', { at: r.v, say: 'Stop! ' + r.v + ' is ' + w + '. Open the chest.' }];
        if (r.kind === 'show') return ['Tap a tower to drop pearls in. Stop at its number.', { at: n, say: 'Now drag the crown to the one that is ' + w + '.' }];
        return ['Tap a clam. Its pearls go on a line.', { at: n, say: r.ans === 'M' ? 'Both lines are the same. The crown goes here!' : 'Drag the crown to the one with ' + r.kind + '.' }];
      },
      lesson: function (G) {
        var r = G.r, a = r.a, z = a.indexOf(0), hi = Math.max(a[0], a[1]), lo = Math.min(a[0], a[1]), some = a[z === 0 ? 1 : 0], n = a[0] + a[1];
        if (r.kind === 'fill') return ['This one says ' + some + '. So ' + some + ' pearls, one by one.', '0 means none. That clam stays empty!'];
        if (r.kind === 'tag') return [(z === 0 ? 'No pearls at all? That number is 0.' : 'Count the pearls: ' + some + '. So it gets ' + some + '.'), { at: z === 0 ? 1 : z, say: z === 0 ? 'Here are ' + some + ' pearls. So it gets ' + some + '.' : 'No pearls at all? That number is 0!' }];
        if (r.kind === 'dive') return ['Every knot is one more. Count with me!', { at: lo, say: r.want === 'more' ? 'Here is ' + lo + '. But ' + hi + ' comes later, so it is greater.' : 'Here is ' + lo + '. It comes before ' + hi + ', so it is less.' }];
        if (r.kind === 'show') return ['The number ' + a[0] + ' means ' + a[0] + ' pearls.', { at: a[0], say: 'And ' + a[1] + ' means ' + a[1] + ' pearls.' }, { at: n, say: r.want === 'more' ? hi + ' goes up higher. So ' + hi + ' is greater!' : lo + ' stays lower. So ' + lo + ' is less!' }];
        return ['Big or small, each pearl counts as one.', { at: a[0], say: 'Now the other line. Every pearl gets a partner.' }, { at: n, say: r.ans === 'M' ? 'Nobody is left over. Both have ' + hi + '. The same!' : r.want === 'more' ? 'This line sticks out. ' + hi + ' is more than ' + lo + '!' : 'This line stops first. ' + lo + ' is fewer than ' + hi + '!' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], a = slip ? r.trap : r.a, side = ['L', 'R'];
        if (r.kind === 'fill') a.forEach(function (v, i) { if (v) out.push({ tap: 'clam' + i, times: v }); });
        if (r.kind === 'tag') a.forEach(function (v, i) { out.push({ drag: 'tag' + v, to: 'spot' + i }); });
        if (r.kind === 'dive') out.push({ tap: 'down', times: slip ? r.trap : r.v });
        if (r.kind === 'show') a.forEach(function (v, i) { if (v) out.push({ tap: 'tube' + side[i], times: v }); });
        if (r.kind === 'more' || r.kind === 'fewer') r.a.forEach(function (v, i) { out.push({ tap: 'pile' + side[i], times: v }); });
        if (r.kind === 'show' || r.kind === 'more' || r.kind === 'fewer') out.push({ drag: 'crown', to: 'seat' + (slip && r.kind !== 'show' ? r.trap : r.ans) }); return out;
      },
      check: function (r, d) { return r.kind === 'fill' ? d.c.join() === r.a.join() : r.kind === 'tag' ? d.t.join() === r.a.join() : r.kind === 'dive' ? d.n === r.v : r.kind === 'show' ? d.c.join() === r.a.join() && d.crown === r.ans : d.crown === r.ans; },
      trap: function (r, d) { return r.kind === 'fill' ? d.c.join() === r.trap.join() : r.kind === 'tag' ? d.t.join() === r.trap.join() : r.kind === 'dive' ? d.n === r.trap : r.kind === 'show' ? d.c.join() === r.trap.join() : d.crown === r.trap; },
      ready: function (r, d) { return r.kind === 'fill' ? d.moved : r.kind === 'tag' ? d.t.every(function (v) { return v >= 0; }) : r.kind === 'dive' ? d.n > 0 : !!d.crown; },
      scene: function (X) { return PLAY(X); }
    });
  });

  function PLAY(X) {
    var r = X.r, st = X.stage, d = X.d, kind = r.kind, a = r.a, V = K.view(X, 0, 26, 100, 72, 3, true), F = K.view(X, 0, 26, 100, 72, 11, true), tint = function () { return X.memo.kind; }, hist = [], show = '', fresh = [-1, -1, -1], spit = [], honk = 0, cmp = kind === 'more' || kind === 'fewer', M = {}, help = function () { return X.teach >= 1 || X.help; };
    var boat = st.sprite({ html: '<svg viewBox="-17 -18 34 28" style="width:100%;height:100%;overflow:visible">' + sub() + '</svg>', w: 27, h: 22, x: 50, y: 37, z: 7, label: 'The submarine' }); boat.el.style.pointerEvents = 'none'; X.g(boat);
    X.play({ html: '<svg viewBox="-19 -18 38 28" style="width:100%;height:100%;overflow:visible"><g class="k-bob">' + sub() + '</g></svg>', w: 62, h: 46, x: 50, y: 60, label: 'The submarine', hand: [58, 72], onTap: function (k) { honk = k; sound('toot'); fx.boom(st, 'bubble', 26, 58, { n: 8 + k * 6 }); fx.shake(st, k * 0.5); X.say(['Beep!', 'Beep beep!', 'Beeeep! The cat stays dry!'][k - 1]); } });
    var keep = function () { hist.push(JSON.stringify(d.c)); }, bump = function (arr, i, by) { return arr.map(function (v, j) { return j === i ? v + by : v; }); };
    var drop = function (i, at, to) { boat.moveTo(at[0], at[1]); sound('pop'); fx.fly(st, '', [at[0], at[1] + 9], to, { html: '<svg viewBox="-3 -3 6 6">' + pearl(0, 0, 2.600, tint()) + '</svg>', size: 6, ms: 300, high: 0 }); X.sk.after(300, function () { fx.boom(st, 'bubble', to[0], to[1] - 2, { n: 4, size: 0.6 }); }); };
    var oops = function (x, w, y) { X.key('back', w < 24 ? '↩' : '↩ Oops', x, w, false, 'Take the last pearl back', function () { if (!hist.length) { sound('no'); return; } d.c = JSON.parse(hist.pop()); d.moved = hist.length > 0; show = ''; fresh = [-1, -1, -1]; sound('tick'); }, w < 24 ? 6 : 4.600, y || 109); };

    /* clams on the sand, with numbers to feed or pearls to count */
    if (kind === 'fill' || kind === 'tag') M = (function () {
      var m = a.length, cx = function (i) { return m === 2 ? 29 + i * 42 : 17.500 + i * 32.500; }, by = kind === 'fill' ? 95 : 82, z = m === 2 ? 1.150 : 0.98, tags = {}, spots = [];
      if (kind === 'fill') { a.forEach(function (v, i) { K.hot(X, 'clam' + i, cx(i), by - 16, 31, 40, 'Clam number ' + v + '. Drop a pearl in', function () { if (spit[i]) { spit[i] = false; for (var j = 0; j < Math.min(6, d.c[i]); j++) (function (q) { X.sk.after(q * 90, function () { sound('pop'); fx.fly(st, '', [cx(i), by - 14], [cx(i) - 14 + q * 6, 50], { html: '<svg viewBox="-3 -3 6 6">' + pearl(0, 0, 2.600, tint()) + '</svg>', size: 6, ms: 700, high: 16 }); }); })(j); keep(); d.c = bump(d.c, i, -d.c[i]); d.moved = true; show = ''; sound('no'); fx.boom(st, 'bubble', cx(i), by - 14, { n: 16 }); fx.note(st, cx(i), by - 34, 'Ptoo!', '#fff3b0'); return; } if (d.c[i] >= 10) { sound('no'); X.say('Mmf! My mouth is full!'); return; } keep(); d.c = bump(d.c, i, 1); d.moved = true; show = ''; fresh = [-1, -1, -1]; fresh[i] = d.c[i] - 1; var q = seat(d.c[i] - 1); drop(i, [cx(i), 38], [cx(i) + q[0] * z, by + q[1] * z]); if (help()) fx.note(st, cx(i), by - 32, d.c[i], '#fff3b0'); tell(String(d.c[i])); }); }); oops(20, 28); }
      else {
        a.forEach(function (v, i) { spots.push(st.zone({ id: 'spot' + i, x: cx(i) - 15, y: by - 34, w: 30, h: 38, label: 'Clam ' + (i + 1), showLabel: false, look: 'ghost', layout: 'free', capacity: 1, swap: true, accepts: 'tag', onDrop: function (sp) { sp.moveTo(cx(i), by - 3.800 * z); sync(true); } })); spots[i].el.style.opacity = 0; });
        r.tags.forEach(function (v, j) { var x = 50 + (j - (r.tags.length - 1) / 2) * Math.min(20, 92 / r.tags.length); tags[v] = X.g(st.sprite({ id: 'tag' + v, html: '<svg viewBox="-8 -8 16 16" style="width:100%;height:100%;overflow:visible"><path d="M0 -7.600L2.400 -3.200 7.300 -2.400 3.900 1.200 4.600 6.200 0 4 -4.600 6.200 -3.900 1.200 -7.300 -2.400 -2.400 -3.200z" fill="#ff9f5a" stroke="#e0752c" stroke-width="1.600" stroke-linejoin="round"/>' + D.circ(0, 0, 4.600, '#fffaf0') + K.txt(0, 2.600, v, 7.400, INK) + '</svg>', w: 15.500, h: 15.500, x: x, y: 105 + (j % 2) * 4, z: 12, drag: true, kind: 'tag', value: v, label: 'Number ' + v })); });
        st.on('change', function () { if (X.started() && !X.won()) sync(false); });
      }
      var sync = function (loud) { var was = d.t.join(); d.t = spots.map(function (q) { return q.sprites[0] ? q.sprites[0].value : -1; }); r.tags.forEach(function (v) { var w = d.t.indexOf(v) >= 0 ? 12 : 15.500; if (tags[v].small !== w) { tags[v].small = w; tags[v].set({ w: w, h: w }); } }); if (d.t.join() === was) return; d.moved = true; show = ''; if (loud) { d.t.forEach(function (v, i) { if (v >= 0 && String(v) !== was.split(',')[i]) { tell(String(v)); fx.boom(st, 'bubble', cx(i), by - 6, { n: 6 }); } }); sound('pop'); X.say(X.askFor()); } X.draw(); };
      return { draw: function () { var s = '', won = X.won(); a.forEach(function (v, i) { var k = kind === 'fill' ? d.c[i] : v, off = show === 'check' && (kind === 'fill' ? k !== v : d.t[i] !== v); s += clam(cx(i), by, z, { c: SHELL[i], n: kind === 'fill' ? v : null, blank: kind === 'tag' && d.t[i] < 0, k: k, kind: tint(), mood: off ? 'sad' : won ? 'happy' : k ? 'happy' : 'wow', shut: won && kind === 'fill', fresh: fresh[i], more: off ? 'class="k-shake"' : won ? 'class="k-bob" style="animation-duration:.7s;animation-delay:-' + i * 0.2 + 's"' : '' }); }); return s; },
        point: function () { var i; for (i = 0; i < m; i++) { if (kind === 'fill') { if (d.c[i] < a[i]) return [cx(i) + 2, by - 8]; if (d.c[i] > a[i]) return spit[i] ? [cx(i) + 2, by - 8] : [24, 113]; } else if (d.t[i] !== a[i]) return [tags[a[i]].x + 1, tags[a[i]].y + 1]; } return null; },
        miss: function () { var i; for (i = 0; i < m; i++) if (kind === 'fill' ? d.c[i] !== a[i] : d.t[i] !== a[i]) break; show = 'check'; X.say(kind === 'fill' ? (a[i] === 0 ? 'Yuck! 0 wants nothing at all!' : d.c[i] > a[i] ? 'Oof! That is more than ' + a[i] + '!' : 'Still hungry! It wants ' + a[i] + '.') : a[i] === 0 ? 'This clam is empty. Which number means none?' : 'Hmm! Count the pearls in this clam.'); },
        win: function () { var z0 = a.indexOf(0); a.forEach(function (v, i) { X.sk.after(i * 260, function () { sound('chop'); fx.boom(st, 'bubble', cx(i), by - 26, { n: 14 }); }); }); if (z0 >= 0) X.sk.after(800, function () { fx.note(st, cx(z0), by - 34, 'Burp!', '#fff3b0'); }); } };
    })();

    /* two clams whose pearls get lined up one by one */
    if (cmp) M = (function () {
      var px = [27, 73], py = 47, ry = [73, 85], sx = function (i) { return 18.500 + i * 8.500; }, rad = r.size.map(function (q) { return q === 'big' ? 4.100 : 1.900; }), out = 1, seats = [['L', 5, 28, 43, 38], ['R', 52, 28, 43, 38], ['M', 58, 99, 38, 20]], cr;
      [0, 1].forEach(function (i) { K.hot(X, 'pile' + (i ? 'R' : 'L'), px[i], py + 1, 42, 36, 'Clam ' + (i + 1) + '. Line up its next pearl', function () { if (d.c[i] >= a[i]) { sound('no'); X.say('All out! Now drag the crown.'); return; } var q = spill(i, d.c[i]); d.c = bump(d.c, i, 1); fresh = [-1, -1]; fresh[i] = d.c[i] - 1; show = ''; sound('pop'); tell(String(d.c[i])); fx.fly(st, '', q, [sx(d.c[i] - 1), ry[i]], { html: '<svg viewBox="-5 -5 10 10">' + pearl(0, 0, rad[i], i ? 4 : 1) + '</svg>', size: 10, ms: 320, high: 6 }); if (d.c[0] === a[0] && d.c[1] === a[1]) X.sk.after(340, function () { sound('ding'); }); }); });
      // small pearls lie far apart, big ones close together, or the other way round
      var spill = function (i, j) { var wide = r.size[i] === 'big' ? 1 : 1.150, h = HEAP[j]; return [px[i] + h[0] * wide * 1.200, py + h[1] * 0.950 + 7]; };
      seats.forEach(function (q) { var zz = st.zone({ id: 'seat' + q[0], x: q[1], y: q[2], w: q[3], h: q[4], label: q[0] === 'M' ? 'Same' : 'Clam ' + q[0], showLabel: false, look: 'ghost', layout: 'free', capacity: 1, accepts: 'crown', onDrop: function (sp) { place(sp, q[0]); } }); zz.el.style.opacity = 0; });
      var place = function (sp, id) { sp.moveTo(id === 'M' ? 64 : px[id === 'L' ? 0 : 1], id === 'M' ? 107 : 28.500); d.crown = id; d.moved = true; show = ''; sound('ding'); fx.boom(st, 'star', sp.x, sp.y, { n: 12 }); X.say(X.askFor()); X.draw(); };
      cr = X.g(st.sprite({ id: 'crown', html: crown, w: 17, h: 13.800, x: 18, y: 109, z: 13, drag: true, kind: 'crown', label: 'The crown' })); st.on('change', function () { if (!X.won() && !cr.zone && d.crown) { d.crown = ''; X.draw(); } });
      boat.el.style.display = 'none';
      return { draw: function () {
        var s = '', i, j, both = Math.min(d.c[0], d.c[1]);
        [0, 1].forEach(function (k) { var hurt = show === 'check' && (r.want === 'more' ? a[k] > a[1 - k] : a[k] < a[1 - k]); s += clam(px[k], 65, 1.220, { c: k ? SHELL[1] : SHELL[0], k: 0, mood: hurt ? 'sad' : d.crown === (k ? 'R' : 'L') || X.won() ? 'happy' : 'wow', more: X.won() ? 'class="k-bob" style="animation-duration:.7s;animation-delay:-' + k * 0.3 + 's"' : '' }); for (j = a[k] - 1; j >= d.c[k]; j--) { var q = spill(k, j); s += pearl(q[0], q[1], rad[k], k ? 4 : 1); } });
        [0, 1].forEach(function (k) { s += D.rect(3, ry[k] - 5.300, 94, 10.600, 'rgba(255,255,255,.26)', 5.300) + '<g transform="translate(9 ' + (ry[k] + 4) + ') scale(.27)">' + clam(0, 0, 1, { c: k ? SHELL[1] : SHELL[0], mood: 'happy' }) + '</g>' + D.line(sx(0) - 3, ry[k], sx(9) + 2, ry[k], '#ffffff', 0.5, 'opacity=".8"'); for (i = 0; i < 9 + (Math.max(a[0], a[1]) > 9 ? 1 : 0); i++) s += D.circ(sx(i), ry[k], 0.8, '#ffffff'); });
        for (i = 0; i < both; i++) s += D.line(sx(i), ry[0], sx(i), ry[1], '#fff3b0', 0.9);
        [0, 1].forEach(function (k) { for (i = 0; i < d.c[k]; i++) s += (i >= both && d.c[0] === a[0] && d.c[1] === a[1] ? P.glow(sx(i), ry[k], 7, '#fff3a0', 0.95) : '') + pearl(sx(i), ry[k], rad[k], k ? 4 : 1, i === fresh[k] ? 'class="k-pop" style="animation-delay:.3s"' : ''); });
        s += '<g ' + (d.crown === 'M' ? 'class="k-bob"' : '') + '>' + D.rect(59, 101, 36, 16, '#7a86a8', 7) + D.rect(59, 100, 36, 15, '#a3aecb', 7) + K.txt(82, 110, 'Same', 5.600, INK) + '</g>'; s += wordKey(43, 108, r.kind, r.want === 'more', 4); if (d.crown !== 'M') s += D.path('M57.500 111l1.200 -7 3.500 3 3 -5 3 5 3.500 -3 1.200 7z', 'none', 'stroke="#fff" stroke-width=".6" stroke-dasharray="1.200 1" transform="translate(1 -1)"'); return s; },
        point: function () { return d.c[0] < a[0] ? [px[0] + 3, py + 8] : d.c[1] < a[1] ? [px[1] + 3, py + 8] : d.crown !== r.ans ? [cr.x + 2, cr.y + 2] : null; },
        miss: function () { show = 'check'; var left = d.c.slice(), t = 0; [0, 1].forEach(function (k) { for (var j = left[k]; j < a[k]; j++) { t += 1; X.sk.after(t * 130, function () { if (X.won()) return; d.c = bump(d.c, k, 1); sound('pop'); X.draw(); }); } }); X.say(r.ans === 'M' ? 'Look at the lines. Nobody has one left over!' : d.crown === 'M' ? 'Not the same! One line is longer.' : 'Look at the lines. Which one is ' + (r.want === 'more' ? 'longer?' : 'shorter?')); },
        win: function () { d.c = a.slice(); } };
    })();

    /* the counting rope: every knot is the next number, and deeper is greater */
    if (kind === 'dive') M = (function () {
      var y0 = 33, u = 6.300, yy = function (n) { return y0 + n * u; }, FX = [20, 80];
      var to = function (v) { if (v < 0 || v > 10) { sound('no'); return; } d.n = v; d.moved = v > 0; show = ''; sound('tick'); boat.moveTo(50, yy(v)); if (v) tell(String(v)); fx.boom(st, 'bubble', 44, yy(v), { n: 3, size: 0.6 }); };
      boat.set({ html: '<svg viewBox="-17 -18 34 28" style="width:100%;height:100%;overflow:visible">' + sub() + '</svg>', w: 21, h: 17.300 }); boat.moveTo(50, yy(0), { jump: true });
      X.key('up', '▲', 30, 30, false, 'Swim up one', function () { to(d.n - 1); }, 8, 109); X.key('down', '▼', 70, 30, true, 'Dive down one', function () { to(d.n + 1); }, 8, 109);
      K.touch(st, { x: 32, y: 27, w: 36, h: 72, z: 9, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (x, y) { return Math.max(0, Math.min(10, Math.round((y - y0) / u))); }, set: function (v) { to(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      return { draw: function () {
        var s = '', i, lab = X.teach >= 2 || X.help || X.won(), seen = X.teach >= 1; s += D.line(50, 26, 50, yy(10) + 2, '#c98a4b', 1.300) + D.line(50, 26, 50, yy(10) + 2, '#f0c78a', 0.5, 'stroke-dasharray="1.400 1.400"') + D.path('M46 ' + (yy(10) + 1) + 'q4 6 8 0M50 ' + (yy(10) - 1) + 'v5', 'none', 'stroke="#5b6488" stroke-width="1.400"');
        for (i = 1; i <= 10; i++) { s += D.oval(50, yy(i), 2.300, 1.700, '#e0a25c', 'stroke="#9a6238" stroke-width=".5"'); if ((lab || (seen && i <= d.n) || i === d.n) && i !== d.n) s += D.circ(39, yy(i), 2.800, 'rgba(255,255,255,.85)') + K.txt(39, yy(i) + 1.600, i, 4.400, INK); if (X.won() || show === 'check') a.forEach(function (v, k) { if (v === i) s += D.line(k ? 53 : 47, yy(i), k ? 66 : 34, yy(i), '#fff3b0', 0.8, 'stroke-dasharray="1.400 1"'); }); }
        [[27, 29.500, 15, 'less', r.want !== 'more'], [22, 96.500, 23, 'greater', r.want === 'more']].forEach(function (q) { var hot = q[4] && help(); s += (hot ? P.glow(q[0], q[1], q[2] * 0.75, '#fff3a0', 0.95) : '') + P.plank(q[0], q[1], q[2], 6.400, q[3], 4.900) + (hot ? '<g class="k-bob">' + D.pic('💎', q[0] - q[2] / 2 - 3.500, q[1], 6.500) + '</g>' : ''); });
        a.forEach(function (v, k) { var huge = r.big === v, at = X.won() || show === 'check' ? yy(v) : k ? 48 : 50; s += puffer(FX[k], Math.min(86, at), huge ? 1.250 : 0.850, v, k ? '#ffb04f' : '#8fd3ff', huge ? 12.500 : 7.200, k === 1); });
        s += D.line(56, yy(d.n) + 1, 61, yy(d.n) + 1, '#f0c78a', 0.9) + P.chest(67.500, yy(d.n) + 6.500, 0.95, X.won() || show === 'check') + (d.n ? D.rect(63, yy(d.n) - 1, 9, 7.600, '#fffaf0', 2, 'stroke="#d98a12" stroke-width=".7"') + K.txt(67.500, yy(d.n) + 5.100, d.n, 6.600, INK) : '');
        return s; },
        point: function () { return d.n === r.v ? null : X.teach >= 2 && d.n < r.v ? [54, yy(d.n) + 6] : d.n < r.v ? [73, 113] : [33, 113]; },
        miss: function () { show = 'check'; sound('pop'); fx.fly(st, '🧦', [50, yy(d.n)], [50, 58], { size: 15, ms: 900, high: 16, spin: 360 }); var hi = Math.max(a[0], a[1]), lo = Math.min(a[0], a[1]); X.say('Only a smelly sock! ' + (d.n === r.trap && a.indexOf(d.n) >= 0 ? (r.want === 'more' ? hi + ' is deeper than ' + lo + '.' : lo + ' comes before ' + hi + '.') : 'Stop at one of the fish numbers.')); },
        win: function () { fx.boom(st, 'coin', 50, yy(d.n), { n: 30 }); [0, 1, 2, 3].forEach(function (j) { X.sk.after(j * 180, function () { fx.fly(st, ['💎', '👑', '💎', '🪙'][j], [50, yy(d.n)], [20 + j * 20, 40], { size: 11, ms: 800, high: 18, spin: 200 }); }); }); } };
    })();

    /* two glass towers, side by side: the greater number stands taller */
    if (kind === 'show') M = (function () {
      var tx = [27, 73], u = 6, base = 96, cr, keys = ['L', 'R']; var castle = function (x, c) { var g = P.grad(['#c98f55', '#f5d79b', '#e6b873', '#b9803f'], 'flat'), top = base - 10 * u - 4, o = g.def, i; for (i = 0; i < 4; i++) o += D.rect(x - 11.500 + i * 6.200, top - 3.400, 4.400, 5, g.url, 0.7); return o + D.rect(x - 11.500, top, 23, base - top + 8, g.url, 1.200) + D.rect(x - 12.500, top + 0.8, 25, 1.800, '#fff0c4', 0.9, 'opacity=".8"') + D.circ(x - 8, base - 14, 1.200, c) + D.circ(x - 8, base - 32, 1.200, c) + D.circ(x - 8, base - 50, 1.200, c) + P.at(x - 9.300, top - 3.400, 0.45, P.flag(0, 0, 1, c)); };
      [0, 1].forEach(function (i) { K.hot(X, 'tube' + keys[i], tx[i], base - 24, 24, 48, 'Tower ' + a[i] + '. Drop a pearl in', function () { if (d.c[i] >= 10) { sound('no'); X.say('The tower is full!'); return; } keep(); d.c = bump(d.c, i, 1); d.moved = true; show = ''; fresh = [-1, -1]; fresh[i] = d.c[i] - 1; boat.moveTo(tx[i] < 50 ? 44 : 56, 40); sound('pop'); fx.fly(st, '', [50, 46], [tx[i], base - 3 - (d.c[i] - 1) * u], { html: '<svg viewBox="-3 -3 6 6">' + pearl(0, 0, 2.900, tint()) + '</svg>', size: 6.400, ms: 340, high: 14 }); tell(String(d.c[i])); }); 
K.touch(st, { x: tx[i] - 12, y: 48, w: 24, h: 50, z: 11, on: function () { return X.started() && !X.won(); }, scrub: { y: ['back', 'tube' + keys[i]] }, per: 6, tap: 'tube' + keys[i] });
        var zz = st.zone({ id: 'seat' + keys[i], x: tx[i] - 15, y: 27, w: 30, h: 72, label: 'Tower ' + a[i], showLabel: false, look: 'ghost', layout: 'free', capacity: 1, accepts: 'crown', onDrop: function (sp) { d.crown = keys[i]; d.moved = true; show = ''; sound('ding'); X.say(X.askFor()); X.draw(); fx.boom(st, 'star', sp.x, sp.y, { n: 12 }); } }); zz.el.style.opacity = 0; });
      cr = X.g(st.sprite({ id: 'crown', html: crown, w: 17, h: 13.800, x: 50, y: 88, z: 13, drag: true, kind: 'crown', label: 'The crown' })); st.on('change', function () { if (!X.won() && !cr.zone && d.crown) { d.crown = ''; X.draw(); } }); oops(50, 22, 111);
      boat.moveTo(50, 40, { jump: true }); boat.set({ html: '<svg viewBox="-17 -18 34 28" style="width:100%;height:100%;overflow:visible">' + sub() + '</svg>', w: 21, h: 17.300 });
      return { draw: function () {
        var s = '', i, lo = Math.min(d.c[0], d.c[1]);
        a.forEach(function (v, k) { var x = tx[k], off = show === 'check' && d.c[k] !== v, c = SHELL[k ? 1 : 0]; s += castle(x, c) + D.rect(x - 4.400, base - 10 * u - 1.200, 8.800, 10 * u + 1.200, 'rgba(28,60,90,.5)', 4.400, 'stroke="#ffffff" stroke-width=".9"') + D.rect(x - 3.300, base - 10 * u + 2, 0.9, 10 * u - 6, '#ffffff', 0.45, 'opacity=".5"'); for (i = 1; i < 10; i++) s += D.line(x + 5.200, base - i * u, x + (i === 5 ? 9.500 : 7), base - i * u, '#8a5a34', i === 5 ? 1 : 0.6, 'opacity=".7"'); for (i = 0; i < d.c[k]; i++) s += (i >= lo && (X.won() || show) ? P.glow(x, base - 3 - i * u, 6, '#fff3a0', 0.9) : '') + pearl(x, base - 3 - i * u, 2.950, tint(), i === fresh[k] ? 'class="k-pop" style="animation-delay:.32s"' : ''); s += '<g ' + (off ? 'class="k-shake"' : '') + '><path d="M' + (x - 13) + ' ' + (base + 12) + 'q0 -13 13 -13t13 13z" fill="' + c + '"/>' + D.path('M' + (x - 8) + ' ' + (base + 12) + 'l2.500 -9.500M' + (x + 8) + ' ' + (base + 12) + 'l-2.500 -9.500', 'none', 'stroke="' + P.dark(c, 0.16) + '" stroke-width=".7"') + D.oval(x, base + 6.500, 7.600, 5.600, '#fffaf0', 'stroke="' + P.dark(c, 0.16) + '" stroke-width=".7"') + K.txt(x, base + 10, v, 10, INK) + '</g>'; if ((X.teach >= 1 || X.help) && !X.won()) s += K.txt(x + (k ? 16 : -16), base - 3 - Math.max(0, d.c[k] - 1) * u + 2, d.c[k], 6, d.c[k] === v ? '#fff3a0' : '#ffffff'); });
        s += wordKey(50, 65, r.want === 'more' ? 'greater' : 'less', r.want === 'more', tint()); if ((X.help || X.won()) && lo > 0 && d.c[0] !== d.c[1]) s += D.line(tx[0], base - lo * u, tx[1], base - lo * u, '#fff3b0', 0.8, 'stroke-dasharray="1.800 1.400"'); return s; },
        after: function () { if (d.crown && cr.zone) { var k = d.crown === 'L' ? 0 : 1; cr.moveTo(tx[k], Math.max(29, base - d.c[k] * u - 6)); } },
        point: function () { return d.c[0] < a[0] ? [tx[0] + 2, base - 12] : d.c[0] > a[0] || d.c[1] > a[1] ? [54, 114] : d.c[1] < a[1] ? [tx[1] + 2, base - 12] : d.crown !== r.ans ? [cr.x + 2, cr.y + 2] : null; },
        miss: function () { show = 'check'; var k = d.c[0] !== a[0] ? 0 : d.c[1] !== a[1] ? 1 : -1; X.say(k >= 0 ? 'This tower says ' + a[k] + '. It has ' + d.c[k] + '.' : 'Look how high! Which tower is ' + (r.want === 'more' ? 'taller?' : 'shorter?')); }, win: function () {} };
    })();
    // more and more fish come to watch
    var school = function () { var s = '', i, k = 1 + X.index * 2 + (X.won() ? 3 : 0), C = ['#ff9f43', '#ff7aa2', '#ffd23f', '#7fe3d0', '#c9a6ff'], y = kind === 'dive' || kind === 'show' ? 29 : 30; for (i = 0; i < Math.min(12, k); i++) s += '<g class="k-bob" style="animation-delay:-' + (i * 0.5) + 's">' + P.fish(7 + (i * 37) % 88, y + (i * 13) % (kind === 'fill' || kind === 'tag' ? 24 : 6), 0.5, C[i % 5], i % 2).replace('class="k-bob"', '') + '</g>'; return s; };
    fx.weather(st, 'bubbles', { rate: 0.6, z: 2 });
    return {
      picked: function () {}, begin: function () { sound('toot'); },
      draw: function () { var s = school(); if (!X.started()) { V.set(s + (X.step() === 0 ? clam(24, 78, 0.95, { c: SHELL[0], k: 3, kind: 0 }) + clam(76, 78, 0.95, { c: SHELL[1], k: 5, kind: 4 }) + clam(50, 92, 1, { c: SHELL[2], k: 1, kind: 2, mood: 'wow' }) : '')); return; } V.set(s + M.draw()); F.set(''); if (M.after) M.after(); },
      point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; return M.point(); },
      // a tower with too many is empty again, so the child can count afresh. A mouth with too many waits for a tap, and spits them out
      miss: function () { fx.shake(st, 0.9); M.miss(); if (kind === 'fill') spit = d.c.map(function (v, i) { return v > a[i]; }); X.later(4200, function () { show = ''; X.say(spit.some(Boolean) ? 'Too many in there. Tap that clam!' : X.askFor()); if (kind === 'show' && d.c.some(function (v, i) { return v > a[i]; })) { d.c = d.c.map(function (v, i) { return v > a[i] ? 0 : v; }); hist = []; fresh = [-1, -1, -1]; sound('tick'); X.sk.after(20, function () { st.changed(); }); } }); },
      win: function () {
        var last = X.index === X.total - 1; fx.punch(st, 50, 60, 1.060); X.say(['Glug glug hooray!', 'The clams are clapping!', 'Meow! The cat is still dry!', 'Bubble party!', 'Best dive ever!'][X.index % 5]); if (M.win) M.win(); X.draw();
        for (var i = 0; i < 5; i++) (function (q) { X.sk.after(q * 240, function () { fx.boom(st, 'bubble', 10 + q * 20, 92, { n: 14 }); fx.boom(st, 'star', 14 + q * 18, 60, { n: 8 }); }); })(i);
        if (last) { fx.finale(X); X.sk.after(600, function () { sound('toot'); fx.fly(st, '🐳', [118, 60], [-20, 56], { size: 44, ms: 3400, high: 8 }); }); }
      }
    };
  }
})();
