/* Sidekick game shell: anteateropen. Anteater Open, the great tongue contest. It sits on core.js, look.js, pieces.js.
   A tongue unrolls exactly as long as its number says. Until the big Slurp everybody keeps it rolled up and shows only the number.
   Six kinds of matches, each with its own job for the hands:
     pull: 8, rivals: [3], trap: 2                pull your tongue out, one eighth at a time, until it goes ONE part further than 3/8.      ans 4
     pull: 8, rivals: [5], under: true, trap: 6   the same, but one part LESS than Grandma, so that she wins.                               ans 4
     pull: 6, rivals: [2, 4], trap: 1             two rivals: go one part further than BOTH of them.                                        ans 5
     cut: 2, rivals: [6], trap: 8                 your tongue always has 2 parts. Stretch them fatter or thinner until you beat 2/6.        ans 4, 3 or 2
     ruler: [[2, 3], [3, 4]]                      slide the ruler to more or fewer marks until it reads both tongues, then give the medal.  trap: "Can't tell"
     stripes: [[2, 6], [4, 10]]                   tap a tongue to split its stripes until both have the same number of them, then the medal. trap: "Can't tell"
     podium: ['3/8', '5/8', '2/8']                tongues stay rolled up: hang gold, silver and bronze by the numbers. Same bottoms, same tops, or decimals.  trap: made by itself (the order turned round)
     hide: '0.4', ants: ['0.3', '0.45', '0.5']    open an umbrella for every ant the 0.4 tongue will reach.                                  trap: made by itself (shorter looks bigger)
     shower: ['0.3', '0.45'], dry: ['0.5']        pull the tongue out until it reaches the first ants and not the others.                    trap: 0.3, made by itself
   Bottoms: 2 to 12. A ruler can have up to 24 marks, so 5/6 and 7/8 fit as well. Decimals from 0.01 to 0.99 with one or two places. At most 5 ants. rivals: 1 or 2 numbers.
   Round keys: one of pull, cut, ruler, stripes, podium, hide, shower; rivals, under, ants, dry, trap; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), court ('clay', 'grass' or 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  // the warm-up answers a rub or a pull as well as a tap: that is what a finger does first
  var rub = function (X) { var q = X.stage.sprites.play, el = q && q.el, p = null, go = 0, got = 0; if (!el) return; el.addEventListener('pointerdown', function (e) { p = [e.clientX, e.clientY]; go = got = 0; }); el.addEventListener('pointermove', function (e) { if (!p) return; go += Math.abs(e.clientX - p[0]) + Math.abs(e.clientY - p[1]); p = [e.clientX, e.clientY]; if (go > 80) { go = 0; got += 1; el.click(); } }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, function () { if (p && !got && go > 14) el.click(); p = null; }); }); };
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, court = 'clay';
  var COURTS = { clay: ['#7fd6e8', '#e9f9f2', '#d9713f', '#c25f31', '#2f6f73'], grass: ['#8fc8ff', '#fff3d0', '#63b356', '#4d9b45', '#7a4b8f'], night: ['#1c2358', '#7a4f9c', '#2f7f96', '#25687c', '#101638'] };
  var INK = '#3a2430', X0 = 25, W = 66, BOTS = [2, 3, 4, 6, 8], MARKS = [2, 3, 4, 5, 6, 8, 10, 12];
  var RIVAL = [['#b98ad9', '#6b3f8c'], ['#7fb3d9', '#2f5f8a']], MINE = ['#c98f5e', '#6d4025'];

  K.look('anteateropen', { world: 'none|none|0||wood|2', host: '🦜', fx: 'whoosh', art: function (p) {
    var c = COURTS[court] || COURTS.clay, T = p.T, y = p.top + 34, a = P.grad([c[0], c[1]]), b = P.grad([c[2], c[3]]), s = a.def + b.def + D.rect(0, 0, 100, T, a.url), i;
    if (court === 'night') { for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 10), 0.2 + p.rnd() * 0.35, '#ffffff'); s += P.moon(84, p.top - 10, 5); [12, 88].forEach(function (x) { s += P.beam(x, y - 12, 50, T - 20, 40, '#fff6c8'); }); } else s += P.sun(88, p.top - 12, 5) + P.cloud(20, p.top - 12, 0.9) + P.cloud(58, p.top - 17, 0.6);
    // the stands: two rows of seats full of ants, made of a termite hill
    s += D.path('M0 ' + (y + 2) + 'V' + (y - 15) + 'q9 -4 18 0t18 0 18 0 18 0 18 0 18 0V' + (y + 2) + 'Z', c[4]) + D.rect(0, y - 9, 100, 1.2, 'rgba(255,255,255,.25)') + D.rect(0, y - 2.6, 100, 4.6, P.dark(c[4], 0.25));
    for (i = 0; i < 26; i++) { var x = 2 + i * 3.9, yy = i % 2 ? y - 10.4 : y - 4; s += D.oval(x, yy, 1.1, 1.4, '#3a1f1a') + D.circ(x, yy - 2, 1.1, '#54302a') + D.line(x - 0.4, yy - 2.9, x - 1, yy - 4.1, '#3a1f1a', 0.22) + D.line(x + 0.4, yy - 2.9, x + 1, yy - 4.1, '#3a1f1a', 0.22) + (i % 5 === 2 ? P.flag(x + 1, yy - 1, 0.3, ['#ffd23f', '#ff6f91', '#ffffff'][i % 3]) : ''); }
    // the court with its white lines
    s += D.rect(0, y + 2, 100, T - y, b.url) + D.path('M4 ' + (y + 6) + 'H96V' + (T - 4) + 'H4Z', 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".75"'); for (i = 0; i < 30; i++) s += D.oval(p.rnd() * 100, y + 5 + p.rnd() * (T - y - 6), 0.6 + p.rnd(), 0.25, P.dark(c[3], 0.2), 'opacity=".35"');
    return s;
  } });

  /* ---------------------------------------------------------------- the players */
  // an anteater that looks to the right. The tip of its nose is at x, y, the body reaches 24 to the left
  var eater = function (x, y, c, mood, hat, more) {
    var a = P.grad([P.light(c[0], 0.25), c[0], P.dark(c[0], 0.2)]), d = c[1], eye = mood === 'yay' ? D.path('M-11.200 -3.300q1 -1.500 2 0', 'none', 'stroke="#2a1838" stroke-width=".7"') : D.circ(-10.2, -3.6, mood === 'wow' ? 1.75 : 1.35, '#ffffff') + D.circ(-9.9, -3.500, mood === 'wow' ? 0.55 : 0.8, '#2a1838') + D.circ(-9.7, -3.8, 0.25, '#ffffff');
    return P.at(x, y, 1, '<g ' + (more || '') + '>' + a.def + D.oval(-15, 9.300, 11, 1.100, 'rgba(40,15,10,.28)') + D.path('M-20 -1q-6 -7 -8 1 -1 6 3 7 4 .5 6 -3z', d) + D.path('M-24 -1.500q-1 3 .5 6M-26.400 0q-.6 2.500 .4 4.500', 'none', 'stroke="' + P.light(d, 0.3) + '" stroke-width=".6"')
      + D.rect(-21.500, 3, 3.200, 6.200, d, 1.300) + D.rect(-12.300, 3, 3.200, 6.200, d, 1.300) + D.path('M0 -.9Q-5 -2.400 -8 -5.400 -11.500 -8.300 -15 -7.200 -23 -7 -23 0 -23 5.600 -16 5.600 -10.500 5.800 -8.600 3 -5 1.400 0 .9q.9 -.9 0 -1.800z', a.url) + D.path('M-15.500 -7.200q-1.200 5 -5.500 10.400 1.600 2.200 4 2.400 3.400 -6 4 -12.600z', d) + D.path('M-15.800 -6.500q-1.400 4.500 -5 9', 'none', 'stroke="#fff6ea" stroke-width=".7"')
      + D.oval(-13.400, -7.500, 1.700, 2.300, c[0], 'transform="rotate(-24 -13.400 -7.500)"') + D.oval(-13.400, -7.300, 0.8, 1.300, '#ffc2b5', 'transform="rotate(-24 -13.400 -7.500)"') + eye + D.oval(-7.600, -1, 1.200, 0.7, '#ff8f7d', 'opacity=".55"') + D.circ(-0.3, -0.500, 0.75, '#2a1838') + (hat ? D.pic(hat, -13, -11, 7.4) : '') + '</g>');
  };
  // a tongue that starts at x, y. len 0: rolled up like a bun. n parts of width part, so the marks are seen on it
  var tongue = function (x, y, len, part, more, stripes) {
    if (len < 0.5) return D.circ(x + 3.200, y, 3.100, '#d94a72') + D.path('M' + (x + 0.2) + ' ' + (y + 0.4) + 'q3 3.200 5 .4t-1.500 -3 -2 1.800 1 .8', 'none', 'stroke="#ffb0c4" stroke-width=".8"');
    var g = P.grad(['#ff9db5', '#f0668b', '#d8476f']), s = g.def + '<g ' + (more || '') + '>' + D.path('M' + x + ' ' + (y - 1.300) + 'L' + (x + 2) + ' ' + (y - 2.600) + 'H' + (x + len - 2.300) + 'q2.300 .2 2.300 2.600t-2.300 2.600H' + (x + 2) + 'L' + x + ' ' + (y + 1.300) + 'z', g.url, 'stroke="#b8345a" stroke-width=".45"'), i, k = part ? Math.round(len / part) : 0;
    if (stripes) for (i = 0; i < len / part - 0.01; i += 1) if (i % 2) s += D.rect(x + i * part, y - 2.400, Math.min(part, len - i * part - 0.6), 4.800, '#b8345a', 0.4, 'opacity=".45"');
    s += D.line(x + 2.500, y - 1.300, x + Math.max(3, len - 3), y - 1.300, '#ffd3df', 0.7, 'opacity=".9"'); if (part) for (i = 1; i < k; i++) s += D.line(x + i * part, y - 2.400, x + i * part, y + 2.400, '#ffffff', 0.55); return s + '</g>';
  };
  // a number card: a stacked fraction, or a decimal when b is null
  var card = function (x, y, a, b, c, more) { var w = b == null ? 13.500 : 10; return '<g ' + (more || '') + '>' + D.rect(x - w / 2, y - 6.400, w, 13.200, 'rgba(40,15,10,.25)', 2) + D.rect(x - w / 2, y - 7, w, 13.200, '#fffdf4', 2, 'stroke="' + (c || '#6b3f8c') + '" stroke-width=".9"') + (b == null ? K.txt(x, y + 1.300, a, String(a).length > 3 ? 4.700 : 5.400, INK) : D.frac(x, y - 0.800, a, b, 5, INK)) + '</g>'; };
  var plate = function (x, y, more) { return '<g ' + (more || '') + '>' + D.oval(x, y + 3, 5, 1.100, '#ffffff') + D.pic('🧁', x, y - 0.6, 7) + '</g>'; };
  // ticks on the court: n equal parts from 0 to one whole
  var lane = function (y, n, bold, label) { var s = D.rect(X0, y - 4.300, W, 8.600, 'rgba(255,255,255,.2)', 1) + D.line(X0, y + 4.300, X0 + W, y + 4.300, '#ffffff', 0.7), i; for (i = 0; i <= n; i++) s += D.line(X0 + W * i / n, y + (i % n ? 2.300 : -4.300), X0 + W * i / n, y + 4.300, '#ffffff', i % n ? (bold ? 0.6 : 0.4) : 0.8); return s + (label ? K.txt(X0 + W, y + 8.600, '1 whole', 3.300, '#ffffff', 'end') : ''); };
  var tween = function (X, ms, fn, then) { var t0 = 0, live = true; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (!live || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(go); else if (then) then(); }; requestAnimationFrame(go); return function () { live = false; }; };
  var fr = function (a, b) { return '{' + a + '/' + b + '}'; }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, max = function (l) { return Math.max.apply(0, l); }, min = function (l) { return Math.min.apply(0, l); };
  var cents = function (t) { return Math.round(+t * 100); }, isDec = function (t) { return /^0\.\d{1,2}$/.test(String(t)) && +t > 0; }, long = function (t) { return String(t).length; };
  // how somebody orders decimals who thinks that the shorter one is the greater one
  var slipLess = function (a, b) { return long(a) !== long(b) ? long(a) > long(b) : +a <= +b; };
  var named = function (r, i) { return r.mode === 'dec' ? r.l[i] : fr(r.f[i][0], r.f[i][1]); };
  var times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, list = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };

  // eight rulers for bottoms that need more than 12 marks: both bottoms, the one that fits both, and what a child may try (twice as many, both added)
  var marksFor = function (a, b, c) { var l = [c, a, b, 2 * a, 2 * b, a + b, 24, 12, 6, 4, 2, 8, 10, 3].filter(function (m, i, all) { return m <= 24 && all.indexOf(m) === i; }).slice(0, 8); return l.sort(function (p, q) { return p - q; }); };
  // a small thing that every match shares: the big Slurp. show(k) draws the tongues k of the way out
  var slurp = function (X, draw) {
    var me = { k: 0, on: false, stop: null }; me.reset = function () { if (me.stop) me.stop(); me.stop = null; me.k = 0; me.on = false; };
    me.go = function (then) { me.reset(); me.on = true; sound('toot'); me.stop = tween(X, X.demo ? 700 : 950, function (k) { me.k = k; draw(); }, then); }; return me;
  };
  // the crowd holds up one more flag for every win
  var ants = function (X, up) { var s = '', i, n = Math.min(13, 3 + X.memo.wins * 2 + (up ? 2 : 0)), c = ['#ffd23f', '#ff6f91', '#ffffff', '#8be07a', '#ff9f43']; for (i = 0; i < n; i++) s += P.at(5 + (i * 5 % 13) * 7.5, 35, 0.62, '<g ' + (up && !fx.calm ? 'class="k-bob" style="animation-delay:-' + i * 0.13 + 's"' : '') + '>' + P.flag(0, 0, 1, c[i % 5]) + '</g>'); return s; };

  var MODES = {
    /* ---------------------------------------------------------------- pull the tongue out, part by part */
    pull: {
      read: function (o, no) { var b = o.pull, v = o.rivals || [], a = o.under ? min(v) - 1 : max(v) + 1; if (!int(b, 3, 12) || !v.length || v.length > 2 || !v.every(function (t) { return int(t, 1, b - 1); })) no('needs `pull` (the bottom, 3 to 12) and one or two `rivals` under it'); if (!int(a, 1, b) || !int(o.trap, 0, b) || o.trap === a) no('needs a `trap` that is not ' + a); return { b: b, riv: v, ans: a, trap: o.trap, under: !!o.under }; },
      data: function () { return { n: 0 }; }, say: 'Pull your tongue out. One mark is one part.', action: 'Slurp!',
      ask: function (r) { return r.under ? 'Grandma does ' + fr(r.riv[0], r.b) + '. Let her win by just one part!' : r.riv.length > 1 ? 'Beat ' + fr(r.riv[0], r.b) + ' and ' + fr(r.riv[1], r.b) + '. Go one part past them both!' : 'Gus does ' + fr(r.riv[0], r.b) + '. Beat him by just one part!'; },
      win: function (r) { return r.under ? fr(r.ans, r.b) + ' is less than ' + fr(r.riv[0], r.b) + '. Grandma wins!' : fr(r.ans, r.b) + ' is more than ' + fr(max(r.riv), r.b) + '. Same parts, one more of them.'; },
      why: function (r) { return r.under ? 'More parts is a longer tongue. ' + fr(r.trap, r.b) + ' is longer than ' + fr(r.riv[0], r.b) + '.' : 'Fewer parts is a shorter tongue. ' + fr(r.trap, r.b) + ' is less than ' + fr(max(r.riv), r.b) + '.'; },
      how: function (r) { return ['The parts are all the same size. Pull them out.', { at: r.ans, say: 'Count ' + r.ans + ', then stop. Slurp!' }]; },
      lesson: function (r) { var m = r.under ? r.riv[0] : max(r.riv); return ['All parts are the same size here.', { at: Math.min(m, r.ans), say: 'So count them. ' + (r.under ? 'Grandma has ' : 'The best one has ') + m + '.' }, { at: r.ans, say: (r.under ? 'One less is ' : 'One more is ') + r.ans + '. ' + r.ans + ' parts is ' + (r.under ? 'shorter' : 'longer') + '.' }]; },
      steps: function (r, slip) { var v = slip ? r.trap : r.ans; return v ? times('more', v) : [{ tap: 'more' }, { tap: 'less' }]; },
      check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, two = r.riv.length > 1, u = W / r.b, ys = two ? [43, 61] : [48], my = two ? 82 : 78, sl;
        var set = function (v) { sl.reset(); d.n = v; d.moved = true; sound('pop'); };
        X.key('less', '− 1 part', 27, 42, false, 'One part less', function () { if (!d.n) { sound('no'); return; } set(d.n - 1); }, 4.600, 110); X.key('more', '+ 1 part', 73, 42, true, 'One part more', function () { if (d.n >= r.b) { sound('no'); return; } set(d.n + 1); fx.note(st, X0 + d.n * u, my - 8, d.n, '#ffd3df'); }, 4.600, 110);
        K.touch(st, { x: 18, y: my - 9, w: 82, h: 18, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [X0 + Math.max(3, d.n * u), my + 7.500]; }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(r.b, Math.round((x - X0) / u))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var draw = function () {
          var s = ants(X, X.won()), k = sl.k, best = r.under ? r.riv[0] : max(r.riv), cup = X0 + r.ans * u;
          r.riv.forEach(function (t, i) { var y = ys[i], len = t * u * k; s += lane(y, r.b, X.teach >= 1); if (X.help && !sl.on) s += D.rect(X0, y - 2.600, t * u, 5.200, 'none', 2.600, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.500 1.200"'); s += tongue(X0, y, len, u) + eater(X0, y, r.under ? ['#b9b3c4', '#6f6880'] : RIVAL[i], X.won() ? (r.under ? 'yay' : 'wow') : k > 0.9 && !r.under ? 'yay' : 'happy', r.under ? '👑' : '') + card(Math.min(93.500, X0 + Math.max(16, t * u * k + 8)), y - 0.500, t, r.b, r.under ? '#6f6880' : RIVAL[i][1]); });
          s += lane(my, r.b, true, true); if (X.teach >= 2 && !sl.on && !X.won()) s += D.line(X0 + best * u, ys[ys.length - 1] + 5.500, X0 + best * u, my + 4.300, '#ffe45c', 0.7, 'stroke-dasharray="1.400 1.300"');
          if (sl.on && k > 0.55) s += plate(cup, my - (X.won() ? 7 : 0.5), fx.calm ? '' : 'class="k-pop"') + (d.n > r.ans ? D.pic('🌵', Math.min(94, X0 + d.n * u + 2), my - 1, 9) : '');
          s += tongue(X0, my, d.n * u, u) + eater(X0, my, MINE, X.won() ? 'yay' : sl.on && k > 0.9 ? 'wow' : 'happy', X.pick()) + card(Math.min(93.500, X0 + Math.max(9, d.n * u + 8)), my - 9.500, d.n, r.b, MINE[1]); if (r.under && X.won()) s += D.pic('🏆', 91, ys[0] - 1, 9, 'class="k-pop"'); V.set(s);
        }; sl = slurp(X, draw);
        return { draw: draw, point: function () { return X.teach < 1 && !X.help || d.n === r.ans ? null : d.n < r.ans ? [X.teach >= 2 ? X0 + d.n * u + 6 : 78, X.teach >= 2 ? my + 10 : 117] : [32, 117]; },
          miss: function () { sl.go(function () { var b = r.under ? r.riv[0] : max(r.riv), far = d.n > r.ans; if (far && !r.under) { fx.shake(st, 0.8); fx.boom(st, 'star', Math.min(94, X0 + d.n * u), my, { n: 10 }); } if (d.n !== r.trap) X.say(d.n === b ? 'A tie! Nobody gets the cake.' : far ? (r.under ? 'Oh no, you beat Grandma! Count again.' : 'Ouch, a cactus! Just ONE part further.') : r.under ? 'Too short. Just ONE part less than Grandma.' : 'You are shorter. Look who gets the cake!'); }); },
          win: function () { sl.go(function () { fx.boom(st, 'splash', X0 + r.ans * u, my, { colors: ['#ff9db5', '#ffd3df', '#ffffff'] }); fx.boom(st, 'confetti', 50, 34, { n: 40 }); sound('pop'); X.say(r.under ? 'Grandma gets the cup. You get the cake!' : 'Slurp! That cake is yours.'); }); } };
      }
    },
    /* ---------------------------------------------------------------- the same number of parts, fatter or thinner */
    cut: {
      read: function (o, no) { var t = o.cut, v = o.rivals || [], ok = BOTS.filter(function (b) { return b >= t && b >= 2; }); if (!int(t, 1, 5) || !v.length || v.length > 2 || !v.every(function (b) { return ok.indexOf(b) > 0; })) no('needs `cut` (the top, 1 to 5) and `rivals`: bottoms out of ' + ok.join(', ') + ', not the smallest'); if (ok.indexOf(o.trap) < 0 || o.trap <= min(v)) no('needs a `trap`: a bottom over ' + min(v)); return { t: t, riv: v, ok: ok, best: min(v), ans: ok[ok.indexOf(min(v)) - 1], trap: o.trap }; },
      data: function (r) { return { i: r.ok.indexOf(r.best) }; }, say: 'Slide to make the parts of your tongue fatter or thinner.', action: 'Slurp!',
      ask: function (r) { return 'You always have ' + r.t + (r.t > 1 ? ' parts' : ' part') + '. Beat ' + r.riv.map(function (b) { return fr(r.t, b); }).join(' and ') + '!'; },
      win: function (r) { return 'The same number of parts, but fatter ones. That beats ' + fr(r.t, r.best) + '!'; }, why: function (r) { return 'Cut in more parts, every part is thinner. So ' + r.t + ' of them reach less far.'; },
      how: function (r) { return ['Your tongue has ' + r.t + ' parts. That never changes.', 'Slide it. The parts get fatter or thinner.', 'Fatter parts reach further. Slurp!']; }, lesson: function (r) { return [fr(r.t, r.best) + ' is ' + r.t + ' parts, cut from ' + r.best + '.', 'Cut the whole in fewer parts: each one is fatter.', r.t + ' fat parts reach further than ' + r.t + ' thin ones.']; },
      steps: function (r, slip) { var a = r.ok.indexOf(r.best), z = r.ok.indexOf(slip ? r.trap : r.ans); return z < a ? times('fat', a - z) : times('thin', z - a); }, check: function (r, d) { return r.ok[d.i] < r.best; }, trap: function (r, d) { return r.ok[d.i] > r.best; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, two = r.riv.length > 1, ys = two ? [43, 61] : [48], my = two ? 82 : 78, sl, end = function (b) { return X0 + W * r.t / b; };
        var set = function (i) { sl.reset(); d.i = i; d.moved = true; sound('tick'); };
        X.key('thin', 'Thinner', 27, 42, false, 'More parts in the whole, so thinner ones', function () { if (d.i >= r.ok.length - 1) { sound('no'); return; } set(d.i + 1); }, 4.600, 110); X.key('fat', 'Fatter', 73, 42, false, 'Fewer parts in the whole, so fatter ones', function () { if (!d.i) { sound('no'); return; } set(d.i - 1); }, 4.600, 110);
        K.touch(st, { x: 18, y: my - 9, w: 82, h: 18, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [end(r.ok[d.i]), my + 7.500]; }, value: function () { return d.i; }, want: function (x) { var b = 0, e = 1e9; r.ok.forEach(function (q, i) { var v = Math.abs(end(q) - x); if (v < e) { e = v; b = i; } }); return b; }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        var draw = function () {
          var s = ants(X, X.won()), k = sl.k, b = r.ok[d.i], u = W / b;
          r.riv.forEach(function (q, i) { var y = ys[i], len = W * r.t / q; s += lane(y, q, true) + (X.help && !sl.on ? D.rect(X0, y - 2.600, len, 5.200, 'none', 2.600, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.500 1.200"') : '') + tongue(X0, y, len * k, W / q) + eater(X0, y, RIVAL[i], X.won() ? 'wow' : k > 0.9 ? 'yay' : 'happy') + card(Math.min(93.500, X0 + Math.max(16, len * k + 8)), y - 0.500, r.t, q, RIVAL[i][1]); });
          s += lane(my, b, true, true) + tongue(X0, my, W * r.t / b, u) + eater(X0, my, MINE, X.won() ? 'yay' : sl.on && k > 0.9 ? 'wow' : 'happy', X.pick()) + card(Math.min(93.500, end(b) + 7), my - 9.500, r.t, b, MINE[1]); if (X.won()) s += plate(Math.min(92, end(b) - 1), my - 2, 'class="k-pop"'); V.set(s);
        }; sl = slurp(X, draw);
        return { draw: draw, point: function () { return (X.teach >= 1 || X.help) && r.ok[d.i] >= r.best ? [78, 117] : null; }, miss: function () { sl.go(function () { if (r.ok[d.i] === r.best) X.say('The very same tongue. A tie!'); }); }, win: function () { sl.go(function () { fx.boom(st, 'splash', end(r.ok[d.i]), my, { colors: ['#ff9db5', '#ffd3df', '#ffffff'] }); fx.boom(st, 'confetti', 50, 34, { n: 40 }); X.say('Fat parts win this one!'); }); } };
      }
    },
    /* ---------------------------------------------------------------- one ruler that reads both, or the same number of stripes. Then the medal */
    duel: {
      read: function (o, no) { var q = o.ruler || o.stripes, ok = Array.isArray(q) && q.length === 2 && q.every(function (f) { return Array.isArray(f) && int(f[1], 2, 12) && int(f[0], 1, f[1]); }); if (!ok || q[0][0] * q[1][1] === q[1][0] * q[0][1]) no('needs two different fractions, like [[2, 3], [3, 4]]'); var c = 0, i, j, a = q[0], b = q[1]; if (o.ruler) { for (c = 1; c % a[1] || c % b[1];) c += 1; if (c > 24) no('needs a common bottom up to 24'); var ms = [c, a[1], b[1]].every(function (m) { return MARKS.indexOf(m) >= 0; }) ? MARKS : marksFor(a[1], b[1], c); return { mode: 'ruler', q: q, win: a[0] * b[1] > b[0] * a[1] ? 0 : 1, c: c, marks: ms, from: ms.indexOf(Math.max(a[1], b[1]) === c ? Math.min(a[1], b[1]) : a[1]) }; } for (i = 1; i < 5 && !c; i++) for (j = 1; j < 5 && !c; j++) if (a[0] * i === b[0] * j) c = [i, j]; if (!c) no('needs tops that can be made the same with at most 4 splits'); return { mode: 'stripes', q: q, win: a[0] * b[1] > b[0] * a[1] ? 0 : 1, c: c }; },
      data: function (r) { return r.mode === 'ruler' ? { i: r.from, medal: '' } : { k: [1, 1], medal: '' }; }, say: function (r) { return r.mode === 'ruler' ? 'Slide the ruler until it reads both. Then hand out the medal.' : 'Tap a tongue to split its stripes. Then hand out the medal.'; }, action: function (G) { return G.teach >= 1 ? 'Medal time!' : 'Towels off!'; },
      ask: function (r) { var t = fr(r.q[0][0], r.q[0][1]) + ' or ' + fr(r.q[1][0], r.q[1][1]); return r.mode === 'ruler' ? 'Who is longer, ' + t + '? Find one ruler for both!' : 'Who is longer, ' + t + '? Make the same number of stripes!'; },
      win: function (r) { var a = r.q[0], b = r.q[1]; return r.mode === 'ruler' ? fr(a[0], a[1]) + ' is ' + fr(a[0] * r.c / a[1], r.c) + ' and ' + fr(b[0], b[1]) + ' is ' + fr(b[0] * r.c / b[1], r.c) + '. Now anyone can tell!' : fr(a[0] * r.c[0], a[1] * r.c[0]) + ' and ' + fr(b[0] * r.c[1], b[1] * r.c[1]) + ': as many stripes, but fatter ones win.'; },
      why: function () { return 'We CAN tell. Cut every part smaller: the number changes, the tongue does not.'; },
      how: function (r) { return r.mode === 'ruler' ? ['Slide the ruler. It gets more marks or fewer.', { at: 1, say: 'Now both tongues end on a mark!' }, { at: 2, say: 'Medal for the longer one.' }] : ['A tap splits every stripe. The tongue stays as long.', { at: 1, say: 'Same number of stripes now. Which are fatter?' }, { at: 2, say: 'Medal for the fat stripes.' }]; },
      lesson: function (r) { var a = r.q[0], b = r.q[1]; return r.mode === 'ruler' ? ['Marks for ' + a[1] + ' and for ' + b[1] + ' do not fit together.', { at: 1, say: r.c + ' marks fit both: ' + fr(a[0], a[1]) + ' = ' + fr(a[0] * r.c / a[1], r.c) + ', ' + fr(b[0], b[1]) + ' = ' + fr(b[0] * r.c / b[1], r.c) + '.' }, { at: 2, say: 'Same size parts now, so just count them.' }] : ['Split the stripes until both have as many.', { at: 1, say: 'Now ' + fr(a[0] * r.c[0], a[1] * r.c[0]) + ' and ' + fr(b[0] * r.c[1], b[1] * r.c[1]) + '.' }, { at: 2, say: 'As many stripes on both, so the fatter ones win.' }]; },
      good: function (r, d) { var a = r.q[0], b = r.q[1], m = r.mode === 'ruler' ? r.marks[d.i] : 0; return r.mode === 'ruler' ? m % a[1] === 0 && m % b[1] === 0 : a[0] * d.k[0] === b[0] * d.k[1] || a[1] * d.k[0] === b[1] * d.k[1]; },
      steps: function (r, slip) { if (slip) return [{ drag: 'medal', to: 'judge' }]; var out, z; if (r.mode === 'ruler') { z = r.marks.indexOf(r.c) - r.from; out = z > 0 ? times('more', z) : times('less', -z); } else out = times('cut0', r.c[0] - 1).concat(times('cut1', r.c[1] - 1)); return out.concat([{ drag: 'medal', to: 'who' + r.win }]); },
      check: function (r, d) { return d.medal === 'who' + r.win && MODES.duel.good(r, d); }, trap: function (r, d) { return d.medal === 'judge'; }, ready: function (r, d) { return !!d.medal; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, rule = r.mode === 'ruler', Y = rule ? [50, 76] : [51, 80], ry = 63, RY = 101, MARKS = r.marks || [], sl, live = function () { return X.started() && !X.won(); }, cover = 21;
        var open = function () { return X.teach >= 1 ? 1 : sl.on ? sl.k : X.won() || X.help ? 1 : 0; };
        ['who0', 'who1', 'judge'].forEach(function (id, i) { st.zone({ id: id, x: i < 2 ? 0 : 73, y: i < 2 ? Y[i] - 12 : 100, w: i < 2 ? 24 : 26, h: i < 2 ? 23 : 23, look: 'ghost', layout: 'free', capacity: 1, accepts: 'medal', showLabel: false, label: i < 2 ? 'The ' + (i ? 'lower' : 'upper') + ' anteater' : 'The judge: we can not tell', z: 4, onDrop: function (sp) { sl.reset(); d.medal = id; d.moved = true; sp.pop(); sound('ding'); X.say(i < 2 ? ['Me? For me?', 'Ooh, shiny!'][i] : 'Hmm. The judge says nobody can tell?'); X.draw(); } }); });
        X.g(st.sprite({ id: 'medal', emoji: '🥇', size: 12, x: 57, y: 113, z: 14, drag: 'free', kind: 'medal', label: 'The gold medal' })); st.on('change', function () { var z = st.sprites.medal && st.sprites.medal.zone; if (!X.won() && d.medal && !z) { d.medal = ''; X.draw(); } });
        if (rule) {
          var set = function (i) { sl.reset(); if (i === d.i) return; d.i = i; d.moved = true; var g = MODES.duel.good(r, d) && open(); sound(g ? 'ding' : 'tick'); if (g) fx.boom(st, 'spark', 58, ry, { n: 22, colors: ['#ffe45c', '#ffffff'] }); };
          X.key('less', '−', 12, 15, false, 'A ruler with fewer marks', function () { if (!d.i) { sound('no'); return; } set(d.i - 1); }, 7, 114, 11); X.key('more', '+', 32, 15, false, 'A ruler with more marks', function () { if (d.i >= MARKS.length - 1) { sound('no'); return; } set(d.i + 1); }, 7, 114, 11);
          var kx = function (i) { return X0 + 3 + i * (W - 6) / (MARKS.length - 1); };
          K.touch(st, { x: 20, y: 95.500, w: 80, h: 12, z: 8, on: live, value: function () { return d.i; }, want: function (x) { return Math.max(0, Math.min(MARKS.length - 1, Math.round((x - X0 - 3) / ((W - 6) / (MARKS.length - 1))))); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
        } else [0, 1].forEach(function (i) { K.hot(X, 'cut' + i, X0 + W / 2, Y[i] + 1, W, 12, 'Split the stripes of the ' + (i ? 'lower' : 'upper') + ' tongue', function () { sl.reset(); d.k[i] = d.k[i] % 4 + 1; d.moved = true; sound('chop'); fx.boom(st, 'spark', X0 + 12, Y[i], { n: 12, colors: ['#ffffff', '#ff9db5'] }); if (open() && MODES.duel.good(r, d)) { sound('ding'); fx.boom(st, 'spark', 58, 57, { n: 22, colors: ['#ffe45c', '#ffffff'] }); } }); });
        var draw = function () {
          var s = ants(X, X.won()), n = MARKS[d.i], o = open(), good = MODES.duel.good(r, d), i, both = d.medal;
          r.q.forEach(function (f, j) {
            var y = Y[j], len = W * f[0] / f[1], k = rule ? 1 : d.k[j], a = f[0] * k, b = f[1] * k, fits = rule && n % f[1] === 0, champ = both === 'who' + j; s += lane(y, 1); s += tongue(X0, y, len, W / b, '', !rule);
            if (rule && o > 0.5) s += D.line(X0 + len, y, X0 + len, j ? ry + 5 : ry - 5, fits ? '#ffe45c' : '#ffffff', fits ? 1.200 : 0.6, fits ? '' : 'stroke-dasharray="1.200 1.200"');
            if (o < 1) { var tw = (W - cover) * (1 - o), tx = X0 + cover + (W - cover) * o; if (tw > 1) s += D.rect(tx, y - 6.500, tw + 4, 13, j ? '#ffd36e' : '#8fe0cf', 1.500) + D.rect(tx + 1.500, y - 6.500, Math.min(3, tw), 13, '#ffffff', 0, 'opacity=".6"') + D.rect(tx + 6, y - 6.500, Math.max(0, Math.min(1.500, tw - 6)), 13, '#ffffff', 0, 'opacity=".6"') + (tw > 30 ? K.txt(tx + tw / 2 + 4, y + 1.500, 'towel', 3.800, 'rgba(58,36,48,.6)') : ''); }
            if (!rule && !X.won() && !sl.on) s += D.pic('✂', X0 + cover - 4 + (o === 1 ? 32 : 0), y + 6, 7); s += eater(X0, y, RIVAL[j], X.won() ? (champ ? 'yay' : 'happy') : champ ? 'yay' : 'happy', X.won() && champ ? X.pick() : '');
            var cx = 36, cy = j ? y + 13 : y - 13; s += card(cx, cy, f[0], f[1], RIVAL[j][1]); var ok2 = rule ? fits && o > 0.5 : k > 1, show = rule ? (fits ? (X.teach >= 1 || X.help || sl.k > 0.9 || X.won() ? f[0] * n / f[1] : '?') : 0) : a; if (ok2) s += K.txt(cx + 8.500, cy + 1.500, '=', 6, '#ffffff') + card(cx + 17, cy, show, rule ? n : b, '#e0a100', 'class="k-pop"'); else if (rule && X.teach >= 1) s += K.txt(cx + 8, cy + 1.200, 'between two marks', 3.600, '#ffffff', 'start');
          });
          if (rule) { s += D.rect(X0 - 2, ry - 5, W + 4, 10, good && o > 0.5 ? '#ffe45c' : '#f6dca4', 1.600, 'stroke="#a8762a" stroke-width=".7"'); for (i = 0; i <= n; i++) s += D.line(X0 + W * i / n, ry - 5, X0 + W * i / n, ry - 2, '#6d4025', 0.7) + D.line(X0 + W * i / n, ry + 2, X0 + W * i / n, ry + 5, '#6d4025', 0.7); s += K.txt(X0 + W / 2, ry + 1.500, n + ' parts', 4, '#6d4025'); s += D.rect(X0 - 1, RY - 1.200, W + 2, 2.400, 'rgba(255,255,255,.55)', 1.200) + MARKS.map(function (m, q) { return q === d.i ? D.circ(kx(q), RY, 5, '#ffffff', 'stroke="#8c4f9d" stroke-width="1"') + K.txt(kx(q), RY + 1.800, m, 5, '#6b2f7c') : D.circ(kx(q), RY, 3.200, 'rgba(255,255,255,.9)') + K.txt(kx(q), RY + 1.300, m, 3.700, INK); }).join(''); }
          s += D.pic('🦜', 90, 110, 13, both === 'judge' && !fx.calm ? 'class="k-shake"' : '') + P.plank(82, 120, 25, 6.600, 'Can’t tell', 3.900); if (!both) s += D.oval(57, 120, 6, 1.100, 'rgba(40,15,10,.3)'); V.set(s);
        }; sl = slurp(X, draw);
        return { draw: draw,
          point: function () { if (X.teach < 1 && !X.help) return null; if (!MODES.duel.good(r, d)) { if (rule) return [kx(MARKS.indexOf(r.c)) + 2, RY + 6]; return d.k[0] !== r.c[0] ? [X0 + 30, Y[0] + 8] : [X0 + 30, Y[1] + 8]; } return d.medal === 'who' + r.win ? null : d.medal ? null : [60, 119]; },
          miss: function () { var j = d.medal; sl.go(function () { if (j === 'judge') { fx.boom(st, 'star', 90, 106, { n: 8 }); return; } if (j !== 'who' + r.win) X.say('Look, the other tongue is longer!'); else X.say(rule ? 'Good eye! But find a ruler that reads both.' : 'Good eye! Now make as many stripes on both.'); }); },
          win: function () { sl.go(function () { fx.boom(st, 'confetti', 14, Y[r.win] - 8, { n: 40 }); fx.boom(st, 'splash', X0 + W * r.q[r.win][0] / r.q[r.win][1], Y[r.win], { colors: ['#ff9db5', '#ffd3df', '#ffffff'] }); X.say('Even the judge can see it now!'); }); } };
      }
    },
    /* ---------------------------------------------------------------- three rolled up tongues: gold, silver and bronze by the numbers alone */
    podium: {
      read: function (o, no) {
        var l = o.podium, ok = Array.isArray(l) && l.length === 3, dec = ok && l.every(isDec), f = ok && !dec ? l.map(function (t) { var m = /^(\d+)\/(\d+)$/.exec(String(t)); return m && int(+m[2], 2, 12) && int(+m[1], 1, +m[2]) ? [+m[1], +m[2]] : null; }) : [], v, way, sl;
        if (!ok || !dec && f.indexOf(null) >= 0) no('needs `podium`: three fractions up to 1 like "3/8", or three decimals like "0.45"');
        v = dec ? l.map(Number) : f.map(function (q) { return q[0] / q[1]; }); if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) no('needs three different numbers in `podium`');
        way = dec ? 'dec' : f[0][1] === f[1][1] && f[1][1] === f[2][1] ? 'bottom' : f[0][0] === f[1][0] && f[1][0] === f[2][0] ? 'top' : ''; if (!way) no('needs fractions with the same bottom or with the same top in `podium`');
        var by = function (less) { return [0, 1, 2].sort(function (a, b) { return less(a, b) ? 1 : -1; }); }, right = by(function (a, b) { return v[a] < v[b]; }); sl = dec ? by(function (a, b) { return slipLess(l[a], l[b]); }) : right.slice().reverse(); if (sl.join() === right.join()) no('needs a shorter decimal that looks greater, like 0.5 next to 0.71'); return { mode: way, l: l, f: f, v: v, right: right, slip: sl };
      },
      data: function () { return { got: ['', '', ''] }; }, say: 'Give every anteater a medal. Gold is for the longest tongue.', action: 'Slurp!',
      ask: function () { return 'Whose tongue is longest? Gold, silver, bronze!'; },
      win: function (r) { var n = r.right.map(function (i) { return named(r, i); }); return r.mode === 'dec' ? 'In hundredths: ' + r.right.map(function (i) { return cents(r.l[i]); }).join(', then ') + '.' : r.mode === 'bottom' ? n.join(', then ') + '. Same size parts, so more parts win.' : n.join(', then ') + '. As many parts, so fatter parts win.'; },
      why: function (r) { var a = r.right[0], b = r.slip[0]; return r.mode === 'dec' ? r.l[b] + ' is ' + cents(r.l[b]) + ' hundredths. ' + r.l[a] + ' is ' + cents(r.l[a]) + ', so it is longer.' : r.mode === 'bottom' ? 'The parts are the same size. ' + r.f[a][0] + ' of them reach further than ' + r.f[b][0] + '.' : 'As many parts, but cut in ' + r.f[b][1] + ' each part is thinner.'; },
      how: function () { return ['The tongues stay rolled up. Read the numbers.', { at: 1, say: 'Gold for the longest one. Then silver and bronze.' }, { at: 3, say: 'Now slurp, and see if it is true!' }]; },
      lesson: function (r) { var n = r.right.map(function (i) { return named(r, i); }), c = r.right.map(function (i) { return cents(r.l[i]); }); return [r.mode === 'dec' ? 'Read them in hundredths.' : r.mode === 'bottom' ? 'All parts are the same size. Count them.' : 'They have as many parts. Whose parts are fatter?', { at: 1, say: r.mode === 'dec' ? n[0] + ' is ' + c[0] + '. Gold!' : n[0] + ' is the longest. Gold!' }, { at: 2, say: r.mode === 'dec' ? n[1] + ' is ' + c[1] + '. Silver.' : n[1] + ' comes next. Silver.' }, { at: 3, say: n[2] + ' is the shortest. Bronze.' }]; },
      steps: function (r, slip) { return (slip ? r.slip : r.right).map(function (i, k) { return { drag: 'medal' + k, to: 'who' + i }; }); },
      check: function (r, d) { return r.right.every(function (i, k) { return d.got[i] === 'medal' + k; }); }, trap: function (r, d) { return r.slip.every(function (i, k) { return d.got[i] === 'medal' + k; }); }, ready: function (r, d) { return d.got.every(Boolean); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, Y = [47, 68, 89], sl, live = function () { return X.started() && !X.won(); }, part = function (i) { return r.mode === 'dec' ? 0 : W / r.f[i][1]; };
        var sync = function () { var was = d.got.join(); d.got = [0, 1, 2].map(function (i) { var m = [0, 1, 2].filter(function (k) { var s = st.sprites['medal' + k]; return s && s.zone && (s.zone.id || s.zone) === 'who' + i; })[0]; return m == null ? '' : 'medal' + m; }); if (d.got.join() !== was) { d.moved = true; if (live()) { sl.reset(); X.draw(); } } };
        Y.forEach(function (y, i) { st.zone({ id: 'who' + i, x: 0, y: y - 11, w: 100, h: 20.500, look: 'ghost', layout: 'free', capacity: 1, swap: true, accepts: 'medal', showLabel: false, label: 'The anteater with ' + r.l[i], z: 4, onDrop: function (sp) { sl.reset(); sp.moveTo(9, y + 0.500); sp.pop(); sound('ding'); X.say(X.askFor()); sync(); X.draw(); } }); });
        ['🥇', '🥈', '🥉'].forEach(function (e, k) { X.g(st.sprite({ id: 'medal' + k, emoji: e, size: 13, x: 26 + k * 24, y: 112, z: 14, drag: 'free', kind: 'medal', label: ['Gold, for the longest tongue', 'Silver, for the next one', 'Bronze, for the shortest tongue'][k] })); }); st.on('change', sync);
        var draw = function () {
          var s = ants(X, X.won()), k = sl.k; Y.forEach(function (y, i) {
            var len = W * r.v[i], first = r.right[0] === i; s += lane(y, r.mode === 'dec' ? 10 : r.f[i][1], X.teach >= 1); if (X.help && !sl.on) s += D.rect(X0, y - 2.600, len, 5.200, 'none', 2.600, 'stroke="#ffffff" stroke-width=".6" stroke-dasharray="1.500 1.200"');
            s += tongue(X0, y, len * k, part(i)) + eater(X0, y, i < 2 ? RIVAL[i] : MINE, k > 0.9 ? (first ? 'yay' : 'wow') : 'happy', X.won() && first ? X.pick() : '');
            var cx = Math.min(92.500, X0 + Math.max(16, len * k + 9)), q = r.f[i] || [r.l[i], null]; s += card(cx, y - 0.500, q[0], q[1], (RIVAL[i] || MINE)[1]); if (r.mode === 'dec' && k > 0.85) s += K.txt(X0 + 1, y + 9, cents(r.l[i]) + ' hundredths', 3.900, '#ffffff', 'start');
          }); [0, 1, 2].forEach(function (k2) { if (d.got.indexOf('medal' + k2) < 0) s += D.oval(26 + k2 * 24, 119, 6, 1.100, 'rgba(40,15,10,.3)'); });
          V.set(s);
        }; sl = slurp(X, draw);
        return { draw: draw, point: function () { if (sl.on || X.teach < 1 && !X.help) return null; var k = [0, 1, 2].filter(function (q) { return X.help ? d.got[r.right[q]] !== 'medal' + q : d.got.indexOf('medal' + q) < 0; })[0]; return k == null ? null : X.help ? [70, Y[r.right[k]] + 8] : [29 + k * 24, 118]; },
          miss: function () { sl.go(function () {}); },
          win: function () { sl.go(function () { var i = r.right[0]; fx.boom(st, 'splash', X0 + W * r.v[i], Y[i], { colors: ['#ff9db5', '#ffd3df', '#ffffff'] }); fx.boom(st, 'confetti', 14, Y[i] - 8, { n: 40 }); X.say('And they never even showed their tongues!'); }); } };
      }
    },
    /* ---------------------------------------------------------------- who will be reached by a decimal tongue? */
    hide: {
      read: function (o, no) { var a = o.ants || []; if (!isDec(o.hide) || a.length < 3 || a.length > 5 || !a.every(isDec)) no('needs `hide` like "0.4" and 3 to 5 `ants` like "0.45"'); var right = a.filter(function (t) { return cents(t) <= cents(o.hide); }), slip = a.filter(function (t) { return slipLess(t, o.hide); }); if (right.join() === slip.join() || !right.length || right.length === a.length) no('must have ants on both sides, and one that "shorter is greater" gets the other way round'); return { mode: 'hide', len: o.hide, ants: a, right: right, slip: slip }; },
      data: function () { return { up: [] }; }, say: 'Tap every ant the tongue will reach. It opens an umbrella.', action: 'Slurp!',
      ask: function (r) { return 'The tongue is ' + r.len + ' long. Which ants would get wet?'; },
      win: function (r) { return list(r.right.map(function (t) { return t + ' = ' + cents(t) + ' hundredths'; })) + '. The tongue has ' + cents(r.len) + '.'; },
      why: function (r) { var w = r.ants.filter(function (t) { return (r.right.indexOf(t) >= 0) !== (r.slip.indexOf(t) >= 0); })[0]; return w + ' is ' + cents(w) + ' hundredths and ' + r.len + ' is ' + cents(r.len) + '. A longer number is not a shorter tongue!'; },
      how: function (r) { return ['Every ant stands as far away as its shirt says.', { at: 1, say: 'Within ' + r.len + '? Tap it. Up goes the umbrella!' }]; },
      lesson: function (r) { return ['Read them all in hundredths. ' + r.len + ' is ' + cents(r.len) + '.', { at: 1, say: list(r.right.map(function (t) { return t + ' is ' + cents(t); })) + '. Splash!' }, { at: r.right.length, say: 'Anything over ' + cents(r.len) + ' stays dry.' }]; },
      steps: function (r, slip) { return (slip ? r.slip : r.right).map(function (t) { return { tap: 'ant' + r.ants.indexOf(t) }; }); },
      check: function (r, d) { return d.up.length === r.right.length && d.up.every(function (i) { return r.right.indexOf(r.ants[i]) >= 0; }); }, trap: function (r, d) { return d.up.length === r.slip.length && d.up.every(function (i) { return r.slip.indexOf(r.ants[i]) >= 0; }); }, ready: function (r, d) { return d.up.length > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, n = r.ants.length, sl, ty = 79, bx = function (i) { return 50 + (i - (n - 1) / 2) * (n > 4 ? 19 : 23); }, by = 106, order = r.ants.map(function (t, i) { return i; }).sort(function (a, b) { return +r.ants[a] - +r.ants[b]; }), spot = function (i) { return [X0 + W * +r.ants[i], [66, 51.500, 37][order.indexOf(i) % 3]]; };
        r.ants.forEach(function (t, i) { K.hot(X, 'ant' + i, bx(i), by, n > 4 ? 17.500 : 20, 20, 'The ant with number ' + t, function () { var q = d.up.indexOf(i); sl.reset(); if (q >= 0) { d.up.splice(q, 1); sound('tick'); } else { d.up.push(i); sound('pop'); fx.boom(st, 'spark', bx(i), by - 9, { n: 10, colors: ['#ffffff', '#ffe45c'] }); } d.moved = true; }); });
        var bug = function (x, y, i, w, state) { var up = d.up.indexOf(i) >= 0, t = r.ants[i]; return '<g>' + (up ? D.line(x + 3.500 * w, y + 1, x + 3.500 * w, y - 7 * w, '#6d4025', 0.7) + D.path('M' + (x - 4 * w) + ' ' + (y - 6 * w) + 'q' + 7.500 * w + ' ' + -9 * w + ' ' + 15 * w + ' 0q' + -1.900 * w + ' ' + -1.600 * w + ' ' + -3.750 * w + ' 0q' + -1.900 * w + ' ' + -1.600 * w + ' ' + -3.750 * w + ' 0q' + -1.900 * w + ' ' + -1.600 * w + ' ' + -3.750 * w + ' 0q' + -1.900 * w + ' ' + -1.600 * w + ' ' + -3.750 * w + ' 0z', ['#ff6f91', '#ffd23f', '#4fc3d9', '#8be07a', '#b795ff'][i % 5], 'stroke="#3a2430" stroke-width=".3"') : '')
          + D.circ(x, y, 5.600 * w, 'rgba(255,255,255,.4)') + D.pic('🐜', x, y, 9 * w, state === 'wet' && !fx.calm ? 'class="k-shake"' : '') + (state === 'wet' ? D.pic('💦', x + 4 * w, y - 4 * w, 5) : '') + D.rect(x - 6.200 * w, y + 3.600 * w, 12.400 * w, 6.200 * w, '#fffdf4', 1.600, 'stroke="#3a2430" stroke-width=".5"') + K.txt(x, y + 8.200 * w, t, 4.900 * w, INK) + '</g>'; };
        var draw = function () {
          var s = ants(X, X.won()), k = sl.k, go = sl.on, L = W * +r.len, i, show = X.teach >= 2 || X.help; s += D.rect(X0, ty - 4.300, W, 8.600, 'rgba(255,255,255,.2)', 1) + D.line(X0, ty + 4.300, X0 + W, ty + 4.300, '#ffffff', 0.8); for (i = 0; i <= (show ? 100 : 10); i++) { var q = show ? i / 100 : i / 10, m = !show || i % 10 === 0; s += D.line(X0 + W * q, ty + (m ? 1.500 : 3.200), X0 + W * q, ty + 4.300, '#ffffff', m ? 0.6 : 0.22); }
          for (i = 0; i <= 10; i += show ? 1 : 5) s += K.txt(X0 + W * i / 10, ty + 8.200, i ? (i < 10 ? '0.' + i : '1') : '0', show ? 3.100 : 3.800, '#ffffff');
          if (go) { order.forEach(function (j) { var p = spot(j), hop = Math.min(1, k * 1.600), x = bx(j) + (p[0] - bx(j)) * hop, y = by + (p[1] - by) * hop - Math.sin(hop * Math.PI) * 8, wet = k > 0.75 && cents(r.ants[j]) <= cents(r.len); s += (hop >= 1 ? D.line(p[0], p[1] + 5, p[0], ty + 4, '#fffdf4', 0.5, 'opacity=".85"') : '') + bug(x, y, j, 1 - 0.240 * hop, wet && d.up.indexOf(j) < 0 ? 'wet' : ''); }); }
          s += tongue(X0, ty, go ? L * Math.max(0, (k - 0.35) / 0.65) : 0, 0) + eater(X0, ty, MINE, X.won() ? 'yay' : 'happy', X.pick()) + card(go ? 12 : X0 + 15, go ? ty - 19 : ty - 1, r.len, null, '#c2355f');
          // after the Slurp: every number read in hundredths, so that they can be compared
          if (k > 0.85) { s += K.txt(50, 97.500, 'in hundredths', 4, '#ffffff'); order.forEach(function (j, q) { var cx = 50 + (q - (n - 1) / 2) * 17, near = cents(r.ants[j]) <= cents(r.len); s += D.rect(cx - 7.500, 100, 15, 13, near ? '#ffb3c7' : '#fffdf4', 2, 'stroke="#3a2430" stroke-width=".5"') + K.txt(cx, 105, r.ants[j], 3.600, INK) + K.txt(cx, 111, cents(r.ants[j]), 5.600, INK); }); s += D.rect(1.500, ty + 11, 21, 9, '#ffb3c7', 2, 'stroke="#c2355f" stroke-width=".7"') + K.txt(12, ty + 17.300, cents(r.len), 5.600, INK); }
          if (!go) { for (i = 0; i < n; i++) s += D.oval(bx(i), by + 9.500, 8, 1.200, 'rgba(40,15,10,.25)') + bug(bx(i), by - 1, i, 1); s += X.teach >= 1 ? P.plank(62, 47, 52, 8, 'Shirts say how far', 4.600) : D.rect(44, 40, 44, 14, 'rgba(20,12,50,.45)', 3) + D.pic('☂', 51, 47, 8) + K.txt(58, 48.800, (X.memo.dry || 0) + ' dry ants', 5, '#ffe45c', 'start'); }
          V.set(s);
        }; sl = slurp(X, draw);
        return { draw: draw, point: function () { if (!X.help || sl.on) return null; var t = r.ants.filter(function (a, i) { return (r.right.indexOf(a) >= 0) !== (d.up.indexOf(i) >= 0); })[0]; return t == null ? null : [bx(r.ants.indexOf(t)) + 2, by + 8]; },
          miss: function () { sl.go(function () { var wet = r.right.filter(function (t) { return d.up.indexOf(r.ants.indexOf(t)) < 0; }), silly = d.up.filter(function (i) { return r.right.indexOf(r.ants[i]) < 0; }); if (wet.length) { fx.boom(st, 'splash', X0 + W * +wet[0], ty - 6); sound('no'); } if (!MODES.hide.trap(r, d)) X.say(wet.length ? 'Slobber! Ant ' + wet[0] + ' is dripping.' : 'Ant ' + r.ants[silly[0]] + ' stands far away. No rain there!'); }); },
          win: function () { X.memo.dry = (X.memo.dry || 0) + r.ants.length; sl.go(function () { r.right.forEach(function (t) { var p = spot(r.ants.indexOf(t)); fx.boom(st, 'splash', p[0], p[1] - 7, { n: 14, size: 0.7 }); }); fx.boom(st, 'confetti', 50, 34, { n: 36 }); X.say('Not one wet ant today!'); }); } };
      }
    },
    shower: {
      read: function (o, no) { var a = o.shower || [], b = o.dry || []; if (!a.length || !b.length || a.length + b.length > 4 || !a.concat(b).every(isDec)) no('needs `shower` and `dry`: lists of decimals like "0.45", 4 at most'); var lo = Math.max.apply(0, a.map(cents)), hi = Math.min.apply(0, b.map(cents)), sl = a.slice().sort(function (p, q) { return slipLess(p, q) ? -1 : 1; }).pop(), t = cents(sl); if (lo >= hi) no('the ants for the shower must be closer than the dry ones'); if (t >= lo) no('needs a shorter decimal that looks greater, like 0.3 next to 0.45'); return { mode: 'shower', wet: a, dry: b, lo: lo, hi: hi, trap: t, ans: lo }; },
      data: function () { return { n: 0 }; }, say: 'Pull the tongue out. The hot ants want a shower, the others do not!', action: 'Slurp!',
      ask: function (r) { return 'Reach ' + list(r.wet) + '. Stay off ' + list(r.dry) + '!'; }, win: function (r) { return r.lo + ' hundredths is far enough, and ' + r.hi + ' is too far.'; }, why: function (r) { var f = r.wet.filter(function (t) { return cents(t) === r.lo; })[0]; return f + ' is ' + r.lo + ' hundredths. This tongue has only ' + r.trap + '. It is longer than it looks!'; },
      how: function (r) { return ['Pull the tongue along the marks.', { at: Math.floor(r.lo / 10), say: 'Big keys are tenths, small keys are hundredths.' }, { at: Math.floor(r.lo / 10) + r.lo % 10, say: 'Far enough. Slurp!' }]; }, lesson: function (r) { return ['Read them in hundredths: ' + list(r.wet.map(cents).map(String)) + '.', { at: Math.floor(r.lo / 10), say: 'The furthest one needs ' + r.lo + '.' }, 'And ' + r.hi + ' is too far. Stop in time.']; },
      steps: function (r, slip) { var v = slip ? r.trap : r.lo; return times('tenth', Math.floor(v / 10)).concat(times('more', v % 10)); }, check: function (r, d) { return d.n >= r.lo && d.n < r.hi; }, trap: function (r, d) { return d.n === r.trap; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, sl, ty = 78, all = r.wet.concat(r.dry), order = all.slice().sort(function (a, b) { return +a - +b; }), mix = all.slice().sort(function (a, b) { return cents(a) % 10 * 7 + a.length * 3 - (cents(b) % 10 * 7 + b.length * 3); }), bx = function (t) { return 20 + mix.indexOf(t) * 60 / Math.max(1, all.length - 1); }, spot = function (t) { return [X0 + W * +t, [65, 51, 37][order.indexOf(t) % 3]]; };
        var set = function (v) { sl.reset(); d.n = v; d.moved = true; };
        [['lessBig', '− 0.1', -10], ['less', '− 0.01', -1], ['more', '+ 0.01', 1], ['tenth', '+ 0.1', 10]].forEach(function (a, j) { X.key(a[0], a[1], 14 + j * 24, 22, Math.abs(a[2]) > 1, a[1], function () { var v = d.n + a[2]; if (v < 0 || v > 100) { sound('no'); return; } set(v); sound(Math.abs(a[2]) > 1 ? 'pop' : 'tick'); }, 4.200, 112); });
        K.touch(st, { x: 18, y: ty - 8, w: 82, h: 21, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [X0 + Math.max(3, d.n / 100 * W), ty + 12.500]; }, value: function () { return d.n; }, want: function (x) { return Math.max(0, Math.min(100, Math.round((x - X0) / W * 100))); }, set: function (v) { set(v); sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        var draw = function () {
          var s = ants(X, X.won()), k = sl.k, i, dec = d.n >= 100 ? '1' : !d.n ? '0' : '0.' + ('0' + d.n).slice(-2); s += D.rect(X0, ty - 4.300, W, 8.600, 'rgba(255,255,255,.2)', 1) + D.line(X0, ty + 4.300, X0 + W, ty + 4.300, '#ffffff', 0.8); for (i = 0; i <= 100; i++) s += D.line(X0 + W * i / 100, ty + (i % 10 ? 3 : 0.5), X0 + W * i / 100, ty + 4.300, '#ffffff', i % 10 ? 0.24 : 0.7); for (i = 0; i <= 10; i++) s += K.txt(X0 + W * i / 10, ty + 8, i ? (i < 10 ? '0.' + i : '1') : '0', 3.100, '#ffffff');
          all.slice().sort(function (a, b) { return +b - +a; }).forEach(function (t) { var wet = r.wet.indexOf(t) >= 0, p = spot(t), hop = sl.on ? Math.min(1, k * 1.500) : 0, x = bx(t) + (p[0] - bx(t)) * hop, y = 48 + (p[1] - 48) * hop - Math.sin(hop * Math.PI) * 6, w = 1.100 - 0.300 * hop, hit = k > 0.8 && cents(t) <= d.n; s += (hop >= 1 ? D.line(p[0], p[1] + 5, p[0], ty + 4, '#fffdf4', 0.5) : '') + D.circ(x, y, 5.600 * w, 'rgba(255,255,255,.4)') + D.pic('🐜', x, y, 9 * w, hit && !wet && !fx.calm ? 'class="k-shake"' : '') + D.pic(wet ? '🧼' : '🕶', x + (wet ? 5.500 * w : 0.2), y - (wet ? 2 : 2.600) * w, (wet ? 4.600 : 4.200) * w) + (hit ? D.pic('💦', x - 4 * w, y - 4 * w, 5) : '') + D.rect(x - 6.200 * w, y + 3.600 * w, 12.400 * w, 6.200 * w, wet ? '#d8f6ff' : '#fff0c2', 1.600, 'stroke="#3a2430" stroke-width=".5"') + K.txt(x, y + 8.200 * w, t, 4.900 * w, INK); });
          s += tongue(X0, ty, d.n / 100 * W, 0) + eater(X0, ty, MINE, X.won() ? 'yay' : 'happy', X.pick()) + card(12, ty + 19, dec, null, '#c2355f'); if (X.teach >= 1 || X.help) s += K.txt(21, ty + 22.500, d.n + ' hundredths', 4.600, '#ffffff', 'start'); V.set(s);
        }; sl = slurp(X, draw);
        return { draw: draw, point: function () { if (X.teach < 1 && !X.help || (d.n >= r.lo && d.n < r.hi)) return null; var v = r.lo - d.n; return [v >= 10 ? 89 : v > 0 ? 65 : v > -10 ? 41 : 17, 117]; }, miss: function () { sl.go(function () { if (d.n !== r.trap) X.say(d.n < r.lo ? 'Somebody is still hot and dusty. A bit further!' : 'Oops! Sunglasses full of slobber. Too far.'); }); }, win: function () { sl.go(function () { r.wet.forEach(function (t) { var p = spot(t); fx.boom(st, 'bubble', p[0], p[1], { n: 14 }); }); fx.boom(st, 'confetti', 50, 34, { n: 36 }); X.say('Ahh. The best shower in the whole hill.'); }); } };
      }
    }
  };
  var modeOf = function (o) { return o.pull != null ? 'pull' : o.cut != null ? 'cut' : o.ruler || o.stripes ? 'duel' : o.podium ? 'podium' : o.hide ? 'hide' : o.shower ? 'shower' : ''; };

  S.shell.add('anteateropen', function (spec) {
    court = COURTS[spec.court] ? spec.court : 'clay'; var M = function (G) { return MODES[G.r.m]; }, tell = function (v, r) { return typeof v === 'function' ? v(r) : v; };
    return K.build('anteateropen', spec, {
      picks: ['🎾', '🎀', '🌻', '🧢', '🍉', '🍩'], pickKey: 'hats', pickLabel: 'Your anteater wears this', lines: ['Pick something for your head!', 'Warm up that tongue. Tap 3 times!'], intro: 'Pick a hat for your anteater. Then warm up its tongue!',
      host: '🦜', hostLabel: 'The judge', emoji: '👅', done: 'What a tournament!', last: 'The final! You can do it.', askSize: 4.200, cheerAt: [50, 36],
      like: function (r) { return r.m + (r.mode || '') + (r.under ? 'under' : '') + (r.riv ? r.riv.length : ''); },
      read: function (o, name) { var m = modeOf(o); if (!m) fail('anteateropen', name + ' needs one of pull, cut, ruler, stripes, podium, hide, shower'); var r = MODES[m].read(o, function (t) { fail('anteateropen', name + ' ' + t); }); r.m = m; return r; },
      data: function (G) { return M(G).data(G.r); }, say: function (G) { return tell(M(G).say, G.r); }, ask: function (G) { return M(G).ask(G.r); }, action: function (G) { return tell(M(G).action, G); }, win: function (G) { return M(G).win(G.r); }, why: function (G) { return M(G).why(G.r); }, how: function (G) { return M(G).how(G.r); }, lesson: function (G) { return M(G).lesson(G.r); },
      tell: function (G, d) {   // what was really built. The slip has its own line (why)
        var r = G.r, b = r.b, m; if (M(G).trap(r, d)) return null;
        if (r.m === 'pull') { m = r.under ? r.riv[0] : max(r.riv); return d.n === m ? 'You both have ' + fr(m, b) + '. That is a tie.' : r.under ? d.n > m ? fr(d.n, b) + ' is more than ' + fr(m, b) + '. Grandma wants to win!' : fr(d.n, b) + ' is less, but more than one part less.' : d.n > m ? fr(d.n, b) + ' is more, but more than one part more.' : fr(d.n, b) + ' is less than ' + fr(m, b) + '. You need more parts.'; }
        if (r.m === 'cut') return 'You both have ' + fr(r.t, r.best) + '. Make your parts fatter.';
        if (r.m === 'duel') return d.medal !== 'who' + r.win ? 'Look where both tongues end. The other one reaches further.' : r.mode === 'ruler' ? r.marks[d.i] + ' marks do not fit both tongues. One ends between two marks.' : 'The stripes are not as many yet. Keep splitting.';
        if (r.m === 'podium') { m = r.right[0]; return d.got[m] === 'medal0' ? 'Gold is right! Now look at the other two.' : named(r, m) + ' is the longest. Who gets the gold?'; }
        if (r.m === 'hide') { m = r.right.filter(function (t) { return d.up.indexOf(r.ants.indexOf(t)) < 0; })[0]; return m ? m + ' is ' + cents(m) + ' hundredths. The tongue has ' + cents(r.len) + ', so it gets there.' : 'Some umbrellas are not needed. The tongue stops at ' + cents(r.len) + ' hundredths.'; }
        return d.n < r.lo ? 'You have ' + d.n + ' hundredths. Someone is still further away.' : d.n + ' hundredths is too far. Read the dry ants again.';
      },
      steps: function (G, slip) { return M(G).steps(G.r, slip); }, check: function (r, d) { return MODES[r.m].check(r, d); }, trap: function (r, d) { return MODES[r.m].trap(r, d); }, ready: function (r, d) { return MODES[r.m].ready ? MODES[r.m].ready(r, d) : d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 26, 100, 98, 3, true), n = 0, H;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 34, x: 50, y: 64, label: 'Your anteater', hand: [44, 74], onTap: function (k) { n = k; fx.boom(st, 'splash', 30 + k * 18, 64, { n: 14 + k * 6, colors: ['#ff9db5', '#ffd3df', '#ffffff'] }); if (k === 3) fx.shake(st, 0.6); } }); rub(X);
        H = M(X.G).scene(X, V); var draw = H.draw;
        H.draw = function () { if (X.started()) { draw(); return; } var s = ants(X, true); s += lane(66, 3) + tongue(X0 + 4, 66, n * 18, 18) + P.at(X0 + 4, 66, 1.250, eater(0, 0, MINE, n > 1 ? 'yay' : n ? 'wow' : 'happy', X.step() ? X.pick() : '')) + (n < 3 ? D.pic('🐜', 89, 62, 7) : ''); V.set(s); };
        var win = H.win; H.win = function () { win(); if (X.index === X.total - 1) fx.finale(X); }; return H;
      }
    });
  });
})();
