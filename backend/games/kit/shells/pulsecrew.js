/* Sidekick game shell: pulsecrew. Pulse Crew, a concert light show (grades 6 to 8). It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   New way to play: DRAW THE WIRE. The stage is seen from above, one square is one meter. The child draws a winding light strip from a plug to a lamp.
   Then a pulse races along it in real time, at its own speed, and the lamp fires when the pulse gets there. It has to be exactly on the drop.
   So the strip must be speed × beats long. Two strips for two speeds have two different lengths, and equal strips do NOT land together.
     drop: 5, lamps: [{ from: [1, 5], to: [6, 3], go: 6, in: 2, trap: 9 }], blocks: [[4, 4]]
        go and in: the pulse goes 6 m in 2 beats (numbers, or fractions such as '1/2'). The strip has to be 6 ÷ 2 × 5 = 15 m.
        trap: the length a child with the known slip would draw (first lamp only). Same odd or even as the answer, or no path has that length.
     drop: 1, lamps: [{ from: [4, 3], to: [6, 3], go: 2, in: '1/4', trap: 2 }]
        the drop is on beat 1, so the only question is: how far in one whole beat? 4 × 2 = 8 m. The easy way in: start with this one.
        With full help the beat is cut into its parts (4 quarters). They fill up while the strip grows, and each shows its meters.
        from, to, blocks: [column 0 to 9, row 0 to 6]. blocks are speakers in the way.
   Round keys: drop (1 to 8), lamps (1 or 2), blocks; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), colors (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound;
  var T = K.look('pulsecrew', { sound: 'chip|-5', fx: 'zing', host: '🎧', sleek: { bg: ['#0a0f16', '#132430'], acc: '#c6ff3d', acc2: '#ff4f6d', pattern: 'none', crew: { style: 'cap', gear: 'phones', skin: '#c68a5e', top: '#ff4f6d' } }, art: function (p) {
    var s = '', i, x, y = p.top + 8; for (i = 0; i < 5; i++) { x = 10 + i * 20; s += P.beam(x, p.top - 20, x + (i - 2) * 9, p.top + 34, 15, ['#c6ff3d', '#ff4f6d', '#3dd6ff', '#ffb02e', '#c6ff3d'][i]); }
    s += D.rect(0, p.top - 23, 100, 1, '#33485a') + D.rect(0, p.top - 18, 100, 1, '#33485a'); for (i = 0; i < 17; i++) s += D.line(i * 6.25, p.top - 22.5, i * 6.25 + (i % 2 ? -6.25 : 6.25), p.top - 17.5, '#33485a', 0.5); for (i = 0; i < 5; i++) s += D.rect(7.6 + i * 20, p.top - 18, 4.8, 3.4, '#1c2a36', 0.8, 'stroke="#4b6478" stroke-width=".4"');
    return s;
  } });
  var W = 10, H = 7, C = 9, X0 = 5, Y0 = 36.6, MS = 520;
  var SETS = [['#c6ff3d', '#ff4f6d'], ['#3dd6ff', '#ffb02e'], ['#ffb02e', '#4dffb8'], ['#ff6ec7', '#3dd6ff'], ['#7dffea', '#ff8a3d'], ['#ffe14d', '#ff5fa2']];
  var cx = function (i) { return X0 + (i % W + 0.5) * C; }, cy = function (i) { return Y0 + (Math.floor(i / W) + 0.5) * C; };
  var num = function (v) { var m = /^(\d+)\/(\d+)$/.exec(String(v)); return m ? m[1] / m[2] : +v; }, show = function (v) { return /\//.test(String(v)) ? '{' + v + '}' : String(v); };
  var next = function (i) { var o = [], c = i % W, r = Math.floor(i / W); if (c < W - 1) o.push(i + 1); if (r > 0) o.push(i - W); if (r < H - 1) o.push(i + W); if (c) o.push(i - 1); return o; };
  // the shortest way from a to b around everything in `shut`
  function shortest(a, b, shut) { var q = [a], from = {}, i, p; from[a] = a; while (q.length) { i = q.shift(); if (i === b) { p = [b]; while (p[0] !== a) p.unshift(from[p[0]]); return p; } next(i).forEach(function (n) { if (from[n] == null && !shut[n]) { from[n] = i; q.push(n); } }); } return null; }
  var turns = function (p) { var n = 0, i; for (i = 1; i < p.length - 1; i++) if (p[i] - p[i - 1] !== p[i + 1] - p[i]) n += 1; return n; };
  // a way that is exactly `len` long: push one piece of the strip out sideways, two meters at a time
  function winding(a, b, len, shut) {
    var p = shortest(a, b, shut), best, k; if (!p || p.length - 1 > len || (len - p.length + 1) % 2) return null;
    while (p.length - 1 < len) { best = null; for (k = 0; k < p.length - 1; k++) (Math.abs(p[k + 1] - p[k]) === 1 ? [W, -W] : [1, -1]).forEach(function (d) { var u = p[k] + d, v = p[k + 1] + d; if (next(p[k]).indexOf(u) < 0 || next(p[k + 1]).indexOf(v) < 0 || shut[u] || shut[v] || p.indexOf(u) >= 0 || p.indexOf(v) >= 0) return; var q = p.slice(0, k + 1).concat([u, v], p.slice(k + 1)), t = turns(q); if (!best || t < best.t) best = { t: t, q: q }; }); if (!best) return null; p = best.q; }
    return p;
  }
  function plan(r, lens) {
    var shut = {}, ways = []; r.blocks.forEach(function (b) { shut[b] = 1; }); var ends = function (k) { var s = Object.assign({}, shut); r.lamps.forEach(function (l, j) { if (j !== k) { s[l.a] = 1; s[l.b] = 1; } }); return s; };
    if (r.lamps.length === 1) { var w = winding(r.lamps[0].a, r.lamps[0].b, lens[0], shut); return w ? [w] : null; }
    var s0 = ends(0), s1, b0; b0 = shortest(r.lamps[1].a, r.lamps[1].b, ends(1)); if (!b0) return null; b0.forEach(function (i) { s0[i] = 1; }); ways[0] = winding(r.lamps[0].a, r.lamps[0].b, lens[0], s0); if (!ways[0]) return null; s1 = ends(1); ways[0].forEach(function (i) { s1[i] = 1; }); ways[1] = winding(r.lamps[1].a, r.lamps[1].b, lens[1], s1); return ways[1] ? ways : null;
  }
  var bends = function (p) { return p.filter(function (v, i) { return !i || i === p.length - 1 || p[i] - p[i - 1] !== p[i + 1] - p[i]; }); };
  var place = function (p, d) { var n = p.length - 1, k = Math.min(n, Math.max(0, d)), i = Math.min(n - 1, Math.floor(k)), f = k - i; return n < 1 ? [cx(p[0]), cy(p[0])] : [cx(p[i]) + (cx(p[i + 1]) - cx(p[i])) * f, cy(p[i]) + (cy(p[i + 1]) - cy(p[i])) * f]; };
  var trail = function (p, n) { return 'M' + p.slice(0, n || p.length).map(function (i) { return cx(i) + ' ' + cy(i); }).join('L'); };
  var beats = function (v) { return v === 1 ? '1 beat' : show(v) + (num(v) <= 1 ? ' beat' : ' beats'); }, nice = function (v) { return K.nice(Math.round(v * 100) / 100); };

  S.shell.add('pulsecrew', function (spec) {
    return K.build('pulsecrew', spec, {
      picks: ['🟢', '🔵', '🟠', '🟣', '🔴', '🟡'], pickKey: 'colors', pickLabel: 'Pick this color for the show', lines: ['Pick the color of the show.', 'Sound check. Hit it 3 times.'], intro: 'Pick the color of the show. Do a sound check.', host: '🎧', hostLabel: 'The light designer', emoji: '🎧', done: 'Encore.', last: 'Headline act. No help this time.', askSize: 4, cheerAt: [50, 96], finale: 6200,
      read: function (o, name) {
        var cell = function (q) { if (!Array.isArray(q) || q.length !== 2 || !(q[0] >= 0 && q[0] < W && q[1] >= 0 && q[1] < H)) fail('pulsecrew', name + ' has a square outside the stage'); return q[1] * W + q[0]; };
        if (!(o.drop >= 1 && o.drop <= 8) || !Array.isArray(o.lamps) || !o.lamps.length || o.lamps.length > 2) fail('pulsecrew', name + ' needs `drop` (1 to 8) and 1 or 2 `lamps`');
        var r = { drop: o.drop, blocks: (o.blocks || []).map(cell), lamps: o.lamps.map(function (l) { var v = num(l.go) / num(l.in), len = K.nice(v * o.drop); if (!(v > 0) || len % 1 || len > 32) fail('pulsecrew', name + ': ' + l.go + ' in ' + l.in + ' for ' + o.drop + ' beats is not a whole number of meters up to 32'); var ps = nice(1 / num(l.in)); return { a: cell(l.from), b: cell(l.to), go: l.go, inn: l.in, v: v, len: len, parts: ps % 1 || ps < 2 ? 0 : ps }; }) };   // parts: how many of them fit into one beat (1/4 beat: 4)
        r.kind = (r.lamps.length > 1 ? 'two' : 'one'); r.trap = o.lamps[0].trap; r.ways = plan(r, r.lamps.map(function (l) { return l.len; })); r.slip = r.trap === r.lamps[0].len ? null : plan(r, r.lamps.map(function (l, k) { return k ? l.len : r.trap; }));
        if (!r.ways || !r.slip) fail('pulsecrew', name + ': no strip fits. Check the odd and even lengths, `trap`, and the room on the stage'); return r;
      },
      data: function (G) { return { p: G.r.lamps.map(function (l) { return [l.a]; }), k: 0 }; },
      say: function (G) { return G.r.drop === 1 ? 'Draw a strip that long, from the plug to the lamp. One square is 1 meter.' : G.r.lamps.length > 1 ? 'Draw a strip from each plug to its lamp. One square is 1 meter.' : 'Draw a light strip from the plug to the lamp. One square is 1 meter.'; },
      how: function (G) { var r = G.r, l = r.lamps[0]; if (r.drop === 1 && l.parts) return ['The pulse runs ' + l.go + ' m in only ' + l.inn + ' beat.', { at: 1, say: 'One whole beat is ' + l.parts + ' of those.' }, { at: 3, say: l.parts + ' × ' + l.go + ' = ' + l.len + '. So ' + l.len + ' m of strip.' }]; return ['The card says ' + l.go + ' m in ' + l.inn + (num(l.inn) > 1 ? ' beats' : ' beat') + (num(l.inn) === 1 ? '.' : '. That is ' + nice(l.v) + ' m each beat.'), { at: 1, say: 'The drop is on beat ' + r.drop + ': ' + r.drop + ' × ' + nice(l.v) + ' = ' + l.len + ' m of strip.' }, { at: 3, say: 'One square is 1 m. Turn and wind until it is ' + l.len + ' m.' }]; },
      ask: function (G) { var r = G.r, l = r.lamps[0], n = r.drop; if (n === 1) return 'How far does the pulse run in one whole beat?'; return r.lamps.length > 1 ? (G.solo ? 'Last song. Everyone on stage.' : ['Guitar left, drums right.', 'Singer up front, band in the back.', 'Guitar left, drums right.', 'Smoke left, singer right.'][G.index % 4]) + ' Both lamps hit on beat ' + n + '.' : ['The singer jumps', 'The bass drops', 'Confetti', 'The drums kick in'][G.index % 4] + ' on beat ' + n + '! How long a strip hits it?'; },
      action: 'Run the show',
      win: function (G) { var l0 = G.r.lamps[0]; if (G.r.drop === 1 && l0.parts) return l0.parts + ' parts, ' + l0.go + ' m each. ' + l0.parts + ' × ' + l0.go + ' = ' + l0.len + ' m in one beat.'; return G.r.lamps.map(function (l) { return nice(l.v) + ' m a beat × ' + G.r.drop + ' beats = ' + l.len + ' m.'; }).join(' '); },
      why: function (G) { var l = G.r.lamps[0]; return G.r.drop === 1 && l.parts ? l.go + ' m is only ' + l.inn + ' of a beat. How many of those make one whole beat?' : 'First find the meters for ONE beat: ' + l.go + ' ÷ ' + l.inn + '. Then go ' + G.r.drop + ' beats.'; },
      lesson: function (G) { var r = G.r, l = r.lamps[0], fr = /\//.test(String(l.inn)), up = 1 / num(l.inn), out; out = [fr && up % 1 === 0 ? l.inn + ' of a beat fits into one beat ' + up + ' times. So ' + up + ' times ' + l.go + ' m is ' + nice(l.v) + ' m.' : fr ? l.go + ' m divided by ' + l.inn + ' beat is ' + nice(l.v) + ' m for one whole beat.' : l.go + ' m in ' + l.inn + (num(l.inn) === 1 ? ' beat' : ' beats') + ' is ' + nice(l.v) + ' m every single beat.']; if (r.drop === 1) return [out[0], { at: 1, say: 'So one beat needs ' + l.len + ' m of strip. Wind it around!' }]; out = [out[0], { at: 1, say: 'The drop is on beat ' + r.drop + '. ' + r.drop + ' times ' + nice(l.v) + ' is ' + l.len + ' m. Wind it around!' }]; if (r.lamps[1]) out.push({ at: bends(r.ways[0]).length, say: 'The other pulse runs ' + nice(r.lamps[1].v) + ' m a beat. It needs ' + r.lamps[1].len + ' m.' }); return out; },
      steps: function (G, slip) { var out = []; (slip ? G.r.slip : G.r.ways).forEach(function (p) { bends(p).forEach(function (i) { out.push({ tap: 'c' + i }); }); }); return out; },
      check: function (r, d) { return r.lamps.every(function (l, k) { var p = d.p[k]; return p[p.length - 1] === l.b && p.length - 1 === l.len; }); },
      trap: function (r, d) { var p = d.p[0]; return p[p.length - 1] === r.lamps[0].b && p.length - 1 === r.trap; },
      ready: function (r, d) { return r.lamps.every(function (l, k) { return d.p[k][d.p[k].length - 1] === l.b; }); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), V2 = K.view(X, 0, 24, 100, 100, 12, true), hits = 0, run = null, runs = 0, last = -1, two = r.lamps.length > 1, inks = function () { return SETS[X.memo.kind]; };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 60, h: 50, x: 50, y: 62, label: 'The big speaker', hand: [62, 76], onTap: function (n) { hits = n; sound('chop'); fx.punch(st, 50, 62, 1.05); fx.boom(st, 'ring', 50, 62, { colors: [inks()[n % 2]], size: 1.4 + n * 0.5 }); } });
        var stop = function () { if (run) { run = null; runs += 1; paint(); } };
        var owner = function (i) { for (var k = 0; k < d.p.length; k++) if (d.p[k].indexOf(i) >= 0) return k; return -1; }, wall = function (i, k) { return r.blocks.indexOf(i) >= 0 || r.lamps.some(function (l, j) { return j !== k && (l.a === i || l.b === i); }); }, ended = function (k) { return d.p[k][d.p[k].length - 1] === r.lamps[k].b; };
        // walk the active strip in a straight line to square i. false when something is in the way
        var walk = function (i) { var p = d.p[d.k], h = p[p.length - 1], sr = Math.floor(h / W) === Math.floor(i / W), sc = h % W === i % W, s, q = [], j; if (h === i || !sr && !sc || ended(d.k)) return false; s = sr ? (i > h ? 1 : -1) : (i > h ? W : -W); for (j = h + s; ; j += s) { if (wall(j, d.k) || owner(j) >= 0 || j !== i && j === r.lamps[d.k].b) return false; q.push(j); if (j === i) break; } d.p[d.k] = p.concat(q); return true; };
        var go = function (i, drag) {
          var k = owner(i), was = d.p[d.k].length, h; stop(); d.moved = true;
          if (k >= 0 && (!drag || k === d.k)) { var at = d.p[k].indexOf(i); if (d.p[k].length - 1 === at && !drag && at === 0) { d.k = k; sound('pop'); return; } d.k = k; d.p[k] = d.p[k].slice(0, at + 1); sound('tick'); return; }
          if (r.blocks.indexOf(i) >= 0) { if (!drag) { sound('toot'); fx.boom(st, 'ring', cx(i), cy(i), { colors: [inks()[0]], size: 1.2 }); fx.shake(st, 0.7); fx.note(st, cx(i), cy(i) - 5, 'BOOM', '#ffffff'); } return; }
          if (k >= 0 || wall(i, d.k)) { if (!drag) sound('no'); return; }
          if (!walk(i)) { h = d.p[d.k][d.p[d.k].length - 1]; var c1 = Math.floor(h / W) * W + i % W, c2 = Math.floor(i / W) * W + h % W, keep = d.p[d.k]; if (drag && !(walk(c1) && walk(i))) { d.p[d.k] = keep; if (!(walk(c2) && walk(i))) d.p[d.k] = keep; } else if (!drag) { var free = r.lamps.map(function (l, j) { return j; }).filter(function (j) { return j !== d.k && !ended(j); })[0], old = d.k; if (free != null) { d.k = free; if (!walk(i)) { d.k = old; sound('no'); return; } } else { sound('no'); return; } } }
          if (ended(d.k)) { sound('ding'); fx.boom(st, 'spark', cx(r.lamps[d.k].b), cy(r.lamps[d.k].b), { n: 18, colors: [inks()[d.k], '#ffffff'] }); var other = d.p.map(function (p, j) { return j; }).filter(function (j) { return !ended(j); })[0]; if (other != null && !drag) d.k = other; } else if (d.p[d.k].length !== was) sound('tick');
        };
        for (var n0 = 0; n0 < W * H; n0++) (function (i) { K.hot(X, 'c' + i, cx(i), cy(i), C, C, 'Square ' + (i % W + 1) + ', row ' + (Math.floor(i / W) + 1), function () { go(i, false); }); })(n0);
        K.touch(st, { x: X0, y: Y0, w: W * C, h: H * C, z: 13, on: function () { return X.started() && !X.won(); }, start: function () { last = -1; }, value: function () { return last; }, want: function (x, y) { var c = Math.max(0, Math.min(W - 1, Math.floor((x - X0) / C))), ro = Math.max(0, Math.min(H - 1, Math.floor((y - Y0) / C))); return ro * W + c; }, set: function (i) { var first = last < 0; last = i; go(i, !first); X.wave += 1; X.say(X.askFor()); X.draw(); st.changed(); } });

        // the show: a clock in beats, a pulse on every strip, the lamps fire when their pulse arrives
        var paint = function () {
          var o = '', i, b = run ? run.b : 0, x, w, c = inks(), live = !!run || X.won(); if (!X.started()) { V2.set(''); return; }
          // full help: every beat is cut into the parts on the card, and each part shows its own meters as soon as the strip (or the pulse) has reached it
          var l0 = r.lamps[0], cut = (X.teach >= (r.drop === 1 ? 1 : 2) || X.help) && !two && l0.parts && l0.parts * r.drop <= 8 ? l0.parts : 0, nb = live ? b : X.teach >= 2 || X.help ? (d.p[0].length - 1) / l0.v : 0;
          if (cut) {
            var cw = 72 / (cut * r.drop), pf = String(l0.inn).split('/'), gf = String(l0.go).split('/');
            for (i = 0; i < cut * r.drop; i++) { var fl = Math.max(0, Math.min(1, nb * cut - i)), px = 6 + i * cw + Math.floor(i / cut) * 0.8, mid = px + cw / 2; o += D.rect(px + 0.4, 25.8, cw - 0.8, 8.8, 'rgba(255,255,255,.12)', 1.4, 'stroke="' + T.line + '" stroke-width=".4"') + D.rect(px + 0.4, 25.8, (cw - 0.8) * fl, 8.8, c[0], 1.4); if (fl > 0.99) o += gf.length > 1 ? D.frac(mid - 1.4, 30.1, gf[0], gf[1], 3.6, '#0a0f16') + K.txt(mid + 2.6, 31.6, 'm', 3.6, '#0a0f16') : K.txt(mid, 31.8, l0.go + ' m', 4.4, '#0a0f16'); else o += D.frac(mid, 30.1, pf[0], pf[1], 3.6, T.ink); }
            var full = nb > r.drop - 0.02, over = !live && nb > r.drop + 0.02; o += (full && live ? P.glow(87, 30, 12, '#ffffff', 0.8) : '') + D.rect(79.6, 25.8, 15, 8.8, full && !over ? '#ffffff' : 'rgba(255,255,255,.12)', 1.8, 'stroke="#ffffff" stroke-width=".7"') + K.txt(87.1, 31.4, over ? 'too long' : r.drop === 1 ? '1 beat' : r.drop + ' DROP', 3.6, full && !over ? '#0a0f16' : T.ink);
          } else {
          w = Math.min(11, 62 / (r.drop - 1)); var left = 54 - ((r.drop - 1) * w + 17) / 2; for (i = 1; i <= r.drop; i++) { var on = live && b >= i - 0.02, big = i === r.drop, ww = big ? 17 : w; x = left + (i - 1) * w + ww / 2; o += (on && big ? P.glow(x, 30, 12, '#ffffff', 0.8) : '') + D.rect(x - ww / 2 + 0.6, 26.6, ww - 1.2, 6.8, on ? (big ? '#ffffff' : c[0]) : 'rgba(255,255,255,.12)', 1.8, 'stroke="' + (big ? '#ffffff' : T.line) + '" stroke-width="' + (big ? 0.7 : 0.35) + '"') + K.txt(x, big ? 31.3 : 31.5, big ? i + ' DROP' : i, big ? 3.5 : 4, on ? '#0a0f16' : T.ink); }
          o += K.txt(left - 1, 31.4, 'beat', 3.4, T.soft, 'end'); }
          if (run) r.lamps.forEach(function (l, k) {
            var p = d.p[k], n = p.length - 1, dist = Math.min(n, b * l.v), q, j, lit = run.hit[k]; if (!lit) for (j = 7; j >= 0; j--) { q = place(p, dist - j * 0.3); if (dist - j * 0.3 >= 0) o += D.circ(q[0], q[1], 2.4 - j * 0.24, j ? c[k] : '#ffffff', 'opacity="' + (1 - j * 0.12) + '"'); }
            if (lit) { var on2 = Math.abs(n / l.v - r.drop) < 0.01, lx = cx(l.b), ly = cy(l.b); o += P.glow(lx, ly, on2 ? 26 : 13, c[k], 0.95) + D.text(lx < 18 ? 18 : lx > 82 ? 82 : lx, l.b < W ? ly + 9 : ly - 9.6, on2 ? 'on the drop' : 'beat ' + nice(n / l.v), 4.4, '#ffffff', 'middle', '#0a0f16'); }
          });
          V2.set(o);
        };
        var show2 = function (then) {
          runs += 1; var id = runs, t0 = Date.now(), ends = r.lamps.map(function (l, k) { return (d.p[k].length - 1) / l.v; }), stopAt = Math.max(r.drop + (r.drop === 1 ? 0.35 : 0.9), Math.min(r.drop + (r.drop === 1 ? 1 : 3), Math.max.apply(null, ends) + 0.6)), beat = 0; run = { b: 0, hit: r.lamps.map(function () { return false; }) };
          var step = function () { if (id !== runs || !run) return; run.b = Math.min(stopAt, (Date.now() - t0) / ((X.demo ? 380 : MS) * (r.drop === 1 ? 3.4 : 1))); while (beat < Math.floor(run.b)) { beat += 1; sound(beat === r.drop ? 'toot' : 'chop'); if (beat === r.drop && then.drop) then.drop(); } r.lamps.forEach(function (l, k) { if (!run.hit[k] && run.b >= ends[k] - 0.02) { run.hit[k] = true; sound('ding'); fx.boom(st, 'firework', cx(l.b), cy(l.b), { size: 0.7, colors: [inks()[k], '#ffffff'] }); } }); paint(); if (run.b >= stopAt) { then.end(); return; } X.sk.after(45, step); };
          step();
        };
        return {
          draw: function () {
            var o = '', i, k, c = inks(), won = X.won(), hlp = X.teach >= 2 || X.help; if (!X.started()) { V.set(P.glow(50, 62, 40, c[0], 0.35 + hits * 0.15) + D.rect(24, 38, 52, 50, '#18232d', 5, 'stroke="' + T.line + '" stroke-width=".7"') + D.circ(50, 67, 17 + hits * 0.8, '#0c1218', 'stroke="' + c[0] + '" stroke-width="1.4"') + D.circ(50, 67, 10, '#1f2d39') + D.circ(50, 67, 5 + hits, c[0]) + D.circ(50, 45.6, 4.6, '#0c1218', 'stroke="' + c[1] + '" stroke-width="1"') + D.circ(50, 45.6, 1.8, c[1])); paint(); return; }
            // the stage floor
            o += D.rect(X0 - 1.4, Y0 - 1.4, W * C + 2.8, H * C + 2.8, 'rgba(10,15,22,.72)', 2.4, 'stroke="' + T.line + '" stroke-width=".5"'); for (i = 0; i < W * H; i++) o += D.rect(cx(i) - C / 2 + 0.35, cy(i) - C / 2 + 0.35, C - 0.7, C - 0.7, 'rgba(255,255,255,.055)', 1);
            r.blocks.forEach(function (b) { o += D.rect(cx(b) - 3.9, cy(b) - 3.9, 7.8, 7.8, '#22313e', 1.2, 'stroke="#4b6478" stroke-width=".4"') + D.circ(cx(b), cy(b) + 0.8, 2.3, '#0c1218', 'stroke="#6d8aa0" stroke-width=".5"') + D.circ(cx(b), cy(b) - 2.5, 0.8, '#6d8aa0'); });
            o += D.line(X0 + 0.6, Y0 + 7.6, X0 + C - 0.6, Y0 + 7.6, T.soft, 0.5) + D.line(X0 + 0.6, Y0 + 6.8, X0 + 0.6, Y0 + 8.4, T.soft, 0.5) + D.line(X0 + C - 0.6, Y0 + 6.8, X0 + C - 0.6, Y0 + 8.4, T.soft, 0.5) + K.txt(X0 + C / 2, Y0 + 5.4, '1 m', 3.6, T.soft);
            if (hlp || X.teach >= 1) r.lamps.forEach(function (l) { o += K.txt(cx(l.a), cy(l.a) - 5, 'plug', 3.6, T.soft) + K.txt(cx(l.b), cy(l.b) - 5.2, 'lamp', 3.6, T.soft); });
            r.lamps.forEach(function (l, j) {
              var p = d.p[j], n = p.length - 1, col = c[j], done = p[n] === l.b, act = j === d.k && !won; if (n) o += D.path(trail(p), 'none', 'stroke="' + col + '" stroke-width="5" opacity=".22"') + D.path(trail(p), 'none', 'stroke="' + col + '" stroke-width="2"') + D.path(trail(p), 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray=".6 1.6" opacity=".85"');
              // help: where the pulse is after every beat
              if (hlp && l.parts && !two) for (i = 1; i * l.v / l.parts <= n + 0.001; i++) if (i % l.parts) { var e = place(p, i * l.v / l.parts); o += D.circ(e[0], e[1], 1.5, '#0a0f16', 'stroke="' + col + '" stroke-width=".7"'); }
              if (hlp || won) for (i = 1; i * l.v <= n + 0.001; i++) { var q = place(p, i * l.v), dr = i === r.drop; o += D.circ(q[0], q[1], dr ? 3.6 : 2.9, dr ? '#ffffff' : '#0a0f16', 'stroke="' + col + '" stroke-width=".7"') + K.txt(q[0], q[1] + 1.4, i, 3.8, dr ? '#0a0f16' : '#ffffff'); }
              o += D.rect(cx(l.a) - 3.6, cy(l.a) - 3.6, 7.2, 7.2, col, 2, act && !done ? 'stroke="#ffffff" stroke-width=".9"' : '') + D.path('M' + (cx(l.a) + 0.8) + ' ' + (cy(l.a) - 2.6) + 'l-3 3.200h2.200l-.8 2.400 3 -3.200h-2.200z', '#0a0f16');
              if (!(hlp && done && n / l.v >= 1 && (n / l.v) % 1 === 0)) o += D.circ(cx(l.b), cy(l.b), 3.9, done ? col : '#1c2a36', 'stroke="' + col + '" stroke-width="1"') + D.circ(cx(l.b), cy(l.b), 1.7, done ? '#ffffff' : col); else o += D.circ(cx(l.b), cy(l.b), 4.3, 'none', 'stroke="' + col + '" stroke-width="1"');
              if (n && !done) { var h = p[n]; o += D.circ(cx(h), cy(h), 2.4, '#ffffff'); }
              // its card: the speed as the crew wrote it down, and the strip so far
              var bw = two ? 45 : 70, bx = two ? 3.500 + j * 48 : 15, by = 101.4; o += D.rect(bx, by, bw, 15.4, 'rgba(10,15,22,.78)', 2.4, 'stroke="' + col + '" stroke-width="' + (act ? 0.9 : 0.4) + '"') + D.circ(bx + 4.4, by + 5, 1.7, col);
              var fr = /\//.test(String(l.go) + l.inn), tx = bx + (two ? 8 : 21); if (!two) o += K.txt(bx + 8, by + 6.4, 'pulse', 4, T.soft, 'start'); if (fr) { var f1 = String(l.go).split('/'), f2 = String(l.inn).split('/'), at = function (f, x) { if (f.length > 1) { o += D.frac(x + 1.7, by + 4.9, f[0], f[1], 3.4, T.ink); return x + 4.6; } o += K.txt(x, by + 6.4, f[0], 4.4, T.ink, 'start'); return x + 3.4; }; tx = at(f1, tx); o += K.txt(tx, by + 6.4, 'm in', 4, T.soft, 'start'); tx = at(f2, tx + 10.4); o += K.txt(tx + 0.4, by + 6.4, num(l.inn) <= 1 ? 'beat' : 'beats', 4, T.soft, 'start'); } else o += K.txt(tx, by + 6.4, l.go + ' m in ' + l.inn + (num(l.inn) === 1 ? ' beat' : ' beats'), 4.4, T.ink, 'start');
              o += K.txt(bx + 3, by + 13.2, 'strip', 3.8, T.soft, 'start') + K.txt(bx + 13, by + 13.4, n + ' m', 5.6, done ? col : T.ink, 'start') + (done || two ? '' : K.txt(bx + bw - 2.6, by + 13.2, 'not plugged in', 3.6, T.soft, 'end'));
            });
            o += P.crowd(0, 122.600, 100, 14, won, 5); V.set(o); paint();
          },
          point: function () { if (X.teach < 1 || X.teach < 2 && d.moved) return null; var k, b; for (k = 0; k < r.lamps.length; k++) { b = bends(r.ways[k]); if (d.p[k].join() === r.ways[k].join()) continue; if (d.k !== k) return [cx(b[0]) - 1, cy(b[0]) + 1]; var h = d.p[k].length - 1, i; if (d.p[k].join() !== r.ways[k].slice(0, h + 1).join()) return null; for (i = 0; i < b.length; i++) if (r.ways[k].indexOf(b[i]) > h) return [cx(b[i]) - 1, cy(b[i]) + 1]; } return null; },
          miss: function () {
            var mine = X.wave, bad = 0; r.lamps.forEach(function (l, k) { if (d.p[bad].length - 1 === r.lamps[bad].len && d.p[k].length - 1 !== l.len) bad = k; }); X.say('Lights down. Here we go...');
            show2({ end: function () { if (mine !== X.wave) return; var l = r.lamps[bad], n = d.p[bad].length - 1, at = nice(n / l.v), who = two ? (bad ? 'The second lamp' : 'The first lamp') : 'The lamp'; X.say(n < l.len ? who + ' hit on beat ' + at + '. The crowd went: huh?' : 'The drop came. ' + who + ' did not. It needed ' + at + ' beats.'); X.draw(); X.later(5200, function () { stop(); X.say(X.askFor()); }); } });
          },
          win: function () {
            X.say('Lights down...'); show2({ drop: function () { fx.flash(st, 'rgba(255,255,255,.9)'); fx.punch(st, 50, 60, 1.1); fx.boom(st, 'confetti', 50, 100, { n: 70, colors: inks().concat(['#ffffff']) }); [14, 38, 62, 86].forEach(function (x, i) { X.sk.after(i * 90, function () { fx.boom(st, 'firework', x, 40 + (i % 2) * 12, { size: 0.9, colors: [inks()[i % 2], '#ffffff'] }); }); }); X.say(X.index === X.total - 1 ? 'Everything hits at once. Goosebumps.' : ['Right on the drop. The crowd is losing it.', 'Clean hit. Somebody lost a shoe.', 'On the beat. As planned. Obviously.', 'The drummer waved. At you. Probably.'][X.index % 4]); if (X.index === X.total - 1) fx.finale(X, inks().concat(['#ffffff'])); }, end: function () { X.draw(); } });
          }
        };
      }
    });
  });
})();
