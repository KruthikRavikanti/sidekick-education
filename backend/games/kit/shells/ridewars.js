/* Sidekick game shell: ridewars. Ride Wars, two ride apps in one city (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Pink and Teal each have a price rule. A rule is a road on the chart: miles across, dollars up. Where the roads meet, both cost the same.
     kind: 'meet', p: [2, 1], t: [1, 3], trap: [2, 0]        y = 2x + 1 and y = x + 3. Drag the pin to the one spot on both roads: (2, 5). trap: where the slip drops it.
                    hide: true                               the roads are not drawn: only the two rules can tell.
     kind: 'draw', p: [1, 1], t: [-1, 5], trap: [3, 2]       tilt both roads to match their rules, then pin the crossing. Halves work. Same slope: press "never meet".
     kind: 'swap', rule: [2, 0], bill: [1, 1, 12]            y = 2x + 0 and 1x + 1y = 12. Trade each teal ticket for pink ones, fit x, then find y.
     kind: 'cancel', one: [1, 1, 10], two: [1, -1, 4]        x + y = 10 and x - y = 4. Add or take away the receipts so one color is gone, fit it, then find the other.
     kind: 'story', n: 10, total: 62, each: [8, 5], names: ['vans', 'bikes']    place the four numbers in the two rules, then swap vehicles until the money fits.
     kind: 'split', sum: 20, more: 6, names: ['long', 'short']                  two parts, their sum and their difference. Place both numbers, then slide the stop sign.
   Round keys also: teach, ask, why, win, say, hint or hints, tag.   Game keys: title, emoji, premise, outro, hint or hints, tag, play (false), bags (six emoji), rounds. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, nice = K.nice, bad = function (t) { K.fail('ridewars', t); };
  var PINK = '#e3247a', TEAL = '#07877c', INK = '#1d2433', ROSE = '#fde3ee', MINT = '#d8f3ef';
  var T = K.look('ridewars', { sound: 'chip|0', fx: 'vroom', host: '🚕', sleek: { bg: ['#f6efe1', '#efe4cf'], acc: PINK, acc2: '#0aa596', light: true, pattern: 'none', crew: { style: 'cap', gear: 'phones', skin: '#8d5a3b', top: '#1d2433' } }, art: function (p) {
    // the city from above, like a map: blocks, avenues, a river, a park
    var T0 = p.T, s = D.rect(0, 0, 100, T0, '#efe6d4'), i, j, c; s += '<g transform="rotate(-9 50 60)">';
    for (j = -1; j < 14; j++) for (i = -1; i < 8; i++) { c = ['#e6dac3', '#eadfca', '#e2d4ba', '#ece3d1'][Math.floor(p.rnd() * 4)]; s += D.rect(i * 15 + 1.2, j * 13 + 1.2, 12.6, 10.6, c, 1.2); if (p.rnd() < 0.5) s += D.rect(i * 15 + 2.6 + p.rnd() * 4, j * 13 + 2.4, 4 + p.rnd() * 3, 3 + p.rnd() * 4, P.dark(c, 0.07), 0.6); }
    s += D.rect(-20, 25.4, 150, 3.2, '#ffd97a') + D.line(-20, 27, 130, 27, '#ffffff', 0.4, 'stroke-dasharray="2 2"') + D.rect(73.6, -20, 3, 220, '#ffd97a') + D.rect(-1.4, 39.4, 27.600, 23, '#c9e5b1', 2) + D.oval(12, 51, 7, 4, '#a9d8ea'); for (i = 0; i < 9; i++) s += D.circ(1 + (i * 37 % 25), 42 + (i * 13 % 19), 1.7, '#9fcf85') + D.circ(0.6 + (i * 37 % 25), 41.4 + (i * 13 % 19), 0.8, '#b9de9f');
    s += '</g>' + D.path('M104 6Q78 20 84 44T62 96T74 ' + (T0 + 6), 'none', 'stroke="#a9d8ea" stroke-width="9"') + D.path('M104 6Q78 20 84 44T62 96T74 ' + (T0 + 6), 'none', 'stroke="#c4e6f2" stroke-width="4"');
    // the street at the bottom, where the traffic builds up
    return s + D.rect(0, T0 - 11, 100, 11, '#596273') + D.rect(0, T0 - 11.6, 100, 1, '#d8cfbd') + D.line(0, T0 - 5.2, 100, T0 - 5.2, '#ffffff', 0.5, 'stroke-dasharray="4 3.400" opacity=".8"');
  } });

  /* ---------------------------------------------------------------- pictures */
  var cab = function (x, y, s, c, ang, bag, left) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + (ang || 0).toFixed(1) + ') scale(' + (left ? -s : s) + ' ' + s + ')">' + P.car(0, 0, 1, c) + D.rect(-2.2, -11.2, 4.4, 1.9, '#fff3b0', 0.6) + (bag ? D.pic(bag, -0.4, -14, 7) : '') + '</g>'; };
  var pin = function (x, y, e, c, s) { return P.at(x, y, s || 1, D.oval(0, 0.2, 2.2, 0.7, 'rgba(20,24,40,.3)') + '<path d="M0 0C-1.400 -3.600 -5.400 -5.600 -5.400 -9.600a5.400 5.400 0 0 1 10.800 0C5.400 -5.600 1.400 -3.600 0 0z" fill="' + c + '" stroke="#ffffff" stroke-width=".7"/>' + D.circ(0, -9.6, 3.9, '#ffffff') + D.pic(e, 0, -9.6, 6)); };
  var chip = function (x, y, t, c, size, anchor) { size = size || 3.7; var w = String(t).length * size * 0.56 + 3, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2; return D.rect(x0, y - size * 0.95, w, size * 1.75, c, size * 0.6) + K.txt(x0 + w / 2, y + size * 0.27, t, size, '#ffffff'); };
  var neg = function (v) { return String(v).replace('-', '−'); }, x_ = function (m, v) { return (m === 1 ? '' : m === -1 ? '−' : neg(m)) + v; };
  var rule = function (r) { return 'y = ' + (r[0] ? x_(r[0], 'x') + (r[1] ? (r[1] > 0 ? ' + ' : ' − ') + Math.abs(r[1]) : '') : r[1]); };
  // a x + b y = c, in words of the colors
  var eq = function (e) { var s = e[0] ? x_(e[0], 'x') : ''; if (e[1]) s += s ? (e[1] < 0 ? ' − ' : ' + ') + x_(Math.abs(e[1]), 'y') : x_(e[1], 'y'); return s + ' = ' + neg(e[2]); };
  var go = function (X, ms, step, then) { if (fx.calm || !window.requestAnimationFrame) { step(1); if (then) then(); return; } var t0 = 0, f = function (t) { if (!X.stage.el.isConnected) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
  var up = function (id, n) { return n > 20 ? [{ tap: id, times: 20 }].concat(up(id, n - 20)) : n > 0 ? [{ tap: id, times: n }] : []; }, walk = function (less, more, by) { by = Math.round(by); return up(by > 0 ? more : less, Math.abs(by)); };
  var keys = function (X, list) { var n = list.length, w = (96 - (n - 1) * 1.6) / n, sp = list.map(function (k, i) { return X.key(k[0], k[1], 2 + w / 2 + i * (w + 1.6), w, !!k[4], k[2], k[3], n > 4 ? 3.7 : 4.1, 106); }); return { at: function (i) { return [2 + w / 2 + i * (w + 1.6) + 2, 113]; }, show: function (on) { sp.forEach(function (q) { if (on && X.started() && !X.won()) q.show(); else q.hide(); }); } }; };
  var miles = function (n) { return n + (n === 1 ? ' mile' : ' miles'); }, cash = function (v) { return '$' + (v % 1 ? v.toFixed(2) : v); };
  var single = function (t) { return /(s|x|ch|sh)es$/.test(t) ? t.slice(0, -2) : t.replace(/s$/, ''); };
  var n0 = 0, line2 = function (r, x) { return r[0] * x + r[1]; };
  // the price chart: a white sheet on the map. 6 miles across, 12 dollars up
  var chart = function (y0, uy) {
    var id = 'rw' + (n0 += 1), C = { x0: 13, ux: 13.4, y0: y0, uy: uy, X: function (v) { return 13 + v * 13.4; }, Y: function (v) { return y0 - v * uy; } };
    C.clip = function (s) { return '<clipPath id="' + id + '"><rect x="13" y="' + (C.Y(12) - 1.5) + '" width="82" height="' + (12 * uy + 2.6) + '"/></clipPath><g clip-path="url(#' + id + ')">' + s + '</g>'; };
    C.back = function (blank) { var s = D.rect(1.5, C.Y(12) - 4.4, 97, 12 * uy + 14, 'rgba(255,255,255,.95)', 3, 'stroke="#d9ccb2" stroke-width=".4"'), i; if (blank) for (i = 0; i < 24; i++) s += D.rect(C.X(i % 6) + 1.3, C.Y(12 - 3 * Math.floor(i / 6)) + 1.2, 10.8, 3 * uy - 2.4, ['#f3ebdb', '#efe5d1', '#f5eee1'][(i * 5) % 3], 1.2) + (i === 9 || i === 20 ? D.rect(C.X(i % 6) + 1.3, C.Y(12 - 3 * Math.floor(i / 6)) + 1.2, 10.8, 3 * uy - 2.4, '#dcedc9', 1.2) + D.circ(C.X(i % 6) + 4, C.Y(12 - 3 * Math.floor(i / 6)) + 5, 1.6, '#b9dba0') + D.circ(C.X(i % 6) + 8.6, C.Y(12 - 3 * Math.floor(i / 6)) + 7, 1.6, '#b9dba0') : ''); for (i = 0; i <= 6; i++) s += D.line(C.X(i), C.Y(0), C.X(i), C.Y(12), 'rgba(29,36,51,.12)', 0.3) + K.txt(C.X(i), y0 + 4.6, i, 3.5, INK); for (i = 0; i <= 12; i++) s += D.line(C.X(0), C.Y(i), C.X(6), C.Y(i), 'rgba(29,36,51,.12)', i % 2 ? 0.16 : 0.3) + (i % 2 || !i ? '' : K.txt(11.6, C.Y(i) + 1.2, i, 3.5, INK, 'end')); return s + D.line(C.X(0), C.Y(0), C.X(6), C.Y(0), INK, 0.7) + D.line(C.X(0), C.Y(0), C.X(0), C.Y(12), INK, 0.7) + K.txt(C.X(6), y0 + 8.6, 'x: miles ▶', 3.4, INK, 'end') + K.txt(14.4, C.Y(12) - 1.2, '▲ y: price in $', 3.4, INK, 'start'); };
    C.road = function (r, c, more) { return C.clip('<g ' + (more || '') + '>' + D.line(C.X(0), C.Y(r[1]), C.X(6), C.Y(line2(r, 6)), P.dark(c, 0.12), 3.4) + D.line(C.X(0), C.Y(r[1]), C.X(6), C.Y(line2(r, 6)), c, 2.8) + D.line(C.X(0), C.Y(r[1]), C.X(6), C.Y(line2(r, 6)), '#ffffff', 0.4, 'stroke-dasharray="1.8 1.6"') + '</g>'); };
    C.ang = function (m) { return -Math.atan2(m * uy, 13.4) * 180 / Math.PI; };
    C.car = function (r, x, c, bag) { var y = line2(r, x); return y < -0.6 || y > 12.4 ? '' : cab(C.X(x), C.Y(y) - 1.2, 0.5, c, C.ang(r[0]), bag); };
    // two dashed lines from a spot to the axes, with the two numbers of the pair
    C.pair = function (x, y, c) { return D.line(C.X(x), C.Y(0), C.X(x), C.Y(y), c, 0.5, 'stroke-dasharray="1.4 1.2"') + D.line(C.X(0), C.Y(y), C.X(x), C.Y(y), c, 0.5, 'stroke-dasharray="1.4 1.2"') + chip(C.X(x), y0 + 3.5, x, c, 3.7) + chip(7.6, C.Y(y), '$' + y, c, 3.7); };
    return C;
  };
  // the two rule cards on top. sub: a small second line; on: 1 works, -1 does not, 0 nothing to say yet
  var cards = function (a, b, sa, sb, oa, ob) { return [[25.5, a, PINK, 'Pink', sa, oa, ROSE], [74.5, b, TEAL, 'Teal', sb, ob, MINT]].map(function (q) { var x = q[0] - 23.5; return D.rect(x, 24.8, 47, 11.8, '#ffffff', 2.4, 'stroke="' + q[2] + '" stroke-width=".8"') + D.rect(x, 24.8, 9.6, 11.8, q[2], 2.4) + K.txt(x + 4.8, 31.8, q[3], 3.3, '#ffffff') + K.txt(x + 11.4, q[4] ? 29.8 : 32.3, rule(q[1]), q[4] ? 4.2 : 4.8, INK, 'start') + (q[4] ? K.txt(x + 11.4, 34.6, q[4], 3.3, '#5b6473', 'start') : '') + (q[5] ? D.circ(x + 43, 30.6, 2.5, q[5] > 0 ? '#0f9d63' : '#e8ddc8') + D.path(q[5] > 0 ? 'M' + (x + 41.8) + ' 30.700l1 1.100 1.700 -2.200' : 'M' + (x + 42) + ' 30.600h2', 'none', 'stroke="' + (q[5] > 0 ? '#ffffff' : '#8b8168') + '" stroke-width=".8"') : ''); }).join(''); };
  var solve = function (p, t) { return p[0] === t[0] ? null : (function (x) { return [nice(x), nice(line2(p, x))]; })((t[1] - p[1]) / (p[0] - t[0])); };
  var okRule = function (r) { return Array.isArray(r) && r.length === 2 && r[0] % 1 === 0 && Math.abs(r[0]) <= 4 && r[1] % 1 === 0 && r[1] >= 0 && r[1] <= 12; };

  var M = {};
  /* 1. the spot that is on both roads */
  M.meet = {
    read: function (o, name) { if (!okRule(o.p) || !okRule(o.t)) bad(name + ' needs `p` and `t` as [slope, start]'); var s = solve(o.p, o.t), t = o.trap; if (!s || s[0] % 1 || s[1] % 1 || s[0] < 0 || s[0] > 6 || s[1] < 0 || s[1] > 12) bad(name + ': the roads must meet on a whole spot inside the chart'); if (!Array.isArray(t) || (t[0] === s[0] && t[1] === s[1])) bad(name + ' needs a `trap` spot'); return { p: o.p, t: o.t, x: s[0], y: s[1], trap: t, hide: !!o.hide }; },
    data: function () { return { x: 0, y: 0 }; }, action: 'Book it', say: function (r) { return r.hide ? 'No roads on this map. Find the spot that fits both rules.' : 'Drag the pin to the one spot that is on both roads.'; },
    ask: function (r) { return r.hide ? 'Which miles and price work in both rules? Drop the pin.' : 'Where do both rides cost the same? Drop the pin there.'; },
    win: function (r) { return '(' + r.x + ', ' + r.y + ') works in both: ' + miles(r.x) + ' and $' + r.y + '.'; }, why: function (r) { return r.trap[1] === 0 ? 'x = ' + r.x + ' is only half of it. The pin also needs the price, y.' : 'That spot fits only one rule. A solution has to work in both.'; },
    steps: function (r, slip) { var a = slip ? r.trap : [r.x, r.y]; return up('xu', a[0]).concat(up('yu', a[1])); }, check: function (r, d) { return d.x === r.x && d.y === r.y; }, trap: function (r, d) { return d.x === r.trap[0] && d.y === r.trap[1]; },
    scene: function (X, r, d, st) {
      var C = chart(89, 3.85), run = -1, mv = function (k, dv, hi) { return function () { var v = d[k] + dv; if (v < 0 || v > hi) { sound('no'); return; } d[k] = v; d.moved = true; sound('tick'); }; }, ks = keys(X, [['xd', 'miles −', 'One mile less', mv('x', -1, 6)], ['xu', 'miles +', 'One mile more', mv('x', 1, 6)], ['yd', '$ −', 'One dollar less', mv('y', -1, 12)], ['yu', '$ +', 'One dollar more', mv('y', 1, 12)]]);
      K.touch(st, { x: 3, y: 38, w: 94, h: 58, z: 8, on: function () { return X.started() && !X.won(); }, value: function () { return d.x * 100 + d.y; }, want: function (x, y) { return Math.max(0, Math.min(6, Math.round((x - 13) / 13.4))) * 100 + Math.max(0, Math.min(12, Math.round((89 - y) / 3.85))); }, set: function (v) { d.x = Math.floor(v / 100); d.y = v % 100; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      var calc = function (q) { return q[0] ? (q[0] === 1 ? d.x : neg(q[0]) + ' × ' + d.x) + (q[1] ? (q[1] > 0 ? ' + ' : ' − ') + Math.abs(q[1]) : '') + ' = $' + neg(line2(q, d.x)) : ''; };
      return {
        draw: function () {
          var won = X.won(), show = X.teach >= 1 || X.help || won, s = C.back(r.hide && run < 0), see = !r.hide || run >= 0, at = run >= 0 ? run * r.x : d.x, lamp = function (q) { return !show || !d.moved ? 0 : line2(q, d.x) === d.y ? 1 : -1; };
          s += cards(r.p, r.t, show ? calc(r.p) : '', show ? calc(r.t) : '', lamp(r.p), lamp(r.t)); if (see) s += C.road(r.p, PINK) + C.road(r.t, TEAL) + C.car(r.t, at, TEAL) + C.car(r.p, at, PINK); else s += D.text(C.X(3), C.Y(10.6), 'both roads are missing', 3.8, '#6f654c', 'middle', '#ffffff');
          s += C.pair(d.x, d.y, INK); if (won) s += D.circ(C.X(r.x), C.Y(r.y), 4.6, 'none', 'stroke="#ffb703" stroke-width="1.200" class="k-glow"'); return s + pin(C.X(d.x), C.Y(d.y), X.pick(), INK, 0.95) + (won && run >= 1 ? chip(C.X(r.x) + (r.x > 3 ? -9 : 9), C.Y(r.y) + (r.y > 9 ? 9 : -14), '(' + r.x + ', ' + r.y + ')', INK, 4.4, r.x > 3 ? 'end' : 'start') : '');
        },
        point: function () { return d.x !== r.x ? ks.at(d.x < r.x ? 1 : 0) : d.y !== r.y ? ks.at(d.y < r.y ? 3 : 2) : null; },
        miss: function () { var a = line2(r.p, d.x) === d.y, b = line2(r.t, d.x) === d.y; X.say(d.x === r.x && !d.y ? 'Right miles, but the pin says $0. Free rides do not exist.' : a || b ? 'That is only on the ' + (a ? 'Pink' : 'Teal') + ' road. ' + (a ? 'Teal' : 'Pink') + ' charges $' + neg(line2(a ? r.t : r.p, d.x)) + ' there.' : 'That spot is on no road at all. The driver is confused.'); fx.shake(st, 1); sound('toot'); X.later(4800, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { go(X, 1500, function (k) { run = k * k * (3 - 2 * k); paint(); }, function () { run = 1; sound('toot'); fx.boom(st, 'ring', C.X(r.x), C.Y(r.y), { colors: ['#ffb703'], size: 1.6 }); fx.boom(st, 'spark', C.X(r.x), C.Y(r.y), { n: 26, colors: [PINK, '#0aa596', '#ffb703'] }); paint(); then(); }); }
      };
    }
  };

  /* 2. build both roads, then read the crossing. Or see that there is none */
  M.draw = {
    read: function (o, name) { if (!okRule(o.p) || !okRule(o.t)) bad(name + ' needs `p` and `t` as [slope, start]'); var s = solve(o.p, o.t), t = o.trap; if (s && (s[0] * 2 % 1 || s[1] * 2 % 1 || s[0] < 0 || s[0] > 6 || s[1] < 0 || s[1] > 12)) bad(name + ': the crossing must be on halves inside the chart'); if (!Array.isArray(t) || (s && t[0] === s[0] && t[1] === s[1])) bad(name + ' needs a `trap` spot'); return { p: o.p, t: o.t, none: !s, x: s ? s[0] : 0, y: s ? s[1] : 0, trap: t }; },
    data: function () { return { a: 0, b: 0, x: 0, y: 0, never: 0, tab: 0 }; }, action: 'Check the map', say: function () { return 'Tilt each road to match its rule. Then pin the crossing.'; }, ask: function () { return 'Tilt both roads to fit the rules. Where do they meet?'; },
    win: function (r) { return r.none ? 'Both go up ' + r.p[0] + ' for each mile. The roads are parallel, so there is no solution.' : 'They meet at (' + r.x + ', ' + r.y + '): ' + miles(r.x) + ', ' + cash(r.y) + '.'; },
    why: function (r) { return r.none ? 'Look at the slopes. Roads with the same slope never meet.' : r.trap[0] === r.y && r.trap[1] === r.x ? 'Miles first, then dollars. You turned the pair around.' : 'Go straight down to read x, and straight across to read y.'; },
    steps: function (r, slip) { var end = slip ? r.trap : [r.x, r.y]; return walk('ad', 'au', r.p[0]).concat(walk('bd', 'bu', r.t[0]), [{ tap: 'tab' }], r.none && !slip ? [{ tap: 'never' }] : up('xu', end[0] * 2).concat(up('yu', end[1] * 2))); },
    check: function (r, d) { return d.a === r.p[0] && d.b === r.t[0] && (r.none ? d.never === 1 : !d.never && d.x === r.x && d.y === r.y); }, trap: function (r, d) { return !d.never && d.x === r.trap[0] && d.y === r.trap[1]; }, ready: function (r, d) { return !!d.never || d.x > 0 || d.y > 0; },
    scene: function (X, r, d, st) {
      var C = chart(89, 3.85), run = -1, who = 'p', lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, mv = function (k, dv, lo, hi) { return function () { var v = d[k] + dv; if (v < lo || v > hi) { sound('no'); return; } d[k] = v; if (k === 'x' || k === 'y') d.never = 0; d.moved = true; sound(k === 'a' || k === 'b' ? 'pop' : 'tick'); }; }, tab = function (v) { return function () { d.tab = v; sound('tick'); }; };
      var K1 = keys(X, [['ad', 'Pink ▼', 'Tilt the pink road down', mv('a', -1, -4, 4)], ['au', 'Pink ▲', 'Tilt the pink road up', mv('a', 1, -4, 4)], ['bd', 'Teal ▼', 'Tilt the teal road down', mv('b', -1, -4, 4)], ['bu', 'Teal ▲', 'Tilt the teal road up', mv('b', 1, -4, 4)], ['tab', 'Pin ▶', 'Go to the pin', tab(1), true]]);
      var K2 = keys(X, [['back', '◀ Tilt', 'Back to the roads', tab(0)], ['xd', 'x −', 'Pin half a mile left', mv('x', -0.5, 0, 6)], ['xu', 'x +', 'Pin half a mile right', mv('x', 0.5, 0, 6)], ['yd', '$ −', 'Pin half a dollar down', mv('y', -0.5, 0, 12)], ['yu', '$ +', 'Pin half a dollar up', mv('y', 0.5, 0, 12)], ['never', 'never!', 'These roads never meet', function () { d.never = d.never ? 0 : 1; d.moved = true; sound('chop'); }]]);
      // where a road's handle sits: somewhere on the road that is still on the chart
      var spot = function (m, b, x) { var i, y; for (i = x; i > 0.6; i -= 0.25) { y = m * i + b; if (y >= 0.4 && y <= 11.4) return [C.X(i), C.Y(y)]; } return [C.X(0.7), C.Y(lim(m * 0.7 + b, 0, 12))]; }, hand = function (q, c) { return D.circ(q[0], q[1], 3.3, '#ffffff', 'stroke="' + c + '" stroke-width="1.100"') + D.path('M' + (q[0] - 1.2) + ' ' + (q[1] - 0.7) + 'l1.200 -1.200 1.200 1.200M' + (q[0] - 1.2) + ' ' + (q[1] + 0.7) + 'l1.200 1.200 1.200 -1.200', 'none', 'stroke="' + c + '" stroke-width=".8"'); };
      K.touch(st, { x: 3, y: 38, w: 94, h: 58, z: 8, on: function () { return X.started() && !X.won(); },
        start: function (p) { var L = [['p', [C.X(d.x), C.Y(d.y) - 6]], ['a', spot(d.a, r.p[1], 3)], ['b', spot(d.b, r.t[1], 5)]], best = 1e9; L.forEach(function (q) { var e = Math.hypot(p[0] - q[1][0], p[1] - q[1][1]); if (e < best) { best = e; who = q[0]; } }); if (d.tab === 1 && best > 9) who = 'p'; if (who === 'p') { d.tab = 1; d.never = 0; } },
        value: function () { return who === 'p' ? d.x * 200 + d.y * 2 : who === 'a' ? d.a : d.b; }, want: function (x, y) { if (who === 'p') return lim(Math.round((x - 13) / 6.7), 0, 12) * 100 + lim(Math.round((89 - y) / 1.925), 0, 24); var b = who === 'a' ? r.p[1] : r.t[1]; return lim(Math.round(((89 - y) / 3.85 - b) / Math.max(0.8, (x - 13) / 13.4)), -4, 4); },
        set: function (v) { if (who === 'p') { d.x = Math.floor(v / 100) / 2; d.y = v % 100 / 2; } else d[who] = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
      return {
        draw: function () {
          var won = X.won(), show = X.teach >= 1 || X.help || won, s = C.back(), a = [d.a, r.p[1]], b = [d.b, r.t[1]], far = r.none ? 5.6 : r.x, sub = function (q, now) { return show ? 'yours: ' + (now < 0 ? '−$' : '+$') + Math.abs(now) + ' a mile' : ''; }; K1.show(!d.tab); K2.show(!!d.tab);
          s += cards(r.p, r.t, sub(r.p, d.a), sub(r.t, d.b), show ? (d.a === r.p[0] ? 1 : -1) : 0, show ? (d.b === r.t[0] ? 1 : -1) : 0) + C.road(a, PINK) + C.road(b, TEAL) + D.rect(C.X(0) - 1.6, C.Y(r.p[1]) - 1.6, 3.2, 3.2, PINK, 0.8) + D.rect(C.X(0) - 1.6, C.Y(r.t[1]) - 1.6, 3.2, 3.2, TEAL, 0.8);
          if (won) s += C.car(b, Math.max(0, run) * far, TEAL) + C.car(a, Math.max(0, run) * far, PINK); else s += hand(spot(d.a, r.p[1], 3), PINK) + hand(spot(d.b, r.t[1], 5), TEAL);
          if (d.never) s += '<g class="k-pop">' + D.rect(32, 57, 46, 11, INK, 2.4) + K.txt(55, 64.4, 'they never meet', 4.6, '#ffffff') + '</g>'; else s += C.pair(d.x, d.y, INK) + pin(C.X(d.x), C.Y(d.y), X.pick(), INK, 0.85); return s;
        },
        point: function () { if (d.a !== r.p[0] || d.b !== r.t[0]) return d.tab ? K2.at(0) : d.a !== r.p[0] ? K1.at(d.a < r.p[0] ? 1 : 0) : K1.at(d.b < r.t[0] ? 3 : 2); if (!d.tab) return K1.at(4); if (r.none) return d.never ? null : K2.at(5); return d.x !== r.x ? K2.at(d.x < r.x ? 2 : 1) : d.y !== r.y ? K2.at(d.y < r.y ? 4 : 3) : null; },
        miss: function () { X.say(d.a !== r.p[0] ? 'Pink does not match its rule yet. Look at the number by x.' : d.b !== r.t[0] ? 'Teal does not match its rule yet. Look at the number by x.' : r.none ? 'No crossing there. Will these two ever get closer?' : d.never ? 'They do meet. Follow both roads.' : d.x === r.y && d.y === r.x ? 'Miles go across, dollars go up. You swapped them.' : 'The roads fit. Now put the pin right on the crossing.'); fx.shake(st, 1); sound('toot'); X.later(4800, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { go(X, 1700, function (k) { run = k * k * (3 - 2 * k); paint(); }, function () { run = 1; sound('toot'); if (!r.none) { fx.boom(st, 'ring', C.X(r.x), C.Y(r.y), { colors: ['#ffb703'], size: 1.6 }); fx.boom(st, 'spark', C.X(r.x), C.Y(r.y), { n: 26, colors: [PINK, '#0aa596', '#ffb703'] }); } paint(); then(); }); }
      };
    }
  };

  /* 3. two unknown prices. Get rid of one color, fit the other to the bill, then go back */
  var tri = function (e) { return Array.isArray(e) && e.length === 3 && e.every(function (v) { return v % 1 === 0; }); };
  var bills = {
    read: function (o, name) {
      var sw = o.kind === 'swap', r = { swap: sw }, x, y; if (sw) { if (!Array.isArray(o.rule) || !tri(o.bill) || o.bill[0] < 0 || o.bill[1] < 1 || !(o.rule[0] > 0)) bad(name + ' needs `rule` [k, c] and `bill` [a, b, total]'); r.k = o.rule[0]; r.c = o.rule[1]; r.one = o.bill; r.two = null; x = (o.bill[2] - o.bill[1] * r.c) / (o.bill[0] + o.bill[1] * r.k); y = r.k * x + r.c; r.good = { swap: [o.bill[0] + o.bill[1] * r.k, 0, o.bill[2] - o.bill[1] * r.c] }; }
      else { if (!tri(o.one) || !tri(o.two)) bad(name + ' needs `one` and `two` as [a, b, total]'); r.one = o.one; r.two = o.two; var det = o.one[0] * o.two[1] - o.two[0] * o.one[1]; x = (o.one[2] * o.two[1] - o.two[2] * o.one[1]) / det; y = (o.one[0] * o.two[2] - o.two[0] * o.one[2]) / det; r.good = {}; [['add', 1], ['sub', -1]].forEach(function (q) { var e = [0, 1, 2].map(function (i) { return o.one[i] + q[1] * o.two[i]; }); if (!e[0] !== !e[1]) r.good[q[0]] = e; }); if (!r.good.add && !r.good.sub) bad(name + ': neither adding nor taking away gets rid of a color'); }
      if (!(x > 0) || !(y > 0) || x % 1 || y % 1 || x > 20 || y > 20) bad(name + ': the prices ' + x + ' and ' + y + ' must be whole, 1 to 20'); r.x = x; r.y = y; r.op = sw ? 'swap' : r.good.add ? 'add' : 'sub'; r.story = o.story; return r;
    },
    data: function () { return { op: '', x: 0, y: 0 }; }, action: 'Pay up', say: function (r) { return r.swap ? 'Trade the teal ticket for pink ones. Then make the pink ones fit the bill.' : 'Add the receipts or take one away, so one color is gone.'; },
    ask: function (r) { return r.story || (r.swap ? 'Find both prices. First trade in the teal ticket.' : 'Find both prices. First get rid of one color.'); },
    win: function (r) { return 'Pink is $' + r.x + ' and teal is $' + r.y + '. Both receipts are true: ' + (r.swap ? r.y + ' = ' + (r.k > 1 ? r.k + ' × ' : '') + r.x + (r.c ? ' + ' + r.c : '') : (r.two[0] > 1 ? r.two[0] + ' × ' : '') + r.x + (r.two[1] < 0 ? ' − ' : ' + ') + r.y + ' = ' + r.two[2]) + '.'; },
    why: function (r) { var one = r.good[r.op][0] ? 'x' : 'y'; return 'One price is only half the job. Put ' + one + ' back into a receipt to find ' + (one === 'x' ? 'y' : 'x') + '.'; },
    steps: function (r, slip) { var e = r.good[r.op], px = !!e[0]; return [{ tap: r.op }].concat(slip ? (px ? up('xu', r.x) : up('yu', r.y)) : up('xu', r.x).concat(up('yu', r.y))); },
    check: function (r, d) { return d.x === r.x && d.y === r.y && !!r.good[d.op]; }, trap: function (r, d) { return (d.x === r.x && !d.y) || (d.y === r.y && !d.x); }, ready: function (r, d) { return d.x + d.y > 0; },
    scene: function (X, r, d, st) {
      var x0 = 5, W = 78, big = Math.max(r.one[2], r.two ? r.two[2] : 0, r.swap ? 0 : r.one[2] + r.two[2]), u = W / big, paid = false, set = function (k, dv) { return function () { var v = d[k] + dv; if (v < 0 || v > 20) { sound('no'); return; } d[k] = v; d.moved = true; sound('pop'); }; };
      var doOp = function (k) { return function () { d.op = k; d.moved = true; if (r.good[k]) {
        // the color that goes away: its two pieces meet in the middle and vanish. In a trade the teal ticket turns into pink ones
        var gone = r.good[k][0] ? TEAL : PINK, bit = function (c, t) { return '<div style="width:100%;height:62%;border-radius:1cqw;background:' + c + ';color:#fff;display:grid;place-items:center;font:700 4cqw/1 Lexend,Fredoka,sans-serif">' + t + '</div>'; }, nm = gone === TEAL ? 'y' : 'x', poof = function () { sound('ding'); fx.boom(st, 'smoke', 46, 58, { n: 20, colors: ['#ffffff', '#bfe9e3', '#f9c9de'] }); fx.boom(st, 'spark', 46, 68, { n: 20, colors: [PINK, '#0aa596', '#ffb703'] }); };
        if (r.swap) { fx.fly(st, '', [60, 36], [46, 58], { html: bit(TEAL, 'y'), size: 16, ms: 620, high: 6, then: poof }); for (var i = 0; i < r.k; i++) fx.fly(st, '', [14 + i * 12, 57], [34 + i * 14, 69], { html: bit(PINK, 'x'), size: 11, ms: 900, high: 8 }); }
        else { fx.fly(st, '', [60, 36], [46, 58], { html: bit(gone, nm), size: 14, ms: 720, high: 4 }); fx.fly(st, '', [34, 52], [46, 58], { html: bit(gone, (k === 'add' ? '− ' : '') + nm), size: 14, ms: 720, high: 4, then: poof }); }
      } else { sound('no'); X.say('Still two colors in there. Try the other way.'); X.wave += 1; } }; };
      var K1 = keys(X, r.swap ? [['swap', 'Trade teal for ' + (r.k > 1 ? r.k + ' pink' : 'pink') + (r.c ? ' + $' + r.c : ''), 'Trade every teal ticket for what it is worth', doOp('swap'), true]] : [['add', 'Add the receipts', 'Add both receipts', doOp('add')], ['sub', 'Take 2 from 1', 'Take receipt 2 away from receipt 1', doOp('sub')]]), K2 = keys(X, [['xd', 'pink −', 'Pink one dollar less', set('x', -1)], ['xu', 'pink +', 'Pink one dollar more', set('x', 1)], ['yd', 'teal −', 'Teal one dollar less', set('y', -1)], ['yu', 'teal +', 'Teal one dollar more', set('y', 1)]]);
      var free = function () { return !!r.good[d.op]; }, live = function () { return X.started() && !X.won() && free(); };
      if (r.swap) K.hot(X, 'trade', 50, 37, 90, 16, 'The first receipt. Tap to trade the teal ticket', function () { if (free()) { sound('tick'); return; } doOp('swap')(); });
      K.touch(st, { x: 3, y: 79, w: 46, h: 19, z: 11, on: live, scrub: { x: ['xd', 'xu'], y: ['xd', 'xu'] }, per: 3.6, tap: 'xu' }); K.touch(st, { x: 51, y: 79, w: 46, h: 19, z: 11, on: live, scrub: { x: ['yd', 'yu'], y: ['yd', 'yu'] }, per: 3.6, tap: 'yu' });
      // one receipt as a bar. The outline is the bill, the tickets are as wide as the price the child gave them
      var bar = function (y, e, tag, c) {
        var len = e[2] * u, s = K.txt(x0, y - 1.6, tag, 3.5, '#5b6473', 'start') + K.txt(x0 + W + 12, y - 1.6, eq([e[0], e[1], e[2]]) + (c ? '' : ''), 4.3, INK, 'end') + D.rect(x0, y, len, 9, '#fbf4e4', 1, 'stroke="' + INK + '" stroke-width=".5"'), n = Math.abs(e[0]) + Math.abs(e[1]), at = x0, i, guess = (len + (e[1] < 0 ? 14 : 0)) / Math.max(1, e[0] + (e[1] > 0 ? e[1] : 0)), tick = function (v, col, name) { var w = v ? v * u : guess; s += D.rect(at + 0.3, y + 0.7, Math.max(0.6, w - 0.6), 7.6, col, 1, v ? '' : 'opacity=".42" stroke="' + col + '" stroke-width=".5" stroke-dasharray="1.200 1"') + (w > 5 ? K.txt(at + w / 2, y + 6, v ? '$' + v : name, w > 9 ? 4 : 3.2, '#ffffff') : ''); at += w; };
        for (i = 0; i < e[0]; i++) tick(d.x, PINK, 'x'); for (i = 0; i < e[1]; i++) tick(d.y, TEAL, 'y');
        var far = Math.max(len, 8, at - x0); if (e[1] < 0) { var w = (d.y ? d.y * u : 14) * -e[1]; s += D.rect(at - w, y + 0.2, w, 8.6, 'rgba(7,135,124,.30)', 0.6, 'stroke="' + TEAL + '" stroke-width=".7" stroke-dasharray="1.200 1"') + K.txt(at - w / 2, y + 6, '− y', 3.8, '#ffffff'); at -= w; }
        var full = (!e[0] || d.x) && (!e[1] || d.y), fit = full && Math.abs(at - x0 - len) < 0.01; if (full) s += D.circ(x0 + far + 4.4, y + 4.6, 2.7, fit ? '#0f9d63' : '#ff8a5c') + (fit ? D.path('M' + (x0 + far + 3) + ' ' + (y + 4.7) + 'l1.200 1.200 1.900 -2.400', 'none', 'stroke="#ffffff" stroke-width=".9"') : K.txt(x0 + far + 4.4, y + 5.9, at - x0 > len ? '>' : '<', 3.8, '#ffffff')); return s;
      };
      var ticket = function (x, c, name, v, on) { return D.rect(x, 80, 45, 17, on ? c : P.mix(c, '#ffffff', 0.55), 2.6) + D.circ(x, 88.5, 2.4, '#efe6d4') + D.circ(x + 45, 88.5, 2.4, '#efe6d4') + D.line(x + 15, 82, x + 15, 95, 'rgba(255,255,255,.7)', 0.5, 'stroke-dasharray="1.200 1.200"') + K.txt(x + 9, 90.8, name, 6.4, '#ffffff') + K.txt(x + 30, 91.6, v ? '$' + v : '$ ?', 8, '#ffffff') + (paid ? '<g transform="rotate(-14 ' + (x + 28) + ' 88)">' + D.rect(x + 15, 83.6, 27, 9, 'none', 1.4, 'stroke="#ffd23f" stroke-width="1.100"') + '</g>' : ''); };
      return {
        draw: function () {
          var s = D.rect(1.5, 25, 97, 53, 'rgba(255,255,255,.96)', 3, 'stroke="#d9ccb2" stroke-width=".4"'), ok = free(), e = r.good[d.op]; K1.show(!ok); K2.show(ok);
          s += bar(31.5, r.one, 'receipt 1');
          if (r.swap) { var w = Math.max(26, d.y ? d.y * u : 26), kx = d.x ? d.x * u : (w - (r.c ? 8 : 0)) / r.k, i, cx = d.x ? r.c * u : 8; s += K.txt(x0, 46.6, 'the rule', 3.5, '#5b6473', 'start') + K.txt(x0 + W + 12, 46.6, rule([r.k, r.c]), 4.3, INK, 'end') + D.rect(x0 + 0.3, 48.4, (d.y ? d.y * u : w) - 0.6, 5, TEAL, 0.9, d.y ? '' : 'opacity=".5"') + K.txt(x0 + (d.y ? d.y * u : w) / 2, 52.2, d.y ? '$' + d.y : 'y', 3.6, '#ffffff'); for (i = 0; i < r.k; i++) s += D.rect(x0 + i * kx + 0.3, 54, kx - 0.6, 5, PINK, 0.9, d.x ? '' : 'opacity=".5"') + (kx > 5 ? K.txt(x0 + (i + 0.5) * kx, 57.8, d.x ? '$' + d.x : 'x', 3.6, '#ffffff') : ''); if (r.c) s += D.rect(x0 + r.k * kx + 0.3, 54, cx - 0.6, 5, '#e0a100', 0.9) + (cx > 4 ? K.txt(x0 + r.k * kx + cx / 2, 57.7, '$' + r.c, 3.2, '#ffffff') : ''); }
          else s += bar(47.5, r.two, 'receipt 2');
          if (ok) { s += '<g class="' + (d.x + d.y ? '' : 'k-pop') + '">' + bar(65, [Math.abs(e[0]), Math.abs(e[1]), Math.abs(e[2])], r.swap ? 'after the trade' + (r.c ? ', $' + r.c * r.one[1] + ' off' : '') : d.op === 'add' ? 'added' : '1 take away 2') + '</g>'; }
          else s += D.rect(x0, 65, W, 9, 'none', 1.4, 'stroke="#c9b98f" stroke-width=".6" stroke-dasharray="2 1.600"') + K.txt(x0 + W / 2, 70.8, d.op ? 'still two colors' : 'only one color may be left here', 3.7, '#8b8168');
          return s + ticket(3, PINK, 'x', d.x, ok) + ticket(52, TEAL, 'y', d.y, ok);
        },
        point: function () { if (!free()) return r.swap ? K1.at(0) : K1.at(r.op === 'add' ? 0 : 1); return d.x !== r.x ? K2.at(d.x < r.x ? 1 : 0) : d.y !== r.y ? K2.at(d.y < r.y ? 3 : 2) : null; },
        miss: function () { var e = r.good[d.op], half = d.x === r.x ? 'x' : d.y === r.y ? 'y' : ''; X.say(!e ? 'Two unknowns at once is a mess. Get rid of one color.' : half && !(d.x && d.y) ? 'One price is right. The other ticket is still blank.' : half ? 'One price is right. Look at the bar that does not fit.' : 'The tickets do not fill the bill. Watch the bottom bar.'); fx.shake(st, 1); sound('toot'); X.later(4800, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { X.sk.after(fx.calm ? 5 : 500, function () { paid = true; sound('chop'); paint(); fx.boom(st, 'coin', 26, 86, { n: 14 }); fx.boom(st, 'coin', 74, 86, { n: 14 }); X.sk.after(fx.calm ? 5 : 500, then); }); paint(); }
      };
    }
  };
  M.swap = bills; M.cancel = bills;

  /* 4. from words to two rules. The numbers are tiles, and the street acts out whatever was written */
  var story = {
    read: function (o, name) {
      var r; if (o.kind === 'split') { var a = (o.sum + o.more) / 2; if (!(o.sum % 1 === 0) || !(o.more > 0) || a % 1 || o.sum > 40) bad(name + ' needs `sum` and `more` that give whole parts'); r = { split: true, sum: o.sum, more: o.more, ans: a, names: o.names || ['long', 'short'], tiles: [o.more, o.sum], want: [o.sum, o.more], slip: [o.more, o.sum] }; }
      else { var e = o.each, k; if (!Array.isArray(e) || !(o.n % 1 === 0) || o.n > 10 || e[0] <= e[1]) bad(name + ' needs `n` (up to 10), `total` and `each` [bigger, smaller]'); k = (o.total - o.n * e[1]) / (e[0] - e[1]); if (k % 1 || k <= 0 || k >= o.n) bad(name + ': the total does not give a whole number of each'); r = { n: o.n, total: o.total, each: e, ans: k, names: o.names || ['vans', 'bikes'], tiles: K.mix([o.n, o.total, e[0], e[1]], 'rw' + o.n + o.total), want: [o.n, e[0], e[1], o.total], slip: [o.total, e[0], e[1], o.n] }; if (r.want.filter(function (v, i) { return r.want.indexOf(v) !== i; }).length) bad(name + ': all four numbers must differ'); }
      r.story = o.story; r.car = o.car; return r;
    },
    data: function (r) { return { s: r.want.map(function () { return null; }), k: 0 }; }, action: 'Send it', say: function (r) { return r.split ? 'Drag each number into its rule. Then slide the stop sign.' : 'Drag the four numbers into the two rules. Then swap rides until the money fits.'; },
    ask: function (r) { return r.story || (r.split ? 'Two trips make ' + r.sum + ' miles. One is ' + r.more + ' miles longer.' : r.n + ' rides made $' + r.total + '. ' + r.names[0].charAt(0).toUpperCase() + r.names[0].slice(1) + ' are $' + r.each[0] + ', ' + r.names[1] + ' $' + r.each[1] + '.'); },
    win: function (r) { return r.split ? r.ans + ' + ' + (r.sum - r.ans) + ' = ' + r.sum + ' and ' + r.ans + ' − ' + (r.sum - r.ans) + ' = ' + r.more + '. The trips are ' + r.ans + ' and ' + (r.sum - r.ans) + '.' : r.ans + ' ' + r.names[0] + ' and ' + (r.n - r.ans) + ' ' + r.names[1] + ': ' + r.ans * r.each[0] + ' + ' + (r.n - r.ans) * r.each[1] + ' = ' + r.total + '.'; },
    why: function (r) { return r.split ? r.sum + ' is what they make together. ' + r.more + ' is how much longer one is.' : 'One rule counts rides: ' + r.n + '. The other counts dollars: ' + r.total + '. Do not mix them.'; },
    steps: function (r, slip) { var w = slip ? r.slip : r.want; return w.map(function (v, i) { return { drag: 'tile' + r.tiles.indexOf(v), to: 'slot' + i }; }).concat(slip ? [] : up('more', r.ans)); },
    check: function (r, d) { return d.k === r.ans && r.want.every(function (v, i) { return d.s[i] === v; }); }, trap: function (r, d) { return r.slip.every(function (v, i) { return d.s[i] === v; }); }, ready: function (r, d) { return d.s.every(function (v) { return v !== null; }); },
    scene: function (X, r, d, st) {
      var zones = [], off = 0, A = r.split ? [[70, 32], [70, 45]] : [[70, 32], [12, 45], [44, 45], [84, 45]], n = r.split ? 2 : 4, cap = function () { return r.split ? Math.min(40, d.s[0] || 0) : Math.min(10, d.s[0] || 0); };
      var sync = function () { d.s = zones.map(function (z) { return z.sprites[0] ? z.sprites[0].value : null; }); d.moved = true; d.k = Math.min(d.k, cap()); };
      A.forEach(function (p, i) { zones[i] = st.zone({ id: 'slot' + i, x: p[0] - 6.5, y: p[1] - 5, w: 13, h: 10, look: 'ghost', capacity: 1, swap: true, layout: 'flow', pad: 0, label: r.split ? (i ? 'How much longer' : 'Both together') : ['How many rides', 'Price of ' + r.names[0], 'Price of ' + r.names[1], 'All the money'][i], showLabel: false, onDrop: function () { sync(); sound('pop'); X.say(X.askFor()); X.draw(); } }); });
      st.zone({ id: 'pool', x: 8, y: 52.6, w: 84, h: 12.6, look: 'ghost', layout: 'flow', gap: 4, pad: 1, label: 'The numbers', showLabel: false, onDrop: function () { sync(); X.draw(); } }).el.style.opacity = 0.001;
      r.tiles.forEach(function (v, i) { X.g(st.sprite({ id: 'tile' + i, html: K.tile(v, true, 5), w: 12.4, h: 9.8, drag: true, zone: 'pool', kind: 'num', value: v, label: 'The number ' + v })); });
      var mv = function (dv) { return function () { var v = d.k + dv; if (v < 0 || v > cap()) { sound('no'); if (!cap()) X.say('Place the numbers first. Then the street fills up.'); return; } d.k = v; d.moved = true; sound('pop'); }; };
      var ks = keys(X, r.split ? [['less', 'stop ◀', 'Stop sign one mile back', mv(-1)], ['more', 'stop ▶', 'Stop sign one mile on', mv(1)]] : [['less', 'one more ' + single(r.names[1]), 'Swap one ' + single(r.names[0]) + ' for a ' + single(r.names[1]), mv(-1)], ['more', 'one more ' + single(r.names[0]), 'Swap one ' + single(r.names[1]) + ' for a ' + single(r.names[0]), mv(1)]]);
      K.touch(st, { x: 3, y: 68, w: 94, h: 29, z: 8, on: function () { return X.started() && !X.won() && cap() > 0; }, value: function () { return d.k; }, want: function (x) { return Math.max(0, Math.min(cap(), Math.round((x - 6) / 88 * cap()))); }, inc: 'more', dec: 'less' });
      var word = function (x, y, t, c, a) { return K.txt(x, y + 1.6, t, 4.4, c || INK, a); }, slot = function (p) { return D.rect(p[0] - 6.5, p[1] - 5, 13, 10, '#f3ead6', 2, 'stroke="#b9a67c" stroke-width=".6" stroke-dasharray="1.600 1.200"'); }, emo = r.car || (r.split ? '' : ['🚐', '🚲']);
      return {
        draw: function () {
          var s = D.rect(1.5, 25.4, 97, 40.6, 'rgba(255,255,255,.96)', 3, 'stroke="#d9ccb2" stroke-width=".4"'), i, c = cap(), won = X.won(), dx = off * off * 120; A.forEach(function (p) { s += slot(p); });
          if (r.split) s += word(60, 32, r.names[0] + ' + ' + r.names[1] + '  =', INK, 'end') + word(60, 45, r.names[0] + ' − ' + r.names[1] + '  =', INK, 'end') + K.txt(4, 29, '', 3);
          else s += word(61, 32, r.names[0] + ' + ' + r.names[1] + '  =', INK, 'end') + word(20, 45, r.names[0], PINK, 'start') + word(35.5, 45, '+', INK) + word(52, 45, r.names[1], TEAL, 'start') + word(74.5, 45, '=', INK) + K.txt(94, 32.9, 'rides', 3.4, '#8b8168', 'end') + K.txt(94, 53, 'dollars', 3.4, '#8b8168', 'end');
          // the street
          s += D.rect(1.5, 67.4, 97, 31, '#4d5566', 3) + D.line(4, 83, 96, 83, '#ffffff', 0.5, 'stroke-dasharray="4 3" opacity=".6"');
          if (!c) return s + K.txt(50, 81, 'place the numbers', 4.6, '#ffffff') + K.txt(50, 89.4, 'and the street acts them out', 3.6, '#cfd5e2');
          if (r.split) { var u = 88 / c, x = 6 + d.k * u, lng = d.k, sh = c - d.k, diff = d.s[1], good = diff !== null && lng - sh === diff; s += D.rect(6, 78, lng * u, 8, PINK, 1) + D.rect(x, 78, sh * u, 8, '#0aa596', 1); for (i = 1; i < c; i++) s += D.line(6 + i * u, 84.4, 6 + i * u, 86, 'rgba(255,255,255,.6)', 0.3); s += (lng ? K.txt(6 + lng * u / 2, 83.4, lng, 4.6, '#ffffff') : '') + (sh ? K.txt(x + sh * u / 2, 83.4, sh, 4.6, '#ffffff') : '') + D.line(x, 74, x, 90, '#ffffff', 0.9) + D.poly([[x - 1.6, 68.6], [x + 1.6, 68.6], [x + 3.4, 70.4], [x + 3.4, 73], [x + 1.6, 74.8], [x - 1.6, 74.8], [x - 3.4, 73], [x - 3.4, 70.4]], '#e2382f', 'stroke="#ffffff" stroke-width=".6"') + K.txt(6, 95.4, r.names[0] + ' − ' + r.names[1] + ' = ' + neg(lng - sh) + (diff === null ? '' : ', want ' + diff), 4, good ? '#8ff0c0' : '#ffffff', 'start') + (won ? cab(6 + (88 * off), 78, 0.6, PINK, 0, X.pick()) : ''); return s; }
          var pp = d.s[1], qq = d.s[2], cash = (pp || 0) * d.k + (qq || 0) * (c - d.k), want = d.s[3], per = Math.ceil(c / 2); for (i = 0; i < c; i++) { var row = i < per ? 0 : 1, vx = 9 + (i % per) * 90 / per + dx * (1 + (i % 3) * 0.2), van = i < d.k; s += D.rect(vx - 7.4, 70 + row * 12, 14.8, 10.4, van ? 'rgba(227,36,122,.5)' : 'rgba(10,165,150,.42)', 1.6) + D.pic(emo[van ? 0 : 1], vx - 2, 75 + row * 12, 9) + ((van ? pp : qq) !== null ? K.txt(vx + 5.2, 76.8 + row * 12, '$' + (van ? pp : qq), 3.4, '#ffffff') : ''); }
          return s + K.txt(6, 96.4, (d.s[0] > 10 ? d.s[0] + ' rides? Only 10 fit. ' : '') + '$' + cash + (want === null ? '' : ' of $' + want), 4, cash === want ? '#8ff0c0' : '#ffffff', 'start') + (d.s[0] > 10 ? '' : K.txt(94, 96.4, d.k + ' ' + r.names[0] + ', ' + (c - d.k) + ' ' + r.names[1], 3.6, '#cfd5e2', 'end'));
        },
        point: function () { for (var i = 0; i < n; i++) if (d.s[i] !== r.want[i]) { var sp = st.sprites['tile' + r.tiles.indexOf(r.want[i])]; return sp ? [sp.x + 2, sp.y + 6] : null; } return d.k !== r.ans ? ks.at(d.k < r.ans ? 1 : 0) : null; },
        miss: function () { var fine = r.want.every(function (v, i) { return d.s[i] === v; }); X.say(fine ? (r.split ? 'The rules are right. Slide the sign until the difference is ' + r.more + '.' : 'The rules are right. Swap rides until it makes $' + r.total + '.') : r.split ? 'Read it again. Which number is both trips together?' : d.s[0] === r.total ? r.total + ' rides? The street is not that long. That is dollars.' : 'Some numbers sit in the other slot. What does each one count?'); fx.shake(st, 1); sound('toot'); X.later(4800, function () { X.say(X.askFor()); }); },
        show: function (paint, then) { paint(); fx.boom(st, 'coin', 50, 80, { n: 24 }); X.sk.after(fx.calm ? 5 : 700, function () { sound('go'); go(X, 1000, function (k) { off = k; paint(); }, function () { off = r.split ? 1 : 0; paint(); then(); }); }); }
      };
    }
  };
  M.story = story; M.split = story;

  /* ---------------------------------------------------------------- "Let's do one together": the idea from zero, in the numbers of the round */
  var LESSON = {
    meet: function (r) { var f = function (q, n) { return n + ': ' + (q[0] === 1 ? r.x : neg(q[0]) + ' × ' + r.x) + (q[1] ? ' + ' + q[1] : '') + ' = $' + r.y + '.'; }; return ['The spot must work in both rules at the same time.', 'Try ' + miles(r.x) + '. ' + f(r.p, 'Pink') + ' ' + f(r.t, 'Teal'), 'Same price. So the pin goes to ' + miles(r.x) + ' and $' + r.y + '.']; },
    draw: function (r) { var t = function (q) { return (q[0] > 0 ? 'up $' : 'down $') + Math.abs(q[0]); }; return ['The number with x is the tilt. Pink goes ' + t(r.p) + ' each mile.', 'Teal goes ' + t(r.t) + ' each mile.', r.none ? 'Same tilt, so they stay $' + Math.abs(r.p[1] - r.t[1]) + ' apart. They never meet.' : 'They cross above ' + miles(r.x) + ', across from ' + cash(r.y) + '.']; },
    swap: function (r) { var e = r.good.swap; return ['One teal costs the same as ' + (r.k > 1 ? r.k + ' pinks' : 'one pink') + (r.c ? ' and $' + r.c : '') + '. So trade it.', (r.c ? 'Take off the $' + r.c * r.one[1] + '. ' : '') + 'Now ' + e[0] + ' pinks are $' + e[2] + '. One pink is ' + e[2] + ' ÷ ' + e[0] + ' = $' + r.x + '.', 'Then teal is ' + (r.k > 1 ? r.k + ' × ' : '') + r.x + (r.c ? ' + ' + r.c : '') + ' = $' + r.y + '.']; },
    cancel: function (r) { var e = r.good[r.op], px = !!e[0], n = Math.abs(px ? e[0] : e[1]), c = Math.abs(e[2]), a = px ? r.x : r.y; return [r.op === 'add' ? 'One receipt has + y, the other − y. Add them and y is gone.' : 'Both receipts have the same teal. Take one away and it is gone.', n > 1 ? n + (px ? ' pinks' : ' teals') + ' are $' + c + ', so one is ' + c + ' ÷ ' + n + ' = $' + a + '.' : 'One ' + (px ? 'pink' : 'teal') + ' is left. It costs $' + a + '.', 'Go back to a receipt: ' + (r.one[0] > 1 ? r.one[0] + ' × ' : '') + r.x + ' + ' + r.y + ' = ' + r.one[2] + '. Teal is $' + r.y + '.']; },
    story: function (r) { var d0 = r.each[0] - r.each[1], base = r.n * r.each[1]; return ['What does each number count? ' + r.n + ' is rides, ' + r.total + ' is dollars.', 'If all ' + r.n + ' are ' + r.names[1] + ', that is ' + r.n + ' × ' + r.each[1] + ' = $' + base + '.', 'Each ' + single(r.names[0]) + ' adds $' + d0 + ' more. $' + (r.total - base) + ' more takes ' + r.ans + '.']; },
    split: function (r) { var sh = r.sum - r.ans; return [r.sum + ' is both trips together. ' + r.more + ' is how much longer one is.', 'Take the extra ' + r.more + ' off: ' + (r.sum - r.more) + '. Half of that is ' + sh + '.', 'So the other one is ' + sh + ' + ' + r.more + ' = ' + r.ans + '.']; }
  };

  // "Watch one first!": what the hand does, and what the parts are
  var HOW = {
    meet: function (r) { return ['Every road shows a price. Miles go across, dollars go up.', 'Go to the mile where both roads meet.', { at: r.x, say: 'Now lift the pin up to the price.' }]; },
    draw: function (r) { var t = function (q, n) { return n + ' goes ' + (q[0] > 0 ? 'up $' : 'down $') + Math.abs(q[0]) + ' each mile. Tilt it.'; }, a = Math.abs(r.p[0]), b = Math.abs(r.t[0]); return [t(r.p, 'Pink'), { at: a, say: t(r.t, 'Teal') }, { at: a + b, say: r.none ? 'Same tilt. These two never meet!' : 'Now put the pin where the roads cross.' }]; },
    swap: function (r) { return ['One teal is worth ' + (r.k > 1 ? r.k + ' pinks' : '1 pink') + (r.c ? ' and $' + r.c : '') + '. Trade it in.', { at: 1, say: 'Only pink is left. Make the pinks fill the bar.' }, { at: 1 + r.x, say: 'Now set teal so its bar fits too.' }]; },
    cancel: function (r) { return [r.op === 'add' ? 'One receipt has + y, one has − y. Add them.' : 'Both receipts have a teal. Take one from the other.', { at: 1, say: 'One color is left. Make it fill the bar.' }, { at: 1 + r.x, say: 'Now the other price, so every bar fits.' }]; },
    story: function (r) { return [r.n + ' counts rides. It goes in the top rule.', 'Prices go next to their rides. All the dollars go last.', { at: 4, say: 'Now swap ' + r.names[1] + ' for ' + r.names[0] + ' until the money fits.' }]; },
    split: function (r) { return [r.sum + ' is both together. ' + r.more + ' is the difference.', { at: 2, say: 'Slide the stop sign until the difference is ' + r.more + '.' }]; }
  };

  S.shell.add('ridewars', function (spec) {
    var of = function (key) { return function (G) { var v = M[G.r.kind][key]; v = typeof v === 'function' ? v(G.r, G) : v; return typeof v === 'string' ? v.replace(/\((\S+), (\S+)\)/g, '($1,\u00a0$2)') : v; }; };
    return K.build('ridewars', spec, {
      picks: ['🧳', '🎸', '🪴', '🛹', '🏀', '🎨'], pickKey: 'bags', pickLabel: 'Bring this along', lines: ['What are you bringing?', 'Load it. Tap 3 times.'], intro: 'Pick your luggage. Load the car.', host: '🚕', hostLabel: 'The city dispatcher', emoji: '🚕', done: 'Truce. Both apps share the road.', last: 'Last ride. No help this time.', askSize: 4, cheerAt: [50, 60],
      read: function (o, name) { var m = M[o.kind], r; if (!m) bad(name + ' needs a `kind`: ' + Object.keys(M).join(', ')); r = m.read(o, name); r.kind = o.kind; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: function (G) { return LESSON[G.r.kind](G.r); }, how: function (G) { return HOW[G.r.kind](G.r); }, steps: function (G, slip) { return M[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return M[r.kind].check(r, d); }, trap: function (r, d) { return M[r.kind].trap(r, d); }, ready: function (r, d) { var f = M[r.kind].ready; return f ? f(r, d) : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, B = K.view(X, 0, 110, 100, 14, 2, true), V = K.view(X, 0, 22, 100, 78, 3, true), load = 0, slide = 0, A = M[r.kind].scene(X, r, d, st), cars = X.memo.cars || 0;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 76, h: 46, x: 50, y: 62, label: 'The car', hand: [60, 74], onTap: function (k) { load = k; fx.boom(st, 'dust', 50, 82, { n: 12, colors: ['#ffffff', '#d8cfbd'] }); if (k === 3) sound('toot'); } });
        var paint = function () { V.set(A.draw()); }, hop = -1, hk = 0, street = function () { var s = '', i, up = Math.sin(Math.min(1, hk) * Math.PI) * 7; for (i = 0; i < cars; i++) s += cab(90 - i * 18.4 + slide * 130, (i % 2 ? 122.6 : 121.4) - (i === hop ? up : 0), 0.62, i % 2 ? '#0aa596' : PINK, i === hop ? -up * 2 : 0, i === cars - 1 ? X.pick() : ['🎸', '🏀', '🪴', '🛹'][i % 4]); B.set(s); };
        // the traffic answers: a finger on a car makes it honk and hop
        var honks = X.memo.honks || 0; st.el.addEventListener('click', function (e) {
          if (X.demo || X.step() < 2 || slide) return; var b = st.el.getBoundingClientRect(), u = b.width / 100, x = (e.clientX - b.left) / u, y = (e.clientY - b.top) / u, i; if (y < 112.5 || y > 125 || !e.clientX) return;
          for (i = 0; i < cars; i++) if (Math.abs(x - (90 - i * 18.4)) < 7) { hop = i; X.memo.honks = honks += 1; sound('toot'); fx.boom(st, 'dust', 90 - i * 18.4, 122, { n: 10, colors: ['#ffffff', '#cfd5e2'] }); go(X, 420, function (k) { hk = k; street(); }); if (!X.won()) X.wave += 1; X.say(['Honk. It wants a tip.', 'Beep beep. Traffic, but musical.', 'Honk. The meter is not running. Probably.', 'Beep. That one has the good snacks.'][(honks - 1) % 4]); X.later(2200, function () { X.say(X.askFor()); }); return; }
        });
        return {
          draw: function () {
            if (!X.started()) { var c = X.step() ? PINK : '#8b93a3', b = ''; for (var i = 0; i < load; i++) b += D.pic(X.pick(), 47 + (i % 2) * 5, 44.4 - i * 7.4, 12, i === load - 1 ? 'class="k-pop"' : ''); V.set(D.oval(50, 80, 38, 4, 'rgba(29,36,51,.18)') + '<g class="k-bob">' + cab(50, 80, 3.1, c, 0, '') + b + '</g>' + (load === 3 ? K.txt(50, 94, 'That is a lot of luggage.', 4.4, INK) : '')); }
            else paint();
            street();
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? A.point() : null; },
          miss: function () { A.miss(); },
          win: function () {
            ['xd', 'xu', 'yd', 'yu', 'less', 'more'].forEach(function (id) { if (st.sprites[id]) st.sprites[id].hide(); }); var last = X.index === X.total - 1; cars = X.memo.cars = Math.min(5, cars + 1); X.say(['Sorted. Pink says it saw the answer first.', 'Teal now offers softer seats.', 'Pink now offers softer seats and gum.', 'Teal now offers two kinds of gum.', 'Everyone is out of gum. Truce.'][Math.min(4, X.index)]);
            A.show(paint, function () { if (last) { sound('toot'); go(X, 1600, function (k) { slide = k * k; street(); }); } });
            if (last) X.sk.after(1300, function () { fx.finale(X, [PINK, '#0aa596', '#ffb703']); });
            // the truce: the last piece of gum, shared. It gets far too big, and then it is everywhere
            if (last && !fx.calm && !X.demo) X.sk.after(2500, function () {
              var gum = st.sprite({ html: '<svg viewBox="-20 -20 40 40" style="width:100%;height:100%;overflow:visible;animation:kgrow 1.5s cubic-bezier(.4,0,.6,1) both"><defs><radialGradient id="rwgum" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffd3e6"/><stop offset=".55" stop-color="#f45ca0"/><stop offset="1" stop-color="#1fb3a4"/></radialGradient></defs><circle r="19" fill="url(#rwgum)" opacity=".94"/><ellipse cx="-7" cy="-9" rx="5" ry="3" fill="#fff" opacity=".8" transform="rotate(-30 -7 -9)"/></svg>', w: 74, h: 74, x: 50, y: 72, z: 30, label: 'A very big bubble of gum' }); gum.el.style.pointerEvents = 'none'; sound('air');
              X.sk.after(1700, function () { gum.remove(); sound('chop'); fx.shake(st, 2.4); fx.flash(st, 'rgba(244,92,160,.5)'); fx.boom(st, 'splash', 50, 72, { n: 90, size: 2.2, colors: ['#f45ca0', '#ffd3e6', '#1fb3a4'] }); fx.note(st, 50, 70, 'POP!', PINK); X.say('Pop. That was the last gum in the city.'); });
            });
          }
        };
      }
    });
  });
})();
