/* Sidekick game shell: duckhats. Duck Pond Hats. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Ducks on a pond want hats. Every hat has its number on it.
     hat: 8, shape: 'row', hide: true, trap: 9      tap every duck once. Twice is two hats and a giggle, a missed duck sulks. trap: 9 or 7 hats
     bake: 7, shape: 'crowd', trap: 1               hat them all, then send the hat that tells how many to the frog baker.     trap: the hat he sees
     wind: 6, from: 'clump', to: 'wide', trap: 8    blow the ducks about. Their hats fly off. How many new hats?               trap: another number
     tower: 6, step: 1, trap: 6                     a duck with 6 hats. The next duck gets one more, or one less (step: -1).   trap: another number
   Shapes: row, rows, ring, crowd, wide, clump. Round keys: one of hat, bake, wind, tower; the keys above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), pond (morning, bakery, windy, sunset), styles (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var pond = 'morning', INK = '#3a2440';
  // sky top to bottom, far trees, near bank, water top and bottom, pier
  var LOOKS = {
    morning: [['#8fdcf7', '#d3f3f7', '#fff6d6'], '#a8ddb0', '#79c977', '#5cc7e6', '#2b93c4'],
    bakery: [['#ffc9a8', '#ffe2b8', '#fff6da'], '#c3d99a', '#93c56d', '#63cbd6', '#2f9ab3'],
    windy: [['#86b4e6', '#bcd9f2', '#eaf5fb'], '#9cc9b4', '#69b08d', '#4fa9dd', '#2a71b4'],
    sunset: [['#8d6fd1', '#f29bb7', '#ffd9a0'], '#a88cc4', '#7c74b4', '#e79ab4', '#7a6cc0']
  };
  var reed = function (x, y, s, c, lean) { var i, o = ''; for (i = -1; i <= 1; i++) o += '<path d="M' + i * 1.500 + ' 0Q' + (i * 1.700 + lean * 0.4) + ' -8 ' + (i * 2.600 + lean) + ' ' + (-14 + Math.abs(i) * 3) + '" stroke="' + (i ? c : P.dark(c, 0.15)) + '" stroke-width="1" fill="none" stroke-linecap="round"/>' + D.rect(i * 2.600 + lean - 0.9, -17.500 + Math.abs(i) * 3, 1.800, 5, '#8a5a34', 0.9); return P.at(x, y, s, o + '<path d="M-2 0Q-6 -5 -6.500 -9 -3 -6 -1 0zM2 0Q6 -4 7 -8 3.500 -5.500 1 0z" fill="' + c + '"/>'); };
  var lily = function (x, y, s, bloom) { return P.at(x, y, s, D.oval(0, 0.5, 6, 2.200, 'rgba(10,50,80,.2)') + '<path d="M0 0L5.600 -.9A6 2.200 0 1 1 4 -1.700z" fill="#63b65a"/><path d="M0 0L-4 -1M0 0L-3 1.300M0 0L1 1.800" stroke="#8fd27d" stroke-width=".3"/>' + (bloom ? '<g transform="translate(-1 -1)"><path d="M0 0q-3 -.6 -3.400 -3 2 .2 3.400 3zM0 0q3 -.6 3.400 -3 -2 .2 -3.400 3zM0 0q-1.800 -2 0 -4.400 1.800 2.400 0 4.400z" fill="#ffc2dc" stroke="#f191bb" stroke-width=".25"/></g>' : '')); };
  K.look('duckhats', { world: 'none|none|0||bubble|2', host: '🦆', fx: 'splash', face: function (m) { return '<svg width="100" height="100" viewBox="-10 -23 23 25">' + duck({ c: '#ffffff', mood: m === 'yay' ? 'giggle' : m === 'oh' ? 'wow' : 'happy', style: 5, hats: [''], tilt: m === 'yay' ? 10 : 0 }) + '</svg>'; }, art: function (p) {
    var L = LOOKS[pond] || LOOKS.morning, T = p.T, y = Math.min(p.top + 26, T * 0.52), sky = P.grad(L[0]), bank = P.grad([P.light(L[2], 0.2), L[2]]), w = P.grad([L[3], L[4]]), s = sky.def + bank.def + w.def, i, eve = pond === 'sunset';
    s += '<rect width="100" height="' + T + '" fill="' + sky.url + '"/>' + (eve ? P.sun(76, y - 9, 6, '#ffb95e') : P.sun(88, 15, 5)) + P.cloud(20, 14, 0.8, eve ? '#ffd3dc' : '#ffffff') + P.cloud(58, 20, 0.7, eve ? '#ffd3dc' : '#ffffff');
    for (i = 0; i < 9; i++) s += D.circ(i * 13 - 2, y - 1 + (i % 3) * 1.500, 7 + (i * 5) % 4, i % 2 ? L[1] : P.light(L[1], 0.14));
    s += P.house(17, y + 5.500, 0.8, '#fff0d0', pond === 'bakery' ? '#e4572e' : '#d2691e') + P.tree(80, y + 6, 0.85, P.dark(L[2], 0.06)) + P.tree(93, y + 7, 1, L[2]);
    s += D.path('M0 ' + (y + 4) + 'Q24 ' + (y) + ' 50 ' + (y + 4) + 'T100 ' + (y + 3) + 'V' + (y + 14) + 'H0Z', bank.url) + D.path('M0 ' + (y + 9) + 'Q20 ' + (y + 6) + ' 46 ' + (y + 8.500) + 'T100 ' + (y + 8) + 'V' + T + 'H0Z', '#fff0c4', 'opacity=".8"') + D.path('M0 ' + (y + 10.500) + 'Q20 ' + (y + 7.500) + ' 46 ' + (y + 10) + 'T100 ' + (y + 9.500) + 'V' + T + 'H0Z', w.url);
    for (i = 0; i < 26; i++) { var q = y + 15 + p.rnd() * (T - y - 20), a = 2 + p.rnd() * 5; s += D.path('M' + (p.rnd() * 96).toFixed(1) + ' ' + q.toFixed(1) + 'q' + a.toFixed(1) + ' -1.200 ' + (a * 2).toFixed(1) + ' 0', 'none', 'stroke="#fff" stroke-width=".5" opacity=".28"'); }
    s += reed(3, y + 14, 0.8, '#5aa24b', -1) + reed(97, y + 15, 0.9, '#5aa24b', 1) + lily(88, y + 25, 0.8, true) + lily(9, y + 38, 0.9) + lily(94, T - 40, 1, false);
    // the pier the buttons stand on
    var d = P.grad(['#d9a266', '#a86c3b']); if (T > 130) { s += d.def + D.rect(-2, T - 24, 104, 26, d.url) + D.rect(-2, T - 24, 104, 1.600, '#f0c893'); for (i = 0; i < 9; i++) s += D.line(i * 12.500 + 4, T - 22, i * 12.500 + 3, T, '#8a5530', 0.5); s += D.rect(3, T - 27.500, 4, 6, '#8a5530', 1) + D.rect(93, T - 27.500, 4, 6, '#8a5530', 1); }
    return s;
  } });

  /* ------------------------------------------------------------ hats and ducks */
  var HATS = ['#7a5bd0', '#e4486b', '#1f9ed1', '#ef7d2f', '#23a37c', '#d43f98'];
  // a hat sits with its rim on (0, 0). 10 wide, 7 tall. style 0 to 5 follows the pick
  var hat = function (k, n, y, i) {
    var c = HATS[(i || 0) % 6], a = P.grad([P.light(c, 0.3), c, P.dark(c, 0.16)]), t = n == null ? '' : K.txt(0, -1.500, n, String(n).length > 1 ? 4.600 : 5.200, k === 1 || k === 5 ? INK : '#ffffff'), g = P.grad(['#fff0a6', '#ffcb3d', '#eda21b']);
    var b = [a.def + D.rect(-3.900, -7, 7.800, 7, a.url, 0.8) + D.oval(0, -7, 3.900, 0.8, P.light(c, 0.35)) + D.oval(0, 0, 6, 1.200, P.dark(c, 0.14)),
      g.def + '<path d="M-5 .4L-5.600 -6.200l3 2.400L0 -7.600l2.600 3.800 3 -2.400L5 .4z" fill="' + g.url + '" stroke="#c98213" stroke-width=".4" stroke-linejoin="round"/>' + D.circ(-5.600, -6.400, 0.7, c) + D.circ(0, -7.800, 0.8, c) + D.circ(5.600, -6.400, 0.7, c),
      a.def + '<path d="M-5 0Q-5 -6.800 0 -6.800T5 0z" fill="' + a.url + '"/><path d="M4 -.9q5.200 -.2 5.600 1.200 -3 .8 -7 .3z" fill="' + P.dark(c, 0.2) + '"/>' + D.circ(0, -6.900, 0.8, P.light(c, 0.5)),
      a.def + '<path d="M-6 0Q-6.400 -7 0 -7T6 0Q0 1.600 -6 0z" fill="' + a.url + '"/>' + D.circ(-4, -2.600, 0.9, '#fff', 'opacity=".9"') + D.circ(4.100, -3, 0.9, '#fff', 'opacity=".9"') + D.circ(-2.500, -5.600, 0.7, '#fff', 'opacity=".9"') + D.circ(2.600, -5.700, 0.7, '#fff', 'opacity=".9"'),
      '<path d="M-5.600 0Q-5.600 -7 0 -7T5.600 0z" fill="#3fa65a"/><path d="M-3.600 -.1Q-4 -4 -2.200 -6.300M3.600 -.1Q4 -4 2.200 -6.300M-5.200 -1.500Q-4.800 -4 -4 -5M5.200 -1.500Q4.800 -4 4 -5" stroke="#226b38" stroke-width=".7" fill="none"/>' + D.rect(-6, -0.7, 12, 1.700, '#ff6b7d', 0.8) + D.rect(-6, 0.3, 12, 0.7, '#d8f5c9', 0.35),
      (function () { var o = '', j; for (j = 0; j < 8; j++) o += '<ellipse cx="0" cy="-3.700" rx="1.500" ry="2.500" fill="' + (j % 2 ? c : P.light(c, 0.35)) + '" transform="translate(0 -3) rotate(' + j * 45 + ')"/>'; return o + D.circ(0, -3, 3.100, '#ffe27a'); })()][k % 6];
    return '<g transform="translate(0 ' + (y || 0) + ')">' + b + t + '</g>';
  };
  var STACK = 5.600, FEATHERS = ['#ffd84d', '#ffffff', '#ffb3c7', '#b98b5e', '#9fdcf2', '#ffd84d', '#c9b3f2', '#ffffff', '#ffc27a', '#ffd84d', '#9fe0b4', '#ffb3c7'];
  // a duck floats with its waterline at (0, 0). 18 wide, 13 tall without hats. o: c, mood (happy, wow, sad, sleep, chew), hats [numbers], style, left, bun
  var duck = function (o) {
    var c = o.c || '#ffd84d', a = P.grad([P.light(c, 0.55), c, P.dark(c, 0.14)], 'ball'), wing = P.dark(c, 0.1), m = o.mood || 'happy', s = a.def, hats = (o.hats || []).map(function (n, i) { return hat(o.style || 0, n, -i * STACK, n == null ? i : n); }).join('');
    s += D.oval(0, 0.9, 9, 1.700, '#ffffff', 'opacity=".45"') + '<path d="M-8.400 -4.200Q-10 -8.400 -8.200 -9.200 -6.400 -6.200 -1.600 -6.400 5.600 -7.200 6.800 -3.400 7 1 0 1.100 -7 1 -8.400 -4.200z" fill="' + a.url + '"/>' + D.oval(3.300, -6, 3.200, 3.800, c) + '<path d="M-5 -3.600Q-1.600 -6.200 2 -3.800 1 -.6 -2.200 -.8 -4.200 -1.200 -5 -3.600z" fill="' + wing + '"/><path d="M-3.200 -2.600q2 1 3.800 0" stroke="' + P.dark(c, 0.25) + '" stroke-width=".4" fill="none" stroke-linecap="round"/>' + D.circ(3.900, -10, 4.200, a.url);
    s += m === 'wow' || m === 'chew' ? '<path d="M7.300 -10.800q3.800 -1 4.600 .3 -1.200 1 -4.300 .9z" fill="#ff9a3c"/><path d="M7.500 -9.300q2.600 .2 3.400 1.300 -1.700 .8 -3.700 -.2z" fill="#f07f22"/>' : m === 'sad' ? '<path d="M7.400 -9.800q3 .4 3.800 1.900 -2 .4 -4.200 -.4z" fill="#ff9a3c"/>' : '<path d="M7.300 -10.600q3.900 -.5 4.600 .9 -1.600 1.600 -4.700 1.100z" fill="#ff9a3c"/><path d="M7.300 -9.500q2.600 .6 4.400 0" stroke="#d96d14" stroke-width=".35" fill="none"/>';
    s += m === 'sleep' ? '<path d="M4 -10.900q1 .9 2 0" stroke="' + INK + '" stroke-width=".6" fill="none" stroke-linecap="round"/>' : m === 'giggle' ? '<path d="M4 -10.400q1 -1.500 2.100 0" stroke="' + INK + '" stroke-width=".7" fill="none" stroke-linecap="round"/>' : D.circ(5, -11, 1.250, '#fff') + D.circ(5.300, -10.900, 0.85, INK) + D.circ(5.600, -11.300, 0.3, '#fff') + (m === 'sad' ? '<path d="M3.700 -12.900l2.600 .7" stroke="' + INK + '" stroke-width=".5" stroke-linecap="round"/>' + D.oval(5.600, -8.500, 0.45, 0.8, '#6cc5ff') : '');
    s += D.oval(3, -8.500, 1, 0.65, '#ff7d9a', 'opacity=".55"') + (hats ? '<g transform="translate(3.400 -13.200) rotate(' + (o.tilt || 0) + ')">' + hats + '</g>' : '') + (m === 'sad' ? '<g transform="translate(3.500 ' + (hats ? -30 : -18.500) + ')"><g fill="#8ea3b8"><circle cx="-2.200" cy="0" r="1.700"/><circle cx="0" cy="-.9" r="2.200"/><circle cx="2.400" cy="0" r="1.700"/><rect x="-3.600" y="-.2" width="7.400" height="1.800" rx=".9"/></g><path class="k-glow" d="M-2 2.600l-.5 1.300M.3 2.600l-.5 1.300M2.500 2.600l-.5 1.300" stroke="#6cc5ff" stroke-width=".6" stroke-linecap="round"/></g>' : '') + (o.bun ? D.pic('🍪', 12.500, -8, 7) : '');
    return s;
  };
  var svg = function (body, more) { return '<svg viewBox="-9.500 -20 21 22.500" style="width:100%;height:100%;overflow:visible"><g ' + (more || '') + '>' + body + '</g></svg>'; };
  // the frog baker, 18 wide, standing on (x, y)
  var frog = function (x, y, s, mood) { var g = P.grad(['#a5e07c', '#6cbf4e', '#4b9a3a'], 'ball'); return P.at(x, y, s, g.def + D.oval(0, 0.3, 9, 1.500, 'rgba(20,10,35,.22)') + D.oval(0, -5, 8, 5.500, g.url) + '<path d="M-5.500 -6.600h11v6q-5.500 1.400 -11 0z" fill="#ffffff"/><path d="M-5.500 -6.600l-1.800 -2.400M5.500 -6.600l1.800 -2.400" stroke="#fff" stroke-width=".9"/>' + D.oval(0, -10.600, 7.500, 5, g.url) + D.circ(-4, -14.600, 2.700, '#6cbf4e') + D.circ(4, -14.600, 2.700, '#6cbf4e') + D.circ(-4, -14.800, 1.900, '#fff') + D.circ(4, -14.800, 1.900, '#fff') + D.circ(-3.600, -14.700, 1.050, INK) + D.circ(4.400, -14.700, 1.050, INK) + (mood === 'wow' ? D.oval(0, -8.800, 1.800, 1.600, '#8c2f3c') : '<path d="M-4.200 -10q4.200 3.600 8.400 0" stroke="#2f5d24" stroke-width=".7" fill="none" stroke-linecap="round"/>') + D.oval(-5.600, -10.400, 1.200, 0.7, '#ff8fa6', 'opacity=".7"') + D.oval(5.600, -10.400, 1.200, 0.7, '#ff8fa6', 'opacity=".7"') + '<g fill="#fff" stroke="#e3dbd0" stroke-width=".3"><circle cx="-2.600" cy="-20" r="2.300"/><circle cx="2.600" cy="-20" r="2.300"/><circle cx="0" cy="-21.200" r="2.800"/><rect x="-3.400" y="-19.600" width="6.800" height="3.200" rx=".5"/></g>'); };

  var tell = function (t) { var m = document.querySelector('.lk-mute'); if (m && m.innerHTML.indexOf('5 5M21') >= 0) return; K.speak(t); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  // where n ducks swim. Every shape keeps them clear of each other and of the pier
  var SPREAD = [[13, 54], [38, 49], [64, 52], [88, 57], [26, 70], [51, 66], [77, 72], [11, 86], [38, 87], [64, 86], [90, 90], [51, 95]];
  var where = function (shape, n) {
    var i, out = [], two = Math.ceil(n / 2);
    for (i = 0; i < n; i++) {
      if (shape === 'row' && n < 7) out.push([50 + (i - (n - 1) / 2) * Math.min(18, 92 / n), 69 + (i % 2) * 6]);
      else if (shape === 'row' || shape === 'rows') { var low = i >= two, k = low ? i - two : i, m = low ? n - two : two; out.push([49 + (k - (m - 1) / 2) * Math.min(19, 93 / m), low ? 88 : 60]); }
      else if (shape === 'ring') { var a = i / n * Math.PI * 2 - Math.PI / 2; out.push([49 + Math.cos(a) * 36, 71 + Math.sin(a) * 19]); }
      else if (shape === 'clump') out.push([[41, 62], [57, 62], [33, 74], [49, 74], [65, 74], [41, 86], [57, 86], [49, 95], [73, 86], [25, 86]][i]);
      else if (shape === 'wide') out.push([[17, 62], [89, 56], [12, 93], [88, 93], [49, 74], [48, 51], [50, 95], [29, 74], [70, 72], [31, 93]][i]);
      else out.push(SPREAD[[1, 4, 6, 8, 10, 7, 0, 5, 9, 2, 11, 3][i]]);
    } return out;
  };

  S.shell.add('duckhats', function (spec) {
    pond = LOOKS[spec.pond] ? spec.pond : 'morning';
    return K.build('duckhats', spec, {
      picks: ['🎩', '👑', '🧢', '🍄', '🍉', '🌼'], pickKey: 'styles', pickLabel: 'Make this kind of hat', lines: ['Pick a hat for the ducks!', 'Tickle the duck 3 times!'], intro: 'Pick a hat. Then tickle the duck!',
      host: '🦆', hostLabel: 'Mother duck', emoji: '🦆', done: 'Fanciest pond ever!', last: 'Last ducks! You can do it.', askSize: 4.8, cheerAt: [50, 34],
      read: function (o, name) {
        var kinds = ['hat', 'bake', 'wind', 'tower'].filter(function (q) { return o[q] != null; }), kind = kinds[0], n = o[kind], cap = { hat: 12, bake: 10, wind: 10, tower: 11 }[kind];
        if (kinds.length !== 1 || !int(n, 1, cap)) fail('duckhats', name + ' needs one of `hat`, `bake`, `wind`, `tower`, a number of ducks or hats up to ' + (cap || 12));
        var step = o.step === -1 ? -1 : 1, ans = kind === 'tower' ? n + step : n; if (!int(o.trap, 0, 13) || o.trap === ans) fail('duckhats', name + ' needs a `trap` that is not the answer'); if (kind === 'tower' && !int(ans, 1, 11)) fail('duckhats', name + ': the new tower must have 1 to 11 hats');
        if (kind === 'hat' && Math.abs(o.trap - n) !== 1) fail('duckhats', name + ': `trap` is one hat too many or one too few'); if (kind === 'bake' && o.trap > n) fail('duckhats', name + ': `trap` is a hat on the pond');
        return { kind: kind, n: n, ans: ans, step: step, trap: o.trap, shape: o.shape || 'row', from: o.from || 'clump', to: o.to || 'wide', hide: !!o.hide };
      },
      data: function (G) { return { on: G.r.kind === 'hat' || G.r.kind === 'bake' ? new Array(G.r.n + 1).join('0').split('').map(Number) : [], sent: 0, n: 0, blown: 0 }; },
      say: function (G) { return { hat: 'Tap every duck one time!', bake: 'Give every duck a hat. Then one hat tells how many!', wind: 'Swipe the pond to blow the wind! Then stack up new hats.', tower: 'Stack hats on the new duck!' }[G.r.kind]; },
      ask: function (G) { var r = G.r; return r.kind === 'hat' ? ['Party time!', 'The sun is hot!', 'Rain is coming!', 'The king is coming!', 'Fancy tea time!'][G.index % 5] + ' One hat for every duck.' : r.kind === 'bake' ? (G.full && G.full() ? 'One cookie for each duck! Which hat tells how many?' : 'Frog bakes for the ducks. First, hats on!') : r.kind === 'wind' ? (G.gone && G.gone() ? 'All hats are gone! How many new hats?' : 'Here are ' + r.n + ' ducks. Blow them around!') : r.step > 0 ? 'She wants to be fancier! One hat more than ' + r.n + '.' : 'Low bridge ahead! One hat less than ' + r.n + '.'; },
      action: function (G) { return { hat: 'Quack!', bake: 'Cookie time!', wind: 'Throw the hats!', tower: 'Ta-da!' }[G.r.kind]; },
      win: function (G) { var r = G.r; return r.kind === 'hat' ? 'Quack! ' + r.n + ' ducks, ' + r.n + ' hats.' : r.kind === 'bake' ? 'Yum! The last number was ' + r.n + '. So there are ' + r.n + ' ducks.' : r.kind === 'wind' ? 'Still ' + r.n + '! Nobody came and nobody left.' : 'One ' + (r.step > 0 ? 'more' : 'less') + ' than ' + r.n + ' is ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.kind === 'hat' ? (r.trap > r.n ? 'One duck got two hats. Tap every duck just once.' : 'One duck got no hat. Look all around the pond!') : r.kind === 'bake' ? 'The last number you counted tells how many. Find that hat!' : r.kind === 'wind' ? 'They only swam around. No duck came, no duck left.' : r.step > 0 ? 'One more: make it the same, then add one hat.' : 'One less: make it the same, then take one hat off.'; },
      how: function (G) {
        var r = G.r; return r.kind === 'hat' ? ['Tap a duck. She gets a hat with a number.', 'Never the same duck two times!'] : r.kind === 'bake' ? ['Tap every duck. Each one gets a hat.', { at: r.n, say: 'Now tap the hat that tells how many.' }]
          : r.kind === 'wind' ? ['Blow the wind! The ducks swim around.', { at: 1, say: 'Press plus. One new hat for each duck.' }] : ['This key makes the same tower.', { at: 1, say: r.step > 0 ? 'Then one more hat on top.' : 'Then take one hat off.' }];
      },
      lesson: function (G) {
        var r = G.r, n = r.n; return r.kind === 'hat' ? ['One tap, one hat, one number.', 'Every duck has one hat now? Then we stop. That is ' + n + '!'] : r.kind === 'bake' ? ['First we count: one hat for each duck.', { at: n, say: 'The last number was ' + n + '. So there are ' + n + ' ducks!' }]
          : r.kind === 'wind' ? ['Here are ' + n + ' ducks. Watch them swim around!', { at: 1, say: 'No duck came. No duck left. Still ' + n + ', so ' + n + ' hats!' }] : ['First make it the same: ' + n + ' hats.', { at: 1, say: r.step > 0 ? 'One more on top. One more than ' + n + ' is ' + r.ans + '!' : 'Now take one off. One less than ' + n + ' is ' + r.ans + '!' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], i, v = slip ? r.trap : r.ans;
        if (r.kind === 'hat') { for (i = 0; i < Math.min(v, r.n); i++) out.push({ tap: 'duck' + i }); if (v > r.n) out.push({ tap: 'duck1' }); return out; }
        if (r.kind === 'bake') { for (i = 0; i < r.n; i++) out.push({ tap: 'duck' + i }); out.push({ tap: 'duck' + (v - 1) }); return out; }
        if (r.kind === 'wind') out.push({ tap: 'wind' }, { wait: 300 }); else if (Math.abs(v - r.n) <= 1) { out.push({ tap: 'same' }); if (v !== r.n) out.push({ tap: v > r.n ? 'more' : 'less' }); return out; }
        out.push({ tap: 'more', times: v }); return out;
      },
      check: function (r, d) { return r.kind === 'hat' ? d.on.every(function (v) { return v === 1; }) : r.kind === 'bake' ? d.sent === r.n : r.kind === 'wind' ? d.blown > 0 && d.n === r.n : d.n === r.ans; },
      trap: function (r, d) { return r.kind === 'hat' ? d.on.reduce(function (a, b) { return a + b; }, 0) === r.trap : r.kind === 'bake' ? d.sent === r.trap : r.kind === 'wind' ? d.blown > 0 && d.n === r.trap : d.n === r.trap; },
      ready: function (r, d) { return r.kind === 'bake' ? d.sent > 0 : r.kind === 'wind' ? d.blown > 0 && d.n > 0 : d.moved; },
      scene: function (X) { return PLAY(X); }
    });
  });

  function PLAY(X) {
    var r = X.r, st = X.stage, d = X.d, kind = r.kind, n = r.n, V = K.view(X, 0, 26, 100, 72, 3, true), F = K.view(X, 0, 26, 100, 72, 11, true), style = function () { return X.memo.kind; }, tick = 0, show = '', order = [], tickles = 0, lastDuck = -1, lastAt = 0, spots = kind === 'tower' ? [] : where(kind === 'wind' ? r.from : r.shape, n), ducks = [], size = n > 8 ? 0.9 : 1, busy = false, bare = [];
    if (kind === 'hat' && r.hide) spots[n - 1] = [91, 50];
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 40, x: 50, y: 66, label: 'A duck. Tickle it', hand: [58, 76], onTap: function (k) { tickles = k; fx.boom(st, 'splash', 50, 82, { n: 16 + k * 8 }); fx.boom(st, 'petal', 46, 60, { n: 6, colors: ['#ffd84d', '#fff3b0'] }); X.say(['Hee hee!', 'Quack ha ha!', 'Quaaack! Stop! Hee hee!'][k - 1]); } });
    var face = function (i) { var k = d.on[i] || 0, o = { c: FEATHERS[i % 12], style: style(), mood: 'happy' }; if (kind === 'hat' || kind === 'bake') { o.hats = order.map(function (q, j) { return q === i ? j + 1 : null; }).filter(Boolean); if (k > 1) { o.mood = 'giggle'; o.tilt = 7; } if (kind === 'bake' && d.sent && order[d.sent - 1] === i) o.mood = 'wow'; } if (kind === 'wind') { o.hats = d.blown ? (show === 'thrown' ? bare[i] : []) : [i + 1]; if (show === 'thrown') o.mood = !o.hats.length ? 'sad' : o.hats.length > 1 ? 'giggle' : 'happy'; } if (show === 'check' && kind === 'hat') { if (!k) o.mood = 'sad'; } if (show === 'fed') { o.bun = order.indexOf(i) < d.sent; o.mood = o.bun ? 'chew' : 'sad'; } if (X.won()) o.mood = kind === 'bake' ? 'chew' : tick % 2 ? 'giggle' : 'happy'; return o; };
    var paintDucks = function () { ducks.forEach(function (sp, i) { var o = face(i), key = JSON.stringify(o); if (sp.key === key) return; sp.key = key; sp.set({ html: svg(duck(o), 'class="k-bob" style="animation-delay:-' + (i * 0.43).toFixed(2) + 's"'), w: 21 * size, h: 22.500 * size }); }); };
    // the ducks are real things on the stage, so they can swim
    var swim = function (list) { ducks.forEach(function (sp, i) { sp.moveTo(list[i][0], list[i][1] - 8.700 * size); }); };
    if (kind !== 'tower') spots.forEach(function (q, i) {
      var sp = st.sprite({ id: 'duck' + i, html: '', w: 21 * size, h: 22.500 * size, x: q[0], y: q[1] - 8.700 * size, z: 8, label: 'Duck ' + (i + 1), tap: kind === 'wind' ? undefined : X.act(function () { touchDuck(i); }) }); if (kind === 'wind') sp.el.style.pointerEvents = 'none'; ducks.push(X.g(sp));
    });
    var hatOn = function (i) { order.push(i); d.on = d.on.map(function (v, j) { return j === i ? v + 1 : v; }); d.moved = true; show = ''; var k = order.length; sound('pop'); tell(String(k)); var x = ducks[i].x, y = ducks[i].y; fx.fly(st, '', [50, 28], [x + 1, y - 10], { html: '<svg viewBox="-7 -9 14 11" style="width:100%;overflow:visible">' + hat(style(), k, 0, k) + '</svg>', size: 14, ms: 260, high: 4 }); ducks[i].pop(); if (X.teach >= 1) fx.note(st, x + 3, y - 16, k, '#fff3b0'); if (d.on[i] > 1) { fx.note(st, x, y - 20, 'Hee hee!', '#ffb3c7'); sound('toot'); } else fx.boom(st, 'ring', x, y + 8, { size: 0.5 }); };
    var touchDuck = function (i) {
      if (busy) return; if (kind === 'hat') { var now = Date.now(), twice = i === lastDuck && now - lastAt < 330; lastDuck = i; lastAt = now; if (!twice) hatOn(i); return; }   // a small finger that bounces is not a second hat
      if (order.indexOf(i) < 0) { hatOn(i); if (order.length === n) { sound('ding'); ducks.forEach(function (sp) { sp.pop(); }); X.say(X.askFor()); } return; }
      if (order.length < n) { sound('no'); X.say('She has a hat. Who else needs one?'); return; }
      d.sent = order.indexOf(i) + 1; d.moved = true; show = ''; sound('ding'); tell(String(d.sent)); fx.fly(st, '', [ducks[i].x + 3, ducks[i].y - 10], [33, 108], { html: '<svg viewBox="-7 -9 14 11" style="width:100%;overflow:visible">' + hat(style(), d.sent, 0, d.sent) + '</svg>', size: 15, ms: 520, high: 16 });
    };
    var sign = null, H = 4, TX = [15, 44, 77], base = 88; X.G.full = function () { return order.length === n; }; X.G.gone = function () { return d.blown > 0; }; if (X.started()) X.say(X.askFor());   // after a lesson the question starts over

    if (kind === 'hat') { sign = K.readout(X, 82, 107, 26, 10.500, 9); X.key('back', '↩ Oops', 20, 28, false, 'Take the last hat back', function () { if (!order.length) { sound('no'); return; } var at = order.length - 1, q; for (q = at; q >= 0; q--) if (order.indexOf(order[q]) < q) { at = q; break; } var i = order.splice(at, 1)[0]; d.on = d.on.map(function (v, j) { return j === i ? v - 1 : v; }); d.moved = order.length > 0; show = ''; sound('tick'); fx.fly(st, '', [ducks[i].x + 3, ducks[i].y - 10], [50, 24], { html: '<svg viewBox="-7 -9 14 11" style="width:100%;overflow:visible">' + hat(style(), '', 0, 1) + '</svg>', size: 13, ms: 360 }); }, 4.600, 108); }
    if (kind === 'wind') {
      var blow = function () { if (busy) return; busy = true; var first = !d.blown, list; d.blown += 1; d.moved = true; show = ''; list = where(d.blown % 2 ? r.to : 'ring', n); if (d.blown % 2 === 0 && d.blown % 4 === 0) list = where(r.from, n); sound('toot'); if (first) ducks.forEach(function (sp, i) { fx.fly(st, '', [sp.x + 3, sp.y - 10], [110, 20 + i * 5], { html: '<svg viewBox="-7 -9 14 11" style="width:100%;overflow:visible">' + hat(style(), i + 1, 0, i + 1) + '</svg>', size: 13, ms: 700 + i * 60, spin: 500 }); }); for (var i = 0; i < 6; i++) fx.boom(st, 'petal', 6 + i * 6, 50 + i * 7, { n: 5, colors: ['#ffffff', '#cfe8f7'] }); swim(list); X.sk.after(260, function () { busy = false; X.say(first ? 'Whoosh! All hats are gone! How many new hats?' : 'Wheee!'); }); };
      X.key('wind', '🌬️', 13, 20, true, 'Blow the wind', blow, 9, 108);
      var stack = function (dv) { return function () { if (!d.blown) { sound('no'); X.say('Blow the wind first!'); return; } if (d.n + dv < 0 || d.n + dv > 10) { sound('no'); return; } d.n += dv; d.moved = true; show = ''; sound(dv > 0 ? 'pop' : 'tick'); tell(String(d.n)); }; };
      X.key('less', '−', 81, 11, false, 'One hat less', stack(-1), 7, 105.500, 11); X.key('more', '+', 93, 11, true, 'One hat more', stack(1), 7, 105.500, 11);
      K.touch(st, { x: 2, y: 42, w: 96, h: 56, z: 9, on: function () { return X.started() && !X.won() && !busy; }, left: 'wind', right: 'wind', up: 'wind', down: 'wind', tap: function (x, y) { for (var i = 0; i < n; i++) if (Math.abs(ducks[i].x - x) < 9 * size && Math.abs(ducks[i].y - y) < 10 * size) { ducks[i].spin(); sound('toot'); fx.note(st, ducks[i].x, ducks[i].y - 12, i % 2 ? 'Hee hee!' : 'Quack!', '#fff3b0'); return; } return null; } });
    }
    if (kind === 'tower') {
      var put = function (fn) { return function () { var v = fn(); if (v < 0 || v > 12) { sound('no'); return; } var up = v > d.n; d.n = v; d.moved = true; show = ''; sound(up ? 'pop' : 'tick'); tell(String(v)); fx.boom(st, up ? 'spark' : 'dust', TX[2] + 4, base - 17 - v * H, { n: 8 }); }; };
      X.key('same', 'Same as ' + n, 22, 36, false, 'The same tower as the other duck', put(function () { return n; }), 4.600, 109); X.key('less', '− 1', 57, 24, false, 'Take one hat off', put(function () { return d.n - 1; }), 6, 109); X.key('more', '+ 1', 85, 26, true, 'One hat more', put(function () { return d.n + 1; }), 6, 109);
      K.touch(st, { x: 62, y: 34, w: 36, h: 64, z: 8, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (px, py) { return Math.max(0, Math.min(12, Math.round((base - 16 - py) / H))); }, set: function (v) { d.n = v; d.moved = true; show = ''; sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
    }
    var tower = function (x, k, c, mood, i, fall) { var s = '', j; for (j = 0; j < k; j++) { var hx = x + 3.400, hy = base - 13.200 - j * H; s += '<g transform="translate(' + hx + ' ' + hy + ') ' + (fall && j > 0 ? 'translate(' + (j * j * 0.24) + ' ' + (j * 0.5) + ') rotate(' + j * 4 + ')' : '') + ' scale(.9)">' + hat(style(), null, 0, j) + '</g>'; } return P.at(x, base, 1, duck({ c: c, mood: mood })) + s; };
    var plate = function (x, y, t, hot) { return D.rect(x - 7, y - 5, 14, 10, '#8a5530', 2.200) + D.rect(x - 6.200, y - 4.300, 12.400, 8.600, hot ? '#ffe27a' : '#fffaf0', 1.700) + K.txt(x, y + 2.900, t, 8, INK); };
    // the frog on the bank wears one more hat after every round
    var pal = function () { var s = '', i, k = X.index + (X.won() ? 1 : 0), x = 30, y = 39.5; s += D.pic('🐸', x, y - 3.200, 7); for (i = 0; i < k; i++) s += '<g transform="translate(' + (x + (i % 2 ? 0.4 : -0.4)) + ' ' + (y - 6 - i * 1.6) + ') scale(.42)">' + hat(style(), null, 0, i + 1) + '</g>'; return s; };
    if (pond === 'windy') fx.weather(st, 'leaves', { rate: 0.7, z: 2 }); else if (pond === 'sunset') fx.weather(st, 'fireflies', { rate: 0.5, z: 2 }); else fx.weather(st, 'petals', { rate: 0.2, z: 2 });

    return {
      begin: function () { sound('toot'); },
      draw: function () {
        var s = pal(), f = '', i, on = X.started();
        if (!on) { if (X.step() === 1) s += P.at(50, 86, 2.300, '<g ' + (tickles ? 'class="k-shake"' : 'class="k-bob"') + '>' + duck({ mood: tickles ? 'giggle' : 'happy', hats: tickles > 1 ? [''] : [], style: style() }) + '</g>'); else s += P.at(24, 68, 1.150, '<g class="k-bob">' + duck({ c: '#ffd84d' }) + '</g>') + P.at(52, 82, 1.150, '<g class="k-bob">' + duck({ c: '#ffffff' }) + '</g>') + P.at(78, 66, 1.150, '<g class="k-bob">' + duck({ c: '#ffb3c7' }) + '</g>'); }
        if (on && kind !== 'tower') paintDucks();
        if (on && kind === 'hat') { if (r.hide) f += reed(84, 57, 1, '#4f9a45', -1.500) + reed(97, 58, 1, '#5aa24b', 1); sign.set(String(order.length), order.length === 1 ? 'hat' : 'hats', 6); }
        if (on && kind === 'bake') {
          f += frog(12, 121.500, 0.92, show === 'fed' && !X.won() ? 'wow' : 'happy') + D.poly([[22, 107], [26, 104], [26, 111]], '#fffaf0') + D.rect(25, 100.500, 18, 17, '#fffaf0', 3) + (d.sent ? '<g transform="translate(34 115.500) scale(1.450)">' + hat(style(), d.sent, 0, d.sent) + '</g>' : K.txt(34, 113.500, '?', 12, '#c9b8a6'));
          f += D.oval(71, 120, 25, 2.200, 'rgba(40,20,10,.25)') + D.rect(47, 99.500, 48, 20.500, '#e9eef6', 3) + D.rect(48.300, 100.800, 45.400, 17.900, '#c8d3e4', 2.200); for (i = 0; i < 10; i++) { var bx = 53 + (i % 5) * 9, bz = i < 5 ? 105.500 : 114.500; f += i < d.sent && show !== 'fed' ? D.pic('🍪', bx, bz, 8.200, 'class="k-pop" style="animation-delay:' + (i * 0.05).toFixed(2) + 's"') : D.circ(bx, bz + 0.3, 2.600, '#b4c1d6'); }
        }
        if (on && kind === 'wind') {
          if (!d.blown || X.teach >= 1 || X.help || X.won()) s += D.line(9, 51, 9, 40, '#8a5530', 1.600) + D.rect(1.6, 30.6, 15, 14, '#8a5530', 2.200) + D.rect(2.4, 31.4, 13.4, 12.4, '#ffe27a', 1.700) + K.txt(9.1, 38.600, n, 7.400, INK) + K.txt(9.1, 42.700, 'ducks', 3.500, INK);
          f += D.rect(25, 100, 49, 21, 'rgba(90,50,20,.32)', 3); for (i = 0; i < 10; i++) f += '<g transform="translate(' + (31 + (i % 5) * 9.300) + ' ' + (i < 5 ? 109 : 119) + ') scale(.82)">' + (i < d.n && show !== 'thrown' ? hat(style(), null, 0, i) : D.oval(0, -0.6, 4.600, 1.100, 'rgba(255,255,255,.28)')) + '</g>'; f += P.plank(49.500, 98.500, 24, 5.600, 'new hats', 4) + P.plank(13, 118.400, 15, 5.400, 'wind', 3.800) + plate(87, 118.500, d.n, false).replace(/rx="2.2"/, 'rx="2"');
        }
        if (on && kind === 'tower') {
          var tall = show === 'check' && !X.won() ? d.n : 0, was = n - r.step, help = X.teach >= 1 || X.help || X.won();
          s += lily(TX[0], base + 1.500, 1.500) + lily(TX[1], base + 1.500, 1.500) + lily(TX[2], base + 1.500, 1.500);
          s += tower(TX[0], was, FEATHERS[2], 'happy', 0) + tower(TX[1], n, FEATHERS[0], 'happy', 1);
          if (help) { var ty = base - 13.200 - n * H, ny = base - 13.200 - (r.step > 0 ? n : n - 1) * H; s += D.line(TX[1] + 9, ty, 97, ty, '#ffffff', 0.6, 'stroke-dasharray="1.800 1.600"') + (d.n !== r.ans ? D.rect(TX[2] - 1.800, ny - H, 10.400, H, r.step > 0 ? 'rgba(255,255,255,.35)' : 'rgba(255,110,130,.28)', 1.200, 'stroke="#fff" stroke-width=".5" stroke-dasharray="1.200 1" class="k-glow"') : ''); }
          if (r.step < 0 && (help || show === 'check')) { var by = base - 13.200 - (r.ans - 1) * H - 7.4; s += D.rect(63, by - 4.6, 3, base - by + 4, '#8a5530', 0.8) + D.rect(95.5, by - 4.6, 3, base - by + 4, '#8a5530', 0.8) + P.plank(80.700, by - 2.500, 37.400, 5, 'low bridge', 3.600); }
          s += tower(TX[2], d.n, FEATHERS[4], X.won() ? 'giggle' : tall ? (d.n > r.ans ? 'wow' : 'sad') : d.n ? 'happy' : 'wow', 2, tall > r.ans);
          f += plate(TX[0] + 2, base + 8, was, false) + plate(TX[1] + 2, base + 8, n, true) + plate(TX[2] + 2, base + 8, d.n || '?', false);
        }
        V.set(s); F.set(f);
      },
      point: function () {
        if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) || busy) return null;
        if (kind === 'hat' || kind === 'bake') { for (var i = 0; i < n; i++) if (!d.on[i]) return [ducks[i].x + 2, ducks[i].y + 2]; if (kind === 'hat') return d.on.some(function (v) { return v > 1; }) ? [24, 112] : null; return d.sent === n ? null : [ducks[order[n - 1]].x + 2, ducks[order[n - 1]].y - 6]; }
        if (kind === 'wind') return !d.blown ? [15, 112] : d.n < n ? [94, 107] : d.n > n ? [82, 107] : null;
        return d.n === r.ans ? null : !d.n ? [24, 113] : d.n < r.ans ? [87, 113] : [59, 113];
      },
      miss: function () {
        var i, k; fx.shake(st, 0.8);
        if (kind === 'hat') { show = 'check'; k = d.on.indexOf(0); if (k >= 0) { X.say('Sniff! Somebody has no hat.'); X.sk.after(500, function () { ducks[k].shake(); fx.note(st, ducks[k].x, ducks[k].y - 14, 'Me?', '#cfe8f7'); }); } else { k = d.on.map(function (v) { return v > 1; }).indexOf(true); X.say('Hee hee! One duck has two hats.'); X.sk.after(300, function () { ducks[k].spin(); sound('toot'); }); } }
        if (kind === 'bake') { feed(d.sent); X.say(d.sent === 1 ? 'Only 1 cookie! The others are still hungry.' : 'Only ' + d.sent + ' cookies! Somebody is still hungry.'); }
        if (kind === 'wind') { toss(); X.say(d.n > n ? 'Too many hats! Just one each.' : 'Not enough hats! Somebody is cold.'); }
        if (kind === 'tower') { show = 'check'; X.say(d.n === n ? 'Same as the other duck. She wants one ' + (r.step > 0 ? 'more!' : 'less!') : d.n > r.ans ? 'Wibble wobble! That is too tall.' : 'Too short! Look at the other tower.'); fx.boom(st, 'smoke', TX[2], base - 20, { n: 8 }); }
        X.later(4600, function () { show = ''; X.say(X.askFor()); });
      },
      win: function () {
        tick = 1; tell(kind === 'hat' || kind === 'bake' ? n + ' ducks!' : kind === 'wind' ? 'Still ' + n + '!' : String(r.ans)); X.say(['Quack quack hooray!', 'So fancy!', 'Waddle waddle, splash!', 'What lovely hats!', 'Quack! Best day ever!'][X.index % 5]);
        if (kind === 'bake') feed(n); if (kind === 'wind') toss();
        if (kind !== 'tower') X.sk.after(kind === 'hat' ? 300 : 1300, function () { swim(where('ring', n)); ducks.forEach(function (sp, i) { X.sk.after(i * 90, function () { sp.pop(); fx.boom(st, 'splash', sp.x, sp.y + 9, { n: 10, size: 0.6 }); }); }); });
        else { fx.boom(st, 'splash', TX[2], base, { n: 30 }); fx.punch(st, TX[2], base - 30, 1.080); }
        for (var i = 0; i < 4; i++) (function (q) { X.sk.after(400 + q * 300, function () { fx.boom(st, 'confetti', 14 + q * 24, 66, { n: 18, size: 0.9 }); }); })(i);
        if (X.index === X.total - 1) fx.finale(X);
      }
    };
    function feed(k) { show = 'fed'; order.slice(0, k).forEach(function (q, j) { X.sk.after(j * 90, function () { sound('chop'); fx.fly(st, '🍪', [71, 108], [ducks[q].x + 6, ducks[q].y], { size: 7, ms: 420, high: 14 }); }); }); }
    function toss() { var j; bare = ducks.map(function () { return []; }); for (j = 0; j < d.n; j++) bare[j % n].push(j + 1); show = 'thrown'; for (j = 0; j < d.n; j++) (function (q) { var sp = ducks[q % n]; fx.fly(st, '', [50, 108], [sp.x + 3, sp.y - 8], { html: '<svg viewBox="-7 -9 14 11" style="width:100%;overflow:visible">' + hat(style(), null, 0, q + 1) + '</svg>', size: 13, ms: 380 + q * 40, high: 18, spin: 360 }); })(j); sound('toot'); }
  }
})();
