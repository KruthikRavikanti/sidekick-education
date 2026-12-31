/* Sidekick game shell: thermosgenie. Thermos Genie: a sleepy genie in a forgotten thermos, in the lost and found of a school. It sits on core.js, look.js, pieces.js.
   Two jobs, two pictures:
     kind: 'undo', from: 28, wish: '÷ 4', of: 'cookie'   28 cookies, the genie said ÷ 4, now there are 7. Twist the cap to × or ÷, drop a number in and shake: 7 × 4 = 28.
     kind: 'undo', from: 9, wish: '× 5', of: 'frog'      9 frogs became 45. Undo it: 45 ÷ 5 = 9. The trap makes itself: the same wish again, 225 frogs, or crumbs.
     smudge: true                                        the genie forgot his number: 63 ÷ (soup) = 9. Find it from the family 63, 9, 7
     kind: 'fold', long: 24, wide: 6                     the genie is 24 long and folds up in layers of 6. Pull the thermos up, one ring for each layer: 6 × 4 = 24, so
                                                         24 ÷ 6 = 4. The trap (24 take away 6 is 18 rings) goes through the school roof
     kind: 'fold' with done: true                        somebody took 6 away one time and made 18 rings already. The child mends it (say who in the ask)
   Things for `of`: cookie, frog, pencil, snail, duck, donut, sock, banana.
   Round keys: kind; from (2 to 81), wish ('× 2' to '× 9' or '÷ 2' to '÷ 9', the bigger number at most 81), of, smudge; long, wide (2 to 9, 2 to 9 layers); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), finds (six emoji the genie wears), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2c2a4a', PLACE = 'undo', heads = 0;
  var IT = { cookie: ['🍪', 'cookies'], frog: ['🐸', 'frogs'], pencil: ['✏️', 'pencils'], snail: ['🐌', 'snails'], duck: ['🦆', 'ducks'], donut: ['🍩', 'donuts'], sock: ['🧦', 'socks'], banana: ['🍌', 'bananas'] };
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, rep = function (e, n) { var a = []; while (n-- > 0) a.push(e); return a; };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };
  var other = function (op) { return op === '×' ? '÷' : '×'; };

  // ---- the genie: mint green steam with a curl of noodle on top, half asleep. (x, y) is the middle of his face, about 20 wide. o: hat, tail [dx, dy] where the smoke goes, arms
  var genie = function (x, y, s, mood, o) {
    o = o || {}; var g = P.grad(['#c9fbe6', '#6fe0bd', '#35ab90'], 'ball'), t = g.def, wow = mood === 'wow', yay = mood === 'yay', c = '#6fe0bd';
    if (o.tail) t += D.path('M-7 4Q' + (o.tail[0] * 0.2 - 9) + ' ' + o.tail[1] * 0.6 + ' ' + (o.tail[0] - 2) + ' ' + o.tail[1] + 'L' + (o.tail[0] + 2) + ' ' + o.tail[1] + 'Q' + (o.tail[0] * 0.5 + 12) + ' ' + o.tail[1] * 0.6 + ' 7 4z', c, 'opacity=".9"');
    if (o.arms) t += D.path('M-8 4q-8 1 -8 ' + (yay ? -8 : 5), 'none', 'stroke="' + c + '" stroke-width="3.600"') + D.path('M8 4q8 1 8 ' + (yay ? -8 : 5), 'none', 'stroke="' + c + '" stroke-width="3.600"') + D.rect(-17.800, yay ? -6 : 7, 3.600, 1.600, '#f0b429', 0.600) + D.rect(14.200, yay ? -6 : 7, 3.600, 1.600, '#f0b429', 0.600);
    t += D.path('M0 -9q-6 -3 -2 -7q4 -2 3 1.500q-1 2 -2.500 .5', 'none', 'stroke="#f7d774" stroke-width="1.700"') + D.oval(0, 0, 10.500, 9.500, g.url) + D.oval(-4.500, -6, 2.600, 1.300, '#ffffff', 'opacity=".7" transform="rotate(-28 -4.500 -6)"') + D.circ(-10.400, 1, 1.800, c) + D.circ(10.400, 1, 1.800, c) + D.circ(-10.800, 3.600, 1, '#f0b429') + D.circ(10.800, 3.600, 1, '#f0b429');
    [-4, 4].forEach(function (e) { if (yay) { t += D.path('M' + (e - 2) + ' -.4q2 -3 4 0', 'none', 'stroke="' + INK + '" stroke-width="1.100"'); return; } t += D.circ(e, -1, 2.800, '#ffffff') + D.circ(e, wow ? -1 : -0.300, wow ? 1 : 1.500, INK) + (wow ? '' : D.path('M' + (e - 3) + ' -1a3 3 0 0 1 6 0z', '#48c2a2') + D.line(e - 3, -1, e + 3, -1, '#2c8f78', 0.600)); });
    t += wow ? D.oval(0, 5, 2, 2.300, '#7a2b4c') : D.path(yay ? 'M-4.500 3q4.500 6 9 0z' : 'M-2.800 4.500q2.800 1.600 5.600 -.6', yay ? '#7a2b4c' : 'none', 'stroke="#2c8f78" stroke-width=".9"'); if (!wow) t += D.path('M-1 3.400q-3.500 -1.400 -5.500 .8M1 3.400q3.500 -1.400 5.500 .8', 'none', 'stroke="#f7d774" stroke-width="1.100"');
    if (o.hat) t += D.pic(o.hat, 0, -11.500, 10.500); return P.at(x, y, s, t, o.more);
  };
  // the short flask of the first job. (x, y) is the middle of its floor, 24 wide and 27 tall. The cap has × on one side and ÷ on the other
  var flask = function (x, y, op, num, o) {
    var g = P.grad(['#a3283f', '#e4576c', '#d23c55', '#8f2036'], 'flat'), c = P.grad(['#8d95b8', '#f3f5ff', '#b7bedb', '#7f87ab'], 'flat'), t = g.def + c.def, i, w = o.wiggle || 0;
    t += D.oval(0, 0.300, 14, 1.700, 'rgba(20,15,50,.3)') + D.rect(-12.500, -23, 25, 23, g.url, 3.500) + D.rect(-12.500, -20.500, 25, 2, '#f7d774') + D.rect(-12.500, -3.500, 25, 2, '#f7d774') + D.path('M12.500 -17q6.500 0 6.500 5.500t-6.500 5.500', 'none', 'stroke="#8f2036" stroke-width="2.600"');
    t += D.rect(-7.500, -17.300, 15, 12.600, num ? '#fffdf2' : 'rgba(255,253,242,.35)', 2, 'stroke="#ffffff" stroke-width=".8"' + (num ? '' : ' stroke-dasharray="1.800 1.400"')) + (num ? K.txt(0, -7.300, num, String(num).length > 1 ? 9 : 10, INK) : K.txt(0, -8, '?', 8, '#ffffff'));
    t += '<g transform="translate(0 ' + (o.open ? -4 : 0) + ')">' + D.rect(-14.500, -33, 29, 11, c.url, 2.500, 'stroke="#6b7296" stroke-width=".5"'); for (i = -4; i <= 4; i++) t += D.line(i * 3.200, -24.700, i * 3.200, -22.700, '#6b7296', 0.500);
    ['÷', '×'].forEach(function (s, k) { var on = op === s; t += D.circ(k ? 7 : -7, -28, 4.700, on ? '#ffcf3f' : '#ffffff', 'stroke="' + (on ? '#b57f0c' : '#8d95b8') + '" stroke-width=".7"') + K.txt(k ? 7 : -7, -25.400, s, 7.600, on ? INK : '#8088a8'); }); t += '</g>';
    return P.at(x, y, 1, '<g transform="rotate(' + w + ')">' + t + '</g>');
  };

  K.look('thermosgenie', { world: 'none|none|0||pluck|1', host: '🐢', fx: 'zing',
    face: function (mood) { var id = 'tgf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#ffe1a8"/><g clip-path="url(#' + id + ')">' + genie(50, 56, 3.300, mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm', {}) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, i, w = P.grad(['#7fc4d8', '#a9dbe2']), f = P.grad(['#e9b872', '#c98f49']), s = w.def + f.def + D.rect(0, 0, 100, T, w.url);
      if (PLACE === 'fold') {   // the store room at night, before the roof goes
        s = P.grad(['#4b4a86', '#6f6bb0']); s = s.def + D.rect(0, 0, 100, T, s.url) + f.def; for (i = 0; i < 7; i++) s += D.rect(i * 15 - 2, 0, 0.500, t + 74, 'rgba(255,255,255,.08)');
        s += D.circ(38, t + 52, 8, '#8a5a3a') + D.circ(38, t + 52, 6.700, '#1d2350') + D.circ(40, t + 50, 3, '#fff1c1') + D.circ(35, t + 54, 0.500, '#fff6c9') + D.circ(37, t + 48, 0.400, '#fff6c9') + D.line(38, t + 45, 38, t + 59, '#8a5a3a', 0.900) + D.rect(50, t + 62, 47, 1.800, '#8a5a3a') + p.pic('🎒', 57, t + 56.500, 11) + p.pic('🧦', 68, t + 58, 8) + p.pic('🎧', 79, t + 58, 8) + p.pic('🧸', 90, t + 57, 10) + D.rect(3, t + 14, 26, 1.800, '#8a5a3a') + D.rect(0, t + 74, 100, T, f.url) + D.rect(0, t + 73, 100, 1.800, '#8a5a3a'); return s;
      }
      // the classroom: lockers, a globe on the shelf, the wooden desk
      for (i = 0; i < 9; i++) s += D.rect(i * 12 - 4, 0, 11.200, t + 24, ['#f59e72', '#f7b267', '#f4845f'][i % 3], 0.800) + D.line(i * 12, 6, i * 12 + 3.400, 6, 'rgba(60,20,20,.35)', 0.700) + D.line(i * 12, 8, i * 12 + 3.400, 8, 'rgba(60,20,20,.35)', 0.700) + D.circ(i * 12 + 4.500, 16, 0.700, '#fff3d6');
      s += D.rect(0, t + 46, 100, T, f.url) + D.rect(0, t + 45, 100, 2, '#a86f33'); for (i = 0; i < 6; i++) s += D.path('M' + (i * 19 - 6) + ' ' + (t + 54 + (i * 17) % 46) + 'q9 -2.500 18 0t18 0', 'none', 'stroke="#b57d3a" stroke-width=".5" opacity=".6"');
      return s + D.rect(1.500, t + 24.500, 97, 22.500, '#8a5a3a', 2) + D.rect(3.500, t + 26.300, 93, 18.900, '#2f6b57', 1);
    } });

  // what `now` things become with this wish: { n } whole, or { n, crumbs }
  var cast = function (now, op, num) { if (op === '×') return { n: now * num }; return now % num ? { n: Math.floor(now / num), crumbs: true } : { n: now / num }; };

  var KIND = {
    // ------------------------------------------------------------------ undo what the genie did
    undo: {
      read: function (o, no) {
        var m = /^([×÷]) ?(\d)$/.exec(String(o.wish || '')), op = m && m[1], k = m && +m[2]; if (!m || k < 2 || !int(o.from, 2, 81)) no('needs `from` (2 to 81) and `wish` like "÷ 4" or "× 5"'); if (o.of && !IT[o.of]) no('knows these: ' + Object.keys(IT).join(', '));
        var now = op === '×' ? o.from * k : o.from / k, small = Math.min(now, o.from), big = Math.max(now, o.from); if (now % 1 || now < 2 || big > 81 || small > 9) no('must give whole numbers, the bigger one at most 81, the smaller one at most 9'); if (small === k) no('needs two different factors');
        var t = [k, small, big]; if (o.smudge) t.push(k + 1 === small ? k + 2 : k + 1); t = t.filter(function (v, i) { return t.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
        return { from: o.from, op: op, k: k, now: now, small: small, big: big, tiles: t, smudge: !!o.smudge, of: o.of || 'cookie', back: other(op), sort: (op === '×' ? 'more' : 'less') + (o.smudge ? ' smudge' : '') };
      },
      data: function () { return { op: '', num: 0 }; }, action: 'Shake it!', height: 121,
      say: function () { return 'Twist the cap to × or ÷. Drop a number into the thermos.'; },
      ask: function (r) { var w = IT[r.of][1]; return r.smudge ? r.from + ' ' + w + '! Then a wish with soup on it. Now ' + r.now + '. Undo it!' : r.from + ' ' + w + '! The genie said ' + r.op + ' ' + r.k + '. Now there are ' + r.now + '. Undo it!'; },
      win: function (r) { return r.from + ' ' + r.op + ' ' + r.k + ' = ' + r.now + ', and back: ' + r.now + ' ' + r.back + ' ' + r.k + ' = ' + r.from + '.'; },
      why: function (r) { return r.op === '÷' ? 'The same wish again shares them out once more. × puts the shares back together.' : 'The same wish again makes even more. ÷ goes back from × .'.replace(' .', '.'); },
      tell: function (r, d) { if (KIND.undo.trap(r, d)) return null; if (d.op === r.back) return r.now + ' ' + d.op + ' ' + d.num + ' does not make ' + r.from + '. Which number belongs to ' + r.big + ' and ' + r.small + '?'; return d.op === r.op ? r.op + ' does the same kind of wish again. What goes back from ' + r.op + '?' : null; },
      how: function (r) { return ['Read the board: what did the genie do?', 'Twist the cap. ' + r.back + ' goes back from ' + r.op + '.', { at: 1, say: 'Drop the ' + r.k + ' in the thermos. Shake!' }]; },
      lesson: function (r) { return r.op === '÷' ? [r.from + ' ÷ ' + r.k + ' made ' + r.k + ' equal shares. One share is ' + r.now + '.', { at: 1, say: 'To go back we need all ' + r.k + ' shares again.' }, { at: 2, say: r.now + ' × ' + r.k + ' = ' + r.from + '. × goes back from ÷.' }] : [r.from + ' × ' + r.k + ' made ' + r.k + ' rows of ' + r.from + '. That is ' + r.now + '.', { at: 1, say: 'To go back we keep just one row.' }, { at: 2, say: r.now + ' ÷ ' + r.k + ' = ' + r.from + '. ÷ goes back from ×.' }]; },
      steps: function (r, slip) { return [{ tap: (slip ? r.op : r.back) === '×' ? 'capTimes' : 'capShare' }, { drag: 'n' + r.tiles.indexOf(r.k), to: 'belly' }]; },
      check: function (r, d) { return d.op === r.back && d.num === r.k; }, trap: function (r, d) { return d.op === r.op && d.num === r.k; }, ready: function (r, d) { return !!d.op && d.num > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, FX = 80.500, FY = 98, run = 0, show = null, wig = 0, mood = 'calm', owl = '', e = IT[r.of][0], open = false;
        var back = function () { if (show || owl || open) { run += 1; show = null; owl = ''; open = false; mood = 'calm'; wig = 0; } };
        var twist = function (op) { return function () { back(); if (d.op === op) { sound('tick'); return; } d.op = op; d.moved = true; sound('chop'); fx.boom(st, 'ring', FX + (op === '×' ? 7 : -7), FY - 28, { size: 0.6, colors: ['#ffcf3f'] }); }; };
        K.hot(X, 'capShare', FX - 7.500, FY - 28, 14, 12, 'Twist the cap to divide', twist('÷')); K.hot(X, 'capTimes', FX + 7.500, FY - 28, 14, 12, 'Twist the cap to multiply', twist('×'));
        K.touch(st, { x: FX - 15, y: FY - 34, w: 30, h: 12, z: 11, on: function () { return X.started() && !X.won(); }, left: 'capShare', right: 'capTimes', tap: function (x) { return x < FX ? 'capShare' : 'capTimes'; } });
        st.zone({ id: 'belly', x: FX - 13, y: FY - 21, w: 26, h: 21, look: 'ghost', layout: 'free', label: 'The thermos', showLabel: false, accepts: 'num', onDrop: function (sp) { sp.home(); if (X.won() || !X.started()) return; X.act(function () { back(); d.num = sp.value; d.moved = true; sound('pop'); fx.boom(st, 'bubble', FX, FY - 18, { n: 9 }); })(); } }).el.style.opacity = 0;
        r.tiles.forEach(function (v, i) { var n = r.tiles.length, x = 50 + (i - (n - 1) / 2) * (n > 3 ? 22 : 26); X.g(st.sprite({ id: 'n' + i, html: '<svg viewBox="-9 -7 18 14" style="width:100%;height:100%;overflow:visible">' + D.rect(-8.500, -5.500, 17, 12.500, '#b98a2a', 2.600) + D.rect(-8.500, -6.500, 17, 12.500, '#ffdf7e', 2.600, 'stroke="#b98a2a" stroke-width=".5"') + D.circ(-6, -4, 0.700, '#b98a2a') + D.circ(6, -4, 0.700, '#b98a2a') + K.txt(0, 3.200, v, 9, INK) + '</svg>', w: 18, h: 14, x: x, y: 111, z: 15, drag: true, kind: 'num', value: v, label: 'The number ' + v, tap: X.act(function () { if (st.picked) st._pick(null); if (d.num === v) return; back(); d.num = v; d.moved = true; sound('pop'); fx.fly(st, '', [x, 111], [FX, FY - 12], { html: '<svg viewBox="-9 -7 18 14" style="width:100%">' + D.rect(-8.500, -6.500, 17, 12.500, '#ffdf7e', 2.600) + K.txt(0, 3.200, v, 9, INK) + '</svg>', size: 14, high: 16, ms: 380 }); }) })); });
        // things in rows on the desk
        var grid = function (n, per, seen, cls) { var rows = Math.ceil(n / per), cw = Math.min(7.600, 60 / per), ch = Math.min(8, 49 / Math.max(rows, 1)), z = Math.min(cw, ch), s = '', i, at = []; for (i = 0; i < n; i++) { var p = [34.500 + ((i % per) - (per - 1) / 2) * cw, 74 + (Math.floor(i / per) - (rows - 1) / 2) * ch]; at.push(p); if (i < seen) s += D.pic(e, p[0], p[1], z * 0.980, cls); else s += D.circ(p[0], p[1], z * 0.330, 'rgba(255,255,255,.28)', 'stroke="#ffffff" stroke-width=".4" stroke-dasharray="1 .8"'); } return s; };
        var paint = function () {
          var s = '', i, won = X.won(), help = X.demo || X.help || won, fact = function (y, a, op, k, b, c, soup, off, want) { var o = '', q = function (x, t, w, hot) { return t === '' || t === 0 ? D.rect(x - w / 2, y - 5.600, w, 7.200, 'rgba(255,255,255,.12)', 1.200, 'stroke="#ffe27a" stroke-width=".6" stroke-dasharray="1.400 1"') : K.txt(x, y, t, 7.200, hot || c); }; o += q(29, a, 9) + q(39, op, 7, '#ffe27a') + (soup ? D.path('M44.500 ' + (y - 3) + 'q-1 -4 3 -3.600q2 -2 4 0q4 -.6 3 3q1.500 3.600 -2.600 3.400q-2 1.800 -3.800 .2q-4 .6 -3.600 -3z', '#ff9d4d') + D.circ(48.500, y - 3.500, 0.700, '#6cc05a') : q(49.500, k, 9, '#ffe27a')) + K.txt(58.500, y, '=', 7, c) + (String(b).length > 5 ? K.txt(63, y - 0.600, b, 4.700, '#ffb347', 'start') : (want ? D.rect(62.500, y - 6.300, 13, 8.200, 'none', 1.600, 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.400 1"') : '') + K.txt(69, y, b, 7.200, off ? '#ffb347' : c)); return o; };
          s += K.txt(6, 33.300, 'genie', 4.200, '#bfe3d3', 'start') + fact(34, r.from, r.op, r.k, r.now, '#ffffff', r.smudge && !won) + K.txt(6, 42.800, 'back', 4.200, '#ffe27a', 'start') + fact(43.500, r.now, d.op, d.num, show && show.count != null ? show.count : r.from, '#ffffff', false, show && show.count !== r.from, !show && !won);
          if (show) s += show.flood ? show.flood : grid(show.n, show.per, show.seen, show.cls || '') + (show.crumbs ? crumbs(show.n) : '');
          else if (r.op === '÷') s += help ? grid(r.big, r.small, r.now) : grid(r.now, r.now, r.now);
          else s += grid(r.now, r.small, r.now) + (help ? D.rect(34.500 - 5 * 0 - Math.min(7.600, 60 / r.small) * r.small / 2 - 1, 74 - (r.k / 2) * Math.min(8, 49 / r.k) - 0.500, Math.min(7.600, 60 / r.small) * r.small + 2, Math.min(8, 49 / r.k) + 0.600, 'none', 2, 'stroke="#ffe27a" stroke-width="1"') : '');
          s += genie(FX, 57, 0.740, mood, { hat: X.pick(), tail: [0, 14], arms: true, more: '' }) + flask(FX, FY, d.op, d.num, { wiggle: wig, open: open });
          if (owl) s += '<g class="k-rise">' + D.oval(12, 101.500, 9, 1.400, 'rgba(30,20,10,.3)') + D.pic('🦉', 12, 93, 17) + '</g>'; V.set(s);
        };
        var crumbs = function (n) { var s = '', i; for (i = 0; i < 26; i++) s += D.circ(34 + Math.sin(i * 2.400) * (9 + i * 0.700), 80 + Math.cos(i * 1.700) * 9, 0.600 + (i % 3) * 0.350, ['#b9763c', '#d9a066', '#8a5326'][i % 3]); return s; };
        var flood = function (n) { var s = '', i, m = Math.min(150, n); for (i = 0; i < m; i++) s += D.pic(e, 2 + (i * 0.6180 % 1) * 96, 51 + (i * 0.7549 % 1) * 50, 9 + (i % 3) * 2, 'class="k-pop" style="animation-delay:' + (i * 9) + 'ms"'); return s; };
        // the wish happens, row by row
        var go = function (then) {
          var me = run += 1, q = cast(r.now, d.op, d.num), ok = function (fn) { return function () { if (me === run) { fn(); paint(); } }; }, i; open = true; mood = 'calm'; sound('toot'); show = null;
          tween(X, 600, function (k) { if (me !== run) return; wig = Math.sin(k * 25) * 9 * (1 - k); paint(); }, ok(function () {
            wig = 0; fx.boom(st, 'smoke', 60, 70, { n: 18, colors: ['#c9fbe6', '#6fe0bd', '#ffffff'], size: 1.300 }); sound('ding');
            if (q.n > 100) { show = { flood: flood(q.n), count: q.n }; fx.shake(st, 1.400); then(q); return; }
            var per = d.op === '×' ? (r.now <= 10 ? r.now : 10) : d.op === '÷' && !q.crumbs && r.now >= 10 ? Math.min(q.n, 9) : Math.max(1, q.n);
            if (d.op === '×') { var rows = Math.ceil(q.n / per); show = { n: q.n, per: per, seen: per, count: per }; for (i = 2; i <= rows; i++) (function (i) { X.sk.after((i - 1) * 190, ok(function () { var v = Math.min(q.n, i * per); show = { n: q.n, per: per, seen: v, count: v }; sound('pop'); if (i === rows) then(q); })); })(i); if (rows < 2) then(q); return; }
            if (q.crumbs) { show = { n: q.n, per: per, seen: q.n, crumbs: true, count: q.n ? q.n + ' + crumbs' : 'crumbs' }; fx.boom(st, 'dust', 34, 74, { n: 24, colors: ['#d9a066', '#b9763c'] }); then(q); return; }
            show = { n: q.n, per: per, seen: q.n, count: q.n, cls: 'class="k-pop"' }; then(q);
          }));
        };
        return { draw: paint,
          point: function () { if (!X.help && !X.demo) return !X.teach ? null : !d.op ? [FX + 2, FY - 21] : !d.num ? [FX + 3, FY - 5] : null; if (d.op !== r.back) return [FX + (r.back === '×' ? 9 : -5), FY - 21]; if (d.num !== r.k) { var sp = st.sprites['n' + r.tiles.indexOf(r.k)]; return sp ? [sp.x + 3, sp.y + 6] : null; } return null; },
          miss: function () {
            go(function (q) { mood = 'wow'; owl = '1'; sound('no'); X.say(q.n > 100 ? 'Principal Owl: ' + q.n + ' ' + IT[r.of][1] + '?! In MY school?' : q.crumbs ? 'Principal Owl: who made all these crumbs?' : 'Principal Owl: ' + q.n + '? There were ' + r.from + ' before!'); });
            X.later(6600, function () { back(); X.say(X.askFor()); });
          },
          win: function () { mood = 'yay'; go(function () { mood = 'yay'; fx.boom(st, 'confetti', 34, 90, { n: 46 }); }); } };
      }
    },
    // ------------------------------------------------------------------ pull the thermos up: one ring for every layer the genie folds into
    fold: {
      read: function (o, no) { if (!int(o.wide, 2, 9) || !int(o.long, 4, 81) || o.long % o.wide || o.long / o.wide < 2 || o.long / o.wide > 9) no('needs `wide` (2 to 9) and `long`, 2 to 9 layers of that'); var a = o.long / o.wide; if (o.long - o.wide === a) no('needs numbers where taking away does not give the answer'); return { L: o.long, w: o.wide, ans: a, trap: o.long - o.wide, done: !!o.done, sort: o.done ? 'done' : 'fold' }; },
      data: function (r) { return { n: r.done ? r.trap : 1 }; }, action: 'Fold him in!', height: 121,
      say: function (r) { return r.done ? 'Push the thermos down or pull it up. One ring for each layer of genie.' : 'Pull the thermos up. Make one ring for each layer of genie.'; },
      ask: function (r) { return 'He is ' + r.L + ' long. The thermos is ' + r.w + ' wide. How many layers?'; },
      win: function (r) { return r.w + ' × ' + r.ans + ' = ' + r.L + ', so ' + r.L + ' ÷ ' + r.w + ' = ' + r.ans + '.'; },
      why: function (r) { return r.L + ' − ' + r.w + ' is only one layer taken off. How many layers of ' + r.w + ' make all of ' + r.L + '?'; },
      tell: function (r, d) { return d.n === r.trap ? null : d.n < r.ans ? r.w + ' × ' + d.n + ' = ' + r.w * d.n + '. That is not all of him yet. He is ' + r.L + ' long.' : r.w + ' × ' + d.n + ' = ' + r.w * d.n + '. That is more than ' + r.L + '. Too roomy!'; },
      how: function (r) { return ['He folds up in layers. Each layer is ' + r.w + ' long.', 'Pull up one ring for each layer: ' + r.w + ' × ? = ' + r.L + '.', { at: r.ans - 1, say: r.w + ' × ' + r.ans + ' = ' + r.L + '. He fits!' }]; },
      lesson: function (r) { return [r.L + ' ÷ ' + r.w + ' asks: how many ' + r.w + 's make ' + r.L + '?', { at: 1, say: 'That is a times fact: ' + r.w + ' × ? = ' + r.L + '.' }, { at: r.ans - 1, say: r.w + ' × ' + r.ans + ' = ' + r.L + '. So ' + r.ans + ' layers, and ' + r.L + ' ÷ ' + r.w + ' = ' + r.ans + '.' }]; },
      steps: function (r, slip) { if (r.done) return slip ? [{ tap: 'up' }, { tap: 'down' }] : [{ tap: 'down', times: r.trap - r.ans }]; var k = (slip ? r.trap : r.ans) - 1, out = []; if (k >= 10) out.push({ tap: 'ten', times: Math.floor(k / 10) }); if (k % 10) out.push({ tap: 'up', times: k % 10 }); return out; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return r.done || d.moved; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, CX = 66, BY = 98, UW = 4.300, RH = 5.600, W = r.w * UW, run = 0, prog = 0, ph = 'wait', mood = 'calm', n0 = 1, z = 1, CAP = 70, TOP = 41;
        var zoom = function (n) { return Math.min(1, (BY - TOP - 5) / (n * RH + 7)); }, back = function () { if (ph !== 'wait') { run += 1; ph = 'wait'; prog = 0; mood = 'calm'; } };
        var set = function (v) { if (v < 1 || v > CAP) { sound('no'); return; } back(); var up = v > d.n, was = d.n; d.n = v; d.moved = true; sound(up ? 'pop' : 'tick'); z = zoom(v); if (Math.max(X.teach, X.help ? 2 : 0) >= 1) fx.note(st, CX - W * z / 2 - 6, BY - v * RH * z, v, '#ffffff'); if (up && was < 11 && v >= 11) { fx.shake(st, 1); sound('chop'); fx.boom(st, 'dust', CX, 50, { n: 26 }); X.say('Crash! There goes the roof.'); } };
        X.key('down', '− 1', 14.500, 25, false, 'One ring less', function () { set(d.n - 1); }, 5.400, 112); X.key('up', '+ 1 ring', 50, 42, true, 'One more ring', function () { set(d.n + 1); }, 5.400, 112); X.key('ten', '+ 10', 86, 25, false, 'Ten more rings', function () { set(d.n + 10); }, 5.400, 112);
        K.touch(st, { x: 38, y: 38, w: 60, h: 62, z: 11, dir: 'v', relative: true, on: function () { return X.started() && !X.won(); }, at: function () { return ph === 'wait' ? [CX, BY - d.n * RH * z - 5 * z] : null; }, start: function (p) { n0 = [d.n, p[1]]; }, value: function () { return d.n; }, want: function (x, y) { var k = (n0[1] - y) / 5.200, a = Math.abs(k); return Math.max(1, Math.min(CAP, n0[0] + Math.round(a > 9 ? (k < 0 ? -1 : 1) * (9 + (a - 9) * 2.6) : k))); }, set: function (v) { set(v); X.draw(); st.changed(); } });
        // one layer of genie: a fat green roll, w units long, that turns back at its end
        var roll = function (i, len, rt, dead) { var y = BY - (i + 0.500) * RH, a = rt ? CX + W / 2 - len * UW : CX - W / 2, j, s = D.rect(a + 0.300, y - RH * 0.420, len * UW - 0.600, RH * 0.840, i % 2 ? '#6fe0bd' : '#86ebcb', 2, 'stroke="#2c8f78" stroke-width=".4"') + D.rect(a + 1.200, y - RH * 0.300, Math.max(0, len * UW - 2.400), 0.900, '#ffffff', 0.400, 'opacity=".55"'); for (j = 1; j < len; j++) s += D.line(rt ? CX + W / 2 - j * UW : CX - W / 2 + j * UW, y + 0.200, rt ? CX + W / 2 - j * UW : CX - W / 2 + j * UW, y + RH * 0.360, '#2c8f78', 0.350); if (len >= r.w && !dead) s += D.path('M' + (rt ? CX - W / 2 + 0.800 : CX + W / 2 - 0.800) + ' ' + (y + 1) + 'q' + (rt ? -1.600 : 1.600) + ' ' + -RH / 2 + ' 0 ' + -(RH - 1.500), 'none', 'stroke="#2c8f78" stroke-width="1.200" opacity=".5"'); return s; };
        var paint = function () {
          var s = '', i, n = d.n, won = X.won(), help = X.demo || X.help || won, some = X.teach >= 1 || help, H = n * RH, wild = z < 0.990, full = Math.floor(prog / r.w + 1e-6), part = prog - full * r.w; z = zoom(n);
          // the camera goes back when the thermos grows: school, roof, night sky and the moon
          var sc = ''; if (wild) { sc += D.rect(-900, -900, 1900, 900 + BY, '#1d2350'); for (i = 0; i < 60; i++) sc += D.circ(CX - 320 + (i * 97) % 640, BY - 70 - (i * 53) % 400, 1 + (i % 3) * 0.500, '#fff6c9'); sc += D.circ(CX + 58, BY - 260, 34, '#fff1c1') + D.circ(CX + 48, BY - 270, 6, '#e9d49a') + D.circ(CX + 68, BY - 250, 8, '#e9d49a') + D.rect(-900, BY, 1900, 500, '#3f7a4f') + D.rect(CX - 82, BY - 66, 130, 66, '#6f6bb0') + D.path('M' + (CX - 90) + ' ' + (BY - 66) + 'l24 -20h' + (62 - W / 2) + 'l-4 8 5 6 -3 6zM' + (CX + 56) + ' ' + (BY - 66) + 'l-20 -20h' + -(30 - W / 2) + 'l4 7 -5 6 3 7z', '#c4553f') + D.rect(CX - 82, BY - 3, 130, 3, '#c98f49'); for (i = 0; i < 4; i++) sc += D.rect(CX - 74 + i * 14, BY - 52, 9, 13, '#ffe27a', 1); }
          // the thermos: metal rings, seen from the inside
          sc += D.oval(CX, BY + 0.600, W / 2 + 6, 1.900, 'rgba(10,8,40,.4)') + D.rect(CX - W / 2 - 2.200, BY - H - 0.500, W + 4.400, H + 2.700, '#c33850', 2.400) + D.rect(CX - W / 2, BY - H, W, H, '#38264f', 0.800);
          for (i = 0; i < n; i++) { var y = BY - i * RH; sc += D.rect(CX - W / 2 - 3, y - RH + 0.400, 3.200, RH - 0.800, i % 2 ? '#f3f5ff' : '#cdd3ee', 1) + D.rect(CX + W / 2 - 0.200, y - RH + 0.400, 3.200, RH - 0.800, i % 2 ? '#f3f5ff' : '#cdd3ee', 1) + D.line(CX - W / 2, y - RH, CX + W / 2, y - RH, 'rgba(255,255,255,.35)', 0.350, 'stroke-dasharray="1.200 1"'); if (help && ph === 'wait' && i < r.ans) for (var j = 0; j < r.w; j++) sc += D.rect(CX - W / 2 + j * UW + 0.500, y - RH + 1, UW - 1, RH - 2, 'rgba(134,235,203,.28)', 1); if (some && n <= 12) sc += K.txt(CX - W / 2 - 4.600, y - 1.400, help ? (i + 1) * r.w : i + 1, 4.300, help ? '#ffe27a' : '#ffffff', 'end'); }
          for (i = 0; i < Math.min(full, ph === 'out' ? n : 99); i++) sc += roll(i, r.w, i % 2 === 1, i === r.ans - 1); if (part > 0.05 && full < n) sc += roll(full, part, full % 2 === 1, true);
          var hy = BY - Math.min(n, Math.max(full, 1)) * RH, lid = function (x, y, a) { return '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + D.rect(x - W / 2 - 3.500, y - 5, W + 7, 5.500, '#f3f5ff', 2, 'stroke="#8d95b8" stroke-width=".5"') + D.rect(x - 4, y - 7.500, 8, 3, '#cdd3ee', 1.200) + '</g>'; };
          if (ph === 'wait') sc += lid(CX, BY - H, 0); if (ph === 'in' && prog < r.L - 0.010) sc += genie(CX, BY - H - 11, 0.850, 'calm', { hat: X.pick(), tail: [0, 11] }); else if (won && ph === 'in') sc += lid(CX, BY - H, 0) + genie(CX, BY - H - 13, 0.900, 'yay', { hat: X.pick(), tail: [0, 9], arms: true });
          if (ph === 'out') { var left = (r.ans - n); for (i = 0; i < left; i++) sc += '<g class="k-shake">' + D.path('M' + (CX - W / 2 - 5 + (i % 2) * 3) + ' ' + (BY - H - 3 - i * 5) + 'q' + W / 3 + ' ' + (i % 2 ? 7 : -7) + ' ' + (W + 7) / 2 + ' 0t' + (W + 7) / 2 + ' 0', 'none', 'stroke="' + (i % 2 ? '#6fe0bd' : '#86ebcb') + '" stroke-width="4.600"') + '</g>'; sc += genie(CX, BY - H - 7 - left * 5, 0.800, 'wow', { hat: X.pick() }) + lid(CX + W / 2 + 7, BY - H + 5, 58); }
          if (ph === 'deep') sc += lid(CX, BY - H, 0) + genie(CX, BY - r.ans * RH - Math.min(6, 6 / Math.max(z, 0.500)), Math.max(0.600, Math.min(W / 20, 0.620 / z)), 'wow', { hat: X.pick() });
          s += '<clipPath id="tgc' + (heads += 1) + '"><rect x="0" y="24" width="100" height="100"/></clipPath><g clip-path="url(#tgc' + heads + ')"><g transform="translate(' + CX + ' ' + BY + ') scale(' + z.toFixed(4) + ') translate(' + -CX + ' ' + -BY + ')">' + sc + '</g></g>';
          // he waits on the left, in a big untidy heap
          if (ph === 'wait') { for (i = 0; i < 5; i++) s += D.path('M' + (5 + (i % 2) * 2) + ' ' + (96 - i * 4.300) + 'q7 ' + (i % 2 ? 5 : -5) + ' 13 0t13 0', 'none', 'stroke="' + (i % 2 ? '#6fe0bd' : '#86ebcb') + '" stroke-width="5"') + D.path('M' + (6 + (i % 2) * 2) + ' ' + (95 - i * 4.300) + 'q7 ' + (i % 2 ? 5 : -5) + ' 13 0t13 0', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".5"'); s += genie(19, 65, 0.900, mood, { hat: X.pick() }) + P.plank(19, 100, 26, 7, r.L + ' long'); }
          // the times fact on a chalk board, with his own number of rings in it
          s += D.rect(16, 25.500, 68, 11.500, '#8a5a3a', 2) + D.rect(17.500, 26.800, 65, 8.900, '#2f6b57', 1) + K.txt(27, 33.900, r.w, 7.200, '#ffffff') + K.txt(36, 33.900, '×', 7, '#ffffff') + D.rect(41, 27.500, 12, 7.500, 'rgba(255,255,255,.12)', 1.200, 'stroke="#ffe27a" stroke-width=".6" stroke-dasharray="1.400 1"') + K.txt(47, 33.900, d.moved || won || r.done ? n : '?', 7.200, '#ffe27a') + K.txt(59, 33.900, d.moved && help && r.w * n !== r.L ? '≠' : '=', 7, '#ffffff') + K.txt(71, 33.900, r.L, 7.200, '#ffffff');
          V.set(s);
        };
        // he folds in, layer by layer, and counts
        var pour = function (then) { var me = run += 1, stop = Math.min(d.n, r.ans), all = stop * r.w, seen = 0; ph = 'in'; prog = 0; sound('toot'); tween(X, 380 * stop, function (k) { if (me !== run) return; prog = all * k; var f = Math.floor(prog / r.w + 1e-6); if (f > seen) { seen = f; sound('pop'); fx.note(st, CX + W * z / 2 + 8, BY - f * RH * z + 2, f * r.w, '#ffe27a'); } paint(); }, function () { if (me !== run) return; prog = all; then(); paint(); }); };
        return { draw: paint, begin: function () { z = zoom(d.n); },
          point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [CX + 3, BY - d.n * RH * z - 1] : null; return d.n < r.ans ? [54, 118] : d.n > r.ans ? [16, 118] : null; },
          miss: function () { var n = d.n; pour(function () { sound('no'); mood = 'wow'; if (n < r.ans) { ph = 'out'; fx.shake(st, 1.200); fx.boom(st, 'smoke', CX, BY - n * RH, { n: 20, colors: ['#c9fbe6', '#6fe0bd', '#ffffff'] }); X.say('Pop! ' + (r.ans - n) * r.w + ' of him still sticks out!'); } else { ph = 'deep'; X.say(n > 11 ? 'Hello? Hello... ello... lo... It is so empty in here!' : 'Brr! There is a cold empty space above him.'); } }); X.later(6400, function () { back(); X.say(X.askFor()); }); },
          win: function () { pour(function () { sound('chop'); mood = 'yay'; fx.boom(st, 'spark', CX, BY - d.n * RH * z, { n: 26, colors: ['#ffe27a', '#ffffff', '#6fe0bd'] }); fx.boom(st, 'confetti', CX, 60, { n: 40 }); }); } };
      }
    }
  };

  S.shell.add('thermosgenie', function (spec) {
    PLACE = (spec.rounds || [{}])[0].kind === 'fold' ? 'fold' : 'undo'; var of = function (G) { return KIND[G.r.kind]; };
    return K.build('thermosgenie', spec, {
      picks: ['🧢', '🎩', '🎀', '👑', '🌵', '🎧'], pickKey: 'finds', pickLabel: 'The genie wears this', lines: ['Pick something from the lost and found!', 'Shake the thermos! Tap 3 times.'], intro: 'Pick something from the lost and found. Then shake the thermos!',
      host: '🐢', hostLabel: 'The genie', emoji: '🎒', done: 'Nobody will ever know. Good night!', last: 'Last one. You can do it!', askSize: 4.150, cheerAt: [36, 52], height: 121,
      read: function (o, nm) { var no = function (t) { fail('thermosgenie', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: undo or fold'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; },
      data: function (G) { return of(G).data(G.r); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 24, 100, 98, 3), toy = function (n) { return '<svg viewBox="-30 -50 60 54" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + (n ? genie(0, -30 - n * 4, 0.700 + n * 0.200, n < 3 ? 'wow' : 'yay', { hat: X.pick(), tail: [0, 14], arms: n > 2 }) : '') + flask(0, 2, '', 0, { open: n > 0, wiggle: n % 2 ? 7 : n ? -5 : 0 }) + '</svg>'; };
        X.play({ html: toy(0), w: 66, h: 60, x: 50, y: 74, label: 'The thermos', hand: [56, 90], onTap: function (k, s) { X.sk.after(10, function () { s.set({ html: toy(k), w: 66, h: 60 }); }); fx.boom(X.stage, 'smoke', 50, 66, { n: 6 + k * 5, colors: ['#c9fbe6', '#6fe0bd', '#ffffff'] }); fx.shake(X.stage, 0.500); } });
        var V0 = K.view(X, 0, 24, 100, 98, 3, true), H = KIND[X.r.kind].scene(X, V), draw = H.draw, win = H.win; H.draw = function () { V0.set(X.step() === 0 ? flask(50, 92, '', 0, {}) : ''); draw(); };
        H.win = function () { win(); if (X.solo) X.sk.after(1700, function () { fx.finale(X, ['#6fe0bd', '#ffe27a', '#ff7a8a', '#8fa3ff']); }); };
        return H;
      }
    });
  });
})();
