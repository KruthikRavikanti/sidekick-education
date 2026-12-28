/* Sidekick game shell: fence. Fence the Farm. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells".
   A farmyard early in the morning. One pen is measured two ways, and the two are easy to mix up, so the hand does two different things:
     around: [w, h]    a white picket fence, one piece for every step round the outside.        trap: 12 for [4, 3] (the squares inside)
     inside: [w, h]    grass, one square for every square inside.                               trap: 14 for [4, 3] (the way round), or 10 (only the edge squares)
   Round 1 is done on the pen itself: pull the fence off its roll all the way round, or paint the grass on with a finger.
   After that the pen is over there and the child gets ready first: pull a straight fence off the roll, or load squares of grass on the truck
   (ten in a row). Then the child lets go and watches: the fence wraps itself round the pen, the truck throws the grass in.
     too short: a hole, and the animals walk out with the farmer's hat     too long: the farmer is fenced in, too
     too little grass: bare ground     too much: grass hats for everybody     just right: they eat and eat and grow very big
   When the trap is the number of edge squares, the animals nap on a blanket in the middle. The middle needs grass, too.
   Round keys: around or inside ([wide, tall], 1 to 8 wide and 1 to 5 tall), trap (1 to 99, not the answer), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), animals (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, PI = Math.PI;
  var INK = '#4a2408', WOOD = '#fff7e6', SHADE = '#cfa873', SIDE = ['#f29a1f', '#3f8fd8', '#f29a1f', '#3f8fd8'];
  var f = function (v) { return Math.round(v * 100) / 100; }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, n1 = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); };

  // the red barn. open: how far the doors stand open, 0 to 1
  var barn = function (x, y, s, open) {
    var r = P.grad(['#e4553f', '#b93426']), t = P.grad(['#7c5a86', '#4c3a63']), o = 2.9 * (1 - (open || 0) * 0.8), door = function (dx, k) { return '<g transform="translate(' + dx + ' 0)"><g class="fn-door">' + D.rect(k < 0 ? 0 : -o, -8.4, o, 8.4, '#c43c2c', 0, 'stroke="#fff3e0" stroke-width=".5"') + (o > 1.5 ? D.path('M' + (k < 0 ? 0 : -o) + ' -8.4l' + o + ' 8.4m0 -8.4l' + -o + ' 8.4', 'none', 'stroke="#fff3e0" stroke-width=".45"') : '') + '</g></g>'; };
    return P.at(x, y, s, r.def + t.def + D.oval(0, 0.2, 13, 1.3, 'rgba(60,25,5,.25)') + '<path d="M-10 0v-11l3.400 -6 6.600 -4 6.600 4 3.400 6v11z" fill="' + r.url + '"/>' + [-7.500, -5, 5, 7.500].map(function (q) { return D.line(q, -0.4, q, -11, '#a42d20', 0.25); }).join('') + '<path d="M-11.500 -10.400l4 -7.300 7.500 -4.500 7.500 4.500 4 7.300 -1.900 .5 -3.400 -6.100 -6.200 -3.700 -6.200 3.700 -3.400 6.100z" fill="' + t.url + '"/>' + D.circ(0, -13.6, 2, '#5a1f16', 'stroke="#fff3e0" stroke-width=".6"') + D.rect(-3.1, -8.6, 6.2, 8.6, '#3d1710', 0) + door(-3.1, -1) + door(3.1, 1) + D.rect(-3.4, -9, 6.8, 0.8, '#fff3e0', 0.2));
  };
  K.look('fence', { world: 'sky|none|0||wood|0', host: '🧑‍🌾', fx: 'thud', art: function (p) {
    var T = p.T, y = p.top + 43, g = P.grad(['#6fc3ea', '#bfe6ee', '#ffe9b8', '#ffd291']), a = P.grad(['#b9d977', '#8fc25a']), b = P.grad(['#9ccf62', '#6fae49']), c = P.grad(['#f3d9a4', '#e6bf82', '#d3a364']), s = g.def + a.def + b.def + c.def, i, x, q;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.glow(20, y - 4, 40, '#fff6cf', 0.95); for (i = 0; i < 14; i++) s += D.poly([[20, y - 4], [20 + 95 * Math.cos(-PI * i / 13), y - 4 + 95 * Math.sin(-PI * i / 13)], [20 + 95 * Math.cos(-PI * (i + 0.45) / 13), y - 4 + 95 * Math.sin(-PI * (i + 0.45) / 13)]], '#fff4c4', 'opacity=".22"');
    s += D.circ(20, y - 5, 7.4, '#fff3b4') + D.circ(20, y - 5, 5.8, '#ffdf6b') + P.cloud(52, p.top - 6, 0.9, '#fff9ee') + P.cloud(84, p.top + 1, 0.7, '#fff9ee');
    s += D.path('M0 ' + (y - 3) + 'Q16 ' + (y - 13) + ' 40 ' + (y - 6) + 'T78 ' + (y - 10) + 'T100 ' + (y - 6) + 'V' + (y + 20) + 'H0z', a.url); for (i = 0; i < 6; i++) s += D.path('M' + (62 + i * 3) + ' ' + (y - 7.4) + 'q-6 6 ' + (-15 + i * 5) + ' 14', 'none', 'stroke="#a7cf66" stroke-width="1.100"');
    [[5, 0.62], [11, 0.5], [71, 0.5], [76, 0.62]].forEach(function (t) { s += P.tree(t[0], y - 4 - t[1] * 4, t[1] * 0.8, '#5fa84a'); }); s += barn(90, y + 1, 0.78);
    s += D.path('M0 ' + (y + 2) + 'Q30 ' + (y - 5) + ' 58 ' + (y + 1) + 'T100 ' + (y - 1) + 'V' + T + 'H0z', b.url) + D.path('M0 ' + (y + 9) + 'Q30 ' + (y + 2.500) + ' 60 ' + (y + 6) + 'T100 ' + (y + 5) + 'V' + T + 'H0z', c.url) + P.grass(0, y + 8.4, 38, '#7db850', 15) + P.grass(56, y + 6.8, 44, '#7db850', 17);
    for (i = 0; i < 44; i++) { x = p.rnd() * 100; q = y + 12 + p.rnd() * (T - y - 14); s += i % 3 ? D.oval(x, q, 0.3 + p.rnd() * 0.6, 0.25 + p.rnd() * 0.2, i % 2 ? '#c99a5c' : '#fae7bf', 'opacity=".8"') : D.path('M' + f(x) + ' ' + f(q) + 'q3 -.6 ' + f(4 + p.rnd() * 5) + ' 0', 'none', 'stroke="#c4935a" stroke-width=".35" opacity=".5"'); }
    return s + P.grass(0, T - 0.6, 100, '#7fae48', 40);
  } });

  // the farmer, feet at (x, y), 15 tall. up: arms in the air. hat: false when somebody took it
  var farmer = function (x, y, s, up, hat, wow) {
    var o = P.grad(['#5a93c9', '#35689f']), arm = up ? '<path d="M-3.200 -7.800l-2.600 -4M3.200 -7.800l2.600 -4" stroke="#d8493a" stroke-width="1.700" stroke-linecap="round"/><circle cx="-6" cy="-12.200" r=".95" fill="#f3c092"/><circle cx="6" cy="-12.200" r=".95" fill="#f3c092"/>' : '<path d="M-3.300 -7.600l-1.600 3.600M3.300 -7.600l1.600 3.600" stroke="#d8493a" stroke-width="1.700" stroke-linecap="round"/><circle cx="-5" cy="-3.600" r=".9" fill="#f3c092"/><circle cx="5" cy="-3.600" r=".9" fill="#f3c092"/>';
    return P.at(x, y, s, o.def + D.oval(0, 0.1, 4.6, 0.9, 'rgba(60,25,5,.28)') + arm + '<path d="M-3 0v-3.600h2.500v3.600zM.5 0v-3.600h2.500v3.600z" fill="#35689f"/><path d="M-3.300 -.9h3v1.200h-3.300zM.3 -.9h3l.3 1.200h-3.300z" fill="#5a3218"/><path d="M-3.300 -8.400h6.600v5.400h-6.600z" fill="#d8493a"/><path d="M-3.200 -6.600h6.400l.2 4.200h-6.800z" fill="' + o.url + '"/><path d="M-2 -8.500v2.200M2 -8.500v2.200" stroke="#35689f" stroke-width=".9"/><circle cx="0" cy="-10.800" r="3" fill="#f3c092"/><circle cx="-1.100" cy="-10.800" r=".4" fill="#3b2114"/><circle cx="1.100" cy="-10.800" r=".4" fill="#3b2114"/>' + (wow ? '<ellipse cx="0" cy="-9.300" rx=".6" ry=".8" fill="#8c2f3c"/>' : '<path d="M-1 -9.700q1 .9 2 0" fill="none" stroke="#8c2f3c" stroke-width=".45" stroke-linecap="round"/>') + '<path d="M-3 -11.400q.4 -2.600 3 -2.600t3 2.600q-3 -1.200 -6 0z" fill="#8a5a2c"/>' + (hat === false ? '<path d="M-1 -13.800l-.6 -1.500M.2 -13.900v-1.700M1.300 -13.700l.7 -1.400" stroke="#8a5a2c" stroke-width=".45" stroke-linecap="round"/>' : straw(0, -12.6, 1)));
  };
  var straw = function (x, y, s) { return P.at(x, y, s, '<ellipse cx="0" cy="0" rx="4.400" ry="1" fill="#dba93f"/><path d="M-2.300 -.1q.2 -2.900 2.300 -2.900t2.300 2.900q-2.300 .8 -4.600 0z" fill="#f4cd6c"/><path d="M-2.300 -.6q2.300 .8 4.600 0v.7q-2.300 .7 -4.600 0z" fill="#d8493a"/>'); };
  // squares of grass, 10 by 10, drawn once and used many times
  var TURF = '<defs>' + [['fnA', '#8fdc62', '#6cc04a'], ['fnB', '#7ccd54', '#59ad40']].map(function (c, i) { return '<linearGradient id="' + c[0] + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient><g id="' + c[0] + '"><rect x=".25" y=".9" width="9.500" height="9.100" rx="1.500" fill="#7a4d27"/><rect x=".25" y=".2" width="9.500" height="8.800" rx="1.500" fill="url(#' + c[0] + 'g)"/><path d="M1.600 3.800q-.1 -1.300 .5 -2.100 0 1.200 .3 2.100zM2.600 3.900q.2 -1.400 1.100 -2 -.4 1 -.4 2zM6.700 7.600q-.1 -1.300 .5 -2.100 0 1.200 .3 2.100zM7.700 7.700q.2 -1.400 1.100 -2 -.4 1 -.4 2zM2.300 8q0 -1.100 .5 -1.800 .1 1 .3 1.800z" fill="' + (i ? '#3f8f33' : '#4fa53c') + '"/>' + (i ? '' : '<circle cx="7.200" cy="2.700" r=".55" fill="#ffffff"/><circle cx="7.200" cy="2.700" r=".22" fill="#ffd23f"/>') + '</g>'; }).join('') + '</defs>';
  var turf = function (x, y, s, alt, more) { var u = '<use href="#fn' + (alt ? 'B' : 'A') + '" transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + Math.round(s * 100) / 1000 + ')"/>'; return more ? '<g ' + more + '>' + u + '</g>' : u; };
  // one piece of picket fence, from post to post. H: how tall. Lying across it shows its pickets, going up it is seen from the end
  var piece = function (x1, y1, x2, y2, H, c, more) {
    var s = '', i, L, w; if (Math.abs(y1 - y2) < 0.01) { var a = Math.min(x1, x2); L = Math.abs(x2 - x1); var np = L > 6.4 ? 3 : 1; w = L / np; s = D.rect(a, y1 - H * 0.72, L, H * 0.16, SHADE) + D.rect(a, y1 - H * 0.34, L, H * 0.16, SHADE); for (i = 0; i < np; i++) s += '<path d="M' + f(a + w * (i + 0.17)) + ' ' + f(y1) + 'v' + f(-H * 0.82) + 'l' + f(w * 0.33) + ' ' + f(-H * 0.18) + 'l' + f(w * 0.33) + ' ' + f(H * 0.18) + 'v' + f(H * 0.82) + 'z" fill="' + c + '" stroke="' + SHADE + '" stroke-width=".22"/>'; s += D.line(a, y1, a, y1 - H * 0.9, '#a87b45', Math.min(0.6, L * 0.14)); }
    else { var t = Math.min(y1, y2); L = Math.abs(y2 - y1); s = D.rect(x1 - 0.35, t - H * 0.6, 0.7, L, SHADE); for (i = 1; i <= 3; i++) s += '<path d="M' + f(x1 - 0.7) + ' ' + f(t + L * i / 3) + 'v' + f(-H * 0.8) + 'l.7 ' + f(-H * 0.2) + ' .7 ' + f(H * 0.2) + 'v' + f(H * 0.8) + 'z" fill="' + c + '" stroke="' + SHADE + '" stroke-width=".22"/>'; } return '<g ' + (more || '') + '>' + s + '</g>';
  };
  var post = function (x, y, H) { return D.rect(x - 0.9, y - H * 1.05, 1.8, H * 1.05 + 0.3, WOOD, 0.4, 'stroke="' + SHADE + '" stroke-width=".3"') + D.circ(x, y - H * 1.15, 1.15, '#ffd45c', 'stroke="#c98a2b" stroke-width=".3"'); };
  // a roll of fence, seen from the end
  var roll = function (x, y, r) { var i, s = D.oval(x, y + r, r * 1.05, r * 0.22, 'rgba(60,25,5,.28)') + D.circ(x, y, r, SHADE) + D.circ(x, y, r * 0.93, WOOD); for (i = 0; i < 12; i++) s += D.line(x + r * 0.72 * Math.cos(i * PI / 6), y + r * 0.72 * Math.sin(i * PI / 6), x + r * 0.95 * Math.cos(i * PI / 6), y + r * 0.95 * Math.sin(i * PI / 6), SHADE, 0.5); return s + D.circ(x, y, r * 0.68, SHADE) + D.circ(x, y, r * 0.6, '#f7e6c4') + D.circ(x, y, r * 0.3, SHADE) + D.circ(x, y, r * 0.17, '#8a5a2c'); };
  var NOISE = { '🐑': 'Baa!', '🐖': 'Oink!', '🐄': 'Moo!', '🐓': 'Cluck!', '🐐': 'Meh!', '🦆': 'Quack!' };
  var bubble = function (x, y, t, c, big) { var s = big || 5.4, w = String(t).length * s * 0.62 + 4; return D.rect(x - w / 2, y - s * 0.8, w, s * 1.6, c || '#ff8a3d', s * 0.75, 'stroke="#ffffff" stroke-width=".8"') + K.txt(x, y + s * 0.36, t, s, '#ffffff'); };
  var sign = function (x, y, t, c) { return D.rect(x - 4.2, y - 3.1, 8.4, 6.8, '#8a5a2c', 1.4) + D.rect(x - 4.2, y - 3.5, 8.4, 6.6, c || '#ffe9bf', 1.4, 'stroke="#8a5a2c" stroke-width=".5"') + K.txt(x, y + 1.7, t, 5.2, c ? '#ffffff' : INK); };

  // on the pen itself (round 1), or ready first and then watch
  var bare = function (r) { return r.w * r.h <= 36 && (r.around ? r.trap < r.ans : r.trap < r.ans || r.trap === 2 * (r.w + r.h)); }, onPen = function (G) { return G.index === 0 && !G.solo && (G.demo ? G.memo.pen !== false : bare(G.r)); };
  // the order in which squares are covered: row by row. With a nap in the middle the edge comes first, so the slip leaves the middle bare
  var order = function (r) { var a = [], b = [], x, y; for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++) (r.nap && x > 0 && y > 0 && x < r.w - 1 && y < r.h - 1 ? b : a).push([x, y]); return a.concat(b); };
  var sum = function (r) { return r.w + ' + ' + r.h + ' + ' + r.w + ' + ' + r.h; };

  S.shell.add('fence', function (spec) {
    return K.build('fence', spec, {
      picks: ['🐑', '🐖', '🐄', '🐓', '🐐', '🦆'], pickKey: 'animals', pickLabel: 'This animal for the farm', lines: ['Pick an animal!', 'Knock on the barn 3 times!'], intro: 'Pick an animal. Then knock on the barn!', host: '🧑‍🌾', emoji: '🐑', hostLabel: 'The farmer', done: 'What a farm!', last: 'Last pen. You can do it!', askSize: 4.3, cheerAt: [50, 34], finale: 4700,
      read: function (o, name) {
        var around = Array.isArray(o.around), q = around ? o.around : o.inside, r; if (!Array.isArray(q) || q.length !== 2 || !int(q[0], 1, 8) || !int(q[1], 1, 5)) fail('fence', name + ' needs `around`: [wide, tall] or `inside`: [wide, tall], up to 8 wide and 5 tall');
        r = { around: around, w: q[0], h: q[1], ans: around ? 2 * (q[0] + q[1]) : q[0] * q[1], trap: +o.trap }; if (!int(r.trap, 1, 99) || r.trap === r.ans) fail('fence', name + ' needs a `trap` from 1 to 99 that is not the answer');
        r.nap = !around && r.w > 2 && r.h > 2 && r.trap === 2 * (r.w + r.h) - 4; return r;
      },
      like: function (r) { return r.around ? 'around' : r.nap ? 'nap' : 'inside'; },
      data: function (G) { if (G.index === 0 && !G.demo && !G.solo) G.memo.pen = bare(G.r); return { n: 0, cells: [], out: [] }; },
      say: function (G) { var r = G.r; return r.around ? (onPen(G) ? 'Pull the fence all the way round.' : 'Pull the fence off the roll.') : onPen(G) ? 'Paint the grass with your finger.' : 'Load the truck. Then watch!'; },
      ask: function (G) {
        var r = G.r, i = G.index % 5; if (r.around) return onPen(G) ? 'They want out! Pull the fence all the way round.' : ['', 'Oops, they ate the old fence! How long is the new one?', 'They learned to jump! How much fence goes all the way round?', 'Their cousins move in. How much fence goes all the way round?', 'The biggest party pen! How much fence goes all the way round?'][i || 4];
        if (r.nap) return onPen(G) ? 'Lunch time! Put grass on every square.' : ['', 'Nap time! How many squares, with the ones you cannot see?', 'Shh, they snore! How many squares are there in all?', 'How many squares does the whole pen need?', 'Fill the whole pen! How many squares of grass?'][i || 4];
        return onPen(G) ? 'Lunch time! Put grass on every square.' : ['', 'They ate it all! How many squares fill this pen?', 'Still hungry! How many squares fill this pen?', 'Breakfast for the big herd! How many squares?', 'Dinner time! How many squares fill this pen?'][i || 4];
      },
      action: function (G) { return G.r.around ? (onPen(G) ? 'Shut the gate!' : 'Wrap it round!') : onPen(G) ? 'Munch!' : 'Throw it in!'; },
      win: function (G) { var r = G.r; return r.around ? 'All the way round: ' + sum(r) + ' = ' + r.ans + '.' : n1(r.h, 'row') + ' of ' + r.w + '. ' + r.h + ' × ' + r.w + ' = ' + r.ans + (r.nap ? ' squares, the middle too.' : ' squares.'); },
      why: function (G) { var r = G.r; return r.around ? 'Fence goes round the outside. Add all four sides.' : r.nap ? 'The middle squares need grass, too. Count every row.' : 'Grass covers the inside. Count one row, then all the rows.'; },
      how: function (G) {
        var r = G.r; if (r.around) return onPen(G) ? ['Pull the roll along the top.', { at: 1, say: 'Down the side, all the way round.' }] : ['Pull the fence off the roll.', { at: 1, say: 'One piece for every step round the pen.' }];
        return onPen(G) ? (r.nap ? ['Look under the blanket: bare ground!', { at: 1, say: 'Paint every row with your finger.' }] : ['Paint grass with your finger, row by row.', { at: 1, say: 'Every square needs grass.' }]) : ['Slide over the truck to load squares of grass.', { at: 1, say: 'One for every square in the pen.' }];
      },
      lesson: function (G) {
        var r = G.r, e = r.nap ? 1 : 0, rug = 'Look under the blanket. That needs grass, too!', by = [], i; for (i = 1; i <= r.h; i++) by.push(i * r.w);
        if (r.around) return ['Along the top: ' + r.w + '.', { at: 1, say: 'Down the side: ' + r.h + ' more.' }, { at: 2, say: 'The other two sides match: ' + r.w + ' and ' + r.h + '.' }, { at: 4, say: sum(r) + ' = ' + r.ans + '. The inside does not count.' }];
        return (e ? [rug] : []).concat([e ? { at: 1, say: 'One row has ' + r.w + ' squares.' } : 'One row has ' + r.w + ' squares.', { at: 1 + e, say: 'The next row has ' + r.w + ' more. All rows are the same.' }, { at: r.h + e, say: n1(r.h, 'row') + ': ' + by.join(', ') + '. So ' + r.h + ' × ' + r.w + ' = ' + r.ans + '.' }]);
      },
      steps: function (G, slip) {
        var r = G.r, v = slip ? r.trap : r.ans, out = [], i, g = geo(r, onPen(G)), q, z;
        if (onPen(G)) {
          if (r.around) { if (G.demo) for (i = 0, z = 0; i < 4; i++) { q = g.at(z); z += i % 2 ? r.h : r.w; out.push({ tap: 'lay', show: q.concat(g.at(z)) }); } else for (i = 0; i < v; i++) out.push({ tap: 'lay' }); return out; }
          if (G.demo) { if (r.nap) out.push({ tap: 'rug' }); for (i = 0; i < r.h; i++) out.push({ tap: 'c' + i * r.w, show: [g.x, g.y + (i + 0.6) * g.c, g.x + g.W, g.y + (i + 0.6) * g.c] }); return out; }
          if (slip && r.trap === 2 * (r.w + r.h)) { for (i = 0; i < v; i++) out.push({ tap: 'o' + i }); return out; }
          order(r).slice(0, v).forEach(function (c) { out.push({ tap: 'c' + (c[1] * r.w + c[0]) }); }); return out;
        }
        if (!G.demo) return [{ tap: (r.around ? 'f' : 't') + v }]; if (r.around) { for (i = 0, z = 0; i < 4; i++) { q = z; z += i % 2 ? r.h : r.w; out.push({ tap: 'f' + z, show: [g.sx + q * g.s, g.sy - 3, g.sx + z * g.s, g.sy - 3] }); } return out; }
        if (r.nap) out.push({ tap: 'rug' }); for (i = 1; i <= r.h; i++) out.push({ tap: 't' + i * r.w }); return out;
      },
      check: function (r, d) { return r.around ? d.n === r.ans : d.n === r.ans && !d.out.length; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) { return scene(X); }
    });
  });

  // where everything is. (x, y) is the top left corner of the pen, c one step, W and H its size. at(i): the place i steps along the outside
  var geo = function (r, pen) {
    var c = r.around ? (pen ? Math.min(15.5, 62 / r.w, 40 / r.h) : Math.min(12.5, 60 / r.w, 34 / r.h)) : pen ? Math.min(13, 84 / (r.w + 2), 60 / (r.h + 2)) : Math.min(11.5, 60 / r.w, 34 / r.h), g = { c: c, W: r.w * c, H: r.h * c, F: r.around ? Math.min(5, c * 0.42) : Math.min(3.4, c * 0.3) }, w = r.w, h = r.h;
    g.x = 53 - g.W / 2; g.y = (pen ? (r.around ? 80 : 77.5) : 72) - g.H / 2;
    g.at = function (i) { return i <= w ? [g.x + i * c, g.y] : i <= w + h ? [g.x + g.W, g.y + (i - w) * c] : i <= 2 * w + h ? [g.x + g.W - (i - w - h) * c, g.y + g.H] : [g.x, g.y + g.H - (i - 2 * w - h) * c]; };
    g.top = Math.max(r.ans, r.trap); if (r.around) { g.N = g.top + 3; g.s = Math.min(6, 82 / g.N); g.sx = 13; g.sy = 116; } else { g.R = lim(Math.ceil((g.top + 1) / 10), 3, 10); g.rh = Math.min(6.4, 25.6 / g.R); g.cw = 7.6; g.bx = 17.4; g.by = 116; }
    return g;
  };

  var scene = function (X) {
    var r = X.r, d = X.d, st = X.stage, pen = onPen(X.G), g = geo(r, pen), w = r.w, h = r.h, c = g.c, Z = 2 * (w + h), ORD = order(r), job = 0, act = null, rug = r.nap, popAt = 0, hat = true, wow = false, up = false, eaten = 0, last = -1;
    var FAR = K.view(X, 0, 24, 100, 30, 3, true), BACK = K.view(X, 0, 40, 100, 84, 3), FRONT = K.view(X, 0, 26, 100, 98, 7), AIR = K.view(X, 0, 26, 100, 98, 8), FX0 = pen && !r.around ? 6 : 7.5, FY0 = pen ? (r.around ? 92 : 62) : 86;
    var run = function (ms, step, done, still) { var mine = job; still = still || function () { return mine === job; }; if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, tick = function (t) { if (!st.el.isConnected || !still()) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
    var wait = function (ms, fn) { var mine = job; X.sk.after(ms, function () { if (mine === job && st.el.isConnected) fn(); }); };
    var help = function () { return X.teach >= 2 || X.help || X.won(); };

    /* ---- the animals: real pictures that can walk, hop, turn and grow */
    var herd = [0, 1, 2].map(function (i) { var sp = st.sprite({ html: '<div style="width:100%;height:100%;display:grid;place-items:center;font-size:8.2cqw;line-height:1">' + X.pick() + '</div>', w: 9.6, h: 9.6, x: 50, y: 80, z: 5, hidden: true, label: 'A farm animal' }); sp.el.style.pointerEvents = 'none'; sp.el.style.transition = 'opacity .2s'; return { sp: sp, i: i, x: 50, y: 80, k: 1, z: 5 }; });
    var cap = st.sprite({ html: '<svg viewBox="-5 -4 10 6">' + straw(0, 0, 1) + '</svg>', w: 10, h: 6, x: 50, y: 50, z: 10, hidden: true, label: 'The hat of the farmer' }); cap.el.style.pointerEvents = 'none'; cap.el.style.transition = 'none';
    var put = function (a, x, y, o) { o = o || {}; a.x = x; a.y = y; if (o.k != null) a.k = o.k; if (o.flip != null) a.flip = o.flip; if (o.turn != null) a.turn = o.turn; if (o.z != null) { a.z = o.z; a.sp.el.style.zIndex = o.z; } a.sp.x = x; a.sp.y = y; a.sp.el.style.setProperty('--x', f(x)); a.sp.el.style.setProperty('--y', f(y)); a.sp.el.style.setProperty('--k', f(a.k)); var q = a.sp.el.firstChild; if (q) q.style.transform = (a.flip ? 'scaleX(-1) ' : '') + 'rotate(' + f(a.turn || 0) + 'deg)'; if (a.cap) { cap.el.style.setProperty('--x', f(x + (a.flip ? 2.4 : -2.4) * a.k)); cap.el.style.setProperty('--y', f(y - 4.8 * a.k)); } };
    var go = function (a, pts, ms, o) { o = o || {}; var mine = a.way = (a.way || 0) + 1, L = [], tot = 0, from = [[a.x, a.y]].concat(pts), i; for (i = 1; i < from.length; i++) { L.push(Math.hypot(from[i][0] - from[i - 1][0], from[i][1] - from[i - 1][1]) || 0.01); tot += L[i - 1]; } var hops = o.hops || Math.max(1, Math.round(tot / 9)), k0 = a.k; a.sp.show(); run(ms, function (k) { var q = k * tot, j = 0; while (j < L.length - 1 && q > L[j]) { q -= L[j]; j += 1; } var e = q / L[j], A = from[j], B = from[j + 1], x = A[0] + (B[0] - A[0]) * e; if (Math.abs(B[0] - A[0]) > 1) a.flip = B[0] > A[0]; put(a, x, A[1] + (B[1] - A[1]) * e - Math.abs(Math.sin(k * hops * PI)) * (o.high == null ? 3 : o.high), { k: o.k ? k0 + (o.k - k0) * k : null, turn: k < 1 ? Math.sin(k * hops * 2 * PI) * 7 : 0 }); }, o.then, function () { return mine === a.way; }); };
    var home = function (i) { var q; if (r.around) { q = [[0.26, 0.66], [0.74, 0.5], [0.5, 0.82]][i]; return [g.x + g.W * q[0], g.y + g.H * q[1] - 2]; } if (rug) return [g.x + c + (g.W - 2 * c) * (0.5 + (i - 1) * (w > 4 ? 0.32 : 0.27)), g.y + g.H / 2 + (h > 3 ? [-1.6, 3, -1.6][i] : [0, -1.4, 0][i])]; return pen ? [28 + i * 24, 114] : [Math.min(95, g.x + g.W + 8.4), g.y + g.H * 0.5 + (i - 1) * 11.5]; };
    var size = r.around ? Math.min(1.1, c * 0.105) : rug ? Math.min(1.15, (w - 2) * c / 22 + 0.35) : 1, settle = function () { herd.forEach(function (a, i) { var q = home(i); a.way = (a.way || 0) + 1; a.sp.el.firstChild.innerHTML = X.pick(); a.sp.show(); put(a, q[0], q[1], { k: size, turn: rug ? (i === 1 ? -14 : 10) : 0, flip: !r.around && !rug && !pen ? false : i === 0, z: 5 }); }); };
    if (X.started()) settle();

    /* ---- drawing */
    var num = function () { return d.n; };
    var farm = function () { var s = '', l = X.memo.farm || []; l.forEach(function (q, i) { var a = Math.min(1.9, 10.4 / q.w), x = 31 + i * 12.4 - q.w * a / 2, y = 42.6 - q.h * a - (i % 2) * 2, j; s += D.rect(x - 0.3, y - 0.3, q.w * a + 0.6, q.h * a + 0.6, '#79c850', 0.3); for (j = 0; j <= q.w; j++) s += D.line(x + j * a, y + q.h * a + 0.2, x + j * a, y + q.h * a - 1.3, WOOD, 0.32) + D.line(x + j * a, y + 0.2, x + j * a, y - 1.1, WOOD, 0.32); s += D.line(x, y + q.h * a - 0.6, x + q.w * a, y + q.h * a - 0.6, WOOD, 0.4) + D.line(x, y - 0.4, x + q.w * a, y - 0.4, WOOD, 0.4) + D.line(x, y, x, y + q.h * a, WOOD, 0.4) + D.line(x + q.w * a, y, x + q.w * a, y + q.h * a, WOOD, 0.4) + D.pic(q.e, x + q.w * a / 2, y + q.h * a / 2 - 1.6, 5); }); return s; };
    var fresh = function (v) { return v === last && Date.now() - popAt < 380 ? 'class="k-pop"' : ''; }, ground = function () {
      var s = TURF, i, x, y, m = P.grad(['#a9764a', '#8a5a34']), on = {}, tick = X.teach >= 1 || X.help || X.won() || pen; s += m.def + D.rect(g.x - 1.2, g.y - 0.6, g.W + 2.4, g.H + 2.2, 'rgba(90,45,10,.3)', 1.6) + D.rect(g.x, g.y, g.W, g.H, r.around ? '#8ecb5c' : m.url, 0.4);
      if (r.around) for (i = 0; i < w * h; i++) { x = i % w; y = Math.floor(i / w); if ((x + y) % 2) s += D.rect(g.x + x * c, g.y + y * c, c, c, '#a5da6e'); } else for (i = 0; i < 26; i++) s += D.oval(g.x + 1 + (i * 37 % 100) / 100 * (g.W - 2), g.y + 1 + (i * 61 % 100) / 100 * (g.H - 2), 0.5, 0.28, i % 2 ? '#c4935f' : '#74481f', 'opacity=".7"');
      var full = r.around ? [] : pen ? d.cells : act && act.laid ? ORD.slice(0, Math.min(r.ans, act.laid)).map(function (q) { return q[1] * w + q[0]; }) : []; full.forEach(function (v, k) { on[v] = k + 1; });
      if (!r.around) { if (tick) for (i = 0; i < w * h; i++) s += D.rect(g.x + (i % w) * c + 0.5, g.y + Math.floor(i / w) * c + 0.5, c - 1, c - 1, 'none', 1, 'stroke="#f0cf9f" stroke-width=".35" stroke-dasharray="1 .9" opacity=".8"'); else { for (i = 1; i < w; i++) s += D.line(g.x + i * c, g.y, g.x + i * c, g.y + 1.6, '#f0cf9f', 0.4) + D.line(g.x + i * c, g.y + g.H, g.x + i * c, g.y + g.H - 1.6, '#f0cf9f', 0.4); for (i = 1; i < h; i++) s += D.line(g.x, g.y + i * c, g.x + 1.6, g.y + i * c, '#f0cf9f', 0.4) + D.line(g.x + g.W, g.y + i * c, g.x + g.W - 1.6, g.y + i * c, '#f0cf9f', 0.4); } }
      for (i = 0; i < w * h; i++) if (on[i]) { x = g.x + (i % w) * c; y = g.y + Math.floor(i / w) * c; if (eaten && ORD.map(function (q) { return q[1] * w + q[0]; }).indexOf(i) < eaten) { s += D.path('M' + f(x + c * 0.2) + ' ' + f(y + c * 0.8) + 'v-1M' + f(x + c * 0.5) + ' ' + f(y + c * 0.7) + 'v-1M' + f(x + c * 0.8) + ' ' + f(y + c * 0.85) + 'v-1', 'none', 'stroke="#8fcf62" stroke-width=".6"'); continue; } s += turf(x, y, c, (i % w + Math.floor(i / w)) % 2, fresh(i)); if (pen && !eaten) s += K.txt(x + c / 2, y + c * 0.57, on[i], c * 0.4, '#2f6b25'); }
      if (act && act.miss && !r.around) for (i = 0; i < w * h; i++) if (!on[i]) s += D.rect(g.x + (i % w) * c + 0.7, g.y + Math.floor(i / w) * c + 0.7, c - 1.4, c - 1.4, 'rgba(255,240,220,.18)', 1.2, 'stroke="#ff6b4a" stroke-width=".8" stroke-dasharray="1.600 1.200" class="k-glow"');
      d.out.forEach(function (v) { var q = ring(v); s += turf(q[0], q[1], c, v % 2, fresh(v + 1000)); });
      // the ghost of the answer, in a lesson and after a miss: what the load on the truck will cover
      if (!pen && !r.around && !act && X.demo) ORD.slice(0, d.n).forEach(function (q) { s += turf(g.x + q[0] * c, g.y + q[1] * c, c, (q[0] + q[1]) % 2, 'opacity=".55"'); });
      if (rug) { var a = P.grad(['#ff9aa8', '#ef6a83']), X0 = g.x + c + 0.5, Y0 = g.y + c + 0.5, WW = g.W - 2 * c - 1, HH = g.H - 2 * c - 1; s += a.def + D.rect(X0 + 0.4, Y0 + 0.9, WW, HH, 'rgba(60,25,5,.35)', 1.4) + D.rect(X0, Y0, WW, HH, a.url, 1.4) + D.rect(X0 + 1, Y0 + 1, WW - 2, HH - 2, 'none', 1, 'stroke="#fff2d8" stroke-width=".5" stroke-dasharray="1.400 1"'); }
      return s;
    };
    // the pieces that stand, i from a to b. back: the ones that belong under the animals
    var stand = function (n, back) { var s = '', i, a, b, side, tint = help() && !X.won(); for (i = 0; i < n; i++) { side = i < w ? 0 : i < w + h ? 1 : i < 2 * w + h ? 2 : 3; if (back === (side === 2)) continue; a = g.at(i); b = g.at(i + 1); s += piece(a[0], a[1], b[0], b[1], g.F, tint ? P.light(SIDE[side], 0.55) : WOOD, pen ? fresh(i) : ''); } return s; };
    var trace = function (n) { var s = '', i, a, b; for (i = n; i < Z; i++) { a = g.at(i); b = g.at(i + 1); s += D.line(a[0], a[1], b[0], b[1], '#ffffff', 0.9, 'stroke-dasharray=".1 1.700" opacity=".95"'); } return s; };
    var back = function () {
      var s = ground(), n = r.around ? (pen ? d.n : act && act.up ? Math.min(Z, d.n) : 0) : Z; if (r.around) { s += trace(n); if (X.demo && !pen && !act) s += '<g opacity=".6">' + stand(Math.min(Z, d.n), true) + '</g>'; }
      s += stand(n, true); if (!r.around || n > 0) s += post(g.x, g.y, g.F); if (n >= w) s += post(g.x + g.W, g.y, g.F); return s;
    };
    var labels = function () { var s = '', all = help(), t = r.around && all, y = g.y - g.F - 4.4, L = pen && !r.around ? c + 2 : 0; if (!r.around && pen) y = g.y - 3.4; s += sign(g.x + g.W / 2, y, w, t ? SIDE[0] : null) + sign(g.x - 5.2, g.y + g.H / 2, h, t ? SIDE[1] : null); if (all && r.around) s += sign(g.x + g.W / 2, g.y + g.H + 5, w, SIDE[2]) + sign(g.x + g.W + 5.2, g.y + g.H / 2, h, SIDE[3]); return s; };
    var front = function () {
      var s = TURF, n = r.around ? (pen ? d.n : act && act.up ? Math.min(Z, d.n) : 0) : Z, i, q, x; if (X.demo && r.around && !pen && !act) s += '<g opacity=".6">' + stand(Math.min(Z, d.n), false) + '</g>';
      s += stand(n, false); if (n >= w + h) s += post(g.x + g.W, g.y + g.H, g.F); if (n >= 2 * w + h) s += post(g.x, g.y + g.H, g.F); s += farmer(FX0, FY0, 1.22, up, hat, wow); s += labels(); if (rug && !act) for (i = 0; i < 3; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.7 + 's">' + D.text(g.x + g.W / 2 + 6 + i * 3.4, g.y + g.H / 2 - 5 - i * 3, 'z', 3.4 + i * 1.1, '#5b6fc4') + '</g>';
      if (r.around && act && act.up && d.n < Z) for (i = d.n; i < Z; i++) { q = g.at(i); x = g.at(i + 1); s += D.line(q[0], q[1], x[0], x[1], '#e8321f', 1.7, 'stroke-dasharray="1.600 1.900" class="k-glow"'); }
      if (r.around && pen) { q = g.at(d.n); if (!X.won()) { s += roll(q[0], q[1] - 0.4, 6.6) + bubble(q[0] + (q[0] > 80 ? -10 : 0), q[1] - 10.8, d.n); if (d.n < Z && X.teach >= 1) { x = g.at(d.n + 1); var a = Math.atan2(x[1] - q[1], x[0] - q[0]); s += '<g class="k-glow">' + D.arrow(q[0] + Math.cos(a) * 8, q[1] + Math.sin(a) * 8, q[0] + Math.cos(a) * 16, q[1] + Math.sin(a) * 16, '#ff7a2f', 1.5) + '</g>'; } } s += tally(); }
      if (!pen && act && (r.around ? act.up : act.laid)) s += r.around ? tally() : '';
      if (!r.around && pen && !eaten) s += tally();
      return s + (pen ? '' : r.around ? strip() : truck());
    };
    // the sum grows with the work: 4 + 3 + ...
    var tally = function () { var a = [], i, left = Math.min(d.n, r.around ? Z : r.ans), t = r.around ? [w, h, w, h] : null, rows = 0; if (r.around) { for (i = 0; i < 4 && left > 0; i++) { a.push(Math.min(left, t[i])); left -= t[i]; } } else for (i = 0; i < h; i++) { rows = 0; for (var j = 0; j < w; j++) if (d.cells.indexOf(i * w + j) >= 0) rows += 1; if (rows) a.push(rows); } if (!a.length) return ''; var s = a.join(' + ') + (a.length > 1 && (d.n === r.ans || !pen) ? ' = ' + Math.min(d.n, r.ans) : '') + (r.around && d.n > Z ? ' and ' + (d.n - Z) + ' more' : ''), W = Math.max(20, s.length * 3 + 7), y = r.around ? (pen ? 116.500 : 107) : Math.min(118.500, g.y + g.H + 8); if (!r.around && !X.won() && d.n < r.ans) return ''; return D.rect(50 - W / 2, y - 4.4, W, 8.8, '#245a3e', 3, 'stroke="#c98a52" stroke-width=".9"') + K.txt(50, y + 1.9, s, 5.2, '#ffd45c'); };
    // a straight fence off the roll. The colors are the four sides of the pen
    var strip = function () {
      var s = '', i, n = act ? 0 : d.n, y = g.sy, e = g.sx + n * g.s, side, tint = X.demo || X.help || X.teach >= 1; s += D.rect(0, y + 1.6, 100, 7, '#e2b878', 0, 'opacity=".75"') + D.rect(g.sx - 1, y + 0.4, g.N * g.s + 3, 1.6, '#c4935a', 0.8, 'opacity=".55"'); for (i = 0; i <= g.N; i++) s += D.line(g.sx + i * g.s, y + 0.6, g.sx + i * g.s, y + (i % 5 ? 1.7 : 2.6), '#8a5a2c', i % 5 ? 0.25 : 0.5) + (i % 5 || !i ? '' : K.txt(g.sx + i * g.s, y + 6.4, i, 3.5, INK));
      if (act) return s; for (i = 0; i < n; i++) { side = i < w ? 0 : i < w + h ? 1 : i < 2 * w + h ? 2 : i < Z ? 3 : -1; s += piece(g.sx + i * g.s, y, g.sx + (i + 1) * g.s, y, 7, tint && side >= 0 ? P.light(SIDE[side], 0.5) : WOOD); }
      if (X.demo || X.help) { var m = [w, h, w, h], z = 0; for (i = 0; i < 4 && z < n; i++) { var L = Math.min(m[i], n - z); s += K.txt(g.sx + (z + L / 2) * g.s, y - 8.6, L, 4.2, P.dark(SIDE[i], 0.3)); z += m[i]; } }
      s += roll(6.6, y - 5.4, 6.4 - Math.min(2, n * 0.07)) + (n ? D.rect(e - 0.9, y - 8.4, 1.8, 8.6, '#ffd45c', 0.6, 'stroke="#c98a2b" stroke-width=".35"') : '') + (n ? bubble(lim(e, 8, 93), y - (X.demo || X.help ? 16 : 13), n) : '');
      if (!d.moved && !X.won()) s += '<g class="k-glow">' + D.arrow(17, y - 4.4, 34, y - 4.4, '#ff7a2f', 1.6) + '</g>'; return s;
    };
    // the truck: ten squares in a row on the bed, the first row at the bottom
    var slot = function (i) { return [g.bx + (i % 10) * g.cw, g.by - (Math.floor(i / 10) + 1) * g.rh]; };
    var truck = function () {
      var s = '', i, q, n = act ? 0 : d.n, H = g.R * g.rh, red = P.grad(['#ff7a5c', '#dc3f2f']), b = g.by, tip = act && act.tip ? act.tip : 0, cut = X.demo || X.help, body = D.rect(g.bx - 1.4, b - H - 1.4, 10 * g.cw + 2.8, H + 3, '#a5341f', 1.4) + D.rect(g.bx - 0.4, b - H - 0.4, 10 * g.cw + 0.8, H + 0.8, '#5c2a1a', 0.8);
      for (i = 0; i < g.R * 10; i++) { q = slot(i); body += i < n ? '<g transform="translate(' + f(q[0] + 0.25) + ' ' + f(q[1] + 0.2) + ') scale(' + f((g.cw - 0.5) / 10) + ' ' + f((g.rh - 0.4) / 10) + ')"><use href="#fn' + ((cut ? Math.floor(i / w) % 2 : (i % 10 + Math.floor(i / 10)) % 2) ? 'B' : 'A') + '"/></g>' : D.rect(q[0] + 0.5, q[1] + 0.45, g.cw - 1, g.rh - 0.9, '#7d4029', 0.7, 'opacity=".75"'); }
      for (i = 1; i <= g.R; i++) body += K.txt(g.bx + 10 * g.cw + 4.4, b - (i - 0.5) * g.rh + 1.3, i * 10, Math.min(3.7, g.rh * 0.62), n >= i * 10 ? '#d9480f' : 'rgba(74,36,8,.45)');
      s += red.def + D.oval(54, 122, 46, 1.6, 'rgba(60,25,5,.28)') + '<g transform="rotate(' + f(-tip) + ' ' + g.bx + ' ' + b + ')">' + body + '</g>' + D.rect(3, b + 1, 92, 2.6, '#6b7487', 1) + '<path d="M2 ' + (b + 2.6) + 'v-11q0 -1.600 1.200 -3l3.200 -5.200q.8 -1.200 2.400 -1.200h6.400v20.400z" fill="' + red.url + '"/><path d="M6 ' + (b - 9) + 'l2.500 -4q.4 -.7 1.200 -.7h3.600v4.700z" fill="#cdefff"/>' + D.rect(1.4, b - 1.4, 1.6, 2.4, '#fff3b0', 0.6) + [9, 34, 78].map(function (x) { return D.circ(x, b + 4, 4, '#33302e') + D.circ(x, b + 4, 1.9, '#d7dde8'); }).join('');
      if (act && act.sum) { var W2 = act.sum.length * 3 + 8; s += D.rect(g.bx + 5 * g.cw - W2 / 2, b - H / 2 - 4.4, W2, 8.8, '#245a3e', 3, 'stroke="#c98a52" stroke-width=".9"') + K.txt(g.bx + 5 * g.cw, b - H / 2 + 1.9, act.sum, 5.2, '#ffd45c'); }
      if (n) s += bubble(9.4, b - H * 0.5 - 12.500, n, '#ff8a3d', 6.4); if (!d.moved && !X.won()) s += '<g class="k-glow">' + D.arrow(g.bx + 4, b - g.rh / 2, g.bx + 26, b - g.rh / 2, '#ffd45c', 1.6) + '</g>'; return s;
    };
    // the squares outside the pen that lie along it: for the child who puts grass all the way round
    var ring = function (v) { return v < w ? [g.x + v * c, g.y - c] : v < w + h ? [g.x + g.W, g.y + (v - w) * c] : v < 2 * w + h ? [g.x + g.W - (v - w - h + 1) * c, g.y + g.H] : [g.x - c, g.y + g.H - (v - 2 * w - h + 1) * c]; };

    /* ---- hands */
    var stop = function () { job += 1; if (act || eaten) { act = null; eaten = 0; hat = true; wow = false; up = false; herd[0].cap = false; cap.hide(); AIR.set(''); settle(); } };
    var set = function (v) { stop(); var was = d.n; d.n = v; d.moved = v > 0; if (v !== was) sound(v > was ? 'pop' : 'tick'); }, live = function () { return X.started() && !X.won(); };
    var touched = function (v) { X.wave += 1; X.say(X.askFor()); set(v); X.draw(); st.changed(); };
    var offRug = function () { if (!rug) return false; rug = false; sound('toot'); AIR.set(''); fx.boom(st, 'dust', 53, g.y + g.H / 2, { n: 16 }); herd.forEach(function (a, i) { var q = home(i); put(a, a.x, a.y, { turn: 0 }); go(a, [q], 620, { hops: 2, high: 9, k: 1 }); }); if (!X.demo) X.say('Oh! Bare ground under the blanket!'); return true; };
    var i, q, cover = function (v) { return function () { if (d.cells.indexOf(v) >= 0) return; var x = v % w, y = Math.floor(v / w); stop(); if (rug && x > 0 && y > 0 && x < w - 1 && y < h - 1) offRug(); if (X.demo) { for (var j = 0; j < w; j++) if (d.cells.indexOf(y * w + j) < 0) d.cells.push(y * w + j); fx.boom(st, 'petal', 53, g.y + (y + 0.5) * c, { n: 10, colors: ['#8fdc62', '#6cc04a', '#ffffff'] }); } else d.cells.push(v); last = X.demo ? -1 : v; popAt = Date.now(); d.n = d.cells.length + d.out.length; d.moved = true; sound('pop'); }; };
    var tuft = function (v) { return function () { stop(); var at = d.out.indexOf(v); if (at >= 0) { d.out.splice(at, 1); sound('tick'); } else { d.out.push(v); last = 1000 + v; popAt = Date.now(); sound('pop'); } d.n = d.cells.length + d.out.length; d.moved = d.n > 0; }; };
    if (rug) K.hot(X, 'rug', 53, g.y + g.H / 2, Math.max(9.6, g.W - 2 * c), Math.max(9.6, g.H - 2 * c), 'The blanket. Tap to look under it', function () { stop(); if (!offRug()) sound('no'); }, 6);
    if (pen && r.around) {
      K.hot(X, 'lay', g.x, g.y, 12, 12, 'The roll of fence. Lay one more piece', function () { var z = d.n + 1; if (X.demo) z = [w, w + h, 2 * w + h, Z].filter(function (v) { return v > d.n; })[0] || Z; if (d.n >= Z) { sound('no'); return; } stop(); last = d.n; popAt = Date.now(); d.n = z; d.moved = true; sound('pop'); }, 8);
      hold(X, function () { q = g.at(d.n); return [q[0], q[1], 17]; }, live, function (p) { var best = d.n, m = 1e9, k, e; for (k = Math.max(0, d.n - 3); k <= Math.min(Z, d.n + 3); k++) { e = g.at(k); e = Math.hypot(e[0] - p[0], e[1] - p[1]) - (k === d.n ? 0.4 : 0); if (e < m) { m = e; best = k; } } if (best !== d.n) { last = best > d.n ? best - 1 : -1; popAt = Date.now(); touched(best); } }, function () { st.sprites.lay.el.click(); });
    } else if (pen) {
      for (i = 0; i < w * h; i++) K.hot(X, 'c' + i, g.x + (i % w + 0.5) * c, g.y + (Math.floor(i / w) + 0.5) * c, c, c, 'Square ' + (i % w + 1) + ' in row ' + (Math.floor(i / w) + 1), cover(i), 8); for (i = 0; i < Z; i++) { q = ring(i); K.hot(X, 'o' + i, q[0] + c / 2, q[1] + c / 2, c, c, 'Outside the pen', tuft(i), 8); }
      paint(X, [Math.max(0, g.x - c), g.y - c, Math.min(100, g.W + 2 * c), g.H + 2 * c], live, function (x, y, first, out) {
        var a = Math.floor((x - g.x) / c), b = Math.floor((y - g.y) / c), v, k; if (a >= 0 && b >= 0 && a < w && b < h) { if (out) return true; v = b * w + a; if (d.cells.indexOf(v) < 0) st.sprites['c' + v].el.click(); return false; }
        if (!first) return out; for (k = 0; k < Z; k++) { v = ring(k); if (x >= v[0] && x < v[0] + c && y >= v[1] && y < v[1] + c) { st.sprites['o' + k].el.click(); return true; } } K.nope(st, x, y); return true;
      });
    } else if (r.around) {
      for (i = 1; i <= g.N; i++) K.hot(X, 'f' + i, g.sx + i * g.s, g.sy - 3.5, 9.6, 10, n1(i, 'piece') + ' of fence', (function (v) { return function () { set(v); }; })(i), 6);
      K.touch(st, { x: 0, y: g.sy - 17, w: 100, h: 24, z: 9, on: live, value: num, want: function (x) { return lim(Math.round((x - g.sx) / g.s), 0, g.N); }, set: touched });
    } else {
      for (i = 0; i < g.R * 10; i++) { q = slot(i); K.hot(X, 't' + (i + 1), q[0] + g.cw / 2, q[1] + g.rh / 2, 9.6, 9.6, 'Load ' + n1(i + 1, 'square'), (function (v) { return function () { set(v); }; })(i + 1), 6); }
      K.touch(st, { x: g.bx - 5, y: g.by - g.R * g.rh - 2, w: 10 * g.cw + 9, h: g.R * g.rh + 5, z: 9, on: live, value: num, want: function (x, y) { var row = lim(Math.floor((g.by - y) / g.rh), 0, g.R - 1), k = lim(Math.floor((x - g.bx) / g.cw) + 1, 0, 10); return lim(row * 10 + k, 0, g.R * 10); }, set: touched });
    }
    // the animals can be tickled
    if (!pen) herd.forEach(function (a, i) { var p = home(i), n = 0; K.hot(X, 'pet' + (i + 1), lim(p[0], 6, 94), p[1], 9.6, 9.6, 'Say hello to an animal', function () { if (act) return; n += 1; if (rug) { sound('tick'); fx.note(st, p[0], p[1] - 4, n % 3 ? 'Zzz' : 'Hm?', '#fff3b0'); go(a, [home(i)], 400, { hops: 1, high: 1.5 }); return; } sound('toot'); fx.note(st, p[0], p[1] - 5, NOISE[X.pick()] || 'Hello!', '#fff3b0'); go(a, [home(i)], 520, { hops: 1, high: 11 }); }, 6); });
    X.play({ html: '<svg viewBox="0 0 44 44" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + barn(22, 42, 1.8, 0) + '</svg>', w: 44, h: 42, x: 50, y: 70, label: 'The barn. Knock knock!', hand: [54, 86], onTap: function (n, sp) {
      sound('chop'); [].forEach.call(sp.el.querySelectorAll('.fn-door'), function (q) { q.style.transition = 'transform .25s'; q.style.transform = 'scaleX(' + (0.85 - n * 0.22) + ')'; }); fx.boom(st, 'dust', 50, 92, { n: 14 }); var a = herd[n - 1]; if (!a) return; a.sp.el.firstChild.innerHTML = X.pick(); put(a, 50, 86, { k: 0.5, z: 11 }); a.sp.show(); go(a, [[[20, 104], [80, 104], [50, 108]][n - 1]], 560, { hops: 2, high: 10, k: 1.7 }); fx.note(st, [22, 78, 50][n - 1], 92, NOISE[X.pick()] || 'Hello!', '#fff3b0');
    } });

    /* ---- what happens */
    var each = function (fn) { herd.forEach(fn); }, side = function (i) { return i < w ? [0, -1] : i < w + h ? [1, 0] : i < 2 * w + h ? [0, 1] : [-1, 0]; };
    // the straight fence bends round the pen, corner by corner. What is left over winds round the farmer
    var wrap = function (then) {
      var n = d.n, sp = 0.55, vert = function (i, k) { var e = ease(k * (1 + sp) - i / Math.max(1, n) * sp), a = [g.sx + i * g.s, g.sy - 2], b, m; if (i <= Z) b = g.at(i); else { m = (i - Z) / 4 * PI * 2; b = [FX0 - 6 * Math.cos(m), FY0 - 3 - (i - Z) * 0.5 + 1.6 * Math.sin(m)]; } return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(e * PI) * 9]; };
      act = { k: 0 }; X.draw(); sound('toot'); run(1050, function (k) { var s = '', i, a = vert(0, k), b; for (i = 1; i <= n; i++) { b = vert(i, k); s += D.line(a[0], a[1] - 1.5, b[0], b[1] - 1.5, SHADE, 2.3) + D.line(a[0], a[1] - 1.7, b[0], b[1] - 1.7, WOOD, 1.500); a = b; } for (i = 0; i <= n; i++) { a = vert(i, k); s += D.line(a[0], a[1], a[0], a[1] - 3.6, WOOD, 0.9); } AIR.set(s); }, function () { act.up = true; AIR.set(''); sound('chop'); fx.shake(st, 0.7); X.draw(); if (n > Z) { wow = true; coil(n - Z); } then(); });
    };
    var coil = function (n) { var s = '', i, a, b, p = function (k) { var m = k / 4 * PI * 2; return [FX0 - 6 * Math.cos(m), FY0 - 2 - k * 0.7 + 1.8 * Math.sin(m)]; }; for (i = 0; i < n; i++) { a = p(i); b = p(i + 1); s += D.line(a[0], a[1] - 1, b[0], b[1] - 1, SHADE, 0.7) + D.line(a[0], a[1] - 2.6, b[0], b[1] - 2.6, SHADE, 0.7) + D.line((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 4, WOOD, 1.400) + D.line(a[0], a[1], a[0], a[1] - 4, WOOD, 1.400); } AIR.set(s); };
    var escape = function () { herd[0].cap = true; cap.show();  var m = (d.n + Z) / 2, p = g.at(m), o = side(Math.min(Z - 1, Math.floor(m))), out = [p[0] + o[0] * 9, p[1] + o[1] * 8]; hat = false; wow = true; X.draw(); each(function (a, i) { wait(260 + i * 420, function () { if (i === 0) AIR.set(''); put(a, a.x, a.y, { z: 9 }); go(a, [p, out, [out[0] < 40 ? -9 : 60, Math.min(118, out[1] + 7)], [-9, Math.min(118, out[1] + 9)]], 1500, { high: 4 }); sound('tick'); }); }); };
    // the truck throws the grass: every square flies to its place. Extra squares become hats
    var toss = function (then) {
      var n = d.n, sp = 0.6, tgt = function (i) { if (i < r.ans) return [g.x + ORD[i][0] * c, g.y + ORD[i][1] * c, c]; var j = i - r.ans, a = herd[j % 3]; if (j % 4 === 3) return [FX0 - 3.4, FY0 - 17 - Math.floor(j / 4) * 2.6, 6.8]; a = herd[j % 4]; return [a.x - 3.6, a.y - 7.6 - Math.floor(j / 4) * 2.6, 7.2]; };
      act = { laid: 0, tip: 0 }; if (rug) { offRug(); X.say('Up! Lunch is coming!'); } X.draw(); sound('chop'); run(1250, function (k) {
        var s = '', i, a, b, e, nl = 0; for (i = 0; i < n; i++) { e = lim(k * (1 + sp) - i / Math.max(1, n) * sp, 0, 1); a = slot(i); b = tgt(i); if (e >= 1 && i < r.ans && nl === i) { nl += 1; continue; } var z = (g.cw - 0.5) + (b[2] - g.cw + 0.5) * e; s += '<g transform="rotate(' + f(e < 1 ? e * 360 : 0) + ' ' + f(a[0] + (b[0] - a[0]) * e + z / 2) + ' ' + f(a[1] + (b[1] - a[1]) * e - Math.sin(e * PI) * 24 + z / 2) + ')">' + turf(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(e * PI) * 24, z, i % 2) + '</g>'; }
        act.tip = 9 * Math.sin(Math.min(1, k * 1.6) * PI); if (nl !== act.laid) { if (nl > act.laid) sound('pop'); act.laid = nl; BACK.set(back()); } FRONT.set(front()); AIR.set(TURF + s); }, function () { act.tip = 0; if (n >= r.ans || X.help) act.sum = n1(h, 'row') + ' of ' + w + ' = ' + r.ans; if (n !== r.ans) act.sum = n + ' squares'; X.draw(); then(); });
    };
       // so hungry: one of them eats everything and grows with every square
    var feast = function () {
      var a = herd[0], all = r.ans, big = lim(Math.min(g.H, g.W) / 9.6 * 1.5, 3, 5.6); act = act || {}; act.laid = r.ans; put(a, a.x, a.y, { z: 9 }); go(a, [[g.x + c / 2, g.y + c / 2]], 420, { hops: 1, high: 8 });
      wait(460, function () { run(1500, function (k) { var v = Math.min(all, Math.floor(k * all)), q = ORD[Math.min(all - 1, v)]; if (v !== eaten) { eaten = v; sound(v % 2 ? 'tick' : 'pop'); BACK.set(back()); } var row = q[1], fr = k * all - v, x = g.x + (q[0] + 0.5) * c; put(a, k < 1 ? x : g.x + g.W / 2, (k < 1 ? g.y + (row + 0.5) * c : g.y + g.H / 2) - Math.abs(Math.sin(fr * PI)) * 1.5, { k: size + (big - size) * k, flip: row % 2 === 0, turn: Math.sin(k * all * 3) * 5 }); }, function () {
        eaten = all; FRONT.set(front()); BACK.set(back()); put(a, g.x + g.W / 2, g.y + g.H / 2 - 2, { k: big, turn: 0 }); fx.shake(st, 1.6); sound('toot'); fx.boom(st, 'star', 53, g.y + g.H / 2, { n: 24, size: 1.3 }); X.say(X.index === X.total - 1 ? 'Biggest lunch ever! Burp!' : ['Burp! Sorry.', 'So full! So round!', 'Is it still ' + (X.G.index % 2 ? 'the same one' : 'you') + '?', 'Best grass ever!'][X.index % 4]);
        [1, 2].forEach(function (j) { var b = herd[j]; put(b, b.x, b.y, { z: 10 }); go(b, [[g.x + g.W / 2 + (j * 2 - 3) * big * 1.9, g.y + g.H / 2 - big * 4.6 - 3]], 700, { hops: 1, high: 16, k: 0.9 }); });
      }); });
    };
    var bonk = function () { each(function (a, i) { wait(160 + i * 520, function () { var q = [[g.x + 3.5, a.y], [g.x + g.W - 3.500, a.y], [a.x, g.y + g.H - 4]][i], o = [a.x, a.y]; go(a, [q], 260, { hops: 1, high: 1, then: function () { sound('chop'); fx.boom(st, 'star', q[0], q[1] - 2, { n: 8, size: 0.7 }); go(a, [o], 420, { hops: 1, high: 7, then: function () { put(a, a.x, a.y, { turn: 0 }); } }); } }); }); }); };
    return {
      begin: function () { settle(); each(function (a, i) { var q = home(i), p = [[20, 104], [80, 104], [50, 108]][i]; put(a, p[0], p[1], { k: 1.7, turn: 0 }); go(a, [q], 620, { hops: 2, high: 12, k: size, then: settle }); }); },
      picked: function () { each(function (a) { a.sp.el.firstChild.innerHTML = X.pick(); }); },
      draw: function () { FAR.set(farm()); if (!X.started()) return; if (r.around && pen) { var p = g.at(Math.min(d.n, Z)); st.sprites.lay.moveTo(p[0], lim(p[1], 6, 118), { jump: true }); } BACK.set(back()); FRONT.set(front()); },
      point: function () {
        if (act) return null; var k; if (pen) { if (X.teach < 2 && !X.help) return null; if (r.around) return d.n ? null : [g.x + 3, g.y + 3]; if (rug && d.n >= r.trap) return [53, g.y + g.H / 2]; return d.n ? null : [g.x + c * 0.6, g.y + c * 0.7]; }
        if (d.moved || !(X.teach >= 1 || X.help)) return null; return r.around ? [g.sx + 3, g.sy - 3] : [g.bx + 3, g.by - 2];
      },
      miss: function () {
        stop(); var n = d.n, k = r.ans - n;
        if (r.around) { var tell = function () { if (k > 0) { X.say((X.solo ? 'Too short!' : n1(k, 'piece') + ' short.') + ' There they go, with the hat!'); escape(); } else { X.say((X.solo ? 'Too long!' : n1(-k, 'piece') + ' too long.') + ' The farmer is fenced in, too!'); wow = true; X.draw(); each(function (a, i) { wait(200 + i * 160, function () { go(a, [[a.x, a.y]], 700, { hops: 3, high: 5 }); }); }); } }; if (pen) { act = { up: true }; tell(); X.draw(); } else { X.say('Here it goes!'); wrap(tell); } }
        else if (pen) { act = { miss: true }; if (d.out.length && d.cells.length < r.ans) X.say('The grass is outside. They cannot reach it!'); else if (d.out.length) { X.say('Some grass is outside. Yum, a snack!'); d.out = []; d.n = d.cells.length; } else { X.say(rug ? 'And the middle? Bare ground under there!' : n1(k, 'square is', 'squares are') + ' still bare!'); if (rug) wait(700, function () { offRug(); X.say('Bare ground! ' + n1(k, 'square needs', 'squares need') + ' grass, too.'); X.draw(); }); } X.draw(); each(function (a, i) { wait(300 + i * 200, function () { go(a, [[a.x, a.y]], 800, { hops: 3, high: 4 }); }); }); }
        else { X.say('Here it comes!'); toss(function () { act.miss = k > 0; if (k > 0) { X.say(r.nap && n === r.trap ? 'The middle is bare! They slept on it.' : (X.solo ? 'Bare ground!' : n1(k, 'square is', 'squares are') + ' bare!') + ' Who eats dirt?'); var b = ORD[n], a = herd[0]; go(a, [[g.x + (b[0] + 0.5) * c, g.y + (b[1] + 0.4) * c]], 700, { hops: 2, high: 9 }); } else X.say((X.solo ? 'Too many!' : n1(-k, 'square') + ' too many.') + ' Nice hats!'); X.draw(); }); }
        X.later(pen ? 5200 : 7000, function () { stop(); X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1, cheer = function () { up = true; if (!X.demo) { X.memo.farm = (X.memo.farm || []).slice(-4).concat([{ w: w, h: h, e: X.pick() }]); } X.draw(); if (end) fx.finale(X, ['#ffd45c', '#8fdc62', '#ff7f5c', '#ffffff']); };
        stop(); if (r.around) { var shut = function () { X.say(end ? 'Shut! Party in the pen!' : ['Shut! Nobody gets out today.', 'It fits! Bonk!', 'All the way round. Good try, you three!', 'Shut! Not even a sneaky one gets out.'][X.index % 4]); fx.boom(st, 'spark', g.x, g.y, { n: 26 }); fx.punch(st, 53, g.y + g.H / 2, 1.05); cheer(); bonk(); }; if (pen) shut(); else { X.say('Here it goes!'); wrap(shut); } return; }
        X.say(pen ? 'Lunch!' : 'Here it comes!'); var eat = function () { X.say(r.ans + ' squares. Munch, munch!'); cheer(); wait(pen ? 300 : 900, feast); }; if (pen) { act = { laid: r.ans }; eat(); } else toss(eat);
      }
    };
  };
  // a thing to hold and pull: a round handle that goes along with the finger. at() is its place and size, tap one small press
  var hold = function (X, at, on, move, tap) {
    var st = X.stage, el = document.createElement('div'), down = null, far = false; el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.zIndex = 9; el.style.borderRadius = '50%'; st.el.appendChild(el);
    var pos = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, live = function () { return !st.locked && on(); };
    var place = function () { if (!el.isConnected) { clearInterval(tick); return; } var q = at(); el.style.left = 'calc(' + (q[0] - q[2] / 2) + '*1cqw)'; el.style.top = 'calc(' + (q[1] - q[2] / 2) + '*1cqw)'; el.style.width = el.style.height = 'calc(' + q[2] + '*1cqw)'; el.style.pointerEvents = live() ? 'auto' : 'none'; }, tick = setInterval(place, 140); place();
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = pos(e); far = false; });
    el.addEventListener('pointermove', function (e) { if (!down || !live()) return; var p = pos(e); if (!far && Math.hypot(p[0] - down[0], p[1] - down[1]) < 2.5) return; far = true; move(p); place(); });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { if (down && !far && t === 'pointerup' && live()) tap(); down = null; place(); }); });
  };
  // a finger that paints: every place on its way counts, also when it moves fast. touch(x, y, first, was) gives back what this stroke is about
  var paint = function (X, box, on, touch) {
    var st = X.stage, el = document.createElement('div'), at = null, was = false; el.className = 'lk-touch'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'z-index:9;left:calc(' + box[0] + '*1cqw);top:calc(' + box[1] + '*1cqw);width:calc(' + box[2] + '*1cqw);height:calc(' + box[3] + '*1cqw)'; st.el.appendChild(el);
    var pos = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, live = function () { return !st.locked && on(); }, look = function () { if (!el.isConnected) { clearInterval(tick); return; } el.style.pointerEvents = live() ? 'auto' : 'none'; }, tick = setInterval(look, 140); look();
    el.addEventListener('pointerdown', function (e) { if (!live()) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } at = pos(e); was = touch(at[0], at[1], true, false); });
    el.addEventListener('pointermove', function (e) { if (!at || !live()) return; var p = pos(e), n = Math.max(1, Math.ceil(Math.hypot(p[0] - at[0], p[1] - at[1]) / 3)), i; for (i = 1; i <= n; i++) was = touch(at[0] + (p[0] - at[0]) * i / n, at[1] + (p[1] - at[1]) * i / n, false, was); at = p; });
    ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { at = null; }); });
  };
})();
