/* Sidekick game shell: burger. It sits on core.js, look.js and pieces.js. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, sound = K.sound, D = K.D, P = K.P, fx = K.fx;

  /* ------------------------------------------------------------------ burger
     Paragraph Burger, for writing that hangs together. The top bun is the main sentence: an opinion, or a topic.
     Food lies on the board, and every piece carries a sentence. The child drags the pieces that belong into the burger:
     the bun rides up, the sentences lie under each other, and the burger IS the paragraph. Then it is served.

       top:   'Dogs are the best pets.'
       cards: ['Dogs play fetch with you.', 'Fish live in water.', ...]      five or six sentence cards
       fits:  [1, 3, 4]                                                       the ones that belong (counted from 1)
       trap:  [1, 2, 3]                                                       the cards picked in the known slip

     A miss plays out: what does not belong is alive. "Frogs can jump" sends a frog out of the bun, "A bus is yellow" a bus,
     and then the burger falls apart and is built again. A thin burger only falls flat. Every fed customer falls asleep at the counter, so the row grows. The game starts with play:
     pick a cook and flip the patty three times (`play: false` skips it).

     Round keys: top, cards (5 or 6), fits (2 to 4), trap, kind ('reasons' or 'facts': the word used in the lines),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), rounds (3 to 6), cooks (six emoji). */
  var INK = '#3a1d10', BX = 44, BW = 78, FLOOR = 71.4;   // the middle and the width of the burger, and the top of its bottom bun
  // what hides in a sentence that does not belong: the first word that is found jumps out
  var WILD = [['frog', '🐸', 'Ribbit!'], ['bus', '🚌', 'Beep beep!'], ['moon', '🌙', 'Whoosh!'], ['fish', '🐟', 'Blub!'], ['baker', '🍞', 'Fresh bread!'], ['dentist', '🦷', 'Say aah!'], ['carrot', '🥕', 'Crunch!'], ['banana', '🍌', 'Oops, slippery!'], ['spider', '🕷️', 'Tickle tickle!'], ['bird', '🐦', 'Tweet!'], ['snow', '❄️', 'Brrr!'], ['sun', '☀️', 'Hot hot!'], ['boat', '⛵', 'Ahoy!'], ['train', '🚂', 'Choo choo!'],
    ['park', '🌳', 'Rustle!'], ['bell', '🔔', 'Ding dong!'], ['noon', '⏰', 'Rrring!'], ['brick', '🧱', 'Clonk!'], ['lea', '🍂', 'Rustle!'], ['paper', '📄', 'Flap flap!'], ['library', '📚', 'Shhh!'], ['book', '📚', 'Thud!'], ['car', '🚗', 'Honk!'], ['shoe', '👟', 'Squeak!'], ['pan', '🍳', 'Clang!'], ['evening', '🌙', 'Whoosh!'], ['school', '🏫', 'Ding dong!'], ['cat', '🐱', 'Meow!'], ['dog', '🐶', 'Woof!'], ['apple', '🍎', 'Plop!'], ['tree', '🌳', 'Rustle!'], ['rain', '🌧️', 'Drip drop!']];
  var wild = function (t) { var s = ' ' + t.toLowerCase(), i; for (i = 0; i < WILD.length; i++) if (s.indexOf(' ' + WILD[i][0]) >= 0) return WILD[i]; return ['', '🧦', 'A sock?!']; };
  var low = function (t) { return (/^I /.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)).replace(/[.!]$/, ''); }, about = function (top) { return /^All about /.test(top) ? low(top.slice(10)) : ''; };

  // food, w wide and h high around 0, 0. The label in the middle stays pale, so a sentence can be read on it
  var FOOD = ['#79c850', '#ff6a57', '#ffc93c', '#9a5a34', '#c77dd6', '#5f9e4a'], PALE = ['#f2fbe6', '#fff0ec', '#fff8dc', '#fbeee2', '#faeefc', '#eef7e6'];
  var food = function (k, w, h) {
    var c = FOOD[k], e = P.dark(c, 0.28), a = P.grad([P.light(c, 0.3), c, P.dark(c, 0.14)]), x = -w / 2, y = -h / 2, i, s = '', n, d;
    if (k === 0 || k === 5) { n = Math.round(w / 6); d = 'M' + x + ' ' + (y + 2); for (i = 0; i < n; i++) d += 'q' + w / n / 2 + ' ' + (k ? -2 : -3.2) + ' ' + w / n + ' 0'; d += 'V' + (y + h - 2); for (i = 0; i < n; i++) d += 'q' + -w / n / 2 + ' ' + (k ? 2 : 3.2) + ' ' + -w / n + ' 0'; s = D.path(d + 'Z', a.url, 'stroke="' + e + '" stroke-width=".5"'); }
    else if (k === 2) s = D.path('M' + x + ' ' + y + 'h' + w + 'v' + (h - 2) + 'l-5 0l-3 3.4l-3 -3.4h' + -(w - 24) + 'l-3.4 4l-3.4 -4h-6.200z', a.url, 'stroke="' + e + '" stroke-width=".5"') + D.circ(x + 2.2, y + 2, 1.1, e, 'opacity=".5"') + D.circ(-x - 2.4, 1.4, 0.9, e, 'opacity=".5"');
    else s = D.rect(x, y, w, h, a.url, k === 3 ? 2.6 : h / 2.4, 'stroke="' + e + '" stroke-width=".6"') + (k === 4 ? D.rect(x + 0.9, y + 0.9, w - 1.8, h - 1.8, 'none', h / 2.8, 'stroke="#f3d9f7" stroke-width=".5"') : k === 1 ? [y + 1.1, y + h - 1.1].map(function (v) { return [-0.3, 0, 0.3].map(function (u) { return D.oval(u * w, v, 1.1, 0.5, '#ffe08a'); }).join(''); }).join('') : [-0.4, -0.1, 0.24, 0.42].map(function (u, q) { return D.oval(u * w, q % 2 ? y + 0.9 : y + h - 0.9, 1.6, 0.4, e, 'opacity=".6"'); }).join(''));
    return a.def + s;
  };
  var lines = function (t, max) { if (t.length <= max) return [t]; var w = t.split(' '), a = '', i = 0; while (i < w.length && (a + ' ' + w[i]).length <= t.length / 2 + 4) { a += (a ? ' ' : '') + w[i]; i += 1; } return [a, w.slice(i).join(' ')]; };

  K.look('burger', { world: 'wall:#ffd9b0:tiles|none|0||wood|2', host: '🧒', fx: 'chomp', art: function (p) {
    var a = P.grad(['#ffe9cf', '#ffd3a1']), n = P.grad(['#24305e', '#5b4b8a', '#ff9a76']), i, s = a.def + n.def, B = p.top + 79;
    s += D.rect(0, 0, 100, p.T, a.url); for (i = 0; i < 11; i++) s += D.rect(i * 10, B - 5, 10, 5, i % 2 ? '#e4473c' : '#fff7ec');   // a checkered edge on the counter
    // a big window on the evening town, where the burger grows up into the sky
    s += D.rect(3, 50.500, 94, 26, '#fff7ec', 2.4) + D.rect(4.600, 52, 90.800, 23, n.url, 1.6) + D.circ(84, 57, 2.6, '#fff3c4') + [11, 21, 31, 43, 56, 68, 80].map(function (x, q) { var t = 8 + (q * 5 % 7); return D.rect(x - 4, 75 - t, 8.600, t, '#3a3566', 0.4) + D.rect(x - 2, 77 - t, 1.3, 1.6, '#ffe27a') + D.rect(x + 1, 79 - t, 1.3, 1.6, '#ffe27a'); }).join('') + D.rect(0, 75, 100, 3.200, '#d98d5a');
    s += [22, 76].map(function (x) { return D.line(x, 0, x, 9, '#7a4a2a', 0.6) + D.path('M' + (x - 7) + ' 15q1 -7 7 -7t7 7z', '#e4473c') + D.oval(x, 15, 7, 1.1, '#ffe9a8'); }).join('');
    s += D.rect(0, B, 100, p.T - B, '#c98a4a') + D.rect(0, B, 100, 1.2, '#8a5a32'); for (i = 0; i < 7; i++) s += D.path('M0 ' + (B + 6 + i * 8) + 'q25 ' + (i % 2 ? 3 : -3) + ' 50 0t50 0', 'none', 'stroke="#b0733a" stroke-width=".5" opacity=".6"'); return s;
  } });

  S.shell.add('burger', function (spec) {
    return K.build('burger', spec, {
      picks: ['🧑‍🍳', '🐻', '🐷', '🦊', '🐼', '🤖'], pickKey: 'cooks', pickLabel: 'Pick this cook', lines: ['Pick a cook!', 'Flip the patty! Tap 3 times.'], intro: 'Pick a cook. Flip the patty!',
      host: '🧒', hostLabel: 'A hungry customer', emoji: '🍔', done: 'Kitchen closed. Everyone is full!', last: 'Last burger. You can do it!', cheerAt: [50, 30],
      read: function (o, name) {
        var c = o.cards, f = (o.fits || []).slice().sort(), t = (o.trap || []).slice().sort(), ok = function (l) { return l.length && l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= c.length; }); };
        if (typeof o.top !== 'string' || !Array.isArray(c) || c.length < 5 || c.length > 6) fail('burger', name + ' needs a `top` sentence and 5 or 6 `cards`');
        if (!ok(f) || f.length < 2 || f.length > 4 || !ok(t) || String(f) === String(t)) fail('burger', name + ' needs `fits` (2 to 4 cards) and a different `trap`');
        return { top: o.top, cards: c, fits: f, trap: t, word: o.kind === 'facts' ? 'fact' : 'reason' };
      },
      data: function () { return { key: '', order: [] }; }, height: 130,
      say: function (G) { return G.r.word === 'fact' ? 'Drag the facts about it into the burger. Leave the rest.' : 'Drag in the cards that say why. Leave the rest.'; },
      ask: function (G) { var a = about(G.r.top); return G.r.word === 'fact' ? (a ? 'One burger all about ' + a + ', please!' : 'One burger with facts about my topic, please!') : 'But WHY? Put the reasons in my burger!'; }, action: 'Serve it!',
      win: function (G) { return 'Yes! ' + G.r.fits.length + ' good ' + G.r.word + 's make a full burger.'; },
      why: function (G) { return G.r.word === 'fact' ? 'A fact belongs only if it tells about the topic on the top bun.' : 'A reason has to say why the opinion is true. A true sentence about something else is not a reason.'; },
      // the words of the opening example (how: what to do) and of "Let's do one together" (lesson: why it works)
      how: function (G) { var r = G.r, f = r.word === 'fact'; return [f ? 'Read the top bun first. That is the topic.' : 'Read the top bun first. That is what I think.', { at: 1, say: f ? 'Drag in each card that tells about it.' : 'Drag in each card that says WHY.' }, { at: r.fits.length, say: 'The other cards stay on the board.' }]; },
      lesson: function (G) {
        var r = G.r, yes = r.cards[r.fits[0] - 1], no = r.cards[r.trap.concat(r.cards.map(function (c, i) { return i + 1; })).filter(function (v) { return r.fits.indexOf(v) < 0; })[0] - 1], a = about(r.top);
        if (r.word === 'fact') return ['The topic is ' + (a || 'on the top bun') + '. Is the card about that?', { at: 1, say: '“' + yes + '” Yes! In it goes.' }, { at: r.fits.length, say: '“' + no + '” True, but not about ' + (a || 'the topic') + '. Out!' }];
        return ['Say the bun, then “because”, then a card.', { at: 1, say: '“Because ' + low(yes) + '.” Yes, that is why!' }, { at: r.fits.length, say: '“Because ' + low(no) + '”? No! That one stays out.' }];
      },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.fits).map(function (v) { return { drag: 'c' + v, to: 'bun' }; }); },
      check: function (r, d) { return d.key === r.fits.join(','); }, trap: function (r, d) { return d.key === r.trap.join(','); }, ready: function (r, d) { return d.order.length > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 106, 3), cards = [], backs = [], fresh = -1, jump = false, flat = false, lit = -1, mood = 'happy', ghost = null, reason = r.word === 'reason';   // ghost: what is still to be seen of a burger that is falling apart
        var free = function () { return X.started() && !X.won() && !X.busy; }, at = function (i) { return [26.2 + (i % 2) * 47.600, 90 + Math.floor(i / 2) * 15.4]; }, lh = function () { return Math.min(7.6, 29.5 / Math.max(1, (ghost || d.order).length)); }, ly = function (k) { return FLOOR - lh() * (k + 0.5); };   // layer k, counted from the bottom
        var row = function (k) { return d.order.length - 1 - k; };   // the paragraph is read from the top, so what came first lies on top
        var talk = function () { X.wave += 1; X.say(X.askFor()); mood = 'happy'; flat = jump = false; ghost = null; };
        // a hot patty for the warm-up
        X.play({ html: '<svg viewBox="-30 -20 60 40" style="width:100%;height:100%">' + D.oval(0, 8, 27, 9, '#2c2f3f') + D.oval(0, 6.4, 25, 7.6, '#454a62') + D.oval(0, 3.6, 15, 5.8, '#5f3219') + D.oval(0, 2, 15, 5.6, '#9a5a34') + D.oval(-3, 1, 6, 1.6, '#b97748', 'opacity=".8"') + D.rect(25, 4.6, 6, 3, '#7a4a2a', 1.4) + '</svg>', w: 60, h: 40, x: 50, y: 64, label: 'The patty', hand: [57, 70], onTap: function (n, sp) { sp.turn(n * 180 * 2); fx.fly(st, '', [50, 60], [50, 60], { html: '<svg viewBox="-16 -8 32 16">' + D.oval(0, 1.600, 15, 5.8, '#5f3219') + D.oval(0, 0, 15, 5.6, '#9a5a34') + '</svg>', size: 26, high: 22, ms: 460, spin: 360 }); fx.boom(st, 'smoke', 50, 56, { n: 8 + n * 5 }); fx.shake(st, 0.4 * n); if (n === 3) fx.boom(st, 'ember', 50, 62, { n: 26 }); } });
        var bun = st.zone({ id: 'bun', x: 3, y: 25, w: 82, h: 53, look: 'ghost', showLabel: false, label: 'The burger', layout: 'free', accepts: 'food', onDrop: function (sp) { sp.home(); if (!free() || d.order.indexOf(sp.value) >= 0) return; talk(); d.order.push(sp.value); d.moved = true; fresh = sp.value; sound('pop'); fx.boom(st, 'dust', BX, ly(row(d.order.length - 1)), { n: 8, size: 0.7, colors: ['#ffffff', PALE[sp.value]] }); X.draw(); } }); bun.el.style.boxShadow = 'none';
        r.cards.forEach(function (t, i) {
          var p = at(i), html = '<svg viewBox="-23.500 -7.500 47 15" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">' + D.rect(-22, -5.4, 45, 13.200, 'rgba(70,30,10,.28)', 4) + food(i, 45.500, 13.600) + D.rect(-20.8, -4.900, 41.600, 9.800, PALE[i], 2) + '</svg><div style="position:relative;width:39cqw;height:100%;margin:0 auto;display:grid;place-items:center;text-align:center;font:600 ' + (t.length > 34 ? 3.500 : 3.800) + 'cqw/1.1 Fredoka,sans-serif;color:' + INK + '">' + t + '</div>';
          cards.push(X.g(st.sprite({ id: 'c' + (i + 1), html: html, w: 46, h: 14, x: p[0], y: p[1], z: 12, drag: true, kind: 'food', value: i, label: 'Food: ' + t })));
          backs.push(X.g(st.sprite({ id: 'b' + (i + 1), html: '<div class="lk-hot"></div>', w: 46, h: 14, x: p[0], y: p[1], z: 6, hidden: true, label: 'Take this one out again: ' + t, tap: X.act(function () { talk(); d.order = d.order.filter(function (v) { return v !== i; }); d.moved = d.order.length > 0; fresh = -1; sound('tick'); }) })));
        });
        // a sentence in the burger can be tapped: it goes back to the board
        K.touch(st, { x: 5, y: 40, w: 78, h: 32, z: 9, on: function () { return free() && d.order.length > 0 && !st.picked; }, tap: function (x, y) { for (var k = 0; k < d.order.length; k++) if (Math.abs(y - ly(row(k))) < lh() / 2 && Math.abs(x - BX) < BW / 2) return 'b' + (d.order[k] + 1); return null; } });
        var guest = function (i) { return [['#4cc9f0', 0], ['#ff8fab', 1], ['#80c95b', 3], ['#ffb347', 2], ['#b388eb', 0], ['#ff7f6b', 3]][i % 6]; };
        return {
          draw: function () {
            var s = '', i, k, L = ghost || d.order, n = L.length, h = lh(), top = FLOOR - n * h, g = guest(X.index), b = P.grad(['#ffcf8a', '#f0a14b', '#d67f2f']), won = X.won(), tl = lines(r.top, 25), ts = Math.min(5, 60 / Math.max(tl[0].length, (tl[1] || '').length) / 0.54); if (!X.started()) { V.set(''); return; }
            // everybody who ate sleeps at the counter
            for (i = 0; i < X.index; i++) s += '<g class="k-bob" style="animation-duration:3s;animation-delay:-' + i * 0.6 + 's">' + P.monster(94.5 - (i % 2) * 5, 34 + i * 6.4, 0.42, guest(i)[0], 'sleep', guest(i)[1]) + '</g>';
            s += '<g class="' + (won ? 'k-bob' : '') + '" style="animation-duration:.6s">' + P.monster(92, 75.500, won ? 0.98 : 0.86, g[0], won ? (lit >= n - 1 ? 'happy' : 'chew') : mood, g[1]) + '</g>';
            // the plate and the bottom bun
            s += D.oval(BX, 78, 43.500, 2.800, '#d9c3b0') + D.oval(BX, 77.200, 43.500, 2.600, '#ffffff') + b.def + D.path('M4.5 ' + FLOOR + 'h79v1.600q0 4 -5 4h-69q-5 0 -5 -4z', b.url, 'stroke="#a85f22" stroke-width=".5"');
            for (k = n - 1; k >= 0; k--) { i = L[k]; var y = ly(n - 1 - k), t = r.cards[i], z = Math.min(4.100, 70 / t.length / 0.52, h * 0.58);
              s += '<g transform="translate(' + BX + ' ' + y + ')"><g class="' + (i === fresh ? 'k-pop' : ghost ? 'k-shake' : '') + '" style="transform-box:fill-box;transform-origin:50% 100%">' + food(i, BW, h - 0.3) + D.rect(-BW / 2 + 2.400, -h / 2 + 1.100, BW - 4.800, h - 2.400, won && k <= lit ? '#ffffff' : PALE[i], 1.4) + K.txt(0, z * 0.33 - 0.1, t, z, INK) + '</g></g>'; }
            // the top bun rides on what is in the burger. It carries the sentence that all the others belong to
            s += '<g transform="translate(0 ' + (top - (jump ? 7 : 0)) + ')' + (flat ? ' rotate(-5 ' + BX + ' 0)' : '') + '" style="transition:transform .25s cubic-bezier(.3,1.500,.5,1)">' + D.path('M4 0C3 -9 16 -14.6 44 -14.600S85 -9 84 0Z', b.url, 'stroke="#a85f22" stroke-width=".5"') + D.path('M14 -8.6q10 -4.200 25 -4.400', 'none', 'stroke="#ffe7bd" stroke-width="1.400" opacity=".8"') + [[24, -11.800, 20], [33, -13, -10], [55, -13, 14], [64, -11.900, -20], [73, -9.200, 24], [15.500, -8.600, -30]].map(function (q) { return '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="1.100" ry=".6" fill="#fff3d0" transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"/>'; }).join('');
            tl.forEach(function (t, j) { s += K.txt(BX, (tl.length > 1 ? (reason ? -7.900 : -6.500) : reason ? -4.900 : -3.900) + j * (reason ? 4.200 : 4.700), t, reason && tl.length > 1 ? Math.min(4.300, ts) : ts, INK); }); s += '</g>';
            if (reason && n) s += '<g transform="translate(' + BX + ' ' + (top - (jump ? 7 : 0)) + ')">' + D.rect(-11, -2.100, 22, 4.200, '#e4473c', 2.1) + K.txt(0, 1.200, 'because', 3.500, '#ffffff') + '</g>';
            if (won) s += D.line(BX + 26, top - 20, BX + 26, top - 8, '#c98a4a', 0.8) + D.rect(BX + 26.4, top - 20.4, 9.600, 7.200, '#fff7ec', 1, 'stroke="#e4473c" stroke-width=".5"') + D.pic(X.pick(), BX + 31.200, top - 16.800, 6.400);
            if (!n) s += '<g class="k-bob">' + D.rect(BX - 23, 47.400, 46, 6.800, '#fff7ec', 3.400, 'opacity=".94"') + K.txt(BX, 52.200, '▼ drop food here ▼', 4, '#8a3b12') + '</g>';
            V.set(s);
            // the board: food that is in the burger leaves its place open
            r.cards.forEach(function (t, j) { var on = L.indexOf(j) >= 0; if (X.started()) { if (on) { cards[j].hide(); backs[j].show(); } else { cards[j].show(); backs[j].hide(); } } backs[j].set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border:.5cqw dashed rgba(255,246,224,.75);border-radius:4cqw;background:rgba(90,45,15,.18);display:grid;place-items:center;font:600 3.6cqw/1 Fredoka,sans-serif;color:#fff3dc">in the burger ↩</div>', w: 46, h: 14 }); });
            d.key = d.order.map(function (v) { return v + 1; }).sort().join(',');
          },
          point: function () {
            if (ghost || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null;
            var off = d.order.filter(function (v) { return r.fits.indexOf(v + 1) < 0; })[0], miss = r.fits.filter(function (v) { return d.order.indexOf(v - 1) < 0; })[0], p = off != null ? at(off) : miss ? at(miss - 1) : null; return p ? [p[0] + 6, p[1] + 7] : null;
          },
          miss: function () {
            var bad = d.order.filter(function (v) { return r.fits.indexOf(v + 1) < 0; }), left = r.fits.length - (d.order.length - bad.length), a = about(r.top); mood = bad.length ? 'wow' : 'sad'; fresh = -1;
            if (bad.length) {
              jump = true; fx.shake(st, 1); sound('toot');
              bad.forEach(function (v, q) { var w = wild(r.cards[v]), y = ly(row(d.order.indexOf(v))); fx.fly(st, w[1], [BX, y], [q % 2 ? -8 : 108, 118], { size: 17, high: 46, ms: 1500, spin: q % 2 ? -360 : 360 }); fx.note(st, q % 2 ? 26 : 60, 42 - q * 8, w[2], '#ff5d3c'); fx.boom(st, 'smoke', BX, y, { n: 12 }); });
              ghost = d.order.filter(function (v) { return bad.indexOf(v) < 0; }); d.order = []; d.moved = false;
              var mine = ghost; X.sk.after(fx.calm ? 60 : 1500, function () { if (ghost !== mine || X.won()) return; ghost = null; if (mine.length) { sound('chop'); fx.shake(st, 1.2); fx.boom(st, 'dust', BX, FLOOR, { n: 18 }); } X.draw(); st.changed(); });
              X.say(X.solo ? 'Hey! Something jumped out of my burger!' : '“' + r.cards[bad[0]] + '” That ' + (r.word === 'fact' ? 'is not about ' + (a || 'my topic') : 'does not say why') + '!');
            } else { flat = true; fx.boom(st, 'dust', BX, FLOOR, { n: 14 }); X.say(X.solo ? 'So thin! My tummy still growls.' : 'So thin! ' + left + ' more ' + r.word + (left === 1 ? '' : 's') + ' will fit.'); }
            X.sk.after(700, function () { if (!X.won()) { jump = false; X.draw(); } }); X.later(5000, function () { mood = 'happy'; flat = false; X.say(X.askFor()); });
          },
          win: function () {
            var n = d.order.length, k; flat = jump = false; fresh = -1; lit = fx.calm ? n : -1; X.say(['Yum! Every bite fits the bun.', 'I could read this burger all day!', 'Mmm, not one odd bite.', 'My tummy says thank you.', 'Best burger in town!'][X.index % 5]);
            for (k = 0; k < n && !fx.calm; k++) (function (q) { X.sk.after(250 + q * 320, function () { lit = q; sound('ding'); fx.boom(st, 'spark', 14 + q * 20, ly(row(q)), { n: 10 }); X.draw(); }); })(k);
            X.sk.after(300 + n * 320, function () { sound('toot'); fx.note(st, 86, 56, 'Buuurp!', '#ff5d3c'); fx.shake(st, 0.8); fx.boom(st, 'confetti', 88, 62, { n: 30 }); }); if (X.index === X.total - 1) fx.finale(X, ['#ffcf5c', '#e4473c', '#79c850', '#ffffff']);
          }
        };
      }
    });
  });
})();
