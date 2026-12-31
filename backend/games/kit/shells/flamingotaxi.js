/* Sidekick game shell: flamingotaxi. Flamingo Taxi: two flamingos carry the Frog King on two poles, and the two poles are an equals sign. It sits on core.js,
   look.js, pieces.js. A flamingo is exactly as tall as its side of the equation, drawn to scale. Same height: his soup stays in the bowl. If not, he slides off.
     kind: 'line', first: '3 × 8', op: '− 6', letter: 'c'      a story of two steps. Hang the signs in a row: 3 × 8 − 6 = c. Also on the shelf: = 24, + 6.
                                                 first is a + b, a − b, a × b or a ÷ b, op is + or − a number, every number up to 60.
                                                 The trap makes itself: 3 × 8 = 24 − 6 = c, where a 24 and an 18 carry the same poles
       done: true                                somebody else hung 3 × 8 = 24 − 6 = c already. The child takes signs back and mends it (say who in the ask)
     kind: 'about', sum: '198 + 305', easy: '200 + 300', about: 500, step: 100, max: 1000, claims: [803, 503, 500]     pull the flamingo up to an easy guess, then seat
                                                 a frog in every taxi that will only wobble (near the guess, within half a step). At least one claim is near but not
                                                 the guess itself. The trap makes itself: only the claim that is the guess, digit for digit, gets a frog
   Round keys: kind, the keys above, and an ask that tells the story; teach, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), soups (six emoji), sky ('morning' or 'evening'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#4a2340', WATER = 86, sky = 'morning', serial = 0;
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; }, com = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
  var SKIES = { morning: ['#4fc3d9', '#a9e6e2', '#fff1cf', '#38b6b0', '#1f8f98', '#ffd9a0'], evening: ['#5a3f9e', '#e0698f', '#ffc48a', '#8a5fb8', '#5b3f95', '#ffb07a'] };
  // 3 × 8 − 6, 807 − 2 × 98: times and divide first, then from the left
  var work = function (t) { var m = String(t).split(/\s+/), n = [+m[0]], i; for (i = 1; i < m.length; i += 2) { var o = m[i], v = +m[i + 1]; if (o === '×') n[n.length - 1] *= v; else if (o === '÷') n[n.length - 1] /= v; else n.push(o === '−' ? -v : v); } return n.reduce(function (a, b) { return a + b; }, 0); };

  // ---- a flamingo. (x, y) is where the feet stand, h how high its back is, dir 1 looks right. s only makes the body smaller, never the height
  var bird = function (x, y, h, s, dir, mood, o) {
    o = o || {}; var b = P.grad(['#ffc2d6', '#ff8db3', '#ee5f92'], 'ball'), t = b.def, wow = mood === 'wow', yay = mood === 'yay', leg = Math.max(0, h - 3.500 * s);
    t += D.path('M' + -1.200 * s + ' 0V' + f2(-leg) + 'M' + 1.600 * s + ' 0V' + f2(-leg), 'none', 'stroke="#e8548a" stroke-width="' + f2(0.800 * s) + '"'); if (leg > 9) t += D.circ(-1.200 * s, -leg * 0.480, 0.900 * s, '#e8548a') + D.circ(1.600 * s, -leg * 0.480, 0.900 * s, '#e8548a');
    if (o.show) t = t.replace(b.def, ''); var body = D.path('M-6.500 1.500q-1.500 -1.500 -2.500 -4.500 3.500 1.200 5 1 2.500 -1.800 6 -1.500 4.500 .5 4.500 4 -.3 3.800 -5.500 4 -5.200 0 -7.500 -3z', b.url) + D.path('M-4.500 .8q2.600 -1.800 6 -.6 -1.600 3.200 -6 .6z', '#ffffff', 'opacity=".35"');
    body += D.path('M4.500 1.500q4.500 -1 3 -5.500 -1.400 -4.200 .8 -6.500', 'none', 'stroke="#ff8db3" stroke-width="2.200"') + D.circ(8.700, -11, 2.500, b.url) + D.path('M10.600 -12q3.200 .2 3.200 2.300 0 1.700 -1.500 2.300 .1 -2 -2 -2.500z', '#fff4e0') + D.path('M13.600 -10.300q.6 1.900 -1.300 2.900l-.5 -1.600z', '#3a2038');
    body += D.circ(9.300, -11.500, wow ? 1.200 : 0.950, '#ffffff') + (yay ? D.path('M8.600 -11.300q.7 -.9 1.400 0', 'none', 'stroke="#3a2038" stroke-width=".45"') : D.circ(9.500, -11.500, wow ? 0.450 : 0.600, '#3a2038')) + D.path('M6.400 -12.600q2.300 -2.600 4.700 -.2l1.700 .6 -.4 .7q-3 -1 -6 0z', '#ffd23f') + [0, 1, 2].map(function (k) { return D.rect(6.900 + k * 1.500, -12.700, 0.750, 0.750, '#3a2038'); }).join('');
    return b.def + P.at(x, y, 1, '<g ' + (o.more || '') + '><g transform="scale(' + dir + ' 1)">' + t.replace(b.def, '') + '<g transform="translate(0 ' + f2(-h + 1.500 * s) + ') scale(' + s + ')">' + body + '</g></g></g>');
  };
  // ---- the two poles from one back to the other, and the king in his chair in the middle. off: how far he has slid down (0 to 1)
  var poles = function (a, b, w) { var s = ''; [0, 2.300 * w].forEach(function (k) { s += D.line(a[0], a[1] - 0.500 + k, b[0], b[1] - 0.500 + k, '#8a4a1e', 1.500 * w) + D.line(a[0], a[1] - 0.700 + k, b[0], b[1] - 0.700 + k, '#ffd23f', 0.900 * w); }); return s; };
  var chair = function (a, b, s, who, more) {
    var x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, g = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, i, t = D.rect(-5.500, -2, 11, 2.200, '#c0325a', 0.800) + D.line(-5, -2, -5, -11.500, '#ffd23f', 0.700) + D.line(5, -2, 5, -11.500, '#ffd23f', 0.700) + (who || '') + D.path('M-7 -11.200q7 -7 14 0z', '#7a3fa0');
    for (i = 0; i < 5; i++) t += D.circ(-5.600 + i * 2.800, -11, 1.100, i % 2 ? '#ffd23f' : '#ffffff'); return '<g transform="translate(' + f2(x) + ' ' + f2(y - 0.600) + ') rotate(' + f2(g) + ') scale(' + s + ')"><g ' + (more || '') + '>' + t + '</g></g>';
  };
  var king = function (soup, wow) { return D.pic('🐸', 0, -5, 6.500) + D.pic('👑', 0, -9, 3.600) + (soup ? D.pic(soup, 3.300, -2.600, 3.800) : ''); };
  var wet = function (x, y, s, soup, more) { return P.at(x, y, s, '<g ' + (more || '') + '>' + D.pic('🐸', 0, -2, 9) + '<g transform="rotate(168 0 -7)">' + D.pic(soup, 0, -6.500, 6) + '</g>' + D.oval(0, 2.400, 7, 1.500, '#ffffff', 'opacity=".75"') + '</g>'); };

  K.look('flamingotaxi', { world: 'none|none|0||pluck|2', host: '🦩', fx: 'whoosh', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="#c9f1ee"/>' + P.at(38, 92, 5, bird(0, 0, 9, 1, 1, mood === 'oh' ? 'wow' : mood === 'yay' ? 'yay' : 'happy')) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, c = SKIES[sky], g = P.grad([c[0], c[1], c[2]]), h = t + 74, s = g.def + D.rect(0, 0, 100, T, g.url), i; s += P.sun(76, 12, 5, c[5]) + P.cloud(24, 9, 0.900) + P.cloud(52, 17, 0.700);
    // a palace on the far shore
    var far = sky === 'morning' ? '#7fcfc9' : '#b0628f', near = sky === 'morning' ? '#5dbbb3' : '#8f4b86'; [[14, 10, 26], [30, 14, 36], [50, 20, 44], [70, 14, 36], [86, 10, 26]].forEach(function (q, k) { s += D.rect(q[0] - q[1] / 2, h - q[2], q[1], q[2], k % 2 ? near : far) + D.path('M' + (q[0] - q[1] * 0.560) + ' ' + (h - q[2]) + 'q-2 -' + q[1] * 0.700 + ' ' + q[1] * 0.560 + ' -' + q[1] * 1.050 + 'q' + (q[1] * 0.560 + 2) + ' ' + q[1] * 0.350 + ' ' + q[1] * 0.560 + ' ' + q[1] * 1.050 + 'z', k % 2 ? near : far) + D.line(q[0], h - q[2] - q[1], q[0], h - q[2] - q[1] - 4, k % 2 ? near : far, 0.700); for (i = 0; i < 2; i++) s += D.path('M' + (q[0] - 1.200) + ' ' + (h - q[2] + 8 + i * 9) + 'v-3q1.200 -2 2.400 0v3z', '#fff1cf', 'opacity=".7"'); });
    s += D.pic('🌴', 5, h - 10, 24) + D.pic('🌴', 96, h - 9, 22) + D.path('M0 ' + (h - 1) + 'Q50 ' + (h - 4) + ' 100 ' + (h - 1) + 'V' + (h + 4) + 'H0z', '#f4d9a0') + P.water(0, h + 1, 100, T, c[3]) + D.rect(0, t + 100, 100, T, c[4], 0, 'opacity=".55"'); for (i = 0; i < 9; i++) s += D.oval((i * 41 + 12) % 100, h + 7 + (i * 5) % 18, 5, 0.350, '#ffffff', 'opacity=".4"'); return s;
  } });
  var pads = function (X) { var s = '', i; for (i = 0; i < (X.memo.pads || 0); i++) s += D.oval(6 + i * 22, 80.500 - (i % 2) * 1.500, 5, 1.400, '#4fae5c') + D.pic('🪷', 6 + i * 22, 77.800 - (i % 2) * 1.500, 6, 'class="k-bob"'); return s; };

  var KIND = {}, REST = 9;
  // -------------------------------------------------------------------- 3 × 8 − 6 = c, not 3 × 8 = 24 − 6 = c
  KIND.line = {
    read: function (r, o, no) { if (!/^\d+ [+−×÷] \d+$/.test(o.first || '') || !/^[+−] \d+$/.test(o.op || '') || !/^[a-z]$/.test(o.letter || '')) no('needs `first` like "3 × 8", `op` like "− 6" and a one-letter `letter`'); r.first = o.first; r.op = o.op; r.letter = o.letter; r.mid = work(o.first); r.ans = work(o.first + ' ' + o.op); r.flip = (o.op.charAt(0) === '−' ? '+' : '−') + o.op.slice(1); if (!int(r.mid, 2, 60) || !int(r.ans, 2, 60)) no('needs whole numbers from 2 to 60 at every step'); if (!o.ask) no('needs an `ask` that tells the story');
      r.signs = { first: r.first, op: r.op, flip: r.flip, mid: '= ' + r.mid, end: '= ' + r.letter }; r.shelf = K.mix(['first', 'op', 'flip', 'mid', 'end'], r.first + r.op); if (r.shelf[0] === 'first') r.shelf.push(r.shelf.shift()); r.full = r.first + ' ' + r.op + ' = ' + r.letter; r.done = !!o.done; },
    data: function (r) { return { line: r.done ? ['first', 'mid', 'op', 'end'] : [] }; }, say: function (r) { return r.done ? 'Take signs back with ↩. Then hang one line for the whole story.' : 'Pull the signs into one line for the whole story. Then they walk!'; }, ask: function () { return ''; }, action: 'Taxi, walk!',
    win: function (r) { return r.full + '. Both sides are ' + r.ans + '.'; }, why: function (r) { return r.first + ' is ' + r.mid + ', but ' + r.mid + ' ' + r.op + ' is ' + r.ans + '. An = needs the same on both sides!'; },
    tell: function (r, d) { var t = d.line.join(); if (t === 'first,mid,op,end') return null; if (t.indexOf('flip') >= 0) return 'Read the story again. Do they get more, or fewer?'; if (t === 'first,end') return r.letter + ' is what the story asks at the very end. One part is still on the shelf.'; return 'Leave out the = ' + r.mid + '. One line, one = sign.'; },
    how: function () { return ['Hang what happens first. Then what happens next.', { at: 2, say: 'The = comes only once, before the letter.' }]; },
    lesson: function (r) { return ['First: ' + r.first + '. Do not work it out yet.', { at: 1, say: 'The story goes on: ' + r.op + '. It hangs on the same side.' }, { at: 2, say: 'Now =, and the letter. Both sides are ' + r.ans + '.' }]; },
    steps: function (r, slip) { if (r.done) return [{ tap: 'undo', times: slip ? 1 : 3 }].concat((slip ? ['end'] : ['op', 'end']).map(function (k) { return { drag: 's_' + k, to: 'lagoon' }; })); return (slip ? ['first', 'mid', 'op', 'end'] : ['first', 'op', 'end']).map(function (k) { return { drag: 's_' + k, to: 'lagoon' }; }); },
    check: function (r, d) { return d.line.join() === 'first,op,end'; }, trap: function (r, d) { return d.line.join() === 'first,mid,op,end'; }, ready: function (r, d) { return d.line.length > 1 && d.line[d.line.length - 1] === 'end'; }
  };
  // the sides between the = signs: what is written there and how much it is
  var sides = function (r, line) { var out = []; line.forEach(function (k) { var last = out[out.length - 1]; if (k === 'first') out.push({ t: r.first, v: r.mid }); else if (k === 'mid') out.push({ t: String(r.mid), v: r.mid }); else if (k === 'end') out.push({ t: r.letter, v: last.v, p: true }); else { last.t += ' ' + r.signs[k]; last.v += +(r.signs[k].replace('−', '-').replace('+', '').replace(' ', '')); } }); return out; };
  // -------------------------------------------------------------------- near the guess is good enough
  KIND.about = {
    read: function (r, o, no) { r.sum = o.sum; r.easy = o.easy; r.ans = work(o.sum || ''); r.about = o.about; r.step = o.step; r.max = o.max; r.claims = o.claims; if (!int(r.ans, 1, 1000) || work(o.easy || '') !== o.about) no('needs `sum` and `easy` like "198 + 305" and "200 + 300", with `about` the easy sum'); if (!int(o.step, 5, 200) || !int(o.max, 50, 1000) || o.max / o.step > 12 || o.about % o.step || Math.abs(r.ans - o.about) > o.step / 2) no('needs a `step` and a `max` (12 steps at most) that fit `about`'); if (!Array.isArray(o.claims) || o.claims.length !== 3 || !o.claims.every(function (c) { return int(c, 1, r.max); })) no('needs three `claims` up to max');
      r.near = o.claims.map(function (c) { return Math.abs(c - r.about) <= r.step / 2; }); r.same = o.claims.map(function (c) { return c === r.about; }); if (r.near.join() === r.same.join()) no('needs a claim that is near the guess, but not the guess itself'); },
    data: function () { return { g: 0, on: [false, false, false] }; }, say: 'Pull up to an easy guess. Then seat a frog where it will only wobble.', ask: function (r) { return r.sum + '. Who is near?'; }, action: 'Taxis, up!',
    win: function (r) { return 'About ' + com(r.about) + '. The true answer is ' + com(r.ans) + ', and that is near.'; }, why: function (r) { return 'A guess is not the answer. ' + com(r.claims.filter(function (c, i) { return r.near[i] && !r.same[i]; })[0]) + ' is near ' + com(r.about) + ', so it could be right.'; },
    tell: function (r, d) { var i, bad; if (Math.abs(d.g - r.ans) > r.step / 2 && d.g !== r.about) return 'Guess with easy numbers: ' + r.easy + '.'; if (d.on.join() === r.same.join()) return null; bad = -1; for (i = 0; i < 3; i++) if (d.on[i] && !r.near[i]) bad = i; if (bad >= 0) return com(r.claims[bad]) + ' is far from ' + com(r.about) + '. That taxi tips over.'; return 'Somebody near ' + com(r.about) + ' still waits for a frog.'; },
    how: function (r) { return ['Make the numbers easy. Pull up to about ' + com(r.about) + '.', { at: r.about / r.step, say: 'Near the guess? Give that taxi a frog.' }]; },
    lesson: function (r) { var n = r.about / r.step, c = r.claims.filter(function (q, i) { return r.near[i] && !r.same[i]; })[0]; return ['Easy numbers first: ' + r.easy + ' is ' + com(r.about) + '.', { at: n, say: com(c) + ' is not ' + com(r.about) + ', but it is near. So it could be right.' }, { at: n + r.near.filter(Boolean).length, say: 'Far away can not be right.' }]; },
    steps: function (r, slip) { var out = [{ tap: 'up', times: r.about / r.step }]; (slip ? r.same : r.near).forEach(function (v, i) { if (v) out.push({ tap: 'hop' + i }); }); return out; },
    check: function (r, d) { return Math.abs(d.g - r.about) < 1 && d.on.join() === r.near.join(); }, trap: function (r, d) { return d.g === r.about && d.on.join() === r.same.join(); }, ready: function (r, d) { return d.g > 0; }
  };

  S.shell.add('flamingotaxi', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'morning'; var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('flamingotaxi', spec, {
      picks: ['🍜', '🥣', '🍝', '🍲', '🍵', '🍦'], pickKey: 'soups', pickLabel: 'The king eats this on the way', lines: ['What does the king eat on the way?', 'Get up, birds! Tap 3 times.'], intro: 'Pick lunch for the Frog King. Then wake the flamingos!', pickY: 106,
      host: '🦩', hostLabel: 'The driver', emoji: '🦩', done: 'The king arrived, and the soup is still warm!', last: 'Last ride. You can do it!', askSize: 4, cheerAt: [50, 34],
      read: function (o, nm) { var no = function (t) { fail('flamingotaxi', nm + ' ' + t); }, r = { kind: o.kind }; if (!KIND[o.kind]) no('needs `kind`: line or about'); KIND[o.kind].read(r, o, no); return r; },
      like: function (r) { return r.kind + (r.done ? ' done' : ''); }, height: function (G) { return G.r.kind === 'line' ? 126 : 121; }, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var toy = function (k) { var a = [10, 24, 24, 34][k], b = [10, 10, 30, 34][k]; return '<svg viewBox="-36 -52 72 60" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + bird(-21, 4, a, 1.150, -1, k === 3 ? 'yay' : 'wow') + bird(21, 4, b, 1.150, 1, k === 3 ? 'yay' : 'wow') + poles([-21, 4 - a], [21, 4 - b], 1) + chair([-21, 4 - a], [21, 4 - b], 1.150, king(X.pick())) + D.oval(-21, 4.500, 9, 1.600, '#ffffff', 'opacity=".6"') + D.oval(21, 4.500, 9, 1.600, '#ffffff', 'opacity=".6"') + '</svg>'; };
        X.play({ html: toy(0), w: 84, h: 70, x: 50, y: 62, label: 'The taxi', hand: [58, 76], onTap: function (k, sp) { sp.set({ html: toy(k), w: 84, h: 70 }); fx.boom(X.stage, 'splash', k === 1 ? 26 : 74, 88, { n: 12 }); } });
        var V0 = K.view(X, 0, 24, 100, 96, 3, true), sc = X.r.kind === 'line' ? line(X) : about(X), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? P.at(50, 88, 1, bird(-27, 0, 30, 1.200, -1, 'happy') + bird(27, 0, 30, 1.200, 1, 'happy') + poles([-27, -30], [27, -30], 1.200) + chair([-27, -30], [27, -30], 1.400, king('🍜'), 'class="k-bob"')) : ''); if (X.step() === 2) draw(); };
        sc.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 84, h: 70 }); }; return sc;
      }
    });
  });
  // the birds stand up and lie down softly. want() gives the heights, paint draws them
  var riser = function (st, want, paint) { var h = want().slice(), on = false; var me = { h: function () { return h; }, go: function () { var w = want(); while (h.length < w.length) h.push(REST); h.length = w.length; if (fx.calm) { h = w.slice(); return; } if (on) return; on = true; window.requestAnimationFrame(function go() { if (!st.el.isConnected) { on = false; return; } var t = want(), more = false; while (h.length < t.length) h.push(REST); h.length = t.length; h = h.map(function (v, i) { var q = v + (t[i] - v) * 0.140; if (Math.abs(t[i] - q) < 0.080) return t[i]; more = true; return q; }); if (more) window.requestAnimationFrame(go); else on = false; paint(); }); } }; return me; };

  // ==================================================================== one line for the whole story
  function line(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 78, 3), show = false, slid = 0, sp = {}, U = 42 / Math.max(r.mid, r.ans, 12), home = {};
    var tidy = function () { show = false; slid = 0; }, stand = function () { return show || X.won() || X.demo; };
    var want = function () { return sides(r, d.line).map(function (q) { return stand() ? Math.max(6, q.v * U) : REST; }); }, up = riser(st, want, function () { paint(); });
    var hang = function (k) { return function () {
      tidy(); if (d.line.indexOf(k) >= 0) return; var last = d.line[d.line.length - 1];
      if (!d.line.length && k !== 'first') { sound('no'); X.say(k === 'op' || k === 'flip' ? 'Start with what happens first.' : 'An = needs something on its left side.'); return; } if (last === 'end') { sound('no'); X.say('The letter is the end of the line.'); return; } if (k === 'first' && d.line.length) return;
      d.line = d.line.concat([k]); d.moved = true; sound('chop'); var n = sides(r, d.line).length; fx.boom(st, 'splash', X_(n - 1, Math.max(2, n)), WATER + 2, { n: 16 }); X.say(X.askFor());
    }; };
    st.zone({ id: 'lagoon', x: 2, y: 32, w: 96, h: 68, look: 'ghost', layout: 'free', label: 'The lagoon', showLabel: false, onDrop: function (q) { q.home(); X.act(hang(q.value))(q); } });
    // the shelf: wooden signs in two rows
    var W = { first: 30, op: 21, flip: 21, mid: 24, end: 21 }, rows = [r.shelf.slice(0, 3), r.shelf.slice(3)]; rows.forEach(function (row, j) { var tot = row.reduce(function (a, k) { return a + W[k] + 3; }, -3), x = (j ? 57 : 50) - tot / 2; row.forEach(function (k) { var eq = k === 'mid' || k === 'end'; home[k] = [x + W[k] / 2, j ? 119 : 107]; sp[k] = X.g(st.sprite({ id: 's_' + k, html: '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;border-radius:2cqw;background:linear-gradient(' + (eq ? '#ffe27a,#f5b52e' : '#f3cf9a,#d29a5c') + ');border:.5cqw solid ' + (eq ? '#a8700e' : '#8a5a2e') + ';box-shadow:0 .9cqw 0 ' + (eq ? '#a8700e' : '#8a5a2e') + ';font:700 5.6cqw/1 Fredoka,sans-serif;color:' + INK + ';white-space:nowrap">' + r.signs[k] + '</div>', w: W[k], h: 10.500, x: home[k][0], y: home[k][1], z: 14, drag: true, value: k, kind: 'sign', label: r.signs[k], tap: X.act(hang(k)) })); x += W[k] + 3; }); });
    K.touch(st, { x: 1, y: 90, w: 98, h: 11.5, z: 12, on: function () { return X.started() && !X.won() && d.line.length > 0; }, tap: 'undo' });   // a tap on the line takes the last sign down again
    X.key('undo', '↩', 9, 13, false, 'Take the last sign back', function () { tidy(); if (!d.line.length) { sound('no'); return; } d.line = d.line.slice(0, -1); d.moved = d.line.length > 0; sound('tick'); }, 5, 119, 10.500);
    function X_(i, n) { return n === 1 ? 24 : n === 2 ? [24, 76][i] : [15, 50, 85][i]; }
    function paint() {
      if (X.step() < 2) { V.set(''); return; } var q = sides(r, d.line), n = Math.max(2, q.length), h = up.h(), s = pads(X), i, a, b, won = X.won(), cx, w, dif, small = n > 2 ? 0.860 : 1.100;
      if (!q.length) s += bird(24, WATER + 2, REST, 1.100, -1, 'happy', { more: 'opacity=".55"' }) + bird(76, WATER + 2, REST, 1.100, 1, 'happy', { more: 'opacity=".55"' });
      for (i = 0; i < q.length; i++) s += bird(X_(i, n), WATER + 2, h[i] || REST, small, i ? 1 : -1, won ? 'yay' : show && slid ? 'wow' : 'happy') + D.oval(X_(i, n), WATER + 2, 7, 1.200, '#ffffff', 'opacity=".55"');
      for (i = 0; i + 1 < q.length; i++) { a = [X_(i, n), WATER + 2 - (h[i] || REST)]; b = [X_(i + 1, n), WATER + 2 - (h[i + 1] || REST)]; dif = q[i].v !== q[i + 1].v && stand(); cx = (a[0] + b[0]) / 2; s += poles(a, b, 1) + chair(a, b, n > 2 ? 0.900 : 1.200, dif && show ? '' : i ? D.pic('🐸', 0, -5, 6) : king(X.pick()), dif ? '' : won ? 'class="k-bob"' : '');
        if (dif && show) { var low = a[1] > b[1] ? a[0] + 7 : b[0] - 7; s += wet(low, WATER, 1.300, X.pick(), 'class="k-shake"') + D.text(cx, Math.min(a[1], b[1]) - 16, 'Whoops!', 5.200, '#c0325a'); } if (stand()) { s += D.text(a[0] + (n > 2 ? 0 : -2), a[1] - 17 * small, q[i].v, 6, INK) + D.text(b[0] + (n > 2 ? 0 : 2), b[1] - 17 * small, won || !q[i + 1].p ? q[i + 1].v : won ? q[i + 1].v : show || X.teach >= 2 ? q[i + 1].p && !won ? r.letter : q[i + 1].v : '', 6, INK); } }
      // the line itself, one side under each bird, an = under each pair of poles
      for (i = 0; i < n; i++) { w = n > 2 ? 28 : 41; cx = X_(i, n); var t = q[i] ? q[i].t : ''; s += D.rect(cx - w / 2, 91, w, 9.500, t ? '#fffdf2' : 'rgba(255,253,242,.35)', 2, 'stroke="' + (t ? '#8a5a2e' : '#ffffff') + '" stroke-width=".6"' + (t ? '' : ' stroke-dasharray="1.600 1.200"')) + (t ? K.txt(cx, 98, t, n > 2 ? Math.min(5.600, 40 / t.length) : 6.200, INK) : ''); if (i + 1 < q.length) s += D.circ((cx + X_(i + 1, n)) / 2, 95.700, 3.800, '#ffd23f', 'stroke="#a8700e" stroke-width=".6"') + K.txt((cx + X_(i + 1, n)) / 2, 98, '=', 7, INK); }
      V.set(s);
    }
    return {
      draw: function () { up.go(); paint(); ['first', 'op', 'flip', 'mid', 'end'].forEach(function (k) { if (d.line.indexOf(k) >= 0 || X.won()) sp[k].hide(); else sp[k].show(); }); },
      point: function () { if (!X.help && !X.demo && !(X.teach && !d.line.length)) return null; var w = ['first', 'op', 'end'], i; for (i = 0; i < 3; i++) { if (d.line[i] === undefined) return [home[w[i]][0] + 3, home[w[i]][1] + 5]; if (d.line[i] !== w[i]) return [12, 125]; } return null; },
      miss: function () { var q = sides(r, d.line), tip = q.some(function (v, i) { return i && v.v !== q[i - 1].v; }); show = true; slid = 1; sound('toot'); if (tip) { X.say('Whoops! ' + r.mid + ' here, but ' + (r.mid + (r.ans - r.mid) * (d.line.indexOf('flip') >= 0 ? -1 : 1)) + ' there. Splash!'); X.sk.after(420, function () { fx.boom(st, 'splash', 40, WATER, { n: 44, size: 1.300 }); fx.shake(st, 1); }); } else { X.say('They walk, but to another story.'); fx.boom(st, 'smoke', 50, 60, { n: 10 }); } X.later(6500, function () { tidy(); X.say(X.askFor()); }); },
      win: function () { tidy(); if (!X.demo) X.memo.pads = Math.min(4, (X.memo.pads || 0) + 1); X.say(['Level! Not one drop spilled.', 'Slurp! His Majesty is pleased.', 'What a ride! Same on both sides.'][X.index % 3]); fx.boom(st, 'star', 50, 40, { n: 22 }); X.sk.after(500, function () { sound('ding'); fx.boom(st, 'splash', 24, WATER, { n: 12 }); fx.boom(st, 'splash', 76, WATER, { n: 12 }); }); if (X.solo) fx.finale(X, ['#ffd23f', '#ff8db3', '#38b6b0', '#ffffff']); }
    };
  }

  // ==================================================================== about how much? Three taxis and one guess
  function about(X) {
    var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 78, 3), show = false, U = 46 / r.max, LX = [28, 55.300, 82.600], G = 7.200, BASE = WATER + 1, n = r.max / r.step, hop = [];
    var tidy = function () { show = false; }, up = riser(st, function () { return [Math.max(4, d.g * U)].concat(r.claims.map(function (c) { return show || X.won() ? Math.max(4, c * U) : 4.500; })); }, function () { paint(); });
    var set = function (v) { v = Math.max(0, Math.min(r.max, v)); if (v === d.g) return; d.g = v; d.moved = v > 0; sound('tick'); };
    var ku = X.key('up', '▲', 7, 11, true, 'Guess higher', function () { tidy(); if (d.g >= r.max) sound('no'); set(d.g + r.step); }, 4.600, 34, 12), kd = X.key('down', '▼', 7, 11, false, 'Guess lower', function () { tidy(); if (!d.g) sound('no'); set(d.g - r.step); }, 4.600, 74, 12); ku.el.style.zIndex = 13; kd.el.style.zIndex = 13;
    K.touch(st, { x: 14, y: 27, w: 85, h: 60, z: 11, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return d.g; }, want: function (x, y) { return Math.max(0, Math.min(r.max, Math.round((BASE - y) / U / r.step) * r.step)); }, set: function (v) { X.wave += 1; tidy(); set(v); X.say(X.askFor()); X.draw(); st.changed(); } });
    [0, 1, 2].forEach(function (i) { hop[i] = K.hot(X, 'hop' + i, LX[i], 109, 26, 15, 'A frog for the taxi that says ' + r.claims[i], function () { tidy(); if (!d.g) { sound('no'); X.say('First pull up to your guess.'); return; } d.on = d.on.map(function (v, k) { return k === i ? !v : v; }); d.moved = true; sound(d.on[i] ? 'pop' : 'tick'); if (d.on[i]) fx.fly(st, '🐸', [LX[i], 108], [LX[i], BASE - Math.max(8, d.g * U) - 5], { size: 7, ms: 420, high: 14 }); }); });
    function paint() {
      if (X.step() < 2) { V.set(''); return; } var s = '', i, h = up.h(), won = X.won(), open = show || won, help = X.teach >= 1 || X.help || won, gy = BASE - h[0];
      // the easy scale at the left and the guess that runs through all three taxis
      s += D.rect(0.600, 41, 12.800, 26, '#fffdf2', 2, 'stroke="#8a5a2e" stroke-width=".6"') + K.txt(7, 49.500, 'about', 3.100, '#8a5a78') + K.txt(7, 58, d.g ? com(d.g) : '?', d.g > 999 ? 3.300 : 4.300, INK); for (i = 1; i <= n; i++) s += D.line(14, BASE - i * r.step * U, 99, BASE - i * r.step * U, '#ffffff', 0.250, 'opacity=".45"');
      if (d.g) s += D.rect(14, gy - r.step * U / 2, 85, r.step * U, '#ffffff', 2.500, 'opacity="' + (open || help ? 0.420 : 0.250) + '"') + D.line(14, gy, 99, gy, '#c0325a', 0.600, 'stroke-dasharray="1.600 1.200"');
      for (i = 0; i < 3; i++) {
        var a = [LX[i] - G, gy], b = [LX[i] + G, BASE - h[i + 1]], near = Math.abs(r.claims[i] - d.g) <= r.step / 2, tip = open && !near, sit = d.on[i];
        s += bird(a[0], BASE, h[0], 0.530, -1, won ? 'yay' : tip && sit ? 'wow' : 'happy') + bird(b[0], BASE, h[i + 1], 0.530, 1, tip && sit ? 'wow' : open ? 'yay' : 'happy') + D.oval(a[0], BASE, 4, 0.700, '#ffffff', 'opacity=".5"') + D.oval(b[0], BASE, 4, 0.700, '#ffffff', 'opacity=".5"');
        if (open) { s += poles(a, b, 0.600) + chair(a, b, 0.560, sit && near ? D.pic('🐸', 0, -5, 8) : '', near ? 'class="k-bob"' : ''); if (sit && tip) s += wet(a[1] > b[1] ? a[0] + 3 : b[0] - 3, BASE, 0.800, X.pick(), 'class="k-shake"'); if (!sit && near) s += D.text(LX[i], Math.min(a[1], b[1]) - 12, 'And me?', 3.900, '#c0325a'); }
        else if (sit) s += chair([a[0], BASE - h[0] * 0.500 - 6], [b[0], BASE - h[0] * 0.500 - 6], 0.500, D.pic('🐸', 0, -5, 8), 'class="k-bob"');
        s += D.rect(LX[i] - 11.500, 90, 23, 9.800, '#fffdf2', 2, 'stroke="' + (open ? (near ? '#2f9f6a' : '#c8501a') : '#8a5a2e') + '" stroke-width="' + (open ? 1.100 : 0.600) + '"') + K.txt(LX[i], 97.200, com(r.claims[i]), 6.400, INK);
      }
      if (help && d.g !== r.about || won) s += D.rect(30, 25.800, 54, 7.200, '#fffdf2', 2, 'opacity=".94"') + K.txt(57, 31, r.easy + (won ? ' = ' + com(r.about) : ' = ?'), 4.600, '#8a3a78'); V.set(s);
    }
    var B = K.view(X, 0, 100, 100, 18, 4);
    return {
      draw: function () { up.go(); paint(); var s = '', i; for (i = 0; i < 3; i++) s += D.rect(LX[i] - 12.500, 102, 25, 14.600, d.on[i] ? '#ffe27a' : '#fffdf2', 3, 'stroke="' + (d.on[i] ? '#a8700e' : '#1f8f98') + '" stroke-width=".8"') + D.pic(d.on[i] ? '🐸' : '🪷', LX[i] - 6, 109.300, 8) + K.txt(LX[i] + 4.600, 111, d.on[i] ? 'on!' : 'hop on', 3.500, INK); s += D.rect(1, 102, 12, 14.600, 'rgba(255,253,242,.0)', 2); B.set(X.step() < 2 ? '' : s); },
      point: function () { if (!X.help && !X.demo) return X.teach && !d.moved ? [10, 38] : null; if (d.g < r.about) return [10, 38]; if (d.g > r.about) return [10, 78]; for (var i = 0; i < 3; i++) if (d.on[i] !== r.near[i]) return [LX[i] + 3, 114]; return null; },
      miss: function () { show = true; var i, wetOne = false; sound('toot'); for (i = 0; i < 3; i++) if (d.on[i] && Math.abs(r.claims[i] - d.g) > r.step / 2) wetOne = true; X.say(wetOne ? 'Tilt! Slide! Splash! Too far apart.' : 'An empty taxi, and it hardly wobbles!'); X.sk.after(420, function () { if (wetOne) fx.boom(st, 'splash', 57, BASE, { n: 40 }); }); X.later(6500, function () { tidy(); X.say(X.askFor()); }); },
      win: function () { tidy(); X.say(['Wobble, wobble, and no drop spilled!', 'Near is good enough for a check.', 'Three taxis, and you knew it before!'][X.index % 3]); r.near.forEach(function (v, i) { if (v) X.sk.after(350 + i * 260, function () { sound('ding'); fx.boom(st, 'star', LX[i], 40, { n: 14 }); }); }); if (X.solo) fx.finale(X, ['#ffd23f', '#ff8db3', '#38b6b0', '#ffffff']); }
    };
  }
})();
