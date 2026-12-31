/* Sidekick game shell: faintpins. Fainting Pins: bowling pins who are drama stars and love to faint. It sits on core.js, look.js, pieces.js.
   A bowling alley that is also a theater. Boris the ball only wants to say hello, and every time some pins faint.
     show: [7, -3]           the script says 7 - 3. The paper is printed BEFORE the show, so stamp the pins that will still stand at the end. Then the show plays.
     show: [4, 3, -2]        the same with two steps: 3 more run in, then 2 faint. Every number up to 10, at least one minus
                             shut: true keeps the stage curtain closed until the show. The slip: minus is read as plus (10 for 7 - 3). The shell makes it itself.
     strike: [8, 6]          8 + 6 by making ten. Poke pins out of the limo until the rack has ten: STRIKE, all ten faint at once. Then pull the curtain open wide enough for everybody.
                             The slip: stop at ten and forget the pins that are still in the limo. The shell makes it itself.
   Round keys: show (with shut) or strike; teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), hats (six emoji), night ('plum' or 'teal'), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#3a1f3d', NIGHT = 'plum', serial = 0;
  var NIGHTS = { plum: ['#2a1646', '#6b2f70', '#c42f4b', '#8c1c38'], teal: ['#0d2f45', '#1f6f7a', '#e0662f', '#a83f1b'] }, BOA = ['#ff6fa5', '#3fc1b0', '#ffb52e', '#8d6be8', '#4d9de0'];
  var r2 = function (v) { return Math.round(v * 100) / 100; }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, ease = function (k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

  /* ---- a pin. It stands on x, y and is 20 tall at size 1. o: mood (happy, wow, out, cross), fall (0 to 1), boa (color), hat (emoji), arms (up) */
  var pin = function (x, y, s, o) {
    o = o || {}; var g = P.grad(['#dcd3ea', '#ffffff', '#ffffff', '#cfc3e0'], 'flat'), m = o.mood || 'happy', boa = o.boa || BOA[0], b = '', i;
    b += g.def + D.path('M-2.600 0C-5.300 -4.600 -4.800 -8.600 -2.500 -11.600C-1.700 -12.800 -2.700 -14.200 -2.700 -16.300A2.700 3.200 0 0 1 2.700 -16.300C2.700 -14.200 1.700 -12.800 2.500 -11.600C4.800 -8.600 5.300 -4.600 2.600 0Z', g.url, 'stroke="#a796c4" stroke-width=".4"') + D.path('M-2.500 -17.300q2.500 1 5 0l.2 1.200q-2.700 1.100 -5.400 0z', '#e2483c');
    for (i = 0; i < 6; i++) b += D.circ(-2.9 + i * 1.16, -11.6 + Math.sin(i / 5 * Math.PI) * 0.9, 1.05, i % 2 ? P.light(boa, 0.25) : boa);
    b += D.path('M2.800 -11q1.800 2.600 1 5.400', 'none', 'stroke="' + boa + '" stroke-width="1.500"');
    if (m === 'out') b += D.path('M-2.900 -7.300q1 1 2 0M.9 -7.300q1 1 2 0M-2.800 -6.800l-.5 .7M-1.900 -6.500v.8M1.900 -6.500v.8M2.800 -6.800l.5 .7', 'none', 'stroke="#3a1f3d" stroke-width=".5"') + D.oval(0, -4.3, 0.9, 0.75, '#b0304a');
    else b += D.oval(-1.75, -7.3, 1.35, m === 'wow' ? 1.75 : 1.5, '#ffffff', 'stroke="#c9bcdc" stroke-width=".25"') + D.oval(1.75, -7.3, 1.35, m === 'wow' ? 1.75 : 1.5, '#ffffff', 'stroke="#c9bcdc" stroke-width=".25"') + D.circ(-1.6, -7.1, 0.72, '#3a1f3d') + D.circ(1.6, -7.1, 0.72, '#3a1f3d') + D.circ(-1.35, -7.4, 0.25, '#ffffff') + D.circ(1.85, -7.4, 0.25, '#ffffff')
      + (m === 'cross' ? D.path('M-3.200 -9.600l2.200 1M3.200 -9.600l-2.200 1', 'none', 'stroke="#3a1f3d" stroke-width=".7"') : D.path('M-3 -8.300l-.7 -.7M-2.200 -8.900l-.3 -.9M3 -8.300l.7 -.7M2.200 -8.900l.3 -.9', 'none', 'stroke="#3a1f3d" stroke-width=".45"')) + D.oval(-3.2, -5.2, 0.75, 0.5, '#ff8fa8', 'opacity=".6"') + D.oval(3.2, -5.2, 0.75, 0.5, '#ff8fa8', 'opacity=".6"') + (m === 'wow' ? D.oval(0, -4.3, 0.8, 1, '#b0304a') : m === 'cross' ? D.path('M-1.100 -3.900q1.100 -1 2.200 0', 'none', 'stroke="#b0304a" stroke-width=".7"') : D.path('M-1.400 -5q1.400 1.900 2.800 0z', '#b0304a'));
    b += o.arms ? D.path('M-3.900 -6.500q-2.600 -2 -2.200 -4.600M3.900 -6.500q2.600 -2 2.200 -4.600', 'none', 'stroke="#cfc3e0" stroke-width=".9"') : m === 'out' ? D.path('M-4 -6.500q-3 -2.500 1.200 -4', 'none', 'stroke="#cfc3e0" stroke-width=".9"') : '';
    if (o.hat) b += D.pic(o.hat, 0, -21, 5.6);
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2((o.fall || 0) * 84) + ') scale(' + r2(s) + ')">' + b + '</g>';
  };
  // Boris the ball. turn: degrees
  var boris = function (x, y, r, turn) { var g = P.grad(['#7fb4ff', '#2f63c9', '#173a86'], 'ball'); return D.oval(x, y + r * 0.96, r * 0.9, r * 0.2, 'rgba(20,6,40,.35)') + '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(turn || 0) + ') scale(' + r2(r / 6) + ')">' + g.def + D.circ(0, 0, 6, g.url) + D.circ(-1.7, -1.6, 1.5, '#ffffff') + D.circ(1.7, -1.6, 1.5, '#ffffff') + D.circ(-1.6, -1.4, 0.75, '#1b1030') + D.circ(1.6, -1.4, 0.75, '#1b1030') + D.path('M0 1.200q-1.400 -1 -2.600 .2 -1 1 -2.300 .2 .8 2 2.700 1.700 1.500 -.2 2.200 -1.200 .7 1 2.200 1.200 1.900 .3 2.700 -1.700 -1.300 .8 -2.300 -.2 -1.200 -1.200 -2.600 -.2z', '#3b2418') + D.path('M-1.100 3.800q1.100 .8 2.200 0', 'none', 'stroke="#1b1030" stroke-width=".5"') + '</g>'; };
  var drape = function (x, y, w, h, c, n) { var g = P.grad([P.light(c, 0.14), c, P.dark(c, 0.25)]), s = g.def + D.rect(x, y, w, h, g.url), i; n = n || Math.max(1, Math.round(w / 5)); for (i = 0; i < n; i++) s += D.rect(x + (i + 0.62) * w / n, y, w / n * 0.3, h, P.dark(c, 0.4), 0, 'opacity=".3"') + D.rect(x + (i + 0.16) * w / n, y, w / n * 0.16, h, '#ffffff', 0, 'opacity=".13"'); return s; };
  var roses = function (n, y) { var s = '', i; for (i = 0; i < Math.min(5, n); i++) s += '<g transform="rotate(' + (i % 2 ? 62 : -58) + ' ' + (9 + i * 7) + ' ' + y + ')">' + D.pic('🌹', 9 + i * 7, y, 5.4) + '</g>'; return s; };

  K.look('faintpins', { world: 'none|none|0||bell|-1', host: '🎳', fx: 'whoosh',
    face: function (m) { return D.oval(50, 96, 24, 3.4, 'rgba(30,10,40,.2)') + pin(50, 96, 4.4, { mood: m === 'oh' ? 'out' : m === 'yay' ? 'wow' : 'happy', arms: m === 'yay', fall: m === 'oh' ? 0.16 : 0, boa: '#ff6fa5' }); },
    art: function (p) {
      var c = NIGHTS[NIGHT] || NIGHTS.plum, T = p.T, t0 = p.top, fy = t0 + 36, g = P.grad([c[0], c[1]]), w = P.grad(['#a8652f', '#d99a55', '#b9743a']), s = g.def + w.def + D.rect(0, 0, 100, T, g.url), i;
      for (i = 0; i < 40; i++) s += D.circ(p.rnd() * 100, p.rnd() * fy, 0.14 + p.rnd() * 0.3, '#ffffff', 'opacity="' + r2(0.25 + p.rnd() * 0.5) + '"');
      s += P.glow(50, t0 + 20, 60, '#ffb0c8', 0.4) + D.rect(26, 3, 48, 16, '#1d0f33', 4, 'stroke="#ffd23f" stroke-width="1.100"') + D.pic('🎳', 38, 11, 9) + D.pic('🎭', 62, 11, 9) + D.pic('⭐', 50, 10, 7);
      for (i = 0; i < 11; i++) s += D.circ(28 + i * 4.4, 3, 0.8, i % 2 ? '#fff3b0' : '#ff9fc0') + D.circ(28 + i * 4.4, 19, 0.8, i % 2 ? '#ff9fc0' : '#fff3b0');
      [10, 90].forEach(function (x) { s += P.glow(x, 14, 13, '#ffe27a', 0.55) + D.path('M' + (x - 4) + ' 16l4 -9 4 9z', '#ffe9a8') + D.rect(x - 0.7, 16, 1.4, 5, '#c98a3a'); });
      s += D.rect(0, fy, 100, T - fy, w.url) + D.rect(0, fy, 100, 1.2, '#f7cf94'); for (i = -4; i < 15; i++) s += D.line(50 + (i - 5) * 7, fy + 1, 50 + (i - 5) * 13.5, T, '#8a4c1f', 0.45, 'opacity=".55"');
      for (i = 0; i < 3; i++) s += D.poly([[46 + i * 4, fy + 9], [48 + i * 4, fy + 14], [44 + i * 4, fy + 14]], '#8a4c1f', 'opacity=".45"');
      return s + D.oval(50, fy + 10, 36, 5, '#fff3d6', 'opacity=".14"');
    } });

  S.shell.add('faintpins', function (spec) {
    NIGHT = NIGHTS[spec.night] ? spec.night : 'plum';
    return K.build('faintpins', spec, {
      picks: ['🌻', '👑', '🎀', '🌹', '⭐', '💐'], pickKey: 'hats', pickLabel: 'Give this to the star', lines: ['What does our star wear?', 'Boo! Tap 3 times.'], intro: 'Pick something for our star to wear. Then say boo!', host: '🎳', hostLabel: 'Dolores the star pin', emoji: '🎳', done: 'Bravo! What a show!', last: 'Last show! You can do it.', askSize: 4.4, cheerAt: [50, 40], height: 117,
      like: function (r) { return r.job + (r.acts && r.acts.length > 1 ? 2 : ''); },
      read: function (o, name) {
        var no = function (t) { fail('faintpins', name + ' ' + t); }, r, n;
        if (o.show) { r = { job: 'show', from: o.show[0], acts: o.show.slice(1), shut: !!o.shut }; if (!(r.from >= 1 && r.from <= 10) || !r.acts.length || r.acts.length > 2 || r.acts.some(function (a) { return !a || a % 1; })) no('needs `show`: [start, then 1 or 2 steps like -3 or 2]'); n = r.from; r.slip = n; r.acts.forEach(function (a) { n += a; r.slip += Math.abs(a); if (n < 0 || n > 10) no('goes below 0 or above 10'); }); r.ans = n; if (r.slip === n) no('needs a step that takes away'); if (n < 1 || r.slip > 19) no('must end with 1 to 10 pins, and the plus answer may be 19 at most'); r.text = r.from + r.acts.map(function (a) { return (a < 0 ? ' − ' : ' + ') + Math.abs(a); }).join(''); return r; }
        if (!Array.isArray(o.strike)) no('needs `show` or `strike`'); r = { job: 'strike', a: o.strike[0], b: o.strike[1] }; if (!(r.a >= 5 && r.a <= 9) || !(r.b >= 2 && r.b <= 9) || r.a + r.b <= 10) no('needs `strike`: [5 to 9, 2 to 9] with a sum over 10'); r.need = 10 - r.a; r.rest = r.b - r.need; r.ans = r.a + r.b; r.text = r.a + ' + ' + r.b; return r;
      },
      data: function (G) { return G.r.job === 'show' ? { n: 0 } : { put: 0, w: 0 }; },
      say: function (G) { return G.r.job === 'show' ? 'Stamp the pins that still stand after the show.' : 'Fill the rack to ten. Then open the curtain for everybody.'; },
      ask: function (G) { var r = G.r; return r.job === 'show' ? 'The script says ' + r.text + '. How many pins stand at the end?' : G.full ? 'Now all ' + r.text + ' pins take a bow. How wide?' : r.text + ' pins came. First fill the rack to ten!'; },
      action: function (G) { return G.r.job === 'show' ? 'Print and play!' : 'Take a bow!'; },
      win: function (G) { var r = G.r; return r.job === 'show' ? 'The paper is right! ' + r.text + ' = ' + r.ans + '.' : r.a + ' and ' + r.need + ' make 10, and ' + r.rest + ' more make ' + r.ans + '.'; },
      why: function (G) { var r = G.r; return r.job === 'show' ? 'Look at the sign − in ' + r.text + '. Minus means some faint!' : 'Ten is only the full rack. ' + (r.rest === 1 ? 'One pin is' : r.rest + ' pins are') + ' still in the limo!'; },
      tell: function (G, d) { var r = G.r, v = r.job === 'show' ? d.n : d.w; if (trap(r, d)) return null; if (r.job === 'show') return v > r.ans ? 'Too many on the paper! Some of them did not stand.' : 'Somebody is standing and is not in the paper!'; return d.put < r.need ? 'The rack is not full yet. It has ten places.' : v < r.ans ? 'Too narrow! Some noses poke through the curtain.' : 'Too wide! You can see the janitor in his bathtub.'; },
      how: function (G) { var r = G.r; return r.job === 'show' ? ['Plus: pins run in. Minus: pins faint.', 'Stamp who will still stand. Slide over the paper!'] : ['Poke pins out of the limo to fill the rack.', { at: r.need, say: 'Then pull the curtain open for all the pins.' }]; },
      lesson: function (G) {
        var r = G.r; if (r.job === 'show') return ['The script says ' + r.text + '. Look at every sign.', r.acts.length === 1 ? 'Minus ' + -r.acts[0] + ' means ' + -r.acts[0] + ' faint. Start at ' + r.from + ' and go down.' : 'Plus means more run in. Minus means some faint.', { at: Math.max(0, moves(r.ans).length - 1), say: r.text + ' leaves ' + r.ans + ' standing.' }];
        return [r.a + ' needs ' + r.need + ' more to be ten.', { at: r.need, say: 'Ten in the rack! Do not forget the ' + r.rest + ' in the limo.' }, { at: r.need + 1, say: 'Ten and ' + r.rest + ' more: ' + r.ans + '.' }];
      },
      steps: function (G, slip) { var r = G.r; if (r.job === 'show') return moves(slip ? r.slip : r.ans, true); var o = [{ tap: 'in', times: r.need }, { tap: 'ten' }]; if (!slip) o.push({ tap: 'one', times: r.rest }); return o; },
      check: function (r, d) { return r.job === 'show' ? d.n === r.ans : d.put === r.need && d.w === r.ans; },
      trap: trap, ready: function (r, d) { return r.job === 'show' ? d.n > 0 : d.put === r.need && d.w > 0; },
      scene: function (X) { return X.r.job === 'show' ? show(X) : strike(X); }
    });
  });
  function trap(r, d) { return r.job === 'show' ? d.n === r.slip : d.put === r.need && d.w === 10; }
  function moves(n, short) { var f = Math.floor(n / 5), o = n % 5, out = []; if (short) { if (f) out.push({ tap: 'five', times: f }); if (o) out.push({ tap: 'one', times: o }); return out; } for (var i = 0; i < f + o; i++) out.push(i); return out; }

  function base(X) {
    var st = X.stage, B = { go: null, clock: 0, keys: [] }; B.loop = function (fn) { var last = 0, go = function (t) { if (!st.el.isConnected) return; var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t; B.clock += dt; fn(dt); requestAnimationFrame(go); }; if (!fx.calm) requestAnimationFrame(go); };
    B.V = K.view(X, 0, 26, 100, 90, 3); B.add = function (k, when) { k.when = when; B.keys.push(k); return k; }; B.show = function (on) { B.keys.forEach(function (k) { if (on && X.started() && (!k.when || k.when())) k.show(); else k.hide(); }); };
    B.more = function () { if (!X.demo) X.memo.roses = (X.memo.roses || 0) + 1; };
    var toy = function (n) { var f = [0, 0.12, 0.3, 1][n]; return '<svg viewBox="-24 -26 48 30" style="width:100%;height:100%;overflow:visible">' + D.oval(0, 0.6, 15, 1.8, 'rgba(20,6,40,.3)') + pin(n === 3 ? -9 : 0, 0, 1, { mood: n === 3 ? 'out' : n ? 'wow' : 'happy', fall: f, hat: X.pick(), boa: BOA[0] }) + (n < 3 ? boris(19 - n * 3, -4, 4, n * -40) : boris(17, -4, 4, 0)) + '</svg>'; };
    X.play({ html: toy(0), w: 80, h: 50, x: 50, y: 72, label: 'The star pin', hand: [58, 78], onTap: function (n, sp) { sp.set({ html: toy(n), w: 80, h: 50 }); sound(n === 3 ? 'chop' : 'pop'); if (n === 3) { fx.shake(st, 0.8); fx.boom(st, 'dust', 50, 88, { n: 20 }); } } });
    return B;
  }

  /* ---- show: the front page is stamped first, then the show plays */
  function show(X) {
    var r = X.r, d = X.d, st = X.stage, B = base(X), live = function () { return X.started() && !X.won(); }, FY = 59, SX = 11.5, SW = 8.3, PX = 8.4, PW = 8, pop = 0;
    var set = function (v) { home(); v = clamp(v, 0, 19); if (v === d.n) { sound('no'); return; } if (v > d.n) pop = 1; d.n = v; d.moved = true; sound(v ? 'pop' : 'tick'); };
    var home = function () { if (!B.go) return; B.go = null; B.show(true); };
    var face = function (n) { var s = '', i; for (i = 0; i < n; i++) s += ink((i - (n - 1) / 2) * 4.6, 5, 0.5); return '<svg viewBox="-13 -6 26 12" style="width:23cqw;display:block">' + s + '</svg>'; };
    B.add(X.key('one', face(1), 20, 30, false, 'Stamp 1 pin', function () { set(d.n + 1); }, 5, 108, 13)); B.add(X.key('five', face(5), 55, 34, false, 'Stamp 5 pins', function () { set(d.n + 5); }, 5, 108, 13)); B.add(X.key('undo', '↩', 86, 22, false, 'Wipe one off', function () { set(d.n - 1); }, 5.4, 108, 13));
    var slot = function (i) { return [PX + (i % 10) * PW + (i % 10 > 4 ? 2.4 : 0) + PW / 2, 87.4 + Math.floor(i / 10) * 13]; };
    K.touch(st, { x: 5, y: 74, w: 90, h: 27, z: 11, on: function () { return live() && !B.go; }, value: function () { return d.n; }, want: function (x, y) { var c = clamp(Math.floor((x - PX - (x > PX + PW * 5 + 1 ? 2.4 : 0)) / PW), -1, 9), w = y > 88.5 && d.n >= 10 ? 1 : 0; if (w && c > 8) c = 8; return w ? 10 + c + 1 : c + 1; }, set: function (v) { if (v === d.n) return; if (v > d.n) pop = 1; d.n = v; d.moved = true; sound('pop'); X.say(X.askFor()); X.draw(); st.changed(); } });
    // poke a pin on the stage and she faints right away, poke her again and she is up. It is only a rehearsal, the paper is what counts
    var down = [], lie = []; K.touch(st, { x: 5, y: 41, w: 90, h: 19, z: 11, on: function () { return live() && !B.go && !r.shut; }, start: function (p) { var i = Math.round((p[0] - SX) / SW); if (i < 0 || i >= r.from || Math.abs(p[0] - SX - i * SW) > SW * 0.6) { K.nope(st, p[0], p[1]); return; } down[i] = !down[i]; sound(down[i] ? 'chop' : 'pop'); if (down[i]) fx.boom(st, 'dust', SX + i * SW, FY, { n: 6 }); } });
    function ink(x, y, s, fall) { return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(fall || 0) + ') scale(' + r2(s) + ')">' + D.path('M-2.600 0C-5.300 -4.600 -4.800 -8.600 -2.500 -11.600C-1.700 -12.800 -2.700 -14.200 -2.700 -16.300A2.700 3.200 0 0 1 2.700 -16.300C2.700 -14.200 1.700 -12.800 2.500 -11.600C4.800 -8.600 5.300 -4.600 2.600 0Z', '#4a3a66') + D.circ(-1.6, -7.3, 1.1, '#f7efdf') + D.circ(1.6, -7.3, 1.1, '#f7efdf') + D.path('M-1.300 -4.600q1.300 1.400 2.600 0', 'none', 'stroke="#f7efdf" stroke-width=".8"') + '</g>'; }
    var paper = function () {
      var go = B.go, s = '<g transform="rotate(-.8 50 82)">' + D.rect(4.6, 63.6, 92, 38, 'rgba(20,6,40,.35)', 1) + D.rect(4, 62.4, 92, 38.4, '#f7efdf', 1) + D.line(7, 65, 93, 65, '#4a3a66', 0.5) + K.txt(50, 71.4, d.n ? d.n + (d.n === 1 ? ' PIN STILL STANDS!' : ' PINS STILL STAND!') : 'WHO STILL STANDS?', 5.4, '#33254a') + D.line(7, 73.6, 93, 73.6, '#4a3a66', 0.35) + '</g>', i;
      for (i = 0; i < 10; i++) { var q = slot(i); s += D.rect(q[0] - 3.5, q[1] - 12, 7, 12.4, '#efe3cb', 1, 'stroke="#d5c4a3" stroke-width=".35"'); } if (d.n > 10) for (i = 10; i < 19; i++) { var q2 = slot(i); s += D.rect(q2[0] - 3.5, q2[1] - 12, 7, 12.4, '#f7efdf', 1, 'stroke="#d5c4a3" stroke-width=".35"'); }
      if (d.n <= 10 && !(go && go.off != null)) for (i = 0; i < 6; i++) s += D.rect(8.6 + (i % 2) * 42.4, 91 + Math.floor(i / 2) * 2.7, i === 5 ? 24 : 40, 1, '#d9cbb0', 0.5); for (i = 0; i < d.n; i++) { var a = slot(i), k = go && go.off != null && i >= r.ans ? clamp((go.t - go.off - (d.n - 1 - i) * 0.28) / 0.6, 0, 1) : 0, z = pop > 0 && i === d.n - 1 ? 1 + pop * 0.5 : 1; if (k >= 1) continue; s += ink(a[0] + k * 4, a[1] - 0.6 + k * k * 30, 0.62 * z, k * 100); } return s;
    };
    var set0 = function () {   // the stage of the theater
      var go = B.go, c = (NIGHTS[NIGHT] || NIGHTS.plum)[2], open = go ? clamp((go.t - 0.1) / 0.5, 0, 1) : r.shut ? 0 : 1, s = D.rect(3, 27, 94, 32.4, '#2a1640') + P.glow(50, 50, 40, '#ffd9a0', 0.55) + D.rect(3, 58, 94, 3.6, '#c98a4a') + D.rect(3, 58, 94, 0.8, '#f3c98c'), i, n = r.from, t = go ? go.t - 0.7 : -1, list = [], ball = [100, 0];
      for (i = 0; i < n; i++) list.push(!go && lie[i] > 0 ? { x: SX + i * SW, fall: ease(lie[i]), mood: lie[i] < 0.5 ? 'wow' : 'out', y: 0, out: true } : { x: SX + i * SW, fall: 0, mood: 'happy', y: 0 });
      if (go) r.acts.forEach(function (a, j) { var k = (t - j * 2) / 1.5, m, q; if (a > 0) { for (m = 0; m < a; m++) { var u = clamp(k * 1.5 - m * 0.14, 0, 1); if (u > 0) list.push({ x: 104 + (SX + (n + m) * SW - 104) * ease(u), fall: 0, mood: u < 1 ? 'wow' : 'happy', y: u < 1 ? Math.abs(Math.sin(u * 16)) * 2 : 0 }); } n += a; } else { var b = -a, x1 = SX + (n - b) * SW + 2, g2 = clamp(k, 0, 1); if (k > 0 && k < 1.3) ball = [104 + (x1 - 104) * (g2 < 0.6 ? ease(g2 / 0.6) : 1 - ease((g2 - 0.6) / 0.4)), g2 < 0.6 ? -g2 * 900 : -540 + (g2 - 0.6) * 900]; for (m = 0; m < b; m++) { q = list[n - 1 - m]; var f = clamp((k - 0.14 - m * 0.4 / b) / 0.3, 0, 1); if (q && f > 0) { q.fall = ease(f); q.mood = f < 0.5 ? 'wow' : 'out'; q.out = true; if (!go['h' + j + m]) { go['h' + j + m] = 1; sound('chop'); fx.boom(st, 'dust', q.x, FY, { n: 6 }); } } } n -= b; } });
      list.forEach(function (q, i2) { if (q.out) s += pin(q.x - q.fall * 5, FY + 0.6, 0.74, { fall: q.fall, mood: q.mood, boa: BOA[i2 % 5] }); });
      list.filter(function (q) { return !q.out; }).forEach(function (q, i2) { var miss = go && go.off != null && !go.ok && d.n < r.ans && i2 >= d.n, joy = go && go.off != null && go.ok; s += pin(q.x, FY - q.y - (joy ? Math.abs(Math.sin(go.t * 6 + i2)) * 2 : miss ? Math.abs(Math.sin(go.t * 14)) * 1 : 0), 0.74, { mood: miss ? 'cross' : q.mood, boa: BOA[list.indexOf(q) % 5], hat: list.indexOf(q) === 0 ? X.pick() : '', arms: joy }) + (miss ? D.text(q.x, FY - 17, '!', 7, '#e2483c', 'middle', '#ffffff') : ''); });
      s += boris(ball[0] < 100 ? ball[0] : 101 + Math.sin(B.clock) * 0.4, FY - 5, 5.4, ball[1]);
      s += drape(3, 27, 6 + 44 * (1 - ease(open)), 32.4, c) + (open < 1 ? drape(97 - 44 * (1 - ease(open)) - 1, 27, 44 * (1 - ease(open)) + 1, 32.4, c) : '') + drape(3, 26, 94, 5.4, P.dark(c, 0.12), 18) + D.rect(3, 31.2, 94, 0.9, '#ffd23f');
      return s + D.rect(28, 27.4, 44, 11, '#fff8e6', 2, 'stroke="#ffd23f" stroke-width="1"') + K.txt(50, 35.8, r.text, 8, INK) + roses(X.memo.roses || 0, 61);
    };
    var paint = function () { B.V.set(set0() + paper()); };
    B.loop(function (dt) { if (!X.started()) return; if (pop > 0) pop = Math.max(0, pop - dt * 5); if (B.go) { down = []; lie = []; } for (var j = 0; j < r.from; j++) lie[j] = clamp((lie[j] || 0) + (down[j] ? dt : -dt) * 4, 0, 1); var go = B.go; if (go) { go.t += dt; var end = 0.7 + r.acts.length * 2; if (go.off == null && go.t > end) { go.off = go.t; if (go.ok) { sound('yes'); fx.flash(st, '#ffffff'); fx.boom(st, 'confetti', 50, 56, { n: 50 }); if (X.solo && !X.demo) fx.finale(X); } else sound('no'); } if (!go.ok && go.off != null && go.t > go.off + 2.6) { home(); X.draw(); return; } } paint(); });
    var run = function (ok) { B.go = { t: 0, ok: ok }; B.show(false); sound('toot'); X.draw(); if (fx.calm) { B.go.t = 0.7 + r.acts.length * 2 + 0.1; B.go.off = B.go.t; paint(); if (!ok) { B.go = null; B.show(true); } } };
    return {
      draw: function () { if (!X.started()) return; B.show(!B.go && !X.won()); paint(); },
      point: function () { if (B.go) return null; if (X.help) return d.n === r.ans ? null : d.n > r.ans ? [90, 114] : r.ans - d.n >= 5 ? [59, 114] : [24, 114]; return X.teach >= 2 && !d.n ? [slot(0)[0] + 4, 92] : null; },
      miss: function () { run(false); }, win: function () { B.more(); run(true); }, begin: function () { X.draw(); }
    };
  }

  /* ---- strike: a rack of ten, a limo, and a curtain that opens as wide as you pull */
  function strike(X) {
    var r = X.r, d = X.d, G = X.G, st = X.stage, B = base(X), live = function () { return X.started() && !X.won(); }, CX = 6, CW = 4.4, CY = 66, CH = 33, full = function () { return d.put >= r.need; }, runs = [], left = [], i0, boom = full() ? 9 : 0, uid = 'fp' + (serial += 1);
    for (i0 = 0; i0 < r.b; i0++) left.push(i0); var poke = null, spot = function (i) { var row = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3][i], at = [0, 0, 1, 0, 1, 2, 0, 1, 2, 3][i]; return [25 + (at - row / 2) * 9.6, 60.5 - row * 5.6]; }, seat = function (i) { return [57.4 + i * 4.75, 51.5]; };
    G.full = full(); if (X.step() === 2) X.say(X.askFor());
    var put = function () { home(); if (full()) { sound('no'); X.say('The rack is full! Ten is ten.'); return; } var k = poke != null && left.indexOf(poke) >= 0 ? poke : left[0], a = seat(k), b = spot(r.a + d.put); poke = null; left.splice(left.indexOf(k), 1); runs.push({ a: a, b: b, t: 0, i: r.a + d.put }); d.put += 1; d.moved = true; sound('pop'); if (full()) { G.full = true; boom = 0.001; X.say(X.askFor()); } };
    var wide = function (v) { home(); v = clamp(v, 0, 20); if (v === d.w) { sound('no'); return; } d.w = v; d.moved = true; sound('tick'); }, home = function () { if (!B.go) return; B.go = null; B.show(true); };
    B.add(X.key('in', '<div style="display:flex;align-items:center;gap:2cqw;font-size:4.800cqw"><svg viewBox="-6 -22 12 23" style="height:10cqw;width:5.500cqw">' + pin(0, 0, 1, { boa: BOA[4] }) + '</svg>1 pin into the rack</div>', 50, 74, false, 'Send 1 pin into the rack', put, 5, 108, 13), function () { return !full(); });
    [['ten', '+10', 22, 34, 10], ['one', '+1', 57, 30, 1], ['less', '−1', 86, 22, -1]].forEach(function (q) { B.add(X.key(q[0], q[1], q[2], q[3], q[4] > 0, (q[4] < 0 ? 'Close it by 1' : 'Open it by ' + q[4]), function () { wide(d.w + q[4]); }, 6, 108, 13), full); });
    var from = 0; K.touch(st, { x: 52, y: 32, w: 47, h: 30, z: 11, on: function () { return live() && !B.go && !full(); }, start: function (p) { from = p[0]; }, tap: function () { var x = from, b = null, l = 9; left.forEach(function (k) { var e = Math.abs(seat(k)[0] - x); if (e < l) { l = e; b = k; } }); if (l > 5) return null; poke = b; return 'in'; } });
    K.touch(st, { x: 1, y: 63, w: 98, h: 38, z: 11, on: function () { return live() && !B.go && full(); }, relative: true, start: function (p) { grab = Math.abs(p[0] - (CX + d.w * CW)) < 8 ? CX + d.w * CW - p[0] : 0; }, value: function () { return d.w; }, want: function (x) { return clamp(Math.round((x + grab - CX) / CW), 0, 20); }, set: function (v) { d.w = v; d.moved = true; sound('tick'); X.say(X.askFor()); X.draw(); st.changed(); } }); var grab = 0;
    var limo = function () { var s = '', off = B.go ? 0 : Math.sin(B.clock * 9) * 0.12; if (!B.go) left.forEach(function (k) { var q = seat(k); s += pin(q[0], q[1] + 1 + Math.sin(B.clock * 3 + k) * 0.4, 0.62, { boa: BOA[4], mood: 'happy' }); }); return s + '<g transform="translate(0 ' + r2(off) + ')">' + D.oval(76, 61, 24, 1.8, 'rgba(20,6,40,.35)') + D.path('M53 58v-6q0 -2.400 3 -2.400h34q1.500 0 2 -3.600l1 -3.400h1.400v7l3.600 1.600q1.600 .8 1.600 3v3.800z', '#ff7fb0', 'stroke="#b8336f" stroke-width=".6"') + D.path('M53.600 54.200h45', 'none', 'stroke="#ffffff" stroke-width=".9" opacity=".8"') + [61, 91].map(function (x) { return D.circ(x, 58.4, 3.3, '#2a1838') + D.circ(x, 58.4, 1.5, '#ffe27a'); }).join('') + D.rect(70, 50.4, 11, 7.4, '#fff8e6', 1.4) + K.txt(75.5, 56.3, left.length === r.b && !B.go ? r.b : X.help && !B.go ? left.length : '?', 6, INK) + D.circ(98.4, 53, 1, '#fff3b0') + '</g>'; };
    var rack = function () {
      var s = D.poly([[25, 65], [3, 41.4], [47, 41.4]], '#ffd23f', 'stroke="#ffd23f" stroke-width="1.200"') + D.poly([[25, 63.4], [5.4, 42.4], [44.6, 42.4]], '#28557e'), i, q, out = boom > 0.9, n = Math.min(10, r.a + d.put), k; for (i = 0; i < 10; i++) { q = spot(i); s += D.oval(q[0], q[1], 3, 1.1, i < n ? '#17364f' : '#6fb1e6', i < n ? 'opacity=".7"' : 'stroke="#ffffff" stroke-width=".5"'); }
      if (B.go) return s; for (i = 9; i >= 0; i--) { if (i >= n || runs.some(function (u) { return u.i === i; })) continue; q = spot(i); k = clamp((boom - 0.75 - (i % 4) * 0.06) / 0.3, 0, 1); s += pin(q[0] + k * (i % 2 ? 3 : -3), q[1] + k, 0.62, { boa: i < r.a ? BOA[0] : BOA[4], mood: k > 0.4 ? 'out' : boom ? 'wow' : 'happy', fall: k * (i % 2 ? 0.9 : -0.9) }); }
      if (boom && boom < 1.3) s += boris(25 + Math.sin(boom * 5) * 2, 70 - ease(boom / 0.8) * 16, 5, -boom * 700); if (out) s += '<g transform="translate(25 32.4) scale(' + r2(clamp((boom - 0.9) * 5, 0, 1) + Math.max(0, 0.25 - Math.abs(boom - 1.2))) + ') translate(-25 -32.4)">' + D.rect(6, 27, 38, 10.6, '#ffd23f', 3, 'stroke="#ffffff" stroke-width=".9"') + K.txt(25, 34.8, boom < 3 ? 'STRIKE! 10' : '10', 6.4, INK) + '</g>'; else if (!full()) s += D.rect(3.4, 55.4, 11, 7.4, '#fff8e6', 1.4) + K.txt(8.9, 61.3, r.a, 6, INK); return s;
    };
    // the curtain. During the bow everybody stands in line, and who does not fit pokes a nose through
    var bow = function () {
      var go = B.go, s = D.rect(CX - 3, CY - 1.4, 94, CH + 3, '#7c4320', 2) + D.rect(CX, CY, 88, CH, '#33194f') + P.glow(CX + 20, CY + CH, 34, '#ffd9a0', 0.4), w = d.w * CW, c = (NIGHTS[NIGHT] || NIGHTS.plum)[2], i, base0 = CY + CH - 3, n = r.ans, in1 = '', fy;
      if (full()) { in1 += D.rect(CX, base0, 88, 3, '#c98a4a') + (go ? tub(CX + n * CW + 8, base0) : ''); if (go) for (i = 0; i < n; i++) { fy = clamp((go.t - 0.15 - i * 0.05) / 0.4, 0, 1); in1 += pin(CX + (i + 0.5) * CW, base0 + (1 - ease(fy)) * 26 - (go.ok && go.t > 1.4 ? Math.abs(Math.sin(go.t * 6 + i * 0.6)) * 2.2 : 0), 0.56, { boa: i < r.a ? BOA[0] : BOA[4], mood: go.ok ? 'happy' : d.w > n && go.t > 1 ? 'wow' : 'happy', arms: go.ok && go.t > 1.4, hat: i === 0 ? X.pick() : '' }); } }
      s += '<clipPath id="' + uid + '"><rect x="' + CX + '" y="' + CY + '" width="' + r2(w) + '" height="' + CH + '"/></clipPath><g clip-path="url(#' + uid + ')">' + in1 + '</g>' + drape(CX + w, CY, 88 - w, CH, c);
      if (go && d.w < n) { s += '<clipPath id="' + uid + 'b"><rect x="' + CX + '" y="' + CY + '" width="88" height="' + CH + '"/></clipPath><g clip-path="url(#' + uid + 'b)">'; for (i = d.w; i < n; i++) { fy = clamp((go.t - 1 - (i - d.w) * 0.16) / 0.3, 0, 1); if (fy <= 0) continue; var x = CX + (i + 0.5) * CW, up = (1 - fy) * 9; s += pin(x, base0 + 1 + up + Math.sin(go.t * 18 + i) * 0.4, 0.58, { mood: 'cross', boa: i < r.a ? BOA[0] : BOA[4] }) + D.path('M' + r2(x - 2.5) + ' ' + (CY + CH) + 'v-4.600q2.500 -1.600 5 0v4.600z', c) + D.path('M' + r2(x - 2.4) + ' ' + (CY + CH - 4.4) + 'q2.400 -1.500 4.800 0', 'none', 'stroke="' + P.light(c, 0.3) + '" stroke-width=".5"'); } s += '</g>'; }
      if (go && d.w < n && go.t > 1.4) s += D.rect(CX + clamp((d.w + (n - d.w) / 2) * CW - 17, 0, 53), CY + 2.4, 34, 8.4, '#ffffff', 4) + K.txt(CX + clamp((d.w + (n - d.w) / 2) * CW - 17, 0, 53) + 17, CY + 8.2, 'What about us?', 3.6, INK);
      if (go && d.w > n && go.t > 1) s += D.rect(CX + clamp(n * CW - 26, 0, 56), CY + 2, 26, 7.6, '#ffffff', 3.8) + K.txt(CX + clamp(n * CW - 26, 0, 56) + 13, CY + 7.4, 'La la la... oh.', 3.6, INK);
      if (full()) { for (i = 0; i <= 20; i++) s += D.line(CX + i * CW, CY - 1.2, CX + i * CW, CY + (i % 10 ? i % 5 ? 0.6 : 1.4 : 2.4), '#ffe9b0', i % 5 ? 0.3 : 0.6); if (!go && !X.won()) s += D.rect(CX + w - 0.9, CY - 1, 1.8, CH + 1, '#ffd23f', 0.8) + D.circ(CX + w, CY + CH * 0.55, 5.4, '#ffd23f', 'stroke="#ffffff" stroke-width="1"') + K.txt(CX + w, CY + CH * 0.55 + 2.1, d.w, 5.8, INK) + D.path('M' + r2(CX + w - 7) + ' ' + (CY + CH * 0.55) + 'l-2.200 0M' + r2(CX + w + 7) + ' ' + (CY + CH * 0.55) + 'l2.200 0', 'none', 'stroke="#ffffff" stroke-width="1.100"'); }
      else s += D.rect(CX - 3, CY - 1.4, 94, CH + 3, '#1d0f33', 2, 'opacity=".45"'); return s;
    };
    var tub = function (x, y) { return D.rect(x + 9, y - 21, 1, 21, '#c98a4a') + D.path('M' + (x + 7) + ' ' + (y - 21) + 'q2.500 -4 5 0l1 4h-7z', '#f3ead6') + D.oval(x, y - 9.6, 3.6, 4, '#e2ab82') + D.path('M' + (x - 3.7) + ' ' + (y - 10.6) + 'q3.700 -6 7.400 0z', '#4d9de0') + D.circ(x - 1.3, y - 9.8, 0.5, '#2a1838') + D.circ(x + 1.3, y - 9.8, 0.5, '#2a1838') + D.path('M' + (x - 2) + ' ' + (y - 8) + 'q2 -1 4 0', 'none', 'stroke="#6b4a2f" stroke-width="1"') + D.oval(x, y - 6.6, 0.8, 0.9, '#7a2436') + D.path('M' + (x - 8) + ' ' + (y - 6) + 'h16q0 5 -3 5.500h-10q-3 -.5 -3 -5.500z', '#ffffff', 'stroke="#b9c6d6" stroke-width=".5"') + [-6, -3, 1, 4, 6.4].map(function (q, j) { return D.circ(x + q, y - 6.4 - (j % 2), 1.6, '#eaf6ff'); }).join('') + D.pic('🦆', x + 5, y - 9, 3.6); };
    var paint = function () { var s = rack() + limo() + bow(); runs.forEach(function (u) { var k = ease(u.t / 0.42); s += pin(u.a[0] + (u.b[0] - u.a[0]) * k, u.a[1] + (u.b[1] - u.a[1]) * k - Math.sin(Math.PI * k) * 9, 0.62, { boa: BOA[4], mood: 'wow', arms: true }); }); B.V.set(s + roses(X.memo.roses || 0, 104 - (X.won() ? 0 : 200))); };
    B.loop(function (dt) { if (!X.started()) return; runs = runs.filter(function (u) { u.t += dt; return u.t < 0.42; }); if (boom) { var b0 = boom; boom += dt; if (b0 < 0.8 && boom >= 0.8) { sound('ding'); fx.shake(st, 0.9); fx.boom(st, 'star', 25, 50, { n: 22 }); } } var go = B.go; if (go) { go.t += dt; if (!go.hit && go.t > 1.3) { go.hit = true; if (go.ok) { sound('yes'); fx.boom(st, 'confetti', 50, 66, { n: 50 }); if (X.solo && !X.demo) fx.finale(X); } else { sound('no'); fx.shake(st, 0.6); } } if (!go.ok && go.t > 4.6) { home(); X.draw(); return; } } paint(); });
    var run = function (ok) { B.go = { t: 0, ok: ok }; B.show(false); sound('toot'); X.draw(); if (fx.calm) { B.go.t = 2; paint(); if (!ok) { B.go = null; B.show(true); } } };
    return {
      draw: function () { if (!X.started()) return; if (fx.calm) { runs = []; if (boom) boom = 9; } B.show(!B.go && !X.won()); paint(); },
      point: function () { if (B.go) return null; if (!full()) return X.help || (X.teach >= 1 && !d.put) ? [seat(left[0])[0] + 3, 57] : null; if (X.help) return d.w === r.ans ? null : d.w > r.ans ? [90, 114] : r.ans - d.w >= 10 ? [26, 114] : [61, 114]; return X.teach >= 1 && !d.w ? [CX + 5, CY + CH * 0.55 + 6] : null; },
      miss: function () { run(false); }, win: function () { B.more(); run(true); }, begin: function () { X.draw(); }
    };
  }
})();
