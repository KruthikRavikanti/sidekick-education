/* Sidekick game shell: syncorswim. Sync or Swim: synchronized swimming for old gentlemen with moustaches and flower caps (grades 6 to 8). It sits on core.js, look.js, pieces.js.
     kind: 'sync', eq: 'x + 7 = 19'      an equation in two pools. A floating hut called x hides swimmers, the others float next to it. Point at the last one who may stay, or call more in,
                                         until the hut is alone, and make the SAME move in the other pool. Then the hut opens and everybody dances.
                                         eq may be 'x + 7 = 19', 'n - 5 = 13', '24 = x + 8' or '13 = n - 5': whole numbers, 2 to 20 beside the letter, no pool over 52, x from 3 to 48.
                                         half: true: the coach cleared the pool with the hut already, and only that one. The child finishes the move
                                         The slip makes itself: only the pool with the hut is cleared, the other one stays as it was (x = 19).
     kind: 'ride', by: 'bus', groups: 6, all: 24     a story to build: 6 equal buses bring 24 swimmers. Slide in the closed buses and the bikes, then pull one bendy bus longer until it has
                                         the right number of seats. by: bus, van, boat, taxi. groups 2 to 8, the answer (all / groups) whole.
                                         The slip makes itself: one bus and 6 bikes, b + 6 = 24.
     kind: 'ride', by: 'bus', bikes: 6, all: 24      the look-alike: ONE bus and 6 on bikes. The slip makes itself: 6 buses. bikes 2 to 8, all has to be a multiple of bikes for that, and all - bikes at most 39. all up to 47 in both.
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), flowers (six emoji for the caps), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, CORAL = '#e2453c', TEAL = '#0b7f90', INK = '#1b2433', SUN = '#ffc53a', CREAM = '#fff8ec';
  K.look('syncorswim', { sound: 'bubble|-2', fx: 'splash', sleek: { bg: ['#ffe1e4', '#ffbcc6'], acc: CORAL, acc2: TEAL, light: true, pattern: 'none', crew: { style: 'fade', gear: 'visor', skin: '#5e3a26', hair: '#1d1a22', top: TEAL } }, art: function (p) {
    var t = p.top, H = p.T, i, s = '', w = P.grad(['#ffd0a8', '#ffe1e4']), f = P.grad(['#fff3ea', '#ffd6cf']); s += w.def + f.def + D.rect(0, 0, 100, H, f.url) + D.rect(0, 0, 100, t, w.url);
    s += D.circ(80, 17, 12, SUN, 'opacity=".55"') + D.circ(80, 17, 8.500, SUN); [[7, 1], [93, -1]].forEach(function (q) { s += D.path('M' + q[0] + ' ' + t + 'q' + q[1] * 3 + ' -9 ' + q[1] * 1 + ' -17', 'none', 'stroke="#a4623c" stroke-width="1.500"') + [-60, -20, 20, 60, 100].map(function (a) { return D.path('M0 0q5 -3 9 2q-4 -1 -9 -2z', '#2c8f6a', 'transform="translate(' + (q[0] + q[1]) + ' ' + (t - 17) + ') rotate(' + (a - 60) + ')"'); }).join(''); });
    // the grandstand, full of people who came by accident
    s += D.rect(0, t - 5, 100, 6, '#ffffff'); for (i = 0; i < 17; i++) s += D.rect(i * 6, t - 5, 3, 6, CORAL); for (i = 0; i < 22; i++) s += D.circ(2.500 + i * 4.500, t - 6.300 - (i * 7 % 3) * 0.5, 1.600, ['#f0c3a0', '#8d5a3b', '#c68a5e', '#5e3a26'][i * 5 % 4]) + D.path('M' + (0.8 + i * 4.500) + ' ' + (t - 6.700 - (i * 7 % 3) * 0.5) + 'q1.700 -2.800 3.400 0z', ['#2f6b8f', '#e08a2e', '#6d55b8', '#2f8f7d', '#c2477f'][i % 5]);
    for (i = 0; i < 10; i++) s += D.line(i * 11, t + 1, i * 11, H, '#ffffff', 0.5, 'opacity=".55"'); for (i = 0; i < 12; i++) s += D.line(0, t + 6 + i * 9, 100, t + 6 + i * 9, '#ffffff', 0.5, 'opacity=".55"'); return s;
  } });
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, clip = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { return k * k * (3 - 2 * k); };
  var tween = function (X, ms, fn, then) { var t0 = 0; if (fx.calm || !window.requestAnimationFrame) { fn(1); if (then) then(); return; } var go = function (t) { if (!X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); };

  /* ================================================================ the gentlemen. 0, 0 is the waterline, a head is about 6 tall. do: '', legs, split, huh, ring */
  var SKIN = ['#f3c7a6', '#8d5a3b', '#d9a078', '#5e3a26', '#eab58e'], HAIR = ['#e9e4ea', '#8a8f9c', '#4a3428', '#c9c3cc'], CAPS = ['#ff7f9f', SUN, '#7a6bd6', '#5fc48f', '#ff9b57', '#58aee8', '#e8638f', '#b9d14a'];
  var man = function (n, act, cap, wob) {
    var sk = SKIN[n * 3 % 5], c = cap || CAPS[n % 6], d = P.dark(sk, 0.22), w = wob || 0;
    if (act === 'ring') return D.circ(0, -0.700, 2.300, 'rgba(255,255,255,.12)', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1 .8"');
    if (act === 'legs' || act === 'split') { var a = act === 'split' ? 34 : 4 + Math.abs(w) * 10; return [-1, 1].map(function (q) { return '<g transform="rotate(' + (q * a + w * 8).toFixed(1) + ' 0 .8) translate(0 .3) scale(1.150 .66)">' + D.path('M' + (q * 0.75 - 0.75) + ' 1l.2 -5.200q.1 -1.500 .3 -2.300h.7q.3 1.200 .2 2.300l.1 5.200z', q < 0 ? d : sk) + D.path('M' + (q * 0.75 - 0.2) + ' -6.400q-.1 -1.500 .3 -2.200q.6 .5 .5 2.200z', sk) + '</g>'; }).join('') + D.oval(0, 0.9, 2.500, 0.6, '#ffffff', 'opacity=".85"'); }
    var s = D.oval(0, 1.500, 3, 0.7, '#ffffff', 'opacity=".55"') + D.circ(0, -0.700, 2.300, sk) + D.path('M-2.450 -.9q0 -2.700 2.450 -2.700t2.450 2.700q-2.450 -.9 -4.900 0z', c) + [[-1.300, -2.300], [0.200, -2.900], [1.500, -2.100]].map(function (q, i) { return D.circ(q[0], q[1], 0.62, '#ffffff') + D.circ(q[0], q[1], 0.25, i % 2 ? SUN : CORAL); }).join('');
    s += [-1, 1].map(function (q) { return act === 'huh' ? D.circ(q * 0.9, -0.500, 0.480, '#ffffff') + D.circ(q * 0.9 + 0.12, -0.500, 0.240, INK) : D.path('M' + (q * 0.9 - 0.45) + ' -.4q.45 .4 .9 0', 'none', 'stroke="' + INK + '" stroke-width=".25"'); }).join('');
    return s + D.path('M0 .3q-.9 -.6 -1.700 .3q.8 .6 1.700 .1q.9 .5 1.700 -.1q-.8 -.9 -1.700 -.3z', HAIR[n % 4]) + (act === 'huh' ? D.circ(0, 1.050, 0.350, '#7a1230') : '');
  };
  var pool = function (x, y, w, h) { var i, s = D.rect(x - 0.4, y + 0.8, w + 0.8, h, 'rgba(120,40,50,.2)', 2.600) + D.rect(x, y, w, h, '#ffffff', 2.400) + D.rect(x + 1, y + 1, w - 2, h - 2, '#19a3b4', 1.800); for (i = 0; i < 9; i++) s += D.path('M' + (x + 4 + i * 31 % (w - 16)) + ' ' + (y + 4 + i * 3.300 % (h - 6)) + 'q1.800 -1.200 3.600 0t3.600 0', 'none', 'stroke="#ffffff" stroke-width=".45" opacity=".35"'); return s; };
  var hut = function (x, y, t, open) { var s = D.oval(x, y + 24.500, 11.500, 2.600, '#ffffff') + D.oval(x, y + 24.300, 10.500, 1.900, CORAL) + D.rect(x - 9.500, y + 7, 19, 17, CREAM, 0.6), i; for (i = 0; i < 5; i++) s += D.rect(x - 9.500 + i * 4, y + 7, 2, 17, SUN); s += D.poly([[x - 11, y + 7.500], [x, y], [x + 11, y + 7.500]], CORAL) + D.circ(x, y - 0.200, 1, SUN) + D.rect(x - 5.500, y + 9.500, 11, 14.500, open ? '#17324a' : TEAL, 1); return s + (open ? '' : K.txt(x, y + 20.300, t, 9.500, '#ffffff')) + (open ? '' : [-1, 1].map(function (q) { return D.oval(x + q * 1.900, y + 11.900, 1.300, 0.9, '#17324a') + D.circ(x + q * 1.900 + 0.300, y + 11.900, 0.420, '#ffffff'); }).join('')); };
  var strip = function (y, t, c) { return D.rect(3.400, y + 0.8, 94, 9.500, 'rgba(120,40,50,.18)', 2) + D.rect(3, y, 94, 9.500, CREAM, 2, 'stroke="' + (c || TEAL) + '" stroke-width=".7"') + K.txt(50, y + 7, t, 6.200, INK); };
  var shelf = function (X, y) { var n = X.memo.medals || 0, i, s = ''; for (i = 0; i < Math.min(5, n); i++) s += D.pic('🥇', 32 + i * 9, y, 7.500); return s; };

  /* ================================================================ two pools that have to do the same */
  var CW = 6.700, RH = 6.900, MOVE = function (v) { return v < 0 ? -v + ' went out' : v > 0 ? v + ' came in' : 'nobody moved'; };
  var SYNC = {
    height: 116, action: 'Music!',
    read: function (o, no) {
      var m = /^\s*(?:([a-z]) ([+-]) (\d+) = (\d+)|(\d+) = ([a-z]) ([+-]) (\d+))\s*$/.exec(String(o.eq || '').replace('−', '-')); if (!m) no("needs `eq`, like 'x + 7 = 19'"); var flip = !m[1], r = { kind: 'sync', flip: flip, L: m[1] || m[6], sign: (m[2] || m[7]) === '+' ? 1 : -1, p: +(m[3] || m[8]), q: +(m[4] || m[5]) };
      r.a0 = r.sign * r.p; r.x = r.q - r.a0; r.eq = flip ? r.q + ' = ' + r.L + (r.sign > 0 ? ' + ' : ' − ') + r.p : r.L + (r.sign > 0 ? ' + ' : ' − ') + r.p + ' = ' + r.q; if (!int(r.p, 2, 20) || !int(r.q, 3, 52) || !int(r.x, 3, r.sign > 0 ? 48 : 52)) no('has a number that does not fit in the pool'); r.half = !!o.half; r.top = Math.max(r.q, r.x) > 44 ? 52 : 44; return r;
    },
    data: function (r, demo) { return { a: r.half && !demo ? 0 : r.a0, b: r.q }; },
    say: function (r) { return 'Point at the last swimmer who may stay. With + you call more in.'; },
    ask: function (r) { return r.half ? r.eq + '. The coach cleared one pool. Are they in sync now?' : r.eq + '. How many are in the hut called ' + r.L + '?'; },
    win: function (r) { return r.L + ' = ' + r.x + '. ' + (r.sign > 0 ? r.p + ' out on both sides: ' + r.q + ' − ' + r.p : r.p + ' in on both sides: ' + r.q + ' + ' + r.p) + ' = ' + r.x + '.'; },
    why: function (r) { return r.p + (r.sign > 0 ? ' went out' : ' came in') + ' on one side only. So the pools are not equal any more.'; },
    tell: function (r, d) { if (SYNC.trap(r, d)) return null; var u = d.a - r.a0, v = d.b - r.q; if (u === v) return 'Still in sync, but ' + r.L + ' is not alone yet. Somebody is with the hut' + (d.a < 0 ? ', or missing.' : '.'); if (d.a === 0) return 'Next to the hut ' + MOVE(u) + ', in the other pool ' + MOVE(v) + '. It has to be the same.'; return 'First get ' + r.L + ' alone. Then do the very same move in the other pool.'; },
    how: function (r) { return ['Get the hut alone in its pool.', { at: r.p, say: 'Then the same move in the other pool.' }]; },
    lesson: function (r) { return ['The two pools are equal. The same move on both keeps them equal.', { at: r.p, say: r.sign > 0 ? r.p + ' go out here, and ' + r.L + ' is alone.' : r.p + ' are missing here. Call ' + r.p + ' in, and ' + r.L + ' is alone.' }, { at: 2 * r.p, say: r.sign > 0 ? r.p + ' go out there too: ' + r.q + ' − ' + r.p + ' = ' + r.x + '.' : r.p + ' come in there too: ' + r.q + ' + ' + r.p + ' = ' + r.x + '.' }]; },
    steps: function (r, slip, demo) { var out = [{ tap: r.sign > 0 ? 'am' : 'ap', times: r.p }]; if (r.half && !demo) out = slip ? [{ tap: 'ap' }, { tap: 'am' }] : []; if (!slip) out.push({ tap: r.sign > 0 ? 'bm' : 'bp', times: r.p }); return out; },
    check: function (r, d) { return d.a === 0 && d.b === r.x; }, trap: function (r, d) { return d.a === 0 && d.b === r.q; }, ready: function (r, d) { return d.moved || r.half; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, CW = r.top > 44 ? 5.800 : 6.700, V = K.view(X, 0, 24, 100, 92, 3), YA = r.flip ? 71 : 26, YB = r.flip ? 26 : 71, XA = 27, XB = 3.500, show = null, run = 0, cap = CAPS[X.memo.kind % 8];
      var at = function (x0, y0, i) { return [x0 + 3.300 + Math.floor(i / 4) * CW, y0 + 6.600 + (i % 4) * RH]; }, home = function () { if (show) { run += 1; show = null; } };
      var set = function (k, v) { home(); var lo = k === 'a' ? -r.p * (r.sign < 0 ? 1 : 0) : 0, hi = k === 'a' ? 26 : r.top, was = d[k]; v = clip(v, lo, hi); if (v === was) { sound('no'); return; } d[k] = v; d.moved = d.a !== r.a0 || d.b !== r.q; sound(v > was ? 'pop' : 'tick'); var i = Math.max(v, was) - 1 + (k === 'a' && r.sign < 0 ? r.p : 0), q = at(k === 'a' ? XA : XB, k === 'a' ? YA : YB, Math.max(0, i)); fx.boom(st, 'splash', q[0], q[1], { n: 6, size: 0.4 }); };
      [['a', YA], ['b', YB]].forEach(function (q) { var n = q[0] === 'a' ? 'next to the hut' : 'in the other pool'; X.key(q[0] + 'p', '+', 90, 15, false, 'One more ' + n, function () { set(q[0], d[q[0]] + 1); }, 7, q[1] + 8.500, 13); X.key(q[0] + 'm', '−', 90, 15, false, 'One fewer ' + n, function () { set(q[0], d[q[0]] - 1); }, 7, q[1] + 23.500, 13); });
      // point at the last one who may stay
      var area = function (k, x0, y0, w) { var off = k === 'a' && r.sign < 0 ? r.p : 0; K.touch(st, { x: k === 'a' ? 4 : x0 - 1, y: y0, w: k === 'a' ? w + x0 - 5 : w, h: 32, z: 11, on: function () { return X.started() && !X.won() && !show; }, value: function () { return d[k]; }, want: function (x, y) { if (x < x0 + 0.300) return -off; var c = Math.floor((x - x0) / CW), n = c * 4 + clip(Math.floor((y - y0 - 3.200) / RH), 0, 3) + 1; return clip(n - off, -off, k === 'a' ? 26 - off : r.top); }, set: function (v) { X.wave += 1; set(k, v); X.say(X.askFor()); X.draw(); st.changed(); } }); };
      area('a', XA, YA, 54); area('b', XB, YB, 78);
      var side = function (a) { return a > 0 ? r.L + ' + ' + a : a < 0 ? r.L + ' − ' + -a : r.L; };
      function paint() {
        var s = pool(1.500, YA, 97, 32) + pool(1.500, YB, 97, 32), i, q, k = show ? show.k : 0, tot = r.x + d.a, both = Math.min(tot, d.b), out = clip(k * 2.500, 0, 1), leg = k > 0.45, wob = Math.sin(k * 26) * (k < 1 ? 1 : 0.300);
        [YA, YB].forEach(function (y) { s += D.rect(81.300, y + 0.200, 17.400, 31.600, '#fff3ea', 2); });
        // the pool with the hut
        if (!show) { s += hut(14.500, YA + 3, r.L); for (i = 0; i < Math.max(d.a, 0) + (r.sign < 0 ? r.p : 0); i++) { q = at(XA, YA, i); s += P.at(q[0], q[1], 1.050, man(i, i < d.a + (r.sign < 0 ? r.p : 0) ? '' : 'ring', cap)); } if (d.a < 0) s += D.text(XA + Math.ceil(r.p / 4) * CW + 2.500, YA + 28.500, -d.a + ' at breakfast', 3.400, '#ffffff', 'start', '#0b7f90'); }
        else { for (i = 0; i < tot; i++) { q = at(XB, YA, i); var hid = i < r.x, px = hid ? 14.500 + (q[0] - 14.500) * ease(out) : q[0], py = hid ? YA + 18 + (q[1] - YA - 18) * ease(out) : q[1]; s += P.at(px, py, 1.050, man(i, leg ? (i < both ? 'legs' : 'huh') : '', cap, wob)); } if (out < 1) s += '<g opacity="' + (1 - out).toFixed(2) + '" transform="translate(0 ' + (-14 * out).toFixed(1) + ')">' + hut(14.500, YA + 3, r.L, true) + '</g>'; }
        for (i = 0; i < d.b; i++) { q = at(XB, YB, i); s += P.at(q[0], q[1], 1.050, man(i + 2, show && leg ? (i < both ? 'legs' : 'huh') : '', cap, wob)); }
        s += strip(59.700, show ? (r.flip ? d.b + (tot === d.b ? ' = ' : ' ≠ ') + tot : tot + (tot === d.b ? ' = ' : ' ≠ ') + d.b) : r.flip ? d.b + ' = ' + side(d.a) : side(d.a) + ' = ' + d.b, show && tot !== d.b ? CORAL : TEAL);
        if (!show) [[d.a - r.a0, r.flip ? 88 : 12], [d.b - r.q, r.flip ? 12 : 88]].forEach(function (v) { if (v[0]) s += D.rect(v[1] - 7, 61.500, 14, 6, v[0] < 0 ? CORAL : '#2f8f5f', 3) + K.txt(v[1], 66, (v[0] < 0 ? '−' : '+') + Math.abs(v[0]), 4.600, '#ffffff'); });
        V.set(s + shelf(X, 109));
        ['ap', 'am', 'bp', 'bm'].forEach(function (id) { var sp = st.sprites[id]; if (sp && X.started()) { if (show || X.won()) sp.hide(); else sp.show(); } });
      }
      var dance = function (then) { var me = run += 1; show = { k: 0 }; sound('toot'); paint(); tween(X, 2400, function (k) { if (me === run && show) { show.k = k; paint(); } }, function () { if (me !== run) return; show.k = 1; paint(); then(); }); };
      warmup(X);
      return {
        draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
        point: function () { if (show) return null; if (X.help) return d.a !== 0 ? [93, YA + (d.a > 0 ? 29 : 14)] : d.b !== r.x ? [93, YB + (d.b > r.x ? 29 : 14)] : null; return X.teach >= 2 && !d.moved ? [XA + 12, YA + 24] : null; },
        miss: function () { dance(function () { var t = r.x + d.a, n = Math.abs(t - d.b); sound('no'); fx.shake(st, 0.7); X.say(n ? (n === 1 ? 'One gentleman has' : n + ' gentlemen have') + ' nobody to copy. They hum.' : 'Lovely legs. But who are they, and who came out of the hut?'); X.later(6500, function () { home(); X.say(X.askFor()); }); }); },
        win: function () { X.say('Moustaches down, toes up.'); dance(function () { cheerUp(X); }); }
      };
    }
  };
  function cheerUp(X) { var st = X.stage; if (!X.demo) X.memo.medals = (X.memo.medals || 0) + 1; X.draw(); fx.boom(st, 'splash', 26, 50, { n: 30 }); fx.boom(st, 'splash', 60, 88, { n: 30 }); [0, 1, 2, 3, 4, 5].forEach(function (i) { X.sk.after(i * 110, function () { fx.fly(st, X.pick(), [8 + i * 17, 22], [12 + i * 15, 50 + i * 17 % 40], { size: 7, high: 12, ms: 700, spin: 260 }); }); }); X.say(['The judge has cried into her clipboard.', '“Ten. And I never give a ten.”', 'One of them was asleep. It still counts.', 'Combined age: 1,204. Combined toes: perfect.', 'Gold. They will wear it in the bath.'][X.solo ? 4 : Math.min(3, X.index)]); if (X.solo) fx.finale(X, [CORAL, SUN, TEAL, '#ffffff']); }

  /* ================================================================ who comes to the pool, and in what? */
  var BY = { bus: ['bus', 'buses', 'b', '#e2453c'], van: ['van', 'vans', 'v', '#6d55b8'], boat: ['boat', 'boats', 'b', '#2f7fb8'], taxi: ['taxi', 'taxis', 't', '#f0a91f'] };
  // one closed vehicle, 8.4 wide, standing on 0. mood: '', full (far too many inside), honk (still at the gate)
  var ride = function (by, L, mood) {
    var c = mood === 'honk' ? '#b9a9ad' : BY[by][3], k = P.dark(c, 0.3), s = '', w = D.circ(-2.300, -0.700, 1.050, INK) + D.circ(2.300, -0.700, 1.050, INK); if (by === 'boat') w = '';
    if (by === 'bus') s = D.rect(-4.100, -10, 8.200, 9.200, c, 1.300) + D.rect(-3.400, -9.200, 6.800, 2.600, '#17324a', 0.6) + D.path('M-1.700 -9.200v2.600M0 -9.200v2.600M1.700 -9.200v2.600', 'none', 'stroke="' + CREAM + '" stroke-width=".6"');
    if (by === 'van') s = D.path('M-4.100 -.8V-7.500q0 -1.500 1.500 -1.500h3.600q1.200 0 1.800 1.200l1.300 2.600v4.400z', c) + D.path('M1.300 -7.800h.6l1.200 2.500h-1.800z', '#17324a') + D.rect(-3.300, -8, 3.800, 1.900, '#17324a', 0.4);
    if (by === 'taxi') s = D.path('M-4.200 -.8v-3.200q0 -1 1.200 -1.200l1.200 -2.500q.3 -.6 1 -.6h1.800q.7 0 1 .6l1 2.500q1.200 .2 1.200 1.200v3.200z', c) + D.path('M-1.500 -5.300l.8 -2h1.500l.8 2z', '#17324a') + D.rect(-1.300, -9.700, 2.600, 1.400, INK, 0.300) + K.txt(0, -8.600, 'TAXI', 0.9, SUN);
    if (by === 'boat') s = D.path('M-4.300 -4.200h8.600l-1.400 3.600h-5.800z', c) + D.rect(-2.600, -8.200, 5.200, 4, CREAM, 0.5) + D.rect(-1.900, -7.500, 3.800, 1.600, '#17324a', 0.3) + D.rect(1, -10, 1.300, 2, k) + D.path('M-4.400 -.4q1.100 -.8 2.200 0t2.200 0 2.200 0 2.200 0', 'none', 'stroke="#19a3b4" stroke-width=".6"');
    var y = by === 'boat' ? -1.300 : by === 'taxi' ? -1.700 : -2; s += K.txt(0, y, L, 3.900, '#ffffff'); if (mood === 'full') s += [-3, -1, 1, 3].map(function (x, i) { return P.at(x, -10.300 - (i % 2) * 1.200, 0.55, man(i + 1, 'huh')); }).join('') + P.at(-5, -5, 0.5, man(3, 'huh')) + P.at(5, -4, 0.5, man(4, 'huh'));
    if (mood === 'honk') s += D.text(0, -11, 'HONK', 2.700, CORAL, 'middle', '#ffffff'); return s + w;
  };
  var bike = function (n, cap) { return D.circ(-1.500, -1.200, 1.200, 'none', 'stroke="' + INK + '" stroke-width=".4"') + D.circ(1.600, -1.200, 1.200, 'none', 'stroke="' + INK + '" stroke-width=".4"') + D.path('M-1.500 -1.200l1 -2.200h1.500l.6 2.200M-.5 -3.400l.9 2.200', 'none', 'stroke="' + CORAL + '" stroke-width=".45"') + D.path('M-.9 -6.500q1.300 -.4 1.700 1l.5 1.700', 'none', 'stroke="' + SKIN[n * 3 % 5] + '" stroke-width="1.100"') + P.at(-0.100, -7.300, 0.62, man(n, '', cap)); };
  var RIDE = {
    height: 114, action: 'Drive in!',
    read: function (o, no) {
      var r = { kind: 'ride', by: o.by, all: o.all, ask: o.ask }, b = BY[o.by]; if (!b) no('needs `by`: bus, van, boat or taxi'); r.b = b; r.L = b[2]; if (!int(o.all, 6, 47)) no('needs `all` up to 47'); r.many = !!o.groups;
      if (r.many) { if (!int(o.groups, 2, 8) || o.all % o.groups) no('needs `groups` from 2 to 8 that share `all` evenly'); r.ans = { n: o.groups, m: 0, s: o.all / o.groups }; r.slip = { n: 1, m: o.groups, s: Math.min(39, o.all - o.groups) }; }
      else { if (!int(o.bikes, 2, 8) || o.all % o.bikes) no('needs `bikes` from 2 to 8 that go into `all` evenly, or `groups`'); r.ans = { n: 1, m: o.bikes, s: o.all - o.bikes }; r.slip = { n: o.bikes, m: 0, s: o.all / o.bikes }; }
      if (r.ans.s > 39 || r.slip.s > 39 || r.ans.s < 2) no('needs 2 to 39 in a ' + b[0]); return r;
    },
    data: function () { return { n: 0, m: 0, s: 0 }; },
    say: function (r) { return 'Slide in what belongs to the story. Then pull one ' + r.b[0] + ' as long as it has to be.'; },
    ask: function (r) { return r.many ? r.ans.n + ' equal ' + r.b[1] + ' bring all ' + r.all + ' swimmers. How many in each?' : 'One ' + r.b[0] + ' and ' + r.ans.m + ' bikes bring all ' + r.all + ' swimmers. How many in the ' + r.b[0] + '?'; },
    text: function (r, d) { return (d.n ? (d.n > 1 ? d.n : '') + r.L : '') + (d.n && d.m ? ' + ' : '') + (d.m || (d.n ? '' : '?')) + ' = ' + r.all; },
    win: function (r) { return RIDE.text(r, r.ans) + ', so ' + r.L + ' = ' + r.ans.s + '. ' + (r.many ? 'Equal groups are times.' : 'One group and some more is plus.'); },
    why: function (r) { return r.many ? r.L + ' + ' + r.ans.n + ' is ONE ' + r.b[0] + ' and ' + r.ans.n + ' more people. ' + r.ans.n + ' equal ' + r.b[1] + ' are ' + r.ans.n + r.L + '.' : r.ans.m + r.L + ' is ' + r.ans.m + ' full ' + r.b[1] + '. Here it is one ' + r.b[0] + ' and ' + r.ans.m + ' more people: ' + r.L + ' + ' + r.ans.m + '.'; },
    tell: function (r, d) { if (RIDE.trap(r, d)) return null; if (d.n !== r.ans.n) return 'The story has ' + (r.ans.n === 1 ? 'one ' + r.b[0] : r.ans.n + ' ' + r.b[1]) + ', and ' + (d.n ? 'you have ' + d.n + '.' : 'yours has none.'); if (d.m !== r.ans.m) return r.ans.m ? 'The story has ' + r.ans.m + ' people on bikes.' : 'Nobody in this story rides a bike.'; var t = d.n * d.s + d.m; return (r.many ? d.n + ' × ' + d.s : d.s + ' + ' + d.m) + ' = ' + t + '. The story has ' + r.all + ' swimmers.'; },
    how: function (r) { return ['Slide in what the story tells: how many ' + r.b[1] + ', how many bikes.', { at: r.ans.n + r.ans.m, say: 'Then pull the ' + r.b[0] + ' longer, one seat for each swimmer in it.' }]; },
    lesson: function (r) { var a = r.ans; return r.many ? [{ at: 0, say: a.n + ' ' + r.b[1] + ', and in every one sit ' + r.L + ' people.' }, { at: a.n, say: 'That is ' + a.n + ' times ' + r.L + ': ' + RIDE.text(r, a) + '.' }, { at: a.n + a.s, say: r.all + ' shared by ' + a.n + ' is ' + a.s + '.' }] : [{ at: 0, say: 'Only one ' + r.b[0] + '. In it sit ' + r.L + ' people.' }, { at: 1 + a.m, say: 'And ' + a.m + ' more people on bikes: ' + RIDE.text(r, a) + '.' }, { at: 1 + a.m + a.s, say: r.all + ' without the ' + a.m + ' is ' + a.s + '.' }]; },
    steps: function (r, slip) { var a = slip ? r.slip : r.ans, out = [{ tap: 'np', times: a.n }], v = a.s; if (a.m) out.push({ tap: 'mp', times: a.m }); while (v > 0) { out.push({ tap: 'sp', times: Math.min(12, v) }); v -= 12; } return out; },
    check: function (r, d) { return d.n === r.ans.n && d.m === r.ans.m && d.s === r.ans.s; }, trap: function (r, d) { return d.n === r.slip.n && d.m === r.slip.m; }, ready: function (r, d) { return d.n + d.m > 0 && d.s > 0; },
    scene: function (X) {
      var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 91, 3), show = null, run = 0, cap = CAPS[X.memo.kind % 8], VW = 9.200, BW = 6.100, SW = 5.500, SH = 6.400, lane = [[26, 20], [48, 15.500], [65.500, 27.500]];
      var home = function () { if (show) { run += 1; show = null; } }, set = function (k, v) { home(); v = clip(v, 0, k === 'n' ? 8 : k === 'm' ? 12 : 39); if (v === d[k]) { sound('no'); return; } sound(v > d[k] ? 'pop' : 'tick'); d[k] = v; d.moved = true; };
      [['n', 'more ' + r.b[1], 36], ['m', 'more bikes', 55.700], ['s', 'more seats', 79.200]].forEach(function (q) { X.key(q[0] + 'm', '−', 82, 10.5, false, 'Not so many: ' + q[1], function () { set(q[0], d[q[0]] - 1); }, 6, q[2], 11); X.key(q[0] + 'p', '+', 93, 10.5, true, 'One of the ' + q[1], function () { set(q[0], d[q[0]] + 1); }, 6, q[2], 11); });
      var on = function () { return X.started() && !X.won() && !show; }, put = function (k) { return function (v) { X.wave += 1; set(k, v); X.say(X.askFor()); X.draw(); st.changed(); }; };
      K.touch(st, { x: 2, y: 27, w: 74, h: 18, z: 11, on: on, value: function () { return d.n; }, want: function (x) { return clip(Math.ceil((x - 2.500) / VW), 0, 8); }, set: put('n') });
      K.touch(st, { x: 2, y: 48.500, w: 74, h: 14.500, z: 11, on: on, value: function () { return d.m; }, want: function (x) { return clip(Math.ceil((x - 2.500) / BW), 0, 12); }, set: put('m') });
      K.touch(st, { x: 2, y: 66, w: 74, h: 26.500, z: 11, on: on, value: function () { return d.s; }, want: function (x, y) { return x < 3.600 ? 0 : clip(Math.floor((x - 3.600) / SW) * 3 + clip(Math.floor((y - 70.500) / SH), 0, 2) + 1, 0, 39); }, set: put('s') });
      function paint() {
        var s = '', i, k = show ? show.k : 0, tot = d.n * d.s + d.m, miss = show ? Math.max(0, r.ans.n - d.n) : 0;
        s += lane.map(function (l, j) { return show && j ? '' : D.rect(1.500, l[0] + 0.7, 97, l[1], 'rgba(120,40,50,.16)', 1.800) + D.rect(1.500, l[0], 97, l[1], j < 2 ? '#eef0f4' : '#fff8ec', 1.800); }).join('');
        s += D.line(3, 43.500, 76, 43.500, '#c9ccd6', 0.6) + K.txt(4, 29.900, r.b[1], 3.200, '#6b7080', 'start');
        for (i = 0; i < d.n; i++) s += P.at(2.500 + (i + 0.5) * VW, 43.400, 0.98, ride(r.by, r.L, show && r.many && d.n < r.ans.n && k > 0.3 ? 'full' : '')); for (i = 0; i < miss && k > 0.5; i++) s += P.at(2.500 + (d.n + i + 0.5) * VW, 43.400, 0.98, ride(r.by, r.L, 'honk'));
        if (!show) {
          s += K.txt(4, 51.900, 'bikes', 3.200, '#6b7080', 'start') + D.line(3, 62.300, 76, 62.300, '#c9ccd6', 0.6); for (i = 0; i < d.m; i++) s += P.at(2.500 + (i + 0.5) * BW, 62.200, 1, bike(i, cap));
          // one of them from inside: a bendy one that gets longer
          var cols = Math.max(1, Math.ceil(d.s / 3)), L = 1.500 + cols * SW, c = r.b[3]; s += K.txt(3.600, 69.300, 'inside each ' + r.b[0] + ': ' + r.L + ' = ' + (d.s || '?'), 3.400, INK, 'start') + D.rect(2.800, 70.600, L, 20, c, 1.800) + D.rect(3.600, 71.400, L - 1.600, 18.400, '#fff1d6', 1.200); for (i = 1; i < cols; i++) s += D.line(3.600 + i * SW, 71.600, 3.600 + i * SW, 89.600, c, 0.5, 'opacity=".35"'); s += D.circ(6.300, 91, 1.300, INK) + (cols > 1 ? D.circ(L - 0.500, 91, 1.300, INK) : '');
          for (i = 0; i < d.s; i++) s += P.at(3.600 + (Math.floor(i / 3) + 0.5) * SW, 75 + (i % 3) * SH, 0.92, man(i, '', cap)); if (d.s < 39) s += D.path('M' + (L + 4.500) + ' 78.500l2.200 2.200 -2.200 2.200', 'none', 'stroke="' + c + '" stroke-width="1.100"');
        } else {
          s += pool(1.500, 48, 97, 45); var good = X.won(), n = Math.min(70, tot), off = tot - r.all; for (i = 0; i < n; i++) { var x = 6.200 + Math.floor(i / 5) * 6.700, y = 54.500 + (i % 5) * 8.100, from = d.s && i < d.n * d.s ? 2.500 + (Math.floor(i / d.s) + 0.5) * VW : 50, g = clip(k * 2.600 - i * 0.012, 0, 1), e = ease(g); s += P.at(from + (x - from) * e, 40 + (y - 40) * e - Math.sin(g * Math.PI) * 9, 1.100, man(i, k > 0.55 ? (good ? 'legs' : i >= r.all ? 'huh' : 'huh') : '', d.s && i < d.n * d.s ? CAPS[Math.floor(i / d.s) % 8] : '#ffffff', Math.sin(k * 26) * (k < 1 ? 1 : 0.300))); }
          if (k >= 1 && !good && off) s += D.text(50, 90.500, off < 0 ? -off + ' are still at home' : off + ' people nobody knows', 4.400, '#ffffff', 'middle', '#0b7f90');
        }
        s += strip(95.500, show ? (d.n > 1 ? d.n + ' × ' + d.s : d.n ? d.s : '0') + (d.m ? ' + ' + d.m : '') + ' = ' + tot : RIDE.text(r, d), show && !X.won() ? CORAL : TEAL); V.set(s + shelf(X, 109.500));
        ['nm', 'np', 'mm', 'mp', 'sm', 'sp'].forEach(function (id) { var sp = st.sprites[id]; if (sp && X.started()) { if (show || X.won()) sp.hide(); else sp.show(); } });
      }
      var go = function (then) { var me = run += 1; show = { k: 0 }; sound('toot'); paint(); tween(X, 2300, function (k) { if (me === run && show) { show.k = k; paint(); } }, function () { if (me !== run) return; show.k = 1; paint(); then(); }); };
      warmup(X);
      return {
        draw: function () { if (X.hall) X.hall(); paint(); }, picked: function () { if (X.hall) X.hall(); },
        point: function () { if (show) return null; if (!X.help) return X.teach >= 2 && !d.n && !d.m ? [30, 48] : null; var a = r.ans; return d.n !== a.n ? [d.n < a.n ? 95 : 84, 41] : d.m !== a.m ? [d.m < a.m ? 95 : 84, 61] : d.s !== a.s ? [d.s < a.s ? 95 : 84, 84] : null; },
        miss: function () { go(function () { sound('no'); fx.shake(st, 0.8); var a = r.ans; X.say(d.n < a.n ? (a.n - d.n === 1 ? 'One more ' + r.b[0] + ' is' : a.n - d.n + ' more ' + r.b[1] + ' are') + ' honking at the gate.' : d.n > a.n ? 'Nobody ordered ' + d.n + ' ' + r.b[1] + '. The drivers want lunch.' : d.m > a.m ? 'Those people on bikes only came for the ice cream.' : d.m < a.m ? a.m + ' wet gentlemen on bikes ring their bells outside.' : d.n * d.s + d.m < r.all ? 'The front row is empty. The music starts anyway.' : 'It is full. Somebody is standing on somebody.'); X.later(6800, function () { home(); X.say(X.askFor()); }); }); },
        win: function () { X.say('Everybody out. Caps on.'); go(function () { cheerUp(X); }); }
      };
    }
  };

  /* ================================================================ before the music */
  function toy(n) { return '<svg viewBox="-9 -12 18 18" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + D.rect(-12, 0.6, 24, 6, '#19a3b4', 1.500) + (n === 0 ? man(0, '', '#ff7f9f') : n === 1 ? D.oval(0, 0.9, 3, 0.8, '#ffffff') + [[-1, -1], [0.700, -2.200], [1.800, -0.700]].map(function (q) { return D.circ(q[0], q[1], 0.5, 'rgba(255,255,255,.6)', 'stroke="#ffffff" stroke-width=".2"'); }).join('') : man(0, n === 2 ? 'legs' : 'split')) + D.rect(-12, 1.600, 24, 5, '#19a3b4', 1.500, 'opacity=".55"') + '</svg>'; }
  function warmup(X) {
    X.play({ html: toy(0), w: 62, h: 62, x: 50, y: 64, label: 'A gentleman in the pool', hand: [58, 66], onTap: function (n, sp) { sp.set({ html: toy(n), w: 62, h: 62 }); sound(n > 2 ? 'ding' : 'pop'); fx.boom(X.stage, 'splash', 50, 68, { n: 18 }); } });
    if (!X.gate) return; var V0 = K.view(X, 0, 24, 100, 74, 2, true); X.hall = function () { V0.set(X.step() === 0 ? pool(4, 52, 92, 41) + [[18, 65, 0], [39, 71, 1], [61, 65, 2], [82, 71, 3], [28, 85, 4], [72, 85, 5]].map(function (q) { return P.at(q[0], q[1], 2.700, man(q[2], '', CAPS[q[2]])); }).join('') + D.rect(4, 45, 44, 2.200, '#ffffff', 1) + D.rect(7, 47, 2.500, 8, '#c9ccd6') + P.at(42, 45, 1.700, D.path('M-2.500 0q0 -4.500 2.500 -4.500t2.500 4.500z', CORAL) + P.at(0, -5.500, 1, man(6, 'huh', '#5fc48f'))) : ''); }; X.hall();
  }

  var KIND = { sync: SYNC, ride: RIDE }, of = function (r) { return KIND[r.kind]; };
  S.shell.add('syncorswim', function (spec) {
    return K.build('syncorswim', spec, {
      picks: ['🌸', '🌻', '🌹', '🌷', '🌼', '🌺'], pickKey: 'flowers', pickLabel: 'This flower', lines: ['Which flower do they get tonight?', 'Tap him 3 times. Toes up!'], intro: 'Pick a flower for the gentlemen.', emoji: '🥇', host: '🥇', done: 'The music stops. Nobody else does.', last: 'The final. The whole town is watching.', askSize: 4.2,
      height: function (G) { return of(G.r).height; }, action: function (G) { return of(G.r).action; },
      read: function (o, name) { var no = function (m) { fail('syncorswim', name + ' ' + m); }; if (!KIND[o.kind]) no("needs `kind`: 'sync' or 'ride'"); return KIND[o.kind].read(o, no); },
      like: function (r) { return r.kind === 'ride' ? (r.many ? 'ride times' : 'ride plus') : 'sync' + (r.sign > 0 ? '+' : '-'); },
      data: function (G) { return of(G.r).data(G.r, G.demo); }, say: function (G) { return of(G.r).say(G.r); }, ask: function (G) { return of(G.r).ask(G.r); }, win: function (G) { return of(G.r).win(G.r); }, why: function (G) { return of(G.r).why(G.r); }, tell: function (G, d) { return of(G.r).tell(G.r, d); },
      how: function (G) { return of(G.r).how(G.r); }, lesson: function (G) { return of(G.r).lesson(G.r); }, steps: function (G, slip) { return of(G.r).steps(G.r, slip, G.demo); }, check: function (r, d) { return of(r).check(r, d); }, trap: function (r, d) { return of(r).trap(r, d); }, ready: function (r, d) { return of(r).ready(r, d); },
      scene: function (X) { if (X.r.half && !X.demo) X.sk.after(80, function () { if (X.started() && !X.won()) X.stage.changed(); }); return of(X.r).scene(X); }
    });
  });
})();
