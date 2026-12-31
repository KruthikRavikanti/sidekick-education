/* Sidekick game shell: fleamarket. Flea Market: a market of fleas in the fur of a big dog who is fast asleep. It sits on core.js, look.js, pieces.js.
   Fleas are very strong for their size, but their size is tiny. One flea holds one centimeter of a sausage, lifts one gram of cheese, drinks one milliliter.
     kind: 'haul', n: 3, what: 'sausage'            3 meters of sausage, one flea holds 1 cm: blow the whistle until 300 fleas stand there. Every blow brings ten
                                                    times as many, the broom sends nine of ten home. Too few lift only the tip. The trap makes itself: 3 ÷ 100
                                                    is 0.03 of a flea, which is one shoe. what: sausage (m, cm) cheese (kg, g) lemonade (L, mL) leash (km, m). n 2 to 9
     kind: 'haul', n: 4, what: 'sausage', from: 4   40,000 fleas are there already (from: how many times ten came), so some have to go home
     kind: 'socks', left: [1, 2, 4], unit: 'ft', give: 2     a table. The first 2 rows are done, 12 and 24. Pull the sock for the 4 foot tail out to 48 inches.
                                                    The trap makes itself: one more 12 in every row, though the left side jumps (36). Unit: ft (12 in), yd (3 ft),
                                                    lb (16 oz, a string of sausages). left: 3 or 4 rising numbers from 1 to 12 with a jump in the rows to do
     kind: 'socks', left: [1, 2, 3, 6], unit: 'ft', give: 2, mend: true     Grandpa has filled the table already, one more 12 in every row (12, 24, 36, 48).
                                                    The child finds the row that is not right and mends it
   Round keys: kind, n, what, from, left, unit, give, mend; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji for the flea boss), snow (true: a cold day), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2140', FLEA = '#7a3fa0', cold = false, uid = 0;
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var comma = function (v) { return String(v).replace(/\B(?=(\d{3})+$)/g, ','); };
  var count = function (n, e) { return e < 0 ? (n / Math.pow(10, -e)).toFixed(-e) : comma(n * Math.pow(10, e)); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  // what is for sale: [one big unit, many, the small unit, its short name, how many small ones in one big one, what a flea does]
  var GOODS = {
    sausage: { big: ['meter', 'meters', 'm'], small: ['centimeter', 'centimeters', 'cm'], k: 100, of: 'sausage', does: 'holds' },
    cheese: { big: ['kilogram', 'kilograms', 'kg'], small: ['gram', 'grams', 'g'], k: 1000, of: 'cheese', does: 'lifts' },
    lemonade: { big: ['liter', 'liters', 'L'], small: ['milliliter', 'milliliters', 'mL'], k: 1000, of: 'lemonade', does: 'drinks' },
    leash: { big: ['kilometer', 'kilometers', 'km'], small: ['meter', 'meters', 'm'], k: 1000, of: 'dog leash', does: 'holds' }
  };
  var UNITS = { ft: { k: 12, big: ['foot', 'feet'], small: 'inches', it: 'sock' }, yd: { k: 3, big: ['yard', 'yards'], small: 'feet', it: 'sock' }, lb: { k: 16, big: ['pound', 'pounds'], small: 'ounces', it: 'sausage' } };

  // ---- the people. a flea stands on (x, y) and is about 10 tall
  var flea = function (x, y, s, mood, o) {
    o = o || {}; var g = P.grad(['#c48ae6', FLEA, '#5a2a80'], 'ball'), up = o.up, t = g.def, c = '#4a2168';
    t += D.oval(0, 0.2, 4.600, 0.800, 'rgba(40,15,20,.28)') + D.path('M-2 -2.600l-3.600 -1.400 1.200 3.600M2 -2.600l3.600 -1.400 -1.200 3.600', 'none', 'stroke="' + c + '" stroke-width="1"') + D.oval(-3.900, -0.3, 1.700, 0.800, '#ff5d73') + D.oval(3.900, -0.3, 1.700, 0.800, '#ff5d73');
    t += D.path(up ? 'M-2.600 -5l-2.600 -5.600M2.600 -5l2.600 -5.600' : 'M-2.800 -4.600l-2.400 1.300M2.800 -4.600l2.400 1.300', 'none', 'stroke="' + c + '" stroke-width=".9"') + D.path('M-1.200 -9.200q-1.200 -2 -2.600 -1.800M1.200 -9.200q1.200 -2 2.600 -1.800', 'none', 'stroke="' + c + '" stroke-width=".5"');
    t += D.oval(0, -5.200, 3.700, 4.300, g.url) + D.path('M-3.300 -3.700q3.300 1.500 6.600 0M-2.700 -2.300q2.700 1.300 5.400 0', 'none', 'stroke="#ffe27a" stroke-width=".8"');
    t += D.circ(-1.400, -6.600, 1.500, '#ffffff') + D.circ(1.400, -6.600, 1.500, '#ffffff') + D.circ(-1.150, -6.500, mood === 'wow' ? 0.400 : 0.700, '#22112e') + D.circ(1.650, -6.500, mood === 'wow' ? 0.400 : 0.700, '#22112e') + (mood === 'wow' ? D.oval(0, -4.500, 0.600, 0.700, '#3a1030') : D.path('M-1.100 -4.800q1.100 1.100 2.200 0', 'none', 'stroke="#22112e" stroke-width=".5"'));
    if (o.hat) t += D.pic(o.hat, 0, -11, 5); if (o.granny) t += D.circ(0, -9.800, 1.500, '#f2f2f7') + D.path('M-2.900 -7.800q2.900 -3 5.800 0', 'none', 'stroke="#f2f2f7" stroke-width="1.300"') + '<g fill="none" stroke="#ffc93c" stroke-width=".4"><circle cx="-1.400" cy="-6.600" r="1.700"/><circle cx="1.400" cy="-6.600" r="1.700"/></g>';
    return P.at(x, y, s, t, o.more);
  };
  // the big dog. (x, y) is the middle of his chin, he is about 60 wide
  var dog = function (x, y, s, mood, o) {
    o = o || {}; var a = P.grad(['#ffd18a', '#eda94f', '#d58a34'], 'ball'), b = P.grad(['#c9853c', '#a5642a']), t = a.def + b.def, wow = mood === 'wow', yay = mood === 'yay';
    t += D.oval(6, -13, 16, 13, a.url) + D.path('M-1 -25l1.500 -3 2 2.600 2.300 -3 1.600 3.200 2.600 -2.200 .6 3.400z', '#eda94f') + D.oval(-9, -6.800, 12, 7, '#ffe6bf') + D.oval(-19, -9.800, 3.400, 2.700, '#3a2430') + D.oval(-20, -10.700, 1, 0.700, '#ffffff', 'opacity=".7"');
    t += D.path('M-18.500 -4.800q7 4.600 15 1.400', 'none', 'stroke="#8a5a3a" stroke-width=".9"') + (yay ? D.path('M-13 -2.800q3 6.500 6.600 .4z', '#ff7f92') : '') + D.circ(-10, -6.500, 0.500, '#c99a68') + D.circ(-7.600, -7.600, 0.500, '#c99a68') + D.circ(-8, -5.200, 0.500, '#c99a68');
    t += wow || yay ? D.circ(-1, -15.500, 3.500, '#ffffff') + D.circ(-1.800, -15.300, wow ? 1.100 : 1.900, '#2a1838') + D.circ(-2.300, -16, 0.600, '#ffffff') : D.path('M-4.500 -15q3 2.600 6.200 0', 'none', 'stroke="#5a3522" stroke-width="1.100"');
    t += D.path('M-3.500 -20.500q3 -1.800 5.500 -.4', 'none', 'stroke="#b8763a" stroke-width="1.300"') + '<g ' + (wow ? 'class="k-shake"' : '') + '>' + D.path('M10 -25q11 -1 14 9 2 9 -3 14.500 -5 3 -8 -3 -4 -8 -7 -11.500 -2 -6 4 -9z', b.url) + '</g>';
    if (!wow && !yay) t += D.circ(-23.500, -9, 2.600, '#d9f4ff', 'opacity=".75" class="k-glow" stroke="#ffffff" stroke-width=".4"') + '<g class="k-bob">' + K.txt(-24, -17, 'z', 5, '#ffffff') + K.txt(-19.500, -22, 'z', 7, '#ffffff') + '</g>';
    if (o.hat) t += D.pic(o.hat, 6, -29, 10); return P.at(x, y, s, t, o.more);
  };
  var stall = function (x, y, s, c, thing) { var i, t = D.rect(-7, -6, 14, 6, '#b5703c', 0.600) + D.rect(-6.700, -13, 0.900, 13, '#8a5230') + D.rect(5.800, -13, 0.900, 13, '#8a5230') + D.pic(thing, 0, -8, 5); for (i = 0; i < 6; i++) t += D.path('M' + (-8 + i * 2.667) + ' -15h2.667v3.200q-1.333 1.800 -2.667 0z', i % 2 ? '#ffffff' : c); return P.at(x, y, s, t); };

  K.look('fleamarket', { world: 'none|none|0||pluck|2', host: '🐶', fx: 'whoosh', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + (cold ? '#bfe6ff' : '#ffe3a8') + '"/>' + flea(50, 92, 7.200, mood === 'oh' ? 'wow' : 'happy', { up: mood === 'yay' }) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(cold ? ['#79bdf0', '#cdeaff', '#ffffff'] : ['#ff9f6b', '#ffcf86', '#fff0c4']), h = P.grad(['#f0b45c', '#dc9440']), f = P.grad(['#f7c574', '#e5a04a', '#c67d31']), s = g.def + h.def + f.def + D.rect(0, 0, 100, T, g.url), i, x, y, r = p.rnd;
    s += cold ? P.cloud(20, 8, 1.200) + P.cloud(76, 14, 1.500) : P.sun(80, 9, 6) + P.cloud(26, 9, 1.100, '#fff6e0');
    // the back of the dog is the hill, and his fur is the grass
    s += D.path('M0 ' + (t + 26) + 'Q22 ' + (t + 13) + ' 50 ' + (t + 20) + 'T100 ' + (t + 14) + 'V' + T + 'H0z', h.url); for (i = 0; i < 40; i++) { x = i * 2.600 - 1; y = t + 25 - 9 * Math.sin(Math.min(1, x / 60) * 2.200) + r() * 2; s += D.path('M' + x + ' ' + (y + 1.500) + 'q1 -3.500 2.200 -4.500 -.2 2 .4 4.500z', '#f0b45c'); }
    s += stall(41, t + 21, 0.720, '#e4572e', '🧦') + stall(56, t + 22, 0.720, '#3bacb6', '🧀');
    s += D.path('M0 ' + (t + 38) + 'Q30 ' + (t + 32) + ' 60 ' + (t + 37) + 'T100 ' + (t + 34) + 'V' + T + 'H0z', f.url);
    for (i = 0; i < 90; i++) { x = r() * 100; y = t + 41 + r() * (T - t - 42); s += D.path('M' + p2(x) + ' ' + p2(y) + 'q.4 -2.600 1.700 -3.800M' + p2(x + 1.300) + ' ' + p2(y) + 'q.6 -2 1.900 -2.800', 'none', 'stroke="' + (i % 3 ? '#b46f2a' : '#ffe0a6') + '" stroke-width=".5" opacity=".55"'); }
    if (cold) for (i = 0; i < 9; i++) s += D.oval(i * 13 - 2, t + 35 + (i % 3), 9, 2, '#ffffff', 'opacity=".95"') + D.oval(i * 13 + 4, T - 2, 10, 3, '#ffffff', 'opacity=".95"');
    return s + P.bunting(0, t - 1, 100, 13, ['#e4572e', '#ffffff', '#3bacb6', '#ffd23f']);
  } });
  function p2(v) { return Math.round(v * 100) / 100; }

  // ---- the goods: n big units in a row from x 8 to 92, standing on y. cut: how much of it all is held up, lift: how high
  var X0 = 8, WIDE = 84;
  var unit = function (r, i, w, full) {
    var x = X0 + i * w, y = 0, s = '';
    if (r.what === 'sausage') s = D.rect(x + 0.300, y - 8.500, w - 0.600, 8, '#c9503c', 4, 'stroke="#9a3428" stroke-width=".5"') + D.rect(x + 2.600, y - 7.300, w - 5.200, 1.600, '#ff9d84', 0.800) + D.path('M' + (x + w * 0.300) + ' -3.500l2 -2.500M' + (x + w * 0.700) + ' -3.500l2 -2.500', 'none', 'stroke="#8d2e22" stroke-width=".8"');
    if (r.what === 'leash') s = D.rect(x, y - 6.800, w, 4.400, i % 2 ? '#3bacb6' : '#2b8f9b', 0.500) + D.line(x + 1, y - 5.600, x + w - 1, y - 5.600, '#ffffff', 0.400, 'stroke-dasharray="1.500 1.200"') + D.line(x + 1, y - 3.500, x + w - 1, y - 3.500, '#ffffff', 0.400, 'stroke-dasharray="1.500 1.200"') + (i ? '' : D.circ(x + 0.500, y - 4.600, 2.600, 'none', 'stroke="#ffd23f" stroke-width="1.200"'));
    if (r.what === 'cheese') s = D.rect(x + 0.400, y - 9.500, w - 0.800, 9.300, '#ffc93c', 1.200, 'stroke="#d99a1c" stroke-width=".5"') + D.rect(x + 0.400, y - 9.500, w - 0.800, 2.200, '#ffe48a', 1) + D.oval(x + w * 0.250, y - 5, 1.200, 1.300, '#e3a322') + D.oval(x + w * 0.780, y - 4.300, 1.400, 1.100, '#e3a322') + D.oval(x + w * 0.600, y - 1.700, 0.800, 0.700, '#e3a322');
    if (r.what === 'lemonade') { var c = x + w / 2, q = Math.min(7.500, w * 0.420); s = D.rect(c - q, y - 10.500, 2 * q, 10.300, 'rgba(255,255,255,.55)', 1.400, 'stroke="#ffffff" stroke-width=".7"') + D.rect(c - q + 0.500, y - 0.700 - 8.800 * full, 2 * q - 1, 8.800 * full, '#ffe03a', 0.900) + (full > 0.300 ? D.circ(c + q * 0.300, y - 0.700 - 8.800 * full + 1.600, 1.300, '#fff7b0') : '') + D.line(c + 1, y - 2, c + 3, y - 14, '#ff5d73', 0.800); }
    return s;
  };
  var label = function (r, i, w) { var x = X0 + (i + 0.500) * w; return D.rect(x - 4.300, -7, 8.600, 4.600, 'rgba(255,255,255,.93)', 1.400) + K.txt(x, -3.400, '1 ' + GOODS[r.what].big[2], 3.500, INK); };
  var goods = function (r, y, cut, lift, tags) {
    var w = WIDE / r.n, i, all = '', s = '', id = 'fm' + (uid += 1), drink = r.what === 'lemonade'; for (i = 0; i < r.n; i++) all += unit(r, i, w, drink ? Math.max(0, Math.min(1, 1 - (cut * r.n - i))) : 1) + (tags ? label(r, i, w) : '');
    if (drink || !lift) return P.at(0, y, 1, all); var cx = X0 + WIDE * cut;
    if (cut >= 1) return P.at(0, y - lift, 1, all); s = '<defs><clipPath id="' + id + 'a"><rect x="0" y="-20" width="' + p2(cx) + '" height="24"/></clipPath><clipPath id="' + id + 'b"><rect x="' + p2(cx) + '" y="-20" width="100" height="24"/></clipPath></defs>';
    return s + P.at(0, y, 1, '<g clip-path="url(#' + id + 'b)">' + all + '</g>') + P.at(0, y - lift, 1, '<g clip-path="url(#' + id + 'a)">' + all + '</g>');
  };
  // ---- the crowd: one heap for every big unit, so that 300 is SEEN as 3 heaps of 100. TOP and BOT are its first and last line
  var TOP = 68, BOT = 92.500, dots = function (cols, rows, w, h, fat) { var a = '', b = '', i, j, x, y, dx = w / cols, dy = h / rows; for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) { x = (i + 0.500 + (j % 2 ? 0.180 : -0.180)) * dx; y = (j + 0.500) * dy; a += 'M' + p2(x) + ' ' + p2(y) + 'v' + p2(dy * 0.250); b += 'M' + p2(x) + ' ' + p2(y - dy * 0.080) + 'h0'; } var m = Math.min(dx, dy * 0.850) * (fat || 0.800); return D.path(a, 'none', 'stroke="' + FLEA + '" stroke-width="' + p2(m) + '"') + D.path(b, 'none', 'stroke="#ffffff" stroke-width="' + p2(m * 0.420) + '"'); };
  var crowd = function (r, e, o) {
    var w = WIDE / r.n, c = Math.pow(10, e), h = BOT - TOP, i, j, one = '', s = '', id = 'fc' + (uid += 1), cx = 50, y = 88;
    if (e < 0) { // less than one flea: a leg, a shoe, a shoe lace
      s = P.glow(cx, 80, 22, '#ffffff', 0.800) + D.oval(cx, 89.500, 14, 1.800, 'rgba(60,20,20,.25)'); var shoe = D.path('M-9 0q-1.500 -7 1 -9.500h6q1.500 4 7 4.700 6 .800 5.500 4.800z', '#ff5d73', 'stroke="#c23b5a" stroke-width=".6"') + D.rect(-9.500, -0.800, 20.500, 2, '#ffffff', 1) + D.path('M-1.800 -7.500l3 -1.400M-.2 -5.800l3 -1.600', 'none', 'stroke="#ffffff" stroke-width=".9"');
      if (e === -1) s += P.at(cx, y, 1, D.path('M-5 -9l-4 -7 8 -3', 'none', 'stroke="#4a2168" stroke-width="3.400"') + shoe); else if (e === -2) s += P.at(cx, y, 1, shoe + P.glow(-5, -11, 5, '#c8e68a', 0.500)); else s += P.at(cx, y, 1, D.path('M-9 -3q4 -8 8 -1t7 -3q3 -2 4 2', 'none', 'stroke="#ffffff" stroke-width="1.500"') + D.circ(-9, -3, 0.900, '#c23b5a') + D.circ(10, -5, 0.900, '#c23b5a'));
      return s;
    }
    if (c === 1) one = flea(w / 2, h - 3, Math.min(1.850, w / 12), o.mood, { up: o.up });
    if (c === 10) { var cols = w > 19 ? 5 : 2, rows = 10 / cols, z = Math.min(w / cols, h / rows); for (i = 0; i < 10; i++) one += flea(w / 2 + ((i % cols) - (cols - 1) / 2) * (w * 0.920 / cols), h / 2 + (Math.floor(i / cols) - rows / 2 + 1) * Math.min(z * 1.150, h / rows) - 0.500, z / 11.500, o.mood, { up: o.up }); }
    if (c === 100) one = P.at(w * 0.070, 0.800, 1, dots(10, 10, w * 0.860, h - 1.600, 0.850));
    if (c >= 1000) { one = P.at(w * 0.050, 0.500, 1, (c > 1000 ? D.rect(0, 0, w * 0.900, h - 1, '#8a4fb0', 1) : '') + dots(w > 19 ? 40 : 20, w > 19 ? 25 : 50, w * 0.900, h - 1, 0.900)); }
    s = '<defs><g id="' + id + '">' + one + '</g></defs>'; for (i = 0; i < r.n; i++) s += D.rect(X0 + i * w + 0.500, TOP - 1, w - 1, h + 2, c > 1000 ? '#6b3590' : 'rgba(255,246,220,.55)', 2) + '<use href="#' + id + '" x="' + p2(X0 + i * w) + '" y="' + TOP + '"/>' + (o.tags ? D.text(X0 + (i + 0.500) * w, BOT + 4.700, comma(c), r.n > 6 && c > 999 ? 3 : 3.900, INK, 'middle', '#fff6dc') : '');
    return s;
  };
  var whistle = function () { return '<svg viewBox="-15 -7.500 30 15" style="width:100%;height:100%;overflow:visible">' + D.rect(-15, -7, 30, 14, '#8a4a1c', 5) + D.rect(-15, -7.800, 30, 14, '#ffd23f', 5, 'stroke="#ffffff" stroke-width=".8"') + D.circ(-8.500, -0.300, 3.900, '#e4572e') + D.rect(-8.500, -4.200, 9.500, 3.400, '#e4572e', 0.800) + D.circ(-8.500, -0.300, 1.500, '#8d2e22') + K.txt(7, 1.500, '× 10', 5.400, INK) + '</svg>'; };
  var broom = function () { return '<svg viewBox="-15 -7.500 30 15" style="width:100%;height:100%;overflow:visible">' + D.rect(-15, -7, 30, 14, '#7a6a8a', 5) + D.rect(-15, -7.800, 30, 14, '#f3ecff', 5, 'stroke="#ffffff" stroke-width=".8"') + D.pic('🧹', -8.500, -0.800, 9) + K.txt(6, 1.500, '÷ 10', 5.400, INK) + '</svg>'; };
  var LOOT = { sausage: '🌭', cheese: '🧀', lemonade: '🍋', leash: '🐕' };

  var KIND = {
    // ------------------------------------------------------------------ how many tiny ones does it take?
    haul: {
      read: function (o, no) { var g = GOODS[o.what], e = g && g.k === 100 ? 2 : 3, from = o.from || 0; if (!g) no('knows these goods: ' + Object.keys(GOODS).join(', ')); if (!int(o.n, 2, 9)) no('needs `n` from 2 to 9'); if (!int(from, 0, 4) || from === e) no('needs `from` from 0 to 4, and not the answer'); return { n: o.n, what: o.what, from: from, e: e, k: g.k, slip: -e, sort: o.what + (from ? ' many' : '') }; },
      data: function (r) { return { e: r.from }; }, height: 116, action: 'Heave ho!',
      say: function () { return 'The whistle calls 10 times as many fleas. The broom sends them home.'; },
      ask: function (r) { var g = GOODS[r.what]; return r.from ? r.n + ' ' + g.big[1] + ', 1 ' + g.small[0] + ' for each flea. ' + count(r.n, r.from) + ' came! How many stay?' : r.n + ' ' + g.big[1] + ' of ' + g.of + '. One flea ' + g.does + ' 1 ' + g.small[0] + '. How many fleas?'; },
      win: function (r) { var g = GOODS[r.what]; return r.n + ' ' + g.big[1] + ' = ' + comma(r.n * r.k) + ' ' + g.small[1] + '.'; },
      why: function (r) { var g = GOODS[r.what]; return 'A ' + g.small[0] + ' is tiny, so it takes more of them: ' + comma(r.k) + ' for each ' + g.big[0] + '.'; },
      tell: function (r, d) { var g = GOODS[r.what]; if (d.e === r.slip) return null; return d.e < 0 ? 'Less than one flea? Tiny helpers means you need more of them.' : count(r.n, d.e) + ' fleas ' + ({ holds: 'hold', lifts: 'lift', drinks: 'drink' })[g.does] + ' ' + count(r.n, d.e) + ' ' + g.small[1] + '. One ' + g.big[0] + ' is ' + comma(r.k) + '.'; },
      how: function (r) { return [r.from > r.e ? 'Too many! The broom sends most of them home.' : 'Blow the whistle. Ten times as many fleas come.', { at: Math.abs(r.e - r.from), say: 'Stop when they can take it all.' }]; },
      lesson: function (r) { var g = GOODS[r.what], one = 'One ' + g.big[0] + ' is ' + comma(r.k) + ' ' + g.small[1] + '.'; return [one, { at: 1, say: 'So each ' + g.big[0] + ' needs ' + comma(r.k) + ' fleas.' }, { at: Math.abs(r.e - r.from), say: r.n + ' heaps of ' + comma(r.k) + ' make ' + comma(r.n * r.k) + '.' }]; },
      steps: function (r, slip) { var to = slip ? r.slip : r.e, k = to - r.from; return [k > 0 ? { tap: 'whistle', times: k } : { tap: 'broom', times: -k }]; },
      check: function (r, d) { return d.e === r.e; }, trap: function (r, d) { return d.e === r.slip; }, ready: function (r, d) { return d.e !== r.from; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, g = GOODS[r.what], out = false, mood = 'sleep', lift = 0, go = 0, gone = false;
        var back = function () { out = false; lift = 0; mood = 'sleep'; };
        var call = function (by) { return function () { var e = d.e + by; if (e > 4) { sound('no'); X.say('No more room in the fur!'); return; } if (e < -3) { sound('no'); X.say('There is nobody left at all!'); return; } if (out) back(); d.e = e; d.moved = true; if (by > 0) { sound('toot'); fx.boom(st, 'ring', 82, 105, { colors: ['#ffffff'], size: 0.800 }); if (e >= 0) for (var i = 0; i < Math.min(9, r.n * 2); i++) fx.boom(st, 'dust', X0 + (i + 0.500) * WIDE / Math.min(9, r.n * 2), 92, { n: 5, colors: ['#ffe0a6', '#c67d31'] }); } else { sound(e < 0 ? 'no' : 'chop'); fx.boom(st, 'dust', 50, 88, { n: 14, colors: ['#ffe0a6', '#c67d31', '#7a3fa0'] }); if (e >= 0) [0, 1, 2, 3].forEach(function (i) { fx.fly(st, '', [30 + i * 14, 84], [i % 2 ? 108 : -8, 70 - i * 6], { html: '<svg viewBox="-6 -12 12 13" style="width:100%">' + flea(0, 0, 1, 'wow') + '</svg>', size: 7, ms: 520 + i * 70, high: 14 }); }); } }; };
        X.g(st.sprite({ id: 'whistle', html: whistle(), w: 30, h: 15, x: 83, y: 108, z: 12, label: 'Whistle: ten times as many fleas', tap: X.act(call(1)) })); X.g(st.sprite({ id: 'broom', html: broom(), w: 30, h: 15, x: 17, y: 108, z: 12, label: 'Broom: only one of ten stays', tap: X.act(call(-1)) }));
        K.touch(st, { x: 6, y: 68, w: 88, h: 30, z: 11, on: function () { return X.started() && !X.won(); }, right: 'whistle', up: 'whistle', left: 'broom', down: 'broom', tap: function () { return null; } });
        var part = function () { return Math.min(1, Math.pow(10, d.e) / r.k); };
        var paint = function () {
          var s = '', help = X.teach >= 2 || X.help || X.won(), p = part(), left = go * 118, held = p * WIDE, y = 64.500;
          s += dog(76, 52, 0.950, mood); (X.memo.loot || []).forEach(function (e, i) { s += D.pic(e, 36 + (i % 2) * 9, 47 - Math.floor(i / 2) * 8, 9, 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"'); });
          // the looking glass shows what ONE flea can do
          var gl = '<g>' + D.circ(16, 40, 13, '#ffffff', 'stroke="#8a5230" stroke-width="1.600"') + D.circ(16, 40, 11.700, '#fff3cf') + flea(16, 47.500, 1.150, 'happy', { up: r.what !== 'lemonade', hat: X.pick() && r.what === 'lemonade' ? X.pick() : '' });
          gl += r.what === 'lemonade' ? D.path('M20.500 40h4.500l-.8 6h-2.900z', '#ffe03a', 'stroke="#ffffff" stroke-width=".5"') : D.rect(9.500, 31, 13, 4.200, { sausage: '#c9503c', cheese: '#ffc93c', leash: '#3bacb6' }[r.what], r.what === 'sausage' ? 2 : 0.600); s += gl + D.rect(7.500, 48.300, 17, 5.400, '#ffffff', 2, 'stroke="#8a5230" stroke-width=".7"') + K.txt(16, 52.400, '1 ' + g.small[2], 4.300, INK) + '</g>';
          s += D.rect(4, 64.300, 92, 2.300, '#a5642a', 0.800) + D.rect(4, 64.300, 92, 0.700, '#d29a5c', 0.300);
          if (!gone) s += '<g transform="translate(' + p2(left) + ' ' + (go ? p2(-Math.abs(Math.sin(go * 20)) * 1.600) : 0) + ')">' + goods(r, y, r.what === 'lemonade' ? (out || go ? p : 0) : out || go ? p : 0, lift, true) + (d.e >= 0 ? crowd(r, d.e, { tags: help && !go, mood: out ? 'wow' : 'happy', up: lift > 0 }) : crowd(r, d.e, {})) + '</g>';
          if (out && !go && p < 1) { var a = X0 + Math.max(0.300, held); s += D.path('M' + X0 + ' 51v-2.500h' + p2(Math.max(0.400, held)) + 'v2.500', 'none', 'stroke="#ffffff" stroke-width="1.100"') + D.path('M' + X0 + ' 51v-2.500h' + p2(Math.max(0.400, held)) + 'v2.500', 'none', 'stroke="#e4572e" stroke-width=".6"') + (d.e >= 0 ? P.ribbon(Math.max(20, Math.min(70, a + 10)), 45.500, 27, 'only ' + count(r.n, d.e) + ' ' + g.small[2], '#e4572e', 4) : ''); }
          s += D.rect(33.500, 101, 33, 14, '#ffffff', 3.500, 'stroke="#8a5230" stroke-width=".9"') + K.txt(50, 108.500, count(r.n, d.e), count(r.n, d.e).length > 5 ? 6.800 : 8, INK) + K.txt(50, 113, d.e < 0 ? 'of a flea' : 'fleas', 3.700, '#8a5230'); V.set(s);
        };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return null; return d.e < r.e ? [86, 115] : d.e > r.e ? [20, 115] : null; },
          miss: function () {
            out = true; mood = 'wow'; if (d.e < 0) { X.say(d.e === -1 ? 'That is one leg of a flea. It cannot carry a thing!' : d.e === -2 ? 'That is just one shoe. Nobody is in it!' : 'That is one shoe lace. Not even a shoe!'); fx.boom(st, 'smoke', 50, 80, { n: 10 }); sound('toot'); }
            else if (d.e < r.e) { X.say(r.what === 'lemonade' ? 'They drink and drink. Look how much is still there!' : 'Heave! Only this much goes up.'); tween(X, 500, function (k) { lift = 5 * Math.sin(k * 1.570); if (out) paint(); }); fx.shake(st, 0.6); }
            else { X.say('Far too many! They carry off everything else too.'); lift = 5; fx.shake(st, 1.4); [['⛺', 40], ['👑', 60], ['🧦', 75], ['🔔', 22], ['🧀', 88]].forEach(function (q, i) { X.sk.after(i * 130, function () { fx.fly(st, q[0], [q[1], 50], [q[1] + (i % 2 ? 30 : -30), -8], { size: 11, ms: 1100, high: 18, spin: 1 }); }); }); }
            X.later(5600, function () { back(); X.say(X.askFor()); });
          },
          win: function () { mood = 'yay'; out = true; tween(X, 450, function (k) { lift = 5 * k; paint(); }, function () { X.sk.after(500, function () { sound('whoosh'); tween(X, 1500, function (k) { go = k; paint(); }, function () { gone = true; go = 0; out = false; X.memo.loot = (X.memo.loot || []).concat([LOOT[r.what]]); fx.boom(st, 'star', 40, 46, { n: 12 }); sound('ding'); paint(); }); }); }); fx.boom(st, 'confetti', 50, 60, { n: 30 }); X.say(comma(r.n * r.k) + ' fleas take it all. Heave ho!'); } };
      }
    },
    // ------------------------------------------------------------------ a table: pull every sock out as long as its tail
    socks: {
      read: function (o, no) {
        var u = UNITS[o.unit], L = o.left, give = o.give || 1; if (!u) no('needs `unit`: ft, yd or lb'); if (!Array.isArray(L) || L.length < 3 || L.length > 4 || !L.every(function (v, i) { return int(v, 1, 12) && (!i || v > L[i - 1]); })) no('needs `left`: 3 or 4 rising numbers from 1 to 12'); if (!int(give, 1, L.length - 1)) no('needs `give`: how many rows are done');
        var ans = L.map(function (v) { return v * u.k; }), trap = ans.slice(0, give), i; for (i = give; i < L.length; i++) trap.push(trap[i - 1] + u.k); if (trap.join() === ans.join()) no('needs a jump of 2 or more in the left numbers');
        return { left: L.slice(), unit: o.unit, k: u.k, give: give, ans: ans, trap: trap, max: L[L.length - 1] + 1, sort: u.it + (o.mend ? ' mend' : ''), mend: !!o.mend };
      },
      data: function (r) { return { v: r.ans.map(function (a, i) { return i < r.give ? a : r.mend ? r.trap[i] : 0; }) }; }, height: 108, action: function (r) { return r.unit === 'lb' ? 'Dinner!' : 'Try them on!'; },
      say: function (r) { return r.mend ? 'Pull it longer or shorter, where it is not right.' : r.unit === 'lb' ? 'Pull a string of sausage out for every dog that has none.' : 'Pull a sock out for every tail that has none.'; },
      ask: function (r) { return r.mend ? (r.unit === 'lb' ? 'Grandpa cut these. Does every dog get his order? Fix it!' : 'Grandpa knitted these. Do they all fit? Fix what does not!') : r.unit === 'lb' ? 'Read each order. How many ounces of sausage?' : 'Read each tail. How many ' + UNITS[r.unit].small + ' of sock?'; },
      win: function (r) { var i = r.left.length - 1, u = UNITS[r.unit]; return r.left[i] + ' ' + u.big[1] + ' is ' + r.left[i] + ' times ' + r.k + ': ' + r.ans[i] + ' ' + u.small + '.'; },
      why: function (r) { var i = r.give, u = UNITS[r.unit]; while (r.left[i] - r.left[i - 1] < 2) i += 1; return 'The left side jumps from ' + r.left[i - 1] + ' to ' + r.left[i] + '. That is ' + (r.left[i] - r.left[i - 1]) + ' more ' + u.big[1] + ', not 1.'; },
      tell: function (r, d) { if (KIND.socks.trap(r, d)) return null; var i = 0; while (d.v[i] === r.ans[i]) i += 1; return 'Read the left side: ' + r.left[i] + '. So it is ' + r.left[i] + ' times ' + r.k + '.'; },
      how: function (r) { var u = UNITS[r.unit]; return ['Every line on the ' + u.it + ' is one ' + u.big[0] + ': ' + r.k + ' ' + u.small + '.', { at: 1, say: 'Pull until it fits the number on the left.' }]; },
      lesson: function (r) { var u = UNITS[r.unit], i = r.give, a = r.left[i]; return ['1 ' + u.big[0] + ' is ' + r.k + ' ' + u.small + '.', { at: 1, say: 'This one has ' + a + ' ' + u.big[1] + ', so ' + a + ' times ' + r.k + '.' }, { at: a, say: a + ' × ' + r.k + ' = ' + r.ans[i] + ' ' + u.small + '.' }]; },
      steps: function (r, slip) { var out = [], i, n; for (i = r.give; i < r.left.length; i++) { n = (slip ? r.trap : r.ans)[i] / r.k - (r.mend ? r.trap[i] / r.k : 0); if (r.mend && slip) { if (i === r.give) out.push({ tap: 'row' + i, times: r.max + 1 }); } else if (n) out.push({ tap: 'row' + i, times: n > 0 ? n : n + r.max + 1 }); } return out; },
      check: function (r, d) { return d.v.join() === r.ans.join(); }, trap: function (r, d) { return d.v.join() === r.trap.join(); }, ready: function (r, d) { return d.v.every(function (v) { return v > 0; }); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, u = UNITS[r.unit], food = r.unit === 'lb', N = r.left.length, H = N > 3 ? 17 : 22, Y0 = 36, A = 20, UW = 58 / r.max, out = false, wag = false, CO = ['#e4572e', '#3bacb6', '#ff8fb1', '#7bb23d'], FUR = ['#eda94f', '#8a6a5a', '#f1ede6', '#5b5566'], back = function () { out = false; };
        var yc = function (i) { return Y0 + H * (i + 0.500); }, set = function (i, v) { if (out) back(); d.v[i] = v; d.moved = true; sound(v ? 'pop' : 'tick'); }, i;
        for (i = r.give; i < N; i++) (function (i) {
          K.hot(X, 'row' + i, 90, yc(i), 18, H - 2, 'One more ' + u.big[0] + ' of ' + u.it + ' in row ' + (i + 1), function () { set(i, d.v[i] / r.k >= r.max ? 0 : d.v[i] + r.k); }, 12);
          K.touch(st, { x: A - 2, y: yc(i) - H / 2 + 0.500, w: 62, h: H - 1, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.v[i]; }, want: function (x) { return Math.max(0, Math.min(r.max, Math.round((x - A - 1) / UW))) * r.k; }, set: function (v) { X.wave += 1; X.say(X.askFor()); set(i, v); X.draw(); st.changed(); } });
        })(i);
        // a knitted sock, or a string of sausages. lines: show where every foot (yard, pound) ends
        var sock = function (x, y, len, c, h, lines, i) {
          var s = '', n = Math.round(len / UW), k, w = Math.max(len, 0);
          if (food) { if (!w) return D.oval(x + 1.500, y, 1.800, h * 0.380, c); for (k = 0; k < (lines ? n : 1); k++) s += lines ? D.rect(x + k * UW + 0.300, y - h / 2, UW - 0.600, h, '#c9503c', h * 0.450, 'stroke="#9a3428" stroke-width=".4"') + D.rect(x + k * UW + 1.500, y - h * 0.330, UW - 3, h * 0.180, '#ff9d84', 0.600) : D.rect(x, y - h / 2, w, h, '#c9503c', h * 0.450, 'stroke="#9a3428" stroke-width=".4"') + D.rect(x + 2, y - h * 0.330, w - 4, h * 0.180, '#ff9d84', 0.600); return s; }
          s += D.path('M' + x + ' ' + (y - h / 2) + 'H' + p2(x + Math.max(1, w - h / 2)) + 'a' + h / 2 + ' ' + h / 2 + ' 0 0 1 0 ' + h + 'H' + x + 'z', c, 'stroke="' + P.dark(c, 0.250) + '" stroke-width=".5"'); for (k = 1.200; k < w - 2; k += 1.700) s += D.path('M' + p2(x + k) + ' ' + p2(y - h * 0.360) + 'l.7 1 .7 -1M' + p2(x + k) + ' ' + p2(y + h * 0.050) + 'l.7 1 .7 -1M' + p2(x + k) + ' ' + p2(y + h * 0.330) + 'l.7 .7 .7 -.7', 'none', 'stroke="#ffffff" stroke-width=".3" opacity=".6"');
          s += D.rect(x - 1.500, y - h / 2 - 0.700, 3.200, h + 1.400, '#ffffff', 1.200, 'stroke="' + P.dark(c, 0.150) + '" stroke-width=".4"') + D.circ(x + Math.max(2.500, w) + 0.800, y, h * 0.260, '#ffffff', 'stroke="' + P.dark(c, 0.100) + '" stroke-width=".4"'); if (lines) for (k = 1; k < n; k++) s += D.line(x + k * UW, y - h / 2 + 0.400, x + k * UW, y + h / 2 - 0.400, '#ffffff', 1); return s;
        };
        var paint = function () {
          var s = D.rect(2, 26.500, 96, 9 + H * N, 'rgba(255,252,240,.8)', 3, 'stroke="#8a5230" stroke-width=".8"') + D.rect(2, 26.500, 17, 8, '#8a5230', 3) + D.rect(81, 26.500, 17, 8, '#8a5230', 3) + K.txt(10.500, 32, u.big[1], 4.300, '#ffffff') + K.txt(89.500, 32, u.small, 4.300, '#ffffff'), i, y, L, v, h = food ? 5.600 : N > 3 ? 7 : 8.500, help = X.help || X.demo || X.won(), show = out || X.won(), k, bad;
          for (i = 0; i < N; i++) {
            y = yc(i); L = r.left[i] * UW; v = d.v[i] / r.k * UW; bad = show && d.v[i] !== r.ans[i]; if (i) s += D.line(4, y - H / 2, 96, y - H / 2, '#d9c0a0', 0.500, 'stroke-dasharray="1.500 1.500"');
            if (help || (X.teach && i < r.give)) for (k = 1; k <= r.left[i]; k++) s += D.line(A + k * UW, y + h / 2 + 0.800, A + k * UW, y + h / 2 + 2.600, '#8a5230', 0.500) + (N < 4 || k === r.left[i] ? K.txt(A + (k - 0.500) * UW, y + h / 2 + (N > 3 ? 3.200 : 3.600), k, 3, '#8a5230') : '');
            if ((X.help || X.demo) && i >= r.give && !show) s += D.rect(A, y - h / 2, L, h, 'none', h / 2, 'stroke="#c9a27a" stroke-width=".6" stroke-dasharray="1.500 1.200"');
            // the dog: his back end with the tail, or his hungry face
            var body = '';
            if (food) body = D.pic('🐶', 8, y - 1, N > 3 ? 12 : 13.500, bad ? 'class="k-shake"' : show ? 'class="k-bob"' : '');
            else body = (show || i < r.give ? D.rect(A - 6, y - h * 0.200, L + 5.500, h * 0.400, FUR[i], h * 0.200) + (bad && v < L ? D.rect(A + Math.max(v, 1), y - h * 0.220, L - v, h * 0.440, '#8fd8ff', h * 0.200, 'stroke="#ffffff" stroke-width=".5" class="k-shake"') + D.pic('❄️', A + L + 3.500, y - 2, 5.500, 'class="k-spin"') : '') : '');
            var one = (show && !bad && !food && wag ? '<g class="k-bob" style="animation-delay:-' + i * 0.300 + 's">' : '<g>') + body + (i < r.give || v || !food ? sock(A, y, v, food ? '#c9503c' : CO[i], h, help || i < r.give, i) : '') + '</g>'; s += one;
            if (!food) s += D.oval(8, y, 10.500, H * 0.420, FUR[i], 'stroke="' + P.dark(FUR[i], 0.200) + '" stroke-width=".5"') + D.oval(5, y + H * 0.300, 4, 2, P.light(FUR[i], 0.300));
            if (bad && v > L) s += K.txt(A + (L + v) / 2, y + 1.800, '?', 6, '#ffffff');
            if (food && show && !bad) s += D.pic('😋', 17, y - 5.500, 6);
            s += D.rect(food ? 11.500 : 3.500, y - (food ? 1 : 3.900), food ? 7.800 : 11.500, 7.600, '#ffffff', 2, 'stroke="#8a5230" stroke-width=".6"') + K.txt(food ? 15.400 : 9.250, y + (food ? 5 : 2.100), r.left[i], 6.400, INK);
            // granny knits at the end of every sock that is still open
            if (i >= r.give && !show) s += flea(Math.min(78.500, A + Math.max(v, 2) + 4.600), y + h * 0.550, N > 3 ? 0.820 : 0.950, 'happy', { granny: !food, hat: food ? X.pick() : '' }) + (X.teach && !v ? D.arrow(A + 10, y, A + 17, y, '#e4572e', 1, 'class="k-glow"') : '');
            s += D.rect(81.500, y - 5, 16, 10, i < r.give ? '#f1e2c8' : bad ? '#ffd9cf' : show ? '#d9f5cf' : '#ffffff', 2.400, 'stroke="' + (i < r.give ? '#c9a27a' : '#e4572e') + '" stroke-width=".9"') + K.txt(89.500, y + 2.600, i >= r.give && !d.v[i] ? '?' : d.v[i], 7, INK);
          }
          V.set(s);
        };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo && (!X.teach || d.moved)) return null; for (var i = r.give; i < N; i++) if (d.v[i] !== r.ans[i]) return X.demo ? [92, yc(i) + 5] : [A + Math.max(d.v[i] / r.k * UW, 3) + 6, yc(i) + 7]; return null; },
          miss: function () { out = true; var i, lo = 0, hi = 0; for (i = r.give; i < N; i++) { if (d.v[i] < r.ans[i]) lo += 1; if (d.v[i] > r.ans[i]) hi += 1; } X.say(lo ? (food ? 'Still hungry! He looks at your lunch now.' : 'Brrr! A cold tail pokes out.') : food ? 'Too much! He needs a nap and bigger pants.' : 'Too long! He trips over his own sock.'); fx.shake(st, 0.8); if (!food && lo) fx.boom(st, 'bubble', 70, yc(N - 1), { n: 10, colors: ['#ffffff', '#c9f0ff'] }); X.later(5600, function () { back(); X.say(X.askFor()); }); },
          win: function () { wag = true; for (var i = 0; i < N; i++) (function (i) { X.sk.after(150 + i * 180, function () { sound('pop'); fx.boom(st, food ? 'star' : 'spark', A + r.left[i] * UW, yc(i), { n: 12 }); fx.note(st, A + r.left[i] * UW * 0.500, yc(i) - 6, r.left[i] + ' × ' + r.k, '#8a5230'); }); })(i); X.say(food ? 'Burp! That was just right.' : 'Warm tails! Wag, wag, wag.'); } };
      }
    }
  };

  S.shell.add('fleamarket', function (spec) {
    cold = !!spec.snow; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('fleamarket', spec, {
      picks: ['🎩', '👑', '🎀', '🌸', '🧢', '🍄'], pickKey: 'hats', pickLabel: 'The flea boss wears this', lines: ['Pick a hat for the flea boss!', 'Tickle the dog 3 times!'], intro: 'Pick a hat for the flea boss. Then tickle the dog!',
      host: '🐶', hostLabel: 'The flea boss', emoji: '🐶', done: 'Sold out! What a market.', last: 'Last one. You can do it!', pickY: 97, askSize: 4.050, cheerAt: [50, 40],
      read: function (o, nm) { var no = function (t) { fail('fleamarket', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: haul or socks'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { var a = of(G).action; return typeof a === 'function' ? a(G.r) : a; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 100, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, toy = function (m) { return '<svg viewBox="-30 -34 58 38" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + dog(0, 0, 1.050, m, {}) + (X.step() > 0 ? flea(12, -26, 0.9, 'happy', { hat: X.pick() }) : '') + '</svg>'; };
        X.play({ html: toy('sleep'), w: 84, h: 55, x: 50, y: 66, label: 'The big dog', hand: [60, 66], onTap: function (k, s) { s.set({ html: toy(k % 2 ? 'wow' : 'sleep'), w: 84, h: 55 }); sound(k < 3 ? 'toot' : 'ding'); for (var i = 0; i < k * 2; i++) fx.fly(X.stage, '', [50 + i * 3, 56], [i % 2 ? 108 : -8, 40 + i * 9], { html: '<svg viewBox="-6 -12 12 13" style="width:100%">' + flea(0, 0, 1, 'wow') + '</svg>', size: 9, ms: 800 + i * 60, high: 20 }); fx.punch(X.stage, 50, 66, 1.030); } });
        var V0 = K.view(X, 0, 24, 100, 100, 3, true), draw = H.draw; H.draw = function () { V0.set(X.step() === 0 ? dog(56, 86, 1.500, 'sleep') : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy('sleep'), w: 84, h: 55 }); };
        H.win = function () { win(); if (X.solo) fx.finale(X, ['#ffd23f', '#e4572e', '#3bacb6', '#7a3fa0']); };
        return H;
      }
    });
  });
})();
