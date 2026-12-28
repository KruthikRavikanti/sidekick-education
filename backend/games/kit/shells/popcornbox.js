/* Sidekick game shell: popcornbox. Popcorn Boxes. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A snowy night fair with one warm popcorn cart. Ten pieces fill a striped box, ten boxes fill a crate, and nothing is ever loose in a round number.
     kind: 'count', to: 50, start: 0, trap: [2, 1]          pop whole boxes and count by tens. trap: 2 boxes and 1 loose piece (10, 20, 21)
     kind: 'tags', line: [10, 20, 0, 40, 0], tags: [30, 50, 21, 41], trap: [21, 41]      hang the lost number tags. 0 is a lost one
     kind: 'pour', n: 50, trap: [0, 5]                      set out boxes (10) and cups (1), then pour n pieces. 5 cups for 50 is a flood
     kind: 'load', n: 300, trap: [0, 3, 0]                  load a sled with crates (100), boxes (10) and pieces (1)
     kind: 'reel', n: 600, trap: 60                         the sled is loaded with crates: turn three number wheels to say how many
     kind: 'take', a: 70, b: 30, trap: [0, 3], mouse: true  give b away in boxes or in pieces. mouse: the small fact (7 - 3) is acted out above
     kind: 'left', a: 70, b: 30, trap: [0, 4], mouse: true  the tent is shut: build what is left with boxes and pieces
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, sky ('night' | 'plum' | 'aurora' | 'dawn' | 'blue'), guests (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, SKY = 'night';
  var fail = function (t) { K.fail('popcornbox', t); };
  var SKIES = { night: ['#16274f', '#31477e', '#8a6f9e', '#f0b28c'], plum: ['#2f1e4d', '#643c78', '#c06f86', '#ffc48f'], aurora: ['#0d2a48', '#17506a', '#3f8f86', '#d7e6b4'], dawn: ['#6d7fc0', '#c79ac2', '#ffc3a0', '#ffe9c4'], blue: ['#1c3f73', '#4378ab', '#94bcd3', '#ffe2b8'] };

  K.look('popcornbox', { world: 'night|none|0||bell|0', host: '🐻', fx: 'chomp', art: function (p) {
    var c = SKIES[SKY] || SKIES.night, g = P.grad(c), sn = P.grad(['#ffffff', '#dfe9f7', '#b9cbe6']), far = P.grad(['#c8d5ee', '#9fb4d8']), T = p.T, y = p.top + 60, s = g.def + sn.def + far.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>'; for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * (y - 30), 0.14 + p.rnd() * 0.38, '#fff', 'opacity="' + (0.35 + p.rnd() * 0.6) + '"');
    if (SKY === 'aurora') s += D.path('M-4 40Q20 14 44 30T104 18L104 36Q74 34 46 48T-4 60Z', '#7dffc8', 'opacity=".22"') + D.path('M-4 30Q26 8 52 22T104 8L104 20Q76 22 52 36T-4 44Z', '#b9ffdf', 'opacity=".18"');
    s += P.moon(80, 15, 5) + D.path('M0 ' + (y - 6) + 'Q16 ' + (y - 24) + ' 34 ' + (y - 12) + 'T70 ' + (y - 16) + 'T100 ' + (y - 9) + 'V' + (y + 12) + 'H0Z', far.url, 'opacity=".9"');
    [[7, 1.1], [16, 0.8], [93, 1.15], [84, 0.8]].forEach(function (q, k) { s += P.pine(q[0], y - 2 + k % 2 * 2, q[1], '#2c5a63') + D.path('M' + (q[0] - 2.4 * q[1]) + ' ' + (y - 11 * q[1]) + 'q' + 2.4 * q[1] + ' -' + 7 * q[1] + ' ' + 4.8 * q[1] + ' 0q-' + 2.4 * q[1] + ' 1.6 -' + 4.8 * q[1] + ' 0z', '#ffffff', 'opacity=".92"'); });
    [[27, 0.62, '#ffd9a0', '#a8483c'], [38, 0.52, '#ffe3b8', '#3f6f8f'], [64, 0.56, '#ffd9a0', '#5b7a4c'], [74, 0.66, '#ffe3b8', '#a8483c']].forEach(function (h) { s += P.glow(h[0], y - 6, 9, '#ffcf80', 0.6) + P.house(h[0], y - 2, h[1], h[2], h[3], true) + D.path('M' + (h[0] - 8 * h[1]) + ' ' + (y - 2 - 8.8 * h[1]) + 'l' + 8 * h[1] + ' -' + 7.4 * h[1] + 'l' + 8 * h[1] + ' ' + 7.4 * h[1] + 'q-' + 2 * h[1] + ' .6 -' + 3.6 * h[1] + ' -.8t-' + 4.4 * h[1] + ' -1.4 -' + 4.4 * h[1] + ' 1.4 -' + 3.6 * h[1] + ' .8z', '#ffffff'); });
    s += D.path('M0 ' + y + 'Q24 ' + (y - 7) + ' 52 ' + y + 'T100 ' + (y - 3) + 'V' + T + 'H0Z', sn.url) + D.path('M0 ' + (y + 22) + 'Q30 ' + (y + 15) + ' 60 ' + (y + 22) + 'T100 ' + (y + 18) + 'V' + T + 'H0Z', '#ffffff', 'opacity=".45"');
    s += P.glow(50, y + 6, 44, '#ffd08a', 0.5); for (i = 0; i < 26; i++) s += D.circ(p.rnd() * 100, y + 6 + p.rnd() * (T - y - 8), 0.2 + p.rnd() * 0.35, '#ffffff', 'opacity=".9"');
    return s;
  } });

  // ------------------------------------------------------------------ popcorn, boxes, crates
  var int = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, wrap = function (g, more) { return more ? '<g ' + more + '>' + g + '</g>' : g; };
  var corn = function (x, y, r, more) { var q = r * 0.62; return wrap('<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')">' + '<path d="M0 ' + -r + 'a' + q + ' ' + q + ' 0 0 1 ' + r * 0.86 + ' ' + r * 0.62 + 'a' + q + ' ' + q + ' 0 0 1 -' + r * 0.3 + ' ' + r * 1.1 + 'a' + q + ' ' + q + ' 0 0 1 -' + r * 1.12 + ' 0a' + q + ' ' + q + ' 0 0 1 -' + r * 0.3 + ' -' + r * 1.1 + 'a' + q + ' ' + q + ' 0 0 1 ' + r * 0.86 + ' -' + r * 0.62 + 'z" fill="#fff6dc" stroke="#e2b765" stroke-width="' + (r * 0.16).toFixed(2) + '"/><circle cx="' + r * 0.08 + '" cy="' + r * 0.1 + '" r="' + r * 0.28 + '" fill="#f6c453"/></g>', more); };
  var PYR = [[-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0], [-1, 1], [0, 1], [1, 1], [-0.5, 2], [0.5, 2], [0, 3]];
  // a striped box standing on (x, y), w wide at the top, with n of its 10 pieces showing. It is 1.6 w tall when full
  var tub = function (x, y, w, n, o) {
    o = o || {}; var h = w * 0.82, b = w * 0.37, t = w * 0.5, i, s = '', c = o.color || '#e0473c', r = w * 0.135;
    s += D.oval(x, y + 0.2, b * 1.15, w * 0.07, 'rgba(25,20,60,.25)');
    for (i = 0; i < Math.min(10, n); i++) s += corn(x + PYR[i][0] * w * 0.235, y - h - w * 0.05 - PYR[i][1] * w * 0.185, r, o.pop && !fx.calm ? 'class="k-pop" style="animation-delay:' + (0.25 + i * 0.03).toFixed(2) + 's"' : '');
    for (i = 0; i < 5; i++) s += D.poly([[x - t + i * w / 5, y - h], [x - t + (i + 1) * w / 5, y - h], [x - b + (i + 1) * b * 0.4, y], [x - b + i * b * 0.4, y]], i % 2 ? '#fffaf0' : c);
    s += D.path('M' + (x - t) + ' ' + (y - h) + 'L' + (x - b) + ' ' + y + 'H' + (x + b) + 'L' + (x + t) + ' ' + (y - h) + 'Z', 'none', 'stroke="' + P.dark(c, 0.35) + '" stroke-width="' + (w * 0.03).toFixed(2) + '"') + D.rect(x - t - w * 0.03, y - h - w * 0.05, w * 1.06, w * 0.12, '#ffe3a3', w * 0.05, 'stroke="#c98a35" stroke-width="' + (w * 0.025).toFixed(2) + '"');
    if (o.t != null) s += D.rect(x - w * 0.36, y - h * 0.68, w * 0.72, h * 0.5, '#fffdf2', w * 0.1, 'stroke="#c98a35" stroke-width="' + (w * 0.03).toFixed(2) + '"') + K.txt(x, y - h * 0.3, o.t, w * (String(o.t).length > 2 ? 0.29 : 0.36), '#8c2f23');
    return wrap(s, o.more);
  };
  var ghost = function (x, y, w) { var h = w * 0.82; return D.path('M' + (x - w / 2) + ' ' + (y - h) + 'L' + (x - w * 0.37) + ' ' + y + 'H' + (x + w * 0.37) + 'L' + (x + w / 2) + ' ' + (y - h) + 'Z', 'rgba(255,255,255,.22)', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="1.4 1.1"'); };
  // a crate of ten boxes: 13 wide, 11 tall
  var crate = function (x, y, k, o) { o = o || {}; var i, s = ''; for (i = 0; i < 5; i++) s += corn(-5 + i * 2.5, -9.4, 1.5); for (i = 0; i < 5; i++) s += D.rect(-6.2 + i * 2.5, -9, 2.3, 3, i % 2 ? '#fffaf0' : '#e0473c', 0.3); s += P.crate(0, 0, 13.4, 7.6, '#d79a55') + (o.t ? D.rect(-4, -5.6, 8, 3.9, '#fffdf2', 0.8) + K.txt(0, -2.5, '100', 3.3, '#8c2f23') : ''); return wrap(P.at(x, y, k, s), o.more); };
  // the cart: a glowing glass box of popcorn with a brass kettle, standing on (x, y), 40 wide and 32 tall at scale 1
  var cart = function (x, y, k, hot, lever) {
    var red = P.grad(['#f0624f', '#c93a2e', '#9c2a22']), br = P.grad(['#ffe9a8', '#d9a43a']), gl = P.grad(['#fff3c4', '#ffd27a']), i, s = red.def + br.def + gl.def + P.glow(0, -18, 30, '#ffd27a', 0.6);
    s += D.oval(0, 0.6, 20, 1.6, 'rgba(25,20,60,.3)') + D.rect(-17, -8, 34, 8, red.url, 1.4) + D.rect(-17, -8, 34, 1.4, br.url) + D.rect(-15, -27, 30, 19, gl.url, 1, 'stroke="#9c2a22" stroke-width="1"');
    for (i = 0; i < 26; i++) s += corn(-12.6 + (i % 9) * 3.15 + (Math.floor(i / 9) % 2) * 1.4, -10 - Math.floor(i / 9) * 2.3, 1.7); s += D.path('M-6 -23.6h12l-1.6 5.4h-8.8z', br.url, 'stroke="#9a6d1c" stroke-width=".4"') + D.rect(-0.5, -27, 1, 3.6, '#9a6d1c');
    if (hot) for (i = 0; i < 6; i++) s += corn(-7 + i * 2.8, -26 + (i % 3) * 1.6, 1.4, fx.calm ? '' : 'class="k-bob" style="animation-duration:.' + (5 + i % 3) + 's"');
    s += D.path('M-18 -27q18 -10 36 0z', red.url) + D.rect(-18.4, -28, 36.8, 2.2, br.url, 1); for (i = 0; i < 7; i++) s += D.circ(-15 + i * 5, -26.9, 0.7, '#fffbe6');
    s += K.txt(0, -2.6, 'POP', 4.6, '#ffe9a8');
    if (lever != null) s += D.rect(17, -17, 3, 3.4, '#9a6d1c', 0.6) + '<g transform="rotate(' + lever + ' 19.4 -15.4)">' + D.line(19.4, -15.4, 25.6, -23.4, '#d9a43a', 1.5) + D.circ(25.9, -23.8, 2.5, '#e0473c', 'stroke="#fff" stroke-width=".5"') + '</g>';
    return P.at(x, y, k, s);
  };
  var tag = function (x, y, t, w, size) { return D.rect(x - (w || 12) / 2, y - 3.1, w || 12, 6.2, '#fffdf2', 2.2, 'stroke="#c98a35" stroke-width=".6"') + K.txt(x, y + (size || 4.4) * 0.35, t, size || 4.4, '#8c2f23'); };
  var plank = function (x, y, w) { var a = P.grad(['#c98952', '#8e5a30']); return a.def + D.rect(x, y, w, 3, a.url, 1) + D.path('M' + x + ' ' + (y + 0.4) + 'q' + w * 0.12 + ' -1.6 ' + w * 0.25 + ' -.4t' + w * 0.25 + ' 0 ' + w * 0.25 + ' -.2 ' + w * 0.25 + ' .5v.8h-' + w + 'z', '#ffffff'); };
  // the lights of the fair: one more bulb glows for every round that is done
  var lights = function (X) { var n = Math.max(X.memo.lit || 0, 0), s = D.path('M-2 25.4Q25 33 50 27.6T102 25.4', 'none', 'stroke="#3b2a4d" stroke-width=".6"'), cs = ['#ffd45c', '#ff8a6b', '#8fe3c0', '#9ecbff', '#ffb3d1'], i; for (i = 0; i < 5; i++) { var x = 10 + i * 20, y = [28.6, 29.9, 28.3, 27.2, 26.6][i], on = i < n; s += (on ? P.glow(x, y + 2.6, 8, cs[i], 0.9) : '') + D.rect(x - 0.8, y - 0.6, 1.6, 1.6, '#3b2a4d', 0.4) + D.oval(x, y + 3, 1.9, 2.5, on ? cs[i] : 'rgba(255,255,255,.28)', 'stroke="' + (on ? '#fff' : 'rgba(255,255,255,.55)') + '" stroke-width=".4"'); } return s; };
  // ------------------------------------------------------------------ the adding keys that most rounds share. list: [[id, face, size, field, label]]
  var FACE = { box: function () { return '<svg viewBox="-8 -16 16 17" style="width:12cqw;height:12.6cqw;overflow:visible">' + tub(0, 0, 10, 10) + '</svg>'; }, cup: function () { return '<svg viewBox="-6 -10 12 11" style="width:9cqw;height:9cqw;overflow:visible">' + cup(0, 0, 1) + '</svg>'; }, bit: function () { return '<svg viewBox="-4 -4 8 8" style="width:8cqw;height:8cqw">' + corn(0, 0, 3) + '</svg>'; }, crate: function () { return '<svg viewBox="-8 -12 16 13" style="width:15cqw;height:12cqw;overflow:visible">' + crate(0, 0, 1) + '</svg>'; }, ebox: function () { return '<svg viewBox="-8 -10 16 11" style="width:13cqw;height:9.6cqw;overflow:visible">' + tub(0, 0, 11, 0) + '</svg>'; } };
  var cup = function (x, y, full) { return D.oval(x, y + 0.2, 2.2, 0.4, 'rgba(25,20,60,.25)') + (full ? corn(x, y - 5.2, 1.9) : '') + D.path('M' + (x - 2.4) + ' ' + (y - 5) + 'h4.8l-.8 5h-3.2z', '#7cc4d6', 'stroke="#3f7f95" stroke-width=".4"') + D.rect(x - 2.7, y - 5.4, 5.4, 1, '#d8f3fa', 0.4); };
  var keys = function (X, list, after) {
    var d = X.d, hist = [], n = list.length, w = n === 2 ? 34 : 24, x0 = n === 2 ? 23 : 16, gap = n === 2 ? 37 : 25.5;
    list.forEach(function (k, i) { X.key(k.id, '<span style="display:flex;align-items:center;gap:1cqw;justify-content:center">' + FACE[k.face]() + '<b>' + k.text + '</b></span>', x0 + i * gap, w, i === 0, k.label, function () { if (d[k.f] >= k.max) { sound('no'); X.say(k.full || 'No more room!'); return; } hist.push(k.f); d[k.f] += 1; d.moved = true; sound(i === 0 ? 'ding' : 'pop'); if (after) after(k.f, 1); }, 5, 106.5, 14); });
    X.key('undo', '↩', 90, 14, false, 'Take the last one back', function () { if (!hist.length) { sound('no'); return; } var f = hist.pop(); d[f] -= 1; d.moved = hist.length > 0; sound('tick'); if (after) after(f, -1); }, 6, 106.5, 14);
    return { at: function (i) { return [x0 + i * gap + 6, 113]; }, undo: [92, 113], hist: hist };
  };
  var guide = function (X, k, want) { if (!(X.teach >= 2 || (X.teach >= 1 && !X.d.moved))) return null; for (var i = 0; i < want.length; i++) { if (X.d[want[i][0]] > want[i][1]) return k.undo; if (X.d[want[i][0]] < want[i][1]) return k.at(i); } return null; };
  var back = function (X, ms, fn) { X.later(ms || 4400, function () { if (fn) fn(); X.say(X.askFor()); }); };
  var pair = function (o, nm) { if (!Array.isArray(o.trap) || !o.trap.every(function (v) { return int(v, 0, 10); })) fail(nm + ' needs a `trap` list of whole numbers'); return o.trap; };
  var taps = function (ids, v) { return ids.map(function (id, i) { return { tap: id, times: v[i] }; }).filter(function (s) { return s.times > 0; }); };

  // a touch area that is live the moment the warm-up ends (the shared timer would take up to 140 ms and could swallow a tap)
  var touch = function (X, o) { var el = K.touch(X.stage, o); if (el) (X.areas = X.areas || []).push(el); return el; }, wake = function (X) { return function () { (X.areas || []).forEach(function (el) { el.style.pointerEvents = 'auto'; }); }; };
  var MODES = {
    // ---------------------------------------------------------------- pop whole boxes, count by tens
    count: {
      how: function (G) { var r = G.r; return ['The orange key pops a whole box of ten.', { at: 1, say: 'Pop boxes until you reach ' + r.to + '.' }]; },
      lesson: function (G) { var r = G.r; var n = (r.to - r.start) / 10, l = [], v; for (v = r.start + 10; v <= r.to; v += 10) l.push(v); return [(r.start ? 'We have ' + r.start + ' already. ' : '') + 'One box is ten, so we count by tens.', { at: 1, say: 'Each new box is ten more: ' + l.slice(0, 4).join(', ') + (l.length > 4 ? '...' : '.') }, { at: n, say: 'Stop at ' + r.to + '. No loose pieces!' }]; },
      read: function (o, nm) { var s = o.start || 0, t = pair(o, nm); if (!int(o.to, 20, 100) || o.to % 10 || !int(s, 0, 90) || s % 10 || s >= o.to || t[0] * 10 < s) fail(nm + ' needs `to` (20 to 100 by tens), `start` less than it, and `trap` [boxes, pieces]'); return { to: o.to, start: s, trap: t }; },
      data: function (G) { return { t: G.r.start / 10, o: 0 }; },
      say: function () { return 'Pull the lever. Every pull fills one box of ten!'; },
      ask: function (G) { return G.r.start ? 'You have ' + G.r.start + '. Count by tens to ' + G.r.to + '!' : 'Count by tens to ' + G.r.to + '. Fill the boxes!'; },
      action: function () { return 'Serve it!'; },
      win: function (G) { var l = [], v; for (v = Math.max(10, G.r.to - 40); v <= G.r.to; v += 10) l.push(v); return 'Yum! ' + l.join(', ') + '.'; },
      why: function (G) { var r = G.r; return 'After ' + r.trap[0] * 10 + ' comes ' + (r.trap[0] * 10 + 10) + '. Every count is a whole box of ten.'; },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : [r.to / 10, 0]; return taps(['box', 'bit'], [v[0] - r.start / 10, v[1]]); },
      check: function (r, d) { return d.t * 10 === r.to && d.o === 0; }, trap: function (r, d) { return d.t === r.trap[0] && d.o === r.trap[1]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, fresh = -1, pull = false, at = function (i) { return [14 + (i % 5) * 18, i < 5 ? 73.4 : 96]; };
        var k = keys(X, [{ id: 'box', face: 'box', text: '10', f: 't', max: 10, label: 'Fill a box of ten' }, { id: 'bit', face: 'bit', text: '1', f: 'o', max: 9, label: 'Pop just one piece' }], function (f, dv) { fresh = f === 't' && dv > 0 ? d.t - 1 : -1; pull = !pull; if (dv > 0) { var a = at(Math.min(9, f === 't' ? d.t - 1 : d.t)); fx.boom(st, 'spark', 50, 44, { n: 8, colors: ['#fff6dc', '#ffd45c'] }); if (f === 't') { fx.boom(st, 'dust', a[0], a[1] - 10, { n: 8, colors: ['#fff6dc', '#ffe3a3'] }); if (X.teach >= 1 || X.help) fx.note(st, a[0], a[1] - 18, d.t * 10, '#ffe3a3'); } } });
        touch(X, { x: 26, y: 33, w: 52, h: 20, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { return x > 36 && x < 70 ? 'box' : null; }, down: 'box', up: 'undo', left: 'undo', right: 'box' });
        return {
          draw: function () { var s = cart(50, 53.4, 0.66, true, pull ? 60 : 0) + plank(3, 73.4, 94) + plank(3, 96, 94), i, show = X.teach >= 1 || X.help || X.won();
            for (i = 0; i < 10; i++) { var a = at(i); if (i < d.t) s += tub(a[0], a[1], 12.4, 10, { t: show || i < r.start / 10 ? (i + 1) * 10 : '', pop: i === fresh }); else if (i < r.to / 10 && X.teach >= 2) s += ghost(a[0], a[1], 12.4); }
            if (d.o) { var q = at(Math.min(9, d.t)); for (i = 0; i < d.o; i++) s += corn(q[0] - 4 + (i % 3) * 3.6, q[1] - 2 - Math.floor(i / 3) * 3.2, 1.8, i === d.o - 1 ? 'class="k-pop"' : ''); if (show) s += tag(q[0], q[1] - 13.4, d.t * 10 + d.o, 12); }
            return s; },
          point: function () { return guide(X, k, [['t', r.to / 10], ['o', 0]]); },
          miss: function () { var v = d.t * 10 + d.o; X.say(d.o ? 'Loose pieces roll away! Use whole boxes of ten.' : v < r.to ? 'Yum, but that is only ' + v + '. Pop more!' : 'That is ' + v + '. Too many boxes!'); if (d.o) fx.boom(st, 'dust', at(Math.min(9, d.t))[0], 90, { n: 16, colors: ['#fff6dc'] }); back(X); },
          win: function () { for (var i = 0; i < d.t; i++) (function (i) { X.sk.after(80 + i * 150, function () { var a = at(i); sound('tick'); fx.boom(st, 'star', a[0], a[1] - 14, { n: 6, size: 0.7 }); fx.note(st, a[0], a[1] - 18, (i + 1) * 10, '#ffe3a3'); }); })(i); X.say('Count them: all the way to ' + r.to + '!'); }
        };
      }
    },
    // ---------------------------------------------------------------- hang the lost number tags
    tags: {
      how: function (G) { var r = G.r; return ['The number tags blew off these boxes.', { at: 1, say: 'Drag each tag back to its own box.' }]; },
      lesson: function (G) { var r = G.r; var h = r.holes[0], a = r.ans[0]; return ['Each box holds ten, so each tag is ten more.', { at: 1, say: h ? 'After ' + r.full[h - 1] + ' comes ' + a + ', not ' + (r.full[h - 1] + 1) + '.' : 'The first box is ' + a + '.' }, { at: r.ans.length, say: 'Now read them all: ' + r.full.slice(0, 5).join(', ') + '...' }]; },
      read: function (o, nm) { var l = o.line, gaps; if (!Array.isArray(l) || l.length < 4 || l.length > 10 || !Array.isArray(o.tags)) fail(nm + ' needs `line` (4 to 10 numbers, 0 for a lost one) and `tags`'); var f = l.findIndex(function (v) { return v > 0; }), full = l.map(function (v, i) { return l[f] + (i - f) * 10; }); gaps = l.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; }); var ans = gaps.map(function (i) { return full[i]; }); if (!gaps.length || gaps.length > 3 || o.tags.length > 5 || !ans.concat(o.trap || [0]).every(function (v) { return o.tags.indexOf(v) >= 0; }) || (o.trap || []).length !== gaps.length || l.some(function (v, i) { return v && v !== full[i]; })) fail(nm + ': the line must go by tens, and `tags` must hold every lost number and the `trap` ones'); return { full: full, holes: gaps, ans: ans, tags: o.tags, trap: o.trap }; },
      data: function () { return { on: [] }; },
      say: function () { return 'The tags blew off! Drag each number back to its box.'; },
      ask: function (G) { return G.r.holes.length === 1 ? 'Count by tens. Which tag blew off?' : 'Count by tens. Hang the lost tags!'; },
      action: function () { return 'Ring the bell!'; },
      win: function (G) { return 'Every box adds ten: ' + G.r.full.slice(0, 5).join(', ') + (G.r.full.length > 5 ? ' and on!' : '!'); },
      why: function () { return 'One more box is ten more, not one more. Count by tens.'; },
      steps: function (G, slip) { return (slip ? G.r.trap : G.r.ans).map(function (v, i) { return { drag: 'g' + v, to: 'spot' + i }; }); },
      check: function (r, d) { return d.on.join() === r.ans.join(); }, trap: function (r, d) { return d.on.join() === r.trap.join(); },
      ready: function (r, d) { return d.on.length === r.ans.length && d.on.every(Boolean); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.full.length, one = n <= 5, w = one ? 15.6 : 12.4, look = false, at = function (i) { return one ? [50 + (i - (n - 1) / 2) * 18.6, 78] : [14 + (i % 5) * 18, i < 5 ? 61 : 87]; }, zones, sp = {};
        zones = r.holes.map(function (h, i) { var a = at(h); return st.zone({ id: 'spot' + i, x: a[0] - 8.4, y: a[1] - w * 0.9, w: 16.8, h: w * 0.96, look: 'ghost', capacity: 1, swap: true, label: 'Box number ' + (h + 1), showLabel: false, onDrop: function () { sound('ding'); look = false; sync(); X.say(X.askFor()); X.draw(); } }); });
        var face = function (v) { return '<svg viewBox="-7 -4.6 14 9.2" style="width:100%;height:100%;overflow:visible">' + D.rect(-6.6, -3.4, 13.2, 7.6, 'rgba(25,20,60,.22)', 2) + D.rect(-6.6, -4.2, 13.2, 7.8, '#fffdf2', 2, 'stroke="#c98a35" stroke-width=".6"') + D.circ(-5, -0.3, 0.6, '#c98a35') + K.txt(0.5, 1.5, v, 5.2, '#8c2f23') + '</svg>'; };
        r.tags.forEach(function (v, i) { sp[v] = X.g(st.sprite({ id: 'g' + v, html: face(v), w: 15, h: 10, x: 50 + (i - (r.tags.length - 1) / 2) * 18.6, y: 107, z: 14, drag: true, kind: 'tag', value: v, turn: (i % 3 - 1) * 5, label: 'Tag ' + v })); });
        var sync = function () { d.on = zones.map(function (z) { return z.sprites[0] ? z.sprites[0].value : 0; }); d.moved = d.on.some(Boolean); if (!d.moved) d.on = []; };
        st.on('change', function () { var was = d.on.join(); sync(); if (was !== d.on.join()) { look = false; X.draw(); } });
        return {
          draw: function () { var s = one ? cart(50, 57, 0.72, true) + plank(3, 78, 94) : plank(3, 61, 94) + plank(3, 87, 94), i, a; for (i = 0; i < n; i++) { a = at(i); var h = r.holes.indexOf(i), v = h < 0 ? r.full[i] : d.on[h] || 0, off = look && h >= 0 && v !== r.full[i]; s += tub(a[0], a[1], w, 10, { t: h < 0 ? v : null, more: off ? 'class="k-shake"' : '' }); if (h >= 0 && !v) s += D.rect(a[0] - 6, a[1] - w * 0.66, 12, w * 0.5, 'rgba(255,253,242,.35)', 2, 'stroke="#fffdf2" stroke-width=".7" stroke-dasharray="1.5 1.1"') + K.txt(a[0], a[1] - w * 0.3, '?', 5, '#fffdf2'); }
            zones.forEach(function (z, k) { if (z.sprites[0]) { var q = at(r.holes[k]); z.sprites[0].moveTo(q[0], q[1] - w * 0.38); } });
            // teaching: a hop of ten between neighbours
            if (X.teach >= 2 || X.help) for (i = 1; i < n; i++) if (one || i !== 5) { a = at(i - 1); var b = at(i); s += D.path('M' + (a[0] + 2) + ' ' + (a[1] + 4) + 'Q' + (a[0] + b[0]) / 2 + ' ' + (a[1] + 9) + ' ' + (b[0] - 2) + ' ' + (a[1] + 4), 'none', 'stroke="#e0473c" stroke-width=".8"') + (one ? tag((a[0] + b[0]) / 2, a[1] + 9.6, '+10', 10, 3.6) : ''); }
            return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; for (var i = 0; i < r.ans.length; i++) if (d.on[i] !== r.ans[i]) return [sp[r.ans[i]].x + 3, sp[r.ans[i]].y + 5]; return null; },
          miss: function () { look = true; X.say('Hmm, that box skips! Each box is ten more.'); back(X, 4400, function () { look = false; }); },
          win: function () { for (var i = 0; i < n; i++) (function (i) { X.sk.after(80 + i * 160, function () { var a = at(i); sound('tick'); fx.boom(st, 'star', a[0], a[1] - w * 1.2, { n: 6, size: 0.7 }); }); })(i); X.say('Ding ding! ' + r.full[0] + ' to ' + r.full[n - 1] + ', all by tens!'); }
        };
      }
    },
    // ---------------------------------------------------------------- how many boxes will hold it?
    pour: {
      how: function (G) { var t = G.r.n / 10; return ['A box holds ten. A cup holds one.', { at: 1, say: G.r.n + ' is ' + t + ' tens. Set out ' + t + ' boxes.' }]; },
      lesson: function (G) { var r = G.r; var t = r.n / 10; return ['A box holds ten. A cup holds just one.', { at: 1, say: 'The ' + t + ' in ' + r.n + ' means ' + t + ' tens. So ' + t + ' boxes!' }, { at: t, say: t + ' tens, and the 0 means no ones left over.' }]; },
      read: function (o, nm) { var t = pair(o, nm); if (!int(o.n, 10, 90) || o.n % 10 || t.length !== 2 || t[0] > 9 || t[1] > 9 || t[0] * 10 + t[1] === o.n) fail(nm + ' needs `n` (10 to 90, whole tens) and `trap` [boxes, cups] that does not hold n'); return { n: o.n, trap: t }; },
      data: function () { return { t: 0, o: 0 }; },
      say: function () { return 'A box holds 10. A cup holds 1. Set them out, then pour!'; },
      ask: function (G) { return G.o.words ? G.o.words : 'Here come ' + G.r.n + ' pieces! What will hold them all?'; },
      action: function () { return 'Pour it!'; },
      win: function (G) { return G.r.n + ' is ' + G.r.n / 10 + (G.r.n === 10 ? ' ten' : ' tens') + ' and 0 ones. Nothing left over!'; },
      why: function (G) { var r = G.r; return r.trap[0] ? r.n + ' is ' + r.n / 10 + ' tens and 0 ones. No cups needed.' : 'The ' + r.n / 10 + ' in ' + r.n + ' means ' + r.n / 10 + ' tens, not ' + r.n / 10 + ' ones.'; },
      steps: function (G, slip) { return taps(['box', 'cup'], slip ? G.r.trap : [G.r.n / 10, 0]); },
      check: function (r, d) { return d.t * 10 === r.n && d.o === 0; }, trap: function (r, d) { return d.t === r.trap[0] && d.o === r.trap[1]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, poured = false, bx = function (i) { return 50 + (i - 4) * 10.4; };
        var k = keys(X, [{ id: 'box', face: 'ebox', text: '10', f: 't', max: 9, label: 'Set out a box that holds ten' }, { id: 'cup', face: 'cup', text: '1', f: 'o', max: 9, label: 'Set out a cup that holds one' }], function () { poured = false; });
        var rain = function (n) { for (var i = 0; i < Math.min(26, n); i++) (function (i) { X.sk.after(i * 34, function () { var x = 12 + (i * 37) % 76; fx.fly(st, '', [50 + (i % 5 - 2) * 3, 46], [x, 74 + (i % 3) * 6], { html: '<svg viewBox="-4 -4 8 8" style="width:100%">' + corn(0, 0, 3) + '</svg>', size: 5, ms: 420, high: 12, spin: 200 }); if (i % 6 === 0) sound('tick'); }); })(i); };
        return {
          draw: function () { var s = '', i, won = X.won(), on = poured || won, hold = d.t * 10 + d.o, spill = Math.max(0, r.n - hold), j = r.n, show = X.teach >= 1 || X.help || won;
            s += cart(50, 57, 0.78, on) + plank(3, 80, 94) + D.pic(X.pick(), 12, 53.6, 16, 'class="k-bob"') + D.path('M21 42q-1 4 -4 5 5 .6 7 -2z', '#fffdf2') + D.rect(17.6, 36, 16, 10, '#fffdf2', 3.4) + K.txt(25.6, 43.2, r.n, 6.2, '#8c2f23');
            for (i = 0; i < 9; i++) if (i < d.t) { var f = on ? Math.min(10, j) : 0; if (on) j -= f; s += tub(bx(i), 80, 9.6, f, { t: show ? 10 : null, pop: on, more: on && !f ? 'class="k-shake"' : '' }); if (on && !f) s += P.face(bx(i), 74.4, 0.5, 'sad'); } else if (X.teach >= 2 && i < r.n / 10) s += ghost(bx(i), 80, 9.6);
            if (on && spill) for (i = 0; i < Math.min(76, spill); i++) s += corn(5 + (i % 19) * 5 + (Math.floor(i / 19) % 2) * 2.4, 98 - Math.floor(i / 19) * 3.6 - (i * 7 % 5) * 0.3, 2.5, fx.calm ? '' : 'class="k-pop" style="animation-delay:' + (0.3 + i * 0.012).toFixed(2) + 's"');
            for (i = 0; i < d.o; i++) { var c = on && j > 0 ? 1 : 0; j -= c; s += cup(bx(i), 97.6, c); }
            s += P.plank(89, 82.4, 15, 5.4, 'tens', 3.8) + P.plank(89, 89, 15, 5.4, 'ones', 3.8);
            if (show) s += tag(46, 87.6, d.t + (d.t === 1 ? ' ten, ' : ' tens, ') + d.o + (d.o === 1 ? ' one' : ' ones'), 40, 4.2); return s; },
          point: function () { return guide(X, k, [['t', r.n / 10], ['o', 0]]); },
          miss: function () { poured = true; rain(r.n); var h = d.t * 10 + d.o; fx.shake(st, h < r.n ? 1.4 : 0.6); X.say(h < r.n ? 'Popcorn flood! That only holds ' + h + '.' : d.o ? 'Cups for what? ' + r.n + ' has no loose ones.' : 'Some boxes stayed empty. Take one away.'); X.busyMiss = true; back(X, 5200, function () { poured = false; }); },
          win: function () { poured = true; rain(24); for (var i = 0; i < d.t; i++) (function (i) { X.sk.after(260 + i * 150, function () { fx.boom(st, 'star', bx(i), 64, { n: 6, size: 0.7 }); fx.note(st, bx(i), 60, (i + 1) * 10, '#ffe3a3'); }); })(i); X.say('Every piece fits! ' + r.n + ' is ' + r.n / 10 + (r.n === 10 ? ' ten.' : ' tens.')); }
        };
      }
    },
    // ---------------------------------------------------------------- hundreds: load the sled
    load: {
      how: function (G) { var r = G.r; return ['A crate is 100, a box is 10, a piece is 1.', { at: 1, say: 'Load the sled with ' + r.n + '.' }]; },
      lesson: function (G) { var r = G.r; var h = r.n / 100; return ['One crate is 100. That is ten boxes!', { at: 1, say: r.n + ' has a ' + h + ' in the hundreds place. ' + h + ' crates.' }, { at: h, say: h + ' hundreds, 0 tens, 0 ones. Nothing loose!' }]; },
      read: function (o, nm) { var t = pair(o, nm); if (!int(o.n, 100, 900) || o.n % 100 || t.length !== 3 || t[0] * 100 + t[1] * 10 + t[2] === o.n) fail(nm + ' needs `n` (100 to 900, whole hundreds) and `trap` [crates, boxes, pieces] that is not n'); return { n: o.n, trap: t }; },
      data: function () { return { h: 0, t: 0, o: 0 }; },
      say: function () { return 'A crate is 100, a box is 10, a piece is 1. Load the sled!'; },
      ask: function (G) { return G.o.words ? G.o.words : 'The next town wants ' + G.r.n + ' pieces. Load the sled!'; },
      action: function () { return 'Send the sled!'; },
      win: function (G) { return G.r.n + ' is ' + G.r.n / 100 + (G.r.n === 100 ? ' hundred' : ' hundreds') + ', 0 tens and 0 ones.'; },
      why: function (G) { var r = G.r, v = r.trap[0] * 100 + r.trap[1] * 10 + r.trap[2]; return 'That is just ' + v + '. The ' + r.n / 100 + ' in ' + r.n + ' means ' + r.n / 100 + ' whole crates.'; },
      steps: function (G, slip) { return taps(['crate', 'box', 'bit'], slip ? G.r.trap : [G.r.n / 100, 0, 0]); },
      check: function (r, d) { return d.h * 100 + d.t * 10 + d.o === r.n; }, trap: function (r, d) { return d.h === r.trap[0] && d.t === r.trap[1] && d.o === r.trap[2]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, off = false, k = keys(X, [{ id: 'crate', face: 'crate', text: '', f: 'h', max: 9, label: 'Load a crate of one hundred' }, { id: 'box', face: 'box', text: '', f: 't', max: 9, label: 'Load a box of ten' }, { id: 'bit', face: 'bit', text: '', f: 'o', max: 9, label: 'Load one piece' }], function (f, dv) { off = false; if (dv > 0) { var a = f === 'h' ? 26 : f === 't' ? 65 : 89; fx.boom(st, 'dust', a, 74, { n: 6, colors: ['#ffffff', '#dfe9f7'] }); if (X.teach >= 1 || X.help) fx.note(st, a, 40, f === 'h' ? '+100' : f === 't' ? '+10' : '+1', '#ffe3a3'); } });
        return {
          draw: function () { return sled(X, d.h, d.t, d.o, X.teach >= 1 || X.help || X.won(), off) + D.pic(X.pick(), 90, 90, 13, 'class="k-bob"') + K.txt(16, 97.6, '100', 4, '#5b3a6b') + K.txt(41.5, 97.6, '10', 4, '#5b3a6b') + K.txt(67, 97.6, '1', 4, '#5b3a6b'); },
          point: function () { return guide(X, k, [['h', r.n / 100], ['t', 0], ['o', 0]]); },
          miss: function () { var v = d.h * 100 + d.t * 10 + d.o; off = true; fx.shake(st, 0.8); X.say(v < r.n ? 'The town is still hungry! That is only ' + v + '.' : 'The sled will not move! That is ' + v + '.'); back(X); },
          win: function () { [0, 200, 400].forEach(function (ms, i) { X.sk.after(ms, function () { fx.boom(st, 'dust', 20 + i * 26, 84, { n: 16, size: 1.3, colors: ['#ffffff', '#dfe9f7'] }); }); }); fx.punch(st, 40, 60, 1.06); X.say('Whoosh! ' + r.n / 100 + (r.n === 100 ? ' crate, ' : ' crates, ') + 'nothing loose!'); }
        };
      }
    },
    // ---------------------------------------------------------------- hundreds: turn the number wheels
    reel: {
      how: function (G) { var r = G.r; return ['Count the crates on the sled. Each is 100.', { at: 1, say: 'Swipe the wheels to write that number.' }]; },
      lesson: function (G) { var r = G.r; var h = r.n / 100; return ['Count the crates: ' + h + '. Each one is 100.', { at: 1, say: h + ' crates is ' + h + ' hundreds. Turn the hundreds wheel.' }, { at: h, say: 'No boxes, no loose pieces: 0 and 0. That is ' + r.n + '.' }]; },
      read: function (o, nm) { if (!int(o.n, 100, 900) || o.n % 100 || !int(o.trap, 1, 999) || o.trap === o.n) fail(nm + ' needs `n` (100 to 900, whole hundreds) and a different `trap` under 1000'); return { n: o.n, trap: o.trap }; },
      data: function () { return { a: [0, 0, 0] }; },
      say: function () { return 'Spin the wheels to write how many pieces are on the sled.'; },
      ask: function (G) { var h = G.r.n / 100; return G.o.words ? G.o.words : h + (h === 1 ? ' crate' : ' crates') + ' of 100. Write the number!'; },
      action: function () { return 'Stamp it!'; },
      win: function (G) { return G.r.n / 100 + ' hundreds, 0 tens, 0 ones. That is ' + G.r.n + '!'; },
      why: function (G) { return G.r.trap < 10 ? 'That says ' + G.r.trap + ' pieces. But each crate is 100!' : 'That says ' + G.r.trap + ', just ' + Math.round(G.r.trap / 10) + ' boxes. A crate is 100!'; },
      steps: function (G, slip) { var v = slip ? G.r.trap : G.r.n, a = [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10]; return taps(['u0', 'u1', 'u2'], a); },
      check: function (r, d) { return d.a[0] * 100 + d.a[1] * 10 + d.a[2] === r.n; }, trap: function (r, d) { return d.a[0] * 100 + d.a[1] * 10 + d.a[2] === r.trap; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, hx = [27, 50, 73], shaky = false;
        hx.forEach(function (x, i) { var turn = function (v) { return function () { d.a[i] = (d.a[i] + v + 10) % 10; d.moved = d.a.some(Boolean); shaky = false; sound('tick'); }; };
          K.hot(X, 'u' + i, x, 93, 19, 11, 'Turn the ' + ['hundreds', 'tens', 'ones'][i] + ' wheel up', turn(1)); K.hot(X, 'dn' + i, x, 107, 19, 11, 'Turn the ' + ['hundreds', 'tens', 'ones'][i] + ' wheel down', turn(-1));
          touch(X, { x: x - 10, y: 86, w: 20, h: 28, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (px, py) { return (py < 100 ? 'u' : 'dn') + i; }, scrub: { y: ['dn' + i, 'u' + i] }, per: 5 }); });
        return {
          draw: function () { var s = sled(X, r.n / 100, 0, 0, X.teach >= 2 || X.help || X.won(), false, true), i, w = P.grad(['#d9a066', '#fff3d9', '#fffdf2', '#fff3d9', '#c98952']); s += w.def + D.rect(13, 82.6, 74, 33.4, '#8e5a30', 4) + D.rect(14.4, 83.6, 71.2, 31.2, '#b5703c', 3.4) + ['hundreds', 'tens', 'ones'].map(function (t, k) { return K.txt(hx[k], 86.9, t, 3.4, '#fff3d9'); }).join('');
            for (i = 0; i < 3; i++) { var v = d.a[i]; s += (shaky ? '<g class="k-shake">' : '<g>') + D.rect(hx[i] - 9.4, 88.2, 18.8, 25.4, w.url, 2.6, 'stroke="#6b3f1a" stroke-width=".6"') + K.txt(hx[i], 92.6, (v + 9) % 10, 4, 'rgba(140,47,35,.35)') + K.txt(hx[i], 104.2, v, 12, '#8c2f23') + K.txt(hx[i], 112, (v + 1) % 10, 4, 'rgba(140,47,35,.35)') + D.path('M' + (hx[i] + 5.4) + ' 92.4l1.6 -2 1.6 2M' + (hx[i] + 5.4) + ' 109l1.6 2 1.6 -2', 'none', 'stroke="#c98952" stroke-width=".9"') + '</g>'; }
            return s; },
          point: function () { if (!(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; var a = [r.n / 100, 0, 0]; for (var i = 0; i < 3; i++) if (d.a[i] !== a[i]) return [hx[i] + 3, 98]; return null; },
          miss: function () { shaky = true; var v = d.a[0] * 100 + d.a[1] * 10 + d.a[2]; X.say('The sign says ' + v + '. Look at the crates again!'); back(X, 4400, function () { shaky = false; }); },
          win: function () { fx.flash(st, 'rgba(255,240,200,.6)'); fx.punch(st, 50, 98, 1.08); fx.boom(st, 'spark', 50, 98, { n: 30 }); X.say('Stamp! ' + r.n + ' pieces of popcorn!'); }
        };
      }
    },
    // ---------------------------------------------------------------- give tens away
    take: {
      how: function (G) { var r = G.r; return ['These are boxes of ten. Our friend wants ' + r.b + '.', { at: 1, say: 'Swipe a box down to give it away.' }]; },
      lesson: function (G) { var r = G.r; var a = r.a / 10, b = r.b / 10; return [(r.mouse ? 'Mouse took ' + b + ' of ' + a + ' pieces. We take boxes. ' : '') + r.a + ' is ' + a + ' boxes. ' + r.b + ' is ' + b + ' boxes.', { at: 1, say: 'Give away ' + b + ' whole boxes, not ' + b + ' pieces.' }, { at: b, say: (a - b) + ' boxes are left. ' + (a - b) + ' tens is ' + (r.a - r.b) + '.' }]; },
      read: function (o, nm) { var t = pair(o, nm); if (!int(o.a, 20, 90) || o.a % 10 || !int(o.b, 10, 80) || o.b % 10 || o.b >= o.a || t.length !== 2 || t[0] * 10 + t[1] === o.b) fail(nm + ' needs `a` and `b` (whole tens, b smaller) and `trap` [boxes, pieces] that is not b'); return { a: o.a, b: o.b, trap: t, mouse: !!o.mouse }; },
      data: function () { return { t: 0, o: 0 }; },
      say: function (G) { return G.r.mouse ? 'Mouse does it with pieces. You do it with boxes!' : 'Swipe boxes down to your hungry friend!'; },
      ask: function (G) { var r = G.r, a = r.a / 10, b = r.b / 10; return r.mouse ? a + ' − ' + b + ' = ' + (a - b) + '. Now do ' + r.a + ' − ' + r.b + '!' : 'Your friend wants ' + r.b + ' of your ' + r.a + '. How many are left?'; },
      action: function () { return 'Munch!'; },
      win: function (G) { var r = G.r; return r.a / 10 + ' tens − ' + r.b / 10 + ' tens = ' + (r.a - r.b) / 10 + ' tens. ' + r.a + ' − ' + r.b + ' = ' + (r.a - r.b) + '.'; },
      why: function (G) { return 'That was only ' + (G.r.trap[0] * 10 + G.r.trap[1]) + '. ' + G.r.b + ' is ' + G.r.b / 10 + ' whole boxes of ten.'; },
      steps: function (G, slip) { return taps(['box', 'bit'], slip ? G.r.trap : [G.r.b / 10, 0]); },
      check: function (r, d) { return d.t * 10 + d.o === r.b; }, trap: function (r, d) { return d.t === r.trap[0] && d.o === r.trap[1]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.a / 10, fresh = false, y1 = r.mouse ? 77 : 69, y2 = 96, pt = Math.min(10.4, 87 / n), bx = function (i) { return 50 + (i - (n - 1) / 2) * pt; };
        var k = keys(X, [{ id: 'box', face: 'box', text: '10', f: 't', max: n - 1, label: 'Give away a box of ten', full: 'Keep some for later!' }, { id: 'bit', face: 'bit', text: '1', f: 'o', max: 9, label: 'Give away one piece' }], function (f, dv) { fresh = dv > 0 && f === 't'; if (dv > 0) fx.boom(st, 'dust', bx(n - d.t), y1 - 4, { n: 8, colors: ['#fff6dc', '#ffe3a3'] }); });
        touch(X, { x: 3, y: y1 - 17, w: 94, h: 19, z: 11, on: function () { return X.started() && !X.won(); }, tap: function (x) { for (var i = 0; i < n - d.t; i++) if (Math.abs(x - bx(i)) < pt / 2) return 'box'; return null; }, down: 'box', up: 'undo' });
        return {
          draw: function () { var s = '', i, won = X.won(), left = n - d.t, show = X.teach >= 1 || X.help || won; if (r.mouse) s += mouse(X, r, bx); else s += tag(50, 43, r.a + ' − ' + r.b + (won ? ' = ' + (r.a - r.b) : ''), 40, 6);
            s += plank(3, y1, 94); for (i = 0; i < n; i++) if (i < left) s += tub(bx(i), y1, 9.6, i === left - 1 ? 10 - d.o : 10, { t: show ? 10 : null }); else s += ghost(bx(i), y1, 9.6);
            // the picnic cloth of whoever is eating
            s += D.path('M24 ' + (y2 + 2) + 'L30 ' + (y2 - 5) + 'H92L97 ' + (y2 + 2) + 'Z', '#f2b35e', 'opacity=".9"') + D.path('M36 ' + (y2 + 2) + 'l3 -7M52 ' + (y2 + 2) + 'l1 -7M68 ' + (y2 + 2) + 'v-7M84 ' + (y2 + 2) + 'l-3 -7', 'none', 'stroke="#fffaf0" stroke-width="1.4" opacity=".8"') + D.pic(X.pick(), 14, y2 - 8, 19, won ? 'class="k-shake" style="animation-iteration-count:4"' : 'class="k-bob"');
            for (i = 0; i < d.t; i++) s += tub(33 + i * 7.8, y2 + 0.6, 7.4, won ? 0 : 10, { more: i === d.t - 1 && fresh ? 'class="k-fall"' : '' }); for (i = 0; i < d.o; i++) s += corn(33 + d.t * 7.8 + (i % 5) * 4, y2 - 1 - Math.floor(i / 5) * 3.6, 1.9, 'class="k-pop"');
            return s; },
          point: function () { if (X.teach >= 1 && !d.moved && d.t < r.b / 10) return [bx(n - 1) + 2, y1 - 3]; return guide(X, k, [['t', r.b / 10], ['o', 0]]); },
          miss: function () { var v = d.t * 10 + d.o; fx.shake(st, 0.7); X.say(v < r.b ? 'Tummy rumble! That is only ' + v + '.' : 'Oof, too full! That is ' + v + '.'); back(X); },
          win: function () { for (var i = 0; i < 4; i++) X.sk.after(i * 180, function () { sound('chop'); fx.boom(st, 'dust', 22, y2 - 8, { n: 12, colors: ['#fff6dc', '#ffe3a3'] }); }); X.say('Munch! ' + (r.a - r.b) / 10 + ' boxes left. That is ' + (r.a - r.b) + '!'); }
        };
      }
    },
    // ---------------------------------------------------------------- build what is left
    left: {
      how: function (G) { var r = G.r; return [r.mouse ? 'Mouse has single pieces. We have boxes of ten.' : r.a + ' went into the tent and ' + r.b + ' got eaten.', { at: 1, say: 'Put what is left on the shelf below.' }]; },
      lesson: function (G) { var r = G.r; var a = r.a / 10, b = r.b / 10, m = a - b; return [r.mouse ? 'Mouse shows ' + a + ' − ' + b + ' = ' + m + ' with single pieces.' : r.a + ' is ' + a + ' boxes. ' + r.b + ' is ' + b + ' boxes.', { at: 1, say: a + ' boxes take away ' + b + ' boxes is ' + m + (m === 1 ? ' box.' : ' boxes.') }, { at: m, say: m + (m === 1 ? ' box' : ' boxes') + ' of ten is ' + m * 10 + ', not ' + m + '.' }]; },
      read: function (o, nm) { var r = MODES.take.read({ a: o.a, b: o.b, trap: [0, 0], mouse: o.mouse }, nm), t = pair(o, nm); if (t.length !== 2 || t[0] * 10 + t[1] === r.a - r.b) fail(nm + ' needs `trap` [boxes, pieces] that is not what is left'); r.trap = t; return r; },
      data: function () { return { t: 0, o: 0 }; },
      say: function (G) { return G.r.mouse ? 'Mouse shows it with pieces. Build it with boxes below!' : 'Some boxes went in the tent and got eaten. Build what is left!'; },
      ask: function (G) { var r = G.r, a = r.a / 10, b = r.b / 10; return r.mouse ? a + ' − ' + b + ' = ' + (a - b) + '. So build ' + r.a + ' − ' + r.b + '!' : r.a + ' went in. ' + r.b + ' got eaten. How many are left?'; },
      action: function (G) { return G.r.mouse ? 'Show them!' : 'Open the tent!'; },
      win: function (G) { return MODES.take.win(G); },
      why: function (G) { var r = G.r, v = r.trap[0] * 10 + r.trap[1]; return r.trap[0] ? 'That is ' + v + '. Take away ' + r.b / 10 + ' boxes, not ' + r.b / 10 + ' pieces.' : r.a / 10 + ' − ' + r.b / 10 + ' = ' + (r.a - r.b) / 10 + ', but these are boxes of ten.'; },
      steps: function (G, slip) { return taps(['box', 'bit'], slip ? G.r.trap : [(G.r.a - G.r.b) / 10, 0]); },
      check: function (r, d) { return d.t * 10 + d.o === r.a - r.b; }, trap: function (r, d) { return d.t === r.trap[0] && d.o === r.trap[1]; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, n = r.a / 10, m = (r.a - r.b) / 10, open = false, pt = Math.min(10.4, 87 / n), bx = function (i) { return 50 + (i - (n - 1) / 2) * pt; }, fresh = -1;
        var k = keys(X, [{ id: 'box', face: 'box', text: '10', f: 't', max: 9, label: 'Put down a box of ten' }, { id: 'bit', face: 'bit', text: '1', f: 'o', max: 9, label: 'Put down one piece' }], function (f, dv) { open = false; fresh = dv > 0 ? d[f] - 1 : -1; });
        touch(X, { x: 3, y: 78, w: 94, h: 18, z: 11, on: function () { return X.started() && !X.won(); }, tap: function () { return null; }, right: 'box', down: 'box', up: 'undo', left: 'undo' });
        return {
          draw: function () { var s = '', i, won = X.won(), see = open || won || X.help || X.teach >= 2, show = X.teach >= 1 || X.help || won, x0 = bx(0) - 7, w = (n - 1) * pt + 14;
            if (r.mouse) s += mouse(X, r, bx, 60); else {
              // the tent: boxes that are left stand full, eaten ones lie empty. Shut, it shows only the sum
              s += D.path('M' + (x0 - 4) + ' 48L50 33L' + (x0 + w + 4) + ' 48Z', '#c93a2e') + D.path('M50 33L' + (x0 + w * 0.3) + ' 48H' + (x0 + w * 0.7) + 'Z', '#fffaf0') + D.rect(x0, 47, w, 22, '#6b2436', 1) + P.glow(50, 60, 30, '#ffcf80', see ? 0.8 : 0.2);
              if (see) for (i = 0; i < n; i++) s += i < m ? tub(bx(i), 68, 9, 10, { t: show ? 10 : null }) : '<g opacity=".75">' + ghost(bx(i), 68, 8) + corn(bx(i) - 2, 67.4, 0.9) + corn(bx(i) + 1.8, 66.8, 0.7) + '</g>';
              else { for (i = 0; i < 8; i++) s += D.path('M' + (x0 + i * w / 8) + ' 47h' + w / 8 + 'v21.4q-' + w / 16 + ' 1.6 -' + w / 8 + ' 0z', i % 2 ? '#fffaf0' : '#e0473c'); }
              for (i = 0; i <= 8; i++) s += D.path('M' + (x0 - 2 + i * (w + 4) / 9) + ' 46.6h' + (w + 4) / 9 + 'a' + (w + 4) / 18 + ' 2.4 0 0 1 -' + (w + 4) / 9 + ' 0z', i % 2 ? '#e0473c' : '#ffe3a3');
              if (!see) s += tag(50, 58.4, r.a + ' − ' + r.b, 36, 6.4) + D.pic(X.pick(), Math.min(92, x0 + w + 1), 64, 12, 'class="k-bob"'); else s += tag(50, 40.6, r.a + ' − ' + r.b + (won ? ' = ' + (r.a - r.b) : ''), 34, 5);
            }
            s += plank(3, 95, 94) + (show && !r.mouse && see ? '' : ''); for (i = 0; i < d.t; i++) s += tub(bx(0) + i * pt, 95, 9.6, 10, { t: show ? 10 : null, pop: i === fresh });
            for (i = 0; i < d.o; i++) s += corn(bx(0) + d.t * pt - (d.t ? 2.6 : 0) + (i % (d.t ? 3 : 9)) * 4.2, 92.6 - Math.floor(i / (d.t ? 3 : 9)) * 3.8, 2, i === d.o - 1 ? 'class="k-pop"' : ''); if (!d.t && !d.o) s += K.txt(50, 89, 'what is left?', 4.4, '#5b3a6b');
            if (see && !won && d.moved && open) for (i = 0; i < Math.max(m, d.t); i++) s += D.line(bx(0) + i * pt, r.mouse ? 63 : 71, bx(0) + i * pt, 77, i < m && i < d.t ? '#5ee0a0' : '#ffd45c', 1, i < m && i < d.t ? '' : 'stroke-dasharray="1 1.8"');
            return s; },
          point: function () { return guide(X, k, [['t', m], ['o', 0]]); },
          miss: function () { open = true; var v = d.t * 10 + d.o; X.say(d.t === 0 && d.o ? 'Those are ' + d.o + ' tiny pieces. Look at the boxes!' : v < r.a - r.b ? 'You built ' + v + '. There is more left!' : 'You built ' + v + '. That is too much!'); back(X, 5200); },
          win: function () { open = true; for (var i = 0; i < m; i++) (function (i) { X.sk.after(100 + i * 170, function () { sound('tick'); fx.boom(st, 'star', bx(0) + i * pt, 84, { n: 7, size: 0.8 }); fx.note(st, bx(0) + i * pt, 78, (i + 1) * 10, '#ffe3a3'); }); })(i); X.say('A perfect match! ' + (r.a - r.b) + ' left.'); }
        };
      }
    }
  };
  // the sled: crates on the left, boxes in the middle, loose pieces on the right
  function sled(X, h, t, o, show, off, bare) {
    var s = '', i, a = P.grad(['#e0574a', '#a8332b']); s += a.def + D.oval(50, 83.4, 48, 1.8, 'rgba(25,20,60,.25)') + D.path('M2 72q-1 9 7 9h84q5 0 5 -5', 'none', 'stroke="#d9a43a" stroke-width="1.6"') + D.path('M20 76v5M50 76v5M80 76v5', 'none', 'stroke="#d9a43a" stroke-width="1.4"') + D.rect(3, 73, 94, 4.4, a.url, 1.6);
    s += D.line(51.4, 38, 51.4, 73, '#ffffff', 0.5, 'opacity=".5" stroke-dasharray="1.4 1.4"') + D.line(80.4, 38, 80.4, 73, '#ffffff', 0.5, 'opacity=".5" stroke-dasharray="1.4 1.4"');
    for (i = 0; i < h; i++) s += crate(11.6 + (i % 3) * 14.6, 73 - Math.floor(i / 3) * 11.4, 1, { t: show, more: i === h - 1 && !X.won() ? 'class="k-pop"' : '' });
    for (i = 0; i < t; i++) s += tub(57 + (i % 3) * 9, 73 - Math.floor(i / 3) * 11.6, 7.2, 10); for (i = 0; i < o; i++) s += corn(84.4 + (i % 3) * 4.6, 71 - Math.floor(i / 3) * 4.4, 2);
    if (show || !bare) s += tag(26, 78.4, show ? h + (h === 1 ? ' hundred' : ' hundreds') : 'hundreds', 27, 3.9) + tag(66, 78.4, show ? t + (t === 1 ? ' ten' : ' tens') : 'tens', 18, 3.9) + tag(89, 78.4, show ? o + (o === 1 ? ' one' : ' ones') : 'ones', 16, 3.9);
    return '<g ' + (off ? 'class="k-shake"' : '') + '>' + s + '</g>';
  }
  // mouse's little table: the same sum with single pieces, right above the boxes
  function mouse(X, r, bx, y) {
    var n = r.a / 10, m = (r.a - r.b) / 10, i, s; y = y || 53.5; s = plank(3, y, 94) + D.rect(24, y - 21.6, 52, 9, 'rgba(255,253,242,.96)', 3, 'stroke="#c98a35" stroke-width=".6"') + K.txt(50, y - 15, n + ' − ' + r.b / 10 + ' = ' + m, 6, '#8c2f23');
    for (i = 0; i < n; i++) s += i < m ? corn(bx(i), y - 3, 3) : D.circ(bx(i), y - 3, 2.6, 'rgba(255,255,255,.2)', 'stroke="#fff" stroke-width=".5" stroke-dasharray="1.1 .9"');
    return s + D.pic('🐭', Math.min(93, bx(n - 1) + 9), y - 6.4, 11, 'class="k-bob"');
  }

  var via = function (k) { return function (G, slip) { return MODES[G.r.kind][k](G, slip); }; };
  S.shell.add('popcornbox', function (spec) {
    SKY = SKIES[spec.sky] ? spec.sky : 'night';
    return K.build('popcornbox', spec, {
      picks: ['🐼', '🦊', '🐰', '🐨', '🐯', '🐷'], pickKey: 'guests', pickLabel: 'Invite this friend', lines: ['Who is hungry? Pick a friend!', 'Pop the corn! Tap 3 times!'], intro: 'Pick a hungry friend. Then pop the corn!',
      host: '🐻', hostLabel: 'Bear, who runs the popcorn cart', emoji: '🍿', done: 'All the lights are on!', last: 'Last order. You can do it!', ear: true, askSize: 4.3, cheerAt: [50, 38],
      read: function (o, name) { var m = MODES[o.kind]; if (!m) fail(name + ' needs a `kind`: ' + Object.keys(MODES).join(', ')); var r = m.read(o, name); r.kind = o.kind; return r; },
      data: via('data'), say: via('say'), ask: function (G) { return MODES[G.r.kind].ask(G).replace(/ ([−=]) /g, '\u00a0$1\u00a0'); }, how: via('how'), action: via('action'), win: via('win'), why: via('why'), steps: via('steps'), lesson: via('lesson'),
      check: function (r, d) { return MODES[r.kind].check(r, d); }, trap: function (r, d) { return MODES[r.kind].trap(r, d); }, ready: function (r, d) { var m = MODES[r.kind]; return m.ready ? m.ready(r, d) : !!d.moved; },
      scene: function (X) {
        var st = X.stage, V = K.view(X, 0, 24, 100, 92, 3, true), n = 0, hooks;
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 62, h: 50, x: 50, y: 72, label: 'The popcorn cart', hand: [60, 84], onTap: function (k) { n = k; for (var i = 0; i < 9 + k * 5; i++) (function (i) { X.sk.after(i * 16, function () { fx.fly(st, '', [50, 62], [8 + (i * 29 + k * 13) % 84, 92 + (i % 4) * 4], { html: '<svg viewBox="-4 -4 8 8" style="width:100%">' + corn(0, 0, 3) + '</svg>', size: 7, ms: 620, high: 34, spin: 260 }); }); })(i); fx.boom(st, 'smoke', 50, 56, { n: 6 }); fx.boom(st, 'spark', 50, 66, { n: 12 }); } });
        hooks = MODES[X.r.kind].scene(X); fx.weather(st, 'snow', { rate: 0.5, z: 2 });
        var draw = hooks.draw, win = hooks.win;
        hooks.begin = wake(X); hooks.draw = function () { V.set(lights(X) + (X.started() ? draw() : cart(50, 98, 1.5, X.step() === 1) + (X.step() === 1 ? D.pic(X.pick(), 13, 90, 18, 'class="k-bob"') : ''))); };
        hooks.win = function () { X.memo.lit = Math.min(5, Math.max(X.memo.lit || 0, X.index + 1)); win(); var x = 10 + X.index * 20; fx.boom(st, 'spark', x, 31, { n: 22 }); if (X.index === X.total - 1) X.sk.after(900, function () { fx.finale(X, ['#ffd45c', '#ff8a6b', '#8fe3c0', '#ffffff']); }); };
        return hooks;
      }
    });
  });
})();
