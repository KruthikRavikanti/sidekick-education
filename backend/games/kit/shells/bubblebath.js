/* Sidekick game shell: bubblebath. Bubble Bath. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Hilda the hippo sits in her tub. A few big bubbles float over her, some of them purple. The child pulls a wand with 2, 3, 4 or 5 loops through them,
   and EVERY bubble turns into that many small ones, purple ones too. So the share of purple stays the same: 2/5 = 6/15.
     share: [2, 5], ducks: 15          2 of 5 bubbles are purple. 15 rubber ducks want one bubble each, as a hat. Use the wand with 3 loops.
     share: [3, 4], purple: 9          9 purple ducks want a purple bubble each. The others make a beard for Hilda.
     share: [3, 7], ducks: 14, double: true      the look-alike: here doubling IS right. Slip: doubling twice
     share: [3, 5], split: 4           somebody has split only the purple ones, into 4 each. Split the others the same way (20 ducks wait).
   Two wands after each other are fine: 2 and then 2 is 4. The slip is made by itself: only doubling, 5, 10, 20. Never more than 40 bubbles.
   Round keys: share, one of ducks, purple, split, double; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), friends (emoji that join the bath), room ('day' or 'night'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, root = typeof window !== 'undefined' ? window : globalThis, room = 'day', MAX = 40;
  var fr = function (a, b) { return '{' + a + '/' + b + '}'; }, whole = function (v, a, b) { return typeof v === 'number' && v % 1 === 0 && v >= a && v <= b; }, INKY = '#46305e';

  // ---- Hilda. Her chin is at 0, 0. About 32 wide and 26 tall
  var hippo = function (x, y, s, mood, hat, more, c) {
    c = c || '#a99bd6'; var a = P.grad([P.light(c, 0.3), c, P.dark(c, 0.12)]), b = P.grad([P.light(c, 0.45), P.light(c, 0.12)]), k = P.dark(c, 0.35), yay = mood === 'yay', oh = mood === 'oh', sn = mood === 'sneeze';
    var eye = function (ex) { return yay || sn ? D.path('M' + (ex - 1.700) + ' ' + (sn ? -16.500 : -15.600) + 'q1.700 ' + (sn ? 1.800 : -2.200) + ' 3.400 0', 'none', 'stroke="#2f1f45" stroke-width=".900"') : D.oval(ex, -16, 1.700, oh ? 2.300 : 2, '#ffffff') + D.oval(ex + 0.200, -15.800, 1.050, 1.400, '#2f1f45') + D.circ(ex + 0.600, -16.500, 0.420, '#ffffff'); };
    return P.at(x, y, s, '<g ' + (more || '') + '>' + a.def + b.def + D.oval(-9.500, -20.500, 3, 3.200, c) + D.oval(9.500, -20.500, 3, 3.200, c) + D.oval(-9.500, -20.300, 1.600, 1.800, '#f7a9c4') + D.oval(9.500, -20.300, 1.600, 1.800, '#f7a9c4')
      + D.path('M-11.500 0q-1.500 -22 11.500 -22.500t11.500 22.500z', a.url) + D.path('M-15.500 -4.500q-1 -7.500 7 -8 4 -1.500 8.500 -1.500t8.500 1.500q8 .500 7 8 -1 6.500 -15.500 6.500t-15.500 -6.500z', b.url) + eye(-5) + eye(5) + D.oval(-7, -9, 1.700, 1.300, k) + D.oval(7, -9, 1.700, 1.300, k)
      + (oh ? D.oval(0, -2.800, 3, 2.700, '#7a2f52') + D.oval(0, -1.700, 1.900, 1.100, '#ff8aa8') : sn ? D.oval(0, -3, 6, 3.200, '#7a2f52') + D.oval(0, -1.600, 4, 1.500, '#ff8aa8') : D.path('M-8 -4.500q8 5.500 16 0', yay ? '#7a2f52' : 'none', 'stroke="#7a2f52" stroke-width=".900"') + D.rect(-4.800, -3.200, 2, 2.300, '#ffffff', 0.500) + D.rect(2.800, -3.200, 2, 2.300, '#ffffff', 0.500))
      + D.oval(-12, -6, 1.800, 1.200, '#ff9ab8', 'opacity=".6"') + D.oval(12, -6, 1.800, 1.200, '#ff9ab8', 'opacity=".6"') + (hat ? D.pic(hat, 0, -25.500, 9.500) : '') + '</g>');
  };
  // ---- a rubber duck, 7 wide, sitting on 0, 0. Its hat place is at 0, -8.6
  var duck = function (x, y, s, c, sad) { return P.at(x, y, s, D.oval(0, 0.100, 3.400, 0.500, 'rgba(70,40,90,.22)') + D.path('M-3.600 -3.200q-1.200 .200 -1 -1 1 -.300 2.200 .600h1.400q2 -2.200 3.600 -.600 1.600 4 -2.600 4.200 -4.200 .300 -3.600 -3.200z', c || '#ffcf33') + D.circ(1, -4.900, 2.050, P.light(c || '#ffcf33', 0.15)) + D.path('M2.800 -5.200l2 .400q.300 .900 -.600 1.100l-1.500 -.100z', '#ff8a3d') + D.circ(1.500, -5.400, 0.420, '#2f1f45') + (sad ? D.line(0.900, -6.500, 2.200, -6.100, '#2f1f45', 0.350) : '') + D.path('M-1.900 -2.200q1.500 1.200 2.800 0', 'none', 'stroke="' + P.dark(c || '#ffcf33', 0.2) + '" stroke-width=".400"')); };
  // ---- a wand with k loops, 14 wide and 21 tall
  var LOOPC = { 2: '#ff6f91', 3: '#ff9f1c', 4: '#2bb39a', 5: '#3f8cff' };
  var wand = function (k) { var c = LOOPC[k], i, s = '', r = [0, 0, 3.100, 3, 2.800, 2.500][k], R = r / Math.sin(Math.PI / k) * (k === 2 ? 1.020 : 1), a, x, y; if (k === 2) R = r; s += D.line(0, 3, 0, 14, c, 1.700) + D.circ(0, 15.500, 3.300, c) + K.txt(0, 17.300, k, 5, '#ffffff'); for (i = 0; i < k; i++) { a = i / k * Math.PI * 2 + (k === 2 ? 0 : -Math.PI / 2); x = Math.cos(a) * R; y = Math.sin(a) * R - 2; s += D.circ(x, y, r - 0.200, 'rgba(255,255,255,.55)', 'stroke="' + c + '" stroke-width="1.300"') + D.path('M' + (x - r * 0.5) + ' ' + (y - r * 0.1) + 'q.200 -1 1.100 -1.200', 'none', 'stroke="#ffffff" stroke-width=".600"'); } return '<svg viewBox="-7.500 -8.500 15 28" style="width:100%;height:100%;overflow:visible">' + s + '</svg>'; };
  var bubble = function (p) { return p ? D.circ(0, 0, 1, 'rgba(168,85,247,.82)', 'stroke="#ffffff" stroke-width=".110"') + D.oval(-0.350, -0.400, 0.280, 0.200, '#ffffff', 'opacity=".95" transform="rotate(-35 -.350 -.400)"') + D.path('M.150 .720q.500 -.120 .600 -.600', 'none', 'stroke="#f3d1ff" stroke-width=".120"') : D.circ(0, 0, 1, 'rgba(255,255,255,.62)', 'stroke="#58b7de" stroke-width=".120"') + D.oval(-0.350, -0.400, 0.280, 0.200, '#ffffff', 'transform="rotate(-35 -.350 -.400)"') + D.path('M.150 .720q.500 -.120 .600 -.600', 'none', 'stroke="#ff9fd0" stroke-width=".130"'); };

  K.look('bubblebath', { world: 'none|none|0||bubble|3', host: '🦛', fx: 'whoosh', face: function (mood) { return hippo(50, 88, 2.900, mood); }, art: function (p) {
    var T = p.T, t = p.top, n = room === 'night', g = P.grad(n ? ['#5a4f9a', '#8a78c4'] : ['#ffc9dc', '#ffe3ea']), i, j, s = g.def + '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
    for (j = 0; j * 9 < t + 80; j++) for (i = -1; i < 9; i++) if ((i * 7 + j * 5) % 11 === 0) s += D.rect(i * 13 + (j % 2 ? 6.500 : 0) + 0.400, j * 9 + 0.400, 12.200, 8.200, n ? '#6f62b0' : '#ffb3cf', 1, 'opacity=".7"'); for (j = 0; j * 9 < t + 80; j++) { s += D.line(0, j * 9, 100, j * 9, '#ffffff', 0.500, 'opacity=".45"'); for (i = 0; i < 9; i++) s += D.line(i * 13 + (j % 2 ? 6.500 : 0), j * 9, i * 13 + (j % 2 ? 6.500 : 0), j * 9 + 9, '#ffffff', 0.500, 'opacity=".45"'); }
    // a little round window at the top and a towel rail
    s += D.circ(50, t - 9, 9.500, '#ffffff') + D.circ(50, t - 9, 8, n ? '#1d2a66' : '#8fdcff') + (n ? D.circ(53, t - 11, 2.600, '#fff1c1') + D.circ(46, t - 7, 0.400, '#ffffff') + D.circ(48, t - 13, 0.300, '#ffffff') : P.cloud(51, t - 7, 0.550)) + D.line(50, t - 17, 50, t - 1, '#ffffff', 0.900) + D.line(42, t - 9, 58, t - 9, '#ffffff', 0.900);
    // the floor and the mat
    var f = P.grad(n ? ['#4b4486', '#3a3470'] : ['#8fe0d2', '#5fc9bb']); s += f.def + '<rect y="' + (t + 78) + '" width="100" height="' + Math.max(0, T - t - 78) + '" fill="' + f.url + '"/>'; for (i = 0; i < 7; i++) for (j = 0; j < 4; j++) if ((i + j) % 2) s += D.rect(i * 15 - 2, t + 78 + j * 13, 15, 13, '#ffffff', 0, 'opacity=".13"'); return s;
  } });

  S.shell.add('bubblebath', function (spec) {
    room = spec.room === 'night' ? 'night' : 'day'; var FRIENDS = Array.isArray(spec.friends) && spec.friends.length > 3 ? spec.friends : ['🐼', '🐯', '🐵', '🐨'];
    // how many hats there are now, and how many are asked for
    var many = function (r, d) { return r.kind === 'purple' ? r.a * d.m : r.kind === 'split' ? r.a * r.x + (r.b - r.a) * d.m : r.b * d.m; }, prod = function (l) { return l.reduce(function (p, k) { return p * k; }, 1); };
    return K.build('bubblebath', spec, {
      picks: ['🎀', '👑', '🎩', '🌸', '🍓', '🦋'], pickKey: 'hats', pickLabel: 'Hilda wears this in the tub', lines: ['Pick a hat for Hilda!', 'Tap the soap 3 times!'], intro: 'Pick a hat for Hilda. Then make bubbles!', host: '🦛', hostLabel: 'Hilda the hippo', emoji: '🫧', done: 'Squeaky clean!', last: 'Last bubbles. You can do it!', askSize: 4.300, cheerAt: [50, 36], finale: 3000,
      read: function (o, name) {
        var no = function (t) { fail('bubblebath', name + ' ' + t); }, q = o.share, r; if (!Array.isArray(q) || !whole(q[0], 1, 7) || !whole(q[1], 2, 8) || q[0] >= q[1]) no('needs `share`: [purple, all], with 2 to 8 bubbles'); r = { a: q[0], b: q[1] };
        r.kind = o.ducks ? 'ducks' : o.purple ? 'purple' : o.split ? 'split' : no('needs `ducks`, `purple` or `split`'); r.x = r.kind === 'ducks' ? o.ducks / r.b : r.kind === 'purple' ? o.purple / r.a : o.split; if (!whole(r.x, 2, 10) || [2, 3, 4, 5, 6, 8, 9, 10].indexOf(r.x) < 0 || (r.x === 2) !== (o.double === true) || r.b * r.x > MAX) no('needs a number that is 3 to 10 times as many (not 7), and not more than ' + MAX + ' bubbles');
        r.n = r.kind === 'purple' ? o.purple : r.b * r.x; if (r.n > 30) no('has more than 30 ducks'); r.slip = r.x === 2 ? [2, 2] : r.x !== 4 && r.b * 4 <= MAX && r.kind !== 'split' ? [2, 2] : [2]; return r;
      },
      data: function () { return { rings: [], m: 1 }; }, say: function (G) { return G.r.kind === 'split' ? 'Pull a wand through the clear bubbles.' : 'Pull a wand through the bubbles. Every bubble splits!'; }, action: 'Hats on!',
      ask: function (G) { var r = G.r; return r.kind === 'ducks' ? r.a + ' of ' + r.b + ' bubbles are purple. We need exactly ' + r.n + ' bubbles!' : r.kind === 'purple' ? r.a + ' of ' + r.b + ' bubbles are purple. We need exactly ' + r.n + ' purple ones!' : 'Oh no, only the purple ones split! Make it ' + fr(r.a, r.b) + ' again.'; },
      win: function (G) { var r = G.r; return fr(r.a, r.b) + ' = ' + fr(r.a * r.x, r.b * r.x) + '. Top times ' + r.x + ', bottom times ' + r.x + '!'; },
      why: function (G) { var r = G.r; return r.kind === 'split' ? 'Every purple one became ' + r.x + '. So every clear one must be ' + r.x + ' too.' : r.x === 2 ? 'Once is enough here. What times ' + (r.kind === 'purple' ? r.a : r.b) + ' makes ' + r.n + '?' : 'You can do more than double! What times ' + (r.kind === 'purple' ? r.a : r.b) + ' makes ' + r.n + '?'; },
      tell: function (G, d) { var r = G.r, c = many(r, d); return r.kind === 'split' || d.rings.every(function (k) { return k === 2; }) && r.x !== 2 ? null : 'That makes ' + c + '. We need ' + r.n + '.'; },
      how: function (G) { var r = G.r; return [r.kind === 'split' ? 'Every clear bubble must split like the purple ones.' : 'A wand with ' + (r.x > 5 ? 'loops' : r.x + ' loops') + ' makes every bubble into ' + (r.x > 5 ? 'more' : r.x) + '.', { at: 1, say: 'Count: ' + (r.kind === 'purple' ? r.a + ' × ' + r.x + ' = ' + r.n + ' purple.' : r.kind === 'split' ? r.x + ' in every bunch.' : r.b + ' × ' + r.x + ' = ' + r.n + '.') }]; },
      lesson: function (G) { var r = G.r, c = r.kind === 'purple' ? r.a : r.b; return r.kind === 'split' ? ['Each purple bubble became ' + r.x + '.', 'The clear ones must do the same: ' + r.x + ' each.', { at: 1, say: 'Now ' + r.a * r.x + ' of ' + r.b * r.x + ' are purple. Same share: ' + fr(r.a, r.b) + '.' }] : [c + ' times what makes ' + r.n + '? ' + c + ' × ' + r.x + ' = ' + r.n + '.', 'So every bubble must turn into ' + r.x + '.', { at: 1, say: 'Purple: ' + r.a + ' × ' + r.x + ' = ' + r.a * r.x + '. All: ' + r.b + ' × ' + r.x + ' = ' + r.b * r.x + '.' }]; },
      steps: function (G, slip) { var x = G.r.x, l = slip ? G.r.slip : x <= 5 ? [x] : x === 9 ? [3, 3] : [2, x / 2]; return l.map(function (k) { return { drag: 'w' + k, toXY: [52, 44] }; }); },
      check: function (r, d) { return d.m === r.x; }, trap: function (r, d) { return d.m !== r.x && d.rings.length > 0 && d.rings.every(function (k) { return k === 2; }); }, ready: function (r, d) { return d.rings.length > 0; },
      scene: function (X) {
        var r = X.r, d = X.d, st = X.stage, V = K.view(X, 0, 24, 100, 100, 3), F = K.view(X, 0, 24, 100, 74, 8), W0 = K.view(X, 0, 24, 100, 100, 7, true), mood = '', state = '', busy = false, clock = 0, taps = 0, pend = null, bubs = [];
        // every big bubble has its own place in the air. What it turns into stays together there
        var rows = r.b <= 4 ? 1 : 2, up = Math.ceil(r.b / rows), R0 = rows === 1 ? 10.500 : r.b <= 6 ? 8.300 : 7.700, home = function (i) { var top = i < up, n = top ? up : r.b - up, k = top ? i : i - up; return [50 + (k - (n - 1) / 2) * (rows === 1 ? 23.500 : n === 2 ? 37 : r.b <= 6 ? 25 : 22.500), rows === 1 ? 41 : top ? 34 : 50.500]; };
        // the ducks wait in front of the tub
        var dr = r.n > 12 ? 2 : 1, per = Math.ceil(r.n / dr), gap = Math.min(8.200, 92 / per), ds = Math.min(1, gap / 7.400), seat = function (i) { var a = i < per, n = a ? per : r.n - per, k = a ? i : i - per; return [50 + (k - (n - 1) / 2) * gap, dr === 1 ? 95 : a ? 87.500 : 96.500]; };
        var box = st.sprite({ html: '<svg viewBox="0 24 100 74" style="width:100%;height:100%;overflow:visible"><g data-l="b"></g></svg>', w: 100, h: 74, x: 50, y: 61, z: 9, label: 'The bubbles' }); box.el.style.pointerEvents = 'none'; X.g(box); var layer = box.el.querySelector('[data-l=b]');
        // what every bubble is now: bunch i has size[i] small ones
        var sizes = function () { var o = [], i; for (i = 0; i < r.b; i++) o.push(r.kind === 'split' && i < r.a ? r.x : d.m * (pend && pend.hit[i] ? pend.k : 1)); return o; };
        var sync = function (jump) {
          var z = sizes(); z.forEach(function (n, i) {
            var mine = bubs.filter(function (q) { return q.i === i; }), h = home(i), k; for (k = mine.length; k < n; k++) { var from = mine.length ? mine[k % mine.length] : { x: h[0], y: h[1], r: 0.5 }, e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = bubble(i < r.a); if (layer) layer.appendChild(e); var q = { el: e, i: i, k: k, p: i < r.a, x: from.x, y: from.y, r: from.r, ph: (i * 5 + k) % 7 }; bubs.push(q); }
            while (mine.length > n) { var gone = mine.pop(); if (gone.el.remove) gone.el.remove(); bubs.splice(bubs.indexOf(gone), 1); }
          });
          if (!state) bubs.forEach(function (q) { var n = z[q.i], h = home(q.i), sr = n === 1 ? R0 : R0 * Math.min(0.560, 0.960 / Math.sqrt(n)), a = q.k * 2.400 + q.i, far = n === 1 ? 0 : n <= 5 ? R0 * (n === 2 ? 0.520 : 0.620) : R0 * 0.920 * Math.sqrt((q.k + 0.400) / n); if (n <= 5) a = q.k / n * Math.PI * 2 - Math.PI / 2 + (n === 2 ? Math.PI / 2 : 0); q.tx = h[0] + Math.cos(a) * far; q.ty = h[1] + Math.sin(a) * far; q.tr = sr; q.wait = 0; q.free = true; });
          if (jump || fx.calm) paint(9);
        };
        var paint = function (dt) { clock += dt; var e = dt > 1 ? 1 : Math.min(1, dt * 8); bubs.forEach(function (q) { if (q.wait > 0 && dt < 1) { q.wait -= dt; } else { q.x += (q.tx - q.x) * e; q.y += (q.ty - q.y) * e; q.r += (q.tr - q.r) * e; if (q.up) { q.ty -= dt > 1 ? 60 : dt * 40; } } var bob = q.free ? Math.sin(clock * 1.700 + q.ph) * 0.700 : 0; q.el.setAttribute('transform', 'translate(' + q.x.toFixed(2) + ' ' + (q.y + bob).toFixed(2) + ') scale(' + Math.max(0.010, q.r).toFixed(3) + ')'); q.el.setAttribute('opacity', q.up && q.y < 22 ? 0 : 1); }); };
        var raf = root.requestAnimationFrame, last = 0, loop = function (t) { if (!box.el.isConnected) return; var dt = last ? Math.min(0.050, (t - last) / 1000) : 0.016; last = t; paint(dt); raf(loop); }; if (raf && !fx.calm) raf(loop);
        var calm = function () { if (!state) return; state = ''; mood = ''; F.set(''); bubs.forEach(function (q) { q.up = false; }); sync(); };
        var allowed = function (k) { return (r.kind === 'split' ? r.a * r.x + (r.b - r.a) * d.m * k : r.b * d.m * k) <= MAX; };
        // ---- the wands. Every bubble the wand touches splits at once, and when it is let go the others follow
        [2, 3, 4, 5].forEach(function (k, j) {
          var hx = 9.500 + j * 17, sp = X.g(st.sprite({ id: 'w' + k, html: wand(k), w: 13, h: 23.500, x: hx, y: 111, z: 14, drag: 'free', label: 'A wand with ' + k + ' loops' })), held = false, refused = false; sp.el.style.touchAction = 'none';
          var touch = function () { if (refused) return; for (var i = 0; i < r.b; i++) { if (pend.hit[i] || (r.kind === 'split' && i < r.a)) continue; var h = home(i); if (Math.hypot(h[0] - sp.x, h[1] - (sp.y - 6)) < R0 + 2) { pend.hit[i] = true; sound('pop'); fx.boom(st, 'bubble', h[0], h[1], { n: 5, size: 0.700 }); sync(); } } };
          // a tap on a wand works too: it flies up by itself
          var fly = function () {
            X.sk.after(0, function () { if (st.picked === sp && st._pick) st._pick(null); }); if (busy || X.won() || !X.started()) return; calm(); if (!allowed(k)) { sound('no'); X.say('The bathroom is full of bubbles! Pop some first.'); return; } busy = true; X.say(X.askFor()); sp.moveTo(50, 52);
            X.sk.after(380, function () { busy = false; if (X.won()) return; d.rings = d.rings.concat([k]); d.m = prod(d.rings); d.moved = true; sound('ding'); fx.boom(st, 'bubble', 50, 42, { n: 14, size: 0.800 }); sp.moveTo(hx, 111); sync(); X.draw(); st.changed(); });
          };
          sp.el.addEventListener('pointermove', function () { if (!sp.el.classList.contains('sk-held')) return; if (!held) { held = true; calm(); refused = !allowed(k); pend = { k: k, hit: [] }; if (refused) { sound('no'); X.say('The bathroom is full of bubbles! Pop some first.'); } else { sound('tick'); X.say(X.askFor()); } } touch(); });
          ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { if (!held) { if (t === 'pointerup') fly(); return; } held = false; var any = pend.hit.some(function (v) { return v; }), go = !refused && t === 'pointerup' && (any || sp.y < 94); pend = null; if (go) { d.rings = d.rings.concat([k]); d.m = prod(d.rings); d.moved = true; sound('ding'); } sp.moveTo(hx, 111); sync(); X.draw(); st.changed(); }); });
        });
        K.hot(X, 'air', 50, rows === 1 ? 41 : 42, 88, rows === 1 ? 22 : 34, 'The big bubbles', function () { if (state) return; sound('pop'); bubs.forEach(function (q) { q.y -= 1.500; }); if (!d.moved) X.say('Pull a wand up here!'); }, 6);
        X.key('back', '↩', 83, 17, false, 'Put the bubbles back together', function () { calm(); if (!d.rings.length) { sound('no'); return; } d.rings = d.rings.slice(0, -1); d.m = prod(d.rings); d.moved = d.rings.length > 0; sound('chop'); sync(); }, 5, 113);
        // ---- hats on! Each duck gets one. Too many: up the nose
        var hats = function () {
          var q = bubs.filter(function (b) { return r.kind !== 'purple' || b.p; }), over = [], c = Math.min(2.900, gap * 0.400); state = 'hats'; bubs.forEach(function (b) { b.free = false; }); q.forEach(function (b, i) { if (i < r.n) { var s = seat(i); b.tx = s[0] + 1 * ds; b.ty = s[1] - 8.300 * ds; b.tr = c; b.wait = i * 0.045; } else { over.push(b); b.tx = 50 + (i % 2 ? 6 : -6); b.ty = 66; b.tr = 1; b.wait = 0.4 + i * 0.045; } });
          if (r.kind === 'purple') { var w = bubs.filter(function (b) { return !b.p; }); w.forEach(function (b, i) { var a = (i + 0.5) / w.length * Math.PI; b.tx = 50 + Math.cos(a) * 14; b.ty = 72.500 + Math.sin(a) * 5; b.tr = Math.min(4, 20 / w.length + 1); b.wait = 0.200 + i * 0.040; }); }
          if (fx.calm) paint(9); return { got: Math.min(q.length, r.n), over: over };
        };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 34, h: 26, x: 50, y: 88, label: 'The soap', hand: [58, 94], onTap: function (n) { taps = n; mood = n === 3 ? 'yay' : 'oh'; sound(['pop', 'pop', 'toot'][n - 1]); fx.boom(st, 'bubble', 50, 82, { n: 18 + n * 12, size: 1.300 }); } });
        var tub = function () {
          var g = P.grad(['#ffffff', '#f1eefb', '#d9d2ef']), s = g.def, i, n = X.memo.pals || 0; for (i = 0; i < n && i < 4; i++) s += '<g class="k-bob" style="animation-delay:-' + i * 0.500 + 's">' + D.pic(FRIENDS[i], [25, 75, 11, 89][i], 71, 12) + '</g>';
          s += hippo(50, rows === 1 ? 77 : 81.500, 0.920, mood || (X.won() ? 'yay' : ''), X.pick()); s += D.path('M1 76.500q0 -2.500 3 -2.500h92q3 0 3 2.500t-3 2.500h-1.500q-1 17 -9 20h-71q-8 -3 -9 -20h-1.500q-3 0 -3 -2.500z', g.url, 'stroke="#c9bfe6" stroke-width=".500"') + D.rect(4, 74.700, 92, 1.300, '#ffffff', 0.700); for (i = 0; i < 9; i++) s += D.circ(33 + i * 4.300, 74.500 - (i % 2) * 0.900, 2 + (i % 3) * 0.500, '#ffffff', 'opacity=".95" stroke="#d6e9f7" stroke-width=".300"'); return s;
        };
        X.memo.pals = X.memo.pals || 0; sync(true); if (!fx.calm) fx.weather(st, 'bubbles', { rate: 0.350, z: 2 });
        return {
          begin: function () { mood = ''; }, draw: function () {
            if (!X.started()) { W0.set(tub() + (X.step() === 1 ? D.oval(50, 98.500, 15, 1.500, 'rgba(70,40,90,.2)') + D.rect(37, 80, 26, 17, '#ff8fb8', 6, 'stroke="#ffffff" stroke-width="1"') + D.rect(40, 82.500, 20, 3, '#ffffff', 1.500, 'opacity=".5"') + K.txt(50, 92.500, 'SOAP', 6, '#ffffff') : '')); return; } W0.set('');
            var s = tub(), i, c = many(r, d), k = state === 'hats' ? c : r.n, all = r.kind === 'split' ? r.a * r.x + (r.b - r.a) * d.m : r.b * d.m, pu = r.a * (r.kind === 'split' ? r.x : d.m), show = X.teach >= 1 || X.help || X.won();
            for (i = 0; i < r.n; i++) { var q = seat(i), bald = state === 'hats' && i >= k; s += '<g class="' + (bald && !fx.calm ? 'k-shake' : '') + '">' + duck(q[0], q[1], ds, r.kind === 'purple' ? '#c99bff' : '#ffcf33', bald) + '</g>'; }
            // the signs: who waits, and what floats up there
            s += P.plank(83, 102, 29, 6.800, r.n + (r.kind === 'purple' ? ' purple' : ' ducks'), 4.300); if (show && !state && d.m > 1 || X.won()) s += D.rect(86, 26, 12, 14, '#ffffff', 3, 'stroke="#a855f7" stroke-width=".800"') + D.frac(92, 32.600, pu, all, 5, INKY);
            V.set(s); if (fx.calm) paint(0.100);
          },
          point: function () { if (state || d.m === r.x) return null; if (!X.help) return X.teach >= 1 && !d.moved ? [57, rows === 1 ? 52 : 57] : null; if (d.rings.length && r.x % d.m) return [85, 117]; var need = r.x / d.m; if (need > 5) need = need % 3 ? need / 2 : 3; return [9.500 + (need - 2) * 17 + 2, 113]; },
          miss: function () { var h = hats(), bald = r.n - h.got, n = h.over.length; X.say('Hats on, everybody...'); X.later(1900, function () { if (n) { mood = 'sneeze'; h.over.forEach(function (b) { b.up = true; b.tx = 10 + (b.i * 17 + b.k * 29) % 80; b.wait = 0; }); sound('toot'); fx.shake(st, 1.600); fx.boom(st, 'bubble', 50, 66, { n: 50, size: 1.400 }); F.set('<g class="k-pop">' + D.text(50, 52, 'ACHOO!', 13, '#8b2fd0', 'middle', '#ffffff') + '</g>'); X.say(n + (n === 1 ? ' bubble' : ' bubbles') + ' too many, right up her nose!'); } else { mood = 'oh'; sound('no'); F.set('<g class="k-pop">' + D.text(50, 52, 'QUACK?', 12, '#c2410c', 'middle', '#ffffff') + '</g>'); X.say(bald + (bald === 1 ? ' duck has' : ' ducks have') + ' no hat. Quack!'); } }); X.later(6800, function () { calm(); X.say(X.askFor()); }); },
          win: function () { hats(); mood = 'yay'; X.memo.pals += 1; X.sk.after(1300, function () { fx.boom(st, 'bubble', 50, 80, { n: 40, size: 1.200 }); fx.boom(st, 'star', 50, 84, { n: 20 }); sound('ding'); }); var end = X.index === X.total - 1; X.say(end ? 'All clean! The whole zoo is in the tub!' : ['Quack! Every duck has a hat.', 'Is there room for one more in the tub?', 'So fancy! Hilda claps.', 'Somebody dropped the soap. Whoops!'][X.index % 4]); if (end) X.sk.after(1700, function () { fx.finale(X, ['#c77dff', '#ffffff', '#ff8fb8', '#8fdcff']); }); }
        };
      }
    });
  });
})();
