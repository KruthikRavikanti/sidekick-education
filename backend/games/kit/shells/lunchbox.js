/* Sidekick game shell: lunchbox. Mystery Lunchbox. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A lunch stand on a windy pier, for expressions with a letter. All the customers are gulls. Every closed lunchbox hides the same number of treats,
   and that number is called x. Loose treats lie next to the boxes, so "3 boxes and 2 loose ones" is 3x + 2.

     boxes: 3, loose: 2, x: 4      one treat for every gull. Pull gulls onto the ropes, ten on a rope, then the boxes open and feed them.   trap: 34
     trays: [[2, 3], [1, 2]]       two or three orders go on ONE tray: 3x + 5. In the first two rounds the child carries the boxes and the loose ones
                                   off the plates (a loose one in the box lane gets a whole box to itself), later the orders are only written down
                                   and the child pulls boxes and loose ones out of the stock.   trap: [8, 0]
     trays: [[1, 2]], times: 3     three gulls each want x + 2. Pull enough for all of them: 3(x + 2) = 3x + 6.   trap: [3, 2]

   A miss plays out: gulls that got nothing turn around and stare, a gull that wanted one treat drowns in a whole box, a lonely treat shares its box with a moth.
   Round keys: boxes (1 to 6), loose (0 to 9) and x (2 to 9); or trays (1 to 3 pairs) with an optional times (2 to 4); trap;
               by ('plate' or 'stock': carried off the plates, or pulled out of the stock); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), treats (six emoji),
               rules (false: no PEMDAS card at the start of a game that counts 3x + 2). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var CORAL = '#ff6a55', BLUSH = '#ffb9ad', TEAL = '#0f7f8c', NAVY = '#14324a', AMBER = '#ffb52e', CREAM = '#fffaf0', H = 120;

  // the pier: a sunny sea, a lighthouse on its rock, and the awning of the stand along the top
  K.look('lunchbox', { sound: 'wood|4', fx: 'chomp', host: '🧑‍🍳', sleek: { bg: ['#8fd6e6', '#fff0cf'], acc: '#ff5a47', acc2: TEAL, light: true, pattern: 'none', crew: { style: 'cap', gear: 'none', skin: '#8d5a3b', hair: '#1d1a22', top: '#ff5a47' } }, art: function (p) {
    var y = p.top + 50, sky = P.grad(['#6cc6e4', '#aee4ea', '#ffeec8']), sea = P.grad(['#6fd0d2', '#2fa6b8', '#157089']), s = sky.def + sea.def + D.rect(0, 0, 100, y + 1, sky.url), i;
    s += P.glow(77, y - 7, 26, '#fff4c2', 0.9) + D.circ(77, y - 7, 5, '#fff6d6') + P.cloud(24, p.top + 12, 0.9, '#ffffff', 'opacity=".85"') + P.cloud(61, p.top + 5, 0.6, '#ffffff', 'opacity=".7"') + P.cloud(92, p.top + 20, 0.6, '#ffffff', 'opacity=".75"');
    s += D.path('M0 ' + y + 'v-4q4 -3 8 -1.600 4 1 5 3 2 .8 3 2.600z', '#5f9a86') + P.at(4.400, y - 4, 0.62, D.path('M-3 0l1.200 -13h3.600l1.200 13z', '#ffffff') + D.path('M-2.500 -5l.3 -3.600h4.400l.3 3.600z', CORAL) + D.rect(-2.4, -16, 4.800, 3.2, NAVY, 0.6) + D.rect(-1.4, -15.4, 2.800, 2, '#fff3a6') + D.path('M-3 -16l3 -2.600 3 2.600z', CORAL));
    s += D.rect(0, y, 100, p.T - y, sea.url) + D.rect(66, y, 22, 1, '#fff6d6', 0.5, 'opacity=".8"'); for (i = 0; i < 26; i++) s += D.rect((i * 37) % 96, y + 2 + (i * 11) % 42, 3 + (i * 7) % 5, 0.45, '#ffffff', 0.2, 'opacity="' + (0.5 - i * 0.012).toFixed(2) + '"');
    s += P.boat(44, y + 1, 0.55, CORAL) + P.boat(57, y - 0.4, 0.3, TEAL);
    s += D.rect(0, 0, 100, 3, '#0b5f6a'); for (i = 0; i < 10; i++) s += D.path('M' + i * 10 + ' 0h10v16a5 4.200 0 0 1 -10 0z', i % 2 ? CREAM : TEAL) ; return s + D.rect(0, 0, 100, 16, 'rgba(0,0,0,0)') + D.path('M0 16' + 'a5 4.200 0 0 0 10 0'.repeat(10), 'none', 'stroke="rgba(10,50,70,.28)" stroke-width=".6"');
  } });

  /* ------------------------------------------------ the gulls. They stand on (x, y) */
  // mode: '' (waits, bored), 'yum' (has a treat), 'stare' (turns to the front and looks at you)
  var gull = function (x, y, s, mode, o) {
    o = o || {}; var leg = '<path d="M-1 -1.700V0h-1M.8 -1.700V0h-1" fill="none" stroke="#f08a1d" stroke-width=".55"/>', body;
    if (mode === 'stare') body = leg + '<path d="M-3.500 -2.400q-.8 -9.200 3.500 -9.200t3.500 9.200q-1.500 1.400 -3.500 1.400t-3.500 -1.400z" fill="#ffffff" stroke="#8fa6b8" stroke-width=".3"/><path d="M-3.400 -2.500q-.8 -3 .1 -4.700 1.200 2 .9 5.300zM3.400 -2.500q.8 -3 -.1 -4.700 -1.200 2 -.9 5.300z" fill="#9db0c2"/><circle cx="-1.500" cy="-8.600" r="1.450" fill="#ffe27a" stroke="#14324a" stroke-width=".4"/><circle cx="1.500" cy="-8.600" r="1.450" fill="#ffe27a" stroke="#14324a" stroke-width=".4"/><circle cx="-1.500" cy="-8.600" r=".5" fill="#14202c"/><circle cx="1.500" cy="-8.600" r=".5" fill="#14202c"/><path d="M-.9 -7.100h1.800l-.9 2.300z" fill="#f08a1d"/>' + (o.cap ? '<path d="M-2.700 -10.300q0 -2.700 2.700 -2.700t2.700 2.700z" fill="' + NAVY + '"/>' : '');
    else body = leg + '<path d="M-4.900 -.5l2 -4.300q.5 -2.600 1.500 -3.900 -.4 -3 2.300 -3 2.500 0 2.400 2.500 0 .9 -.3 1.800 1 5.200 -2.500 5.600 -1.800 .2 -3.200 -.5z" fill="#ffffff" stroke="#8fa6b8" stroke-width=".28"/><path d="M-5 -.3q0 -4.100 2.700 -5.700 1.900 .4 1.500 2.900 -1.200 2.400 -4.200 2.800z" fill="#9db0c2"/><path d="M-5.100 -.2l.6 -2.300 1.500 1.400z" fill="#33475c"/><path d="M3 -10.200l2.700 .9q.1 .9 -.8 .8l-2 -.4z" fill="#f79a1f"/>'
      + (mode === 'yum' ? '<path d="M.7 -9.600q.7 -.9 1.400 0" fill="none" stroke="#14202c" stroke-width=".45" stroke-linecap="round"/>' : '<circle cx="1.500" cy="-9.700" r=".78" fill="#ffe27a"/><circle cx="1.700" cy="-9.600" r=".4" fill="#14202c"/><path d="M.5 -10.200h2" stroke="#5c7183" stroke-width=".45"/>') + (o.cap ? '<path d="M-1.500 -11q.1 -2.100 2.500 -2.100t2.400 2.100l1.700 .3q-.2 .8 -1.400 .7h-5.200z" fill="' + NAVY + '"/>' : '') + (o.treat ? D.pic(o.treat, 5.700, -7.400, 4.400) : '');
    return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (o.left ? -s : s).toFixed(3) + ' ' + s.toFixed(3) + ')"><g ' + (o.more || '') + '>' + body + '</g></g>';
  };
  // a tin lunchbox, 10 wide and 8 tall, its handle on top. o: t (what the label says), open, treat, n (how many show when it is open), lonely (one treat in all that room)
  var tin = function (x, y, s, o) {
    o = o || {}; var g = P.grad(['#ff8a76', CORAL, '#e04a38']), i, b = g.def + D.oval(0, 0.2, 5.6, 0.8, 'rgba(10,30,45,.2)');
    if (o.open || o.lonely) { b += '<path d="M-4.800 -7.300l-.9 -4.700q0 -.9 1 -.9h9.400q1 0 1 .9l-.9 4.700z" fill="#ffd9d2" stroke="#c23c2c" stroke-width=".4"/>'; if (o.lonely) b += D.rect(-5, -7.6, 10, 7.6, '#8e2a20', 1.2) + D.pic(o.treat, 0, -3, 4) + D.rect(-5, -7.6, 10, 7.6, 'none', 1.2, 'stroke="' + CORAL + '" stroke-width="1"'); else { for (i = 0; i < Math.min(5, o.n == null ? 5 : o.n); i++) b += D.pic(o.treat, -3 + i * 1.500, -8.200 - (i % 2) * 1.200, 3.8); b += D.rect(-5, -6.8, 10, 6.8, g.url, 1.2); } }
    else b += '<path d="M-2 -8v-1.100q0 -1 1 -1h2q1 0 1 1v1.100" fill="none" stroke="' + NAVY + '" stroke-width=".75"/>' + D.rect(-5, -8, 10, 8, g.url, 1.3) + D.rect(-5, -8, 10, 2.2, '#ffa595', 1.1) + D.line(-5, -5.7, 5, -5.7, '#c23c2c', 0.35);
    if (!o.lonely) b += D.rect(-2.9, -5.1, 5.8, 4.3, CREAM, 0.8) + K.txt(0, -1.65, o.t == null ? 'x' : o.t, 4.3, NAVY); return P.at(x, y, s, '<g ' + (o.more || '') + '>' + b + '</g>');
  };
  var moth = function (x, y, s) { return P.at(x, y, s || 1, '<g class="k-bob"><path d="M0 0q-4.600 -4.600 -5.400 -.8 .2 2.600 5.400 1.600zM0 0q4.600 -4.600 5.400 -.8 -.2 2.600 -5.400 1.600z" fill="#e8d6b0" stroke="#8a6a3c" stroke-width=".4"/><path d="M0 .6q-3.400 .2 -3 2.400 1.600 .8 3 -1.800zM0 .6q3.400 .2 3 2.400 -1.600 .8 -3 -1.800z" fill="#d3bb8a" stroke="#8a6a3c" stroke-width=".4"/><circle cx="-3" cy="-.8" r=".7" fill="#8a6a3c"/><circle cx="3" cy="-.8" r=".7" fill="#8a6a3c"/><path d="M0 -1.200v3.600M0 -1.200q-.6 -1.600 -1.600 -1.800M0 -1.200q.6 -1.600 1.600 -1.800" fill="none" stroke="#6b4a22" stroke-width=".7" stroke-linecap="round"/></g>'); };
  var heap = function (x, y, treat, n) { var s = '', i, row = 0, left = n, w = Math.ceil(Math.sqrt(n * 1.7)); while (left > 0 && w > 0) { for (i = 0; i < Math.min(w, left); i++) s += D.pic(treat, x + (i - (Math.min(w, left) - 1) / 2) * 3.4 + (row % 2) * 0.7, y - 2 - row * 2.9, 4.6); left -= w; w -= 1; row += 1; } return s; };
  var plate = function (x, y, w, h, t, size, sub) { return D.rect(x - w / 2, y - h / 2 + 0.8, w, h, 'rgba(10,30,45,.28)', 2) + D.rect(x - w / 2, y - h / 2, w, h, CREAM, 2, 'stroke="' + TEAL + '" stroke-width=".9"') + K.txt(x, y + size * 0.36 - (sub ? 1.4 : 0), t, size, NAVY) + (sub ? K.txt(x, y + h / 2 - 1.7, sub, 3.1, '#3d6274') : ''); };

  // ---- the cook's rule, for games where 3x + 2 gets counted: P E M D A S. Four stops, because M and D are one team, and so are A and S. (`rules: false` skips it)
  // The letters stay over the ropes while the child counts, and the one that is up lights while there is help.
  var RULE = [['P', '( )', 'parentheses', 'what is inside ( ) goes first'], ['E', '3²', 'exponents', 'the small raised number'], ['MD', '× ÷', 'multiply and divide', 'left to right'], ['AS', '+ −', 'add and subtract', 'left to right']];
  var CAPS = ['Every sum has an order. The cook goes top to bottom!', '3x hides a times sign. It means 3 boxes of x. That is an M!', 'M goes before A. Say x is 5. Then 3\u00a0×\u00a05\u00a0=\u00a015.', 'A goes last. 15 and 2 loose ones make 17.'];
  var strip = function (on, y) { return RULE.map(function (q, i) { var w = 20, x = 7 + i * 22, lit = i === on; return D.rect(x, y + 0.7, w, 6.6, 'rgba(10,30,45,.24)', 2) + '<g ' + (lit ? 'class="k-pop"' : '') + '>' + D.rect(x, y, w, 6.6, lit ? '#ffd45c' : CREAM, 2, 'stroke="' + (lit ? '#c2410c' : TEAL) + '" stroke-width="' + (lit ? 0.8 : 0.4) + '"') + K.txt(x + 6.4, y + 4.9, q[0].split('').join(' '), 4.4, lit ? '#7a3a00' : TEAL) + K.txt(x + 14.8, y + 4.8, q[1], 3.6, lit ? '#7a3a00' : '#3d6274') + '</g>'; }).join(''); };
  var big = function (parts, y, z, hot) { var w = parts.map(function (t) { return t.length * z * 0.56 + z * 0.5; }), x = 50 - w.reduce(function (p, q) { return p + q; }, 0) / 2, back = '', out = ''; parts.forEach(function (t, i) { if (i === hot) back = D.rect(x, y - z * 0.94, w[i], z * 1.28, '#ffe08a', 2.2, 'stroke="#e8590c" stroke-width=".7"'); out += K.txt(x + w[i] / 2, y, t, z, i === hot ? '#7a3a00' : NAVY); x += w[i]; }); return back + out; };
  var page = function (n, treat) {
    var s = D.rect(3, 26.6, 94, 58.4, 'rgba(10,30,45,.25)', 3.4) + D.rect(3, 25.8, 94, 58.4, CREAM, 3.4, 'stroke="' + TEAL + '" stroke-width=".9"'), i;
    if (!n) return s + RULE.map(function (q, k) { var y = 28.8 + k * 13.6, x = q[0].length > 1 ? 33 : 21; return '<g class="k-pop" style="animation-delay:' + k * 0.18 + 's">' + q[0].split('').map(function (c, j) { return D.rect(7 + j * 12, y, 11, 11, TEAL, 2.4) + K.txt(12.5 + j * 12, y + 8.2, c, 8, '#ffd45c'); }).join('') + K.txt(x, y + 5, q[2], 4.6, NAVY, 'start') + K.txt(x, y + 9.8, q[3], 3.5, '#3d6274', 'start') + K.txt(87, y + 8, q[1], 6.4, '#e8432f') + '</g>'; }).join('');
    s += strip(n < 3 ? 2 : 3, 28.8) + (n === 1 ? big(['3x', '+', '2'], 49, 9.4, 0) : n === 2 ? big(['3 × 5', '+', '2'], 49, 9.4, 0) : big(['15 + 2', '= 17'], 49, 9.4, 0));
    for (i = 0; i < 3; i++) s += '<g class="k-pop" style="animation-delay:' + i * 0.15 + 's">' + tin(20 + i * 15.4, 71, 1.35, { t: n > 1 ? '5' : 'x' }) + '</g>';
    return s + D.pic(treat, 70, 66, 8) + D.pic(treat, 81, 66, 8) + K.txt(35.4, 79.4, n > 1 ? '3 boxes of 5 = 15' : '3 boxes of x', 4.2, '#c2410c') + K.txt(75.5, 79.4, '2 loose', 4.2, n > 2 ? '#c2410c' : '#3d6274');
  };

  var term = function (b, c) { return (b ? (b === 1 ? '' : b) + 'x' : '') + (b && c ? ' + ' : '') + (c || !b ? c : ''); }, some = function (n) { return n + (n === 1 ? ' box' : ' boxes'); };
  // ropes for the gulls: ten on every rope, five and five
  var CY = 88.4, ropes = function (r) { var n = Math.max(5, Math.ceil(Math.max(r.ans, r.trap) / 10)), rh = Math.min(7.4, 32 / (n - 1)); return { n: n, rh: rh, s: Math.min(0.72, rh / 11), y: n > 5 ? 40.6 : 43 }; };
  var perch = function (r, i) { var q = ropes(r), c = i % 10, row = Math.floor(i / 10); return [13.4 + c * 7.4 + (c > 4 ? 1.8 : 0), q.y + row * q.rh + 1.3 * Math.sin(Math.PI * (c + 0.7) / 10.4)]; };
  var lead = function (r, n) { var a; if (!n) return [6.4, ropes(r).y - 5.4]; a = perch(r, n - 1); return [a[0], a[1] - 2.6]; };
  var seat = function (r, x, y) { var q = ropes(r), row = Math.max(0, Math.min(q.n - 1, Math.round((y - q.y + 2) / q.rh))), c = Math.max(0, Math.min(10, Math.floor((x - (x > 49 ? 1.6 : 0) - 9.7) / 7.4) + 1)); return Math.min(99, row * 10 + c); };
  // the tray: boxes in the upper lane, loose ones in the lower one
  var LX = 18.6, SB = 8.7, SC = 6.55, YB = 77.4, YC = 95.4, laneAt = function (k, n) { return n ? [LX + (n - 0.5) * (k ? SC : SB), k ? YC - 4 : YB - 4.6] : [9, k ? YC - 6 : YB - 6]; };
  // every way to put the plates on the tray: which loose groups go in the box lane or stay behind to make the slip
  var slipOf = function (t, trap) {
    var g = [], out = null, i, code, n; t.forEach(function (p, i) { if (p[0]) g.push(['b' + i, p[0], 1]); if (p[1]) g.push(['c' + i, p[1], 0]); });
    for (code = 0; code < Math.pow(3, g.length) && !out; code++) { var b = 0, c = 0, m = [], ok = true; n = code; for (i = 0; i < g.length; i++) { var w = n % 3; n = Math.floor(n / 3); if (w === 0) { b += g[i][1]; m.push([g[i][0], 'laneB']); } else if (w === 1) { if (g[i][2]) ok = false; c += g[i][1]; m.push([g[i][0], 'laneC']); } } if (ok && b === trap[0] && c === trap[1]) out = m; } return out;
  };

  S.shell.add('lunchbox', function (spec) {
    var rules = spec.rules !== false && [].concat.apply([], (spec.rounds || []).map(function (o) { return o && o.alt || [o]; })).some(function (o) { return o && o.boxes && o.loose; });
    return K.build('lunchbox', spec, {
      picks: ['🍟', '🍪', '🍓', '🥨', '🍇', '🧁'], pickKey: 'treats', pickLabel: 'Pack this treat', lines: ['What is in the boxes today?', rules ? 'What goes first? The cook has a rule!' : 'One box is moving. Tap it 3 times.'], intro: rules ? 'Pick a treat. Read the rule.' : 'Pick a treat. Then check the box that moves.', playTaps: rules ? CAPS.length : 0,
      host: '🧑‍🍳', hostLabel: 'The lunch cook', emoji: '🎁', done: 'All fed. They left a five star review, in shells.', last: 'Last order. No help this time.', askSize: 4, height: H, cheerAt: [50, 29],
      read: function (o, name) {
        var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (o.trays) {
          var t = o.trays, n = o.times || 1, ok = Array.isArray(t) && t.length >= 1 && t.length <= 3 && t.every(function (p) { return Array.isArray(p) && int(p[0], 0, 4) && int(p[1], 0, 6) && p[0] + p[1] > 0; });
          if (!ok || !int(n, 1, 4) || (n > 1 && t.length !== 1) || (n === 1 && t.length < 2)) fail('lunchbox', name + ' needs `trays`: 2 or 3 pairs [boxes, cookies], or one pair with `times`');
          var b = 0, c = 0; t.forEach(function (p) { b += p[0] * n; c += p[1] * n; });
          if (b > 9 || c > 12 || !Array.isArray(o.trap) || !int(o.trap[0], 0, 9) || !int(o.trap[1], 0, 12) || (o.trap[0] === b && o.trap[1] === c)) fail('lunchbox', name + ' needs up to 9 boxes and 12 cookies in all, and a `trap` pair that is not the answer');
          var slip = n === 1 ? slipOf(t, o.trap) : null, at = (spec.rounds || []).indexOf(o); if (!o.by) o.by = n === 1 && slip && at >= 0 && at < 2 ? 'plate' : 'stock';   // the first two rounds are carried by hand
          var orders = [], i; for (i = 0; i < n; i++) t.forEach(function (p) { orders.push(p); });
          return { tidy: true, trays: t, times: n, orders: orders, b: b, c: c, trap: o.trap, by: o.by === 'plate' && slip ? 'plate' : 'stock', slip: slip };
        }
        if (!int(o.boxes, 1, 6) || !int(o.loose, 0, 9) || !int(o.x, 2, 9) || !int(o.trap, 1, 99) || o.trap === o.boxes * o.x + o.loose) fail('lunchbox', name + ' needs `boxes`, `loose`, `x` and a `trap` that is not the answer');
        return { tidy: false, boxes: o.boxes, loose: o.loose, x: o.x, ans: o.boxes * o.x + o.loose, trap: o.trap };
      },
      like: function (r) { return r.tidy ? (r.times > 1 ? 'same' : r.by) : 'open'; },
      data: function () { return { n: 0, b: 0, c: 0, stuff: 0 }; },
      say: function (G) { var r = G.r; return !r.tidy ? 'Slide your finger along the ropes. Seat one gull for every treat.' : r.by === 'plate' ? 'Drag everything onto the big tray. Boxes on top, loose ones below.' : r.times > 1 ? 'Every gull wants the same. Pull out enough for all of them.' : 'Pull boxes and loose ones out for all the orders together.'; },
      ask: function (G) { var r = G.r, l = r.tidy && r.trays.map(function (p) { return term(p[0], p[1]); }); return !r.tidy ? term(r.boxes, r.loose) + ' treats, and x is ' + r.x + '. One each. How many gulls?' : r.times > 1 ? r.times + ' gulls each want ' + l[0] + '. One tray for all of them!' : (l.length > 2 ? 'Three' : 'Two') + ' orders: ' + (l.length > 2 ? l[0] + ', ' + l[1] : l[0]) + ' and ' + l[l.length - 1] + '. One tray!'; },
      action: function (G) { return G.r.tidy ? 'Serve it!' : 'Open the boxes!'; },
      win: function (G) { var r = G.r; return !r.tidy ? 'Yes! ' + r.boxes + ' × ' + r.x + (r.loose ? ' + ' + r.loose : '') + ' = ' + r.ans + '.' : r.times > 1 ? 'Yes! ' + r.times + '(' + term(r.trays[0][0], r.trays[0][1]) + ') = ' + term(r.b, r.c) + '.' : 'Yes! Together it is ' + term(r.b, r.c) + '.'; },
      why: function (G) { var r = G.r; return r.tidy ? (r.times > 1 ? 'Every gull gets the boxes AND the loose ones. Times both parts.' : 'Boxes go with boxes. Loose ones go with loose ones. A box is not one treat.') : r.boxes + 'x means ' + r.boxes + ' boxes of ' + r.x + '. That is ' + r.boxes + ' times ' + r.x + '.'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var r = G.r, l = [], i; for (i = 1; i <= r.boxes; i++) l.push(i * r.x); return !r.tidy ? ['x is ' + r.x + '. So every box hides ' + r.x + ' treats.', { at: 1, say: r.boxes > 1 ? 'Seat ' + r.x + ' gulls for every box: ' + l.join(', ') + '.' : 'So seat ' + r.x + ' gulls.' }].concat(r.loose ? [{ at: r.boxes, say: 'Then ' + r.loose + ' more for the loose ' + (r.loose > 1 ? 'ones.' : 'one.') }] : []) : r.by === 'plate' ? ['A box hides x treats. All boxes go on top.', { at: r.trays.filter(function (p) { return p[0]; }).length, say: 'A loose one is just 1. They go below.' }] : ['Pull out the boxes: one lot for every order.', { at: 1, say: 'Now the loose ones, also for every order.' }]; },
      lesson: function (G) {
        var r = G.r, sum = function (k) { return r.trays.filter(function (p) { return p[k]; }).map(function (p) { return p[k]; }).join(' + '); }, i, l = [], all = r.boxes * r.x, one = r.trays && r.trays[0];
        if (r.tidy && r.times > 1) return [r.times + ' gulls, and ' + some(one[0]) + ' each: ' + r.times + ' × ' + one[0] + ' = ' + r.b + '. That is ' + term(r.b, 0) + '.', { at: 1, say: 'The loose ones too, or some gulls get none! ' + r.times + ' × ' + one[1] + ' = ' + r.c + '.' }];
        if (r.tidy && r.by === 'plate') return ['A closed box is not one treat. So keep them apart.', { at: 2, say: 'Boxes: ' + sum(0) + ' = ' + r.b + '. That is ' + term(r.b, 0) + '. Loose ones: ' + sum(1) + ' = ' + r.c + '.' }];
        if (r.tidy) return ['Boxes first: ' + sum(0) + ' = ' + r.b + '. That is ' + term(r.b, 0) + '.', { at: 1, say: 'Then the loose ones: ' + sum(1) + ' = ' + r.c + '. So + ' + r.c + '.' }];
        for (i = 0; i < r.boxes; i++) l.push(r.x);
        return [term(r.boxes, 0) + ' is not ' + r.boxes + r.x + '! It is ' + some(r.boxes) + ' of x.', { at: 1, say: 'x is ' + r.x + ', so ' + l.join(' + ') + ' = ' + all + '.' }].concat(r.loose ? [{ at: r.boxes, say: 'Then the ' + r.loose + ' loose: ' + all + ' + ' + r.loose + ' = ' + r.ans + '.' }] : []);
      },
      steps: function (G, slip) {
        var r = G.r, out = [], go = function (n) { out.push({ drag: 'lead', toXY: lead(r, n) }); }, lane = function (k, n) { if (n) out.push({ drag: k ? 'pullC' : 'pullB', toXY: laneAt(k, n) }); };
        if (!r.tidy) { if (slip) go(r.trap); else { if (G.demo) for (var i = 1; i < r.boxes; i++) go(i * r.x); go(r.boxes * r.x); if (r.loose) go(r.ans); } return out; }
        if (r.by === 'stock') { lane(0, slip ? r.trap[0] : r.b); lane(1, slip ? r.trap[1] : r.c); return out; }
        if (slip) return r.slip.map(function (m) { return { drag: m[0], to: m[1] }; });
        [0, 1].forEach(function (k) { r.trays.forEach(function (p, i) { if (p[k]) out.push({ drag: (k ? 'c' : 'b') + i, to: k ? 'laneC' : 'laneB' }); }); }); return out;
      },
      check: function (r, d) { return r.tidy ? d.b === r.b && d.c === r.c : d.n === r.ans; }, trap: function (r, d) { return r.tidy ? d.b === r.trap[0] && d.c === r.trap[1] : d.n === r.trap; },
      ready: function (r, d) { return r.tidy ? d.b + d.c > 0 : d.n > 0; },
      scene: function (X) { return r0(X, rules); }
    });
  });

  var r0 = function (X, rules) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 23, 100, H - 23, 4, true), run = 0, open = 0, fed = 0, stare = false, deal = false, gone = false, taps = 0, M = X.memo, treat = function () { return X.pick(); }, help = function () { return X.teach >= 2 || X.help || X.won(); };
    var W = rules ? K.watch(X, CAPS) : null; if (!W) X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 46, x: 50, y: 68, label: 'The box that moves', hand: [62, 78], onTap: function (n) { taps = n; fx.boom(st, 'dust', 50, 84, { n: 8 + n * 4 }); if (n < 3) { sound('chop'); fx.shake(st, 0.5 * n); return; } sound('toot'); fx.fly(st, '', [50, 58], [112, 26], { html: '<svg viewBox="-10 -13 20 15" style="width:100%">' + gull(0, 0, 1, '') + '</svg>', size: 24, ms: 900, high: 14 }); fx.note(st, 50, 50, 'Occupied!', '#ffffff'); fx.boom(st, 'confetti', 50, 60, { n: 16, colors: ['#ffffff', '#c9d6e2'] }); } });
    var quiet = function () { run += 1; open = 0; fed = 0; stare = false; deal = false; };   // any new touch ends the scene that is playing
    // a thing the child pulls along: the gull at the end of the line, or the last box of the row. A drag moves it step by step, a tap adds one, the arrow keys work too
    var pull = function (id, w, h, o) {
      var sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot"></div>', w: w, h: h, x: 9, y: 50, z: 14, drag: true, label: o.label })), el = sp.el, on = false, slid = false, live = function () { return X.started() && !X.won() && !st.locked && !(W && W.on()); };
      var go = function (n) { n = Math.max(0, Math.min(o.cap, n)); if (n === o.get()) return; var up = n > o.get(); if (run || open || deal || stare) quiet(); X.wave += 1; X.say(X.askFor()); o.set(n); d.moved = true; sound(up ? 'pop' : 'tick'); if (o.each) o.each(n, up); X.draw(); st.changed(); };
      sp.lay = function () { if (el.classList.contains('sk-held')) return; var p = o.at(o.get()); sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); };
      el.addEventListener('pointerdown', function () { on = live(); slid = false; }); el.addEventListener('pointermove', function () { if (on && live() && el.classList.contains('sk-held')) { slid = true; go(o.of(sp.x, sp.y)); } });
      el.addEventListener('pointerup', function () { if (on && !slid && live()) { st._pick(null); go(o.get() + 1); } on = false; sp.lay(); });
      el.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowUp: -(o.row || 1), ArrowLeft: -1, ArrowDown: o.row || 1 }[e.key]; if (k && live()) { e.preventDefault(); go(o.get() + k); sp.lay(); } }); sp.go = go; return sp;
    };
    var pier = function (y) { var g = P.grad(['#f0c78d', '#d79f5f', '#a96f3a']), s = g.def + D.rect(0, y, 100, H - y + 2, g.url) + D.rect(0, y, 100, 2.2, '#ffe2b3') + D.rect(0, y + 2.2, 100, 0.7, 'rgba(90,45,15,.35)'), i; for (i = 1; i < 7; i++) s += D.line(i * 15 - 3, y + 3, i * 15 - 3, H + 2, 'rgba(110,60,20,.28)', 0.5); return s; };
    // the tip jar: the gulls pay with shells
    var jar = function (x, y) { var n = Math.min(9, 3 * (M.fed || 0)), s = '', i; for (i = 0; i < n; i++) s += D.pic('🐚', x - 2.7 + (i % 3) * 2.7, y - 2.4 - Math.floor(i / 3) * 3, 4); return P.jar(x, y, 10.6, 13, 0, AMBER, false) + s + D.rect(x - 5.3, y - 13.6, 10.6, 1.2, '#ffffff', 0.6, 'opacity=".9"') + K.txt(x, y + 3.6, 'tips', 3, '#6b3a12'); };
    var starers = ['They remember faces.', 'They have all day.', 'Nobody blinks.'], pickLine = function (l) { return l[X.index % l.length]; };

    /* ---------- one treat for every gull */
    if (!r.tidy) {
      var q = ropes(r), nb = r.boxes, lw = r.loose ? (Math.ceil(r.loose / 2) * 5.6 + 2) : 0, bs = Math.min(nb > 5 ? 1.02 : nb > 4 ? 1.12 : 1.25, (86 - lw) / (nb * 10.6)), bw = 10.6 * bs, bx = function (i) { return 44 - (nb * bw + lw) / 2 + (i + 0.5) * bw; }, lx = function (i) { return 44 - (nb * bw + lw) / 2 + nb * bw + 4.6 + Math.floor(i / 2) * 5.6; }, ly = function (i) { return CY - 2.4 - (i % 2) * 4.8; };
      var chief = pull('lead', 10, 10, { label: 'The first gull of the flock. Pull it along the ropes', cap: Math.min(99, q.n * 10), row: 10, get: function () { return d.n; }, set: function (n) { d.n = n; }, at: function (n) { return lead(r, n); }, of: function (x, y) { return seat(r, x, y); } });
      K.touch(st, { x: 2, y: q.y - 8, w: 96, h: (q.n - 1) * q.rh + 10, z: 9, on: function () { return X.started() && !X.won() && !(W && W.on()); }, value: function () { return d.n; }, want: function (x, y) { return seat(r, x, y); }, set: function (v) { chief.go(v); } });
      var serve = function (then) { // the lids pop, and one treat flies to every gull that has a seat
        var mine = ++run, n = Math.min(d.n, r.ans), i, t = 0; open = 0; fed = 0; stare = false; for (i = 0; i <= nb; i++) (function (k) { if (k < nb) X.sk.after(80 + k * 300, function () { if (mine !== run) return; open = k + 1; sound('ding'); fx.boom(st, 'spark', bx(k), CY - 12, { n: 10, colors: [AMBER, '#ffffff'] }); paint(); }); })(i);
        for (i = 0; i < n; i++) (function (k) { var b = Math.floor(k / r.x), box = b < nb, from = box ? [bx(b), CY - 11] : [lx(k - nb * r.x), ly(k - nb * r.x)], to = perch(r, k); t = (box ? 260 + b * 300 + (k % r.x) * 34 : 320 + nb * 300 + (k - nb * r.x) * 80); X.sk.after(t, function () { if (mine !== run) return; fx.fly(st, treat(), from, [to[0] + 3, to[1] - 4], { size: 5, ms: 420, high: 9, then: function () { if (mine !== run) return; fed = Math.max(fed, k + 1); paint(); } }); }); })(i);
        X.sk.after(t + 720, function () { if (mine === run) then(); });
      };
      var tint = function () { var s = '', i, show = help() ? r.ans : X.teach >= 1 ? r.x : 0; for (i = 0; i < Math.min(show, q.n * 10); i++) { var a = perch(r, i), b = Math.floor(i / r.x), box = b < nb, last = box ? i % r.x === r.x - 1 : true; s += D.line(a[0] - 3.2, a[1] + 1, a[0] + (last ? 2.2 : i % 10 === 4 ? 5.2 : 3.6), a[1] + 1, box ? (b % 2 ? BLUSH : CORAL) : AMBER, 1.5); } return s; };
      var paint = function () {
        if (W && W.on()) { V.set(page(W.at(), treat())); return; }
        var s = '', i, won = X.won(), all = nb * r.x;
        for (i = 0; i < 2; i++) s += D.rect(i ? 92.6 : 4.4, q.y - 5, 4, CY - q.y + 5, '#b98250', 0.8) + D.rect(i ? 92.6 : 4.4, q.y - 5, 1.2, CY - q.y + 5, '#dba56f', 0.6) + D.rect(i ? 92 : 3.8, q.y - 6, 5.2, 1.8, '#ffffff', 0.7);
        for (i = 0; i < q.n; i++) s += D.path('M7 ' + (q.y + i * q.rh + 0.5) + 'q43.500 3.200 87 0', 'none', 'stroke="#fff6e2" stroke-width=".9"') + D.path('M7 ' + (q.y + i * q.rh + 0.9) + 'q43.500 3.200 87 0', 'none', 'stroke="#8d6a45" stroke-width=".25"');
        for (i = 0; i < Math.floor(d.n / 10); i++) s += P.at(95.3, q.y + i * q.rh - 0.8, Math.min(1, q.rh / 5.6), D.rect(-3.7, -4.8, 7.4, 4.8, CREAM, 1.1, 'stroke="' + TEAL + '" stroke-width=".5"') + K.txt(0, -1.1, 10, 3.6, NAVY));
        if (X.started()) s += tint(); if (!d.n) s += (X.started() ? D.circ(6.6, q.y - 9, 6, '#ffffff', 'opacity=".5" class="k-glow"') : '') + gull(6.4, q.y - 6, 0.78, '', { cap: true, more: 'class="k-bob"' });
        for (i = 0; i < d.n; i++) { var a = perch(r, i), got = i < fed, lst = i === d.n - 1; s += gull(a[0], a[1] + 0.4, q.s * (lst ? 1.12 : 1), got ? 'yum' : stare ? 'stare' : '', { cap: lst, treat: got ? treat() : '', left: !got && !stare && i % 7 === 3, more: got && won ? 'class="k-bob" style="animation-delay:' + (i % 5) * 0.13 + 's"' : stare && !got ? 'class="k-pop"' : '' }); }
        // the counter, the boxes and the loose ones
        s += pier(CY); for (i = 0; i < nb; i++) s += tin(bx(i), CY + 1, bs, { open: i < open, treat: treat(), n: Math.max(0, (i + 1) * r.x - Math.max(fed, i * r.x)), t: i < open ? r.x : 'x' }); for (i = 0; i < r.loose; i++) if (!open || i >= fed - all) s += D.pic(treat(), lx(i), ly(i), 6);
        if (open && !won && d.n < r.ans && fed >= d.n) s += heap(80, CY + 0.6, treat(), r.ans - d.n);
        if (X.started()) s += plate(28, 104.6, 46, 15, term(r.boxes, r.loose), 8.4, 'x = ' + r.x) + plate(66, 104.6, 22, 15, d.n || '?', 8.4, d.n === 1 ? 'gull' : 'gulls') + jar(90, 113.4);
        if (rules && X.started()) s += !X.solo || X.help || won ? strip(won || !(X.teach >= 1 || X.help) ? -1 : d.n < all ? 2 : d.n < r.ans ? 3 : -1, 24.6) : ''; V.set(s);
      };
      return {
        draw: function () { if (W) W.show(); var hide = W && W.on(); if (X.started()) { if (hide) chief.hide(); else chief.show(); } chief.lay(); paint(); },
        point: function () { if (W && W.on() || !(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; var p = lead(r, d.n); return [p[0] + 2, p[1] + 3]; },
        miss: function () {
          serve(function () {
            var over = d.n - r.ans; if (over > 0) { stare = true; sound('toot'); fx.note(st, 50, 34, '...', '#ffffff'); X.say(over + (over > 1 ? ' gulls' : ' gull') + ' got nothing. ' + pickLine(starers)); }
            else { sound('chop'); fx.fly(st, treat(), [80, CY - 8], [11, 15], { size: 8, ms: 620, high: 26, then: function () { X.host.shake(); } }); X.say(-over + (over < -1 ? ' treats' : ' treat') + ' left over. ' + (X.solo ? 'Bonk.' : 'Call more gulls!')); } paint(); X.later(6500, function () { quiet(); X.say(X.askFor()); });
          }); X.say('Pop! ' + (X.solo ? 'Lunch is served.' : 'Every box holds ' + r.x + '.'));
        },
        win: function () { var end = X.index === X.total - 1; M.fed = (M.fed || 0) + 1; X.say('Pop! Every box holds ' + r.x + '.'); serve(function () { fx.boom(st, 'confetti', 50, 50, { n: 46 }); sound('toot'); X.say(end ? 'The whole flock is full. Nobody stares.' : ['Nobody stares. That is a good sign.', 'One each. The flock approves.', 'Not a crumb left on the pier.', 'They tipped. In shells, but still.'][X.index % 4]); if (end) fx.finale(X, [CORAL, AMBER, TEAL, '#ffffff']); paint(); }); }
      };
    }

    /* ---------- one tray for all the orders */
    var orders = r.orders, m = orders.length, gw = 98 / m, ox = function (i) { return 1 + gw * (i + 0.5); }, bwid = gw - 2.4, plates = r.by === 'plate', G = {}, items = [], k0 = m > 2 ? 0.86 : 1;
    // how the things of one order lie on its plate
    var lay = function (p) { var cols = Math.min(3, p[1]), need = p[0] * 8 + cols * 5.4 + (p[0] && p[1] ? 2 : 0), k = Math.min(1, (bwid - 3) / need); return { k: k, bw: p[0] * 8 * k, cw: cols * 5.4 * k, all: need * k, rows: Math.ceil(p[1] / 3) }; };
    var tins = function (n, k, o) { var s = '', i; for (i = 0; i < n; i++) s += tin((i + 0.5) * 8 * k, 9 * k, 0.76 * k, o); return s; };
    var bits = function (n, k) { var s = '', i; for (i = 0; i < n; i++) s += D.pic(treat(), (i % 3 + 0.5) * 5.4 * k, 2.6 * k + Math.floor(i / 3) * 5 * k, 5 * k); return s; };
    var wrap = function (w, h, W0, H0, body) { return '<svg viewBox="' + [(w - W0) / 2, (h - H0) / 2, W0, H0].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + body + '</svg>'; };
    if (plates) {
      ['laneB', 'laneC'].forEach(function (id, k) { st.zone({ id: id, x: 17, y: k ? 80 : 61, w: 81, h: k ? 16.6 : 17.6, z: 5, look: 'ghost', layout: 'free', showLabel: false, label: k ? 'The lane for loose ones' : 'The lane for boxes', accepts: function () { return X.started() && !X.won(); }, onDrop: function (sp) {
        if (k && !sp.value.box) { sound('pop'); fx.boom(st, 'dust', sp.x, 88, { n: 8 }); } else if (k) { sound('no'); X.say('A whole box is not a loose one. It goes on top.'); sp.home(); return; } else { sound(sp.value.box ? 'chop' : 'toot'); fx.boom(st, sp.value.box ? 'dust' : 'smoke', sp.x, 72, { n: 9, size: 0.8 }); } } }); });
      orders.forEach(function (p, i) { var L = lay(p), x = ox(i) - L.all / 2; [0, 1].forEach(function (k) { if (!p[k]) return; var w = k ? L.cw : L.bw, h = (k ? L.rows * 5 + 0.4 : 9.6) * L.k, cx = k ? x + L.all - w / 2 : x + w / 2, W0 = Math.max(9.8, w), H0 = Math.max(9.8, h), id = (k ? 'c' : 'b') + i; var sp = X.g(st.sprite({ id: id, html: '', w: W0, h: H0, x: cx, y: 53.4, z: 14, drag: true, value: { box: !k, n: p[k] }, label: k ? p[k] + ' loose' : some(p[k]) })); sp.homeArt = function () { return [wrap(w, h, W0, H0, k ? bits(p[k], L.k) : tins(p[k], L.k)), W0, H0]; }; items.push(sp); }); });
      var sync = function () { // what lies in the lanes, in the order it was put there
        var full = false, was = d.b + '|' + d.c; if (X.won()) return; d.b = 0; d.c = 0; d.stuff = 0; ['laneB', 'laneC'].forEach(function (id, k) { st.zones[id].sprites.slice().forEach(function (sp) { var n = sp.value.n, at = k ? d.c : d.b, step = k ? SC : SB, w = n * step; if (k && sp.value.box) return; if (!k && at + n > 9) { full = true; sp.home(); return; } var lone = !k && !sp.value.box, body = '', i; for (i = 0; i < n; i++) body += k ? D.pic(treat(), (i + 0.5) * step, 5, 6) : tin((i + 0.5) * step, 10.6, 0.82, lone ? { lonely: true, treat: treat() } : {}); var w1 = Math.max(9.8, w); sp.art = [wrap(w, 11, w1, 11, body), w1, 11]; if (!sp.el.classList.contains('sk-held')) sp.moveTo(LX + at * step + w / 2, k ? YC - 5 : YB - 5.2); if (k) d.c += n; else { d.b += n; if (lone) d.stuff += n; } }); });
        d.moved = d.b + d.c > 0; items.forEach(function (sp) { if (!sp.zoneRef) sp.art = sp.homeArt(); var key = sp.art[0]; if (sp.key !== key) { sp.key = key; sp.set({ html: sp.art[0], w: sp.art[1], h: sp.art[2] }); } }); if (full) X.say('Nine boxes and the tray is full.'); return was !== d.b + '|' + d.c;
      };
      st.on('change', function () { if (X.started() && !X.won() && sync()) { if (deal) quiet(); X.wave += 1; if (!/tray is full|not a loose/.test(X.ask.text || '')) X.say(X.askFor()); X.draw(); } });
    } else {
      [0, 1].forEach(function (k) {
        G[k] = pull(k ? 'pullC' : 'pullB', 10.4, k ? 12 : 14, { label: k ? 'Pull out loose ones' : 'Pull out boxes', cap: k ? 12 : 9, get: function () { return k ? d.c : d.b; }, set: function (n) { if (k) d.c = n; else d.b = n; }, at: function (n) { return laneAt(k, n); }, of: function (x) { return Math.max(0, Math.round((x - LX) / (k ? SC : SB) + 0.5)); }, each: function (n, up) { if (up) fx.boom(st, 'dust', laneAt(k, n)[0], k ? YC : YB, { n: 4 }); } });
        K.hot(X, k ? 'moreC' : 'moreB', 9, k ? YC - 6 : YB - 6, 15, 15, k ? 'One more loose one' : 'One more box', function () { if (deal || run) quiet(); if (k ? d.c >= 12 : d.b >= 9) { sound('no'); return; } if (k) d.c += 1; else d.b += 1; d.moved = true; sound('pop'); }, 6);
      });
    }
    // what every order has got when the tray is dealt out from left to right
    var got = function () { var b = d.b, c = d.c; return orders.map(function (p) { var x = Math.min(b, p[0]), y = Math.min(c, p[1]); b -= x; c -= y; return [x, y]; }); };
    var board = function (i, g) {
      var p = orders[i], x = ox(i), L = lay(p), w = bwid, show = plates || X.teach >= 1 || X.help || X.won(), s = '', j, won = X.won(), short = g[0] < p[0] || g[1] < p[1], mode = won ? 'yum' : deal && short ? 'stare' : '', bury = deal && !plates && d.b > r.b && short && i === m - 1;
      s += D.rect(x - 1.1, 40, 2.2, 21, '#b98250', 0.5) + D.rect(x - 4, 39.2, 8, 1.8, '#ffffff', 0.7) + gull(x - 0.6, 39.8, m > 3 ? 1 : 1.1, mode, { left: i >= m / 2 && !won && !mode, treat: won ? treat() : '', cap: i === 0, more: mode === 'stare' ? 'class="k-pop"' : 'class="k-bob" style="animation-delay:' + i * 0.4 + 's"' }) + (bury ? heap(x, 41, treat(), 15) + gullEyes(x, 32.4) : '');
      s += D.rect(x - w / 2, 42.7, w, 16.6, 'rgba(10,30,45,.28)', 2) + D.rect(x - w / 2, 42, w, 16.6, CREAM, 2, 'stroke="' + (deal && short ? '#e8432f' : TEAL) + '" stroke-width="' + (deal && short ? 1.3 : 0.7) + '"');
      if (!show) return s + K.txt(x, 53.2, term(p[0], p[1]), m > 3 ? 6.6 : 8, NAVY); s += K.txt(x, 46.6, term(p[0], p[1]), 4.4, NAVY);
      var x0 = x - L.all / 2, k = L.k; for (j = 0; j < p[0]; j++) { var on = !plates && (won || j < g[0]); s += plates ? D.rect(x0 + j * 8 * k + 0.7, 50.4, 6.6 * k, 6.6 * k, 'none', 1, 'stroke="#b9c9d2" stroke-width=".35" stroke-dasharray="1 .8"') : '<g opacity="' + (on ? 1 : 0.3) + '">' + tin(x0 + (j + 0.5) * 8 * k, 57.6, 0.74 * k) + '</g>'; }
      for (j = 0; j < p[1]; j++) { var on2 = !plates && (won || j < g[1]), xx = x0 + L.all - L.cw + (j % 3 + 0.5) * 5.4 * k, yy = 50.4 + Math.floor(j / 3) * 5 * k + (L.rows < 2 ? 2.4 : 0); s += plates ? D.circ(xx, yy, 1.9 * k, 'none', 'stroke="#b9c9d2" stroke-width=".35" stroke-dasharray="1 .8"') : '<g opacity="' + (on2 ? 1 : 0.28) + '">' + D.pic(treat(), xx, yy, 4.8 * k) + '</g>'; } return s;
    };
    var gullEyes = function (x, y) { return D.circ(x - 1.7, y, 1.6, '#ffe27a', 'stroke="#14324a" stroke-width=".4"') + D.circ(x + 1.7, y, 1.6, '#ffe27a', 'stroke="#14324a" stroke-width=".4"') + D.circ(x - 1.7, y, 0.5, '#14202c') + D.circ(x + 1.7, y, 0.5, '#14202c'); };
    var paintT = function () {
      var s = '', i, g = got(), won = X.won();
      if (!X.started()) { s = pier(88) + (X.step() ? jar(88, 113) : '') + D.oval(50, 92, 24, 2.4, 'rgba(90,45,15,.3)') + (taps ? gull(taps > 1 ? 66 : 63.5, taps > 1 ? 60 : 63, 1.5, taps > 1 ? 'stare' : '', { more: 'opacity="' + (taps > 1 ? 1 : 0) + '"' }) : '') + tin(50, 92, 3.5, { t: '?', more: 'class="' + (taps ? 'k-shake' : 'k-bob') + '" data-n="' + taps + '"' }); V.set(s); return; }
      s += pier(59.4); for (i = 0; i < m; i++) s += board(i, g[i]);
      // the stock on the left, the big tray with its two lanes
      var tr = P.grad(['#8a5327', '#6d3f1c']); s += tr.def + D.rect(16.6, 61, 82, 36.8, 'rgba(60,25,5,.35)', 2.4) + D.rect(16.6, 60.2, 82, 36.6, tr.url, 2.4) + D.rect(17.8, 61.4, 79.6, 17, '#c98d52', 1.4) + D.rect(17.8, 79.8, 79.6, 15.9, '#dba76b', 1.4);
      for (i = 0; i < 9; i++) s += D.rect(LX + i * SB + 1, YB - 1.2, SB - 2, 1.3, 'rgba(90,45,15,.28)', 0.6); for (i = 0; i < 12; i++) s += D.oval(LX + (i + 0.5) * SC, YC - 1.4, 2.2, 0.8, 'rgba(90,45,15,.26)');
      if (!plates) { s += tin(9, YB + 0.6, 1.02) + tin(9.4, YB - 7.6, 1.02) + D.path('M2.600 ' + (YC - 9) + 'h13l-1.500 10.400h-10z', '#9fc4d2') + D.path('M2.600 ' + (YC - 9) + 'h13l-.3 2h-12.400z', '#d5e9ef') + [0, 1, 2, 3, 4].map(function (j) { return D.pic(treat(), 4.700 + j * 2.200, YC - 10 - (j % 2) * 1.800, 5.2); }).join(''); }
      else s += '<g opacity=".9">' + K.txt(9, 71, 'boxes', 4, '#6b3a12') + K.txt(9, 89.6, 'loose', 4, '#6b3a12') + '</g>';
      if (!plates && !gone) { for (i = 0; i < d.b; i++) s += tin(LX + (i + 0.5) * SB, YB, 0.82, { more: i === d.b - 1 ? 'class="k-pop"' : '', open: deal && i >= r.b, treat: treat(), t: deal && i >= r.b ? '!' : 'x' }); for (i = 0; i < d.c; i++) s += D.pic(treat(), LX + (i + 0.5) * SC, YC - 5, 6, i === d.c - 1 ? 'class="k-pop"' : ''); }
      if (!plates && !won) [[d.b, 9, 0], [d.c, 12, 1]].forEach(function (q) { if (q[0] >= q[1]) return; var a = laneAt(q[2], q[0]), x = q[0] ? a[0] + 6.6 : 19.4, y = a[1] + (q[0] ? 0.4 : 1.8); s += '<g class="' + (help() || !d.moved ? 'k-glow' : '') + '" opacity=".95">' + D.path('M' + x + ' ' + (y - 2) + 'l2.400 2 -2.400 2', 'none', 'stroke="#ffffff" stroke-width="1.100"') + (q[0] ? '' : D.path('M' + (x + 3) + ' ' + (y - 2) + 'l2.400 2 -2.400 2', 'none', 'stroke="#ffffff" stroke-width="1.100"')) + '</g>'; });
      if (deal && d.stuff) s += moth(LX + (d.b - 0.4) * SB, 62) + moth(LX + (d.b + 1.2) * SB, 66.5, 0.7);
      s += plate(44, 107.4, 52, 14.4, d.b + d.c ? term(d.b, d.c) : '?', 9, won && r.times > 1 ? '= ' + r.times + '(' + term(r.trays[0][0], r.trays[0][1]) + ')' : 'our label') + jar(88, 114.4); V.set(s);
    };
    return {
      draw: function () { if (plates && X.started() && !X.won()) sync(); if (G[0]) { G[0].lay(); G[1].lay(); } paintT(); },
      point: function () {
        if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (plates) { var f = items.filter(function (sp) { return !sp.zoneRef; })[0]; return f ? [f.homeX, 54] : null; }
        var k = d.b !== r.b ? 0 : d.c !== r.c ? 1 : -1; if (k < 0) return null; var a = laneAt(k, k ? d.c : d.b); return [a[0] + 1, a[1] + 3];
      },
      miss: function () {
        quiet(); deal = true; var g = got(), i0 = 0; while (i0 < m - 1 && g[i0][0] >= orders[i0][0] && g[i0][1] >= orders[i0][1]) i0 += 1; var who = m > 1 ? 'Gull ' + (i0 + 1) : 'A gull', noC = g[i0][1] < orders[i0][1], noB = g[i0][0] < orders[i0][0], xb = d.b - r.b;
        sound('toot'); if (d.stuff) { fx.boom(st, 'smoke', LX + (d.b - 0.5) * SB, 70, { n: 8 }); X.say(X.solo ? 'One treat in a whole box. And a moth.' : 'One treat all alone in a box. And a moth. That is not x!'); }
        else if (plates) X.say('Something is still on a plate.'); else if (xb > 0 && noC) { fx.boom(st, 'confetti', ox(m - 1), 36, { n: 26 }); X.say(X.solo ? 'It asked for loose ones. It got whole boxes.' : 'It wanted loose ones and got a whole box. Too much lunch!'); }
        else if (noC) X.say(who + ' got no loose ones. ' + pickLine(starers).replace('They', 'It').replace('remember', 'remembers').replace('have', 'has')); else if (noB) X.say(who + ' got no box. It is staring.'); else X.say(X.solo ? 'Too much on the tray. Count again.' : (xb > 0 ? some(xb) : d.c - r.c + ' loose') + ' too many. Nobody ordered that.');
        X.later(6500, function () { quiet(); X.say(X.askFor()); });
      },
      win: function () {
        var end = X.index === X.total - 1, cb = 0, cc = 0; M.fed = (M.fed || 0) + 1; items.forEach(function (sp) { sp.hide(); }); gone = true; quiet();
        orders.forEach(function (p, i) { var j; for (j = 0; j < p[0]; j++) fly(tin(0, 4, 0.9), [LX + (cb++ + 0.5) * SB, YB - 5], [ox(i), 36], i * 160 + j * 70); for (j = 0; j < p[1]; j++) fly(D.pic(treat(), 0, 0, 7), [LX + (cc++ + 0.5) * SC, YC - 4], [ox(i) + 3, 34], 200 + i * 160 + j * 70); });
        X.sk.after(900, function () { sound('toot'); orders.forEach(function (p, i) { fx.boom(st, 'confetti', ox(i), 34, { n: 16 }); }); if (end) fx.finale(X, [CORAL, AMBER, TEAL, '#ffffff']); });
        X.say(end ? 'The whole pier is fed. Nobody stares.' : (r.times > 1 ? ['Everybody got the same. Nobody stares.', 'Fair is fair. The gulls nod.', 'No fights today. A record.', 'They tipped. In shells, but still.'] : ['Two orders, one tray. Easy to carry.', 'Boxes with boxes. The gulls nod.', 'One trip. The cook is impressed.', 'They tipped. In shells, but still.'])[X.index % 4]);
      }
    };
    function fly(svg, a, b, ms) { X.sk.after(ms, function () { fx.fly(st, '', a, b, { html: '<svg viewBox="-6 -6 12 12" style="width:100%;overflow:visible">' + svg + '</svg>', size: 10, ms: 520, high: 12 }); }); }
  };
})();
