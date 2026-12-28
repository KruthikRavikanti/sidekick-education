/* Sidekick game shell: coastergraph. A night fair where every ride has a graph (grade 8). It sits on core.js, look.js, pieces.js.
   The test rider is Doug, a garden gnome. The rides are small simulations, so a graph is never a picture of the track: a hill makes a DIP in a speed graph.
   Two kinds of round:
     ride: 'speed', start: 1, ans: ['level', 'drop', 'climb'], trap: ['level', 'climb', 'drop'], tiles: [...], given: 1
         a speed graph. Drag a track piece under each part, then the train rides it and draws its own graph. Any track with the same graph wins.
         pieces: climb (slower), drop (faster), level (same), brakes (slower), launch (faster). Levels 0 to 4, one level is 20 mph.
     ride: 'dist', start: 0, ans: ['out', 'stop', 'back'], trap: ['out', 'out', 'down'], tiles: ['out', 'down', 'stop', 'back']
         a distance from the station graph. out and down (downhill) both leave the station, stop waits, back returns.
     sketch: 'walk', ans: [0,1,2,3,4,4,2,0], trap: [...], parts: [{ go: 1, to: 4 }, { go: 0 }, { go: -1, to: 0, faster: 0 }], bands: [[0, 4, 'walks'], ...]
         a story. Sketch its graph with a finger on 8 times and 5 levels. Doug does what the line says while it is drawn. Any line that tells the story wins.
         places: walk, tank, tower, hill, flat (the last two are speed). start: the first level. In parts, go is 1, 0 or -1; to is the level it ends on;
         faster / slower: j means steeper / less steep than part j.
   Round keys: the ones above; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), snacks (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, TAU = Math.PI * 2;
  var no = function (t) { K.fail('coastergraph', t); };
  var GOLD = '#ffc83d', CORAL = '#ff5a5f', MINT = '#5ff0d0', CREAM = '#fff3d6', NAVY = '#0a1238', HATS = ['#ff4b4b', '#5ff0d0', '#ffc83d', '#ff9fd0', '#8fd0ff'];
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // Doug, and his cousins. He stands on (x, y), about 11 high. tilt: how far the wind bends the hat
  var gnome = function (x, y, s, hat, tilt, more) {
    hat = hat || HATS[0]; return P.at(x, y, s, '<path d="M-3.2 0q-.9 -5 3.2 -5t3.2 5z" fill="#3b6fe0"/><path d="M-3.2 0h6.400v-1.100h-6.600z" fill="#16255c"/>' + D.circ(0, -5.2, 2.15, '#f6bd95') + '<path d="M-2.300 -5.100q-.8 4.300 2.300 5.100 3.100 -.8 2.300 -5.100 -2.300 1.500 -4.600 0z" fill="#ffffff"/>' + D.circ(0, -4.500, 0.72, '#ef9372')
      + '<path d="M-2.100 -6.200h1.900v.9q-.9 .7 -1.900 0zM.2 -6.200h1.900v.9q-1 .7 -1.900 0zM-.3 -6h.6" fill="#141a33" stroke="#141a33" stroke-width=".25"/><g transform="rotate(' + (tilt || 0).toFixed(1) + ' 0 -6.300)"><path d="M-2.700 -6.200q2.700 -1.500 5.400 0L.7 -12.300q-.6 -.7 -1.200 0z" fill="' + hat + '"/><path d="M-2.700 -6.200q2.700 -1.500 5.400 0l-.3 -.8q-2.400 -1.200 -4.800 0z" fill="' + P.dark(hat, 0.25) + '"/></g>', more);
  };
  // one car of the train, wheels on (x, y), turned with the track
  var car = function (x, y, a, c, rider) { return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + a.toFixed(1) + ')">' + (rider || '') + '<path d="M-2.700 -.9v-2.500q0 -.7 .7 -.7h1l.6 1h2l.8 -1.300q1.200 .2 1.200 1.400v2.100q0 .5 -.5 .5h-5.300q-.5 0 -.5 -.5z" fill="' + c + '" stroke="' + P.dark(c, 0.4) + '" stroke-width=".25"/><path d="M-2.500 -2.100h5.900" stroke="#fff" stroke-width=".45" opacity=".75"/>' + D.circ(-1.600, -0.6, 0.72, '#141a33') + D.circ(2, -0.6, 0.72, '#141a33') + '</g>'; };
  var wheel = function (cx, cy, r, lit, slow) {
    var i, a, g = '', n = 12, c = [CORAL, GOLD, MINT, '#ffffff', '#ff9fd0', '#8fd0ff'], leg = lit ? '#2c4db0' : '#1b3384';
    g += D.circ(0, 0, r, 'none', 'stroke="' + leg + '" stroke-width="' + r * 0.05 + '"') + D.circ(0, 0, r * 0.74, 'none', 'stroke="' + leg + '" stroke-width="' + r * 0.03 + '"');
    for (i = 0; i < n * 2; i++) { a = i / n / 2 * TAU; var x = Math.cos(a) * r, y = Math.sin(a) * r, on = i < lit * n * 2; if (i % 2) { g += D.circ(x, y, r * 0.03, on ? '#fff3b0' : '#2c4db0'); continue; } g += D.line(0, 0, x, y, leg, r * 0.022) + (on ? D.circ(x, y, r * 0.19, c[i / 2 % 6], 'opacity=".28"') + D.circ(x * 0.5, y * 0.5, r * 0.022, '#fff3b0') : '') + D.circ(x, y, r * 0.1, on ? c[i / 2 % 6] : '#24409a'); }
    return D.poly([[cx - r * 0.06, cy], [cx + r * 0.06, cy], [cx + r * 0.62, cy + r * 1.28], [cx + r * 0.5, cy + r * 1.28]], leg) + D.poly([[cx - r * 0.06, cy], [cx + r * 0.06, cy], [cx - r * 0.5, cy + r * 1.28], [cx - r * 0.62, cy + r * 1.28]], leg) + P.at(cx, cy, 1, '<g class="k-spin" style="animation-duration:' + (slow || 60) + 's">' + g + '</g>') + D.circ(cx, cy, r * 0.09, lit ? GOLD : '#24409a');
  };
  // rails through a list of points, with posts down to the ground
  var rails = function (pts, ground, c, posts) {
    var s = '', d = '', i, q, nx = -99; if (!pts.length) return '';
    if (posts !== false) for (i = 0; i < pts.length; i++) { q = pts[i]; if (q[0] - nx < 5.6) continue; var h = ground - q[1]; if (h > 1.5) s += D.line(q[0], q[1] + 1, q[0], ground, '#7f9bea', 0.5, 'opacity=".75"') + (h > 8 ? D.line(q[0], ground - 1, q[0] + 5.6, Math.min(ground, q[1] + 2 + h * 0.4), '#7f9bea', 0.28, 'opacity=".6"') : ''); nx = q[0]; }
    pts.forEach(function (p, k) { d += (k ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2); });
    s += D.path(d, 'none', 'stroke="' + P.dark(c, 0.45) + '" stroke-width="2.6" transform="translate(0 .75)"') + D.path(d, 'none', 'stroke="#ffffff" stroke-width="1.9" stroke-dasharray=".55 1.35" stroke-linecap="butt" transform="translate(0 .75)" style="stroke-linecap:butt" opacity=".55"') + D.path(d, 'none', 'stroke="' + c + '" stroke-width="1.15"');
    return s;
  };
  // the marquee board every graph lives on: bulbs all round
  var marquee = function (x, y, w, h, lit, more) { var s = D.rect(x, y + 0.9, w, h, 'rgba(4,8,30,.55)', 3) + D.rect(x, y, w, h, '#c22f45', 3) + D.rect(x, y, w, 1.6, '#ff8a8d', 1, 'opacity=".5"') + D.rect(x + 2.1, y + 2.1, w - 4.2, h - 4.2, '#0a1030', 1.7), i, n = Math.round(w / 5.2), m = Math.round(h / 5.2), b = function (px, py, k) { return (lit && k % 2 ? D.circ(px, py, 1.3, GOLD, 'opacity=".35"') : '') + D.circ(px, py, 0.62, lit || k % 2 ? '#fff3b0' : GOLD); }; for (i = 0; i <= n; i++) s += b(x + 1.7 + i * (w - 3.4) / n, y + 1.05, i) + b(x + 1.7 + i * (w - 3.4) / n, y + h - 1.05, i + 1); for (i = 1; i < m; i++) s += b(x + 1.05, y + i * h / m, i) + b(x + w - 1.05, y + i * h / m, i + 1); return s + (more || ''); };
  var tube = function (pts, c, w, more) { var d = pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2); }).join(''); return D.path(d, 'none', 'stroke="' + c + '" stroke-width="' + w * 2.5 + '" opacity=".22" ' + (more || '')) + D.path(d, 'none', 'stroke="' + c + '" stroke-width="' + w + '" ' + (more || '')) + D.path(d, 'none', 'stroke="#ffffff" stroke-width="' + w * 0.3 + '" opacity=".85" ' + (more || '')); };

  var T = K.look('coastergraph', { sound: 'bell|-4', fx: 'whoosh', host: '🎢', sleek: { bg: ['#0a1238', '#1c3f96'], acc: GOLD, acc2: CORAL, light: false, pattern: 'none', crew: { style: 'curls', gear: 'glasses', skin: '#c68a5e', top: CORAL } }, art: function (p) {
    var g = P.grad(['#070d2c', '#12266b', '#2a5cc0', '#7fc0e8', '#ffdf9e']), T2 = p.T, cover = T2 < 120, hz = cover ? 52 : T2 - 26, s = g.def, i;
    s += D.rect(0, 0, 100, hz + 6, g.url); for (i = 0; i < 46; i++) s += D.circ(p.rnd() * 100, p.rnd() * hz * 0.6, 0.14 + p.rnd() * 0.36, '#ffffff', 'opacity="' + (0.35 + p.rnd() * 0.6).toFixed(2) + '"');
    s += P.moon(cover ? 44 : 13, cover ? 7 : 46, cover ? 2.6 : 3.6);
    if (cover) { var pts = [], x; for (x = -4; x <= 106; x += 2) pts.push([x, 50 - 32 * Math.exp(-Math.pow((x - 17) / 11, 2)) - 25 * Math.exp(-Math.pow((x - 88) / 10, 2)) + 4 * Math.exp(-Math.pow((x - 52) / 15, 2))]); s += wheel(74, 26, 17, 1, 50) + rails(pts, 70, CORAL); for (i = 2; i >= 0; i--) { var k = 13 - i * 2, q = pts[k], q2 = pts[k + 1]; s += car(q[0], q[1] - 0.5, Math.atan2(q2[1] - q[1], 2) * 57.3, ['#ff7a4d', GOLD, MINT][i], gnome(0, -2.6, 0.74, HATS[i], -30)); } }
    // the far hills and the town of tents
    s += D.path('M0 ' + (hz + 1) + 'Q16 ' + (hz - 8) + ' 34 ' + (hz - 1) + 'T70 ' + (hz - 3) + 'T100 ' + (hz - 4) + 'V' + T2 + 'H0Z', '#1a3a8c') + D.path('M0 ' + (hz + 5) + 'Q30 ' + hz + ' 60 ' + (hz + 4) + 'T100 ' + (hz + 3) + 'V' + T2 + 'H0Z', '#0f2560');
    for (i = 0; i < 9; i++) s += D.circ(4 + i * 11.6, hz + 3.4 + (i % 3), 0.5, '#fff3b0') + D.circ(4 + i * 11.6, hz + 3.4 + (i % 3), 1.5, GOLD, 'opacity=".25"');
    return s;
  } });

  // ---- pieces of a ride
  var KIND = { climb: { v: -1, h: 1, t: 'climb' }, drop: { v: 1, h: -1, t: 'drop' }, level: { v: 0, h: 0, t: 'level' }, brakes: { v: -1, h: 0, t: 'brakes' }, launch: { v: 1, h: 0, t: 'launch' }, out: { d: 1, h: 0, t: 'ride out' }, down: { d: 1, h: -1, t: 'downhill' }, stop: { d: 0, h: 0, t: 'stop' }, back: { d: -1, h: 0, t: 'ride back' } };
  var AXIS = { speed: { name: 'SPEED', c: GOLD, top: 'fast', low: '0', see: { '1': 'speeds up', '0': 'same speed', '-1': 'slows down' }, did: { '1': 'your train sped up', '0': 'your train kept its speed', '-1': 'your train slowed down' } },
    dist: { name: 'DISTANCE FROM THE STATION', c: MINT, top: 'far', low: '0', see: { '1': 'leaving', '0': 'standing still', '-1': 'coming back' }, did: { '1': 'your car moved farther away', '0': 'your car stood still', '-1': 'your car came back' } } };
  var TEACH = { speed: { '1': 'faster. A drop does that.', '0': 'one steady speed. Level track.', '-1': 'slower. Trains slow down on a climb.' }, dist: { '1': 'the car leaves.', '0': 'it stands still. Stop!', '-1': 'it comes back.' } };
  var WORD = { '1': 'increasing', '0': 'constant', '-1': 'decreasing' }, SAYS = { '1': 'the graph goes up', '0': 'the graph stays flat', '-1': 'the graph goes down' };
  var sim = function (r, p) { var g = [r.start], k, q, v, stuck = false; for (k = 0; k < r.n; k++) { q = KIND[p[k]]; if (!q) break; v = g[k]; if (r.ride === 'speed') { if (v === 0 && !(q.v > 0)) stuck = true; v = stuck ? 0 : clamp(v + q.v, 0, 4); } else v = clamp(v + q.d, 0, 4); g.push(v); } return g; };
  var same = function (a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); };
  var bar = function (x1, y1, x2, y2) { var i, s = '', n = 5, a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2; for (i = 0; i < n; i++) { var k = (i + 0.5) / n, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k; s += D.line(x - Math.cos(a) * 0.9, y - Math.sin(a) * 0.9, x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3, '#8b98c9', 0.55); } return s + D.line(x1, y1, x2, y2, CORAL, 1.25); };
  // a piece as a cream card: a little picture and its word
  var card = function (k, x, y, w, h, word, tone) {
    var cx = x + w / 2, cy = y + h * 0.34, L = Math.min(7, w * 0.3), q = KIND[k], s = D.rect(x, y + 0.7, w, h, '#c9b58a', 1.8) + D.rect(x, y, w, h, tone || CREAM, 1.8), up = q.h * h * 0.17, i;
    if (k === 'climb' || k === 'drop' || k === 'down') s += bar(cx - L, cy + up + 0.6, cx + L, cy - up + 0.6); else s += bar(cx - L, cy + 1.500, cx + L, cy + 1.500);
    if (k === 'down') s += D.arrow(cx - L * 0.1, cy - 2.800, cx + L * 0.9, cy - 0.300, '#1c8f7a', 0.8);
    if (k === 'out') s += D.arrow(cx - L * 0.7, cy - 1.400, cx + L * 0.8, cy - 1.400, '#1c8f7a', 0.9); if (k === 'back') s += D.arrow(cx + L * 0.7, cy - 1.400, cx - L * 0.8, cy - 1.400, '#1c8f7a', 0.9);
    if (k === 'stop') s += D.circ(cx, cy - 1.200, 2.100, '#e0384d') + D.rect(cx - 1, cy - 2.200, 0.75, 2, '#fff', 0.2) + D.rect(cx + 0.25, cy - 2.200, 0.75, 2, '#fff', 0.2);
    if (k === 'brakes') for (i = -1; i < 2; i++) s += D.rect(cx + i * 3 - 0.9, cy - 1.500, 1.8, 2.600, i ? '#e0384d' : '#ffffff', 0.3, 'stroke="#e0384d" stroke-width=".4"');
    if (k === 'launch') for (i = -1; i < 2; i++) s += D.path('M' + (cx + i * 3 - 0.8) + ' ' + (cy - 1.900) + 'l1.300 1.400 -1.300 1.400', 'none', 'stroke="#e08a00" stroke-width="1.100"');
    return s + K.txt(cx, y + h - 1.500, word || q.t, Math.min(3.500, w * 0.17), NAVY);
  };

  // ---- stories to sketch
  var PLACE = {
    walk: { up: 'farther from the gate', name: 'DISTANCE FROM THE GATE', top: 'churros', low: 'gate', c: MINT, art: 'The Hill', unit: 'The hill is scenery. Draw how FAR Doug is from the gate.', w: { '1': 'Doug walks away from the gate', '0': 'Doug waits in one spot', '-1': 'Doug comes back to the gate' } },
    tank: { up: 'more water', name: 'WATER LEVEL', top: 'full', low: 'empty', c: '#8fd0ff', art: 'The Tank', unit: 'Lovely tank. Now draw how HIGH the water is, minute by minute.', w: { '1': 'the water rises', '0': 'the water level stays put', '-1': 'the water goes down' } },
    tower: { up: 'higher up the tower', name: 'HEIGHT', top: 'top', low: 'ground', c: '#ff9fd0', art: 'The Tower', unit: 'Lovely tower. Now draw how HIGH Doug is, second by second.', w: { '1': 'Doug goes up', '0': 'Doug hangs still', '-1': 'Doug comes down' } },
    hill: { up: 'faster', name: 'SPEED', top: 'fast', low: 'stopped', c: GOLD, art: 'The Hill', unit: 'The hill is scenery. Draw how FAST the train goes.', w: { '1': 'the train speeds up', '0': 'the train keeps one speed', '-1': 'the train slows down' } },
    flat: { up: 'faster', name: 'SPEED', top: 'fast', low: 'stopped', c: GOLD, art: 'The Floor', unit: 'The track is flat. The speed is not.', w: { '1': 'the train speeds up', '0': 'the train keeps one speed', '-1': 'the train slows down' } }
  };
  var NT = 8;
  var runsOf = function (y) { var o = [], i, s, q; for (i = 1; i < NT; i++) { s = y[i] > y[i - 1] ? 1 : y[i] < y[i - 1] ? -1 : 0; q = o[o.length - 1]; if (q && q.s === s) { q.to = y[i]; q.n += 1; } else o.push({ s: s, from: y[i - 1], to: y[i], n: 1, at: i - 1 }); } return o; };
  // does the line tell the story? '' when it does, or one short line that says what is missing
  var judge = function (r, y) {
    var w = PLACE[r.sketch], n = r.parts.length, o = runsOf(y), j, q, p, st = r.start;
    if (r.lead && o[0].s > 0 && o[0].from === 0 && r.parts[0].go === 0) o.shift(); else if (st != null && y[0] !== st && !(r.parts[0].max && y[0] > 0 && y[0] <= r.parts[0].max)) return 'At time 0 the story starts at “' + (st === 0 ? w.low : st === 4 ? w.top : 'slow') + '”. Start the line there.';
    if (o.length > n) for (j = 1; j < o.length - 1; j++) if (o[j].s === 0 && o[j].n === 1 && o[j - 1].s === o[j + 1].s && o.length > n) { o[j - 1].to = o[j + 1].to; o[j - 1].n += 1 + o[j + 1].n; o.splice(j, 2); j -= 1; }
    if (o.length === n + 1 && o[n].s === 0) o.pop();
    if (o.length > n) for (j = 1; j < o.length - 1; j++) if (o[j].s === 0 && o[j].n === 1 && o.length > n && !(r.parts[j] && r.parts[j].go === 0)) { o.splice(j, 1); j -= 1; }
    for (j = 0; j < n; j++) { p = r.parts[j]; q = o[j]; if (!q || q.s !== p.go) return (j ? 'Then ' : 'First, ') + w.w[p.go] + '. The line has to ' + (p.go > 0 ? 'go up' : p.go < 0 ? 'go down' : 'stay flat') + '.'; }
    if (o.length > n) return 'The story is over, but the line keeps moving.';
    for (j = 0; j < n; j++) { p = r.parts[j]; q = o[j]; if (p.to != null && q.to !== p.to) return 'Part ' + (j + 1) + ' ends at “' + (p.to === 0 ? w.low : w.top) + '”. Take the line all the way.'; if (p.max != null && q.to > p.max) return 'That is a fast crawl. Keep the flat part low.'; }
    for (j = 0; j < n; j++) { p = r.parts[j]; var sl = function (k) { return Math.abs(o[k].to - o[k].from) / o[k].n; }; if (p.faster != null && sl(j) <= sl(p.faster)) return 'Fast means steep. Make the fast part steeper than the slow one.'; if (p.slower != null && sl(j) >= sl(p.slower)) return 'Slow means a gentle slope. Give that part more time.'; }
    return '';
  };

  // one steady motion: step(k) runs with k from 0 to 1, then done(). A new touch stops it
  var run = function (X, ms, step, done) { if (fx.calm) { step(1); if (done) done(); return; } var t0 = null, mine = X.wave, tick = function (t) { if (!X.stage.el.isConnected || mine !== X.wave) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(tick); else if (done) done(); }; window.requestAnimationFrame(tick); };
  var YAY = ['Doug felt that. His face says nothing.', 'Doug kept his hat. A cousin got on.', 'Doug wants the photo. Any photo.', 'The whole gnome family is in line now.'];

  var HUSH = ['Doug says nothing. Doug is a gnome.', 'Doug would like the front seat. He has it.', 'You poked Doug. Doug forgives you.', 'Somewhere under that beard, Doug smiles.'];

  S.shell.add('coastergraph', function (spec) {
    return K.build('coastergraph', spec, {
      picks: ['🍿', '🍦', '🍭', '🥨', '🍩', '🥤'], pickKey: 'snacks', pickLabel: 'Give Doug this snack', lines: ['This is Doug. He tests the rides. Pick his snack.', 'Tap the wheel 3 times to wake up the fair.'], intro: 'Pick a snack for Doug. Then wake up the wheel.', hostLabel: 'The ride engineer', emoji: '🎢', done: 'The fair is open.', last: 'Last ride. No help this time.', askSize: 4, cheerAt: [76, 29],
      height: function (G) { return G.r.sketch ? 123 : 124; },
      read: function (o, nm) {
        var r, i;
        if (o.sketch) {
          r = { kind: 'sketch', sketch: o.sketch, ans: o.ans, trap: o.trap, parts: o.parts, bands: o.bands || [], start: o.start == null ? null : o.start, lead: !!o.lead }; if (!PLACE[o.sketch]) no(nm + ': `sketch` is one of ' + Object.keys(PLACE).join(', '));
          [['ans', o.ans], ['trap', o.trap]].forEach(function (a) { if (!Array.isArray(a[1]) || a[1].length !== NT || !a[1].every(function (v) { return v % 1 === 0 && v >= 0 && v <= 4; })) no(nm + ' needs `' + a[0] + '`, 8 levels from 0 to 4'); });
          if (!Array.isArray(o.parts) || o.parts.length < 2) no(nm + ' needs `parts`'); if (judge(r, o.ans)) no(nm + ': `ans` does not tell the story: ' + judge(r, o.ans)); if (!judge(r, o.trap)) no(nm + ': the `trap` tells the story too'); return r;
        }
        r = { kind: o.ride, ride: o.ride, start: o.start || 0, ans: o.ans, trap: o.trap, tiles: o.tiles, given: o.given || 0 }; if (!AXIS[o.ride]) no(nm + ' needs `ride` (speed or dist) or `sketch`'); if (!Array.isArray(o.ans) || o.ans.length < 3 || o.ans.length > 5 || !Array.isArray(o.trap) || o.trap.length !== o.ans.length || !Array.isArray(o.tiles)) no(nm + ' needs `ans` (3 to 5 pieces), a `trap` as long, and `tiles`'); r.n = o.ans.length;
        for (i = 0; i < r.n; i++) if (o.tiles.indexOf(o.ans[i]) < 0 || o.tiles.indexOf(o.trap[i]) < 0) no(nm + ': every piece of `ans` and `trap` must be in `tiles`'); for (i = 0; i < r.given; i++) if (o.ans[i] !== o.trap[i]) no(nm + ': the given pieces are the same in `ans` and `trap`');
        r.g = sim(r, r.ans); r.slip = sim(r, r.trap); if (Math.max.apply(null, r.g) > 3) no(nm + ': the graph must stay at 3 or lower'); if (same(r.g, r.slip)) no(nm + ': the trap makes the same graph'); return r;
      },
      data: function (G) { var r = G.r, a = [], i; if (r.sketch) { for (i = 0; i < NT; i++) a.push(null); return { y: a }; } for (i = 0; i < r.n; i++) a.push(i < r.given ? r.ans[i] : ''); return { p: a }; },
      say: function (G) { return G.r.sketch ? 'Slide a finger across the board to draw. Doug does what the line says.' : G.r.ride === 'speed' ? 'Drag a track piece under each part of the graph.' : 'Drag a move under each part of the graph.'; },
      ask: function (G) { return G.r.sketch ? 'Draw the graph of this story.' : G.r.ride === 'speed' ? 'Build a track with this speed graph.' : 'Make the car follow this distance graph.'; },
      action: function (G) { return G.r.sketch ? 'Play it' : 'Ride it'; },
      win: function (G) { var r = G.r; return r.sketch ? 'Your line tells the whole story.' : r.ride === 'speed' ? 'The graph shows speed, not hills. Up means faster.' : 'Up means leaving, flat means stopped, down means coming back.'; },
      why: function (G) { var r = G.r; return r.sketch ? PLACE[r.sketch].unit : r.ride === 'speed' ? 'That track looks like the graph. But the graph is speed, not a hill.' : 'Flat is not flat ground, and down is not downhill. Read the label: distance.'; },
      steps: function (G, slip) { var r = G.r, v = slip ? r.trap : r.ans; if (r.sketch) return v.map(function (l, i) { return { tap: 'c' + i + '_' + l }; }); return v.map(function (k, i) { return { drag: 't_' + k, to: 'slot' + i }; }).slice(r.given); },
      how: function (G) { var r = G.r; return r.sketch ? ['This line is a remote control. Doug does what it says.', { at: 3, say: 'Slide across the board. Up is ' + PLACE[r.sketch].up + '.' }, { at: 5, say: 'Flat means nothing changes.' }] : r.ride === 'speed' ? ['The board shows speed. Each box is one part of the ride.', { at: 1, say: 'Drag a piece under each part. The train does the rest.' }] : ['The board shows how far the car is from the station.', { at: 1, say: 'Drag a move under each part.' }]; },
      // the lesson: one line where the graph first goes up, stays flat or goes down, said while that piece lands (or that stretch is drawn)
      lesson: function (G) {
        var r = G.r, out = [], met = {}, k, w, W;
        if (r.sketch) { W = PLACE[r.sketch]; out.push('Higher on this board means ' + W.up + '.'); runsOf(r.ans).slice(0, r.parts.length).forEach(function (q, j) { var p = r.parts[j]; out.push({ at: q.at + 1, say: W.w[q.s].charAt(0).toUpperCase() + W.w[q.s].slice(1) + ': draw ' + (q.s > 0 ? 'up' : q.s < 0 ? 'down' : 'flat') + '.' + (p.faster != null ? ' Fast is steep.' : p.slower != null ? ' Slow is gentle.' : '') }); }); return out; }
        for (k = r.given; k < r.n; k++) { w = r.g[k + 1] - r.g[k]; if (met[w]) continue; met[w] = true; out.push({ at: k - r.given, say: (out.length ? '' : r.ride === 'speed' ? 'The line is speed, not a hill. ' : 'The line is distance from the station. ') + 'Part ' + (k + 1) + (w > 0 ? ' goes up: ' : w < 0 ? ' goes down: ' : ' is flat: ') + TEACH[r.ride][w] }); } return out;
      },
      check: function (r, d) { return r.sketch ? full(d.y) && !judge(r, d.y) : full(d.p) && same(sim(r, d.p), r.g); },
      trap: function (r, d) { return r.sketch ? same(d.y, r.trap) : full(d.p) && same(sim(r, d.p), r.slip); },
      ready: function (r, d) { return full(d.p || d.y); },
      scene: function (X) { return X.r.sketch ? sketch(X) : ride(X); }
    });
  });
  var full = function (a) { return a.every(function (v) { return v !== null && v !== ''; }); };

  // what both kinds share: the opening picture (Doug and a dark wheel) and the lights that come on round by round
  var opening = function (X) {
    var taps = 0, st = X.stage;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 66, h: 62, x: 50, y: 60, label: 'The big wheel', hand: [64, 66], onTap: function (n) { taps = n; fx.boom(st, 'spark', 50, 56, { n: 14 + n * 8, colors: ['#fff3b0', GOLD, CORAL, MINT] }); if (n === 3) fx.boom(st, 'firework', 50, 44, { colors: [GOLD, CORAL, '#ffffff'] }); } });
    return function () { var s = P.glow(50, 58, 46, GOLD, 0.08 + taps * 0.17) + wheel(50, 58, 25, taps / 3, 30 - taps * 6), i; for (i = 0; i < 3; i++) if (i < taps) s += D.circ(12 + i * 38, 98 - (i % 2) * 2, 2.4, GOLD, 'opacity=".4"'); s += D.rect(0, 95.5, 100, 30, '#0f2560') + P.tent(14, 97, 1, '#e0384d') + P.tent(86, 97, 1.05, '#1c8f7a'); return s + gnome(50, 98, 1.5, HATS[0], X.step() === 1 ? -8 : 0) + (X.step() === 1 ? D.pic(X.pick(), 57.4, 90, 7) : ''); };
  };
  var park = function (n, y) { // what is lit at the back after n wins
    var s = '<g opacity=".8">' + wheel(83, y - 15, 11.5, n > 0 ? 1 : 0, 70) + '</g>' + '<g opacity="' + (n > 1 ? 1 : 0.35) + '">' + P.tent(9, y + 1, 0.78, '#e0384d') + '</g>'; if (n > 2) s += '<g opacity=".95">' + P.tent(64, y + 1, 0.55, '#1c8f7a') + '</g>';
    if (n > 3) s += P.bunting(0, y - 25, 40, 8, [CORAL, GOLD, MINT, '#ffffff']); return s;
  };

  // ==================================================================== build a ride for a graph
  var ride = function (X) {
    var r = X.r, d = X.d, st = X.stage, A = AXIS[r.ride], n = r.n, first = opening(X), B = K.view(X, 0, 24, 100, 82, 3, true), M = K.view(X, 0, 24, 100, 82, 5, true);
    var x0 = 16.5, cw = 77 / n, yb = 56, U = 17.5 / (Math.max.apply(null, r.g) + 0.45), cap = Math.max.apply(null, r.g) + 0.55, GY = 100, now = null, off = -1, hush = -1;
    var px = function (t) { return x0 + t * cw; }, py = function (v) { return yb - v * U; };
    var geo = function () {
      var p = d.p, g = sim(r, p), m = g.length - 1, k, i, pts = [], X0 = [19], h = [0], L = [], u, uh, lo, hi, y;
      if (r.ride === 'speed') {
        var sum = function (q, a) { var t = 0, j; for (j = 1; j < q.length; j++) t += Math.max(0.5, (q[j] + q[j - 1]) / 2); return t + a; };
        u = 74 / Math.max(sum(r.g, 0), sum(g, n - m)); for (k = 0; k < m; k++) { L[k] = Math.max(0.5, (g[k] + g[k + 1]) / 2); X0.push(X0[k] + L[k] * u); h.push(h[k] + KIND[p[k]].h * L[k]); }
        lo = Math.min.apply(null, h); hi = Math.max.apply(null, h); uh = Math.min(8, 17 / Math.max(1.3, hi - lo));
      } else {
        var far = Math.max(Math.max.apply(null, r.g) + 1, Math.max.apply(null, g)); u = 74 / far; X0 = [17]; var deep = [0], top = 0; for (k = 0; k < m; k++) if (g[k + 1] > top) { deep.push(deep[top] + KIND[p[k]].h); top = g[k + 1]; } while (top < far) { deep.push(deep[top]); top += 1; } h = deep; for (k = 1; k <= far; k++) X0.push(X0[0] + k * u); m = far; lo = Math.min.apply(null, h); hi = 0; uh = Math.min(6, 13 / Math.max(1.3, hi - lo));
      }
      y = function (v) { return (r.ride === 'speed' ? 96 : 90) - (v - lo) * uh; };
      for (i = -4; i < X0[0]; i += 1.5) pts.push([i, y(h[0])]);
      for (k = 0; k < m; k++) for (i = 0; i < 16; i++) pts.push([X0[k] + (X0[k + 1] - X0[k]) * i / 16, y(h[k] + (h[k + 1] - h[k]) * i / 16)]);
      pts.push([X0[m], y(h[m])]); var whole = r.ride === 'dist' || full(p); if (whole) for (i = X0[m] + 1.5; i < 106; i += 1.5) pts.push([i, y(h[m])]);
      var sm = pts.map(function (q, j) { var a = 0, c = 0, e; for (e = -4; e <= 4; e++) if (pts[j + e]) { a += pts[j + e][1]; c += 1; } return [q[0], j < 4 ? q[1] : a / c]; });
      var at = function (x) { var j = 0; while (j < sm.length - 2 && sm[j + 1][0] < x) j += 1; var a = sm[j], b = sm[j + 1] || a, f = clamp((x - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1); return [x, a[1] + (b[1] - a[1]) * f]; };
      // where the front car is at time t, and the number the graph shows then
      var val = function (t) { var j = clamp(Math.floor(t), 0, g.length - 2), f = clamp(t - j, 0, 1); return g.length < 2 ? g[0] : g[j] + (g[j + 1] - g[j]) * f; };
      var pos = function (t) { if (r.ride === 'dist') return X0[0] + val(t) * u; var j = clamp(Math.floor(t), 0, g.length - 2), f = clamp(t - j, 0, 1), a = g[j], b = g[j + 1]; return g.length < 2 ? X0[0] : X0[j] + L[j] * u * (a + b ? (a * f + (b - a) * f * f / 2) / ((a + b) / 2) : 0); };
      return { g: g, X0: X0, pts: sm, at: at, val: val, pos: pos, whole: whole, base: y(h[0]) };
    };
    var i;
    var zs = {}; for (i = r.given; i < n; i++) zs[i] = st.zone({ id: 'slot' + i, x: px(i) + 0.6, y: 26, w: cw - 1.2, h: 47, look: 'ghost', layout: 'free', showLabel: false, label: 'Part ' + (i + 1) + ' of the ride', accepts: 'piece', z: 6, onDrop: function (sp, z) { var j = +z.id.slice(4); if (X.won() || !X.started()) { sp.home(); return; } X.wave += 1; now = null; off = -1; d.p[j] = sp.id.slice(2); d.moved = true; sp.home(); sound('chop'); fx.boom(st, 'dust', px(j + 0.5), 71, { n: 8, colors: ['#fff3d6', '#c9d8ff'] }); X.say(X.askFor()); X.draw(); } });
    for (i in zs) (function (z) { X.g({ hide: function () { z.el.style.display = 'none'; }, show: function () { z.el.style.display = ''; } }); })(zs[i]);
    var tw = Math.min(27, 94 / r.tiles.length - 1.8), tx = function (j) { return 50 + (j - (r.tiles.length - 1) / 2) * (tw + 1.8); };
    r.tiles.forEach(function (k, j) { X.g(st.sprite({ id: 't_' + k, html: '<svg viewBox="0 0 ' + tw + ' 14" style="width:100%;height:100%;overflow:visible">' + card(k, 0, 0, tw, 13) + '</svg>', w: tw, h: 14, x: tx(j), y: r.ride === 'speed' ? 112 : 114, z: 12, drag: true, kind: 'piece', label: KIND[k].t })).el.style.transition = 'none'; });

    K.hot(X, 'doug', 50, 87, 94, 22, 'Doug and the ride', function () { hush += 1; sound('toot'); X.say(HUSH[hush % HUSH.length]); fx.boom(st, 'star', geo().pos(0), 80, { n: 8, colors: [GOLD, '#ffffff'] }); X.later(1900, function () { X.say(X.askFor()); }); });
    var board = function (G) {
      var done = X.won() && !now, s = marquee(2.5, 24.6, 95, 36, done), k, show = X.teach >= 2 || X.help; s += K.txt(6.4, 31, A.name, 3.7, A.c, 'start') + K.txt(94, 58.300, 'time →', 2.900, '#b9c6f2', 'end') + K.txt(15, 40.6, A.top, 2.900, '#b9c6f2', 'end') + K.txt(15, yb + 0.8, A.low, 2.900, '#b9c6f2', 'end');
      for (k = 0; k < n; k++) { if (k % 2) s += D.rect(px(k), 33, cw, yb - 33, 'rgba(255,255,255,.055)'); if (k === off) s += D.rect(px(k), 33, cw, yb - 33, '#ff9d66', 0.6, 'opacity=".3" class="k-glow"'); if (show || done) { var w = r.g[k + 1] - r.g[k]; s += K.txt(px(k + 0.5), 36, done ? WORD[w] : A.see[w], Math.min(3.100, cw * 0.142), done ? '#ffffff' : '#dfe7ff'); } }
      s += D.line(x0, 34, x0, yb, '#8ea2e6', 0.5) + D.line(x0, yb, 94, yb, '#8ea2e6', 0.5); for (k = 1; k < cap; k++) s += D.line(x0, py(k), 93.5, py(k), 'rgba(255,255,255,.12)', 0.25);
      var t = r.g.map(function (v, j) { return [px(j), py(v)]; }); s += tube(t, A.c, 1.5); t.forEach(function (q) { s += D.circ(q[0], q[1], 1.05, '#ffffff'); });
      for (k = 0; k < n; k++) { var x = px(k) + 0.9, q = d.p[k]; if (q) s += card(q, x, 62, cw - 1.8, 10.8, '', k < r.given ? '#cfd8f5' : CREAM); else s += D.rect(x, 62, cw - 1.8, 10.8, 'rgba(10,18,56,.6)', 1.8, 'stroke="' + GOLD + '" stroke-width=".5" stroke-dasharray="1.6 1.2"') + K.txt(x + cw / 2 - 0.9, 69, k + 1, 4.6, GOLD); }
      return s;
    };
    var place = function (G) {
      var s = '<g transform="translate(0 ' + (r.ride === 'speed' ? 0 : -3) + ')">' + park(X.index + (X.won() ? 1 : 0), GY - 1) + '</g>', gy = r.ride === 'speed' ? GY : 94, k; s += D.rect(0, gy, 100, 26, '#0c1d4d') + D.rect(0, gy, 100, 0.7, '#3b62c8') + rails(G.pts, gy, CORAL);
      s += D.rect(2, G.base + 1.8, 15, gy - G.base - 1.8, '#1b3384', 0.8) + D.rect(1, G.base + 1.4, 17, 1.500, GOLD, 0.6);
      if (r.ride === 'speed') { if (!G.whole) { var e = G.pts[G.pts.length - 1]; s += D.line(e[0] + 5.500, e[1], 99, e[1], '#ffffff', 0.7, 'stroke-dasharray="1.600 1.600" opacity=".55"') + D.circ(e[0] + 2.800, e[1], 2.900, GOLD, 'class="k-glow"') + K.txt(e[0] + 2.800, e[1] + 1.500, '?', 4.200, NAVY); } }
      else { s += D.rect(1.600, gy + 1.200, 12.400, 4.600, NAVY, 1.2, 'stroke="' + MINT + '" stroke-width=".3"') + K.txt(7.800, gy + 4.500, 'station', 2.900, MINT); for (k = 0; k < G.X0.length; k++) s += D.line(G.X0[k], gy + 1.200, G.X0[k], gy + 3.800, '#b9c6f2', 0.4) + K.txt(G.X0[k], gy + 9.200, k * 10 + ' m', 2.900, '#b9c6f2'); }
      return s;
    };
    var tag = function (x, y, t, c) { var w = t.length * 1.900 + 3; x = clamp(x, w / 2 + 1, 99 - w / 2); return D.rect(x - w / 2, y - 2.700, w, 5.2, NAVY, 1.4, 'stroke="' + c + '" stroke-width=".4"') + K.txt(x, y + 1.250, t, 3.500, '#ffffff'); };
    var train = function (G) {
      var t = now ? now.t : X.won() ? n : 0, v = G.val(t), x = G.pos(t), s = '', k, moving = !!now, m = r.ride === 'speed' ? 3 : 1, who = Math.min(3, X.index + 1), a = 0, top = 0;
      var j0 = clamp(Math.floor(t), 0, G.g.length - 2), dir = r.ride === 'dist' && moving && G.g.length > 1 ? G.g[j0 + 1] - G.g[j0] : 1, wind = r.ride === 'speed' ? (moving ? v * 15 : 0) : moving ? dir * 14 : 0;
      for (k = m - 1; k >= 0; k--) { var xx = x - k * 6.300; if (xx < -4) continue; var q = G.at(xx), l = G.at(xx - 1.500), e = G.at(xx + 1.500); a = Math.atan2(e[1] - l[1], 3) * 57.3; if (!k) top = q[1]; s += car(xx, q[1] - 0.5, a, [CORAL, GOLD, MINT][k] === CORAL ? '#ff7a4d' : [CORAL, GOLD, MINT][k], (m === 1 || k < who ? gnome(0, -2.300, 0.62, HATS[k], -wind) : '') + (!k ? D.pic(X.pick(), 3.400, -5.600, 3.300) : '')); }
      if (moving && r.ride === 'speed' && v > 1.4) for (k = 0; k < Math.round(v * 2); k++) s += D.line(x - 17 - (k * 7 % 9), top - 11 + k * 1.900, x - 21 - (k * 7 % 9) - v * 2, top - 11 + k * 1.900, '#ffffff', 0.4, 'opacity=".55"');
      if (r.ride === 'dist') { s += D.rect(G.X0[0], 95.500, Math.max(0, x - G.X0[0]), 1.900, MINT, 0.6); if (x - G.X0[0] > 0.5) s += D.line(x, 95.5, x, top, MINT, 0.35, 'stroke-dasharray=".9 .8"'); if (moving && !dir) s += D.pic('📸', x + 9, top - 8, 6); }
      if (moving) { s += tag(x - (r.ride === 'speed' ? 4 : 0), Math.max(76.500, top - 13.500), r.ride === 'speed' ? Math.round(v * 20) + ' mph' : Math.round(v * 10) + ' m', A.c); }
      // the ride draws its own graph
      if (now || off >= 0) { var tt = now ? now.t : n, pts = [], j; for (j = 0; j <= Math.floor(tt) && j < G.g.length; j++) pts.push([px(j), py(Math.min(cap, G.g[j]))]); if (tt % 1) pts.push([px(tt), py(Math.min(cap, G.val(tt)))]); if (pts.length > 1) s += tube(pts, off >= 0 ? '#ff9d66' : '#ffffff', 0.95, 'stroke-dasharray="' + (off >= 0 ? '2.2 1.6' : 'none') + '"'); var z = pts[pts.length - 1]; if (now) s += D.circ(z[0], z[1], 2.300, '#ffffff', 'opacity=".35"') + D.circ(z[0], z[1], 1.300, '#ffffff'); }
      return s;
    };
    var miss1 = function () { var g = sim(r, d.p), k; for (k = 0; k < n; k++) if (g[k + 1] !== r.g[k + 1]) return k; return n - 1; };
    var go = function (after) { off = -1; now = { t: 0 }; var shown = -1; run(X, n * 950, function (k) { now = { t: k * n }; var j = Math.min(n - 1, Math.floor(now.t)); if (j !== shown) { shown = j; sound(d.p[j] === 'climb' ? 'tick' : d.p[j] === 'stop' ? 'ding' : 'pop'); } M.set(train(geo())); }, function () { now = null; after(); X.draw(); }); };
    return {
      draw: function () { var G; if (!X.started()) { B.set(first()); M.set(''); return; } G = geo(); B.set(place(G) + board(G)); M.set(train(G)); },
      point: function () { var j; for (j = 0; j < n; j++) if (!d.p[j]) break; if (X.help) { if (j < n || off < 0) return null; return [px(off + 0.5), 67]; } if (X.teach < 1 || j === n || (X.teach === 1 && d.moved)) return null; return [tx(r.tiles.indexOf(r.ans[j])), 115]; },
      miss: function () { var k = miss1(), g = sim(r, d.p), w = r.g[k + 1] - r.g[k], got = g[k + 1] - g[k], shape = same(g, r.slip); go(function () { off = k; sound('no'); fx.shake(st, 0.8); X.say(g.indexOf(0, 1) > 0 && r.ride === 'speed' && g[n] === 0 && r.g[n] > 0 ? 'Stuck on the hill. Doug is fine with it. The graph is not.' : shape && r.ride === 'speed' ? 'You built the shape of the graph. Look what the speed did.' : 'Part ' + (k + 1) + ': ' + SAYS[w] + ', but ' + (w === got ? 'yours does not match' : A.did[got]) + '.'); }); if (fx.calm) X.say('Part ' + (k + 1) + ': ' + SAYS[w] + ', but ' + A.did[got] + '.'); else X.say(r.ride === 'speed' ? 'Off it goes. Watch the speed line.' : 'Off it goes. Watch the distance line.'); },
      win: function () { X.say('It matches. Hands up, Doug.'); go(function () { fx.boom(st, 'confetti', 50, 66, { n: 44, colors: [CORAL, GOLD, MINT, '#ffffff'] }); fx.boom(st, 'spark', 80, 80, { n: 26 }); X.say(X.index === X.total - 1 ? 'Every light is on. Doug did not blink once.' : YAY[X.index % 4]); }); if (X.index === X.total - 1) fx.finale(X, [CORAL, GOLD, MINT, '#ffffff']); }
    };
  };

  // ==================================================================== sketch the graph of a story
  var sketch = function (X) {
    var r = X.r, d = X.d, st = X.stage, W = PLACE[r.sketch], first = opening(X), B = K.view(X, 0, 24, 100, 92, 3, true), M = K.view(X, 0, 24, 100, 92, 5, true), dx = 10.6, x0 = 20.2, yb = 103.8, U = 9.6, now = null, last = null, frame = false, i, l;
    var px = function (t) { return x0 + t * dx; }, py = function (v) { return yb - v * U; }, live = function () { return X.started() && !X.won(); };
    var put = function (c, v) { d.y[c] = v; d.moved = true; now = null; frame = false; last = c; };
    for (i = 0; i < NT; i++) for (l = 0; l < 5; l++) (function (c, v) { K.hot(X, 'c' + c + '_' + v, px(c), py(v), dx - 0.3, U, 'Time ' + c + ', level ' + v, function () { put(c, v); sound('tick'); }); })(i, l);
    X.key('wipe', 'Wipe the board', 50, 46, false, 'Wipe the board', function () { for (var k = 0; k < NT; k++) d.y[k] = null; d.moved = false; now = null; last = null; frame = false; sound('chop'); }, 3.900, 117.400, 9.6);
    // a finger draws a real line: each time gets the height of the line right over its dot, and the nearest sample wins until the dot is crossed
    var pen = null, was = null, best = {}, lev = function (y) { return clamp(Math.round((yb - y) / U), 0, 4); };
    K.touch(st, { x: x0 - dx / 2, y: py(4) - U / 2, w: dx * NT, h: U * 5, z: 11, on: live, start: function () { was = null; best = {}; }, value: function () { return -1; }, want: function (a, b) { pen = [a, b]; return 1; }, set: function () {
      var c = clamp(Math.round((pen[0] - x0) / dx), 0, NT - 1), k, off = Math.abs(pen[0] - px(c)), old = d.y.join();
      if (was && was[0] !== pen[0]) for (k = 0; k < NT; k++) if ((px(k) - was[0]) * (px(k) - pen[0]) <= 0) { d.y[k] = lev(was[1] + (pen[1] - was[1]) * (px(k) - was[0]) / (pen[0] - was[0])); best[k] = 0; }
      if (best[c] == null || (off <= best[c] && best[c] > 0)) { d.y[c] = lev(pen[1]); best[c] = off; } was = pen; last = c; now = null; frame = false; d.moved = true; if (d.y.join() === old) return; X.wave += 1; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });

    // the place on top: it always shows the level of the line at one time
    var hillAt = function (x) { return 39 + 10.5 * (0.5 - 0.5 * Math.cos(clamp((x - 16) / 70, 0, 1) * Math.PI)); };
    var track = function () { var o = [], x; for (x = -2; x <= 102; x += 2) o.push([x, r.sketch === 'flat' ? 49 : 50 - 17 * Math.exp(-Math.pow((x - 40) / 13, 2))]); return o; };
    var tag = function (x, y, t, c) { var w = t.length * 1.850 + 3; x = clamp(x, w / 2 + 1, 99 - w / 2); return D.rect(x - w / 2, y - 2.500, w, 5, NAVY, 1.3, 'stroke="' + c + '" stroke-width=".4"') + K.txt(x, y + 1.200, t, 3.300, '#ffffff'); };
    var scene = function (v, t, dir) {
      var s = '', x, y, k, q, hop = dir && !fx.calm ? Math.abs(Math.sin(t * Math.PI * 2)) * 2 : 0, me = function (a, b, sc, tilt) { return gnome(a, b, sc, HATS[0], tilt) + D.pic(X.pick(), a + 4.700 * sc, b - 4 * sc, 4.400 * sc); };
      if (r.sketch === 'walk') {
        var g = P.grad(['#2f8a5f', '#123d4a']), dd = 'M0 39L14 39'; for (k = 16; k <= 86; k += 2) dd += 'L' + k + ' ' + hillAt(k).toFixed(2); s += g.def + D.path(dd + 'L100 49.500V56H0Z', g.url) + P.pine(27, hillAt(27), 0.55, '#1f6f5a') + P.pine(55, hillAt(55) + 0.5, 0.6, '#1f6f5a') + P.lamp(41, hillAt(41), 0.55) + P.tent(90, 50, 0.95, '#ff7a4d') + P.plank(90, 52.300, 16, 4, 'churros', 3);
        s += D.path('M2.500 39v-8h9v8', 'none', 'stroke="' + GOLD + '" stroke-width="1.300"') + P.plank(7, 31.200, 12, 4, 'gate', 3); x = 15 + v * 17.200; y = hillAt(x) - hop; s += D.rect(15, 53.400, Math.max(0, x - 15), 1.500, W.c, 0.5) + D.line(x, y, x, 53.400, W.c, 0.3, 'stroke-dasharray=".8 .8"') + me(x, y, 0.95, -dir * 12);
      }
      if (r.sketch === 'tank') {
        y = 52.500 - v / 4 * 20; s += D.rect(0, 52.500, 100, 4, '#0c1d4d') + D.rect(31, 28.500, 38, 24, 'rgba(255,255,255,.12)', 1.4, 'stroke="#ffffff" stroke-width=".7"') + (v > 0.05 ? P.water(31.500, y, 37, 52.300 - y, '#2f9be0') : '') + D.rect(66, 32.500, 3, 0.4, '#fff') + K.txt(71.500, 33.600, 'full', 3, '#ffffff', 'start') + K.txt(71.500, 52, 'empty', 3, '#ffffff', 'start');
        s += D.path('M10 52v-24q0 -2.600 2.600 -2.600h22q2.400 0 2.400 2.600v1.800', 'none', 'stroke="#c9d4ff" stroke-width="2"') + D.circ(10, 40, 2.300, CORAL) + (dir > 0 ? D.rect(36, 30.500, 2, Math.max(0, y - 30.500), '#8fd0ff', 0.6) : '') + (dir < 0 ? D.path('M69 51q9 -1 13 4', 'none', 'stroke="#8fd0ff" stroke-width="2"') + D.path('M69 50q12 -2 17 5', 'none', 'stroke="#8fd0ff" stroke-width=".8"') : D.circ(69.300, 50.500, 1.300, CORAL)); s += me(52, Math.min(51.500, y + 1.400), 0.85, 0) + D.path('M46 ' + (Math.min(51.500, y + 1) - 0.6) + 'q6 2.600 12 0', 'none', 'stroke="' + GOLD + '" stroke-width="1.900"'); s += D.rect(27.500, y, 1.500, 52.500 - y, W.c, 0.5);
      }
      if (r.sketch === 'tower') {
        y = 51.500 - v / 4 * 17; s += D.rect(0, 52.500, 100, 4, '#0c1d4d') + D.rect(46, 25.500, 8, 27, '#24409a', 0.6); for (k = 0; k < 6; k++) s += D.path('M46.500 ' + (30 + k * 4.200) + 'l7 -4M53.500 ' + (30 + k * 4.200) + 'l-7 -4', 'none', 'stroke="#8ea2e6" stroke-width=".4"') + D.circ(46, 27 + k * 4.600, 0.6, '#fff3b0') + D.circ(54, 27 + k * 4.600, 0.6, '#fff3b0');
        s += gnome(43, y, 0.66, HATS[1], dir < 0 ? 0 : 0) + gnome(57, y, 0.66, HATS[2], 0) + me(50, y, 0.8, 0) + D.rect(38, y - 0.2, 24, 1.800, CORAL, 0.8) + D.rect(33, y, 1.500, 52.500 - y, W.c, 0.5) + P.tent(16, 53, 0.8, '#1c8f7a') + P.tent(84, 53, 0.8, '#e0384d') + K.txt(66, 33, '', 3, '#fff');
      }
      if (r.sketch === 'hill' || r.sketch === 'flat') {
        q = track(); s += '<g opacity=".7">' + wheel(16, 38, 9, 1, 70) + '</g>' + D.rect(0, 52.500, 100, 4, '#0c1d4d') + rails(q, 52.500, CORAL); var at = function (a) { var j = clamp(Math.round((a + 2) / 2), 1, q.length - 2); return [a, q[j][1] + (q[j + 1][1] - q[j][1]) * ((a + 2) / 2 - j), Math.atan2(q[j + 1][1] - q[j - 1][1], 4) * 57.3]; }; x = t; for (k = 2; k >= 0; k--) { var e = at(x - k * 6.300); s += car(e[0], e[1] - 0.5, e[2], ['#ff7a4d', GOLD, MINT][k], gnome(0, -2.300, 0.62, HATS[k], -v * 13) + (k ? '' : D.pic(X.pick(), 3.400, -5.600, 3.300))); } if (v > 1.5) for (k = 0; k < v * 2; k++) s += D.line(x - 18 - k * 7 % 9, e[1] - 6 + k * 1.500, x - 22 - k * 7 % 9 - v * 2, e[1] - 6 + k * 1.500, '#ffffff', 0.4, 'opacity=".6"');
        var an = (-120 + v * 60) * Math.PI / 180; s += D.circ(87, 35, 8.400, CREAM) + D.circ(87, 35, 7.200, NAVY); for (k = 0; k < 5; k++) { var b = (-120 + k * 60) * Math.PI / 180; s += D.line(87 + Math.sin(b) * 5.200, 35 - Math.cos(b) * 5.200, 87 + Math.sin(b) * 6.600, 35 - Math.cos(b) * 6.600, W.c, 0.6); } s += D.line(87, 35, 87 + Math.sin(an) * 5.300, 35 - Math.cos(an) * 5.300, CORAL, 1.100) + D.circ(87, 35, 1.100, CREAM) + K.txt(87, 41, Math.round(v * 20), 3.200, '#ffffff');
      }
      return s;
    };
    // where the train of a speed story is at time t: by the story while you draw, by your own speeds when it plays
    var spot = function (t, mine) { var a = 16, b = 92, k, sum = 0, at = 0, f = Math.floor(t), y = d.y; if (!mine) return a + (b - a) * (r.sketch === 'flat' ? t / 7 : t < 4 ? 0.32 * t / 4 : 0.32 + 0.68 * Math.pow((t - 4) / 3, 0.9)); for (k = 0; k < NT - 1; k++) { var e = (y[k] + y[k + 1]) / 2; sum += e; if (k < f) at += e; } if (f < NT - 1) at += y[f] * (t - f) + (y[f + 1] - y[f]) * (t - f) * (t - f) / 2; return sum ? a + (b - a) * at / sum : a; };
    var val = function (t) { var f = clamp(Math.floor(t), 0, NT - 2), a = d.y[f], b = d.y[f + 1]; if (a == null) return b == null ? 0 : b; return b == null ? a : a + (b - a) * clamp(t - f, 0, 1); };
    var board = function () {
      var done = X.won() && !now, s = marquee(2.5, 55.800, 95, 55.200, done), k, j, show = (X.teach >= 1 || X.help) && r.bands.length; s += K.txt(6.400, 61.300, W.name, 3.600, W.c, 'start') + K.txt(18.800, 108.100, 'time →', 2.900, '#b9c6f2', 'end') + K.txt(18.800, py(4) + 1, W.top, 2.900, '#dfe7ff', 'end') + K.txt(18.800, yb + 0.6, W.low, 2.900, '#dfe7ff', 'end');
      if (show) r.bands.forEach(function (b, q) { s += D.rect(px(b[0]) + 0.5, py(4) - 0.5, px(b[1]) - px(b[0]) - 1, yb - py(4) + 0.5, q % 2 ? 'rgba(255,255,255,.10)' : 'rgba(143,208,255,.13)', 1) + K.txt((px(b[0]) + px(b[1])) / 2, 108.100, b[2], Math.min(3.200, (b[1] - b[0]) * dx / b[2].length * 1.500), '#ffffff'); });
      for (k = 0; k < NT; k++) { s += D.line(px(k), py(4), px(k), yb, 'rgba(255,255,255,.09)', 0.25); for (j = 0; j < 5; j++) s += D.circ(px(k), py(j), 0.62, '#8ea2e6', 'opacity=".8"'); }
      s += D.line(x0, py(4) - 1.500, x0, yb, '#8ea2e6', 0.5) + D.line(x0, yb, 95, yb, '#8ea2e6', 0.5);
      if (X.teach >= 2 && !X.won()) s += D.path(r.ans.map(function (v, q) { return (q ? 'L' : 'M') + px(q) + ' ' + py(v); }).join(''), 'none', 'stroke="#ffffff" stroke-width=".7" stroke-dasharray="1.400 1.700" opacity=".6"');
      if (!d.moved && !done && X.teach < 2) s += '<g class="k-glow" opacity=".7">' + D.path('M' + px(1.300) + ' ' + (py(1.500)) + 'q9 -9 18 -2t20 -5', 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.600 1.900"') + D.arrow(px(4.900), py(2.300), px(5.300), py(2.520), '#ffffff', 0.8) + K.txt(px(3.300), py(1) + 1, 'draw here', 4, '#ffffff') + '</g>';
      if (frame) s += painting();
      var seg = [], c = frame ? CREAM : W.c; for (k = 0; k <= NT; k++) { if (k < NT && d.y[k] != null) { seg.push([px(k), py(d.y[k])]); continue; } if (seg.length > 1) s += tube(seg, c, 1.700); seg.forEach(function (q) { s += D.circ(q[0], q[1], 1.350, '#ffffff'); }); seg = []; }
      if (d.moved && !full(d.y) && !X.won()) for (k = 0; k < NT; k++) if (d.y[k] == null) { s += D.rect(px(k) - 2.200, py(4), 4.400, yb - py(4), GOLD, 1, 'opacity=".2" class="k-glow"'); break; }
      return s;
    };
    // the slip on show: the line as a painting, with a gold frame and a brass plate
    var painting = function () {
      var a = d.y.map(function (v, k) { return [px(k), py(v)]; }), hill = /Hill|Floor/.test(W.art), g = P.grad(hill ? ['#8ed66f', '#2f8a5f'] : ['#ff9d76', '#b5473c']), sk = P.grad(['#7fc7f2', '#fdf0cf']), s = g.def + sk.def + D.rect(4.600, 57.900, 90.800, 51, sk.url, 1) + P.sun(84, 68, 3.600), k, x, y;
      s += D.path('M' + a.map(function (q) { return q[0] + ' ' + q[1]; }).join('L') + 'L' + (hill ? '95.400 ' + a[NT - 1][1] + 'V109H4.600V' + a[0][1] : px(7) + ' 109H' + px(0)) + 'Z', g.url); for (k = 0; k < 7; k++) { x = px(k + 0.5); y = (a[k][1] + a[k + 1][1]) / 2; if (hill) { if (k % 2) s += P.tree(x, y + 1, 0.55); } else for (; y + 5 < 105; y += 9) s += D.rect(x - 1.700, y + 2, 3.400, 4.200, '#ffe9a8', 0.4); }
      s += D.rect(3.300, 56.600, 93.400, 53.600, 'none', 1.6, 'stroke="#e0a92e" stroke-width="3.200"') + D.rect(5, 58.300, 90, 50.200, 'none', 1, 'stroke="#fff0b8" stroke-width=".6"') + D.rect(27, 106.200, 46, 6, '#e8bd4d', 1, 'stroke="#8f6410" stroke-width=".4"') + K.txt(50, 110.300, '“' + W.art + '”, finger on glass', 2.900, '#4a3206'); return s;
    };
    var top = function () { // the stage above the board: Doug and the thing the graph measures
      var t = now ? now.t : last == null ? (X.won() ? 7 : 0) : last, v = now ? val(t) : last == null ? (d.y[0] == null ? (r.start || 0) : d.y[X.won() ? 7 : 0]) : d.y[last] == null ? 0 : d.y[last], f = clamp(Math.floor(t), 0, 6), a = now ? d.y[f] : last && d.y[last - 1] != null ? d.y[last - 1] : null, b = now ? d.y[f + 1] : last == null ? null : d.y[last], dir = a == null || b == null || X.won() && !now ? 0 : b > a ? 1 : b < a ? -1 : 0;
      return scene(v, /hill|flat/.test(r.sketch) ? spot(t, !!now || X.won()) : t, dir) + (now ? D.line(px(t), py(4) - 1, px(t), yb, '#ffffff', 0.5) + D.circ(px(t), py(v), 2.700, '#ffffff', 'opacity=".35"') + D.circ(px(t), py(v), 1.700, '#ffffff') : '');
    };
    var go = function (after) { last = null; now = { t: 0 }; var f0 = -1; run(X, 4200, function (k) { now = { t: k * 7 }; var f = Math.floor(now.t); if (f !== f0 && f < 7) { f0 = f; sound(d.y[f + 1] === d.y[f] ? 'tick' : 'pop'); } M.set(top()); }, function () { now = null; after(); X.draw(); }); };
    return {
      draw: function () { if (!X.started()) { B.set(first()); M.set(''); return; } B.set(board()); M.set(top()); },
      point: function () { if (X.help || X.teach < 1) return null; for (var k = 0; k < NT; k++) if (d.y[k] == null) return X.teach > 1 ? [px(k), py(r.ans[k]) + 1] : k ? null : [px(0), py(r.ans[0]) + 1]; return null; },
      miss: function () { var slip = same(d.y, r.trap), m = judge(r, d.y); frame = slip; X.say(slip ? 'A fine painting of ' + W.art.toLowerCase() + '. But this is a graph.' : m); fx.boom(st, slip ? 'star' : 'smoke', 50, 60, { n: 12 }); go(function () { X.say(slip ? W.unit : m); }); },
      win: function () { X.say('Watch it play. Doug follows your line.'); go(function () { fx.boom(st, 'confetti', 50, 58, { n: 46, colors: [CORAL, GOLD, MINT, '#ffffff'] }); X.say(X.index === X.total - 1 ? 'Every light is on. Doug did not blink once.' : ['Nobody saw Doug move. The graph did.', 'Doug is damp. Doug is happy. Probably.', 'Doug held on with no hands. He has no choice.', 'Doug says the view is fine.'][X.index % 4]); }); if (X.index === X.total - 1) fx.finale(X, [CORAL, GOLD, MINT, '#ffffff']); }
    };
  };
})();
