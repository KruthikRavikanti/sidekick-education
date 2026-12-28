/* Sidekick game shell: bank. It sits on core.js and the kit's public API. See KIT.md, "Game shells". */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, fail = K.fail, str = K.str, tile = K.tile, mix = K.mix, sound = K.sound, INK = '#054a29';

  /* ------------------------------------------------------------------ bank
     The toy shop. The child has a piggy bank of dollars, dimes and pennies, and the shop takes the exact price
     only. Tapping a pile in the piggy bank pays with one coin; tapping a pile on the counter takes one back.
     When there are not enough of a small coin, the exchange window breaks a bigger one: one dime becomes ten
     pennies, one dollar becomes ten dimes. Ten small ones can always be joined back, so nothing is ever stuck.
     The toys for every round sit on the shelf; a toy that is paid for leaves the shelf.

     The line next to the piggy bank always says what to do next ("Step 1: pay the exact price. Tap your dimes",
     "You are out of pennies. Tap Break"), and while teaching a hand points at the one thing to tap.
     Teaching fades. `teach: 2` (the default for round 1): every pile says what it is worth and the register
     counts along ("still 7 cents to pay"). `teach: 1` (round 2): the register shows only what is on the counter.
     After that the register is blank until a miss, and the round gets a second part: once the price is paid, the
     child sets how much is left in the piggy bank on a row of digit dials (the coins still there are the answer,
     to be counted). There is no list to pick from, so it cannot be guessed.
     The counter holds 9 of each coin at most, so an exact price can only be paid one way.
     Tapping the toy turns the shelf to other toys and tapping the piggy bank swaps it for another animal. Those are
     the child's own choices. A run of first-try buys gets a cheer.

     Round keys: have (cents in the piggy bank), price (cents; some coin must need breaking),
                 wallet [dollars, dimes, pennies] or [dimes, pennies] to start with odd coins,
                 left (true or false: also ask how much is left. Default: true once teaching has faded),
                 teach, ask, why, win, say, hint or hints, tag.
     Game keys:  title, emoji, premise, outro, hint or hints, tag, money ('cents' or 'dollars': how amounts are
                 written; a round with a dollar or more is always written in dollars), rounds (3 to 6).
                 To re-theme: toys [['🪀', 'yo-yo'], ...], banks ['🐷', '🐸', ...].
     The last round is the solo buy and may be { alt: [...] }. */
  function bank(spec) {
    var rounds = Array.isArray(spec.rounds) ? spec.rounds : [];
    if (rounds.length < 3 || rounds.length > 6) fail('bank', 'needs 3 to 6 rounds, got ' + rounds.length);
    var total = rounds.length, tally = [], shift = 0, pet = 0, CAP = 20, TRAY = 9;
    var TOYS = K.themed(spec.toys, [['🪀', 'yo-yo'], ['🧸', 'teddy bear'], ['🚗', 'toy car'], ['🪁', 'kite'], ['⚽', 'ball'], ['🎨', 'paint set'], ['🦖', 'dinosaur'], ['🚀', 'rocket']], function (v) { return Array.isArray(v) && v.length === 2 && v[0] && v[1]; });
    var BANKS = K.themed(spec.banks, ['🐷', '🐸', '🐻', '🦊', '🐼']);
    var DEN = [{ L: 'D', v: 100, one: 'dollar', many: 'dollars', tag: '$1' }, { L: 'T', v: 10, one: 'dime', many: 'dimes', tag: '10¢' }, { L: 'O', v: 1, one: 'penny', many: 'pennies', tag: '1¢' }];
    var whole = function (v) { return typeof v === 'number' && v % 1 === 0; };
    var split = function (n, P) { var out = [], i; for (i = 0; i < P; i++) { out.unshift(n % 10); n = Math.floor(n / 10); } return out; };

    function read(o, name) {
      var have = o.have, price = o.price;
      if (!whole(have) || !whole(price) || price < 1 || have <= price || have > 999) fail('bank', name + ' needs `have` and `price` in cents, with have bigger than price, up to 999');
      var cols = have >= 100 ? 3 : 2, den = DEN.slice(3 - cols), wallet = Array.isArray(o.wallet) ? o.wallet.slice() : split(have, cols), need = split(price, cols);
      var worth = function (list) { return list.reduce(function (s, n, i) { return s + n * den[i].v; }, 0); };
      if (wallet.length !== cols || !wallet.every(function (n) { return whole(n) && n >= 0 && n <= CAP; }) || worth(wallet) !== have) fail('bank', name + ' has a `wallet` that does not add up to `have`');
      // the known slip: pay with what is already there and never break a coin
      var slip = need.map(function (d, i) { return Math.min(d, wallet[i]); }), i;
      if (worth(slip) === price) fail('bank', name + ' can be paid without breaking a coin: pick a price that needs more small coins than the piggy bank has');
      if (worth(slip) === 0) for (i = cols - 1; i >= 0; i--) if (wallet[i] > 0) { slip[i] = 1; break; }
      // what is left, and the slip on that part: the smaller digit taken from the larger in each place
      var left = have - price, hd = split(have, cols), flip = +hd.map(function (d, k) { return Math.abs(d - need[k]); }).join('');
      return { have: have, price: price, cols: cols, den: den, wallet: wallet, need: need, slip: slip, trap: worth(slip), worth: worth, left: left, flip: flip };
    }
    function plan(r) {
      var w = r.wallet.slice(), steps = [], i;
      var brk = function (q) { if (w[q] === 0) brk(q - 1); w[q] -= 1; w[q + 1] += 10; steps.push({ tap: 'break' + r.den[q].L }); };
      for (i = r.cols - 1; i >= 0; i--) while (w[i] < r.need[i]) brk(i - 1);
      r.need.forEach(function (d, k) { if (d > 0) steps.push({ tap: 'pay' + r.den[k].L, times: d }); });
      return steps;
    }
    function build(o, index, solo, name, example) {
      var r = read(o, name), cols = r.cols, den = r.den, onDone = null, onMissed = null;
      var teach = solo ? 0 : (o.teach == null ? (index === 0 ? 2 : index === 1 ? 1 : 0) : +o.teach);
      var hints = solo ? [] : (Array.isArray(o.hints) ? o.hints : o.hint ? [o.hint] : Array.isArray(spec.hints) ? spec.hints : spec.hint ? [spec.hint] : []);
      if (!solo && !hints.length) fail('bank', name + ' is a guided round with no hint');
      var tag = str(o.tag || spec.tag || 'known_slip');
      var askLeft = o.left != null ? !!o.left : teach === 0, H = askLeft ? 129.6 : 114;
      if (askLeft && r.flip === r.left) fail('bank', name + ' asks what is left, but taking the smaller digit from the larger gives the right answer here: pick other numbers');
      // turns of the "left" dials from 000 to an amount. A dial wraps, so the short way round is used.
      var dialTo = function (amount) { return split(amount, cols).map(function (d, k) { return d === 0 ? null : d <= 5 ? { tap: 'upL' + den[k].L, times: d } : { tap: 'downL' + den[k].L, times: 10 - d }; }).filter(Boolean); };
      var dollars = spec.money === 'dollars' || r.have >= 100;
      var fmt = function (c) { return dollars ? '$' + (c / 100).toFixed(2) : c + '¢'; };
      var toyOf = function (k) { return TOYS[(k + shift) % TOYS.length]; };
      var askFor = function () { return str(o.ask || ('The ' + toyOf(index)[1] + ' costs ' + fmt(r.price) + '. You have ' + fmt(r.have) + '. Put the exact price on the counter.' + (askLeft ? ' Then set how much you will have left.' : ''))); };
      var again = false;
      // what the hand says while it plays: `easy` is the example that opens the game (what to do), else the lesson (why it works)
      var talk = function (easy) {
        var out = [], s = cols - 1, nb = 0, np = 0, sum = 0, was = -1, inPig, first = true; while (r.wallet[s] >= r.need[s]) s -= 1;
        plan(r).forEach(function (st) {
          var L = st.tap.slice(-1), q = den.map(function (d) { return d.L; }).indexOf(L), say;
          if (/^break/.test(st.tap)) {
            say = easy ? (nb ? 'Now break one of those too.' : 'Too few ' + den[q + 1].many + '? Tap Break: 1 ' + den[q].one + ' turns into 10.') : nb ? (q > was ? 'Ten ' + den[q].many + ' now. Break one of them into ' + den[q + 1].many + '.' : 'Now the ' + den[q + 1].many + ' run short. Break a ' + den[q].one + ' too.')
              : r.need[s] + ' ' + den[s].many + ' to pay, ' + (r.wallet[s] ? 'but only ' + r.wallet[s] + ' here' : 'but none here') + (q === s - 1 ? '. Break a ' + den[q].one + '!' : ', and no ' + den[s - 1].many + '. Break a ' + den[q].one + '!');
            nb += 1; was = q; out.push(Object.assign({ say: say }, st)); return;
          }
          sum += st.times * den[q].v; say = st.times + ' ' + (st.times === 1 ? den[q].one : den[q].many); if (np === 0 && !easy) out.push({ wait: 200, say: 'It is still ' + fmt(r.have) + ', only in more pieces.' });
          out.push(Object.assign({ say: easy ? (np ? 'Then the next pile, until it is ' + fmt(r.price) + '.' : 'Tap a pile. Each tap puts one on the counter.') : (np ? 'And ' + say + '. That makes ' : 'Now pay ' + say + ': ') + fmt(sum) + '.' }, st)); np += 1;
        });
        if (askLeft) {
          inPig = plan(r).reduce(function (w, st) { var q = den.map(function (d) { return d.L; }).indexOf(st.tap.slice(-1)); if (/^break/.test(st.tap)) { w[q] -= 1; w[q + 1] += 10; } else w[q] -= st.times; return w; }, r.wallet.slice());
          split(r.left, cols).forEach(function (v, k) { if (!v) return; out.push(Object.assign(first ? { say: 'Paid! In the piggy bank: ' + inPig.map(function (n, j) { return n ? n + ' ' + (n === 1 ? den[j].one : den[j].many) : ''; }).filter(Boolean).join(', ') + '.' } : {}, { tap: 'upL' + den[k].L, times: v })); first = false; });
        }
        return out.concat([{ wait: 200, say: askLeft ? 'Set the dials to what is left: ' + fmt(r.left) + '.' : easy ? 'The exact price! Tap Pay!' : 'Exactly ' + fmt(r.price) + '. The shop is happy!' }]);
      };
      return {
        id: 'buy' + (index + 1), phase: solo ? 'solo' : 'guided', action: 'Pay!', scene: 'paper', height: H,
        say: o.say || (solo ? 'Last toy, all by yourself. Pay the exact price' + (askLeft ? ', then set how much is left.' : '.')
          : teach === 2 ? 'Pay the exact price for the toy. Follow the steps next to your piggy bank: it tells you what to tap.'
          : teach === 1 ? 'The shop takes the exact price only. Break a coin when you run out of smaller ones.'
          : askLeft ? 'The register is blank now. Pay the exact price. Then count the coins still in your piggy bank and set the dials to how much is left.'
          : 'The register is blank now. Count what you put on the counter before you pay.'),
        hints: hints.slice(0, 3),
        win: solo ? '' : str(o.win || 'Sold! ' + fmt(r.price) + ' exactly, and ' + fmt(r.have - r.price) + ' is still in the piggy bank.'),
        talk: talk, asksLeft: askLeft, askNow: function () { return 'The ' + toyOf(index)[1] + ' costs ' + fmt(r.price) + '. You have ' + fmt(r.have) + '. Pay exactly' + (askLeft ? ', then say what is left.' : '!'); }, comeBack: function () { again = this.back = true; },   // after a lesson: no opening step again, and the help stays on
        setup: function (stage, sk) {
          var w = r.wallet.slice(), p = split(0, cols), leftD = askLeft ? split(0, cols) : null, won = false, wave = 0, showTotal = teach >= 1 || again, missed = again, askText = askFor(), k;
          stage.block({ x: 0, y: 0, w: 100, h: H, color: 'linear-gradient(#e8f6f3 0%, #e8f6f3 ' + (7524 / H).toFixed(1) + '%, #d9b98a ' + (7524 / H).toFixed(1) + '%)', round: 0, z: 1 });
          // the shelf: one toy for every round. The one being bought stands out; a toy that is paid for is gone.
          stage.block({ x: 3, y: 15.6, w: 64, h: 1.6, color: '#b98a54', round: 0.8, z: 2 });
          var shelf = [], toyX = function (i) { return 9.5 + i * (total > 5 ? 10 : 11.6); };
          for (k = 0; k < total; k++) (function (i) {
            var here = i === index;
            shelf.push(stage.sprite({ id: here ? 'toy' : 'shelf' + i, emoji: i < index ? (tally[i] ? '⭐' : '🪙') : toyOf(i)[0], size: here ? 10 : i < index ? 4.6 : 6, x: toyX(i), y: here ? 9.6 : i < index ? 12.6 : 12, z: here ? 6 : 4, float: here, label: here ? 'The toy to buy. Tap to see other toys.' : i < index ? 'A toy you bought' : 'A toy for later',
              tap: here ? function (s) { if (won) return; shift = (shift + 1) % TOYS.length; shelf.forEach(function (t, q) { if (q >= index) t.set({ emoji: toyOf(q)[0] }); }); s.pop(); askText = askFor(); wave += 1; draw(); sound('pop'); } : undefined }));
            if (!here) shelf[i].el.style.pointerEvents = 'none'; if (i > index) shelf[i].el.style.opacity = '.55';
          })(k);
          var price = stage.sprite({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#ff8a5c;border:.4cqw solid ' + K.EDGE + ';border-radius:2.4cqw 2.4cqw 2.4cqw .6cqw;box-shadow:0 .8cqw 0 ' + K.EDGE + ';transform:rotate(-3deg);font:700 5.6cqw/1 Fredoka,sans-serif;color:#fff"><span style="font:600 2.4cqw/1.3 Fredoka,sans-serif">PRICE</span>' + fmt(r.price) + '</div>', w: 25, h: 11.4, x: 83, y: 10.4, z: 5, label: 'The price: ' + fmt(r.price) });
          price.el.style.pointerEvents = 'none';
          stage.block({ x: 3, y: 19, w: 94, h: 16.4, color: 'rgba(255,255,255,.96)', border: 'border', round: 3.6, z: 4 });
          var pig = stage.sprite({ id: 'pig', emoji: BANKS[pet], size: 9.6, x: 11, y: 27.2, z: 6, float: true, label: 'Your piggy bank. Tap for another animal.', tap: function (sp) { if (won) return; pet = (pet + 1) % BANKS.length; sp.set({ emoji: BANKS[pet] }).pop(); sound('pop'); } });
          var mood = stage.sprite({ emoji: '💭', size: 4.2, x: 17.6, y: 21.8, z: 7 }), feel = function (e) { mood.set({ emoji: e }).pop(); };
          var ask = stage.label({ id: 'ask', text: askText, x: 58, y: 27.2, w: 72, size: 3.4, z: 5 });
          var told = -1, tell = function (text, ms) { var mine = (wave += 1); told = mine; ask.set(text); sk.after(ms || 3400, function () { if (mine !== wave || won) return; ask.set(nowText()); }); };
          // what to do right now. It is what the line next to the piggy bank says and where the hand points.
          var next = function () {
            var i, q, on = r.worth(p);
            if (on === r.price) return askLeft && leftVal() === 0 ? { left: true } : { pay: true };
            for (i = cols - 1; i >= 0; i--) if (p[i] > r.need[i]) return { back: i };
            for (i = cols - 1; i >= 0; i--) if (p[i] < r.need[i]) break;
            if (w[i] > 0) return { coin: i };
            for (q = i - 1; q >= 0; q--) if (w[q] > 0) break;
            return { brk: q, out: i };
          };
          var nowText = function () {
            var n = next();
            if (teach < 1 || example) return askText;
            if (n.pay) return 'That is the exact price. Tap Pay!';
            if (n.left) return 'Step 2: the price is on the counter. Count the coins still in your piggy bank and set how much is left.';
            if (n.back != null) return 'Too many ' + den[n.back].many + ' on the counter. Tap them to take one back.';
            if (n.coin != null) return 'Step 1: pay ' + fmt(r.price) + ' exactly. Tap your ' + den[n.coin].many + ' to pay with one.';
            return 'You are out of ' + den[n.out].many + ' and still need some. Tap Break: one ' + den[n.brk].one + ' becomes ten ' + den[n.brk + 1].many + '.';
          };

          // coins and bills
          var CX = cols === 3 ? [18, 50, 82] : [27, 73], PW = cols === 3 ? 29 : 40, WY = 52.2, WH = 24.6, CY = 90.4, CH = 19;
          var coin = function (d, s) {
            if (d.v === 100) return '<span style="width:' + (s * 1.7).toFixed(2) + 'cqw;height:' + s + 'cqw;box-sizing:border-box;border-radius:.8cqw;border:.35cqw solid #2f7d3b;background:linear-gradient(#c9efc2,#9bd88f);display:grid;place-items:center;font:700 ' + (s * 0.56).toFixed(2) + 'cqw/1 Fredoka,sans-serif;color:#1d5a2a">$1</span>';
            var pen = d.v === 1;
            return '<span style="width:' + s + 'cqw;height:' + s + 'cqw;box-sizing:border-box;border-radius:50%;border:.35cqw solid ' + (pen ? '#8a4b1c' : '#6b7680') + ';background:radial-gradient(circle at 35% 30%,' + (pen ? '#f3bd8a,#c97a3d' : '#ffffff,#b3bcc5') + ');display:grid;place-items:center;font:700 ' + (s * (pen ? 0.44 : 0.38)).toFixed(2) + 'cqw/1 Fredoka,sans-serif;color:' + (pen ? '#5b2d0c' : '#2f3a44') + '">' + (pen ? '1' : '10') + '</span>';
          };
          var pileHtml = function (i, n, mine) {
            var d = den[i], bill = d.v === 100, s = bill ? (n <= 3 ? 5.4 : 4.4) : n <= 5 ? (cols === 3 ? 5 : 6.2) : n <= 10 ? (cols === 3 ? 4.6 : 5.2) : n <= 15 ? (cols === 3 ? 4.1 : 4.3) : 3.7, out = '', q;
            for (q = 0; q < n; q++) out += coin(d, s);
            var count = n + ' ' + (n === 1 ? d.one : d.many) + (teach === 2 ? ' = ' + fmt(n * d.v) : '');
            return '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;cursor:pointer;background:' + (mine ? 'rgba(255,255,255,.95)' : '#f7e3c4') + ';border:.45cqw ' + (mine ? 'solid #d9d2bd' : 'dashed #b98a54') + ';border-radius:3cqw;padding:.6cqw .4cqw;overflow:hidden">'
              + (mine ? '<div style="font:600 2.7cqw/1.25 Fredoka,sans-serif;color:#6b6252">' + d.many.charAt(0).toUpperCase() + d.many.slice(1) + (teach >= 1 ? ' · ' + d.tag + ' each' : '') + '</div>' : '')
              + '<div style="flex:1;display:grid;grid-template-columns:repeat(' + (bill ? 3 : 5) + ',auto);gap:.4cqw;align-content:center;justify-content:center">' + out + '</div>'
              + (showTotal ? '<div style="font:700 ' + (cols === 3 && teach === 2 ? 2.4 : 2.9) + 'cqw/1.2 Fredoka,sans-serif;white-space:nowrap;color:' + INK + ';background:' + (mine ? '#eef6ff' : '#fff') + ';border-radius:99px;padding:0 1.4cqw">' + count + '</div>' : '') + '</div>';
          };
          stage.label({ text: 'Your piggy bank', x: 50, y: 37.9, size: 2.9, z: 5 });
          var move = function (i, d) {   // d = 1: pay with one coin. d = -1: take one back.
            if (won) return;
            if (d > 0 && w[i] < 1) { mine[i].shake(); sound('no'); tell(solo ? 'That pile is empty.' : 'There are no ' + den[i].many + ' left in the piggy bank.' + (i > 0 && w[i - 1] > 0 ? ' Break a ' + den[i - 1].one + ' to get ten more.' : '')); return; }
            if (d < 0 && p[i] < 1) { paid[i].shake(); return; }
            if (d > 0 && p[i] >= TRAY) { paid[i].shake(); sound('no'); tell(i > 0 ? 'The counter holds ' + TRAY + ' ' + den[i].many + ' at most. Ten ' + den[i].many + ' are worth one ' + den[i - 1].one + ': pay with that.' : 'The counter holds ' + TRAY + ' ' + den[i].many + ' at most.'); return; }
            w[i] -= d; p[i] += d; wave += 1; draw(); (d > 0 ? paid : mine)[i].pop(); sound('tick'); feel(r.worth(p) === r.price ? '😍' : '👀');
          };
          var mine = CX.map(function (x, i) { return stage.sprite({ id: 'pay' + den[i].L, html: '', w: PW, h: WH, x: x, y: WY, z: 6, label: 'Your ' + den[i].many + '. Tap to pay with one.', tap: function () { move(i, 1); } }); });
          var paid = CX.map(function (x, i) { return stage.sprite({ id: 'back' + den[i].L, html: '', w: PW, h: CH, x: x, y: CY, z: 6, label: 'The ' + den[i].many + ' on the counter. Tap to take one back.', tap: function () { move(i, -1); } }); });
          stage.label({ text: 'The counter', x: 50, y: CY - CH / 2 - 2.2, size: 2.9, z: 5 });
          // the exchange window: one bigger coin for ten of the next size down, or ten back for one
          var keys = [];
          var swap = function (q, way) {   // q: the bigger pile. way 'break': one of q becomes ten of q + 1. 'join': ten of q + 1 become one of q.
            if (won) return;
            if (way === 'break') {
              if (w[q] < 1) { mine[q].shake(); sound('no'); tell(q > 0 && w[q - 1] > 0 && !solo ? 'There are no ' + den[q].many + ' to break. Break a ' + den[q - 1].one + ' first: it becomes ten ' + den[q].many + '.' : 'There is no ' + den[q].one + ' in the piggy bank to break.'); return; }
              if (w[q + 1] + 10 > CAP) { mine[q + 1].shake(); sound('no'); tell('That is a lot of ' + den[q + 1].many + ' already. Join ten of them first.'); return; }
              w[q] -= 1; w[q + 1] += 10;
            } else {
              if (w[q + 1] < 10) { mine[q + 1].shake(); sound('no'); tell(solo ? 'There are not ten here to join.' : 'One ' + den[q].one + ' is worth ten ' + den[q + 1].many + '. There are only ' + w[q + 1] + ' in the piggy bank.'); return; }
              w[q + 1] -= 10; w[q] += 1;
            }
            var from = way === 'break' ? q : q + 1, to = way === 'break' ? q + 1 : q;
            var fl = stage.sprite({ html: '<div style="display:grid;place-items:center;width:100%;height:100%">' + coin(den[to], 5) + '</div>', w: 9, h: 6, x: CX[from], y: WY, z: 30 }); fl.moveTo(CX[to], WY); sk.after(420, function () { fl.remove(); });
            wave += 1; draw(); mine[to].pop(); sound('chop'); stage.burst(CX[to], WY, ['✨']);
          };
          var EY = 70.6;
          for (k = 0; k < cols - 1; k++) (function (q) {
            var mid = (CX[q] + CX[q + 1]) / 2, bw = cols === 3 ? 14.6 : 21;
            keys.push({ q: q, way: 'break', w: bw, text: cols === 3 ? 'Break' : 'Break 1 → 10', sp: stage.sprite({ id: 'break' + den[q].L, html: '', w: bw, h: 10.8, x: mid - bw / 2 - 0.5, y: EY, z: 9, label: 'Break one ' + den[q].one + ' into ten ' + den[q + 1].many, tap: function () { swap(q, 'break'); } }) });
            keys.push({ q: q, way: 'join', w: bw, text: cols === 3 ? 'Join' : 'Join 10 → 1', sp: stage.sprite({ id: 'join' + den[q + 1].L, html: '', w: bw, h: 10.8, x: mid + bw / 2 + 0.5, y: EY, z: 9, label: 'Join ten ' + den[q + 1].many + ' into one ' + den[q].one, tap: function () { swap(q, 'join'); } }) });
          })(k);
          var till = stage.sprite({ id: 'till', html: '', w: 94, h: 10, x: 50, y: 106, z: 5, label: 'The register', data: { w: w.slice(), p: p.slice(), pick: 0 } }); till.el.style.pointerEvents = 'none';
          // the second part of a later round: how much is left in the piggy bank, set on one dial for each digit
          var leftVal = function () { return leftD ? +leftD.join('') : 0; }, LX = cols === 3 ? [18.5, 50, 81.5] : [32, 68], dials = [];
          if (askLeft) stage.label({ text: 'Left in your piggy bank', x: 50, y: 113.6, size: 2.7, z: 6 });
          if (askLeft) LX.forEach(function (x, k) {
            var turn = function (d) { if (won) return; leftD[k] = (leftD[k] + d + 10) % 10; wave += 1; draw(); dials[k].pop(); sound('tick'); };
            stage.sprite({ id: 'downL' + den[k].L, html: tile('▼', false, 3.8), w: 10.4, h: 10.6, x: x - 10.6, y: 121.8, z: 9, label: 'Turn the ' + den[k].many + ' digit down', tap: function () { turn(-1); } });
            stage.sprite({ id: 'upL' + den[k].L, html: tile('▲', true, 3.8), w: 10.4, h: 10.6, x: x + 10.6, y: 121.8, z: 9, label: 'Turn the ' + den[k].many + ' digit up', tap: function () { turn(1); } });
            var box = stage.sprite({ html: '', w: 10, h: 10.6, x: x, y: 121.8, z: 5, label: 'What is left: the ' + den[k].many + ' digit' }); box.el.style.pointerEvents = 'none'; dials.push(box);
          });
          var hand = stage.sprite({ emoji: '👆', size: 8.4, x: 50, y: 60, z: 25, float: true }); hand.el.style.pointerEvents = 'none'; hand.hide();
          var draw = function () {
            var on = r.worth(p), left = r.price - on;
            mine.forEach(function (sp, i) { sp.set({ html: pileHtml(i, w[i], true), w: PW, h: WH }); });
            paid.forEach(function (sp, i) { sp.set({ html: pileHtml(i, p[i], false), w: PW, h: CH }); });
            keys.forEach(function (q) { var live = !won && (q.way === 'break' ? w[q.q] >= 1 && w[q.q + 1] + 10 <= CAP : w[q.q + 1] >= 10); q.sp.set({ html: tile(q.text, live && q.way === 'break' && (teach < 1 || next().brk === q.q), q.w < 18 ? 2.8 : 3.1), w: q.w, h: 10.8 }); });
            var note = won ? 'Paid!' : teach === 2 || missed ? (left > 0 ? 'Still ' + fmt(left) + ' to pay' : left < 0 ? fmt(-left) + ' too much' : 'That is the exact price!') : 'Exact price only';
            till.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:2cqw;padding:0 3cqw;background:#23323d;border:.4cqw solid ' + K.EDGE + ';border-radius:2.6cqw;font:600 3.3cqw/1.1 Fredoka,sans-serif;color:#d6f5e6"><span>On the counter <b style="font-size:4.6cqw;color:#ffd45c">' + (showTotal || won ? fmt(on) : '?') + '</b></span><span style="color:' + (left === 0 && (showTotal || won) ? '#8ef0b2' : '#ffd9cc') + '">' + note + '</span></div>', w: 94, h: 10 });
            dials.forEach(function (sp, k) { var pre = dollars && k === 0 ? '$' : dollars && k === 1 ? '.' : '', post = !dollars && k === cols - 1 ? '¢' : ''; sp.set({ html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border:.4cqw solid ' + K.EDGE + ';border-radius:2cqw;background:#fffdf7;font:700 5.2cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + pre + leftD[k] + post + '</div>', w: 10, h: 10.6 }); });
            till.data.w = w.slice(); till.data.p = p.slice(); till.data.pick = leftVal();
            // the step line, and the hand on the one thing to tap
            if (wave !== told && !won) ask.set(nowText());
            var n = next(), at = teach < 1 || won || example ? null : n.coin != null ? [CX[n.coin] + PW / 2 - (cols === 3 ? 3.4 : 6.2), WY + WH / 2 - (cols === 3 ? 2.6 : 5)] : n.brk != null ? [keys[n.brk * 2].sp.x + 4, EY + 4.4] : n.back != null ? [CX[n.back] + PW / 2 - 3.4, CY + CH / 2 - 2.6] : n.left && teach === 2 ? [LX[0] + 14, 124] : null;
            if (at) { hand.show(); hand.moveTo(at[0], at[1]); } else hand.hide();
          };
          draw();
          onMissed = function () {
            if (won) return;
            var on = r.worth(p), left = r.price - on, i, text;
            if (!example && tally[index] === undefined) tally[index] = false;
            sound('no'); pig.shake(); feel('🤔');
            if (left === 0) {
              // the price is paid and the amount left is off: the piggy bank's own coins get counted
              if (!solo) showTotal = true; draw(); mine.forEach(function (sp) { sp.pop(); }); dials.forEach(function (sp) { sp.shake(); });
              tell(solo ? 'The price is paid. But that is not what is left in the piggy bank.' : 'The price is paid. Now count what is still in your piggy bank: ' + den.map(function (d) { return d.many; }).join(', then ') + '.', 5200);
              return;
            }
            price.pop();
            if (!solo) { showTotal = true; missed = true; draw(); }
            // which coin is short? Point at the pile, and at the exchange window when the piggy bank has run out of it.
            for (i = cols - 1; i >= 0; i--) if (p[i] !== r.need[i]) break;
            text = solo ? 'Hmm. That is not the exact price yet.'
              : left > 0 ? 'You put ' + fmt(on) + ' on the counter. The price is ' + fmt(r.price) + ', so ' + fmt(left) + ' is still missing.' + (i >= 0 && p[i] < r.need[i] && w[i] < r.need[i] - p[i] && i > 0 ? ' You need more ' + den[i].many + ': break a ' + den[i - 1].one + '.' : '')
              : 'You put ' + fmt(on) + ' on the counter. That is ' + fmt(-left) + ' too much. Tap a pile on the counter to take a coin back.';
            if (!solo && i >= 0) (left > 0 ? mine : paid)[i].shake();
            tell(text, 5200);
          };
          onDone = function () {
            won = true; wave += 1; if (!example && tally[index] === undefined) tally[index] = sk.round.attempts <= 1; sound('ding'); showTotal = true; draw(); feel('🎉');
            // the wow moment: the coins slide into the register and the toy hops off the shelf to its new owner
            paid.forEach(function (sp, i) { if (p[i] > 0) { var c = stage.sprite({ html: '<div style="display:grid;place-items:center;width:100%;height:100%">' + coin(den[i], 5) + '</div>', w: 9, h: 6, x: CX[i], y: CY, z: 30 }); c.moveTo(83, 10.4); sk.after(450, function () { c.remove(); price.pop(); }); } });
            sk.after(520, function () { shelf[index].moveTo(21.5, 18.4); if (typeof shelf[index].spin === 'function') shelf[index].spin(); pig.pop(); sound('yes'); stage.burst(20, 19, ['💛', '✨']); K.cheer(stage, sk, K.streak(tally, index), 62, 12); });
            ask.set(index === total - 1 ? 'That was the last toy!' : 'Sold! You still have ' + fmt(r.have - r.price) + ' in the piggy bank.');
            if (index === total - 1) sk.after(1900, function () {
              var first = tally.filter(function (v) { return v === true; }).length;
              ask.set('You bought every toy on the shelf! ' + first + ' of ' + total + ' paid exactly the first time.'); stage.burst(50, 50, ['🎉', '⭐', '🪙']); sk.confetti();
            });
          };
        },
        check: function (stage) { var t = stage.get('till'); return !!t && r.worth(t.data.p) === r.price && (!askLeft || t.data.pick === r.left); },
        solution: function () { return plan(r).concat(askLeft ? dialTo(r.left) : []); },
        mistakes: [{ tag: tag, when: function (stage) { var t = stage.get('till'); return !!t && r.worth(t.data.p) === r.trap; },
          say: str(o.why || 'The shop needs the exact price. When the small coins run out, break a bigger coin: it is worth ten of the next size down.'),
          steps: function () { var out = []; r.slip.forEach(function (n, i) { if (n > 0) out.push({ tap: 'pay' + den[i].L, times: n }); }); return out.concat(askLeft ? dialTo(r.flip) : []); } }]
          .concat(askLeft ? [{ tag: 'smaller_from_larger', when: function (stage) { var t = stage.get('till'); return !!t && r.worth(t.data.p) === r.price && t.data.pick === r.flip; },
            say: 'The price is paid. For what is left, count the coins still in the piggy bank. A coin was broken, so the digits do not simply subtract.',
            steps: function () { return plan(r).concat(dialTo(r.flip)); } }] : []),
        onWin: function () { if (onDone) onDone(); },
        onMiss: function () { if (onMissed) onMissed(); },
        ready: function (stage) { var t = stage.get('till'); return !!t && r.worth(t.data.p) > 0 && (!askLeft || t.data.pick > 0); }
      };
    }
    var last = rounds.length - 1, used = [], made = rounds.map(function (o, i) {
      var solo = i === last, pick = solo && Array.isArray(o.alt) && o.alt.length ? S.pick(o.alt) : o;
      if (solo && Array.isArray(o.alt)) o.alt.forEach(function (v, k) { read(v, 'the last round, variant ' + (k + 1)); });
      used[i] = pick; return build(pick, i, solo, solo ? 'the last round' : 'round ' + (i + 1));
    });
    // lessons ("Watch one first!" and "Let's do one together"): the hand plays a sister round, an earlier one or one the child will not meet. Nothing in it is counted.
    var brks = function (x) { return plan(read(x, 'an example')).filter(function (s) { return /^break/.test(s.tap); }).length; };   // how many coins have to be broken
    var demo = function (i, easy) {
      var open = rounds.slice(0, last), alts = (rounds[last].alt || []).filter(function (o) { return o !== used[last]; }), pool = easy ? open.slice(i + 1).concat(alts) : open.slice(0, i).reverse().concat(alts, open.slice(i + 1));
      var o = pool.filter(function (x) { return x !== used[i] && brks(x) === brks(used[i]) && (function () { try { build(Object.assign({}, x, { teach: 2, left: made[i].asksLeft }), 0, false, 'an example', true); return true; } catch (e) { return false; } })(); })[0] || used[i], P = build(Object.assign({}, o, { teach: 2, left: made[i].asksLeft }), Math.min(i, last - 1), false, 'an example', true);
      P.same = o === used[i]; P.solution = function () { return P.talk(easy); }; return P;
    };
    return { demo: demo, title: spec.title, emoji: spec.emoji || '🐷', premise: spec.premise, outro: spec.outro, finaleEmoji: spec.finale || '🏆', rounds: made };
  }
  S.shell.add('bank', bank);
})();
