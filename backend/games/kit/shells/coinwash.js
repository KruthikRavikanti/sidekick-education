/* Sidekick game shell: coinwash. Coin Wash. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Raccoon runs a steamy little car wash at the edge of the woods, and the customers are muddy coins.
   Coins are drawn to true scale (dime 17.9 mm, penny 19, nickel 21.2, quarter 24.3), so a dime really is the smallest.
     kind: 'find', want: 'd', pile: ['n','d','p','d','n','p'], flip: [1, 3], trap: 'n'     scrub the mud off, put every dime on the towel
     kind: 'scale', coin: 'n', trap: 1               put pennies on the scale until they are worth the coin on the other side
     kind: 'tub', use: ['d','n','p'], start: 0, trap: 4     fill a 5 by 5 tub: a quarter needs 25 cents of bubbles
     kind: 'line', coins: ['n','d'], down: false     hang the coins on the water jets from least to most. Water rises as high as the coin is worth
     kind: 'pay', price: 30, slots: 2, purse: ['p','n','d','q','b'], trap: ['q','d']       pay for the wash with exactly this many coins
   Coin letters: p penny, n nickel, d dime, q quarter, b dollar bill.
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky ('morning' | 'noon' | 'sunset' | 'dusk' | 'snow'), toys (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, SKY = 'morning';
  var fail = function (t) { K.fail('coinwash', t); };
  var SKIES = { morning: ['#ffd9a0', '#ffeccb', '#dff2e4', '#8fbf8a', '#fff0b8'], noon: ['#8fd3ea', '#cdeef2', '#fff6dd', '#86c08c', '#fff6c9'], sunset: ['#f08a6c', '#ffc08a', '#ffe9c0', '#8a9f6a', '#ffe08a'], dusk: ['#4d5596', '#b67aa0', '#ffc493', '#54708a', '#ffe9b0'], snow: ['#a9cbe6', '#dcecf4', '#fff3df', '#c8dbe2', '#fffbe6'] };

  K.look('coinwash', { world: 'sky|none|0||bubble|2', host: '🦝', fx: 'splash', art: function (p) {
    var c = SKIES[SKY] || SKIES.morning, g = P.grad(c.slice(0, 3)), w = P.grad(['#fff7e6', '#f3e3c6']), f = P.grad(['#b9ddd8', '#7fb7b8', '#5b969f']), post = P.grad(['#8b5a34', '#c08552', '#8b5a34'], 'flat'), T = p.T, y = p.top, s = g.def + w.def + f.def + post.def, i, snow = SKY === 'snow';
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>' + P.glow(20, 14, 34, c[4], 0.9) + D.circ(20, 14, 5, '#fff8dc', 'opacity=".9"') + P.cloud(72, 11, 1.1, '#ffffff', 'opacity=".8"') + P.cloud(48, 24, 0.7, '#ffffff', 'opacity=".55"');
    s += D.path('M0 ' + (y + 12) + 'Q20 ' + (y - 6) + ' 46 ' + (y + 8) + 'T100 ' + (y + 2) + 'V' + (y + 50) + 'H0Z', c[3], 'opacity=".55"') + D.path('M0 ' + (y + 20) + 'Q30 ' + (y + 6) + ' 60 ' + (y + 18) + 'T100 ' + (y + 12) + 'V' + (y + 60) + 'H0Z', c[3]);
    [3, 11, 90, 98].forEach(function (x, k) { s += P.pine(x, y + 25 + k % 2 * 2, 1.15 + (k % 3) * 0.12, snow ? '#7fa9ac' : SKY === 'dusk' ? '#2f5468' : '#4c9270'); if (snow) s += D.path('M' + (x - 2.6) + ' ' + (y + 12.4) + 'q2.6 -7 5.2 0q-2.6 1.6 -5.2 0z', '#ffffff', 'opacity=".9"'); });
    // the wash house: a warm tiled back wall under a striped awning, two wooden posts, two big roller brushes
    s += D.rect(6, y + 26, 88, 60, w.url); for (i = 0; i < 7; i++) s += D.line(7, y + 34 + i * 8, 93, y + 34 + i * 8, '#e7d3b0', 0.3); for (i = 0; i < 9; i++) s += D.line(14 + i * 9, y + 27, 14 + i * 9, y + 84, '#e7d3b0', 0.3);
    s += P.glow(50, y + 52, 46, '#fff3cf', 0.75) + D.rect(3, y + 24, 5, 66, post.url, 1) + D.rect(92, y + 24, 5, 66, post.url, 1);
    for (i = 0; i < 12; i++) s += D.path('M' + (i * 100 / 12) + ' ' + (y + 21.5) + 'h' + (100 / 12 + 0.1) + 'v4.4a' + (100 / 24) + ' 2.4 0 0 1 -' + (100 / 12 + 0.1) + ' 0z', i % 2 ? '#fff8ec' : '#e2725b') + (snow ? '' : ''); s += D.rect(0, y + 20.6, 100, 1.6, '#b9553f', 0.6);
    if (snow) s += D.path('M0 ' + (y + 21.4) + 'q0 -3 8 -3t16 -.6 18 .4 20 -.4 18 .4 20 -.2v3.4z', '#ffffff');
    // wet floor with warm light lying on it
    s += D.rect(0, y + 84, 100, T - y - 84, f.url) + D.rect(0, y + 84, 100, 1.2, '#e9fbf6', 0, 'opacity=".7"');
    for (i = 0; i < 16; i++) { var px = p.rnd() * 100, py = y + 87 + p.rnd() * (T - y - 90); s += D.oval(px, py, 3 + p.rnd() * 7, 0.5 + p.rnd() * 0.5, i % 3 ? '#ffffff' : '#ffe7b0', 'opacity="' + (0.16 + p.rnd() * 0.2) + '"'); }
    for (i = 0; i < 15; i++) s += D.circ(p.rnd() * 100, T - 1 - p.rnd() * 3, 1.4 + p.rnd() * 2.6, '#ffffff', 'opacity=".78"');
    return s;
  } });

  // ------------------------------------------------------------------ coins, mud, and small props
  var VAL = { p: 1, n: 5, d: 10, q: 25, b: 100 }, NAME = { p: 'penny', n: 'nickel', d: 'dime', q: 'quarter', b: 'dollar bill' }, MANY = { p: 'pennies', n: 'nickels', d: 'dimes', q: 'quarters', b: 'dollar bills' };
  var RAD = { p: 5.72, n: 6.36, d: 5.37, q: 7.28 }, TINT = { p: '#c9753d', n: '#aeb4bf', d: '#d3dae4', q: '#c3cbd6' }, SIZE = { d: 0, p: 1, n: 2, q: 3 };
  // what tells a coin: its picture first, then its color. Size alone is a trap (a dime is smaller than a penny). SEE is what the glass shows, front (1) and back (2)
  var LOOKS = { p: 'A penny is brown, and Lincoln has a beard.', n: 'The back of a nickel has a house with a round roof.', d: 'The back of a dime has a torch.', q: 'The back of a quarter has an eagle.' };
  var SEE = { p1: 'A man with a beard! That is Abraham Lincoln.', p2: 'A long white house with lots of posts!', n1: 'Long hair, tied in the back. That is Thomas Jefferson!', n2: 'A house with a round roof!', d1: 'Short hair, combed back. That is Franklin Roosevelt!', d2: 'A torch with leaves on both sides!', q1: 'Curls and a ribbon. That is George Washington!', q2: 'A big eagle with its wings open!' };
  var word = function (t, n) { return n === 1 ? NAME[t] : MANY[t]; }, cents = function (v) { return v >= 100 ? '$' + Math.floor(v / 100) + (v % 100 ? ' and ' + v % 100 + '¢' : '') : v + '¢'; };
  var wrap = function (g, more) { return more ? '<g ' + more + '>' + g + '</g>' : g; };   // an animated class needs its own group, outside the one that places it
  var clone = function (l) { return l.slice().sort().join(''); };
  // the real coins (pictures at the end of this file). Each picture is in the page once, and every coin on the stage points to it
  var PIC = {}, inPage = false, seal = function (id) {
    if (!PIC[id] || typeof document === 'undefined' || !document.body) return null;
    if (!inPage) { inPage = true; var box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; box.innerHTML = '<svg width="0" height="0">' + Object.keys(PIC).map(function (k) { return '<symbol id="cw-' + k + '" viewBox="0 0 100 100"><image href="' + PIC[k] + '" width="100" height="100"/></symbol>'; }).join('') + '</svg>'; document.body.appendChild(box); }
    return 'cw-' + id;
  };
  var coin = function (t, x, y, k, back, more) {
    k = k || 1;
    if (t === 'b') { var bg = P.grad(['#d9efcf', '#a9d3a0']); return wrap(P.at(x, y, k, bg.def + D.rect(-9.6, -4.4, 19.2, 9.6, '#5f8f5f', 1) + D.rect(-9.6, -5, 19.2, 9.6, bg.url, 1, 'stroke="#5f8f5f" stroke-width=".5"') + D.rect(-8.4, -3.9, 16.8, 7.4, 'none', 0.6, 'stroke="#7fb27a" stroke-width=".4"') + D.circ(0, -0.2, 3.1, '#eef8e6', 'stroke="#5f8f5f" stroke-width=".4"') + K.txt(0, 1.3, '$1', 3.7, '#2f6a3a') + K.txt(-6.4, 0.9, '1', 3, '#2f6a3a') + K.txt(6.4, 0.9, '1', 3, '#2f6a3a')), more); }
    var r = RAD[t], c = TINT[t], real = seal(t + (back ? 2 : 1)); if (real) return wrap(P.at(x, y, k, D.circ(0, 0.7, r, P.dark(c, 0.45)) + '<use href="#' + real + '" x="' + -r + '" y="' + -r + '" width="' + r * 2 + '" height="' + r * 2 + '"/>'), more);
    var a = P.grad([P.light(c, 0.6), P.light(c, 0.12), P.dark(c, 0.14)]), e = P.dark(c, 0.34), hi = P.light(c, 0.55), i, s = a.def + D.circ(0, 0.7, r, P.dark(c, 0.45)) + D.circ(0, 0, r, a.url);
    if (t === 'd' || t === 'q') for (i = 0; i < 40; i++) { var q = i / 40 * Math.PI * 2; s += D.line(Math.cos(q) * r * 0.93, Math.sin(q) * r * 0.93, Math.cos(q) * r * 0.99, Math.sin(q) * r * 0.99, e, 0.24, 'opacity=".75"'); }
    s += D.circ(0, 0, r * 0.88, 'none', 'stroke="' + e + '" stroke-width=".35" opacity=".8"') + D.circ(0, 0.18, r * 0.88, 'none', 'stroke="' + hi + '" stroke-width=".25" opacity=".9"');
    var m = '';
    if (!back) m = '<path d="M-2.5 4.4q.5 -1.7 -.3 -2.6 -1.5 -1.2 -1.2 -3.3 .5 -2.7 3.3 -2.7 2.5 0 2.9 2.2l.9 1.5 -.8 .4 .1 1.1q0 1.1 -1.3 1l-.7 -.1q-.1 1.3 .9 2.5 -1.9 .9 -3.8 0z"/>';
    else if (t === 'p') m = '<path d="M-2.8 -3h5.6v3.4q0 2.6 -2.8 3.9 -2.8 -1.3 -2.8 -3.9z"/><path d="M-3.6 -3.9h7.2" stroke-width=".9" stroke="' + e + '"/>';
    else if (t === 'n') m = '<path d="M-4 3h8v-.9h-8zM-3.6 1.8v-2.7h1.1v2.7zM-1.7 1.8v-2.7h1v2.7zM.7 1.8v-2.7h1v2.7zM2.5 1.8v-2.7h1.1v2.7zM-4 -1.2h8l-1.7 -1.1h-.8q-.3 -1.7 -1.5 -1.7t-1.5 1.7h-.8z"/>';
    else if (t === 'd') m = '<path d="M-.6 3.6h1.2l.5 -5h-2.2z"/><path d="M0 -1.6q-1.6 -1 0 -2.9 1.6 1.9 0 2.9z"/><path d="M-1.8 3.4q-1.9 -2.4 -1 -5 .9 2.4 1 5zM1.8 3.4q1.9 -2.4 1 -5 -.9 2.4 -1 5z"/>';
    else m = '<path d="M0 -3.6q.9 0 1 1l.1 .8q2.6 -2.2 5.2 -1.5 -.6 3.4 -3.6 4.6l-1.3 .3 1.2 2.6h-5.2l1.2 -2.6 -1.3 -.3q-3 -1.2 -3.6 -4.6 2.6 -.7 5.2 1.5l.1 -.8q.1 -1 1 -1z"/>';
    s += '<g transform="scale(' + (r / 6.1).toFixed(3) + ')"><g fill="' + hi + '" transform="translate(.2 .3)">' + m + '</g><g fill="' + e + '" opacity=".82">' + m + '</g></g>';
    return wrap(P.at(x, y, k, s + D.path('M' + (-r * 0.62) + ' ' + (-r * 0.42) + 'q' + (r * 0.22) + ' -' + (r * 0.36) + ' ' + (r * 0.62) + ' -' + (r * 0.4), 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".85"')), more);
  };
  // mud with two worried eyes (happy ones once the wash is done). 3 is all covered, 1 is the last two spots
  var mud = function (r, lv, mood) {
    if (!lv) return ''; var a = P.grad(['#8a5c38', '#6b4226', '#53301a']), s = a.def, k = r * 1.1;
    if (lv >= 3) s += '<path d="M0 ' + -k + 'q' + k * 0.5 + ' -' + k * 0.12 + ' ' + k * 0.74 + ' ' + k * 0.3 + 'q' + k * 0.5 + ' ' + k * 0.3 + ' ' + k * 0.26 + ' ' + k * 0.86 + 'q' + k * 0.06 + ' ' + k * 0.6 + ' -' + k * 0.52 + ' ' + k * 0.7 + 'q-' + k * 0.2 + ' ' + k * 0.4 + ' -' + k * 0.6 + ' ' + k * 0.12 + 'q-' + k * 0.62 + ' ' + k * 0.14 + ' -' + k * 0.74 + ' -' + k * 0.42 + 'q-' + k * 0.42 + ' -' + k * 0.4 + ' -' + k * 0.14 + ' -' + k * 0.86 + 'q' + k * 0.08 + ' -' + k * 0.6 + ' ' + k + ' -' + k * 0.7 + 'z" fill="' + a.url + '"/>' + D.oval(-k * 0.35, -k * 0.55, k * 0.26, k * 0.1, '#b98a60', 'opacity=".55" transform="rotate(-24)"') + P.face(0, -0.4, r / 7.4, mood || 'sad');
    else { s += D.oval(-r * 0.5, r * 0.42, r * 0.5, r * 0.38, a.url) + D.oval(r * 0.56, -r * 0.5, r * 0.36, r * 0.3, a.url); if (lv === 2) s += D.oval(-r * 0.42, -r * 0.5, r * 0.46, r * 0.42, a.url) + D.oval(r * 0.4, r * 0.4, r * 0.52, r * 0.44, a.url) + D.circ(0, 0, r * 0.3, '#ffffff', 'opacity=".7"') + D.circ(r * 0.34, r * 0.02, r * 0.18, '#ffffff', 'opacity=".7"'); }
    return s;
  };
  var svg = function (s, half) { half = half || 8.5; return '<svg viewBox="' + [-half, -half, half * 2, half * 2].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + s + '</svg>'; };
  var duck = function (x, y, s, more) { return wrap(P.at(x, y, s, '<path d="M-6 -4.4q-1.4 5 4 5h3q5 0 4.6 -4.6 -2 .6 -3.4 -.4 1.6 -1.6 1 -3.8 -.8 -2.4 -3.4 -2.2 -2.8 .2 -3 3 0 1.6 .8 2.6 -1.6 1.2 -3.6 .4z" fill="#ffd23f" stroke="#e0a21b" stroke-width=".4"/><path d="M3.4 -7.6l2.8 .5 -2.6 1.3z" fill="#ff8c42"/><circle cx="1.6" cy="-8" r=".6" fill="#2b2233"/><path d="M-2.6 -2.6q1.8 1.8 3.8 .2" fill="none" stroke="#e0a21b" stroke-width=".6"/>'), more); };
  // the bath toy the child picked, standing on (x, y). The duck is a real rubber duck
  var toy = function (X, x, y, s, more) { return X.memo.kind ? D.pic(X.pick(), x, y - 5.4 * s, 11.5 * s, more) : duck(x, y, s, more); }, flyToy = function (X, from, to, o) { o.html = svg(toy(X, 0, 5, 1), 9); o.size = o.size || 13; fx.fly(X.stage, '', from, to, o); };
  // the washing line over the wash: one clean coin for every round that is done
  var rope = function (X) { var h = X.memo.hang || [], s = D.path('M8 28.6Q50 34.4 92 28.6', 'none', 'stroke="#a97b4f" stroke-width=".7"'), i; for (i = 0; i < h.length; i++) { var x = 18 + i * 16, y = 28.6 + 2.9 * (1 - Math.pow((x - 50) / 42, 2)); s += '<g class="k-bob" style="animation-delay:-' + i * 0.5 + 's">' + D.rect(x - 0.6, y - 1.4, 1.2, 3, '#f0c48a', 0.3) + coin(h[i], x, y + 1.6 + (h[i] === 'b' ? 3.4 : RAD[h[i]] * 0.62), 0.62) + '</g>'; } return s; };
  var tag = function (x, y, t, w) { return D.rect(x - (w || 10) / 2, y - 2.7, w || 10, 5.4, '#fffdf5', 2.4, 'stroke="#e2725b" stroke-width=".5"') + K.txt(x, y + 1.35, t, 3.8, '#8c3b26'); };
  var hang = function (X, t) { var h = X.memo.hang = X.memo.hang || []; if (h.length <= X.index) h.push(t); };
  // a row of coins that never runs out: drag one onto the zone, or tap it. put(t, sp) does the work. A drag is never also a tap.
  var purse = function (X, list, pre, at, k, put) {
    var st = X.stage, down = null, slid = false;
    list.forEach(function (t, i) {
      var p = at(i), sp = X.g(st.sprite({ id: pre + t, html: svg(coin(t, 0, 0, (t === 'b' ? 0.86 : 1) * k)), w: 16.6, h: 15, x: p[0], y: p[1], z: 14, drag: true, kind: t, label: 'A ' + NAME[t], tap: function (q) { if (st.picked) st._pick(null); if (slid || X.won() || !X.started()) return; put(t, q); X.draw(); } }));
      sp.el.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (down && Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 7) slid = true; });
    });
    return function (id, x, y, w, h, label) { st.zone({ id: id, x: x, y: y, w: w, h: h, look: 'ghost', layout: 'free', label: label, showLabel: false, onDrop: function (sp) { sp.home(); put(sp.kind, sp); X.draw(); } }); };
  };
  // a touch area that is live the moment the warm-up ends (the shared timer would take up to 140 ms and could swallow a tap)
  var touch = function (X, o) { var el = K.touch(X.stage, o); if (el) (X.areas = X.areas || []).push(el); return el; }, wake = function (X) { return function () { (X.areas || []).forEach(function (el) { el.style.pointerEvents = 'auto'; }); }; };
  var letters = function (l, ok) { return Array.isArray(l) && l.length && l.every(function (t) { return ok.indexOf(t) >= 0; }); };

  var MODES = {
    // ---------------------------------------------------------------- scrub and find
    find: {
      read: function (o, nm) { if (!letters(o.pile, 'pndq') || o.pile.length > 6 || o.pile.indexOf(o.want) < 0 || !(typeof o.trap === 'string' && o.trap !== o.want && o.pile.indexOf(o.trap) >= 0)) fail(nm + ' needs `pile` (up to 6 of p n d q), `want` in it, and a `trap` coin in it'); return { want: o.want, pile: o.pile, flip: o.flip || [], trap: o.trap }; },
      data: function (G) { return { on: [], mud: G.r.pile.map(function () { return 3; }) }; },
      say: function () { return 'Rub off the mud. Look with the glass. Drag the right coins to the towel!'; },
      ask: function (G) { var n = G.r.pile.filter(function (t) { return t === G.r.want; }).length; return n === 1 ? 'Find the ' + NAME[G.r.want] + '! Put it on the towel.' : 'Find every ' + NAME[G.r.want] + '! Put them on the towel.'; },
      action: function () { return 'Dry them!'; },
      win: function (G) { return 'Shiny! ' + LOOKS[G.r.want]; },
      why: function (G) { return 'That one is a ' + NAME[G.r.trap] + '. ' + LOOKS[G.r.want]; },
      steps: function (G, slip) { var t = slip ? G.r.trap : G.r.want, out = []; G.r.pile.forEach(function (c, i) {
        if (c !== t) return; if (!G.demo) { out.push({ tap: 'c' + i, times: 3 }, { drag: 'c' + i, to: 'towel' }); return; }
        // in a lesson the glass takes its time over every coin, and says what is on it
        var one = !out.length; out.push({ tap: 'c' + i, times: 3, say: one ? LOOKS[t] + ' Rub off the mud!' : '' }, { wait: 900, say: (one ? 'Hold the glass over it. ' : '') + SEE[c + (G.r.flip.indexOf(i) >= 0 ? 2 : 1)] }, { drag: 'c' + i, to: 'towel', say: one ? 'Yes, a ' + NAME[t] + '! It goes on the towel.' : '' });
      }); return out; },
      check: function (r, d) { return d.on.length > 0 && clone(d.on.map(String)) === clone(r.pile.map(function (t, i) { return t === r.want ? String(i) : ''; }).filter(String)); },
      trap: function (r, d) { return d.on.length > 0 && d.on.every(function (i) { return r.pile[i] === r.trap; }); },
      ready: function (r, d) { return d.on.length > 0; },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, n = r.pile.length, cols = Math.ceil(n / 2), sp = [], last = null, went = 0, side = r.pile.map(function (t, i) { return r.flip.indexOf(i) >= 0; }), lens = null, slid = false, down = null;
        var at = function (i) { var row = i < cols ? 0 : 1, k = row ? n - cols : cols; return [40.5 + ((row ? i - cols : i) - (k - 1) / 2) * (cols > 2 ? 24 : 32), row ? 68.5 : 46.5]; };
        var zone = st.zone({ id: 'towel', x: 12, y: 82, w: 76, h: 27, look: 'ghost', layout: 'flow', gap: 0, label: 'The towel', showLabel: false, onDrop: function () { sync(); sound('ding'); fx.boom(st, 'bubble', 50, 92, { n: 8 }); X.say(X.askFor()); X.draw(); } });
        var sync = function () { d.on = zone.sprites.map(function (q) { return +q.id.slice(1); }); d.moved = d.on.length > 0; };
        st.on('change', function () { var was = d.on.join(); sync(); if (was !== d.on.join()) X.draw(); });
        var under = function (i) { var t = r.pile[i]; return coin(t, 0, 0, 1, side[i]) + mud(RAD[t], d.mud[i]); }, face = function (i) { return svg(under(i)); };
        // a clean coin turns over when it is tapped: the picture on the back is a clue too
        var turn = function (i) { if (slid) return; side[i] = !side[i]; sound('tick'); sp[i].set({ html: face(i), w: 21, h: 21 }); var g = sp[i].el.firstChild; if (g && g.animate && !fx.calm) g.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 220, easing: 'ease-out' }); };
        var make = function (i) {
          var p = at(i), t = r.pile[i], clean = !d.mud[i], o = { id: 'c' + i, html: face(i), w: 21, h: 21, x: p[0], y: p[1], z: 12, label: clean ? 'A clean ' + NAME[t] : 'A muddy coin. Rub it' };
          if (clean) { o.drag = true; o.kind = t; o.label = 'A clean ' + NAME[t] + '. Tap it to turn it over'; o.tap = X.act(function () { turn(i); }); } else o.tap = X.act(function () { rub(i); });
          sp[i] = X.g(st.sprite(o)); sp[i].el.style.touchAction = 'none'; if (clean) { sp[i].el.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; slid = false; }); sp[i].el.addEventListener('pointermove', function (e) { if (down && Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 7) slid = true; }); } return sp[i];
        };
        var rub = function (i) { if (!d.mud[i]) return; d.mud[i] -= 1; var p = at(i); fx.boom(st, 'splash', p[0], p[1], { n: 10, size: 0.7, colors: ['#8a5c38', '#6b4226', '#d7f5ff'] }); fx.boom(st, 'bubble', p[0], p[1], { n: 6 }); if (!d.mud[i]) { sound('ding'); fx.boom(st, 'star', p[0], p[1], { n: 8, size: 0.7, colors: ['#ffffff', '#fff3b0'] }); st.sprites['c' + i].remove(); make(i).pop(); if (X.demo && lens) { lens.draw(); lens.show(i, 3600); } } else { sound('tick'); sp[i].set({ html: face(i), w: 21, h: 21 }); sp[i].shake(); } };
        r.pile.forEach(function (t, i) { make(i); });
        // rubbing a finger back and forth over a muddy coin scrubs it too
        st.el.addEventListener('pointermove', function (e) { if (!e.buttons && e.pointerType === 'mouse' || !X.started() || X.won()) { last = null; return; } var p = st.toUnits(e.clientX, e.clientY); if (last) { went += Math.abs(p.x - last.x) + Math.abs(p.y - last.y); } last = p; if (went < 6) return; went = 0; for (var i = 0; i < n; i++) { var q = at(i); if (d.mud[i] && Math.abs(q[0] - p.x) < 9 && Math.abs(q[1] - p.y) < 9) { sp[i].el.click(); return; } } });
        // the magnifying glass: hold it over a coin and the picture on it is big enough to tell
        lens = K.loupe(X, { x: 86.5, y: 48, r: 9.5, big: 16.5, zoom: 2.5, bg: '#fdf1da', spots: function () { return r.pile.map(function (t, i) { var on = d.on.indexOf(i) >= 0, q = on ? [sp[i].x, sp[i].y] : at(i); return { id: i, x: q[0], y: q[1], r: RAD[t], html: under(i) }; }); }, look: function (i) { if (X.won()) return; if (d.mud[i]) { if (!X.demo) X.say('Too muddy to see! Rub it first.'); return; } sound('ding'); if (!X.demo) { X.wave += 1; X.say(SEE[r.pile[i] + (side[i] ? 2 : 1)]); X.later(4200, function () { X.say(X.askFor()); }); } } });
        return {
          draw: function () { var s = '', i, g = P.grad(['#fffdf8', '#ffe3d3']); lens.draw(); if (!X.started()) return ''; for (i = 0; i < n; i++) if (d.on.indexOf(i) < 0) { var q = at(i); s += D.oval(q[0], q[1] + RAD[r.pile[i]] * 1.24 + 1.4, 7.6, 1.2, 'rgba(90,60,30,.18)'); }
            s += D.oval(50, 111, 44, 2.4, 'rgba(10,50,60,.28)') + P.crate(50, 111, 86, 9, '#c98d57') + g.def + D.path('M10 84q-3 1 -2.6 5l1.6 18q.4 3 4 3h74q3.6 0 4 -3l1.6 -18q.4 -4 -2.6 -5 -40 -3.6 -80 0z', g.url, 'stroke="#f0b7a0" stroke-width=".7"') + D.path('M9.4 101q40.6 3.4 81.2 0M9 104q41 3.4 82 0', 'none', 'stroke="#e2725b" stroke-width="1.1"');
            if ((X.teach >= 2 || X.help) && !d.on.length) s += '<g opacity=".5">' + coin(r.want, 50, 93, 1.24) + '</g>';
            s += toy(X, 88, 84.4, 0.9, 'class="k-bob"');
            return s; },
          point: function () { if (X.teach < 1 && !X.help) return null; if (!lens.used && !d.on.length && d.mud.indexOf(0) >= 0) return [91, 62]; for (var i = 0; i < n; i++) if (r.pile[i] === r.want && d.on.indexOf(i) < 0) { var q = at(i); return X.teach >= 2 || !d.moved ? [q[0] + 3, q[1] + 6] : null; } return null; },
          miss: function () { var bad = d.on.filter(function (i) { return r.pile[i] !== r.want; }); X.say(bad.length ? 'Oops, a ' + NAME[r.pile[bad[0]]] + ' jumped in! Take it out.' : 'One more ' + NAME[r.want] + ' is still muddy!'); bad.forEach(function (i) { sp[i].shake(); }); fx.boom(st, 'splash', 50, 92); X.later(4200, function () { X.say(X.askFor()); }); },
          win: function () { hang(X, r.want); sp.forEach(function (q, i) { if (d.mud[i] === 3) { q.set({ html: svg(coin(r.pile[i], 0, 0, 1) + mud(RAD[r.pile[i]], 3, 'happy')), w: 21, h: 21 }); q.pop(); } }); d.on.forEach(function (i, k) { X.sk.after(120 + k * 200, function () { sp[i].pop(); fx.boom(st, 'star', sp[i].x, sp[i].y, { n: 12, colors: ['#ffffff', '#fff3b0', '#bdeaff'] }); }); }); X.say(LOOKS[r.want]); }
        };
      }
    },
    // ---------------------------------------------------------------- the coin scale
    scale: {
      how: function (G) { var r = G.r; return ['This is a ' + NAME[r.coin] + '. Tap the bucket to add pennies.', { at: r.ans, say: 'Stop when the scale is level.' }]; },
      lesson: function (G) { var r = G.r; var a = r.ans, w = NAME[r.coin]; return a === 1 ? ['A penny is worth 1 cent.', { at: 1, say: 'One penny is worth one penny. Level!' }] : ['The scale is level when both sides are worth the same.', { at: 1, say: 'A ' + w + ' is one coin, but it is worth ' + a + ' pennies.' }, { at: a, say: a + ' pennies. Level! A ' + w + ' is ' + a + ' cents.' }]; },
      read: function (o, nm) { if ('pnd'.indexOf(o.coin) < 0 || !(o.trap >= 1 && o.trap <= 12) || o.trap === VAL[o.coin]) fail(nm + ' needs `coin` (p, n or d) and a `trap` from 1 to 12'); return { coin: o.coin, ans: VAL[o.coin], trap: o.trap, back: !!o.back }; },
      data: function () { return { n: 0 }; },
      say: function () { return 'Put pennies on the scale until both sides are worth the same!'; },
      ask: function (G) { return 'How many pennies is one ' + NAME[G.r.coin] + ' worth?'; },
      action: function () { return 'Let go!'; },
      win: function (G) { var a = G.r.ans; return 'Level! A ' + NAME[G.r.coin] + ' is ' + a + (a === 1 ? ' cent.' : ' cents.'); },
      why: function (G) { var r = G.r; return 'One ' + NAME[r.coin] + ' is worth ' + (r.ans === 1 ? 'just 1 penny.' : 'more than ' + r.trap + (r.trap === 1 ? ' penny.' : ' pennies.')); },
      steps: function (G, slip) { return [{ tap: 'add', times: slip ? G.r.trap : G.r.ans }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, free = false, last = -1, walk = 24, live = function () { return X.teach >= 1 || X.help || free || X.won(); }, cap = 12;
        var tilt = function () { return live() ? Math.max(-1, Math.min(1, (d.n - r.ans) / 5)) * 9 : 0; };   // degrees; down on the penny side when there are too many
        var spot = function (i) { return [76 + (i % 5 - 2) * 5.6, -4 - Math.floor(i / 5) * 5.6]; };
        var pan = function (side) { return 78 + side * Math.sin(tilt() * Math.PI / 180) * 26; };
        K.hot(X, 'add', 73, 105.5, 44, 14, 'Add one penny', function () { if (d.n >= cap) { sound('no'); return; } last = d.n; d.n += 1; d.moved = true; free = false; sound('pop'); var q = spot(last); fx.fly(st, '', [73, 104], [q[0], pan(1) + q[1]], { html: svg(coin('p', 0, 0, 1)), size: 9, ms: 320, high: 10 }); if (X.teach >= 1 || X.help) fx.note(st, q[0], pan(1) + q[1] - 7, d.n, '#fff3b0'); });
        X.key('off', 'Take one off', 25, 38, false, 'Take one penny off', function () { if (!d.n) { sound('no'); return; } d.n -= 1; d.moved = d.n > 0; last = -1; free = false; sound('tick'); }, 4.2, 105.5, 13);
        touch(X, { x: 52, y: 40, w: 45, h: 73, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { return y > 97 && x > 52 && x < 94 ? 'add' : d.n && Math.abs(x - 76) < 17 && y > pan(1) - 21 && y < pan(1) + 6 ? 'off' : null; }, up: 'add', left: 'add', right: 'add', down: 'off' });
        return {
          draw: function () { if (!X.started()) return ''; var a = tilt(), i, wood = P.grad(['#d9a066', '#a86f3c']), brass = P.grad(['#ffe6a0', '#d9a43a']), L = pan(-1), R = pan(1), s = wood.def + brass.def;
            s += D.oval(50, 97, 24, 2, 'rgba(10,50,60,.3)') + D.path('M38 97q1 -5 9 -6v-39h6v39q8 1 9 6z', wood.url, 'stroke="#7a4a2a" stroke-width=".5"') + '<g transform="rotate(' + a.toFixed(2) + ' 50 50)">' + D.rect(22, 48.2, 56, 3.6, brass.url, 1.8, 'stroke="#9a6d1c" stroke-width=".4"') + '</g>' + D.circ(50, 50, 4, brass.url, 'stroke="#9a6d1c" stroke-width=".5"');
            [[24, L], [76, R]].forEach(function (q, k) { var top = q[1] - 28; s += D.path('M' + q[0] + ' ' + top + 'L' + (q[0] - 16) + ' ' + q[1] + 'M' + q[0] + ' ' + top + 'L' + (q[0] + 16) + ' ' + q[1], 'none', 'stroke="#9a6d1c" stroke-width=".5"') + D.path('M' + (q[0] - 18) + ' ' + q[1] + 'h36q-2 6 -11 6h-14q-9 0 -11 -6z', brass.url, 'stroke="#9a6d1c" stroke-width=".4"'); });
            s += coin(r.coin, 24, L - RAD[r.coin] * 1.35 - 0.4, 1.35, r.back, 'class="k-bob"') ; s += tag(24, L + 10, X.won() ? r.ans + '¢' : NAME[r.coin], X.won() ? 11 : 19);
            for (i = 0; i < d.n; i++) { var c = spot(i); s += coin('p', c[0], R + c[1] + 1, 0.48, false, i === last && !fx.calm ? 'class="k-pop" style="animation-delay:.28s"' : ''); }
            if (walk) s += toy(X, walk, 47.6 + Math.sin(a * Math.PI / 180) * (walk - 50), 0.8, X.won() ? 'class="k-pop"' : 'class="k-bob"');   // it wants to walk over the beam, and only a level beam lets it
            if (!live()) s += D.path('M46.6 60h6.8l1.2 -14h-9.2z', '#e2725b', 'stroke="#a8432f" stroke-width=".5"') + D.circ(50, 50, 1.4, '#fff3cf') + P.face(50, 55.4, 0.6, 'sleep');
            if (X.teach >= 1 || X.help || X.won()) s += tag(76, R + 10, d.n + (d.n === 1 ? ' penny' : ' pennies'), 24);
            // the bucket of pennies
            var b = P.grad(['#7cc4d6', '#4892ab']); s += b.def + D.oval(73, 112, 20, 1.8, 'rgba(10,50,60,.3)'); for (i = 0; i < 7; i++) s += coin('p', 60 + i * 4.4, 101.6 - (i % 2) * 1.6, 0.6); s += D.path('M53 102h40l-3 10.4h-34z', b.url, 'stroke="#2f6c82" stroke-width=".5"') + K.txt(73, 109.4, 'pennies', 4, '#ffffff'); return s; },
          point: function () { return (X.teach >= 2 || (X.teach >= 1 && !d.moved) || X.help) && d.n !== r.ans ? d.n < r.ans ? [78, 110] : [28, 110] : null; },
          miss: function () { var low = d.n < r.ans ? -1 : 1; free = true; fx.shake(st, 0.8); walk = 0; flyToy(X, [24, pan(-1) - 33], [low < 0 ? 7 : 95, 97], { size: 11, ms: low < 0 ? 620 : 900, high: low < 0 ? 12 : 3, spin: 400 * low, then: function () { fx.boom(st, 'splash', low < 0 ? 8 : 93, 96, { n: 34, size: 1.2 }); sound('toot'); } }); X.later(2600, function () { walk = 24; sound('pop'); }); X.say(d.n < r.ans ? 'Whee, splash! The ' + NAME[r.coin] + ' is worth more. Add pennies!' : 'Whee, splash! Too many pennies. Take some off.'); X.later(4200, function () { X.say(X.askFor()); }); },
          win: function () { free = true; hang(X, r.coin); if (!fx.calm) { walk = 0; [24, 41, 59, 76].forEach(function (x, k, l) { if (k < 3) X.sk.after(260 + k * 330, function () { flyToy(X, [x, 43.6], [l[k + 1], 43.6], { size: 11, ms: 300, high: 7, then: function () { sound('tick'); if (k === 2) { walk = 76; fx.boom(st, 'star', 76, 42, { n: 14 }); X.draw(); } } }); }); }); } fx.boom(st, 'bubble', 24, 70, { n: 14 }); fx.boom(st, 'bubble', 76, 70, { n: 14 }); fx.boom(st, 'star', 50, 48, { n: 16 }); X.say('One ' + NAME[r.coin] + ' is ' + r.ans + (r.ans === 1 ? ' cent!' : ' cents!')); }
        };
      }
    },
    // ---------------------------------------------------------------- 25 cents of bubbles
    tub: {
      how: function (G) { var r = G.r; return ['Each spot in the tub is 1 cent. Drag in coins.', { at: 1, say: 'Fill every spot for the quarter.' }]; },
      lesson: function (G) { var r = G.r; var v = 25 - r.start, l = r.start ? [r.start] : [], n = 0; ['d', 'n', 'p'].forEach(function (t) { while (r.use.indexOf(t) >= 0 && v >= VAL[t]) { v -= VAL[t]; l.push(VAL[t]); n += 1; } }); return ['A quarter is worth 25 cents. That is 25 spots to fill.', { at: 1, say: r.use.map(function (t) { return 'A ' + NAME[t] + ' fills ' + VAL[t]; }).join('. ') + '.' }, { at: n, say: (l.length < 7 ? l.join(' + ') + ' = 25. ' : '') + 'Full! That is one quarter.' }]; },
      read: function (o, nm) { var u = o.use || ['d', 'n', 'p'], s = o.start || 0; if (!letters(u, 'pnd') || !(s >= 0 && s < 25) || !(o.trap > s && o.trap <= 30) || o.trap === 25) fail(nm + ' needs `use` (from p n d), `start` under 25 and a `trap` more than `start`'); return { use: u, start: s, trap: o.trap }; },
      data: function (G) { return { n: G.r.start, h: [] }; },
      say: function () { return 'Pour in bubbles. Each coin pours what it is worth!'; },
      ask: function (G) { return 'The quarter wants a bath! Fill the tub with 25 cents.'; },
      action: function () { return 'Splash!'; },
      win: function () { return 'Splash! A quarter is 25 cents, a whole tub of pennies.'; },
      why: function (G) { return G.r.trap === 4 ? 'A quarter is 25 cents, not 4. Fill the whole tub!' : 'That is only ' + G.r.trap + ' cents. A quarter is 25 cents.'; },
      steps: function (G, slip) { var v = (slip ? G.r.trap : 25) - G.r.start, out = []; ['d', 'n', 'p'].forEach(function (t) { if (G.r.use.indexOf(t) < 0) return; var k = Math.floor(v / VAL[t]); if (k) { out.push({ tap: 'in' + t, times: k }); v -= k * VAL[t]; } }); return out; },
      check: function (r, d) { return d.n === 25; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, from = 99, x0 = 47.5, y0 = 49, p = 7.7, over = false;
        var ux = function (i) { return r.use.length === 1 ? 36 : r.use.length === 2 ? 24 + i * 26 : 17 + i * 21; };
        purse(X, r.use, 'in', function (i) { return [ux(i), 105]; }, 1.15, function (t) {
          if (X.won()) return; if (d.n + VAL[t] > 30) { sound('no'); X.say('The tub is too full!'); return; } from = d.n; d.h.push(VAL[t]); d.n += VAL[t]; d.moved = true; over = false; X.wave += 1; X.say(X.askFor()); sound(t === 'p' ? 'tick' : t === 'n' ? 'pop' : 'ding');
          var q = [x0 + (from % 5) * p, y0 + Math.floor(Math.min(24, from) / 5) * p]; fx.boom(st, 'bubble', q[0] + 4, q[1], { n: 5 + VAL[t] }); if (X.teach >= 1 || X.help) fx.note(st, 63, 44, '+' + VAL[t] + '¢', '#fff3b0');
        })('water', 39, 41, 49, 51, 'The bath tub');
        X.key('undo', '↩', 90, 14, false, 'Take the last coin back', function () { if (!d.h.length) { sound('no'); return; } d.n -= d.h.pop(); d.moved = d.h.length > 0; from = 99; over = false; sound('tick'); }, 6, 105, 13);
        return {
          draw: function () { if (!X.started()) return ''; var s = D.rect(4, 97, 76, 16, 'rgba(255,253,245,.85)', 4, 'stroke="#e2725b" stroke-width=".5"'), i, won = X.won(), show = X.teach >= 1 || X.help || won, tubg = P.grad(['#ffffff', '#d5e6ee']);
            s += tubg.def + D.oval(63, 94, 27, 2.2, 'rgba(10,50,60,.3)') + D.rect(45, 90, 4, 4.6, '#d9a43a', 1.4) + D.rect(77, 90, 4, 4.6, '#d9a43a', 1.4) + D.rect(39.6, 41.8, 46.8, 49, tubg.url, 5, 'stroke="#9dbccb" stroke-width=".7"') + D.rect(42.6, 44.6, 40.8, 39.6, '#bfe4ee', 3);
            for (i = 0; i < 25; i++) { var x = x0 + (i % 5) * p, y = y0 + Math.floor(i / 5) * p; s += D.circ(x, y, 3.3, 'rgba(255,255,255,.35)', 'stroke="#7fb9cc" stroke-width=".35" stroke-dasharray="1 .8"'); if (i < d.n) s += '<g ' + (i >= from && !fx.calm ? 'class="k-pop" style="animation-delay:' + (0.2 + (i - from) * 0.03).toFixed(2) + 's"' : '') + '>' + coin('p', x, y, 0.54) + D.circ(x, y, 3.5, 'rgba(255,255,255,.28)', 'stroke="#ffffff" stroke-width=".5"') + '</g>'; }
            for (i = 25; i < d.n; i++) s += D.circ(38 - (i - 25) * 1.2, 86 + (i - 25) * 2, 2.6, 'rgba(255,255,255,.7)', 'stroke="#fff" stroke-width=".4"');
            for (i = 0; i < 9; i++) s += D.circ(41 + i * 5.5, 42.4 - (i % 2) * 1.2, 2.6, '#ffffff', 'opacity=".95"');
            // the quarter waits for its bath, then jumps in
            s += won ? coin('q', 63, 60, 1.7, false, 'class="k-pop"') + D.oval(63, 73, 17, 4, '#ffffff', 'opacity=".92"') + D.circ(52, 71, 3.4, '#fff') + D.circ(74, 71.4, 3, '#fff') : D.oval(21, 82, 11, 1.4, 'rgba(90,60,30,.2)') + coin('q', 21, 69, 1.5, false, 'class="k-bob"') + D.oval(21, 56.6, 7, 2.2, '#8ecae6', 'stroke="#4892ab" stroke-width=".4"') + D.circ(21, 53, 1.8, '#e2725b');
            s += won ? toy(X, 77, 71.6, 0.9, 'class="k-bob"') : toy(X, 77, 42.6, 0.9, over && d.n < 25 ? 'class="k-shake" style="animation-iteration-count:6"' : 'class="k-bob"');
            if (X.teach >= 1 || X.help) r.use.forEach(function (t, k) { s += tag(ux(k), 115.4, VAL[t] + '¢', 12); });
            s += tag(21, 88, won ? '25¢' : 'quarter', 20); if (show) s += tag(63, 88, d.n + '¢', 15); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === 25) return null; if (d.n > 25) return [92, 111]; for (var i = 0; i < r.use.length; i++) if (d.n + VAL[r.use[i]] <= 25) return [ux(i) + 3, 111]; return [92, 111]; },
          miss: function () { over = true; fx.boom(st, 'bubble', 63, 60, { n: 10 }); fx.shake(st, 0.7); X.say(d.n > 25 ? 'Bubbles everywhere! Take a coin back.' : 'Brr, not enough bubbles. Fill every spot!'); X.later(4200, function () { X.say(X.askFor()); }); },
          win: function () { hang(X, 'q'); fx.boom(st, 'splash', 63, 58, { n: 40, size: 1.4 }); fx.boom(st, 'bubble', 63, 60, { n: 26, size: 1.3 }); fx.punch(st, 63, 60, 1.06); X.say('Ahh! 25 cents makes one quarter.'); }
        };
      }
    },
    // ---------------------------------------------------------------- water as high as the coin is worth
    line: {
      how: function (G) { var r = G.r; return ['Each coin rides on its own water jet.', { at: 1, say: 'Drag them on, ' + (r.down ? 'most cents first.' : 'fewest cents first.') }]; },
      lesson: function (G) { var r = G.r; return ['Do not look at the size. Think of the cents.', { at: 1, say: r.ans.map(function (t) { return 'A ' + NAME[t] + ' is ' + VAL[t]; }).join(', ') + '.' }, { at: r.ans.length, say: r.ans.map(function (t) { return VAL[t]; }).join(', ') + '. ' + (r.down ? 'Down like a slide!' : 'Up like stairs!') }]; },
      read: function (o, nm) { if (!letters(o.coins, 'pndq') || o.coins.length < 2 || o.coins.length > 4 || o.coins.some(function (t, i) { return o.coins.indexOf(t) !== i; })) fail(nm + ' needs `coins`: 2 to 4 different ones of p n d q'); var up = o.down ? -1 : 1, by = function (f) { return o.coins.slice().sort(function (a, b) { return (f[a] - f[b]) * up; }); }, r = { coins: o.coins, down: !!o.down, ans: by(VAL), trap: by(SIZE) }; if (r.ans.join() === r.trap.join()) fail(nm + ': size order and value order are the same here'); return r; },
      data: function () { return { on: [] }; },
      say: function (G) { return 'Drag a coin onto each water jet. More cents, more water!'; },
      ask: function (G) { var r = G.r; return r.coins.length === 2 ? 'Which is worth less? Put it first, then the other.' : r.down ? 'Worth the most goes first. Make a water slide!' : 'Worth the least goes first. Make water stairs!'; },
      action: function () { return 'Water on!'; },
      win: function (G) { return G.r.ans.map(function (t) { return VAL[t]; }).join(', ') + ' cents. ' + (G.r.down ? 'Most to least!' : 'Least to most!'); },
      why: function (G) { return G.r.coins.indexOf('n') >= 0 && G.r.coins.indexOf('d') >= 0 ? 'A dime is tiny, but it is 10 cents. A nickel is 5.' : 'Big does not mean more. Count the cents!'; },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.ans).map(function (t, i) { return { drag: 'k' + t, to: 'jet' + i }; }); },
      check: function (r, d) { return d.on.join() === r.ans.join(); }, trap: function (r, d) { return d.on.join() === r.trap.join(); },
      ready: function (r, d) { return d.on.length === r.coins.length && d.on.every(Boolean); },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, n = r.coins.length, sp = {}, zones = [], rain = false, off = false, sf = r.down ? 62 : 36, gap = n === 2 ? 34 : n === 3 ? 27 : 22, jx = function (i) { return 50 + (i - (n - 1) / 2) * gap; }, live = function () { return X.teach >= 1 || X.help || rain || X.won(); }, high = function (t) { return VAL[t] * 1.42; }, i;
        for (i = 0; i < n; i++) zones[i] = st.zone({ id: 'jet' + i, x: jx(i) - 9, y: 76, w: 18, h: 18, look: 'ghost', capacity: 1, swap: true, layout: 'flow', label: 'Water jet ' + (i + 1), showLabel: false, onDrop: function () { sound('pop'); rain = false; sync(); X.say(X.askFor()); X.draw(); } });
        r.coins.forEach(function (t, j) { sp[t] = X.g(st.sprite({ id: 'k' + t, html: svg(coin(t, 0, 0, 1)), w: 17, h: 15, x: jx(j), y: 107, z: 12, drag: true, kind: t, label: 'A ' + NAME[t] })); });
        var sync = function () { d.on = zones.map(function (z) { return z.sprites[0] ? z.sprites[0].kind : ''; }); d.moved = d.on.some(Boolean); if (!d.moved) d.on = []; };
        st.on('change', function () { var was = d.on.join(); sync(); if (was !== d.on.join()) { rain = false; X.draw(); } });
        var ride = function (fall) { // the bath toy walks over the water: up the stairs, or down the slide
          var pts = d.on.map(function (t, k) { return [jx(k), 88 - high(t) - RAD[t] * 2]; }), k = 0, from = [sf, 43];
          var hop = function () { if (k >= pts.length) { flyToy(X, from, [104, r.down ? 88 : from[1] - 6], { size: 13, ms: 460, high: 9 }); return; } var to = pts[k], bad = fall && k > 0 && (VAL[d.on[k]] - VAL[d.on[k - 1]]) * (r.down ? -1 : 1) < 0; if (bad) { flyToy(X, from, [to[0] - gap / 2, 96], { size: 13, ms: 640, high: 12, spin: 300, then: function () { fx.boom(st, 'splash', to[0] - gap / 2, 94, { n: 30, size: 1.2 }); sound('no'); } }); return; } flyToy(X, from, to, { size: 13, ms: 430, high: 8, then: function () { sound('tick'); from = to; k += 1; hop(); } }); }; if (!fx.calm && pts.length === n) X.sk.after(320, hop); };
        return {
          draw: function () { if (!X.started()) return ''; var s = '', k, on = live(), w = P.grad(['#e8fbff', '#8fdcff', '#4fb9e0']); s += w.def;
            for (k = 0; k < n; k++) { var x = jx(k), t = d.on[k] || '', h = t && on ? high(t) : 0; s += D.oval(x, 95.6, 9, 1.8, 'rgba(10,50,60,.3)');
              if (h) s += '<g ' + (fx.calm ? '' : 'class="k-glow" style="animation-duration:2.6s"') + '>' + D.path('M' + (x - 3) + ' 92Q' + (x - 2.4) + ' ' + (92 - h * 0.6) + ' ' + (x - 4) + ' ' + (91 - h) + 'h8Q' + (x + 2.4) + ' ' + (92 - h * 0.6) + ' ' + (x + 3) + ' 92z', w.url, 'opacity=".92"') + '</g>' + D.path('M' + (x - 5) + ' ' + (92 - h) + 'q2.4 -2 5 0t5 0', 'none', 'stroke="#ffffff" stroke-width="1.1"');
              s += D.path('M' + (x - 8) + ' 96q0 -5 5 -5h6q5 0 5 5z', '#e2725b', 'stroke="#a8432f" stroke-width=".5"') + D.rect(x - 4, 89.4, 8, 2.4, '#ffcf8a', 1); if (!t) s += D.circ(x, 82, 6.6, 'rgba(255,255,255,.5)', 'stroke="#4892ab" stroke-width=".5" stroke-dasharray="1.6 1.2"') + K.txt(x, 83.6, k + 1, 4.6, '#4892ab'); else if (h && (X.teach >= 1 || X.help || X.won())) s += tag(x, 94.2, VAL[t] + '¢', 11); }
            zones.forEach(function (z, k) { if (z.sprites[0]) { var t = z.sprites[0].kind; z.sprites[0].moveTo(jx(k), on ? 91 - high(t) - RAD[t] : 88 - RAD[t]); } });
            // the staircase on the sign says which way round
            var a = r.down ? [3, 2, 1] : [1, 2, 3], sg = r.down ? 78 : 7; s += D.rect(sg, 41, 15, 11, '#fffdf5', 2, 'stroke="#e2725b" stroke-width=".6"'); a.forEach(function (v, k) { s += D.rect(sg + 2 + k * 3.8, 50 - v * 2.3, 3, v * 2.3, '#4fb9e0', 0.5); });
            return s + (X.won() || off ? '' : D.rect(sf - 9.5, 47.6, 19, 1.8, '#b9774a', 0.6) + D.rect(sf - 7.5, 49.2, 1.4, 2.6, '#8b5a34') + D.rect(sf + 6.1, 49.2, 1.4, 2.6, '#8b5a34') + toy(X, sf, 47.4, 1, 'class="k-bob"')); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var k = 0; k < n; k++) if (d.on[k] !== r.ans[k]) return [sp[r.ans[k]].x + 2, sp[r.ans[k]].y + 6]; return null; },
          miss: function () { rain = true; off = !fx.calm; ride(true); X.sk.after(3600, function () { if (!X.won()) { off = false; X.draw(); } }); X.say('Bonk! The water goes ' + (r.down ? 'up' : 'down') + ' here. Look at the cents!'); X.later(5200, function () { X.say(X.askFor()); }); },
          win: function () { rain = true; hang(X, r.ans[n - 1]); ride(false); r.ans.forEach(function (t, k) { X.sk.after(300 + k * 430, function () { fx.boom(st, 'splash', jx(k), 90 - high(t), { n: 16, size: 0.9 }); fx.note(st, jx(k), 80 - high(t), VAL[t] + '¢', '#fff3b0'); }); }); X.say('Whee! Straight ' + (r.down ? 'down the slide!' : 'up the stairs!')); }
        };
      }
    },
    // ---------------------------------------------------------------- pay for the wash
    pay: {
      how: function (G) { var r = G.r; return ['The board shows the price: ' + cents(r.price) + '.', { at: 1, say: 'Drag coins in until every spot is full.' }]; },
      lesson: function (G) { var r = G.r; var a = r.ans; return ['We need ' + cents(r.price) + ' with ' + (r.slots === 1 ? 'just 1 coin.' : r.slots + (r.price > 100 ? ' pieces of money.' : ' coins.')), { at: 1, say: 'A ' + NAME[a[0]] + ' is ' + VAL[a[0]] + ' cents.' + (a[1] && a[1] !== a[0] ? ' A ' + NAME[a[1]] + ' is ' + VAL[a[1]] + '.' : a[0] === 'd' ? ' A nickel is only 5.' : '') }, { at: a.length, say: a.map(function (t) { return VAL[t]; }).join(' + ') + (a.length > 1 ? ' = ' + r.price : '') + ' cents. That pays for it!' }]; },
      read: function (o, nm) { var u = o.purse || ['p', 'n', 'd', 'q', 'b'], sum = function (l) { return l.reduce(function (a, t) { return a + VAL[t]; }, 0); }; if (!letters(u, 'pndqb') || !letters(o.ans, u.join('')) || !letters(o.trap, u.join('')) || sum(o.ans) !== o.price || sum(o.trap) === o.price || o.ans.length !== o.slots || o.trap.length !== o.slots || o.slots > 4) fail(nm + ' needs `price`, `slots` (1 to 4), `ans` that adds to the price and a `trap`, both with that many coins'); return { price: o.price, slots: o.slots, purse: u, ans: o.ans, trap: o.trap, car: o.car || '🚙' }; },
      data: function () { return { paid: [] }; },
      say: function () { return 'Drag coins into the box. Fill every spot and hit the price!'; },
      ask: function (G) { var r = G.r; return 'This wash costs ' + cents(r.price) + '. Pay with ' + (r.slots === 1 ? 'just 1 coin!' : r.price > 100 ? 'just ' + r.slots + ' pieces of money!' : 'exactly ' + r.slots + ' coins!'); },
      action: function () { return 'Start the wash!'; },
      win: function (G) { var r = G.r; return r.slots === 1 ? 'A ' + NAME[r.ans[0]] + ' is worth ' + cents(VAL[r.ans[0]]) + '.' : r.ans.map(function (t) { return VAL[t]; }).join(' + ') + ' = ' + r.price + ' cents.'; },
      why: function (G) { var v = G.r.trap.reduce(function (a, t) { return a + VAL[t]; }, 0); return 'That is ' + cents(v) + '. A nickel is big but only 5. A tiny dime is 10.'; },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.ans).map(function (t) { return { drag: 's' + t, to: 'box' }; }); },
      check: function (r, d) { return d.paid.length === r.slots && d.paid.reduce(function (a, t) { return a + VAL[t]; }, 0) === r.price; },
      trap: function (r, d) { return clone(d.paid) === clone(r.trap); },
      ready: function (r, d) { return d.paid.length === r.slots; },
      scene: function (X, V) {
        var r = X.r, st = X.stage, d = X.d, n = r.slots, spin = false, away = false, splats = 0, fresh = -1, sx = function (i) { return 62 + (i - (n - 1) / 2) * (n > 3 ? 15 : 17); }, bx = 62, m = r.purse.length;
        var put = function (t, sp) { if (X.won()) return; X.wave += 1; if (d.paid.length >= n) { sound('no'); if (sp) sp.shake(); X.say('The box is full. Tap a coin to take it out.'); return; } fresh = d.paid.length; d.paid.push(t); d.moved = true; spin = false; sound(t === 'b' ? 'toot' : 'ding'); fx.boom(st, 'spark', sx(fresh), 83, { n: 10 }); X.say(X.askFor()); };
        purse(X, r.purse, 's', function (i) { return [50 + (i - (m - 1) / 2) * (88 / m), 105.4]; }, 1, put)('box', 27, 73, 70, 20, 'The money box');
        for (var i = 0; i < n; i++) (function (k) { K.hot(X, 'slot' + k, sx(k), 83, 15, 17, 'Spot ' + (k + 1) + ' in the money box. Tap to take the coin out', function () { if (!d.paid[k]) { sound('no'); return; } d.paid.splice(k, 1); d.moved = d.paid.length > 0; fresh = -1; sound('tick'); }, 9); })(i);
        var brush = function (x, c, on) { var i, s = D.rect(x - 0.8, 38, 1.6, 34, '#8d93b5', 0.8); for (i = 0; i < 8; i++) s += D.oval(x, 41 + i * 4.1, 4.4 + (i % 2) * 0.7, 2.4, i % 2 ? c : P.light(c, 0.3)); return '<g ' + (on && !fx.calm ? 'class="k-shake" style="animation-iteration-count:infinite;animation-duration:.3s"' : '') + '>' + s + '</g>'; };
        return {
          draw: function () { if (!X.started()) return ''; var s = '', k, won = X.won(), show = X.teach >= 2 || X.help, pg = P.grad(['#7cc4d6', '#4892ab']), t = 0; d.paid.forEach(function (c) { t += VAL[c]; });
            s += brush(14, '#e2725b', won) + brush(54, '#4fa3c7', won) + (away ? '' : D.oval(34, 72, 15, 1.6, 'rgba(90,60,30,.25)') + (won ? toy(X, 36, 53, 0.75, 'class="k-bob"') : '') + D.pic(r.car, 34, 62, 23, won ? 'class="k-pop"' : splats ? 'class="k-shake"' : 'class="k-bob"')); if (!won) for (k = 0; k < Math.min(4, splats) * 3; k++) s += P.at([24, 45, 30, 66, 40, 27, 86, 47, 62, 33, 90, 44][k], [44, 48, 40, 44, 41, 51, 60, 55, 57, 45, 45, 38][k], 1, mud(2 + k % 3 * 0.7, 1));   // each miss: the car shakes itself like a wet dog
            if (away) s += D.oval(34, 72, 12, 1.4, '#ffffff', 'opacity=".8"'); else if (!won) s += P.at(28, 66, 1, mud(4, 2)) + P.at(41, 61, 1, mud(3.4, 2)) + P.at(35, 56, 1, mud(2.6, 1)); else for (k = 0; k < 9; k++) s += D.circ(22 + k * 3.2, 70 - (k % 3) * 1.6, 2.2, '#ffffff', 'opacity=".9"');
            // the price board
            s += D.rect(72, 50, 1.6, 22, '#8b5a34') + D.rect(83, 50, 1.6, 22, '#8b5a34') + P.plank(78, 51, 33, 17, null) + K.txt(78, 48.4, away ? 'bye bye' : 'wash', 3.6, '#7a4a2a') + K.txt(78, 55.6, away ? 'clean!' : r.price > 100 ? '$1 + ' + (r.price - 100) + '¢' : cents(r.price), r.price > 100 ? 5.4 : 7.4, '#5a2a0e');
            // the money box: one round spot for each coin
            s += pg.def + D.rect(bx - 36, 73.6, 71, 19.4, pg.url, 4, 'stroke="#2f6c82" stroke-width=".7"') + D.rect(bx - 34.4, 74.8, 67.8, 1.4, '#ffffff', 0.7, 'opacity=".4"');
            if (n < 4) s += K.txt(n > 2 ? 31 : 32.4, 82.4, 'pay', n > 2 ? 3.1 : 3.8, '#ffffff') + K.txt(n > 2 ? 31 : 32.4, 86.8, 'here', n > 2 ? 3.1 : 3.8, '#ffffff');
            for (k = 0; k < n; k++) { s += D.circ(sx(k), 83.4, 7.9, 'rgba(15,60,80,.32)', 'stroke="#d8f3fa" stroke-width=".5" stroke-dasharray="1.6 1.2"'); if (d.paid[k]) s += coin(d.paid[k], sx(k), 83.2, d.paid[k] === 'b' ? 0.78 : 1, false, k === fresh && !fx.calm ? 'class="k-pop"' : ''); }
            if (X.help && d.paid.length || won) s += tag(15, 83, t > 100 ? '$1 + ' + (t - 100) + '¢' : cents(t), t > 100 ? 21 : 14);
            s += D.rect(5, 97.4, 90, 16, 'rgba(255,253,245,.8)', 4, 'stroke="#e2725b" stroke-width=".5"'); if (show) r.purse.forEach(function (c, i) { s += tag(50 + (i - (m - 1) / 2) * (88 / m), 115.4, VAL[c] === 100 ? '100¢' : VAL[c] + '¢', 12); }); return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.paid.length >= n) return null; var need = r.ans.slice(); d.paid.forEach(function (t) { var i = need.indexOf(t); if (i >= 0) need.splice(i, 1); }); var i = r.purse.indexOf(need[0]); return i < 0 ? null : [52 + (i - (m - 1) / 2) * (88 / m), 111]; },
          miss: function () { var t = d.paid.reduce(function (a, c) { return a + VAL[c]; }, 0); splats += 1; fx.boom(st, 'splash', 34, 60, { n: 44, size: 1.4, colors: ['#8a5c38', '#6b4226'] }); fx.shake(st, 0.6); sound('toot'); X.say(t < r.price ? 'Only a drip came out. That is ' + cents(t) + '.' : 'Too much! That is ' + cents(t) + '. Try smaller.'); X.later(4600, function () { X.say(X.askFor()); }); },
          win: function () { hang(X, r.ans[0]); [0, 260, 520].forEach(function (ms) { X.sk.after(ms, function () { fx.boom(st, 'bubble', 34, 62, { n: 14, size: 1.2 }); fx.boom(st, 'splash', 34, 58, { n: 18 }); }); }); X.sk.after(1000, function () { fx.boom(st, 'star', 34, 56, { n: 18 }); }); if (!fx.calm) X.sk.after(1500, function () { away = true; X.draw(); sound('toot'); fx.boom(st, 'smoke', 46, 70, { n: 10 }); fx.fly(st, '', [34, 60], [-22, 60], { size: 30, high: 2, ms: 1100, html: '<svg viewBox="-15 -15 30 30" style="width:100%;height:100%;overflow:visible">' + toy(X, 2, -7, 0.75) + D.pic(r.car, 0, 2, 23) + '</svg>' }); }); X.say('Whoosh! Squeaky clean!'); }
        };
      }
    }
  };

  var via = function (k) { return function (a, b) { return MODES[(a.r || a).kind][k](a.r ? a : a, b); }; };
  S.shell.add('coinwash', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'morning';
    return K.build('coinwash', spec, {
      picks: ['🦆', '🐸', '🐢', '🐳', '🐙', '🦀'], pickKey: 'toys', pickLabel: 'Bring this bath toy', lines: ['Pick a bath toy!', 'Rub the muddy coin 3 times!'], intro: 'Pick a bath toy. Then rub a muddy coin!',
      host: '🦝', hostLabel: 'Raccoon, who runs the wash', emoji: '🫧', done: 'Every coin is clean!', last: 'Last wash. You can do it!', ear: true, askSize: 4.3, cheerAt: [50, 42],
      read: function (o, name) { var m = MODES[o.kind]; if (!m) fail(name + ' needs a `kind`: ' + Object.keys(MODES).join(', ')); var r = m.read(o, name); r.kind = o.kind; return r; },
      data: via('data'), say: via('say'), ask: via('ask'), action: via('action'), win: via('win'), why: via('why'), steps: via('steps'), lesson: via('lesson'), how: via('how'),
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var m = MODES[r.kind]; return m.ready ? m.ready(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 92, 3, true), lv = 3, c = 'q', hooks;
        X.play({ html: svg(coin(c, 0, 0, 1) + mud(RAD[c], 3), 9), w: 46, h: 46, x: 50, y: 66, label: 'A very muddy coin', hand: [58, 78], onTap: function (n, sp) { lv = 3 - n; sp.set({ html: svg(coin(c, 0, 0, 1) + mud(RAD[c], lv), 9), w: 46, h: 46 }); fx.boom(st, 'splash', 50, 64, { n: 22, colors: ['#8a5c38', '#6b4226', '#d7f5ff', '#ffffff'] }); fx.boom(st, 'bubble', 50, 66, { n: 10 }); } });
        hooks = MODES[X.r.kind].scene(X, V); fx.weather(st, SKY === 'snow' ? 'snow' : 'bubbles', { rate: 0.45, z: 2 });
        var draw = hooks.draw, win = hooks.win;
        hooks.begin = wake(X); hooks.draw = function () { V.set(rope(X) + (X.started() ? draw() : X.step() ? D.oval(50, 86, 20, 2.4, 'rgba(10,50,60,.28)') : D.oval(50, 86, 20, 2.4, 'rgba(10,50,60,.28)') + '<g class="k-bob">' + P.at(50, 66, 2.55, mud(RAD.q, 3)) + '</g>' + D.circ(22, 80, 4, 'rgba(255,255,255,.5)', 'stroke="#fff" stroke-width=".4"') + D.circ(79, 74, 3, 'rgba(255,255,255,.5)', 'stroke="#fff" stroke-width=".4"') + D.circ(75, 82, 4.6, 'rgba(255,255,255,.5)', 'stroke="#fff" stroke-width=".4"'))); };
        hooks.win = function () { win(); if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, ['#8fdcff', '#fff3b0', '#ff9f7a']); }); };
        return hooks;
      }
    });
  });
  // United States coin images from the United States Mint (public domain). Classic designs, so a front and a back that every pocket knows.
  /*PIC*/
})();
