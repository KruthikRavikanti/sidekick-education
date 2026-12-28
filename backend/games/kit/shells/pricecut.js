/* Sidekick game shell: pricecut. Drop Day, a sneaker shop on release day (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The price is a long bar. The WHOLE bar is 100%. The child drags a blade along the bar to where the new price ends, then cuts.
   A percent off is a slice of the bar, not a number to take away from the price. A tax or a tip is a piece added on the end.
     price: 80, off: 25          25% off $80. The bar is cut at $60.                        trap: 55 (80 - 25)
     price: 40, add: 20          20% more. The bar grows to $48.                            trap: 60 (40 + 20)
     price: 60, part: 30         how much is 30% of $60? The bar is marked at $18.          trap: 30
     item: '🍕'                  this picture in place of the sneaker, for a tip or for interest (write your own `ask`)
   Three more jobs, each with its own hands:
     wall: 50, of: 30            the stock wall: spray 30% of the 50 boxes. Ten rows, so a row is 10%.   trap: 30
     deal: 50, then: [-20, -10]  two deals in a row. The second one starts from the NEW price.            trap: 35 (30% off at once)
     was: 40, now: 50            resale day: hook the percent tape on a price and read the change on it.  trap: 20 (measured on the new price)
   Round keys: price (10 to 400), one of off, add, part; step (dollars a key press moves, default 1), trap, item; teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), kicks (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var T = K.look('pricecut', { sound: 'chip|-3', fx: 'whoosh', host: '👟', sleek: { bg: ['#14121f', '#2b2150'], acc: '#ff5a36', acc2: '#8f7bff', pattern: 'diag', crew: { style: 'beanie', gear: 'phones', skin: '#8d5a3b', top: '#8f7bff' } }, art: function (p) { return '<text x="50" y="' + (p.top - 3.4) + '" font-size="13.2" font-weight="700" letter-spacing="-.4" text-anchor="middle" fill="#ff5a36" font-family="Lexend,Fredoka,sans-serif">DROP DAY</text>'; } });
  var INKS = [['#ff5a36', '#ffd9cf'], ['#36c5f0', '#d6f4ff'], ['#ffd23f', '#fff4cc'], ['#4ade80', '#dcfce7'], ['#f472b6', '#fde2f1'], ['#e5e7eb', '#6b7280']];
  // a drawn sneaker, side on: 40 wide, 22 tall, centered on x, standing on y
  var kick = function (x, y, s, c, more) {
    var a = P.grad([K.P.light(c[0], 0.2), c[0], K.P.dark(c[0], 0.25)]), b = P.grad(['#ffffff', '#cfd3e6']);
    return P.at(x, y, s, a.def + b.def + D.oval(0, 0.6, 21, 1.8, 'rgba(0,0,0,.4)') + '<path d="M-19 -5q-1 -9 1 -14 3 -2 8 0 1 4 5 4 4 -4 7 -5 5 8 14 9.6 5 1 5 6v1z" fill="' + a.url + '"/><path d="M-19 -5q-.6 -5 -.2 -8.6 5 1.4 8 5.6l1.6 5h-9.4z" fill="' + c[1] + '" opacity=".9"/><path d="M8 -5q1.5 -4 8 -5.2 4.6 1 5 5.4z" fill="' + c[1] + '" opacity=".9"/><path d="M-10 -6.4l5 -4.4 1.8 2.6 5.4 -4.6 1.6 2.6 5 -3.8 -4.6 6 -1.8 -2.4 -5.2 4.4 -1.8 -2.6z" fill="#ffffff"/><path d="M-4.6 -14.6h4.4M-3 -12.4h5M-.8 -10.2h5.4" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/><path d="M-20 -5h41.5q1 2 0 3.6 -1 1.6 -3 1.6h-36q-2.6 0 -2.5 -5.2z" fill="' + b.url + '"/><path d="M-19 -2h39.5" stroke="' + c[0] + '" stroke-width=".9"/>', more);
  };
  var GRAN = ['Sold. A grandma took the first pair.', 'Grandma is back for a second pair.', 'Grandma brought a spreadsheet.', 'Grandma is running the resale chat now.'], LINE = ['40', '120', '310', '790', '1,600', '4,000'];
  var money0 = function (v) { return '$' + v; };
  // the stock wall: ten rows, so every row is 10%. Boxes fill from the bottom row up
  var JOBS = {
    wall: {
      read: function (o, no) { var n = o.wall, p = o.of, a = K.nice(n * p / 100); if (!(n >= 10 && n <= 200 && n % 10 === 0) || !(p > 0 && p < 100) || a % 1) no('needs `wall` (10 to 200, whole tens) and `of`, a percent that gives whole boxes'); if (!(o.trap % 1 === 0 && o.trap >= 0 && o.trap <= n) || o.trap === a) no('needs a `trap` from 0 to ' + n); return { n: n, pc: p, ans: a, trap: o.trap, cols: n / 10 }; },
      data: function () { return { n: 0 }; }, say: 'Drag up the wall to spray boxes. Each row is 10%.', action: 'Seal the wall',
      ask: function (r) { return r.pc + '% of these ' + r.n + ' boxes are limited edition. Spray them!'; }, win: function (r) { return r.pc + '% of ' + r.n + ' is ' + r.ans + '. That is ' + r.pc + ' out of every 100.'; }, why: function (r) { return r.trap === r.pc && r.n !== 100 ? r.pc + '% means ' + r.pc + ' out of 100. This wall is not 100 boxes.' : 'Ten rows make the whole wall, so one row is 10%.'; },
      how: function (r) { return ['This wall has ' + r.n + ' boxes in ten rows. One row is 10%.', 'We need ' + r.pc + '%. Spray up, row by row.', 'That is ' + r.ans + ' boxes. Seal it!']; },
      lesson: function (r) { return ['Ten rows make the wall. One row is 10%: ' + r.cols + ' boxes.', r.pc % 10 ? r.pc + '% is ' + Math.floor(r.pc / 10) + ' rows and a bit more: ' + r.ans + ' boxes.' : r.pc + '% is ' + r.pc / 10 + (r.pc === 10 ? ' row.' : ' rows. That is ' + r.ans + ' boxes.')]; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, k = Math.floor(v / r.cols), out = []; if (k) out.push({ tap: 'row', times: k }); if (v % r.cols) out.push({ tap: 'more', times: v % r.cols }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, walls = Math.ceil(r.cols / 10), bw = walls > 1 ? 3.9 : 6.4, bh = 5, W = (walls > 1 ? 20 : 10) * bw + (walls > 1 ? 2 : 0), x0 = 14 + (82 - W) / 2, by = 84.6, bx = function (c) { return x0 + c * bw + (c >= 10 ? 2 : 0); }, add = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > r.n) { sound('no'); return; } d.n = v; d.moved = true; sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); if (dv > 0) fx.boom(st, 'spark', bx((v - 1) % r.cols) + bw / 2, by - Math.floor((v - 1) / r.cols) * bh - 2, { n: 8, colors: [INKS[X.memo.kind][0], '#ffffff'] }); }; };
        X.key('lessRow', '− row', 14, 21, false, 'one row less', add(-r.cols), 4, 108); X.key('less', '− 1', 38, 21, false, 'one box less', add(-1), 4.4, 108); X.key('more', '+ 1', 62, 21, false, 'one box more', add(1), 4.4, 108); X.key('row', '+ row', 86, 21, false, 'one row more', add(r.cols), 4, 108);
        K.touch(st, { x: x0 - 3, y: by - 10 * bh - 3, w: r.cols * bw + (walls > 1 && r.cols > 10 ? 2 : 0) + 6, h: 10 * bh + 7, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.n; }, want: function (px, py) { var row = Math.floor((by - py) / bh), c = px > bx(10) && walls > 1 ? Math.floor((px - 2 - x0) / bw) : Math.floor((px - x0) / bw); if (row < 0) return 0; row = Math.min(9, row); return row * r.cols + Math.max(0, Math.min(r.cols - 1, c)) + 1; }, set: function (v) { d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var c = INKS[X.memo.kind], done = X.won(), show = X.teach >= 2 || X.help || done, s = '', g = P.grad([P.light(c[0], 0.25), c[0], P.dark(c[0], 0.2)]), row, k, all = walls * 10, pr = Math.round(d.n / r.n * 1000) / 10; s += g.def + P.glow(x0 + r.cols * bw / 2, 60, 40, c[0], 0.22);
            if (!done) s += K.txt(bx(0), 31.4, r.n + ' boxes', 5.4, T.ink, 'start') + (r.cols < 10 ? K.txt(x0 + W, 31.4, 'a full wall is 100', 3.3, T.soft, 'end') : r.cols > 10 ? K.txt(x0 + W, 31.4, '100 and 100', 3.6, T.soft, 'end') : '');
            for (row = 0; row < 10; row++) for (k = 0; k < all; k++) { var x = bx(k), y = by - (row + 1) * bh, real = k < r.cols, on = real && row * r.cols + k < d.n; if (!real) { s += D.rect(x + 0.3, y + 0.3, bw - 0.6, bh - 0.6, row * 10 < r.pc && show ? 'rgba(255,255,255,.14)' : 'none', 0.5, 'stroke="rgba(255,255,255,.2)" stroke-width=".22" stroke-dasharray=".8 .7"'); continue; }
              s += D.rect(x + 0.25, y + 0.3, bw - 0.5, bh - 0.6, on ? g.url : '#4a4170', 0.6) + D.rect(x + 0.1, y + 0.3, bw - 0.2, 1.3, on ? c[1] : '#6a5f97', 0.4) + (on && bw > 5 ? D.rect(x + bw / 2 - 1, y + 2.5, 2, 1, '#ffffff', 0.3, 'opacity=".85"') : ''); }
            for (row = 1; row <= 10; row++) if (show || row === 10 || row === 5) s += K.txt(x0 - 2, by - row * bh + 3.8, row * 10 + '%', 3.2, row * 10 === pr ? '#ffffff' : T.soft, 'end');
            s += D.rect(x0 - 1.4, by + 0.4, W + 2.8, 1.5, '#8f7bff', 0.7) + D.rect(24, 88.4, 52, 10, 'rgba(255,255,255,.1)', 2) + K.txt(50, 95.4, show ? d.n + ' boxes = ' + pr + '%' : d.n + (d.n === 1 ? ' box' : ' boxes'), 5.2, T.ink);
            if (done) s += '<g class="k-pop">' + kick(85, 92, 0.52, c) + '</g>';
            V.set(s);
          },
          point: function () { if (d.n === r.ans) return null; if (d.n > r.ans) return [d.n - r.ans >= r.cols ? 16 : 40, 114]; return [r.ans - d.n >= r.cols ? 88 : 64, 114]; },
          miss: function () { var pr = Math.round(d.n / r.n * 1000) / 10; X.say(d.n + ' boxes is ' + pr + '% of this wall. You need ' + r.pc + '%.'); }, at: function () { return [50, 60]; }
        };
      }
    },
    // two deals in a row: the second bar is as long as whatever the first one left
    deal: {
      read: function (o, no) { var t = o.then, a, b; if (!Array.isArray(t) || t.length !== 2 || !(o.deal >= 10 && o.deal <= 400)) no('needs `deal` (10 to 400) and `then`: two percents, minus for off'); a = K.nice(o.deal * (100 + t[0]) / 100); b = K.nice(a * (100 + t[1]) / 100); if (a % 1 || b % 1) no('must give whole dollars, not ' + a + ' and ' + b); if (!(o.trap % 1 === 0) || o.trap === b || o.trap < 0) no('needs a `trap` that is not ' + b); return { p: o.deal, t: t, a: a, ans: b, trap: o.trap, tags: o.tags || ['', ''], max: Math.max(o.deal, a, b, o.trap) * 1.14 }; },
      data: function (r) { return { a: r.p, n: r.p, on: 0, did: [false, false] }; }, say: 'Set the first deal. Then set the second one on the NEW price.', action: 'Ring it up',
      ask: function (r) { return money0(r.p) + ' pair. ' + r.t.map(function (v) { return Math.abs(v) + '% ' + (v < 0 ? 'off' : 'more'); }).join(', then ') + '. What do you pay?'; },
      win: function (r) { return '$' + r.p + ' became $' + r.a + ', then $' + r.ans + '. The second deal used the $' + r.a + '.'; }, why: function (r) { return 'You took the second percent of the OLD $' + r.p + '. By then the price is $' + r.a + '.'; },
      how: function (r) { return ['The top bar is the first deal. ' + Math.abs(r.t[0]) + '% makes $' + r.a + '.', 'The second bar starts from $' + r.a + ' now, not from $' + r.p + '.', Math.abs(r.t[1]) + '% of that, and you pay $' + r.ans + '.']; },
      lesson: function (r) { var one = function (from, t, to) { var d = Math.abs(to - from); return Math.abs(t) + '% of $' + from + ' is $' + d + '. ' + (t < 0 ? 'Take it off' : 'Add it on') + ': $' + to + '.'; }; return [one(r.p, r.t[0], r.a), 'The price changed! Now all of it, 100%, is $' + r.a + '.', one(r.a, r.t[1], r.ans)]; },
      steps: function (r, slip) { var go = function (v) { var k = Math.abs(v), o = []; if (Math.floor(k / 10)) o.push({ tap: v > 0 ? 'moreBig' : 'lessBig', times: Math.floor(k / 10) }); if (k % 10) o.push({ tap: v > 0 ? 'more' : 'less', times: k % 10 }); return o; }; return go(r.a - r.p).concat([{ tap: 'bar1' }], go((slip ? r.trap : r.ans) - r.a)); },
      check: function (r, d) { return d.a === r.a && d.n === r.ans; }, trap: function (r, d) { return d.a === r.a && d.n === r.trap; }, ready: function (r, d) { return d.did[0] && d.did[1]; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 24, u = 72 / r.max, Y = [42, 68], h = 11, live = function () { return X.started() && !X.won(); };
        var put = function (i, v) { v = Math.max(0, Math.min(Math.floor(r.max), v)); if (i) d.n = v; else { d.a = v; d.n = v; d.did[1] = false; } d.did[i] = true; d.on = i; d.moved = true; }, now = function (i) { return i ? d.n : d.a; };
        [['lessBig', '− $10', -10], ['less', '− $1', -1], ['more', '+ $1', 1], ['moreBig', '+ $10', 10]].forEach(function (a, j) { X.key(a[0], a[1], 14 + j * 24, 21, false, a[1] + ' on the lit bar', function () { var v = now(d.on) + a[2]; if (v < 0 || v > r.max) { sound('no'); return; } put(d.on, v); sound(Math.abs(a[2]) > 1 ? 'pop' : 'tick'); }, 4, 109); });
        [0, 1].forEach(function (i) { K.hot(X, 'bar' + i, 11.5, Y[i] + 5.5, 17, 17, i ? 'The second deal' : 'The first deal', function () { d.on = i; sound('ding'); });
          K.touch(st, { x: 21, y: Y[i] - 4, w: 78, h: 21, z: 9, dir: 'h', on: live, start: function () { d.on = i; }, at: function () { return d.on === i ? [x0 + now(i) * u, Y[i] + h + 4.6] : null; }, value: function () { return now(i); }, want: function (px) { return Math.max(0, Math.min(Math.floor(r.max), Math.round((px - x0) / u))); }, set: function (v) { put(i, v); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        return {
          draw: function () {
            var c = INKS[X.memo.kind], done = X.won(), show = X.teach >= 2 || X.help || done, g = P.grad([P.light(c[0], 0.15), P.dark(c[0], 0.18)]), s = g.def, i, j;
            for (i = 0; i < 2; i++) { var from = i ? d.a : r.p, to = now(i), t = r.t[i], y = Y[i], on = d.on === i && !done, W = from * u, w = to * u, sleep = i && !d.did[0] && !done;
              s += '<g opacity="' + (sleep ? 0.4 : 1) + '">' + D.rect(3, y - 1, 16.4, h + 2, on ? c[0] : '#4a4170', 2.4) + K.txt(11.2, y + 7.200, (t < 0 ? '−' : '+') + Math.abs(t) + '%', 4.6, on ? '#14121f' : '#ffffff');
              s += K.txt(x0, y - 2, (i ? 'then, from $' : 'first, from $') + from, 3.7, on ? '#ffffff' : T.soft, 'start') + D.rect(x0, y, W, h, 'rgba(255,255,255,.08)', 1.4, 'stroke="' + (on ? '#ffffff' : T.line) + '" stroke-width="' + (on ? 0.6 : 0.4) + '" stroke-dasharray="1.4 1"') + D.rect(x0, y, Math.min(W, w), h, g.url, 1.4) + (w > W ? D.rect(x0 + W + 0.3, y, w - W - 0.3, h, T.acc2, 1.2) : '');
              for (j = 1; j < 10; j++) s += D.line(x0 + W * j / 10, y + 6.500, x0 + W * j / 10, y + h, 'rgba(255,255,255,.6)', 0.35);
              if (show) s += D.rect(x0, y + h + 0.8, W / 10, 1, T.acc2) + K.txt(x0, y + h + 5.4, '10% = $' + K.nice(from / 10), 3.4, P.light(T.acc2, 0.4), 'start');
              s += D.line(x0 + w, y - 1, x0 + w, y + h + 1.4, '#ffffff', 0.9) + (d.did[i] || done ? D.rect(Math.min(84, x0 + w + 1.4), y + 2, 13, 7, '#14121f', 1.4) + K.txt(Math.min(84, x0 + w + 1.4) + 6.5, y + 7.200, '$' + to, 4.6, '#ffffff') : '') + '</g>'; }
            s += K.txt(4, 33.6, money0(r.p), 7, T.soft, 'start') + (d.did[0] ? D.line(3, 31.4, 9 + String(r.p).length * 4.6, 31.4, T.acc, 0.9) : '') + kick(82, 36, 0.6, c);
            s += K.txt(4, 97, 'you pay', 4, T.soft, 'start') + K.txt(24, 97.600, '$' + d.n, 9, d.did[1] ? '#ffffff' : T.soft, 'start'); if (done) s += D.pic('👵', 90, 92, 14, 'class="k-pop"'); V.set(s);
          },
          point: function () { var t = d.a !== r.a ? 0 : 1, v = t ? r.ans - d.n : r.a - d.a; return !v ? null : d.on !== t ? [13, Y[t] + 8] : v >= 10 ? [88, 114] : v > 0 ? [64, 114] : v <= -10 ? [16, 114] : [40, 114]; },
          miss: function () { X.say(d.a !== r.a ? 'Fix the first deal. What is ' + Math.abs(r.t[0]) + '% of $' + r.p + '?' : d.n === r.trap ? 'That is ' + Math.abs(r.t[1]) + '% of the old price. Use the second bar.' : 'First deal: perfect. Now ' + Math.abs(r.t[1]) + '% of $' + r.a + '.'); }, at: function () { return [x0 + d.n * u, Y[1] + 5]; }
        };
      }
    },
    // resale day: the tape measures the change against the price it is hooked on
    was: {
      read: function (o, no) { var a = o.was, b = o.now, p = K.nice(Math.abs(b - a) / a * 100); if (!(a > 0 && b >= 0 && a !== b) || p % 1 || p > 100) no('needs `was` and `now` with a whole percent of change up to 100'); if (!(o.trap % 1 === 0 && o.trap >= 0 && o.trap <= 100) || o.trap === p) no('needs a `trap` from 0 to 100'); return { was: a, now: b, ans: p, trap: o.trap, up: b > a }; },
      data: function () { return { n: 0, on: '' }; }, say: 'Drag the percent tape onto a price. Then slide the arrow to where the change ends.', action: 'Post it',
      ask: function (r) { return 'From $' + r.was + ' to $' + r.now + '. What percent ' + (r.up ? 'up' : 'down') + '?'; }, win: function (r) { return 'The change is $' + Math.abs(r.now - r.was) + '. That is ' + r.ans + '% of the $' + r.was + ' it was.'; }, why: function (r) { return 'You measured with the new price. Percent change starts from what it WAS.'; },
      how: function (r) { return ['The % tape stretches to fit a price. Hook it on what it WAS.', { at: 1, say: 'The colored part on the tape is the change.' }, 'Slide the arrow to its end: ' + r.ans + '%.']; },
      lesson: function (r) { return ['The first price is the whole, 100%. The tape goes on $' + r.was + '.', 'It went ' + (r.up ? 'up' : 'down') + ' $' + Math.abs(r.now - r.was) + '. Slide to where that ends: ' + r.ans + '%.']; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans, out = [{ drag: 'tape', to: slip ? 'zNow' : 'zWas' }]; if (Math.floor(v / 10)) out.push({ tap: 'moreBig', times: Math.floor(v / 10) }); if (v % 10) out.push({ tap: 'more', times: v % 10 }); return out; },
      check: function (r, d) { return !!d.on && d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return !!d.on && d.n > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, x0 = 5, u = 76 / Math.max(r.was, r.now), dif = Math.abs(r.now - r.was), live = function () { return X.started() && !X.won(); }, zs = {}, rowY = { was: 46, now: 67 }, len = function () { return (d.on === 'now' ? r.now : r.was) * u; };
        [['zWas', 'was'], ['zNow', 'now']].forEach(function (z) { zs[z[1]] = st.zone({ id: z[0], x: 3, y: rowY[z[1]] - 1, w: 94, h: 19, look: 'ghost', align: 'end', pad: 1, capacity: 1, accepts: 'tape', showLabel: false, label: z[1] === 'was' ? 'The old price' : 'The new price', z: 4, onDrop: function (sp) { sp.pop(); sound('ding'); } }); });
        X.g(st.sprite({ id: 'tape', html: '<svg viewBox="0 0 12 12"><rect x=".6" y="1" width="10.800" height="10.400" rx="2.600" fill="#ffd23f"/><rect x=".6" y="1" width="10.800" height="3" rx="1.500" fill="#ffe88a"/><circle cx="6" cy="6.600" r="3.300" fill="#2b2150"/><text x="6" y="8.200" font-size="4.400" font-weight="700" text-anchor="middle" fill="#ffd23f" font-family="Lexend,sans-serif">%</text></svg>', w: 12, h: 12, x: 88, y: 92, z: 12, drag: true, kind: 'tape', label: 'The percent tape' }));
        st.on('change', function () { if (!live()) return; var on = zs.was.count ? 'was' : zs.now.count ? 'now' : ''; if (on !== d.on) { d.on = on; d.moved = true; X.say(X.askFor()); X.draw(); } });
        var move = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > 100) { sound('no'); return; } d.n = v; d.moved = true; sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); }; };
        [['lessBig', '− 10%', -10], ['less', '− 1%', -1], ['more', '+ 1%', 1], ['moreBig', '+ 10%', 10]].forEach(function (a, j) { X.key(a[0], a[1], 14 + j * 24, 21, false, a[1], move(a[2]), 4, 109); });
        ['was', 'now'].forEach(function (k) { K.touch(st, { x: 2, y: rowY[k] + 6, w: 79, h: 13, z: 9, dir: 'h', on: function () { return live() && d.on === k; }, at: function () { return [x0 + d.n / 100 * len(), rowY[k] + 18.4]; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(100, Math.round((px - x0) / len() * 100))); }, set: function (v) { d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); });
        return {
          draw: function () {
            var c = INKS[X.memo.kind], done = X.won(), show = X.teach >= 1 || X.help || done, s = '', g = P.grad([P.light(c[0], 0.15), P.dark(c[0], 0.18)]), hot = r.up ? '#4ade80' : '#ff9d66', i; s += g.def + kick(22, 43.4, 0.72, c) + K.txt(95, 34.6, (r.up ? '▲ up $' : '▼ down $') + dif, 5.4, hot, 'end') + K.txt(95, 41, 'the change', 3.4, T.soft, 'end');
            [['was', r.was, 'WAS'], ['now', r.now, 'NOW']].forEach(function (b) { var y = rowY[b[0]], w = b[1] * u; s += D.rect(x0, y, w, 9, b[0] === 'was' ? '#6a5f97' : g.url, 1.4); if (b[0] === 'now' && r.up) s += D.rect(x0 + r.was * u, y, dif * u, 9, hot, 1.4); if (b[0] === 'now' && !r.up) s += D.rect(x0 + w, y, dif * u, 9, 'none', 1.4, 'stroke="' + hot + '" stroke-width=".6" stroke-dasharray="1.4 1"'); if (w > 22) s += K.txt(x0 + 2.4, y + 6.300, b[2] + ' $' + b[1], 4.6, b[0] === 'was' ? '#ffffff' : '#14121f', 'start'); else s += K.txt(x0 + r.was * u - 2, y + 6.3, b[2] + ' $' + b[1], 4.6, '#ffffff', 'end'); });
            if (d.on) { var y = rowY[d.on] + 9.6, L = len(); s += D.rect(x0, y, 79, 6, '#ffd23f', 0.6, 'opacity=".28"') + D.rect(x0, y, L, 6, '#ffd23f', 0.6) + '<g class="' + (fx.calm ? '' : 'k-pop') + '">' + D.rect(x0, y, dif * u, 3.2, hot, 0.4) + D.rect(x0, y, dif * u, 3.2, 'none', 0.4, 'stroke="#2b2150" stroke-width=".3"') + '</g>'; for (i = 0; i <= 20; i++) s += D.line(x0 + L * i / 20, y + 6, x0 + L * i / 20, y + (i % 2 ? 5 : 4), '#2b2150', i % 10 ? 0.3 : 0.6); if (show) for (i = 0; i <= 10; i += 5) s += K.txt(x0 + L * i / 10, y + 9.4, i * 10 + '%', 3.2, '#ffe88a', i ? 'middle' : 'start'); s += D.line(x0 + d.n / 100 * L, y - 0.8, x0 + d.n / 100 * L, y + 7.4, '#2b2150', 1.5) + D.line(x0 + d.n / 100 * L, y - 0.8, x0 + d.n / 100 * L, y + 7.4, '#ffffff', 0.8); }
            else if (!done) s += D.rect(x0 + 34, 87, 40, 10, 'none', 2, 'stroke="#ffd23f" stroke-width=".4" stroke-dasharray="1.4 1.2"') + K.txt(x0 + 54, 93.4, 'percent tape →', 3.7, '#ffd23f');
            s += K.txt(x0, 95.4, (r.up ? '▲ ' : '▼ ') + d.n + '%', 8, d.n ? hot : T.soft, 'start');
            if (done) s += D.pic('👵', 90, 92, 14, 'class="k-pop"');
            V.set(s);
          },
          point: function () { if (d.on !== 'was') return d.on ? [92, 80] : [92, 98]; var v = r.ans - d.n; return !v ? null : v >= 10 ? [88, 114] : v > 0 ? [64, 114] : v <= -10 ? [16, 114] : [40, 114]; },
          miss: function () { X.say(d.on === 'now' ? 'That tape is on the new price. Hook it on what it WAS.' : 'Look where the change ends on the tape.'); }, at: function () { return [50, 56]; }
        };
      }
    }
  };

  S.shell.add('pricecut', function (spec) {
    var money = function (v) { return '$' + (v % 1 ? v.toFixed(2) : v); };
    return K.build('pricecut', spec, {
      picks: ['🧡', '💙', '💛', '💚', '🩷', '🩶'], pickKey: 'kicks', pickLabel: 'Pick this colorway', lines: ['Pick a colorway.', 'Lace them up. Tap 3 times.'], intro: 'Pick a colorway. Then lace them up.', host: '👟', hostLabel: 'The shop owner', emoji: '👟', done: 'Sold out.', last: 'Last pair. No help this time.', askSize: 4, cheerAt: [50, 34],
      read: function (o, name) {
        var job = o.wall ? 'wall' : o.was ? 'was' : o.deal ? 'deal' : ''; if (job) { var jr = JOBS[job].read(o, function (m) { fail('pricecut', name + ' ' + m); }); jr.job = JOBS[job]; return jr; }
        var kind = o.off != null ? 'off' : o.add != null ? 'add' : o.part != null ? 'part' : '', pc = o[kind], step = o.step || 1;
        if (!kind || !(o.price >= 10 && o.price <= 400) || !(pc > 0 && pc < 100)) fail('pricecut', name + ' needs `price` (10 to 400) and one of `off`, `add`, `part` (1 to 99)');
        var ans = K.nice(kind === 'off' ? o.price * (100 - pc) / 100 : kind === 'add' ? o.price * (100 + pc) / 100 : o.price * pc / 100), top = kind === 'add' ? o.price * 2 : o.price, ok = function (v) { return typeof v === 'number' && v >= 0 && v <= top && Math.abs(v / step - Math.round(v / step)) < 1e-6; };
        if (!ok(ans) || !ok(o.trap) || o.trap === ans) fail('pricecut', name + ': the answer ' + ans + ' and `trap` must be steps of ' + step + ' from 0 to ' + top);
        return { kind: kind, item: o.item || '', price: o.price, pc: pc, ans: ans, trap: o.trap, step: step, top: top, big: step * (o.price / step >= 100 ? 20 : 10) };
      },
      data: function (G) { if (G.r.job) return G.r.job.data(G.r); return { n: G.r.kind === 'part' ? 0 : G.r.price }; },
      say: function (G) { return G.r.job ? G.r.job.say : G.r.kind === 'add' ? 'Drag the blade out to the full price. The whole bar is 100%.' : 'Drag the blade along the price bar. The whole bar is 100%.'; },
      ask: function (G) { var r = G.r; return r.job ? r.job.ask(r) : r.kind === 'off' ? money(r.price) + ' sneakers, ' + r.pc + '% off. Cut the price!' : r.kind === 'add' ? money(r.price) + ' plus ' + r.pc + '% tax. What do you pay?' : 'Mark ' + r.pc + '% of ' + money(r.price) + '.'; },
      action: function (G) { return G.r.job ? G.r.job.action : G.r.kind === 'off' ? 'Cut it' : 'Lock it in'; },
      win: function (G) { var r = G.r, p = K.nice(r.price * r.pc / 100); return r.job ? r.job.win(r) : r.kind === 'part' ? r.pc + '% of ' + money(r.price) + ' is ' + money(p) + '.' : r.pc + '% of ' + money(r.price) + ' is ' + money(p) + '. ' + money(r.price) + (r.kind === 'off' ? ' − ' : ' + ') + money(p) + ' = ' + money(r.ans) + '.'; },
      how: function (G) { var r = G.r; if (r.job) return r.job.how(r); var t = K.nice(r.price / 10); return ['The whole bar is 100%. The little lines cut it in tens.', 'One tenth is ' + money(t) + '. ' + r.pc + '% is ' + money(K.nice(r.price * r.pc / 100)) + '.', r.kind === 'off' ? 'Slide the blade back that far, then cut.' : r.kind === 'add' ? 'Slide the blade out that far.' : 'Slide the blade to that spot.']; },
      lesson: function (G) {
        var r = G.r; if (r.job) return r.job.lesson(r); var t = r.price / 10, p = K.nice(r.price * r.pc / 100), tens = Math.floor(r.pc / 10) * 10, rest = r.pc - tens, m = function (q) { return money(K.nice(r.price * q / 100)); };
        return ['The whole bar is ' + money(r.price) + '. One tenth, 10%, is ' + money(K.nice(t)) + '.', !rest ? (r.pc > 10 ? r.pc + '% is ' + r.pc / 10 + ' of those: ' + money(p) + '.' : '') : (tens ? tens + '% is ' + m(tens) + ' and ' : '') + rest + '% is ' + m(rest) + (tens ? '. Together ' + money(p) + '.' : '.'), r.kind === 'off' ? 'Off means take it away. Cut ' + money(p) + '.' : r.kind === 'add' ? 'Added on top: ' + money(p) + ' more.' : 'So slide to ' + money(p) + '.'].filter(Boolean);
      },
      why: function (G) { var r = G.r; return r.job ? r.job.why(r) : r.pc + '% is not ' + money(r.pc) + '. It is ' + r.pc + ' out of every 100, a slice of the whole bar.'; },
      steps: function (G, slip) { if (G.r.job) return G.r.job.steps(G.r, slip); var r = G.r, v = slip ? r.trap : r.ans, from = r.kind === 'part' ? 0 : r.price, k = Math.round(Math.abs(v - from) / r.step), b = r.big / r.step, up = v > from, out = []; if (Math.floor(k / b)) out.push({ tap: up ? 'moreBig' : 'lessBig', times: Math.floor(k / b) }); if (k % b) out.push({ tap: up ? 'more' : 'less', times: k % b }); return out; },
      check: function (r, d) { return r.job ? r.job.check(r, d) : d.n === r.ans; }, trap: function (r, d) { return r.job ? r.job.trap(r, d) : d.n === r.trap; }, ready: function (r, d) { return r.job ? r.job.ready(r, d) : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 72, 3, true), laces = 0, cut = false, x0 = 9, full = 82, u = full / r.top, by = 74, sign = r.job ? null : K.readout(X, 50, 61, 44, 10);
        var queue = st.sprite({ html: '', w: 52, h: 5, x: 34, y: 3.6, z: 6, label: 'People in line' }); queue.el.style.pointerEvents = 'none'; var crowd = function () { queue.set({ html: '<div style="font:600 3.5cqw/1 Lexend,sans-serif;color:' + T.soft + ';display:flex;align-items:center;gap:1.4cqw;height:100%"><i style="width:2cqw;height:2cqw;border-radius:50%;background:' + T.acc + '"></i>IN LINE&nbsp; ' + LINE[X.index + (X.won() ? 1 : 0)] + '</div>', w: 52, h: 5 }); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 40, x: 50, y: 52, label: 'The sneaker', hand: [62, 58], onTap: function (n) { laces = n; fx.boom(st, 'spark', 46 + n * 3, 44, { colors: [INKS[X.memo.kind][0], '#ffffff'], n: 16 }); } });
        var H = r.job ? r.job.scene(X, V) : null;
        if (!H) {
        var move = function (dv) { return function () { var v = K.nice(d.n + dv); if (v < 0 || v > r.top) { sound('no'); return; } d.n = v; d.moved = true; cut = false; sound(Math.abs(dv) > r.step ? 'pop' : 'tick'); }; };
        X.key('lessBig', '− $' + r.big, 14, 21, false, r.big + ' dollars less', move(-r.big), 4, 107); X.key('less', '− $' + r.step, 38, 21, false, r.step + ' dollars less', move(-r.step), 4, 107); X.key('more', '+ $' + r.step, 62, 21, false, r.step + ' dollars more', move(r.step), 4, 107); X.key('moreBig', '+ $' + r.big, 86, 21, false, r.big + ' dollars more', move(r.big), 4, 107);
        K.touch(st, { x: 3, y: 66, w: 94, h: 26, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + d.n * u, by + 17]; }, value: function () { return d.n; }, want: function (px) { return K.nice(Math.max(0, Math.min(r.top, Math.round((px - x0) / u / r.step) * r.step))); }, set: function (v) { d.n = v; d.moved = true; cut = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        }
        return {
          draw: function () {
            crowd(); if (H && X.started()) { H.draw(); return; }
            var c = INKS[X.memo.kind], s = '', i, w = r.price * u, nx = x0 + d.n * u, done = X.won(), show = X.teach >= 2 || X.help || done, g = P.grad([P.light(c[0], 0.15), P.dark(c[0], 0.18)]);
            if (!X.started()) { s += P.glow(50, 52, 40, c[0], 0.5) + kick(50, 70, 1.5 + laces * 0.05, c, X.step() === 1 ? 'class="k-bob"' : ''); }
            else {
              s += g.def + P.glow(50, 44, 26, c[0], 0.4) + (r.item ? D.pic(r.item, 50, 42.5, 24, done ? 'class="k-pop"' : '') : kick(50, 55, 0.98, c));
              // the bar: all of it is 100%
              s += D.rect(x0, by, w, 11, 'rgba(255,255,255,.1)', 1.6, 'stroke="' + T.line + '" stroke-width=".4"');
              if (r.kind === 'add' && d.n > r.price) s += D.rect(x0, by, w, 11, g.url, 1.6) + D.rect(x0 + w + 0.4, by, nx - x0 - w - 0.4, 11, T.acc2, 1.2); else s += D.rect(x0, by, Math.max(0, nx - x0), 11, g.url, 1.6);
              if (cut || done) if (r.kind === 'off' && nx < x0 + w) s += '<g class="k-fall" style="animation-direction:reverse;animation-duration:.9s;animation-fill-mode:forwards">' + D.rect(nx, by, x0 + w - nx, 11, P.dark(c[0], 0.5), 1.6) + '</g>';
              for (i = 1; i < 10; i++) s += D.line(x0 + w * i / 10, by + (i === 5 ? 0 : 6.5), x0 + w * i / 10, by + 11, 'rgba(255,255,255,.55)', 0.4);
              // teaching: the percent rail over the bar, and what one tenth is worth
              if (show) { for (i = 0; i <= 10; i += r.kind === 'add' ? 5 : 2) s += Math.abs(nx - x0 - w * i / 10) < 5 ? '' : K.txt(x0 + w * i / 10, by - 1.6, i * 10 + '%', 3, T.soft); s += D.rect(x0, by + 11.8, w / 10, 1, T.acc2) + K.txt(x0, by + 16.6, '10% = ' + money(K.nice(r.price / 10)), 3.4, P.light(T.acc2, 0.4), 'start'); }
              else s += K.txt(x0, by - 1.6, '0%', 3, T.soft) + (Math.abs(nx - x0 - w) < 6 ? '' : K.txt(x0 + w, by - 1.6, '100%', 3, T.soft));
              s += (Math.abs(nx - x0 - w) < 12 ? '' : K.txt(x0 + w, by + 16.6, money(r.price), 3.6, T.ink, 'end')) + D.line(nx, by - 3.6, nx, by + 14, '#ffffff', 0.9) + D.poly([[nx - 2, by - 5.4], [nx + 2, by - 5.4], [nx, by - 2.4]], '#ffffff');
            }
            V.set(s); if (sign) sign.set(money(d.n), d.moved && show && r.kind !== 'part' && d.n !== r.price ? (d.n < r.price ? money(K.nice(r.price - d.n)) + ' off' : money(K.nice(d.n - r.price)) + ' added') : '', 5.4);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || (d.n === r.ans && !H)) return null; if (H) return H.point(); var far = Math.abs(d.n - r.ans) >= r.big, up = d.n < r.ans; return [up ? (far ? 88 : 64) : far ? 16 : 40, 113]; },
          miss: function () { if (H) { fx.shake(st, 1); H.miss(); X.later(5200, function () { X.say(X.askFor()); }); return; } cut = true; fx.shake(st, 1.2); X.say(d.n === r.trap ? 'That is ' + r.pc + ' dollars, not ' + r.pc + ' percent.' : Math.abs(d.n - r.ans) < r.price * 0.08 ? 'So close. Check what 10% is worth.' : 'Not that much. Find 10% of the bar first.'); X.later(4200, function () { cut = false; X.say(X.askFor()); }); },
          win: function () { var c = INKS[X.memo.kind][0]; fx.flash(st, 'rgba(255,255,255,.7)'); fx.punch(st, 50, 48, 1.12); var q = H ? H.at() : [x0 + d.n * u, by + 5]; fx.boom(st, 'spark', q[0], q[1], { n: 34, colors: [c, '#ffffff'] }); fx.boom(st, 'confetti', 50, 60, { n: 50, colors: [c, '#ffffff', T.acc2] }); X.say(X.index === X.total - 1 ? 'Sold out. Grandma got the last pair.' : GRAN[X.index % 4]); if (X.index === X.total - 1) fx.finale(X, [c, '#ffffff', T.acc2]); }
        };
      }
    });
  });
})();
