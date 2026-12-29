/* Sidekick game shell: starmail. Star Mail, a post office in deep space (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Numbers travel in short form: a front number from 1 to 9.99 and a power of ten on the engine. Every kind of round is its own machine:
     kind: 'write', num: '45000000', of: 'letters this year', trap: 6     slide the point; each hop lights one engine. 4.5 x 10^7. trap: the engine of the slip
     kind: 'times', small: ['Moon', 2, 6], big: ['Star', 8, 9], trap: [4, 0]   grow the small world until it is as wide as the big one. Drawn to scale. trap: [front, engine]
     kind: 'bigger', a: [3, 8], b: [9, 7]                                 match the engine of the second beam, then hook the longer beam. trap is the other one
     kind: 'join', a: [3, 4], b: [2, 5]                                   (3 x 10^4)(2 x 10^5): pull the cargo grid to 3 by 2, run the engine to 4 + 5. trap: 3 + 2 crates
     kind: 'share', a: [8, 7], b: [2, 3]                                  divide: 8 crates in 2 rows, engine 7 back 3. trap: 8 - 2
     kind: 'load', a: [3, 4], b: [2, 3], minus: true, flip: true          add (or take away): match the engine, then close the nose cone on the cargo. trap: 3 + 2
     kind: 'code', front: '2.5', e: 6, trap: 7                            a scanner shows 2.5E6: pull the paper tape 6 places. trap: places pulled by the slip
   hard: true keeps a round out of the opening example.
   Round keys also: teach, ask, why, win, say, hint or hints, tag.   Game keys: title, emoji, premise, outro, hint or hints, tag, play (false), stamps (six emoji), rounds. */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, nice = K.nice, bad = function (t) { K.fail('starmail', t); };
  var AMB = '#ffb703', CY = '#5ee7ff', RED = '#ff5a4f';
  var T = K.look('starmail', { sound: 'chip|-5', fx: 'whoosh', host: '🚀', sleek: { bg: ['#060a1c', '#1b2d6b'], acc: AMB, acc2: CY, pattern: 'stars', crew: { style: 'bun', gear: 'visor', skin: '#c68a5e', top: '#ff6b4a' } }, art: function (p) {
    // a long bright horizon: the edge of a planet under everything, a ringed world above
    var T0 = p.T, b = P.grad(['#ffd9a0', '#f0885a', '#8a3f7c'], 'ball'), i, s = b.def;
    s += D.oval(76, p.top + 52, 60, 20, '#7a4bd0', 'opacity=".16" transform="rotate(-18 76 ' + (p.top + 52) + ')"') + D.oval(20, p.top + 74, 46, 15, '#1fb6c9', 'opacity=".12" transform="rotate(-14 20 ' + (p.top + 74) + ')"');
    s += D.oval(17, p.top - 5.6, 13, 2.6, 'none', 'stroke="#ffe3b8" stroke-width="1" opacity=".5" transform="rotate(-16 17 ' + (p.top - 5.6) + ')"') + D.circ(17, p.top - 5.6, 6.4, b.url) + '<path d="M4.900 ' + (p.top - 2.300) + 'q12.100 3.200 24.200 -6.600" fill="none" stroke="#ffe3b8" stroke-width="1.100" opacity=".9"/>';
    // the planet: a dark sea, a bright rim, thin clouds
    s += D.circ(50, T0 + 158, 184, '#59d8ff', 'opacity=".07"') + D.circ(50, T0 + 158, 180, '#59d8ff', 'opacity=".12"') + D.circ(50, T0 + 158, 177, '#59d8ff', 'opacity=".22"') + D.circ(50, T0 + 158, 175, '#0c1a52');
    [[10, 0.10], [6, 0.14], [3, 0.24], [0.9, 0.95]].forEach(function (q) { s += D.circ(50, T0 + 158, 175 - q[0] / 2, 'none', 'stroke="' + (q[0] < 1 ? '#c9f8ff' : '#3fb4ff') + '" stroke-width="' + q[0] + '" opacity="' + q[1] + '"'); });
    for (i = 0; i < 8; i++) s += D.oval(6 + p.rnd() * 88, T0 - 10 + p.rnd() * 9, 6 + p.rnd() * 9, 0.4 + p.rnd() * 0.5, '#9fdcff', 'opacity=".16"');
    return s;
  } });

  /* ---------------------------------------------------------------- numbers */
  var SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }, sup = function (e) { return String(e).split('').map(function (c) { return SUP[c]; }).join(''); };
  var say10 = function (a, e) { return a + '\u00a0×\u00a010' + sup(e); }, mn = function (e) { return String(e).replace('-', '−'); };
  var ten = function (e, size, unit) { return '10<tspan dy="' + (-size * 0.42).toFixed(2) + '" font-size="' + (size * 0.7).toFixed(2) + '">' + mn(e) + '</tspan>' + (unit ? '<tspan dy="' + (size * 0.42).toFixed(2) + '"> ' + unit + '</tspan>' : ''); }, sci = function (x, y, a, e, size, c, anchor, unit) { return K.txt(x, y, a + ' × ' + ten(e, size, unit), size, c, anchor); };
  var commas = function (t) { return t.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  // the ordinary number for front x 10^e, written from its digits so nothing is rounded
  var plain = function (front, e) { var t = String(front), i = t.indexOf('.'), g = t.replace('.', ''), at = (i < 0 ? t.length : i) + e; while (at <= 0) { g = '0' + g; at += 1; } while (g.length < at) g += '0'; var whole = g.slice(0, at).replace(/^0+(?=\d)/, ''), rest = g.slice(at).replace(/0+$/, ''); return commas(whole) + (rest ? '.' + rest : ''); };
  var pair = function (v) { return Array.isArray(v) && typeof v[v.length - 2] === 'number' && v[v.length - 1] % 1 === 0; };

  /* ---------------------------------------------------------------- pictures */
  // the mail rocket, side on, nose to the right, about 58 long. n engines light one ring each; a negative n is reverse thrust at the nose
  var ship = function (x, y, s, n, pic, label) {
    var a = P.grad(['#ffffff', '#e3e9f8', '#8f9ecb']), i, o = '', c, st = '';
    for (i = 0; i < Math.abs(n); i++) { var lx = n > 0 ? -29 - i * 3 : 34 + i * 2.8, dir = n > 0 ? -1 : 1; c = n > 0 ? ['#fff3b0', '#ffd23f', '#ffb02e', '#ff8a3c', '#ff6b35'][Math.min(4, i >> 1)] : '#8ff0ff'; o += D.path('M' + lx + ' ' + (-5.6 + i * 0.26) + 'q' + dir * 4 + ' ' + (5.6 - i * 0.26) + ' 0 ' + (11.2 - i * 0.52), 'none', 'stroke="' + c + '" stroke-width="1.9" class="k-glow" style="animation-delay:-' + (i * 0.13).toFixed(2) + 's"'); }
    if (n) o = P.glow(n > 0 ? -31 : 36, 0, 13, n > 0 ? '#ff8a3c' : CY, 0.75) + o;
    for (i = 0; i < 11; i++) st += D.poly([[-24 + i * 3.6, 7.6], [-22.2 + i * 3.6, 7.6], [-23 + i * 3.6, 9.4], [-24.8 + i * 3.6, 9.4]], i % 2 ? '#3f7cff' : RED);
    return P.at(x, y, s, a.def + o + '<path d="M-22 -8l-8 -7h10l7 7zM-22 8l-8 7h10l7 -7z" fill="' + RED + '"/><path d="M-22 -8l-8 -7h2.600l7.400 7zM-22 8l-8 7h2.600l7.400 -7z" fill="#a92b2b"/>' + D.rect(-28.5, -5.6, 5, 11.2, '#4b5684', 1) + D.rect(-29.4, -4, 1.6, 8, '#2c3560', 0.6) + '<path d="M-25 -9.400h38q13 1.600 20 9.400 -7 7.800 -20 9.400h-38q-2.600 -9.400 0 -18.800z" fill="' + a.url + '"/>' + st + '<path d="M17 -7.600q8.400 2 12.600 7h-12.600z" fill="#17306e"/><path d="M18.400 -6q5.400 1.400 8.400 4.200h-8.400z" fill="#8ff0ff"/>' + (label ? D.rect(-22, -6.6, 37, 12.6, '#fffaf0', 1.2, 'stroke="#d9c99a" stroke-width=".4"') + label : '') + (pic ? D.rect(label ? 6.2 : -4, -5.7, 8, 8.4, '#ffffff', 0.6, 'stroke="#c9b98d" stroke-width=".5" stroke-dasharray=".8 .5"') + D.pic(pic, label ? 10.2 : 0, -1.5, 6.4) : ''));
  };
  // the old mail scanner: a cheerful brick with a screen that is far too small
  var scanner = function (x, y, s, front, e, mood) {
    var g = P.grad(['#ff8d6b', '#ef5a3c', '#b53423']);
    return P.at(x, y, s, g.def + D.rect(-33, -15, 66, 33.6, '#7c2015', 5) + D.rect(-33, -16, 66, 32, g.url, 5) + D.rect(-29, -12, 42, 15.4, '#0a1a12', 1.8, 'stroke="#7c2015" stroke-width=".8"') + '<text x="-8" y="-.6" font-size="' + (front.length > 3 ? 8.4 : 10) + '" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" fill="#7dffb0">' + front + '<tspan fill="#ffe66d">E' + mn(e) + '</tspan></text>' + P.face(23, -7, 1.35, mood, '#3a0d06') + ['7', '8', '9', '÷', '×', 'E'].map(function (t, k) { return D.rect(-28 + k * 10, 6, 7.4, 6, k === 5 ? AMB : '#ffe9dc', 1.4) + K.txt(-24.3 + k * 10, 10.3, t, 3.6, '#7c2015'); }).join(''));
  };
  // the front of the mail: a card with a red and blue edge
  var card = function (x, y, w, h) { var s = D.rect(x - w / 2, y - h / 2, w, h, '#fffaf0', 1.8), n = Math.round(w / 5.2), i; for (i = 0; i < n; i++) s += D.poly([[x - w / 2 + 1.6 + i * (w - 3.2) / n, y + h / 2 - 1.5], [x - w / 2 + 1.6 + (i + 0.55) * (w - 3.2) / n, y + h / 2 - 1.5], [x - w / 2 + 1 + (i + 0.4) * (w - 3.2) / n, y + h / 2 - 0.4], [x - w / 2 + 1 + (i - 0.1) * (w - 3.2) / n, y + h / 2 - 0.4]], i % 2 ? '#3f7cff' : RED); return s; };
  var INKY = '#141b3c';
  var go = function (X, ms, step, then) { if (fx.calm || !window.requestAnimationFrame) { step(1); if (then) then(); return; } var t0 = 0, f = function (t) { if (!X.stage.el.isConnected) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };

  /* ---------------------------------------------------------------- the machines, one for each kind of round.
     read(o, name) -> round; data; say; ask; action; win; why; steps(r, slip); check; trap; scene(X, r, d, st, V) -> { draw(fly), keys done inside, point, miss } */
  var M = {}, times = function (id, n) { return n > 0 ? [{ tap: id, times: n }] : []; }, walk = function (down, up, by) { return times(by > 0 ? up : down, Math.abs(by)); };
  var keys4 = function (X, list) { // a key may be wider than the others: its sixth entry is its share
    var n = list.length, all = 0, x = 2, mid = []; list.forEach(function (k) { all += k[5] || 1; }); list.forEach(function (k) { var w = (96 - (n - 1) * 1.6) * (k[5] || 1) / all; mid.push(x + w / 2); X.key(k[0], k[1], x + w / 2, w, !!k[4], k[2], k[3], n > 4 ? 3.5 : 4.1, 107); x += w + 1.6; }); return function (i) { return [mid[i] + 2, 114]; }; };

  // 1. slide the point. The front number may have one digit from 1 to 9 before the point
  M.write = {
    read: function (o, name) {
      var t = String(o.num || ''); if (!/^\d+(\.\d+)?$/.test(t) || !/[1-9]/.test(t)) bad(name + ' needs `num` as text, such as "45000000" or "0.00032"');
      var g = t.replace('.', ''), p0 = t.indexOf('.') < 0 ? t.length : t.indexOf('.'), f = g.search(/[1-9]/), ans = p0 - f - 1, last = g.replace(/0+$/, '').length;
      if (g.length > 10 || !ans) bad(name + ': `num` has too many digits, or needs no hop'); if (typeof o.trap !== 'number' || o.trap === ans || p0 - o.trap < 0 || p0 - o.trap > g.length) bad(name + ' needs a `trap` engine that is not ' + ans);
      return { g: g, p0: p0, f: f, last: last, ans: ans, trap: o.trap, of: o.of || '', num: t, front: g.slice(f, f + 1) + (last > f + 1 ? '.' + g.slice(f + 1, last) : '') };
    },
    data: function () { return { h: 0 }; }, say: function () { return 'Slide the glowing point. Every hop lights one engine.'; }, action: 'Ship it',
    ask: function (r) { return (r.num.indexOf('.') < 0 ? commas(r.num) : r.num) + ' is too long for the label. Leave one digit from 1 to 9 in front.'; },
    win: function (r) { return plain(r.front, r.ans) + ' = ' + say10(r.front, r.ans) + '.'; },
    why: function (r) { return 'The front number needs exactly one digit, from 1 to 9, before the point.'; },
    steps: function (r, slip) { return walk('right', 'left', slip ? r.trap : r.ans); }, check: function (r, d) { return d.h === r.ans; }, trap: function (r, d) { return d.h === r.trap; },
    scene: function (X, r, d, st, V) {
      var n = r.g.length, cw = Math.min(12, 92 / n), x0 = 50 - cw * n / 2, bonk = false, lit = 99, hop = function (dv) { return function () { var p = r.p0 - d.h - dv; if (p < 0 || p > n) { sound('no'); return; } d.h += dv; d.moved = d.h !== 0; bonk = false; sound('pop'); fx.boom(st, 'spark', x0 + p * cw, 78, { n: 10, colors: [AMB, '#fff3b0'] }); }; };
      var at = keys4(X, [['left', '◀ hop left', 'Hop the point one place to the left', hop(1)], ['right', 'hop right ▶', 'Hop the point one place to the right', hop(-1)]]);
      K.touch(st, { x: 2, y: 60, w: 96, h: 33, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [x0 + (r.p0 - d.h) * cw, 88]; }, value: function () { return -d.h; }, want: function (px) { return Math.max(0, Math.min(n, Math.round((px - x0) / cw))) - r.p0; }, inc: 'right', dec: 'left' });
      return {
        front: function () { var p = r.p0 - d.h, a = Math.min(p, r.f), w = r.g.slice(a, p).replace(/^0+(?=\d)/, '') || '0', z = r.g.slice(p, Math.max(p, r.last)); return w + (z ? '.' + z : ''); },
        draw: function (fly) {
          var s = '', p = r.p0 - d.h, i, show = X.teach >= 1 || X.help, dx = fly ? fly * fly * 130 : 0, e = Math.min(Math.abs(d.h), lit) * (d.h < 0 ? -1 : 1);
          var fr = this.front(), size = fr.length < 4 ? 5.6 : fr.length < 5 ? 5 : fr.length < 7 ? 3.9 : 3.1;
          s += ship((d.h < 0 ? 40 : 58) + dx, 39, 1.06, e, X.pick(), sci(-8.2, size * 0.34, fr, d.h, size, INKY)) + K.txt(50, 58.6, plain(r.num, 0) + ' ' + r.of, 3.8, '#cfd9f7') + (d.h ? K.txt((d.h < 0 ? 87 : 13) + dx, 53, e === 0 ? '' : Math.abs(e) + (d.h < 0 ? ' reverse' : ' engine') + (d.h > 1 && Math.abs(e) > 1 ? 's' : ''), 3.7, d.h < 0 ? CY : AMB) : '');
          [[AMB, 'in front', 6], ['#2f6fd6', 'after the point', 30], ['rgba(255,255,255,.3)', 'dropped zeros', 65]].forEach(function (q) { s += D.rect(q[2], 93.7, 3.4, 3.4, q[0], 0.8) + K.txt(q[2] + 4.6, 96.7, q[1], 3.4, '#cfd9f7', 'start'); });
          // the digits. In front of the point: amber. After it: blue. Zeros that no longer matter turn to dust
          for (i = 0; i < n; i++) { var x = x0 + i * cw, dust = i < p ? i < r.f && i < p - 1 : i >= r.last, c = i < p ? AMB : '#2f6fd6'; if (i < r.f && i === p - 1) c = '#8d97bd'; s += D.rect(x + 0.4, 65, cw - 0.8, 15, dust ? 'rgba(255,255,255,.07)' : c, 1.6, dust ? 'stroke="rgba(255,255,255,.18)" stroke-width=".3"' : bonk && i < p ? 'stroke="' + RED + '" stroke-width="1.2"' : '') + K.txt(x + cw / 2, 75.3, r.g[i], Math.min(7.4, cw * 0.82), dust ? 'rgba(255,255,255,.4)' : i < p ? '#141b3c' : '#ffffff'); }
          // one arc for every hop
          if (d.h) for (i = 0; i < Math.abs(d.h); i++) { var a = x0 + (r.p0 - i * (d.h > 0 ? 1 : -1)) * cw, b = a - (d.h > 0 ? cw : -cw); s += D.path('M' + a.toFixed(2) + ' 64.400Q' + ((a + b) / 2).toFixed(2) + ' ' + (64.4 - Math.min(5.6, cw * 0.6)).toFixed(2) + ' ' + b.toFixed(2) + ' 64.400', 'none', 'stroke="' + (i < lit ? (d.h > 0 ? AMB : CY) : 'rgba(255,255,255,.2)') + '" stroke-width=".7"'); }
          if (show && !X.won()) s += D.rect(x0 + r.f * cw - 0.3, 63.8, cw + 0.6, 17.4, 'none', 2, 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.6 1.2" class="k-glow"');
          s += P.glow(x0 + p * cw, 79, 7, AMB, 0.9) + D.circ(x0 + p * cw, 79, 1.9, '#ffffff', 'stroke="' + AMB + '" stroke-width=".9"');
          return s;
        },
        point: function () { return d.h === r.ans ? null : at(d.h < r.ans ? 0 : 1); },
        miss: function () { bonk = true; fx.shake(st, 1.2); var w = this.front().split('.')[0]; X.say(w === '0' ? 'Nothing is in front of the point. It needs one digit.' : w + ' does not fit the slot. Only one digit may go in front.'); X.later(4200, function () { bonk = false; X.say(X.askFor()); }); },
        // the key moment, slowly: every hop lights its engine, one by one
        show: function (draw, then) { var m = Math.abs(d.h), was = 0; lit = 0; go(X, 230 * m, function (k) { lit = Math.ceil(k * m); if (lit !== was) { was = lit; sound('tick'); } draw(0); }, function () { lit = 99; then(); }); }
      };
    }
  };

  // 2. how many times as wide: grow the small world. Both worlds are drawn to one scale
  M.times = {
    read: function (o, name) {
      var a = o.small, b = o.big, t = o.trap; if (!pair(a) || !pair(b) || !pair(t)) bad(name + ' needs small [name, front, engine], big and trap [front, engine]');
      var q = b[1] / a[1], k = b[2] - a[2]; if (q < 1) { q *= 10; k -= 1; } q = nice(q); if (q % 1 || k < 0 || k > 6 || (t[0] === q && t[1] === k)) bad(name + ': the big one must be 1 to 9 times some power of ten as wide, and `trap` must differ');
      return { a: a, b: b, m: q, k: k, trap: t };
    },
    data: function () { return { m: 1, k: 0 }; }, say: function () { return 'Grow the small one until it fills the ring. Swipe up for ×10.'; }, action: 'Measure it', ask: function (r) { return r.a[0] + ' wants ' + r.b[0] + '\'s crown. How many times as wide must it be?'; },
    win: function (r) { return say10(r.m, r.k) + ' = ' + plain(r.m, r.k) + ' times as wide.'; },
    why: function (r) { return 'Look at the engines too. From 10' + sup(r.a[2]) + ' to 10' + sup(r.b[2]) + ' is ' + (r.b[2] - r.a[2]) + ' jumps of ×10.'; },
    steps: function (r, slip) { var m = slip ? r.trap[0] : r.m, k = slip ? r.trap[1] : r.k; return times('up', k).concat(times('more', m - 1)); },
    check: function (r, d) { return d.m === r.m && d.k === r.k; }, trap: function (r, d) { return d.m === r.trap[0] && d.k === r.trap[1]; },
    scene: function (X, r, d, st, V) {
      var R = 20, tone = { star: ['#ffc53d', '#fff3b0'], 'red star': ['#ff6a4d', '#ffd0a8'], asteroid: ['#b08160', '#e2bd9a'], ball: ['#3ecf8e', '#d2ffe9'] }[r.b[0].toLowerCase()] || ['#ff9f43', '#ffd9a0'], cx = 50, cy = 57.5, sz = 0, target = function () { return R * d.m * Math.pow(10, d.k) / (r.m * Math.pow(10, r.k)); }, cp = 'smc' + X.index, redraw = null, sign = K.readout(X, 50, 91.5, 60, 11);
      var set = function (dm, dk) { return function () { if (d.m + dm < 1 || d.m + dm > 9 || d.k + dk < 0 || d.k + dk > 6) { sound('no'); return; } var from = target(); d.m += dm; d.k += dk; d.moved = d.m > 1 || d.k > 0; sound(dk ? 'ding' : 'pop'); var to = target(); if (dk > 0) fx.boom(st, 'ring', cx, cy, { colors: [AMB], size: 1.6 }); go(X, 380, function (k) { sz = from + (to - from) * k * (2 - k); if (redraw) redraw(); }); }; };
      var at = keys4(X, [['less', 'front −', 'One less in front', set(-1, 0)], ['more', 'front +', 'One more in front', set(1, 0)], ['down', '÷ 10', 'Ten times smaller', set(0, -1)], ['up', '× 10', 'Ten times bigger', set(0, 1), true]]);
      K.touch(st, { x: 6, y: 27, w: 88, h: 55, z: 8, on: function () { return X.started() && !X.won(); }, scrub: { x: ['less', 'more'], y: ['down', 'up'] }, per: 9 }); sz = target();
      var world = function (x, y, rr, c, c2, op) { var g = P.grad([P.light(c, 0.45), c, P.dark(c, 0.4)], 'ball'), i, s = g.def + '<g opacity="' + (op || 1) + '">' + D.circ(x, y, rr, g.url); if (rr > 2) for (i = 0; i < 4; i++) s += D.oval(x + [-0.3, 0.32, 0.1, -0.42][i] * rr, y + [-0.35, -0.1, 0.45, 0.3][i] * rr, rr * [0.2, 0.15, 0.24, 0.11][i], rr * [0.13, 0.1, 0.15, 0.08][i], c2, 'opacity=".5"'); return s + '</g>'; };
      return {
        draw: function (fly) {
          redraw = redraw || X.draw; var s = '<defs><clipPath id="' + cp + '"><rect x="6" y="27" width="88" height="55" rx="4"/></clipPath></defs>' + D.rect(6, 27, 88, 55, 'rgba(4,8,26,.55)', 4, 'stroke="' + T.line + '" stroke-width=".6"') + '<g clip-path="url(#' + cp + ')">', won = X.won(), rr = Math.min(sz, 90), i, same = won;
          for (i = 0; i < 26; i++) s += D.circ(8 + (i * 37) % 84, 29 + (i * 23) % 51, 0.2 + (i % 3) * 0.13, '#fff', 'opacity=".6"');
          s += P.glow(cx, cy, /star/i.test(r.b[0]) ? 40 : 30, tone[0], /star/i.test(r.b[0]) ? 0.85 : 0.4) + world(cx, cy, R, tone[0], tone[1], 0.62) + (rr > 1.1 ? world(cx, cy, rr, '#36b5ff', '#c8f1ff', rr > R + 0.5 ? 0.72 : 0.95) : '') + D.circ(cx, cy, R, 'none', 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="2 1.4"');
          if (rr <= 1.6) s += D.line(73, 70, cx + 2.4, cy + 2.2, CY, 0.5, 'stroke-dasharray="1.4 1.2"') + P.glow(cx, cy, 5, CY, 0.9) + D.circ(cx, cy, Math.max(0.45, rr), '#ffffff');
          s += D.pic('👑', cx, cy - R - 3.4, 12);   // the crown that only fits a world of the right size
          if (same) s += D.circ(cx, cy, R + 2.4, 'none', 'stroke="' + T.good + '" stroke-width="1.2" class="k-glow"');
          s += '</g>' + K.txt(9, 32.4, r.b[0], 3.6, tone[1], 'start') + sci(9, 37.8, r.b[1], r.b[2], 4.4, '#ffffff', 'start', 'm') + K.txt(91, 73.2, r.a[0] + ' now', 3.6, CY, 'end');
          var f = nice(r.a[1] * d.m), e = r.a[2] + d.k; s += sci(91, 78.6, f, e, 4.4, '#ffffff', 'end', 'm');
          sign.set('× ' + plain(d.m, d.k), X.teach >= 1 || X.help || won ? say10(d.m, d.k) + ' times as wide' : 'times as wide', 5.4); return s;
        },
        point: function () { return d.k !== r.k ? at(d.k < r.k ? 3 : 2) : d.m !== r.m ? at(d.m < r.m ? 1 : 0) : null; },
        miss: function () { var big = target() > R; X.say(big ? 'Whoa. It just swallowed the ' + r.b[0].toLowerCase() + '. Too big.' : d.k < r.k ? 'Lost inside the crown! The engines are ' + (r.b[2] - r.a[2]) + ' tens apart.' : 'Nearly. Check the front numbers.'); fx.shake(st, big ? 2 : 0.8); X.later(4600, function () { X.say(X.askFor()); }); },
        show: function (draw, then) { fx.boom(st, 'ring', cx, cy, { colors: [T.good], size: 2.2 }); draw(0); X.sk.after(fx.calm ? 10 : 700, then); }
      };
    }
  };

  // 3. which is bigger: a beam in blocks of 10^8 and a beam in blocks of 10^7 cannot be compared until the blocks match
  M.bigger = {
    read: function (o, name) { var a = o.a, b = o.b; if (!pair(a) || !pair(b) || a[1] === b[1] || Math.abs(a[1] - b[1]) > 2) bad(name + ' needs `a` and `b` as [front, engine] with engines 1 or 2 apart'); var A = a[0] * Math.pow(10, a[1] - b[1]) > b[0]; if ((a[0] > b[0]) === A) bad(name + ': the one with the bigger front must be the smaller number, or there is no slip'); return { a: a, b: b, big: A ? 1 : 2, need: a[1] - b[1] }; },
    data: function () { return { e: 0, pick: 0 }; }, say: function () { return 'Match the engines so all blocks are one size. Then tap the bigger beam.'; }, action: 'Tow it', ask: function () { return 'The tug pulls the heavier parcel. Match the engines, then tap it.'; },
    win: function (r) { var x = r.big === 1 ? r.a : r.b, y = r.big === 1 ? r.b : r.a; return say10(x[0], x[1]) + ' is bigger than ' + say10(y[0], y[1]) + '. The engine counts first.'; }, why: function (r) { return 'A bigger front number is not enough. One 10' + sup(Math.max(r.a[1], r.b[1])) + ' block holds ten or more of the smaller blocks.'; },
    steps: function (r, slip) { return slip ? [{ tap: r.big === 1 ? 'hookB' : 'hookA' }] : walk('eless', 'emore', r.need).concat([{ tap: r.big === 1 ? 'hookA' : 'hookB' }]); },
    check: function (r, d) { return d.pick === r.big && d.e === r.need; }, trap: function (r, d) { return !!d.pick && d.pick !== r.big; }, ready: function (r, d) { return d.pick > 0; },
    scene: function (X, r, d, st, V) {
      var U = 8.3, x0 = 9, len = r.b[0], redraw = null, cp = 'sbg' + X.index;
      var turn = function (dv) { return function () { if (Math.abs(d.e + dv) > 3) { sound('no'); return; } var from = len; d.e += dv; d.moved = true; var to = r.b[0] * Math.pow(10, -d.e); sound(d.e === r.need ? 'ding' : 'tick'); go(X, 420, function (k) { len = from + (to - from) * k * (2 - k); if (redraw) redraw(); }); }; }, hook = function (i) { return function () { d.pick = i; d.moved = true; sound('chop'); fx.boom(st, 'spark', 88, i === 1 ? 46 : 74, { n: 14, colors: [T.good, '#ffffff'] }); }; };
      K.hot(X, 'hookA', 50, 44, 94, 21, 'Tow the first parcel', hook(1)); K.hot(X, 'hookB', 50, 72, 94, 21, 'Tow the second parcel', hook(2));
      var at = keys4(X, [['eless', 'Engine B −', 'Take one engine off the second parcel', turn(-1)], ['emore', 'Engine B +', 'Put one more engine on the second parcel', turn(1)]]);
      var beam = function (y, f, n, e, c, on, tag) { var s = D.rect(3, y - 11, 94, 21, on ? 'rgba(94,224,160,.16)' : 'rgba(255,255,255,.06)', 3, 'stroke="' + (on ? T.good : T.line) + '" stroke-width="' + (on ? 1 : 0.5) + '"'), i, w = n * U, one = n === f ? U : U * n / f, g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.25)]); s += g.def + D.circ(x0 + 2.2, y - 6.2, 2.9, c) + K.txt(x0 + 2.2, y - 4.8, y < 60 ? 'A' : 'B', 4, INKY) + sci(x0 + 7, y - 4.6, tag || f, e, 5, '#ffffff', 'start') + '<g clip-path="url(#' + cp + ')">' + D.rect(x0, y - 1, w, 8, g.url, 1.1); if (one > 0.9) for (i = 1; i * one < w - 0.05 && i < 40; i++) s += D.line(x0 + i * one, y - 0.6, x0 + i * one, y + 6.6, 'rgba(10,16,44,.5)', 0.4); return s + '</g>'; };
      return {
        draw: function (fly) {
          redraw = redraw || X.draw; var same = d.e === r.need, eb = r.b[1] + d.e, fb = nice(r.b[0] * Math.pow(10, -d.e)), i, s = '<defs><clipPath id="' + cp + '"><rect x="4" y="27" width="92" height="60"/></clipPath></defs>';
          s += beam(44, r.a[0], r.a[0], r.a[1], AMB, d.pick === 1) + beam(72, r.b[0], len, eb, CY, d.pick === 2, fb);
          s += K.txt(94, 39.6, 'blocks of ' + ten(r.a[1], 3.8), 3.8, '#ffe1a0', 'end') + K.txt(94, 67.6, 'blocks of ' + ten(eb, 3.8), 3.8, '#c2f6ff', 'end');
          s += D.circ(50, 58, 4.4, same ? T.good : '#2a3a78', 'stroke="#ffffff" stroke-width=".5"') + K.txt(50, 59.6, same ? '=' : '≠', 4.8, same ? '#0c1533' : '#ffffff');
          for (i = 0; i <= 10; i++) s += D.line(x0 + i * U, 85.2, x0 + i * U, i % 5 ? 86.6 : 87.6, T.soft, 0.4) + (i % 5 ? '' : K.txt(x0 + i * U, 91.6, i, 3.2, T.soft)); s += D.line(x0, 85.2, x0 + 10 * U, 85.2, T.soft, 0.4) + K.txt(50, 97, same ? 'Same size blocks. Now you can compare.' : 'The blocks are not the same size yet.', 3.5, same ? T.good : '#ffffff');
          if (d.pick) { var y = d.pick === 1 ? 47 : 75, end = x0 + (d.pick === 1 ? r.a[0] : Math.min(len, 9)) * U, tx = (fly ? fly * fly * 60 : 0) + 89; s += D.path('M' + end + ' ' + y + 'L' + (tx - 6) + ' ' + y, 'none', 'stroke="' + T.good + '" stroke-width="1" stroke-dasharray="2 1"') + D.circ(end, y, 1.3, T.good) + ship(tx, y, 0.21, 3, ''); }
          return s;
        },
        point: function () { return d.e !== r.need ? at(d.e < r.need ? 1 : 0) : d.pick !== r.big ? [62, r.big === 1 ? 50 : 78] : null; },
        miss: function () { X.say(d.e !== r.need ? 'You cannot tell yet. The blocks are two different sizes.' : 'Now the blocks match. Look which beam is longer.'); fx.shake(st, 1); X.later(4600, function () { X.say(X.askFor()); }); },
        show: function (draw, then) { fx.boom(st, 'spark', 60, r.big === 1 ? 46 : 74, { n: 26 }); draw(0); X.sk.after(fx.calm ? 10 : 600, then); }
      };
    }
  };

  // 4. times and divided by. The cargo is a grid, the engine is a walk along a line
  var RAIL = { lo: -3, hi: 12, x: 6, u: 88 / 15 }, rx = function (e) { return RAIL.x + (e - RAIL.lo) * RAIL.u; };
  M.join = {
    read: function (o, name) {
      var a = o.a, b = o.b, div = o.kind === 'share'; if (!pair(a) || !pair(b) || a[0] % 1 || b[0] % 1) bad(name + ' needs `a` and `b` as [front, engine] with whole fronts');
      if (div ? a[0] % b[0] || b[0] > 6 || a[0] / b[0] > 9 : a[0] > 6 || b[0] > 9 || a[0] + b[0] > 9) bad(name + ': the fronts do not fit the grid'); var e = div ? a[1] - b[1] : a[1] + b[1], n = div ? a[0] / b[0] : a[0] * b[0];
      var slip = div ? a[0] - b[0] : a[0] + b[0]; if (slip === n || e < -3 || e + (n > 9 ? 1 : 0) > 12 || Math.max(a[1], e) > 12) bad(name + ': the slip gives the same number, or the engine is off the line'); return { a: a, b: b, div: div, n: n, e: e, slip: slip, tidy: n > 9 };
    },
    data: function (r) { return { w: 1, h: r.div ? r.b[0] : 1, e: 0, t: 0 }; }, say: function (r) { return r.div ? 'Share the front crates into rows. Then run the engine back.' : 'Build the front numbers as rows. Then join the engines.'; }, action: 'Launch',
    ask: function (r) { var a = say10(r.a[0], r.a[1]), b = say10(r.b[0], r.b[1]); if (r.div) return r.e < 0 ? b + ' letters weigh ' + a + ' kg. How heavy is one?' : a + ' letters go on ' + b + ' ships. How many on each?'; return r.a[1] < 0 ? 'One letter weighs ' + a + ' kg. How heavy are ' + b + ' of them?' : a + ' ships carry ' + b + ' letters each. How many letters?'; },
    win: function (r) { var f = r.tidy ? nice(r.n / 10) : r.n; return (r.div ? r.a[0] + ' ÷ ' + r.b[0] : r.a[0] + ' × ' + r.b[0]) + ' = ' + r.n + '. Engines: ' + mn(r.a[1]) + (r.div ? ' − ' : ' + ') + mn(r.b[1]) + ' = ' + mn(r.e) + '. ' + (r.tidy ? 'Tidy: ' : 'So ') + say10(f, r.tidy ? r.e + 1 : r.e) + '.'; },
    why: function (r) { return r.div ? 'Divide the front numbers: ' + r.a[0] + ' ÷ ' + r.b[0] + '. Then take the engines away.' : 'Multiply the front numbers: ' + r.a[0] + ' × ' + r.b[0] + '. It is only the engines that add.'; },
    steps: function (r, slip) { var w = r.div ? (slip ? r.slip : r.n) : slip ? r.slip : r.b[0], h = r.div || slip ? 1 : r.a[0]; return times('wide', w - 1).concat(r.div ? [] : times('tall', h - 1), walk('eless', 'emore', r.e), !slip && r.tidy ? [{ tap: 'tidy' }] : []); },
    check: function (r, d) { return (r.div ? d.w : d.w * d.h) === r.n && d.e === r.e && (!r.tidy || d.t === 1); }, trap: function (r, d) { return (r.div ? d.w : d.w * d.h) === r.slip; },
    scene: function (X, r, d, st, V) {
      var C = 5, gx = 13, gy = 38, off = false, n = function () { return r.div ? d.w : d.w * d.h; };
      var set = function (key, dv, lo, hi) { return function () { var v = d[key] + dv; if (v < lo || v > hi) { sound('no'); return; } d[key] = v; d.moved = true; d.t = 0; off = false; sound(key === 'e' ? 'tick' : 'pop'); }; };
      var L = [['thin', 'cols −', 'One column less', set('w', -1, 1, 9)], ['wide', 'cols +', 'One more column', set('w', 1, 1, 9)]]; if (!r.div) L.push(['low', 'rows −', 'One row less', set('h', -1, 1, 6)], ['tall', 'rows +', 'One more row', set('h', 1, 1, 6)]); L.push(['eless', '÷10', 'One engine less', set('e', -1, RAIL.lo, RAIL.hi)], ['emore', '×10', 'One engine more', set('e', 1, RAIL.lo, RAIL.hi)]); var at = keys4(X, L), ie = L.length - 1;
      var tidy = X.key('tidy', 'Tidy the point', 80, 34, true, 'Move the point one place to the left and light one more engine', function () { if (n() < 10) { sound('no'); return; } d.t = d.t ? 0 : 1; d.moved = true; sound('ding'); fx.boom(st, 'spark', 80, 52, { n: 18 }); }, 3.6, 66, 9.8); tidy.hide();
      K.touch(st, { x: gx - 4, y: gy - 4, w: 50, h: 36, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [gx + d.w * C + 1.6, gy + d.h * C + 1.6]; }, value: function () { return d.w * 10 + d.h; }, want: function (px, py) { return Math.max(1, Math.min(9, Math.round((px - gx) / C))) * 10 + (r.div ? d.h : Math.max(1, Math.min(6, Math.round((py - gy) / C)))); }, set: function (v) { d.w = Math.floor(v / 10); d.h = v % 10; d.t = 0; d.moved = true; off = false; sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
      K.touch(st, { x: 2, y: 75, w: 96, h: 21, z: 8, dir: 'h', on: function () { return X.started() && !X.won(); }, at: function () { return [rx(d.e + d.t), 92.4]; }, value: function () { return d.e; }, want: function (px) { return Math.max(RAIL.lo, Math.min(RAIL.hi, Math.round((px - RAIL.x) / RAIL.u) + RAIL.lo)); }, inc: 'emore', dec: 'eless' });
      return {
        draw: function (fly) {
          var s = '', i, j, show = X.teach >= 1 || X.help || X.won(), m = n(), f = d.t ? nice(m / 10) : m, e = d.e + d.t, dx = fly ? fly * fly * 90 : 0; if (X.started() && !X.won() && m > 9 && !r.div) tidy.show(); else tidy.hide();
          s += sci(33, 33.6, r.a[0], r.a[1], 5.2, '#ffd98a', 'middle') + K.txt(50, 33.4, r.div ? '÷' : '×', 5.6, '#ffffff') + sci(67, 33.6, r.b[0], r.b[1], 5.2, CY, 'middle');
          // the grid: rows from the first front, columns from the second
          s += D.rect(gx - 1.6, gy - 1.6, 9 * C + 3.2, 6 * C + 3.2, 'rgba(4,8,26,.62)', 2, 'stroke="#8f9ecb" stroke-width="1.1"') + [[-1.6, -1.6], [9 * C + 1.6, -1.6], [-1.6, 6 * C + 1.6], [9 * C + 1.6, 6 * C + 1.6]].map(function (q) { return D.circ(gx + q[0] + (q[0] < 0 ? 1.5 : -1.5), gy + q[1] + (q[1] < 0 ? 1.5 : -1.5), 0.45, '#c9d3f0'); }).join(''); for (j = 0; j < 6; j++) for (i = 0; i < 9; i++) s += D.circ(gx + (i + 0.5) * C, gy + (j + 0.5) * C, 0.35, 'rgba(255,255,255,.25)');
          if (!r.div && show) for (j = 0; j < r.a[0]; j++) s += D.rect(gx - 5.4, gy + j * C + 0.6, 3.4, C - 1.2, '#ffd98a', 0.8); if (!r.div && show) for (i = 0; i < r.b[0]; i++) s += D.rect(gx + i * C + 0.6, gy + 6 * C + 2.4, C - 1.2, 2, CY, 0.7);
          for (j = 0; j < d.h; j++) for (i = 0; i < d.w; i++) { var real = !r.div || i * d.h + j < r.a[0]; s += real ? P.at(dx, 0, 1, P.block(gx + i * C + 0.4, gy + j * C + 0.4, C - 0.8, C - 1.4, r.div ? AMB : (i + j) % 2 ? '#ffc533' : AMB, 0.7)) : D.rect(gx + i * C + 0.5, gy + j * C + 0.5, C - 1, C - 1, 'none', 0.7, 'stroke="' + RED + '" stroke-width=".5" stroke-dasharray="1 .8"'); }
          if (r.div) s += K.txt(gx - 2.6, gy + d.h * C / 2 + 1.2, r.b[0], 4.4, CY, 'end') + D.path('M' + (gx - 1.4) + ' ' + gy + 'v' + d.h * C, 'none', 'stroke="' + CY + '" stroke-width=".7"') + K.txt(gx + 4.5 * C, gy + 6 * C + 5.4, Math.max(0, r.a[0] - d.w * d.h) + ' crates left to share', 3.4, '#cfd9f7');
          s += P.at(dx, 0, 1, card(80.5, 51, 32, 14) + (off ? '<g class="k-shake">' : '<g>') + sci(80.5, 53, f, mn(e), String(f).length > 2 ? 5 : 5.8, INKY) + '</g>') + (d.w * d.h > 9 && !r.div && d.t === 0 ? K.txt(80.5, 42, 'two digits in front', 3.3, '#ffd98a') : '');
          if (!r.div) s += K.txt(gx + 4.5 * C, gy + 6 * C + 7.6, 'cargo: ' + d.h + (d.h === 1 ? ' row' : ' rows') + ' of ' + d.w, 3.4, '#ffd98a'); s += K.txt(97, 81, 'engines', 3.5, '#ffb27a', 'end');
          // the engine line: walk the first power, then the second
          s += D.line(rx(RAIL.lo), 87, rx(RAIL.hi), 87, T.soft, 0.5); for (i = RAIL.lo; i <= RAIL.hi; i++) s += D.line(rx(i), 86, rx(i), 88, T.soft, 0.45) + (i % 3 ? '' : K.txt(rx(i), 97, mn(i), 3.4, '#cfd9f7'));
          if (show) { var to = r.div ? r.a[1] - r.b[1] : r.a[1] + r.b[1]; s += (r.a[1] ? D.arrow(rx(0), 82.6, rx(r.a[1]), 82.6, '#ffd98a', 1) + K.txt((rx(0) + rx(r.a[1])) / 2, 81, mn(r.a[1]), 3.6, '#ffd98a') : '') + (r.b[1] ? D.arrow(rx(r.a[1]), r.div || r.b[1] < 0 ? 79 : 82.6, rx(to), r.div || r.b[1] < 0 ? 79 : 82.6, CY, 1) + K.txt((rx(r.a[1]) + rx(to)) / 2, r.div || r.b[1] < 0 ? 77.4 : 81, (r.div ? '− ' : r.b[1] > 0 ? '+ ' : '') + mn(r.b[1]), 3.6, CY) : ''); }
          s += D.rect(Math.min(rx(0), rx(e)), 86.1, Math.abs(rx(e) - rx(0)), 1.8, e < 0 ? '#8ff0ff' : '#ff8a3c', 0.9) + P.glow(rx(e) + dx, 87, 6, e < 0 ? CY : '#ff8a3c', 0.9) + ship(rx(e) + dx - 1, 87, 0.17, 0, '');
          return s;
        },
        point: function () { var want = r.div ? r.n : r.b[0]; if (r.div ? d.w !== r.n : d.w * d.h !== r.n) return d.w !== want ? at(d.w < want ? 1 : 0) : at(d.h < r.a[0] ? 3 : 2); return d.e !== r.e ? at(d.e < r.e ? ie : ie - 1) : r.tidy && !d.t ? [84, 72] : null; },
        miss: function () { off = true; var m = n(); X.say(m === r.slip && m !== r.n ? (r.div ? 'That took ' + r.b[0] + ' away. Share into ' + r.b[0] + ' equal rows.' : 'That is ' + r.a[0] + ' plus ' + r.b[0] + '. You need ' + r.a[0] + ' rows of ' + r.b[0] + '.') : m !== r.n ? 'The cargo is not right yet. Look at the front numbers.' : d.e !== r.e ? 'Good cargo. Now the engine: ' + (r.div ? 'go back ' : 'walk ') + mn(r.a[1]) + (r.div ? ' minus ' : ' and then ') + mn(r.b[1]) + '.' : 'Two digits in front. Tidy the point.'); fx.shake(st, 1.2); X.later(4800, function () { off = false; X.say(X.askFor()); }); },
        show: function (draw, then) { draw(0); fx.boom(st, 'spark', 80, 52, { n: 24 }); fx.punch(st, 80, 52, 1.1); X.sk.after(fx.calm ? 10 : 800, then); }
      };
    }
  };
  M.share = M.join;

  // 5. plus and minus. Blocks of 10^3 really are ten times smaller than blocks of 10^4
  M.load = {
    read: function (o, name) {
      var a = o.a, b = o.b; if (!pair(a) || !pair(b) || a[1] <= b[1] || a[1] - b[1] > 1) bad(name + ' needs `a` and `b` as [front, engine], with the engine of `a` one bigger'); var bb = b[0] / 10, ans = nice(o.minus ? a[0] - bb : a[0] + bb), slip = nice(o.minus ? Math.abs(a[0] - b[0]) : a[0] + b[0]);
      if (nice(ans * 10) % 1 || ans < 1 || ans >= 10 || slip > 10 || slip === ans) bad(name + ': the total ' + ans + ' must be 1 to 9.9 in tenths, and the slip ' + slip + ' at most 10'); return { a: a, b: b, minus: !!o.minus, flip: !!o.flip, ans: ans, slip: slip, need: a[1] - b[1] };
    },
    data: function () { return { s: 0, n: 0 }; }, say: function () { return 'Match the engines first. Then slide the nose cone onto the cargo.'; }, action: 'Seal it', ask: function (r) { var a = say10(r.a[0], r.a[1]), b = say10(r.b[0], r.b[1]); return r.minus ? 'A load of ' + a + ' kg drops ' + b + ' kg on the way. What is left?' : 'Load ' + (r.flip ? b : a) + ' kg and ' + (r.flip ? a : b) + ' kg on one rocket. How heavy?'; },
    win: function (r) { return say10(r.b[0], r.b[1]) + ' is ' + say10(nice(r.b[0] / 10), r.a[1]) + '. ' + r.a[0] + (r.minus ? ' − ' : ' + ') + nice(r.b[0] / 10) + ' = ' + r.ans + ', so ' + say10(r.ans, r.a[1]) + '.'; },
    why: function (r) { return 'Those blocks are not the same size. Ten 10' + sup(r.b[1]) + ' blocks make one 10' + sup(r.a[1]) + ' block. Match the engines first.'; },
    steps: function (r, slip) { var v = slip ? r.slip : r.ans, w = Math.floor(v + 1e-9), t = Math.round((v - w) * 10); return (slip ? [] : times('emore', r.need)).concat(times('big', w), times('small', t)); },
    check: function (r, d) { return d.n === r.ans && d.s === r.need; }, trap: function (r, d) { return d.n === r.slip; }, ready: function (r, d) { return d.n > 0; },
    scene: function (X, r, d, st, V) {
      var U = 7.2, x0 = 12, y = 50, late = false, set = function (dv) { return function () { var v = nice(d.n + dv); if (v < 0 || v > 10) { sound('no'); return; } d.n = v; d.moved = true; late = false; sound(Math.abs(dv) === 1 ? 'pop' : 'tick'); }; }, eng = function (dv) { return function () { if (d.s + dv < -1 || d.s + dv > 2) { sound('no'); return; } d.s += dv; d.moved = true; sound(d.s === r.need ? 'ding' : 'tick'); if (d.s === r.need) fx.boom(st, 'spark', r.flip ? 26 : 74, 35, { n: 16, colors: [T.good, '#ffffff'] }); }; };
      var at = keys4(X, [['eless', 'engine −', 'Take one engine off the small parcel', eng(-1), false, 1.6], ['emore', 'engine +', 'Put one engine on the small parcel', eng(1), true, 1.6], ['bigLess', '− 1', 'Nose one block back', set(-1)], ['smallLess', '− 0.1', 'Nose one tenth back', set(-0.1)], ['small', '+ 0.1', 'Nose one tenth on', set(0.1)], ['big', '+ 1', 'Nose one block on', set(1)]]);
      var live = function () { return X.started() && !X.won(); }, slide = function (v) { d.n = v; d.moved = true; late = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); }, base = function () { var k = Math.min(9, Math.floor(d.n + 1e-9)), stop = r.minus ? r.a[0] - r.b[0] / 10 : r.a[0] + r.b[0] / 10; return k > 0 && Math.abs(d.n - k) < 1e-9 && stop <= k + 1e-9 ? k - 1 : k; };
      K.touch(st, { x: 3, y: 46, w: 94, h: 28, z: 8, dir: 'h', on: live, at: function () { return [x0 + d.n * U + 5.4, y + 6]; }, value: function () { return d.n; }, want: function (px) { return nice(Math.max(0, Math.min(10, Math.round((px - x0 - 3) / U * 10) / 10))); }, set: slide });
      K.touch(st, { x: 3, y: 78, w: 94, h: 20, z: 8, on: function () { return live() && d.s === r.need; }, start: function () { late = base(); }, value: function () { return d.n; }, want: function (px) { var k = typeof late === 'number' ? late : base(); return nice(Math.max(0, Math.min(10, k + Math.max(0, Math.min(10, Math.round((px - 9) / 8.2))) / 10))); }, set: function (v) { var k = late; slide(v); late = k; } });
      return {
        draw: function (fly) {
          var s = '', i, same = d.s === r.need, w = r.a[0] * U, bw = r.b[0] * U / 10, g = P.grad(['#ffe08a', AMB, '#d98a00']), h = P.grad(['#d5fbff', CY, '#1597b8']), wh = P.grad(['#ffffff', '#dfe6f7', '#8f9ecb']), won = X.won(), fb = nice(r.b[0] * Math.pow(10, -d.s)), dx = fly ? fly * fly * 110 : 0, L = [[r.a[0], r.a[1], '#ffd98a', 1], [fb, r.b[1] + d.s, CY, 0]], gx = x0 + d.n * U, off = late === true, end = r.minus ? r.a[0] - r.b[0] / 10 : r.a[0] + r.b[0] / 10; if (r.flip) L.reverse();
          // two shipping cards on top: the sum itself
          L.forEach(function (q, k) { var cx = k ? 74 : 26; s += D.rect(cx - 19, 27.4, 38, 11.6, 'rgba(255,255,255,.08)', 2.4, 'stroke="' + (q[3] ? AMB : same ? T.good : CY) + '" stroke-width="' + (q[3] ? 0.5 : 0.9) + '"') + sci(cx, 35.2, q[0], q[1], 5.6, '#ffffff') + (q[3] ? '' : K.txt(cx, 43.4, same ? 'engines match' : 'different engine', 3.4, same ? T.good : '#ffffff')); }); s += K.txt(50, 35, r.minus ? '−' : '+', 6, '#ffffff');
          // the rocket: engines, an open hold with the cargo to scale, and a nose cone that closes on it
          s += g.def + h.def + wh.def + '<g transform="translate(' + dx.toFixed(1) + ' 0)">' + (won ? P.glow(4, y + 6, 12, '#ff8a3c', 0.9) + D.path('M6 ' + (y + 2) + 'q-6 4 0 8', 'none', 'stroke="#ffd23f" stroke-width="1.8" class="k-glow"') : '') + '<path d="M' + x0 + ' ' + (y - 1) + 'l-6 -5h5l6 5zM' + x0 + ' ' + (y + 13) + 'l-6 5h5l6 -5z" fill="' + RED + '"/>' + D.rect(x0 - 5, y - 1, 5.6, 14, wh.url, 1) + D.rect(x0 - 7, y + 2, 2.4, 8, '#4b5684', 0.6);
          s += D.rect(x0, y - 0.2, Math.max(0, gx - x0), 12.4, off ? 'rgba(255,90,79,.22)' : 'rgba(255,255,255,.10)') + D.rect(x0, y + 0.6, w, 10.8, g.url, 0.6); for (i = 1; i < r.a[0]; i++) s += D.line(x0 + i * U, y + 1, x0 + i * U, y + 11, 'rgba(60,34,0,.55)', 0.4);
          s += r.minus ? D.rect(x0 + w - bw, y + 0.4, bw + 0.1, 11.2, '#0d1740', 0.2, 'stroke="' + CY + '" stroke-width=".5" stroke-dasharray="1 .7"') : D.rect(x0 + w, y + 0.6, bw, 10.8, h.url, 0.3);
          s += D.line(x0, y - 0.6, gx, y - 0.6, '#cfd7ef', 1.1) + D.line(x0, y + 12.6, gx, y + 12.6, '#cfd7ef', 1.1) + '<path d="M' + gx + ' ' + (y - 1.2) + 'q9 1.200 12.600 7.200 -3.600 6 -12.600 7.200z" fill="' + (off ? '#ff8a80' : wh.url) + '" stroke="#5b679b" stroke-width=".3"/>' + (won ? D.rect(gx - 0.7, y - 1.2, 1.4, 14.4, T.good, 0.5) : '') + '</g>';
          if (!won) s += K.txt(x0 + w / 2 - (r.a[0] < 3 ? 1 : 0), y + 7.6, r.a[0] % 1 || r.a[0] < 2 ? '' : r.a[0] + ' big', 3.6, '#3a2200');
          for (i = 0; i <= 10; i++) s += D.line(x0 + i * U, 66.4, x0 + i * U, 68.6, '#ffffff', 0.5) + K.txt(x0 + i * U, 72.6, i, 3.4, '#cfd9f7'); s += D.line(x0, 66.4, x0 + 10 * U, 66.4, '#ffffff', 0.5);
          // zoom: the one big block where the nose is, cut into ten. A small block is one tenth of it
          var k = typeof late === 'number' ? late : base(), zx = 9, zw = 82, zy = 81.4; s += D.poly([[x0 + k * U, 74.4], [x0 + (k + 1) * U, 74.4], [zx + zw, zy], [zx, zy]], 'rgba(255,255,255,.07)') + D.rect(zx, zy, zw, 9.6, 'rgba(4,8,26,.7)', 1, 'stroke="' + (same ? '#ffffff' : T.line) + '" stroke-width=".5"');
          if (same) { for (i = 0; i < 10; i++) { var v = nice(k + i / 10), big = v < r.a[0] - 1e-9 && !(r.minus && v >= end - 1e-9), small = !r.minus && v >= r.a[0] - 1e-9 && v < end - 1e-9, gone = r.minus && v >= end - 1e-9 && v < r.a[0] - 1e-9; s += (big ? D.rect(zx + i * 8.2, zy + 0.5, 8.3, 8.6, g.url) : small ? D.rect(zx + i * 8.2 + 0.3, zy + 0.5, 7.6, 8.6, h.url, 0.8) : gone ? D.rect(zx + i * 8.2 + 0.5, zy + 0.8, 7.2, 8, 'none', 0.8, 'stroke="' + CY + '" stroke-width=".5" stroke-dasharray="1 .8"') : '') + (i ? D.line(zx + i * 8.2, zy + 6.6, zx + i * 8.2, zy + 9.4, 'rgba(255,255,255,.7)', 0.35) : ''); } }
          if (same) s += K.txt(50, 79.6, 'block ' + (k + 1) + ', cut in tenths', 3.4, '#cfd9f7'); else s += K.txt(50, zy + 6.2, 'match the engines to zoom in', 3.6, '#ffffff');
          if (same) { var px = zx + (d.n - k) * 82; s += K.txt(zx, 96, k, 3.4, '#cfd9f7') + K.txt(zx + zw, 96, k + 1, 3.4, '#cfd9f7') + D.line(px, zy - 1.6, px, zy + 11, '#ffffff', 1) + (d.n - k > 0.04 && d.n - k < 0.96 ? sci(Math.max(24, Math.min(76, px)), 97, d.n, r.a[1], 4.6, off ? '#ffb3ad' : '#ffffff') : sci(50, 97, d.n, r.a[1], 4.6, off ? '#ffb3ad' : '#ffffff')); } else s += sci(50, 97, d.n, r.a[1], 4.6, off ? '#ffb3ad' : '#ffffff');
          return s;
        },
        point: function () { if (d.s !== r.need) return at(d.s < r.need ? 1 : 0); var w = Math.floor(d.n + 1e-9), aw = Math.floor(r.ans); return d.n === r.ans ? null : w !== aw ? at(w < aw ? 5 : 2) : at(d.n < r.ans ? 4 : 3); },
        miss: function () { late = true; X.say(d.n === r.slip ? (r.minus ? 'That took away big blocks. They were small ones.' : 'Hear that rattle? The cargo stops long before ' + d.n + '.') : d.s !== r.need ? 'Match the engines first. Then read where the cargo ends.' : 'The nose is not on the end of the cargo yet.'); fx.shake(st, 1.2); X.later(4800, function () { late = false; X.say(X.askFor()); }); },
        show: function (draw, then) { draw(0); sound('chop'); fx.boom(st, 'spark', x0 + d.n * U, 56, { n: 26 }); X.sk.after(fx.calm ? 10 : 900, then); }
      };
    }
  };

  // 6. a scanner with a tiny screen: E6 means the point moves 6 places
  M.code = {
    read: function (o, name) { var f = String(o.front || ''); if (!/^[1-9](\.\d{1,2})?$/.test(f) || !(o.e % 1 === 0) || !o.e || o.e > 6 || o.e < -5) bad(name + ' needs `front` as text such as "2.5", and `e` from -5 to 6'); if (!(o.trap % 1 === 0) || o.trap === o.e || o.trap > 7 || o.trap < -6) bad(name + ' needs a `trap`: places moved by the slip, -6 to 7'); return { front: f, e: o.e, trap: o.trap, g: f.replace('.', ''), of: o.of || '' }; },
    data: function () { return { h: 0 }; }, say: function () { return 'The E tells how many places the point moves. Pull the tape.'; }, action: 'Print it', ask: function (r) { return 'The scanner says ' + r.front + 'E' + mn(r.e) + (r.of ? ' ' + r.of : '') + '. Write it the long way.'; },
    win: function (r) { return r.front + 'E' + mn(r.e) + ' means ' + say10(r.front, r.e) + ' = ' + plain(r.front, r.e) + '.'; },
    why: function (r) { return 'E' + mn(r.e) + ' means × 10' + sup(r.e) + '. The point moves ' + Math.abs(r.e) + ' places ' + (r.e > 0 ? 'and the number gets big.' : 'the other way, and the number gets tiny.'); },
    steps: function (r, slip) { return walk('tiny', 'huge', slip ? r.trap : r.e); }, check: function (r, d) { return d.h === r.e; }, trap: function (r, d) { return d.h === r.trap; },
    scene: function (X, r, d, st, V) {
      var C = 6.05, pos = 0, redraw = null, from = 0, x0 = 0, off = false, sign = K.readout(X, 50, 92.5, 74, 9.5), cp = 'smt' + X.index;
      var pull = function (dv) { return function () { if (d.h + dv > 7 || d.h + dv < -6) { sound('no'); return; } var a = pos; d.h += dv; d.moved = d.h !== 0; off = false; sound('tick'); go(X, 170, function (k) { pos = a + (d.h - a) * k; if (redraw) redraw(); }); }; };
      var at = keys4(X, [['huge', '◀ pull: bigger', 'Pull the tape left. The point moves one place right', pull(1)], ['tiny', 'pull: tinier ▶', 'Pull the tape right. The point moves one place left', pull(-1)]]);
      K.touch(st, { x: 2, y: 65, w: 96, h: 20, z: 8, on: function () { return X.started() && !X.won(); }, relative: true, start: function (p) { from = d.h; x0 = p[0]; }, value: function () { return d.h; }, want: function (px) { return Math.max(-6, Math.min(7, from + Math.round((x0 - px) / C))); }, inc: 'huge', dec: 'tiny' });
      return {
        draw: function (fly) {
          redraw = redraw || X.draw; var s = '<defs><clipPath id="' + cp + '"><rect x="2" y="60" width="96" height="28"/></clipPath></defs>', i, won = X.won(), show = X.teach >= 1 || X.help || won, up = fly ? -fly * fly * 60 : 0, left = Math.abs(r.e) - Math.abs(d.h), okWay = d.h === 0 || (d.h > 0) === (r.e > 0);
          // the scanner: a cheerful old brick with a screen that is far too small
          s += scanner(50, 43 + up, 1, r.front, r.e, won ? 'happy' : off ? 'wow' : 'happy');
          // the tape runs under a fixed print head: the point never moves, the digits do
          s += '<g clip-path="url(#' + cp + ')">' + D.rect(0, 66, 100, 17, '#fffaf0') + D.path('M0 66h100M0 83h100', 'none', 'stroke="#d8cba8" stroke-width=".5" stroke-dasharray="1.2 1.2"');
          var a = 50 - (1 + pos) * C, p = 1 + d.h, lo = Math.min(0, p - 1), hi = Math.max(r.g.length, p); for (i = -14; i < 16; i++) { var x = a + (i + 0.5) * C; if (x < -4 || x > 104) continue; s += D.line(x - C / 2, 66, x - C / 2, 83, 'rgba(120,90,40,.16)', 0.3); if (i >= lo && i < hi) { var real = i >= 0 && i < r.g.length; s += (real ? D.rect(x - C / 2 + 0.3, 68, C - 0.6, 13, '#ffe2a0', 1) : '') + K.txt(x, 77.4, real ? r.g[i] : '0', 7.4, real ? INKY : '#d1462f'); } }
          s += '</g>' + D.path('M44 60h12l-2.600 5h-6.800z', '#cfd7ef') + D.line(50, 65, 50, 84.6, '#ff5a4f', 0.35) + D.circ(50, 79.6, 1.8, '#ff5a4f') + (won ? D.circ(50, 79.6, 3, 'none', 'stroke="' + T.good + '" stroke-width=".8" class="k-glow"') : '');
          s += K.txt(57.6, 64, 'point', 3.4, '#ffb3ad', 'start');
          if (show && !won) s += K.txt(97, 64, !okWay ? 'other way' : left > 0 ? left + (left === 1 ? ' place to go' : ' places to go') : left === 0 ? '0 places to go' : -left + ' too many', 3.5, left === 0 && okWay ? T.good : '#ffffff', 'end');
          sign.set(plain(r.front, d.h), '', d.h > 6 || d.h < -4 ? 5 : 5.8); return s;
        },
        point: function () { return d.h === r.e ? null : at(d.h < r.e ? 0 : 1); },
        miss: function () { off = true; X.say(r.e < 0 && d.h > 0 && /^kg for/.test(r.of || '') ? plain(r.front, d.h) + ' ' + r.of + '? The mail carrier just quit. Minus means tiny.' : d.h === -r.e ? 'The other way. ' + (r.e < 0 ? 'A minus after E makes it tiny.' : 'No minus, so it gets bigger.') : Math.abs(d.h) > Math.abs(r.e) ? 'One pull too many? E' + mn(r.e) + ' is places moved, not zeros added.' : 'Keep pulling. E' + mn(r.e) + ' is ' + Math.abs(r.e) + ' places.'); fx.shake(st, 1.2); X.later(4800, function () { off = false; X.say(X.askFor()); }); },
        show: function (draw, then) { draw(0); fx.punch(st, 50, 74, 1.1); sound('toot'); X.sk.after(fx.calm ? 10 : 700, then); }
      };
    }
  };

  /* ---------------------------------------------------------------- "Let's do one together": the idea from zero, in the numbers of the round */
  var to = function (e) { return '10 to the ' + mn(e); };
  var LESSON = {
    write: function (r) { var n = Math.abs(r.ans), big = r.ans > 0; return ['One digit goes in front. Here that is ' + r.g[r.f] + '.', big ? 'Each hop left makes the front 10 times smaller. An engine × 10 pays it back.' : 'Each hop right makes the front 10 times bigger. A reverse engine pays it back.', n + ' hops, so ' + n + (big ? ' engines: ' : ' reverse engines: ') + r.front + ' × ' + to(r.ans) + '.']; },
    times: function (r) { var j = r.b[2] - r.a[2]; return ['Engine ' + mn(r.a[2]) + ' up to engine ' + mn(r.b[2]) + ' is ' + j + ' jumps of × 10.', j === r.k ? 'That is ' + plain('1', j) + ' times. Now the front: ' + r.a[1] + ' × ' + r.m + ' = ' + r.b[1] + '.' : 'That is ' + plain('1', j) + ' times. But ' + r.b[1] + ' is only ' + nice(r.b[1] / r.a[1]) + ' of ' + r.a[1] + '.', 'Together: ' + plain(r.m, r.k) + ' times as wide.']; },
    bigger: function (r) { var f = nice(r.b[0] * Math.pow(10, -r.need)); return ['The blocks look the same, but they are not. Read the engines.', 'In blocks of ' + to(r.a[1]) + ', the second one is just ' + f + '.', r.a[0] + ' and ' + f + '. Now they are the same kind, and ' + Math.max(r.a[0], f) + ' is bigger.']; },
    join: function (r) { return [r.a[0] + ' rows of ' + r.b[0] + ' crates: ' + r.a[0] + ' × ' + r.b[0] + ' = ' + r.n + '.', 'An engine means × 10. ' + (r.a[1] < 0 ? 'First ' + -r.a[1] + ' in reverse, then ' + r.b[1] + ' forward.' : 'First ' + r.a[1] + ' of them, then ' + r.b[1] + ' more.'), mn(r.a[1]) + ' + ' + mn(r.b[1]) + ' = ' + mn(r.e) + ', so ' + r.n + ' × ' + to(r.e) + '.' + (r.tidy ? ' Tidy it: ' + nice(r.n / 10) + ' × ' + to(r.e + 1) + '.' : '')]; },
    share: function (r) { return ['Share ' + r.a[0] + ' crates into ' + r.b[0] + ' rows. Each row gets ' + r.n + '.', 'Dividing undoes × 10. So take ' + mn(r.b[1]) + ' engines away from ' + mn(r.a[1]) + '.', mn(r.a[1]) + ' − ' + mn(r.b[1]) + ' = ' + mn(r.e) + ', so ' + r.n + ' × ' + to(r.e) + '.']; },
    load: function (r) { return ['Ten small blocks fit in one big block.', 'So ' + r.b[0] + ' small blocks are ' + nice(r.b[0] / 10) + ' of a big one. Now the engines match.', r.a[0] + (r.minus ? ' − ' : ' + ') + nice(r.b[0] / 10) + ' = ' + r.ans + '. The nose stops there.']; },
    code: function (r) { var n = Math.abs(r.e); return ['E' + mn(r.e) + ' is short for ' + (r.e > 0 ? 'times 10' : 'divided by 10') + ', done ' + n + ' times.', 'Each ' + (r.e > 0 ? '× 10 moves the point one place right.' : '÷ 10 moves the point one place left.'), n + ' places. ' + r.front + ' turns into ' + plain(r.front, r.e) + '.']; }
  };

  // "Watch one first!": what the hand does, and what the parts are
  var HOW = {
    write: function (r) { return ['The glowing point sits ' + (r.ans > 0 ? 'at the end of' : 'inside') + ' the number.', 'Hop it ' + (r.ans > 0 ? 'left' : 'right') + ' until just one digit from 1 to 9 is in front.', 'Every hop lights one engine.']; },
    times: function (r) { return ['The ring is the big one. The tiny dot is the small one.', 'Tap × 10 to make it ten times as wide.', { at: r.k, say: 'Almost! The front number does the rest.' }]; },
    bigger: function (r) { return ['The blocks look alike, but the engines are different.', { at: Math.abs(r.need), say: 'Now all blocks are one size. Tap the longer beam.' }]; },
    join: function (r) { return ['The front numbers are rows of crates: ' + r.a[0] + ' rows of ' + r.b[0] + '.', { at: r.a[0] + r.b[0] - 2, say: 'Now the engine line: walk ' + mn(r.a[1]) + ', and then ' + mn(r.b[1]) + ' more.' }]; },
    share: function (r) { return ['Share ' + r.a[0] + ' crates into ' + r.b[0] + ' rows.', { at: r.n - 1, say: 'Now the engine line: walk ' + mn(r.a[1]) + ', and then ' + mn(r.b[1]) + ' back.' }]; },
    load: function () { return ['Blue blocks are ten times smaller. Turn their engine up to match.', { at: 1, say: 'Now slide the nose cone to where the cargo ends.' }]; },
    code: function (r) { return ['E' + mn(r.e) + ' says: move the point ' + Math.abs(r.e) + ' places.', 'Each pull on the tape moves it one place.']; }
  };

  S.shell.add('starmail', function (spec) {
    var of = function (key) { return function (G) { var v = M[G.r.kind][key]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('starmail', spec, {
      picks: ['🪐', '🌍', '🌕', '⭐', '☄️', '🛰️'], pickKey: 'stamps', pickLabel: 'Put this stamp on the mail', lines: ['Pick a stamp for the mail.', 'Tap 3 times. Every engine is × 10.'], intro: 'Pick a stamp. Light the engines.', host: '🚀', hostLabel: 'The postmaster', emoji: '🚀', done: 'All mail delivered.', last: 'Last parcel. No help this time.', askSize: 4, cheerAt: [50, 30],
      read: function (o, name) { var m = M[o.kind], r; if (!m) bad(name + ' needs a `kind`: ' + Object.keys(M).join(', ')); r = m.read(o, name); r.kind = o.kind; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: function (G) { return LESSON[G.r.kind](G.r); }, how: function (G) { return HOW[G.r.kind](G.r); }, steps: function (G, slip) { return M[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return M[r.kind].check(r, d); }, trap: function (r, d) { return M[r.kind].trap(r, d); }, ready: function (r, d) { var f = M[r.kind].ready; return f ? f(r, d) : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, B = K.view(X, 0, 100, 100, 24, 2, true), V = K.view(X, 0, 24, 100, 76, 3, true), heat = 0, fly = 0, A;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 44, x: 50, y: 56, label: 'The mail rocket', hand: [58, 66], onTap: function (n) { heat = n; fx.boom(st, 'ember', 18, 56, { n: 14 + n * 10 }); fx.note(st, 50, 38, commas(String(Math.pow(10, n))), '#ffe08a'); } });
        // powers in the ask card: real raised digits, big enough to read on a phone
        var set0 = X.ask.set, back = {}, raise = function () { var el = X.ask.el; if (el) el.innerHTML = el.innerHTML.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, function (t) { return '<sup style="font-size:.74em;line-height:0;vertical-align:.5em">' + t.split('').map(function (c) { return back[c]; }).join('') + '</sup>'; }); };
        Object.keys(SUP).forEach(function (k) { back[SUP[k]] = mn(k); }); X.ask.set = function (t) { var out = set0.call(X.ask, t); raise(); return out; }; raise();
        // the toy in round 1: every tap is one more × 10
        var warm = function (n, step, pic) {
          if (step === 0 && r.kind === 'times') n = 3; var big = commas(String(Math.pow(10, n))), low = step === 1 ? K.txt(50, 87, big, 9, '#ffffff') + K.txt(50, 94, n ? '10 × '.repeat(n).slice(0, -3) : r.kind === 'code' ? 'E0' : 'no engine yet', 4, '#cfd9f7') : '';
          if (r.kind === 'code') return P.glow(50, 54, 40, '#ff5a4f', 0.35) + '<g class="k-bob">' + scanner(50, 53, 1.12, '1', n, n > 2 ? 'wow' : 'happy') + (step ? D.pic(pic, 80, 33, 9) : '') + '</g>' + low;
          if (r.kind === 'times') return P.glow(50, 54, 16 + n * 9, CY, 0.7) + D.circ(50, 54, [0.8, 2.6, 8, 24][n], '#36b5ff') + D.circ(48, 51, [0.2, 0.8, 2.4, 7][n], '#c8f1ff', 'opacity=".5"') + (step ? D.pic(pic, 50, 54, [2, 4, 9, 22][n]) : '') + low;
          return P.glow(50, 56, 44, AMB, 0.25) + '<g class="k-bob">' + ship(54, 55, 1.4, n, step ? pic : '') + '</g>' + low;
        };
        A = M[r.kind].scene(X, r, d, st, V);
        var paint = function (f) { V.set(A.draw(f || 0)); };
        return {
          draw: function () {
            if (!X.started()) V.set(warm(heat, X.step(), X.pick()));
            else paint(fly);
            // every parcel that arrives lights a town on the planet below
            var s = '', i, j, n = (X.memo.towns || 0); for (i = 0; i < n; i++) { var cx = [50, 22, 78, 36, 64, 8][i % 6]; s += P.glow(cx, 119, 9, '#ffd98a', 0.5); for (j = 0; j < 9; j++) s += D.circ(cx - 6 + (j * 31 % 12), 117.4 + (j * 17 % 5), 0.35 + (j % 3) * 0.14, '#fff3c4'); s += D.line(cx, 117, cx, 113.6, AMB, 0.4) + D.circ(cx, 113.4, 0.8, AMB, 'class="k-glow"'); }
            B.set(s);
          },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? A.point() : null; },
          miss: function () { A.miss(); },
          win: function () {
            X.memo.towns = (X.memo.towns || 0) + 1; X.say(['Cleared for launch.', 'Next stop, the far side of everything.', 'The sorting robots are impressed.', 'Express delivery.', 'Delivered. The whole route is lit.'][Math.min(4, X.index)]);
            A.show(paint, function () { sound('go'); fx.boom(st, 'ember', 20, 46, { n: 40 }); go(X, 760, function (k) { fly = k; paint(k); }, function () { fly = 0; if (r.kind !== 'write') paint(0); else V.set(A.draw(0)); }); fx.boom(st, 'star', 50, 48, { n: 22, colors: ['#ffffff', AMB, CY] }); });
            if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, [AMB, CY, '#ffffff']); });
          }
        };
      }
    });
  });
})();
