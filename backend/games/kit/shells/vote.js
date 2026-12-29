/* Sidekick game shell: vote. Pet Vote, for bar graphs. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   An election on the village green. Three kinds of pets come to vote. The child takes hold of the roof of a tower of seats and pulls it up:
   one square is one seat, so the tower IS the bar. Then everybody runs to the seats, and the picture says if the graph was right.
     votes: [3, 5, 2]              one seat for each voter (1 to 10 of each kind)                              trap: [3, 4, 2]  heights in squares
     votes: [4, 2, 6], scale: 2    every square is a bench for two voters, and the side counts by twos         trap: [4, 2, 6]  (one square for each voter)
   Too few squares: somebody is left standing on the roof, wobbling. Too many: empty seats with a cobweb. The kind with the most votes wears the prize.
   A tap on a pet makes it hop and say its number, so a mixed crowd can be counted.
   Teaching fades: round 1 has the crowd lined up by kind, round 1 and 2 write the votes on the roof. After that nothing until a miss.
   Round keys: votes, scale, trap ([bar, bar, bar] heights in the known slip), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no bell), prizes (six emoji), rounds (3 to 6).
               To re-theme: pets [['🐶', '🐱', '🐰'], ...] (one set of three for each round, reused in turn). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, TOP = 10;
  var NAMES = { '🐶': ['dog', 'dogs'], '🐱': ['cat', 'cats'], '🐰': ['bunny', 'bunnies'], '🐹': ['hamster', 'hamsters'], '🐢': ['turtle', 'turtles'], '🐠': ['fish', 'fish'], '🦜': ['parrot', 'parrots'], '🐴': ['horse', 'horses'], '🐷': ['pig', 'pigs'], '🐸': ['frog', 'frogs'], '🦔': ['hedgehog', 'hedgehogs'], '🐥': ['chick', 'chicks'] };
  var nm = function (e, n) { return (NAMES[e] || [e, e])[n === 1 ? 0 : 1]; }, count = function (n, e) { return n + ' ' + nm(e, n); }, Cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  // what the vote is about, and what the winners get
  var ABOUT = [['Who gets the sofa?', 'get the sofa'], ['Who picks the movie?', 'pick the movie'], ['Who gets the top bunk?', 'get the top bunk'], ['Who gets the last pancake?', 'get the pancake'], ['Who is the boss today?', 'are the boss today']];

  // ------------------------------------------------------------ the towers: three bars on a board, squares CH tall, standing on GB
  var GX = [28, 54, 80], W = 19, GB = 107, CH = 4.7, ROOF = 3.6, COL = ['#ff8a4c', '#3f9be0', '#9a63dc'];
  var top = function (h) { return GB - h * CH; };

  K.look('vote', { world: 'none|none|0||chip|2', host: '🐼', fx: 'bell',
    art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#8fd3ff', '#d6f1ff', '#fff3d6']), m = P.grad(['#a6dc7c', '#7cc561']), d = P.grad(['#e0a96d', '#b9773f']), s = g.def + m.def + d.def + D.rect(0, 0, 100, T, g.url), i;
      s += P.sun(84, o - 14, 5) + P.cloud(20, o - 15, 1.1) + P.cloud(58, o - 9, 0.8);
      s += D.path('M0 ' + (o + 30) + 'q24 -12 50 -5t50 -5V' + (o + 60) + 'H0z', '#c3e8a0') + P.house(9, o + 30, 0.9, '#ffe3b8', '#e4572e') + P.house(91, o + 29, 0.9, '#ffd6e0', '#7a63c9') + P.tree(21, o + 29, 0.7) + P.tree(79, o + 28, 0.7, '#6cbf5a');
      s += D.path('M0 ' + (o + 32) + 'q30 -5 52 -2t48 -2V' + T + 'H0z', m.url) + P.grass(0, o + 57, 100, '#69b150', 30);
      s += P.bunting(-2, o + 25, 52, 9) + P.bunting(50, o + 25, 52, 9);
      // the deck the towers stand on
      s += D.rect(0, o + 106.6, 100, T - o - 106, d.url); for (i = 0; i < 9; i++) s += D.line(i * 12.5, o + 107, i * 12.5, T, '#9a5f30', 0.35, 'opacity=".5"');
      return s + D.rect(0, o + 106.2, 100, 1.1, '#f3cf9c');
    } });

  S.shell.add('vote', function (spec) {
    var SETS = K.themed(spec.pets, [['🐶', '🐱', '🐰'], ['🐹', '🐢', '🐠'], ['🦜', '🐴', '🐷'], ['🐸', '🦔', '🐥']], function (v) { return Array.isArray(v) && v.length === 3; });
    var pets = function (G) { return SETS[G.index % SETS.length]; }, best = function (r) { return r.votes.indexOf(Math.max.apply(null, r.votes)); };
    var pull = function (h) { var out = []; h.forEach(function (n, i) { if (n) out.push({ drag: 'top' + (i + 1), toXY: [GX[i], top(n) - ROOF] }); }); return out; };
    return K.build('vote', spec, {
      picks: ['👑', '🎩', '🧢', '🎀', '🌻', '🍌'], pickKey: 'prizes', pickLabel: 'This is what the winner wears', lines: ['Pick a prize for the winner!', 'Call the voters! Ring the bell 3 times.'], intro: 'Pick a prize. Ring the bell!',
      host: '🐼', hostLabel: 'Panda, who counts the votes', emoji: '📊', done: 'Every vote is counted!', last: 'Last vote. You can do it!', askSize: 4.2, cheerAt: [50, 33], finale: 3200, height: 124,
      star: function (G) { return pets(G)[best(G.r)]; },
      read: function (o, name) {
        var v = o.votes, sc = o.scale == null ? 1 : o.scale, t = o.trap, whole = function (x) { return typeof x === 'number' && x % 1 === 0; };
        if (!Array.isArray(v) || v.length !== 3 || (sc !== 1 && sc !== 2) || !v.every(function (x) { return whole(x) && x >= 1 && x <= 10 && x % sc === 0; })) fail('vote', name + ' needs `votes`: three counts from 1 to 10 that fit the `scale` (1 or 2)');
        var ans = v.map(function (x) { return x / sc; });
        if (!Array.isArray(t) || t.length !== 3 || !t.every(function (x) { return whole(x) && x >= 0 && x <= TOP; }) || String(t) === String(ans) || String(t) === '0,0,0') fail('vote', name + ' needs a `trap`: three bar heights that are not the answer');
        return { votes: v, scale: sc, ans: ans, trap: t };
      },
      like: function (r) { return 'by' + r.scale; },
      data: function () { return { h: '0,0,0' }; },
      say: function (G) { return G.r.scale > 1 ? 'Count each kind. Pull up a bench for every two.' : 'Count each kind. Pull up a seat for every voter.'; },
      ask: function (G) { return ABOUT[G.index % ABOUT.length][0] + (G.r.scale > 1 ? ' Two voters share a bench!' : ' Every voter needs a seat!'); },
      action: 'Sit down!',
      win: function (G) { var r = G.r, p = pets(G); return 'Yes! ' + count(r.votes[0], p[0]) + ', ' + count(r.votes[1], p[1]) + ' and ' + count(r.votes[2], p[2]) + '.'; },
      why: function (G) { return G.r.scale > 1 ? 'One square is a bench for 2. Count the voters by 2s.' : 'One square is one voter. Count each kind again.'; },
      how: function (G) { var p = pets(G), two = G.r.scale > 1; return [two ? 'A bench is for 2. Pull up benches for the ' + nm(p[0]) + '.' : 'Count the ' + nm(p[0]) + '. Pull up a seat for each one.', { at: 1, say: 'Now the ' + nm(p[1]) + '.' }, { at: 2, say: 'And the ' + nm(p[2]) + '. Then call them!' }]; },
      lesson: function (G) {
        var r = G.r, p = pets(G), two = r.scale > 1, w = best(r), by2 = function (n) { var l = [], v; for (v = 2; v <= n; v += 2) l.push(v); return l.join(', '); }, sq = function (n) { return n + (n === 1 ? ' square' : ' squares'); };
        return two ? ['One square is 2 votes. ' + Cap(count(r.votes[0], p[0])) + ': ' + (r.ans[0] === 1 ? 'just 1 square.' : by2(r.votes[0]) + '. ' + Cap(sq(r.ans[0])) + '.')].concat([1, 2].map(function (i) { return { at: i, say: Cap(count(r.votes[i], p[i])) + ': ' + (r.ans[i] === 1 ? 'just 1 square.' : by2(r.votes[i]) + '. That is ' + sq(r.ans[i]) + '.') }; }))
          : ['Count only the ' + nm(p[0]) + ': ' + r.votes[0] + '. That is ' + sq(r.votes[0]) + ' up.', { at: 1, say: 'Only the ' + nm(p[1]) + ': ' + r.votes[1] + '. One square for each vote.' }, { at: 2, say: Cap(count(r.votes[2], p[2])) + '. The tallest bar wins: ' + nm(p[w]) + '!' }];
      },
      steps: function (G, slip) { return pull(slip ? G.r.trap : G.r.ans); },
      check: function (r, d) { return d.h === String(r.ans); }, trap: function (r, d) { return d.h === String(r.trap); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, E = pets(X.G), h = [0, 0, 0], sc = r.scale, about = ABOUT[X.index % ABOUT.length], live = function () { return X.started() && !X.won() && !st.locked; };
        var board = K.view(X, 0, 26, 100, 98, 3), mob = K.view(X, 0, 26, 100, 98, 13, true), front = K.view(X, 0, 26, 100, 98, 14, true), rung = X.gate ? 0 : 3, run = null, prize = false, party = false;
        // ---- the voters: a list, a place for each, and a hop from place to place
        var list = [], cells = [], i, j; for (i = 0; i < 3; i++) for (j = 0; j < r.votes[i]; j++) list.push({ k: i, j: j, n: 0, x: (i + j) % 2 ? 108 : -8, y: 44, s: 1, hop: 0 });
        for (i = 0; i < 32; i++) cells.push(i); cells = K.mix(cells, 'vote' + X.index + r.votes).slice(0, list.length);
        var lined = function () { return X.teach >= 2 || X.help; };
        var place = function (q, n) {   // where a voter waits on the green
          if (lined()) return [9.5 + q.j * 9, 33.4 + q.k * 8.7]; var c = cells[n], a = c % 8, b = Math.floor(c / 8);
          return [8.4 + a * 11.5 + (b % 2 ? 2.6 : 0) + ((n * 7) % 3) * 0.5, 31 + b * 6.6 + ((n * 5) % 3) * 0.3];
        };
        var seat = function (q) { return [GX[q.k] + (sc > 1 ? (q.j % 2 ? 4.2 : -4.2) : 0), top(Math.floor(q.j / sc)) - CH / 2 - 0.2]; };
        var nodes = null, on = false, t0 = 0;
        var paint = function () { mob.set(list.map(function (q, n) { return '<g data-v="' + n + '">' + D.oval(0, 3.3, 2.8, 0.7, 'rgba(30,70,20,.22)') + D.pic(E[q.k], 0, 0, 7.8) + (q.n && !run ? D.circ(3.1, 2.4, 2.1, '#fffdf4', 'stroke="' + COL[q.k] + '" stroke-width=".5"') + K.txt(3.1, 3.5, q.n, 3, '#3b2a55') : '') + '</g>'; }).join('')); nodes = mob.sprite.el.querySelectorAll('[data-v]'); put(); };
        var put = function () { if (nodes) list.forEach(function (q, n) { if (nodes[n]) nodes[n].setAttribute('transform', 'translate(' + q.x.toFixed(2) + ' ' + (q.y - q.hop).toFixed(2) + ') scale(' + q.s.toFixed(3) + ')'); }); };
        var tick = function (t) {
          if (!mob.sprite.el.isConnected) { on = false; return; } var dt = Math.min(0.05, t0 ? (t - t0) / 1000 : 0.016), busy = false; t0 = t;
          list.forEach(function (q) {
            if (q.wait > 0) { q.wait -= dt; busy = true; return; } if (q.p == null) return; q.p = Math.min(1, q.p + dt / q.ms); var e = q.p < 0.5 ? 2 * q.p * q.p : 1 - Math.pow(2 - 2 * q.p, 2) / 2; busy = true;
            q.x = q.a[0] + (q.b[0] - q.a[0]) * e; q.y = q.a[1] + (q.b[1] - q.a[1]) * e; q.s = q.a[2] + (q.b[2] - q.a[2]) * e; q.hop = Math.abs(Math.sin(q.p * Math.PI * q.hops)) * (q.hops > 1 ? 3 : 7); if (q.p >= 1) { q.p = null; q.hop = 0; if (q.end) q.end(); }
          });
          list.forEach(function (q) { if (q.wob) { q.hop = Math.abs(Math.sin(t / 170 + q.j)) * 1.5; busy = true; } });
          put(); if (busy) window.requestAnimationFrame(tick); else on = false;
        };
        var wake = function () { if (!on) { on = true; t0 = 0; window.requestAnimationFrame(tick); } };
        // send a voter somewhere: [x, y, size], after a wait, in hops
        var send = function (q, to, wait, hops, end) { q.b = to; q.wob = false; if (fx.calm) { q.x = to[0]; q.y = to[1]; q.s = to[2]; q.hop = 0; q.p = null; if (end) end(); return; } q.a = [q.x, q.y, q.s]; q.p = 0; q.wait = wait || 0; q.ms = Math.max(0.35, Math.min(0.8, Math.hypot(to[0] - q.x, to[1] - q.y) / 70)); q.hops = hops || 1; q.end = end; wake(); };
        var gather = function () { list.forEach(function (q, n) { if (q.k < rung) { var p = place(q, n); send(q, [p[0], p[1], 1], q.j * 0.03, 3); } }); put(); };
        // ---- pull a tower up or down
        var grips = GX.map(function (x, i) { var sp = X.g(st.sprite({ id: 'top' + (i + 1), html: '', w: W + 3, h: 9.6, x: x, y: top(0) - ROOF, z: 12, drag: 'free', label: 'The roof of the tower for the ' + nm(E[i]) + '. Pull it up' })); sp.el.style.transition = 'opacity .2s'; sp.el.style.touchAction = 'none'; return sp; });
        var hang = function () { grips.forEach(function (sp, i) { sp.x = GX[i]; sp.y = top(h[i]) - ROOF; sp.el.style.setProperty('--x', sp.x.toFixed(3)); sp.el.style.setProperty('--y', sp.y.toFixed(3)); }); };
        var fresh = function () { X.wave += 1; X.say(X.askFor()); if (run) { run = null; paint(); gather(); } };
        var set = function (i, v) { v = Math.max(0, Math.min(TOP, v)); if (v === h[i]) return; sound(v > h[i] ? 'pop' : 'tick'); h[i] = v; d.h = String(h); d.moved = h.some(function (q) { return q > 0; }); X.draw(); st.changed(); };
        grips.forEach(function (sp, i) {
          var hold = null, el = sp.el;
          el.addEventListener('pointerdown', function (e) { if (!live() || e.button > 0) return; hold = { dy: top(h[i]) - st.toUnits(e.clientX, e.clientY).y }; fresh(); X.draw(); });
          el.addEventListener('pointermove', function (e) { if (!hold) return; set(i, Math.round((GB - st.toUnits(e.clientX, e.clientY).y - hold.dy) / CH)); hang(); });
          ['pointerup', 'pointercancel'].forEach(function (t) { el.addEventListener(t, function () { hold = null; st._pick(null); hang(); }); });
          el.addEventListener('keydown', function (e) { if (!live() || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); fresh(); set(i, h[i] + (e.key === 'ArrowUp' ? 1 : -1)); });
        });
        // a finger on the tower or over it: the roof comes to that square, and follows
        var col = null; K.touch(st, { x: 14, y: 57, w: 80, h: 50, z: 8, on: live, start: function (p) { col = null; GX.forEach(function (x, i) { if (Math.abs(p[0] - x) <= W / 2 + 1) col = i; }); if (col == null) K.nope(st, p[0], p[1]); else fresh(); }, value: function () { return col == null ? 0 : h[col]; }, want: function (x, y) { return col == null ? null : Math.max(0, Math.min(TOP, Math.ceil((GB - y) / CH))); }, set: function (v) { set(col, v); } });
        // a tap on a voter: it hops and says its number
        K.touch(st, { x: 2, y: 27, w: 96, h: 29, z: 8, on: live, tap: function (x, y) {
          var hit = null, near = 5.4; list.forEach(function (q) { var a = Math.hypot(q.x - x, q.y - y); if (a < near) { near = a; hit = q; } }); if (!hit || run) return run ? '' : null;
          if (!hit.n) hit.n = list.filter(function (q) { return q.k === hit.k && q.n; }).length + 1; sound('tick'); paint(); send(hit, [hit.x, hit.y, 1], 0, 1); return ''; } });
        X.play({ emoji: '🔔', size: 13, x: 50, y: 84, label: 'The bell on the green', onTap: function (n) { rung = n; sound('ding'); fx.boom(st, 'ring', 50, 80, { colors: ['#ffe9a8'], size: 1.3 }); list.forEach(function (q, m) { if (q.k === n - 1) { var p = place(q, m); send(q, [p[0], p[1], 1], q.j * 0.05, 3); } }); } });
        if (!X.memo.win) X.memo.win = [];
        paint(); if (rung) gather();
        // ---- everybody runs to the seats. Who has none stands on the roof, and the rest stay on the green
        var sit = function () {
          run = { left: [0, 0, 0] }; paint();
          list.forEach(function (q) {
            var room = h[q.k] * sc, w = 0.1 + q.j * 0.09 + q.k * 0.12, s, over = q.j - room; if (over < 0) { s = seat(q); send(q, [s[0], s[1], 0.74], w, 1, function () { sound('tick'); }); return; }
            run.left[q.k] += 1; send(q, over < 2 && h[q.k] < 10 ? [GX[q.k] + (over ? 1 : -0.8), top(h[q.k]) - 10.4 - over * 5, 0.85] : [GX[q.k] - 6 + (over - 2) * 6, 50, 1], w, 1, function () { q.wob = !fx.calm; });
          });
        };
        var towers = function () {
          var s = '', b = P.grad(['#fffdf6', '#fdf1d8']), i, j, x, y, c, lab = X.teach >= 1 || X.help || X.won();
          s += b.def + D.rect(4, 56.6, 93.500, 51, 'rgba(70,40,20,.2)', 2.4) + D.rect(3.500, 56, 93.500, 51.200, b.url, 2.4, 'stroke="#c98d52" stroke-width="1"');
          for (j = 0; j <= TOP; j++) { y = top(j); s += D.line(13.500, y, 95, y, j ? '#ead3ab' : '#8a5a30', j ? 0.3 : 0.9) + K.txt(11.600, y + 1.200, j * sc, 3.5, '#5a3c20', 'end'); }
          for (i = 0; i < 3; i++) {
            x = GX[i] - W / 2; c = P.grad([P.light(COL[i], 0.62), P.light(COL[i], 0.42)]); s += c.def;
            for (j = 0; j < h[i]; j++) {
              y = top(j + 1); s += D.rect(x, y, W, CH, c.url, 0, 'stroke="' + P.dark(COL[i], 0.28) + '" stroke-width=".5"');
              s += (sc > 1 ? [x + 0.9, x + W / 2 + 0.3] : [x + 1.4]).map(function (q) { return D.rect(q, y + CH - 1.500, sc > 1 ? W / 2 - 1.2 : W - 2.8, 1.200, COL[i], 0.6); }).join('');
              if (run && j * sc >= r.votes[i]) s += '<g class="k-pop">' + D.pic('🕸', GX[i] + (j % 2 ? 4 : -4), y + CH / 2, 4.400) + '</g>';
            }
            // whose tower it is
            s += D.pic(E[i], GX[i], 113, 8.600) + (NAMES[E[i]] ? D.text(GX[i], 121.400, nm(E[i]), 4.300, '#4a2408', 'middle', '#fbe3bd') : '');
          }
          return s + D.text(9, 113, 'votes', 3.600, '#4a2408', 'middle', '#fbe3bd');
        };
        var roof = function (i, lab, go) {
          var c = COL[i], g = P.grad([P.light(c, 0.15), P.dark(c, 0.12)]), n = h[i] * sc, w = W + 3, s = g.def, q;
          s += D.path('M1.500 8.400L4.400 3.200H' + (w - 4.4) + 'L' + (w - 1.500) + ' 8.400z', g.url, 'stroke="' + P.dark(c, 0.35) + '" stroke-width=".5"'); for (q = 0; q < 5; q++) s += D.path('M' + (1.500 + q * 3.800) + ' 8.200h3.800q0 1.700 -1.900 1.700t-1.900 -1.700z', q % 2 ? '#fffaf0' : P.light(c, 0.1), 'stroke="' + P.dark(c, 0.35) + '" stroke-width=".25"');
          s += '<g' + (go ? ' class="k-glow"' : '') + '>' + D.circ(w / 2, 4.400, 4.200, '#fffdf6', 'stroke="' + P.dark(c, 0.3) + '" stroke-width=".7"') + '</g>' + (lab && n ? K.txt(w / 2, 6, n, 4.600, P.dark(c, 0.5)) : D.path('M' + (w / 2 - 1.700) + ' 3.500l1.700 -1.800 1.700 1.800M' + (w / 2 - 1.700) + ' 5.500l1.700 1.800 1.700 -1.800', 'none', 'stroke="' + P.dark(c, 0.4) + '" stroke-width="1"'));
          return '<svg viewBox="0 0 ' + w + ' 9.6" style="width:100%;height:100%;overflow:visible;pointer-events:none;display:block">' + s + '</svg>';
        };
        var next = function () { for (var i = 0; i < 3; i++) if (h[i] !== r.ans[i]) return i; return -1; };
        return {
          begin: function () { rung = 3; gather(); },
          draw: function () {
            var lab = X.teach >= 1 || X.help || X.won(), n = next(), f = '', w = best(r), i, x; board.set(towers());
            grips.forEach(function (sp, i) { sp.set({ html: roof(i, lab, live() && !X.demo && !run && (X.teach >= 2 ? n === i : X.teach >= 1 && !d.moved)), w: W + 3, h: 9.6 }); }); hang();
            if (prize) f += '<g class="k-fall">' + D.pic(X.pick(), GX[w], top(h[w]) - 12.4, 11.5) + '</g>';
            if (prize && X.memo.win.length && !X.demo) { var L = X.memo.win; f += '<g class="k-pop">' + L.map(function (e, q) { x = 50 + (q - (L.length - 1) / 2) * 17; return '<g' + (party ? ' class="k-bob" style="animation-delay:-' + q * 0.3 + 's"' : '') + '>' + D.oval(x, 48.600, 5, 1, 'rgba(30,70,20,.25)') + D.pic(e, x, 42.500, 11.500) + D.pic(X.pick(), x, 34.800, 6.400) + '</g>'; }).join('') + '</g>'; }
            front.set(f);
          },
          point: function () { var i = next(); return !run && i >= 0 && (X.teach >= 2 || (X.teach >= 1 && !d.moved)) ? [GX[i] + 2, top(h[i]) - ROOF + 3] : null; },
          miss: function () {
            var i = next(), over = h[i] * sc - r.votes[i], e = E[i]; sit(); X.draw();
            X.say(X.solo ? (over > 0 ? 'Hm. Some seats stay empty!' : 'Oh no! Somebody has no seat!') : over > 0 ? (sc > 1 ? over / 2 + (over === 2 ? ' bench is' : ' benches are') : over + (over === 1 ? ' seat is' : ' seats are')) + ' empty! Count the ' + nm(e) + ' again.' : 'Oh no! ' + count(-over, e) + (over === -1 ? ' has' : ' have') + ' no seat!');
            X.later(5200, function () { run = null; paint(); gather(); X.say(X.askFor()); });
          },
          win: function () {
            var w = best(r), e = E[w]; sit(); if (!X.demo) X.memo.win.push(e); X.say('The ' + nm(e) + ' ' + about[1] + '! ' + r.votes[w] + ' votes.');
            X.sk.after(fx.calm ? 0 : 1300, function () { prize = true; X.draw(); sound('yes'); fx.boom(st, 'confetti', GX[w], top(h[w]) - 8, { n: 34 }); });
            if (!X.demo && X.index === X.total - 1) X.sk.after(2700, function () { party = true; X.draw(); fx.finale(X, ['#ffd23f', '#ff8fb3', '#9ad0ff', '#b9f18c']); });
          }
        };
      }
    });
  });
})();
