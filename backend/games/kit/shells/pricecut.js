/* Sidekick game shell: pricecut. Drop Day, a sneaker shop on release day (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The price is a long bar. The WHOLE bar is 100%. The child drags a blade along the bar to where the new price ends, then cuts.
   A percent off is a slice of the bar, not a number to take away from the price. A tax or a tip is a piece added on the end.
     price: 80, off: 25          25% off $80. The bar is cut at $60.                        trap: 55 (80 - 25)
     price: 40, add: 20          20% more. The bar grows to $48.                            trap: 60 (40 + 20)
     price: 60, part: 30         how much is 30% of $60? The bar is marked at $18.          trap: 30
   Round keys: price (10 to 400), one of off, add, part; step (dollars a key press moves, default 1), trap; teach, ask, why, win, say, hint, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), kicks (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var T = K.look('pricecut', { sound: 'chip|-3', fx: 'whoosh', host: '👟', sleek: { bg: ['#14121f', '#2b2150'], acc: '#ff5a36', acc2: '#8f7bff', pattern: 'diag', crew: { style: 'beanie', gear: 'phones', skin: '#8d5a3b', top: '#8f7bff' } } });
  var INKS = [['#ff5a36', '#ffd9cf'], ['#36c5f0', '#d6f4ff'], ['#ffd23f', '#fff4cc'], ['#4ade80', '#dcfce7'], ['#f472b6', '#fde2f1'], ['#e5e7eb', '#6b7280']];
  // a drawn sneaker, side on: 40 wide, 22 tall, centered on x, standing on y
  var kick = function (x, y, s, c, more) {
    var a = P.grad([K.P.light(c[0], 0.2), c[0], K.P.dark(c[0], 0.25)]), b = P.grad(['#ffffff', '#cfd3e6']);
    return P.at(x, y, s, a.def + b.def + D.oval(0, 0.6, 21, 1.8, 'rgba(0,0,0,.4)') + '<path d="M-19 -5q-1 -9 1 -14 3 -2 8 0 1 4 5 4 4 -4 7 -5 5 8 14 9.6 5 1 5 6v1z" fill="' + a.url + '"/><path d="M-19 -5q-.6 -5 -.2 -8.6 5 1.4 8 5.6l1.6 5h-9.4z" fill="' + c[1] + '" opacity=".9"/><path d="M8 -5q1.5 -4 8 -5.2 4.6 1 5 5.4z" fill="' + c[1] + '" opacity=".9"/><path d="M-10 -6.4l5 -4.4 1.8 2.6 5.4 -4.6 1.6 2.6 5 -3.8 -4.6 6 -1.8 -2.4 -5.2 4.4 -1.8 -2.6z" fill="#ffffff"/><path d="M-4.6 -14.6h4.4M-3 -12.4h5M-.8 -10.2h5.4" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/><path d="M-20 -5h41.5q1 2 0 3.6 -1 1.6 -3 1.6h-36q-2.6 0 -2.5 -5.2z" fill="' + b.url + '"/><path d="M-19 -2h39.5" stroke="' + c[0] + '" stroke-width=".9"/>', more);
  };
  S.shell.add('pricecut', function (spec) {
    var money = function (v) { return '$' + (v % 1 ? v.toFixed(2) : v); };
    return K.build('pricecut', spec, {
      picks: ['🧡', '💙', '💛', '💚', '🩷', '🩶'], pickKey: 'kicks', pickLabel: 'Pick this colorway', lines: ['Pick a colorway.', 'Lace them up. Tap 3 times.'], intro: 'Pick a colorway.', host: '👟', hostLabel: 'The shop owner', emoji: '👟', done: 'Sold out.', last: 'Last pair. No help this time.', askSize: 4, cheerAt: [50, 34],
      read: function (o, name) {
        var kind = o.off != null ? 'off' : o.add != null ? 'add' : o.part != null ? 'part' : '', pc = o[kind], step = o.step || 1;
        if (!kind || !(o.price >= 10 && o.price <= 400) || !(pc > 0 && pc < 100)) fail('pricecut', name + ' needs `price` (10 to 400) and one of `off`, `add`, `part` (1 to 99)');
        var ans = K.nice(kind === 'off' ? o.price * (100 - pc) / 100 : kind === 'add' ? o.price * (100 + pc) / 100 : o.price * pc / 100), top = kind === 'add' ? o.price * 2 : o.price, ok = function (v) { return typeof v === 'number' && v >= 0 && v <= top && Math.abs(v / step - Math.round(v / step)) < 1e-6; };
        if (!ok(ans) || !ok(o.trap) || o.trap === ans) fail('pricecut', name + ': the answer ' + ans + ' and `trap` must be steps of ' + step + ' from 0 to ' + top);
        return { kind: kind, price: o.price, pc: pc, ans: ans, trap: o.trap, step: step, top: top, big: step * (o.price / step >= 100 ? 20 : 10) };
      },
      data: function (G) { return { n: G.r.kind === 'part' ? 0 : G.r.price }; },
      say: function (G) { return G.r.kind === 'add' ? 'Drag the blade out to the full price. The whole bar is 100%.' : 'Drag the blade along the price bar. The whole bar is 100%.'; },
      ask: function (G) { var r = G.r; return r.kind === 'off' ? money(r.price) + ' sneakers, ' + r.pc + '% off. Cut the price!' : r.kind === 'add' ? money(r.price) + ' plus ' + r.pc + '% tax. What do you pay?' : 'Mark ' + r.pc + '% of ' + money(r.price) + '.'; },
      action: function (G) { return G.r.kind === 'off' ? 'Cut it' : 'Lock it in'; },
      win: function (G) { var r = G.r, p = K.nice(r.price * r.pc / 100); return r.kind === 'part' ? r.pc + '% of ' + money(r.price) + ' is ' + money(p) + '.' : r.pc + '% of ' + money(r.price) + ' is ' + money(p) + '. ' + money(r.price) + (r.kind === 'off' ? ' − ' : ' + ') + money(p) + ' = ' + money(r.ans) + '.'; },
      why: function (G) { var r = G.r; return r.pc + '% is not ' + money(r.pc) + '. It is ' + r.pc + ' out of every 100, a slice of the whole bar.'; },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans, from = r.kind === 'part' ? 0 : r.price, k = Math.round(Math.abs(v - from) / r.step), b = r.big / r.step, up = v > from, out = []; if (Math.floor(k / b)) out.push({ tap: up ? 'moreBig' : 'lessBig', times: Math.floor(k / b) }); if (k % b) out.push({ tap: up ? 'more' : 'less', times: k % b }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 26, 100, 72, 3, true), laces = 0, cut = false, x0 = 9, full = 82, u = full / r.top, by = 74, sign = K.readout(X, 50, 61, 44, 10);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 40, x: 50, y: 52, label: 'The sneaker', hand: [62, 58], onTap: function (n) { laces = n; fx.boom(st, 'spark', 46 + n * 3, 44, { colors: [INKS[X.memo.kind][0], '#ffffff'], n: 16 }); } });
        var move = function (dv) { return function () { var v = K.nice(d.n + dv); if (v < 0 || v > r.top) { sound('no'); return; } d.n = v; d.moved = true; cut = false; sound(Math.abs(dv) > r.step ? 'pop' : 'tick'); }; };
        X.key('lessBig', '− $' + r.big, 14, 21, false, r.big + ' dollars less', move(-r.big), 4, 107); X.key('less', '− $' + r.step, 38, 21, false, r.step + ' dollars less', move(-r.step), 4, 107); X.key('more', '+ $' + r.step, 62, 21, false, r.step + ' dollars more', move(r.step), 4, 107); X.key('moreBig', '+ $' + r.big, 86, 21, false, r.big + ' dollars more', move(r.big), 4, 107);
        K.touch(st, { x: 3, y: 66, w: 94, h: 26, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + d.n * u, by + 17]; }, value: function () { return d.n; }, want: function (px) { return K.nice(Math.max(0, Math.min(r.top, Math.round((px - x0) / u / r.step) * r.step))); }, set: function (v) { d.n = v; d.moved = true; cut = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var c = INKS[X.memo.kind], s = '', i, w = r.price * u, nx = x0 + d.n * u, done = X.won(), show = X.teach >= 2 || X.help || done, g = P.grad([P.light(c[0], 0.15), P.dark(c[0], 0.18)]);
            if (!X.started()) { s += P.glow(50, 52, 40, c[0], 0.5) + kick(50, 70, 1.5 + laces * 0.05, c, X.step() === 1 ? 'class="k-bob"' : ''); }
            else {
              s += g.def + P.glow(50, 44, 26, c[0], 0.4) + kick(50, 55, 0.98, c);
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
            V.set(s); sign.set(money(d.n), d.moved && show && r.kind !== 'part' && d.n !== r.price ? (d.n < r.price ? money(K.nice(r.price - d.n)) + ' off' : money(K.nice(d.n - r.price)) + ' added') : '', 5.4);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved)) || d.n === r.ans) return null; var far = Math.abs(d.n - r.ans) >= r.big, up = d.n < r.ans; return [up ? (far ? 88 : 64) : far ? 16 : 40, 113]; },
          miss: function () { cut = true; fx.shake(st, 1.2); X.say(d.n === r.trap ? 'That is ' + r.pc + ' dollars, not ' + r.pc + ' percent.' : Math.abs(d.n - r.ans) < r.price * 0.08 ? 'So close. Check what 10% is worth.' : 'Not that much. Find 10% of the bar first.'); X.later(4200, function () { cut = false; X.say(X.askFor()); }); },
          win: function () { var c = INKS[X.memo.kind][0]; fx.flash(st, 'rgba(255,255,255,.7)'); fx.punch(st, 50, 48, 1.12); fx.boom(st, 'spark', x0 + d.n * u, by + 5, { n: 34, colors: [c, '#ffffff'] }); fx.boom(st, 'confetti', 50, 60, { n: 50, colors: [c, '#ffffff', T.acc2] }); X.say(X.index === X.total - 1 ? 'Sold out. Legendary drop.' : 'Sold! Next pair.'); if (X.index === X.total - 1) fx.finale(X, [c, '#ffffff', T.acc2]); }
        };
      }
    });
  });
})();
