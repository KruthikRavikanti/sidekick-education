/* Sidekick game shell: bank. Piggy Bank, the toy shop that takes exact prices only. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Ka-Ching is an old cash register, and she eats money: exactly the price, not a penny more. The child's money stands on the table in stacks of
   chunky coins, and every coin says what it is worth. Grab a stack low and more coins come along; carry them to her mouth. When the small coins
   run out, drag the hammer onto a bigger one: BONK, one dime is ten pennies, one dollar is ten dimes. It is the same money in more pieces.
     have: 52, price: 37                  5 dimes and 2 pennies: one dime has to be cracked.        the slip: 32, paid with what is there
     have: 502, price: 237                no dimes to crack? Then a dollar first, and one of its dimes.
     wallet: [4, 12]                      start with odd coins: [dimes, pennies] or [dollars, dimes, pennies]
     left: true                           once she has eaten the exact price, the piggy bank asks what is left on the table. The child rolls the number.
   A kind of coin that a round does not need stays away, so there is never more on the table than the job. Every toy that is paid for joins the party.
   Round keys: have (cents in the piggy bank), price (cents; some coin must need breaking), wallet, left (true: also ask what is left; default false),
               teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, money ('cents' or 'dollars': how amounts are written; a round with a dollar or more is
               always written in dollars), play (false: no warm-up), toys [['🪀', 'yo-yo'], ...], banks (six emoji: the animal of the piggy bank), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a1c04', RED = '#ee5a43', CAP = 20;
  var DEN = [{ L: 'D', v: 100, one: 'dollar', many: 'dollars', tag: '$1' }, { L: 'T', v: 10, one: 'dime', many: 'dimes', tag: '10¢' }, { L: 'O', v: 1, one: 'penny', many: 'pennies', tag: '1¢' }];
  var FUN = { '🪀': 'Up, down, up, down. Dizzy!', '🧸': 'Hug! Oh, that is a tight one!', '🚗': 'Beep beep! Mind the piggy bank!', '🪁': 'Up, up! Oh no, stuck in the little flags!', '⚽': 'Boing! Right on the nose!', '🎨': 'Who painted the piggy bank?', '🦖': 'Rawr! He only wants to dance!', '🚀': 'Three, two, one ... hello, moon!' };
  var ASK2 = 'Yum! Paid. How much money do you have left?', whole = function (v) { return typeof v === 'number' && v % 1 === 0; }, split = function (n, k) { var out = [], i; for (i = 0; i < k; i++) { out.unshift(n % 10); n = Math.floor(n / 10); } return out; };

  /* ------------------------------------------------ the painted things */
  var TH = 3.750, SKIN = { D: ['#d6f2c4', '#8ccf7e', '#4d9a55', '#2d6b3b'], T: ['#ffffff', '#cbd5e3', '#8f9db3', '#5f6d84'], O: ['#ffd9b5', '#e08a4c', '#a9541f', '#7a3a12'] }, WIDE = { D: 19, T: 14.500, O: 15 };
  // one chunky coin seen from the side, its lower edge at y. Every one says its worth, so nobody counts a dime as 1
  var slab = function (L, x, y, s, k) { var c = SKIN[L], w = WIDE[L] * s * (k || 1), h = TH * s, r = L === 'D' ? 0.5 : 1.200, i, o = D.rect(x - w / 2, y - h, w, h, c[2], r * s) + D.rect(x - w / 2, y - h, w, h * 0.740, c[1], r * s) + D.rect(x - w * 0.420, y - h * 0.900, w * 0.840, h * 0.160, c[0], 0.2, 'opacity=".9"'); if (s > 0.8) { if (L === 'T') for (i = 0; i < 4; i++) o += D.line(x - w / 2 + 0.900 + i * 0.900, y - h + 0.600, x - w / 2 + 0.900 + i * 0.900, y - 0.900, c[2], 0.250) + D.line(x + w / 2 - 0.900 - i * 0.900, y - h + 0.600, x + w / 2 - 0.900 - i * 0.900, y - 0.900, c[2], 0.250); if (L === 'D') o += D.rect(x - 4.200, y - h, 8.400, h, '#fff6d8'); o += K.txt(x, y - h * 0.230, DEN['DTO'.indexOf(L)].tag, 2.900 * s, c[3]); } return o; };
  // the face of the top coin, with two eyes that look about
  var lid = function (L, x, y, s, eyes, mood, k) { var c = SKIN[L], w = WIDE[L] * s / 2, h = w * 0.300; w *= k || 1; var o = D.oval(x, y, w, h, c[2]) + D.oval(x, y - 0.300 * s, w, h * 0.970, c[1]) + D.oval(x, y - 0.300 * s, w * 0.800, h * 0.670, c[0], 'opacity=".75"'); if (eyes) o += D.circ(x - 1.700, y - 1.700, 1.250, '#ffffff', 'stroke="' + c[3] + '" stroke-width=".25"') + D.circ(x + 1.700, y - 1.700, 1.250, '#ffffff', 'stroke="' + c[3] + '" stroke-width=".25"') + D.circ(x - 1.500, y - (mood === 'up' ? 2.200 : 1.500), 0.600, '#2a1b12') + D.circ(x + 1.900, y - (mood === 'up' ? 2.200 : 1.500), 0.600, '#2a1b12'); return o; };
  var tower = function (L, x, y, n, s, eyes, mood, k) { var i, o = ''; for (i = 0; i < n; i++) o += slab(L, x, y - i * TH * s, s, k); return n ? o + lid(L, x, y - n * TH * s, s, eyes, mood, k) : ''; };
  var hammerArt = function (x, y, a, more) { var g = P.grad(['#ffe08a', '#f2a93b', '#c77a17'], 'flat'), h = P.grad(['#ff8f7a', RED, '#a92f24']); return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + a.toFixed(1) + ')"><g ' + (more || '') + '>' + g.def + h.def + D.rect(-1.500, -2, 3, 22, g.url, 1.400) + D.rect(-9.500, -8, 19, 10, h.url, 2.600) + D.rect(-10.500, -8.600, 3.600, 11.200, '#ffd23f', 1.200) + D.rect(6.900, -8.600, 3.600, 11.200, '#ffd23f', 1.200) + D.rect(-6, -7, 12, 1.600, '#ffffff', 0.800, 'opacity=".45"') + '</g></g>'; };
  // Ka-Ching. 0, 0 is the middle of her body, 62 wide. o: mood (idle chew happy hungry full shut), look [dx, dy], text, inside (what is on her tongue)
  var king = function (x, y, s, o) {
    o = o || {}; var g = P.grad(o.mood === 'full' ? ['#e8c65a', '#b98f3a', '#7d6a2c'] : ['#ff8a6b', RED, '#b8382c']), c = P.grad(['#fffaf0', '#f3d9b0']), l = o.look || [0, 0], m = o.mood || 'idle', h = g.def + c.def, i, j, fat = m === 'full' ? 5 : 0;
    h += D.oval(0, 23.500, 33, 2, 'rgba(60,20,10,.3)') + D.line(30, 6, 35, -5, '#7d8aa3', 2) + D.circ(35.500, -6, 2.800, '#ffd23f', 'stroke="#c77a17" stroke-width=".5"');
    h += D.path('M-21 -17l3 -8h36l3 8z', g.url) + D.path('M' + (-31 - fat) + ' 4q0 -21 ' + (10 + fat) + ' -21h42q' + (10 + fat) + ' 0 ' + (10 + fat) + ' 21v17q0 2 -2 2h' + (-58 - fat * 2) + 'q-2 0 -2 -2z', g.url, 'stroke="#8f2a20" stroke-width=".6"') + D.path('M-26 -11q2 -4 7 -4h30', 'none', 'stroke="#ffffff" stroke-width="1.200" opacity=".5"');
    for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) h += D.circ(-27.500 + j * 3.600, -9.500 + i * 3.600, 1.350, c.url, 'stroke="#c77a17" stroke-width=".25"') + D.circ(24 + j * 3.600, -9.500 + i * 3.600, 1.350, c.url, 'stroke="#c77a17" stroke-width=".25"');
    h += D.rect(-19, -13.500, 38, 9, '#3a2030', 2, 'stroke="#ffd23f" stroke-width=".9"') + K.txt(0, -6.600, o.text == null ? '' : o.text, 6.600, o.hot ? '#ffd23f' : '#9ff0c2');
    // the eyes sit on top and follow the money
    [-10.500, 10.500].forEach(function (ex, k) { var r = 6.600; h += D.circ(ex, -20.500, r + 1, '#b8382c') + D.circ(ex, -20.500, r, '#ffffff'); h += m === 'happy' ? D.path('M' + (ex - 3.500) + ' -19.500q3.500 -4.500 7 0', 'none', 'stroke="#2a1b12" stroke-width="1.300"') : D.circ(ex + l[0] * 2.800, -20.500 + l[1] * 2.800, m === 'full' ? 1.700 : 3, '#2a1b12') + D.circ(ex + l[0] * 2.800 - 0.900, -21.500 + l[1] * 2.800, 0.900, '#ffffff'); if (m === 'hungry') h += D.path('M' + (ex - r) + ' -23.500q' + r + ' ' + (k ? -5 : 2) + ' ' + r * 2 + ' ' + (k ? 3 : -4) + 'v-5h' + -r * 2 + 'z', '#d64a37'); });
    if (m === 'shut' || m === 'happy') h += D.path('M-26 1q26 ' + (m === 'happy' ? 5 : 3) + ' 52 0 1 ' + (m === 'happy' ? 17 : 5) + ' -26 ' + (m === 'happy' ? 17 : 5) + 't-26 ' + (m === 'happy' ? -17 : -5) + 'z', '#5a1524') + (m === 'happy' ? D.path('M-15 14q15 -7 30 0 -6 4 -15 4t-15 -4z', '#ff7d92') : '') + D.path('M-7 2.700h6.600v4.600q-3.300 1.600 -6.600 0zM.4 2.700h6.600v4.600q-3.300 1.600 -6.600 0z', '#ffffff');
    else h += D.rect(-27.500, -1, 55, 19.500, '#5a1524', 4) + D.rect(-27.500, -1, 55, 4, '#3d0c18', 3) + D.path('M-24 18.500q2 -6 24 -6t24 6z', '#ff7d92') + D.path('M-6.800 -1h6.400v4.600q-3.200 1.500 -6.400 0zM.4 -1h6.400v4.600q-3.200 1.500 -6.400 0z', '#ffffff') + (o.inside || '') + D.rect(-30, 17, 60, 5.600, c.url, 2.200, 'stroke="#c77a17" stroke-width=".5"') + (m === 'hungry' ? D.path('M-6 17.500q6 -2 12 0l-1 7.500q-5 4 -10 0z', '#ff7d92', 'stroke="#d8506a" stroke-width=".5"') + D.line(0, 18.500, 0, 24, '#d8506a', 0.500) : '');
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + h + '</g>');
  };
  var POT = { '🐷': '#ff9fb5', '🐸': '#86cf6f', '🐻': '#b98153', '🦊': '#f59245', '🐼': '#dfe5ee', '🐱': '#ffc24b' };
  var bankArt = function (x, y, s, e, o) { o = o || {}; var c = o.paint ? '#58b9e8' : POT[e] || '#ff9fb5', g = P.grad([P.light(c, 0.450), c, P.dark(c, 0.150)], 'ball'); return P.at(x, y, s, '<g ' + (o.more || '') + '>' + g.def + D.rect(-7.500, -3.500, 4, 4, P.dark(c, 0.200), 1.500) + D.rect(3.500, -3.500, 4, 4, P.dark(c, 0.200), 1.500) + D.path('M-9.500 -9q-4 0 -3.500 -3t3 -1', 'none', 'stroke="' + P.dark(c, 0.150) + '" stroke-width="1.200"') + D.oval(0, -9, 11, 8.400, g.url) + D.oval(3.500, -14.500, 3.400, 0.800, '#5a2a1a') + D.pic(e, 0, -10.500, 13.500) + (o.paint ? D.circ(-6, -5, 1.600, '#ffd23f') + D.circ(7.500, -7, 1.900, '#ff7d92') + D.circ(6, -3.500, 1.200, '#7cc96b') : '') + '</g>'); };

  K.look('bank', { world: 'none|none|0||chip|2', host: '🪙', fx: 'coin',
    face: function (m) { return D.circ(50, 50, 47, '#8fdcd0') + D.circ(50, 50, 47, 'none', 'stroke="#ffd23f" stroke-width="3"') + king(48, 57, 1.180, { mood: m === 'yay' ? 'happy' : m === 'oh' ? 'hungry' : 'idle', text: '$' }); },
    art: function (p) { // a bright toy shop: striped paper, a shelf of toys, bunting, and a big wooden table
      var T = p.T, o = p.top, y = o + 71, g = P.grad(['#7fd6cb', '#b9ebdf', '#e8f7e4']), w = P.grad(['#f3c183', '#dd9f59', '#b9763a']), s = g.def + w.def + D.rect(0, 0, 100, T, g.url), i;
      for (i = 0; i < 10; i++) s += D.rect(i * 10, 0, 5, y, '#ffffff', 0, 'opacity=".2"'); s += P.bunting(-2, o - 11, 104, 13) + D.rect(0, o + 5, 100, 1.800, '#c98a4b') + D.rect(0, o + 6.800, 100, 0.800, 'rgba(80,40,10,.25)'); ['🎈', '🪆', '🎲', '🦆', '🎺'].forEach(function (e, k) { s += p.pic(e, 9 + k * 11, o + 0.600, 8.500); });
      s += D.rect(1.500, o + 26, 30, 44, '#ffffff', 3, 'opacity=".35"') + D.oval(50, o + 71, 60, 3, 'rgba(90,50,20,.18)');
      s += D.rect(0, y, 100, T - y, w.url) + D.rect(0, y, 100, 1.500, '#ffe0ac') + D.rect(0, y + 1.500, 100, 0.600, 'rgba(90,45,15,.35)'); for (i = 0; i < 10; i++) s += D.path('M' + (i * 11 - 6) + ' ' + (y + 6 + (i * 23) % 46) + 'q9 -1.300 21 0', 'none', 'stroke="#8a5426" stroke-width=".35" opacity=".35"'); return s;
    } });

  /* ------------------------------------------------ reading a round, and the way through it */
  var read = function (o, name) {
    var have = o.have, price = o.price; if (!whole(have) || !whole(price) || price < 1 || have <= price || have > 999) fail('bank', name + ' needs `have` and `price` in cents, with have bigger than price, up to 999');
    var cols = have >= 100 ? 3 : 2, den = DEN.slice(3 - cols), wallet = Array.isArray(o.wallet) ? o.wallet.slice() : split(have, cols), need = split(price, cols), worth = function (l) { return l.reduce(function (s, n, i) { return s + n * den[i].v; }, 0); }, i;
    if (wallet.length !== cols || !wallet.every(function (n) { return whole(n) && n >= 0 && n <= CAP; }) || worth(wallet) !== have) fail('bank', name + ' has a `wallet` that does not add up to `have`');
    var slip = need.map(function (d, k) { return Math.min(d, wallet[k]); }); if (worth(slip) === price) fail('bank', name + ' can be paid without breaking a coin: pick a price that needs more small coins than the piggy bank has');   // the known slip: pay with what is there and never break a coin
    if (worth(slip) === 0) for (i = cols - 1; i >= 0; i--) if (wallet[i] > 0) { slip[i] = 1; break; }
    return { have: have, price: price, cols: cols, den: den, wallet: wallet, need: need, slip: slip, trap: worth(slip), worth: worth, left: have - price, ask: !!o.left, off: DEN.length - cols };
  };
  var breaks = function (r) { var w = r.wallet.slice(), out = [], i, brk = function (q) { if (w[q] === 0) brk(q - 1); w[q] -= 1; w[q + 1] += 10; out.push(q); }; for (i = r.cols - 1; i >= 0; i--) while (w[i] < r.need[i]) brk(i - 1); return out; };
  // a kind that is not there and not needed stays off the table
  var shown = function (r, i) { return r.wallet[i] + r.need[i] > 0; };
  // where the stacks stand: ten in one, the rest beside it. [{ i, L, x, n }]
  var BASE = 115.500, lay = function (r, w) {
    var l = [], i, k, sum = 0, x, gap, q, big = r.wallet.filter(function (v, j) { return shown(r, j) || w[j]; }).length < 3 ? 1.250 : 1; for (i = 0; i < r.cols; i++) if (shown(r, i) || w[i]) for (k = 0; k < Math.max(1, Math.ceil(w[i] / 10)); k++) l.push({ i: i, L: r.den[i].L, n: Math.max(0, Math.min(10, w[i] - k * 10)), first: !k, k: big, w: WIDE[r.den[i].L] * big });
    sum = l.reduce(function (a, b) { return a + b.w; }, 0); q = Math.min(1, 78 / sum); gap = Math.min(7, (79 - sum * q) / l.length); x = 40.500 - (sum * q + gap * (l.length - 1)) / 2; l.forEach(function (a) { a.x = x + a.w * q / 2; x += a.w * q + gap; }); return l;
  };
  var at = function (r, w, i) { return lay(r, w).filter(function (a) { return a.i === i && a.first; })[0]; };
  var REEL = [48, 66.500, 85], reelX = function (r, k) { return r.cols === 3 ? REEL[k] : [56, 76][k]; }, roll = function (L, v) { return v + 1 <= 10 - v ? { tap: 'up' + L, times: v + 1 } : { tap: 'dn' + L, times: 10 - v }; };
  var KX = 61, KY = 50.500, inside = function (x, y) { return x > 27 && x < 99 && y > 24 && y < 77; };

  S.shell.add('bank', function (spec) {
    var TOYS = K.themed(spec.toys, [['🪀', 'yo-yo'], ['🧸', 'teddy bear'], ['🚗', 'toy car'], ['🪁', 'kite'], ['⚽', 'ball'], ['🎨', 'paint set'], ['🦖', 'dinosaur'], ['🚀', 'rocket']], function (v) { return Array.isArray(v) && v.length === 2 && v[0] && v[1]; });
    var toy = function (k) { return TOYS[k % TOYS.length]; }, fmt = function (r, c) { return spec.money === 'dollars' || r.have >= 100 ? '$' + (c / 100).toFixed(2) : c + '¢'; }, many = function (r, i, n) { return n + ' ' + (n === 1 ? r.den[i].one : r.den[i].many); };
    var list = function (r, l) { var q = l.map(function (n, i) { return n ? many(r, i, n) : ''; }).filter(Boolean); return q.length > 2 ? q[0] + ', ' + q[1] + ' and ' + q[2] : q.join(' and '); };
    return K.build('bank', spec, {
      picks: ['🐷', '🐸', '🐻', '🦊', '🐼', '🐱'], pickKey: 'banks', pickLabel: 'This animal is your piggy bank', lines: ['Pick your piggy bank!', 'Shake it! Tap 3 times.'], intro: 'Pick your piggy bank. Then shake it!',
      host: '🪙', hostLabel: 'Ka-Ching, the hungry cash register', emoji: '🐷', done: 'What a party!', last: 'Last toy. You can do it!', askSize: 4.500, cheerAt: [50, 100], pickY: 112,
      like: function (r) { return breaks(r).length + (r.ask ? 'left' : ''); }, read: read,
      data: function (G) { return { w: G.r.wallet.slice(), p: split(0, G.r.cols), r: split(0, G.r.cols).map(function () { return -1; }) }; },
      say: function (G) { return 'Feed Ka-Ching the exact price. The hammer cracks a big coin into ten small ones!' + (G.r.ask ? ' Then say what is left.' : ''); },
      ask: function (G) { return G.two ? ASK2 : 'The ' + toy(G.index)[1] + ' costs ' + fmt(G.r, G.r.price) + '. Feed me exactly that!'; }, action: 'Eat it!',
      win: function (G) { var r = G.r; return 'Sold! ' + fmt(r, r.have) + ' − ' + fmt(r, r.price) + ' = ' + fmt(r, r.left) + ' still in your piggy bank.'; },
      why: function (G) { var r = G.r, b = breaks(r); return b.length > 1 ? 'No dimes to crack? Crack a dollar first, then one of its dimes.' : 'Too few ' + r.den[b[0] + 1].many + '? Crack a ' + r.den[b[0]].one + '. It is ten ' + r.den[b[0] + 1].many + '!'; },
      // `how` says what to do in the opening example; `lesson` teaches why, after two misses
      how: function (G) { var b = breaks(G.r), r = G.r; return ['Too few ' + r.den[b[0] + 1].many + '? Drag the hammer onto a ' + r.den[b[0]].one + '!', { at: b.length, say: 'Grab a stack low and more coins come along.' }]; },
      lesson: function (G) {
        var r = G.r, b = breaks(r), w = r.wallet.slice(), out = [], n = 0, s = r.cols - 1; while (r.wallet[s] >= r.need[s]) s -= 1;
        out.push(fmt(r, r.price) + ' is ' + list(r, r.need) + '. We have ' + (r.wallet[s] || 'no') + ' ' + (r.wallet[s] === 1 ? r.den[s].one : r.den[s].many) + '!'); b.forEach(function (q, k) { w[q] -= 1; w[q + 1] += 10; n += 1; out.push({ at: n, say: 'One ' + r.den[q].one + ' is ten ' + r.den[q + 1].many + '.' + (k === b.length - 1 ? ' Still ' + fmt(r, r.have) + '!' : ' Now crack one of those.') }); });
        n += r.need.filter(Boolean).length; if (r.ask) out.push({ at: n, say: 'Paid! ' + list(r, w.map(function (v, i) { return v - r.need[i]; })) + ' are left: ' + fmt(r, r.left) + '.' }); return out;
      },
      steps: function (G, slip) {
        var r = G.r, w = r.wallet.slice(), out = []; if (!slip) breaks(r).forEach(function (q) { var a = at(r, w, q); out.push({ drag: 'hammer', toXY: [a.x, BASE - a.n * TH - 4] }); w[q] -= 1; w[q + 1] += 10; });
        (slip ? r.slip : r.need).forEach(function (n, i) { if (!n) return; out.push({ drag: r.den[i].L + n, toXY: [KX, KY + 10] }); }); if (r.ask && !slip) split(r.left, r.cols).forEach(function (v, k) { out.push(roll(r.den[k].L, v)); }); return out;
      },
      check: function (r, d) { return r.worth(d.p) === r.price && (!r.ask || (d.r.every(function (v) { return v >= 0; }) && +d.r.join('') === r.left)); }, trap: function (r, d) { return r.worth(d.p) === r.trap; },
      ready: function (r, d) { return r.ask && r.worth(d.p) === r.price ? d.r.every(function (v) { return v >= 0; }) : r.worth(d.p) > 0; },
      scene: function (X) { return scene(X, { toy: toy, fmt: function (c) { return fmt(X.r, c); }, many: function (i, n) { return many(X.r, i, n); }, list: function (l) { return list(X.r, l); } }); }
    });
  });

  var scene = function (X, H) {
    var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, -1, 100, 126, 3, true), O = K.view(X, 0, -1, 100, 126, 20), held = null, token = 0, mood = 'idle', wait = r.den.map(function () { return 0; }), gone = null, swing = 0, shakes = 0, party = false, moth = -1, handles = [], look = [0, 0], tried = false, pokes = 0;
    var help = function () { return X.teach >= 1 || X.help || X.won(); }, paid = function () { return r.worth(d.p); }, two = function () { return r.ask && paid() === r.price; }, live = function () { return !st.locked && X.started() && !X.won() && !two(); };
    var tween = function (ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var me = token, t0 = null, f = function (t) { if (me !== token || !st.el.isConnected) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
    var settle = function () { token += 1; wait = wait.map(function () { return 0; }); swing = 0; O.set(''); if (mood === 'chew') mood = 'idle'; };
    // what she has on her tongue: small stacks, half as big
    var TS = 0.480, tongue = function () { var l = [], i, k, n, x = KX - 27; for (i = 0; i < r.cols; i++) { n = d.p[i]; for (k = 0; k < Math.max(1, Math.ceil(n / 10)); k++) l.push({ i: i, L: r.den[i].L, n: Math.min(10, n - k * 10), first: !k, w: WIDE[r.den[i].L] * TS }); } l = l.filter(function (a) { return a.n > 0; }); var sum = l.reduce(function (a, b) { return a + b.w + 3.500; }, -3.500); x = KX - sum / 2; l.forEach(function (a) { a.x = x + a.w / 2; x += a.w + 3.500; }); return l; }, TY = KY + 16.500;

    /* ---------- hands. Coins and hammer are held by the finger; anywhere else than a good place they go back home */
    var say = function (t, ms) { X.wave += 1; X.say(t); X.later(ms || 2600, function () { mood = 'idle'; X.say(X.askFor()); }); };
    var chomp = function (h) { // coins into her mouth, or back out
      var out = h.from === 'mouth', i = h.i, n = h.k; settle(); if (!out && d.p[i] + n > CAP) { sound('no'); say('My mouth is full of ' + r.den[i].many + '!'); X.draw(); return; }
      d.w[i] += out ? n : -n; d.p[i] += out ? -n : n; d.moved = paid() > 0; X.wave += 1; X.say(X.askFor()); sound(out ? 'tick' : 'chop'); mood = out ? 'idle' : 'chew'; moth = -1; if (!out) { fx.boom(st, 'coin', KX, KY + 6, { n: Math.min(8, 2 + n) }); if (help()) fx.note(st, KX, KY - 2, '+' + H.fmt(n * r.den[i].v), '#ffd23f'); X.sk.after(520, function () { if (mood === 'chew') { mood = 'idle'; X.draw(); } }); }
      if (two()) { mood = 'happy'; sound('ding'); fx.boom(st, 'star', KX, KY, { n: 22 }); fx.note(st, KX, KY - 8, 'Ka-ching!', '#ffd23f'); X.wave += 1; X.G.two = true; X.say(ASK2); }
      X.draw(); st.changed();
    };
    var bonk = function (x) {
      var l = lay(r, d.w), a = l.filter(function (q) { return Math.abs(q.x - x) < q.w / 2 + 3; }).sort(function (p, q) { return Math.abs(p.x - x) - Math.abs(q.x - x); })[0]; settle(); if (!a) { sound('tick'); say('Drop the hammer on a coin!'); X.draw(); return; }
      var i = a.i, top = BASE - a.n * TH; fx.shake(st, 0.8); sound('chop'); fx.boom(st, 'dust', a.x, a.n ? top : BASE, { n: 12 });
      if (!d.w[i]) { say('Bonk! Nothing there but the table.'); X.draw(); return; } if (i === r.cols - 1) { sound('toot'); fx.note(st, a.x, top - 9, 'Boing!', '#ffd23f'); say('A penny is the smallest. It just goes boing!'); X.draw(); return; }
      if (d.w[i + 1] >= 9) { sound('no'); say('Look, ' + H.many(i + 1, d.w[i + 1]) + '! That is plenty.'); X.draw(); return; }
      d.w[i] -= 1; d.w[i + 1] += 10; d.moved = paid() > 0; X.wave += 1; moth = -1; X.say(help() ? 'Bonk! 1 ' + r.den[i].one + ' is ' + '10 ' + r.den[i + 1].many + '!' : X.askFor()); X.later(2600, function () { X.say(X.askFor()); });
      fx.boom(st, 'star', a.x, top, { n: 16 }); fx.note(st, a.x, top - 10, 'BONK!', '#ffd23f'); if (fx.calm) { X.draw(); st.changed(); return; }
      wait[i + 1] = 10; X.draw(); st.changed(); var b = lay(r, d.w).filter(function (q) { return q.i === i + 1; }), had = d.w[i + 1] - 10, spot = function (k) { var t = had + k, q = b[Math.floor(t / 10)]; return [q.x, BASE - (t % 10) * TH]; }, L = r.den[i + 1].L, down = 0;
      tween(900, function (k) { var s = '', j; for (j = 0; j < 10; j++) { var e = Math.max(0, Math.min(1, (k * 900 - j * 55) / 380)), q = spot(j); if (e >= 1) { if (j >= down) { down = j + 1; wait[i + 1] = 10 - down; sound(j % 2 ? 'tick' : 'pop'); V.set(draw()); } continue; } s += slab(L, a.x + (q[0] - a.x) * e, top + (q[1] - top) * e - Math.sin(e * Math.PI) * (16 + j % 3 * 5), 1, a.k); } O.set(s); }, function () { settle(); X.draw(); });
    };
    var grabAt = function (x, y) {
      var best = null; if (Math.abs(x - 89) < 9 && y > 78 && y < 121) return { hammer: true };
      lay(r, d.w).forEach(function (a) { var t = BASE - a.n * TH; if (a.n && Math.abs(x - a.x) < a.w / 2 + 1.500 && y > t - 5 && y < BASE + 7) best = { i: a.i, L: a.L, k: Math.max(1, Math.min(a.n, Math.ceil((y - t) / TH))), from: 'table', a: a }; });
      tongue().forEach(function (a) { var t = TY - a.n * TH * TS; if (Math.abs(x - a.x) < a.w / 2 + 1.700 && y > t - 4 && y < TY + 6) best = { i: a.i, L: a.L, k: Math.max(1, Math.min(a.n, Math.ceil((y - t) / (TH * TS)))), from: 'mouth', a: a }; }); return best;
    };
    var paint = function () {
      if (!held) { O.set(''); return; } var h = held, s = '';
      if (h.hammer) { O.set(hammerArt(h.x, h.y - 8, -24)); return; }
      s = tower(h.L, h.x, h.y - 2, h.k, 1, true, 'up', at(r, d.w, h.i) && at(r, d.w, h.i).k); var t = help() ? H.fmt(h.k * r.den[h.i].v) : String(h.k), w = 5 + t.length * 3.700, lx = h.x > 66 ? h.x - 9 - w / 2 : h.x + 9 + w / 2, ly = Math.max(28, h.y - h.k * TH / 2 - 3); O.set(s + D.rect(lx - w / 2, ly - 5, w, 9, '#fffaf0', 3, 'stroke="' + SKIN[h.L][2] + '" stroke-width=".7"') + K.txt(lx, ly + 1.900, t, 6, INK));
    };
    var pos = function (e) { return st.toUnits(e.clientX, e.clientY); }, el = st.el, pad = document.createElement('div'); pad.style.cssText = 'left:0;top:24cqw;width:100%;height:100cqw;z-index:8;touch-action:none'; pad.setAttribute('aria-hidden', 'true'); el.appendChild(pad);
    el.addEventListener('pointerdown', function (e) { if (!live() || held) return; var q = pos(e), g = grabAt(q.x, q.y); if (!g) { if (Math.abs(q.x - KX) < 30 && q.y > 25 && q.y < 72) { settle(); pokes += 1; mood = 'chew'; sound('chop'); say(['Nom! That was a finger. I want money!', 'I am not a drum! Well, maybe a little.', 'Tickle my buttons and I might sneeze pennies.'][(pokes - 1) % 3], 1900); X.draw(); X.sk.after(420, function () { if (mood === 'chew') { mood = 'idle'; X.draw(); } }); } return; } settle(); held = g; g.x0 = g.x = q.x; g.y0 = g.y = q.y; g.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } sound('pop'); tried = true; X.draw(); paint(); });
    el.addEventListener('pointermove', function (e) { if (!held || e.pointerId !== held.id) return; var q = pos(e), dn = !held.hammer && !held.far && q.y > held.y0 + 1 && grabAt(q.x, q.y); held.x = q.x; held.y = q.y; if (dn && dn.i === held.i && dn.from === held.from && dn.a.x === held.a.x) { held.y0 = q.y; held.x0 = q.x; if (dn.k !== held.k) { held.k = dn.k; sound('tick'); X.draw(); } paint(); return; }   /* sliding down a stack takes more of it */ if (Math.abs(q.x - held.x0) + Math.abs(q.y - held.y0) > 2) held.far = true; var a = Math.atan2(q.y - 30, q.x - KX); look = [Math.cos(a), Math.sin(a)]; var m = !held.hammer && held.from === 'table' && inside(q.x, q.y); if (m !== held.near) { held.near = m; X.draw(); } paint(); });
    var drop = function (e) {
      if (!held || (e && e.pointerId !== held.id)) return; var h = held; held = null; look = [0, 0]; O.set(''); if (st.locked || X.won()) return;
      if (h.hammer) { if (!h.far) { swing = 1; sound('tick'); say('Drag me onto a coin!'); } else if (h.y > 62 && h.x < 84) { bonk(h.x); return; } X.draw(); return; }
      if (h.from === 'table' ? h.far && inside(h.x, h.y) : h.far && h.y > 74) { chomp(h); return; } sound('tick'); if (!h.far) { mood = 'idle'; say(h.from === 'table' ? 'Carry it up to my mouth!' : 'Pull it down to the table.'); } X.draw();
    }; ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, drop); });
    // the same moves for keyboards and for the hand that shows an example: the first nine coins of every kind, and the hammer
    var hidden = function (id, label, fn, tab) { var fin = false, sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot" style="touch-action:none;cursor:grab"></div>', w: 13, h: 9.800, x: 50, y: 100, z: 9, label: label, tap: function () { if (fin) { fin = false; return; } if (live()) fn(); } })); sp.el.addEventListener('pointerdown', function () { fin = true; }); if (!tab) sp.el.tabIndex = -1; sp.el.style.touchAction = 'none'; return sp; };
    r.den.forEach(function (q, i) { for (var k = 1; k <= 9; k++) (function (k) { handles.push({ i: i, k: k, sp: hidden(q.L + k, H.many(i, k) + ' for Ka-Ching', function () { if (d.w[i] >= k) chomp({ i: i, k: k, from: 'table' }); }, k === 1) }); })(k); });
    var ham = hidden('hammer', 'The hammer: crack the biggest coin that helps', function () { for (var i = r.cols - 2; i >= 0; i--) if (d.w[i] && d.w[i + 1] < 9) { bonk(at(r, d.w, i).x); return; } sound('no'); }, true);
    // the second job: roll what is left
    // (a tap on the upper or lower half, or a swipe, all on the same two pieces: nothing has to wake up first)
    if (r.ask) r.den.forEach(function (q, k) {
      var x = reelX(r, k), turn = function (dv) { if (!two() || X.won()) return; var v = d.r[k]; v = v < 0 ? (dv > 0 ? 0 : 9) : (v + dv + 10) % 10; d.r[k] = v; d.moved = true; mood = 'happy'; sound('tick'); X.say(ASK2); };
      [['up', -6.500, 1], ['dn', 6.500, -1]].forEach(function (b) {
        var y0 = null, swept = false, sp = K.hot(X, b[0] + q.L, x, 52 + b[1], 17, 13, (b[2] > 0 ? 'More ' : 'Fewer ') + q.many + ' left', function () { if (swept) { swept = false; return; } turn(b[2]); }, 14); handles.push({ reel: true, sp: sp }); sp.el.style.touchAction = 'none';
        sp.el.addEventListener('pointerdown', function (e) { y0 = pos(e).y; swept = false; try { sp.el.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } });
        sp.el.addEventListener('pointermove', function (e) { if (y0 == null || st.locked) return; var dy = y0 - pos(e).y, s = dy > 0 ? 1 : -1; while (Math.abs(dy) >= 4.500) { turn(s); y0 -= s * 4.500; dy -= s * 4.500; swept = true; } if (swept) { X.draw(); st.changed(); } }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { y0 = null; }); });
      });
    });
    X.G.two = false; X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 46, x: 50, y: 72, label: 'Your piggy bank', hand: [60, 80], onTap: function (n) { shakes = n; sound('ding'); fx.shake(st, 0.6 + n * 0.3); fx.boom(st, 'coin', 50, 86, { n: 6 + n * 8 }); } });

    /* ---------- pictures */
    var tag = function (x, y, t) { var long = t.length > 4, w = long ? 23 : 7 + t.length * 4.200; return D.path('M' + (x - 2) + ' ' + (y - 5) + 'q-1 -4 2 -6', 'none', 'stroke="#8a5426" stroke-width=".6"') + D.path('M' + (x - w / 2) + ' ' + (y - 5) + 'h' + w + 'q1.500 0 1.500 1.500v7.500q0 1.500 -1.500 1.500h' + -w + 'q-1.500 0 -1.500 -1.500v-7.500q0 -1.500 1.500 -1.500z', '#ffd23f', 'stroke="#c77a17" stroke-width=".6"') + K.txt(x, y + 2.700, t, long ? 6.900 : 7.600, INK); };
    var stacks = function () {
      var s = '', l = lay(r, d.w), done = {}, w = d.w.map(function (n, i) { return n - wait[i]; }), glow = (X.teach >= 2 || X.help) && live() && !held ? next() : null; l.forEach(function (a) {
        var k = done[a.i] || 0, n = Math.max(0, Math.min(10, w[a.i] - k)); done[a.i] = k + 10; if (held && held.from === 'table' && held.a.i === a.i && Math.abs(held.a.x - a.x) < 0.1) n = Math.max(0, n - held.k); s += D.oval(a.x, BASE + 0.300, a.w * 0.560, 1.500, 'rgba(70,30,10,.3)');
        if (!n && !(held && held.a === a)) s += D.oval(a.x, BASE - 0.400, a.w * 0.500, 1.700, 'rgba(255,255,255,.25)', 'stroke="#8a5426" stroke-width=".4" stroke-dasharray="1.200 1"') + (moth === a.i ? D.pic('🦋', a.x, BASE - 9, 6, 'class="k-bob"') : ''); s += tower(a.L, a.x, BASE, n, 1, true, held && held.hammer && a.i < r.cols - 1 ? 'up' : '', a.k);
        if (held && held.hammer && n && a.i < r.cols - 1) s += '<g class="k-glow">' + D.poly([[a.x - 2.600, BASE - n * TH - 11], [a.x + 2.600, BASE - n * TH - 11], [a.x, BASE - n * TH - 7]], '#ffd23f', 'stroke="#c77a17" stroke-width=".4"') + '</g>';
      });
      r.den.forEach(function (q, i) { var a = l.filter(function (b) { return b.i === i; }); if (!a.length) return; var x = (a[0].x + a[a.length - 1].x) / 2, n = w[i]; var t = X.teach >= 2 || X.help || X.won() ? H.many(i, n) : q.many; s += P.plank(x, 120, Math.max(Math.min(a[0].w + 3, 21), 6 + t.length * 1.650), 6, t, t.length > 9 ? 3.200 : 3.700).replace(/<circle[^>]*>(<\/circle>)?/g, ''); }); return s;   // no nails: next to a number they read like a minus
    };
    var next = function () { // what a good helper would point at now
      var i; for (i = r.cols - 1; i >= 0; i--) if (d.w[i] + d.p[i] < r.need[i]) break; if (i >= 0) { for (var q = i - 1; q >= 0; q--) if (d.w[q] > 0) return { hammer: true, to: q }; } for (i = 0; i < r.cols; i++) if (d.p[i] < r.need[i]) return { i: i, k: Math.min(10, r.need[i] - d.p[i]) }; return null;
    };
    var reels = function () { // the piggy bank asks for the rest
      var s = D.rect(32, 27, 67, 43, '#fffaf0', 4, 'stroke="#c77a17" stroke-width=".8"') + D.poly([[33, 55], [26, 59], [33, 61]], '#fffaf0') + K.txt(66.500, 35.500, 'left on the table', 4.600, INK), k, cents = H.fmt(5).charAt(0) !== '$', col = ['#3f8a4b', '#5f6d84', '#a9541f'].slice(r.off);
      for (k = 0; k < r.cols; k++) { var x = reelX(r, k), hot = tried === 'left'; s += D.rect(x - 7.500, 40, 15, 24, '#5a1524', 2.600) + D.rect(x - 6.500, 44, 13, 16, '#fff3d6', 1.400, hot ? 'stroke="#ee5a43" stroke-width="1"' : '') + D.path('M' + (x - 2.500) + ' 43l2.500 -1.700 2.500 1.700M' + (x - 2.500) + ' 61l2.500 1.700 2.500 -1.700', 'none', 'stroke="#ffd23f" stroke-width="1"') + K.txt(x, 56, d.r[k] < 0 ? '?' : d.r[k], 11, col[k]); if (help()) s += K.txt(x, 68.600, r.den[k].many, 3, INK); }
      return s + (cents ? K.txt(reelX(r, r.cols - 1) + 12, 55.500, '¢', 8.500, INK) : K.txt(reelX(r, 0) - (r.cols === 3 ? 10 : 14), 55.500, r.cols === 3 ? '$' : '$0.', 8, INK) + (r.cols === 3 ? D.circ((reelX(r, 0) + reelX(r, 1)) / 2, 58, 1.200, INK) : ''));
    };
    var seat = function (i, n) { var t = (i + 0.5) / n; return [12 + 76 * t, 110 - 25 * Math.sin(Math.PI * t)]; };   // in a ring around it
    var dance = function () { // everything bought so far plays with the piggy bank on the table
      var n = X.index + 1, s = '', i, e; for (i = 0; i < n; i++) { e = H.toy(i)[0]; var q = seat(i, n), x = q[0], y = q[1]; s += D.pic(e, x, y, i === n - 1 ? 19 : 14, i === n - 1 && !fx.calm && party < 2 ? 'class="k-fall"' : 'class="k-bob" style="animation-duration:.7s;animation-delay:-' + i * 0.23 + 's"'); }
      return D.oval(50, 116, 42, 6, 'rgba(255,255,255,.3)') + bankArt(50, 120, 1.150, X.pick(), { more: 'class="k-bob" style="animation-duration:.6s"', paint: s.indexOf('🎨') >= 0 }) + s;
    };
    var draw = function () {
      var s = '', on = paid(), won = X.won(), t = H.toy(X.index), show = help() || two(), more = mood === 'chew' ? 'class="k-shake"' : mood === 'happy' ? 'class="k-bob" style="animation-duration:.5s"' : '', ins = '';
      if (!party) s += D.pic(t[0], 15, two() && !won ? 41 : 36.500, 17, 'class="k-bob"'); if (!two() || won) s += tag(15, 53, party ? 'sold!' : H.fmt(r.price));
      if (!two() || won) {
        tongue().forEach(function (a) { var n = a.n; if (held && held.from === 'mouth' && held.a.i === a.i && Math.abs(held.a.x - a.x) < 0.1) n -= held.k; ins += tower(a.L, a.x - KX, TY - KY, n, TS); });
        if (tried === 'miss' && X.help && on < r.price && !won) { var need = r.price - on; ins += K.txt(0, 6.600, '', 3, '#fff'); s += ''; if (need) ins += '<g class="k-glow">' + D.rect(8, 3.600, 19, 7, '#ffd23f', 2.400) + K.txt(17.500, 8.900, '+ ' + H.fmt(need), 4.200, INK) + '</g>'; }
        s += king(KX, KY, 1, { mood: won ? 'happy' : mood === 'chew' ? 'shut' : mood, look: look, text: show ? H.fmt(on) : on ? '?' : 'feed me', hot: on === r.price && show, inside: ins, more: more });
      } else s += bankArt(15, 73, 1.050, X.pick(), { more: 'class="k-bob"' }) + reels();
      if (party) return s + dance(); s += stacks(); if (!two() && !(held && held.hammer) && !won) s += '<g transform="translate(89 92) scale(.94)">' + hammerArt(0, 0, swing ? -12 : 10, swing ? 'class="k-bob"' : (X.teach >= 2 || X.help) && next() && next().hammer ? 'class="k-shake" style="animation-iteration-count:2"' : '') + '</g>'; return s;
    };
    return {
      begin: function () { settle(); },
      draw: function () {
        if (!X.started()) { V.set(P.glow(50, 74, 46, '#fff6c9', 0.900) + (shakes ? tower('T', 26, 104, Math.min(3, shakes), 1, true) + tower('O', 74, 104, [0, 1, 4, 8][shakes], 1, true) : '') + '<g transform="rotate(' + [0, 160, 200, 180][shakes] + ' 50 72)">' + bankArt(50, 92, 2.300, X.step() > 0 ? X.pick() : X.PICKS[0], { more: X.step() === 1 ? 'class="k-bob"' : '' }) + '</g>'); return; }
        var on = live(); handles.forEach(function (h) { if (h.reel) { if (two() && !X.won()) h.sp.show(); else h.sp.hide(); return; } var a = at(r, d.w, h.i); if (!on || !a || a.n < h.k) { h.sp.hide(); return; } h.sp.show(); h.sp.moveTo(a.x, BASE - (a.n - h.k + 0.5) * TH, { jump: true }); }); if (on) { ham.show(); ham.moveTo(89, 98, { jump: true }); } else ham.hide(); pad.style.pointerEvents = on ? 'auto' : 'none';
        if (two() && !X.won()) X.go([66, 77, 50, 11], 'That is left!'); else X.go(null); V.set(draw());
      },
      point: function () {
        if (held || !(X.teach >= 2 || (X.teach >= 1 && !tried) || (X.help && !tried))) return null; if (two()) { var v = split(r.left, r.cols), k; for (k = 0; k < r.cols; k++) if (d.r[k] !== v[k]) return [reelX(r, k) + 3, d.r[k] < 0 ? (v[k] > 4 ? 58 : 45) : d.r[k] < v[k] ? 45 : 58]; return null; }
        var n = next(); if (!n) return null; if (n.hammer) return [88, 100]; var a = at(r, d.w, n.i); return a ? [a.x + 1, BASE - (a.n - Math.min(a.n, n.k) + 0.5) * TH] : null;
      },
      miss: function () {
        settle(); var on = paid(), l = r.price - on; tried = 'miss';
        if (two()) { tried = 'left'; mood = 'happy'; fx.shake(st, 0.6); X.say(X.solo ? 'Hmm. Count the coins on the table once more.' : 'Count the stacks: ' + H.list(d.w) + '.'); X.later(5200, function () { tried = true; X.say(X.askFor()); }); return; }
        mood = l > 0 ? 'hungry' : 'full'; sound(l > 0 ? 'no' : 'toot'); if (l > 0) { fx.note(st, KX, KY - 4, 'Grrr!', '#ffffff'); var i = r.cols - 1; while (i > 0 && d.w[i] + d.p[i] >= r.need[i]) i -= 1; if (d.w[i] === 0) moth = i; } else { fx.shake(st, 1.2); fx.boom(st, 'coin', KX, KY + 8, { n: 18 }); }
        X.say(X.solo ? (l > 0 ? 'Grrr! My tummy still growls. More!' : 'Uff! Too much. Take some back out!') : l > 0 ? 'I ate ' + H.fmt(on) + '. I am still hungry for ' + H.fmt(l) + '!' : 'Uff! ' + H.fmt(on) + ' is ' + H.fmt(-l) + ' too much. Take it out!'); X.later(5600, function () { mood = 'idle'; X.say(X.askFor()); });
      },
      win: function () {
        settle(); mood = 'happy'; var end = X.index === X.total - 1, t = H.toy(X.index); X.say('KA-CHING! The ' + t[1] + ' is yours!'); sound('ding'); fx.punch(st, KX, KY, 1.080); fx.boom(st, 'star', KX, KY - 10, { n: 30 }); fx.boom(st, 'coin', KX, KY + 6, { n: 22 });
        X.sk.after(900, function () { fx.fly(st, t[0], [16, 36], seat(X.index, X.index + 1), { size: 17, ms: 480, high: 22, then: function () { party = 1; sound('toot'); fx.boom(st, 'confetti', 50, 96, { n: 50 }); fx.boom(st, 'dust', 50, 112, { n: 14 }); X.say(end ? 'Everybody dance!' : FUN[t[0]] || 'Look, the ' + t[1] + ' wants to play!'); X.draw(); X.sk.after(700, function () { party = 2; X.draw(); }); if (end) fx.finale(X, ['#ffd23f', RED, '#58b9e8', '#7cc96b']); } }); });
      }
    };
  };
})();
