/* Sidekick game shell: lightsoutlane. Lights Out Lane, a sleepy street at night. It sits on core.js, look.js, pieces.js.
   Little monsters live in the rooms. The Moon, in a nightcap, looks for the house she can sleep on. Two jobs:
     light: [3, 4]            build the house room by room, then pull lamp chains so that 3/4 of it is lit: 4 rooms, 3 lit.
                              trap: 3 lit and 4 dark, a house of 7 rooms (made by itself)
     copies: [5, 8]           the same, but the order is 5 tickets of 1/8 each: 8 rooms, 5 lit.              trap: 5 lit and 8 dark
     fix: [3, 4]              a sleepy builder has already built the slip: 3 lit and 4 dark. The child looks, and takes rooms off until 3/4 is lit.
     house: [4, 3]            4 rooms, 3 are awake. Pack the snail's tray: a cookie for every awake room on top, a milk for EVERY room below.
                              The tray is the fraction.                                                      trap: 3 cookies, 7 milks (awake rooms counted twice)
     house: [5, 3], next: [4, 2]              a second house stands beside it. Only the red one is the whole.
     house: [4, 1], next: [3, 3], both: true  both houses together are the whole: 4/7
   Limits: light and copies up to 10 rooms with top + bottom at most 16. house: up to 10 rooms (6 with a neighbor), at most 16 milks for the slip.
   Round keys: one of the four above; next, both; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), tops (six emoji for the roof), night ('blue' or 'plum'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, night = 'blue';
  var NIGHTS = { blue: ['#16204f', '#2f3f8c', '#7a6fc0', '#1d2a5e', '#2c3a78'], plum: ['#2a1746', '#5c2f78', '#c56a94', '#35205c', '#4a2c74'] };
  var FUR = ['#ff8fa8', '#6fd3b0', '#ffb24d', '#8fb7ff', '#c79bff', '#f7dd58', '#ff9f7a', '#7fd8ee'];
  var WALLS = { red: ['#e0645c', '#b8423f'], blue: ['#4f8fd6', '#3369ab'], teal: ['#3fa796', '#2a7d70'], amber: ['#d98a45', '#ac6428'], pink: ['#d873a4', '#ab4c7c'] };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };

  // the Moon in her nightcap, 100 wide, for the cover, the card and the sky. mood: idle, yay, oh, sleep, cool
  var moon = function (m) {
    var g = P.grad(['#fffbe0', '#ffe9a6', '#efc46a'], 'ball'), c = P.grad(['#8aa4ff', '#5a6fe0']), e = '', eye = function (x) { return m === 'sleep' || m === 'yay' ? '<path d="M' + (x - 7) + ' ' + (m === 'yay' ? 60 : 57) + 'q7 ' + (m === 'yay' ? -9 : 7) + ' 14 0" fill="none" stroke="#4a3459" stroke-width="3.600" stroke-linecap="round"/>' : D.oval(x, 58, m === 'oh' ? 8.500 : 6, m === 'oh' ? 9.500 : 7, m === 'oh' ? '#ffffff' : '#4a3459', m === 'oh' ? 'stroke="#4a3459" stroke-width="2"' : '') + D.circ(x + (m === 'oh' ? 0 : 2), m === 'oh' ? 58 : 55.500, m === 'oh' ? 3.400 : 2, m === 'oh' ? '#4a3459' : '#ffffff'); };
    e = m === 'cool' ? D.rect(24, 50, 23, 14, '#2a1c3f', 5) + D.rect(53, 50, 23, 14, '#2a1c3f', 5) + D.line(46, 54, 54, 54, '#2a1c3f', 3) + D.line(29, 54, 35, 53, '#8fa2ff', 2.4) + D.line(58, 54, 64, 53, '#8fa2ff', 2.4) : eye(35) + eye(65);
    return g.def + c.def + D.circ(50, 57, 41, 'rgba(255,240,190,.22)') + D.circ(50, 57, 36, g.url) + D.circ(24, 72, 4, '#e2b65c', 'opacity=".5"') + D.circ(74, 78, 5, '#e2b65c', 'opacity=".5"') + D.circ(62, 87, 2.6, '#e2b65c', 'opacity=".5"') + e + D.oval(24, 67, 5.5, 3.6, '#ff9f8a', 'opacity=".6"') + D.oval(76, 67, 5.5, 3.6, '#ff9f8a', 'opacity=".6"')
      + (m === 'oh' ? D.oval(50, 76, 6, 7, '#8a3d4d') : m === 'sleep' ? D.oval(50, 74, 4, 3.4, '#8a3d4d') : '<path d="M40 71q10 ' + (m === 'yay' ? 14 : 8) + ' 20 0" fill="' + (m === 'yay' ? '#8a3d4d' : 'none') + '" stroke="#8a3d4d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')
      + '<path d="M17 40Q24 6 58 8q32 2 38 34 1 6 -4 7 -5 -14 -20 -18 8 5 11 12 -32 -14 -66 -3z" fill="' + c.url + '"/><g fill="#ffffff" opacity=".75"><circle cx="40" cy="22" r="2.600"/><circle cx="56" cy="16" r="2.200"/><circle cx="58" cy="29" r="2.600"/><circle cx="74" cy="22" r="2.200"/></g><path d="M14 44q34 -15 70 1" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>' + D.circ(92, 51, 6.500, '#ffffff');
  };

  K.look('lightsoutlane', { world: 'night|none|0||bell|-4', host: '🌙', fx: 'bell', face: function (m) { return moon(m); }, art: function (p) {
    var c = NIGHTS[night], T = p.T, y = p.top + 99, g = P.grad([c[0], c[1], c[2]]), r = P.grad(['#5d5a80', '#3a3a5e']), s = g.def + r.def + D.rect(0, 0, 100, T, g.url), i, x, w, h;
    for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 46), 0.15 + p.rnd() * 0.45, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.6).toFixed(2) + '"');
    s += P.cloud(16, p.top + 11, 0.8, c[2], 'opacity=".35"') + P.cloud(70, p.top - 14, 1, c[2], 'opacity=".3"');
    // the sleeping town far away: two rows of roofs with a few lit windows
    [[34, c[4], 0.7], [18, c[3], 1]].forEach(function (q, k) { for (x = -4, i = 0; x < 104; i++) { w = 9 + ((i * 7 + k * 3) % 5) * 1.600; h = q[0] * 0.55 + ((i * 11 + k * 5) % 7) * 2.200; s += D.poly([[x, y], [x, y - h], [x - 1, y - h], [x + w / 2, y - h - 6 - (i % 3)], [x + w + 1, y - h], [x + w, y - h], [x + w, y]], q[1]) + (i % 2 ? D.rect(x + w * 0.66, y - h - 6, 1.8, 5, q[1]) : ''); if ((i * 5 + k) % 4 === 1) s += D.rect(x + w / 2 - 1, y - h + 2.5, 2, 2.6, '#ffd877', 0.4, 'opacity=".75"'); x += w + 0.4; } });
    // the lane: a curb and cobbles
    s += D.rect(0, y, 100, T - y, r.url) + D.rect(0, y, 100, 2.4, '#8b88b4') + D.rect(0, y + 2.4, 100, 0.7, 'rgba(10,10,40,.35)');
    for (h = 0; h < 5; h++) for (i = -1; i < 14; i++) s += D.rect(i * 8 + (h % 2) * 4 + 0.4, y + 4.6 + h * 5, 7.2, 4.2, (i * 3 + h * 5) % 4 ? '#4c4a72' : '#565480', 1.6);
    return s;
  } });

  /* ---------------------------------------------------------------- the house */
  // one room, x and y are its top left corner. o: lit, who (number of the monster), mood, wall (two colors), chain
  var room = function (x, y, w, h, o) {
    var wall = o.wall || WALLS.red, lit = o.lit, who = o.who || 0, f = FUR[who % 8], k = Math.min(w / 14, h / 13), ix = x + 1.1 * k, iy = y + 1.1 * k, iw = w - 2.2 * k, ih = h - 1.900 * k, s = D.rect(x, y, w, h, wall[0]) + D.rect(x, y + h - 0.8 * k, w, 0.8 * k, wall[1]), cx = ix + iw * 0.38;
    s += D.rect(ix, iy, iw, ih, lit ? '#ffdf86' : '#202a5c', 0.900) + (lit ? D.oval(ix + iw * 0.74, iy + ih * 0.42, iw * 0.25, ih * 0.4, '#fff6cf', 'opacity=".75"') : '');
    s += P.monster(cx, iy + ih - 0.6 * k, 0.46 * k, lit ? f : P.mix(f, '#202a5c', 0.55), o.mood || (lit ? 'happy' : 'sleep'), who % 4);
    // the bed: a blanket over the feet
    s += D.path('M' + ix + ' ' + (iy + ih) + 'v' + -2.9 * k + 'q' + iw * 0.38 + ' ' + -1.7 * k + ' ' + iw * 0.76 + ' 0v' + 2.9 * k + 'z', lit ? P.light(FUR[(who + 3) % 8], 0.15) : P.mix(FUR[(who + 3) % 8], '#202a5c', 0.6)) + (lit ? '' : K.txt(ix + iw * 0.64, iy + 4.4 * k, 'z', 3 * k, '#aeb9f5'));
    // the lamp and its chain
    var lx = ix + iw * 0.84; s += D.poly([[lx - 1.9 * k, iy + 2.3 * k], [lx - 0.9 * k, iy], [lx + 0.9 * k, iy], [lx + 1.9 * k, iy + 2.3 * k]], lit ? '#ff8a5c' : '#59639c') + (lit ? D.oval(lx, iy + 2.5 * k, 1.3 * k, 0.8 * k, '#fffbe6') : '') + D.line(lx, iy + 2.8 * k, lx, iy + (lit ? 7.6 : 6.4) * k, lit ? '#b9772a' : '#8d99d6', 0.4 * k) + D.circ(lx, iy + (lit ? 7.9 : 6.700) * k, 0.95 * k, lit ? '#e0503f' : '#ffd23f');
    return s;
  };
  var colsFor = function (n) { return n <= 4 ? 2 : n <= 6 ? 3 : 4; };
  // where room i stands, from the bottom left. H: { x (center), y (ground), w, h, cols }
  var spot = function (H, i) { return [H.x - H.cols * H.w / 2 + (i % H.cols) * H.w, H.y - (Math.floor(i / H.cols) + 1) * H.h]; };
  // the little roofs, one over the top room of each column (rooms next to each other on one floor share one)
  var tops = function (H, n) { var out = [], c = 0, full = Math.floor(n / H.cols), rest = n % H.cols; if (rest) out.push([0, rest, full + 1]); if (full) out.push([rest, H.cols, full]); return out.map(function (q) { c = H.x - H.cols * H.w / 2; return { a: c + q[0] * H.w, b: c + q[1] * H.w, y: H.y - q[2] * H.h }; }); };
  var roofs = function (H, n, color, more) { return tops(H, n).map(function (t) { var m = (t.a + t.b) / 2, g = P.grad([P.light(color, 0.25), color, P.dark(color, 0.2)]), k = H.w / 14, up = Math.min(8, 4.5 + (t.b - t.a) * 0.08) * k; return '<g ' + (more || '') + '>' + g.def + D.rect(t.b - 4.2 * k, t.y - up - 1 * k, 2.4 * k, up, P.dark(color, 0.3)) + D.poly([[t.a - 1.6 * k, t.y + 0.4], [t.a + 2.4 * k, t.y - up], [t.b - 2.4 * k, t.y - up], [t.b + 1.6 * k, t.y + 0.4]], g.url, 'stroke="' + P.dark(color, 0.25) + '" stroke-width=".4"') + D.line(m - (t.b - t.a) * 0.24, t.y - up * 0.5, m + (t.b - t.a) * 0.24, t.y - up * 0.5, 'rgba(255,255,255,.35)', 0.5 * k) + '</g>'; }).join(''); };
  var peak = function (H, n) { var l = tops(H, n), t = l[0]; return t ? [(t.a + t.b) / 2, t.y - 7 * H.w / 14] : [H.x, H.y - 8]; };
  var pad = function (x, y, w, h, c) { return D.rect(x, y, w, h, c || '#fffaf0', 2, 'stroke="#d9b36c" stroke-width=".6"'); };
  // a bottle of milk with a blue cap, 4 wide and 8 tall at scale 1, centered on x, y
  var bottle = function (x, y, s, more) { return P.at(x, y, s, D.path('M-1.900 4q-.2 -4.200 .200 -5 .8 -1 .8 -2.600h1.800q0 1.600 .8 2.600 .400 .8 .200 5z', '#ffffff', 'stroke="#9fb4e6" stroke-width=".35"') + D.path('M-1.300 -.2q-.3 1.500 -.2 3.200', 'none', 'stroke="#d5e2ff" stroke-width=".6"') + D.rect(-1.200, -4.300, 2.400, 1.200, '#4f8fd6', 0.400), more); };
  // something to drag that can also just be tapped. put() runs either way
  var source = function (X, id, html, w, h, x, y, zone, label, put) {
    var st = X.stage, dn = null, slid = false, sp = X.g(st.sprite({ id: id, html: html, w: w, h: h, x: x, y: y, z: 14, drag: true, kind: id, label: label, tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; put(); X.draw(); } }));
    sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
    st.zone(Object.assign({ look: 'ghost', layout: 'free', showLabel: false, z: 4, accepts: id, onDrop: function (s) { s.home(); if (!X.won() && X.started()) put(); X.draw(); } }, zone)); return sp;
  };
  var soon = function (X, ms, fn) { X.later(ms || 4600, function () { if (fn) fn(); X.say(X.askFor()); }); };

  var JOBS = {
    /* -------------------------------------------------------------- build it, light it */
    light: {
      read: function (o, no) { var q = o.light || o.copies || o.fix; if (!Array.isArray(q) || !int(q[1], 2, 10) || !int(q[0], 1, q[1]) || q[0] + q[1] > 16) no('needs `light`, `copies` or `fix`: [lit rooms, all rooms], up to 10 rooms, both together at most 16'); if (o.fix && q[0] === q[1]) no('needs a dark room in `fix`'); return { kind: o.copies ? 'copies' : o.fix ? 'fix' : 'light', a: q[0], b: q[1], cols: colsFor(q[1]) }; },
      data: function (r) { return r.kind === 'fix' ? { n: r.a + r.b, lit: Array.apply(null, Array(r.a)).map(function (z, i) { return i; }) } : { n: 0, lit: [] }; },
      say: function (r) { return r.kind === 'fix' ? 'Look at this house first. Too many rooms? The arrow takes one off.' : 'Drag rooms onto the lot. Then pull the lamp chains!'; },
      ask: function (r) { return r.kind === 'fix' ? 'Moon ordered {' + r.a + '/' + r.b + '} lit. The builder was half asleep. Fix it!' : r.kind === 'copies' ? 'Each ticket lights {1/' + r.b + '} of the house. Use all ' + r.a + '!' : r.a === r.b ? 'Build a house with {' + r.a + '/' + r.b + '} of it lit up.' : 'Moon looks for a house that is {' + r.a + '/' + r.b + '} lit.'; },
      action: 'Good night!',
      win: function (r) { return r.a === r.b ? 'Every room is lit. {' + r.a + '/' + r.b + '} is the whole house!' : (r.kind === 'copies' ? r.a + ' of the ' : r.a + ' of every ') + r.b + ' rooms are lit. That is {' + r.a + '/' + r.b + '}!'; },
      // a house of 8 rooms with 6 lit is 3/4 lit too. The tickets name their size, so there the number of rooms is fixed
      same: function (r, d) { return r.kind !== 'copies' && d.n > r.b && d.n % r.b === 0 && d.lit.length * r.b === r.a * d.n; },
      why: function (r) { return r.a + ' lit and ' + r.b + ' dark make ' + (r.a + r.b) + ' rooms. The ' + r.b + ' means ALL the rooms.'; },
      how: function (r) { return r.kind === 'fix' ? ['Count all the rooms. There are ' + (r.a + r.b) + ', and Moon ordered ' + r.b + '.', { at: r.a, say: 'Now ' + r.a + ' of the ' + r.b + ' rooms are lit.' }] : ['The bottom number is all the rooms. Drag ' + r.b + '.', { at: r.b, say: 'The top number is the lit ones. Pull ' + r.a + (r.a === 1 ? ' chain.' : ' chains.') }]; },
      lesson: function (r) { return r.kind === 'fix' ? ['The ' + r.b + ' at the bottom counts ALL the rooms, lit and dark.', { at: 1, say: 'Here are ' + (r.a + r.b) + '. So ' + r.a + ' of them must go.' }, { at: r.a, say: r.b + ' rooms, and ' + r.a + ' of them are lit: {' + r.a + '/' + r.b + '}.' }] : ['The bottom number, ' + r.b + ', counts every room.', { at: r.b, say: 'One room is {1/' + r.b + '} of the house now.' }, { at: r.b + r.a, say: r.a + ' of the ' + r.b + ' rooms are lit: {' + r.a + '/' + r.b + '}.' }]; },
      steps: function (r, slip) { if (r.kind === 'fix') return slip ? [{ tap: 'room' }, { tap: 'off' }] : [{ tap: 'off', times: r.a }]; var out = [{ tap: 'room', times: slip ? r.a + r.b : r.b }], i; for (i = 0; i < r.a; i++) out.push({ tap: 'r' + i }); return out; },
      check: function (r, d) { return (d.n === r.b && d.lit.length === r.a) || JOBS.light.same(r, d); }, trap: function (r, d) { return d.n === r.a + r.b && d.lit.length === r.a; }, ready: function (r, d) { return d.n > 0 && d.lit.length > 0; },
      tell: function (r, d) { var a = d.lit.length; return d.n === r.b ? 'There are ' + r.b + ' rooms. Now light ' + r.a + ' of them.' : a === r.a && d.n === r.a + r.b ? null : 'That is {' + a + '/' + d.n + '}. The bottom number counts ALL the rooms.'; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, H = { x: 47, y: 99, w: r.cols > 3 ? 14.4 : 17.4, h: 14.2, cols: r.cols }, cap = r.cols * 4, wall = WALLS[['red', 'teal', 'amber', 'pink', 'blue'][X.index % 5]], roof = false, fresh = -1, hots = [], home = [84, 38], cool = false, i;
        X.memo.lane = X.memo.lane || [];
        var put = function () { if (d.n >= cap) { sound('no'); X.say('The lot is full!'); return; } fresh = d.n; d.n += 1; d.moved = true; roof = false; rest(); sound('chop'); var q = spot(H, d.n - 1); fx.boom(st, 'dust', q[0] + H.w / 2, q[1] + H.h, { n: 10 }); if (X.teach >= 1 || X.help) fx.note(st, q[0] + H.w / 2, q[1] + 4, d.n, '#ffe9a6'); };
        source(X, 'room', '<svg viewBox="0 0 16 17" style="width:100%;height:100%;overflow:visible">' + D.path('M8 -4v3M3 3.400L8 -1l5 4.400', 'none', 'stroke="#ffd877" stroke-width=".8"') + D.rect(1, 3, 14, 13, wall[0], 0.6, 'stroke="#fffaf0" stroke-width=".7"') + D.rect(2.2, 4.200, 11.600, 10.600, '#202a5c', 0.9) + K.txt(8, 12.400, '+', 8, '#ffd877') + '</svg>', 18, 19, 87.5, 86, { id: 'lot', x: 17, y: 34, w: 60, h: 66, label: 'The lot' }, 'One more room', put);
        X.key('off', '↩', 87.5, 14, false, 'Take the last room off', function () { if (!d.n) { sound('no'); return; } d.n -= 1; d.lit = d.lit.filter(function (k) { return k < d.n; }); d.moved = d.n > 0; roof = false; fresh = -1; rest(); sound('tick'); }, 5, 112, 11);
        for (i = 0; i < cap; i++) (function (i) { var q = spot(H, i); hots.push(K.hot(X, 'r' + i, q[0] + H.w / 2, q[1] + H.h / 2, H.w - 0.6, H.h - 0.6, 'The lamp chain in room ' + (i + 1), function () { if (i >= d.n) return; var k = d.lit.indexOf(i); fresh = -1; roof = false; rest(); if (k < 0) { d.lit.push(i); sound('ding'); fx.boom(st, 'spark', q[0] + H.w * 0.8, q[1] + 5, { n: 10 }); } else { d.lit.splice(k, 1); sound('tick'); } d.moved = true; })); })(i);
        // the Moon herself
        var face = function (m) { return '<svg viewBox="0 0 100 100" style="width:100%;height:100%;overflow:visible">' + moon(m) + '</svg>'; }, M = X.g(st.sprite({ html: face('idle'), w: 19, h: 19, x: home[0], y: home[1], z: 7, label: 'The Moon' })), asleep = false; M.el.style.pointerEvents = 'none';
        var rest = function () { if (cool) { cool = false; M.set({ html: face('idle'), w: 19, h: 19 }); M.moveTo(home[0], home[1]); } };
        return {
          draw: function () {
            var s = '', i, n = d.n, done = X.won(), show = X.teach >= 1 || X.help || done || roof; hots.forEach(function (h, k) { if (X.started() && k < n) h.show(); else h.hide(); });
            // the order: a sign on a post, or the tickets on it
            s += D.rect(8, 60, 2, 40, '#8a6a4a') + D.oval(9, 100, 5, 1, 'rgba(10,10,40,.4)');
            if (r.kind === 'copies') for (i = 0; i < r.a; i++) s += '<g transform="rotate(' + (i % 2 ? 4 : -4) + ' 9 ' + (56 + i * 6) + ')">' + D.rect(2, 52.600 + i * (r.a > 5 ? 5 : 7.200), 14, r.a > 5 ? 5.4 : 6.8, d.lit.length > i ? '#ffd23f' : '#fff4d6', 1.2, 'stroke="#b9772a" stroke-width=".5"') + K.txt(9, 57.500 + i * (r.a > 5 ? 5 : 7.200), '1/' + r.b, 4.4, '#4a3459') + '</g>';
            else s += pad(1.6, 46, 15, 19) + D.frac(9.1, 54.4, r.a, r.b, 7, '#4a3459');
            // the ground plan, then the rooms
            s += D.rect(H.x - r.cols * H.w / 2 - 1.5, 98.600, r.cols * H.w + 3, 1.8, '#6c6a96', 0.8);
            if (n < cap && !roof && !done) { var g = spot(H, n); s += D.rect(g[0] + 0.7, g[1] + 0.7, H.w - 1.4, H.h - 1.4, 'rgba(255,255,255,.07)', 1, 'stroke="rgba(255,240,200,.75)" stroke-width=".5" stroke-dasharray="1.6 1.3"'); }
            if (d.lit.length) s += P.glow(H.x, 80, 34, '#ffd877', Math.min(0.55, 0.12 + d.lit.length * 0.08));
            for (i = 0; i < n; i++) { var q = spot(H, i), on = d.lit.indexOf(i) >= 0, a = room(q[0], q[1], H.w, H.h, { lit: on, who: i + X.index * 2, wall: wall, mood: done ? 'sleep' : roof && cool && on ? 'wow' : null }); s += i === fresh && !fx.calm ? '<g class="k-fall">' + a + '</g>' : a; }
            if (n && (roof || done)) { var pk = peak(H, n); s += roofs(H, n, ['#5a6fe0', '#8d4fc0', '#3a8f8a', '#c2475e', '#6a4fc9'][X.index % 5], fx.calm ? '' : 'class="k-fall"') + (done ? '' : D.pic(X.pick(), pk[0], pk[1] - 2, 6)); }
            // what stands here now, as a fraction, on the door plate
            if (n && show) s += pad(79.5, 55, 16, 17, '#ffe9a6') + D.frac(87.5, 62.600, d.lit.length, n, 6, '#4a3459');
            // the lane so far
            X.memo.lane.forEach(function (o, j) { var h = { x: 9 + j * 14.6, y: 122, w: 3.5, h: 3.3, cols: o.cols }, k; for (k = 0; k < o.n; k++) { var t = spot(h, k); s += D.rect(t[0], t[1], 3.5, 3.3, o.wall[0]) + D.rect(t[0] + 0.5, t[1] + 0.5, 2.5, 2.2, o.lit.indexOf(k) >= 0 ? '#ffdf86' : '#202a5c', 0.3); } s += roofs(h, o.n, '#5a6fe0', ''); });
            V.set(s);
          },
          point: function () { if (!(X.teach >= 1 || X.help) || JOBS.light.same(r, d)) return null; if (d.n < r.b) return [90, 92]; if (d.n > r.b) return [90, 117]; if (d.lit.length < r.a) { for (var i = 0; i < d.n; i++) if (d.lit.indexOf(i) < 0) { var q = spot(H, i); return [q[0] + H.w - 1, q[1] + 12]; } } if (d.lit.length > r.a) { var z = spot(H, d.lit[d.lit.length - 1]); return [z[0] + H.w - 1, z[1] + 12]; } return null; },
          miss: function () {
            var a = d.lit.length, n = d.n, dark = a * r.b < r.a * n, pk = peak(H, n); roof = true; cool = true; fresh = -1; M.set({ html: face(dark ? 'oh' : 'cool'), w: 19, h: 19 }); M.moveTo(pk[0] + (dark ? 4 : 0), Math.max(33, pk[1] - (dark ? 6 : 9)));
            if (a === r.a * n / r.b && n !== r.b) X.say('So close! But the sign says ' + r.b + ' rooms.'); else if (dark) { X.later(520, function () { sound('chop'); fx.shake(st, 0.8); fx.boom(st, 'star', pk[0], pk[1] - 2, { n: 12 }); M.shake(); }); X.say('Bonk! Too dark. Moon hit the chimney.'); } else X.say('Too bright! Moon needs sunglasses.');
            soon(X, 5200, rest);
          },
          win: function () {
            var pk = peak(H, d.n); X.memo.lane.push({ n: d.n, lit: d.lit.slice(), cols: r.cols, wall: wall }); ['room', 'off'].forEach(function (id) { st.sprites[id].hide(); }); M.set({ html: face('yay'), w: 19, h: 19 }); M.moveTo(pk[0], Math.max(32, pk[1] - 6)); fx.boom(st, 'spark', H.x, 80, { n: 36, size: 1.2 });
            X.say(JOBS.light.same(r, d) ? '{' + d.lit.length + '/' + d.n + '} is the same as {' + r.a + '/' + r.b + '}. Clever!' : ['Perfect. Moon curls up on the roof.', 'Zzz. Moon even snores in fractions.', 'Good night, rooms. Good night, Moon.', 'Moon says: five stars. Obviously.', 'The whole lane is asleep!'][X.index % 5]);
            X.sk.after(1100, function () { M.set({ html: face('sleep'), w: 19, h: 19 }); asleep = true; sound('tick'); if (X.index === X.total - 1) fx.finale(X, ['#ffe9a6', '#8aa4ff', '#ff8fa8']); });
            X.sk.after(1500, function () { fx.note(st, pk[0] + 10, Math.max(30, pk[1] - 12), 'z z z', '#dfe6ff'); });
          }
        };
      }
    },
    /* -------------------------------------------------------------- the milk round */
    milk: {
      read: function (o, no) {
        var h = o.house, t = o.next, top, all; [h, t].forEach(function (q, i) { if (i && !q) return; if (!Array.isArray(q) || !int(q[0], 2, t ? 6 : 10) || !int(q[1], 1, q[0])) no('needs `house` (and `next`): [rooms, awake rooms], up to 10 rooms, or 6 with a neighbor'); });
        if (o.both && !t) no('needs `next` when it has `both`'); top = h[1] + (o.both ? t[1] : 0); all = h[0] + (o.both ? t[0] : 0); if (top + all > 16) no('has more than 16 milks for the slip');
        return { kind: o.both ? 'both' : t ? 'next' : 'milk', h: [h].concat(t ? [t] : []), a: top, b: all, both: !!o.both };
      },
      data: function () { return { c: 0, m: 0 }; },
      say: function () { return 'A cookie for each awake room goes on top. A milk for every room goes below.'; },
      ask: function (r) { return r.kind === 'next' ? 'Pack for the RED house only. How much of it is awake?' : r.both ? 'Both houses are one order today. How much is awake?' : 'How much of this house is awake? Pack the snail\'s tray!'; },
      action: 'Deliver!',
      win: function (r) { return r.a + ' awake out of ' + r.b + ' rooms. ' + (r.both ? 'That is' : 'The house is') + ' {' + r.a + '/' + r.b + '}' + (r.both ? '.' : ' awake.'); },
      why: function (r) { return (r.a === 1 ? 'The awake room' : 'The ' + r.a + ' awake rooms') + ' got milk twice. One milk for each room: ' + r.b + '.'; },
      how: function (r) { return ['The awake rooms: ' + r.a + '. Put ' + (r.a === 1 ? 'that cookie' : 'those cookies') + ' on top.', { at: r.a, say: 'Now every room once, awake or not. ' + r.b + ' milks below.' }]; },
      lesson: function (r) { return ['Top: only the awake rooms. That is ' + r.a + '.', { at: r.a, say: 'Below: ALL the rooms. The awake ones are rooms too!' }, { at: r.a + r.b, say: r.b + ' rooms, one milk each: {' + r.a + '/' + r.b + '}.' }]; },
      steps: function (r, slip) { return [{ tap: 'cookie', times: r.a }, { tap: 'milk', times: slip ? r.a + r.b : r.b }]; },
      check: function (r, d) { return d.c === r.a && d.m === r.b; }, trap: function (r, d) { return d.c === r.a && d.m === r.a + r.b; }, ready: function (r, d) { return d.c > 0 && d.m > 0; },
      tell: function (r, d) { return d.c !== r.a ? 'Count the awake rooms again. The cookies are for them.' : d.m === r.a + r.b ? null : d.m === r.b - r.a ? 'The awake rooms are thirsty too. Count ALL the rooms.' : d.m < r.b ? 'Some rooms got no milk. Count every room once.' : 'Too many milks. Count every room once.'; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, two = r.h.length > 1, gave = false, fresh = '', rooms = [], HS = r.h.map(function (q, i) { var cols = two ? (q[0] <= 4 ? 2 : 3) : q[0] <= 4 ? 2 : q[0] <= 6 ? 3 : 5, w = two ? 13.6 : q[0] <= 6 ? 15.6 : 13, h = 13.2, H = { x: two ? (i ? 74.5 : 25.5) : q[0] <= 6 ? 42 : 40, y: 65.5, w: w, h: h, cols: cols }, wake = K.mix(Array.apply(null, Array(q[0])).map(function (z, k) { return k; }), 'lane' + q.join() + i).slice(0, q[1]), k; for (k = 0; k < q[0]; k++) rooms.push({ h: i, H: H, i: k, at: spot(H, k), lit: wake.indexOf(k) >= 0, ours: !i || r.both }); return H; }), wall = [WALLS.red, WALLS.blue];
        var ours = rooms.filter(function (q) { return q.ours; }), awake = ours.filter(function (q) { return q.lit; }), sx = function (i, n) { return 11 + (n <= 9 ? i * 7.200 : i * 64 / n); };
        var add = function (f, y) { return function () { if (d[f] >= 16) { sound('no'); return; } d[f] += 1; d.moved = true; gave = false; fresh = f; sound(f === 'c' ? 'pop' : 'ding'); if (X.teach >= 1 || X.help) fx.note(st, sx(d[f] - 1, d[f]) + 3, y, d[f], '#ffe9a6'); }; };
        var jar = '<svg viewBox="0 0 24 17" style="width:100%;height:100%;overflow:visible">' + D.oval(12, 16.400, 10, 1.200, 'rgba(10,10,40,.35)') + D.rect(3, 3.400, 18, 13, 'rgba(255,255,255,.3)', 4, 'stroke="#ffffff" stroke-width=".7"') + [[7.500, 12.600], [12.500, 13], [17, 12.200], [9.500, 8.600], [14.800, 8.400]].map(function (q) { return D.pic('🍪', q[0], q[1], 6.600); }).join('') + D.rect(4.500, 1, 15, 3.400, '#e0645c', 1.400) + D.circ(12, 0.600, 1.300, '#ffd23f') + '</svg>';
        var crate = '<svg viewBox="0 0 24 17" style="width:100%;height:100%;overflow:visible">' + D.oval(12, 16.400, 11, 1.200, 'rgba(10,10,40,.35)') + [5.500, 10, 14.500, 18.800].map(function (x) { return bottle(x, 6.400, 1.250); }).join('') + D.rect(1.500, 8.400, 21, 7.800, '#4f8fd6', 1.400) + D.rect(1.500, 10.400, 21, 1, '#28518a') + D.rect(1.500, 13.200, 21, 1, '#28518a') + D.rect(8.500, 9.600, 7, 3, '#28518a', 1.200) + '</svg>';
        source(X, 'cookie', jar, 25, 17.6, 16, 111, { id: 'zc', x: 5, y: 73, w: 76, h: 13, label: 'Top shelf' }, 'One cookie for the top shelf', add('c', 77)); source(X, 'milk', crate, 25, 17.6, 63, 111, { id: 'zm', x: 5, y: 86.500, w: 76, h: 13.500, label: 'Bottom shelf' }, 'One milk for the bottom shelf', add('m', 91));
        [['lessc', 'c', 36.5], ['lessm', 'm', 83.5]].forEach(function (q) { X.key(q[0], '−', q[2], 13, false, q[1] === 'c' ? 'Take one cookie back' : 'Take one milk back', function () { if (!d[q[1]]) { sound('no'); return; } d[q[1]] -= 1; d.moved = d.c + d.m > 0; gave = false; fresh = ''; sound('tick'); }, 6, 111, 12); });
        return {
          draw: function () {
            var s = '', i, done = X.won(), out = gave || done, more = Math.max(0, d.m - ours.length), num = function (y, v) { return K.txt(88.700, y, v || '?', 8.6, '#4a3459'); };
            HS.forEach(function (H, k) { s += D.rect(H.x - H.cols * H.w / 2 - 1.4, 65.2, H.cols * H.w + 2.8, 1.6, '#6c6a96', 0.8); if (k && !r.both) s += '<g opacity=".95">'; });
            rooms.forEach(function (q) { var a = q.at, w = q.H.w, o = ours.indexOf(q), wk = awake.indexOf(q), fed = o >= 0 && o < d.m; s += room(a[0], a[1], w, q.H.h, { lit: q.lit, who: q.i + q.h * 3 + X.index, wall: wall[q.h], mood: out && q.ours ? (!fed ? 'sad' : done ? 'happy' : null) : null }); if (out && q.ours) s += (fed ? '<g class="' + (fx.calm ? '' : 'k-pop') + '" style="animation-delay:' + (o * 0.07).toFixed(2) + 's">' + bottle(a[0] + w * 0.68, a[1] + 8.600, 0.95) + '</g>' : K.txt(a[0] + w * 0.68, a[1] + 10.8, '?', 7, '#ffffff')) + (wk >= 0 && wk < d.c ? '<g class="' + (fx.calm ? '' : 'k-pop') + '" style="animation-delay:' + (wk * 0.07).toFixed(2) + 's">' + D.pic('🍪', a[0] + 3.8, a[1] + 4, 5) + '</g>' : ''); });
            HS.forEach(function (H, k) { s += roofs(H, r.h[k][0], k ? '#28518a' : '#8f2f3a', '') + (k && !r.both ? '</g>' : ''); }); if (!two) { var pk = peak(HS[0], r.h[0][0]); s += D.pic(X.pick(), pk[0], pk[1] - 1.600, 5.4); }
            if (r.both) s += D.path('M4 67.800q0 2.400 3 2.400h86q3 0 3 -2.400', 'none', 'stroke="#ffd877" stroke-width=".9"');
            // the snail, who is never in a hurry. Milks nobody ordered draw a crowd
            if (!(out && more)) s += D.pic('🐌', two ? 50 : 86, two ? 67 : 64.5, two ? 9 : 13, done && !fx.calm ? 'class="k-bob"' : '');
            else { var x0 = two ? 50 : 84; [-1, 1].forEach(function (k) { s += '<g transform="translate(' + (x0 + k * 7.5) + ' 60.500) scale(' + k + ' 1)">' + D.pic('🐈', 0, 0, 13, fx.calm ? '' : 'class="k-rise" style="animation-delay:' + (1.050 + k * 0.15).toFixed(2) + 's"') + '</g>'; }); for (i = 0; i < Math.min(more, 8); i++) s += '<g ' + (fx.calm ? '' : 'class="k-pop" style="animation-delay:' + (0.4 + i * 0.09).toFixed(2) + 's"') + '>' + bottle(x0 + (i - (Math.min(more, 8) - 1) / 2) * 3.700, 68.500, 1) + '</g>'; }
            // the tray: two shelves and the line between them. It IS the fraction
            var t = P.grad(['#c98a4c', '#94592a']); s += t.def + D.rect(3.5, 73.6, 93, 26.4, '#5d3518', 3) + D.rect(3.5, 72.800, 93, 26, t.url, 3) + D.rect(6, 74.800, 74, 9.800, 'rgba(60,28,8,.32)', 1.6) + D.rect(6, 87.200, 74, 9.800, 'rgba(60,28,8,.32)', 1.6) + D.rect(82.5, 74.600, 12.4, 22.600, '#fffaf0', 2) + D.line(84.4, 86, 93, 86, '#4a3459', 1) + num(83.2, d.c) + num(95, d.m) + D.rect(6, 85.200, 74, 1.400, '#ffd877', 0.7);
            for (i = 0; i < d.c; i++) s += D.pic('🍪', sx(i, d.c), 79.700, 7.2, i === d.c - 1 && fresh === 'c' && !fx.calm ? 'class="k-pop"' : ''); for (i = 0; i < d.m; i++) s += '<g ' + (i === d.m - 1 && fresh === 'm' && !fx.calm ? 'class="k-pop"' : '') + '>' + bottle(sx(i, d.m), 92.300, 1.05) + '</g>';
            if (!d.c && !out) s += K.txt(43, 81.300, 'awake rooms', 4.4, 'rgba(255,240,214,.8)'); if (!d.m && !out) s += K.txt(43, 93.700, r.both ? 'every room in both houses' : r.kind === 'next' ? 'every room in the red house' : 'every room', 4.4, 'rgba(255,240,214,.8)');
            V.set(s);
          },
          point: function () { if (!(X.teach >= 1 || X.help)) return null; return d.c < r.a ? [20, 117] : d.c > r.a ? [39, 117] : d.m < r.b ? [67, 117] : d.m > r.b ? [86, 117] : null; },
          miss: function () { gave = true; fresh = ''; var more = d.m - ours.length; X.say(more > 0 ? more + (more === 1 ? ' milk' : ' milks') + ' too many! The cats heard about it.' : more < 0 ? 'Oh no. ' + -more + (more === -1 ? ' room has' : ' rooms have') + ' no milk!' : 'Milk is right! Look at the cookies again.'); if (more > 0) X.later(900, function () { sound('toot'); }); soon(X, 5600); },
          win: function () { gave = true; fresh = ''; ['cookie', 'milk', 'lessc', 'lessm'].forEach(function (id) { st.sprites[id].hide(); }); fx.boom(st, 'spark', 44, 50, { n: 30 }); X.say(['Slurp! One milk for each room.', 'The snail is home before breakfast!', 'Nobody forgot. Nobody got two.', 'Crunch, crunch, slurp.', 'Best snail on the lane!'][X.index % 5]); if (X.index === X.total - 1) X.sk.after(700, function () { fx.finale(X, ['#ffe9a6', '#8aa4ff', '#ff8fa8']); }); }
        };
      }
    }
  };

  S.shell.add('lightsoutlane', function (spec) {
    night = NIGHTS[spec.night] ? spec.night : 'blue'; var J = function (G) { return JOBS[G.r.job]; }, via = function (k) { return function (G) { var v = J(G)[k]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('lightsoutlane', spec, {
      picks: ['⭐', '🐈', '🦉', '🍄', '🎈', '👑'], pickKey: 'tops', pickLabel: 'This goes on the roof', lines: ['Pick something for the roof!', 'Tap the window 3 times!'], intro: 'Pick something for the roof. Then wake the window!', host: '🌙', hostLabel: 'The Moon', emoji: '🌙', done: 'Good night, lane!', last: 'Last house. You can do it!', askSize: 4.3, cheerAt: [50, 32],
      read: function (o, name) { var no = function (m) { fail('lightsoutlane', name + ' ' + m); }, job = o.house ? 'milk' : 'light', r = JOBS[job].read(o, no); r.job = job; return r; },
      data: function (G) { return J(G).data(G.r); }, say: via('say'), ask: via('ask'), action: via('action'), win: via('win'), why: via('why'), how: via('how'), lesson: via('lesson'),
      tell: function (G, d) { return J(G).tell(G.r, d); }, steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready(r, d); },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), n = 0, big = function () { var lit = n >= 3; return '<svg viewBox="-3 -3 20 19" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + (n ? D.oval(7, 7, 6 + n * 2.5, 6 + n * 2.5, '#ffd877', 'opacity="' + n * 0.12 + '"') : '') + D.rect(-1, -1, 16, 15, '#fffaf0', 1.4) + room(0, 0, 14, 13, { lit: lit, who: 1, mood: ['sleep', 'sad', 'wow', 'happy'][n] }) + D.line(7, 0, 7, 12, '#fffaf0', 0.35, 'opacity=".5"') + '</svg>'; };
        X.play({ html: big(), w: 56, h: 53, x: 50, y: 64, label: 'A sleepy window', hand: [64, 68], onTap: function (k, sp) { n = k; sp.set({ html: big(), w: 56, h: 53 }); if (k === 3) fx.boom(st, 'spark', 50, 60, { n: 30 }); } });
        var H = JOBS[X.r.job].scene(X, V), draw = H.draw; H.draw = function () {
          if (X.started()) { draw(); return; } if (X.step()) { V.set(''); return; }
          var h = { x: 50, y: 99, w: 17.4, h: 14.2, cols: 2 }, s = P.glow(50, 82, 34, '#ffd877', 0.35), i, q; for (i = 0; i < 4; i++) { q = spot(h, i); s += room(q[0], q[1], h.w, h.h, { lit: i === 2, who: i }); }   // a house for the thing that is picked now
          q = peak(h, 4); V.set(s + roofs(h, 4, '#5a6fe0', '') + D.pic(X.pick(), q[0], q[1] - 4, 11));
        }; H.begin = function () { X.draw(); }; return H;
      }
    });
  });
})();
