/* Sidekick game shell: kitchen. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, isNum = K.isNum, nice = K.nice, mix = K.mix, chip = K.chip, tile = K.tile, subset = K.subset;

  /* ------------------------------------------------------------------ kitchen
     Order up. A customer orders an amount of a dish. The dish is cut into equal parts, the child covers
     some of them and presses Serve. The child picks what to cook: pizza (a circle of slices), smoothie
     (a jar filled to a mark) or cake (a tray of pieces). The dish changes the food, the words and the
     picture. It never changes the math: every dish is `parts` equal parts with `ans` of them covered.

     Game keys:  title, emoji, premise, outro, hint or hints, tag, guests (emoji), rounds (3 to 6), and
                 dishes: which of 'pizza', 'smoothie', 'cake' the child may pick. Default all three.
                 One dish means no picker.
     Round keys: order [a, b] (the amount asked for: shown as a fraction and drawn on the order), parts
                 (how many equal parts the dish is cut into, 2 to 10), ans and trap (how many parts to cover),
                 why, win, say, hint or hints, tag, ask (your own order sentence, or one per dish).
                 The last round is the solo order and may be { alt: [ {order, parts, ans, trap}, ... ] }. */
  function kitchen(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('kitchen', 'needs 3 to 6 rounds, got ' + rounds.length);
    var ALL = ['pizza', 'smoothie', 'cake'];
    var menu = ALL.filter(function (d) { return !Array.isArray(spec.dishes) || spec.dishes.indexOf(d) >= 0; });
    if (!menu.length) fail('kitchen', '`dishes` must name pizza, smoothie or cake');
    var total = rounds.length, tally = [], used = [], dish = menu.length === 1 ? menu[0] : null, held = null;   // the dish stays picked from one order to the next
    var guests = Array.isArray(spec.guests) && spec.guests.length ? spec.guests : ['🐰', '🐻', '🐸', '🦉', '🐷', '🐶'];
    var frac = function (a, b) { return '{' + a + '/' + b + '}'; };
    var DISH = {
      pizza: { icon: '🍕', name: 'Pizza', ask: function (f) { return 'Pepperoni on ' + f + ' of the pizza, please!'; }, live: 'has pepperoni', start: 'Tap a slice to add pepperoni.', part: 'Slice' },
      smoothie: { icon: '🥤', name: 'Smoothie', ask: function (f) { return 'Fill the blender ' + f + ' full, please!'; }, live: 'full', start: 'Tap the berry to pour some in.', part: 'Pour' },
      cake: { icon: '🎂', name: 'Cake', ask: function (f) { return 'Frost ' + f + ' of the cake, please!'; }, live: 'is frosted', start: 'Tap a piece to frost it.', part: 'Piece' }
    };
    var CX = 50, CY = 71, R = 25, INK = '#054a29', fx = function (v) { return Number(v).toFixed(2); };

    // ---- drawing. Each dish is drawn from its parts, so the big dish and the little picture on the order always agree.
    var rad = function (deg) { return deg * Math.PI / 180; };
    var at = function (r, deg) { return [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))]; };
    function sector(r, a0, a1) {
      if (a1 - a0 >= 359.9) return 'M' + r + ' 0A' + r + ' ' + r + ' 0 1 1 ' + (-r) + ' 0A' + r + ' ' + r + ' 0 1 1 ' + r + ' 0Z';
      var p = at(r, a0), q = at(r, a1);
      return 'M0 0L' + fx(p[0]) + ' ' + fx(p[1]) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + fx(q[0]) + ' ' + fx(q[1]) + 'Z';
    }
    // one pizza slice, drawn around the middle of the pizza. Slices start at the top and go round like a clock.
    function slice(i, n, r, on, live) {
      var a0 = -90 + i * 360 / n, a1 = a0 + 360 / n, span = a1 - a0, cut = ' stroke="#fff7e6" stroke-width="' + fx(r * 0.035) + '" stroke-linejoin="round"';
      var out = '<path d="' + sector(r, a0, a1) + '" fill="#d98f3c"' + cut + (live ? ' style="pointer-events:auto;cursor:pointer"' : '') + '/>'
        + '<path d="' + sector(r * 0.85, a0, a1) + '" fill="' + (on ? '#ffc53d' : '#ffe39a') + '"' + cut + '/>';
      if (!on) return out;
      var size = Math.min(0.1 * r, 0.38 * r * Math.sin(rad(Math.min(90, span / 2))) * 0.78);
      [[0.38, Math.max(1, Math.round(span / 80))], [0.66, Math.max(1, Math.round(span / 45))]].forEach(function (ring) {
        for (var k = 0; k < ring[1]; k++) {
          var c = at(r * ring[0], a0 + span * (k + 0.5) / ring[1]);
          out += '<circle cx="' + fx(c[0]) + '" cy="' + fx(c[1]) + '" r="' + fx(size) + '" fill="#d6453c" stroke="#a82c27" stroke-width="' + fx(size * 0.18) + '"/>'
            + '<circle cx="' + fx(c[0] - size * 0.3) + '" cy="' + fx(c[1] - size * 0.3) + '" r="' + fx(size * 0.2) + '" fill="#f08a7e"/>';
        }
      });
      return out;
    }
    // the smallest box around a slice. Its middle is always inside the slice, which is where a tap lands.
    function sliceBox(i, n, r) {
      var a0 = -90 + i * 360 / n, a1 = a0 + 360 / n, xs = [0, at(r, a0)[0], at(r, a1)[0]], ys = [0, at(r, a0)[1], at(r, a1)[1]];
      for (var q = Math.ceil(a0 / 90) * 90; q <= a1; q += 90) { xs.push(at(r, q)[0]); ys.push(at(r, q)[1]); }
      var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys);
      return { x: x0, y: y0, w: Math.max.apply(null, xs) - x0, h: Math.max.apply(null, ys) - y0 };
    }
    // one piece of cake, seen from above
    function piece(x, y, w, h, on) {
      var m = Math.min(w, h), out = '<rect x="' + fx(x) + '" y="' + fx(y) + '" width="' + fx(w) + '" height="' + fx(h) + '" rx="' + fx(m * 0.14) + '" fill="#e2ad66" stroke="#a86a34" stroke-width="' + fx(m * 0.05) + '"/>'
        + '<rect x="' + fx(x + m * 0.1) + '" y="' + fx(y + m * 0.1) + '" width="' + fx(w - m * 0.2) + '" height="' + fx(h - m * 0.2) + '" rx="' + fx(m * 0.1) + '" fill="' + (on ? '#ff9cc2' : '#fbe6bd') + '"/>';
      if (!on) return out;
      [[0.24, 0.24, '#ffffff'], [0.74, 0.2, '#ffe066'], [0.3, 0.76, '#7fd8b5'], [0.76, 0.72, '#ffffff'], [0.52, 0.16, '#6ec3f4'], [0.2, 0.52, '#ffe066'], [0.8, 0.46, '#7fd8b5'], [0.52, 0.84, '#6ec3f4']].forEach(function (s, k) {
        var sx = x + w * s[0], sy = y + h * s[1];
        out += '<rect x="' + fx(sx - m * 0.07) + '" y="' + fx(sy - m * 0.025) + '" width="' + fx(m * 0.14) + '" height="' + fx(m * 0.05) + '" rx="' + fx(m * 0.025) + '" fill="' + s[2] + '" transform="rotate(' + (k * 47) + ' ' + fx(sx) + ' ' + fx(sy) + ')"/>';
      });
      return out + '<circle cx="' + fx(x + w / 2) + '" cy="' + fx(y + h / 2) + '" r="' + fx(m * 0.13) + '" fill="#d6453c" stroke="#a82c27" stroke-width="' + fx(m * 0.03) + '"/>'
        + '<circle cx="' + fx(x + w / 2 - m * 0.04) + '" cy="' + fx(y + h / 2 - m * 0.04) + '" r="' + fx(m * 0.035) + '" fill="#f08a7e"/>';
    }
    // the blender jar, 28 wide and 54 tall, with a mark for every part. `level` draws the smoothie in (the little picture only).
    function jar(n, level) {
      var out = '', k, y, top = 50 - 44 * level / n;
      if (level > 0) out += '<path d="M2.8 ' + fx(top) + 'H25.2V47.4Q25.2 49.3 23.2 49.3H4.8Q2.8 49.3 2.8 47.4Z" fill="#f0679e"/>';
      out += '<rect x="2" y="6" width="24" height="44" rx="3" fill="rgba(255,255,255,.24)" stroke="' + K.LINE + '" stroke-width="1"/>';
      for (k = 1; k < n; k++) {
        y = fx(50 - 44 * k / n);
        out += '<line x1="2.5" x2="25.5" y1="' + y + '" y2="' + y + '" stroke="rgba(5,74,41,.3)" stroke-width=".45"/><line x1="2" x2="8.5" y1="' + y + '" y2="' + y + '" stroke="' + K.LINE + '" stroke-width=".9"/>';
      }
      return '<svg viewBox="0 0 28 54">' + out + '<rect x=".5" y="1.2" width="27" height="5.6" rx="2" fill="' + INK + '"/><rect x="10" y="-.6" width="8" height="3" rx="1.2" fill="' + INK + '"/><rect x="4" y="49.4" width="20" height="4" rx="1.6" fill="' + INK + '"/></svg>';
    }
    // the little picture on the order: the same dish cut into b parts with a of them covered
    function picture(d, a, b) {
      var out = '', i;
      if (d === 'smoothie') return jar(b, a).replace('viewBox="0 0 28 54"', 'viewBox="-13 0 54 54"');   // a square frame, so it sits in the order like the others
      if (d === 'pizza') { for (i = 0; i < b; i++) out += slice(i, b, 10, i < a, false); return '<svg viewBox="-11 -11 22 22"><circle r="10.8" fill="#fff7e6"/>' + out + '</svg>'; }
      for (i = 0; i < b; i++) out += piece(0.5 + i * 21 / b, 5, 21 / b, 12, i < a);
      return '<svg viewBox="0 0 22 22">' + out + '</svg>';
    }
    var card = function (name) {
      return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;padding-bottom:2.4cqw;font-family:Fredoka,sans-serif;font-weight:600;font-size:4.6cqw;color:' + INK
        + ';background:#ffffff;border:.5cqw solid ' + K.EDGE + ';border-radius:4.5cqw;box-shadow:0 1.1cqw 0 ' + K.EDGE + ';cursor:pointer">' + name + '</div>';
    };

    function shape(o, name, solo) {
      var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
      if (!whole(o.parts) || o.parts < 2 || o.parts > 10) fail('kitchen', name + ' needs `parts` from 2 to 10');
      if (!whole(o.ans) || o.ans < 1 || o.ans > o.parts) fail('kitchen', name + ' needs `ans` from 1 to `parts`');
      if (!whole(o.trap) || o.trap < 1 || o.trap > o.parts || o.trap === o.ans) fail('kitchen', name + ' needs a `trap` from 1 to `parts` that is not the answer');
      if (solo && o.ans < 2) fail('kitchen', name + ' can be won with one lucky tap: use an answer of 2 parts or more');
      if (o.order != null && !(Array.isArray(o.order) && whole(o.order[0]) && whole(o.order[1]) && o.order[0] >= 1 && o.order[1] >= o.order[0] && o.order[1] <= 12)) fail('kitchen', name + ' has an `order` that is not [a, b]');
      if (o.order == null && o.ask == null) fail('kitchen', name + ' needs an `order` like [1, 2], or an `ask` sentence');
      if (o.order != null && o.ask == null && o.order[0] * o.parts !== o.ans * o.order[1]) fail('kitchen', name + ': ' + o.order[0] + '/' + o.order[1] + ' of ' + o.parts + ' parts is not ' + o.ans + ' parts');
    }

    // demo: the same kind of round for the example that opens the game and for "Let's do one together". Nothing in it is counted
    function build(o, index, solo, name, demo) {
      if (!demo) used[index] = o;
      shape(o, name, solo);
      var n = o.parts, ans = o.ans, trap = o.trap, order = o.order || null, F = order ? frac(order[0], order[1]) : 'the order';
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('kitchen', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip'), onServe = null, onMissed = null;
      var made = function (stage) { var g = stage.get('guest'); return g ? g.data.made : 0; };
      // one way to make `count` parts. Each order is cooked as the next dish on the menu, so the robot cooks every dish.
      var path = function (count) {
        var want = demo ? dish || menu[0] : menu[index % menu.length], steps = [], k;
        if (!demo && dish !== want) steps.push({ tap: 'tab-' + want });
        if (want === 'smoothie') steps.push({ tap: 'pour', times: count });
        else for (k = 0; k < count; k++) steps.push({ tap: 'p' + k });
        return steps;
      };

      // what a tutor would say: how many of the small parts fit in one big part, and then how many of those
      var tell = function () {
        var a = order[0], b = order[1], k = n / b, d = dish || menu[0], u = d === 'pizza' ? ' slice' : d === 'cake' ? ' piece' : ' pour', us = function (v) { return v + u + (v === 1 ? '' : 's'); };
        return [F + ' means ' + b + ' equal parts. We want ' + a + ' of them.', { at: 1, say: us(n) + (d === 'smoothie' ? ' fill the jar' : ' in all') + ', so each part is ' + us(k) + '.' }, { at: 99, say: a === 1 ? us(ans) + '. The same amount, just smaller ' + (d === 'smoothie' ? 'pours!' : 'pieces!') : a + ' parts of ' + k + ' is ' + us(ans) + '. The same amount!' }];
      };
      return {
        askNow: function () { return o.ask == null ? DISH[dish || menu[0]].ask(F) : typeof o.ask === 'object' ? str(o.ask[dish || menu[0]]) : str(o.ask); }, comeBack: function () { this.back = !!(held ? held.dish : dish); },
        how: ['The little picture is the order. That much, please!', { at: 1, say: 'Our food is cut smaller. Cover the same amount.' }], lines: order && n % order[1] === 0 ? tell() : null,
        id: 'order' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Serve!', scene: o.scene || spec.scene || 'kitchen', height: 112,
        say: o.say || (solo ? 'Last order, all by yourself. Make the amount, then press Serve.'
          : index === 0 ? (menu.length > 1 ? 'Pick what to cook. Then make the amount on the order and press Serve.' : 'Make the amount on the order, then press Serve.')
          : 'A new order! Make the same amount, then press Serve.'),
        hints: hints.slice(0, 3), win: solo ? '' : str(o.win || (order ? 'Just right! ' + F + ' is ' + frac(ans, n) + '.' : 'Just right!')),

        setup: function (stage, sk) {
          // the example cooks the dish that is picked, or pizza, and then gives the choice back to the child
          if (demo) { if (!held) held = { dish: dish }; if (!dish) dish = menu[0]; } else if (held) { dish = held.dish; held = null; }
          var on = [], things = [], opener = [], tabs = {}, won = false, wave = 0, seen = 0, guide = null, k;
          var count = function () { return on.filter(Boolean).length; };
          var drop = function (sp) { if (sp) sp.remove(); };
          var orderText = function () { var a = o.ask; return a == null ? DISH[dish].ask(F) : typeof a === 'object' ? str(a[dish]) : str(a); };

          // the scoreboard: a star for every order that was right the first time
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🍽️' : '⚪', size: 4.2, x: 96.4 - (total - 1 - k) * 5.6, y: 6.6, label: 'Order ' + (k + 1) });
          // the customer and the order
          var guest = stage.sprite({ id: 'guest', emoji: guests[index % guests.length], size: 13, x: 12, y: 29, z: 6, float: true, label: 'The customer', data: { made: 0 } });
          stage.block({ x: 23, y: 15.6, w: 75, h: 26.4, color: 'white', border: 'border', round: 3.6, z: 2 });
          var ask = stage.label({ id: 'ask', text: '', x: 48.5, y: 28.8, w: 45, size: 4.3, z: 3 });
          var pic = stage.sprite({ id: 'pic', html: '', w: 22, h: 22, x: 85.6, y: 28.8, z: 3, label: 'The order' });
          var mood = stage.sprite({ emoji: '💭', size: 5.4, x: 19.5, y: 19.5, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var mouse = stage.sprite({ emoji: '🐭', size: 6, x: 94, y: 118, z: 4 });
          sk.every(5200, function () { if (won) return; mouse.moveTo(94, 101); sk.after(1300, function () { mouse.moveTo(94, 118); }); });
          var live = stage.label({ id: 'live', text: '', x: 50, y: 106.2, size: 4.1, card: true, z: 3 });
          var liquid = stage.block({ id: 'liquid', x: 38.7, y: 94, w: 22.6, h: 0, color: '#f0679e', round: 1.4, z: 6 });

          var clearGuide = function () { drop(guide); guide = null; };
          // every move lands here: the count, the words under the dish and the customer all follow it
          var touched = function () {
            wave += 1; clearGuide(); guest.data.made = count(); feel(count() ? '👀' : '💭');
            if (dish) { ask.set(orderText()); live.set(count() ? frac(count(), n) + ' ' + DISH[dish].live : DISH[dish].start); }
          };
          var paintTabs = function () { menu.forEach(function (d) { if (tabs[d]) tabs[d].set({ html: chip(d === dish), w: 13, h: 10.6 }); }); };

          var cook = function () {
            var i;
            things.forEach(drop); things = []; on = []; for (i = 0; i < n; i++) on.push(false);
            liquid.set({ y: 94, h: 0 });
            if (dish === 'pizza') {
              things.push(stage.sprite({ html: '<svg viewBox="-30 -30 60 60"><circle r="29.2" fill="#fffdf7" stroke="#e3d7bd" stroke-width="1"/><circle r="26.6" fill="none" stroke="#efe6d2" stroke-width=".8"/></svg>', w: 60, h: 60, x: CX, y: CY, z: 4 }));
              for (i = 0; i < n; i++) (function (i) {
                var b = sliceBox(i, n, R), draw = function (lit) { return '<svg viewBox="' + [fx(b.x - 0.5), fx(b.y - 0.5), fx(b.w + 1), fx(b.h + 1)].join(' ') + '">' + slice(i, n, R, lit, true) + '</svg>'; };
                var sp = stage.sprite({ id: 'p' + i, html: draw(false), w: b.w + 1, h: b.h + 1, x: CX + b.x + b.w / 2, y: CY + b.y + b.h / 2, z: 10, kind: 'part', label: 'Slice ' + (i + 1),
                  tap: function (s) { on[i] = !on[i]; s.set({ html: draw(on[i]), w: b.w + 1, h: b.h + 1 }).pop(); touched(); } });
                sp.el.style.pointerEvents = 'none';   // the slice takes the tap, not the square box around it
                things.push(sp);
              })(i);
            } else if (dish === 'cake') {
              var cols = n <= 8 ? n : Math.ceil(n / 2), rows = n <= 8 ? 1 : 2, pw = 84 / cols, ph = rows === 1 ? 27 : 15, top = CY - rows * ph / 2;
              things.push(stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;border-radius:3cqw;background:#fffdf7;border:.6cqw solid #e3d7bd"></div>', w: 91, h: rows * ph + 7, x: 50, y: CY, z: 4 }));
              for (i = 0; i < n; i++) (function (i) {
                var draw = function (lit) { return '<svg viewBox="0 0 ' + fx(pw) + ' ' + fx(ph) + '">' + piece(0.3, 0.3, pw - 0.6, ph - 0.6, lit) + '</svg>'; };
                things.push(stage.sprite({ id: 'p' + i, html: draw(false), w: pw, h: ph, x: 8 + (i % cols + 0.5) * pw, y: top + (Math.floor(i / cols) + 0.5) * ph, z: 10, kind: 'part', label: 'Piece ' + (i + 1),
                  tap: function (s) { on[i] = !on[i]; s.set({ html: draw(on[i]), w: pw, h: ph }).pop(); touched(); } }));
              })(i);
            } else {
              var level = function () { var c = count(); liquid.set({ y: 94 - 44 * c / n, h: 44 * c / n }); };
              var pour = function () {
                var c = count(); if (c >= n) { glass.shake(); return; }
                on[c] = true; level(); touched();
                var berry = stage.sprite({ emoji: '🍓', size: 6, x: 84, y: 62, z: 20 }); berry.moveTo(CX, 51); sk.after(340, function () { berry.remove(); });
              };
              var less = function () { var c = count(); if (c <= 0) { glass.shake(); return; } on[c - 1] = false; level(); touched(); };
              var glass = stage.sprite({ id: 'jar', html: jar(n, 0), w: 28, h: 54, x: CX, y: CY, z: 8, kind: 'part', label: 'The blender', tap: pour });
              things.push(glass);
              things.push(stage.sprite({ id: 'pour', html: chip(true, true), w: 18, h: 18, x: 84, y: 62, z: 9, label: 'Pour one part in', tap: pour }).badge('+'));
              things.push(stage.sprite({ emoji: '🍓', size: 9.5, x: 84, y: 62, z: 10 }));
              things.push(stage.sprite({ id: 'less', html: chip(false, true), w: 12.6, h: 12.6, x: 84, y: 86, z: 9, label: 'Take one part out', tap: less }));
              things.push(stage.sprite({ text: '−', plain: true, size: 8, color: 'forest', x: 84, y: 85.4, z: 10 }));
              things.push(stage.sprite({ emoji: '🍌', size: 9, x: 15, y: 88, z: 5, turn: -20 }));
              things.push(stage.sprite({ emoji: '🍓', size: 7, x: 24, y: 93, z: 5 }));
            }
            pic.set({ html: order ? picture(dish, order[0], order[1]) : '', w: 22, h: 22 });
            paintTabs(); touched();
          };
          var choose = function (d) {
            if (won || (dish === d && things.length)) return;
            dish = d; opener.forEach(drop); opener = []; cook(); guest.pop();
          };

          if (menu.length > 1) menu.forEach(function (d, i) {
            tabs[d] = stage.sprite({ id: 'tab-' + d, html: chip(false), w: 13, h: 10.6, x: 9 + i * 14.6, y: 6.6, z: 5, label: 'Cook ' + DISH[d].name.toLowerCase(), tap: function () { choose(d); } });
            stage.sprite({ emoji: DISH[d].icon, size: 6.6, x: 9 + i * 14.6, y: 6.4, z: 6 });
          });
          if (dish) cook();
          else {
            // nothing is cooking yet: the child chooses the dish
            ask.set('I am so hungry! What are you cooking today?'); live.set('Pick one to start cooking.');
            opener.push(stage.sprite({ text: 'What are we cooking?', plain: true, size: 5.6, color: 'forest', x: 50, y: 52, z: 5 }));
            menu.forEach(function (d, i) {
              var x = menu.length === 3 ? 19 + i * 31 : 33 + i * 34;
              opener.push(stage.sprite({ id: 'pick-' + d, html: card(DISH[d].name), w: 27, h: 34, x: x, y: 77, z: 10, label: 'Cook ' + DISH[d].name.toLowerCase(), tap: function () { choose(d); } }));
              opener.push(stage.sprite({ emoji: DISH[d].icon, size: 14, x: x, y: 73, z: 11 }));
            });
          }

          var mark = function (good) {
            if (demo) return; if (tally[index] === undefined) tally[index] = good;
            var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🍽️' }).pop();
          };
          // in a guided round, a serve that misses shows the amount that was ordered on top of the child's own dish
          var showGuide = function () {
            var f = ans / n, html, w, h, rows = n <= 8 ? 1 : 2, tint = ' fill="rgba(183,206,99,.42)" stroke="' + K.LINE + '" stroke-width="1.1" stroke-dasharray="2.4 1.6" stroke-linejoin="round"';
            if (dish === 'pizza') { w = h = 2 * R + 6; html = '<svg viewBox="' + [-R - 3, -R - 3, w, h].join(' ') + '"><path d="' + sector(R + 1.3, -90, -90 + 360 * f) + '"' + tint + '/></svg>'; }
            else if (dish === 'smoothie') { w = 38; h = 54; html = '<svg viewBox="0 0 38 54"><rect x="7.6" y="' + fx(50 - 44 * f) + '" width="22.8" height="' + fx(44 * f) + '" rx="1.4"' + tint + '/><line x1="1" x2="37" y1="' + fx(50 - 44 * f) + '" y2="' + fx(50 - 44 * f) + '" stroke="' + K.LINE + '" stroke-width="1.3" stroke-dasharray="2.4 1.6"/></svg>'; }
            else { w = 88; h = (rows === 1 ? 27 : 30) + 5; html = '<svg viewBox="0 0 88 ' + h + '"><rect x="2" y="1.2" width="' + fx(84 * f) + '" height="' + fx(h - 2.4) + '" rx="2.4"' + tint + '/></svg>'; }
            guide = stage.sprite({ html: html, w: w, h: h, x: CX, y: CY, z: 30 });
          };
          var miss = function () {
            var mine = (wave += 1), c = count();
            clearGuide(); mark(false); guest.shake(); feel('🤔');
            things.forEach(function (t) { if (t.kind === 'part') t.shake(); });
            if (!dish) return;
            ask.set(solo ? 'Hmm. That is not ' + F + ' yet.' : c > ans ? 'Whoa! That is more than ' + F + '.' : 'Hmm. That is less than ' + F + '.');
            if (!solo) showGuide();
            sk.after(2400, function () { if (mine !== wave || won) return; clearGuide(); ask.set(orderText()); });
          };
          onMissed = function () { if (!won) miss(); };

          onServe = function () {
            won = true; wave += 1; clearGuide(); mark(sk.round.attempts <= 1);
            var same = order && (order[0] !== ans || order[1] !== n);
            ask.set(order ? (same ? 'Yum! ' + F + ' is the same as ' + frac(ans, n) + '.' : 'Yum! That is ' + F + '.') : 'Yum! Just right.');
            guest.pop(); feel('😋'); mouse.moveTo(94, 101);
            things.forEach(function (t, i) { if (t.kind === 'part') sk.after(55 * i, function () { t.pop(); }); });
            stage.burst(CX, CY, ['⭐', '✨', DISH[dish].icon]);
            if (index === total - 1) sk.after(1500, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              ask.set(first + ' of ' + total + ' orders right the first time!'); sk.confetti();
            });
          };
        },

        check: function (stage) { return made(stage) === ans; },
        solution: function () { return path(ans); },
        mistakes: [{
          tag: tag,
          when: function (stage) { return made(stage) === trap; },
          say: (trap > ans ? 'That is too much. ' : 'That is not enough. ') + str(o.why || 'Look at the picture on the order and try again.'),
          steps: function () { return path(trap); }
        }],
        onWin: function () { if (onServe) onServe(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { return made(stage) > 0; }
      };
    }

    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { shape(v, 'the last round, variant ' + (k + 1), true); });
      return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // a sister round for the lesson: the same kind of question, or else the round itself
    var sister = function (i, easy) {
      var mine = used[i], pool = rounds.slice(0, i).reverse().concat((rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }), rounds.slice(i + 1, last)); if (easy) pool = (rounds[last].alt || []).filter(function (o) { return used.indexOf(o) < 0; }).sort(function (a, b) { var w = function (o) { return o.parts; }; return w(a) - w(b); }).concat(rounds.slice(i + 1, last), pool);   // the example at the start: a small one that the game will not ask
      var by = function (f) { return pool.filter(function (o) { return f(o) === f(mine); })[0]; };
      var o = by(function (o) { return o.order ? o.order[0] > 1 : ''; }) || by(function (o) { return !!o.order; }) || mine, D = build(Object.assign({}, o, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = o === mine; return D;
    };
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🍽️', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }

  S.shell.add('kitchen', kitchen);
})();
