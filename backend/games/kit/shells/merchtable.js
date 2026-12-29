/* Sidekick game shell: merchtable. Merch Table, the back wall of a tiny club after the show (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   The band is called Loud Toast. Their van does not run. Every sold-out table buys the van one more part, in neon.
   Three jobs, each with its own hands:
     pack: [8, 12], trap: 24                 slide the rack: that many bags get the same loot, and whatever will not share stays on the table.
                                             The most bags with nothing left is the GCF.   trap: 24 (the LCM), or a smaller common factor
     split: [36, 48], trap: 4                drag a cutter (2, 3 or 5) onto the bags: every bag splits. Stop when nothing goes into both.   trap: stopped early
     label: [36, 8], trap: [4, 9, 8]         pull stickers and pins into ONE bag, then stretch the stack of copies. The neon label writes 4(9 + 2).
                                             trap: [bags, stickers, pins] such as 4(9 + 8), where only one number was divided
   Round keys: one of pack, split, label (two numbers, 2 to 60); trap; max (pack: longest rack, default 24, up to 40); start (label: [bags, stickers, pins] already on the sign);
               live (pack: true or false, deal while sliding; default: only while help is on); teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), stamps (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, LIME = '#d9ff45', PINK = '#ff4f9a', AMBER = '#ffb648', HOT = '#ff8a4c';
  // neon: a wide soft stroke, a tighter one, and a pale core
  var tube = function (d, c, w, on, more) { return on === false ? D.path(d, 'none', 'stroke="rgba(255,255,255,.2)" stroke-width="' + w * 0.8 + '" stroke-dasharray="1.2 1"') : '<g ' + (more || '') + '>' + [[4.6, 0.13], [2.4, 0.3], [1, 1]].map(function (q) { return D.path(d, 'none', 'stroke="' + (q[0] === 1 ? P.light(c, 0.35) : c) + '" stroke-width="' + (w * q[0]).toFixed(2) + '" opacity="' + q[1] + '"'); }).join('') + '</g>'; };
  var neon = function (x, y, t, z, c, a) { return [[0.42, 0.14], [0.2, 0.32]].map(function (q) { return K.txt(x, y, t, z, 'none', a, ' stroke="' + c + '" stroke-linejoin="round" stroke-width="' + (z * q[0]).toFixed(2) + '" opacity="' + q[1] + '"'); }).join('') + K.txt(x, y, t, z, P.light(c, 0.55), a); };
  var SLICE = 'M-4 4.4V-.5C-5.6 -1.300 -5.500 -4.800 -2.300 -4.800H2.300C5.500 -4.800 5.600 -1.300 4 -.5V4.400Q4 5 3.400 5H-3.400Q-4 5 -4 4.400Z', BOLT = 'M1.100 -3L-2.100 .7H-.2L-1 3.500L2.200 -.5H.3Z';

  var T = K.look('merchtable', { sound: 'pluck|-5', fx: 'coin', host: '🎸', sleek: { bg: ['#0d0b0c', '#2d1719'], acc: LIME, acc2: PINK, pattern: 'none', crew: { style: 'braids', gear: 'none', skin: '#8d5a3b', hair: '#1d1a22', top: '#d9ff45' } }, art: function (p) {
    var t = p.top, y = Math.min(t + 88, p.T - 13), u = p.H < 90 ? t - 16.4 : t, s = '', i, j, x, cl = P.grad(['#2b1a1d', '#120b0d']);
    for (j = 0; j * 5 < y; j++) for (i = -1; i < 10; i++) { x = i * 11.4 + (j % 2 ? 5.7 : 0); s += D.rect(x, j * 5, 10.8, 4.4, p.rnd() < 0.5 ? '#ffffff' : '#ff9d8a', 0.5, 'opacity="' + (0.016 + p.rnd() * 0.034).toFixed(3) + '"'); }
    s += P.glow(30, t - 5, 46, PINK, 0.34) + P.glow(96, t + 44, 40, LIME, 0.1) + P.glow(4, t + 62, 40, PINK, 0.14);
    // the sign of the band, and a string of bulbs
    s += '<g transform="translate(10.500 ' + (u - 4.4) + ') rotate(-8) scale(1.120)">' + tube(SLICE, LIME, 0.55) + tube(BOLT, PINK, 0.4) + '</g>' + '<g transform="rotate(-2 44 ' + u + ')">' + neon(18.5, u - 1.6, 'LOUD TOAST', 7, PINK, 'start') + '</g>';
    for (i = 0; i < 13; i++) { x = 2 + i * 8; var by = t + 25 + Math.sin(i * 1.05) * 1.2; s += D.circ(x, by, 1.5, i % 2 ? AMBER : PINK, 'opacity=".1"') + D.circ(x, by, 0.45, i % 2 ? '#ffe2a8' : '#ffc4dc', 'opacity=".75"'); }
    // the table: black cloth, a strip of light under the edge
    s += cl.def + D.rect(0, y, 100, p.T - y, cl.url) + D.rect(0, y, 100, 1.1, '#4a2b30') + tube('M0 ' + (y + 1.7) + 'H100', LIME, 0.3) + P.glow(50, y + 3, 52, LIME, 0.1);
    for (i = 0; i < 9; i++) s += D.path('M' + (i * 12 + 4) + ' ' + (y + 3) + 'q2 ' + (p.T - y) * 0.5 + ' -1 ' + (p.T - y), 'none', 'stroke="#000" stroke-width="1.6" opacity=".22"');
    return s;
  } });

  var TOAST = '<path d="' + SLICE + '" fill="#fff" stroke="#fff" stroke-width="1.700"/><path d="' + SLICE + '" fill="#d57a26"/><path d="' + SLICE + '" fill="#ffdf9c" transform="translate(0 .1) scale(.78)"/><path d="' + BOLT + '" fill="#3a1a12"/>';
  var PIN = '<circle r="5" fill="#7d1746"/><circle r="4.500" cy="-.3" fill="' + PINK + '"/><path d="M0 -3.200L.95 -1.200 3.100 -.9 1.500 .6 1.900 2.800 0 1.700 -1.900 2.800 -1.500 .6 -3.100 -.9 -.95 -1.200Z" fill="#fff"/><path d="M-3.400 -1.900A4 4 0 0 1 -1 -3.900" stroke="#fff" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".8"/>';
  var thing = function (kind, x, y, s, more) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + (s / 11.4).toFixed(3) + ')"><g ' + (more || '') + '>' + (kind ? PIN : TOAST) + '</g></g>'; };
  var ghost = function (kind, x, y, s) { var m = 'stroke="' + HOT + '" stroke-width=".3"' + (s > 3 ? ' stroke-dasharray=".9 .6"' : ' opacity=".85"'); return kind ? D.circ(x, y, s * 0.36, 'none', m) : D.rect(x - s * 0.36, y - s * 0.38, s * 0.72, s * 0.76, 'none', s * 0.14, m); };
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }, prime = function (n) { var i; for (i = 2; i < n; i++) if (n % i === 0) return i; return n; };
  // loot inside one bag: p stickers over q pins, as big as the bag allows
  var fit = function (p, q, w, h) { var s, c; for (s = 8.4; s > 1; s -= 0.1) { c = Math.max(1, Math.floor((w - 0.5) / s)); if (c * s <= w && (Math.ceil(p / c) + Math.ceil(q / c)) * s <= h) return { s: s, c: c }; } return { s: Math.min(1, w), c: Math.max(1, Math.floor(w)) }; };
  var loot = function (p, q, x, y, w, h, f, more) { var o = '', r0 = Math.ceil(p / f.c), k; for (k = 0; k < p + q; k++) { var j = k < p ? k : k - p, n = k < p ? p : q, row = Math.floor(j / f.c), inRow = Math.min(f.c, n - row * f.c); o += thing(k < p ? 0 : 1, x + w / 2 + (j % f.c - (inRow - 1) / 2) * f.s, y + h - ((k < p ? r0 - 1 - row : -1 - row) + Math.ceil(q / f.c) + 0.5) * f.s, f.s * 0.94, more); } return o; };
  var bag = function (x, y, w, h, stamp, lit) { return D.rect(x, y, w, h, lit ? 'rgba(217,255,69,.16)' : 'rgba(255,255,255,.09)', 0.9, 'stroke="' + (lit ? LIME : '#ffffff') + '" stroke-width="' + (lit ? 0.45 : 0.28) + '" stroke-opacity="' + (lit ? 1 : 0.6) + '"') + D.rect(x, y, w, 3.4, lit ? LIME : '#b9d63e', 0.9) + (w > 4.4 ? D.pic(stamp, x + w / 2, y + 1.7, 3) : D.circ(x + w / 2, y + 1.5, 0.5, '#0d0b0c')) + D.line(x + Math.min(1.2, w * 0.2), y + 5, x + Math.min(1.2, w * 0.2), y + h * 0.6, '#ffffff', 0.35, 'opacity=".35"'); };

  // the van. It gets one part for every table that sells out
  var van = function (n) { var on = function (k) { return n >= k; }; return (on(5) ? D.path('M1 8.400V3.200Q1 1.600 2.600 1.600H15Q17 1.600 18.400 3.400L20.600 5.600Q22.300 6 22.300 7.400V8.400Z', PINK, 'opacity=".32"') : '') + tube('M1 8.400V3.200Q1 1.600 2.600 1.600H15Q17 1.600 18.400 3.400L20.600 5.600Q22.300 6 22.300 7.400V8.400Z', PINK, 0.32) + tube('M15.200 2.800V5.200H19', '#7de3ff', 0.22) + tube('M4 8.600a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0 -3.400 0M15.400 8.600a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0 -3.400 0', LIME, 0.3, on(1)) + (on(2) ? D.poly([[22.4, 6.6], [32, 4.4], [32, 9.8]], '#fff6c9', 'opacity=".34"') : '') + tube('M21.600 6.600h.8', '#fff6c9', 0.7, on(2)) + tube('M9 2.800h3.600v5h-3.600z', AMBER, 0.24, on(3)) + tube('M4 1.400V-.6L8.400 -1.400V1.400', '#7de3ff', 0.26, on(4)) + (on(4) ? tube('M10 -1.200q1.200 1 0 2.200M11.600 -2q2 1.600 0 3.600', '#7de3ff', 0.18, true, 'class="k-glow"') : ''); };
  var BUYS = ['Sold out. That buys wheels for the van.', 'Sold out. Headlights! They were using a candle.', 'Sold out. A door! The old one was a curtain.', 'Sold out. A roof speaker. Nobody asked for it.', 'The van runs. Loud Toast plays Ohio tonight.'];
  var fans = function (n, up) { var o = '', i, c = [LIME, PINK, '#7de3ff', AMBER]; for (i = 0; i < n; i++) { var x = 96 - i * 4.7, y = 120.6 + (i % 3) * 0.7 - (up ? (i % 2) * 1.4 : 0); o += (up ? '<g class="k-bob" style="animation-delay:-' + (i * 0.31).toFixed(2) + 's">' : '<g>') + (up ? D.line(x + 1.8, y - 0.4, x + 3, y - 5, '#1b0f12', 1) + tube('M' + (x + 3) + ' ' + (y - 5) + 'l.7 -2.600', c[i % 4], 0.45) : '') + D.path('M' + (x - 3) + ' 126q0 -5 3 -5t3 5z', '#1b0f12', 'stroke="' + c[(i + 1) % 4] + '" stroke-width=".25" stroke-opacity=".7"') + D.circ(x, y - 1.6, 1.75, '#1b0f12', 'stroke="' + c[(i + 1) % 4] + '" stroke-width=".25" stroke-opacity=".7"') + (i % 4 === 1 ? D.path('M' + (x - 1.9) + ' ' + (y - 1.8) + 'q1.900 -4.600 3.800 0z', c[i % 4], 'opacity=".8"') : i % 4 === 3 ? D.circ(x, y - 3.7, 0.8, '#1b0f12') : '') + '</g>'; } return o; };

  // ------------------------------------------------------------ job 1 and 2: the rack
  var RACK = { x: 6, w: 88 };
  var rack = function (X, V) {
    var r = X.r, d = X.d, st = X.stage, cut = r.job === 'split', h = cut ? 36.4 : 31, y0 = 36.6, live = function () { return X.started() && !X.won(); }, dealt = false, unit = RACK.w / r.max, blade = 0;
    var shown = function () { return cut || r.live === true || (r.live !== false && X.teach >= 1) || X.help || X.won() || dealt; }, mover = function (dv) { return function () { var v = d.n + dv; if (v < 0 || v > r.max) { sound('no'); return; } d.n = v; d.moved = true; dealt = false; sound(Math.abs(dv) > 1 ? 'pop' : 'tick'); }; };
    if (cut) {
      st.zone({ id: 'rack', x: 4, y: 33, w: 92, h: 45, look: 'ghost', accepts: 'cutter', showLabel: false, label: 'The bags', z: 4, onDrop: function (sp) { var k = sp.value; sp.home().moveTo(sp.homeX, sp.homeY, { jump: true }); if (!live()) return; X.wave += 1; X.say(X.askFor()); if (d.n * k > 60) { sound('no'); X.say('That is a lot of empty bags. Take one cut back.'); return; } d.path = d.path.concat([k]); d.n *= k; d.moved = true; blade = k; sound('chop'); fx.shake(st, 0.5); fx.flash(st, 'rgba(217,255,69,.35)'); fx.boom(st, 'spark', 50, 54, { n: 26, colors: [LIME, '#ffffff'] }); X.draw(); } });
      [2, 3, 5].forEach(function (k, i) { X.g(st.sprite({ id: 'cut' + k, html: '<svg viewBox="-8 -8 16 16" style="overflow:visible"><circle r="7.400" fill="#1a1012"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (a) { return '<path d="M-1.800 -6.200L1.800 -7.600 1.600 -5.600Z" fill="' + PINK + '" transform="rotate(' + a * 45 + ')"/>'; }).join('') + '<circle r="5.900" fill="#2a171b" stroke="' + PINK + '" stroke-width=".7"/><text y="2.400" font-size="7" font-weight="700" text-anchor="middle" fill="#ffffff" font-family="Lexend,sans-serif">' + k + '</text></svg>', w: 13.4, h: 13.4, x: 40 + i * 16.4, y: 105, z: 14, drag: true, kind: 'cutter', value: k, label: 'Cutter: split every bag into ' + k })); });
      X.key('undo', '↩', 90, 14, false, 'Tape the last cut back together', function () { if (!d.path.length) { sound('no'); return; } var k = d.path[d.path.length - 1]; d.path = d.path.slice(0, -1); d.n /= k; d.moved = d.path.length > 0; sound('tick'); }, 5.4, 105.4, 11);
    } else {
      X.key('less5', '− 5', 14, 21, false, 'five bags less', mover(-5), 4.4, 105.4, 11); X.key('less', '− 1', 38, 21, false, 'one bag less', mover(-1), 4.4, 105.4, 11); X.key('more', '+ 1', 62, 21, false, 'one bag more', mover(1), 4.4, 105.4, 11); X.key('more5', '+ 5', 86, 21, false, 'five bags more', mover(5), 4.4, 105.4, 11);
      K.touch(st, { x: 3, y: 34, w: 94, h: 65, z: 8, dir: 'h', on: live, at: function () { return [RACK.x + d.n * unit, 93.6]; }, value: function () { return d.n; }, want: function (px) { return Math.max(0, Math.min(r.max, Math.round((px - RACK.x) / unit))); }, set: function (v) { d.n = v; d.moved = true; dealt = false; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
    }
    return {
      deal: function () { dealt = true; }, undeal: function () { dealt = false; },
      draw: function () {
        var n = d.n, on = shown() && n > 0, p = on ? Math.floor(r.a / n) : 0, q = on ? Math.floor(r.b / n) : 0, la = r.a - p * n, lb = r.b - q * n, done = X.won(), s = '', i, bw = Math.min(cut ? 60 : 30, n ? RACK.w / n : 88), x0 = 50 - bw * n / 2, y1 = y0 + h, none = !la && !lb, inner = h - 5, f = fit(p, q, bw - Math.min(1.6, bw * 0.16), inner);
        s += neon(50, 32.2, n ? plural(n, 'pack') : 'no packs yet', 6, done ? LIME : n ? LIME : '#8a7f80');
        // the rail the bags hang on
        s += D.rect(3, y0 - 1, 94, 1, '#6d5156', 0.5) + D.circ(3.4, y0 - 0.5, 1, '#8a6a70') + D.circ(96.6, y0 - 0.5, 1, '#8a6a70');
        for (i = 0; i < n; i++) { var g = Math.min(0.8, bw * 0.08), bx = x0 + i * bw + g, w = bw - g * 2; s += '<g' + (done ? ' class="k-pop" style="animation-delay:' + (i * 0.03).toFixed(2) + 's"' : blade && !fx.calm ? ' class="k-pop"' : '') + '>' + bag(bx, y0, w, h, X.pick(), done || (on && none)) + (on ? loot(p, q, bx, y0 + 3.6, w, inner, f) : '') + '</g>'; } blade = 0;
        // the table: whatever could not be shared out stays here
        var ty = 87.4, z = cut ? 3.2 : n ? 3.7 : 4.3, heap = function (kind, c, side) { var o = '', k, warn = on && !done; for (k = 0; k < c; k++) { var col = k % 10, row = Math.floor(k / 10); o += thing(kind, side ? 95 - z / 2 - col * z : 5 + z / 2 + col * z, ty - z / 2 - row * z, z * 0.96, warn ? 'class="k-bob" style="animation-delay:-' + (k * 0.23).toFixed(2) + 's"' : ''); } return o; };
                if (on && (la || lb) && !done) s += P.glow(la && lb ? 50 : la ? 20 : 80, ty - 4, la && lb ? 50 : 26, HOT, 0.36);
        s += heap(0, la, 0) + heap(1, lb, 1);
        var top = function (c) { return ty - Math.ceil(c / 10) * z - 1.6; };
        if (la) s += D.text(5, top(la), on ? la + ' left over' : plural(la, 'sticker'), 3.7, on ? HOT : AMBER, 'start'); if (lb) s += D.text(95, top(lb), on ? lb + ' left over' : plural(lb, 'pin'), 3.7, on ? HOT : '#ff9cc6', 'end');
        if (on && none) s += neon(50, 84, 'nothing left over', 5, LIME); else if (on && (!p || !q)) s += D.pic('🦇', 50, 54, 11, 'class="k-bob"');
        if (!n) { for (i = 0; i < 3; i++) s += D.rect(8 + i * 10, y0 + 0.4, 8.4, 20, 'none', 0.9, 'stroke="#ffffff" stroke-width=".3" stroke-dasharray="1.2 1" opacity="' + (0.5 - i * 0.14) + '"'); s += K.txt(42, y0 + 9.6, 'slide right to', 4, T.soft, 'start') + K.txt(42, y0 + 14.6, 'hang up bags', 4, T.soft, 'start') + D.arrow(72, y0 + 10.4, 90, y0 + 10.4, LIME, 0.9, 'class="k-glow"'); }
        if (on) s += K.txt(50, y1 + 4.6, 'each pack: ' + plural(p, 'sticker') + ', ' + plural(q, 'pin'), 3.9, p && q ? T.ink : HOT);
        if (cut) s += K.txt(50, 95.4, d.path.length ? '1' + d.path.map(function (k) { return ' × ' + k; }).join('') + ' = ' + n : 'drag a cutter onto the bags', 3.8, d.path.length ? P.light(LIME, 0.4) : T.soft) + K.txt(17, 104.6, 'split every', 3.4, T.soft) + K.txt(17, 108.6, 'bag into', 3.4, T.soft);
        else { s += D.rect(RACK.x, 93, RACK.w, 1.2, 'rgba(255,255,255,.16)', 0.6) + D.rect(RACK.x, 93, n * unit, 1.2, LIME, 0.6); for (i = 0; i <= r.max; i++) s += D.line(RACK.x + i * unit, i % 5 ? 95 : 94.6, RACK.x + i * unit, i % 5 ? 96 : 96.6, T.soft, 0.25); }
        V.set(s);
      },
      point: function () { if (d.n === r.g) return null; if (cut) { if (r.g % d.n) return [92, 112]; var k = prime(r.g / d.n); return [42 + [2, 3, 5].indexOf(k) * 16.4, 112]; } var df = r.g - d.n; return [df >= 5 ? 88 : df > 0 ? 64 : df <= -5 ? 16 : 40, 112]; },
      miss: function () { var n = d.n, la = r.a % n, lb = r.b % n; return !n ? 'No packs, no sales. Slide the rack.' : n > Math.min(r.a, r.b) ? n + ' packs? There are only ' + (r.a < r.b ? plural(r.a, 'sticker') : plural(r.b, 'pin')) + ' to share.' : la || lb ? (la ? plural(la, 'sticker') : '') + (la && lb ? ' and ' : '') + (lb ? plural(lb, 'pin') : '') + ' left over. Fans noticed.' : 'Nothing left over, but every pack can still split into ' + prime(r.g / n) + '.'; }
    };
  };

  // ------------------------------------------------------------ job 3: one bag, its copies, and the label
  var label = function (X, V) {
    var r = X.r, d = X.d, st = X.stage, live = function () { return X.started() && !X.won(); }, cap = 20, u = 3.72, x0 = 19, rows = { p: 41.2, q: 50.2 }, Y0 = 58.8, YH = 29, put = function (k, v) { d[k] = v; d.moved = true; sound('tick'); }, step = function (k, dv, lo, hi) { return function () { var v = d[k] + dv; if (v < lo || v > hi) { sound('no'); return; } put(k, v); }; };
    [['p', 'sticker', 17.4], ['q', 'pin', 50], ['n', 'pack', 82.6]].forEach(function (a) { var lo = a[0] === 'n' ? 1 : 0; X.key('less_' + a[0], '−', a[2] - 7.6, 14.2, false, 'one ' + a[1] + ' less', step(a[0], -1, lo, cap), 6, 106.6, 10.6); X.key('more_' + a[0], '+', a[2] + 7.6, 14.2, a[0] === 'n', 'one ' + a[1] + ' more', step(a[0], 1, lo, cap), 6, 106.6, 10.6); });
    ['p', 'q'].forEach(function (k) { K.touch(st, { x: 10, y: rows[k] - 4.4, w: 88, h: 8.8, z: 8, dir: 'h', on: live, at: function () { return [Math.min(96, x0 + d[k] * u + 1.6), rows[k]]; }, value: function () { return d[k]; }, want: function (px) { return Math.max(0, Math.min(cap, Math.round((px - x0) / u))); }, set: function (v) { put(k, v); X.say(X.askFor()); X.draw(); st.changed(); } }); });
    K.touch(st, { x: 2, y: 57, w: 96, h: 40, z: 8, dir: 'v', on: live, at: function () { return [6, 61.6 + (d.n - 1) * 1.7]; }, value: function () { return d.n; }, want: function (px, py) { return Math.max(1, Math.min(cap, Math.round((py - 61.6) / 1.7) + 1)); }, set: function (v) { put('n', v); X.say(X.askFor()); X.draw(); st.changed(); } });
    return {
      deal: function () {}, undeal: function () {},
      draw: function () {
        var done = X.won(), n = d.n, p = d.p, q = d.q, ua = n * p, ub = n * q, s = '', i, j, show = X.teach >= 1 || X.help || done, wide = function (t) { return String(t).length * 3.9; };
        // the neon label: it is the bag and the copies, written down
        var bits = [[r.a + ' + ' + r.b, T.ink], [' = ', T.soft], [String(n), LIME], ['(', T.ink], [String(p), AMBER], [' + ', T.soft], [String(q), PINK], [')', T.ink]], w = bits.map(function (b) { var t = b[0]; return t === ' = ' ? 7.4 : t === ' + ' ? 6.8 : t === '(' || t === ')' ? 2.7 : b === bits[0] ? wide(r.a) + wide(r.b) + 6 : wide(t); }), x = 50 - w.reduce(function (a, b) { return a + b; }, 0) / 2;
        s += D.rect(x - 3.4, 25.6, 100 - 2 * x + 6.8, 9.2, 'rgba(0,0,0,.45)', 2, 'stroke="' + (done ? LIME : 'rgba(255,255,255,.22)') + '" stroke-width=".4"');
        bits.forEach(function (b, k) { if (k === 1 && !done) s += K.txt(x + w[k] / 2, 28.8, '?', 3, LIME); s += b[1] === T.ink || b[1] === T.soft ? K.txt(x + w[k] / 2, 32.5, b[0].trim(), 6.4, b[1]) : neon(x + w[k] / 2, 32.5, b[0], 6.4, b[1]); x += w[k]; });
        // one bag, laid open
        s += D.rect(2.4, 36.4, 95.2, 18.6, 'rgba(255,255,255,.07)', 1.8, 'stroke="#ffffff" stroke-width=".28" stroke-opacity=".5"') + D.rect(2.4, 36.4, 11, 18.6, '#b9d63e', 1.8) + D.pic(X.pick(), 7.9, 41.4, 6) + K.txt(7.9, 48.6, 'one', 3.4, '#14100c') + K.txt(7.9, 52.2, 'pack', 3.4, '#14100c');
        [['p', 0, 'pull the stickers in →'], ['q', 1, 'pull the pins in →']].forEach(function (a) { var c = d[a[0]], y = rows[a[0]]; for (i = 0; i < cap; i++) s += i < c ? thing(a[1], x0 + (i + 0.5) * u, y, u * 0.98) : D.circ(x0 + (i + 0.5) * u, y, 0.3, 'rgba(255,255,255,.3)'); if (!c) s += K.txt(x0 + 8, y + 1.3, a[2], 3.7, a[1] ? '#ff9cc6' : AMBER, 'start'); });
        // every copy of the bag, filled from the real loot. What the table does not have is only a dashed line
        var k = p + q, best = null; [1, 2, 3, 4].forEach(function (cols) { var per = Math.ceil(n / cols), cw = 86 / cols, rh = Math.min(8, YH / per), c = Math.min(rh * 0.84, (cw - 3.4) / Math.max(4, k), 6.4); if (!best || c > best.c + 0.05) best = { per: per, cw: cw, rh: rh, c: c }; }); var per = best.per, cw = best.cw, rh = best.rh, c = best.c;
        for (i = 0; i < n; i++) { var cx = 12 + Math.floor(i / per) * cw, cy = Y0 + (i % per) * rh, x1 = cx + 1.4; s += D.rect(cx, cy, cw - 1, rh - 0.7, done ? 'rgba(217,255,69,.14)' : 'rgba(255,255,255,.06)', 0.7, 'stroke="' + (done ? LIME : '#ffffff') + '" stroke-width=".22" stroke-opacity="' + (done ? 1 : 0.4) + '"'); for (j = 0; j < k; j++) { var pin = j >= p, id = pin ? i * q + j - p : i * p + j, have = id < (pin ? r.b : r.a), px = x1 + (j + 0.5) * c + (pin && p ? 0.7 : 0), py = cy + (rh - 0.7) / 2; s += have ? thing(pin ? 1 : 0, px, py, c * 0.95) : ghost(pin ? 1 : 0, px, py, c); } }
        [[17.4, ua, r.a, 'sticker', AMBER], [50, ub, r.b, 'pin', '#ff9cc6']].forEach(function (a) { var ok = a[1] === a[2]; s += K.txt(a[0], 99.4, !show ? a[3] + 's' : ok ? 'all ' + a[2] + ' used' : a[1] + ' of ' + plural(a[2], a[3]), 3.7, show && ok ? T.good : show && a[1] > a[2] ? HOT : a[4]); }); s += K.txt(82.6, 99.4, plural(n, 'pack'), 3.7, P.light(LIME, 0.3));
        V.set(s);
      },
      point: function () { var go = function (k, want, x) { return d[k] === want ? null : [x + (d[k] < want ? 9 : -6), 112]; }; return go('n', r.g, 82.6) || go('p', r.a / r.g, 17.4) || go('q', r.b / r.g, 50); },
      miss: function () { var ua = d.n * d.p, ub = d.n * d.q; return ub > r.b ? plural(d.n, 'pack') + ' of ' + plural(d.q, 'pin') + ' is ' + ub + ' pins. You have ' + r.b + '.' : ua > r.a ? plural(d.n, 'pack') + ' of ' + plural(d.p, 'sticker') + ' is ' + ua + ' stickers. You have ' + r.a + '.' : ua < r.a || ub < r.b ? (ua < r.a ? plural(r.a - ua, 'sticker') : plural(r.b - ub, 'pin')) + ' never made it into a pack.' : 'That label is true! But ' + prime(r.g / d.n) + ' still goes into ' + d.p + ' and ' + d.q + '.'; }
    };
  };

  S.shell.add('merchtable', function (spec) {
    return K.build('merchtable', spec, {
      picks: ['⚡', '🔥', '👻', '🌙', '🎸', '👑'], pickKey: 'stamps', pickLabel: 'Stamp the packs with this', lines: ['Pick a stamp for the packs.', 'Make the first sticker. Tap 3 times.'], intro: 'Pick a stamp. Then warm up the toaster.', host: '🎸', hostLabel: 'Bex, who runs the merch table', emoji: '🎸', done: 'Sold out.', last: 'Last table. No help this time.', askSize: 4, cheerAt: [50, 58],
      read: function (o, name) {
        var job = o.pack ? 'pack' : o.split ? 'split' : o.label ? 'label' : '', two = o[job], no = function (m) { fail('merchtable', name + ' ' + m); }, int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; };
        if (!job || !Array.isArray(two) || !int(two[0], 2, 60) || !int(two[1], 2, 60)) no('needs one of `pack`, `split`, `label`: two whole numbers from 2 to 60');
        var a = two[0], b = two[1], g = gcd(a, b), r = { job: job, kind: job, a: a, b: b, g: g, trap: o.trap, max: o.max || 24, live: o.live };
        if (job === 'label') { var st = r.start = o.start || [1, 0, 0]; [st, o.trap].forEach(function (t) { if (!Array.isArray(t) || !int(t[0], 1, 20) || !int(t[1], 0, 20) || !int(t[2], 0, 20)) no('needs `trap` (and `start`) as [bags, stickers, pins], up to 20 each'); }); if (g > 20 || a / g > 20 || b / g > 20) no('goes over 20 bags or 20 in one bag'); if (o.trap[0] === g && o.trap[1] === a / g && o.trap[2] === b / g) no('has a `trap` that is right'); return r; }
        if (!int(r.max, 6, 40) || g > r.max || !int(o.trap, 1, job === 'pack' ? r.max : 60) || o.trap === g) no('needs a `trap` that is a whole number of bags on the rack, and not the answer ' + g);
        if (job === 'split') [g, o.trap].forEach(function (v) { [2, 3, 5].forEach(function (k) { while (v % k === 0) v /= k; }); if (v !== 1) no('can only be cut with 2, 3 and 5'); }); return r;
      },
      data: function (G) { var r = G.r; return r.job === 'label' ? { n: r.start[0], p: r.start[1], q: r.start[2] } : r.job === 'split' ? { n: 1, path: [] } : { n: 0 }; },
      say: function (G) { return { pack: 'Slide the rack. Every pack must match.', split: 'Drag a cutter onto the bags. It splits every bag.', label: 'Fill one pack, then stretch the stack of copies.' }[G.r.job]; },
      ask: function (G) { var r = G.r; return r.job === 'label' ? 'Pack ' + r.a + ' stickers and ' + r.b + ' pins. Make the most packs you can.' : r.a + ' stickers, ' + r.b + ' pins. Make the most matching packs, nothing left over.'; },
      action: function (G) { return G.r.job === 'label' ? 'Light the label' : 'Sell the packs'; },
      win: function (G) { var r = G.r, g = r.g; return r.job === 'label' ? r.a + ' + ' + r.b + ' = ' + g + '(' + r.a / g + ' + ' + r.b / g + '). The ' + g + ' goes into both.' : 'The greatest common factor of ' + r.a + ' and ' + r.b + ' is ' + g + '.'; },
      why: function (G) { var r = G.r, t = r.trap; return r.job === 'label' ? (t[0] * t[1] === r.a && t[0] * t[2] === r.b ? 'Find the biggest number that goes into both ' + r.a + ' and ' + r.b + '.' : 'Every pack is a copy. Divide BOTH numbers by the number of packs.') : t % r.a === 0 && t % r.b === 0 ? r.a + ' and ' + r.b + ' go into ' + t + '. You need a number that goes into them.' : r.a % t || r.b % t ? 'It has to go into both numbers with nothing left.' : t + ' goes into both numbers. A bigger number does too.'; },
      // "Watch one first": what to do, and what the parts are
      how: function (G) { var r = G.r, g = r.g, n = Math.abs(g - (r.start || [0])[0]); return r.job === 'label' ? ['Stretch the stack. Every row is one more pack.', { at: n, say: 'Pull stickers into one pack. Every copy gets the same.' }, { at: n + r.a / g, say: 'Now the pins. The label on top writes itself.' }] : r.job === 'split' ? ['Drag a cutter onto the bags. Every bag splits.', { at: 1, say: 'Go on until nothing goes into both numbers.' }] : ['Slide right to hang up bags. The loot shares itself out.', { at: Math.floor(g / 5) + g % 5, say: 'Nothing is left over, and ' + g + (g === 1 ? ' pack' : ' packs') + ' is the most that works.' }]; },
      // "Let's do one together": the idea from zero, with the numbers on the table
      lesson: function (G) {
        var r = G.r, a = r.a, b = r.b, g = r.g, k, out, x = a, y = b, m = g, cuts = [];
        if (r.job === 'label') return [g + ' is the biggest number that goes into ' + a + ' and ' + b + '.', { at: Math.abs(g - r.start[0]), say: a + ' ÷ ' + g + ' = ' + a / g + '. So ' + plural(a / g, 'sticker') + ' in one pack.' }, { at: Math.abs(g - r.start[0]) + Math.abs(a / g - r.start[1]), say: b + ' ÷ ' + g + ' = ' + b / g + ' pins. The label is ' + g + '(' + a / g + ' + ' + b / g + ').' }];
        if (r.job === 'split') { while (m > 1) { k = prime(m); m /= k; x /= k; y /= k; cuts.push('Split by ' + k + ': ' + x + ' and ' + y + ' in each bag.'); } out = ['Find a number that goes into both ' + a + ' and ' + b + '.']; cuts.forEach(function (t, i) { out.push({ at: i + 1, say: t + (i === cuts.length - 1 ? ' Nothing goes into both now.' : '') }); }); return out; }
        if (g === 1) return ['The packs must match, so the number goes into both piles.', prime(a) + ' goes into ' + a + ', but not into ' + b + '.', 'Only 1 goes into both. So it is one mega pack.'];
        // how to find it: try what goes into the smaller number, biggest first, until one also goes into the other
        var lo = Math.min(a, b), hi = Math.max(a, b), tests = []; for (k = lo; k >= g; k--) if (lo % k === 0) tests.push(k + (k === g ? ' yes' : ' no'));
        return ['The packs must match, so the number goes into both piles.', { at: 1, say: 'What goes into ' + lo + '? Test the big ones on ' + hi + ': ' + tests.join(', ') + '!' }, { at: Math.floor(g / 5) + g % 5, say: a + ' ÷ ' + g + ' = ' + a / g + ', and ' + b + ' ÷ ' + g + ' = ' + b / g + '. Nothing left over.' }];
      },
      steps: function (G, slip) {
        var r = G.r, out = [], tap = function (id, k) { while (k > 0) { out.push({ tap: id, times: Math.min(20, k) }); k -= 20; } }, v = slip ? r.trap : r.g;
        if (r.job === 'pack') { tap('more5', Math.floor(v / 5)); tap('more', v % 5); }
        else if (r.job === 'split') [2, 3, 5].forEach(function (k) { while (v % k === 0) { out.push({ drag: 'cut' + k, to: 'rack' }); v /= k; } });
        else { var to = slip ? r.trap : [r.g, r.a / r.g, r.b / r.g]; ['n', 'p', 'q'].forEach(function (k, i) { var dv = to[i] - r.start[i]; tap((dv > 0 ? 'more_' : 'less_') + k, Math.abs(dv)); }); if (!out.length) { tap('more_n', 1); tap('less_n', 1); } }
        return out;
      },
      check: function (r, d) { return d.n === r.g && (r.job !== 'label' || (d.p === r.a / r.g && d.q === r.b / r.g)); }, trap: function (r, d) { return r.job === 'label' ? d.n === r.trap[0] && d.p === r.trap[1] && d.q === r.trap[2] : d.n === r.trap; }, ready: function (r, d) { return r.job === 'label' ? d.moved && d.p + d.q > 0 : d.moved && d.n > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, V = K.view(X, 0, 24, 100, 86, 3, true), V2 = K.view(X, 0, 112, 100, 12, 3, true), pops = 0, J = (r.job === 'label' ? label : rack)(X, V);
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 46, x: 50, y: 66, label: 'The sticker toaster', hand: [60, 84], onTap: function (n) { pops = n; sound('ding'); fx.fly(st, '', [38 + n * 6, 52], [22 + n * 14, 38], { html: '<svg viewBox="-6 -6 12 12" style="width:100%">' + TOAST + '</svg>', size: 13, ms: 620, high: 16, spin: 360 }); fx.boom(st, 'spark', 38 + n * 6, 50, { colors: [AMBER, '#ffffff', PINK], n: 18 }); fx.boom(st, 'ember', 50, 50, { n: 14, colors: [AMBER, HOT] }); } });
        K.hot(X, 'van', 15, 118.4, 25, 9.8, 'The van', function () { var k = X.index; sound(k < 3 ? 'no' : 'toot'); fx.boom(st, k < 3 ? 'smoke' : 'ring', k < 3 ? 6 : 14, 116, { n: 5, size: 0.7, colors: k < 3 ? ['#6d5a60', '#8a7a80'] : ['#7de3ff'] }); X.say(['Click. The van does nothing.', 'The van coughs. Then it naps.', 'The van rolls one foot. Progress.', 'The van honks at itself.', 'HONK. That is the new speaker.'][Math.min(4, k)]); });
        return {
          begin: function () { fx.boom(st, 'confetti', 50, 60, { n: 26, colors: [AMBER, PINK, LIME] }); },
          draw: function () {
            var sold = X.index + (X.won() ? 1 : 0); V2.set('<g transform="translate(3 113.1)">' + van(sold) + '</g>' + K.txt(sold > 1 ? 36.6 : 28, 120.4, 'VAN FUND ' + sold + ' of ' + X.total, 2.9, T.soft, 'start') + fans(Math.min(7, 3 + X.index), X.won()));
            if (X.started()) { J.draw(); return; }
            // the warm-up: a chrome toaster that prints stickers
            var m = P.grad(['#ffffff', '#b9a7ab', '#6d5a60']), hot = X.step() === 1, s = m.def + P.glow(50, 62, 42, hot ? AMBER : PINK, 0.4), i;
            for (i = 0; i < 2; i++) s += thing(0, 42 + i * 16, 52 - (hot ? pops * 1.6 : 0), 15); s += D.oval(50, 85, 28, 2.4, 'rgba(0,0,0,.5)') + D.path('M24 84V62Q24 53 34 53H66Q76 53 76 62V84Z', m.url) + D.rect(30, 53, 40, 2.6, '#2a171b', 1.3) + (hot ? D.rect(31, 53.6, 38, 1.4, HOT, 0.7, 'class="k-glow"') : '') + D.rect(77, 62 + pops * 3, 5, 3.6, PINK, 1.6) + D.rect(22, 84, 56, 3, '#3b262b', 1.5) + '<g transform="translate(50 70) scale(1.300)">' + tube(BOLT, PINK, 0.7) + '</g>';
            for (i = 0; i < pops; i++) s += thing(0, 22 + (i + 1) * 14, 38, 11); V.set(s);
          },
          point: function () { return X.teach >= 2 || X.help || (X.teach >= 1 && !X.d.moved) ? J.point() : null; },
          miss: function () { J.deal(); fx.shake(st, 1); fx.boom(st, 'ember', 50, 74, { n: 22, colors: [HOT, AMBER] }); X.say(J.miss()); X.later(5600, function () { X.say(X.askFor()); }); },
          win: function () { var end = X.index === X.total - 1; fx.flash(st, 'rgba(217,255,69,.45)'); fx.punch(st, 50, 56, 1.08); fx.boom(st, 'coin', 16, 116, { n: 18 }); fx.boom(st, 'confetti', 50, 74, { n: 46, colors: [LIME, PINK, AMBER, '#ffffff'] }); fx.boom(st, 'ring', 14, 118, { colors: [LIME] }); X.say(end ? BUYS[4] : BUYS[X.index % 4]); if (end) { fx.finale(X, [LIME, PINK, '#7de3ff']); X.sk.after(700, function () { fx.fly(st, '', [16, 112], [132, 112], { html: '<svg viewBox="-1 -3 34 15" style="width:100%;overflow:visible">' + van(5) + '</svg>', size: 34, high: 2, ms: 2600 }); }); } }
        };
      }
    });
  });
})();
