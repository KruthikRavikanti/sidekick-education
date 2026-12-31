/* Sidekick game shell: llamacup. Llama Spit Cup: pocket llamas spit cherry pits, and every pit is one mark on a line plot. It sits on core.js, look.js, pieces.js.
     kind: 'plot', set: '1/4 1/2 1/2 3/4'            the score cards, one for each llama, in halves, fourths and eighths of a yard (1 at most, 3 to 7 cards).
                                                     Drag one frog for each card onto the line where her pit will land. Frogs pile up: a line plot. Then they spit, and the pits land where they really land.
                                                     The trap makes itself: 3/4 on the third mark, though the marks are eighths
     kind: 'plot', set: '...', bare: true            the marks have no numbers, only 0 and 1
     kind: 'plot', set: '...', seated: true          the mayor put the frogs there already, by the top numbers. The child moves the ones who will miss their pit. seated: 'right': all sit right
     kind: 'relay', set: '1/4 1/4 1/2'               the plot is there. Now the whole team spits in a row, each from where the last pit fell. Drag the frog king to the place where the last pit
                                                     comes down (4 yards at most). The trap makes itself: every place on the plot only once, 1/4 + 1/2
     kind: 'relay', set: '1/2 1/2 1/2', back: '1/4 1/4'      the ones in `back` face the other way and spit it back
     kind: 'relay', set: '...', marks: 'x'           the plot is drawn with plain X marks, like in a book
     kind: 'relay', set: '...', sits: true           the frog king chose his place already, every place on the plot only once. The child mends it. sits: 'right': he is right
   Round keys: kind and its keys; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3b2a3a', heads = 0;
  var COAT = ['#fff4e2', '#e7b98a', '#c98a5e', '#f7d9b0', '#a8735a', '#ffe3ea', '#d9d2e6'], RUG = ['#e4433f', '#2f8fd6', '#f2a51d', '#7a55c7', '#1fa37a', '#e85a9b', '#3b4a8c'];
  var some = function (n, a, b) { return n + ' ' + (n === 1 ? a : b || a + 's'); };
  var tween = function (X, ms, fn, then) { var t0 = 0, dead = false; if (fx.calm) { fn(1); if (then) then(); return function () {}; } var go = function (t) { if (dead || !X.stage.el.isConnected) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ms); fn(k); if (k < 1) window.requestAnimationFrame(go); else if (then) then(); }; window.requestAnimationFrame(go); return function () { dead = true; }; };
  // fractions, kept as eighths. pretty(12) is '1 {1/2}', text for a sentence
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; }, low = function (n) { var g = gcd(n % 8 || 8, 8); return [Math.floor(n / 8), (n % 8) / g, 8 / g]; }, pretty = function (n) { var q = low(n); return !q[1] ? String(q[0]) : (q[0] ? q[0] + ' ' : '') + '{' + q[1] + '/' + q[2] + '}'; };
  var paintFrac = function (x, y, n, size, c) { var q = low(n); if (!q[1]) return K.txt(x, y + size * 0.36, q[0], size * 1.200, c); return (q[0] ? K.txt(x - size * 0.75, y + size * 0.42, q[0], size * 1.300, c) : '') + D.frac(x + (q[0] ? size * 0.55 : 0), y, q[1], q[2], size, c); };
  var read = function (t, no) { return String(t || '').split(/\s+/).filter(Boolean).map(function (w) { var m = /^(\d)(?:\/([248]))?$/.exec(w); if (!m || +m[1] < 1 || (m[2] ? +m[1] >= +m[2] : +m[1] !== 1)) no('has a card that is not like 3/4 or 1: ' + w); return { a: +m[1], b: m[2] ? +m[2] : 1, v: +m[1] * 8 / (m[2] ? +m[2] : 1) }; }); };

  // ---- a pocket llama, 12 wide and 17 tall, standing on (x, y), looking right. mood: calm, puff (full cheeks), spit, yay
  var llama = function (x, y, s, i, mood, o) {
    o = o || {}; var c = COAT[i % COAT.length], g = P.grad([P.light(c, 0.3), c, P.dark(c, 0.12)]), e = P.dark(c, 0.28), r = RUG[i % RUG.length], t = g.def, puff = mood === 'puff', spit = mood === 'spit';
    t += D.oval(0, 0.2, 6, 0.9, 'rgba(30,20,50,.22)') + [-3.800, -2, 1.200, 3].map(function (q) { return D.rect(q, -5, 1.300, 5, e, 0.5); }).join('') + D.path('M-5.600 -6q-1.600 -3 .4 -4.200 2 -1.200 5 -.9 3.500 -.4 4.600 1.200 1 3 -.6 4.400 -4.700 1.300 -9.400 -.5z', g.url) + D.oval(-5.800, -8.600, 1.300, 1.600, c);
    t += D.path('M-3 -10.900q3 -.8 5 .1l.6 4.800q-3 .9 -6.200 0z', r) + D.path('M-3.300 -8.500q3 .7 5.900 0', 'none', 'stroke="#ffffff" stroke-width=".6" stroke-dasharray=".9 .6"');
    var lean = puff ? -14 : spit ? 16 : 0; t += '<g transform="rotate(' + lean + ' 3 -8)">' + D.path('M1.600 -7.500q.4 -4 .6 -8.200h3.400q.6 4 -.2 8.700z', g.url) + D.path('M2.300 -17.500l.2 -3.200 1.200 2.800zM4.200 -17.800l.9 -3 .6 3.200z', e) + D.oval(4.300, -16, 2.800, 2.500, c) + D.oval(6.300, -15.200, puff ? 2.900 : 1.900, puff ? 2.300 : 1.400, P.light(c, 0.35)) + D.path('M1.900 -17.600q1 -2 2.300 -1.200 1.400 -.8 1.700 .8 -1.800 1.300 -4 .4z', P.light(c, 0.5));
    t += (mood === 'yay' ? D.path('M4 -16.300q.7 -.9 1.400 0', 'none', 'stroke="' + INK + '" stroke-width=".55"') : D.circ(4.700, -16.400, 0.75, '#ffffff') + D.circ(4.900, -16.350, 0.45, INK) + D.path('M3.700 -17.100q.9 -.7 1.900 -.1', 'none', 'stroke="' + INK + '" stroke-width=".35"')) + (spit ? D.circ(8.200, -15, 0.7, '#7a2b3c') : D.path('M7 -14.700q.6 .4 1.100 -.1', 'none', 'stroke="' + INK + '" stroke-width=".4"')) + (o.hat ? D.pic(o.hat, 3.700, -21, 5.500) : '') + '</g>';
    if (o.left) t = '<g transform="scale(-1 1)">' + t + '</g>'; return P.at(x, y, s, o.more ? '<g ' + o.more + '>' + t + '</g>' : t);
  };
  // a frog that sits and waits with an open mouth, 8.6 wide and 6 tall on (x, y). mood: wait, full, sad
  var frog = function (x, y, s, mood, o) { o = o || {}; var g = P.grad(['#8fdc62', '#55b13d']), t = g.def + D.oval(-3.300, -0.700, 1.600, 0.9, '#3f8f31') + D.oval(3.300, -0.700, 1.600, 0.9, '#3f8f31') + D.path('M-4 -.2q-1.200 -5.300 4 -5.300t4 5.300q-4 .9 -8 0z', g.url, 'stroke="#3c8a2e" stroke-width=".25"') + [-2, 2].map(function (e) { return D.circ(e, -5.200, 1.250, '#8fdc62') + D.circ(e, -5.400, 0.85, '#ffffff') + D.circ(e, mood === 'wait' ? -5.700 : -5.250, 0.45, INK); }).join('') + (mood === 'wait' ? D.oval(0, -3, 2.100, 1.150, '#a83a55') + D.oval(0, -2.600, 1.300, 0.55, '#ff8fa8') : mood === 'full' ? D.path('M-2 -3q2 1.700 4 0', 'none', 'stroke="' + INK + '" stroke-width=".5"') + D.circ(-2.700, -2.700, 0.6, '#ff9fb0') + D.circ(2.700, -2.700, 0.6, '#ff9fb0') : D.path('M-1.700 -2.400q1.700 -1.400 3.400 0', 'none', 'stroke="' + INK + '" stroke-width=".5"')) + (o.crown ? D.path('M-1.900 -6l-.4 -2.600 1.400 1.200 .9 -1.700 .9 1.700 1.400 -1.200 -.4 2.600z', '#ffd23f', 'stroke="#c98a10" stroke-width=".25"') : ''); return P.at(x, y, s, o.more ? '<g ' + o.more + '>' + t + '</g>' : t); };
  // the mayor: a mole at tea. He comes up exactly where a pit lands and nobody catches it
  var mole = function (x, y, s) { return P.at(x, y, s, D.oval(0, 0, 6, 1.500, '#8a5a34') + D.path('M-3.600 0q-.6 -7.500 3.600 -7.500t3.600 7.500z', '#6b5560') + D.oval(0, -3.500, 1.500, 1, '#f3b6b6') + D.oval(0, -4, 0.8, 0.6, '#e2576f') + D.path('M-2.300 -5.600l1.200 .8 -1.200 .6M2.300 -5.600l-1.200 .8 1.200 .6', 'none', 'stroke="' + INK + '" stroke-width=".45"') + D.rect(-2.900, -8, 5.800, 0.9, '#2b2440', 0.4) + D.rect(-1.900, -11, 3.800, 3.300, '#2b2440', 0.4) + D.rect(-1.900, -8.800, 3.800, 0.7, '#e4433f') + D.path('M3.600 -3.500h3l-.4 2h-2.200z', '#ffffff', 'stroke="#c9b8c9" stroke-width=".25"') + '<g class="k-spin">' + D.circ(-3.600, -9.600, 0.55, '#ffd23f') + D.circ(3.600, -9.600, 0.55, '#ffd23f') + '</g>'); };
  var pit = function (x, y, r) { return D.oval(x, y, r || 1.200, (r || 1.200) * 0.85, '#a3283f', 'stroke="#ffffff" stroke-width=".35"'); };

  K.look('llamacup', { world: 'none|none|0||wood|4', host: '🦙', fx: 'whoosh', face: function (mood) { var id = 'llf' + (heads += 1); return '<clipPath id="' + id + '"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="47" fill="#bfeaf5"/><g clip-path="url(#' + id + ')">' + llama(24, 142, 6, 0, mood === 'yay' ? 'yay' : mood === 'oh' ? 'spit' : 'calm') + '</g><circle cx="50" cy="50" r="47" fill="none" stroke="#ffffff" stroke-width="4"/>'; }, art: function (p) {
    var T = p.T, t = p.top, g = P.grad(['#43b7e8', '#a9e4f2', '#fdf3cf']), s = g.def + D.rect(0, 0, 100, T, g.url), i, f = P.grad(['#9bd45e', '#5fae3f']), c = ['#e4433f', '#ffd23f', '#2f8fd6', '#1fa37a', '#e85a9b'];
    s += P.sun(12, 13, 4.500) + P.mountain(24, t + 28, 54, 34, '#8f86c9') + P.mountain(74, t + 28, 62, 42, '#7a78bd') + P.cloud(58, 12, 0.9) + P.cloud(90, 22, 0.7) + f.def;
    s += D.path('M0 ' + (t + 24) + 'Q25 ' + (t + 17) + ' 52 ' + (t + 23) + 'T100 ' + (t + 20) + 'V' + T + 'H0Z', '#b5dc79') + D.path('M0 ' + (t + 30) + 'Q30 ' + (t + 25) + ' 60 ' + (t + 30) + 'T100 ' + (t + 28) + 'V' + T + 'H0Z', f.url);
    // the crowd on the hill, a little fence, and flags over all of it
    s += P.crowd(3, t + 26.500, 94, 18, true, 5) + D.rect(0, t + 28.500, 100, 1, '#ffffff', 0.5); for (i = 0; i < 21; i++) s += D.rect(i * 5 - 0.5, t + 27, 1, 5, '#ffffff', 0.4);
    s += D.path('M0 ' + (t - 3) + 'Q50 ' + (t + 8) + ' 100 ' + (t - 3), 'none', 'stroke="#ffffff" stroke-width=".5"'); for (i = 0; i < 15; i++) { var x = 3 + i * 6.700, y = t - 3 + 5.500 * (1 - Math.pow((x - 50) / 50, 2)); s += D.poly([[x - 2, y], [x + 2, y], [x, y + 4.200]], c[i % 5]); }
    for (i = 0; i < 12; i++) s += P.flower((i * 37 + 6) % 100, t + 88 + (i * 13) % 34, 0.45, c[(i + 1) % 5]); return s + P.grass(0, T - 1, 100, '#4a9434', 46);
  } });

  // the cards whose frogs sit on the mark of their top number, 3/4 at 3/8, when every other frog is right. null: something else happened, or all is right
  var early = function (r, c) {
    var free = c.slice(), go = function (i) { var q = r.c[i], out = null; if (!q) return free.some(Boolean) ? null : []; [q.v].concat(q.b === 1 || q.a === q.v ? [] : [q.a]).some(function (p) { if (!free[p]) return false; free[p] -= 1; out = go(i + 1); free[p] += 1; if (out && p !== q.v) out = [q].concat(out); return !!out; }); return out; }, found = go(0); return found && found.length ? found : null;
  }, notYet = function (list) { var q = list.filter(function (c) { return c.b === 4 || c.b === 2; }).sort(function (a, b) { return b.a - a.a; })[0]; return '{' + q.a + '/' + q.b + '} is not ' + some(q.a, 'eighth') + '. Each ' + (q.b === 4 ? 'fourth is 2' : 'half is 4') + ' eighths long.'; };
  var LX = 11, LW = 85, mx = function (i) { return LX + i * LW / 8; };
  // the llama stand: a box at 0, and she on it
  var stand = function (y) { return P.crate(5.500, y, 10, 9, '#d29a5c') + D.rect(-0.5, y - 9.600, 12, 1.400, '#e4433f', 0.5); };
  var KIND = {
    // ------------------------------------------------------------------ one frog for each llama, at the very place where her pit lands
    plot: {
      read: function (o, no) { var c = read(o.set, no); if (c.length < 3 || c.length > 7) no('needs `set` with 3 to 7 cards'); if (!c.some(function (q) { return q.b === 2 || q.b === 4; })) no('needs a card in halves or fourths'); var want = [0, 0, 0, 0, 0, 0, 0, 0, 0], slip = want.slice(); c.forEach(function (q) { want[q.v] += 1; slip[q.b === 1 ? 8 : q.a] += 1; }); if (Math.max.apply(0, want.concat(slip)) > 5) no('has more than 5 frogs in one tower'); return { c: c, want: want, slip: slip, n: c.length, bare: !!o.bare, seated: o.seated || '', sort: o.bare ? 'bare' : 'plot' }; },
      data: function (r, demo) { return { c: r.seated === 'right' && !demo ? r.want.slice() : r.seated && !demo ? r.slip.slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0] }; }, height: 116, action: 'Spit!',
      say: function (r) { return r.seated ? 'Drag a frog to another mark if you like.' : 'Drag a frog to the place where each pit will land. Tap a frog to take it back.'; },
      ask: function (r) { return r.seated ? 'The mayor seated the frogs. Will everybody catch a pit?' : 'One frog for each score card. The line is 1 yard, cut in eighths.'; },
      win: function (r) { return 'Gulp! ' + r.want.map(function (n, i) { return n ? n + ' at ' + pretty(i) : ''; }).filter(Boolean).join(', ') + '.'; },
      why: function (r) { return notYet(r.c); },
      tell: function (r, d) { var e = early(r, d.c); if (e) return notYet(e); var n = d.c.reduce(function (a, b) { return a + b; }, 0); return n < r.n ? 'Every llama needs her own frog. ' + r.n + ' cards, ' + some(n, 'frog') + '.' : 'Check each card again. The marks are eighths of a yard.'; },
      how: function () { return ['Every score card gets one frog.', { at: 1, say: 'Same place? Then the frogs pile up.' }]; },
      lesson: function (r) { var q = r.c.filter(function (c) { return c.b === 4; })[0] || r.c.filter(function (c) { return c.b === 2; })[0]; return ['The marks are eighths. One ' + (q.b === 4 ? 'fourth is 2' : 'half is 4') + ' of them.', 'So {' + q.a + '/' + q.b + '} is at {' + q.v + '/8}.', 'Two cards the same? Two frogs, one on top of the other.']; },
      steps: function (r, slip, demo) { if (r.seated && !demo) { var off = [], on = [], i, k, s0 = r.seated === 'right' ? r.want : r.slip, s1 = slip ? r.slip : r.want; for (i = 1; i <= 8; i++) { k = s0[i] - s1[i]; for (; k > 0; k--) off.push({ tap: 'c' + i }); for (; k < 0; k++) on.push({ drag: 'frog', to: 'm' + i }); } if (!off.length) for (i = 1; i <= 8; i++) if (s0[i]) return [{ tap: 'c' + i }, { drag: 'frog', to: 'm' + i }]; return off.concat(on); } return r.c.map(function (q) { return { drag: 'frog', to: 'm' + (slip ? (q.b === 1 ? 8 : q.a) : q.v) }; }); },
      check: function (r, d) { return (r.seated !== 'right' || !!(d.moved || d.went)) && r.want.every(function (v, i) { return v === d.c[i]; }); }, trap: function (r, d) { return !!early(r, d.c); }, ready: function (r, d) { return d.c.some(Boolean); },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, LY = 82, shot = -1, fly = 0, over = false, stop = null, last = -1, dragged = false, carry = null, i, used = function () { return d.c.reduce(function (a, b) { return a + b; }, 0); }, live = false;
        var back = function () { live = false; if (stop) stop(); stop = null; shot = -1; fly = 0; over = false; };
        // a frog that sits already can be carried on to another mark (i), and the ones who wait can be taken out of the basket (0)
        var grab = function (el, i) {
          if (!el || !el.addEventListener) return; var spot = function (e) { var b = st.el.getBoundingClientRect(), u = b.width / 100; return [(e.clientX - b.left) / u, (e.clientY - b.top) / u]; }, from = null;
          el.addEventListener('pointerdown', function (e) { dragged = false; if (!X.started() || X.won() || (i ? !d.c[i] : used() >= r.n)) return; from = spot(e); try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } });
          el.addEventListener('pointermove', function (e) { if (!from) return; var q = spot(e); if (!carry && Math.hypot(q[0] - from[0], q[1] - from[1]) < 3) return; if (!carry) { back(); sound('pop'); } carry = [i, q[0], q[1]]; paint(); });
          el.addEventListener('pointercancel', function () { from = null; carry = null; paint(); });
          el.addEventListener('pointerup', function () {
            from = null; if (!carry) return; var q = carry, j = Math.round((q[1] - LX) / LW * 8), out = q[2] > LY + 14 || j < 1 || j > 8; carry = null; dragged = true; setTimeout(function () { dragged = false; }, 60); X.wave += 1;
            if (out) { if (i) d.c[i] -= 1; last = -1; } else if (j !== i) { if (d.c[j] >= 5) sound('no'); else { if (i) d.c[i] -= 1; d.c[j] += 1; last = j; fx.boom(st, 'dust', mx(j), LY - 1, { n: 6 }); } }
            sound('pop'); d.moved = used() > 0; X.say(X.askFor()); X.draw(); st.changed();
          });
        };
        grab(K.touch(st, { x: 34, y: 97, w: 62, h: 15, z: 12, on: function () { return X.started() && !X.won(); } }), 0);
        for (i = 1; i <= 8; i++) (function (i) {
          st.zone({ id: 'm' + i, x: mx(i) - LW / 16, y: 50, w: LW / 8, h: 38, look: 'ghost', layout: 'free', label: 'Mark ' + i, showLabel: false, accepts: 'frog', onDrop: function (sp) { sp.home(); sp.moveTo(20, 105, { jump: true }); if (X.won()) return; back(); if (d.c[i] >= 5 || used() >= r.n) { sound('no'); X.say('No more frogs. One for each card.'); X.draw(); return; } d.c[i] += 1; d.moved = true; last = i; sound('pop'); fx.boom(st, 'dust', mx(i), LY - 1, { n: 6 }); X.say(X.askFor()); X.draw(); } });
          var h = K.hot(X, 'c' + i, mx(i), 70, 9.800, 24, 'The frogs on mark ' + i, function () { if (dragged) { dragged = false; return; } back(); if (!d.c[i]) { K.nope(st, mx(i), 72); return; } d.c[i] -= 1; d.moved = used() > 0; last = -1; sound('tick'); }), el = h && h.el;
          grab(el, i);
        })(i);
        var pile = X.g(st.sprite({ id: 'frog', html: '<svg viewBox="-6 -8.500 12 10" style="width:100%;height:100%;overflow:visible">' + frog(0, 0, 1.050, 'wait') + '</svg>', w: 13, h: 11, x: 20, y: 105, z: 14, drag: true, kind: 'frog', label: 'A hungry frog' }));
        // does pit number k find a frog? A frog eats one pit
        var fate = function () { var free = d.c.slice(); return r.c.map(function (q) { if (free[q.v] > 0) { free[q.v] -= 1; return true; } return false; }); };
        var paint = function () {
          var s = '', i, j, q, help = X.help || X.demo, ok = fate(), eaten = [0, 0, 0, 0, 0, 0, 0, 0, 0], bonk = {}, left = r.n - used() - (carry && !carry[0] ? 1 : 0); for (i = 0; i < Math.min(r.n, shot + (fly >= 1 ? 1 : 0)); i++) if (ok[i]) eaten[r.c[i].v] += 1; else bonk[r.c[i].v] = (bonk[r.c[i].v] || 0) + 1;
          // the score cards
          for (i = 0; i < r.n; i++) { q = r.c[i]; var w = Math.min(14, 92 / r.n), x = 50 + (i - (r.n - 1) / 2) * w; s += '<g ' + (i === shot && !X.won() ? 'class="k-glow"' : '') + '>' + D.rect(x - w / 2 + 0.6, 25.500, w - 1.200, 14.500, i === shot ? '#fff3a8' : '#ffffff', 1.800, 'stroke="' + RUG[i] + '" stroke-width=".9"') + P.at(x - w * 0.24, 39.300, 0.52, llama(0, 0, 1, i, 'calm')) + (q.b === 1 ? K.txt(x + w * 0.24, 35, '1', 6, INK) : D.frac(x + w * 0.24, 32.300, q.a, q.b, 4.700, INK)) + '</g>'; }
          // the line: a strip of sand, marks in eighths
          s += D.rect(LX - 3, LY - 1, LW + 6, 4, '#f4dca0', 2, 'stroke="#cfa85a" stroke-width=".4"') + D.line(LX, LY + 1, LX + LW, LY + 1, INK, 0.7); for (i = 0; i <= 8; i++) { s += D.line(mx(i), LY - 0.6, mx(i), LY + 2.600, INK, i % 8 ? 0.55 : 0.9); if (!i || i === 8) s += K.txt(mx(i), LY + 8, i ? 1 : 0, 5.500, INK); else if (!r.bare) s += D.frac(mx(i), LY + 6.200, i, 8, 3.900, INK); }
          if (r.bare) s += K.txt(50, LY + 7.300, 'eighths of a yard', 3.400, '#2f5a22');
          // after a miss: halves and fourths over the same line, so everybody sees how many eighths they are
          if (help && shot < 0) { [2, 4].forEach(function (b, n) { for (j = 0; j < b; j++) s += D.rect(LX + j * LW / b + 0.3, 43.500 + n * 4.200 - 0.3, LW / b - 0.6, 3.900, ['#ffb3c4', '#ffe08a'][n], 1, 'stroke="#ffffff" stroke-width=".4" opacity=".95"') + K.txt(LX + (j + 0.5) * LW / b, 46.300 + n * 4.200, '1/' + b, 3.100, INK); }); for (i = 1; i < 8; i++) s += D.line(mx(i), 51.500, mx(i), LY - 1, '#ffffff', i % 2 ? 0.25 : 0.5, 'stroke-dasharray="1 1.200"'); }
          s += stand(LY + 1); q = shot >= 0 && shot < r.n ? shot : -1; s += llama(4.500, LY - 8.600, 1.360, q >= 0 ? q : 0, X.won() && q < 0 ? 'yay' : q >= 0 ? (fly < 0.22 ? 'puff' : 'spit') : 'calm', { hat: X.pick() });
          for (i = 1; i <= 8; i++) { for (j = 0; j < d.c[i] - (carry && carry[0] === i ? 1 : 0); j++) s += frog(mx(i), LY - 0.6 - j * 5.300, 1, j < eaten[i] ? 'full' : over ? 'sad' : 'wait', { more: i === last && j === d.c[i] - 1 && shot < 0 && !fx.calm ? 'class="k-pop"' : '' }); if (bonk[i]) { s += mole(mx(i), LY - 0.4 - d.c[i] * 5.300, 0.98); for (j = 0; j < bonk[i]; j++) s += pit(mx(i) - 3 + j * 2.500, LY - 11.500 - d.c[i] * 5.300, 1.100); } }
          if (q >= 0 && fly >= 0.22 && fly < 1) { var k = (fly - 0.22) / 0.78, x0 = 15.500, y0 = LY - 28.500, x1 = mx(r.c[q].v), y1 = LY - 3 - (ok[q] ? eaten[r.c[q].v] : d.c[r.c[q].v]) * 5.300; s += pit(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 13, 1.500); }
          // the basket with the frogs who still wait
          s += D.rect(34, 98, 62, 13.500, 'rgba(255,255,255,.55)', 3) + K.txt(65, 109.200, left ? some(left, 'frog') + ' left' : 'Everybody sits', 3.800, INK); for (i = 0; i < left; i++) s += frog(65 + (i - (left - 1) / 2) * 8, 105, 0.72, 'wait'); if (left) s += D.arrow(28, 100, 28, 94, '#ffffff', 1);
          if (carry) s += frog(carry[1], carry[2] + 3, 1.250, 'wait');
          V.set(s);
        };
        // the pits fly, one card after the other
        var volley = function (then) { back(); live = true; var next = function (n) { if (!live) return; if (n >= r.n) { shot = r.n; over = true; paint(); then(); return; } shot = n; fly = 0; stop = tween(X, X.won() ? 430 : 560, function (k) { fly = k; paint(); }, function () { if (!live) return; var hit = fate()[n], x = mx(r.c[n].v); sound(hit ? 'pop' : 'chop'); if (!hit) fx.boom(st, 'star', x, LY - 12, { n: 8 }); next(n + 1); }); }; next(0); };
        return { draw: function () { paint(); pile.el.style.opacity = used() < r.n ? 1 : 0.35; },
          point: function () { if (shot >= 0) return null; if (!X.help) return X.teach >= 1 && !d.moved ? [24, 110] : null; var i; for (i = 1; i <= 8; i++) if (d.c[i] > r.want[i]) return [mx(i) + 2, LY - 2]; for (i = 1; i <= 8; i++) if (d.c[i] < r.want[i]) return [mx(i) + 1, LY + 1]; return null; },
          miss: function () { var m = fate().filter(function (v) { return !v; }).length; X.say('Ready, steady, ptui!'); volley(function () { X.say(m ? some(m, 'pit') + ' with no frog. The mayor was having tea there!' : 'Too many frogs. Somebody stays hungry.'); fx.shake(st, 0.8); X.later(5200, function () { back(); X.say(X.askFor()); }); }); },
          win: function () { X.say('Ready, steady, ptui!'); volley(function () { X.say('Every pit is caught. A real line plot of frogs!'); fx.boom(st, 'confetti', 50, 70, { n: 40 }); }); } };
      }
    },
    // ------------------------------------------------------------------ the whole team in a row: every X on the plot is a llama of its own
    relay: {
      read: function (o, no) {
        var a = read(o.set, no), b = read(o.back, no), sum = function (l) { return l.reduce(function (t, q) { return t + q.v; }, 0); }, once = function (l) { var seen = {}; return l.filter(function (q) { if (seen[q.v]) return false; seen[q.v] = true; return true; }); }; if (a.length < 2 || a.length + b.length > 7) no('needs `set` with 2 to 7 llamas');
        var by = function (x, y) { return x.v - y.v; }; a.sort(by); b.sort(by); if (a.some(function (q) { return b.some(function (z) { return z.v === q.v; }); })) no('has the same place in `set` and in `back`'); var n = sum(a) - sum(b), slip = sum(once(a)) - sum(once(b)); if (n < 1 || sum(a) > 32) no('must end between 0 and 4 yards'); if (slip === n) no('needs a place with more than one llama'); if (slip < 1) no('has a slip that ends before 0');
        return { a: a, b: b, all: a.map(function (q) { return { v: q.v, d: 1 }; }).concat(b.map(function (q) { return { v: q.v, d: -1 }; })), n: n, slip: slip, len: sum(a) > 24 ? 32 : 24, sits: o.sits || '', x: o.marks === 'x', sort: b.length ? 'back' : 'team' };
      },
      data: function (r, demo) { return { v: r.sits === 'right' && !demo ? r.n : r.sits && !demo ? r.slip : 0 }; }, height: 116, action: 'Spit!',
      say: function () { return 'Pull the frog king to the place where the last pit comes down.'; },
      ask: function (r) { return r.sits ? 'The king sits here already. Will he get the last pit?' : r.b.length ? 'A relay! But the ' + some(r.b.length, 'llama') + ' at ' + pretty(r.b[0].v) + ' spit it back. Where does it end?' : 'A relay! The whole team spits, one after the other. Where does it end?'; },
      sum: function (r) { var one = function (l) { return l.map(function (q) { return pretty(q.v); }).join(' + '); }; return one(r.a) + r.b.map(function (q) { return ' − ' + pretty(q.v); }).join(''); },
      win: function (r) { return KIND.relay.sum(r) + ' = ' + pretty(r.n) + (r.n > 8 ? ' yards.' : ' yard.'); },
      why: function (r) { var c = {}, m = null; r.all.forEach(function (q) { c[q.v] = (c[q.v] || 0) + 1; if (c[q.v] > 1 && !m) m = q.v; }); return 'There are ' + c[m] + ' llamas at ' + pretty(m) + '. Every one of them spits!'; },
      tell: function (r, d) { return d.v === r.slip ? null : 'Count every ' + (r.x ? 'X' : 'llama') + ' on the plot, one jump for each.'; },
      how: function () { return ['The first llama spits. The next one stands where the pit fell.', { at: 1, say: 'Pull the frog king to the very end.' }]; },
      lesson: function (r) { var c = {}, out = []; r.all.forEach(function (q) { c[q.v] = (c[q.v] || 0) + 1; }); var m = Object.keys(c).filter(function (v) { return c[v] > 1; })[0]; return [c[m] + ' llamas at ' + pretty(+m) + ' means ' + pretty(+m) + ' comes ' + c[m] + ' times.', { at: 1, say: KIND.relay.sum(r) + '.' }, 'Think in eighths. That makes ' + pretty(r.n) + '.']; },
      steps: function (r, slip, demo) { var n = slip ? r.slip : r.n, out = []; if (r.sits && !demo) { n -= r.sits === 'right' ? r.n : r.slip; if (!n) return [{ tap: 'more' }, { tap: 'less' }]; if (n < 0) return [{ tap: 'less', times: -n }]; } if (n >= 8) out.push({ tap: 'yard', times: Math.floor(n / 8) }); if (n % 8) out.push({ tap: 'more', times: n % 8 }); return out; },
      check: function (r, d) { return d.v === r.n && (r.sits !== 'right' || !!(d.moved || d.went)); }, trap: function (r, d) { return d.v === r.slip; }, ready: function (r, d) { return d.v > 0; },
      scene: function (X, V) {
        var r = X.r, d = X.d, st = X.stage, PY = 50, FY = 90, u1 = 84 / X.r.len, fx1 = function (v) { return 8 + v * u1; }, shot = -1, fly = 0, over = false, live = false, stop = null, back = function () { live = false; if (stop) stop(); stop = null; shot = -1; fly = 0; over = false; };
        var put = function (k) { return function () { var v = d.v + k; if (v < 0 || v > r.len) { sound('no'); return; } back(); d.v = v; d.moved = v > 0; sound(k > 0 ? 'pop' : 'tick'); }; };
        X.key('less', '− {1/8}', 16, 27, false, 'One eighth back', put(-1), 4.200, 108.500, 11); X.key('more', '+ {1/8}', 50, 27, true, 'One eighth more', put(1), 4.200, 108.500, 11); X.key('yard', '+ 1', 84, 27, true, 'One yard more', put(8), 5, 108.500, 11);
        ['less', 'more'].forEach(function (id) { var e = st.sprites[id] && st.sprites[id].el.querySelector('span'); if (e) e.innerHTML = (id === 'less' ? '−' : '+') + ' <span style="display:inline-flex;flex-direction:column;align-items:center;line-height:1.050;vertical-align:middle;font-size:.82em"><i style="font-style:normal;border-bottom:.35cqw solid currentColor;padding:0 .6cqw">1</i><i style="font-style:normal">8</i></span>'; });
        K.touch(st, { x: 1, y: 64, w: 98, h: 36, z: 11, dir: 'h', on: function () { return X.started() && !X.won(); }, value: function () { return d.v; }, at: function () { return shot >= 0 ? null : [fx1(d.v), FY + 7]; }, want: function (x) { return Math.max(0, Math.min(r.len, Math.round((x - 8) / u1))); }, set: function (v) { back(); d.v = v; d.moved = v > 0; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } });
        var starts = [0]; r.all.forEach(function (q) { starts.push(starts[starts.length - 1] + q.v * q.d); });
        var paint = function () {
          var s = '', i, j, q, lv, help = X.help || X.demo || X.won(), at = {}, k;
          // the line plot
          s += D.rect(5, 24.800, 90, 37.500, 'rgba(255,255,255,.9)', 3, 'stroke="#ffffff" stroke-width=".6"') + D.line(LX, PY + 1, LX + LW - 4, PY + 1, INK, 0.7); var px = function (i) { return LX + i * (LW - 4) / 8; }; for (i = 0; i <= 8; i++) s += D.line(px(i), PY, px(i), PY + 2.200, INK, 0.5) + (i % 8 ? D.frac(px(i), PY + 5.600, low(i)[1], low(i)[2], 3.200, INK) : K.txt(px(i), PY + 7.500, i / 8, 4.600, INK));
          r.all.forEach(function (q, n) { j = at[q.v] = (at[q.v] || 0) + 1; var on = n === shot, x = px(q.v), y = PY - 0.2 - (j - 1) * 8; s += '<g ' + (on && !fx.calm ? 'class="k-glow"' : '') + '>' + (on ? D.circ(x, y - 3.500, 4.300, '#ffe27a') : '') + (r.x ? D.path('M' + (x - 2.100) + ' ' + (y - 5.600) + 'l4.200 4.200m0 -4.200l-4.200 4.200', 'none', 'stroke="' + (q.d < 0 ? '#2f8fd6' : '#c9342f') + '" stroke-width="1.200"') : llama(x - (q.d < 0 ? -0.6 : 0.6), y, 0.4, n, 'calm', { left: q.d < 0 })) + (shot > n || over ? D.pic('🍒', x + 3.300, y - 1.200, 2.800) : '') + '</g>'; });
          // the relay track: 3 or 4 yards in eighths
          s += D.rect(4, FY - 1, 92, 4, '#f4dca0', 2, 'stroke="#cfa85a" stroke-width=".4"') + D.line(8, FY + 1, 92, FY + 1, INK, 0.6); for (i = 0; i <= r.len; i++) s += D.line(fx1(i), FY + (i % 8 ? i % 4 ? 0.3 : -0.2 : -0.8), fx1(i), FY + (i % 8 ? 1.900 : 2.900), INK, i % 8 ? 0.35 : 0.8) + (i % 8 ? '' : K.txt(fx1(i), FY + 7.600, i / 8, 4.800, INK));
          // the jumps so far
          var n = Math.min(r.all.length, shot < 0 ? 0 : shot), arc = function (i, k) { var a = fx1(starts[i]), b = fx1(starts[i + 1]), up = 5 + Math.abs(b - a) * 0.32 + (r.all[i].d < 0 ? 4.500 : 0), p = [], j; for (j = 0; j <= 12; j++) { var u = j / 12 * k; p.push((a + (b - a) * u).toFixed(2) + ' ' + (FY - 2 - Math.sin(u * Math.PI) * up).toFixed(2)); } return [p, a + (b - a) * k, FY - 2 - Math.sin(k * Math.PI) * up, (a + b) / 2, FY - 2 - up]; };
          for (i = 0; i < n; i++) { q = arc(i, 1); lv = r.all[i].v < 3 ? i % 3 * 6.300 : 0; s += D.path('M' + q[0].join('L'), 'none', 'stroke="' + RUG[i] + '" stroke-width=".9" stroke-dasharray="1.600 1.100"') + (help ? D.line(q[3], q[4], q[3], q[4] - 1 - lv, RUG[i], 0.4) + D.circ(q[3], q[4] - 2.500 - lv, 3.400, '#ffffff', 'stroke="' + RUG[i] + '" stroke-width=".5"') + paintFrac(q[3], q[4] - 3 - lv, r.all[i].v, 2.700, INK) : ''); }
          i = Math.min(r.all.length - 1, Math.max(0, shot)); if (!over || !X.won()) s += llama(fx1(starts[i]) - (r.all[i].d < 0 ? -1.500 : 1.500), FY - 0.4, 0.74, i, shot < 0 || over ? 'calm' : fly < 0.25 ? 'puff' : 'spit', { left: r.all[i].d < 0, hat: X.pick() });
          // the frog king and his plate
          k = over ? (starts[r.all.length] === d.v ? 'full' : 'sad') : 'wait'; s += frog(fx1(d.v), FY - 0.3, 1.350, k, { crown: true });
          if (shot >= 0 && !over && fly >= 0.25) { q = arc(shot, (fly - 0.25) / 0.75); s += D.path('M' + q[0].join('L'), 'none', 'stroke="' + RUG[shot] + '" stroke-width=".9" stroke-dasharray="1.600 1.100"') + pit(q[1], q[2], 1.500); }
          if (over && r.n !== d.v) { s += mole(fx1(r.n) + (Math.abs(r.n - d.v) < 3 ? (r.n > d.v ? 3 : -3) : 0), FY - 0.4, 0.98) + pit(fx1(r.n), FY - 12.500, 1.300); }
          // his number, beside him. While the pits fly it moves out of the way of the jumps
          if (d.v) { var lim = r.len * 0.75, far = shot < 0 ? d.v : Math.max.apply(0, starts.concat([d.v])), sx = far > lim ? (shot < 0 ? fx1(d.v) - 14.500 : 88) : fx1(far) + 15, sy = shot >= 0 && far > lim ? FY - 21.500 : FY - 20; s += D.rect(sx - 8.500, sy - 5, 17, 11.500, '#ffffff', 2.400, 'stroke="#55b13d" stroke-width=".8"') + paintFrac(sx, sy, d.v, 4.400, INK) + (shot < 0 ? D.path('M' + (sx + (far > lim ? 8 : -8)) + ' ' + (sy + 4) + 'L' + (fx1(d.v) + (far > lim ? -3 : 3)) + ' ' + (FY - 10.500), 'none', 'stroke="#55b13d" stroke-width=".8"') : ''); }
          V.set(s);
        };
        var run = function (then) { back(); live = true; var next = function (n) { if (!live) return; if (n >= r.all.length) { shot = r.all.length; over = true; paint(); then(); return; } shot = n; fly = 0; stop = tween(X, X.won() ? 560 : 700, function (k) { fly = k; paint(); }, function () { if (!live) return; sound('pop'); fx.boom(st, 'dust', fx1(starts[n + 1]), FY, { n: 6 }); next(n + 1); }); }; next(0); };
        return { draw: paint,
          point: function () { if (shot >= 0) return null; if (!X.help) return X.teach >= 1 && !d.moved ? [fx1(0) + 4, FY + 10] : null; return d.v < r.n ? [r.n - d.v >= 8 ? 88 : 54, 113] : d.v > r.n ? [20, 113] : null; },
          miss: function () { X.say('On your marks, ptui!'); run(function () { sound('no'); fx.shake(st, 0.8); X.say(d.v < r.n ? 'The pits flew on, right into the mayor\'s tea!' : 'It came down before the king. The mayor got it!'); X.later(5200, function () { back(); X.say(X.askFor()); }); }); },
          win: function () { X.say('On your marks, ptui!'); run(function () { X.say('Gulp! The king is very pleased.'); fx.boom(st, 'confetti', fx1(d.v), FY - 8, { n: 36 }); fx.boom(st, 'star', fx1(d.v), FY - 8, { n: 14 }); }); } };
      }
    }
  };

  S.shell.add('llamacup', function (spec) {
    var of = function (G) { return KIND[G.r.kind]; };
    return K.build('llamacup', spec, {
      picks: ['👑', '🎩', '🧢', '🎀', '🌸', '🌵'], pickKey: 'hats', pickLabel: 'Your llama wears this', lines: ['Pick a hat for your llama!', 'Give her cherries. Tap 3 times!'], intro: 'Pick a hat for your llama. Then give her cherries!',
      host: '🦙', hostLabel: 'The referee', emoji: '🍒', done: 'What a cup! The mayor needs new tea.', last: 'The final! You can do it.', askSize: 4.050, cheerAt: [50, 48],
      read: function (o, nm) { var no = function (t) { fail('llamacup', nm + ' ' + t); }, k = KIND[o.kind], r; if (!k) no('needs `kind`: plot or relay'); r = k.read(o, no); r.kind = o.kind; return r; },
      like: function (r) { return r.kind + ' ' + r.sort; }, finale: 5200,
      data: function (G) { return of(G).data(G.r, G.demo); }, say: function (G) { return of(G).say(G.r); }, ask: function (G) { return of(G).ask(G.r); }, action: function (G) { return of(G).action; }, win: function (G) { return of(G).win(G.r); }, why: function (G) { return of(G).why(G.r); }, tell: function (G, d) { return of(G).tell(G.r, d); }, height: function (G) { return of(G).height; },
      how: function (G) { return of(G).how(G.r); }, lesson: function (G) { return of(G).lesson(G.r); }, steps: function (G, slip) { return of(G).steps(G.r, slip, G.demo); }, check: function (r, d) { return KIND[r.kind].check(r, d); }, trap: function (r, d) { return KIND[r.kind].trap(r, d); }, ready: function (r, d) { return KIND[r.kind].ready(r, d); },
      scene: function (X) { if ((X.r.seated === 'right' || X.r.sits === 'right') && !X.demo) { var D0 = X.d, see = function (e) { if (!X.stage.el.isConnected) { document.removeEventListener('click', see, true); return; } if (e.target.closest && e.target.closest('.sk-check')) D0.went = true; }; document.addEventListener('click', see, true); } if ((X.r.seated || X.r.sits) && !X.demo) X.sk.after(80, function () { if (X.started() && !X.won()) X.stage.changed(); });
        var V = K.view(X, 0, 24, 100, 92, 3), H = KIND[X.r.kind].scene(X, V), win = H.win, draw = H.draw, toy = function (n) { return '<svg viewBox="-12 -26 26 28" style="pointer-events:none;width:100%;height:100%;overflow:visible">' + llama(-1, 0, 1, 0, n ? 'puff' : 'calm', { hat: X.pick() }) + (n > 1 ? D.oval(6.500, -18.500, 3.200, 2.600, '#fff4e2') + D.circ(7.500, -18, 0.8, '#ffb0a8') : '') + '</svg>'; };
        X.play({ html: toy(0), w: 56, h: 60, x: 50, y: 74, label: 'Your llama', hand: [64, 66], onTap: function (k, sp) { if (k < 3) sp.set({ html: toy(k), w: 56, h: 60 }); sound('pop'); fx.fly(X.stage, '🍒', [84, 96], [66, 48], { size: 11, ms: 320, high: 14 }); if (k === 3) { for (var i = 0; i < 9; i++) (function (i) { X.sk.after(i * 45, function () { fx.fly(X.stage, '', [66, 48], [70 + i * 4, 34 + (i * 17) % 50], { html: '<svg viewBox="-2 -2 4 4">' + pit(0, 0, 1.500) + '</svg>', size: 5, ms: 460, high: 16 }); }); })(i); sound('toot'); } } });
        var V0 = K.view(X, 0, 24, 100, 92, 3, true); H.draw = function () { V0.set(X.step() === 0 ? llama(47, 94, 3, 0, 'calm') + frog(15, 95, 1.900, 'wait') + frog(87, 95, 1.900, 'wait', { crown: true }) : ''); draw(); };
        H.picked = function () { var s = X.stage.sprites.play; if (s) s.set({ html: toy(0), w: 56, h: 60 }); };
        H.win = function () { win(); if (X.solo) X.sk.after(3600, function () { fx.finale(X, ['#ffd23f', '#e4433f', '#8fdc62', '#a9e4f2']); }); };
        return H;
      }
    });
  });
})();
