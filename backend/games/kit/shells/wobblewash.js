/* Sidekick game shell: wobblewash. Wobble Wash: at a car wash for muddy animals, wobbly inflatable tube men ARE the bar graph. It sits on core.js, look.js, pieces.js.
   One puff of air for every animal that was washed, and one puff is exactly one line on the wall.
     kind: 'hats', list: { pig: 3, dog: 5, duck: 8 }     draw the graph: slide a hat up each rope to where the head of that man will come. Then WHOOSH.
                                                         show: 'tally' writes the list with tally marks. 3 or 4 animals, 0 to 10 each.
                                                         The trap makes itself: only the numbers of the list get a line, 3, 5, 8 on lines 1, 2, 3
     kind: 'more', graph: { pig: 6, duck: 2, cow: 4 }, big: 'pig', small: 'duck'     how many more pigs than ducks: pump that many puffs into a tank and let
                                                         them go. The short man shoots up and high fives the tall one. few: true asks "how many fewer".
                                                         with: 'cow' puts a third man on the head of the short one: more pigs than ducks and cows together.
                                                         The trap makes itself: the numbers are added
     kind: 'both', graph: { ... 3 animals }, of: ['pig', 'duck']     how many in all: a new man, as tall as those two on top of each other.   trap: the difference
   Animals: pig dog duck cat frog cow hen sheep mouse bear. Round keys: kind and the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), sky ('morning' or 'sunset'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#2b2f55', BASE = 94, sky = 'morning';
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, f2 = function (v) { return Math.round(v * 100) / 100; };
  var ZOO = { pig: ['🐷', 'pigs'], dog: ['🐶', 'dogs'], duck: ['🦆', 'ducks'], cat: ['🐱', 'cats'], frog: ['🐸', 'frogs'], cow: ['🐮', 'cows'], hen: ['🐔', 'hens'], sheep: ['🐑', 'sheep'], mouse: ['🐭', 'mice'], bear: ['🐻', 'bears'] };
  var COL = ['#ff5f8f', '#27a9e6', '#ff9f1c', '#58bf46'], AIR = '#a67bf0';
  var SKIES = { morning: ['#35b6e6', '#9be3f2', '#fff0cf', '#e79a63', '#c9744a', '#59628a'], sunset: ['#5a4bb0', '#e8729a', '#ffd19a', '#b2597a', '#8a3f6a', '#4a4572'] };

  // ---- a tube man. He stands on (x, y) and every ring of him is one puff, u high. segs: [[rings, color], ...] from the bottom up; the last ring may be half blown
  //      o: u, w, mood ('up', 'wow', 'yay', 'sleep'), t and a (how he sways now), arms ('up', 'wave', 'reach', none), hair
  var man = function (x, y, segs, o) {
    var u = o.u, w = o.w || 9, t = o.t || 0, a = o.a || 0, all = [], s = '', i, n = 0; segs.forEach(function (q) { var k; for (k = 0; k < Math.ceil(q[0] - 1e-6); k++) all.push([Math.min(1, q[0] - k), k % 2 ? P.light(q[1], 0.16) : q[1], q[1]]); n += q[0]; });
    var off = function (h) { return a * Math.sin(t + h * 0.75) * Math.min(1, h / 3); }, h = 0, c = all.length ? all[all.length - 1][2] : (segs[0] || [0, COL[0]])[1], dk = P.dark(c, 0.35);
    s += D.rect(x - 6.200, y - 0.200, 12.400, 2.600, '#3a3f5c', 0.900) + D.rect(x - 4.800, y + 0.700, 9.600, 0.600, '#8f98c4', 0.300);
    if (n < 0.200) return s + D.path('M' + (x - 7.500) + ' ' + y + 'q-1 -2.600 2.200 -2.500 1.200 -1.800 3.400 -.8 2.400 -1.800 4.200 .2 3.400 -1 3.800 1.200 2.200 .6 1.400 1.900z', c, 'stroke="' + dk + '" stroke-width=".35"') + D.path('M' + (x - 2.800) + ' ' + (y - 1.500) + 'q.9 .8 1.800 0M' + (x + 0.900) + ' ' + (y - 1.500) + 'q.9 .8 1.800 0', 'none', 'stroke="#2b2f55" stroke-width=".5"');
    var top = y - n * u, tx = x + off(n), arm = P.light(c, 0.16), sw = Math.sin(t * 1.300) * (a ? 2 : 0), ay = top + Math.min(n, 1.550) * u;
    // the arms hang on the second ring, under the bodies of the others
    if (o.arms) [-1, 1].forEach(function (k) { var d2 = o.arms === 'up' ? 'q' + k * 3.800 + ' ' + (0.500 + sw * k) + ' ' + k * 4.400 + ' ' + (-5.500 + sw) : o.arms === 'reach' ? 'q' + k * 3 + ' -3 ' + k * 3.200 + ' -10' : 'q' + k * 3.400 + ' ' + (-2 + sw * k) + ' ' + k * 4.800 + ' ' + (2 - sw * k); s += '<g ' + (a ? '' : 'class="k-bob" style="animation-delay:-' + f2((x % 7) / 3) + 's"') + '>' + D.path('M' + f2(tx + k * w * 0.420) + ' ' + f2(ay) + d2, 'none', 'stroke="' + dk + '" stroke-width="2.700"') + D.path('M' + f2(tx + k * w * 0.420) + ' ' + f2(ay) + d2, 'none', 'stroke="' + arm + '" stroke-width="2"') + '</g>'; });
    for (i = 0; i < all.length; i++) { var q = all[i][0], y0 = y - h * u, x0 = x + off(h), y1 = y0 - q * u, x1 = x + off(h + q), hw = w / 2; s += D.path('M' + f2(x0 - hw) + ' ' + f2(y0) + 'Q' + f2((x0 + x1) / 2 - hw - 0.900) + ' ' + f2((y0 + y1) / 2) + ' ' + f2(x1 - hw) + ' ' + f2(y1) + 'H' + f2(x1 + hw) + 'Q' + f2((x0 + x1) / 2 + hw + 0.900) + ' ' + f2((y0 + y1) / 2) + ' ' + f2(x0 + hw) + ' ' + f2(y0) + 'Z', all[i][1], 'stroke="' + P.dark(all[i][2], 0.350) + '" stroke-width=".4"') + D.line(x0 - hw + 1.300, y0 - 1.200, x1 - hw + 1.300, y1 + 1.200, '#ffffff', 0.900, 'opacity=".5"'); h += q; }
    if (o.hair) for (i = -2; i < 3; i++) s += D.path('M' + f2(tx + i * 1.500) + ' ' + f2(top) + 'q' + (i * 0.500 + sw * 0.300) + ' -1.600 ' + i * 0.900 + ' -2.600', 'none', 'stroke="' + dk + '" stroke-width=".8"');
    var e = Math.max(2.200, Math.min(2.600, u * 0.480)), m = o.mood || 'up';
    [-1.900, 1.900].forEach(function (k) { s += m === 'sleep' || m === 'yay' ? D.path('M' + f2(tx + k - 1) + ' ' + f2(top + e + 0.200) + 'q1 ' + (m === 'yay' ? -1.600 : 1.200) + ' 2 0', 'none', 'stroke="#1e2145" stroke-width=".7"') : D.circ(tx + k, top + e, m === 'wow' ? 1.550 : 1.350, '#ffffff', 'stroke="' + dk + '" stroke-width=".25"') + D.circ(tx + k + 0.150, top + e + (m === 'wow' ? -0.300 : 0.150), 0.700, '#1e2145'); });
    return s + (m === 'wow' ? D.oval(tx, top + e + 2.700, 0.900, 1.100, '#7a1f3d') : D.path('M' + f2(tx - 1.900) + ' ' + f2(top + e + 1.900) + 'q1.900 2.600 3.800 0z', '#7a1f3d'));
  };
  var hat = function (e, x, y, s, more) { return D.pic(e, x, y - s * 0.400, s, more); };
  var blimp = function (x, y, s, more) { var g = P.grad(['#ffffff', '#ffd9e6', '#ff9dbf']); return P.at(x, y, s, '<g ' + (more || '') + '>' + g.def + D.poly([[8, -3], [13, -5.500], [12, 0], [13, 5.500], [8, 3]], '#ff5f8f') + D.oval(0, 0, 11, 4.600, g.url, 'stroke="#c94a78" stroke-width=".4"') + D.rect(-3.500, 4.200, 7, 2.200, '#5b6291', 1) + K.txt(-0.500, 1.500, 'SOAP', 4.200, '#c0316a') + '</g>'); };
  var tally = function (x, y, n) { var s = '', px = x, i, g; for (g = 0; g * 5 < n; g++) { var k = Math.min(5, n - g * 5); for (i = 0; i < Math.min(4, k); i++) s += D.line(px + i * 1.300, y - 2.200, px + i * 1.300, y + 2.200, INK, 0.700); if (k === 5) s += D.line(px - 0.900, y + 1.400, px + 4.800, y - 1.400, '#e0325a', 0.700); px += 6.600; } return s || K.txt(x + 4, y + 1.900, 0, 5.200, INK); };

  K.look('wobblewash', { world: 'none|none|0||bubble|3', host: '🧽', fx: 'whoosh', face: function (mood) { return '<circle cx="50" cy="50" r="47" fill="' + SKIES[sky][1] + '"/>' + P.at(50, 100, 5, man(0, 0, [[3, COL[0]]], { u: 5, w: 10, mood: mood === 'yay' ? 'yay' : mood === 'oh' ? 'wow' : 'up', arms: 'up', hair: true })) + '<circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, c = SKIES[sky], g = P.grad([c[0], c[1], c[2]]), m = P.grad([c[3], c[4]]), r = P.grad([c[5], P.dark(c[5], 0.250)]), s = g.def + m.def + r.def + D.rect(0, 0, 100, T, g.url), i;
    s += (sky === 'sunset' ? P.sun(50, t + 60, 10, '#ffe08a') : P.sun(8, t + 8, 5)) + P.cloud(30, t - 14, 1, '#ffffff', 'opacity=".9"') + P.cloud(76, t - 8, 0.800, '#ffffff', 'opacity=".8"') + P.cloud(94, t + 20, 1, '#ffffff', 'opacity=".7"');
    s += D.path('M0 ' + (t + 90) + 'V' + (t + 62) + 'l5 -1 2 -9h9l3 9 12 4 6 -1 4 -13h12l3 13 14 4 5 -14h11l3 12 11 3V' + (t + 90) + 'z', m.url);
    s += D.pic('🌵', 5, t + 82, 13) + D.pic('🌵', 97, t + 84, 9);
    s += D.rect(0, t + 87, 100, T, r.url) + D.path('M0 ' + (t + 87.500) + 'H100', 'none', 'stroke="#ffffff" stroke-width=".8" opacity=".5"');
    for (i = 0; i < 22; i++) s += D.circ((i * 37) % 104 - 2, t + 96.500 + (i * 13) % 5, 1.300 + (i % 4) * 0.700, '#ffffff', 'opacity=".55"'); return s;
  } });

  var names = function (l) { return Object.keys(l); }, num = function (l) { return names(l).map(function (k) { return l[k]; }); };
  var graphOk = function (l, lo, hi, no, max) { if (!l || names(l).length < 3 || names(l).length > (max || 4)) no('needs 3' + (max === 3 ? '' : ' or 4') + ' animals in its list'); names(l).forEach(function (k) { if (!ZOO[k]) no('has an animal it does not know: ' + k); if (!int(l[k], lo, hi)) no('needs whole numbers from ' + lo + ' to ' + hi); }); };
  var nm = function (k) { return ZOO[k][1]; }, KIND = {};
  // -------------------------------------------------------------------- draw it: every number has its own line
  KIND.hats = {
    read: function (r, o, no) { graphOk(o.list, 0, 10, no); r.keys = names(o.list); r.v = num(o.list); r.tally = o.show === 'tally'; var up = r.v.filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort(function (a, b) { return a - b; }); r.trap = r.v.map(function (v) { return v ? up.indexOf(v) + 1 : 0; }); if (r.trap.join() === r.v.join()) no('needs numbers that skip a line, or there is no trap'); r.sum = r.v.reduce(function (a, b) { return a + b; }, 0); },
    data: function (r) { return { h: r.v.map(function () { return 0; }) }; },
    say: 'Slide each hat up to where his head will come.', ask: function (r) { return 'One puff of air for every animal. How high will each man get?'; }, action: 'Whoosh!',
    win: function (r) { return 'Hats on! ' + r.v.join(', ') + ': every number sits on its own line.'; }, why: function (r) { var m = Math.max.apply(null, r.v); return 'The lines with no hat count too. ' + m + ' puffs reach line ' + m + '.'; },
    tell: function (r, d) { if (KIND.hats.trap(r, d)) return null; var i, n = r.v.length; for (i = 0; i < n; i++) if (d.h[i] !== r.v[i]) return r.v[i] ? 'Count up from 0. ' + r.v[i] + ' puffs go ' + r.v[i] + ' lines up.' : 'No ' + nm(r.keys[i]) + ', so no air. That hat stays down.'; return null; },
    how: function () { return ['Slide a hat up its rope.', { at: 1, say: 'Then the air comes: one line for every puff!' }]; },
    lesson: function (r) { var out = ['Start at 0. One puff is one line.'], at = 0, last = 0; r.v.forEach(function (v, i) { at += v; if (v) out.push({ at: at, say: v + (v === 1 ? ' puff' : ' puffs') + ': line ' + v + '.' }); last = v; }); return out.slice(0, 3).concat([{ at: at, say: 'Lines with no hat count too.' }]); },
    steps: function (r, slip) { return (slip ? r.trap : r.v).map(function (v, i) { return { tap: 'u' + i, times: v }; }).filter(function (q) { return q.times; }); },
    check: function (r, d) { return d.h.join() === r.v.join(); }, trap: function (r, d) { return d.h.join() === r.trap.join(); }, ready: function (r, d) { return d.moved; }
  };
  // -------------------------------------------------------------------- compare: how many more until they are level?
  KIND.more = {
    read: function (r, o, no) { graphOk(o.graph, 1, 10, no); r.g = o.graph; r.keys = names(o.graph); r.v = num(o.graph); r.big = o.big; r.small = o.small; r['with'] = o['with'] || null; r.few = !!o.few; if (!r.g[r.big] || !r.g[r.small] || (r['with'] && !r.g[r['with']])) no('needs `big` and `small`, two animals of its graph'); r.a = r.g[r.big]; r.b = r.g[r.small]; r.c = r['with'] ? r.g[r['with']] : 0; r.ans = r.a - r.b - r.c; r.trap = r.a + r.b + r.c; if (r.ans < 1 || r.trap > 15) no('needs a taller `big`, and all of them together at most 15'); },
    data: function () { return { n: 0 }; }, say: 'Pump that many puffs into the tank. Then let go!',
    ask: function (r) { return r['with'] ? 'How many more ' + nm(r.big) + ' than ' + nm(r.small) + ' and ' + nm(r['with']) + ' together?' : r.few ? 'How many fewer ' + nm(r.small) + ' than ' + nm(r.big) + ' came to the wash?' : 'How many more ' + nm(r.big) + ' than ' + nm(r.small) + ' came to the wash?'; }, action: 'Let it go!',
    win: function (r) { return 'High five! ' + r.a + ' − ' + (r.b + r.c) + ' = ' + r.ans + '.'; }, why: function (r) { return 'He has ' + (r.b + r.c) + ' already. Which puffs are missing until they are level?'; },
    tell: function (r, d) { if (d.n === r.trap) return null; if (d.n === r.a) return r.a + ' is all the ' + nm(r.big) + '. He has ' + (r.b + r.c) + ' puffs already!'; return d.n > r.ans ? 'Too high! Start at his head and count the lines up.' : 'Not level yet. Start at his head and count the lines up.'; },
    how: function () { return ['Push the pump. One push is one puff in the tank.', { at: 2, say: 'Let go, and the short man grows that much.' }]; },
    lesson: function (r) { var b = r.b + r.c; return [r.a + ' ' + nm(r.big) + '. ' + (r.c ? r.b + ' and ' + r.c + ' make ' + b + ' together.' : 'Only ' + r.b + ' ' + nm(r.small) + '.'), { at: 1, say: 'Count up from ' + b + ' until they are level.' }, { at: r.ans, say: r.a + ' − ' + b + ' = ' + r.ans + '. That is how many ' + (r.few ? 'fewer.' : 'more.') }]; },
    steps: function (r, slip) { return [{ tap: 'pump', times: slip ? r.trap : r.ans }]; }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; }
  };
  KIND.both = {
    read: function (r, o, no) { graphOk(o.graph, 1, 10, no, 3); r.g = o.graph; r.keys = names(o.graph); r.v = num(o.graph); r.of = o.of || []; r.a = r.g[r.of[0]]; r.b = r.g[r.of[1]]; if (!r.a || !r.b || r.a === r.b) no('needs `of`: two animals of its graph with different numbers'); r.ans = r.a + r.b; r.trap = Math.abs(r.a - r.b); if (r.ans > 12) no('needs a sum up to 12'); },
    data: function () { return { n: 0 }; }, say: 'Pump that many puffs into the tank. Then let go!', ask: function (r) { return 'How many ' + nm(r.of[0]) + ' and ' + nm(r.of[1]) + ' came in all? Pump up Big Bob!'; }, action: 'Let it go!',
    win: function (r) { return 'Big Bob! ' + r.a + ' + ' + r.b + ' = ' + r.ans + '.'; }, why: function (r) { return 'In all means both together. Put one man on top of the other!'; }, tell: function (r, d) { return d.n === r.trap ? null : 'Put one man on top of the other. How high is that?'; },
    how: function () { return ['Push the pump. One push is one puff.', { at: 2, say: 'Bob gets as tall as those two on top of each other.' }]; },
    lesson: function (r) { return [r.a + ' ' + nm(r.of[0]) + ' first.', { at: r.a, say: 'Now the ' + nm(r.of[1]) + ' on top: ' + r.b + ' more.' }, { at: r.ans, say: r.a + ' + ' + r.b + ' = ' + r.ans + ' in all.' }]; },
    steps: function (r, slip) { return [{ tap: 'pump', times: slip ? r.trap : r.ans }]; }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; }, ready: function (r, d) { return d.n > 0; }
  };

  S.shell.add('wobblewash', function (spec) {
    sky = SKIES[spec.sky] ? spec.sky : 'morning'; var of = function (name) { return function (G) { var v = KIND[G.r.kind][name]; return typeof v === 'function' ? v(G.r) : v; }; };
    return K.build('wobblewash', spec, {
      picks: ['🎩', '👑', '🧢', '🎓', '🍍', '🍕'], pickKey: 'hats', pickLabel: 'This hat', lines: ['Pick a hat for the tube men!', 'Pump him up! Tap 3 times.'], intro: 'Pick a hat. Then pump him up!', pickY: 106,
      host: '🧽', hostLabel: 'A tube man', emoji: '🧽', done: 'Everybody is squeaky clean!', last: 'Last one. You can do it!', askSize: 4.300, cheerAt: [50, 36],
      read: function (o, name) { var no = function (t) { fail('wobblewash', name + ' ' + t); }, r = { kind: o.kind }; if (!KIND[o.kind]) no('needs `kind`: hats, more or both'); KIND[o.kind].read(r, o, no); return r; },
      like: function (r) { return r.kind + (r['with'] ? '2' : ''); }, height: 121, data: function (G) { return KIND[G.r.kind].data(G.r); },
      say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), how: of('how'), lesson: of('lesson'), tell: function (G, d) { return KIND[G.r.kind].tell(G.r, d); }, steps: function (G, slip) { return KIND[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) {
        var toy = function (k) { return '<svg viewBox="-24 -50 48 54" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + man(0, 0, [[[0, 1.500, 3, 5][k], COL[0]]], { u: 7, w: 12, t: k * 2, a: k === 3 ? 2 : k, mood: k === 3 ? 'yay' : 'wow', arms: k > 1 ? 'up' : '', hair: k < 3 }) + (k === 3 ? hat(X.pick(), 2 * Math.sin(6 + 3.750), -34.500, 13) : '') + '</svg>'; };
        X.play({ html: toy(0), w: 58, h: 64, x: 50, y: 66, label: 'A sleepy tube man', hand: [58, 92], onTap: function (k, sp) { sp.set({ html: toy(k), w: 58, h: 64 }); sound(k < 3 ? 'pop' : 'toot'); fx.boom(X.stage, 'bubble', 50, 86, { n: 8 + k * 6 }); } });
        var V0 = K.view(X, 0, 24, 100, 96, 3, true), sc = X.r.kind === 'hats' ? hats(X) : pump(X), draw = sc.draw;
        sc.draw = function () { V0.set(X.step() === 0 ? COL.slice(0, 3).map(function (c, i) { return man(22 + i * 28, 92, [[[4, 7, 5][i], c]], { u: 6, w: 12, mood: i === 1 ? 'yay' : 'up', arms: 'up', hair: true }); }).join('') : ''); if (X.step() === 2) draw(); }; return sc;
      }
    });
  });

  // ---- shared: the wall with its even lines, the washed animals in soap bubbles, and a clock for a gust of air
  var wall = function (U, top, x1, marks, all, BASE) { var s = D.rect(11.500, BASE - top * U - 2.500, x1 - 11.500, top * U + 2.500, 'rgba(255,255,255,.86)', 2), i; for (i = 0; i <= top; i++) { s += D.line(13, BASE - i * U, x1 - 1.500, BASE - i * U, i ? '#7f8fc0' : INK, i ? 0.350 : 0.900); if (all || marks.indexOf(i) >= 0) s += D.text(7.500, BASE - i * U + 1.700, i, Math.min(4.800, U * 0.950), INK, 'middle', '#ffffff'); } return s; };
  var clean = function (X) { var s = '', i, l = X.memo.clean || []; for (i = 0; i < l.length; i++) { var x = 32 + i * 9; s += '<g class="k-bob" style="animation-delay:-' + i * 0.500 + 's">' + D.pic(ZOO[l[i]][0], x, 29, 5) + D.circ(x, 29, 3.900, 'rgba(255,255,255,.25)', 'stroke="#ffffff" stroke-width=".6"') + D.circ(x - 1.700, 27.200, 0.700, '#ffffff') + '</g>'; } return s; };
  var keep = function (X) { if (!X.demo) X.memo.clean = (X.memo.clean || []).concat([X.r.keys[X.index % X.r.keys.length]]).slice(-5); };
  var gust = function (X, ms, paint, end) { var g = { p: 1, t: 0, on: false }; g.go = function () { g.p = 0; g.t = 0; g.on = true; var a = Date.now(); if (fx.calm) { g.p = 1; g.on = false; paint(); if (end) end(); return; } window.requestAnimationFrame(function go() { if (!X.stage.el.isConnected || !g.on) return; var k = (Date.now() - a) / ms; g.t = (Date.now() - a) / 130; g.p = Math.min(1, k); if (k >= 1.900) { g.on = false; paint(); return; } if (k >= 1 && !g.done) { g.done = true; if (end) end(); } paint(); window.requestAnimationFrame(go); }); g.done = false; }; g.sway = function () { return g.on ? 1.800 * Math.max(0, 1.900 - g.t * 130 / ms) : 0; }; return g; };
  var ease = function (p) { return p >= 1 ? 1 : 1 - Math.pow(1 - p, 3) * Math.cos(p * 7); };

  // ==================================================================== hats on ropes, then the air
  function hats(X) {
    var r = X.r, d = X.d, st = X.stage, U = 5.300, N = r.v.length, V = K.view(X, 0, 24, 100, 96, 3), M = K.view(X, 0, 24, 100, 96, 6), GAP = N === 4 ? 21.200 : 26, X0 = 56 - (N - 1) * GAP / 2, cx = function (i) { return X0 + i * GAP; }, blown = false;
    var G = gust(X, 700, function () { paint(); }, function () { if (!X.won()) return; r.v.forEach(function (v, i) { fx.boom(st, 'bubble', cx(i), BASE - v * U, { n: 8 }); }); sound('ding'); });
    var down = function () { if (blown) { blown = false; G.on = false; } }, set = function (i, v) { v = Math.max(0, Math.min(10, v)); if (v === d.h[i]) return; down(); d.h = d.h.slice(); d.h[i] = v; d.moved = true; sound('tick'); };
    r.v.forEach(function (v, i) {
      X.key('u' + i, '▲', cx(i) + 5, 9.600, false, 'Hat of the ' + nm(r.keys[i]) + ' one line up', function () { if (d.h[i] >= 10) { sound('no'); return; } set(i, d.h[i] + 1); }, 4, 113, 9.800);
      X.key('d' + i, '▼', cx(i) - 5, 9.600, false, 'Hat of the ' + nm(r.keys[i]) + ' one line down', function () { if (!d.h[i]) { sound('no'); return; } set(i, d.h[i] - 1); }, 4, 113, 9.800);
      K.touch(st, { x: cx(i) - GAP / 2 + 0.500, y: 32, w: GAP - 1, h: 64, z: 11, dir: 'v', on: function () { return X.started() && !X.won(); }, value: function () { return d.h[i]; }, want: function (x, y) { return Math.max(0, Math.min(10, Math.round((BASE - y - 2.500) / U))); }, inc: 'u' + i, dec: 'd' + i });
    });
    function paint() {
      if (X.step() < 2) { M.set(''); return; } var s = '', up = blown || X.won(), e = X.pick();
      r.v.forEach(function (v, i) {
        var x = cx(i), h = d.h[i], y = BASE - h * U, n = up ? v * ease(G.p) : 0, right = h === v, sway = up ? G.sway() : 0, t = G.t + i, hx = x + (up && h <= v ? sway * Math.sin(t + h * 0.750) * Math.min(1, h / 3) : 0);
        s += D.line(x, BASE - 10 * U - 3, x, BASE, '#a8794a', 0.600, 'stroke-dasharray="1.600 .7"') + D.circ(x, BASE - 10 * U - 3.500, 1.100, '#8a5a34');
        s += man(x, BASE, [[Math.max(0, n), COL[i]]], { u: U, w: 9.200, t: t, a: sway, mood: !up || !v ? 'sleep' : right ? 'yay' : 'wow', arms: up && v ? (right ? 'up' : h > v ? 'reach' : 'wave') : '' });
        // a hat on a hook shows where the head will come. On a man who grew past it, it is a skirt
        if (up && h < v) { var past = n >= h; s += D.oval(hx, y + (h ? 0.300 : -1.400), 7.200, 1.700, '#ffffff', 'opacity=".85" stroke="' + INK + '" stroke-width=".4"') + hat(e, hx, y + (h ? 1.400 : 0), 9, past ? 'class="k-shake"' : ''); }
        else s += (up && right ? '' : D.line(x - 6, y, x + 6, y, '#e0325a', 0.900)) + hat(e, hx, y + 0.700 - (up && right && G.on ? Math.max(0, (n - v)) * U : 0), 9.500, right && X.won() ? 'class="k-bob"' : '');
      });
      M.set(s);
    }
    return {
      draw: function () {
        var s = clean(X), all = X.help || X.won() || (X.demo && d.moved) || blown; s += wall(U, 10, 99, [0, 1], all, BASE) + D.text(8, 35.500, 'puffs', 4, INK, 'middle', '#ffffff');
        r.v.forEach(function (v, i) { var x = cx(i), w = N === 4 ? 19.600 : 21; s += D.rect(x - w / 2, 97.300, w, 9, '#fffdf2', 2, 'stroke="' + COL[i] + '" stroke-width=".9"') + D.pic(ZOO[r.keys[i]][0], x - w / 2 + 4.900, 101.800, 8.600) + (r.tally ? tally(x - w / 2 + 9.600, 101.800, v) : K.txt(x + 4.400, 104, v, 6.400, INK)); });
        V.set(s); paint(); r.v.forEach(function (v, i) { ['u', 'd'].forEach(function (k) { var sp = st.sprites[k + i]; if (X.won()) sp.hide(); }); });
      },
      point: function () { if (X.help) { for (var i = 0; i < r.v.length; i++) if (d.h[i] !== r.v[i]) return [cx(i) + (d.h[i] < r.v[i] ? 6 : -4), 117]; return null; } return X.teach >= 1 && !d.moved ? [cx(0) + 2, BASE - 1] : null; },
      miss: function () { blown = true; G.go(); sound('toot'); var k = -1, over = -1; r.v.forEach(function (v, i) { if (d.h[i] < v && (k < 0 || v - d.h[i] > r.v[k] - d.h[k])) k = i; if (d.h[i] > v) over = i; }); X.say(k >= 0 ? (d.h[k] ? 'Ha! The ' + r.v[k] + ' puff man wears his hat as a skirt.' : 'Ha! One hat is still a shoe.') : 'He can not reach his hat! Only ' + r.v[over] + (r.v[over] === 1 ? ' puff.' : ' puffs.')); X.later(6000, function () { down(); X.say(X.askFor()); }); },
      win: function () { keep(X); blown = true; G.go(); sound('toot'); X.say(['Plop! Every head found its hat.', 'What a good looking graph!', 'Hats on! Now they dance.'][X.index % 3]); if (X.solo) fx.finale(X, COL); }
    };
  }

  // ==================================================================== pump a tank, let it go: is he level now?
  function pump(X) {
    var r = X.r, d = X.d, st = X.stage, both = r.kind === 'both', U = 4.300, FLOOR = 88, TOP = 10, V = K.view(X, 0, 24, 100, 96, 3), M = K.view(X, 0, 24, 100, 96, 6), Q = K.view(X, 0, 96, 100, 25, 5), N = r.keys.length + (both ? 1 : 0), GAP = N === 4 ? 21.200 : 26, X0 = 56 - (N - 1) * GAP / 2, cx = function (i) { return X0 + i * GAP; }, at = function (k) { return cx(r.keys.indexOf(k)); }, blown = false, push = 0;
    var G = gust(X, 800, function () { paint(); }, function () { land(); }), down = function () { if (blown) { blown = false; G.on = false; } };
    var me = both ? cx(3) : at(r.small), from = both ? 0 : r.b + r.c, goal = both ? r.ans : r.a, col = function (k) { return COL[r.keys.indexOf(k)]; };
    var land = function () { var h = from + d.n, y = FLOOR - Math.min(13, h) * U; if (h === goal) { sound('ding'); var tx = both ? me : (me + at(r.big)) / 2; fx.boom(st, 'star', tx, y - 5, { n: 18 }); fx.boom(st, 'bubble', tx, y, { n: 20 }); fx.shake(st, 0.500); } else if (h > goal) { sound('chop'); fx.shake(st, 1.200); fx.boom(st, 'star', me, y - 3, { n: 12 }); } };
    K.hot(X, 'pump', 14, 111, 21, 19, 'Pump one puff into the tank', function () { down(); if (d.n >= 15) { sound('no'); X.say('The tank is full!'); return; } d.n += 1; d.moved = true; push = 1; sound('pop'); X.sk.after(130, function () { push = 0; paintQ(); }); });
    K.touch(st, { x: 3, y: 100, w: 22, h: 22, z: 12, on: function () { return X.started() && !X.won(); }, scrub: { y: ['pump', ''] }, per: 10, tap: function (x) { return x < 25 ? 'pump' : null; } });
    X.key('out', '↩', 92.500, 12, false, 'Let one puff out', function () { down(); if (!d.n) { sound('no'); return; } d.n -= 1; d.moved = d.n > 0; sound('tick'); fx.boom(st, 'smoke', 84, 108, { n: 4, size: 0.500 }); }, 5, 110, 12);
    function paintQ() {
      if (X.step() < 2) { Q.set(''); return; } var y = push ? 3 : 0, s = '<g transform="translate(0 .7)">', i, w = 3.720;
      // a hand pump
      s += D.line(14, 101 + y, 14, 110, '#c9d2ee', 1.600) + D.rect(6, 98.600 + y, 16, 3.400, '#e0325a', 1.700, 'stroke="#8f1c3c" stroke-width=".4"') + D.rect(9, 107, 10, 11.500, '#ffc93c', 1.600, 'stroke="#b57f10" stroke-width=".5"') + D.rect(10.200, 108.200, 1.600, 9, '#ffffff', 0.800, 'opacity=".6"') + D.rect(5.500, 117.500, 17, 2.400, '#3a3f5c', 1) + D.path('M19 115q4 1 7 -4', 'none', 'stroke="#3a3f5c" stroke-width="1.600"');
      s += D.rect(25.500, 101, 58.600, 14, 'rgba(255,255,255,.92)', 6, 'stroke="' + INK + '" stroke-width=".8"');
      for (i = 0; i < d.n; i++) s += D.rect(27 + i * w, 103.800, w - 0.350, 8.400, i % 2 ? P.light(AIR, 0.180) : AIR, 1, i === d.n - 1 && push ? 'class="k-pop"' : '');
      s += D.rect(47, 112.600, 16, 7, '#fffdf2', 2, 'stroke="' + INK + '" stroke-width=".6"') + K.txt(55, 118, d.n, 5.600, INK); if (!d.n) s += K.txt(55, 109.700, 'air tank', 4.200, '#8c90b5'); Q.set(s + '</g>');
    }
    function paint() {
      if (X.step() < 2) { M.set(''); return; } var s = '', up = blown || X.won(), help = X.help || X.demo || X.won(), g = up ? ease(G.p) : 0, h = from + d.n, cap = Math.max(0, Math.min(13 - from, d.n)), sway = up ? G.sway() : 0, level = up && h === goal, i, big = both ? null : at(r.big), y;
      if (both && (help || up)) { // the two of them on top of each other, right beside Bob
        y = FLOOR; s += D.line(13, FLOOR - r.ans * U, 97.500, FLOOR - r.ans * U, '#e0325a', 0.700, 'stroke-dasharray="1.800 1.200"');
      }
      r.keys.forEach(function (k, j) {
        var x = cx(j), v = r.g[k], mine = !both && k === r.small, rider = k === r['with'] && (help || up), lift = both && (help || up) && k === r.of[1]; if (rider || lift) { s += man(x, FLOOR, [[0, COL[j]]], { u: U }).replace(/<path.*$/, ''); return; }
        if (mine) { s += man(x, FLOOR, [[r.b, COL[j]]].concat(cap * g > 0.050 ? [[cap * g, AIR]] : []), { u: U, t: G.t, a: sway, mood: level ? 'yay' : up ? 'wow' : 'up', arms: r.c && (help || up) ? '' : level || h > goal ? 'up' : up ? 'reach' : 'wave', hair: !(r.c && (help || up)) }); return; }
        s += man(x, FLOOR, [[v, COL[j]]], { u: U, t: G.t + j, a: level ? sway * 0.500 : 0, mood: level && k === r.big ? 'yay' : up && h > goal ? 'wow' : 'up', arms: 'wave', hair: !(both && (help || up) && k === r.of[0]) });
      });
      if (r['with'] && (help || up)) { // the third man rides on the head of the short one, and the new air comes under his feet
        s += man(me, FLOOR - (r.b + cap * g) * U, [[r.c, col(r['with'])]], { u: U, t: G.t, a: sway * 0.300, mood: level ? 'yay' : up ? 'wow' : 'up', arms: level ? 'up' : 'wave', hair: true }).replace(/<rect[^>]*fill="#(?:3a3f5c|8f98c4)"[^>]*>/g, '');
      }
      if (both) { if (help || up) s += man(at(r.of[0]), FLOOR - r.a * U, [[r.b, col(r.of[1])]], { u: U, mood: level ? 'yay' : 'up', arms: 'wave', hair: true }).replace(/<rect[^>]*fill="#(?:3a3f5c|8f98c4)"[^>]*>/g, ''); s += man(me, FLOOR, [[up ? cap * g : 0, AIR]], { u: U, w: 12, t: G.t, a: sway, mood: level ? 'yay' : 'wow', arms: up ? 'up' : '', hair: true }); }
      else {
        // after a miss: the empty places that are still to fill, one for each line, up to the head of the tall one
        if (help && !up) { for (i = 0; i < r.ans; i++) s += D.rect(me - 4.600, FLOOR - (from + i + 1) * U + 0.300, 9.200, U - 0.600, 'rgba(166,123,240,' + (i < d.n ? '.55' : '.14') + ')', 1, 'stroke="#7b4fd0" stroke-width=".5" stroke-dasharray="1.200 .8"'); s += D.line(13, FLOOR - r.a * U, 97.500, FLOOR - r.a * U, '#e0325a', 0.700, 'stroke-dasharray="1.800 1.200"'); }
        if (level && !G.on || level && G.p >= 1) { y = FLOOR - r.a * U; var dir = big > me ? 1 : -1, mx = (me + big) / 2; s += D.path('M' + (me + dir * 3.500) + ' ' + (y + 5) + 'Q' + (me + dir * 6) + ' ' + (y - 3) + ' ' + mx + ' ' + (y - 4.500), 'none', 'stroke="' + P.light(AIR, 0.160) + '" stroke-width="2.200"') + D.path('M' + (big - dir * 3.500) + ' ' + (y + 5) + 'Q' + (big - dir * 6) + ' ' + (y - 3) + ' ' + mx + ' ' + (y - 4.500), 'none', 'stroke="' + P.light(col(r.big), 0.160) + '" stroke-width="2.200"') + D.pic('✋', mx - 1.600, y - 6, 6) + D.pic('✋', mx + 1.600, y - 6, 6); }
      }
      if (level) s += hat(X.pick(), me + (G.on ? sway * Math.sin(G.t + h * 0.750) : 0), FLOOR - goal * U - (G.on ? cap * (g - 1) * U : 0) + 0.600, 9, 'class="k-bob"');
      if (up && G.p >= 1 && !level) { y = FLOOR - Math.min(13, h) * U; if (h > goal) s += h - goal > 3 ? blimp(me > 70 ? me - 6 : me < 30 ? me + 6 : me, y - 5, 1, 'class="k-shake"') + D.text(me + (me > 60 ? -19 : 19), y + 5, 'Bonk!', 6, '#c0316a', 'middle', '#ffffff') : D.text(me + (me > 60 ? -15 : 15), y + 1, 'Oops!', 5, '#c0316a', 'middle', '#ffffff'); }
      if (up && G.p >= 1) { y = FLOOR - Math.min(13, h) * U; if (!level) s += D.rect(me - 5.500, FLOOR - U * 1.900, 11, 6.200, '#fffdf2', 2, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(me, FLOOR - U * 1.900 + 4.800, h, 5, INK); }
      M.set(s);
    }
    return {
      draw: function () {
        var s = clean(X); s += (blown && from + d.n - goal > 3 && !X.won() ? '' : blimp(87, 30.500, 0.700, 'class="k-bob"')) + wall(U, TOP + (both ? 2 : 0), 99, [], true, FLOOR);
        r.keys.concat(both ? ['bob'] : []).forEach(function (k, j) { var x = cx(j), w = N === 4 ? 20 : 22; s += D.rect(x - w / 2, 91, w, 7.800, '#fffdf2', 2, 'stroke="' + (k === 'bob' ? AIR : COL[j]) + '" stroke-width=".9"') + (k === 'bob' ? K.txt(x, 96.600, 'Big Bob', 4.300, INK) : D.pic(ZOO[k][0], x - w / 2 + 4.700, 94.900, 7.800) + K.txt(x - w / 2 + 8.300, 96.200, nm(k), N === 4 ? 3.900 : 4.300, INK, 'start')); });
        V.set(s); paint(); paintQ(); if (X.won()) { st.sprites.out.hide(); st.sprites.pump.hide(); }
      },
      point: function () { if (X.help) return d.n < r.ans ? [16, 109] : d.n > r.ans ? [94, 116] : null; return X.teach >= 1 && !d.n ? [16, 109] : null; },
      miss: function () { blown = true; G.go(); sound('toot'); var h = from + d.n; X.say(both ? (h < goal ? 'Bob? That is a very small Bob.' : 'Whoa, Bob! Way too tall.') : h - goal > 3 ? 'Bonk! He missed the hand and hit a blimp.' : h > goal ? 'Whoops, he high fives a cloud!' : 'He only tickles his tummy.'); X.later(6500, function () { down(); X.say(X.askFor()); }); },
      win: function () { keep(X); blown = true; G.go(); sound('toot'); X.say(both ? ['Hello, Big Bob!', 'Big Bob, you are huge!'][X.index % 2] : ['Smack! What a high five.', 'Level! Gimme five!', 'Smack! That one was loud.'][X.index % 3]); if (X.solo) fx.finale(X, COL); }
    };
  }
})();
