/* Sidekick game shell: zerog. Zero-G Hall, inside a space station where nothing stops by itself (grades 6 to 8). It sits on core.js, look.js, pieces.js.
   Real inertia: a thing keeps its speed until something pushes it, and every push ADDS to the speed. Right is plus, left is minus.
     kind: 'stop', item: '🥪', name: 'sandwich', v: 5, cans: [-5, 5, -2]       it flies in at +5. Drag cans on its belt so all pushes add up to 0, let go and watch.
     kind: 'pull', item, name, v: -4, on: [-4, 3, -2], goal: 0                 the cans are on already and it moves at -4. Take cans OFF until the speed is the goal: -4 - (-4) = 0.
                                                                               goal: 7 means the catcher itself flies at +7.   The trap of both: it only gets worse.
     kind: 'ride', x: 3, b: -7, prize: '🥪'                                    you sit on a chair at 3 and the blast is -7. Slide the hatch to where you will stop: 3 + (-7) = -4.
     kind: 'ride', x: 4, to: -5, prize                                         the other way round: the hatch is at -5, set the blast. trap: the chair goes the other way.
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

  /* 3. chair pilot. One blast is one move: start + blast = where you stop. */
  M.ride = {
    read: function (o, name) {
      var aim = o.b == null, b = aim ? o.to - o.x : o.b, to = o.x + b, ans = aim ? b : to, trap = aim ? -b : o.x - b, max = aim ? 12 : 10;
      if ([o.x, b, to].some(function (v) { return typeof v !== 'number' || v % 1; }) || !b || Math.abs(o.x) > 9 || Math.abs(to) > 9 || Math.abs(b) > max) bad(name + ' needs whole numbers: `x` and `b` (or `to`), and a stop from -9 to 9'); if (!ans || Math.abs(trap) > max || trap === ans) bad(name + ': the stop may not be 0, and ' + trap + ' (the other way) must fit too');
      return { x: o.x, b: b, to: to, aim: aim, ans: ans, trap: trap, max: max, prize: o.prize || '🍕' };
    },
    data: function () { return { n: 0 }; }, action: 'Blast!', say: function (r) { return r.aim ? 'Set the blast. Plus goes right, minus goes left.' : 'Slide the hatch to where you will stop. Then blast!'; },
    ask: function (r) { return r.aim ? 'You are at ' + neg(r.x) + '. The ' + (r.prize ? 'snack' : 'hatch') + ' is at ' + neg(r.to) + '. Which blast gets you there?' : 'You are at ' + neg(r.x) + '. The blast is ' + sg(r.b) + '. Where will you stop?'; },
    win: function (r) { return neg(r.x) + ' + ' + par(r.b) + ' = ' + neg(r.to) + '. ' + sg(r.b) + ' means ' + Math.abs(r.b) + ' steps to the ' + (r.b > 0 ? 'right.' : 'left.'); },
    why: function () { return 'Look at the sign of the blast. Plus goes right. Minus goes left.'; },
    lesson: function (r) { var n = Math.abs(r.ans), way = r.b > 0 ? 'Plus goes right' : 'Minus goes left'; return r.aim ? ['From ' + neg(r.x) + ' to ' + neg(r.to) + ' is to the ' + (r.b > 0 ? 'right, so plus.' : 'left, so minus.'), { at: Math.ceil(n / 2), say: 'Count the steps: ' + Math.abs(r.b) + '.' }, { at: n, say: 'The blast is ' + sg(r.b) + '.' }] : ['You start at ' + neg(r.x) + '. The blast is ' + sg(r.b) + '.', { at: Math.ceil(n / 2), say: way + ', so count ' + Math.abs(r.b) + ' steps that way.' }, { at: n, say: neg(r.x) + ' + ' + par(r.b) + ' = ' + neg(r.to) + '. The hatch goes there.' }]; },
    how: function (r) { return M.ride.lesson(r); },
    steps: function (r, slip) { var v = slip ? r.trap : r.ans; return [{ tap: v > 0 ? 'more' : 'less', times: Math.abs(v) }]; }, check: function (r, d) { return d.n === r.ans; }, trap: function (r, d) { return d.n === r.trap; },
    scene: function (X, r, d, st) {
      var P0 = { x: r.x, rot: 0, k: 1, b: 0, n: 0 }, busy = false, open = 0, TX = function (v) { return 50 + v * 3.4; }, name = r.aim ? 'blast' : 'hatch';
      var move = function (k) { return function () { if (Math.abs(d.n + k) > r.max) { sound('no'); return; } d.n += k; d.moved = true; sound('tick'); }; };
      X.key('less', r.aim ? '◀ minus' : '◀ hatch', 27, 42, false, 'Move the ' + name + ' one step to the left', move(-1), 4.8, 107); X.key('more', r.aim ? 'plus ▶' : 'hatch ▶', 73, 42, false, 'Move the ' + name + ' one step to the right', move(1), 4.8, 107);
      K.touch(st, { x: 2, y: r.aim ? 88 : 30, w: 96, h: r.aim ? 12 : 42, z: 11, dir: 'h', on: function () { return X.started() && !X.won() && !busy && P0.x === r.x; }, value: function () { return d.n; }, want: function (px) { return Math.max(-r.max, Math.min(r.max, Math.round((px - 50) / (r.aim ? 3.4 : U)))); }, inc: 'more', dec: 'less', at: function () { return r.aim ? [TX(d.n), 95] : [NX(d.n), 45]; } });
      // the flight: one hop for every step, counted out loud with numbers. It hits the wall when the blast is too much
      var fire = function (b, then) { var end = r.x + b, wall = Math.abs(end) > 10, to = wall ? (end > 0 ? 10 : -10) : end, was = 0; busy = true; P0.b = b; P0.n = 0; sound('go'); fx.boom(st, 'smoke', NX(r.x) + (b > 0 ? -9 : 9), 52, { n: 22 }); go(X, 500 + Math.abs(b) * 230, function (k) { var e = k * (2 - k) * 0.35 + k * 0.65; P0.k = k; P0.x = r.x + (to - r.x) * e; P0.rot = 360 * e * (b > 0 ? 1 : -1); P0.n = Math.round(Math.abs(P0.x - r.x)); if (P0.n !== was) { was = P0.n; sound('tick'); } X.paint(); }, function () { P0.x = to; P0.rot = 0; busy = false; if (wall) { sound('no'); fx.shake(st, 2); } X.paint(); then(wall, to); }); };
      // steps on the ruler from a to b
      var hops = function (a, b, t) { var s2 = '', i, k = b > a ? 1 : -1, c = hue(b - a); for (i = a; i !== b; i += k) s2 += D.path('M' + NX(i) + ' 63.400q' + U * k / 2 + ' -5.200 ' + U * k + ' 0', 'none', 'stroke="' + c + '" stroke-width="1" stroke-linecap="round"'); return s2 + (t && a !== b ? D.rect((NX(a) + NX(b)) / 2 - 15, 52.4, 30, 6.2, c, 2.6, 'stroke="#ffffff" stroke-width=".6"') + K.txt((NX(a) + NX(b)) / 2, 56.900, t, 3.900, '#ffffff') : ''); }, steps = function (n) { return Math.abs(n) + (Math.abs(n) === 1 ? ' step ' : ' steps ') + (n > 0 ? 'right' : 'left'); };
      var box = function (x, t, c, l, hot) { return D.rect(x - 11.5, 75, 23, 11, c, 2.6, hot ? 'stroke="#ffd23f" stroke-width="1.200"' : '') + K.txt(x, 82.900, t, 7, '#ffffff') + K.txt(x, 90, l, 3.500, '#5d6880'); };
      return {
        draw: function () {
          var won = X.won(); if (won) { st.sprites.less.hide(); st.sprites.more.hide(); } var show = (X.teach >= 1 || X.help) && !won && !busy, s = '', x = P0.x, h = r.aim ? r.to : d.n, hx = NX(h), y = 45, fly = busy || won || P0.x !== r.x;
          s += line(X.memo.saved || []) + D.rect(0, 25, 4, 43, '#f7b98f', 1.4) + D.rect(96, 25, 4, 43, '#f7b98f', 1.4) + [0, 1, 2, 3].map(function (i) { return D.line(0, 33 + i * 9, 4, 33 + i * 9, '#d98a56', 0.4) + D.line(96, 33 + i * 9, 100, 33 + i * 9, '#d98a56', 0.4); }).join('');
          s += D.circ(hx, 45, 10.4, '#8793ab') + D.circ(hx, 45, 9, open ? '#fff3c4' : '#c9d2e2') + (open ? P.glow(hx, 45, 16, '#ffe27a', 0.9) : D.line(hx, 36, hx, 54, '#8793ab', 0.8) + D.line(hx - 9, 45, hx + 9, 45, '#8793ab', 0.4)) + D.circ(hx, 33.400, 1.700, won ? '#2fe08a' : '#ff5a4a', 'stroke="#ffffff" stroke-width=".5" class="k-glow"');
          if (r.aim && !open) s += D.pic(r.prize, hx, 45, 9); if (open && open < 1.01) s += D.pic(r.prize, hx, 45 - open * 6, 9 + open * 3);
          if (P0.b && busy) s += jet(NX(x) + (P0.b > 0 ? -8 : 8), y + 3, P0.b > 0 ? -1 : 1, P0.k, 1.6);
          s += '<g class="' + (busy ? '' : 'k-bob') + '">' + pilot(NX(x), y, 0.84, P0.rot + (won ? 0 : 6), X.pick(), (busy ? P0.b : r.aim ? d.n || 1 : r.b) > 0 ? 1 : -1) + '</g>';
          s += D.rect(0, 61, 100, 10.400, 'rgba(255,255,255,.93)') + ruler(65, '', ORG) + D.poly([[NX(x) - 2, 60.400], [NX(x) + 2, 60.400], [NX(x), 64]], INK);
          // the steps: while there is help from the chair to the hatch, and in the flight one by one
          if (fly) s += hops(r.x, Math.round(x), busy || won ? steps(Math.round(x) - r.x || P0.b) : ''); else if (show && d.n) s += r.aim ? hops(r.x, Math.max(-10, Math.min(10, r.x + d.n)), steps(d.n)) : d.n !== r.x ? hops(r.x, d.n, steps(d.n - r.x)) : '';
          // the sum, and what each number is
          s += D.rect(1.5, 72.500, 97, r.aim ? 27.500 : 20.500, 'rgba(255,255,255,.95)', 3, 'stroke="#c3ccdd" stroke-width=".5"') + box(18, neg(r.x), INK, 'you start') + K.txt(34, 83, '+', 7, '#5d6880') + box(50, r.aim ? (d.n ? sg(d.n) : '?') : sg(r.b), hue(r.aim ? d.n : r.b), 'the blast', r.aim && !won) + K.txt(66, 83, '=', 7, '#5d6880') + box(82, r.aim || won ? neg(r.to) : d.moved ? neg(d.n) + ' ?' : '?', GOOD, 'you stop', !r.aim && !won);
          if (r.aim) { s += D.line(TX(-12), 95, TX(12), 95, '#c3ccdd', 1.200); for (var i = -12; i <= 12; i += 2) s += D.line(TX(i), 93.800, TX(i), 96.200, i ? '#8793ab' : INK, i ? 0.400 : 0.900); if (d.n) s += D.line(TX(0), 95, TX(d.n), 95, hue(d.n), 2); }
          return s;
        },
        point: function () { return busy || d.n === r.ans ? null : [d.n < r.ans ? 76 : 30, 114]; },
        miss: function (paint2) { var b = r.aim ? d.n : r.b; if (!b) { X.say('No blast, no move. Set the blast first.'); return; } X.busy = true; fire(b, function (wall, to) { X.busy = false; X.say(wall ? 'Boing. That was too far that way.' : r.aim ? 'You stopped at ' + neg(to) + '. The hatch is at ' + neg(r.to) + '.' : 'You stopped at ' + neg(to) + '. The hatch was at ' + neg(d.n) + '.'); X.sk.after(fx.calm ? 300 : 3200, function () { if (X.won()) return; go(X, 500, function (k) { P0.x = to + (r.x - to) * k; X.paint(); }, function () { P0.x = r.x; P0.b = 0; X.say(X.askFor()); X.paint(); }); }); }); },
        show: function (paint2, then) { fire(r.b, function () { sound('ding'); go(X, 700, function (k) { open = Math.max(0.01, k); paint2(); }, function () { open = 1; paint2(); fx.boom(st, 'spark', NX(r.to), 45, { n: 26, colors: ['#ffe27a', ORG, '#ffffff'] }); then(r.prize); }); }); }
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
