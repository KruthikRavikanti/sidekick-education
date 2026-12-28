/* Sidekick game shell: candy. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ candy
     The candy shop. A box holds 10 candies and a case holds 10 boxes. Every round is the same two steps, and the
     line next to the candy maker always says which step the child is on.

       Step 1, pack.   add:  the orders arrive one after another, each in its own color, and pile up. A tray that
                             has 10 candies glows and says "Tap!". Tapping it packs the 10 into one box.
                       take: a customer's bag shows what they want. "Give" moves over everything that can go.
                             When the loose candies run out, the box pile asks to be tapped open into 10.
       Step 2, count.  One dial sits under each pile: tens under the boxes, ones under the loose candies. The
                       child reads the number straight off the piles and sets it.

     There are no Seal or Open buttons: the piles themselves are tapped. One Undo button takes back the last move.
     Teaching fades. `teach: 2` (the default for round 1): a hand points at what to tap, each pile is counted and
     says what it is worth ("4 boxes = 40"), and the dials are named. `teach: 1` (round 2): the hand and plain
     counts. After that the piles are not counted until a miss, and the step line stops prompting.
     Tapping the candy maker changes the flavor. Tapping the figure in the top corner changes how the order ships
     or who the customer is. Those are the child's own choices. A run of first-try rounds gets a cheer.

     Round keys: add [a, b] (up to four numbers; at least one place must pass 9), or take [have, order],
                 trap (the number the known slip sets. Default for add: the sum with a new ten left out.
                 Default for take: the smaller digit taken from the larger in each place),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, rounds (3 to 6).
                 To re-theme: flavors [['berry', '#e8508b', '#ffc4dc'], ...] (name, color, light color, and an
                 optional fourth item: an emoji to use as the loose piece, such as '🍪'),
                 maker '🧑‍🍳', customers ['🧒', ...], rides ['🚚', ...].
     Numbers up to 999: a third pile of cases appears when a round reaches the hundreds.
     The last round is the solo one and may be { alt: [...] }. */
  function candy(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('candy', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], flavor = 0, ride = 0, guestShift = 0, MAXP = 29;
    var hexOk = function (v) { return /^#[0-9a-f]{6}$/i.test(v); };
    var FLAVORS = K.themed(spec.flavors, [['berry', '#e8508b', '#ffc4dc'], ['orange', '#f28a2e', '#ffdcb5'], ['grape', '#8a5bd6', '#dccbff'], ['mint', '#22a98b', '#bdeedf']], function (v) { return Array.isArray(v) && (v.length === 3 || v.length === 4) && v[0] && hexOk(v[1]) && hexOk(v[2]); });
    var WHO = K.themed(spec.customers, ['🧒', '👵', '🧑‍🦱', '👨‍🦳', '👧', '🧔']), RIDES = K.themed(spec.rides, ['🚚', '🚂', '🚁', '⛵']), MAKER = str(spec.maker || '🧑‍🍳');
    var split = function (n, P) { var out = [], i; for (i = 0; i < P; i++) { out.unshift(n % 10); n = Math.floor(n / 10); } return out; };
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var join = function (list) { return list.reduce(function (s, d) { return s * 10 + d; }, 0); };

    function read(o, name) {
      var P, c, need, ans, trap, kind;
      if (Array.isArray(o.add)) {
        kind = 'add';
        if (o.add.length < 2 || o.add.length > 4 || !o.add.every(function (v) { return whole(v) && v >= 1; })) fail('candy', name + ' needs `add`: two to four whole numbers');
        ans = o.add.reduce(function (s, v) { return s + v; }, 0);
        if (ans > 999) fail('candy', name + ' adds past 999');
        P = ans >= 100 ? 3 : 2; c = split(0, P); need = split(0, P);
        o.add.forEach(function (v) { split(v, P).forEach(function (d, p) { c[p] += d; }); });
        if (!c.some(function (v) { return v > 9; })) fail('candy', name + ' has nothing to pack: pick numbers whose ones or tens add past 9');
        trap = o.trap == null ? (c[P - 1] > 9 ? ans - 10 : ans - 100) : +o.trap;
      } else if (Array.isArray(o.take)) {
        kind = 'take';
        var a = o.take[0], b = o.take[1];
        if (o.take.length !== 2 || !whole(a) || !whole(b) || b < 1 || a <= b || a > 999) fail('candy', name + ' needs `take`: [have, order] with have bigger than order, up to 999');
        ans = a - b; P = a >= 100 ? 3 : 2; c = split(a, P); need = split(b, P);
        var flip = join(c.map(function (v, p) { return Math.abs(v - need[p]); }));
        if (o.trap == null && flip === ans) fail('candy', name + ' needs no box opened, so give it a `trap`');
        trap = o.trap == null ? flip : +o.trap;
      } else fail('candy', name + ' needs `add`: [a, b] or `take`: [have, order]');
      if (c.some(function (v) { return v > MAXP; })) fail('candy', name + ' puts more than ' + MAXP + ' in one pile');
      if (!whole(trap) || trap < 1 || trap >= Math.pow(10, P) || trap === ans) fail('candy', name + ' needs a `trap` number that is not the answer (got ' + trap + ')');
      return { kind: kind, P: P, c: c, need: need, ans: ans, trap: trap, nums: (o.add || o.take).slice() };
    }
    // the moves a careful child makes. add: pack every ten, from the loose candies up. take: give, open when short, give again.
    function moves(r) {
      var c = r.c.slice(), g = split(0, r.P), steps = [], p, n, L = function (q) { return 'OTH'.charAt(r.P - 1 - q); };
      if (r.kind === 'add') { for (p = r.P - 1; p >= 1; p--) while (c[p] > 9) { c[p] -= 10; c[p - 1] += 1; steps.push({ tap: 'pile' + L(p) }); } return steps; }
      var give = function () { c.forEach(function (v, q) { var m = Math.min(v, r.need[q] - g[q]); c[q] -= m; g[q] += m; }); };
      var open = function (q) { if (c[q] === 0) open(q - 1); c[q] -= 1; c[q + 1] += 10; steps.push({ tap: 'pile' + L(q) }); };
      for (n = 0; n < 12; n++) {
        steps.push({ tap: 'give' }); give();
        for (p = r.P - 1; p >= 0; p--) if (g[p] < r.need[p]) break;
        if (p < 0) break;
        open(p - 1);
      }
      return steps;
    }
    function build(o, index, solo, name, demo) {
      var r = read(o, name), P = r.P, add = r.kind === 'add', onDone = null, onMissed = null;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('candy', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var L = function (p) { return 'OTH'.charAt(P - 1 - p); };
      var ONE = P === 3 ? ['case', 'box', 'candy'] : ['box', 'candy'], MANY = P === 3 ? ['cases', 'boxes', 'loose candies'] : ['boxes', 'loose candies'];
      var PLACE = P === 3 ? ['hundreds', 'tens', 'ones'] : ['tens', 'ones'], WORTH = P === 3 ? [100, 10, 1] : [10, 1];
      var tidy = function (c) { return c.every(function (v) { return v <= 9; }); };
      var dial = function (n) { return split(n, P).map(function (d, p) { return d === 0 ? null : d <= 5 ? { tap: 'up' + L(p), times: d } : { tap: 'down' + L(p), times: 10 - d }; }).filter(Boolean); };
      var prob = add ? r.nums.join(' + ') : r.nums[0] + ' − ' + r.nums[1];
      var H = add ? 104 : 118;
      var tapped = add ? '' : moves(r).map(function (q) { return q.tap; }).join(), opened = tapped.indexOf('pileH') < 0 ? 'Opening a box gave ten more loose candies.' : tapped.indexOf('pileT') < 0 ? 'Opening a case gave ten more boxes.' : 'A case gave ten boxes. A box gave ten loose candies.';
      // the words of the opening example (`how`, what to do) and of a lesson after two misses (`lines`, why)
      var talk = function () {
        var c = r.c, m = moves(r), n = m.length, b = split(r.ans, P), all = n + dial(r.ans).reduce(function (s, q) { return s + q.times; }, 0), ones = c[P - 1], nb = function (v, p) { return v + ' ' + (p === P - 1 ? 'loose' : v === 1 ? ONE[p] : MANY[p]); };
        var end = { at: all, say: b.map(function (v, p) { return v + ' ' + (v === 1 ? PLACE[p].slice(0, -1) : PLACE[p]); }).join(', ') + '. That is ' + r.ans + '!' };
        if (add) return { how: ['Ten candies fill a tray. Tap it and they hop into a box.', { at: n, say: 'Now set the numbers under the piles.' }], lines: P === 2 ? [ones + ' loose candies! Every 10 of them make a box.', { at: n, say: 'Count the new ' + (n > 1 ? 'boxes' : 'box') + ' too: ' + c[0] + ' + ' + n + ' = ' + b[0] + ' boxes.' }, end] : ['Ten loose ones make a box. Ten boxes make a case.', { at: n, say: 'All packed. Now nothing has more than 9.' }, end] };
        var p = P - 1; while (p > 0 && c[p] >= r.need[p]) p -= 1; var deep = P === 3 && p === 2 && m[1] && m[1].tap === 'pileH';
        return { how: ['Tap Give. What the bag wants hops in.', { at: 1, say: 'Not full yet? Open a ' + (P === 3 ? 'case or a box' : 'box') + ', then Give again.' }, { at: n, say: 'Now set how many are left.' }], lines: ['The bag wants ' + nb(r.need[p], p) + '. We have ' + c[p] + '. Not enough!', { at: 1, say: deep ? 'And no boxes to open! So open a case first: 10 boxes.' : 'So open a ' + ONE[p - 1] + '. Same candy, now it is 10 ' + (p === P - 1 ? 'loose ones' : 'boxes') + '.' }, { at: n, say: 'The bag is full. Now just read what is left.' }, end] };
      }();
      return {
        how: talk.how, lines: talk.lines, askNow: function () { return add ? prob + '. How many candies in all?' : 'We have ' + r.nums[0] + '. The bag takes ' + r.nums[1] + '. How many are left?'; }, comeBack: function () { teach = solo ? 1 : 2; this.back = true; },   // after a lesson the help stays on
        id: 'candy' + (index + 1), phase: solo ? 'solo' : 'guided', action: add ? 'Ship it!' : 'Done!', scene: 'paper', height: H,
        say: o.say || (solo ? 'Last one, all by yourself. ' + (add ? 'Pack every 10, then set how many candies there are.' : 'Fill the bag, then set how many candies are left.')
          : add ? (teach === 2 ? 'How many candies in all? A box holds 10. Follow the two steps next to the candy maker.'
            : teach === 1 ? 'The same two steps. Pack every 10 into a box, then set how many candies there are.'
            : 'No counting help now. Pack every 10, then count for yourself.')
          : (teach === 2 ? 'Fill the bag, then find how many candies are left. Follow the two steps next to the candy maker.'
            : teach === 1 ? 'The same two steps. Fill the bag, then set how many candies are left.'
            : 'No counting help now. Fill the bag, then count what is left for yourself.')),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || (add ? prob + ' = ' + r.ans + (moves(r).length > 1 ? '. Every ten loose candies became one more box.' : '. Ten loose candies became one more box.') : prob + ' = ' + r.ans + '. ' + opened)),
        setup: function (stage, sk) {
          // every piece carries a tag: which order it came with (0, 1, 2...), or 'mix' for a box packed from loose candies
          var tags = r.c.map(function () { return []; }), k;
          if (add) r.nums.forEach(function (n, i) { split(n, P).forEach(function (d, p) { for (var q = 0; q < d; q++) tags[p].push(i); }); });
          else r.c.forEach(function (d, p) { for (var q = 0; q < d; q++) tags[p].push(0); });
          var g = split(0, P), lab = split(0, P), history = [], landed = add ? 1 : 99, won = false, wave = 0, showCount = teach >= 1, dialled = false;
          var count = function () { return tags.map(function (t) { return t.length; }); };
          var full = function () { return g.every(function (v, p) { return v === r.need[p]; }); };
          var who = function () { return add ? RIDES[ride] : WHO[(index + guestShift) % WHO.length]; };

          stage.block({ x: 0, y: 0, w: 100, h: H, color: 'linear-gradient(#fff3dc 0%, #fff3dc 100%)', round: 0, z: 1 });
          stage.block({ x: 0, y: 0, w: 100, h: 0, color: 'repeating-linear-gradient(90deg,' + FLAVORS[0][1] + ' 0 5cqw,#fff 5cqw 10cqw)', round: 0, z: 2 });
          // the question, big and at the top
          var floor = stage.sprite({ id: 'floor', html: '', w: 60, h: 11, x: 33, y: 10.6, z: 3, label: prob + ' equals what?', data: { c: count(), g: g.slice(), lab: lab.slice() } }); floor.el.style.pointerEvents = 'none';
          var guest = stage.sprite({ id: 'ride', emoji: who(), size: 9.6, x: 89, y: 13, z: 6, float: !add, label: add ? 'How the order ships. Tap to change it.' : 'The customer. Tap for someone else.', tap: function (sp) { if (won) return; if (add) ride = (ride + 1) % RIDES.length; else guestShift = (guestShift + 1) % WHO.length; sp.set({ emoji: who() }).pop(); sound('pop'); } });
          stage.block({ x: 3, y: 18, w: 94, h: 16, color: 'rgba(255,255,255,.97)', border: 'border', round: 3.6, z: 4 });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.6, y: 20.6, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var worker = stage.sprite({ id: 'worker', emoji: MAKER, size: 9.6, x: 11, y: 26, z: 6, float: true, label: 'The candy maker. Tap for a new flavor.', tap: function (s) { if (won) return; flavor = (flavor + 1) % FLAVORS.length; s.pop(); draw(); sound('pop'); } });
          var ask = stage.label({ id: 'ask', text: '', x: 58, y: 26, w: 72, size: 3.5, z: 5 });
          var tell = function (text, ms) { var mine = (wave += 1); ask.set(text); sk.after(ms || 3600, function () { if (mine !== wave || won) return; ask.set(nowText()); }); };

          // what the child should do right now. It is what the step line says and where the hand points.
          var next = function () {
            var c = count(), p, q;
            if (landed < r.nums.length && add) return { step: 0 };
            if (add) { for (p = P - 1; p >= 1; p--) if (c[p] > 9) return { step: 1, pile: p }; return { step: 2 }; }
            if (!full()) {
              if (c.some(function (v, i) { return v > 0 && g[i] < r.need[i]; })) return { step: 1, give: true };
              for (p = P - 1; p >= 0; p--) if (g[p] < r.need[p]) break;
              for (q = p - 1; q >= 0; q--) if (c[q] > 0) break;
              return { step: 1, pile: q, shortAt: p };
            }
            return tidy(c) ? { step: 2 } : { step: 1, undo: true };
          };
          var nowText = function () {
            var n = next(), c = count();
            if (o.ask && teach < 1) return str(o.ask);
            if (teach < 1) return add ? 'How many candies in all? Pack every 10, then set the numbers.' : 'Fill the bag with ' + r.nums[1] + '. Then set how many candies are left.';
            if (n.step === 0) return 'Here come the orders...';
            if (n.step === 2) return add ? 'Step 2: count. Boxes are tens, loose candies are ones. Set the numbers with the arrows.' : 'Step 2: the bag is full. How many candies are left? Set the numbers with the arrows.';
            if (n.undo) return 'Too many are open now. Tap Undo to put one back together.';
            if (n.give) return 'Step 1: fill the bag. Tap Give.';
            if (add) return n.pile === P - 1 ? 'Step 1: that tray has 10 candies. Tap it to pack them into one box.' : 'Step 1: that is 10 boxes. Tap them to pack one case.';
            return 'The bag needs ' + (r.need[n.shortAt] - g[n.shortAt]) + ' more ' + MANY[n.shortAt] + ', and none are out. Tap a ' + ONE[n.pile] + ' to open it into 10.';
          };

          // the piles: one for each place, with its dial right under it
          var BX = P === 3 ? [[3, 27], [32, 32], [66, 31]] : [[3, 40], [46, 51]], PY = add ? 37 : 51.6, BH = 28, DY = PY + BH + 7.4;
          var cx = function (p) { return BX[p][0] + BX[p][1] / 2; };
          stage.block({ x: 0, y: PY + BH - 3.6, w: 100, h: 4.4, color: 'repeating-linear-gradient(90deg,#56636d 0 2.5cqw,#6f7d88 2.5cqw 5cqw)', round: 0, z: 2 });
          stage.block({ x: 0, y: PY + BH + 0.8, w: 100, h: H - PY - BH - 0.8, color: '#f1e2c2', round: 0, z: 1 });
          var piece = function (kind, s, t) {
            var f = t === 'mix' ? ['mix', '#f2b631', '#fff1c2'] : FLAVORS[(flavor + (+t || 0)) % FLAVORS.length];
            if (kind === 'candy' && f[3]) return '<span style="width:' + s + 'cqw;height:' + s + 'cqw;display:grid;place-items:center;font-size:' + (s * 0.82).toFixed(2) + 'cqw;line-height:1">' + f[3] + '</span>';
            if (kind === 'candy') return '<svg viewBox="0 0 24 24" style="width:' + s + 'cqw;height:' + s + 'cqw;display:block"><path d="M.8 6.5l6.4 5.5-6.4 5.5zM23.2 6.5l-6.4 5.5 6.4 5.5z" fill="' + f[2] + '" stroke="' + K.LINE + '" stroke-width="1"/><circle cx="12" cy="12" r="7.2" fill="' + f[1] + '" stroke="' + K.LINE + '" stroke-width="1.2"/><path d="M8 10.4c2.4-2.9 5.6-2.9 8 0M9 14.6c2 1.6 4 1.6 6 0" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".9"/></svg>';
            if (kind === 'case') return '<span style="width:' + s + 'cqw;height:' + s + 'cqw;box-sizing:border-box;border-radius:1.1cqw;border:.4cqw solid ' + K.EDGE + ';background:' + f[1] + ';display:grid;place-items:center;font:700 ' + (s * 0.34).toFixed(2) + 'cqw/1 Fredoka,sans-serif;color:#fff">100</span>';
            return '<span style="width:' + s + 'cqw;height:' + s + 'cqw;box-sizing:border-box;border-radius:1cqw;border:.35cqw solid ' + INK + ';background:linear-gradient(90deg,transparent 38%,' + f[1] + ' 38% 62%,transparent 62%),' + f[2] + ';display:grid;place-items:center;font:700 ' + (s * 0.42).toFixed(2) + 'cqw/1 Fredoka,sans-serif;color:' + INK + '">10</span>';
          };
          var pileHtml = function (p, cue) {
            var list = tags[p].filter(function (t) { return t === 'mix' || t < landed; }), n = list.length, ones = p === P - 1, top = P === 3 && p === 0, out = '', i, j, s;
            if (ones) {
              s = P === 3 ? (n > 20 ? 2.5 : 3.5) : n > 20 ? 3.1 : 4.1;   // three trays need smaller candies, or the words under them are cut off
              for (j = 0; j < Math.max(1, Math.ceil(n / 10)); j++) {
                var inFrame = Math.min(10, n - j * 10), glow = inFrame === 10 && add, cells = '';
                for (i = 0; i < 10; i++) cells += i < inFrame ? piece('candy', s, list[j * 10 + i]) : '<span style="width:' + s + 'cqw;height:' + s + 'cqw;box-sizing:border-box;border-radius:50%;border:.3cqw dashed #cfc6b0"></span>';
                out += '<div style="display:grid;grid-template-columns:repeat(5,' + s + 'cqw);gap:.35cqw;' + 'padding:.5cqw;border-radius:1.4cqw;border:.35cqw solid ' + (glow ? INK : '#cfc6b0') + ';background:' + (glow ? '#ffe38a' : '#f6f0e4') + (glow && !won ? ';animation:sk-pulse 1.3s ease-in-out infinite' : '') + '">' + cells + '</div>';
              }
            } else {
              s = top ? 6.2 : P === 3 ? (n <= 10 ? 5.2 : n <= 15 ? 4.8 : n <= 20 ? 4.3 : 2.6) : (n <= 5 ? 7 : n <= 10 ? 6.2 : n <= 15 ? 5.2 : n <= 20 ? 4.4 : 3.3);
              for (i = 0; i < n; i++) out += piece(top ? 'case' : 'box', s, list[i]);
              out = '<div style="display:grid;grid-template-columns:repeat(' + (top ? 3 : n > 20 ? 10 : 5) + ',' + s + 'cqw);gap:.5cqw">' + out + '</div>';
            }
            var word = ones ? 'loose' : top ? (n === 1 ? 'case' : 'cases') : (n === 1 ? 'box' : 'boxes');
            var foot = cue ? '<div style="font:700 3cqw/1.25 Fredoka,sans-serif;color:' + INK + ';background:#ffd45c;border:.35cqw solid ' + INK + ';border-radius:99px;padding:0 1.8cqw;animation:sk-pulse 1.3s ease-in-out infinite">' + cue + '</div>'
              : showCount || won ? '<div style="font:700 3cqw/1.25 Fredoka,sans-serif;color:' + INK + ';background:#eef6ff;border-radius:99px;padding:0 1.6cqw">' + n + ' ' + word + (teach === 2 && !ones ? ' = ' + n * WORTH[p] : '') + '</div>' : '';
            return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;cursor:pointer;background:rgba(255,255,255,.96);border:' + (cue ? '.6cqw solid ' + INK : '.4cqw solid #d9d2bd') + ';border-radius:3cqw;padding:.6cqw .5cqw;overflow:hidden">'
              + '<div style="font:600 2.7cqw/1.2 Fredoka,sans-serif;color:#6b6252">' + (ones ? 'Loose' : top ? 'Cases of 100' : 'Boxes of 10') + '</div>'
              + '<div style="flex:1;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:.7cqw;width:100%">' + out + '</div>' + foot + '</div>';
          };
          var remember = function () { history.push({ tags: tags.map(function (t) { return t.slice(); }), g: g.slice() }); if (history.length > 30) history.shift(); };
          var after = function (to) { landed = 99; wave += 1; draw(); if (to != null) { bays[to].pop(); stage.burst(cx(to), PY + BH / 2, ['✨']); } var n = next(); feel(n.step === 2 ? '😋' : '👀'); };
          var tapPile = function (p) {
            if (won) return;
            var c = count();
            if (add) {
              if (p === 0 || c[p] < 10) { bays[p].shake(); sound('no'); tell(p === 0 ? 'These are already packed.' : solo ? 'There are not 10 here to pack.' : 'A ' + ONE[p - 1] + ' holds 10. There are only ' + c[p] + ' ' + MANY[p] + ' here.'); return; }
              remember(); tags[p].splice(0, 10); tags[p - 1].push('mix'); sound('chop'); after(p - 1);
            } else {
              if (p === P - 1) { bays[p].shake(); sound('no'); tell('Loose candies are already open. Tap a box to open it.'); return; }
              if (c[p] < 1) { bays[p].shake(); sound('no'); tell(p > 0 && c[p - 1] > 0 && !solo ? 'There are no ' + MANY[p] + ' to open. Tap a ' + ONE[p - 1] + ' first: it holds 10 ' + MANY[p] + '.' : 'There is nothing here to open.'); return; }
              if (c[p + 1] + 10 > MAXP) { bays[p + 1].shake(); sound('no'); tell('That is a lot already. Give some to the customer first.'); return; }
              remember(); var t = tags[p].pop(); for (var i = 0; i < 10; i++) tags[p + 1].push(t); sound('chop'); after(p + 1);
            }
          };
          var bays = BX.map(function (b, p) { return stage.sprite({ id: 'pile' + L(p), html: '', w: b[1], h: BH, x: cx(p), y: PY + BH / 2, z: 4, label: 'The ' + MANY[p] + '. Tap to ' + (add ? 'pack ten.' : 'open one.'), tap: function () { tapPile(p); } }); });
          // take rounds: the customer's bag, and Give
          var bag = null, giveKey = null;
          if (!add) {
            bag = stage.sprite({ html: '', w: 72, h: 13.4, x: 39, y: 43.4, z: 4, label: 'The bag: ' + r.nums[1] + ' candies' }); bag.el.style.pointerEvents = 'none';
            giveKey = stage.sprite({ id: 'give', html: '', w: 20, h: 11.4, x: 87, y: 43.4, z: 9, label: 'Give the customer what they asked for', tap: function () {
              if (won) return;
              var c = count(), moved = 0;
              if (full()) { tell('The bag is already full.'); return; }
              if (!c.some(function (v, i) { return v > 0 && g[i] < r.need[i]; })) { giveKey.shake(); sound('no'); ask.set(teach >= 1 ? nowText() : 'The bag still needs more, and none of those are out. What can you open?'); var n = next(); if (n.pile != null) bays[n.pile].pop(); return; }
              remember();
              c.forEach(function (v, p) { var m = Math.min(v, r.need[p] - g[p]); if (!m) return; tags[p].splice(tags[p].length - m, m); g[p] += m; moved += m; var fl = stage.sprite({ html: '<div style="display:grid;place-items:center;width:100%;height:100%">' + piece(p === P - 1 ? 'candy' : P === 3 && p === 0 ? 'case' : 'box', 5.4, 0) + '</div>', w: 6, h: 6, x: cx(p), y: PY + BH / 2, z: 30 }); fl.moveTo(39, 43.4); sk.after(420, function () { fl.remove(); }); });
              sound('pop'); after(null); if (bag) bag.pop();
            } });
          }
          var undoKey = stage.sprite({ id: 'undo', html: '', w: 15, h: 9.8, x: 72, y: 12.2, z: 9, label: 'Undo the last move', tap: function () { if (won) return; var h = history.pop(); if (!h) { undoKey.shake(); return; } tags = h.tags; g = h.g; landed = 99; wave += 1; draw(); sound('tick'); } });
          // the dials: one under each pile, so a digit sits right below what it counts
          var digits = BX.map(function (b, p) { var sp = stage.sprite({ html: '', w: 14.6, h: 10, x: cx(p), y: DY + 10.7, z: 5, label: 'The ' + PLACE[p] + ' digit' }); sp.el.style.pointerEvents = 'none'; return sp; });
          var turn = function (p, d) { if (won) return; landed = 99; dialled = true; lab[p] = (lab[p] + d + 10) % 10; wave += 1; draw(); digits[p].pop(); sound('tick'); };
          BX.forEach(function (b, p) {
            stage.sprite({ id: 'up' + L(p), html: tile('▲', true, 4), w: 14.6, h: 10.6, x: cx(p), y: DY, z: 9, label: 'One more in the ' + PLACE[p], tap: function () { turn(p, 1); } });
            stage.sprite({ id: 'down' + L(p), html: tile('▼', false, 4), w: 14.6, h: 10.6, x: cx(p), y: DY + 21.4, z: 9, label: 'One fewer in the ' + PLACE[p], tap: function () { turn(p, -1); } });
          });
          var hand = stage.sprite({ emoji: '👆', size: 8.4, x: 50, y: 50, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            var n = next(), c = count(), guide = teach >= 1 && !won;
            bays.forEach(function (b, p) { var cue = guide && n.step === 1 && n.pile === p ? (add ? '10! Tap to pack' : 'Tap to open one') : ''; b.set({ html: pileHtml(p, cue), w: BX[p][1], h: BH }); });
            if (bag) {
              var slots = '', p, i;
              for (p = 0; p < P; p++) for (i = 0; i < r.need[p]; i++) slots += i < g[p] ? piece(p === P - 1 ? 'candy' : P === 3 && p === 0 ? 'case' : 'box', p === P - 1 ? 3.5 : 4.4, 0) : '<span style="width:' + (p === P - 1 ? 3.5 : 4.4) + 'cqw;height:' + (p === P - 1 ? 3.5 : 4.4) + 'cqw;box-sizing:border-box;border:.35cqw dashed #b98a54;border-radius:' + (p === P - 1 ? '50%' : '1cqw') + '"></span>';
              bag.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:.5cqw;background:#fff7e6;border:.5cqw ' + (full() ? 'solid ' + INK : 'dashed #b98a54') + ';border-radius:3cqw;padding:.5cqw 1.6cqw"><div style="font:600 2.7cqw/1.1 Fredoka,sans-serif;color:#6b6252">The bag: ' + r.nums[1] + ' candies' + (full() ? ' · full!' : '') + '</div><div style="display:flex;flex-wrap:wrap;gap:.45cqw;align-items:center">' + slots + '</div></div>', w: 72, h: 13.4 });
              giveKey.set({ html: tile('Give ▶', !won && !full() && c.some(function (v, q) { return v > 0 && g[q] < r.need[q]; }), 3.6), w: 20, h: 11.4 });
            }
            undoKey.set({ html: tile('↩ Undo', false, 2.9), w: 15, h: 9.8 }); undoKey.el.style.opacity = history.length && !won ? '1' : '.4';
            digits.forEach(function (sp, p) { sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;border:.4cqw solid ' + K.EDGE + ';border-radius:2cqw;background:' + (guide && n.step === 2 ? '#fff6cf' : '#fffdf7') + ';font:700 ' + (teach >= 1 ? 5 : 6.4) + 'cqw/1 Fredoka,sans-serif;color:' + INK + '">' + lab[p] + (teach >= 1 ? '<span style="font:600 2.1cqw/1.3 Fredoka,sans-serif;color:#6b6252">' + PLACE[p] + '</span>' : '') + '</div>', w: 14.6, h: 10 }); });
            var shown = won ? r.ans : dialled ? join(lab) : '?', size = Math.min(7.4, 56 / ((prob.length + 4) * 0.6));
            floor.set({ html: '<div style="width:100%;height:100%;display:flex;align-items:center;gap:1.4cqw;font:700 ' + size.toFixed(2) + 'cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + prob + ' = <span style="background:' + (won ? '#b7e4a8' : '#ffd45c') + ';border:.4cqw solid ' + K.EDGE + ';border-radius:1.8cqw;padding:.3cqw 1.8cqw">' + shown + '</span></div>', w: 60, h: 11 });
            // the hand points at the one thing to do next
            var at = !guide ? null : n.step === 1 && n.pile != null ? [BX[n.pile][0] + BX[n.pile][1] - 3.4, PY + BH - 2.4] : n.step === 1 && n.give ? [80, 50] : n.step === 1 && n.undo ? [72, 19] : n.step === 2 && teach === 2 && !dialled ? [cx(0) + 9, DY + 5] : null;
            if (at && !demo) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
            ask.set(nowText());
            floor.data.c = c; floor.data.g = g.slice(); floor.data.lab = lab.slice();
          };
          for (k = 0; k < total; k++) stage.sprite({ id: 'star' + k, emoji: tally[k] === true ? '⭐' : tally[k] === false ? '🍬' : '⚪', size: 3.8, x: 96.6 - (total - 1 - k) * 5, y: 4.4, z: 6, label: 'Round ' + (k + 1) });
          var mark = function (good) { if (demo) return; if (tally[index] === undefined) tally[index] = good; var s = stage.get('star' + index); if (s) s.set({ emoji: tally[index] ? '⭐' : '🍬' }).pop(); };
          draw();
          // the orders come in one after another, each in its own color. Any tap skips ahead.
          if (add) {
            r.nums.slice(1).forEach(function (n, i) { sk.after(900 * (i + 1), function () { if (landed > r.nums.length || won) return; landed = i + 2; draw(); bays.forEach(function (b) { b.pop(); }); }); });
            sk.after(900 * r.nums.length, function () { if (landed > r.nums.length || won) return; landed = 99; draw(); });
          }
          onMissed = function () {
            if (won) return;
            var c = count(), n, text;
            landed = 99; mark(false); sound('no'); worker.shake(); feel('🤔'); n = next();
            if (n.step === 1) {
              // step 1 is not finished: say what is still to pack, give or put back
              if (n.pile != null) bays[n.pile].shake(); else if (giveKey && n.give) giveKey.shake();
              text = solo ? (add ? 'Hmm. Something still needs packing.' : n.undo ? 'Hmm. Too many are open.' : 'Hmm. The bag is not full yet.')
                : add ? 'There are ' + c[n.pile] + ' ' + MANY[n.pile] + '. Pack 10 of them first: tap the full ' + (n.pile === P - 1 ? 'tray' : 'row') + '.'
                : n.undo ? 'Too many are open now. Tap Undo to put one back together.' : n.give ? 'The bag is not full yet. Tap Give.' : 'The bag is not full yet, and it needs ' + MANY[n.shortAt] + '. Tap a ' + ONE[n.pile] + ' to open it.';
            } else {
              // the piles are right and the number is not: the piles get counted so the number can be read off them
              if (!solo) { showCount = true; split(r.ans, P).forEach(function (d, q) { if (lab[q] !== d) digits[q].shake(); }); } else digits.forEach(function (d) { d.shake(); });
              text = solo ? 'Hmm. The numbers do not match the candies yet.' : 'Read it off the piles. The boxes are the tens. The loose candies are the ones.';
            }
            draw(); tell(text, 5000);
          };
          onDone = function () {
            won = true; landed = 99; wave += 1; mark(sk.round.attempts <= 1); sound('yes'); worker.pop(); showCount = true; feel('🎉'); draw(); if (!demo) K.cheer(stage, sk, K.streak(tally, index), 36, 26);
            ask.set(index === total - 1 ? 'That is the last one!' : prob + ' = ' + r.ans + '!');
            if (add) {
              // the wow moment: the boxes ride out to the truck (or train, or boat) and it drives off
              [0, 1, 2].forEach(function (i) { sk.after(250 + i * 160, function () { var b = stage.sprite({ emoji: '📦', size: 6, x: cx(P - 2), y: PY + BH / 2, z: 30 }); b.moveTo(89, 12.4); sk.after(430, function () { b.remove(); guest.pop(); }); }); });
              sk.after(1100, function () { stage.burst(89, 12, ['✨', '⭐']); sound('toot'); if (!demo) guest.moveTo(126, 12.4); });
            } else {
              // the wow moment: the full bag goes to the customer
              var gift = stage.sprite({ emoji: '🛍️', size: 8, x: 39, y: 43.4, z: 30 });
              sk.after(300, function () { gift.moveTo(84, 14); });
              sk.after(900, function () { guest.pop(); stage.burst(89, 12, ['💛', '✨']); });
            }
            if (index === total - 1) sk.after(1900, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              ask.set('Every order is out the door! ' + first + ' of ' + total + ' right the first time.'); stage.burst(50, 54, ['🎉', '⭐', '🍬']); sk.confetti();
            });
          };
        },
        check: function (stage) { var f = stage.get('floor'); return !!f && tidy(f.data.c) && (add || f.data.g.every(function (v, p) { return v === r.need[p]; })) && join(f.data.lab) === r.ans; },
        solution: function () { return moves(r).concat(dial(r.ans)); },
        mistakes: [{ tag: tag, when: function (stage) { var f = stage.get('floor'); return !!f && join(f.data.lab) === r.trap; },
          say: str(o.why || (add ? 'Ten loose candies make one more box. Pack them first, then count that box with the tens.' : 'There are not enough loose candies to take that many away. Open a box into 10 first, then count what is left.')),
          steps: function () { return dial(r.trap); } }],
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var f = stage.get('floor'); return !!f && join(f.data.lab) > 0; }
      };
    }
    // a sister round for the opening example and for "Let's do one together": the same kind of problem with other numbers, full help, and nothing in it is counted
    var used = [], sort = function (x) { return (x.add ? 'add' : 'take') + (x.add || x.take).length + (x.take && x.take[0] > 99 ? Math.floor(x.take[0] / 10) % 10 === 0 : ''); }, sister = function (i, easy) {
      var me = used[i], list = rounds.slice(0, last), back = list.slice(0, i).reverse(), on = list.slice(i + 1), pool = easy ? on.concat(back) : back.concat((rounds[last].alt || []).filter(function (x) { return x !== me; }), on);
      var best = pool.filter(function (x) { return sort(x) === sort(me); })[0], D = build(Object.assign({}, best || me, { teach: 2 }), Math.min(i, last - 1), false, 'a lesson', true); D.same = !best; return D;
    };
    var last = rounds.length - 1, made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    return { demo: sister, title: spec.title, emoji: spec.emoji || '🍬', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('candy', candy);
})();
