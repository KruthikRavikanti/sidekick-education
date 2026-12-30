/* Sidekick game shell: movers. Moving Day. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   The toys move into a giant tree house. They travel in boxes of ten and as loose toys, and the hands do the packing:
     count: [3, 14]   A truck with 3 boxes and 14 loose toys. Sweep ten toys into the open box, then pull the tape across it: one more box.
                      Then the number for the truck: a big card (the boxes, 40) hangs on the sign, and the little card (the loose toys, 4) is
                      laid ON its zero: 44. The two known slips can be made by hand: a card of 14 on the zero reads 314, a 3 next to 10
                      reads 103. The cook makes one pancake for every toy on the sign, so then it rains pancakes.
                      With 0 boxes it is a teen number: 13 is a ten and a 3.
     match: 52        Sam's truck broke down. Carry everything over to yours, but yours has room for one box fewer (or two, with `cap`).
                      A box dropped on the bench bursts open and its ten toys ride along loose. Forget one and ten toys run after the truck.
   Something grows: every truck fills one more cabin of the tree, and the day goes from morning to night.
   Round keys: count [boxes, loose] (0 to 8 boxes, 10 to 19 loose), trap (the number the known slip makes. Default: 3 and 14 -> 314. For 0 boxes
               103 or 31 style numbers are both understood as a card in the wrong place),
               match n (20 to 99), cap (boxes that fit on the child's truck: default one fewer than n has tens; may be two fewer), trap is
               always "fewer boxes, same loose toys", teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, friend (the name on the other truck), play (false: no warm-up), rounds (3 to 6).
               To re-theme: toys [['bear', 'bears', '#c98a52'], ...] (drawn as bear, duck, ball, robot, dino, car, block or ring by name; any
               other name is a ball in its color, or give an emoji as a fourth item), homes ['🏠', '🏡', ...] (instead of the cabins). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var INK = '#33231a', BROWN = '#7a4a26', CARD = '#d9a260', RED = '#e4572e', SUN = '#ffc233', BLUE = '#3f8fd0', GREEN = '#5aa84c';

  // a street in the morning: hills, the giant tree far away, a fence, the road
  K.look('movers', { world: 'none|none|0||wood|0', host: '👷', art: function (p) {
    var T = p.T, t = p.top, y = t + 38, g = P.grad(['#7cc8f2', '#c5e9fa', '#fdf1d2']), a = P.grad(['#a5d977', '#7fbf5a']), s = g.def + a.def, i;
    s += D.rect(0, 0, 100, T, g.url) + P.sun(86, 17, 6) + P.cloud(20, 14, 1.05) + P.cloud(58, 21, 0.75) + D.path('M0 ' + y + 'q16 -13 36 -5t34 -5 30 4V' + T + 'H0z', '#a8dba0') + D.path('M0 ' + (y + 5) + 'q22 -9 48 -2t52 -3V' + T + 'H0z', '#8fcf83');
    s += D.rect(76, y - 13, 3.4, 15, '#8a5a34') + D.circ(77.6, y - 17, 8.6, '#5fae55') + D.circ(71.6, y - 13, 6, '#6dbb60') + D.circ(83.8, y - 13, 6.2, '#549e4c') + D.rect(73, y - 17, 4, 3.4, '#ffe7a8', 0.5) + D.rect(79.6, y - 14, 4, 3.4, '#ffe7a8', 0.5);
    s += D.rect(0, y + 8, 100, T, a.url); for (i = 0; i < 15; i++) s += D.rect(i * 7 + 1, y + 1, 3, 10, '#fff8ec', 1); s += D.rect(0, y + 3.4, 100, 1.5, '#fff8ec') + D.rect(0, y + 7.2, 100, 1.5, '#fff8ec');
    s += D.rect(0, y + 22, 100, 16, '#8b93a7') + D.rect(0, y + 22, 100, 1.2, '#c9cedb') + D.rect(0, y + 37, 100, 1.4, '#6d7488'); for (i = 0; i < 8; i++) s += D.rect(i * 13 + 2, y + 29.4, 7, 1.2, '#f5f1e2', 0.6);
    return s + P.grass(0, T - 1, 100, '#5f9e46') + P.flower(6, T - 5, 0.7, '#ff7aa2') + P.flower(95, T - 9, 0.7, '#ffc233');
  } });

  /* ------------------------------------------------ the toys: little faces. mood 'hey' (loose), 'wow', 'zzz' (buckled up in a box) */
  var eyes = function (x, y, d, m) { return m === 'zzz' ? '<path d="M' + (x - d - 1.4) + ' ' + y + 'q1.400 1.400 2.800 0M' + (x + d - 1.4) + ' ' + y + 'q1.400 1.400 2.800 0" fill="none" stroke="' + INK + '" stroke-width=".9" stroke-linecap="round"/>' : D.circ(x - d, y, m === 'wow' ? 2.1 : 1.7, '#fff') + D.circ(x + d, y, m === 'wow' ? 2.1 : 1.7, '#fff') + D.circ(x - d + 0.2, y + 0.2, 1, INK) + D.circ(x + d + 0.2, y + 0.2, 1, INK); };
  var mouth = function (x, y, m) { return m === 'wow' ? D.oval(x, y + 0.6, 1.3, 1.7, '#7a1f2b') : '<path d="M' + (x - 1.7) + ' ' + y + 'q1.700 1.900 3.400 0" fill="none" stroke="' + INK + '" stroke-width=".9" stroke-linecap="round"/>'; };
  var HEADS = {
    bear: function (c, m) { return D.circ(-6, -6, 3.2, P.dark(c, 0.15)) + D.circ(6, -6, 3.2, P.dark(c, 0.15)) + D.circ(-6, -6, 1.6, P.light(c, 0.5)) + D.circ(6, -6, 1.6, P.light(c, 0.5)) + D.circ(0, 0, 8.6, c) + D.oval(0, 3.4, 4, 3.2, P.light(c, 0.55)) + D.oval(0, 1.8, 1.3, 0.9, INK) + eyes(0, -1.6, 3.6, m) + mouth(0, 3.6, m); },
    duck: function (c, m) { return D.path('M-1 -8q-1 -3.600 2.400 -3.400', 'none', 'stroke="' + c + '" stroke-width="2"') + D.circ(0, 0, 8.6, c) + eyes(0, -2.4, 3.6, m) + (m === 'wow' ? D.oval(0, 3.8, 3.4, 2.8, '#f07f1f') + D.oval(0, 3.8, 1.9, 1.5, '#7a1f2b') : D.oval(0, 3, 4.6, 2.1, '#f07f1f') + D.path('M-4 3.200h8', 'none', 'stroke="#b4540f" stroke-width=".7"')); },
    ball: function (c, m) { return D.circ(0, 0, 8.8, c) + D.path('M-8.600 -2q8.600 -4 17.200 0v4.400q-8.600 -4 -17.200 0z', '#fff', 'opacity=".9"') + D.circ(-3, -5.600, 1.5, '#fff', 'opacity=".6"') + eyes(0, -0.6, 3.4, m) + mouth(0, 4, m); },
    robot: function (c, m) { return D.line(0, -8, 0, -11, '#5b6b80', 1.2) + D.circ(0, -11.4, 1.6, RED) + D.rect(-8.4, -8, 16.8, 16.4, c, 4) + D.rect(-6.4, -5, 12.8, 7, '#243447', 2.6) + (m === 'zzz' ? eyes(0, -1.8, 3, 'zzz').replace(INK, '#8ff0d8') : D.circ(-3, -1.6, 1.5, '#8ff0d8') + D.circ(3, -1.6, 1.5, '#8ff0d8')) + mouth(0, 4.6, m); },
    dino: function (c, m) { return D.poly([[-6, -7], [-3.4, -11], [-1, -7.6], [1, -11.4], [3.4, -7.4], [6, -10], [7, -5]], P.dark(c, 0.25)) + D.circ(0, 0, 8.6, c) + D.oval(0, 3.6, 5.6, 3.2, P.light(c, 0.4)) + D.circ(-1.6, 2.2, 0.6, INK) + D.circ(1.6, 2.2, 0.6, INK) + eyes(0, -2.4, 3.6, m) + mouth(0, 4.2, m); },
    car: function (c, m) { return D.path('M-9 4v-4q0 -2.400 3 -2.800l1.600 -4q.6 -1.600 2.400 -1.600h4q1.800 0 2.400 1.600l1.600 4q3 .4 3 2.800v4q0 1.600 -1.600 1.600H-7.400q-1.600 0 -1.600 -1.600z', c) + D.circ(-5, 6, 2.4, INK) + D.circ(5, 6, 2.4, INK) + D.rect(-4.8, -7, 9.6, 5, '#dff4ff', 1.6) + eyes(0, -4.2, 2.5, m) + mouth(0, 1.4, m); },
    block: function (c, m) { return D.rect(-8, -8, 16, 16, c, 2.6) + D.rect(-8, -8, 16, 4, P.light(c, 0.35), 2) + eyes(0, -0.8, 3.4, m) + mouth(0, 3.4, m); },
    ring: function (c, m) { return '<circle r="6.400" fill="none" stroke="' + c + '" stroke-width="4.800"/>' + eyes(0, -5.8, 2.6, m); }
  };
  var ALL = [['bear', 'bears', '#cf9159'], ['duck', 'ducks', '#ffd23f'], ['robot', 'robots', '#7fb2dc'], ['dino', 'dinos', '#6fc25a'], ['ball', 'balls', '#ea5b4c'], ['car', 'cars', '#4f8fe0']];
  var toyAt = function (t, x, y, s, mood, more) { if (t[3]) return D.pic(t[3], x, y, s, more); return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (s / 21).toFixed(3) + ')"><g ' + (more || '') + '>' + (HEADS[t[0]] || HEADS.ball)(t[2], mood || 'hey') + '</g></g>'; };
  var boxAt = function (x, y, w, more, plain) { // a taped moving box with its number, centered
    var h = w * 0.88, a = P.grad([P.light(CARD, 0.22), CARD, P.dark(CARD, 0.14)]); return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')"><g ' + (more || '') + '>' + a.def + D.rect(-w / 2, -h / 2 + w * 0.05, w, h, '#8a5a2c', w * 0.08) + D.rect(-w / 2, -h / 2, w, h, a.url, w * 0.08) + D.rect(-w * 0.09, -h / 2, w * 0.18, h, '#f7e0ae', 0, 'opacity=".9"') + (plain ? '' : D.circ(0, h * 0.05, w * 0.33, '#fffaf0', 'stroke="' + BROWN + '" stroke-width="' + (w * 0.03).toFixed(2) + '"') + K.txt(0, h * 0.05 + w * 0.15, 10, w * 0.42, INK)) + '</g></g>';
  };
  // a truck with an open side, like a doll house: x, y, w, h is the cargo room; the cab with a face is at its right
  var truck = function (x, y, w, h, c, o) {
    o = o || {}; var a = P.grad([P.light(c, 0.25), c, P.dark(c, 0.14)]), b = y + h, X = x + w, s = a.def, r = 4.2;
    s += D.oval(x + w / 2 + 11, b + 7.6, w / 2 + 15, 1.6, 'rgba(30,20,20,.25)') + D.rect(x - 1.6, y - 1.8, w + 3.2, h + 4.6, a.url, 2.6) + D.rect(x, y, w, h, '#fff4dd', 1.4) + D.rect(x, y, w, 2.2, 'rgba(80,40,10,.12)', 1.2);
    s += '<path d="M' + (X + 2) + ' ' + (b + 2.8) + 'V' + (b - 20) + 'h9q3 0 4.600 3l3.400 7q2.400 .6 2.400 3.600v6.400z" fill="' + a.url + '"/><path d="M' + (X + 4) + ' ' + (b - 11) + 'v-7h6.400q2 0 3 2l2.400 5z" fill="#dff4ff" stroke="' + P.dark(c, 0.3) + '" stroke-width=".7"/>' + (o.who ? D.pic(o.who, X + 8.6, b - 13.4, 7.4) + '<path d="M' + (X + 4) + ' ' + (b - 11) + 'h12" stroke="' + P.dark(c, 0.3) + '" stroke-width="1"/>' : '');
    s += D.circ(X + 18.4, b - 4.6, 2, o.sad ? '#c9c1a8' : '#fff3b0', 'stroke="' + P.dark(c, 0.35) + '" stroke-width=".6"') + D.circ(X + 18.7, b - 4.4, 0.8, INK) + (o.sad ? '<path d="M' + (X + 14.6) + ' ' + (b + 1.2) + 'q2 -1.800 4.400 -.4" fill="none" stroke="' + INK + '" stroke-width=".8" stroke-linecap="round"/>' : '<path d="M' + (X + 14.4) + ' ' + (b - 0.6) + 'q2.200 2 4.600 .2" fill="none" stroke="' + INK + '" stroke-width=".8" stroke-linecap="round"/>');
    [x + 10, x + w - 12, X + 9].forEach(function (q, i) { var flat = o.sad && i === 2; s += '<g class="' + (o.go ? 'k-spin' : '') + '" style="animation-duration:.8s">' + (flat ? D.oval(q, b + 5.6, r * 1.2, r * 0.62, '#2b2f3a') : D.circ(q, b + 3.6, r, '#2b2f3a')) + D.circ(q, b + (flat ? 5.2 : 3.6), r * 0.45, '#cfd5e2') + D.rect(q - 0.4, b + 3.6 - r * 0.45, 0.8, r * 0.9, '#8b93a7') + '</g>'; }); return s;
  };
  var cake = function (x, y, w, top) { return D.oval(x, y + 0.9, w / 2, w * 0.13, '#b87333') + D.oval(x, y, w / 2, w * 0.13, '#efb45c') + (top ? D.oval(x, y - 0.2, w * 0.36, w * 0.08, '#a3541c', 'opacity=".55"') + D.rect(x - w * 0.09, y - w * 0.13, w * 0.18, w * 0.11, '#fff3a0', 0.5) : ''); };
  var bubble = function (x, y, w, lines, tip, size) { size = size || 4; var h = lines.length * size * 1.16 + 3.2; return D.rect(x, y, w, h, '#fffdf6', 2.6, 'stroke="' + INK + '" stroke-width=".5"') + '<path d="M' + (tip - 2) + ' ' + (y + h - 0.35) + 'l1.600 4.400 3 -4.400" fill="#fffdf6" stroke="' + INK + '" stroke-width=".5" stroke-linejoin="round"/>' + D.rect(tip - 1.8, y + h - 1, 4.2, 0.9, '#fffdf6') + lines.map(function (l, i) { return K.txt(x + w / 2, y + 1.2 + size * (i + 0.86) + i * size * 0.16, l, size, INK); }).join(''); };
  // the cook: a round monster with a chef's hat and a pan
  var cook = function (x, y, s, mood, more) { return '<g ' + (more || '') + '>' + P.monster(x, y, s, '#e2609a', mood, 3) + P.at(x, y - 13.6 * s, s, '<path d="M-5 1v-3.600q-3.600 -.6 -2.800 -3.800t4.600 -1.800q1 -2.800 3.800 -2.800t3.800 2.800q3.800 -1 4.600 1.800t-2.800 3.800v3.600q-5.600 -1.400 -11.200 0z" transform="translate(-.6 0)" fill="#fff" stroke="#e3d6c6" stroke-width=".4"/>') + '</g>'; };

  var whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, plural = function (n, a, b) { return n + ' ' + (n === 1 ? a : b); };
  // what the sign says: the big card (boxes) and the little card (loose toys), laid on the zero or hung next to it
  var reads = function (d) { var A = d.b ? String(d.b * 10) : '', B = String(d.l); return d.at === 'zero' ? (d.b ? String(d.b) : '') + B : d.at === 'front' ? B + A : d.at === 'back' ? A + B : A; };

  S.shell.add('movers', function (spec) {
    var FRIEND = K.str(spec.friend || 'Sam'), TOYS = K.themed(spec.toys, ALL, function (v) { return Array.isArray(v) && (v.length === 3 || v.length === 4) && v[0] && v[1] && /^#[0-9a-f]{6}$/i.test(v[2]); }), HOMES = K.themed(spec.homes, null), ROOM = 29;
    var read = function (o, name) {
      if (Array.isArray(o.count)) {
        var b = o.count[0], l = o.count[1], n = b * 10 + l, trap = o.trap != null ? +o.trap : b ? +(String(b) + String(l)) : +('10' + (l - 10));
        if (!whole(b) || !whole(l) || b < 0 || b > 8 || l < 10 || l > 19 || n > 99) fail('movers', name + ' needs `count`: [boxes, loose] with 0 to 8 boxes and 10 to 19 loose toys'); if (!whole(trap) || trap === n || trap < 1 || trap > 9999) fail('movers', name + ' needs a `trap` that is not the answer');
        return { job: 'count', boxes: b, loose: l, n: n, trap: trap, slip: b ? 'zero' : String(trap).charAt(0) === '1' ? 'back' : 'front' };
      }
      if (o.match != null) {
        var m = o.match, tens = Math.floor(m / 10), ones = m % 10; if (!whole(m) || m < 20 || m > 99) fail('movers', name + ' needs `match`: a number from 20 to 99');
        var cap = o.cap == null ? tens - 1 : o.cap; if (!whole(cap) || cap < 1 || cap >= tens || m - cap * 10 > ROOM) fail('movers', name + ' needs a `cap` of fewer boxes than ' + tens + ', leaving at most ' + ROOM + ' loose toys');
        return { job: 'match', boxes: tens, loose: ones, n: m, cap: cap, fewer: tens - cap, trap: cap * 10 + ones };
      }
      fail('movers', name + ' needs `count`: [boxes, loose] or `match`: a number');
    };
    return K.build('movers', spec, {
      picks: ['🧸', '🦆', '🤖', '🦖', '⚽', '🚗'], pickLabel: 'These toys', lines: ['Who is moving? Pick a toy!', 'Honk the horn 3 times!'], intro: 'Pick a toy. Then honk the horn 3 times!',
      host: '👷', hostLabel: 'The mover', emoji: '🚚', done: 'Everybody is home!', last: 'Last truck. You can do it!', askSize: 4.2, cheerAt: [50, 34], height: 124, pickY: 110,
      star: function (G, i) { return ['🏡', '🏠'][i % 2]; }, like: function (r) { return r.job + (r.job === 'count' ? (r.boxes ? '' : 'teen') : r.fewer); }, read: read,
      data: function (G) { var r = G.r; return r.job === 'count' ? { b: r.boxes, l: r.loose, inn: 0, at: null } : { ab: r.boxes, al: r.loose, b: 0, l: 0 }; },
      say: function (G) { // the example that opens the game has small numbers, so it is over soon
        if (G.demo && !G.index) Object.assign(G.r, read(G.r.job === 'match' ? { match: 31, cap: 2 } : { count: G.r.boxes ? [2, 11] : [0, 12] }, 'the example'));
        return G.r.job === 'count' ? 'Pack ten. Then make the number!' : 'Carry everybody over to your truck!'; },
      ask: function (G) {
        var r = G.r, t = (TOYS[(G.memo.kind || 0) % TOYS.length])[1]; if (r.job === 'match') return FRIEND + '’s truck broke down! Carry all ' + (G.teach || G.help ? r.n + ' ' : '') + t + ' over.';
        return G.packed ? 'How many toys is that? Make the number for the truck!' : r.boxes ? plural(r.boxes, 'box', 'boxes') + ' of ten and ' + r.loose + ' loose ' + t + '. How many ' + t + ' are moving?' : r.loose + ' ' + t + ' are moving! Put ten in a box.';
      },
      action: function () { return 'Drive off!'; },
      win: function (G) { var r = G.r, o = r.loose - 10; if (G.demo) return r.job === 'count' ? (r.boxes + 1) * 10 + ' and ' + o + ' is ' + r.n + '!' : 'All ' + r.n + ' are on board!'; return r.job === 'count' ? (r.boxes ? r.boxes + ' boxes and ' + r.loose + ' loose is ' + r.n + '. Ten loose toys made one more box.' : r.n + ' is 1 ten and ' + plural(o, 'one', 'ones') + '. 10 and ' + o + '!') : r.n + ' is ' + r.boxes + ' tens and ' + plural(r.loose, 'one', 'ones') + '. It is also ' + plural(r.cap, 'ten', 'tens') + ' and ' + (r.n - r.cap * 10) + ' ones.'; },
      why: function (G) { var r = G.r; return r.job === 'count' ? (r.boxes && G.teach < 2 ? 'Ten or more are loose. Pack ten in a box first!' : 'Lay the little number ON the zero. ' + (r.boxes + 1) * 10 + ' and ' + (r.loose - 10) + ' is ' + r.n + '.') : r.fewer === 1 ? 'One box stayed there, with ten toys in it. Drop it on your bench!' : 'Two boxes stayed there. That is twenty toys. Drop them on your bench!'; },
      how: function (G) { var r = G.r; return r.job === 'count' ? ['Sweep ten toys into the box. Then pull the tape!', { at: 5, say: 'Lay the ' + (r.loose - 10) + ' on the zero.' }] : ['Carry the boxes over.', { at: r.cap, say: 'No more room? Drop the box on the bench!' }]; },
      lesson: function (G) {
        var r = G.r, o = r.loose - 10, B = r.boxes + 1; if (r.job === 'count') return [r.loose + ' loose toys! Ten of them fill a box.', { at: 5, say: 'Now ' + plural(B, 'box', 'boxes') + ': that is ' + B * 10 + '. And ' + o + ' loose.' }, { at: 5, say: 'The ' + o + ' hides the zero: ' + r.n + '!' }];
        return [{ at: 0, say: 'Only ' + plural(r.cap, 'box fits', 'boxes fit') + ' on our truck.' }, { at: r.cap, say: r.fewer === 1 ? 'The last box is ten toys. They can ride loose!' : 'Two boxes are twenty toys. They can ride loose!' }, { at: 99, say: 'Nobody stays there. Still ' + r.n + ' toys!' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, ten = { tap: 'toy', times: G.demo ? 4 : 10 }; if (r.job === 'count') { if (slip && r.boxes && G.teach < 2) return [{ drag: 'card', to: 'zero' }]; return [ten, { drag: 'tape', to: 'end' }, { drag: 'card', to: slip ? (r.boxes ? 'back' : r.slip) : 'zero' }]; }
        for (i = 0; i < r.cap; i++) out.push({ drag: 'box', to: 'rack' }); if (!slip) for (i = 0; i < r.fewer; i++) out.push({ drag: 'box', to: 'bench' }); if (r.loose) out.push({ tap: 'toy', times: G.demo ? Math.ceil(r.loose / 3) : r.loose }); return out;
      },
      check: function (r, d) { return r.job === 'count' ? d.at === 'zero' && d.l < 10 && !d.inn && +reads(d) === r.n : d.b * 10 + d.l === r.n; },
      tell: function (G, d) { var r = G.r; return r.job !== 'count' ? null : d.l > 9 ? 'Ten or more are loose. Pack ten in a box first!' : 'Lay the ' + d.l + ' ON the zero. ' + d.b * 10 + ' and ' + d.l + ' is ' + r.n + '.'; },
      trap: function (r, d) { return r.job === 'count' ? d.at != null && +reads(d) !== r.n : d.b * 10 + d.l === r.trap; },
      ready: function (r, d) { return r.job === 'count' ? d.at != null : d.b + d.l > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, count = r.job === 'count', V = K.view(X, 0, 22, 100, 102, 3, true), T = function () { return TOYS[(M.kind || 0) % TOYS.length]; }, i;
        var CX = 4, CW = 69, uid = 0, BOX = [], LOOSE = [], SEAT = [], MINE = [], RIDE = [], rain = null, left = false, reveal = false, honk = 0, bang = 0, jig = 0, poke = 0, held = -1, go = false, again = 0; M.tree = M.tree || [];
        X.G.help = X.help; if (X.G.packed) { X.G.packed = false; X.say(X.askFor()); }   // back from a lesson: nothing is packed yet, so the first question comes back
        /* ---------- places. The first truck: boxes on the top shelf, loose toys on the floor. Your own truck (match) is below it */
        var AY = 28, AH = count ? 34 : 27, BY = 70, BH = 33, bs = count ? (r.boxes < 6 ? 11 : 68 / (r.boxes + 1.3)) : Math.min(10, 67 / r.boxes), ts = count ? 6.8 : 6.4;
        var shelf = function (i, n, y, z) { return [CX + 1.5 + z * 0.56 + i * Math.min(z * 1.07, 67 / Math.max(1, n)), y]; };
        var boxSpot = function (i) { return shelf(i, count ? r.boxes + 1 : r.boxes, AY + bs * 0.5 + (count ? 1.6 : 1.4), bs); }, looseSpot = function (i) { return [CX + 4 + (i % 10) * 6.85, AY + AH - 4.4 - Math.floor(i / 10) * 7.4]; };
        var rackZ = Math.min(10, 67 / Math.max(r.cap || 1, 1)), rackSpot = function (i) { return shelf(i, r.cap, BY + rackZ * 0.5 + 0.8, rackZ); }, benchSpot = function (i) { return [CX + 4 + (i % 10) * 6.85, BY + BH - 3.8 - Math.floor(i / 10) * 6.6]; };
        var seatSpot = function (i) { return [9.6 + (i % 5) * 9.9, i < 5 ? 80 : 91.4]; };
        for (i = 0; i < r.boxes; i++) BOX.push({ id: uid += 1, i: i }); for (i = 0; i < r.loose; i++) LOOSE.push({ id: uid += 1, i: i, d: (i * 7 % 10) / 10 });
        var sync = function () { if (count) { d.b = BOX.length; d.l = LOOSE.length; d.inn = SEAT.length; X.G.packed = !SEAT.length && LOOSE.length < 10; } else { d.ab = BOX.length; d.al = LOOSE.length; d.b = MINE.length; d.l = RIDE.length; } };
        var late = function () { return !r.boxes || X.teach >= 2; };   // one job at a time: the sign waits until ten are packed
        var packing = function () { return count && LOOSE.length + SEAT.length >= 10; }, pic = function (s, mood) { return '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + toyAt(T(), 0, 0.4, s || 11, mood) + '</svg>'; };

        /* ---------- what the hands do */
        var got = 0, want = null, hop1 = function () { // one toy jumps: into the open box, or over to your truck
          var q = LOOSE[0], j, a, b; for (j = 0; j < LOOSE.length; j++) if (LOOSE[j].id === want) q = LOOSE[j]; want = null; if (!q || (count && (SEAT.length >= 10 || !packing()))) { sound('no'); return false; }
          a = looseSpot(q.i); if (q === LOOSE[0] && LOOSE.length > 1) { var z = LOOSE.pop(); LOOSE.shift(); LOOSE.unshift(z); z.i = q.i; } else LOOSE.splice(LOOSE.indexOf(q), 1);   // the first place never empties: the next one shuffles up
          if (count) { b = seatSpot(SEAT.length); SEAT.push(q); if (d.at) d.at = null; } else { b = benchSpot(RIDE.length); RIDE.push(q); }
          got += 1; sync(); d.moved = true; sound('pop'); fx.fly(st, '', a, b, { html: pic(11, 'wow'), size: ts * 1.1, ms: 300, high: 12, spin: 360 }); if (count && (X.teach || X.help)) fx.note(st, b[0], b[1] - 4, SEAT.length, '#ffffff'); if (SEAT.length === 10) { K.sound('ding'); X.say('Ten! Now pull the tape.'); } return true;
        };
        var tapeIt = function () {
          if (SEAT.length < 10) { sound('no'); bang = 1; fx.shake(st, 0.8); fx.note(st, 30, 80, 'Boing!', '#ffd63b'); X.say(SEAT.length ? 'There is room for ' + (10 - SEAT.length) + ' more!' : 'An empty box? Put ten toys in!'); return; }
          var b = { id: uid += 1, i: BOX.length, gold: true, wait: true }, a = boxSpot(b.i); SEAT = []; BOX.push(b); sync(); d.at = null; d.moved = true; sound('chop'); K.sound('toot'); fx.boom(st, 'spark', 30, 88, { n: 24, colors: [SUN, '#ffffff', CARD] }); fx.note(st, 30, 74, 'Ten in a box!', '#ffd63b');
          fx.fly(st, '', [30, 86], a, { html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + boxAt(0, 0, 11) + '</svg>', size: bs * 1.5, ms: 640, high: 16, spin: 360, then: function () { b.wait = false; fx.boom(st, 'dust', a[0], a[1] + 4, { n: 12 }); sound('chop'); if (!X.won()) X.draw(); } }); X.say(X.askFor());
        };
        var cur = function () { return BOX.filter(function (q) { return q.id === held; })[0] || BOX[BOX.length - 1] || null; };
        var load = function (z) { // a box lands on the rack, or on the bench, where it bursts open
          var q = cur(), j, a; if (!q) return; if (z === 'rack' && MINE.length >= r.cap) { sound('no'); fx.shake(st, 0.8); fx.note(st, 40, 74, 'Bonk!', '#ffffff'); X.say('No room for this box. Its ten toys can ride on the bench!'); return; } if (z === 'bench' && RIDE.length + 10 > ROOM) { sound('no'); X.say('The bench is full!'); return; }
          BOX.splice(BOX.indexOf(q), 1); held = -1; d.moved = true; if (z === 'rack') { MINE.push(q); a = rackSpot(MINE.length - 1); sound('chop'); fx.boom(st, 'dust', a[0], a[1] + 4, { n: 12 }); }
          else { for (j = 0; j < 10; j++) { a = benchSpot(RIDE.length); RIDE.push({ id: uid += 1, d: j / 10, pop: j }); } sound('chop'); K.sound('toot'); fx.shake(st, 0.9); fx.boom(st, 'smoke', 40, 90, { n: 10 }); fx.boom(st, 'star', 40, 88, { n: 18 }); fx.note(st, 40, 76, 'Pop! 10 toys!', '#ffd63b'); X.sk.after(900, function () { RIDE.forEach(function (q) { q.pop = null; }); }); X.say('1 box is 10 toys!'); }
          sync();
        };

        /* ---------- hands */
        var hot = K.hot(X, 'toy', 10, 56, 10, 10, count ? 'One toy into the box' : 'One toy over to your truck', function () { var n = 0; while (n < (X.demo ? 3 : 1) && hop1()) n += 1; });
        var near = function (x, y) { var best = null, e = 1e9; LOOSE.forEach(function (q) { var a = looseSpot(q.i), v = Math.hypot(a[0] - x, a[1] - y); if (v < e) { e = v; best = q; } }); return best && e <= 5.4 ? best : null; }, sweeping = function () { return X.started() && !X.won() && (count ? packing() && SEAT.length < 10 : true); };
        K.touch(st, { x: 1, y: count ? AY + AH - 17 : AY + AH - 9.6, w: 75, h: count ? 19 : 11, z: 11, on: function () { return !X.won() && !st.picked; }, inc: 'toy', dec: 'toy', value: function () { return got; },   // always listening, so no touch is lost when the job changes
          start: function (p) { if (!X.started()) { if (X.step() === 1) st.sprites.play.el.click(); return; } if (sweeping() && near(p[0], p[1])) return; K.nope(st, p[0], p[1]); jig += 1; X.draw(); }, want: function (x, y) { var q = sweeping() ? near(x, y) : null; if (!q) return got; want = q.id; return got + 1; } });
        var zone = function (id, x, y, w, h, kind, fn) { return st.zone({ id: id, x: x, y: y, w: w, h: h, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: { end: 'The end of the box', zero: 'On the zero', front: 'In front', back: 'At the end', rack: 'The shelf for boxes', bench: 'The bench' }[id], accepts: kind, onDrop: function (sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); if (X.won() || !X.started()) { sp.home(); return; } X.wave += 1; rain = null; left = false; X.say(X.askFor()); fn(sp, id); X.draw(); } }); };
        var SX = 58.5, SY = 72, CW1 = 10.6, tape = null, card = null, box = null, strip = null, ax = 106.5;
        if (count) {
          // the tape: pull it from one end of the box to the other
          strip = K.view(X, 0, 100, 60, 14, 5, true); tape = X.g(st.sprite({ id: 'tape', html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + D.circ(0, 0.5, 5.4, 'rgba(40,20,10,.25)') + D.circ(0, 0, 5.4, '#f2c25a') + D.circ(0, 0, 5.4, 'none', 'stroke="#b5812a" stroke-width=".6"') + D.circ(0, 0, 2.6, '#8a5a2c') + D.circ(0, 0, 1.7, '#fff6dd') + '</svg>', w: 10.4, h: 10.4, x: 8, y: ax, z: 14, drag: true, kind: 'tape', label: 'The tape' }));
          var pullTo = function (x) { strip.set(x ? D.rect(6, ax - 2, Math.max(0, x - 6), 4, '#f7dc97', 1, 'stroke="#c99a45" stroke-width=".4"') : ''); };
          tape.el.addEventListener('pointermove', function () { if (tape.el.classList.contains('sk-held')) { var most = 9.6 + Math.min(4, Math.floor(SEAT.length / 2)) * 9.9; tape.y = ax; if (SEAT.length < 10 && tape.x > most + 6) tape.x = most + 6; tape._place(false); pullTo(tape.x); } }); ['pointerup', 'pointercancel'].forEach(function (t) { tape.el.addEventListener(t, function () { pullTo(0); }); });
          zone('end', 36, 99, 20, 15, 'tape', tapeIt);
          // the little card, and the three places on the sign
          ['front', 'zero', 'back'].forEach(function (id, i) { zone(id, SX + [-3, 17.6, 28.4][i], SY + 3, [9.6, 10.6, 12][i], 24, 'card', function (sp, z) { if (d.l > 9 && z === 'back') z = 'zero'; d.at = z; d.moved = true; sound('chop'); fx.boom(st, 'dust', SX + 28, SY + 22, { n: 8 }); if (X.teach && z === 'zero' && d.l < 10) X.say(d.b * 10 + ' and ' + d.l + ' is ' + reads(d) + '!'); }); });
          card = X.g(st.sprite({ id: 'card', html: '', w: CW1, h: 17, x: SX + 27, y: 110, z: 15, drag: true, kind: 'card', label: 'The card for the loose toys' }));
        } else {
          zone('rack', CX - 1, BY - 1, CW + 2, 12.4, 'box', function () { load('rack'); }); zone('bench', CX - 1, BY + 12, CW + 2, BH - 11, 'box', function () { load('bench'); });
          var bz = Math.max(9.8, bs); box = X.g(st.sprite({ id: 'box', html: '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + boxAt(0, 0, 12 * bs / bz) + '</svg>', w: bz, h: bz, x: 50, y: 40, z: 14, drag: true, kind: 'box', label: 'A box of ten toys' }));
          var pad = document.createElement('div'); pad.setAttribute('aria-hidden', 'true'); pad.style.cssText = 'position:absolute;touch-action:none;cursor:grab;z-index:12;left:calc(' + CX + '*1cqw);top:calc(' + AY + '*1cqw);width:calc(' + CW + '*1cqw);height:calc(' + (bs + 2) + '*1cqw)'; st.el.appendChild(pad);   // any box can be picked up, not only the last one
          pad.addEventListener('pointerdown', function (e) { if (st.locked || X.won() || !X.started()) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, best = null, m = 1e9; BOX.forEach(function (q) { var a = boxSpot(q.i), v = Math.hypot(a[0] - x, a[1] - y); if (v < m) { m = v; best = q; } }); if (!best || m > bs) { K.nope(st, x, y); return; } e.preventDefault(); held = best.id; X.draw(); try { box.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: true, button: 0, clientX: e.clientX, clientY: e.clientY })); } catch (x2) { /* an old browser: the last box still works */ } });
        }
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 92, h: 60, x: 50, y: 66, label: 'The truck', hand: [84, 72], onTap: function (n) { honk = n; sound('toot'); fx.boom(st, 'ring', 92, 72, { colors: [SUN] }); fx.boom(st, 'smoke', 6, 88, { n: 6 }); fx.note(st, 62, 40, ['Honk!', 'Honk honk!', 'HOOONK!'][n - 1], '#ffd63b'); } });

        /* ---------- pictures */
        var cargo = function (boxes, spot, z, dash, loose, lspot, mood, cap) { // everything in one truck
          var s = '', i, a, calm = fx.calm; for (i = 0; i < (dash || 0); i++) if (i >= boxes.length) { a = spot(i); s += D.rect(a[0] - z / 2 + 0.3, a[1] - z * 0.44 + 0.3, z - 0.6, z * 0.88 - 0.6, '#fbe6bf', 1, 'stroke="#c99a5a" stroke-width=".5" stroke-dasharray="1.6 1.2"'); }
          boxes.forEach(function (q, i) { if (q.wait || (box && !box.el.classList.contains('sk-hidden') && q === cur() && boxes === BOX)) return; a = spot(boxes === BOX ? q.i : i); s += boxAt(a[0], a[1], z); });
          loose.forEach(function (q, i) { a = lspot(loose === LOOSE ? q.i : i); s += toyAt(T(), a[0], a[1], ts, mood, calm ? '' : q.pop != null ? 'class="k-fall" style="animation-delay:' + (q.pop * 0.05).toFixed(2) + 's"' : 'class="k-bob" style="animation-duration:' + (0.9 + q.d * 0.5).toFixed(2) + 's;animation-delay:-' + q.d.toFixed(2) + 's"'); }); return s; };
        var names = function (x, y, w, t) { return P.plank(x, y, w, 5.4, t, 3.9); };
        var openBox = function () { // ten seats, two flaps, and the place for the tape
          var a = P.grad([P.light(CARD, 0.2), CARD, P.dark(CARD, 0.12)]), n = SEAT.length, s = a.def, i, q, full = n === 10, sh = bang ? 'class="k-shake"' : ''; bang = 0;
          s += D.oval(30, 113.4, 28, 2, 'rgba(30,20,20,.25)') + D.poly([[4, 74], [0.6, 69], [26, 69], [29, 74]], P.light(CARD, 0.12), 'stroke="' + BROWN + '" stroke-width=".5"') + D.poly([[56, 74], [59, 69], [34, 69], [31, 74]], P.light(CARD, 0.12), 'stroke="' + BROWN + '" stroke-width=".5"') + D.rect(3.4, 73, 53, 40, a.url, 2, 'stroke="' + BROWN + '" stroke-width=".7"') + D.rect(4.8, 74.4, 50.2, 23.4, '#8a5a2c', 1.6);
          for (i = 0; i < 10; i++) { q = seatSpot(i); s += D.rect(q[0] - 4.6, q[1] - 5, 9.2, 10, i < n ? '#b67d44' : '#744a22', 2, i < n ? '' : 'stroke="#d9a260" stroke-width=".4" stroke-dasharray="1.4 1"') + (i < n ? toyAt(T(), q[0], q[1] - 0.2, 8.4, full ? 'zzz' : 'hey') + D.rect(q[0] - 4.4, q[1] + 2.8, 8.8, 1.7, RED, 0.6) : ''); }
          s += D.rect(6, ax - 2.4, 48, 4.8, 'rgba(255,255,255,.18)', 1, 'stroke="#fff6dd" stroke-width=".5" stroke-dasharray="2 1.4"') + (full ? '<g class="k-glow">' + D.arrow(17, ax, 50, ax, '#ffffff', 1.4) + '</g>' : K.txt(34, ax + 1.6, n + ' of 10', 4.4, INK)); return '<g ' + sh + '>' + s + '</g>'; };
        var hook = function (x, y, w, t, tilt, icon, more) { return '<g transform="rotate(' + (tilt || 0) + ' ' + x + ' ' + y + ')" ' + (more || '') + '>' + D.rect(x, y + 0.8, w, 17, 'rgba(40,20,10,.25)', 1.8) + D.rect(x, y, w, 17, t.c || '#fffdf6', 1.8, 'stroke="' + t.k + '" stroke-width="1"') + (icon || '') + '</g>'; };
        var digit = function (x, y, c, col) { return K.txt(x, y + 14, c, 14, col || INK); };
        var cardPic = function (faint) { // the little card: how many are loose. Faint while there is still a ten to pack
          var t = String(d.l), w = CW1 * t.length; return '<svg viewBox="0 0 ' + w + ' 17" style="width:100%;height:100%;overflow:visible;cursor:grab;opacity:' + (faint ? '.5' : '1') + '">' + D.rect(0, 0.9, w, 17, 'rgba(40,20,10,.28)', 1.8) + D.rect(0.5, 0.5, w - 1, 16, '#e3f3ff', 1.8, 'stroke="' + BLUE + '" stroke-width="1"') + toyAt(T(), 2.8, 2.6, 4.6) + t.split('').map(function (c, i) { return digit(CW1 * (i + 0.5), 0.4, c, '#1f5f96'); }).join('') + '</svg>'; };
        var sign = function () { // the big card with its zero, on the sign of the truck
          var s = D.rect(SX, SY - 1, 40, 25, '#a8652f', 2.4) + D.rect(SX + 1.2, SY + 0.2, 37.6, 22.6, '#f4dcae', 1.8) + D.circ(SX + 2.8, SY + 1.8, 0.7, BROWN) + D.circ(SX + 37.2, SY + 1.8, 0.7, BROWN), x = SX + 7, y = SY + 3.6, z = d.at === 'zero', see = (X.teach || X.help) && !X.won(), wait = late() && !X.G.packed;
          if (wait) return s + K.txt(SX + 20, SY + 15, '?', 13, '#c99a5a');
          s += hook(x, y, CW1 * 2, { k: '#c98a3a' }, 0, boxAt(x + 3, y + 3, 3.8, '', true) + digit(x + CW1 * 0.5, y, d.b) + digit(x + CW1 * 1.5, y, 0, see && !z ? '#e08a2e' : INK)); if (see && !z && d.l < 10) s += D.rect(x + CW1 + 0.6, y + 1, CW1 - 1.6, 15, 'none', 1.6, 'stroke="' + RED + '" stroke-width="1" stroke-dasharray="2 1.300" class="k-glow"'); return s; };
        var kitchen = function () { return cook(17, 116, 1.45, poke % 2 ? 'chew' : 'happy', 'class="k-bob"') + D.line(31, 107, 41, 104, '#3a4152', 1.6) + D.oval(46, 104, 7.4, 2.2, '#3a4152') + '<g class="k-bob" style="animation-duration:1.1s">' + cake(46, 99.4, 10, true) + '</g>' + bubble(8, 73, 46, X.won() ? [r.n + ' pancakes!', 'Coming up!'] : ['How many', 'pancakes?'], 22, 4.6); };
        var storm = function () { // one pancake for every toy on the sign, and the sign says far too many
          var s = '', c, i, n = [14, 20, 11, 5, 6], x = [11, 30, 49, 69, 88], k = 0; for (c = 0; c < 5; c++) { for (i = 0; i < n[c]; i++) { k += 1; s += '<g ' + (fx.calm ? '' : 'class="k-fall" style="animation-delay:' + (i * 0.05 + c * 0.08).toFixed(2) + 's"') + '>' + cake(x[c] + Math.sin(i * 1.7 + c) * 1.6, 121 - i * 3.1, 19, i === n[c] - 1) + '</g>'; } s += toyAt(T(), x[c] + 2, 121 - n[c] * 3.1 - 2.6, 9, 'wow'); } return s + P.ribbon(39, 47, 66, rain + ' pancakes?!', RED, 6.4); };
        var lost = function () { // who was forgotten: they climb out of their box and wave
          var s = '', a, i; BOX.forEach(function (q) { a = boxSpot(q.i); for (i = 0; i < 5; i++) s += toyAt(T(), a[0] - 8 + i * 4, a[1] - 3.4 - (i % 2) * 3.2, 5.4, 'wow', fx.calm ? '' : 'class="k-shake"'); }); return s + (BOX.length || LOOSE.length ? bubble(28, AY - 5 + 15, 44, ['Wait for us!'], 34, 5) : ''); };
        var tree = function () { // the giant tree: one cabin for every truck. Morning, noon, evening, night
          var h = Math.min(4, Math.round(X.index / Math.max(1, X.total - 1) * 4)), sky = [['#8ed3f5', '#fdf3da'], ['#79c6f3', '#dff4fb'], ['#ffc58a', '#fff0cf'], ['#e58c86', '#ffd9a0'], ['#1d2452', '#4b4a94']][h], night = h === 4, g = P.grad(sky), b = P.grad(['#8a5a34', '#b5794a', '#7a4a26'], 'flat'), s = g.def + b.def + D.rect(0, 21, 100, 104, g.url), i, L = M.tree.length;
          if (night) { for (i = 0; i < 40; i++) s += D.circ((i * 37 + 9) % 100, 24 + (i * 23) % 60, 0.3 + (i % 3) * 0.14, '#fff', 'opacity=".85"'); s += P.moon(86, 34, 6); } else s += P.sun(h < 2 ? 14 : 86, 34 + h * 4, 6) + P.cloud(76, 32, 0.8);
          s += D.path('M0 125v-13q30 -8 100 0v13z', night ? '#2f6b4a' : '#7cc05f') + '<path d="M43 118q2 -20 0 -34 -12 -4 -20 -2l-1 -3q12 -3 21 0 1 -16 -1 -28h7q-1 14 1 28 10 -4 24 -3l-1 4q-12 -1 -22 3 0 18 3 35z" fill="' + b.url + '"/>';
          var leaf = night ? ['#25613f', '#2f7249', '#1f5236'] : ['#5fae55', '#74c164', '#4f9c48']; [[50, 40, 17], [30, 46, 14], [70, 46, 14], [16, 62, 12], [84, 60, 12], [40, 30, 11], [61, 31, 11]].forEach(function (c, i) { s += D.circ(c[0], c[1], c[2], leaf[i % 3]); });
          var at = [[22, 81], [76, 78], [50, 61], [21, 55], [79, 52], [50, 40]]; at.slice(0, Math.max(X.total, L)).forEach(function (q, i) { var t = M.tree[i], now = i === L - 1, x = q[0], y = q[1], c = ['#e4572e', '#3f8fd0', '#f2a92e', '#8a5bd6', '#2fa58a', '#e2609a'][i % 6], z = '', j; if (!t) { s += D.rect(x - 10, y, 20, 2, '#a86f3c', 0.8) + D.rect(x - 6, y - 7, 12, 7, 'none', 1, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.6 1.4" opacity=".8"'); return; }
            z += D.rect(x - 12, y, 24, 2.4, '#8a5a34', 0.9) + (HOMES ? D.pic(HOMES[i % HOMES.length], x, y - 8, 17) : D.rect(x - 9.6, y - 12.4, 19.2, 12.4, '#f6dcae', 1) + D.poly([[x - 12, y - 11.6], [x, y - 20], [x + 12, y - 11.6]], c) + D.circ(x, y - 14.6, 1.5, '#fff3c4')); if (!HOMES) for (j = 0; j < 3; j++) z += D.rect(x - 8.6 + j * 6, y - 11, 5.2, 6, night || now ? '#ffe28a' : '#dff4ff', 0.8, 'stroke="' + BROWN + '" stroke-width=".4"') + toyAt(TOYS[t.t % TOYS.length], x - 6 + j * 6, y - 7.6, 4.9, now ? 'wow' : 'hey');
            z += D.rect(x - 7, y - 4.8, 14, 6.6, '#fffdf6', 1.2, 'stroke="' + c + '" stroke-width=".8"') + K.txt(x, y + 0.4, t.n, 5.6, INK); s += '<g ' + (now && !fx.calm ? 'class="k-pop"' : '') + '>' + z + '</g>'; });
          s += P.bunting(18, 92, 64, 9) + cook(13, 119, 1, 'happy', 'class="k-bob"') + (function () { var o = ''; for (i = 0; i < 6; i++) o += cake(32, 112 - i * 1.9, 12, i === 5); return o; }()); return s + D.pic('🐶', 88, 101, 11, 'class="k-bob"'); };
        return {
          draw: function () {
            var s = '', q, a; if (reveal) { if (!tree.svg) tree.svg = tree(); V.set(tree.svg); [tape, card, box].forEach(function (g) { if (g) g.hide(); }); return; }
            if (!X.started()) { V.set('<g ' + (honk % 2 ? 'class="k-shake"' : '') + '>' + truck(4, 50, 66, 32, RED, { who: '🐶' }) + (function () { var o = '', j; for (j = 0; j < 14; j++) o += toyAt(T(), 9 + (j % 7) * 9.2, 76 - Math.floor(j / 7) * 9, 8.6, honk ? 'wow' : 'hey', fx.calm ? '' : 'class="k-bob" style="animation-duration:' + (0.9 + j % 4 * 0.2) + 's"'); return o; }()) + '</g>'); [tape, card, box].forEach(function (g) { if (g) g.hide(); }); return; }
            X.G.help = X.help; var on = !X.won(), see = X.teach || X.help, pk = packing();
            if (box) { a = cur(); if (on && a) { q = boxSpot(a.i); box.setHome(q[0], q[1]); if (!box.el.classList.contains('sk-held')) box.moveTo(q[0], q[1], { jump: true }); box.show(); } else box.hide(); }
            if (count) {
              s += '<g ' + (go ? 'class="k-shake"' : '') + '>' + truck(CX, AY, CW, AH, RED, { who: '🐶', go: go }) + D.rect(CX, AY + bs * 0.94 + 2, CW, 1.3, '#c99a5a') + cargo(BOX, boxSpot, bs, 0, LOOSE, looseSpot, rain ? 'wow' : 'hey') + '</g>' + names(CX + 14 + jig % 2 * 0.8, AY + AH + 2.4, 27, see ? plural(BOX.length, 'box', 'boxes') : 'boxes') + names(CX + 50, AY + AH + 2.4, 27, see && !SEAT.length ? LOOSE.length + ' loose' : 'loose');
              s += rain ? storm() : pk ? openBox() : kitchen(); s += sign();
              if (on && packing() && SEAT.length && !rain) tape.show(); else tape.hide(); if (!tape.el.classList.contains('sk-held')) { tape.setHome(8, ax); tape.moveTo(8, ax, { jump: true }); }
              a = String(d.l).length * CW1; var ok = on && !SEAT.length && (!late() || X.G.packed); if (ok || (X.won() && d.at)) { var hx = d.at ? { zero: SX + 7 + CW1 + a / 2, back: SX + 7 + CW1 * 2 + a / 2, front: SX + 7 - a / 2 }[d.at] : SX + 21, hy = d.at ? SY + 12.1 : 111; card.set({ html: cardPic(d.l > 9 && see && !d.at), w: a, h: 17 }); card.setHome(hx, hy); if (!card.el.classList.contains('sk-held')) card.moveTo(hx, hy, { jump: true }); card.show(); } else card.hide();
              if (!d.at) again += 0.01; X.go(d.at ? [78 + again % 0.05, 112, 40, 12] : null, 'Drive off!');   // the tiny step makes the button move back in after it was away
            } else {
              s += truck(CX, AY, CW, AH, '#2f9e8f', { sad: true }) + P.cloud(90, AY + 1, 0.6, '#c9ced9', 'class="k-bob"') + P.cloud(95, AY - 3, 0.4, '#dfe3ea', 'class="k-bob"') + cargo(BOX, boxSpot, bs, 0, LOOSE, looseSpot, left ? 'wow' : 'hey') + names(CX + 14 + jig % 2 * 0.8, AY + AH + 3, 30, FRIEND + '’s truck');
              s += '<g ' + (go ? 'class="k-shake"' : '') + '>' + truck(CX, BY, CW, BH, '#f2862e', { who: '🐶', go: go }) + D.rect(CX, BY + rackZ * 0.88 + 2, CW, 1.3, '#c99a5a') + cargo(MINE, rackSpot, rackZ, r.cap, RIDE, benchSpot, 'hey') + (RIDE.length ? '' : K.txt(CX + CW / 2, BY + 24, 'the bench', 5, '#c99a5a')) + '</g>' + names(CX + 14, BY + BH + 3, 30, 'Your truck'); if (see) s += names(CX + 52, AY + AH + 3, 28, (BOX.length * 10 + LOOSE.length) + ' toys') + names(CX + 52, BY + BH + 3, 28, (MINE.length * 10 + RIDE.length) + ' toys');
              if (see && on && BOX.length && MINE.length >= r.cap) s += '<g class="k-glow">' + D.rect(CX + 1, BY + 12.8, CW - 2, BH - 14, 'none', 1.6, 'stroke="' + RED + '" stroke-width="1" stroke-dasharray="3 2"') + '</g>'; if (left) s += lost(); X.go(d.b + d.l > 0 ? [50, 116.6, 52, 11] : null, 'Drive off!');
            }
            V.set(s); q = LOOSE[0]; if (q && on && (count ? packing() && SEAT.length < 10 : true)) { a = looseSpot(q.i); hot.show(); hot.moveTo(Math.max(5.4, a[0]), a[1], { jump: true }); } else hot.hide();
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && (!d.moved || (count && !packing()))) || X.help)) return null; var a;
            if (!count) { if (BOX.length) { a = boxSpot(cur().i); return [a[0] + 3, a[1] + 6]; } if (LOOSE.length) { a = looseSpot(LOOSE[0].i); return [a[0] + 3, a[1] + 5]; } return null; }
            if (packing()) { if (SEAT.length === 10) return [13, ax + 4]; a = looseSpot(LOOSE[0].i); return [a[0] + 3, a[1] + 5]; } return d.at === 'zero' ? null : [SX + 24, 117];
          },
          miss: function () {
            fx.shake(st, 1.3);
            if (count) { rain = reads(d); sound('toot'); X.say(d.l > 9 ? 'The sign says ' + rain + '! A box holds ten. Pack ten first!' : 'The sign says ' + rain + '! Lay the ' + d.l + ' ON the zero.'); if (X.solo) X.say('The sign says ' + rain + '. So many pancakes!'); X.later(4600, function () { rain = null; d.at = null; X.say(X.askFor()); }); }
            else { left = true; sound('toot'); var n = BOX.length * 10 + LOOSE.length; X.say(X.solo ? 'Somebody is still over there!' : plural(n, 'toy is', 'toys are') + ' still on ' + FRIEND + '’s truck!'); X.later(4600, function () { left = false; X.say(X.askFor()); }); }
          },
          win: function () {
            var end = X.index === X.total - 1; go = true; M.tree.push({ n: r.n, t: M.kind || 0 }); sound('toot'); fx.boom(st, 'smoke', 4, count ? 64 : 104, { n: 14 }); fx.boom(st, 'star', 50, 60, { n: 18 }); X.say(count ? d.b * 10 + ' and ' + d.l + ' is ' + r.n + '. Off they go!' : r.n + ' toys then, and ' + r.n + ' toys now!');
            X.sk.after(1300, function () { reveal = true; X.draw(); sound('ding'); var at = [[22, 74], [76, 71], [50, 54], [21, 48], [79, 45], [50, 33]][Math.min(5, M.tree.length - 1)]; fx.boom(st, 'confetti', at[0], at[1], { n: 40 }); fx.note(st, at[0], at[1] - 14, 'Home!', '#ffd63b'); if (!X.demo) X.say(end ? 'The whole tree is full. Good night, toys!' : r.n + ' toys, ' + r.n + ' pancakes, one new cabin!'); });
            if (end && !X.demo) fx.finale(X, [RED, SUN, BLUE]);
          }
        };
      }
    });
  });
}());
