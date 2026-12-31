/* Sidekick game shell: standin. No Reflection: vampires do not show up in mirrors, so Count Viktor hires Gary from accounting as his reflection.
   It sits on core.js, look.js, pieces.js. A sleek world for signed numbers. A number is a whole number or a pair [top, bottom].
     mirror: [1, 2]          the mirror stands at 0. Viktor will appear at 1/2. Slide Gary to the opposite number, just as far on the other side.
                             up: true: the mirror is a polished floor and the line stands upright. reach: 4 (the line goes from -4 to 4) or 2
                             The slip: the opposite is the fraction turned over (2 for 1/2). The shell makes it itself. Any fraction with a bottom up to 8 and the turned-over number still on the line (3/4, 5/8, -4/7): then use reach: 2.
     bed: [-3, 4]            it is nearly sunrise in a hotel of drawers. Pull out the drawer between two whole numbers, then pick the bed at -3/4.
                             across: true: the drawers lie side by side. The slip: -3/4 is between -3 and -4. So top and bottom are next to each other (3/4, 5/4, 1/2 ...). Bottom 2 to 6
   Round keys: mirror (with up, reach) or bed (with across); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), gifts (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var T = K.look('standin', { sound: 'pluck|-4', fx: 'whoosh', sleek: { bg: ['#0c2624', '#1c4a40'], acc: '#f2c14e', acc2: '#e4576b', light: false, pattern: 'diag', crew: { style: 'crop', gear: 'glasses', skin: '#e2ab82', hair: '#5a3a22', top: '#1a1420' } }, art: function (p) {
    var s = '', i, T1 = p.T, t0 = p.top, g = P.grad(['#f7d98a', '#c08a2c']); s += g.def + P.glow(50, 8, 46, '#f2c14e', 0.3); s += D.line(50, 0, 50, 7, '#c08a2c', 0.8) + D.path('M34 9q16 9 32 0', 'none', 'stroke="' + g.url + '" stroke-width="1.300"');
    for (i = 0; i < 5; i++) { var x = 34 + i * 8, y = 9 + Math.sin(i / 4 * Math.PI) * 4.4; s += D.rect(x - 0.8, y - 4, 1.6, 4, '#fff3d6', 0.4) + D.oval(x, y - 5.4, 0.8, 1.5, '#ffd76a') + P.glow(x, y - 5, 5, '#ffd76a', 0.5); }
    [6, 94].forEach(function (x2, k) { s += D.path(k ? 'M100 0h-13q2 ' + (t0 + 20) + ' -1 ' + T1 + 'h14z' : 'M0 0h13q-2 ' + (t0 + 20) + ' 1 ' + T1 + 'h-14z', '#5d1626', 'opacity=".55"'); for (i = 1; i < 3; i++) s += D.line(k ? 100 - i * 4 : i * 4, 0, k ? 100 - i * 4 : i * 4, T1, '#2a0a14', 0.6, 'opacity=".5"'); }); return s;
  } }) || {};
  var RED = '#e4576b', GOLD = '#f2c14e', WHITE = '#f4f7fb', DARK = '#14101a', r2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, near = function (a, b) { return Math.abs(a - b) < 1e-6; };

  /* ---- numbers. say(a, b): words for a sentence. draw: on the picture */
  var gcd = function (a, b) { return b ? gcd(b, a % b) : Math.abs(a); }, words = function (a, b) { return (a < 0 ? '−' : '') + (b === 1 ? Math.abs(a) : '{' + Math.abs(a) + '/' + b + '}'); };
  var low = function (n, d) { var g = gcd(n, d) || 1; return [n / g, d / g]; }, wordsOf = function (n, d) { var q = low(n, d); return words(q[0], q[1]); };
  var num = function (x, y, a, b, size, c) { if (b === 1) return K.txt(x, y + size * 0.36, (a < 0 ? '−' : '') + Math.abs(a), size, c); var m = a < 0; return (m ? D.line(x - size * 0.75, y + size * 0.1, x - size * 0.35, y + size * 0.1, c, size * 0.13) : '') + D.frac(x + (m ? size * 0.22 : 0), y, Math.abs(a), b, size * 0.74, c); };

  /* ---- the people. They stand on x, y and are about 21 tall at size 1. o: mood (ok, oh, zen), step (0 to 3: how much of the costume Gary wears), wave */
  var person = function (who, x, y, s, o) {
    o = o || {}; var skin = { viktor: '#e6e2f0', gary: '#e2ab82', nora: '#8d5a3b' }[who], cape = who !== 'nora' && (o.step == null || o.step > 0), m = o.mood || 'ok', b = '', g = P.grad(['#2a2236', '#0e0a14']);
    if (who === 'nora') b += D.path('M-3.200 -11.500q3.200 -1.600 6.400 0l2.600 11.500h-11.600z', '#2fae9a') + D.path('M-2 -11.800q2 2.400 4 0', 'none', 'stroke="#f2c14e" stroke-width=".7"') + D.circ(-3.4, -17.6, 2.6, '#2b1a14') + D.circ(3.4, -17.6, 2.6, '#2b1a14') + D.circ(0, -20, 3.2, '#2b1a14') + D.circ(-2.4, -19.4, 2.4, '#2b1a14') + D.circ(2.4, -19.4, 2.4, '#2b1a14');
    else {
      b += g.def + D.rect(-2.4, -4, 1.9, 4, '#1a1420') + D.rect(0.5, -4, 1.9, 4, '#1a1420') + D.oval(-1.7, -0.2, 1.7, 0.7, '#000000') + D.oval(1.7, -0.2, 1.7, 0.7, '#000000');
      if (cape) b += D.path('M-3 -13.200L-6.600 -1.600q6.600 2.200 13.200 0L3 -13.200z', g.url) + D.path('M-1.400 -12.600L-3 -2.600q3 1 6 0L1.400 -12.600z', '#c22f47');
      b += D.path('M-2.700 -12.600q2.700 -1.200 5.400 0l.5 8.800h-6.400z', who === 'gary' && !cape ? '#7f9bb5' : '#221a2c') + D.poly([[-1.3, -12.9], [1.3, -12.9], [0, -8.4]], '#ffffff') + D.poly([[-1.5, -12.6], [0, -11.9], [-1.5, -11.2]], who === 'gary' && !cape ? '#c98a3a' : RED) + D.poly([[1.5, -12.6], [0, -11.9], [1.5, -11.2]], who === 'gary' && !cape ? '#c98a3a' : RED);
      if (cape) b += D.path('M-3.200 -12.600l-2 -3.800 3.400 1.600zM3.200 -12.600l2 -3.800 -3.400 1.600z', '#c22f47', 'stroke="#0e0a14" stroke-width=".4"');
      if (who === 'gary') b += D.path('M-1.600 -12.200l.6 4.600M1.600 -12.200l-2.200 4.600', 'none', 'stroke="#4d9de0" stroke-width=".45"') + D.rect(-2.5, -7.8, 3.6, 2.3, '#ffffff', 0.4) + K.txt(-0.7, -6.05, 'GARY', 1.35, '#14101a');
    }
    b += D.path('M-2.900 -17.600q0 -3.200 2.900 -3.200t2.900 3.200v1.500q0 3 -2.900 3t-2.900 -3z', skin);
    if (who === 'viktor' || (who === 'gary' && (o.step == null || o.step > 1))) b += D.path('M-3.100 -16.900q-.5 -4.700 3.100 -4.700t3.100 4.700q-.5 -1.700 -1.500 -2.200 -.9 .3 -1.600 1.300 -.7 -1 -1.600 -1.300 -1 .5 -1.500 2.200z', who === 'gary' ? '#2a1c14' : '#0e0a14'); else if (who === 'gary') b += D.path('M-3 -17.200q-.4 -2.600 .8 -3.300M3 -17.200q.4 -2.600 -.8 -3.300', 'none', 'stroke="#5a3a22" stroke-width="1.100"');
    if (m === 'zen') b += D.path('M-2 -16.500q.8 .7 1.600 0M.4 -16.500q.8 .7 1.600 0', 'none', 'stroke="#14101a" stroke-width=".4"'); else b += D.oval(-1.2, -16.5, 0.42, m === 'oh' ? 0.75 : 0.55, '#14101a') + D.oval(1.2, -16.5, 0.42, m === 'oh' ? 0.75 : 0.55, '#14101a');
    if (who === 'gary') b += D.circ(-1.25, -16.5, 1.05, 'rgba(255,255,255,.2)', 'stroke="#14101a" stroke-width=".35"') + D.circ(1.25, -16.5, 1.05, 'rgba(255,255,255,.2)', 'stroke="#14101a" stroke-width=".35"') + D.path('M-1.500 -14.700q.8 -.8 1.500 0 .7 -.8 1.500 0', 'none', 'stroke="#5a3a22" stroke-width=".7"'); if (who === 'viktor') b += D.path('M-2 -17.700l1.300 .35M2 -17.700l-1.300 .35', 'none', 'stroke="#0e0a14" stroke-width=".4"');
    b += m === 'oh' ? D.oval(0, -14.1, 0.55, 0.6, '#7a2436') : D.path('M-.8 -14.200q.8 .5 1.600 0', 'none', 'stroke="#7a2436" stroke-width=".35"'); if (who === 'viktor' || (who === 'gary' && (o.step == null || o.step > 2))) b += D.poly([[-0.8, -14.1], [-0.4, -14], [-0.6, -13.3]], '#ffffff') + D.poly([[0.8, -14.1], [0.4, -14], [0.6, -13.3]], '#ffffff');
    if (who === 'nora') b += D.circ(-3, -14.8, 0.45, GOLD) + D.circ(3, -14.8, 0.45, GOLD);
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(s * (o.flipX ? -1 : 1)) + ' ' + r2(s * (o.flipY ? -1 : 1)) + ')" opacity="' + (o.see == null ? 1 : r2(o.see)) + '">' + b + '</g>';
  };
  var bubble = function (x, y, t, tail) { var w = t.length * 1.86 + 5; x = clamp(x, w / 2 + 2, 98 - w / 2); return D.rect(x - w / 2, y - 4.4, w, 8.4, '#ffffff', 3) + (tail ? D.poly([[tail[0] - 1.5, y + 3.4], [tail[0] + 1.5, y + 3.4], tail], '#ffffff') : '') + K.txt(x, y + 1.3, t, 3.7, DARK); };
  var bat = function (x, y, s, sway) { return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(sway) + ') scale(' + s + ')">' + D.path('M-1 0v1.400M1 0v1.400', 'none', 'stroke="#0a0810" stroke-width=".5"') + D.path('M0 1q-3 .6 -2.600 4.400 1 2.600 2.600 3 1.600 -.4 2.600 -3 .4 -3.800 -2.600 -4.400z', '#57497a') + D.oval(0, 8, 1.7, 1.6, '#57497a') + D.path('M-1.300 9l-.5 1.700 1.300 -.7zM1.300 9l.5 1.700 -1.300 -.7z', '#57497a') + D.path('M-1 7.900q.5 -.4 .9 0M.1 7.900q.5 -.4 .9 0', 'none', 'stroke="#f4f7fb" stroke-width=".3"') + '</g>'; };
  var bats = function (n, t, x, y, gap) { var s = '', i; for (i = 0; i < Math.min(5, n); i++) s += bat(x + i * gap, y, 0.72, Math.sin(t * 1.4 + i) * 4); return s; };

  S.shell.add('standin', function (spec) {
    return K.build('standin', spec, {
      picks: ['🌹', '🍫', '🧀', '🎁', '🍅', '🎻'], pickKey: 'gifts', pickLabel: 'Bring this to the date', lines: ['Pick a gift for the date.', 'Dress Gary up. Tap 3 times.'], intro: 'Pick a gift for the date. Then dress Gary up.', host: '🦇', hostLabel: 'Gary from accounting', emoji: '🦇', done: 'Gary gets a raise.', last: 'Last night of the week. On your own now.', askSize: 4.2, cheerAt: [50, 40], height: 117,
      like: function (r) { return r.job; },
      read: function (o, name) {
        var no = function (t) { fail('standin', name + ' ' + t); }, v, a, b, r; v = o.mirror == null ? o.bed : o.mirror; if (v == null) no('needs `mirror` or `bed`'); a = Array.isArray(v) ? v[0] : v; b = Array.isArray(v) ? v[1] : 1; if (a % 1 || b % 1 || b < 1 || b > 8 || !a || gcd(a, b) !== 1) no('needs a whole number or [top, bottom] in simplest form, and not 0');
        if (o.mirror != null) { r = { job: 'mirror', a: a, b: b, up: !!o.up, reach: o.reach || 4 }; if (r.reach !== 4 && r.reach !== 2) no('`reach` is 4 or 2'); if (Math.abs(a) === 1 && b === 1) no('needs a number that is not 1 or -1'); r.g = Math.abs(a) * b / gcd(a, b); if (r.g > (r.reach === 4 ? 4 : 6)) { if (r.reach !== 2) no('needs `reach`: 2 for parts this small'); r.g = b; r.about = true; } /* the line shows its own parts, and the turned-over number is at the nearest mark */ r.at = a * r.g / b; r.ans = -r.at; r.slip = (a < 0 ? -1 : 1) * Math.round(b * r.g / Math.abs(a)); if (Math.abs(r.slip) === Math.abs(r.at)) no('needs a number whose turned-over number is somewhere else'); if (Math.abs(r.at) > r.reach * r.g || Math.abs(r.slip) > r.reach * r.g) no('goes off the line'); return r; }
        r = { job: 'bed', a: a, b: b, across: !!o.across }; if (Math.abs(Math.abs(a) - b) !== 1 || b < 2 || b > 6) no('needs `bed`: [top, bottom] with numbers next to each other, bottom 2 to 6'); var hi = Math.max(Math.abs(a), b); r.lo = a < 0 ? -Math.max(5, hi) : Math.max(5, hi) - 7; r.unit = Math.floor(a / b); r.k = a - r.unit * b; r.wrongUnit = a < 0 ? -hi : hi - 1; if (hi > 6 || r.wrongUnit === r.unit) no('has no room for the slip'); return r;
      },
      data: function (G) { return G.r.job === 'mirror' ? { n: 0 } : { u: -1, k: 0 }; },
      say: function (G) { return G.r.job === 'mirror' ? 'Slide Gary to where a reflection would stand.' : 'Pull out a drawer. Then pick his bed.'; },
      ask: function (G) { var r = G.r, w = words(r.a, r.b); return r.job === 'mirror' ? (r.up ? 'Viktor will hover at ' : 'Viktor will appear at ') + w + '. Put Gary at the opposite.' : 'Sunrise soon! Viktor sleeps at ' + w + '. Find his bed.'; },
      action: function (G) { return G.r.job === 'mirror' ? 'Open the restaurant' : 'Good night'; },
      win: function (G) { var r = G.r, w = words(r.a, r.b); return r.job === 'mirror' ? 'The opposite of ' + w + ' is ' + words(-r.a, r.b) + ': just as far from 0, other side.' : w + ' lies between ' + words(r.unit, 1) + ' and ' + words(r.unit + 1, 1) + '. Sleep tight.'; },
      why: function (G) { var r = G.r, w = words(r.a, r.b), z = words(Math.abs(r.a), r.b), ext = Math.abs(r.a) - r.b; return r.job === 'mirror' ? 'That is ' + (r.about ? 'about ' : '') + words(r.b, Math.abs(r.a)) + ', the number turned over. The opposite keeps the number and changes the side.' : 'Top and bottom are not two places. ' + (ext < 0 ? z + ' is less than one whole away from 0.' : z + ' is one whole and {' + ext + '/' + r.b + '} more, away from 0.'); },
      tell: function (G, d) {
        var r = G.r; if (trap(r, d)) return null; if (r.job === 'mirror') return d.n === 0 ? 'Gary is standing in the mirror. Move him to the other side of it.' : d.n === r.at ? 'That is where Viktor himself will be. A reflection is on the other side.' : d.n * r.at > 0 ? 'That is Viktor’s own side. A reflection is on the other side.' : 'Right side, but not as far from the mirror as Viktor.';
        if (d.u + r.lo !== r.unit) return r.a < 0 && d.u + r.lo >= 0 ? 'That is on the plus side of 0. Look at the minus.' : 'Not his drawer. How many whole steps from 0 is it?'; return 'Right drawer. Count the parts from 0, not from the other end.';
      },
      how: function (G) { return G.r.job === 'mirror' ? ['The mirror stands at 0. Viktor is still mist.', 'Slide Gary along the line, or use the keys.'] : ['Every drawer goes from one whole number to the next.', { at: 1, say: 'Pick a bed. The marks cut the whole into equal parts.' }]; },
      lesson: function (G) {
        var r = G.r, w = words(r.a, r.b), z = words(Math.abs(r.a), r.b); if (r.job === 'mirror') return [w + ' is ' + z + ' away from the mirror.', 'Its opposite is just as far away, on the other side.', { at: 1, say: 'So the number stays ' + z + '. Only the sign changes.' }];
        return ['The ' + r.b + ' says: every whole has ' + r.b + ' equal parts.', (Math.abs(r.a) < r.b ? Math.abs(r.a) + ' parts are less than a whole. Stay next to 0.' : r.b + ' parts are one whole. One part more, so take the next drawer.'), { at: 1, say: 'Now count from 0: ' + Math.abs(r.a) + (Math.abs(r.a) === 1 ? ' part' : ' parts') + (r.a < 0 ? ', on the minus side.' : '.') }];
      },
      steps: function (G, slip) {
        var r = G.r; if (r.job === 'bed') return slip ? [{ tap: 'd' + (r.wrongUnit - r.lo) }, { tap: 'b1' }] : [{ tap: 'd' + (r.unit - r.lo) }, { tap: 'b' + r.k }];
        var v = slip ? r.slip : r.ans, big = Math.floor(Math.abs(v) / r.g), small = Math.abs(v) % r.g, o = [], s = v < 0 ? 'minus' : 'plus'; if (big) o.push({ tap: s + 'One', times: big }); if (small) o.push({ tap: s + 'Part', times: small }); return o;
      },
      check: function (r, d) { return r.job === 'mirror' ? d.n === r.ans : d.u + r.lo === r.unit && d.k === r.k; }, trap: trap, ready: function (r, d) { return r.job === 'mirror' ? d.moved : d.u >= 0 && d.k > 0; },
      scene: function (X) { return X.r.job === 'mirror' ? mirror(X) : beds(X); }
    });
  });
  function trap(r, d) { return r.job === 'mirror' ? d.n === r.slip || d.n === -r.slip || !!r.about && Math.abs(d.n) !== Math.abs(r.at) && Math.abs(Math.abs(d.n) - r.b * r.g / Math.abs(r.a)) < 1 : d.u + r.lo === r.wrongUnit && d.k > 0; }

  function base(X) {
    var st = X.stage, B = { go: null, clock: 0, keys: [] }; B.loop = function (fn) { var last = 0, go = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; B.clock += dt; fn(dt); requestAnimationFrame(go); }; if (!fx.calm) requestAnimationFrame(go); };
    B.V = K.view(X, 0, 26, 100, 90, 3); B.add = function (k, when) { k.when = when; B.keys.push(k); return k; }; B.show = function (on) { B.keys.forEach(function (k) { if (on && X.started() && (!k.when || k.when())) k.show(); else k.hide(); }); };
    B.more = function () { if (!X.demo) X.memo.bats = (X.memo.bats || 0) + 1; }; B.home = function () { if (!B.go) return; B.go = null; B.show(true); };
    var toy = function (n) { return '<svg viewBox="-22 -24 44 26" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 0.2, 12, 1.3, 'rgba(0,0,0,.35)') + person('gary', 0, 0, 1, { step: n, mood: n === 3 ? 'oh' : 'ok' }) + D.pic(X.pick(), 7.6, -5, 6) + (n < 1 ? '' : bubble(-11, -22, ['', 'A cape?', 'Hair gel?', 'Fangs?!'][n], [-3, -15])) + '</svg>'; };
    X.play({ html: toy(0), w: 88, h: 52, x: 50, y: 68, label: 'Gary', hand: [57, 72], onTap: function (n, sp) { sp.set({ html: toy(n), w: 88, h: 52 }); sound(n === 3 ? 'ding' : 'pop'); fx.boom(st, n === 3 ? 'star' : 'dust', 50, 62, { n: 16 }); } });
    return B;
  }

  /* ---- mirror: the line, the mirror at 0, and Gary */
  function mirror(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), up = r.up, live = function () { return X.started() && !X.won(); }, U = (up ? 29 : 42.4) / r.reach, FY = 88, MY = 62, LX = 30, off = 0, S1 = up ? 0.62 : 0.98, pos = function (n) { var v = n / r.g * U; return up ? MY - v : 50 + v; };
    var put = function (n) { B.home(); n = clamp(n, -r.reach * r.g, r.reach * r.g); if (n === d.n) { sound('no'); return; } d.n = n; d.moved = true; sound('tick'); };
    var face = function (sign, part) { return '<svg viewBox="0 0 20 12" style="width:16cqw;display:block">' + (up ? D.arrow(4.6, sign > 0 ? 9.6 : 2.4, 4.6, sign > 0 ? 2.4 : 9.6, GOLD, 1.3) : D.arrow(sign > 0 ? 1.4 : 7.8, 6, sign > 0 ? 7.8 : 1.4, 6, GOLD, 1.3)) + (part ? D.frac(14, 5.6, 1, r.g, 5.2, WHITE) : K.txt(14, 8.8, '1', 8, WHITE)) + '</svg>'; }, wd = function (sign) { return up ? (sign > 0 ? 'up' : 'down') : sign > 0 ? 'right' : 'left'; };
    (up ? [['minusOne', -1, 0], ['minusPart', -1, 1], ['plusPart', 1, 1], ['plusOne', 1, 0]] : [['minusOne', -1, 0], ['minusPart', -1, 1], ['plusPart', 1, 1], ['plusOne', 1, 0]]).forEach(function (q, i) { if (q[2] && r.g === 1) return; B.add(X.key(q[0], face(q[1], q[2]), 14 + i * 24, 22, false, 'Move ' + (q[2] ? 'one part' : '1') + ' ' + wd(q[1]), function () { put(d.n + q[1] * (q[2] ? 1 : r.g)); }, 5, 108, 13)); });
    var nearest = function (x, y) { return clamp(Math.round((up ? MY - y : x - 50) / U * r.g), -r.reach * r.g, r.reach * r.g); };
    K.touch(st, up ? { x: 14, y: 28, w: 40, h: 70, z: 11, on: function () { return live() && !B.go; }, relative: true, start: start, value: val, want: want, set: set } : { x: 2, y: 62, w: 96, h: 39, z: 11, on: function () { return live() && !B.go; }, relative: true, start: start, value: val, want: want, set: set });
    function start(p) { var a = pos(d.n), g2 = up ? a - p[1] : a - p[0]; off = Math.abs(g2) < 9 ? g2 : 0; if (!off) set(nearest(p[0], p[1])); } function val() { return d.n; } function want(x, y) { return up ? nearest(x, y + off) : nearest(x + off, y); } function set(v) { if (v === d.n) return; d.n = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); }
    var room = function () {
      var s = '', i, g = P.grad(['#6b3a2a', '#8e5236']), m = P.grad(['#28505a', '#3a7078']), gm = P.grad(['#f9e2a0', '#c08a2c', '#f2c14e'], 'flat'); s += g.def + m.def + gm.def;
      if (!up) {
        s += D.rect(50, 27, 47, 61, g.url) + D.rect(3, 27, 47, 61, m.url); [[1, '#c98a5a', 0.35], [-1, '#9fd0d6', 0.25]].forEach(function (q) { var k = q[0], X0 = function (v) { return 50 + k * v; }, rc = function (v, y, w, h, c, rr, more) { return D.rect(k > 0 ? X0(v) : X0(v + w), y, w, h, c, rr, more); }; for (i = 0; i < 4; i++) s += rc(4 + i * 11, 66, 8, 18, 'none', 0.8, 'stroke="' + q[1] + '" stroke-width=".5" opacity="' + q[2] + '"'); s += rc(6, 34, 9, 12, '#14101a', 0.6, 'stroke="#f2c14e" stroke-width=".9" opacity="' + (k > 0 ? 1 : 0.55) + '"') + D.oval(X0(10.5), 39, 2, 2.5, '#d8c9b0', 'opacity="' + (k > 0 ? 1 : 0.55) + '"') + D.path('M' + X0(7.5) + ' 45.600q' + 3 * k + ' -4 ' + 6 * k + ' 0z', '#e4576b', 'opacity="' + (k > 0 ? 1 : 0.5) + '"'); });
        s += D.rect(3, 88, 94, 3, '#3a2018') + D.rect(3, 88, 94, 0.7, '#c08a2c');
        // Nora waits upstairs
        s += D.rect(73, 55.6, 24, 1.8, '#c08a2c', 0.4) + D.rect(73, 57.4, 24, 6, '#4a261a') + [75, 79, 83, 87, 91, 95].map(function (x) { return D.line(x, 57.4, x, 63.4, '#c08a2c', 0.4); }).join('') + D.oval(80.5, 49.6, 5, 1.1, '#fff3e0') + D.line(80.5, 50, 80.5, 55.6, '#c08a2c', 0.8) + D.pic(X.pick(), 80.5, 46.8, 5);
        s += D.rect(48.6, 40, 2.8, 48, gm.url, 0.8) + D.rect(49.6, 42, 0.8, 44, '#eafcff') + D.path('M47.400 40q2.600 -5 5.200 0z', gm.url);
      } else {
        s += D.rect(20, 27, 77, 35, g.url) + D.rect(20, 62, 77, 36, m.url); s += D.rect(62, 32, 12, 15, '#14101a', 0.6, 'stroke="#f2c14e" stroke-width=".9"') + D.oval(68, 38, 2.4, 3, '#d8c9b0') + D.path('M64 46.400q4 -5 8 0z', '#e4576b') + D.rect(62, 77, 12, 15, '#14101a', 0.6, 'stroke="#f2c14e" stroke-width=".9" opacity=".45"') + D.oval(68, 86, 2.4, 3, '#d8c9b0', 'opacity=".45"');
        s += D.rect(20, 61, 77, 2, gm.url) + D.rect(20, 61.6, 77, 0.8, '#eafcff') + D.oval(82, 53.4, 5, 1.1, '#fff3e0') + D.line(82, 54, 82, 61, '#c08a2c', 0.8) + D.pic(X.pick(), 82, 50.6, 5);
      }
      return s;
    };
    var line = function () {
      var s = '', i, big, p; if (up) s += D.rect(3, 27, 17, 71, '#0c2624') + D.line(17, 30, 17, 95, WHITE, 0.6); else s += D.rect(3, 91, 94, 10, '#0c2624') + D.line(5, 92.4, 95, 92.4, WHITE, 0.6);
      for (i = -r.reach * r.g; i <= r.reach * r.g; i++) { big = i % r.g === 0; p = pos(i); s += up ? D.line(17 - (big ? 2.2 : 1), p, 17 + (big ? 2.2 : 1), p, big ? WHITE : '#a9c4bd', big ? 0.7 : 0.4) : D.line(p, 92.4 - (big ? 1.6 : 0.8), p, 92.4 + (big ? 1.8 : 1), big ? WHITE : '#a9c4bd', big ? 0.7 : 0.4); if (big) s += up ? K.txt(10, p + 1.6, (i < 0 ? '−' : '') + Math.abs(i / r.g), 4.6, i ? WHITE : GOLD) : K.txt(p, 99, (i < 0 ? '−' : '') + Math.abs(i / r.g), 4.6, i ? WHITE : GOLD); } return s;
    };
    var bar = function (n, c, k, side) { var p = 50 + (pos(n) - 50) * k, q = MY + (pos(n) - MY) * k; return up ? D.line(24 + side, MY, 24 + side, q, c, 1.6) : D.line(50, 65 + side, p, 65 + side, c, 1.6); };
    var paint = function () {
      var go = B.go, t = go ? go.t : 0, s = room(), g = pos(d.n), v = pos(r.at), k = go ? clamp((t - 0.5) / 0.7, 0, 1) : X.help ? 0.45 : 0, same = d.n === r.at, slip = go && !go.ok && d.n * r.at > 0, y, mood = !go || t < 1.4 ? 'ok' : go.ok ? 'ok' : 'oh'; var shown = go || X.help;
      if (shown) s += up ? person('viktor', LX + 14, v, S1, { see: k, mood: go && t > 1.4 && !go.ok ? 'oh' : 'ok' }) : person('viktor', v, FY, S1, { see: k, flipX: r.at > 0, mood: go && t > 1.4 && !go.ok ? 'oh' : 'ok' }); if (go && k < 1 && k > 0) for (var i = 0; i < 5; i++) s += D.circ((up ? LX + 14 : v) + Math.cos(i * 1.3 + t * 3) * 6 * (1 - k), (up ? v : FY) - 9 + Math.sin(i * 1.7 + t * 3) * 7, 3 * (1 - k) + 0.5, '#dfe7ee', 'opacity="' + r2(0.6 * (1 - k)) + '"');
      var hop = go ? 0 : Math.abs(Math.sin(B.clock * 2)) * 0.3; s += up ? person('gary', LX + 14, g + (d.n < 0 ? hop : -hop), S1, { flipY: d.n < 0, mood: mood }) : person('gary', g, FY - hop, S1, { flipX: d.n > 0, mood: mood, see: d.n < 0 ? 0.92 : 1 });
      s += up ? person('nora', 91, 61, 0.92, { mood: go && t > 1.4 && !go.ok ? 'oh' : 'ok' }) : person('nora', 91, 55.8, 0.92, { mood: go && t > 1.4 && !go.ok ? 'oh' : 'ok' }); s += line();
      if (go && t > 1.2 || (X.help && !go && !X.won())) { var z = go ? ease((t - 1.2) / 0.6) : 1; s += bar(r.at, RED, z, 0); if (go) s += bar(d.n, GOLD, z, go.ok || d.n * r.at < 0 ? 0 : 2.4); }
      if (!go && !X.won()) s += up ? D.circ(17, g, 2, GOLD, 'stroke="#ffffff" stroke-width=".7"') : D.circ(g, 92.4, 2, GOLD, 'stroke="#ffffff" stroke-width=".7"');
      if (go && t > 1.5) { var say = go.ok ? 'You look well tonight.' : slip && !same ? 'Why are there two of you?' : same ? 'Two heads, one cape?' : d.n === 0 ? 'Who is in the mirror?' : 'Your reflection is not listening.'; s += up ? bubble(76, 33, say, [88, 41]) : bubble(80, 30.6, say, [89, 36]); }
      B.V.set(s + bats(X.memo.bats || 0, B.clock, up ? 25 : 7, 27, up ? 4 : 5.4));
    };
    B.loop(function (dt) { if (!X.started()) return; var go = B.go; if (go) { go.t += dt; if (!go.hit && go.t > 1.5) { go.hit = true; if (go.ok) { sound('yes'); fx.boom(st, 'star', up ? 44 : 50, 56, { n: 26 }); if (X.solo && !X.demo) fx.finale(X, ['#f2c14e', '#e4576b', '#ffffff']); } else { sound('no'); fx.shake(st, 0.6); } } if (!go.ok && go.t > 5) { B.home(); X.draw(); return; } } paint(); });
    var run = function (ok) { B.go = { t: 0, ok: ok }; B.show(false); sound('toot'); X.draw(); if (fx.calm) { B.go.t = 3; paint(); if (!ok) B.home(); } };
    return {
      draw: function () { if (!X.started()) return; B.show(!B.go && !X.won()); paint(); },
      point: function () { if (B.go) return null; if (X.help) { var e = r.ans - d.n; if (!e) return null; var bigger = Math.abs(e) >= r.g; return [18 + (e < 0 ? (bigger ? 0 : 1) : bigger ? 3 : 2) * 24, 114]; } return X.teach >= 2 && !d.moved ? (up ? [LX + 18, MY + 6] : [54, 90]) : null; },
      miss: function () { run(false); }, win: function () { B.more(); run(true); }, begin: function () { X.draw(); }
    };
  }

  /* ---- beds: a hotel of drawers from whole number to whole number */
  function beds(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), live = function () { return X.started() && !X.won(); }, H = 9.5, W = 13.1, Y0 = 30.5, slide = 0, i0, upr = !r.across;
    var cell = function (i) { return upr ? [27, Y0 + (6 - i) * H + H / 2] : [4.2 + (i + 0.5) * W, 41]; }, BOX = upr ? [50, 36, 31, 60] : [13, 64, 62, 32], mark = function (k) { return upr ? BOX[1] + BOX[3] * (1 - k / r.b) : BOX[0] + BOX[2] * k / r.b; };
    var open = function (i) { B.home(); if (d.u === i) { sound('no'); return; } d.u = i; d.k = 0; d.moved = true; slide = fx.calm ? 1 : 0.01; sound('chop'); }, pick = function (k) { B.home(); if (d.u < 0) return; d.k = k; d.moved = true; sound('pop'); };
    for (i0 = 0; i0 < 7; i0++) (function (i) { var c = cell(i); B.add(K.hot(X, 'd' + i, c[0], c[1], upr ? 30 : W, upr ? H : 17, 'The drawer from ' + (i + r.lo) + ' to ' + (i + r.lo + 1), function () { open(i); })); })(i0);
    for (i0 = 1; i0 < r.b; i0++) (function (k) { var p = mark(k); B.add(K.hot(X, 'b' + k, upr ? BOX[0] + 17 : p, upr ? p : BOX[1] + 16, upr ? 27 : Math.min(15, BOX[2] / r.b), upr ? Math.min(14, BOX[3] / r.b) : 28, 'Bed ' + k + ' in the drawer', function () { pick(k); }), function () { return d.u >= 0; }); })(i0);
    // a hand may also pull: down or sideways on the hotel opens the drawer under the finger
    var from = null, grabbed = function (x, y) { var i = upr ? 6 - Math.floor((y - Y0) / H) : Math.floor((x - 4.2) / W); return i >= 0 && i < 7 ? 'd' + i : null; };
    var opt = { x: upr ? 3 : 2, y: upr ? Y0 : 31, w: upr ? 41 : 96, h: upr ? H * 7 : 20, z: 11, on: function () { return live() && !B.go; }, start: function (p) { from = grabbed(p[0], p[1]); opt.left = opt.right = opt.up = opt.down = from; }, tap: function () { return from; } }; K.touch(st, opt);
    var hotel = function () {
      var s = '', i, wood = P.grad(['#7a4630', '#5a301f']), sky = B.go ? clamp(B.go.t / 1.6, 0, 1) : 0, zero = -r.lo; s += wood.def;
      if (upr) { var gy = Y0 + (7 - zero) * H; s += D.rect(3, 27, 94, gy - 27, P.mix('#1b2c5a', '#ffb06b', sky)) + D.rect(3, gy, 94, 99 - gy, '#3b2a20') + D.rect(3, gy, 94, 1, '#7cb860') + P.sun(90, 40 - sky * 7 + (1 - sky) * 6, 0.1 + sky * 4); for (i = 0; i < 12; i++) s += D.circ(6 + (i * 37) % 90, gy + 5 + (i * 23) % Math.max(4, 92 - gy), 0.7, '#6b4d3a'); }
      else s += D.rect(3, 27, 94, 32, P.mix('#1b2c5a', '#ffb06b', sky)) + D.rect(3, 59, 94, 40, '#3b2a20') + P.sun(90, 38 - sky * 6 + (1 - sky) * 4, 0.1 + sky * 3.4);
      s += upr ? D.rect(11.4, Y0 - 1, 31.2, H * 7 + 2, '#2e1810', 1.4) : D.rect(3.4, 31.6, W * 7 + 1.6, 18.8, '#2e1810', 1.4);
      for (i = 0; i < 7; i++) { var c = cell(i), on = d.u === i, w = upr ? 29 : W - 0.9, h = upr ? H - 0.9 : 17, dx = on && upr ? slide * 3 : 0, dy = on && !upr ? slide * 3 : 0; s += D.rect(c[0] - w / 2 + dx, c[1] - h / 2 + dy, w, h, on ? GOLD : wood.url, 0.9, 'stroke="' + (on ? '#ffffff' : '#a9683f') + '" stroke-width=".6"') + (upr ? D.rect(c[0] - 4 + dx, c[1] - 1, 8, 2, '#d9b36c', 1) : D.rect(c[0] - 3 + dx, c[1] - 1 + dy, 6, 2, '#d9b36c', 1)); }
      for (i = 0; i <= 7; i++) { var v = i + r.lo, y = Y0 + (7 - i) * H, x = 4.2 + i * W, col = v ? WHITE : GOLD; s += upr ? D.line(9.6, y, 12, y, col, 0.6) + K.txt(6.6, y + 1.5, (v < 0 ? '−' : '') + Math.abs(v), 4.4, col) : D.line(x, 50.4, x, 52.4, col, 0.6) + K.txt(clamp(x, 5, 95), 57, (v < 0 ? '−' : '') + Math.abs(v), 4.6, col); }
      return s;
    };
    var bunk = function (k, who, t) {   // a bed at mark k. who: '' (blanket up), 'viktor', 'guest'
      var p = mark(k), sz = upr ? Math.min(12, BOX[3] / r.b * 0.8) : Math.min(13, BOX[2] / r.b * 0.82), g = P.grad(['#c8455a', '#8f2438']), s = '', on = d.k === k; if (upr) {
        var x = BOX[0] + 4, w = 25; s += g.def + D.rect(x, p - sz / 2, w, sz, '#f3e6d0', 1.6, 'stroke="' + (on ? GOLD : '#a9683f') + '" stroke-width="' + (on ? 1.3 : 0.5) + '"') + D.rect(x + 1, p - sz / 2 + 1.2, 6.4, sz - 2.4, '#ffffff', 1.4) + (who ? head(who, x + 5, p, sz / 12, t) : '') + D.rect(x + (who ? 8.6 : 1.6), p - sz / 2 + 0.7, w - (who ? 9.4 : 2.4), sz - 1.4, g.url, 1.2);
      } else { var y = BOX[1] + 4, h = 24; s += g.def + D.rect(p - sz / 2, y, sz, h, '#f3e6d0', 1.6, 'stroke="' + (on ? GOLD : '#a9683f') + '" stroke-width="' + (on ? 1.3 : 0.5) + '"') + D.rect(p - sz / 2 + 1, y + 1, sz - 2, 6.4, '#ffffff', 1.4) + (who ? head(who, p, y + 5, sz / 13, t) : '') + D.rect(p - sz / 2 + 0.7, y + (who ? 8.6 : 1.6), sz - 1.4, h - (who ? 9.4 : 2.4), g.url, 1.2); }
      return s;
    };
    var head = function (who, x, y, s, t) { var v = who === 'viktor'; return P.at(x, y, Math.max(0.75, s), (v ? '' : [-3, 0, 3].map(function (q) { return D.rect(q - 1.2, -5.2 + Math.abs(q) * 0.3, 2.4, 1.8, '#ff9fc0', 0.8, 'stroke="#b8336f" stroke-width=".3"'); }).join('')) + D.oval(0, 0, 3.6, 3.7, v ? '#e6e2f0' : '#b9d2a8') + (v ? D.path('M-3.600 -.8q0 -3.700 3.600 -3.700t3.600 3.700q-1 -1.700 -3.600 -.7 -2.600 -1 -3.600 .7z', '#0e0a14') + D.rect(-3.8, -1, 7.6, 2.1, '#2b3f8f', 1) : D.circ(-1.4, -0.4, 1, '#ffffff') + D.circ(1.4, -0.4, 1, '#ffffff') + D.circ(-1.4, -0.4, 0.5, DARK) + D.circ(1.4, -0.4, 0.5, DARK) + D.path('M-2.400 -2l1.600 .7M2.400 -2l-1.600 .7', 'none', 'stroke="#14101a" stroke-width=".5"')) + (v ? D.path('M-.8 2q.8 .6 1.600 0', 'none', 'stroke="#7a2436" stroke-width=".4"') : D.path('M-1.200 2.300q1.200 -1 2.400 0', 'none', 'stroke="#7a2436" stroke-width=".5"'))); };
    var tray = function () {
      if (d.u < 0) return upr ? K.txt(66, 70, '?', 15, 'rgba(255,255,255,.4)') : K.txt(44, 85, '?', 15, 'rgba(255,255,255,.4)'); var s = '', k, lo = d.u + r.lo, z = ease(slide), b = BOX, c = cell(d.u), go = B.go, res = go && go.t > 1.1;
      s += upr ? D.poly([[42, c[1] - H / 2 + 0.5], [b[0], b[1]], [b[0], b[1] + b[3]], [42, c[1] + H / 2 - 0.5]], GOLD, 'opacity=".22"') : D.poly([[c[0] - W / 2 + 0.5, 50], [c[0] + W / 2 - 0.5, 50], [b[0] + b[2], b[1]], [b[0], b[1]]], GOLD, 'opacity=".22"'); s += D.rect(b[0] - 1.4, b[1] - 1.4, b[2] + 2.8, b[3] + 2.8, '#2e1810', 1.6) + D.rect(b[0], b[1], b[2], b[3], '#c98f5c', 0.8);
      for (k = 0; k <= r.b; k++) { var p = mark(k), e = k === 0 || k === r.b; s += upr ? D.line(b[0] - 1.4, p, b[0] + (e ? 31 : 4), p, e ? WHITE : '#fff3d6', e ? 1 : 0.7) : D.line(p, b[1] + (e ? 0 : 28), p, b[1] + b[3] + 1.4, e ? WHITE : '#fff3d6', e ? 1 : 0.7); } [[0, lo], [r.b, lo + 1]].forEach(function (q) { var p = mark(q[0]), t = (q[1] < 0 ? '−' : '') + Math.abs(q[1]), col = q[1] ? WHITE : GOLD; s += upr ? D.circ(b[0] + b[2] + 3.2, p, 3.7, '#0c2624', 'stroke="' + col + '" stroke-width=".6"') + K.txt(b[0] + b[2] + 3.2, p + 1.6, t, 4.4, col) : D.circ(p, b[1] + b[3] + 0.5, 3.9, '#0c2624', 'stroke="' + col + '" stroke-width=".6"') + K.txt(p, b[1] + b[3] + 2.1, t, 4.6, col); });
      for (k = 1; k < r.b; k++) s += bunk(k, res && k === d.k ? go.ok ? 'viktor' : 'guest' : X.won() && k === d.k ? 'viktor' : '', 0);
      return '<g transform="translate(' + r2(upr ? (1 - z) * -14 : 0) + ' ' + r2(upr ? 0 : (1 - z) * -12) + ')" opacity="' + r2(0.2 + 0.8 * z) + '">' + s + '</g>';
    };
    var paint = function () {
      var go = B.go, t = go ? go.t : 0, s = hotel() + bats(X.memo.bats || 0, B.clock, upr ? 48 : 78, upr ? 27 : 59, upr ? 6 : 4.4) + tray(), hx = 93, hy = 98, k, tx, ty; if (d.k) { tx = upr ? BOX[0] + 9 : mark(d.k); ty = upr ? mark(d.k) + 5 : BOX[1] + 22; }
      if (!go && !X.won()) s += person('viktor', hx, hy - Math.abs(Math.sin(B.clock * 3)) * 0.8, 0.82, { mood: 'ok' }); else if (go && t < 1.1) { k = ease(t / 1); s += person('viktor', hx + (tx - hx) * k, hy + (ty - hy) * k - Math.sin(Math.PI * k) * 12, 1 - 0.3 * k, { mood: 'ok' }); }
      else if (go && go.ok) { var q = (t * 0.5) % 1, zx = upr ? BOX[0] + 9 : mark(d.k), zy = upr ? mark(d.k) : BOX[1] + 6; s += K.txt(zx + 5 + q * 5, zy - 3 - q * 8, 'z', 4 + q * 3, WHITE, 'middle', ' opacity="' + r2(1 - q) + '"'); }
      else if (go) { k = ease((t - 1.5) / 0.6); if (t > 1.5) { var x = tx + (hx - tx) * k, y = ty + (hy - ty) * k - Math.sin(Math.PI * k) * 14; s += person('viktor', x, y, 0.82, { mood: 'oh' }); if (k >= 1) s += D.line(hx + 3.4, hy, hx + 2.6, hy - 22, '#e9d8bf', 0.8) + D.path('M' + (hx - 9.6) + ' ' + (hy - 18.4) + 'q9 -13 17 -2 -4 -1 -5.500 1 -2.700 -2 -5.500 0 -3.500 -1 -6 1z', RED) + D.oval(hx, hy - 12.3, 0.6, 0.45, '#ff7a59'); } if (t > 1.2) s += bubble(upr ? 66 : clamp(mark(d.k), 24, 60), upr ? 31 : 60, d.u + r.lo === r.unit ? 'Not your pillow, Viktor.' : 'Brenda, 412. Light sleeper.', null); }
      if (X.won() && t > 1.1) { s += bubble(upr ? 64 : 44, upr ? 30.6 : 58.6, 'Not today, sun.', null); }
      B.V.set(s);
    };
    B.loop(function (dt) { if (!X.started()) return; if (slide && slide < 1) slide = Math.min(1, slide + dt * 3.4); var go = B.go; if (go) { go.t += dt; if (!go.hit && go.t > 1.2) { go.hit = true; if (go.ok) { sound('yes'); fx.boom(st, 'star', upr ? 62 : mark(d.k), upr ? mark(d.k) : 74, { n: 24 }); if (X.solo && !X.demo) fx.finale(X, ['#f2c14e', '#e4576b', '#ffffff']); } else { sound('no'); fx.shake(st, 0.7); } } if (!go.ok && go.t > 5) { B.home(); X.draw(); return; } } paint(); });
    var run = function (ok) { B.go = { t: 0, ok: ok }; B.show(false); sound('toot'); X.draw(); if (fx.calm) { B.go.t = 2.4; paint(); if (!ok) B.home(); } };
    return {
      draw: function () { if (!X.started()) return; if (d.u >= 0 && !slide) slide = 1; B.show(!B.go && !X.won()); paint(); },
      point: function () { if (B.go) return null; var c; if (X.help) { if (d.u + r.lo !== r.unit) { c = cell(r.unit - r.lo); return [c[0] + 4, c[1] + 6]; } if (d.k !== r.k) return upr ? [BOX[0] + 21, mark(r.k) + 6] : [mark(r.k) + 4, BOX[1] + 24]; return null; } return null; },
      miss: function () { run(false); }, win: function () { B.more(); run(true); }, begin: function () { X.draw(); }
    };
  }
})();
