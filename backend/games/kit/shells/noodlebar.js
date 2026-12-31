/* Sidekick game shell: noodlebar. Noodle Bar. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   WHICH MATH IS THIS? Chef Octo makes noodles that are as long as the numbers in a story. There is no plus and no minus button. The child decides
   how two noodles belong together, and that IS the math: end to end (all of it) or side by side (how much is between them). Then the child makes the
   answer by hand, and the story is played with it: too long and it flops off the table, too short and somebody stays hungry.
   Every round: a, b (the two numbers of the story), lay: 'side' (a and b are compared, or taken apart) or 'end' (they come together), trap: the
   number the other math gives, and ask. ans makes itself. `why` is said when the child made the trap, so write it for that number.
     kind: 'mat'   a + b up to 20. The loose noodle b is dragged next to a or to its end, then an orange noodle is pulled out by hand.
                   { kind: 'mat', a: 11, b: 7, lay: 'side', who: ['🦊', '🐻'], top: '🍤', trap: 18, ask: '...' }     flagB: '7 more' writes other words on its flag
     kind: 'flo'   a + b up to 100, or with lay 'side' both numbers up to 100 and a + b up to 180 (81 take away 36). Noodles hang from the drying pole, in bands of ten. Hang b beside a, or clip it to the end of a. Then Flo the flamingo
                   slurps up the answer from below, ten at a time or one at a time, and her neck gets longer and longer.   { kind: 'flo', a: 45, b: 27, lay: 'side', trap: 72, ask }
     kind: 'box'   the same numbers, with unit 'feet', 'inches', 'yards', 'meters' or 'centimeters'. One giant noodle in the street. The scissors take b off its end, the dough sticks b on to it.
                   Then the child pulls out a box that fits.   { kind: 'box', a: 45, b: 18, lay: 'side', unit: 'feet', pal: '🐐', trap: 63, ask }
   Round keys: kind, a, b, lay, trap, who, top, flagB, unit, pal; ask, why, win, say, hint or hints, teach, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), toppings (six emoji), place ('bar' | 'loft' | 'street'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, PLACE = 'bar';
  var EGG = '#ffd166', GREEN = '#8fd16a', ANS = '#ff8f5a', INK = '#4a2408';

  // Chef Octo, standing on x, y, about 21 high
  var chef = function (x, y, s, mood, more) {
    var g = P.grad(['#ffb8a8', '#f26d63', '#b8323f'], 'ball'), i, t = '';
    [-9, -5.6, -2, 2, 5.6, 9].forEach(function (a, k) { t += D.path('M' + a * 0.62 + ' -6q' + a * 0.5 + ' 3 ' + a * 0.42 + ' 5.200t' + (k < 3 ? -2.4 : 2.4) + ' -1.600', 'none', 'stroke="' + (k % 2 ? '#e2554f' : '#f26d63') + '" stroke-width="3.200"'); });
    return P.at(x, y, s, g.def + D.oval(0, 0.6, 11, 1.4, 'rgba(40,10,10,.25)') + t + D.oval(0, -12.4, 8.8, 9, g.url) + D.path('M-8.500 -15.400q8.500 -3.600 17 0l.3 2.900q-8.800 -3.400 -17.600 0z', '#ffffff') + D.circ(0, -15.6, 1.5, '#e63946') + D.path('M8.400 -14.400l4 -2.400M8.600 -13.800l4.400 .4', 'none', 'stroke="#ffffff" stroke-width="1.300"')
      + P.face(0, -9.6, 1.12, mood || 'happy') + D.oval(-5.8, -6.2, 1.3, 0.8, '#ff9aa8', 'opacity=".8"') + D.oval(5.8, -6.2, 1.3, 0.8, '#ff9aa8', 'opacity=".8"'), more);
  };
  var lantern = function (x, y, s, c) { var g = P.grad([P.dark(c, 0.15), P.light(c, 0.35), c, P.dark(c, 0.25)], 'flat'); return P.at(x, y, s, '<g class="k-bob">' + g.def + D.line(0, -9, 0, -5, '#5b2a1c', 0.5) + D.circ(0, 0, 9, '#ffd98a', 'opacity=".22"') + D.rect(-2.4, -5.8, 4.8, 1.4, '#5b2a1c', 0.5) + D.oval(0, 0, 5, 5, g.url) + D.path('M-4.700 -1.800q4.700 1.400 9.400 0M-4.700 1.800q4.700 1.400 9.400 0M-2.300 -4.500q-1.300 4.500 0 9M2.300 -4.500q1.300 4.500 0 9', 'none', 'stroke="#ffffff" stroke-width=".300" opacity=".55"') + D.rect(-2.4, 4.4, 4.8, 1.4, '#5b2a1c', 0.5) + D.line(0, 5.8, 0, 8.6, '#ffd166', 0.6) + '</g>'); };

  K.look('noodlebar', { world: 'none|none|0||wood|2', host: '🐙', fx: 'whoosh',
    face: function (mood) { return chef(50, 93, 3.9, mood === 'yay' ? 'happy' : mood === 'oh' ? 'wow' : 'happy'); },
    art: function (p) {
      var T = p.T, y = p.top, s = '', i, g;
      if (PLACE === 'street') {
        g = P.grad(['#28265c', '#7a4a8c', '#f59a7a', '#ffd9a0']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, p.rnd() * 40, 0.15 + p.rnd() * 0.35, '#fff', 'opacity=".8"');
        s += P.moon(80, 15, 4.6); [[6, 30, '#5a4a92'], [20, 40, '#4b3c80'], [34, 27, '#6a5aa6'], [66, 34, '#544690'], [80, 45, '#463878'], [95, 32, '#6252a0']].forEach(function (q, k) { s += P.tower(q[0], y + 48, 15, q[1], q[2], 0.55, k * 7 + 3); });
        return s + D.rect(0, y + 47, 100, T, '#6d5a86') + D.rect(0, y + 47, 100, 2, '#a892c4') + (function () { var o = '', i, j; for (j = 0; j < 9; j++) for (i = 0; i < 9; i++) o += D.rect(i * 13 - (j % 2 ? 9 : 2), y + 51 + j * 8.4, 12, 7.4, (i * 5 + j * 3) % 4 ? '#7d6a98' : '#8a76a8', 2.2, 'opacity=".55"'); return o; })() + P.glow(30, y + 58, 34, '#ffb27a', 0.35) + P.glow(84, y + 90, 30, '#ff8fa0', 0.25) + lantern(9, y + 27, 0.7, '#ff6b5e') + lantern(92, y + 28, 0.7, '#ffb03a');
      }
      if (PLACE === 'loft') {
        g = P.grad(['#0f6f73', '#2ba39b', '#bfeee0']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 10; i++) for (var j = 0; j < 14; j++) s += D.rect(i * 10 + 0.4 + (j % 2 ? 5 : 0) - 5, j * 6 + 0.4, 9.2, 5.2, '#ffffff', 0.7, 'opacity="' + (0.05 + ((i * 7 + j * 3) % 5) * 0.018) + '"');
        g = P.grad(['#e7b06e', '#b9763b']); s += g.def + D.rect(0, y + 100, 100, T, g.url) + D.rect(0, y + 99, 100, 1.6, '#ffe0ae'); [[7, 0], [93, 1]].forEach(function (q) { s += D.rect(q[0] - 5, y + 62, 10, 1.6, '#8a5a2c', 0.6) + P.jar(q[0] - 2, y + 62, 5, 8, 0.7, q[1] ? '#e63946' : '#ffb703') + D.pic(q[1] ? '🍄' : '🥚', q[0] + 2.6, y + 59, 5); });
        return s;
      }
      g = P.grad(['#6b2737', '#a8443f', '#e98a4e', '#ffc777']); s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 12; i++) s += D.rect(i * 8.6, 0, 0.5, T, '#3d1420', 0, 'opacity=".22"');
      for (i = 0; i < 5; i++) s += D.path('M' + i * 20 + ' 0h19.200v' + (y - 4) + 'q-9.600 4 -19.200 0z', i % 2 ? '#fff3df' : '#d7443e') + D.path('M' + (i * 20 + 3) + ' ' + (y - 8) + 'q3.300 -4 6.600 0t6.600 0', 'none', 'stroke="' + (i % 2 ? '#d7443e' : '#fff3df') + '" stroke-width="1"');
      g = P.grad(['#c98448', '#8a4f26']); return s + lantern(6.5, y + 32, 0.8, '#ff6b5e') + lantern(93.5, y + 32, 0.8, '#ff6b5e') + g.def + D.rect(0, y + 44, 100, T, g.url) + D.rect(0, y + 43, 100, 2, '#ffd9a0') + D.path('M0 ' + (y + 74) + 'q30 3 60 0t40 1M0 ' + (y + 101) + 'q24 -3 52 0t48 0', 'none', 'stroke="#5b2f14" stroke-width=".4" opacity=".4"');
    } });

  // a noodle from 0, 0 to the right, n long, one is u wide, w thick. Up to 20 every one has its topping; longer noodles change color every ten
  var noodle = function (n, u, w, c, top, from) {
    var L = n * u, s = '', i, dk = P.dark(c, 0.3), lt = P.light(c, 0.45), g = P.grad([lt, c, P.dark(c, 0.16)]), d = '', rows = [-0.24, 0, 0.24], big = top == null; if (n <= 0) return '';
    s += g.def + D.rect(0, -w / 2 + 0.8, L, w, 'rgba(60,20,10,.25)', w * 0.32) + D.rect(0, -w / 2, L, w, g.url, w * 0.32, 'stroke="' + dk + '" stroke-width=".5"');
    if (big) for (i = 0; i < n; i += 10) if (Math.floor(i / 10) % 2) s += D.rect(i * u, -w / 2 + 0.3, Math.min(10, n - i) * u, w - 0.6, dk, i + 10 >= n ? w * 0.2 : 0, 'opacity=".38"');
    rows.forEach(function (k) { var y = k * w, x, st = big ? 3 : u; d += 'M0.8 ' + y.toFixed(2); for (x = 0.8; x + st <= L - 0.5; x += st) d += 'q' + (st / 4).toFixed(2) + ' -.7 ' + (st / 2).toFixed(2) + ' 0t' + (st / 2).toFixed(2) + ' 0'; }); s += D.path(d, 'none', 'stroke="' + lt + '" stroke-width=".55" opacity=".9"');
    if (big) { d = ''; for (i = 1; i < n; i++) d += 'M' + (i * u).toFixed(2) + ' ' + (w / 2 - 0.2).toFixed(2) + 'v' + (i % 5 ? -0.9 : -1.6); s += D.path(d, 'none', 'stroke="' + dk + '" stroke-width=".25" opacity=".8"'); }
    else for (i = 0; i < n; i++) { if (i) s += D.line(i * u, -w / 2 + 0.6, i * u, w / 2 - 0.6, dk, 0.3, 'opacity=".55"'); s += D.pic(top, (i + 0.5) * u, 0, Math.min(u * 0.98, w * 0.8), i === n - 1 && from ? 'class="k-pop"' : ''); }
    return s;
  };
  // a toothpick flag with a small animal and a number, its stick stands on x, y
  var flag = function (x, y, e, t, c) { t = String(t); var w = t.length * 2.7 + (e ? 6.4 : 0) + 3; return D.line(x, y, x, y - 9, '#a8743c', 0.7) + D.rect(x - 0.4, y - 10.2, w, 6.8, c || '#fffaf0', 1.4, 'stroke="#c98a52" stroke-width=".4"') + (e ? D.pic(e, x + 3.8, y - 6.8, 5.6) : '') + K.txt(x + (e ? 6.6 : 1.2) + (w - (e ? 6.8 : 0) - 1.6) / 2, y - 5, t, 5, INK); };
  var pill = function (x, y, t, c) { t = String(t); var w = t.length * 3.1 + 4.4; return D.rect(x - w / 2, y - 4, w, 8, c || '#fffaf0', 4, 'stroke="#ffffff" stroke-width=".8"') + K.txt(x, y + 2.1, t, 5.8, c ? '#ffffff' : INK); };
  var grip = function (x, y) { return D.circ(x, y, 3.4, '#ffffff', 'stroke="' + ANS + '" stroke-width="1" class="k-glow"') + D.path('M' + (x - 0.6) + ' ' + (y - 1.3) + 'l1.500 1.300 -1.500 1.300', 'none', 'stroke="' + ANS + '" stroke-width=".9"'); };
  var ghost = function (x, y, w, h) { return D.rect(x, y, w, h, 'rgba(255,255,255,.2)', 3, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="2 1.5" class="k-glow"'); };
  // the guests who got their noodles in the rounds before, on stools at the counter
  var guests = function (X, y, spots) { return (X.memo.guests || []).filter(function (e) { return e && X.r.who.indexOf(e) < 0; }).slice(-spots.length).map(function (e, i) { var x = spots[i]; return D.pic(e, x, y - 4.4, 8.4, 'class="k-bob" style="animation-delay:-' + i * 0.4 + 's"') + D.pic('🍜', x + 1, y + 0.4, 5); }).join(''); };
  var seat = function (X, e) { X.memo.guests = (X.memo.guests || []).concat([e]); };
  var say2 = function (X, t, ms, fn) { X.say(t); X.later(ms || 5200, function () { if (fn) fn(); X.say(X.askFor()); }); };
  // the story as noodles: the long one, and what the child made next to what is known. rows of [length, color, topping]
  var truth = function (r, n) { var hi = Math.max(r.a, r.b), lo = Math.min(r.a, r.b), cHi = r.a >= r.b ? EGG : GREEN, cLo = r.a >= r.b ? GREEN : EGG; return r.lay === 'side' ? [[[hi, cHi]], [[lo, cLo], [n, ANS]]] : [[[r.a, EGG], [r.b, GREEN]], [[n, ANS]]]; };
  var lane = function (parts, u, w, top) { var x = 0, s = ''; parts.forEach(function (q) { s += '<g transform="translate(' + (x * u).toFixed(2) + ' 0)">' + noodle(q[0], u, w, q[1], top) + '</g>'; x += q[0]; }); return s; };

  var SHORT = { feet: 'ft', inches: 'in', yards: 'yd', meters: 'm', centimeters: 'cm' };
  // a pull counts like a tap: who reads "Stretch the dough" pulls first
  function pull(sp) { var from = null, seen = 0, el = sp && sp.el; if (!el) return; el.addEventListener('click', function () { seen = Date.now(); }); el.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', function (e) { var far = from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 20, t = Date.now(); from = null; if (far) setTimeout(function () { if (seen < t && el.isConnected) el.click(); }, 30); }); }
  var MODES = {
    // ---------------------------------------------------------------- the bamboo mat, up to 20
    mat: {
      max: 20, how: function (G) { var r = G.r; return [r.lay === 'side' ? 'Who has more? Lay them side by side.' : 'All together? Lay them end to end.', { at: 1, say: r.lay === 'side' ? 'Now pull the orange one until the ends match.' : 'Now pull the orange one as long as both.' }]; },
      lesson: function (G) { var r = G.r, hi = Math.max(r.a, r.b), lo = Math.min(r.a, r.b); return r.lay === 'side' ? [hi + ' and ' + lo + ' start at the same place. Side by side!', { at: 1, say: 'See? The one with ' + lo + ' stops first.' }, { at: 1 + r.ans, say: 'The orange bit is what is between them: ' + r.ans + '.' }] : ['There are ' + r.a + ', and then ' + r.b + ' on top of that.', { at: 1, say: 'End to end shows all of it.' }, { at: 1 + r.ans, say: r.a + ' and ' + r.b + ' make ' + r.ans + '.' }]; },
      say: 'Lay the loose noodle on the mat. Then pull out the answer.', action: 'Order up!',
      steps: function (G, slip) { var r = G.r, side = (r.lay === 'side') !== !!slip; return [{ drag: 'loose', to: side ? 'side' : 'end' }, { tap: 'inc', times: slip ? r.trap : r.ans }]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, x0 = 6, u = Math.min(5.6, 88 / (r.a + r.b + 1)), Y = [57, 74.5, 92.5], W = 8.4, lo = Math.min(r.a, r.b), shown = false, fresh = false;
        var sx = function () { return d.lay === 'side' ? x0 + lo * u : x0; }, sy = function () { return d.lay === 'side' ? (r.a <= r.b ? Y[0] : Y[1]) : Y[2]; }, cap = function () { return Math.min(20, Math.floor((97 - sx()) / u)); };
        var bw = r.b * u, art = function () { return '<svg viewBox="0 -13 ' + bw + ' 18" style="width:100%;height:100%;overflow:visible">' + flag(1.4, -3, r.flagB ? '' : r.who[1], r.flagB || r.b) + noodle(r.b, u, W, GREEN, r.top) + '</svg>'; };
        var spot = { side: [x0 + bw / 2, Y[1] - 4], end: [x0 + r.a * u + bw / 2, Y[0] - 4] };
        ['side', 'end'].forEach(function (id) { var q = spot[id]; st.zone({ id: id, x: Math.max(1, q[0] - bw / 2 - 2), y: q[1] - 7, w: Math.min(98, bw + 6), h: 16.4, look: 'ghost', layout: 'free', label: id === 'side' ? 'Under the first noodle' : 'At the end of the first noodle', showLabel: false, accepts: 'loose', onDrop: function (sp) { shown = false; d.lay = id; d.n = 0; d.moved = false; sp.moveTo(q[0], q[1]); sound('chop'); fx.boom(st, 'dust', q[0], q[1] + 8, { n: 8 }); X.say(X.askFor()); X.draw(); } }).el.style.opacity = 0; });
        var home = [Math.max(4 + bw / 2, 50), Y[2] - 4], loose = X.g(st.sprite({ id: 'loose', kind: 'loose', html: art(), w: Math.max(10, bw), h: 18, x: home[0], y: home[1], z: 12, drag: true, label: 'The loose noodle, ' + r.b + ' long' }));
        st.on('change', function () { if (d.lay && !loose.zone && !X.won()) { d.lay = ''; d.n = 0; d.moved = false; X.draw(); } });
        var bump = function (v) { return function () { if (!d.lay) { sound('no'); X.say('First lay the green noodle on the mat.'); loose.shake(); return; } var n = Math.max(0, Math.min(cap(), d.n + v)); if (n === d.n) { sound('no'); return; } shown = false; fresh = v > 0; d.n = n; d.moved = n > 0; sound(v > 0 ? 'pop' : 'tick'); }; };
        var keys = [X.key('dec', '◀ shorter', 27, 42, false, 'One shorter', bump(-1), 4.8, 109, 11), X.key('inc', 'longer ▶', 73, 42, true, 'One longer', bump(1), 4.8, 109, 11)];
        K.touch(st, { x: 2, y: Y[0] - 5, w: 96, h: Y[2] - Y[0] + 11, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && !!d.lay; }, value: function () { return d.n; }, inc: 'inc', dec: 'dec', want: function (px, py) { return Math.abs(py - sy()) > 9 && !this.go ? null : Math.max(0, Math.min(cap(), Math.round((px - sx()) / u))); } });
        return {
          draw: function () {
            var s = '', done = shown || X.won(), t = done ? truth(r, d.n) : null, y = 45, help = X.teach >= 1 || X.help;
            s += guests(X, 42, [36, 64, 8, 92]) + chef(50, 45, 0.86, X.won() ? 'happy' : shown ? 'wow' : 'happy') + D.pic(r.who[0], 23, 37.4, 14, X.won() ? 'class="k-bob"' : shown ? 'class="k-shake"' : '') + (r.who[1] ? D.pic(r.who[1], 77, 37.4, 14, X.won() ? 'class="k-bob"' : shown ? 'class="k-shake"' : '') : D.pic('🍜', 77, 39, 9));
            s += D.rect(2, y, 96, 56, '#7a5a24', 2) + D.rect(2, y - 0.8, 96, 56, '#e9d08f', 2); for (var i = 0; i < 18; i++) s += D.line(2.6, y + 1.4 + i * 3.08, 97.4, y + 1.4 + i * 3.08, i % 2 ? '#c9a95c' : '#d9bd74', 0.5); s += D.line(10, y - 0.6, 10, y + 55, '#a8443f', 0.8, 'opacity=".5"') + D.line(90, y - 0.6, 90, y + 55, '#a8443f', 0.8, 'opacity=".5"');
            if (done) {   // the story, with what the child made in it
              s += P.at(x0, Y[0], 1, lane(t[0], u, W, r.top)) + P.at(x0, Y[1], 1, lane(t[1], u, W, r.top)); var L0 = t[0].reduce(function (q, p) { return q + p[0]; }, 0), L1 = t[1].reduce(function (q, p) { return q + p[0]; }, 0), e0 = x0 + L0 * u, e1 = x0 + L1 * u;
              s += D.line(e0, Y[0] - 6, e0, Y[1] + 9, '#e63946', 0.8, 'stroke-dasharray="1.800 1.400"') + flag(x0 + 1.4, Y[0] - 3, r.lay === 'side' ? r.who[r.a >= r.b ? 0 : 1] : '', r.lay === 'side' || X.won() ? L0 : r.a + ' + ' + r.b) + flag(x0 + 1.4, Y[1] - 3, '', r.lay === 'side' ? lo + ' + ' + d.n : d.n);
              if (L1 > L0) s += D.pic('🦆', Math.min(92, e1 + 4), Y[1], 11, 'class="k-shake" style="animation-iteration-count:6"') + K.txt(50, Y[2] + 2, 'Way too long!', 5.6, '#a8443f'); else if (L1 < L0) s += ghost(e1, Y[1] - 4.2, e0 - e1, 8.4) + K.txt(50, Y[2] + 2, 'Not long enough!', 5.6, '#a8443f'); else s += pill(50, Y[2], r.lay === 'side' ? r.ans : r.a + ' + ' + r.b + ' = ' + r.ans, ANS);
              return s;
            }
            s += P.at(x0, Y[0], 1, noodle(r.a, u, W, EGG, r.top)) + flag(x0 + 1.4, Y[0] - 3, r.who[0], r.a);
            if (!d.lay) s += ghost(x0, Y[1] - W / 2, bw, W) + ghost(x0 + r.a * u + 0.4, Y[0] - W / 2, bw, W);
            else {
              var gx = sx(), gy = sy(), e = gx + d.n * u, hi = x0 + Math.max(r.a, r.b) * u;
              if (d.lay === 'side' && help) s += D.line(hi, Y[0] - 6, hi, Y[1] + 6, '#ffffff', 0.7, 'stroke-dasharray="1.6 1.4"') + D.line(x0, Y[0] - 5, x0, Y[1] + 6, '#ffffff', 0.7, 'stroke-dasharray="1.6 1.4"');
              if (d.lay === 'end' && help) s += D.line(x0 + (r.a + r.b) * u, Y[0] - 6, x0 + (r.a + r.b) * u, Y[2] + 5, '#ffffff', 0.7, 'stroke-dasharray="1.6 1.4"');
              s += P.at(gx, gy, 1, noodle(d.n, u, W, ANS, r.top, fresh)) + grip(Math.min(96, e + 1), gy); if (d.n) s += pill((gx + e) / 2, gy + (d.lay === 'end' ? -8.6 : 8.4), d.n, ANS); fresh = false;
            }
            return s;
          },
          fit: function () { var on = X.started() && !shown && !X.won(); if (X.started()) { if (on) loose.show(); else loose.hide(); keys.forEach(function (q) { if (d.lay && !X.won()) q.show(); else q.hide(); }); } },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; return !d.lay ? [home[0] + 3, Y[2] + 6] : d.n < r.ans ? [77, 115] : d.n > r.ans ? [31, 115] : null; },
          miss: function () { shown = true; var n = d.n, much = r.lay === 'side' ? lo + n > Math.max(r.a, r.b) : n > r.a + r.b; if (much) { fx.shake(st, 0.8); sound('toot'); } else fx.boom(st, 'smoke', 50, 80, { n: 8 }); say2(X, d.n === r.trap ? X.G.o.why || 'Look at the ends. They do not match.' : 'Look at the ends. They do not match yet.', 6200, function () { shown = false; }); },
          win: function () { var w = r.who[r.lay === 'side' ? (r.a >= r.b ? 0 : 1) : r.who[1] ? 1 : 0]; seat(X, w); fx.punch(st, 50, 66, 1.05); for (var i = 0; i < 4; i++) (function (k) { X.sk.after(120 + k * 160, function () { fx.fly(st, r.top, [20 + k * 18, 74], [w === r.who[0] ? 23 : 77, 36], { size: 9, ms: 600, high: 14 }); }); })(i); fx.boom(st, 'spark', 50, 74, { n: 26 }); }
        };
      }
    },
    // ---------------------------------------------------------------- the drying pole and Flo, up to 100
    flo: {
      max: 100, how: function (G) { var r = G.r; return [r.lay === 'side' ? 'Two numbers to compare? Hang them next to each other.' : 'Both of them together? Clip one to the end.', { at: 1, say: r.lay === 'side' ? 'Flo slurps until the ends are level.' : 'Flo slurps all of it, ten by ten.' }]; },
      lesson: function (G) { var r = G.r, hi = Math.max(r.a, r.b), lo = Math.min(r.a, r.b); return r.lay === 'side' ? [hi + ' is all of it. ' + lo + ' is one part of it.', { at: 1, say: 'Side by side, we see the other part.' }, { at: 1 + K.dialSteps(r.ans).reduce(function (n, q) { return n + q.times; }, 0), say: 'From ' + hi + ' down to ' + lo + ' is ' + r.ans + '.' }] : ['The answer holds both parts: ' + r.a + ' and ' + r.b + '.', { at: 1, say: 'So clip them together, end to end.' }, { at: 1 + K.dialSteps(r.ans).reduce(function (n, q) { return n + q.times; }, 0), say: r.a + ' + ' + r.b + ' = ' + r.ans + '. Flo is full!' }]; },
      say: 'Hang the green noodle. Then let Flo slurp up the answer.', action: 'Burp!',
      steps: function (G, slip) { var r = G.r, side = (r.lay === 'side') !== !!slip; return [{ drag: 'loose', to: side ? 'side' : 'end' }].concat(K.dialSteps(slip ? r.trap : r.ans)); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, top = 34, v = 54 / (r.a + r.b), xa = 36, xb = 62, W = 9, shown = false, hist = [], hi = Math.max(r.a, r.b), lo = Math.min(r.a, r.b), bodyY = 97, gulp = 0;
        var vert = function (x, y, n, c) { return '<g transform="translate(' + x + ' ' + y.toFixed(2) + ') rotate(90) scale(1 -1)">' + noodle(n, v, W, c) + '</g>'; };
        var col = function () { return d.lay === 'side' && r.b > r.a ? xb : xa; }, bottom = function () { return top + (d.lay === 'side' ? hi : r.a + r.b) * v; }, most = function () { return d.lay === 'side' ? hi : r.a + r.b; };
        // Flo stands on x. Her beak is open at bx, by. full: 0 to 1
        var flo = function (x, bx, by, full, mood) {
          var g = P.grad(['#ffc2d6', '#ff86ae', '#e0527f'], 'ball'), rr = 6.6 + full * 3.2, hy = by + 5.2, wob = mood === 'wow' ? 5 : 2.4; return g.def + D.oval(x, bodyY + 7.6, 9, 1.2, 'rgba(20,20,40,.22)') + D.line(x - 1.6, bodyY + 3, x - 2, bodyY + 7.4, '#e0527f', 1.1) + D.line(x + 2.6, bodyY + 3, x + 2.2, bodyY + 7.4, '#e0527f', 1.1)
            + D.path('M' + (x + 3) + ' ' + bodyY + 'C' + (x + 9 + wob) + ' ' + (bodyY - 10) + ' ' + (bx - 4 - wob) + ' ' + ((hy + bodyY) / 2) + ' ' + bx + ' ' + hy, 'none', 'stroke="#ff86ae" stroke-width="4.6"') + D.path('M' + (x + 3) + ' ' + bodyY + 'C' + (x + 9 + wob) + ' ' + (bodyY - 10) + ' ' + (bx - 4 - wob) + ' ' + ((hy + bodyY) / 2) + ' ' + bx + ' ' + hy, 'none', 'stroke="#ffb3cc" stroke-width="1.2" opacity=".8"')
            + D.oval(x - 1, bodyY, rr * 1.12, rr * 0.86, g.url) + D.path('M' + (x - rr * 1.1) + ' ' + (bodyY - 1) + 'q-4 -2.400 -5 -5.400 4.600 .4 7 2.400z', '#ff6f9f') + D.path('M' + (x - 5) + ' ' + (bodyY - 1) + 'q4 4.400 9 .6 -1 5 -5.400 4.600 -3 -.6 -3.600 -5.200z', '#ff6f9f', 'opacity=".75"')
            + D.circ(bx, hy, 4.3, '#ff86ae') + D.path('M' + (bx - 3.6) + ' ' + (hy - 2.4) + 'q-2.200 -4 -1.800 -7.400 3 1.800 5 5.400z', '#ffcf5a', 'stroke="#c98a1c" stroke-width=".3"') + D.path('M' + (bx + 3.6) + ' ' + (hy - 2.4) + 'q2.200 -4 1.800 -7.400 -3 1.800 -5 5.400z', '#ffcf5a', 'stroke="#c98a1c" stroke-width=".3"') + D.path('M' + (bx - 5.3) + ' ' + (hy - 9.6) + 'l1.500 2.600 -1.800 -.2z', '#3a2a3a') + D.path('M' + (bx + 5.3) + ' ' + (hy - 9.6) + 'l-1.500 2.600 1.800 -.2z', '#3a2a3a')
            + D.circ(bx - 1.9, hy + 0.2, 1.5, '#ffffff') + D.circ(bx + 1.9, hy + 0.2, 1.5, '#ffffff') + D.circ(bx - 1.8, hy - 0.4, 0.8, '#2a1838') + D.circ(bx + 2, hy - 0.4, 0.8, '#2a1838') + D.pic(X.pick(), bx + 5.6, hy + 2.6, 4.6);
        };
        var hang = function (id) { return function (sp) { d.lay = id; d.n = 0; d.moved = false; hist = []; shown = false; var q = id === 'side' ? [xb, top + r.b * v] : [xa, top + (r.a + r.b / 2) * v]; sp.moveTo(id === 'side' ? xb + 14 : xa - 15, id === 'side' ? 46 : top + (r.a + r.b / 2) * v); sound('toot'); fx.boom(st, 'dust', q[0], q[1], { n: 8 }); X.say(X.askFor()); X.draw(); }; };
        st.zone({ id: 'side', x: xb - 11, y: 27, w: 24, h: 34, look: 'ghost', layout: 'free', label: 'On the pole, next to the first noodle', showLabel: false, accepts: 'loose', onDrop: hang('side') }).el.style.opacity = 0;
        var ey = top + r.a * v; st.zone({ id: 'end', x: xa - 12, y: Math.min(74, ey - 2), w: 24, h: Math.max(16, r.b * v + 4), look: 'ghost', layout: 'free', label: 'At the end of the first noodle', showLabel: false, accepts: 'loose', onDrop: hang('end') }).el.style.opacity = 0;
        var nest = '<svg viewBox="-9 -8 18 16" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 3.4, 8, 3.8, P.dark(GREEN, 0.3)) + [0, 1, 2, 3].map(function (i) { return D.oval(0, 2 - i * 1.7, 7.6 - i * 1.1, 3.4 - i * 0.4, i % 2 ? '#a9e085' : GREEN, 'stroke="' + P.dark(GREEN, 0.25) + '" stroke-width=".5"'); }).join('') + pill(0, 0.6, r.b) + '</svg>';
        var home = [84, 88], loose = X.g(st.sprite({ id: 'loose', kind: 'loose', html: nest, w: 17, h: 15, x: home[0], y: home[1], z: 12, drag: true, label: 'The loose noodle, ' + r.b + ' long' }));
        st.on('change', function () { if (d.lay && !loose.zone && !X.won()) { d.lay = ''; d.n = 0; d.moved = false; X.draw(); } });
        var slurp = function (k) { return function () { if (!d.lay) { sound('no'); X.say('First hang up the green noodle.'); loose.shake(); return; } if (d.n + k > most()) { sound('no'); X.say(k > 1 ? 'Not ten left on this one. Try one at a time.' : 'All gone!'); return; } hist.push(k); shown = false; d.n += k; d.moved = true; gulp += 1; sound(k > 1 ? 'toot' : 'pop'); var y = bottom() - d.n * v; fx.boom(st, 'splash', col(), y + 2, { n: k > 1 ? 16 : 7, size: 0.6, colors: ['#fff3c4', '#ffd166', '#ffffff'] }); fx.note(st, col() + 13, y, '+' + k, '#ffffff'); }; };
        var keys = [X.key('undo', '↩', 11, 15, false, 'Give the last bit back', function () { if (!hist.length) { sound('no'); return; } d.n -= hist.pop(); d.moved = d.n > 0; shown = false; sound('chop'); }, 5, 112, 11),
          X.key('ten', 'Slurp 10', 42, 42, true, 'Slurp up ten', slurp(10), 5, 112, 11), X.key('one', 'Slurp 1', 81.5, 33, false, 'Slurp up one', slurp(1), 4.8, 112, 11)];
        // a finger that pushes Flo up slurps too, a finger that pulls her down gives some back
        K.touch(st, { x: 22, y: 34, w: 54, h: 70, z: 8, dir: 'v', relative: true, start: function (p) { this.y0 = p[1]; this.n0 = d.n; }, on: function () { return X.started() && !X.won() && !!d.lay; }, value: function () { return d.n; }, want: function (px, py) { return Math.max(0, Math.min(most(), this.n0 + Math.round((this.y0 - py) / v))); }, set: function (n) { if (n === d.n) return; X.wave += 1; shown = false; hist = n ? [n] : []; d.n = n; d.moved = n > 0; sound('tick'); X.draw(); st.changed(); } });
        return {
          draw: function () {
            var s = '', help = X.teach >= 1 || X.help, done = shown || X.won(), g = P.grad(['#e2a866', '#9a5f2c']);
            s += D.rect(13, top - 1, 1.8, 66, '#8a5a2c', 0.9) + D.rect(85, top - 1, 1.8, 46, '#8a5a2c', 0.9) + guests(X, 36, [6.4, 93.6]) + g.def;
            if (done) {
              var t = truth(r, d.n), y, xs = [xa, xb], ends = [], i; t.forEach(function (parts, k) { y = top; parts.forEach(function (q) { var fit = Math.max(0, Math.min(q[0], (101 - y) / v)); s += vert(xs[k], y, fit, q[1]); if (fit > 6) s += pill(xs[k], y + fit * v / 2, q[0], q[1] === ANS ? '#e8590c' : null); y += q[0] * v; }); ends.push(y); });
              s += D.line(xa - 8, ends[0], xb + 8, ends[0], '#ffffff', 0.8, 'stroke-dasharray="1.800 1.400"');
              if (ends[1] > 100.5) for (i = 0; i < 4; i++) s += D.oval(xb + (i % 2 ? 2 : -2), 101 - i * 1.8, 11 - i * 1.6, 2.6, i % 2 ? '#ffb48c' : ANS, 'stroke="#c9562a" stroke-width=".5"');
              s += flo(18, X.won() ? 18 : 22, X.won() ? 60 : 72, X.won() ? 1 : 0.5, shown ? 'wow' : 'happy'); if (shown) s += K.txt(84.5, 88, ends[1] > ends[0] + 0.1 ? 'Too long!' : 'Too short!', 4.8, '#0b4a4d');
            } else {
              s += vert(xa, top, d.lay === 'side' && r.b > r.a ? r.a : Math.min(r.a, d.lay ? most() - d.n : r.a), EGG) ; var seen = Math.min(r.a, d.lay && col() === xa ? most() - d.n : r.a) * v; if (seen > 9 || !d.lay) s += pill(xa, top + Math.max(5, seen / 2), r.a);
              if (!d.lay) s += ghost(xb - W / 2, top, W, r.b * v) + ghost(xa - W / 2, ey, W, r.b * v);
              if (d.lay === 'side') s += vert(xb, top, r.b > r.a ? r.b - d.n : r.b, GREEN);
              if (d.lay === 'end') { var left = r.a + r.b - d.n - r.a; if (left > 0) s += vert(xa, ey, left, GREEN); s += D.rect(xa - 5.4, ey - 1.2, 10.8, 2.4, '#e63946', 0.8, d.n > r.b ? 'opacity="0"' : ''); }
              if (d.lay === 'side') s += D.line(xa - 9, top + lo * v, xb + 9, top + lo * v, '#ffffff', help ? 0.9 : 0.5, 'stroke-dasharray="1.8 1.4"');
              var bx = d.lay ? col() : 18, by = d.lay ? bottom() - d.n * v : 78, full = d.lay ? d.n / (r.a + r.b) : 0; s += flo(d.lay ? bx - 3 : 18, bx, by, full, 'happy') + (d.lay ? pill(bx - 3, bodyY + 0.6, d.n, '#c2255c') : '');
            }
            s += D.rect(9, top - 3.4, 82, 3.6, g.url, 1.8) + D.rect(9, top - 3.2, 82, 1, '#ffe0ae', 0.5, 'opacity=".7"') + D.rect(xa - 2, top - 4, 4, 5, '#e63946', 1) + (d.lay === 'side' || done ? D.rect(xb - 2, top - 4, 4, 5, '#e63946', 1) : ''); return s;
          },
          fit: function () { if (!X.started()) return; if (shown || X.won()) loose.hide(); else loose.show(); keys.forEach(function (q) { if (d.lay && !X.won()) q.show(); else q.hide(); }); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var k = r.ans - d.n; return !d.lay ? [home[0] + 2, home[1] + 9] : k >= 10 ? [46, 118] : k > 0 ? [85, 118] : k < 0 ? [14, 118] : null; },
          miss: function () { shown = true; fx.shake(st, 0.7); sound('toot'); fx.boom(st, 'bubble', 22, 70, { n: 10 }); say2(X, d.n === r.trap ? X.G.o.why || 'Look at the ends. They are not level.' : 'Look at the ends. They are not level yet.', 6600, function () { shown = false; }); },
          win: function () { seat(X, r.who[0]); fx.punch(st, 30, 70, 1.05); sound('toot'); fx.boom(st, 'bubble', 18, 58, { n: 16 }); fx.boom(st, 'star', 18, 60, { n: 14 }); }
        };
      }
    },
    // ---------------------------------------------------------------- the giant noodle in the street, feet and inches
    box: {
      max: 100, how: function (G) { var r = G.r; return [r.lay === 'side' ? 'Something comes off? Take the scissors.' : 'It gets longer? Take the dough.', { at: 1, say: 'Now pull out a box that just fits.' }]; },
      lesson: function (G) { var r = G.r, k = 1 + K.dialSteps(r.ans).reduce(function (n, q) { return n + q.times; }, 0); return r.lay === 'side' ? ['The noodle is ' + r.a + ' ' + r.unit + '. Take ' + r.b + ' of them off.', { at: 1, say: 'Now it is shorter. The answer is under ' + r.a + '.' }, { at: k, say: r.a + ' take away ' + r.b + ' is ' + r.ans + ' ' + r.unit + '.' }] : ['Start with ' + r.a + ' ' + r.unit + '. Then ' + r.b + ' go on the end.', { at: 1, say: 'Now it is longer. The answer is over ' + r.a + '.' }, { at: k, say: r.a + ' and ' + r.b + ' make ' + r.ans + ' ' + r.unit + '.' }]; },
      say: 'Drag a tool onto the noodle. Then pull out a box that fits.', action: 'Pack it!',
      steps: function (G, slip) { var r = G.r, side = (r.lay === 'side') !== !!slip; return [{ drag: side ? 'snip' : 'dough', to: 'noodle' }].concat(K.dialSteps(slip ? r.trap : r.ans)); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, x0 = 5, u = 90 / (r.a + r.b), Y = 55, B = 77, W = 9.4, shown = false, hist = [], short = SHORT[r.unit], tools = {};
        var hold = function () { return { side: r.a - r.b, end: r.a + r.b }[d.lay] || r.a; }, cap = Math.max(100, r.a + r.b);
        st.zone({ id: 'noodle', x: 2, y: 44, w: 96, h: 22, look: 'ghost', layout: 'free', label: 'The giant noodle', showLabel: false, onDrop: function (sp) { var id = sp.id; sp.home(); d.lay = id === 'snip' ? 'side' : 'end'; d.n = 0; d.moved = false; hist = []; shown = false; sound('chop'); var x = x0 + (id === 'snip' ? r.a - r.b : r.a) * u; fx.boom(st, id === 'snip' ? 'spark' : 'dust', x, Y, { n: 16 }); fx.shake(st, 0.4); X.say(X.askFor()); X.draw(); } }).el.style.opacity = 0;
        var card = function (inner, t) { return '<svg viewBox="-19 -9 38 18" style="width:100%;height:100%;overflow:visible">' + D.rect(-18.5, -8, 37, 17, '#3d2a5c', 3.4) + D.rect(-18.5, -9, 37, 17, '#fffaf0', 3.4, 'stroke="#e9c98a" stroke-width=".8"') + inner + K.txt(8.2, 1.4, t, t.length > 4 ? 5.600 : 6.4, INK) + '</svg>'; };
        [['snip', 27, D.pic('✂', -8.6, -0.6, 13)], ['dough', 73, D.oval(-8.6, 2.6, 7.4, 4, P.dark(GREEN, 0.25)) + D.oval(-8.6, 1, 7, 4.4, GREEN) + D.oval(-10.4, -0.8, 2.6, 1.2, '#d5f5c0')]].forEach(function (q) { tools[q[0]] = X.g(st.sprite({ id: q[0], kind: 'tool', html: card(q[2], r.b + ' ' + short), w: 38, h: 18, x: q[1], y: 104, z: 14, drag: true, label: q[0] === 'snip' ? 'Scissors: take ' + r.b + ' ' + r.unit + ' off' : 'Dough: stick ' + r.b + ' ' + r.unit + ' on' })); });
        var pull = function (k) { return function () { if (d.n + k > cap) { sound('no'); return; } hist.push(k); shown = false; d.n += k; d.moved = true; sound(k > 1 ? 'chop' : 'pop'); }; }, keys = [
          X.key('undo', '↩', 11, 15, false, 'Push the last bit back in', function () { if (hist.length) { d.n -= hist.pop(); d.moved = d.n > 0; shown = false; sound('tick'); } else { d.lay = ''; d.moved = false; sound('chop'); } }, 5, 106, 12), X.key('ten', '+10 ' + short, 42, 42, true, 'Ten longer', pull(10), 5, 106, 12), X.key('one', '+1 ' + short, 81.5, 33, false, 'One longer', pull(1), 4.8, 106, 12)];
        K.touch(st, { x: 1, y: B - 9, w: 98, h: 19, z: 8, dir: 'h', on: function () { return X.started() && !X.won() && !!d.lay; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(cap, Math.round((px - x0) / u))); }, set: function (n) { X.wave += 1; shown = false; hist = n ? [n] : []; d.n = n; d.moved = n > 0; sound('tick'); X.draw(); st.changed(); }, at: function () { return shown ? null : [Math.min(96, x0 + d.n * u + 2.4), B]; } });
        var box = function (n, open) { var L = n * u, s = '', i, h = 14; if (n <= 0) return ''; s += D.rect(x0, B - h / 2 + 1, L, h, 'rgba(20,10,40,.35)', 1); for (i = 0; i < n; i += 10) { var w = Math.min(10, n - i) * u, c = Math.floor(i / 10) % 2 ? '#fff3df' : '#ff9f6e'; s += D.rect(x0 + i * u, B - h / 2, w, h, c) + (open ? D.rect(x0 + i * u, B - h / 2, w, h * 0.72, P.dark(c, 0.3)) : ''); if (n - i >= 10) s += D.line(x0 + (i + 10) * u, B - h / 2, x0 + (i + 10) * u, B + h / 2, '#a8443f', 0.4); if (n - i >= 10 && (X.teach >= 1 || X.help)) s += K.txt(x0 + (i + 5) * u, B + h / 2 - 0.9, '10', Math.min(3.4, 7 * u), '#a8443f'); } return s + D.rect(x0, B - h / 2, L, h, 'none', 0.8, 'stroke="#a8443f" stroke-width=".8"'); };
        var piles = function () { var s = '', i, k = X.memo.packed || 0; for (i = 0; i < k; i++) s += D.rect(62 + (i % 2) * 14, 39.6 - Math.floor(i / 2) * 4.2, 13, 4, i % 3 ? '#ff9f6e' : '#fff3df', 0.6, 'stroke="#a8443f" stroke-width=".4"') + D.pic('🍜', 68.5 + (i % 2) * 14, 41.6 - Math.floor(i / 2) * 4.2, 3.4); return s; };
        return {
          draw: function () {
            var s = '', done = shown || X.won(), L = done ? r.ans : hold(), e = x0 + L * u, h = X.help || X.teach >= 1; s += chef(13, 45.6, 0.78, X.won() ? 'happy' : shown ? 'wow' : 'happy') + D.path('M57 44h37l3 -5v-5h-6v-4h-34z', '#3f7fbf', 'stroke="#25527f" stroke-width=".6"') + D.rect(58, 41, 31, 3, '#25527f', 0.6) + D.circ(65, 45, 2.8, '#22203a') + D.circ(89, 45, 2.8, '#22203a') + D.circ(65, 45, 1.1, '#cfd6ea') + D.circ(89, 45, 1.1, '#cfd6ea') + piles();
            if (!done) {
              if (d.lay === 'end') s += P.at(x0, Y, 1, noodle(r.a, u, W, EGG)) + P.at(x0 + r.a * u, Y, 1, noodle(r.b, u, W, GREEN)) + pill(x0 + (r.a + r.b / 2) * u, Y, r.b) + pill(x0 + r.a * u / 2, Y, r.a);
              else if (d.lay === 'side') s += P.at(x0, Y, 1, noodle(r.a - r.b, u, W, EGG)) + P.at(e + 3, Y + 1, 1, '<g' + (d.n ? '' : ' class="k-fall"') + ' opacity=".95">' + noodle(r.b, u, W * 0.9, '#c9b48a') + '</g>') + pill(e + 3 + r.b * u / 2, Y + 1, r.b) + D.pic(r.pal, Math.min(92, e + r.b * u + 6), Y - 5, 15, 'class="k-bob"') + D.line(e, Y - 7, e, Y + 7, '#ffffff', 0.7);
              else s += P.at(x0, Y, 1, noodle(r.a, u, W, EGG)) + pill(x0 + r.a * u / 2, Y, r.a) + D.pic(r.pal, Math.min(92, e + 8), Y - 2, 14, 'class="k-bob"');
              if (d.lay && h) s += D.line(e, Y + 5, e, B + 9, '#ffffff', 0.7, 'stroke-dasharray="1.6 1.4"');
              if (d.lay) s += box(d.n) + (d.n ? pill(Math.max(12, Math.min(88, x0 + d.n * u / 2)), B - 0.4, d.n + ' ' + short, '#d9480f') : K.txt(16, B + 2, 'pull here', 4.4, '#ffffff', 'start')); else s += ghost(x0, B - 7, 90, 14) + K.txt(50, B + 2, 'box', 5, '#ffffff');
              return s;
            }
            // packed: the noodle of the story in the box of the child
            var b = x0 + d.n * u; s += box(d.n, true) + P.at(x0, B - 1, 1, noodle(r.ans, u, W, d.lay === 'end' && r.lay === 'end' ? '#cfe36a' : EGG)) + pill(x0 + r.ans * u / 2, B - 1, (X.won() ? r.ans : '?') + ' ' + short);
            if (d.n > r.ans) s += D.pic('🐈', Math.min(90, (e + b) / 2), B - 7, 17, 'class="k-bob"') + (b - e > 24 ? D.rect(e + Math.min(b - e, 44) / 2 - 19, Y - 6, 38, 9, '#fffaf0', 2) + K.txt(e + Math.min(b - e, 44) / 2, Y + 0.2, 'Room for me!', 5, INK) : '') + pill(Math.min(86, x0 + d.n * u - 9), B + 11.4, 'box ' + d.n, '#d9480f');
            if (d.n < r.ans) s += D.path('M' + e + ' ' + (B - 1) + 'q6 -9 0 -12t-7 3', 'none', 'stroke="' + EGG + '" stroke-width="4"') + D.pic('🐔', Math.min(90, e + 5), B - 16, 11, 'class="k-shake" style="animation-iteration-count:6"') + pill(Math.max(12, b - 6), B + 11.4, 'box ' + d.n, '#d9480f');
            if (X.won()) s += P.ribbon(50, Y - 1, 44, r.a + (r.lay === 'side' ? ' − ' : ' + ') + r.b + ' = ' + r.ans, '#e8590c', 5.4);
            return s;
          },
          fit: function () { if (!X.started()) return; var a = !!d.lay && !X.won(); ['snip', 'dough'].forEach(function (id) { if (!d.lay && !X.won()) tools[id].show(); else tools[id].hide(); }); keys.forEach(function (q) { if (a) q.show(); else q.hide(); }); },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (!d.lay) return X.teach >= 2 ? [r.lay === 'side' ? 24 : 70, 111] : null; var k = r.ans - d.n; return k >= 10 ? [46, 112] : k > 0 ? [85, 112] : k < 0 ? [14, 112] : null; },
          miss: function () { shown = true; if (d.n > r.ans) sound('toot'); fx.shake(st, 0.7); fx.boom(st, 'smoke', Math.min(92, x0 + d.n * u), B, { n: 9 }); say2(X, d.n === r.trap ? X.G.o.why || 'That box does not fit.' : d.n > r.ans ? 'Too much box! The cat moves in.' : 'Too little box! It pops out.', 6600, function () { shown = false; }); },
          win: function () { X.memo.packed = (X.memo.packed || 0) + 1; fx.punch(st, 50, B, 1.05); fx.boom(st, 'spark', x0 + r.ans * u, B, { n: 24 }); X.sk.after(500, function () { fx.fly(st, '🍜', [40, B], [76, 38], { size: 11, ms: 700, high: 16 }); sound('toot'); }); }
        };
      }
    }
  };

  S.shell.add('noodlebar', function (spec) {
    PLACE = { bar: 1, loft: 1, street: 1 }[spec.place] ? spec.place : 'bar';
    var by = function (k) { return function (G, slip) { var v = MODES[G.r.kind][k]; return typeof v === 'function' ? v(G, slip) : v; }; };
    return K.build('noodlebar', spec, {
      picks: ['🍤', '🍥', '🥟', '🍄', '🌽', '🥚'], pickKey: 'toppings', pickLabel: 'Top your noodles with this', lines: ['Pick a topping for your bar!', 'Stretch the dough! 3 times!'], intro: 'Pick a topping. Then stretch the dough!',
      host: '🐙', hostLabel: 'Chef Octo', emoji: '🍜', done: 'The bar is full!', last: 'Last order. You can do it!', askSize: 4.2, cheerAt: [50, 30], height: 120,
      like: function (r) { return r.kind + r.lay; },
      read: function (o, name) {
        var m = MODES[o.kind], bad = function (t) { K.fail('noodlebar', name + ' ' + t); }, ok = function (v) { return typeof v === 'number' && v % 1 === 0 && v >= 2; }; if (!m) bad('needs `kind`: mat, flo or box');
        if (!ok(o.a) || !ok(o.b) || o.a === o.b || o.a + o.b > (m.max > 20 && o.lay === 'side' && Math.max(o.a, o.b) <= 100 ? 180 : m.max)) bad('needs `a` and `b`, two different whole numbers with a sum up to ' + m.max + (m.max > 20 ? ' (lay side: both up to 100, sum up to 180)' : '')); if (o.unit && !SHORT[o.unit]) bad('needs `unit`: feet, inches, yards, meters or centimeters'); if (o.lay !== 'side' && o.lay !== 'end') bad('needs `lay`: side or end'); if (o.kind === 'box' && o.b >= o.a) bad('needs `a` over `b`'); if (!o.ask) bad('needs `ask`, the story');
        var ans = o.lay === 'side' ? Math.abs(o.a - o.b) : o.a + o.b; if (o.trap !== (o.lay === 'side' ? o.a + o.b : Math.abs(o.a - o.b))) bad('needs `trap`: what the other math gives');
        return { kind: o.kind, a: o.a, b: o.b, lay: o.lay, ans: ans, trap: o.trap, who: o.who || ['🦊', '🐻'], top: o.top || '🍤', flagB: o.flagB || '', unit: o.unit || 'feet', pal: o.pal || '🐐' };
      },
      data: function () { return { lay: '', n: 0 }; }, say: by('say'), action: by('action'), how: by('how'), lesson: by('lesson'), steps: by('steps'), ask: function (G) { return G.o.ask; },
      win: function (G) { var r = G.r; return Math.max(r.a, r.b) + (r.lay === 'side' ? ' − ' : ' + ') + Math.min(r.a, r.b) + ' = ' + r.ans + '. Slurp!'; }, why: 'Look at the ends of the noodles. They do not match.',
      tell: function (G, d) { var r = G.r; return d.n === r.trap || d.n === r.ans ? null : d.lay !== r.lay ? 'Try it the other way. What does the story ask?' : d.n > r.ans ? 'Good idea! It is a bit too long.' : 'Good idea! It is a bit too short.'; },
      check: function (r, d) { return !!d.lay && d.n === r.ans; }, trap: function (r, d) { return !!d.lay && d.n === r.trap; }, ready: function (r, d) { return !!d.lay && d.n > 0; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 84, 3, true), dough = 0, h, draw, face = function (k) { return '<svg viewBox="0 0 60 26" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.oval(30, 22, 12 + k * 7, 2.4, 'rgba(40,10,10,.25)') + (k < 3 ? D.oval(30, 13, 11 + k * 7, 9 - k * 2.2, '#ffe2a6', 'stroke="#c98a3c" stroke-width=".8"') + D.oval(26 - k * 3, 10 + k * 0.6, 4 + k * 2, 1.8, '#ffffff', 'opacity=".7"') + P.face(30, 12, 1.2, ['happy', 'wow', 'wow'][k]) : '') + '</svg>'; };
        pull(X.play({ html: face(0), w: 60, h: 26, x: 50, y: 87, label: 'The dough', onTap: function (n, sp) { dough = n; sp.set({ html: face(Math.min(2, n)), w: 60, h: 26 }); fx.boom(st, 'dust', 50, 94, { n: 14 }); sound('chop'); } }));
        h = MODES[X.r.kind].scene(X); draw = h.draw; fx.weather(st, 'dust', { rate: 0.35, z: 2 });
        h.draw = function () { if (X.started()) V.set(draw()); else V.set(D.oval(50, 78, 34, 3, 'rgba(40,10,10,.2)') + chef(50, 78, 2.2, X.step() ? 'wow' : 'happy') + (X.step() ? '' : D.pic('🍜', 20, 72, 15, 'class="k-bob"') + D.pic('🥢', 82, 70, 15, 'class="k-bob"'))); h.fit(); };
        var win = h.win; h.win = function () { ['inc', 'dec', 'undo', 'ten', 'one'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); win(); if (X.index === X.total - 1) X.sk.after(700, function () { fx.finale(X, ['#ffd166', '#ff8f5a', '#8fd16a', '#ffffff']); }); };
        return h;
      }
    });
  });
})();
