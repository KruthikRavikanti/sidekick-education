/* Sidekick game shell: casefile. Case Board, for answering from what the text says. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   A detective's cork board at night. In the middle hang three photos, around them four notes. Every note is true, but only some of them prove who did it.
   The child takes hold of a note and pulls a red string from it to the photo it points to. The strings that hold are the answer.
     q: 'Who ate the pie?'
     suspects: [{ e: '🐶', n: 'Dog' }, { e: '🐱', n: 'Cat' }, { e: '🦜', n: 'Bird' }], who: 1
     notes: ['Muddy paw prints go to the dog bed.', 'The kitchen clock is blue.', 'The pie was apple.', 'There are crumbs on the dog bed.']
     clues: [1, 4]                               the notes that prove it (counted from 1). On the board the notes hang in another order every round
     trap: { who: 2, clues: [1, 4] }             the known slip. `clues: []` is allowed: the right photo, and no proof at all
     tell: ['...', '...', '...']                 what a tutor says about this case: one line for each clue, then one for the photo
   A miss plays out: somebody no note points to has an alibi ("I was in the bath!"), a note that proves nothing drops its string ("True. But so what?"),
   and the right one without proof says "Says who? Prove it!". When it all fits the strings go tight and gold, and the one who did it owns up.
   Closed cases stand on the desk with their photo, more and more of them.
   Round keys: q, suspects (3), who, notes (4), clues, trap, tell, teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), detectives (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a2418', RED = '#d92f3a';
  var ALIBI = [['I was in the bath!', '🛁'], ['I was fast asleep!', '😴'], ['I was up in a tree!', '🌳'], ['I was at the dentist!', '🦷'], ['I was washing socks!', '🧦']], SORRY = ['OK, OK! It was me.', 'You got me!', 'How did you know?', 'Fine. I did it!', 'Wow, you are good!'];
  var PAPER = [['#fff3a8', '#e9cf57'], ['#ffffff', '#cfd8e6'], ['#d9f0ff', '#9cc7e4'], ['#ffe1d3', '#eab199']];

  // ------------------------------------------------------------ the board: photos in the middle, two notes over them and two under them
  var SX = [20, 50, 80], SY = 65, NX = [26.5, 73.5], NY = [35.4, 95.4], NW = 45, NH = 17;
  var spot = function (slot) { return [NX[slot % 2], NY[slot > 1 ? 1 : 0]]; }, tack = function (slot) { return [NX[slot % 2], slot > 1 ? NY[1] - NH / 2 + 0.6 : NY[0] + NH / 2 - 0.6]; };
  var end = function (slot, s) { return [SX[s - 1] + (slot % 2 ? 5 : -5), slot > 1 ? SY + 12 : SY - 11.4]; };
  var pin = function (x, y, c) { return D.oval(x + 0.7, y + 1.5, 1.5, 0.6, 'rgba(40,20,10,.35)') + D.line(x, y, x + 0.4, y + 1.4, '#8c93a8', 0.5) + D.circ(x, y - 0.6, 1.9, P.dark(c, 0.2)) + D.circ(x, y - 0.9, 1.7, c) + D.circ(x - 0.5, y - 1.5, 0.5, '#ffffff', 'opacity=".8"'); };
  var string = function (a, b, c, sag, w) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag; return D.path('M' + a[0].toFixed(2) + ' ' + (a[1] + 0.6).toFixed(2) + 'Q' + mx.toFixed(2) + ' ' + (my + 0.8).toFixed(2) + ' ' + b[0].toFixed(2) + ' ' + (b[1] + 0.6).toFixed(2), 'none', 'stroke="rgba(40,20,10,.28)" stroke-width="' + w + '"') + D.path('M' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'Q' + mx.toFixed(2) + ' ' + my.toFixed(2) + ' ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2), 'none', 'stroke="' + c + '" stroke-width="' + w + '"'); };

  K.look('casefile', { world: 'none|none|0||pluck|-3', host: '🧔', fx: 'snip',
    art: function (p) {
      var T = p.T, o = p.top, g = P.grad(['#2b2f55', '#4a3f68', '#6d4f62']), f = P.grad(['#a8683a', '#7c4726']), c = P.grad(['#e3b47d', '#cd9457']), d = P.grad(['#9a5a34', '#6b3a22']), s = g.def + f.def + c.def + d.def + D.rect(0, 0, 100, T, g.url), i;
      // the window with the moon, and the shelf
      s += D.rect(5, o - 25, 24, 21, '#1d2347', 1.5, 'stroke="#8a5a3a" stroke-width="1.4"') + P.moon(20, o - 17, 3.4) + [[9, -20], [13, -12], [24, -9], [10, -8]].map(function (q) { return D.circ(q[0], o + q[1], 0.4, '#ffffff'); }).join('') + D.line(17, o - 25, 17, o - 4, '#8a5a3a', 0.9) + D.line(5, o - 14.500, 29, o - 14.500, '#8a5a3a', 0.9);
      s += D.rect(42, o - 8, 52, 1.800, '#8a5a3a', 0.5) + p.pic('📚', 50, o - 13.200, 10) + p.pic('🔎', 63, o - 12.500, 8) + p.pic('☕', 74, o - 12.200, 7.500) + p.pic('🗝', 85, o - 12.200, 7);
      // the cork board
      s += D.rect(0.600, o + 20.500, 98.800, 86.500, 'rgba(20,10,20,.35)', 2.6) + D.rect(1, o + 19.500, 98, 86.500, f.url, 2.4) + D.rect(3, o + 21.500, 94, 82.500, c.url, 1);
      for (i = 0; i < 150; i++) s += D.circ(4 + p.rnd() * 92, o + 23 + p.rnd() * 79, 0.25 + p.rnd() * 0.45, p.rnd() > 0.5 ? '#b67c43' : '#f0cb98', 'opacity=".55"');
      s += P.glow(50, o + 62, 52, '#fff2c9', 0.5);
      // the desk
      return s + D.rect(0, o + 108.500, 100, T - o - 108, d.url) + D.rect(0, o + 108, 100, 1.200, '#c98a58');
    } });

  S.shell.add('casefile', function (spec) {
    return K.build('casefile', spec, {
      picks: ['🦉', '🦊', '🐸', '🐼', '🐶', '🐱'], pickKey: 'detectives', pickLabel: 'Pick this detective', lines: ['Pick a detective!', 'Stamp the case file! Tap 3 times.'], intro: 'Pick a detective. Stamp the file!',
      host: '🧔', hostLabel: 'The chief', emoji: '🗝', done: 'Every case is closed!', last: 'Last case. You can do it!', askSize: 4.2, cheerAt: [50, 33], height: 124, finale: 3000,
      star: function (G) { return G.r.suspects[G.r.who - 1].e; },
      read: function (o, name) {
        var s = o.suspects, nn = o.notes, c = (o.clues || []).slice().sort(), t = o.trap || {}, tc = (t.clues || []).slice().sort(), ok = function (l) { return l.every(function (v) { return v % 1 === 0 && v >= 1 && v <= 4; }); };
        if (!o.q || !Array.isArray(s) || s.length !== 3 || !s.every(function (x) { return x && x.e && x.n; }) || !(o.who >= 1 && o.who <= 3)) fail('casefile', name + ' needs `q`, three `suspects` ({ e, n }) and `who`');
        if (!Array.isArray(nn) || nn.length !== 4 || !c.length || !ok(c) || !ok(tc) || !(t.who >= 1 && t.who <= 3) || (t.who === o.who && String(tc) === String(c))) fail('casefile', name + ' needs four `notes`, `clues`, and a `trap` that is not the right board');
        return { q: o.q, suspects: s, who: o.who, notes: nn, clues: c, trapWho: t.who, trapClues: tc, order: K.mix([0, 1, 2, 3], o.q + nn[0]) };   // order: which note hangs in which place, so the proof is never just the first two
      },
      data: function () { return { who: 0, pins: '' }; },
      say: function () { return 'Read the notes. Pull the proof to the one who did it.'; },
      ask: function (G) { return G.r.q + ' Pull the proof to that photo!'; }, action: 'Case closed!',
      win: function (G) { return 'Yes! The notes point to ' + G.r.suspects[G.r.who - 1].n + '.'; },
      why: function () { return 'A note is proof only if it points to who did it. Find where the notes say so.'; },
      how: function (G) { return ['Hold a note. Pull its string to the one it points to.'].concat(G.r.clues.length > 1 ? [{ at: 1, say: 'Here is more proof. The other notes prove nothing.' }] : []); },
      lesson: function (G) { var r = G.r, k = r.clues.length, t = G.o.tell; return t ? t.map(function (l, i) { return { at: Math.min(i, k), say: l }; }) : ['Read this note. Which of the three does it point to?', { at: 1, say: 'Here is one more that points the same way.' }, { at: k, say: 'They all point to ' + r.suspects[r.who - 1].n + '. The others prove nothing.' }]; },
      // first the notes, then the name: the answer comes from the notes
      steps: function (G, slip) { var r = G.r, w = slip ? r.trapWho : r.who, l = slip ? r.trapClues : r.clues; return l.length ? l.map(function (v) { return { drag: 'f' + v, toXY: end(r.order.indexOf(v - 1), w) }; }) : [{ tap: 's' + w }]; },
      check: function (r, d) { return d.who === r.who && d.pins === r.clues.join(','); }, trap: function (r, d) { return d.who === r.trapWho && d.pins === r.trapClues.join(','); },
      ready: function (r, d) { return d.who > 0; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, to = [0, 0, 0, 0], slot = function (i) { return r.order.indexOf(i); }, live = function () { return X.started() && !X.won() && !st.locked; };
        var B = K.view(X, 0, 26, 100, 98, 4), F = K.view(X, 0, 26, 100, 98, 11), hold = null, out = null, limp = [], done = false, papers = [], tabs = [];
        if (!X.memo.closed) X.memo.closed = [];
        // the notes: paper with the words on it
        r.notes.forEach(function (t, i) { var q = spot(slot(i)), sp = X.g(st.sprite({ html: '', w: NW, h: NH, x: q[0], y: q[1], z: 5, label: 'Note: ' + t })); sp.el.style.pointerEvents = 'none'; papers.push(sp); });
        // whose photo is circled
        var circle = function () { var n = [0, 0, 0, 0], i; to.forEach(function (s) { n[s] += 1; }); for (i = 1; i <= 3; i++) if (n[i] && (!d.who || n[i] > n[d.who] || !n[d.who])) d.who = i; d.pins = to.map(function (s, i) { return s && s === d.who ? i + 1 : 0; }).concat(to.map(function (s, i) { return s && s !== d.who ? 'x' + (i + 1) : 0; })).filter(Boolean).join(','); d.moved = d.who > 0; };
        var fresh = function () { X.wave += 1; X.say(X.askFor()); out = null; limp = []; };
        var tie = function (i, s) { if (to[i] === s) return; to[i] = s; if (s) d.who = to.filter(function (v) { return v && v !== s; }).length ? d.who : s; else if (!to.some(function (v) { return v; })) d.who = 0; circle(); sound(s ? 'pop' : 'tick'); if (s) fx.boom(st, 'spark', end(slot(i), s)[0], end(slot(i), s)[1], { n: 7, size: 0.7, colors: ['#ff6b6b', '#ffd45c'] }); };
        var photoAt = function (x, y) { for (var s = 1; s <= 3; s++) if (Math.abs(x - SX[s - 1]) < 14.5 && Math.abs(y - SY) < 17) return s; return 0; };
        [1, 2, 3].forEach(function (s) { K.hot(X, 's' + s, SX[s - 1], SY, 24, 15, 'Photo: ' + r.suspects[s - 1].n, function () { var q = st.picked && tabs.indexOf(st.picked); out = null; limp = []; if (q >= 0 && q !== false && st.picked) { st._pick(null); tie(q, s); return; } if (to.some(function (v) { return v; })) { K.nope(st, SX[s - 1], SY); return; } d.who = d.who === s ? 0 : s; circle(); sound('pop'); }, 6); });
        // take hold anywhere on a note and pull: the string comes along. On a photo the pin can be taken off again
        r.notes.forEach(function (t, i) {
          var sp = X.g(st.sprite({ id: 'f' + (i + 1), html: '<div class="lk-hot"></div>', w: NW, h: NH, x: spot(slot(i))[0], y: spot(slot(i))[1], z: 12, drag: 'free', label: 'Note: ' + t + ' Pull its string to a photo' })), el = sp.el; tabs.push(sp); el.style.transition = 'none'; el.style.touchAction = 'none';
          el.addEventListener('pointerdown', function (e) { if (!live() || e.button > 0) return; hold = { i: i, p: null, was: to[i] }; });
          el.addEventListener('pointermove', function (e) { if (!hold || hold.i !== i) return; var p = st.toUnits(e.clientX, e.clientY), a = to[i] ? end(slot(i), to[i]) : spot(slot(i)); if (!hold.p && Math.hypot(p.x - (hold.x == null ? (hold.x = p.x) : hold.x), p.y - (hold.y == null ? (hold.y = p.y) : hold.y)) < 1.4 && Math.hypot(p.x - a[0], p.y - a[1]) < 30) return; if (!hold.p) { fresh(); sound('tick'); if (to[i]) tie(i, 0); } hold.p = [p.x, p.y]; hold.s = photoAt(p.x, p.y); X.draw(); });
          ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { if (!hold || hold.i !== i) return; var q = hold; hold = null; if (q.p) { st._pick(null); if (q.s) tie(i, q.s); else sound('tick'); } X.draw(); st.changed(); lay(); }); });
        });
        // a tap on a note whose string is out takes the string back
        K.touch(st, { x: 3, y: 26, w: 94, h: 79, z: 5, on: live, tap: function (x, y) { for (var i = 0; i < 4; i++) { var q = spot(slot(i)); if (Math.abs(x - q[0]) < NW / 2 && Math.abs(y - q[1]) < NH / 2) { if (to[i]) { fresh(); tie(i, 0); X.draw(); st.changed(); lay(); } return ''; } } return null; } });
        var lay = function () { tabs.forEach(function (sp, i) { var q = to[i] ? end(slot(i), to[i]) : spot(slot(i)); sp.set({ html: '<div class="lk-hot"></div>', w: to[i] ? 9.6 : NW, h: to[i] ? 9.6 : NH }); sp.x = sp.homeX = q[0]; sp.y = sp.homeY = q[1]; sp.el.style.setProperty('--x', q[0].toFixed(3)); sp.el.style.setProperty('--y', q[1].toFixed(3)); }); };
        var stamps = 0, file = function (n) { var g = P.grad(['#f6d38f', '#e0ad5b']), q; q = g.def + D.path('M-20 -13h13l3 3.500h24v23h-40z', '#c98f42') + D.rect(-20, -8, 40, 22, g.url, 1.500, 'stroke="#a8702c" stroke-width=".6"') + K.txt(0, -1.500, 'CASE FILE', 5, '#7a4a1c'); for (var i = 0; i < n; i++) q += '<g transform="rotate(' + [-10, 8, -4][i] + ' ' + [-11, 10, 0][i] + ' 7)">' + D.rect([-18, 3, -8][i], 3.800, 15, 6.400, 'none', 1, 'stroke="' + RED + '" stroke-width=".9"') + K.txt([-10.500, 10.500, -0.500][i], 8.500, 'OPEN', 4.200, RED) + '</g>'; return '<svg viewBox="-23 -16 46 32" style="width:100%;height:100%;overflow:visible;pointer-events:none">' + q + '</svg>'; };
        X.play({ html: file(0), w: 58, h: 40, x: 50, y: 66, label: 'The case file', hand: [58, 78], onTap: function (n, sp) { stamps = n; sp.set({ html: file(n), w: 58, h: 40 }); sound('toot'); fx.shake(st, 0.5); fx.boom(st, 'dust', 50, 76, { n: 9 }); } });
        var note = function (i) { var c = PAPER[slot(i)], gold = done && to[i], drop = limp.indexOf(i) >= 0; return '<div style="width:100%;height:100%;box-sizing:border-box;display:grid;place-items:center;text-align:center;padding:' + (slot(i) > 1 ? '2.6cqw 1.8cqw .5cqw' : '.5cqw 1.8cqw 2.6cqw') + ';background:linear-gradient(' + P.light(c[0], 0.35) + ',' + c[0] + ');border-radius:1cqw .6cqw 1.6cqw .8cqw;box-shadow:0 0 0 ' + (gold ? '.9cqw #ffc531' : st.picked && st.picked === tabs[i] ? '.9cqw #ffb020' : to[i] ? '.7cqw ' + RED : '.3cqw ' + c[1]) + ',.6cqw 1.3cqw 1.6cqw rgba(60,30,10,.35);font:600 3.8cqw/1.1 Fredoka,sans-serif;color:' + INK + ';transform:rotate(' + (drop ? 5 : [-1.2, 0.9, 0.8, -1][slot(i)]) + 'deg) translateY(' + (drop ? 1.2 : 0) + 'cqw);transition:transform .35s cubic-bezier(.3,1.8,.5,1)">' + r.notes[i] + '</div>'; };
        var photo = function (s) {
          var q = r.suspects[s - 1], x = SX[s - 1], on = d.who === s, near = (hold && hold.s === s) || (st.picked && tabs.indexOf(st.picked) >= 0), t = '', yes = done && s === r.who;
          t += '<g transform="rotate(' + [-2.5, 1.5, 3][s - 1] + ' ' + x + ' ' + SY + ')' + (near ? ' translate(0 -.8)' : '') + '">' + D.rect(x - 11.5, SY - 11.6, 24, 25, 'rgba(50,25,10,.3)', 1) + D.rect(x - 12, SY - 12.500, 24, 25, near ? '#fff6cf' : '#fffdf6', 1, 'stroke="' + (near ? '#ffb020' : '#e2d6c2') + '" stroke-width="' + (near ? 1 : 0.4) + '"') + D.rect(x - 10, SY - 10.500, 20, 16.500, ['#a9dcf5', '#c9e8b0', '#f7c9d9'][s - 1], 0.6) + D.rect(x - 10, SY + 2, 20, 4, 'rgba(60,40,30,.12)') + D.pic(q.e, x, SY - 2, 14.500, yes ? 'class="k-shake" style="animation-iteration-count:5"' : '') + K.txt(x, SY + 10.700, q.n, q.n.length > 7 ? 3.800 : 4.600, INK) + '</g>';
          if (on && !done) t += D.path('M' + (x - 10) + ' ' + (SY - 3) + 'q1 -10 11 -10t10 9.500 -10 10.500 -11.500 -8.500', 'none', 'stroke="' + RED + '" stroke-width="1.200" opacity=".9"');
          if (out && out[0] === s) t += '<g class="k-pop">' + D.circ(x + 9, SY - 9, 6.200, '#fffdf6', 'stroke="' + INK + '" stroke-width=".5"') + D.pic(out[1], x + 9, SY - 9, 9) + D.rect(x - 11, SY - 1, 22, 6.600, '#ff9f43', 1.200, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(x, SY + 3.900, 'not me!', 4.400, INK) + '</g>';
          if (yes) t += '<g transform="rotate(-9 ' + x + ' ' + (SY + 6) + ')"><g class="k-pop">' + D.rect(x - 13, SY + 2.300, 26, 7.400, '#fffdf6', 1.400, 'stroke="' + RED + '" stroke-width="1.100"') + K.txt(x, SY + 7.600, 'IT WAS ME', 4.200, RED) + '</g></g>';
          return t;
        };
        return {
          begin: function () { lay(); },
          draw: function () {
            var s = '', f = '', i, a, b, w, L = X.memo.closed;
            for (i = 0; i < 4; i++) papers[i].set({ html: note(i), w: NW, h: NH });
            // the closed cases on the desk, and the detective
            s += L.map(function (e, q) { var x = 24 + q * 12.500; return D.rect(x - 5, 110.500, 10, 11.500, '#fffdf6', 0.8, 'stroke="#d8c9b0" stroke-width=".4" transform="rotate(' + (q % 2 ? 4 : -5) + ' ' + x + ' 116)"') + D.pic(e, x, 115, 7.200) + D.text(x, 121.400, 'closed', 2.600, RED, 'middle', '#fffdf6'); }).join('');
            s += D.pic(X.pick(), 9, 116.500, 12, done ? 'class="k-bob"' : '') + D.path('M2.500 112.400q6.500 -2.600 13 0l-1.500 -1.500q-.4 -4.700 -5 -4.700t-5 4.700z', '#7a5a3c', 'stroke="#4f3823" stroke-width=".4"') + D.line(4.300, 110.700, 13.700, 110.700, '#c9a067', 0.8);
            s += photo(1) + photo(2) + photo(3); B.set(s);
            for (i = 0; i < 4; i++) {
              a = tack(slot(i)); b = hold && hold.i === i && hold.p ? hold.p : to[i] ? end(slot(i), to[i]) : null; w = limp.indexOf(i) >= 0;
              if (b) f += string(a, b, done ? '#ffb400' : RED, done ? 0 : 3, done ? 1.300 : 0.950); if (w) f += D.path('M' + a[0] + ' ' + a[1] + 'q3 5 -1 8t3 6', 'none', 'stroke="' + RED + '" stroke-width=".95" class="k-shake"');
              f += pin(a[0], a[1], '#ff5a5f'); if (b) f += pin(b[0], b[1], done ? '#ffc531' : '#ff5a5f');
            }
            F.set(f); if (!hold) lay();
          },
          point: function () {
            if (hold || out || !(X.teach >= 2 || (X.teach === 1 && !d.moved))) return null; var i, k; for (i = 0; i < r.clues.length; i++) { k = r.clues[i] - 1; if (to[k] !== r.who) return [spot(slot(k))[0] + 12, spot(slot(k))[1] + 4]; } return null;
          },
          miss: function () {
            if (!d.who) { out = null; limp = []; X.say(X.askFor()); fx.shake(st, 0.6); X.draw(); return; }   // pressed again right after a miss: no photo has a string yet
            var bad = [], left = 0, i, fit, q = r.suspects[d.who - 1].n, al;
            for (i = 0; i < 4; i++) { fit = r.clues.indexOf(i + 1) >= 0; if (to[i] && !fit) bad.push(i); if (fit && to[i] !== r.who) left += 1; }
            if (d.who !== r.who) { al = ALIBI[(X.index + d.who) % ALIBI.length]; out = [d.who, al[1]]; X.say(q + ': “' + al[0] + '”' + (X.solo ? '' : ' Read the notes again.')); to = to.map(function (s) { return s === d.who ? 0 : s; }); }
            else if (bad.length) { limp = bad; bad.forEach(function (j) { to[j] = 0; }); X.say('“' + r.notes[bad[0]] + '” True. But so what?'); }
            else X.say(q + ': “Says who? Prove it!”' + (X.solo ? '' : left === 1 ? ' One more note!' : ''));
            fx.shake(st, 0.6); var who = d.who; d.who = 0; circle(); if (!d.who && !out) { d.who = who; circle(); } X.draw();
            X.later(5600, function () { out = null; limp = []; X.say(X.askFor()); });
          },
          win: function () {
            var q = r.suspects[r.who - 1]; done = true; X.say(q.n + ': “' + SORRY[X.index % SORRY.length] + '”'); if (!X.demo) X.memo.closed.push(q.e); sound('toot');
            fx.boom(st, 'star', SX[r.who - 1], SY, { n: 20 }); fx.boom(st, 'confetti', SX[r.who - 1], SY - 10, { n: 30 });
            if (!X.demo && X.index === X.total - 1) X.sk.after(1800, function () { fx.finale(X, ['#ffd23f', '#ff6b6b', '#9ad0ff', '#ffffff']); });
          }
        };
      }
    });
  });
})();
