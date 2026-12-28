/* Sidekick game shell: splitbill. Split the Bill, a late dinner that has to be paid (grade 6). It sits on core.js, look.js, pieces.js.
   The receipt is the work paper. Dave had the lobster and never has his wallet. Four jobs, each with its own hands:
     deal: [3264, 32]          long division. The bills lie in rows of 32, one for each person: a full row goes round once. What is left breaks
                               into ten smaller bills each. Nobody gets any? Then a 0 has to be stamped.          trap: 12 (the 0 is left out)
     proof: [4200, 14, 30]     Dave says 4,200 for 14 people is 30 each. Let them pay into the jar, then stamp PAID or NOT YET.   trap: stamped with an empty jar
     point: [3.6, 0.25]        the register did 36 x 25 = 900. Slide the pepper to where the point goes and see the bowls.        trap: 90
     swap: [9.6, 1.2]          $9.60, one gumball is $1.20. Change dollars into dimes or pennies on both, then buy row by row.    trap: only the price is changed
   Round keys: one job from the list; what (words for point), trap, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), bowls (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, nice = K.nice, seen = 0;

  var T = K.look('splitbill', { sound: 'bell|-5', fx: 'coin', host: '🧾', sleek: { bg: ['#5a1a26', '#2b0b13'], acc: '#ffcb47', acc2: '#57d0a5', light: false, pattern: 'none', crew: { style: 'bun', gear: 'glasses', skin: '#e2ab82', hair: '#26202e', top: '#ffffff' } }, art: function (p) {
    var t = p.top, Tt = p.T, w = P.grad(['#10132b', '#28305a', '#6b3f6b']), b = P.grad(['#8c4a2c', '#6b3320', '#4e2216']), s = w.def + b.def, i, h = t + 25;
    // the window behind the table: the city at night, and three lamps
    s += '<rect width="100" height="' + (h + 2) + '" fill="' + w.url + '"/>'; for (i = 0; i < 9; i++) { var bw = 9 + p.rnd() * 5, bh = 14 + p.rnd() * 24; s += P.tower(6 + i * 11.4, h, bw, bh, ['#333a6b', '#2a3059', '#3d3563'][i % 3], 0.42, 5 + i * 7); }
    s += P.moon(72, t - 14, 4) + D.rect(0, h - 1.5, 100, 4, '#3a1119') + D.rect(49, 0, 1.6, h, '#3a1119'); [18, 82].forEach(function (x) { s += D.line(x, 0, x, t - 8, '#1b0a10', 0.7) + P.glow(x, t, 26, '#ffcb6b', 0.5) + D.path('M' + (x - 7) + ' ' + (t - 2) + 'q1 -7 7 -7t7 7z', '#d9482b') + D.oval(x, t - 2, 7, 1.2, '#ffe9b0'); });
    // the table, planks running toward you
    s += '<rect y="' + h + '" width="100" height="' + (Tt - h) + '" fill="' + b.url + '"/>'; for (i = -3; i < 14; i++) s += D.line(50 + (i - 5) * 8, h, 50 + (i - 5) * 15, Tt, '#3a180f', 0.4, 'opacity=".55"'); s += D.rect(0, h, 100, 1.2, '#b4683f', 0, 'opacity=".8"') + P.glow(50, h + 40, 60, '#ffcb6b', 0.22) + D.rect(74, t + 1.2, 25, 6.4, 'rgba(27,8,14,.72)', 3.2);
    s += '<g opacity=".95">' + D.circ(3, Tt - 16, 10, '#f7f1e6') + D.circ(3, Tt - 16, 7.6, '#e4d9c6') + '</g>' + p.pic('🥟', 4, Tt - 16, 10) + p.pic('🥠', 96, Tt - 5, 9) + D.path('M88 ' + (Tt - 1) + 'l12 -26M91.500 ' + (Tt - 1) + 'l11 -24', 'none', 'stroke="#c9302c" stroke-width="1.100"');
    return s;
  } });

  /* ---- small makers */
  var PAPER = '#fffaf0', INK = '#2a1a1e', RED = '#d9364a', FAINT = '#a08d80';
  var paper = function (x, y, w, h, more) { var i, n = Math.round(w / 3), d = 'M' + x + ' ' + y + 'H' + (x + w) + 'V' + (y + h); for (i = 0; i < n; i++) d += 'l' + (-w / n / 2).toFixed(2) + ' 1.400l' + (-w / n / 2).toFixed(2) + ' -1.400'; return '<g ' + (more || '') + '>' + D.path(d + 'Z', 'rgba(20,5,8,.35)', 'transform="translate(.6 1.1)"') + D.path(d + 'Z', PAPER) + '</g>'; };
  var dash = function (x, y, w) { return D.path('M' + x + ' ' + y + 'h' + w, 'none', 'stroke="#cdbfae" stroke-width=".4" stroke-dasharray="1.400 1"'); };
  var com = function (v) { var s = String(nice(v)).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, ','); return s.join('.'); };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, close = function (a, b) { return Math.abs(a - b) < 1e-6; };
  var PLACE = ['ones', 'tens', 'hundreds', 'thousands'], CASH = [['#ffd35c', '#b97f14'], ['#7ec8f2', '#2a74a8'], ['#8fd694', '#3a8a4a'], ['#d7a8f0', '#7d47a5']];
  // one bill or coin of a place, in a box of w by h
  var cash = function (pl, x, y, w, h, more) { var c = CASH[pl]; return pl === 0 ? D.circ(x + w / 2, y + h / 2, Math.min(w, h) * 0.44, c[0], 'stroke="' + c[1] + '" stroke-width="' + Math.min(0.5, w * 0.1) + '" ' + (more || '')) : D.rect(x + w * 0.06, y + h * 0.12, w * 0.88, h * 0.76, c[0], Math.min(0.7, w * 0.12), 'stroke="' + c[1] + '" stroke-width="' + Math.min(0.4, w * 0.07) + '" ' + (more || '')) + (w > 3.6 ? D.circ(x + w / 2, y + h / 2, h * 0.2, c[1], 'opacity=".7"') : ''); };
  var DAVE = ['Dave had the lobster.', 'Dave is in the restroom.', 'Dave says he will get the next one.', 'Dave is checking his other jacket.', 'Dave paid his part. In nickels.'];

  var JOBS = {
    /* ================ long division, dealt out in rows */
    deal: {
      action: 'Print it', say: 'Swipe a full row to the people: one bill each. Then bring down the next digit.',
      read: function (o, no) {
        var n = o.deal[0], v = o.deal[1], s = String(n), i = 1; if (!int(n, 100, 9999) || !int(v, 11, 34) || n % v) no('needs `deal`: [total up to 9999, people 11 to 34] that comes out even'); while (+s.slice(0, i) < v) i += 1; if (!int(o.trap, 1, 9999) || o.trap === n / v) no('needs a `trap`: the number on the receipt with the slip');
        return { n: n, v: v, s: s, from: i - 1, ans: n / v, trap: o.trap };
      },
      data: function (r) { return { i: r.from, cur: +r.s.slice(0, r.from + 1), dealt: 0, zero: false, q: [] }; },
      list: function (d) { return d.q.concat([d.dealt > 0 ? d.dealt : d.zero ? 0 : null]); }, val: function (d) { var t = JOBS.deal.list(d).filter(function (x) { return x !== null; }).join(''); return t ? +t : 0; },
      ask: function (r, i) { return ['Friday dinner', 'Dave has a birthday', 'The whole band ate here', 'Two soccer teams, one table', 'Dave brought his cousins'][(i || 0) % 5] + ': $' + com(r.n) + ' for ' + r.v + ' people. What does each one pay?'; },
      win: function (r) { return com(r.n) + ' ÷ ' + r.v + ' = ' + r.ans + '. Check: ' + r.v + ' × ' + r.ans + ' = ' + com(r.n) + '.'; },
      why: function (r) { return String(r.ans).indexOf('0') >= 0 ? 'When nobody gets one, that place still needs a 0. ' + r.trap + ' each pays only $' + com(r.trap * r.v) + '.' : 'There are still digits to bring down. ' + r.trap + ' each pays only $' + com(r.trap * r.v) + '.'; },
      how: function (r) { var a = String(r.ans), z = a.indexOf('0'), n = 0, i, out = ['One column for each person. A full row is one bill each.', { at: +a[0], say: 'No full row left? Bring down the next digit.' }]; if (z > 0) { for (i = 0; i < z; i++) n += +a[i] + 1; out.push({ at: n, say: 'Not enough for one each here. So write a 0!' }); } return out; },
      lesson: function (r) {
        var a = String(r.ans), out = [], n = 0, cur = +r.s.slice(0, r.from + 1), i; for (i = 0; i < a.length; i++) { var pl = PLACE[r.s.length - 1 - r.from - i], q = +a[i]; out.push({ at: n, say: q ? cur + ' ' + pl + ' for ' + r.v + ' people: ' + q + ' each, ' + (cur - q * r.v) + ' left.' : 'Only ' + cur + ' ' + pl + '. Nobody gets one, so write 0.' }); n += Math.max(1, q) + 1; cur = (cur - q * r.v) * 10 + (+r.s[r.from + i + 1] || 0); } return out;
      },
      steps: function (r, slip) {
        var a = String(r.ans), out = [], i, stop = slip && a.indexOf('0') < 0; for (i = 0; i < a.length; i++) { var q = +a[i]; if (q) out.push({ tap: 'deal', times: q }); else if (!slip) out.push({ tap: 'zero' }); if (stop && String(r.trap).length === i + 1) break; if (i < a.length - 1) out.push({ tap: 'down' }); } return out;
      },
      check: function (r, d) { return d.i === r.s.length - 1 && d.cur === 0 && JOBS.deal.val(d) === r.ans; }, trap: function (r, d) { return JOBS.deal.val(d) === r.trap; }, ready: function (r, d) { return d.q.length > 0 || d.dealt > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, last = r.s.length - 1, out = false, cw = Math.min(6.4, 90 / r.v), x0 = 50 - cw * r.v / 2, ty = 60, back = [], pl = function () { return last - d.i; };
        var save = function () { back.push(JSON.stringify([d.i, d.cur, d.dealt, d.zero, d.q])); d.moved = true; out = false; };
        var k1 = X.key('deal', 'One each', 20, 34, true, 'Give one bill to each person', function () { if (d.cur < r.v) { sound('no'); X.say('Only ' + d.cur + ' ' + PLACE[pl()] + '. Not enough for ' + r.v + ' people.'); return; } save(); d.cur -= r.v; d.dealt += 1; d.zero = false; sound('pop'); fx.boom(st, 'coin', 50, 56, { n: 9, size: 0.7 }); fx.note(st, 50, 52, '+1 each', '#ffe08a'); }, 4.6, 109.5);
        var k2 = X.key('zero', '0 each', 49, 21, false, 'Nobody gets one here: write 0', function () { if (d.cur >= r.v) { sound('no'); X.say('A full row is left. Everyone can get one.'); return; } if (d.dealt) { sound('no'); X.say('They already got ' + d.dealt + ' here.'); return; } save(); d.zero = true; sound('ding'); }, 4.4, 109.5);
        var dn = X.key('down', '↓ next', 72, 22, false, 'Bring down the next digit', function () { if (d.cur >= r.v) { sound('no'); X.say('A full row is left. Give it out first.'); return; } if (d.i >= last) { sound('no'); X.say('No more digits. Print it!'); return; } save(); d.q = JOBS.deal.list(d); d.i += 1; d.cur = d.cur * 10 + (+r.s[d.i]); d.dealt = 0; d.zero = false; sound('chop'); fx.boom(st, 'dust', 50, 80, { n: 16, colors: ['#ffe08a', '#ffffff'] }); }, 4.4, 109.5);
        X.key('undo', '↩', 91.5, 12, false, 'Take the last step back', function () { if (!back.length) { sound('no'); return; } var q = JSON.parse(back.pop()); d.i = q[0]; d.cur = q[1]; d.dealt = q[2]; d.zero = q[3]; d.q = q[4]; d.moved = back.length > 0; out = false; sound('tick'); }, 5, 109.5);
        K.touch(st, { x: 3, y: 52, w: 94, h: 48, z: 8, on: live, scrub: { y: ['deal', 'deal'] }, per: 6, tap: function (x, y) { var rows = Math.ceil(d.cur / r.v), rh = Math.min(4.6, 33 / Math.max(6, rows)); return rows && y > 64.5 && y < 67 + rows * rh && Math.abs(x - 50) < cw * r.v / 2 + 2 ? 'deal' : null; } });   // a tap has to land on a row of bills
        return {
          draw: function () {
            var s = '', i, k, won = X.won(), show = X.teach >= 1 || X.help || won, L = JOBS.deal.list(d), cx = function (c) { return 47 + c * 9.5; }, c = CASH[pl()];
            // the receipt, with the division written the way it is done on paper
            s += paper(5, 27, 90, 22.5); s += K.txt(34, 45.3, r.v, 7.5, RED, 'end') + D.path('M37 47.500q3 -5.500 0 -11.500H' + (cx(last) + 6), 'none', 'stroke="' + INK + '" stroke-width=".8"');
            for (i = 0; i <= last; i++) { var used = i <= d.i; s += K.txt(cx(i), 45.300, r.s[i], 7.500, used ? INK : FAINT); if (i > d.i || i === d.i) s += ''; }
            for (i = 0; i < L.length; i++) { var X0 = cx(r.from + i), now = i === L.length - 1 && !won; if (out && !won) continue; if (L[i] !== null) s += K.txt(X0, 34.600, L[i], 7.500, '#0f8a5f', 'middle', now && !fx.calm ? ' class="k-pop"' : ''); else if (now) s += D.rect(X0 - 3, 28.300, 6, 7, 'none', 1, 'stroke="#0f8a5f" stroke-width=".5" stroke-dasharray="1.200 1"'); else if (show) s += K.txt(X0, 34.600, '?', 6.500, RED); }
            if (out && !won) { var t = String(JOBS.deal.val(d)); for (i = 0; i < t.length; i++) s += '<g class="k-pop">' + K.txt(cx(last - t.length + 1 + i), 34.600, t[i], 7.500, RED) + '</g>'; }
            s += K.txt(8, 32, 'each pays', 3.300, FAINT, 'start') + K.txt(8, 37, '$' + com(JOBS.deal.val(d)), 5, out && !won ? RED : '#0f8a5f', 'start') + K.txt(8, 45.300, 'people', 3.300, FAINT, 'start');
            // the people: one head over every column
            for (i = 0; i < r.v; i++) { var hx = x0 + (i + 0.5) * cw, hr = Math.min(1.700, cw * 0.36); s += D.circ(hx, 54.500, hr, ['#f0c3a0', '#8d5a3b', '#c68a5e', '#5e3a26', '#e2ab82'][(i * 7) % 5]) + D.path('M' + (hx - hr) + ' ' + (54.500 - hr * 0.1) + 'a' + hr + ' ' + hr + ' 0 0 1 ' + hr * 2 + ' 0q' + -hr + ' ' + -hr * 0.7 + ' ' + -hr * 2 + ' 0z', ['#1d1a22', '#7a3b1b', '#3b2419'][i % 3]) + D.path('M' + (hx - hr * 1.150) + ' ' + (54.500 + hr * 2.100) + 'q0 ' + -hr * 1.200 + ' ' + hr * 1.150 + ' ' + -hr * 1.200 + 't' + hr * 1.150 + ' ' + hr * 1.200 + 'z', ['#ff6b57', '#57d0a5', '#ffcb47', '#7ec8f2'][i % 4]); }
            // the bills on the table, in rows of one for each person
            var rows = Math.ceil(d.cur / r.v), rh = Math.min(4.6, 33 / Math.max(6, rows)), full = Math.floor(d.cur / r.v); s += D.rect(3, 58.800, 94, 39.500, 'rgba(25,8,10,.42)', 2.500) + D.rect(3, 58.800, 94, 5.600, 'rgba(25,8,10,.4)', 2.500) + K.txt(6, 62.900, d.cur + ' ' + PLACE[pl()], 4.300, P.light(c[0], 0.2), 'start') + K.txt(94, 62.900, full ? full + (full === 1 ? ' full row' : ' full rows') : d.cur ? 'not enough for a row' : 'nothing here', 3.700, full ? '#ffe08a' : '#ffb3a8', 'end');
            for (k = 0; k < rows; k++) { var y = 65.800 + k * rh, on = k < full; if (on) s += D.rect(x0 - 0.6, y - 0.05, cw * r.v + 1.200, rh - 0.1, 'rgba(255,224,138,' + (k === 0 ? 0.42 : 0.16) + ')', 0.8); for (i = 0; i < r.v; i++) { if (k * r.v + i < d.cur) s += cash(pl(), x0 + i * cw, y, cw, rh, on ? '' : 'opacity=".8"'); else if (!on) s += D.rect(x0 + i * cw + cw * 0.12, y + rh * 0.18, cw * 0.76, rh * 0.64, 'none', 0.3, 'stroke="#ffb3a8" stroke-width=".25" stroke-dasharray=".7 .6"'); } }
            if (!d.cur) { // the table is empty here: show what one person holds so far, place by place
              var held = L.map(function (q) { return q || 0; }), pw = Math.min(27, 88 / held.length); s += K.txt(50, 70.500, d.i < last ? 'All gone. Bring down the ' + r.s[d.i + 1] + '.' : 'One person pays', 4, '#ffe9c9'); held.forEach(function (q, j) { var pp = last - r.from - j, X1 = 50 + (j - (held.length - 1) / 2) * pw, z; for (z = 0; z < q; z++) s += cash(pp, X1 - 5.500 + (z % 3 - 1) * 3, 84 - Math.floor(z / 3) * 4.300 - (z % 3) * 0.500, 11, 6); if (!q) s += D.rect(X1 - 5, 82.500, 10, 6, 'none', 1, 'stroke="#ffb3a8" stroke-width=".4" stroke-dasharray="1.200 1"') + K.txt(X1, 87, '0', 4.500, '#ffb3a8'); s += K.txt(X1, 94.800, q + ' ' + (q === 1 ? PLACE[pp].slice(0, -1) : PLACE[pp]), 3.500, P.light(CASH[pp][0], 0.25)); }); } else if (!full && d.i < last && show && (d.dealt || d.zero)) s += K.txt(50, 92, 'Each one left breaks into 10 ' + PLACE[pl() - 1] + '.', 3.700, '#ffe9c9');
            dn.set({ html: K.tile(d.i < last ? '↓ bring ' + r.s[d.i + 1] : '↓ none', d.i < last && d.cur < r.v && (d.dealt > 0 || d.zero), 4), w: 22, h: 12 }); V.set(s);
            // every digit is done: the three keys have nothing left to do, so the big button takes their place
            if (X.started()) { var end = won || d.i >= last && !d.cur && (d.dealt > 0 || d.zero); [k1, k2, dn].forEach(function (q) { if (end) q.hide(); else q.show(); }); X.go(end ? [won ? 50 : 43, 109.5, won ? 76 : 76, 12] : null, 'Print it'); }
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.cur >= r.v ? [24, 116] : !d.dealt && !d.zero ? [52, 116] : d.i < last ? [75, 116] : null; },
          miss: function () { out = true; var v = JOBS.deal.val(d); X.say(d.cur >= r.v ? 'There is still a full row on the table.' : v === r.ans ? 'Almost. Empty the table first.' : r.v + ' people × $' + v + ' is only $' + com(v * r.v) + '. The bill was $' + com(r.n) + '.'); fx.shake(st, 0.8); X.later(6500, function () { out = false; X.say(X.askFor()); }); }
        };
      }
    },

    /* ================ is Dave right? multiply back */
    proof: {
      action: 'File it', say: 'Let everyone pay into the jar. Then drag a stamp onto the receipt.',
      read: function (o, no) { var b = o.proof[0], n = o.proof[1], c = o.proof[2]; if (!int(b, 100, 9999) || !int(n, 11, 39) || !int(c, 1, 999) || b % n) no('needs `proof`: [bill, people, what Dave says each one pays]'); return { b: b, n: n, c: c, real: b / n, yes: n * c === b, kind: n * c === b ? 'yes' : 'no' }; },
      data: function () { return { t: 0, o: 0, v: '' }; }, ask: function (r) { return 'Dave says $' + com(r.b) + ' ÷ ' + r.n + ' is $' + r.c + ' each. Is he right?'; },
      win: function (r) { return r.yes ? 'Yes: ' + r.n + ' × ' + r.c + ' = ' + com(r.b) + '. It matches the bill.' : 'No: ' + r.n + ' × ' + r.c + ' = ' + com(r.n * r.c) + '. It should be $' + r.real + ' each.'; },
      why: function (r) { return r.yes ? 'You stamped it with an empty jar. Multiply back first: ' + r.n + ' × ' + r.c + '.' : 'Nobody checked. ' + r.n + ' × ' + r.c + ' is $' + com(r.n * r.c) + ', and the bill is $' + com(r.b) + '.'; },
      how: function (r) { return ['Let everybody pay what Dave says.', { at: Math.floor(r.n / 10) + r.n % 10, say: 'Does the money match the red line? Now stamp it.' }]; },
      lesson: function (r) { var t = Math.floor(r.n / 10), u = r.n % 10; return ['If ' + r.c + ' is right, then ' + r.n + ' × ' + r.c + ' must make the bill.', { at: t, say: t * 10 + ' people pay $' + com(t * 10 * r.c) + '. ' + (u ? u + ' more pay $' + com(u * r.c) + '.' : '') }, { at: t + u, say: 'That makes $' + com(r.n * r.c) + '. ' + (r.yes ? 'It matches!' : 'The bill is $' + com(r.b) + ', so no.') }]; },
      steps: function (r, slip) { if (slip) return [{ drag: 'yes', to: 'slip' }]; var out = [{ tap: 'ten', times: Math.floor(r.n / 10) }]; if (r.n % 10) out.push({ tap: 'one', times: r.n % 10 }); out.push({ drag: r.yes ? 'yes' : 'no', to: 'slip' }); return out; },
      check: function (r, d) { return d.t * 10 + d.o === r.n && d.v === (r.yes ? 'yes' : 'no'); }, trap: function (r, d) { return d.v === 'yes' && (!r.yes || d.t * 10 + d.o === 0); }, ready: function (r, d) { return !!d.v; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, out = false, jx = 5, jw = 38, jy = 98, jh = 64, line = 46, u = line / r.b, who = function () { return d.t * 10 + d.o; };
        var pay = function (k, n) { return function () { if (who() + n > r.n) { sound('no'); X.say(who() === r.n ? 'All ' + r.n + ' people have paid.' : 'Only ' + (r.n - who()) + ' people have not paid.'); return; } d[k] += 1; d.moved = true; out = false; sound('pop'); var y = Math.max(34, jy - (who() * r.c) * u); fx.fly(st, '', [k === 't' ? 22 : 62, 102], [jx + jw / 2, y], { html: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.400" fill="#ffd35c" stroke="#b97f14" stroke-width=".7"/><text x="5" y="7" font-size="5.400" font-weight="700" text-anchor="middle" fill="#7a4f06" font-family="Lexend,sans-serif">$</text></svg>', size: n > 1 ? 11 : 7, ms: 380, high: 18, spin: 360, then: function () { fx.boom(st, 'splash', jx + jw / 2, y, { n: n > 1 ? 18 : 8, size: 0.7, colors: ['#ffd35c', '#ffe9a8', '#ffffff'] }); } }); }; };
        X.key('ten', '10 people pay', 24, 40, true, 'Ten people pay', pay('t', 10), 4.300, 109.500); X.key('one', '1 person pays', 65, 38, false, 'One person pays', pay('o', 1), 4.300, 109.500); X.key('clear', '↩', 92, 12, false, 'Give the money back', function () { if (!who()) { sound('no'); return; } d.t = d.o = 0; out = false; sound('tick'); }, 5, 109.500);
        var zone = st.zone({ id: 'slip', x: 47, y: 27, w: 50, h: 57, look: 'ghost', layout: 'free', accepts: 'stamp', showLabel: false, label: 'The receipt', z: 4, onDrop: function (sp) { sp.home(); sp.moveTo(sp.homeX, sp.homeY, { jump: true }); X.act(function () { d.v = sp.id; d.moved = true; out = false; sound('chop'); fx.shake(st, 0.7); })(sp); } }); zone.el.style.opacity = 0;
        [['yes', 'PAID', 59.500, '#0f8a5f'], ['no', 'NOT YET', 84.500, RED]].forEach(function (q) { X.g(st.sprite({ id: q[0], kind: 'stamp', drag: true, w: 23, h: 10.500, x: q[2], y: 93, z: 12, label: 'Stamp: ' + q[1], html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:1.6cqw;background:' + q[3] + ';border:.5cqw solid #fff;box-shadow:0 .9cqw 0 rgba(20,5,8,.45);font:700 ' + (q[1].length > 5 ? 3.700 : 4.600) + 'cqw/1 Lexend,sans-serif;color:#fff;letter-spacing:.1cqw">' + q[1] + '</div>' })); });
        return {
          draw: function () {
            var s = '', won = X.won(), show = X.teach >= 1 || X.help || won, paid = who() * r.c, lv = Math.min(jh - 2, paid * u), g = P.grad(['#ffe08a', '#ffc93f', '#d9951c']), i, dif = r.b - paid, all = who() === r.n, y = jy - line; s += g.def;
            // the jar and the line it has to reach
            s += D.oval(jx + jw / 2, jy + 0.8, jw * 0.52, 1.600, 'rgba(15,3,5,.5)') + D.path('M' + jx + ' ' + (jy - jh) + 'v' + (jh - 5) + 'q0 5 5 5h' + (jw - 10) + 'q5 0 5 -5v' + -(jh - 5) + 'z', 'rgba(255,255,255,.14)', 'stroke="rgba(255,255,255,.85)" stroke-width=".9"');
            if (lv > 0.2) { s += D.rect(jx + 1.200, jy - lv, jw - 2.400, lv - 0.8, g.url, Math.min(3, lv / 3)); for (i = 0; i < Math.min(60, lv * 1.500); i++) { var q1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, q2 = Math.abs(Math.sin(i * 78.233 + 1) * 12543.123) % 1, cy = jy - 2.200 - q1 * Math.max(0, lv - 3.400); s += D.oval(jx + 4 + q2 * (jw - 8), cy, 2, 1.100, i % 2 ? '#ffe9a8' : '#f2b431', 'stroke="#b97f14" stroke-width=".25"'); } s += D.oval(jx + jw / 2, jy - lv, jw / 2 - 1.600, 1, '#fff0c2'); }
            s += D.line(jx - 1, y, jx + jw + 1, y, RED, 0.9, 'stroke-dasharray="2 1.200"') + D.rect(jx + 2, y - 7.200, 26, 6, RED, 1.300) + K.txt(jx + 15, y - 2.900, 'BILL $' + com(r.b), 3.700, '#ffffff');
            if (paid) s += D.rect(jx + 8, 27.500, jw - 14, 7.500, '#1f080d', 1.800) + K.txt(jx + jw / 2 + 1, 33, '$' + com(paid), 5, all ? (dif ? '#ff9d8c' : '#7ce8bd') : '#ffe08a');
            // the receipt: every group that paid gets a line
            s += paper(47, 27, 50, 57) + K.txt(50, 32.500, 'Dave says', 3.500, FAINT, 'start') + K.txt(94, 32.800, '$' + r.c + ' each', 4.300, INK, 'end') + K.txt(50, 37.200, 'for ' + r.n + ' people', 3.600, FAINT, 'start') + dash(50, 39.300, 44);
            var L = []; if (d.t) L.push([d.t * 10 + ' × ' + r.c, d.t * 10 * r.c]); if (d.o) L.push([d.o + ' × ' + r.c, d.o * r.c]); L.forEach(function (q, k) { s += K.txt(50, 44.800 + k * 5.600, q[0], 4.500, INK, 'start') + K.txt(94, 44.800 + k * 5.600, com(q[1]), 4.500, INK, 'end'); }); if (!L.length) s += K.txt(72, 50, 'nobody paid yet', 3.800, FAINT); else s += D.line(74, 52.300, 94, 52.300, INK, 0.5) + K.txt(50, 57.600, who() + ' of ' + r.n + ' paid', 3.700, all ? '#0f8a5f' : FAINT, 'start') + K.txt(94, 58, com(paid), 5.200, INK, 'end');
            s += dash(50, 60.300, 44) + K.txt(50, 65.700, 'the bill', 3.500, FAINT, 'start') + K.txt(94, 66, com(r.b), 5.200, RED, 'end'); if ((all && show || out && paid) && dif) s += K.txt(94, 70, dif > 0 ? '$' + com(dif) + ' short' : '$' + com(-dif) + ' too much', 3.500, RED, 'end');
            if (d.v) { var c = d.v === 'yes' ? '#0f8a5f' : RED; s += '<g class="k-pop" style="transform-origin:66px 76px"><g transform="rotate(-5 64 76)">' + D.rect(50, 72.800, 28, 9.400, 'rgba(255,250,240,.7)', 2, 'stroke="' + c + '" stroke-width="1.200"') + K.txt(64, 79.600, d.v === 'yes' ? 'PAID' : 'NOT YET', d.v === 'yes' ? 6.4 : 5, c) + '</g></g>'; } else s += D.rect(50, 72.500, 31, 9, 'none', 2, 'stroke="#cdbfae" stroke-width=".5" stroke-dasharray="1.600 1.200"') + K.txt(65.500, 78.200, 'stamp here', 3.500, FAINT);
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.t < Math.floor(r.n / 10) ? [28, 116] : who() < r.n ? [68, 116] : d.v !== (r.yes ? 'yes' : 'no') ? [r.yes ? 63 : 88, 98] : null; },
          miss: function () { out = true; var p = who(); X.say(!p ? 'The jar is empty. How would anyone know?' : p < r.n ? 'Only ' + p + ' of ' + r.n + ' people paid. Finish the count.' : d.v === 'yes' ? 'Look at the jar and the line. They do not match.' : 'The jar is right on the line. Dave got one!'); X.later(6000, function () { out = false; d.v = ''; X.say(X.askFor()); X.stage.changed(); }); },
          win: function () { return r.yes ? 'Dave is right. Nobody can believe it.' : 'Good catch. Dave blames the calculator.'; }
        };
      }
    },

    /* ================ where does the point go? */
    point: {
      action: 'Serve it', say: 'Slide the red point along the digits. Watch the bowls!',
      read: function (o, no) {
        var a = o.point[0], b = o.point[1], pl = function (v) { var q = String(v).split('.')[1]; return q ? q.length : 0; }, pa = pl(a), pb = pl(b), A = Math.round(a * Math.pow(10, pa)), B = Math.round(b * Math.pow(10, pb)), N = A * B, k = pa + pb, t; if (!(a > 0 && b > 0) || k < 2 || k > 4 || N > 9999) no('needs `point`: two decimals whose digits multiply to at most 9999');
        t = Math.round(Math.log(N / o.trap) / Math.LN10); if (!(o.trap > 0) || t === k || t < 0 || !close(N / Math.pow(10, t), o.trap)) no('needs a `trap`: the same digits with the point in another place'); return { a: a, b: b, pa: pa, pb: pb, A: A, B: B, N: N, k: k, t: t, ans: nice(a * b), max: 5, what: o.what || ['bowl', 'bowls', '🍜'] };
      },
      data: function () { return { k: 0 }; }, ask: function (r) { return 'What is ' + r.a + ' × ' + r.b + '? Place the point.'; },
      win: function (r) { return r.pa + ' + ' + r.pb + ' = ' + r.k + ' places. So ' + r.a + ' × ' + r.b + ' = ' + r.ans + '.'; },
      why: function (r) { return 'You do not line the point up with the factors. Count places in both: ' + r.pa + ' and ' + r.pb + ' make ' + r.k + '.'; },
      how: function (r) { return ['The red dot is the decimal point. It starts at the very end.', 'Hop it left. The kitchen shows how much that makes.']; },
      lesson: function (r) { return [r.a + ' is ' + r.A + ' made ' + Math.pow(10, r.pa) + ' times smaller. ' + r.pa + (r.pa === 1 ? ' hop.' : ' hops.'), { at: r.pa, say: r.b + ' is ' + r.B + ' made ' + Math.pow(10, r.pb) + ' times smaller. ' + r.pb + ' more.' }, { at: r.k, say: r.k + ' hops in all: ' + r.ans + '.' }]; },
      steps: function (r, slip) { var v = slip ? r.t : r.k; return v ? [{ tap: 'left', times: v }] : [{ tap: 'left' }, { tap: 'right' }]; },
      check: function (r, d) { return d.k === r.k; }, trap: function (r, d) { return d.k === r.t && d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, go = false, s0 = String(r.N), pad = Math.max(s0.length, r.max + 1), row = (new Array(pad - s0.length + 1).join('0')) + s0, dw = Math.min(10, 78 / pad), x1 = 50 + pad * dw / 2, px = function (k) { return x1 - k * dw; }, dy = 58, val = function () { return nice(r.N / Math.pow(10, d.k)); };
        var hop = function (dv) { return function () { var k = d.k + dv; if (k < 0 || k > r.max) { sound('no'); return; } d.k = k; d.moved = true; go = false; sound(dv > 0 ? 'pop' : 'tick'); fx.boom(st, 'ring', px(k), dy + 3, { colors: ['#ff6b57'], size: 0.5 }); }; };
        X.key('left', '◀ hop left', 27, 42, false, 'The point hops one place left', hop(1), 4.600, 109.500); X.key('right', 'hop right ▶', 73, 42, false, 'The point hops one place right', hop(-1), 4.600, 109.500);
        K.touch(st, { x: 5, y: 47, w: 90, h: 21, z: 14, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [px(d.k), dy + 6.500]; }, value: function () { return d.k; }, want: function (qx) { return Math.max(0, Math.min(r.max, Math.round((x1 - qx) / dw))); }, set: function (v) { X.wave += 1; d.k = v; d.moved = true; go = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        // n bowls, drawn as many as they are: a wall, a tray, a few, a part of one
        var food = function (v, x, y, w, h) {
          var s = '', i, n = Math.ceil(v - 1e-9), cols, z; if (v > 200) { for (i = 0; i < 40; i++) s += D.pic(r.what[2], x + (i % 10 + 0.5) * w / 10, y + (Math.floor(i / 10) + 0.5) * h / 4, w / 10.500); return s + D.pic('🚚', x + w * 0.5, y + h * 0.5, h * 0.8, 'class="k-bob"') + D.rect(x + w * 0.3, y + h - 6.500, w * 0.4, 6, '#1f080d', 1.500) + K.txt(x + w / 2, y + h - 2.200, com(v) + ' ' + r.what[1], 3.900, '#ffe08a'); }
          if (v < 0.1) return D.pic('🥄', x + w / 2, y + h * 0.42, h * 0.62) + K.txt(x + w / 2, y + h - 2, 'just a taste', 3.900, '#ffe9c9');
          cols = v <= 1 ? 1 : n <= 5 ? n : n <= 10 ? 5 : n <= 40 ? 10 : 20; z = Math.min(w / cols, h / Math.ceil(n / cols), h); var gx = x + (w - cols * z) / 2, gy = y + (h - Math.ceil(n / cols) * z) / 2;
          for (i = 0; i < n; i++) { var f = Math.min(1, v - i), X0 = gx + (i % cols + 0.5) * z, Y0 = gy + (Math.floor(i / cols) + 0.5) * z, id = 'sb' + (seen += 1); if (f > 0.999) s += D.pic(r.what[2], X0, Y0, z * 0.94); else s += '<g opacity=".22">' + D.pic(r.what[2], X0, Y0, z * 0.94) + '</g><clipPath id="' + id + '"><rect x="' + (X0 - z / 2) + '" y="' + (Y0 - z / 2) + '" width="' + (z * f).toFixed(2) + '" height="' + z + '"/></clipPath><g clip-path="url(#' + id + ')">' + D.pic(r.what[2], X0, Y0, z * 0.94) + '</g>'; } return s;
        };
        return {
          draw: function () {
            var s = '', i, won = X.won(), show = X.teach >= 1 || X.help || won, all = X.teach >= 2 || X.help || won, v = val();
            // what was ordered, on the receipt
            s += paper(5, 27, 90, 42) + K.txt(50, 36, r.a + ' × ' + r.b, 7, INK) + K.txt(9, 33.500, r.A + ' × ' + r.B, 3.500, FAINT, 'start') + K.txt(9, 37.800, '= ' + com(r.N), 3.500, FAINT, 'start') + dash(9, 41, 82);
            if (show) s += K.txt(91, 33.500, r.pa + (r.pa === 1 ? ' place' : ' places'), 3.500, RED, 'end') + K.txt(91, 37.800, '+ ' + r.pb + (r.pb === 1 ? ' place' : ' places'), 3.500, '#0f8a5f', 'end');
            // the digits, and the point between them. Zeros in front only count once the point has passed them
            for (i = 0; i < pad; i++) { var place = pad - 1 - i, lead = i < pad - s0.length, on = !lead || place <= d.k; s += D.rect(x1 - (place + 1) * dw + 0.5, dy - 8, dw - 1, 11.500, on ? '#ffffff' : 'none', 1.200, 'stroke="' + (on ? '#e2d5c3' : '#eadfce') + '" stroke-width=".5"') + K.txt(x1 - (place + 0.5) * dw, dy + 0.4, row[i], 8, on ? (place < d.k ? '#b4283a' : INK) : '#ddd0bf'); }
            if (all) for (i = 0; i < d.k; i++) { var a = px(i) - 0.8, b = px(i + 1) + 0.8; s += D.path('M' + a + ' ' + (dy - 9) + 'Q' + (a + b) / 2 + ' ' + (dy - 14.500) + ' ' + b + ' ' + (dy - 9), 'none', 'stroke="' + (i < r.pa ? RED : i < r.k ? '#0f8a5f' : '#c9b9a6') + '" stroke-width=".8"'); }
            s += D.line(px(d.k), dy - 8.500, px(d.k), dy + 3, '#ff6b57', 0.5) + D.circ(px(d.k), dy + 1.800, 1.700, '#ff3b2f', 'stroke="#ffffff" stroke-width=".5"');
            // the kitchen makes exactly that many
            s += D.rect(3, 71.500, 94, 27, 'rgba(25,8,10,.46)', 2.500) + food(v, 6, 72.500, 62, 25) + K.txt(82, 86, com(v), v >= 1000 ? 6.500 : 8.500, won ? '#7ce8bd' : go ? '#ff9d8c' : '#ffe08a') + K.txt(82, 92.500, v === 1 ? r.what[0] : r.what[1], 4, '#ffe9c9') + K.txt(82, 77, 'on the table', 3.200, '#c9a79c');
            V.set(s);
          },
          point: function () { return (X.teach >= 2 || (X.teach >= 1 && !d.moved)) && d.k !== r.k ? [d.k < r.k ? 31 : 76, 116] : null; },
          miss: function () { go = true; var v = val(); X.say(v > r.ans ? com(v) + ' ' + r.what[1] + '? The order was ' + r.a + ' × ' + r.b + '. The kitchen quits.' : 'Only ' + v + '? Somebody is still hungry.'); fx.shake(st, 1); X.later(6000, function () { go = false; X.say(X.askFor()); }); },
          win: function () { return 'Exactly ' + r.ans + '. Chef nods once. That is huge.'; }
        };
      }
    },

    /* ================ both numbers change coins, or the price is a different price */
    swap: {
      action: 'Turn the crank', say: 'Tap a purse to change its coins. Then swipe rows to buy.',
      read: function (o, no) {
        var m = o.swap[0], p = o.swap[1], q = Math.round(m / p), k = 0; while (k < 3 && !close(p * Math.pow(10, k), Math.round(p * Math.pow(10, k)))) k += 1; if (!(m > 0 && p > 0) || !close(q * p, m) || !int(q, 2, 16) || k < 1 || k > 2 || p * Math.pow(10, k) > 40) no('needs `swap`: [money, price of one] with a price in dimes or pennies that comes out even, 2 to 16 of them');
        return { m: m, p: p, k: k, q: q, P: Math.round(p * Math.pow(10, k)), W: Math.round(m * Math.pow(10, k)), bad: nice(m / Math.round(p * Math.pow(10, k))), what: o.what || ['gumball', 'gumballs'] };
      },
      data: function () { return { a: 0, b: 0, n: 0 }; }, cash: function (v) { return '$' + v.toFixed(2); },
      ask: function (r) { return 'You have ' + JOBS.swap.cash(r.m) + '. One ' + r.what[0] + ' is ' + JOBS.swap.cash(r.p) + '. How many?'; },
      win: function (r) { return r.m + ' ÷ ' + r.p + ' is the same as ' + r.W + ' ÷ ' + r.P + ' = ' + r.q + '.'; },
      why: function (r) { return 'You changed only the price. ' + r.P + ' of your coins is $' + r.P + ' for one ' + r.what[0] + '. Change both the same way.'; },
      how: function (r) { return ['Tap the price until it is a whole number of coins.', { at: r.k, say: 'Then get the same kind of coins for your money.' }, { at: r.k * 2, say: 'Every full row of coins buys one.' }]; },
      lesson: function (r) { var c = r.k === 1 ? 'dimes' : 'pennies'; return ['Rows need whole coins. Change the price to ' + c + ': ' + r.P + '.', { at: r.k, say: 'Your money must change the same way: ' + r.W + ' ' + c + '.' }, { at: r.k * 2, say: 'Now it is ' + r.W + ' ÷ ' + r.P + '. Buy row by row: ' + r.q + '.' }]; },
      steps: function (r, slip) { var out = [{ tap: 'price', times: r.k }]; if (!slip) out.push({ tap: 'purse', times: r.k }, { tap: 'buy', times: r.q }); return out; },
      check: function (r, d) { return d.a === d.b && d.b >= r.k && d.n === r.q; }, trap: function (r, d) { return d.a === 0 && d.b === r.k; }, ready: function (r, d) { return d.b >= r.k && (d.n > 0 || d.a < d.b); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, bump = 0, live = function () { return X.started() && !X.won(); }, NAME = ['dollars', 'dimes', 'pennies'], ONE = ['dollar', 'dime', 'penny'], COL = [['#ffd35c', '#a86f0c'], ['#dfe6ee', '#7d8b9c'], ['#e59a62', '#8d4c1f']], out = false, W = function () { return nice(r.m * Math.pow(10, d.a)); }, C = function () { return nice(r.p * Math.pow(10, d.b)); }, whole = function () { return close(C(), Math.round(C())); }, GUM = ['#ff6b57', '#57d0a5', '#ffcb47', '#7ec8f2', '#d7a8f0', '#ff9ecb'];
        var turn = function (k) { return function () { d[k] = (d[k] + 1) % 3; d.n = 0; d.moved = true; out = false; sound('chop'); fx.boom(st, 'coin', k === 'a' ? 26 : 74, 38, { n: 10, size: 0.8 }); }; };
        K.hot(X, 'purse', 26, 38.500, 44, 23, 'Your money. Change it to smaller coins', turn('a')); K.hot(X, 'price', 74, 38.500, 44, 23, 'The price. Change it to smaller coins', turn('b'));
        X.key('buy', 'Buy one row', 34, 58, true, 'Buy one with a full row of coins', function () { if (!whole()) { bump += 1; sound('no'); X.say('A row of ' + C() + ' ' + NAME[d.b] + '? The slot takes whole coins.'); return; } if ((d.n + 1) * C() > W() + 1e-9) { bump += 1; sound('no'); X.say(d.n && close(d.n * C(), W()) ? 'All spent. Turn the crank!' : 'Not enough coins for a full row.'); return; } if (d.n >= 24) { sound('no'); return; } d.n += 1; d.moved = true; out = false; sound('pop'); fx.fly(st, '', [20, 62], [90, 90], { html: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.500" fill="' + GUM[d.n % 6] + '"/><circle cx="3.500" cy="3.400" r="1.200" fill="#fff" opacity=".8"/></svg>', size: 7, ms: 420, high: 14 }); }, 4.700, 109.500);
        X.key('back', '↩ again', 82, 26, false, 'Take your coins back', function () { if (!d.n) { sound('no'); return; } d.n = 0; sound('tick'); }, 4.200, 109.500);
        K.touch(st, { x: 3, y: 57, w: 72, h: 42, z: 8, on: live, scrub: { y: ['buy', 'buy'], x: ['buy', 'buy'] }, per: 7, tap: function (x, y) { if (!whole()) return 'buy'; var c = C(), rows = Math.max(1, Math.ceil(W() / c)), cols = Math.min(c, 40), z = c > 40 || rows > 20 ? 0 : Math.min(5.6, 66 / Math.max(cols, 6), 37 / Math.max(rows, 4)), y0 = 78 - rows * z / 2; return !z || (Math.abs(x - 39) < cols * z / 2 + 2 && y > y0 + d.n * z - 2 && y < y0 + rows * z + 2) ? 'buy' : null; } });   // a tap has to land on a row of coins
        var coin = function (x, y, rr, k, part) { var c = COL[k]; return part ? D.path('M' + x + ' ' + y + 'V' + (y - rr) + 'A' + rr + ' ' + rr + ' 0 ' + (part > 0.5 ? 1 : 0) + ' 1 ' + (x + rr * Math.sin(part * 6.2832)).toFixed(2) + ' ' + (y - rr * Math.cos(part * 6.2832)).toFixed(2) + 'Z', c[0], 'stroke="' + c[1] + '" stroke-width=".3"') : D.circ(x, y, rr, c[0], 'stroke="' + c[1] + '" stroke-width="' + Math.min(0.45, rr * 0.22) + '"') + (rr > 1.500 ? D.circ(x, y, rr * 0.6, 'none', 'stroke="' + c[1] + '" stroke-width=".25" opacity=".7"') : ''); };
        return {
          draw: function () {
            var s = '', won = X.won(), show = X.teach >= 1 || X.help || won || out, i, j, w = W(), c = C(), same = d.a === d.b, bowl = '';
            // two purses. A tap changes the coins inside
            [['a', 4, 'YOUR MONEY', w, r.m], ['b', 52, 'ONE ' + r.what[0].toUpperCase(), c, r.p]].forEach(function (q) { var k = d[q[0]], o = COL[k]; s += D.rect(q[1], 28, 44, 22, 'rgba(20,5,8,.4)', 3) + D.rect(q[1], 27, 44, 22, q[0] === 'a' ? '#7c2f3d' : '#2f6b5c', 3, 'stroke="' + o[0] + '" stroke-width=".8"') + K.txt(q[1] + 4, 32.300, q[2], 3.100, '#f3dcd0', 'start') + coin(q[1] + 8.500, 41, 4.300, k) + K.txt(q[1] + 8.500, 42.700, k ? (k === 1 ? '10' : '1') : '$1', 3.400, o[1]) + K.txt(q[1] + 15, 41.500, com(q[3]), String(com(q[3])).length > 4 ? 6 : 7.500, '#ffffff', 'start') + K.txt(q[1] + 15, 46.400, q[3] === 1 ? ONE[k] : NAME[k], 3.800, o[0], 'start') + D.path('M' + (q[1] + 35) + ' 40.500a3 3 0 1 0 2.400 -4.400m.2 2.600v-2.900h2.700', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".85"'); });
            s += D.rect(15, 50.400, 70, 6, !whole() ? 'rgba(20,5,8,.55)' : same ? 'rgba(15,138,95,.9)' : show && d.b ? RED : 'rgba(20,5,8,.55)', 1.800) + K.txt(50, 54.700, !whole() ? 'the price is not in whole coins yet' : same ? 'one costs ' + c + ' ' + NAME[d.b] + ', $' + r.p.toFixed(2) : show ? 'your ' + NAME[d.a] + ': that is $' + (c * [1, 0.1, 0.01][d.a]).toFixed(2) + ' each!' : 'one costs ' + c + ' of your coins', 3.500, '#ffffff');
            // the coins in rows, one row for one gumball
            s += D.rect(3, 58, 72, 40.500, 'rgba(25,8,10,.46)', 2.500);
            if (whole() && c <= 160) {
              var cols = Math.min(c, 40), rows = Math.ceil(w / c), big = c > 40 || rows > 20, z = big ? 0 : Math.min(5.600, 66 / Math.max(cols, 6), 37 / Math.max(rows, 4)), gone = d.n * c, x0 = 39 - cols * z / 2, y0 = 78 - Math.max(rows, 1) * z / 2;
              if (big) s += K.txt(39, 77, 'one row is ' + c + ' coins', 4.200, '#ffe9c9') + K.txt(39, 83, 'you have ' + com(w), 4.200, '#ffb3a8'); else for (j = 0; j < Math.max(rows, 1); j++) { var full = (j + 1) * c <= w + 1e-9; s += D.rect(x0 - 0.7, y0 + j * z + 0.15, cols * z + 1.400, z - 0.3, j < d.n ? 'rgba(87,208,165,.16)' : full ? 'rgba(255,224,138,.2)' : 'rgba(255,107,87,.14)', z * 0.45, full ? '' : 'stroke="#ffb3a8" stroke-width=".3" stroke-dasharray="1 .8"'); for (i = 0; i < cols; i++) { var id = j * c + i, X0 = x0 + (i + 0.5) * z, Y0 = y0 + (j + 0.5) * z; if (id < gone - 1e-9) continue; if (id + 1 <= w + 1e-9) s += coin(X0, Y0, z * 0.42, d.a); else if (id < w - 1e-9) s += D.circ(X0, Y0, z * 0.4, 'none', 'stroke="#ffb3a8" stroke-width=".2"') + coin(X0, Y0, z * 0.42, d.a, w - id); else s += D.circ(X0, Y0, z * 0.36, 'none', 'stroke="#ffb3a8" stroke-width=".25" stroke-dasharray=".7 .5"'); } }
            } else s += '<g class="' + (bump ? 'k-shake' : '') + '" data-n="' + bump + '">' + K.txt(39, 76, 'Rows of ' + c + ' ' + NAME[d.b] + '?', 4.400, '#ffe9c9') + K.txt(39, 82, 'Tap the price for smaller coins.', 3.700, '#ffcb47') + '</g>';
            // the bowl of what was bought
            for (i = 0; i < Math.min(24, d.n); i++) bowl += D.circ(81 + (i % 4) * 4.300 + (Math.floor(i / 4) % 2) * 1.200, 94.500 - Math.floor(i / 4) * 3.800, 2.200, GUM[i % 6]) + D.circ(80.300 + (i % 4) * 4.300 + (Math.floor(i / 4) % 2) * 1.200, 93.700 - Math.floor(i / 4) * 3.800, 0.6, '#ffffff', 'opacity=".8"');
            s += bowl + D.path('M77.500 66v29q0 3 3 3h13.500q3 0 3 -3v-29', 'rgba(255,255,255,.1)', 'stroke="rgba(255,255,255,.8)" stroke-width=".8"') + K.txt(87.200, 64.200, out && !d.n && whole() ? String(nice(Number((w / c).toFixed(2)))) : d.n, 6.500, won ? '#7ce8bd' : out ? '#ff9d8c' : '#ffe08a');
            V.set(s);
          },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return d.b !== r.k ? [80, 45] : d.a !== r.k ? [32, 45] : d.n < r.q ? [38, 116] : null; },
          miss: function () { out = true; var w = W(), c = C(); X.say(d.a < d.b ? 'Your ' + NAME[d.a] + ' buy only ' + nice(Number((w / c).toFixed(3))) + ' of a ' + r.what[0] + '. Look at that price!' : d.a > d.b ? 'Too cheap! The manager noticed. Both need the same coins.' : 'You still have coins for another row.'); fx.shake(st, 0.8); X.later(6500, function () { out = false; X.say(X.askFor()); }); },
          win: function () { return r.q + ' ' + r.what[1] + '. Dave asks if you are going to finish those.'; }
        };
      }
    }
  };

  S.shell.add('splitbill', function (spec) {
    var J = function (G) { return JOBS[G.r.job]; };
    return K.build('splitbill', spec, {
      picks: ['🍜', '🦞', '🥟', '🌶', '🍵', '🥡'], pickKey: 'bowls', pickLabel: 'Order this', lines: ['Pick a dish.', 'Call the waiter. Tap 3 times.'], intro: 'Pick a dish. Then ring the bell 3 times.',
      host: '🧾', hostLabel: 'The waiter', emoji: '🧾', done: 'The bill is settled.', last: 'Last table. No help this time.', askSize: 4, cheerAt: [50, 52],
      read: function (o, name) { var job = Object.keys(JOBS).filter(function (k) { return o[k] != null; })[0], no = function (t) { fail('splitbill', name + ': ' + t); }; if (!job) no('needs one of ' + Object.keys(JOBS).join(', ')); var r = JOBS[job].read(o, no); r.job = job; r.kind = job + (r.kind || ''); return r; },
      data: function (G) { return J(G).data(G.r); }, say: function (G) { return J(G).say; }, ask: function (G) { return J(G).ask(G.r, G.index); }, action: function (G) { return J(G).action; }, lesson: function (G) { return J(G).lesson(G.r); }, how: function (G) { return J(G).how(G.r); },
      win: function (G) { return J(G).win(G.r); }, why: function (G) { return J(G).why(G.r); }, steps: function (G, slip) { return J(G).steps(G.r, slip); },
      check: function (r, d) { return JOBS[r.job].check(r, d); }, trap: function (r, d) { return JOBS[r.job].trap(r, d); }, ready: function (r, d) { return JOBS[r.job].ready ? JOBS[r.job].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 74, 3, true), rings = 0, TAB = [0, 34, 91, 146, 208, 262];
        var tab = st.sprite({ html: '', w: 47, h: 5.8, x: 45, y: 4, z: 6, label: 'What Dave owes' }); tab.el.style.pointerEvents = 'none'; var owe = function (paid) { tab.set({ html: '<div style="font:600 3.400cqw/1 Lexend,sans-serif;color:' + (paid ? '#7ce8bd' : '#ffd9b0') + ';display:flex;align-items:center;justify-content:center;gap:1.200cqw;height:100%;background:rgba(27,8,14,.78);border-radius:2cqw"><span style="font-size:4.200cqw">🦞</span>' + (paid ? 'DAVE PAID' : 'DAVE OWES $' + TAB[X.index + (X.won() ? 1 : 0)]) + '</div>', w: 47, h: 5.8 }); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 56, h: 46, x: 50, y: 74, label: 'The table bell', hand: [60, 84], onTap: function (n) { rings = n; sound('ding'); fx.boom(st, 'ring', 50, 66, { colors: ['#ffe08a'], size: 1 + n * 0.3 }); fx.note(st, 50 + (n - 2) * 16, 50, ['ding', 'DING', 'DING!!'][n - 1], '#ffe08a'); if (n === 3) fx.shake(st, 1); } });
        var H = J(X.G).scene(X, V);
        return {
          draw: function () {
            owe(false); if (X.started()) { H.draw(); return; } var on = X.step() === 1, g = P.grad(['#fff3c4', '#ffcb47', '#b97a12'], 'ball');
            V.set(P.glow(50, 70, 40, '#ffcb6b', 0.5) + (on ? D.pic(X.pick(), 50, 45, 24, 'class="k-bob"') : paper(30, 29, 40, 30) + K.txt(50, 36, 'TABLE 32', 4.600, INK) + dash(33, 39, 34) + K.txt(34, 44.500, 'lobster (Dave)', 3.200, INK, 'start') + K.txt(66, 44.500, '$262', 3.200, INK, 'end') + K.txt(34, 49.500, 'tap water', 3.200, INK, 'start') + K.txt(66, 49.500, '$0', 3.200, INK, 'end') + K.txt(50, 56, 'thank you, sort of', 3, FAINT)) + g.def + '<g class="' + (on ? 'k-bob' : '') + '">' + D.oval(50, 95, 27, 3, 'rgba(15,3,5,.45)') + D.rect(26, 88, 48, 5.500, '#3a1119', 2.500) + D.path('M29 88q0 -20 21 -20t21 20z', g.url) + D.rect(47.500, 63.500 + rings * 0.5, 5, 5, '#b97a12', 1.500) + D.path('M35 84q1 -10 9 -13', 'none', 'stroke="#ffffff" stroke-width="1.600" opacity=".7"') + '</g>');
          },
          point: function () { return H.point(); }, miss: function () { H.miss(); },
          win: function () {
            var t = H.win ? H.win() : null, end = X.index === X.total - 1; X.say(end ? DAVE[4] : t || DAVE[X.index % 4]); fx.boom(st, 'coin', 50, 64, { n: 26 }); X.sk.after(400, function () { fx.boom(st, 'confetti', 50, 80, { n: 36, colors: ['#ffcb47', '#ff6b57', '#57d0a5', '#fffaf0'] }); });
            if (end) { fx.finale(X, ['#ffcb47', '#ff6b57', '#57d0a5']); X.sk.after(700, function () { owe(true); fx.weather(st, 'confetti', { colors: ['#dfe6ee', '#c3ccd6', '#ffffff', '#aab6c3'], rate: 2.6 }); fx.shake(st, 1.200); }); X.sk.after(4200, function () { fx.weather(st, null); }); }
          }
        };
      }
    });
  });
})();
