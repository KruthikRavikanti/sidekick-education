/* Sidekick game shell: moosemovie. Moose Movie Night: a tiny red car always has TEN moose in it, and some more come along. It sits on core.js, look.js, pieces.js.
     kind: 'shake', more: 4       10 in the car, 4 on the roof, one giant milkshake: a straw for every moose, a pack of ten or one by one. 14 is SEEN as a full row and 4 more.
                                  The trap (only 4, the ten in the car are forgotten) makes itself: ten moose jump out and dive in headfirst.
     kind: 'tow', n: 16           16 moose want to go, 10 fit in the car. Hook on a skateboard for each one that is left: 16 = 10 + 6.
                                  The trap (16 boards, the whole number again) makes itself: ten boards stay empty, and ducks take them.
     fix: true (both kinds)       the duck has done it already, and made the very slip: only straws for the roof, or a board for all 16. Put it right.
   Round keys: kind, more (1 to 9) or n (11 to 19), fix; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), decor (six emoji for his antlers), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#33202a', faces = 0, FUR = ['#a86b42', '#94593a', '#b87a4c'];
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
  var tween = function (X, ms, fn, then) { if (fx.calm) { fn(1); if (then) then(); return; } var t0 = 0, go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  // ---- antlers, 0, 0 is the top of the head, about 13 wide
  var horn = function (c) { var one = 'M1.200 0q2.200 -.4 2.600 -2.400q-.6 -2.600 .5 -2.800q1.100 .1 1.100 1.900q.4 -2.500 1.500 -2.300q1.100 .4 .2 2.700q1.300 -1.500 2 -.7q.6 1 -1.400 3q-1.900 1.900 -6.200 1.700z'; return D.path(one, c || '#e6c48f', 'stroke="#a87f45" stroke-width=".35"') + '<g transform="scale(-1 1)">' + D.path(one, c || '#e6c48f', 'stroke="#a87f45" stroke-width=".35"') + '</g>'; };
  // a moose. 0, 0 is where he sits, he is about 8 wide and 11 tall. o: mood calm wow yay cross slurp, i (which fur), body (false: only his head), hang (emoji on an antler)
  var moose = function (x, y, s, o) {
    o = o || {}; var c = FUR[(o.i || 0) % 3], d = P.dark(c, 0.300), g = P.grad([P.light(c, 0.250), c]), m = o.mood || 'calm', t = g.def;
    if (o.body !== false) t += D.path('M-3.600 0q-.8 -5.500 3.600 -5.700t3.600 5.700z', d) + D.oval(-1.900, -0.200, 1.300, 0.700, '#5b3524') + D.oval(1.900, -0.200, 1.300, 0.700, '#5b3524');
    t += '<g transform="translate(0 -9.200)">' + horn() + '</g>' + D.oval(-3.200, -7.700, 1.500, 0.800, d, 'transform="rotate(24 -3.200 -7.700)"') + D.oval(3.200, -7.700, 1.500, 0.800, d, 'transform="rotate(-24 3.200 -7.700)"') + D.path('M-2.500 -8.200q2.500 -2.300 5 0q.7 3.400 .5 4.500h-6q-.2 -1.100 .5 -4.500z', g.url) + D.oval(0, -3.300, 3.300, 2.200, P.light(c, 0.420));
    [-1.200, 1.200].forEach(function (e) { t += m === 'yay' || m === 'slurp' ? D.path('M' + (e - 0.700) + ' -6.600q.7 -1 1.400 0', 'none', 'stroke="' + INK + '" stroke-width=".5"') : D.circ(e, -6.800, m === 'wow' || m === 'cross' ? 1.050 : 0.900, '#ffffff') + D.circ(e, -6.700, m === 'wow' ? 0.450 : 0.550, INK) + (m === 'cross' ? D.line(e - 0.900, e < 0 ? -8.200 : -7.500, e + 0.900, e < 0 ? -7.500 : -8.200, INK, 0.450) : ''); });
    t += D.oval(-1.300, -3.700, 0.450, 0.600, d) + D.oval(1.300, -3.700, 0.450, 0.600, d) + (m === 'wow' || m === 'cross' ? D.oval(0, -2.050, 0.900, 0.600, '#6b2432') : D.path('M-1.300 -2.300q1.300 1 2.600 0', 'none', 'stroke="' + INK + '" stroke-width=".4"')); if (o.hang) t += D.pic(o.hang, 6.800, -11, 3.600);
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + t + '</g>');
  };
  // headfirst in the milkshake: only this is left to see
  var bottom = function (x, y, s, i, more) { var c = FUR[i % 3], d = P.dark(c, 0.250); return P.at(x, y, s, '<g ' + (more || '') + '>' + D.path('M-1.800 -4.500l-1.500 -4.300M1.800 -4.500l1.500 -4.300', 'none', 'stroke="' + d + '" stroke-width="1.400"') + D.oval(-3.500, -9.100, 1.100, 0.650, '#5b3524') + D.oval(3.500, -9.100, 1.100, 0.650, '#5b3524') + D.path('M-3.600 1q-1 -7 3.600 -7.200t3.600 7.200z', c) + D.circ(0, -5.600, 1, '#f2dcc0') + D.path('M-1 -3.300q1 .9 2 0', 'none', 'stroke="' + d + '" stroke-width=".4"') + '</g>'); };
  // ---- the tiny car. 0, 0 is the middle of the ground, it is 38 wide and 21 high. n: how many sit in it (0 to 10). o: hop, mood
  var car = function (x, y, s, n, o) {
    o = o || {}; var g = P.grad(['#ff8a72', '#e8413c', '#b92636']), t = g.def, i, m = o.mood || 'calm'; t += D.oval(0, 0.300, 19, 1.500, 'rgba(15,5,30,.35)');
    if (n > 0) [[-13.500, -12, -32], [15.500, -10.500, 38], [-6.500, -19.500, -14], [6, -19.800, 12]].forEach(function (q, k) { if (n > k * 2) t += '<g transform="translate(' + q[0] + ' ' + q[1] + ') rotate(' + q[2] + ') scale(.92)">' + horn() + '</g>'; });
    t += D.path('M-18.500 -4q-.8 -6.500 5 -7.200l3 -5.800q1.800 -3.200 5 -3.200h10.500q3.200 0 5 3.400l2.500 5.400q6.500 .8 6 7.400q-.2 1.500 -1.700 1.500h-33.600q-1.500 0 -1.700 -1.500z', g.url, 'stroke="#8c1a2b" stroke-width=".5"') + D.path('M-9 -11.400l2.500 -4.700q.9 -1.800 2.700 -1.800h2.300v6.500zM.6 -17.900h4.100q1.800 0 2.800 1.900l2.300 4.600h-9.200z', '#cdeefb', 'stroke="#8c1a2b" stroke-width=".5"');
    // squashed against the glass
    if (n > 0) { var id = 'mmc' + (faces += 1); t += '<clipPath id="' + id + '"><path d="M-9 -11.400l2.500 -4.700q.9 -1.800 2.700 -1.800h2.300v6.500zM.6 -17.900h4.100q1.800 0 2.800 1.900l2.300 4.600h-9.200z"/></clipPath><g clip-path="url(#' + id + ')">'; [[-6, -9.700], [-2.600, -10.300], [3, -9.500], [7, -9.900], [-4.500, -7.700]].forEach(function (q, k) { if (n > k * 2) t += moose(q[0], q[1], 0.720, { i: k, body: false, mood: m }); }); t += '</g>' + D.path('M-7.500 -12.500l2 -3.500M2 -12.500l2 -4', 'none', 'stroke="#ffffff" stroke-width=".7" opacity=".7"'); }
    // ten places, two rows of five: the ten in the car
    t += D.rect(-9.500, -10, 19, 7.600, '#fff6e4', 1.200, 'stroke="#8c1a2b" stroke-width=".4"'); for (i = 0; i < 10; i++) t += D.circ(-7.200 + (i % 5) * 3.600, -7.900 + Math.floor(i / 5) * 3.400, 1.250, i < n ? '#a86b42' : '#ffffff', 'stroke="#a86b42" stroke-width=".4"' + (i < n ? '' : ' stroke-dasharray=".7 .6"')) + (i < n ? D.circ(-7.600 + (i % 5) * 3.600, -8.100 + Math.floor(i / 5) * 3.400, 0.200, INK) + D.circ(-6.800 + (i % 5) * 3.600, -8.100 + Math.floor(i / 5) * 3.400, 0.200, INK) : '');
    t += D.circ(-12, -1.200, 3.500, '#2a2036') + D.circ(-12, -1.200, 1.600, '#d9dfea') + D.circ(12, -1.200, 3.500, '#2a2036') + D.circ(12, -1.200, 1.600, '#d9dfea') + D.oval(17.400, -7, 1.200, 1.600, '#fff2a8') + D.rect(-19.800, -5.500, 1.600, 2.400, '#d9dfea', 0.500);
    return P.at(x, y, s, '<g ' + (o.more || '') + '>' + t + '</g>');
  };
  var board = function (x, y, c) { return P.at(x, y, 1, D.circ(-1.900, -0.600, 0.800, '#ffffff', 'stroke="#2a2036" stroke-width=".3"') + D.circ(1.900, -0.600, 0.800, '#ffffff', 'stroke="#2a2036" stroke-width=".3"') + D.path('M-3.300 -2.900q.6 1.200 1.500 1.200h3.600q.9 0 1.500 -1.200', 'none', 'stroke="#2a2036" stroke-width="1.900"') + D.path('M-3.300 -2.900q.6 1.200 1.500 1.200h3.600q.9 0 1.500 -1.200', 'none', 'stroke="' + c + '" stroke-width="1.300"')); };
  var duck = function (x, y, s, more) { return P.at(x, y, s, '<g ' + (more || '') + '>' + D.pic('🦆', 0, -3.200, 7) + '</g>'); };

  K.look('moosemovie', { world: 'none|none|0||bubble|4', host: '🎬', fx: 'chomp',
    face: function (mood) { var id = 'mmf' + (faces += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#ffb27a"/><g clip-path="url(#' + id + ')">' + moose(50, 92, 5.300, { mood: mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'calm' }) + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; },
    art: function (p) {
      var T = p.T, t = p.top, s = '', i, g = P.grad(['#22306e', '#5a4a9c', '#e77f86', '#ffc48c']), f = P.grad(['#54618a', '#3a4468']); s += g.def + f.def + D.rect(0, 0, 100, T, g.url); for (i = 0; i < 30; i++) s += D.circ(p.rnd() * 100, p.rnd() * 26, 0.200 + p.rnd() * 0.400, '#fff8e0', 'opacity=".8"');
      // the big screen, and the hills with firs
      s += D.path('M0 ' + (t + 36) + 'Q22 ' + (t + 24) + ' 46 ' + (t + 33) + 'T100 ' + (t + 27) + 'V' + T + 'H0z', '#6b4a86'); [[4, 34, 1.100], [12, 33, 0.800], [45, 34, 0.900], [53, 34, 0.700], [97, 31, 1]].forEach(function (q) { s += P.pine(q[0], t + q[1], q[2], '#3d3a72'); });
      s += P.glow(76, t + 10, 34, '#fff3cf', 0.450) + D.rect(63, t + 20, 2, 18, '#2c2c52') + D.rect(87, t + 20, 2, 18, '#2c2c52') + D.rect(56, t - 5, 40, 27, '#2c2c52', 1.200) + D.rect(57.500, t - 3.500, 37, 24, '#fff6df', 0.600);
      s += D.path('M0 ' + (t + 39) + 'Q30 ' + (t + 34) + ' 60 ' + (t + 38) + 'T100 ' + (t + 36) + 'V' + T + 'H0z', f.url); for (i = 0; i < 9; i++) s += D.circ(3 + i * 12, t + 40 + (i % 3) * 1.200, 0.900, ['#ffd23f', '#ff8a72', '#8fe3ff'][i % 3], 'class="k-glow" style="animation-delay:-' + i * 0.3 + 's"'); s += D.path('M0 ' + (t + 38) + 'Q50 ' + (t + 46) + ' 100 ' + (t + 38), 'none', 'stroke="#2c2c52" stroke-width=".4"');
      return s;
    } });

  // the film on the big screen: a carrot and a potato in love. k 0 to 1
  var film = function (k) { var a = 66 + k * 6, b = 86 - k * 6; return D.rect(57.500, 23.700, 37, 23.800, '#fff6df', 0.600) + D.pic('🥕', a, 37, 11) + D.pic('🥔', b, 38, 10) + (k > 0.700 ? D.pic('❤️', 76, 29, 6, 'class="k-pop"') : '') + D.rect(57.500, 23.700, 37, 2.200, '#2c2c52') + D.rect(57.500, 45.300, 37, 2.200, '#2c2c52'); };

  // ------------------------------------------------------------------ ten in the car and some on the roof: one straw for each
  var shake = {
    read: function (o, no) { if (!int(o.more, 1, 9)) no('needs `more` from 1 to 9'); return { kind: 'shake', more: o.more, ans: 10 + o.more, trap: o.more, fix: o.fix === true }; },
    data: function (r) { return { t: 0, o: r.fix ? r.more : 0 }; }, action: 'Slurp!',
    say: function () { return 'Put in one straw for every moose.'; },
    ask: function (r) { return r.fix ? '10 in the car, ' + r.more + ' on the roof. Duck put in ' + r.more + (r.more === 1 ? ' straw' : ' straws') + '. Fix it!' : '10 moose in the car and ' + r.more + ' more on the roof. A straw for every moose!'; },
    win: function (r) { return 'Slurp! 10 and ' + r.more + ' more is ' + r.ans + '.'; },
    why: function (r) { return (r.more === 1 ? 'That is only the one on the roof.' : 'That is only the ' + r.more + ' on the roof.') + ' There are 10 in the car too!'; },
    tell: function (r, d) { var v = d.t * 10 + d.o; return v === r.trap ? null : v > r.ans ? 'Too many straws! Start with 10 and count on for the roof.' : 'Not every moose has a straw. Start with 10, then count on.'; },
    how: function () { return ['Every moose needs one straw.', { at: 1, say: 'Take a pack of 10, or one straw at a time.' }]; },
    lesson: function (r) { return r.fix ? ['The straws are for the roof. But the car has 10. Look at the dots.', { at: 1, say: 'A pack of 10 for the car! ' + r.more + ' and 10 is ' + r.ans + '.' }] : ['You can not see them all, but the car has 10. Look at the dots.', { at: 1, say: 'A pack of 10 for the car. Now count on for the roof.' }, { at: 1 + r.more, say: '10 and ' + r.more + ' more is ' + r.ans + '!' }]; },
    steps: function (r, slip) { return r.fix ? [slip ? { wait: 200 } : { tap: 'ten' }] : slip ? [{ tap: 'one', times: r.more }] : [{ tap: 'ten' }, { tap: 'one', times: r.more }]; },
    check: function (r, d) { return d.t * 10 + d.o === r.ans; }, trap: function (r, d) { return d.t * 10 + d.o === r.trap; }, ready: function (r, d) { return d.t + d.o > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, ph = 'sit', k = 0, run = 0, hist = r.fix ? new Array(r.more).fill(1) : [], slid = false, dn = null, CX = 23, CY = 96, fresh = 0;
      var tot = function () { return d.t * 10 + d.o; }, stop = function () { if (ph !== 'sit') { run += 1; ph = 'sit'; k = 0; } };
      var add = function (v) { stop(); if (tot() + v > 20) { sound('no'); X.say('The glass is full of straws!'); return; } if (v === 10) d.t += 1; else d.o += 1; hist.push(v); fresh = v; d.moved = true; sound(v === 10 ? 'ding' : 'pop'); fx.boom(st, 'splash', 74, 60, { n: v === 10 ? 24 : 8, colors: ['#ffc1d8', '#ffffff', '#ff9ec4'], size: v === 10 ? 1 : 0.600 }); if (X.teach >= 1 || X.help) fx.note(st, 74, 34, tot(), '#ffffff'); X.say(X.askFor()); };
      st.zone({ id: 'glass', x: 48, y: 34, w: 50, h: 63, look: 'ghost', layout: 'free', label: 'The giant milkshake', showLabel: false, onDrop: function (sp) { sp.home(); if (!X.won() && X.started() && !X.busy) { X.wave += 1; add(sp.value); X.draw(); } } });
      var straw = function (x, y, h, c, more) { return D.path('M' + x + ' ' + y + 'v' + -h + 'l1.700 -2.300', 'none', 'stroke="#ffffff" stroke-width="1.900"' + (more || '')) + D.path('M' + x + ' ' + y + 'v' + -h + 'l1.700 -2.300', 'none', 'stroke="' + c + '" stroke-width="1.500"' + (more || '')) + D.path('M' + x + ' ' + y + 'v' + -h, 'none', 'stroke="#ffffff" stroke-width="1.500" stroke-dasharray=".9 1.700" opacity=".75" style="stroke-linecap:butt"'); };
      [['ten', 10, 20, 32], ['one', 1, 53, 24]].forEach(function (z) {
        var i, b = ''; if (z[1] === 10) { for (i = 0; i < 10; i++) b += straw(-11 + i * 2.050, 4.500, 7.500, '#ff5d8a'); b += D.rect(-12.200, 0, 21, 1.900, '#ffd23f', 0.900) + K.txt(13, 2, '10', 4.800, INK); } else b += straw(-1, 4.500, 7.500, '#37a6e0') + K.txt(6, 2, '1', 4.800, INK);
        var sp = X.g(st.sprite({ id: z[0], html: '<svg viewBox="' + [-z[3] / 2, -7, z[3], 13].join(' ') + '" style="width:100%;height:100%;overflow:visible">' + D.rect(-z[3] / 2 + 0.300, -6.700, z[3] - 0.600, 12.400, 'rgba(255,252,242,.96)', 3, 'stroke="#e7a65c" stroke-width=".6"') + b + '</svg>', w: z[3], h: 13, x: z[2], y: 114, z: 14, drag: true, value: z[1], kind: 'straw', label: z[1] === 10 ? 'A pack of ten straws' : 'One straw', tap: function () { if (st.picked) st._pick(null); if (slid || X.won() || !X.started() || X.busy) return; X.wave += 1; add(z[1]); X.draw(); } }));
        sp.el.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; slid = false; }); sp.el.addEventListener('pointermove', function (e) { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 7) slid = true; });
      });
      X.key('undo', '↩', 84, 18, false, 'Take the last straws out', function () { stop(); if (!hist.length) { sound('no'); return; } if (hist.pop() === 10) d.t -= 1; else d.o -= 1; d.moved = hist.length > 0; fresh = 0; sound('tick'); }, 5.500, 114);
      var roof = function (i) { var rows = r.more <= 4 ? [r.more] : r.more <= 7 ? [4, r.more - 4] : [4, 3, r.more - 7], j = 0, a = i; while (a >= rows[j]) { a -= rows[j]; j += 1; } return [CX - 1 + (a - (rows[j] - 1) / 2) * 9.600, CY - 20 - j * 9.200]; };
      var at = function (i) { return i < 10 ? [54.500 + i * 4.050, 63] : [56.500 + (i - 10) * 4.050, 58.500]; };
      var paint = function () {
        var s = '', i, v = tot(), won = X.won(), help = X.help || won, miss = Math.max(0, r.ans - v), dive = ph === 'dive', slurp = ph === 'slurp' || dive || won && ph !== 'sit', lv = slurp ? Math.min(1, ph === 'slurp' ? k : 1) : 0;
        if (won && ph === 'after') s += film(k);
        // the giant glass, straws in two rows of ten: the back row first
        var g = P.grad(['#ffb3d1', '#ff86b4', '#f0689e']); s += g.def + D.oval(74, 98, 17, 1.800, 'rgba(15,5,30,.35)');
        for (i = v - 1; i >= 10; i--) { var q = at(i), sg = d.t < 2 || i - 10 >= 10; s += straw(q[0], q[1] + 3, 21, d.t === 2 ? '#ff5d8a' : '#37a6e0', fresh && i >= v - fresh && !fx.calm ? ' class="k-pop"' : ''); }
        for (i = Math.min(v, 10) - 1; i >= 0; i--) { q = at(i); s += straw(q[0], q[1] + 3, 16.500, d.t ? '#ff5d8a' : '#37a6e0', fresh && i >= v - fresh && !fx.calm ? ' class="k-pop"' : ''); } if (d.t) s += D.rect(53, 51.800, 39.500, 1.700, '#ffd23f', 0.800);
        var top = 61.500 + lv * 22; s += D.path('M50.500 58h47l-5.500 37q-.4 2.500 -3 2.500h-30q-2.600 0 -3 -2.500z', 'rgba(255,255,255,.3)', 'stroke="#ffffff" stroke-width="1"'); var wx = (top - 58) * 5.500 / 37; s += D.path('M' + (51.600 + wx) + ' ' + top + 'q5.500 -2.800 11 0t11 0 11 0 ' + (11.800 - wx * 2) + ' 0L' + 91 + ' 94.500q-.4 2 -2.600 2h-28.800q-2.200 0 -2.600 -2z', g.url) + D.path('M55.500 64l3.800 28', 'none', 'stroke="#ffffff" stroke-width="1.800" opacity=".55"'); if (!lv && !dive) s += D.pic('🍒', 92.500, 57.500, 7);
        s += D.rect(63, 78, 22, 11.500, '#fff6e4', 2, 'stroke="#e7a65c" stroke-width=".6"') + K.txt(74, 86.800, v || '?', 8.500, INK);
        // the car and the ones on the roof
        var ang = dive || (ph === 'slurp' && miss >= 10 && !d.t && k > 0.500), inside = dive && !d.t ? Math.max(0, 10 - miss) : 10, seen = d.t ? Math.max(0, v - 10) : v; s += car(CX, CY, 1, inside, { mood: won ? 'yay' : ang ? 'cross' : 'calm', more: ang && !dive ? 'class="k-shake" style="animation-iteration-count:infinite"' : won && ph === 'slurp' ? 'class="k-bob" style="animation-duration:.5s"' : '' });
        for (i = r.more - 1; i >= 0; i--) { q = roof(i); if (dive && d.t && i >= seen) continue; s += moose(q[0], q[1], 0.950, { i: i, mood: slurp && i < seen ? 'slurp' : dive ? 'wow' : 'calm', hang: i === 0 ? X.pick() : null }); }
        if (help && ph === 'sit') { s += D.circ(CX - 16, CY - 24, 5.200, '#ff2d55', 'stroke="#ffffff" stroke-width=".8"') + K.txt(CX - 16, CY - 22, 10, 5.600, '#ffffff'); for (i = 0; i < r.more; i++) { q = roof(i); s += D.circ(q[0] + 3.600, q[1] - 1.500, 2.500, '#37a6e0', 'stroke="#ffffff" stroke-width=".5"') + K.txt(q[0] + 3.600, q[1] - 0.200, 11 + i, 3.200, '#ffffff'); } }
        // everybody drinks: the roof first, then the car, one long straw for each
        if (slurp && !dive) for (i = 0; i < Math.min(v, r.ans); i++) { q = at(i < 10 ? i : i); var h = i < 10 ? 13.500 : 18, sx = q[0] + 1.700, sy = q[1] + 3 - h - 5.300 + 2.300, up = d.t ? i - 10 : i, on = up >= 0 && up < r.more ? roof(up) : null, m = on ? [on[0] + 0.500, on[1] - 2.300] : [CX - 6 + (d.t ? i : i - r.more) * 1.300, CY - 14]; if (k * 1.300 > i / Math.max(1, v)) s += D.path('M' + sx + ' ' + sy + 'Q' + (sx + m[0]) / 2 + ' ' + (Math.min(sy, m[1]) - 9 - (i % 4) * 2) + ' ' + m[0] + ' ' + m[1], 'none', 'stroke="' + (i < (d.t ? 10 : 0) ? '#ff5d8a' : '#37a6e0') + '" stroke-width=".9"'); }
        if (slurp && !dive && v > r.ans) for (i = 0; i < Math.min(5, v - r.ans); i++) s += duck(56 + i * 8.500, 47 - (i % 2) * 2, 0.900, 'class="k-bob"');
        if (dive) for (i = 0; i < Math.min(10, miss); i++) { var row = i < 5 ? 0 : 1, e = Math.max(0, Math.min(1, k * 2.200 - i * 0.110)), bx = 57 + (i % 5) * 8.600 + row * 3.500, by = 72 - row * 6.500; if (e >= 1) { if (row) continue; } else { if (e > 0) s += moose(CX + (bx - CX) * e, CY - 16 + (by - CY + 16) * e - Math.sin(e * Math.PI) * 34, 0.900, { i: i, mood: 'cross', body: true }); } }
        if (dive) for (var rw = 1; rw >= 0; rw--) for (i = rw * 5; i < Math.min(10, miss, rw * 5 + 5); i++) if (k * 2.200 - i * 0.110 >= 1) s += bottom(57 + (i % 5) * 8.600 + rw * 3.500, 76 - rw * 8.500, 1.150, i, 'class="k-bob" style="animation-duration:.6s;animation-delay:-' + i * 0.13 + 's"');
        V.set(s);
      };
      var go = function (ms, name, then) { var me = run += 1; ph = name; k = 0; fresh = 0; tween(X, ms, function (v) { if (me !== run) return; k = v; paint(); }, function () { if (me === run && then) then(me); }); };
      return { draw: paint,
        point: function () { var v = tot(); if (X.help) return v > r.ans ? [86, 121] : r.ans - v >= 10 ? [23, 120] : v < r.ans ? [56, 120] : null; return X.teach >= 1 && !d.moved ? [38, 120] : null; },
        miss: function () {
          var v = tot(), n = r.ans - v; sound('toot'); go(1100, 'slurp', function () { if (n > 0) { sound('no'); fx.shake(st, 1); X.say(n >= 10 ? 'What about us? 10 moose have no straw. In they go!' : n + ' moose ' + (n === 1 ? 'has' : 'have') + ' no straw. In they go!'); go(2600, 'dive'); X.sk.after(1100, function () { fx.boom(st, 'splash', 74, 62, { n: 44, size: 1.500, colors: ['#ffc1d8', '#ffffff', '#ff9ec4'] }); }); } else X.say('Straws left over? Here come the ducks!'); });
          X.later(6200, function () { stop(); X.say(X.askFor()); });
        },
        win: function () { sound('toot'); go(1700, 'slurp', function () { fx.shake(st, 0.800); fx.boom(st, 'bubble', CX, 60, { n: 20 }); fx.note(st, CX + 4, 50, 'BURP!', '#ffe27a'); X.say('Burp! ' + r.ans + ' happy moose. Movie time!'); go(1500, 'after'); }); if (X.solo && !X.demo) fx.finale(X, ['#ffd23f', '#ff86b4', '#8fe3ff']); } };
    }
  };

  // ------------------------------------------------------------------ ten fit in the car, the others need a skateboard
  var tow = {
    read: function (o, no) { if (!int(o.n, 11, 19)) no('needs `n` from 11 to 19'); return { kind: 'tow', n: o.n, ans: o.n - 10, trap: o.n, fix: o.fix === true }; },
    data: function (r) { return { b: r.fix ? r.n : 0 }; }, action: 'All aboard!',
    say: function () { return 'Pull out one board for each of the others.'; },
    ask: function (r) { return r.fix ? r.n + ' moose, and 10 fit in the car. Duck put out ' + r.n + ' boards. Fix it!' : r.n + ' moose want to go. 10 fit in the car. Boards for the others!'; },
    win: function (r) { return 'Toot toot! ' + r.n + ' = 10 + ' + r.ans + '.'; },
    why: function (r) { return 'The 10 in the car are part of the ' + r.n + '! Only the others need a board.'; },
    tell: function (r, d) { return d.b === r.trap ? null : d.b < r.ans ? 'Somebody has no board. 10 sit in the car. Count on up to ' + r.n + '.' : 'Some boards stay empty. 10 sit in the car. Count on up to ' + r.n + '.'; },
    how: function () { return ['The car takes 10 moose.', { at: 1, say: 'Pull along the road: a board for each of the others.' }]; },
    lesson: function (r) { return r.fix ? ['The 10 in the car need no board.', { at: 5, say: 'So take 10 boards away.' }, { at: 10, say: r.ans + (r.ans === 1 ? ' is' : ' are') + ' left. ' + r.n + ' = 10 + ' + r.ans + '!' }] : [r.n + ' is 10 and some more. The 10 go in the car.', { at: 1, say: 'Now count on from 10. One board is number 11.' }, { at: r.ans, say: 'Stop at ' + r.n + '. ' + r.n + ' = 10 + ' + r.ans + '!' }]; },
    steps: function (r, slip) { return r.fix ? [slip ? { wait: 200 } : { tap: 'less', times: 10 }] : [{ tap: 'more', times: slip ? r.trap : r.ans }]; },
    check: function (r, d) { return d.b === r.ans; }, trap: function (r, d) { return d.b === r.trap; }, ready: function (r, d) { return d.b > 0; },
    scene: function (X, V) {
      var r = X.r, d = X.d, st = X.stage, ph = 'sit', k = 0, run = 0, fresh = -1, L1 = 99, L2 = 75, BC = ['#ffd23f', '#5cc8ff', '#7be08a', '#ff9f5c', '#d79bff'];
      // the road: along the bottom to the left, round the bend and back to the right. u 0 is the first board after the car
      var road = function (u) { if (u <= 6) return [58 - u * 8, L1]; if (u < 8) { var a = (u - 6) / 2 * Math.PI; return [10 - Math.sin(a) * 3.500, (L1 + L2) / 2 + Math.cos(a) * (L1 - L2) / 2]; } return [10 + (u - 8) * 8, L2]; };
      var stop = function () { if (ph !== 'sit') { run += 1; ph = 'sit'; k = 0; } }, set = function (v) { if (v < 0 || v > 19) { sound('no'); return; } stop(); if (v > d.b) { fresh = v - 1; sound('pop'); var q = road(v - 1); fx.boom(st, 'dust', q[0], q[1], { n: 5 }); if (X.teach >= 1 || X.help) fx.note(st, q[0], q[1] - 9, v, '#ffffff'); } else { fresh = -1; sound('tick'); } d.b = v; d.moved = v > 0; };
      X.key('less', '− 🛹', 25, 38, false, 'One board less', function () { set(d.b - 1); }, 6.200, 115.500); X.key('more', '+ 🛹', 73, 46, true, 'One more board', function () { set(d.b + 1); }, 6.200, 115.500);
      K.touch(st, { x: 1, y: 64, w: 66, h: 41, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.b; }, want: function (x, y) { var best = 0, far = 1e9, i; for (i = 0; i < 19; i++) { var q = road(i), e = Math.hypot(q[0] - x, (q[1] - 3 - y)); if (e < far) { far = e; best = i + 1; } } if (x > 63 && y > 86) return 0; return Math.abs(best - d.b) > 7 && far > 6 ? d.b : best; }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      K.touch(st, { x: 67, y: 64, w: 32, h: 14, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.b; }, want: function (x) { return Math.max(9, Math.min(19, Math.round((x - 10) / 8) + 9)); }, set: function (v) { set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
      var wait = function (i) { var sp = Math.min(9.200, 88 / (r.n - 1)); return [50 + (i - (r.n - 1) / 2) * sp, 46.500 + (i % 2) * 2.600]; };
      var paint = function () {
        var s = '', i, q, won = X.won(), help = X.help || won, SZ = r.n > 15 ? 0.660 : 0.760, off = ph === 'go' ? k * k * 30 : 0, aboard = ph === 'sit' ? 0 : ph === 'in' ? k * (r.n + 1) : 99; if (won && ph === 'go') s += film(k);
        // the ones who want to go stand on the hill
        s += D.path('M0 51Q50 43 100 51V60H0z', '#6f7fae');
        // the road
        s += D.path('M66 ' + L1 + 'H9q-9 -12 0 -24H104', 'none', 'stroke="#39406a" stroke-width="9" style="stroke-linecap:butt"') + D.rect(60, L1 - 4.500, 44, 9, '#39406a') + D.path('M66 ' + (L1 + 0.500) + 'H9q-9 -12 0 -24H104M66 ' + (L1 + 0.500) + 'h38', 'none', 'stroke="#ffd98a" stroke-width=".5" stroke-dasharray="3 2.600"');
        s += D.rect(20, 54, 60, 9.600, '#fff6e4', 2.400, 'stroke="#e7a65c" stroke-width=".7"') + K.txt(50, 61.300, r.n + ' = 10 + ' + (d.b || '?'), 7, INK);
        for (i = d.b - 1; i >= 0; i--) { q = road(i - off); if (q[0] > 112) continue; s += D.line(q[0] + (q[1] > 90 ? 4 : -4), q[1] - 1.800, q[0] + (q[1] > 90 ? 5.200 : -5.200), q[1] - 1.800, '#ffffff', 0.400) + (i === fresh && ph === 'sit' && !fx.calm ? '<g class="k-pop">' + board(q[0], q[1], BC[i % 5]) + '</g>' : board(q[0], q[1], BC[i % 5])); if (help && ph === 'sit') s += K.txt(q[0], q[1] + 3.800, 11 + i, 3.500, 11 + i > r.n ? '#ff8a8a' : '#ffffff'); else if (X.teach >= 1 && ph === 'sit') s += K.txt(q[0], q[1] + 3.800, i + 1, 3.500, '#ffffff'); }
        var cx = 80 + off * 8.600, inn = Math.max(0, Math.min(10, Math.floor(aboard))); s += car(cx, L1 + 1, 0.880, inn, { mood: ph === 'sit' ? 'calm' : 'yay', more: ph === 'in' && inn < 10 ? 'class="k-shake" style="animation-iteration-count:infinite"' : '' });
        for (i = 0; i < r.n; i++) {
          var e = Math.max(0, Math.min(1, aboard - i)), w = wait(i), to = i < 10 ? [cx, L1 - 12] : i - 10 < d.b ? road(i - 10 - off) : null; if (to && i >= 10) to = [to[0], to[1] - 2]; if (e >= 1 && i < 10) continue; if (!to || e <= 0) { s += moose(w[0], w[1] + 2, SZ, { i: i, mood: ph === 'ducks' || ph === 'left' ? 'wow' : won ? 'yay' : 'calm', hang: i === 0 ? X.pick() : null, more: ph === 'sit' ? '' : 'class="k-bob"' }); continue; } if (to[0] > 112) continue;
          s += moose(w[0] + (to[0] - w[0]) * e, w[1] + (to[1] - w[1]) * e - Math.sin(e * Math.PI) * 14, SZ, { i: i, mood: e < 1 ? 'wow' : 'yay' });
        }
        if (ph === 'ducks') for (i = r.ans; i < d.b; i++) { var z = Math.max(0, Math.min(1, k * 1.800 - (i - r.ans) * 0.070)); q = road(i); if (z > 0) s += duck(q[0], q[1] - 1.400 - (1 - z) * 40, 0.820, z >= 1 ? 'class="k-bob" style="animation-duration:.7s;animation-delay:-' + i * 0.1 + 's"' : ''); }
        // at the movie: the same crowd, now in front of the screen
        if (won && ph === 'go' && k > 0.720) for (i = 0; i < r.n; i++) { w = wait(i); s += moose(w[0], w[1] + 34, SZ, { i: i, mood: 'yay', hang: i === 0 ? X.pick() : null, more: 'class="k-bob" style="animation-delay:-' + i * 0.21 + 's"' }); }
        V.set(s);
      };
      var go = function (ms, name, then) { var me = run += 1; ph = name; k = 0; fresh = -1; tween(X, ms, function (v) { if (me !== run) return; k = v; paint(); }, function () { if (me === run && then) then(me); }); };
      return { draw: paint,
        point: function () { if (X.help) return d.b < r.ans ? [76, 122] : d.b > r.ans ? [28, 122] : null; return X.teach >= 1 && !d.moved ? [76, 122] : null; },
        miss: function () { var b = d.b; sound('toot'); go(2300, 'in', function () { sound('no'); if (b > r.ans) { X.say(b - r.ans === 1 ? 'One empty board! A duck takes it.' : b - r.ans + ' empty boards! The ducks take them.'); go(2200, 'ducks'); for (var i = 0; i < 4; i++) X.sk.after(300 + i * 260, function () { sound('toot'); }); } else { X.say(r.ans - b === 1 ? 'One moose has no board. Wait for me!' : r.ans - b + ' moose have no board. Wait for us!'); go(2200, 'left'); } }); X.later(6400, function () { stop(); X.say(X.askFor()); }); },
        win: function () { sound('toot'); go(2300, 'in', function () { fx.boom(st, 'confetti', 50, 70, { n: 40 }); X.say('Everybody is in. Off to the movie!'); go(2600, 'go'); }); if (X.solo && !X.demo) X.sk.after(2600, function () { fx.finale(X, ['#ffd23f', '#ff86b4', '#8fe3ff']); }); } };
    }
  };
  var KIND = { shake: shake, tow: tow };

  S.shell.add('moosemovie', function (spec) {
    var M = function (G) { return KIND[G.r.kind]; };
    return K.build('moosemovie', spec, {
      picks: ['🧦', '🎀', '🍩', '🔔', '🍁', '🧣'], pickKey: 'decor', pickLabel: 'This hangs on his antlers', lines: ['What hangs on his antlers?', 'Honk his nose 3 times!'], intro: 'Pick something for his antlers.',
      host: '🎬', hostLabel: 'Morris the moose', emoji: '🎬', done: 'What a movie night!', last: 'Last one. You can do it!', askSize: 4.200, cheerAt: [30, 32], finale: 4800, height: 124,
      read: function (o, name) { var no = function (t) { fail('moosemovie', name + ' ' + t); }; if (!KIND[o.kind]) no('needs `kind`: shake or tow'); return KIND[o.kind].read(o, no); },
      data: function (G) { return M(G).data(G.r); }, say: function (G) { return M(G).say(G.r); }, ask: function (G) { return M(G).ask(G.r); }, action: function (G) { return M(G).action; }, win: function (G) { return M(G).win(G.r); }, why: function (G) { return M(G).why(G.r); }, tell: function (G, d) { return M(G).tell(G.r, d); },
      how: function (G) { return M(G).how(G.r); }, lesson: function (G) { return M(G).lesson(G.r); }, steps: function (G, slip) { return M(G).steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var V = K.view(X, 0, 23, 100, 84, 3), st = X.stage, sync = null, toy = function (n) { return '<svg viewBox="-10 -16 20 17" style="width:100%;height:100%;overflow:visible">' + moose(0, 0, 1 + n * 0.040, { mood: n === 0 ? 'calm' : n === 2 ? 'wow' : 'yay', hang: n < 0 ? null : X.pick() }) + (n > 0 ? D.circ(0, -3.700, 1.500, '#ff3d52', 'opacity=".75"') : '') + '</svg>'; };
        if (X.gate) { X.play({ html: toy(0), w: 60, h: 51, x: 50, y: 68, hand: [54, 82], label: 'Honk his nose', onTap: function (n, sp) { sp.set({ html: toy(n), w: 60, h: 51 }); sound('toot'); fx.boom(st, 'star', 50, 80, { n: 8 + n * 6 }); X.say(['', 'Honk!', 'HONK!', 'Everybody in the car!'][n]); } }); var idle = K.view(X, 20, 42.500, 60, 51, 4, true); sync = function () { idle.set(X.step() === 0 ? '<svg x="20" y="42.500" width="60" height="51" viewBox="-10 -16 20 17" overflow="visible">' + moose(0, 0, 1, {}) + '</svg>' : ''); }; }
        var h = KIND[X.r.kind].scene(X, V), dr = h.draw; if (X.r.fix) X.sk.after(80, function () { X.draw(); st.changed(); }); h.draw = function () { if (sync) sync(); if (X.started()) dr(); }; return h;
      }
    });
  });
})();
