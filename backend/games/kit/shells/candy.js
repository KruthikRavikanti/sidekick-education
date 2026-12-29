/* Sidekick game shell: candy. Candy Factory. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A candy factory with a hungry box and a raccoon. A box holds 10 candies, a case holds 10 boxes. The hand does the trading:
     add: [27, 15]    Two to four orders roll in, each in its own color. Sweep the loose candies into the open box. The tenth one makes it
                      snap shut, and it hops onto the pile: one more box. Then write the label: boxes are tens, candies are ones.
     take: [52, 37]   A customer holds a bag open. Carry boxes over, sweep candies in. Too few loose ones? Carry a box over the tray:
                      it turns upside down and ten candies tumble out. Then write on the label how many are left.
   Numbers up to 999: a third pile of cases. Carry a case to the boxes and it tips out ten of them; ten boxes are swept into a case.
   Why the label matters: Pockets the raccoon takes every candy that is NOT on the label. Say 32 when there are 42 and he walks off with
   a whole box of ten (the forgotten ten, seen). Say too many and everybody thinks he ate them. Every round he wears a new disguise.
   Something grows: every order leaves in a wagon of the candy train, with its number on it.
   Round keys: add [a, b] (up to four numbers; at least one place must pass 9), or take [have, order],
               trap (the number the known slip writes. Default for add: a new ten left out. For take: the smaller digit taken from the larger),
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), rounds (3 to 6).
               To re-theme: flavors [['berry', '#e8508b', '#ffc4dc'], ...] (name, color, light color, and an optional fourth item: an emoji
               to use as the loose piece, such as '🍪'), picks (six emoji for the first tap), maker '🧑‍🍳', customers ['🧒', ...], rides ['🚚', ...] (what pulls the wagons). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var BROWN = '#5b3216', RED = '#ea4a5a', GOLD = '#ffc233', TEAL = '#2c9c94', INK = '#3d2110';

  // the factory hall: mint walls, a round window, copper pipes full of candy, a striped pillar on each side, a checkered floor
  K.look('candy', { world: 'none|none|0||wood|4', host: '🧑‍🍳', art: function (p) {
    var T = p.T, t = p.top, y = t + 61, w = P.grad(['#9fded2', '#cdf1e6', '#e6faf2']), c = P.grad(['#f3b27a', '#d9804a', '#a9562b']), f = P.grad(['#f8d9b0', '#e9b981']), s = w.def + c.def + f.def, i, j;
    s += D.rect(0, 0, 100, T, w.url); for (i = 0; i < 13; i++) s += D.rect(i * 8, 0, 4, y, '#ffffff', 0, 'opacity=".2"');
    s += D.circ(50, t + 24, 27, '#ffffff', 'opacity=".28"') + D.circ(50, t + 24, 22, '#ffffff', 'opacity=".25"');
    // pipes along the ceiling, with candies riding in the glass part
    s += D.rect(-2, 3, 104, 6, c.url, 3) + D.rect(26, 2, 30, 8, 'rgba(255,255,255,.75)', 3, 'stroke="#ffffff" stroke-width=".8"'); ['#ea4a5a', '#ffc233', '#8a5bd6', '#2c9c94', '#ea4a5a'].forEach(function (k, n) { s += D.circ(30 + n * 5.6, 6, 2.3, k) + D.circ(29.3 + n * 5.6, 5.3, 0.7, '#fff', 'opacity=".7"'); });
    s += D.rect(84, 3, 6, 22, c.url, 3) + D.rect(82.6, 9, 8.8, 3, '#8c431f', 1) + D.rect(82.6, 21, 8.8, 3, '#8c431f', 1) + D.rect(24, 1.6, 3, 8.8, '#8c431f', 1) + D.rect(55, 1.6, 3, 8.8, '#8c431f', 1) + P.gear(71, 6, 4.6, '#f2a65a');
    [0, 95].forEach(function (x) { s += D.rect(x, 10, 5, T, '#fff6ee'); for (j = 0; j < 30; j++) s += D.poly([[x, 12 + j * 9], [x + 5, 8 + j * 9], [x + 5, 12.4 + j * 9], [x, 16.4 + j * 9]], RED); s += D.rect(x + (x ? 0 : 4), 10, 1, T, 'rgba(60,20,10,.16)'); });
    s += D.rect(0, y, 100, T - y, f.url); for (i = 0; i < 8; i++) for (j = 0; j < 7; j++) if ((i + j) % 2) s += D.rect(i * 12.5, y + 4 + j * 9.4, 12.5, 9.4, '#fff3dd', 0, 'opacity=".55"');
    return s + D.rect(0, y, 100, 4, BROWN) + D.rect(0, y, 100, 1.2, '#a9683a');
  } });

  /* ------------------------------------------------ painted things */
  var candyAt = function (x, y, s, f, turn, more) { // a wrapped candy, s wide
    if (f[3]) return D.pic(f[3], x, y, s, more);
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (turn || 0) + ') scale(' + (s / 24).toFixed(3) + ')"><g ' + (more || '') + '><path d="M0 6l7 6-7 6zM24 6l-7 6 7 6z" transform="translate(-12 -12)" fill="' + f[2] + '" stroke="' + P.dark(f[1], 0.3) + '" stroke-width="1.2" stroke-linejoin="round"/><circle r="7.6" fill="' + f[1] + '" stroke="' + P.dark(f[1], 0.35) + '" stroke-width="1.1"/><path d="M-4.500 -1.500c2.400 -3.200 6.400 -3.200 9 0M-3.200 3.300c2 1.500 4.400 1.500 6.400 0" stroke="#fff" stroke-width="1.700" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="-2.600" cy="-4.200" r="1.300" fill="#fff" opacity=".9"/></g></g>';
  };
  var boxAt = function (x, y, w, f, more, gold) { // a closed candy box, centered: striped, with a ribbon and its number
    var h = w * 0.86, c = gold ? GOLD : f[1], l = gold ? '#fff0b8' : f[2], a = P.grad([P.light(c, 0.2), c, P.dark(c, 0.12)]);
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')"><g ' + (more || '') + '>' + a.def + D.rect(-w / 2, -h / 2 + w * 0.05, w, h, P.dark(c, 0.45), w * 0.12) + D.rect(-w / 2, -h / 2, w, h, a.url, w * 0.12) + D.rect(-w / 2, -h / 2, w, h * 0.3, l, w * 0.1) + D.rect(-w / 2, -h / 2 + h * 0.27, w, h * 0.06, P.dark(c, 0.3), 0, 'opacity=".5"') + D.circ(0, h * 0.14, w * 0.3, '#fffaf0') + K.txt(0, h * 0.14 + w * 0.13, 10, w * 0.37, INK) + '<path d="M0 ' + (-h / 2) + 'q' + (-w * 0.26) + ' ' + (-w * 0.2) + ' ' + (-w * 0.2) + ' ' + (w * 0.05) + 'zM0 ' + (-h / 2) + 'q' + (w * 0.26) + ' ' + (-w * 0.2) + ' ' + (w * 0.2) + ' ' + (w * 0.05) + 'z" fill="' + (gold ? RED : P.dark(c, 0.2)) + '"/></g></g>';
  };
  var caseAt = function (x, y, w, more) { // a case of ten boxes
    var h = w * 0.8, a = P.grad(['#e6a869', '#c98246', '#a96530']);
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')"><g ' + (more || '') + '>' + a.def + D.rect(-w / 2, -h / 2 + w * 0.05, w, h, '#6d3a17', w * 0.1) + D.rect(-w / 2, -h / 2, w, h, a.url, w * 0.1) + D.rect(-w / 2, -h * 0.2, w, h * 0.06, '#7d4520', 0, 'opacity=".55"') + D.rect(-w / 2 + w * 0.06, -h / 2, w * 0.1, h, '#f4cf94') + D.rect(w / 2 - w * 0.16, -h / 2, w * 0.1, h, '#f4cf94') + D.rect(-w * 0.3, -h * 0.12, w * 0.6, h * 0.46, '#fffaf0', w * 0.06) + K.txt(0, h * 0.24, 100, w * 0.27, INK) + '</g></g>';
  };
  // Pockets. mood: 'sly' (rubbing his paws), 'grab' (full pockets), 'who' (paws up, halo), 'oh' (empty pockets). dress: his disguise, 0 to 5
  var raccoon = function (x, y, s, mood, dress, more) {
    var g = P.grad(['#b7bfce', '#8f98ab', '#767f94'], 'ball'), c = P.grad(['#e3a862', '#c17f3c', '#96592a']), i, t = '', o = '', wide = mood === 'who' || mood === 'oh';
    for (i = 0; i < 4; i++) t += '<ellipse cx="' + (12 + i * 1.9) + '" cy="' + (-4 - i * 4) + '" rx="' + (4 - i * 0.35) + '" ry="3.2" fill="' + (i % 2 ? '#4a5066' : '#a3acbe') + '" transform="rotate(28 ' + (12 + i * 1.9) + ' ' + (-4 - i * 4) + ')"/>';
    o += '<path d="M-10.500 0C-12 -11 -8.500 -17 0 -17S12 -11 10.500 0z" fill="' + c.url + '"/><path d="M0 -16.500V0" stroke="#7a4520" stroke-width=".6"/><path d="M-5 -16.500l5 5 5 -5z" fill="#f7e2bd"/>';
    [-6, 6].forEach(function (q) { o += D.rect(q - 3.2, -8, 6.4, 6.6, mood === 'grab' ? '#d8934c' : '#b3702f', 1.2) + (mood === 'oh' ? '<path d="M' + (q - 2.6) + ' -7.600l-1.400 -4.400h8l-1.400 4.400z" fill="#fff6e4" stroke="#d8c4a0" stroke-width=".4"/>' : D.rect(q - 3.6, -8.8, 7.2, 2, '#8c5424', 0.8)); });
    if (mood === 'grab') o += candyAt(-7.6, -10.2, 4.6, ['', RED, '#ffd0d6'], 20) + candyAt(-4.6, -10.6, 4.6, ['', TEAL, '#c9f3ec'], -30) + candyAt(6, -10.6, 4.6, ['', '#8a5bd6', '#e2d4ff'], 40);
    o += wide ? '<g stroke="#8f98ab" stroke-width="3.600" stroke-linecap="round" fill="none"><path d="M-9 -13q-5 -1 -6 -7M9 -13q5 -1 6 -7"/></g>' + D.circ(-15, -20.6, 2, '#4a5066') + D.circ(15, -20.6, 2, '#4a5066') : '<g stroke="#8f98ab" stroke-width="3.600" stroke-linecap="round" fill="none"><path d="M-9 -13q0 4 6 3M9 -13q0 4 -6 3"/></g>' + D.circ(-2, -10, 1.9, '#4a5066') + D.circ(2, -10, 1.9, '#4a5066');
    var eye = function (q) { return '<ellipse cx="' + q * 4.3 + '" cy="-25.200" rx="4.600" ry="3.300" fill="#3d4358" transform="rotate(' + q * 24 + ' ' + q * 4.3 + ' -25.200)"/><circle cx="' + q * 3.9 + '" cy="-25.500" r="' + (wide ? 2.3 : 1.9) + '" fill="#fff"/><circle cx="' + (q * 3.9 + (wide ? 0 : -0.7)) + '" cy="' + (wide ? -26 : -25.3) + '" r="1.050" fill="#1c2030"/>'; };
    o += '<circle cx="-7.600" cy="-32" r="3.700" fill="#767f94"/><circle cx="7.600" cy="-32" r="3.700" fill="#767f94"/><circle cx="-7.600" cy="-31.600" r="2" fill="#e9b7bd"/><circle cx="7.600" cy="-31.600" r="2" fill="#e9b7bd"/><ellipse cx="0" cy="-24.800" rx="11.200" ry="9" fill="' + g.url + '"/><path d="M-9.600 -27.600q3.600 -4.600 8.600 -2.200M9.600 -27.600q-3.600 -4.600 -8.600 -2.200" stroke="#eef1f7" stroke-width="1.500" fill="none" stroke-linecap="round"/>' + eye(-1) + eye(1) + '<ellipse cx="0" cy="-20.400" rx="4.600" ry="3.500" fill="#f3f5fa"/><ellipse cx="0" cy="-22.300" rx="1.700" ry="1.200" fill="#262a38"/><path d="' + (mood === 'who' ? 'M-1.600 -18.800q1.600 -1.400 3.200 0' : mood === 'oh' ? 'M-1.900 -18.200q1.900 -1.800 3.800 0' : 'M-2.600 -20.200q2.600 3 5.200 0') + '" fill="none" stroke="#262a38" stroke-width=".7" stroke-linecap="round"/>';
    if (mood === 'grab') o += '<ellipse cx="-6.400" cy="-20.400" rx="3" ry="2.600" fill="#c3cad8"/><ellipse cx="6.400" cy="-20.400" rx="3" ry="2.600" fill="#c3cad8"/>';
    if (mood === 'who') o += '<ellipse cx="0" cy="-39" rx="7" ry="1.900" fill="none" stroke="#ffc233" stroke-width="1.300"/>';
    if (dress === 1) o += '<g fill="none" stroke="#262a38" stroke-width="1"><circle cx="-4.200" cy="-25.400" r="3.700"/><circle cx="4.200" cy="-25.400" r="3.700"/></g><path d="M0 -20.800q-3.600 -2 -6.400 1.600 3.400 1.400 6.400 -.4 3 1.800 6.400 .4 -2.800 -3.600 -6.400 -1.600z" fill="#7a4520"/>';
    if (dress === 2) o += '<g transform="translate(0 -36.500)">' + boxAt(0, 0, 13, ['', RED, '#ffd0d6']) + '</g>';
    if (dress === 3) o += '<path d="M-6 -33l1.600 -7h8.800l1.600 7z" fill="#d9693c"/>' + D.rect(-5.4, -41.6, 10.8, 2.6, '#b9502a', 0.8) + P.flower(0, -41, 0.95, '#ff7aa2');
    if (dress === 4) o += '<path d="M-10.500 -30q-1.500 -9 10.500 -9t10.500 9q-2 -3 -4.600 -2.600 -5.900 -2.400 -11.800 0 -2.600 -.4 -4.600 2.600z" fill="#efe7f5"/>' + D.circ(0, -40, 4, '#efe7f5') + '<path d="M-3 -18.600q3 2.400 6 0" stroke="#e2577f" stroke-width="1.400" fill="none" stroke-linecap="round"/>';
    if (dress >= 5) o += '<path d="M-8 -32.500v-5q-4 -1 -3 -4.600t5.600 -2.400q1.400 -3.500 5.400 -3.500t5.400 3.500q4.600 -1.200 5.600 2.400t-3 4.600v5q-8 -2.400 -16 0z" fill="#ffffff" stroke="#dfd3c4" stroke-width=".5"/>';
    return P.at(x, y, s, g.def + c.def + '<g ' + (more || '') + '>' + D.oval(0, 0.4, 12, 1.4, 'rgba(40,15,0,.22)') + t + o + '</g>');
  };
  var say2 = function (x, y, w, lines, tail, size) { // a speech bubble: tail is where it points, 'l' or 'r'
    size = size || 4; var h = lines.length * size * 1.16 + 3.4;
    return D.rect(x, y, w, h, '#fffdf6', 2.6, 'stroke="' + BROWN + '" stroke-width=".5"') + '<path d="M' + (tail === 'r' ? x + w - 7 : x + 7) + ' ' + (y + h - 0.35) + 'l' + (tail === 'r' ? '4.500 4.500 -.500 -4.500' : '-3 4.500 7 -4.500') + '" fill="#fffdf6" stroke="' + BROWN + '" stroke-width=".5" stroke-linejoin="round"/>' + D.rect(tail === 'r' ? x + w - 7.2 : x + 6.8, y + h - 1, 5, 0.9, '#fffdf6') + lines.map(function (l, i) { return K.txt(x + w / 2, y + 1.3 + size * (i + 0.86) + i * size * 0.16, l, size, INK); }).join('');
  };

  var FLAVORS = [['berry', '#ea4a5a', '#ffc9cf'], ['orange', '#f58a2c', '#ffdcb3'], ['grape', '#8a5bd6', '#e0d1ff'], ['mint', '#22a98b', '#bdeedf'], ['lemon', '#f2b90f', '#fff0b0'], ['blueberry', '#3f7fe0', '#cfe1ff']];
  var ONE = ['candy', 'box', 'case'], MANY = ['candies', 'boxes', 'cases'], PLACE = ['ones', 'tens', 'hundreds'];
  var WHO = [['Momo', '#8f63d2', 0], ['Fizz', '#2fb59b', 1], ['Grub', '#ef8a3a', 2], ['Bubba', '#4b8fe0', 3], ['Lulu', '#e2609a', 0], ['Zig', '#8fb63a', 1]];
  var PARTY = [['The clowns', 'the dentist', 'the pirates', 'the queen'], ['The pirates', 'their parrot', 'the clowns', 'the dentist'], ['The circus', 'the dentist', 'the ducks', 'the pirates'], ['The dragons', 'the knights', 'the queen', 'the clowns'], ['The queen', 'her pony', 'the pirates', 'the dentist'], ['The ducks', 'the frogs', 'the queen', 'the clowns']];
  var digits = function (n) { return [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100)]; }, num = function (d) { return d[2] * 100 + d[1] * 10 + d[0]; }, whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, many = function (n, k) { return n + ' ' + (n === 1 ? ONE[k] : MANY[k]); };
  // the job right now. give: fill the bag. pack0, pack1: ten loose ones are waiting for a box (or ten boxes for a case). label: write it down
  var job = function (r, d) { if (r.kind === 'take' && r.need.some(function (v, k) { return d.g[k] < v; })) return 'give'; return d.p[0] + (d.at === 0 ? d.inn : 0) >= 10 ? 'pack0' : r.P === 3 && d.p[1] + (d.at === 1 ? d.inn : 0) >= 10 ? 'pack1' : 'label'; };
  // the moves a careful child makes, for the robot and the lesson's hand
  // quick: a sweep of the lesson's hand takes three at once, so an example stays short
  var moves = function (r, quick) {
    var p = r.c.slice(), out = [], k, n, tap = function (id, t) { if (quick) t = Math.ceil(t / 3); for (; t > 0; t -= 20) out.push({ tap: id, times: Math.min(20, t) }); };
    if (r.kind === 'add') { while (p[0] >= 10) { tap('one0', 10); p[0] -= 10; p[1] += 1; } while (r.P === 3 && p[1] >= 10) { tap('one1', 10); p[1] -= 10; p[2] += 1; } return out; }
    var need = r.need, tip = function (q) { if (!p[q]) tip(q + 1); out.push({ drag: ONE[q], to: 'tray' + (q - 1) }); p[q] -= 1; p[q - 1] += 10; };
    for (k = 0; k < r.P; k++) { if (p[k] < need[k]) tip(k + 1); if (!k) tap('one0', need[0]); else for (n = 0; n < need[k]; n++) out.push({ drag: ONE[k], to: 'bag' }); p[k] -= need[k]; } return out;
  };
  var dial = function (n, P) { var d = digits(n), out = [], k; for (k = P - 1; k >= 0; k--) if (d[k]) out.push(d[k] <= 5 ? { tap: 'up' + k, times: d[k] } : { tap: 'dn' + k, times: 10 - d[k] }); return out; };
  var presses = function (list) { return list.reduce(function (n, s) { return n + (s.times || 1); }, 0); };

  S.shell.add('candy', function (spec) {
    var hex = function (v) { return /^#[0-9a-f]{6}$/i.test(v); }, FL = K.themed(spec.flavors, FLAVORS, function (v) { return Array.isArray(v) && (v.length === 3 || v.length === 4) && v[0] && hex(v[1]) && hex(v[2]); });
    var GUESTS = K.themed(spec.customers, null), RIDE = K.themed(spec.rides, null), nameOf = function (i) { return GUESTS ? 'Our friend' : WHO[i % WHO.length][0]; };
    var read = function (o, name) {
      var a, b, P, c = [0, 0, 0], need = [0, 0, 0], ans, trap, kind, top;
      if (Array.isArray(o.add)) {
        kind = 'add'; if (o.add.length < 2 || o.add.length > 4 || !o.add.every(function (v) { return whole(v) && v >= 1; })) fail('candy', name + ' needs `add`: two to four whole numbers');
        ans = o.add.reduce(function (s, v) { return s + v; }, 0); if (ans > 999) fail('candy', name + ' adds past 999'); P = ans >= 100 ? 3 : 2;
        o.add.forEach(function (v) { digits(v).forEach(function (q, k) { c[k] += q; }); }); if (c[0] < 10 && !(P === 3 && c[1] > 9)) fail('candy', name + ' has nothing to pack: pick numbers whose ones or tens add past 9');
        trap = o.trap == null ? (c[0] > 9 ? ans - 10 : ans - 100) : +o.trap;
    } else if (Array.isArray(o.take)) {
        kind = 'take'; a = o.take[0]; b = o.take[1]; if (o.take.length !== 2 || !whole(a) || !whole(b) || b < 1 || a <= b || a > 999) fail('candy', name + ' needs `take`: [have, order] with have bigger than order, up to 999');
        ans = a - b; P = a >= 100 ? 3 : 2; c = digits(a); need = digits(b); top = num(c.map(function (v, k) { return Math.abs(v - need[k]); })); if (o.trap == null && top === ans) fail('candy', name + ' needs no box opened, so give it a `trap`'); trap = o.trap == null ? top : +o.trap;
    } else fail('candy', name + ' needs `add`: [a, b] or `take`: [have, order]');
      if (c.some(function (v) { return v > 29; })) fail('candy', name + ' puts more than 29 in one pile');
      if (!whole(trap) || trap < 1 || trap >= Math.pow(10, P) || trap === ans) fail('candy', name + ' needs a `trap` number that is not the answer (got ' + trap + ')');
      return { kind: kind, P: P, c: c, need: need, ans: ans, trap: trap, nums: (o.add || o.take).slice() };
    };
    return K.build('candy', spec, {
      picks: ['🍓', '🍊', '🍇', '🍏', '🍋', '🫐'], pickLabel: 'This flavor today', lines: ['Pick a flavor!', 'Pull the lever 3 times!'], intro: 'Pick a flavor. Pull the lever 3 times!',
      host: K.str(spec.maker || '🧑‍🍳'), hostLabel: 'The candy maker', emoji: '🍬', done: 'All aboard!', last: 'Last order. You can do it!', askSize: 4.2, cheerAt: [50, 34], height: 124, pickY: 110,
      star: function (G, i) { return ['🍬', '🍭'][i % 2]; },
      like: function (r) { return r.kind + r.nums.length + r.P + (r.kind === 'take' ? (r.c[1] ? '' : 'zero') + (r.need[0] > r.c[0] ? 'a' : '') + (r.need[1] > r.c[1] ? 'b' : '') : ''); },
      read: read,
      data: function (G) { return { p: G.r.c.slice(), g: [0, 0, 0], at: -1, inn: 0, lab: [0, 0, 0], wrote: false }; },
      say: function (G) { // the example that opens the game has small numbers, so it is over soon
        if (G.demo && !G.index) Object.assign(G.r, read(G.r.kind === 'take' ? { take: G.r.P === 3 ? [200, 10] : [31, 12] } : G.r.P === 2 ? { add: G.r.nums.length === 2 ? [15, 16] : G.r.nums.length === 3 ? [14, 15, 13] : [11, 14, 13, 15] } : { add: G.r.nums, trap: G.r.trap }, 'the example'));
        return G.r.kind === 'add' ? 'Sweep the candies into the box!' : 'Fill the bag. Then write what is left!'; },
      ask: function (G) {
        var r = G.r, n = r.nums, w = PARTY[G.index % PARTY.length], i = G.index;
        if (G.writing) return r.kind === 'add' ? 'How many candies is that in all? Write the label!' : 'How many are left for the shop? Write the label!';
        if (r.kind === 'take') return nameOf(i) + ' wants ' + n[1] + ' of our ' + n[0] + ' candies. Fill the bag!';
        return n.length === 2 ? w[0] + (/queen|circus/.test(w[0]) ? ' wants ' : ' want ') + n[0] + ' candies, ' + w[1] + ' ' + n[1] + '. Pack every ten!' : n.length === 3 ? w[0] + ' ' + n[0] + ', ' + w[1] + ' ' + n[1] + ', ' + w[2] + ' ' + n[2] + '. Pack every ten!' : 'Four orders: ' + n.slice(0, 3).join(', ') + ' and ' + n[3] + '. Pack every ten!';
      },
      action: function (G) { return G.r.kind === 'add' ? 'Ship it!' : 'All done!'; },
      win: function (G) {
        if (G.demo) return G.r.nums.join(G.r.kind === 'add' ? ' + ' : ' − ') + ' = ' + G.r.ans + '!';
        var r = G.r, m = moves(r), up = Math.floor(r.c[0] / 10); if (r.kind === 'add') return r.nums.join(' + ') + ' = ' + r.ans + '. ' + (up ? 'Ten loose candies made ' + (up > 1 ? 'a box, ' + ['', '', 'two', 'three'][up] + ' times.' : '1 more box.') : 'Ten boxes made 1 more case.');
        return r.nums[0] + ' − ' + r.nums[1] + ' = ' + r.ans + '. ' + (m.some(function (s) { return s.drag === 'case' && s.to !== 'bag'; }) ? m.some(function (s) { return s.drag === 'box' && s.to === 'tray0'; }) ? 'A case gave ten boxes. A box gave ten candies.' : 'Opening a case gave ten more boxes.' : 'Opening a box gave ten more candies.');
      },
      why: function (G) { return G.r.kind === 'add' ? 'Ten candies made a new box. Count that box too!' : 'We opened a box, so one box is gone. Count what is still there!'; },
      // "Watch one first!": what to do
      how: function (G) { var n = presses(moves(G.r, true)), r = G.r; return r.kind === 'add' ? ['Ten candies fill a box. Sweep them in!', { at: n, say: 'Now the label. ' + many(digits(r.ans)[1], 1) + ', ' + many(digits(r.ans)[0], 0) + '.' }] : [{ at: 0, say: r.need[0] > r.c[0] ? 'Too few loose ones? Tip out a box!' : 'Too few boxes? Tip out a case!' }, { at: n, say: 'What is left? Write it down.' }]; },
      // "Let's do one together": why it works, with this round's numbers
      lesson: function (G) {
        var r = G.r, q = digits(r.ans), up = Math.floor(r.c[0] / 10), n = presses(moves(r, true)), end = { at: n, say: 'Read the piles: ' + (r.P === 3 ? many(q[2], 2) + ', ' : '') + many(q[1], 1) + ', ' + many(q[0], 0) + '. ' + r.ans + '!' }, L, zero = r.need[0] > r.c[0] && !r.c[1];
        if (r.kind === 'add') { L = up ? [r.c[0] + ' loose candies! Every ten of them fill a box.', { at: up * 4, say: 'Count the new ' + (up > 1 ? 'boxes' : 'box') + ' too: ' + r.c[1] + ' + ' + up + ' = ' + (r.c[1] + up) + ' boxes.' }] : [r.c[1] + ' boxes! Ten of them fill a case.']; if (up && r.P === 3 && r.c[1] + up > 9) L.push({ at: up * 4, say: 'Now ten boxes fill a case.' }); return L.concat([end]); }
        L = r.need[0] > r.c[0] ? ['The bag wants ' + many(r.need[0], 0) + '. Only ' + r.c[0] + (r.c[0] === 1 ? ' is' : ' are') + ' loose.', { at: zero ? 1 : 0, say: zero ? 'No box to open! So the case gave ten boxes. Now tip one out.' : 'So open a box. It is ten candies.' }] : ['The bag wants ' + many(r.need[1], 1) + '. We have ' + r.c[1] + '. Open a case: ten boxes!'];
        return L.concat([end]);
      },
      steps: function (G, slip) { return moves(G.r, G.demo).concat(dial(slip ? G.r.trap : G.r.ans, G.r.P)); },
      check: function (r, d) { return job(r, d) === 'label' && num(d.lab) === r.ans; },
      trap: function (r, d) { return job(r, d) === 'label' && num(d.lab) === r.trap; },
      ready: function (r, d) { return job(r, d) === 'label' && d.wrote; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, M = X.memo, N = r.P, add = r.kind === 'add', V = K.view(X, 0, 23, 100, 101, 3, true), F = function (i) { return FL[((M.kind || 0) + i) % FL.length]; }, i, k;
        var AREA = N === 3 ? [[66, 29], [35, 28.4], [5.6, 26.6]] : [[51.5, 43], [5.5, 43]], TOP = 27, HIGH = 31, uid = 0, T = [[], [], []], IN = [], BAG = [[], [], []], stolen = 0, trick = null, reveal = false, crank = 0, turn = 0, poke = 0, jig = 0, gulp = 0, wasJob = null, keys = [], SIZE = [], next = 0, held = [0, 0, 0];
        M.train = M.train || []; var dress = X.demo ? 0 : X.index === X.total - 1 ? 5 : X.index % 5;

        /* ---------- the piles. Every thing keeps its place when another one leaves */
        var top = r.c.map(function (v, k) { return add ? v + (k && r.c[k - 1] > 9 ? Math.floor(r.c[k - 1] / 10) + 1 : 0) : v + (k < N - 1 && moves(r).some(function (s) { return s.to === 'tray' + k; }) ? 10 : 0); });
        for (k = 0; k < N; k++) (function () { var w = AREA[k][1], s, m = Math.max(5, top[k]), cap = [7.8, 9.4, 11][k], ry = [1.02, 0.96, 0.92][k]; for (s = cap; s > 3; s -= 0.1) if (Math.floor(w / (s * 1.06)) * Math.floor((HIGH - 1.6) / (s * ry)) >= m) break; SIZE[k] = { s: s, cols: Math.min(Math.floor(w / (s * 1.06)), N === 2 && m < 20 ? 5 : 99), dy: s * ry }; }());
        var spot = function (k, i) { var z = SIZE[k], c = z.cols, w = AREA[k][1], dx = w / c > z.s * 1.24 ? z.s * 1.16 : w / c, x0 = AREA[k][0] + (w - dx * (c - 1)) / 2, j = k ? 0 : ((i * 37 + 11) % 9 - 4) * 0.1; return [x0 + (i % c) * dx + j, TOP + HIGH - 1.2 - z.dy * (0.5 + Math.floor(i / c)) + (k ? 0 : ((i * 23) % 7 - 3) * 0.12)]; };
        var put = function (k, c, late) { var i = 0; while (T[k].some(function (q) { return q.i === i; })) i += 1; var a = spot(k, i), it = { id: uid += 1, i: i, x: a[0], y: a[1], c: c, turn: (i * 47) % 50 - 25, late: late == null ? -1 : late }; T[k].push(it); return it; };
        if (add) r.nums.forEach(function (n, o) { digits(n).forEach(function (q, k) { for (var j = 0; j < q; j++) put(k, o, o * 7 + j); }); }); else for (k = 0; k < N; k++) for (i = 0; i < r.c[k]; i++) put(k, k ? k : 0, i);
        var still = function () { T.forEach(function (t) { t.forEach(function (q) { q.late = -1; }); }); };   // they fall in once, then they lie still
        var sync = function () { d.p = T.map(function (t) { return t.length; }); d.inn = IN.length; d.g = BAG.map(function (t) { return t.length; }); };
        var thing = function (k, x, y, s, c, turn, more) { return k === 2 ? caseAt(x, y, s, more) : k ? boxAt(x, y, s, F(c === 'new' ? 0 : c), more, c === 'new') : candyAt(x, y, s, F(c === 'new' ? 0 : c), turn, more); };
        var pic = function (k, c, s) { return '<svg viewBox="-6 -6 12 12" style="width:100%;height:100%;overflow:visible">' + thing(k, 0, 0, s ? 12 * s : 11, c, 0) + '</svg>'; };

        /* ---------- the open box (or case) that eats ten, and the customer's bag */
        var BX = 50, BY = 92, dent = function (i, k) { var w = k ? 11.4 : 10.2; return [BX + (i % 5 - 2) * w, BY + (i < 5 ? -4.6 : 5.6)]; };
        var secs = []; if (!add) { var W = [N === 3 ? 25 : 32, N === 3 ? 24 : 32, 20], x9 = 97; for (k = 0; k < N; k++) { x9 -= W[k]; secs[k] = [x9, W[k]]; } }
        var POCKET = secs.map(function (a, k) { var n = Math.max(1, r.need[k]), best = [1, 0], c, z; for (c = 1; c <= 5; c++) { z = Math.min((a[1] - 2) / c, 20 / Math.ceil(n / c), [8.4, 10, 11][k]); if (z > best[1] + 0.05) best = [c, z]; } return best; });
        var slot = function (k, i) { var a = secs[k], c = POCKET[k][0], z = POCKET[k][1], n = Math.max(1, r.need[k]), rows = Math.ceil(n / c), y = Math.floor(i / c), m = Math.min(c, n - y * c); return [a[0] + a[1] / 2 + (i % c - (m - 1) / 2) * z, 94.6 + (y - (rows - 1) / 2) * z, z * 0.95]; };
        var scoop = function (k) { var n = 0, was = job(r, d); while (n < (X.demo ? 3 : 1) && job(r, d) === was && !(n && was === 'give' && BAG[0].length >= r.need[0]) && !(n && !IN.length && was !== 'give') && scoop1(k)) n += 1; return n > 0; };
        var scoop1 = function (k) { // one thing leaves the pile. In an order it lands in the open box, for a customer in the bag
          var at = f[k] && f[k].want, t = T[k], q = t[0], j; if (at != null) for (j = 0; j < t.length; j++) if (t[j].id === at) q = t[j]; if (f[k]) f[k].want = null; if (!q) { sound('no'); return false; }
          var now = job(r, d), to; gulp = 0;
          if (now === 'give' && k === 0) { if (BAG[0].length >= r.need[0]) { sound('no'); fx.note(st, 16, 72, 'No more!', '#ffffff'); X.say('No more loose ones, thank you!'); return false; } to = slot(0, BAG[0].length); BAG[0].push(q); }
          else if (now === 'pack' + k) { to = dent(IN.length, k); IN.push(q); d.at = k; } else { sound('no'); return false; }
          var from = [q.x, q.y], end = t.filter(function (z) { return z !== q && !z.wait; }).pop(); if (q === t[0] && end) { t.splice(0, 1); t.splice(t.indexOf(end), 1); t.unshift(end); end.i = q.i; end.x = q.x; end.y = q.y; } else t.splice(t.indexOf(q), 1);   // the first place never empties: the next one rolls over to it
          still(); sync(); d.moved = true; sound('pop'); fx.fly(st, '', from, [to[0], to[1]], { html: pic(k, q.c), size: SIZE[k].s, ms: 260, high: 9, spin: 200 });
          if (X.teach >= 2 || X.help) fx.note(st, to[0], to[1] - 5, now === 'give' ? BAG[0].length : IN.length, '#ffffff');
          if (IN.length === 10) shut(k); return true;
        };
        var shut = function (k) { // the tenth one: the lid snaps shut and the box hops onto its pile
          IN = []; var it = put(k + 1, 'new'); it.wait = true; sync(); d.at = -1; gulp = 1; sound('chop'); K.sound('ding'); fx.boom(st, 'spark', BX, BY, { n: 26, colors: [GOLD, '#ffffff', RED] }); fx.note(st, BX, BY - 16, k ? 'Clack! 10!' : 'Gulp! 10!', '#ffd63b'); if (X.teach || X.help) X.say(k ? 'Ten boxes make 1 case!' : 'Ten candies make 1 box!');
          X.sk.after(X.demo ? 260 : 620, function () { fx.fly(st, '', [BX, BY], [it.x, it.y], { html: pic(k + 1, 'new'), size: SIZE[k + 1].s * 1.25, ms: 420, high: 16, spin: 360, then: function () { it.wait = false; fx.boom(st, 'star', it.x, it.y, { n: 10 }); sound('ding'); X.draw(); } }); if (gulp !== 1) return; gulp = 0; X.draw(); });
        };
        var tip = function (k, sp) { // a box (k = 1) or a case (k = 2) is turned upside down over the tray below it
          var t = T[k], q = cur(k), z; if (!q) return; if (T[k - 1].length + 10 > (k === 1 ? 29 : 19)) { sound('no'); X.say('That is plenty! Use those first.'); return; }
          t.splice(t.indexOf(q), 1); held[k] = 0; still(); for (z = 0; z < 10; z++) put(k - 1, q.c, z); sync(); X.sk.after(1100, still); d.moved = true; sound('chop'); K.sound('toot'); fx.shake(st, 0.7); var a = AREA[k - 1]; fx.boom(st, 'star', a[0] + a[1] / 2, TOP + 12, { n: 16, colors: [F(0)[1], F(1)[1], GOLD] }); fx.note(st, a[0] + a[1] / 2, TOP + 6, '+10', '#ffd63b'); X.say('1 ' + ONE[k] + ' is 10 ' + MANY[k - 1] + '!');
        };
        var hand1 = function (k) { // a box goes into the bag
          var q = cur(k); if (!q) return; if (BAG[k].length >= r.need[k]) { sound('no'); fx.note(st, 16, 72, 'No, thank you!', '#ffffff'); X.say(r.need[k] ? 'That is enough ' + MANY[k] + '!' : 'A whole ' + ONE[k] + ' is too much!'); return; }
          T[k].splice(T[k].indexOf(q), 1); held[k] = 0; BAG[k].push(q); sync(); d.moved = true; sound('pop'); var a = slot(k, BAG[k].length - 1); fx.boom(st, 'dust', a[0], a[1] + 3, { n: 8 });
        };

        /* ---------- hands */
        var f = [null, null, null], live = function (k) { return function () { if (!X.started() || X.won() || X.busy || st.picked) return false; var j = job(r, d); return j === 'pack' + k || (j === 'give' && k === 0 && (T[0].length > 0 || BAG[0].length < r.need[0])); }; };
        var sweep = function (k) { // the finger sweeps over the things themselves
          var got = 0, key = 'one' + k, a = AREA[k]; f[k] = { want: null };
          f[k].hot = K.hot(X, key, a[0] + 5, TOP + 20, 10, 10, k ? 'One box into the case' : 'One loose candy', function () { if (scoop(k)) got += 1; });
          var near = function (x, y) { var best = null, e = 1e9, R = Math.max(5, SIZE[k].s * 0.8); T[k].forEach(function (q) { var v = Math.hypot(q.x - x, q.y - y); if (v < e && !q.wait) { e = v; best = q; } }); return best && e <= R ? best : null; };
          K.touch(st, { x: a[0] - (k ? 1 : 4), y: TOP - 2, w: a[1] + (k ? 2 : 8), h: HIGH + 7, z: 11,   // always listening, so no touch is lost when the job changes
            on: function () { return !X.won() && !st.picked; }, inc: key, dec: key, value: function () { return got; }, start: function (p) { if (!X.started()) { if (X.step() === 1) st.sprites.play.el.click(); return; } if (live(k)() && near(p[0], p[1])) return; K.nope(st, p[0], p[1]); jig += 1; T[k].forEach(function (q) { q.turn = -q.turn + (jig % 2 ? 24 : -24); }); X.draw(); }, want: function (x, y) { var q = live(k)() ? near(x, y) : null; if (!q) return got; f[k].want = q.id; return got + 1; } });
        };
        sweep(0); if (N === 3 && add) sweep(1);
        var cur = function (k) { var t = T[k], h = t.filter(function (q) { return q.id === held[k]; })[0]; return h || t.filter(function (q) { return !q.wait; }).sort(function (a, b) { return b.i - a.i; })[0] || null; };
        var grab = [null, null, null];
        if (!add) {
          var zone = function (id, x, y, w, h, take) { st.zone({ id: id, x: x, y: y, w: w, h: h, z: 2, look: 'ghost', layout: 'free', showLabel: false, label: id === 'bag' ? 'The bag' : 'The tray', accepts: take, onDrop: function (sp) { if (sp.zoneRef) sp.zoneRef._remove(sp); if (X.won() || !X.started() || job(r, d) !== 'give') { sp.home(); return; } X.wave += 1; X.say(X.askFor()); var k = sp.data.k; if (id === 'bag') hand1(k); else tip(k, sp); X.draw(); } }); };
          zone('bag', 24, 70, 73, 32, ['box', 'case']); zone('tray0', AREA[0][0] - 1, TOP - 1, AREA[0][1] + 2, HIGH + 2, ['box']); if (N === 3) zone('tray1', AREA[1][0] - 1, TOP - 1, AREA[1][1] + 2, HIGH + 2, ['case']);
          for (k = 1; k < N; k++) (function (k) {
            var z = Math.max(9.8, SIZE[k].s * 1.04), sp = grab[k] = X.g(st.sprite({ id: ONE[k], html: '', w: z, h: z, x: 50, y: 50, z: 14, drag: true, kind: ONE[k], data: { k: k }, label: k === 1 ? 'A box of ten candies' : 'A case of ten boxes' })), was = null, tray = AREA[k - 1];
            sp.lay = function () { var q = cur(k), on = X.started() && !X.won() && q && job(r, d) === 'give', html = q && pic(k, q.c, SIZE[k].s / z); if (!on) { sp.hide(); was = null; return; } if (html !== was) { sp.set({ html: html, w: z, h: z }); was = html; } sp.setHome(q.x, q.y); if (!sp.el.classList.contains('sk-held')) sp.moveTo(q.x, q.y, { jump: true }); sp.show(); };
            // over the tray it turns upside down
            sp.el.addEventListener('pointermove', function () { var g = sp.el.firstChild; if (!g || !g.style) return; var over = sp.el.classList.contains('sk-held') && sp.x > tray[0] - 4 && sp.x < tray[0] + tray[1] + 4 && sp.y < TOP + HIGH + 4; g.style.transition = 'transform .2s'; g.style.transform = over ? 'rotate(180deg) scale(1.25)' : ''; });
            ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { var g = sp.el.firstChild; if (g && g.style) g.style.transform = ''; }); });
            // any box of the pile can be picked up, not only the top one
            var pad = document.createElement('div'); pad.setAttribute('aria-hidden', 'true'); pad.style.cssText = 'position:absolute;touch-action:none;cursor:grab;z-index:12;left:calc(' + AREA[k][0] + '*1cqw);top:calc(' + TOP + '*1cqw);width:calc(' + AREA[k][1] + '*1cqw);height:calc(' + HIGH + '*1cqw)'; st.el.appendChild(pad); sp.pad = pad;
            pad.addEventListener('pointerdown', function (e) { if (st.locked || X.won() || !X.started() || job(r, d) !== 'give') return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, best = null, m = 1e9; if (st.picked) { st._dropInto(st.picked, st.zones['tray' + k] || st.zones.bag, null, true); return; } T[k].forEach(function (q) { var v = Math.hypot(q.x - x, q.y - y); if (v < m) { m = v; best = q; } }); if (!best || m > SIZE[k].s) { K.nope(st, x, y); return; } e.preventDefault(); held[k] = best.id; X.draw(); try { sp.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: true, button: 0, clientX: e.clientX, clientY: e.clientY })); } catch (x2) { /* an old browser: the top one still works */ } });
          }(k));
        }
        // the label: a drum for every place. A finger rolls it up or down
        var LX = 41, LY = 89, drum = function (k) { return N === 3 ? LX + (1 - k) * 16 : LX + (0.5 - k) * 17; };
        for (k = 0; k < N; k++) (function (k) {
          var roll = function (v) { return function () { if (job(r, d) !== 'label') { sound('no'); return; } d.lab[k] = (d.lab[k] + v + 10) % 10; d.wrote = true; d.moved = true; gulp = 0; trick = null; stolen = 0; sound('tick'); }; }, on = function () { return X.started() && !X.won(); };   // before there is a label, a poke tickles the box or the bag
          keys.push(K.hot(X, 'up' + k, drum(k), LY - 6, 14, 10.4, 'One more ' + PLACE[k], roll(1)), K.hot(X, 'dn' + k, drum(k), LY + 9.4, 14, 10.4, 'One less ' + PLACE[k], roll(-1)));
          K.touch(st, { x: drum(k) - 8, y: LY - 13, w: 16, h: 29, z: 12, on: on, scrub: { y: ['dn' + k, 'up' + k] }, per: 4.6, tap: function (x, y) { if (job(r, d) === 'label') return y < LY + 1.6 ? 'up' + k : 'dn' + k; poke += 1; sound('pop'); fx.note(st, 50, 74, job(r, d) === 'give' ? ['Yum!', 'More!', 'Mmm!'][poke % 3] : ['Hee hee!', 'That tickles!', 'Feed me!'][poke % 3], '#ffffff'); X.draw(); } });
        }(k));

        /* ---------- pictures */
        var shelf = function () { var s = '', k, n, see = X.teach || X.help; for (k = 0; k < N; k++) { var a = AREA[k]; n = T[k].length; s += D.rect(a[0] - 2, TOP - 2, a[1] + 4, HIGH + 4.6, k ? '#8a4f26' : '#d7f1f4', 2.6) + D.rect(a[0] - 0.8, TOP - 0.8, a[1] + 1.6, HIGH + 2, k ? '#fbe3c0' : '#f7fdff', 1.8) + D.rect(a[0] - 0.8, TOP - 0.8, a[1] + 1.6, 2.4, 'rgba(70,30,10,.1)', 1.8) + (k ? '' : D.rect(a[0] + 0.6, TOP + 0.4, 1, HIGH - 2, '#ffffff', 0.5)); }
          for (k = 0; k < N; k++) { var hide = grab[k] && !grab[k].el.classList.contains('sk-hidden') ? cur(k) : null; T[k].forEach(function (q, j) { if (q === hide || q.wait || gone(k, q)) return; var kid = q.late >= 0 && !fx.calm ? 'class="k-fall" style="animation-delay:' + (q.late * 0.05).toFixed(2) + 's"' : ''; s += thing(k, q.x, q.y, SIZE[k].s, q.c, q.turn, kid); }); }
          for (k = 0; k < N; k++) { n = T[k].length; var w = Math.min(AREA[k][1], N === 3 ? 26 : 36), t = see && (k || job(r, d) !== 'pack0') ? k === 0 ? n + ' loose' : many(n, k) : ['loose', 'boxes', 'cases'][k]; s += P.plank(AREA[k][0] + AREA[k][1] / 2 + (k ? 0 : jig % 2 * 0.8), TOP + HIGH + 3.6, w, 6, t, 4); } if (!add && job(r, d) === 'give') for (k = 0; k < N - 1; k++) if (!T[k].length && BAG[k].length < r.need[k]) { a = AREA[k]; s += K.txt(a[0] + a[1] / 2 + (jig % 2), TOP + HIGH - 6, 'empty!', 5, '#b06a3a'); if (see) { n = AREA[k + 1]; s += '<g class="k-glow">' + D.path('M' + (n[0] + n[1] * 0.6) + ' ' + (TOP + 9) + 'Q' + (a[0] - 1) + ' ' + (TOP - 1) + ' ' + (a[0] + a[1] * 0.42) + ' ' + (TOP + 13), 'none', 'stroke="' + RED + '" stroke-width="1.400" stroke-dasharray="3 2"') + D.poly([[a[0] + a[1] * 0.42 + 2.2, TOP + 17], [a[0] + a[1] * 0.42 - 3, TOP + 13.6], [a[0] + a[1] * 0.42 + 2.4, TOP + 11.4]], RED) + '</g>'; } } return s; };
        var gone = function (k, q) { if (trick !== 'took') return false; var a = digits(stolen), t = T[k], i = t.indexOf(q); return i >= t.length - a[k]; };
        var openBox = function (k) { // it has eyes on its lid and a mouth full of dents
          var c = k ? '#c98246' : F(0)[1], n = IN.length, w = k ? 62 : 56, a = P.grad([P.light(c, 0.18), P.dark(c, 0.12)]), s = a.def, i, e, up = gulp || poke ? 'class="k-shake"' : '', eye = function (x) { return D.circ(x, BY - 19, 4.2, '#ffffff', 'stroke="' + P.dark(c, 0.4) + '" stroke-width=".5"') + (gulp || poke % 2 ? '<path d="M' + (x - 2.4) + ' ' + (BY - 18.6) + 'q2.400 -3 4.800 0" stroke="' + INK + '" stroke-width="1.200" fill="none" stroke-linecap="round"/>' : D.circ(x + 0.4, BY - 18.4 - Math.min(1.8, n * 0.1), 2, INK) + D.circ(x + 1, BY - 19.4, 0.7, '#fff')); };
          s += D.oval(BX, BY + 14.6, w / 2 + 2, 2.4, 'rgba(60,25,5,.25)') + '<path d="M' + (BX - w / 2 + 2) + ' ' + (BY - 9) + 'q-1 -16 6 -16h' + (w - 16) + 'q7 0 6 16z" fill="' + a.url + '" stroke="' + P.dark(c, 0.35) + '" stroke-width=".7"/>' + eye(BX - 8) + eye(BX + 8);
          s += D.rect(BX - w / 2, BY - 11, w, 25, a.url, 3.4, 'stroke="' + P.dark(c, 0.35) + '" stroke-width=".7"') + D.rect(BX - w / 2 + 2, BY - 9.6, w - 4, 20.6, P.dark(c, 0.5), 2.6);
          for (i = 0; i < 10; i++) { e = dent(i, k); s += i < n ? thing(k, e[0], e[1], k ? 9.6 : 9.4, IN[i].c, IN[i].turn / 2) : D.rect(e[0] - 4.3, e[1] - 4.3, 8.6, 8.6, P.dark(c, 0.62), k ? 1.4 : 4.3, 'stroke="' + P.light(c, 0.3) + '" stroke-width=".4" stroke-dasharray="1.4 1.1"'); }
          s += D.rect(BX + w / 2 - 15, BY + 10.4, 13, 6.6, '#fffaf0', 1.6, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(BX + w / 2 - 8.5, BY + 15.4, n + '/10', 4.4, INK); return '<g ' + up + '>' + s + '</g>'; };
        var guest = function (x, y, s, i, mood) { var w = WHO[i % WHO.length]; return GUESTS ? D.pic(GUESTS[i % GUESTS.length], x, y - 9 * s, 17 * s) : P.monster(x, y, s, w[1], mood, w[2]); };
        var bagPic = function () { // the bag, with a pocket for every kind. The dashed places show only while there is help
          var s = '', a = P.grad(['#fff6e2', '#f3dcb2']), see = X.teach || X.help, k, i, n; s += guest(12, 116, 1.5, X.index, poke % 2 ? 'chew' : BAG[0].length + BAG[1].length + BAG[2].length ? 'happy' : 'wow') + a.def + '<path d="M24 74l4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3V' + 104 + 'q0 3 -3 3H27q-3 0 -3 -3z" fill="' + a.url + '" stroke="#b98a52" stroke-width=".7" stroke-linejoin="round"/>';
          s += D.rect(27, 74.6, 22, 8.4, RED, 2) + K.txt(38, 81.2, r.nums[1], 7, '#ffffff'); for (k = 0; k < N; k++) { if (k) s += D.line(secs[k - 1][0], 84.6, secs[k - 1][0], 104, '#d3ab72', 0.5, 'stroke-dasharray="1.6 1.2"'); }
          for (k = 0; k < N; k++) { for (i = 0; i < Math.max(BAG[k].length, see ? r.need[k] : 0); i++) { n = slot(k, i); s += i < BAG[k].length ? thing(k, n[0], n[1], n[2], BAG[k][i].c, 0) : k ? D.rect(n[0] - n[2] / 2, n[1] - n[2] * 0.43, n[2], n[2] * 0.86, 'none', 1, 'stroke="#c39a62" stroke-width=".5" stroke-dasharray="1.4 1"') : D.circ(n[0], n[1], n[2] * 0.4, 'none', 'stroke="#c39a62" stroke-width=".5" stroke-dasharray="1.4 1"'); } }
          return s + K.txt(72, 81, (BAG[2].length * 100 + BAG[1].length * 10 + BAG[0].length) + ' in the bag', 4.2, '#9b6a35'); };
        var tag = function () { // the big label: the sum, a little picture over every drum, the number
          var w = N === 3 ? 58 : 50, x = LX - w / 2, y = LY - 23, s = '', k, v, c, g, eq = add ? r.nums.join(' + ') : r.nums[0] + ' − ' + r.nums[1], bad = trick && X.help && !X.solo, q = digits(r.ans);
          s += D.path('M' + (LX - 6) + ' ' + (y + 1) + 'q6 -7 12 0', 'none', 'stroke="#c0392b" stroke-width="1"') + D.rect(x, y + 1, w, 41.5, '#b98a52', 3.4) + D.rect(x, y, w, 41.5, '#fffaf0', 3.4, 'stroke="#d9b885" stroke-width=".6"') + D.circ(LX, y + 2.4, 1.1, '#c79a5e') + K.txt(LX, y + 9.2, eq + ' =', eq.length > 12 ? 4.6 : 6, INK);
          for (k = 0; k < N; k++) { c = drum(k); v = d.lab[k]; g = P.grad(['#a9683a', '#fff6e4', '#ffffff', '#fff6e4', '#a9683a']); s += g.def + D.rect(c - 7, LY - 6.6, 14, 21, BROWN, 2.4) + D.rect(c - 5.9, LY - 5.5, 11.8, 18.8, g.url, 1.6, bad && v !== q[k] ? 'stroke="' + RED + '" stroke-width="1.200"' : '') + thing(k, c, LY - 9.4 + (k ? -0.3 : 0), 6.2, 0, 0) + K.txt(c, LY + 7.6, X.won() ? q[k] : v, 11, INK) + '<path d="M' + (c - 2.4) + ' ' + (LY - 2.6) + 'l2.400 -2 2.400 2M' + (c - 2.4) + ' ' + (LY + 10.6) + 'l2.400 2 2.400 -2" fill="none" stroke="#c0392b" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>'; }
          return s; };
        var thief = function () { var m = trick === 'took' ? 'grab' : trick === 'who' ? 'who' : 'sly', s = '', a = digits(stolen), n = 0, k, i, big = trick ? 'class="k-pop"' : ''; s += raccoon(86, 124, 1.02, m, dress, trick ? 'class="k-shake"' : 'class="k-bob"');
          if (trick === 'took') { for (k = N - 1; k >= 0; k--) for (i = 0; i < Math.min(a[k], 4); i++) { s += thing(k, 86 + (n % 2 ? 7.6 : n && a[2] + a[1] + a[0] > 1 ? -7.6 : a[2] + a[1] + a[0] > 1 ? -7.6 : 0), 107 - Math.floor(n / 2) * 9, k ? 13 : 8, 'new', 0, big); n += 1; } }
          var t = trick === 'took' ? null : trick === 'who' ? ['It was', 'not me!'] : X.teach >= 1 || X.help ? ['Not on the', 'label? Mine!'] : ['Hee hee!']; return s + (t ? say2(N === 3 ? 70.5 : 69, 66, 28, t, 'r', N === 3 ? 4 : 4.2) : ''); };
        var station = function () { // the candy train: every order that left, with its number
          var s = '', sk = P.grad(['#ffb7a1', '#ffd9b0', '#fff3d9']), L = M.train.length, e = L > 5 ? 0.84 : 1, i, k, j, w = 15.6 * e, y = 104; s += sk.def + D.rect(0, 22, 100, 103, sk.url) + P.sun(80, 44, 7, '#ffd97a') + P.cloud(22, 38, 0.9) + P.cloud(58, 33, 0.7) + D.path('M0 125V84q14 -10 30 -3t32 -4 38 2V125z', '#f2a3b3') + D.path('M0 125V94q20 -8 42 0t58 -3V125z', '#f7c1c9');
          [[9, 88, RED], [34, 82, '#8a5bd6'], [63, 86, TEAL], [91, 84, '#f58a2c']].forEach(function (t) { s += D.line(t[0], t[1], t[0], t[1] - 13, '#ffffff', 1.3) + D.circ(t[0], t[1] - 17, 5.4, t[2]) + D.circ(t[0], t[1] - 17, 3.4, '#ffffff', 'opacity=".5"') + D.circ(t[0], t[1] - 17, 1.7, t[2]); });
          s += D.rect(0, y + 4.4, 100, 22, '#d99a63') + D.rect(0, y + 4.4, 100, 1.2, '#8a5a34'); for (i = 0; i < 17; i++) s += D.rect(i * 6 + 1, y + 5.6, 3, 1.8, '#8a5a34'); s += '<g class="k-bob" style="animation-duration:.7s">';
          s += '<g transform="translate(' + (90 - (1 - e) * 4) + ' ' + y + ') scale(' + e + ')">' + (RIDE ? D.pic(RIDE[X.index % RIDE.length], 0, -7, 19) : D.rect(-9, -10, 13, 11, RED, 2) + D.rect(-9, -19, 8, 11, '#c93343', 1.4) + D.rect(-7.4, -17.4, 4.8, 5, '#fff3c4', 0.8) + D.rect(-10, -20.4, 10, 2.4, GOLD, 1) + D.rect(0.2, -15.4, 3, 6, INK, 0.6) + D.rect(-0.8, -17, 5, 2, GOLD, 0.8) + D.circ(4.6, -4.6, 2.2, GOLD) + D.circ(-5.4, 1.4, 3, INK) + D.circ(1.8, 1.4, 3, INK) + D.circ(-5.4, 1.4, 1.2, GOLD) + D.circ(1.8, 1.4, 1.2, GOLD)) + '</g>';
          M.train.forEach(function (t, i) { var x = 90 - 5 - (i + 1) * w - (L > 5 ? 1 : 0), now = i === L - 1, g = digits(t.n), c = FL[(t.c) % FL.length], b = ''; b += D.line(x - w / 2 - 0.4, y - 1, x - w / 2 + 1, y - 1, INK, 0.9);
            if (t.who == null) { for (j = 0; j < g[2]; j++) b += caseAt(x + (j % 2 - 0.5) * 6 * e, y - 11 - Math.floor(j / 2) * 4.7, 5.8 * e); if (!g[2]) for (j = 0; j < g[1]; j++) b += boxAt(x + (j % 3 - 1) * 4.5 * e, y - 11 - Math.floor(j / 3) * 3.9, 4.4 * e, c); k = y - 10.6 - Math.ceil(g[2] ? g[2] / 2 : g[1] / 3) * (g[2] ? 4.7 : 3.9); for (j = 0; j < g[0]; j++) b += candyAt(x + (j % 5 - 2) * 2.6 * e, k - Math.floor(j / 5) * 2.4, 3.3 * e, FL[(t.c + 1) % FL.length], j * 40); } else b += guest(x, y - 5.6, 0.92 * e, t.who, 'happy') + D.pic('🛍️', x + 4.4 * e, y - 9.6, 6 * e);
            b += D.rect(x - w / 2 + 0.6, y - 9, w - 1.2, 9.4, '#fffaf0', 1.4, 'stroke="' + c[1] + '" stroke-width="1"') + K.txt(x, y - 2.2, t.n, 6.2 * e, INK) + D.circ(x - 3.8 * e, y + 1.8, 2.5 * e, INK) + D.circ(x + 3.8 * e, y + 1.8, 2.5 * e, INK) + D.circ(x - 3.8 * e, y + 1.8, 0.9, GOLD) + D.circ(x + 3.8 * e, y + 1.8, 0.9, GOLD); s += '<g ' + (now && !fx.calm ? 'class="k-fall"' : '') + '>' + b + '</g>'; });
          s += '</g>'; var end = X.index === X.total - 1 && !X.demo, line = [['Zero left', 'for me? Hmpf!'], ['My best', 'mustache!'], ['How did you', 'see me?'], ['I am only', 'a flower!'], ['I am just', 'a granny!']][dress % 5];
          return s + (end ? raccoon(20, 79, 0.82, 'grab', 5, 'class="k-bob"') + say2(36, 44, 42, ['I work here now!'], 'l', 4.6) : raccoon(20, 79, 0.82, 'oh', dress, 'class="k-shake"') + say2(36, 42, 34, line, 'l', 4.4)); };
        var maker = function () { // the warm-up: a gumball machine with a lever
          var c = F(0), a = P.grad([P.light(c[1], 0.2), P.dark(c[1], 0.15)]), s = a.def + P.glow(50, 64, 44, '#ffffff', 0.8), i, n = 14 + crank * 4; s += D.oval(50, 100, 24, 3, 'rgba(60,25,5,.25)') + D.rect(34, 80, 32, 20, a.url, 4) + D.rect(31, 96, 38, 5, P.dark(c[1], 0.3), 2) + D.circ(50, 60, 23, '#ffffff', 'opacity=".85" stroke="#ffffff" stroke-width="1.600"') + D.circ(50, 60, 23, 'none', 'stroke="' + P.dark(c[1], 0.25) + '" stroke-width="1.200"');
          for (i = 0; i < n; i++) { var y = 78 - Math.floor(i / 6) * 6.2, r0 = Math.sqrt(Math.max(0, 420 - (y - 60) * (y - 60))), x = 50 + ((i % 6) - 2.5) * Math.min(6.6, r0 / 3.2) + (i % 2); s += candyAt(x, y, 7, F(i % 3), i * 47); }
          s += D.path('M37 47q4 -7 11 -8', 'none', 'stroke="#ffffff" stroke-width="2" opacity=".9"') + D.rect(40, 34, 20, 5, P.dark(c[1], 0.2), 2) + D.circ(43, 89, 1.6, INK) + D.circ(57, 89, 1.6, INK) + '<path d="M46 91q4 ' + (crank % 2 ? 6 : 3) + ' 8 0" fill="' + (crank % 2 ? '#7a1d2a' : 'none') + '" stroke="' + INK + '" stroke-width="1" stroke-linecap="round"/>'; return s + '<g transform="rotate(' + (crank % 2 ? 60 : 0) + ' 68 88)">' + D.line(68, 88, 78, 74, INK, 2) + D.circ(78.6, 73, 3.4, GOLD) + '</g>' + D.circ(68, 88, 2.4, INK); };

        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 66, x: 53, y: 67, label: 'The candy machine', hand: [80, 80], onTap: function (n) { crank = n; sound('chop'); K.sound('toot'); fx.boom(st, 'star', 50, 92, { n: 8, colors: [F(0)[1], F(1)[1], F(2)[1]] }); for (var q = 0; q < 3; q++) fx.fly(st, '', [50, 92], [24 + q * 26, 122], { html: pic(0, q), size: 9, high: 22, ms: 560, spin: 400 }); fx.note(st, 50, 40, ['Clonk!', 'Clonk clonk!', 'Candy!'][n - 1], '#ffd63b'); } });
        if (X.G.writing) { X.G.writing = false; X.say(X.askFor()); }   // back from a lesson: the candies are loose again, so the first question comes back too
        return {
          draw: function () {
            var j = job(r, d), s = '', k, q; if (reveal) { if (!station.svg) station.svg = station(); V.set(station.svg); grab.forEach(function (g) { if (g) g.hide(); }); return; }
            if (!X.started()) { V.set(maker()); return; }
            X.G.writing = j === 'label' && !gulp; if (j !== wasJob) { if (wasJob) { X.say(X.askFor()); if (j === 'label') sound('ding'); } wasJob = j; }
            grab.forEach(function (g) { if (g) g.lay(); }); s = shelf();
            if (gulp || /^pack/.test(j)) s += openBox(j === 'pack1' ? 1 : 0) + raccoon(94, 133, 0.7, 'sly', dress, 'class="k-bob"'); else if (j === 'give') s += bagPic(); else s += '<g class="' + (turn ? '' : 'k-pop') + '">' + tag() + '</g>' + thief();
            if (j === 'label' && !gulp) turn = 1; V.set(s);
            for (k = 0; k < 2; k++) if (f[k]) { q = T[k].filter(function (z) { return !z.wait; })[0]; if (q && live(k)()) { f[k].hot.show(); f[k].hot.moveTo(q.x, q.y, { jump: true }); } else f[k].hot.hide(); }
            keys.forEach(function (q) { if (j === 'label' && !X.won()) q.show(); else q.hide(); });
            if (grab[1]) grab.forEach(function (g) { if (g) g.pad.style.pointerEvents = j === 'give' && X.started() && !X.won() ? 'auto' : 'none'; });
            X.go(j === 'label' && !gulp ? [LX, 115.5, 48, 12] : null, add ? 'Ship it!' : 'All done!');
          },
          point: function () {
            if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help)) return null; var j = job(r, d), k, q = digits(r.ans), a;
            if (/^pack/.test(j)) { a = T[+j.charAt(4)][0]; return a ? [a.x + 3, a.y + 6] : null; }
            if (j === 'give') { for (k = 0; k < N; k++) if (d.g[k] < r.need[k]) { if (!T[k].length) { while (k < N - 1 && !T[k].length) k += 1; a = cur(k); return a ? [a.x + 3, a.y + 6] : null; } a = k ? cur(k) : T[0][0]; return a ? [a.x + 3, a.y + 6] : null; } return null; }
            if (X.teach < 2 && !X.help) return null; for (k = N - 1; k >= 0; k--) if (d.lab[k] !== q[k]) return [drum(k) + 3, (q[k] - d.lab[k] + 10) % 10 > 5 ? LY + 14 : LY - 1]; return null;
          },
          miss: function () {
            var j = job(r, d), v = num(d.lab), off = r.ans - v; if (j !== 'label') { X.say(j === 'give' ? 'The bag is not full yet!' : 'Ten are still loose. Sweep them in!'); return; }
            fx.shake(st, 1.2);
            if (off > 0) { trick = 'took'; stolen = off; sound('toot'); fx.boom(st, 'smoke', 84, 84, { n: 10 }); fx.note(st, 82, 58, 'Mine!', '#ffd63b'); X.say(X.solo ? 'Pockets takes all that is not on the label!' : 'The label says ' + v + '. Pockets takes the other ' + off + '!'); }
            else { trick = 'who'; sound('no'); fx.note(st, 82, 58, 'Me?', '#ffffff'); X.say(X.solo ? 'The label says too many. Who ate them?' : 'The label says ' + v + '. We do not have that many! Who ate them?'); }
            X.later(5200, function () { trick = null; stolen = 0; sound('pop'); X.say(X.askFor()); });
          },
          win: function () {
            trick = null; stolen = 0; M.train.push({ n: add ? r.ans : r.nums[1], c: M.kind || 0, who: add ? null : X.index }); var end = X.index === X.total - 1; fx.boom(st, 'star', LX, LY, { n: 20 }); sound('chop'); X.say(add ? r.nums.join(' + ') + ' = ' + r.ans + '. All on the label!' : r.nums[0] + ' − ' + r.nums[1] + ' = ' + r.ans + '. All on the label!');
            X.sk.after(1250, function () { reveal = true; X.draw(); sound('toot'); fx.boom(st, 'smoke', 91, 84, { n: 12 }); X.sk.after(500, function () { sound('toot'); fx.boom(st, 'confetti', 90 - M.train.length * 14, 88, { n: 40 }); fx.boom(st, 'smoke', 91, 84, { n: 8 }); }); if (!X.demo) X.say(end ? 'Every candy is on its way. Even Pockets got a job!' : 'All aboard the candy train!'); });
            if (end && !X.demo) fx.finale(X, [RED, GOLD, '#8a5bd6']);
          }
        };
      }
    });
  });
}());
