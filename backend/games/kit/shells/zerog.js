/* Sidekick game shell: zerog. Zero-G Hall, inside a space station where nothing stops by itself (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Real inertia: a thing keeps its speed until something pushes it, and every push ADDS to the speed. Right is plus, left is minus.
     kind: 'stop', item: '🥪', name: 'sandwich', v: 5, cans: [-5, 5, -2]       it flies in at +5. Drag cans on its belt so all pushes add up to 0, let go and watch.
     kind: 'pull', item, name, v: -4, on: [-4, 3, -2], goal: 0                 the cans are on already and it moves at -4. Take cans OFF until the speed is the goal: -4 - (-4) = 0.
                                                                               goal: 7 means the catcher itself flies at +7.   The trap of both: it only gets worse.
     kind: 'ride', x: -6, v: 0, to: 0, plan: [2, 0, 0, -2]                     you ride a chair with a fire extinguisher. One blast (-3 to 3) is one second: speed + blast,
                                                                               then place + speed. Stop at the hatch with speed 0. plan: one way that works. trap: off the wall.
   Round keys also: teach, ask, why, win, say, hint or hints, tag.   Game keys: title, emoji, premise, outro, hint or hints, tag, play (false), charms (six emoji), rounds (3 to 6). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, sound = K.sound, nice = K.nice, bad = function (t) { K.fail('zerog', t); };
  var ORG = '#f05a00', VIO = '#5a3df0', INK = '#1b2338', GOOD = '#0f9d63';
  var T = K.look('zerog', { sound: 'bubble|-3', fx: 'whoosh', host: '👩‍🚀', sleek: { bg: ['#f7f8fb', '#ccd4e4'], acc: ORG, acc2: VIO, light: true, pattern: 'none', crew: { style: 'braids', gear: 'none', skin: '#8d5a3b', top: '#ffffff' } }, art: function (p) {
    // a white padded hall with three big windows. Outside: the Earth
    var T0 = p.T, y = p.top, s = '', i, j, a = P.grad(['#ffffff', '#e9edf5', '#d3dae8']); s += a.def;
    for (j = 0; j < 9; j++) for (i = -1; i < 5; i++) s += D.rect(i * 25 + (j % 2 ? 12.5 : 0) + 0.7, j * 17.5 + 0.7, 23.6, 16.1, a.url, 3, 'stroke="#c3ccdd" stroke-width=".4"');
    s += D.rect(0, y + 24.4, 100, 45, '#b9c3d6') + D.rect(0, y + 25.4, 100, 43, '#dfe5ef') + D.rect(0, y + 24.4, 100, 1.4, '#ffffff');
    [[17, 13], [50, 16.5], [83, 13]].forEach(function (w, k) {
      var cx = w[0], cy = y + 47, q = w[1], id = p.uid + k, r = p.rnd; s += D.circ(cx, cy, q + 3, '#aab5ca') + D.circ(cx, cy - 0.5, q + 2.2, '#eef2f8') + '<clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + q + '"/></clipPath><g clip-path="url(#' + id + ')">' + D.rect(cx - q, cy - q, q * 2, q * 2, '#0b1030'); for (i = 0; i < 16; i++) s += D.circ(cx - q + r() * q * 2, cy - q + r() * q * 2, 0.15 + r() * 0.35, '#ffffff', 'opacity=".8"');
      s += D.circ(50, y + 88, 41, '#2f8fe8') + D.circ(50, y + 88, 41, 'none', 'stroke="#bfe8ff" stroke-width="1.400" opacity=".9"') + D.oval(44, y + 55, 9, 2.6, '#7fd08a') + D.oval(61, y + 60, 7, 2.4, '#7fd08a') + D.oval(52, y + 52, 10, 1, '#ffffff', 'opacity=".8"') + D.oval(34, y + 58, 8, 1.1, '#ffffff', 'opacity=".7"') + '</g>'; for (i = 0; i < 8; i++) s += D.circ(cx + (q + 2.5) * Math.cos(i * 0.785 + 0.4), cy + (q + 2.5) * Math.sin(i * 0.785 + 0.4), 0.45, '#8793ab'); });
    return s + D.rect(0, y + 67.4, 100, 2.6, ORG) + D.rect(0, T0 - 5, 100, 5, '#b9c3d6');
  } });

  /* ---------------------------------------------------------------- pictures and numbers */
  var neg = function (v) { return String(v).replace('-', '−'); }, sg = function (v) { return (v > 0 ? '+' : '') + neg(v); }, par = function (v) { return v < 0 ? '(' + neg(v) + ')' : String(v); }, hue = function (v) { return v > 0 ? ORG : v < 0 ? VIO : '#5d6880'; };
  var go = function (X, ms, step, then) { if (fx.calm || !window.requestAnimationFrame) { step(1); if (then) then(); return; } var t0 = 0, f = function (t) { if (!X.stage.el.isConnected) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / ms); step(k); if (k < 1) window.requestAnimationFrame(f); else if (then) then(); }; window.requestAnimationFrame(f); };
  // a thruster can: a plus can pushes right (its nozzle points left), a minus can pushes left
  var can = function (v) { var r = v > 0, c = hue(v); return '<svg viewBox="0 0 30 21" style="width:100%;height:100%">' + '<g ' + (r ? '' : 'transform="translate(30 0) scale(-1 1)"') + '><path d="M1 6l5 2.500v4l-5 2.500z" fill="#7b879f"/><rect x="5.500" y="2" width="23.500" height="17" rx="5" fill="' + c + '"/><rect x="5.500" y="2" width="23.500" height="6" rx="4" fill="#ffffff" opacity=".28"/><rect x="24" y="2" width="2" height="17" fill="rgba(0,0,0,.18)"/></g>' + K.txt(r ? 16.4 : 13.6, 13.6, sg(v), String(v).length > 3 ? 7.4 : 9, '#ffffff') + '</svg>'; };
  var jet = function (x, y, dir, k, s) { s = s || 1; return '<g opacity="' + (1 - k * k * 0.9).toFixed(2) + '">' + [0, 1, 2].map(function (i) { return D.oval(x + dir * (3 + i * 3.4 + k * 5) * s, y + (i - 1) * 0.5, (1.5 + i * 0.9) * s, (1.1 + i * 0.75) * s, i ? '#ffffff' : '#ffe27a'); }).join('') + '</g>'; };
  // the pilot: an astronaut on an office chair with a fire extinguisher
  var pilot = function (x, y, s, rot, charm, face) {
    var L = face < 0 ? -1 : 1; return '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + rot.toFixed(1) + ') scale(' + L * s + ' ' + s + ')">' + D.line(0, 5, 0, 10, '#6c7690', 1.2) + D.path('M-5.500 12.400L0 9.800 5.500 12.400M0 9.800v3', 'none', 'stroke="#4b5470" stroke-width="1.200"') + D.circ(-5.6, 13, 1, INK) + D.circ(5.6, 13, 1, INK) + D.circ(0, 13.4, 1, INK) + D.rect(-6.6, 3.4, 12, 2.6, '#3a4260', 1.2) + D.path('M-6.400 4q-2.600 -7 -1.200 -12.600', 'none', 'stroke="#3a4260" stroke-width="2.600"')
      + D.rect(-5.4, -6.4, 7.6, 10.4, '#f4f6fb', 3, 'stroke="#aab5ca" stroke-width=".4"') + D.path('M-1 2.400h6.600q1.600 0 1.600 1.600v4.600', 'none', 'stroke="#e6eaf3" stroke-width="3.200"') + D.path('M5.800 9.600h3.200', 'none', 'stroke="' + ORG + '" stroke-width="2.200"') + D.rect(-4.6, -1.6, 3.4, 2.4, ORG, 0.5)
      + D.circ(-1.4, -10.4, 5, '#ffffff', 'stroke="#aab5ca" stroke-width=".5"') + '<path d="M-1.600 -13.400q5.400 -.6 5.200 3 0 3.600 -4.800 3.200 -2.200 -3 -.4 -6.200z" fill="#26304f"/><path d="M0 -12.600q2.600 0 2.600 1.600" fill="none" stroke="#8fd8ff" stroke-width=".7" stroke-linecap="round"/>'
      + D.path('M-1 -3.400l6 2.400', 'none', 'stroke="#e6eaf3" stroke-width="2.600"') + D.rect(4.6, -4.6, 3.4, 7.4, '#e2382f', 1.4) + D.rect(5.4, -6, 1.8, 1.6, '#2b3350', 0.4) + D.path('M7 -5.400q3 0 3.400 2.200', 'none', 'stroke="#2b3350" stroke-width=".8"') + (charm ? D.pic(charm, -9, 1.5, 5) : '') + '</g>';
  };
  // the catcher: a claw that hangs from the rail
  var claw = function (x, down, shut, t) { var y = 25 + down, w = shut ? 5.4 : 9; return D.rect(0, 24.6, 100, 1.4, '#8793ab') + D.rect(x - 4, 24, 8, 3, '#4b5470', 1) + D.line(x, 27, x, y, '#4b5470', 1.4) + D.circ(x, y, 2, ORG) + D.path('M' + x + ' ' + y + 'q-' + w + ' 1 -' + w + ' 8M' + x + ' ' + y + 'q' + w + ' 1 ' + w + ' 8', 'none', 'stroke="#4b5470" stroke-width="1.700"') + (t ? D.rect(x + 9, 27.4, 25, 6.2, GOOD, 2) + K.txt(x + 21.5, 31.9, 'claw at ' + t, 3.7, '#ffffff') : ''); };
  // everything that was saved hangs on a line under the ceiling
  var line = function (list) { var s = '', i; for (i = 0; i < list.length; i++) { var x = 8 + i * 9; s += D.line(x, 26, x, 29.4, '#8793ab', 0.4) + D.pic(list[i], x, 32.2, 6.4, i % 2 ? 'class="k-bob"' : 'class="k-bob" style="animation-delay:-1.200s"'); } return s; };
  // a line of numbers from -10 to 10
  var U = 4.4, NX = function (v) { return 50 + v * U; }, ruler = function (y, name, c) { var s = D.line(NX(-10), y, NX(10), y, INK, 0.6), i; for (i = -10; i <= 10; i++) s += D.line(NX(i), y - (i % 2 ? 1 : 1.7), NX(i), y + (i % 2 ? 1 : 1.7), i ? INK : c, i ? 0.4 : 1) + (i % 2 ? '' : K.txt(NX(i), y + 5.4, neg(i), i ? 3.3 : 4.2, i ? '#4d5872' : c)); return s + (name ? K.txt(3, y - 9.4, name, 3.6, c, 'start') : ''); };
  var arrow = function (a, b, y, c, t, more) { return a === b ? '' : D.arrow(NX(a), y, NX(b), y, c, 1.3, more) + (t ? D.text((NX(a) + NX(b)) / 2, y - 1.8, t, 3.8, c, 'middle', '#ffffff') : ''); };
  var sum = function (l) { return nice(l.reduce(function (a, b) { return a + b; }, 0)); };

  var M = {};
  /* 1 and 2. cans on, or cans off: the pushes add up */
  var cans = {
    read: function (o, name) {
      var pull = o.kind === 'pull', l = pull ? o.on : o.cans, g = pull ? o.goal || 0 : 0; if (!Array.isArray(l) || l.length < 2 || l.length > 5 || l.some(function (v) { return !v || Math.abs(v) > 10 || v * 2 % 1; }) || typeof o.v !== 'number' || o.v === g || Math.abs(o.v) > 10) bad(name + ' needs `v` and 2 to 5 cans, halves from -10 to 10'); if (!o.item || !o.name) bad(name + ' needs `item` and `name`'); if (pull && sum(l) !== o.v) bad(name + ': the cans that are on make ' + sum(l) + ', not ' + o.v);
      // the cans to move: every set that works, and the one can that makes it worst
      var ways = [], m, i, worst = 0, far = -1; for (m = 1; m < 1 << l.length; m++) { var t = 0, w = []; for (i = 0; i < l.length; i++) if (m & 1 << i) { t += l[i]; w.push(i); } if (nice(o.v + (pull ? -t : t)) === g) ways.push(w); } ways.sort(function (a, b) { return a.length - b.length; }); if (!ways.length) bad(name + ': no set of cans reaches ' + g);
      for (i = 0; i < l.length; i++) { var e = Math.abs(o.v + (pull ? -l[i] : l[i]) - g); if (e > far) { far = e; worst = i; } } if (far <= Math.abs(o.v - g)) bad(name + ' needs a can that makes it worse, for the slip');
      return { pull: pull, item: o.item, name: o.name, v: o.v, l: l, goal: g, way: ways[0], worst: worst };
    },
    data: function () { return { moved_: [] }; }, action: 'Let go', say: function (r) { return r.pull ? 'Drag cans off the belt. What is left keeps pushing.' : 'Drag cans onto the belt. All pushes add up.'; },
    ask: function (r) { return r.pull ? (r.goal ? 'The claw flies at ' + sg(r.goal) + '. Take cans off until the ' + r.name + ' does too.' : 'The ' + r.name + ' drifts at ' + sg(r.v) + '. Which cans must come off to stop it?') : 'A ' + r.name + ' flies in at ' + sg(r.v) + '. Strap on cans so it stops.'; },
    win: function (r, G, d) { var l = r.way.map(function (i) { return r.l[i]; }); return neg(r.v) + l.map(function (v) { return (r.pull ? ' − ' : ' + ') + par(v); }).join('') + ' = ' + neg(r.goal) + '. ' + (r.pull ? 'Taking away a push is like adding its opposite.' : 'Opposite pushes make 0, so it hangs still.'); },
    why: function (r) { var c = r.l[r.worst]; return r.pull ? 'Taking off ' + par(c) + ' is like adding ' + par(-c) + '. That is the other way.' : 'That can pushes the same way it already flies, so it gets faster. You need the opposite.'; },
    lesson: function (r) { var l = r.way.map(function (i) { return r.l[i]; }), s0 = sum(l); return r.pull ? ['Now it moves at ' + neg(r.v) + '. Each can on the belt is a part of that speed.', l.map(function (c) { return 'Taking off ' + par(c) + ' does the same as adding ' + par(-c) + '.'; }).join(' '), neg(r.v) + l.map(function (c) { return ' − ' + par(c); }).join('') + ' = ' + neg(r.v) + l.map(function (c) { return ' + ' + par(-c); }).join('') + ' = ' + neg(r.goal) + '.'] : ['The speed is ' + sg(r.v) + ': ' + Math.abs(r.v) + ' steps to the ' + (r.v > 0 ? 'right' : 'left') + ' every second.', 'To stop, it needs ' + Math.abs(r.v) + ' steps the other way: ' + neg(-r.v) + '.', (l.length > 1 ? l.map(par).join(' + ') + ' = ' + neg(s0) + '. ' : '') + neg(r.v) + ' + ' + par(s0) + ' = 0. It hangs still.']; },
    how: function (r) { return r.pull ? ['Every can pushes. Drag one off, and its push is gone.'].concat(r.way.length > 1 ? ['One more, until the speed fits.'] : []) : ['It flies ' + (r.v > 0 ? 'right' : 'left') + '. Drag on a can that pushes ' + (r.v > 0 ? 'left' : 'right') + '.'].concat(r.way.length > 1 ? ['Add more until all pushes make 0.'] : []); },
    steps: function (r, slip) { return (slip ? [r.worst] : r.way).map(function (i) { return { drag: 'can' + i, to: r.pull ? 'tray' : 'belt' }; }); }, check: function (r, d) { return cans.speed(r, d) === r.goal && d.moved_.length > 0; }, trap: function (r, d) { return Math.abs(cans.speed(r, d) - r.goal) > Math.abs(r.v - r.goal); }, ready: function (r, d) { return d.moved_.length > 0; },
    // moved_: the cans the child has moved, on for 'stop' and off for 'pull'
    speed: function (r, d) { var t = sum(d.moved_.map(function (i) { return r.l[i]; })); return nice(r.v + (r.pull ? -t : t)); },
    scene: function (X, r, d, st) {
      var E = null, ids = r.l.map(function (v, i) { return 'can' + i; }), sprites = [], names = function (z) { return z.sprites.map(function (q) { return +q.id.slice(3); }); }, zb, zt;
      var sync = function () { d.moved_ = names(r.pull ? zt : zb).sort(); d.moved = d.moved_.length > 0; sound('pop'); X.say(X.askFor()); X.draw(); };
      zb = st.zone({ id: 'belt', x: 14, y: 57.4, w: 72, h: 13, look: 'ghost', layout: 'flow', gap: 1, pad: 0.6, label: 'The belt', showLabel: false, onDrop: sync }); zt = st.zone({ id: 'tray', x: 3, y: 98.6, w: 94, h: 14, look: 'ghost', layout: 'flow', gap: 3, pad: 0.6, label: 'The tray', showLabel: false, onDrop: sync }); zb.el.style.opacity = zt.el.style.opacity = 0.001;
      ids.forEach(function (id, i) { sprites.push(X.g(st.sprite({ id: id, html: can(r.l[i]), w: r.l.length > 4 ? 13 : 14.4, h: 10.4, drag: true, zone: r.pull ? 'belt' : 'tray', kind: 'can', label: 'A can that pushes ' + sg(r.l[i]) }))); });
      var hide = function (on) { sprites.forEach(function (q) { if (on && X.started()) q.show(); else q.hide(); }); };
      // the flight. E: x (screen), v (speed now), i (next push), jet, rot, off (floor lines)
      var fly = function (paint, then) {
        var push = d.moved_.map(function (i) { return r.pull ? -r.l[i] : r.l[i]; }), end = cans.speed(r, d) - r.goal; if (fx.calm || !window.requestAnimationFrame) { E = { x: end ? (end > 0 ? 130 : -30) : 50, v: cans.speed(r, d), i: push.length, rot: 0, off: 0, done: 1 }; paint(); then(); return; }
        var rel = r.v - r.goal, t = 0, last = 0, wait = 0, stage = 0; hide(false); E = { x: 50 - rel * 8 * 0.9, v: r.v, i: 0, rot: -20, off: 0, jet: null, run: r.v, done: 0 }; sound('go');
        var tick = function (now) {
          if (!X.stage.el.isConnected || !E) return; last = last || now; var dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; var k = stage === 1 ? 1.2 : 8, rv = E.v - r.goal; E.x += rv * k * dt; E.rot += rv * dt * (stage === 1 ? 2 : 9); E.off -= r.goal * 8 * dt; if (E.jet) { E.jet.k += dt * 1.6; if (E.jet.k > 1) E.jet = null; }
          if (stage === 0 && t > 0.9) { stage = 1; wait = 0.35; }
          else if (stage === 1) { wait -= dt; if (wait <= 0) { if (E.i < push.length) { var p = push[E.i]; E.from = E.v; E.v = nice(E.v + p); E.i += 1; E.jet = { d: p > 0 ? -1 : 1, k: 0 }; wait = 0.85; sound(E.v === r.goal ? 'ding' : 'chop'); fx.note(st, E.x, 40, r.pull ? '− ' + par(-p) : sg(p), hue(p)); fx.shake(st, 0.5); } else { stage = 2; wait = end ? 1.5 : 0.7; } } }
          else if (stage === 2) { wait -= dt; if (wait <= 0) { E.done = 1; paint(); then(); return; } }
          paint(); window.requestAnimationFrame(tick);
        }; window.requestAnimationFrame(tick);
      };
      return {
        draw: function () {
          var won = X.won(), now = cans.speed(r, d), show = X.teach >= 1 || X.help || won, s = '', x = E ? E.x : 50, v = E ? E.v : r.v, i, y = 46, still = E && Math.abs(v - r.goal) < 1e-9; if (!E) hide(true);
          // the hall: lines on the floor run when the claw itself flies
          for (i = 0; i < 9; i++) s += D.line(((i * 13 + (E ? E.off : 0)) % 117 + 117) % 117 - 8, 66.6, ((i * 13 + (E ? E.off : 0)) % 117 + 117) % 117 - 2, 66.6, 'rgba(255,255,255,.8)', 0.7);
          s += line(X.memo.saved || []) + claw(50, won && E && E.done ? 9 : 2, won && E && E.done, r.goal ? sg(r.goal) : '');
          if (E && Math.abs(v - r.goal) > 0.1) for (i = 0; i < 4; i++) s += D.line(x - (v > r.goal ? 1 : -1) * (10 + i * 2), y - 6 + i * 4, x - (v > r.goal ? 1 : -1) * (12 + i * 2 + Math.abs(v - r.goal) * 1.6), y - 6 + i * 4, '#ffffff', 0.8, 'opacity=".85"');
          s += '<g transform="translate(' + x.toFixed(2) + ' ' + y + ') rotate(' + (E ? E.rot : -14).toFixed(1) + ')">' + D.pic(r.item, 0, 0, 17) + '<rect x="-8.600" y="1.600" width="17.200" height="3.200" rx="1.600" fill="#4b5470"/><rect x="-1.600" y="1" width="3.200" height="4.400" rx=".8" fill="' + ORG + '"/></g>'; if (E && E.jet) s += jet(x + E.jet.d * 8, y + 3, E.jet.d, E.jet.k, 1.3);
          if (!E) s += D.rect(14, 57.4, 72, 13, 'rgba(255,255,255,.88)', 3, 'stroke="#4b5470" stroke-width=".7" stroke-dasharray="2 1.400"') + D.path('M44 52l-6 5.400M56 52l6 5.400', 'none', 'stroke="#4b5470" stroke-width="1.200"') + ((r.pull ? r.l.length - d.moved_.length : d.moved_.length) ? '' : K.txt(50, 65.2, 'the belt', 4, '#7b879f')) + (r.v ? D.arrow(50 + (r.v > 0 ? 11 : -11), y, 50 + (r.v > 0 ? 11 : -11) + r.v * 2.2, y, hue(r.v), 1.8) + D.text(50 + (r.v > 0 ? 1 : -1) * (13 + Math.abs(r.v)), y - 3.4, sg(r.v), 5.4, hue(r.v), 'middle', '#ffffff') : '');
          // the speed line. Pushes are laid nose to tail
          s += D.rect(1.5, 72, 97, 25, 'rgba(255,255,255,.95)', 3, 'stroke="#c3ccdd" stroke-width=".5"') + ruler(88, 'speed', ORG); if (r.goal) s += D.line(NX(r.goal), 86, NX(r.goal), 90, GOOD, 1.2) + (r.goal % 2 ? D.rect(NX(r.goal) - 3.6, 90, 7.2, 5.6, GOOD, 1.6) + K.txt(NX(r.goal), 94.2, neg(r.goal), 3.8, '#ffffff') : D.rect(NX(r.goal) - 3.6, 89.6, 7.2, 5.6, 'none', 1.6, 'stroke="' + GOOD + '" stroke-width=".8"'));
          var at = r.v; s += arrow(0, r.v, 85.6, hue(r.v), show && !d.moved_.length ? sg(r.v) : ''); if (show || E) d.moved_.forEach(function (q, j) { if (E && j >= E.i) return; var p = r.pull ? -r.l[q] : r.l[q]; var in_ = function (z) { return Math.max(-10.6, Math.min(10.6, z)); }; if (in_(at) !== in_(at + p)) s += arrow(in_(at), in_(at + p), 82.4 - j * 2.6, hue(p), ''); at = nice(at + p); });   // a push past the end stops at the end
          var shown = E ? v : show ? now : null; if (shown !== null) s += D.circ(NX(Math.max(-10.6, Math.min(10.6, shown))), 88, 2, still || shown === r.goal ? GOOD : '#ffffff', 'stroke="' + INK + '" stroke-width=".8"');
          if (d.moved_.length || E) { var part = d.moved_.slice(0, E ? E.i : 9).map(function (q) { return (r.pull ? ' − ' : ' + ') + par(r.l[q]); }).join(''); s += K.txt(96, 78, part ? neg(r.v) + part + ' = ' + (shown === null ? '?' : neg(shown)) : 'speed ' + neg(r.v), part.length > 15 ? 3.8 : 4.8, INK, 'end'); }
          if (!E) s += D.rect(3, 98.6, 94, 14, 'rgba(120,134,165,.28)', 3) + (r.pull && !d.moved_.length ? K.txt(50, 107, 'drag cans down here', 4, '#5d6880') : ''); return s;
        },
        point: function () { var next = r.way.filter(function (i) { return d.moved_.indexOf(i) < 0; })[0], q = next == null ? null : st.sprites['can' + next]; return q ? [q.x + 2, q.y + 5] : null; },
        miss: function (paint) { var e = cans.speed(r, d) - r.goal; X.busy = true; fly(paint, function () { X.busy = false; X.say(Math.abs(e) > Math.abs(r.v - r.goal) ? 'Even faster. Bye, ' + r.name + '. That push went the same way.' : 'Still ' + sg(cans.speed(r, d)) + (r.goal ? ', not ' + sg(r.goal) : '') + '. It just keeps going. That is space for you.'); var back = function () { if (X.won()) return; E = null; X.draw(); }; if (fx.calm) { X.sk.after(300, back); return; }
          // the hall is a ring, so whatever left on one side comes past again, still going
          X.sk.after(1500, function () { if (X.won() || !E) return; X.say('And there it goes again. It will not stop by itself.'); go(X, Math.max(900, 2200 - Math.abs(e) * 110), function (k) { if (!E) return; E.x = e > 0 ? -22 + 144 * k : 122 - 144 * k; E.rot += 3; X.paint(); }, function () { X.sk.after(500, back); }); }); }); },
        show: function (paint, then) { fly(paint, function () { sound('chop'); fx.boom(st, 'ring', 50, 46, { colors: [GOOD], size: 1.7 }); fx.boom(st, 'spark', 50, 46, { n: 26, colors: [ORG, VIO, '#ffffff'] }); then(r.item); }); }
      };
    }
  };
  M.stop = cans; M.pull = cans;

  /* 3. chair pilot. Time only moves when you blast */
  var fly1 = function (s, b) { var v = s.v + b, x = s.x + v, o = { x: x, v: v, bonk: 0 }; if (Math.abs(x) > 10) { o.x = x > 0 ? 10 : -10; o.v = 0; o.bonk = 1; } return o; };
  M.ride = {
    read: function (o, name) { var s = { x: o.x, v: o.v || 0 }, ok = [o.x, o.v || 0, o.to].every(function (v) { return typeof v === 'number' && v % 1 === 0 && Math.abs(v) <= 9; }); if (!ok || !Array.isArray(o.plan) || !o.plan.length || o.plan.length > 14) bad(name + ' needs whole `x`, `v`, `to` from -9 to 9 and a `plan`'); if (s.x === o.to && !s.v) bad(name + ' is solved already'); o.plan.forEach(function (b) { if (b % 1 || Math.abs(b) > 3) bad(name + ': blasts go from -3 to 3'); s = fly1(s, b); if (s.bonk) bad(name + ': the plan hits a wall'); }); if (s.x !== o.to || s.v) bad(name + ': the plan ends at ' + s.x + ' with speed ' + s.v); return { x: o.x, v: o.v || 0, to: o.to, plan: o.plan, prize: o.prize || '🍕' }; },
    data: function (r) { return { x: r.x, v: r.v, n: 0, bonk: 0, b: 0, x0: r.x, v0: r.v }; }, action: 'Open the hatch', say: function () { return 'Swipe left or right to blast. Time only moves when you do.'; },
    ask: function (r) { return 'Stop at the hatch at ' + neg(r.to) + '. You must have speed 0 there.'; }, win: function (r) { return 'You are at ' + neg(r.to) + ' with speed 0. Every blast added to your speed, and every second added your speed to your place.'; },
    why: function () { return 'A plus moves you right. A minus moves you left. Look at the sign before you blast.'; },
    lesson: function (r) { var s = { x: r.x, v: r.v }, a = fly1(s, r.plan[0]); return ['Speed first: ' + neg(s.v) + ' + ' + par(r.plan[0]) + ' = ' + neg(a.v) + '. That is how far one second takes you.', 'Then place: ' + neg(s.x) + ' + ' + par(a.v) + ' = ' + neg(a.x) + '. ' + (a.v < 0 ? 'Minus goes left.' : a.v ? 'Plus goes right.' : 'Speed 0 stays put.'), 'To stop, blast the opposite of your speed. Then speed is 0.']; },
    how: function (r) { return ['One blast is one second. ' + (r.plan[0] > 0 ? 'Plus pushes you right.' : r.plan[0] < 0 ? 'Minus pushes you left.' : 'A 0 lets you glide on.'), 'Blast 0 and you still move. Nothing stops by itself here.', { at: r.plan.length - 1, say: 'Now the opposite of the speed. That stops the chair.' }]; },
    steps: function (r, slip) { if (!slip) return r.plan.map(function (b) { return { tap: 'b' + b }; }); return [{ tap: r.to > r.x ? 'b-3' : 'b3', times: 4 }]; }, check: function (r, d) { return d.x === r.to && d.v === 0 && d.n > 0; }, trap: function (r, d) { return !!d.bonk && d.x !== r.to; },
    scene: function (X, r, d, st) {
      var Q = [], P0 = { x: r.x, rot: 0, k: 1, b: 0, dir: r.to >= r.x ? 1 : -1 }, busy = false, aim = null, open = 0, doc = document;
      var run = function () { if (busy || !Q.length) return; var q = Q.shift(), from = P0.x, r0 = P0.rot, hit = false; busy = true; P0.b = q.b; if (q.v) P0.dir = q.v > 0 ? 1 : -1; if (q.b) { sound('go'); fx.boom(st, 'smoke', NX(from) + (q.b > 0 ? -9 : 9), 52, { n: 6 + Math.abs(q.b) * 5, size: 0.8 }); } else sound('tick'); go(X, Q.length ? 220 : 820, function (k) { P0.k = k; P0.x = from + (q.x - from) * k; P0.rot = r0 + q.v * 7 * k; if (q.bonk && k > 0.95 && !hit) { hit = true; sound('no'); fx.shake(st, 2); } paint(); }, function () { busy = false; P0.x = q.x; P0.k = 1; if (q.bonk) X.say('Boing. The wall is padded for a reason.'); paint(); run(); }); };
      var paint = function () { X.paint(); };
      var blast = function (b) { return function () { var s = fly1(d, b); d.x0 = d.x; d.v0 = d.v; d.b = b; d.x = s.x; d.v = s.v; d.bonk = s.bonk; d.n += 1; d.moved = true; aim = null; Q.push({ x: s.x, v: s.bonk ? 0 : s.v, b: b, bonk: s.bonk }); run(); }; };
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (b, i) { X.key('b' + b, b ? sg(b) : '0', 8 + i * 14, 12.6, false, b ? 'Blast ' + sg(b) : 'Glide for one second', blast(b), 5, 107); });
      // pull the chair the way you want to go: the longer the pull, the bigger the blast
      var pad = doc.createElement('div'), down = null; pad.className = 'lk-touch'; pad.setAttribute('aria-hidden', 'true'); pad.style.cssText = 'left:2cqw;top:26cqw;width:96cqw;height:44cqw;z-index:8;pointer-events:none'; if (st.el && st.el.appendChild) st.el.appendChild(pad);
      var ux = function (e) { return (e.clientX - st.el.getBoundingClientRect().left) / st.el.getBoundingClientRect().width * 100; };
      pad.addEventListener('pointerdown', function (e) { if (!X.started() || X.won() || st.locked) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } down = ux(e); aim = 0; X.draw(); }); pad.addEventListener('pointermove', function (e) { if (down === null) return; var b = Math.max(-3, Math.min(3, Math.round((ux(e) - down) / 9))); if (b !== aim) { aim = b; sound('tick'); X.draw(); } });
      pad.addEventListener('pointerup', function () { if (down === null) return; down = null; var q = st.sprites['b' + (aim || 0)]; aim = null; if (q) q.el.click(); X.draw(); }); pad.addEventListener('pointercancel', function () { down = null; aim = null; X.draw(); });
      return {
        draw: function () {
          var won = X.won(), show = X.teach >= 1 || X.help, s = '', x = P0.x, hx = NX(r.to), at = d.x === r.to && d.v === 0 && d.n > 0, y = 47, v; pad.style.pointerEvents = X.started() && !won && !st.locked ? 'auto' : 'none';
          s += line(X.memo.saved || []); // padded walls and the hatch
          s += D.rect(0, 25, 4, 43, '#f7b98f', 1.4) + D.rect(96, 25, 4, 43, '#f7b98f', 1.4) + [0, 1, 2, 3].map(function (i) { return D.line(0, 33 + i * 9, 4, 33 + i * 9, '#d98a56', 0.4) + D.line(96, 33 + i * 9, 100, 33 + i * 9, '#d98a56', 0.4); }).join('');
          s += D.circ(hx, 45, 10.4, '#8793ab') + D.circ(hx, 45, 9, open ? '#fff3c4' : '#c9d2e2') + (open ? P.glow(hx, 45, 16, '#ffe27a', 0.9) : D.line(hx, 36, hx, 54, '#8793ab', 0.8) + D.line(hx - 9, 45, hx + 9, 45, '#8793ab', 0.4)) + D.circ(hx, 32.4, 1.7, at && !busy ? '#2fe08a' : '#ff5a4a', 'stroke="#ffffff" stroke-width=".5" class="k-glow"') + D.rect(hx - 8, 56, 16, 5, INK, 1.4) + K.txt(hx, 59.7, 'hatch ' + neg(r.to), 3.3, '#ffffff');
          if (open && open < 1.01) s += D.pic(r.prize, hx, 45 - open * 6, 9 + open * 3);
          // the ghost: where one more second takes you
          v = d.v + (aim || 0); if ((show || (aim !== null && X.teach >= 1)) && !won && !busy && v) { var gx = Math.max(-10, Math.min(10, d.x + v)); s += '<g opacity=".32">' + pilot(NX(gx), y, 0.84, 8, '', v) + '</g>' + D.path('M' + NX(d.x) + ' 63.600Q' + (NX(d.x) + NX(gx)) / 2 + ' ' + (63.6 - Math.min(9, 3 + Math.abs(v))) + ' ' + NX(gx) + ' 63.600', 'none', 'stroke="' + hue(v) + '" stroke-width="1" stroke-dasharray="1.800 1.400"'); }
          if (P0.b && P0.k < 1) s += jet(NX(x) + (P0.b > 0 ? -8 : 8), y + 3, P0.b > 0 ? -1 : 1, P0.k, 1 + Math.abs(P0.b) * 0.25);
          s += '<g class="' + (busy ? '' : 'k-bob') + '">' + pilot(NX(x), y, 0.84, P0.rot + (won ? 0 : 6), X.pick(), P0.dir) + '</g>'; if (aim) s += D.arrow(NX(x) + (aim > 0 ? 9 : -9), y - 1, NX(x) + (aim > 0 ? 9 : -9) + aim * 7, y - 1, hue(aim), 2.2) + D.text(NX(x) + aim * 6 + (aim > 0 ? 9 : -9), y - 6, sg(aim), 6, hue(aim), 'middle', '#ffffff');
          s += D.rect(0, 62.6, 100, 8.8, 'rgba(255,255,255,.93)') + ruler(65, '', ORG) + D.poly([[NX(x) - 1.8, 62.2], [NX(x) + 1.8, 62.2], [NX(x), 64.6]], INK);
          // the flight log: speed first, then place
          s += D.rect(1.5, 73, 97, 26, 'rgba(255,255,255,.95)', 3, 'stroke="#c3ccdd" stroke-width=".5"') + K.txt(4, 97.4, 'pick a blast, one second each:', 3.4, '#5d6880', 'start') + K.txt(4, 80, 'speed', 4, ORG, 'start') + K.txt(4, 91, 'place', 4, VIO, 'start') + D.line(4, 85, 74, 85, '#d5dce8', 0.4);
          var e1 = d.n ? neg(d.v0) + ' + ' + par(d.b) + ' = ' : 'now ', e2 = d.n ? neg(d.x0) + ' + ' + par(d.v0 + d.b) + ' = ' : 'now ', hold = busy; s += K.txt(18, 80.6, e1, 5, '#5d6880', 'start') + K.txt(18, 91.6, e2, 5, '#5d6880', 'start');
          var end = function (t) { return 18 + t.length * 2.62 + 3; }; s += D.rect(end(e1) - 1, 76, 13, 7, ORG, 2) + K.txt(end(e1) + 5.5, 81.2, hold && d.n ? '?' : d.bonk ? 'boing' : neg(d.v), d.bonk ? 3.6 : 5, '#ffffff') + D.rect(end(e2) - 1, 87, 13, 7, VIO, 2) + K.txt(end(e2) + 5.5, 92.2, hold && d.n ? '?' : neg(d.x), 5, '#ffffff');
          s += D.circ(87, 85, 8, '#ffffff', 'stroke="' + INK + '" stroke-width="1"') + D.line(87, 85, 87 + 5.4 * Math.sin((d.n - 1 + P0.k) * 0.5236), 85 - 5.4 * Math.cos((d.n - 1 + P0.k) * 0.5236), ORG, 1) + D.circ(87, 85, 0.9, INK) + K.txt(87, 97.2, d.n + (d.n === 1 ? ' second' : ' seconds'), 3.3, '#5d6880'); return s;
        },
        point: function () { if (busy) return null; var ok = true, s = { x: r.x, v: r.v }, i; for (i = 0; i < d.n && i < r.plan.length; i++) s = fly1(s, r.plan[i]); ok = d.n < r.plan.length && s.x === d.x && s.v === d.v; if (ok) return [10 + (r.plan[d.n] + 3) * 14, 114]; if (d.x === r.to && !d.v) return null; if (d.x === r.to || (d.v && (r.to - d.x) * d.v < 0)) return [10 + (Math.max(-3, Math.min(3, -d.v)) + 3) * 14, 114]; return null; },
        miss: function (paint2) { X.say(d.x === r.to ? 'You are at the hatch, but still moving at ' + sg(d.v) + '. Cancel that first.' : d.v ? 'You are at ' + neg(d.x) + ' and still drifting at ' + sg(d.v) + '.' : 'You stopped at ' + neg(d.x) + '. The hatch is at ' + neg(r.to) + '.'); fx.shake(st, 0.8); X.later(4800, function () { X.say(X.askFor()); }); if (paint2) paint2(); },
        show: function (paint2, then) { var end = function () { sound('ding'); go(X, 900, function (k) { open = Math.max(0.01, k); paint2(); }, function () { open = 1; paint2(); fx.boom(st, 'spark', NX(r.to), 45, { n: 26, colors: ['#ffe27a', ORG, '#ffffff'] }); then(r.prize); }); }, wait = function () { if (busy || Q.length) X.sk.after(120, wait); else end(); }; wait(); }
      };
    }
  };

  S.shell.add('zerog', function (spec) {
    var of = function (key) { return function (G) { var v = M[G.r.kind][key]; return typeof v === 'function' ? v(G.r, G) : v; }; };
    return K.build('zerog', spec, {
      picks: ['🦆', '🧸', '🎈', '🍌', '🧦', '🎸'], pickKey: 'charms', pickLabel: 'Take this along', lines: ['Pick a lucky charm for the chair.', 'Tap 3 times to spin.'], intro: 'Pick a lucky charm. Spin the chair.', host: '👩‍🚀', hostLabel: 'The hall chief', emoji: '👩‍🚀', done: 'The hall is tidy again.', last: 'Last one. No help this time.', askSize: 4, cheerAt: [50, 60],
      read: function (o, name) { var m = M[o.kind], r; if (!m) bad(name + ' needs a `kind`: ' + Object.keys(M).join(', ')); r = m.read(o, name); r.kind = o.kind; return r; },
      data: of('data'), say: of('say'), ask: of('ask'), action: of('action'), win: of('win'), why: of('why'), lesson: of('lesson'), how: of('how'), steps: function (G, slip) { return M[G.r.kind].steps(G.r, slip); },
      check: function (r, d) { return M[r.kind].check(r, d); }, trap: function (r, d) { return M[r.kind].trap(r, d); }, ready: function (r, d) { var f = M[r.kind].ready; return f ? f(r, d) : d.moved; },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 22, 100, 92, 3, true), A, spin = 0, turn = 0; X.paint = function () { V.set(X.started() ? A.draw() : ''); };
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 70, h: 56, x: 50, y: 62, label: 'The chair', hand: [62, 72], onTap: function (k) { turn = k; sound('go'); fx.boom(st, 'smoke', 74, 66, { n: 10 + k * 6 }); var from = spin; go(X, 900, function (q) { spin = from + (k === 3 ? 540 : 360) * q * (2 - q); X.draw(); }); } });
        A = M[r.kind].scene(X, r, d, st);
        return {
          draw: function () { if (!X.started()) V.set(P.glow(50, 60, 34, '#ffffff', 0.6) + '<g class="k-bob">' + pilot(50, 60, 1.75, spin, X.step() ? X.pick() : '', 1) + '</g>' + (turn ? K.txt(50, 97, ['', 'Wheee.', 'Still spinning.', 'Nothing stops by itself up here.'][turn], 4.4, INK) : '')); else X.paint(); },
          point: function () { return X.teach >= 2 || (X.teach >= 1 && !d.moved) ? A.point() : null; },
          miss: function () { A.miss(X.paint); },
          win: function () {
            var last = X.index === X.total - 1; A.show(X.paint, function (item) { X.memo.saved = (X.memo.saved || []).concat([item]).slice(0, 6); X.say(['Caught. The hall gets one bit tidier.', 'Saved. Someone will want that back.', 'Nice. Nobody up here saw the mess.', 'Smooth. The chief pretends not to clap.', 'All clear. Now, who let it all go?'][Math.min(4, X.index)]); X.paint(); if (last) fx.finale(X, [ORG, VIO, '#ffd23f']); });
          }
        };
      }
    });
  });
})();
