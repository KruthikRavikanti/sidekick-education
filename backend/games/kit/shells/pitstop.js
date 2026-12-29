/* Sidekick game shell: pitstop. Pit Stop. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Race day, and the child starts at the back. The race car is made of pieces: every tire that is rolled onto it makes it one piece longer, and a tire
   is as big as its number. Job one: roll on every tire that fits the rule. Job two, in rounds that have `fuel`: pull the jack, the car drops, and the
   rack makes room for the fuel pipe, a number line to fill. Go! A tire that does not belong goes flat, a car with too little fuel stops after a meter.
   Every good stop gains one place, the last one wins the cup.

     tires: [3, 6, 12, 18, 2, 1], fit: [6, 12, 18], by: 6, trap: { fit: [1, 2, 3, 6] }                 only tires
     tires: [2, 4, 8, 1, 16, 20], fit: [4, 8, 16, 20], fuel: 16, by: 4, trap: { fit: [1, 2, 4] }       tires, then fuel

   Round keys: tires [numbers on the rack, 4 to 6], fit [the ones that belong on the car], fuel (the right amount; leave it out for a round with tires only),
               tank { min, max, step } (default 0 to 30 by 1), ask (both jobs in words, one line each: 'Tires: ...\nFuel: ...'), unit (default ' L'),
               by (6 when the tires are the multiples of 6: then every tire shows how many sixes are in it, and the flags count by 6),
               trap { fit: [...] } or { fuel: n }: the known slip, on one job. The other job is done right.
               tell: ['...', '...', '...'], what a tutor says: before the tires, before the fuel, and at the end.
               teach, why, win, say, hint or hints, tag. (`demo` is not needed any more: every game opens with an example.)
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false), drivers (six emoji), rounds (3 to 6). The last round may be { alt: [...] }. */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis, S = root.Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, str = K.str, nice = K.nice;
  var INK = '#2a2433', RED = '#e8402f', CREAM = '#fffaf0', GOLD = '#ffd23f', PAINT = ['#ff5c4d', '#2f9be0', '#8f5bd6', '#2fb574', '#ff8f2b', '#f0569b'], H = 122, ROAD = 84;

  // race day: a grandstand full of people, a red and white wall, and the pit lane in the sun
  K.look('pitstop', { world: 'sky|none|0||chip|-3', host: '🧑‍🔧', fx: 'vroom', art: function (p) {
    var y = p.top + 53, sky = P.grad(['#6ec6f5', '#bfe8fb', '#fff1cc']), g = P.grad(['#83879b', '#666a7d', '#4e5163']), s = sky.def + g.def + D.rect(0, 0, 100, y, sky.url) + P.sun(86, 10, 4.6) + P.cloud(20, 16, 0.8) + P.cloud(58, 9, 0.6), i;
    s += D.path('M0 ' + (y - 8) + 'q20 -10 44 -5t56 -4v20H0z', '#8fcf86'); s += D.rect(0, y, 100, p.T - y, g.url); for (i = 0; i < 12; i++) s += D.oval((i * 37) % 100, y + 8 + (i * 17) % 60, 5 + i % 4, 0.7, 'rgba(255,255,255,.07)');
    for (i = 0; i < 13; i++) s += D.rect(i * 8 - 2, y - 3, 4, 4.6, RED) + D.rect(i * 8 + 2, y - 3, 4, 4.6, '#ffffff'); return s + D.rect(0, y + 1.6, 100, 0.9, 'rgba(20,20,40,.35)') + D.rect(0, y - 3.6, 100, 0.8, '#ffffff', 0, 'opacity=".8"');
  } });

  var sorted = function (a) { return a.slice().sort(function (x, y) { return x - y; }); }, same = function (a, b) { return sorted(a).join() === sorted(b).join(); }, nth = function (k) { return k + (k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'); };
  var list = function (a) { a = sorted(a).map(nice); return a.length < 2 ? str(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
  // a tire around (0, 0): the bigger the number, the bigger the tire. flat: it lost its air
  var sizeOf = function (v, top) { return 3.9 + 2.1 * Math.sqrt(Math.max(0, v) / top); };
  var tire = function (v, rad, o) {
    o = o || {}; var i, s = '', t = nice(v), z = rad * [1.08, 0.94, 0.66, 0.5][Math.min(3, String(t).length - 1)]; for (i = 0; i < 14; i++) s += '<rect x="-.55" y="' + (-rad - 0.35).toFixed(2) + '" width="1.100" height="1.300" rx=".3" fill="#17151f" transform="rotate(' + (i * 360 / 14).toFixed(1) + ')"/>';
    s += D.circ(0, 0, rad, '#2b2935') + D.circ(0, 0, rad * 0.88, 'none', 'stroke="#4d4a5c" stroke-width="' + (rad * 0.1).toFixed(2) + '"') + D.circ(0, 0, rad * 0.72, o.flat ? '#cfd3dd' : CREAM, 'stroke="' + (o.on ? GOLD : '#c3c8d6') + '" stroke-width="' + (rad * 0.12).toFixed(2) + '"') + K.txt(0, z * 0.36, t, z, o.flat ? '#7a7f90' : INK);
    return o.flat ? '<g transform="translate(0 ' + (rad * 0.42).toFixed(2) + ') scale(1.120 .58)">' + s + '</g>' + D.path('M' + (rad * 0.7).toFixed(2) + ' ' + (rad * 0.2).toFixed(2) + 'l2.400 -1.600m-1.800 3l3 -.3', 'none', 'stroke="#ffffff" stroke-width=".7"') : s;
  };
  // the race car. It gets one piece for every hub. Its axles lie on y; cx is the middle. o: n (hubs), c (paint), who, mood, fire, wheels [svg], open (show a free hub)
  var PW = 12.4, hubAt = function (cx, n, i) { return cx - (n * PW) / 2 - 1.5 + (i + 0.5) * PW; };
  var racer = function (cx, y, o) {
    var n = Math.max(1, o.n), c = o.c, g = P.grad([P.light(c, 0.35), c, P.dark(c, 0.2)]), g2 = P.grad([P.light(c, 0.6), P.light(c, 0.25), c]), x0 = cx - (n * PW) / 2 - 1.5, x1 = x0 + n * PW, s = g.def + g2.def, i, seat = x1 - 6;
    s += D.rect(x0 - 8, y - 13.4, 2.2, 8, P.dark(c, 0.35), 0.6) + D.rect(x0 - 10.6, y - 14.8, 8.6, 2.6, GOLD, 1.1) + D.path('M' + (x0 - 5) + ' ' + (y - 8) + 'h7v8h-8q-1.500 -5 1 -8z', g.url) + D.rect(x0 - 8.6, y - 3.6, 4.6, 2.2, '#9aa0b3', 0.8);
    if (o.fire) s += '<g class="k-glow"><path d="M' + (x0 - 8.4) + ' ' + (y - 4.2) + 'l-9 1.700 9 1.700z" fill="#ff8f2b"/><path d="M' + (x0 - 8.4) + ' ' + (y - 3.6) + 'l-5 1.100 5 1.100z" fill="#fff3b0"/></g>';
    s += D.path('M' + (x1 - 1) + ' ' + (y - 8.4) + 'q9 .6 14.500 6.400 .8 1.800 -1 2H' + (x1 - 1) + 'z', g.url) + D.rect(x1 + 6, y - 0.6, 9.6, 1.6, GOLD, 0.8);
    for (i = 0; i < n; i++) s += D.rect(x0 + i * PW, y - 8.8, PW - 0.5, 8.8, i % 2 ? g2.url : g.url, 1.6) + D.rect(x0 + i * PW + 0.8, y - 7.9, PW - 2.1, 1.1, '#ffffff', 0.5, 'opacity=".5"') + D.rect(x0 + (i + 1) * PW - 0.9, y - 7.6, 0.9, 6.4, P.dark(c, 0.45), 0.4);
    // the driver sits up front and has a scarf
    s += D.path('M' + (seat - 5) + ' ' + (y - 8.6) + 'q.4 -3 5 -3t5.400 3z', '#2b2935') + D.path('M' + (seat - 1) + ' ' + (y - 10.4) + 'q-5 -1.600 -9.500 .8l1.200 1.600 -1 1.400q4.600 -1.800 8.600 -1z', GOLD, 'class="' + (o.fire ? 'k-shake' : '') + '"') + D.pic(o.who, seat, y - 14.2, 9.4) + D.path('M' + (seat + 3.4) + ' ' + (y - 8.8) + 'l2.600 -4.400', 'none', 'stroke="#d8f3ff" stroke-width="1.100" opacity=".9"');
    for (i = 0; i < n; i++) { var hx = hubAt(cx, n, i), w = o.wheels && o.wheels[i]; s += D.circ(hx, y, 2.5, '#4b5063') + D.circ(hx, y, 1, '#c3c8d6'); if (w) s += '<g transform="translate(' + hx.toFixed(2) + ' ' + y.toFixed(2) + ')">' + w + '</g>'; else if (o.open && i === n - 1) s += D.circ(hx, y, 5.2, 'rgba(255,255,255,.18)', 'stroke="#ffffff" stroke-width=".9" stroke-dasharray="1.800 1.400" class="k-glow"'); }
    return s;
  };
  var knob = function (x, y, way, on) { var a = way === 'h' ? 'M-1 -1.300l-1.500 1.300 1.500 1.300M1 -1.300l1.500 1.300 -1.500 1.300' : 'M-1.300 -1l1.300 -1.500 1.300 1.500M-1.300 1l1.300 1.500 1.300 -1.500'; return P.at(x, y, 1, '<g class="' + (on ? 'k-glow' : '') + '">' + D.circ(0, 0.6, 4.4, 'rgba(20,15,40,.35)') + D.circ(0, 0, 4.4, GOLD, 'stroke="' + INK + '" stroke-width=".8"') + D.path(a, 'none', 'stroke="' + INK + '" stroke-width="1.050"') + '</g>'); };
  var ease = function (k) { return k * k * (3 - 2 * k); }, roll = function (X, ms, step, then) { if (fx.calm || !X.stage.el) { step(1); if (then) then(); return; } var t0 = 0, el = X.stage.el; (function go(t) { if (!el.isConnected) return; if (!t0 && t) t0 = t; var k = t0 ? Math.min(1, (t - t0) / ms) : 0; if (step(k) === false) return; if (k < 1) root.requestAnimationFrame(go); else if (then) then(); })(0); };
  var levelAt = function (r, v) { return [9 + (v - r.min) / (r.max - r.min) * 82, 99]; }, JX = 91.5, jackAt = function (k) { return [JX, k ? 88.4 : 80]; };

  S.shell.add('pitstop', function (spec) {
    return K.build('pitstop', spec, {
      picks: ['🐶', '🐸', '🐱', '🦖', '🐼', '🤖'], pickKey: 'drivers', pickLabel: 'This one drives', lines: ['Who drives your car today?', 'Wake up the engine! Tap 3 times.'], intro: 'Pick your driver. Then wake up the engine!',
      host: '🧑‍🔧', hostLabel: 'The crew chief', emoji: '🏎️', done: 'You win the race!', last: 'Last stop, all by yourself!', height: H, pickY: 108, askSize: 4.3, cheerAt: [50, 40],
      read: function (o, name) {
        var num = function (v) { return typeof v === 'number' && isFinite(v); }, first = (spec.rounds || [])[0] || {}, t, min, max, step, n, on, tr = o.trap || {}, r;
        if (name === 'round 1' && first !== o && first.fuel == null && o.fuel != null && tr.fuel == null) { o.fuel = null; o.ask = str(o.ask).split('\n')[0]; }   // the example that opens a tires-only round is tires only too
        t = o.tank || {}; min = t.min == null ? 0 : t.min; max = t.max == null ? 30 : t.max; step = t.step || 1;
        if (o.ask == null) fail('pitstop', name + ' needs an `ask` that states the job, or both jobs');
        if (!Array.isArray(o.tires) || o.tires.length < 4 || o.tires.length > 6 || !o.tires.every(num) || o.tires.some(function (v, i) { return o.tires.indexOf(v) !== i; })) fail('pitstop', name + ' needs 4 to 6 different numbers in `tires`');
        if (!Array.isArray(o.fit) || !o.fit.length || o.fit.length === o.tires.length || !o.fit.every(function (v) { return o.tires.indexOf(v) >= 0; })) fail('pitstop', name + ' needs a `fit` list that is some, not all, of the tires');
        n = (max - min) / step; on = function (v) { var k = (v - min) / step; return num(v) && Math.abs(k - Math.round(k)) < 1e-9 && k >= 1 && k <= n; };
        if (o.fuel != null && (!num(min) || !num(max) || Math.abs(n - Math.round(n)) > 1e-9 || n < 5 || n > 40 || !on(o.fuel))) fail('pitstop', name + ' needs `fuel` on a `tank` scale of 5 to 40 steps, above its start');
        if (tr.fit != null) { if (!Array.isArray(tr.fit) || !tr.fit.length || !tr.fit.every(function (v) { return o.tires.indexOf(v) >= 0; }) || same(tr.fit, o.fit)) fail('pitstop', name + ' has a `trap.fit` that is not a different set of the tires'); }
        else if (o.fuel == null || !on(tr.fuel) || tr.fuel === o.fuel) fail('pitstop', name + ' needs a `trap`: { fit: [...] } or { fuel: n }');
        r = { tires: o.tires, fit: o.fit, fuel: o.fuel == null ? null : o.fuel, min: min, max: max, step: step, n: Math.round(n), unit: o.unit != null ? str(o.unit) : ' L', jobs: str(o.ask).split('\n'), by: num(o.by) && o.by > 1 ? o.by : 0, tell: o.tell || null, trapFit: tr.fit || o.fit, trapFuel: tr.fit ? (o.fuel == null ? null : o.fuel) : tr.fuel, top: Math.max.apply(null, o.tires.concat([1])) }; return r;
      },
      like: function () { return 'stop'; },
      data: function (G) { return { on: [], down: 0, fuel: G.r.min }; },
      say: function (G) { return G.r.fuel == null ? 'Roll every tire that fits onto the car.' : 'Roll the right tires onto the car. Then drop it and fill it up.'; },
      ask: function (G) { return G.r.jobs.join('\n'); }, action: function () { return 'Go go go!'; },
      how: function (G) { var r = G.r, n = r.fit.length, l = [r.by ? 'Count by ' + r.by + 's: ' + [1, 2, 3].map(function (k) { return k * r.by; }).join(', ') + '... Roll those tires on.' : 'Roll on every tire that fits.']; return r.fuel == null ? l : l.concat([{ at: n, say: 'Pull the jack. The car drops.' }, { at: n + 1, say: 'Now fill it up to the right number.' }]); },
      lesson: function (G) { var r = G.r, n = r.fit.length, t = r.tell || [r.jobs[0], r.jobs[1] || '', 'Those are all of them.'], l = [{ at: 0, say: t[0] }]; if (r.fuel != null) l.push({ at: n + 1, say: t[1] }, { at: n + 2, say: t[2] }); else l.push({ at: n, say: t[2] }); return l.filter(function (q) { return q.say; }); },
      win: function (G) { return 'Great stop! ' + list(G.r.fit) + ' all fit.'; }, why: 'One of the tires or the fuel is off. Read the call again.',
      steps: function (G, slip) { var r = G.r, out = (slip ? r.trapFit : r.fit).map(function (v) { return { drag: 'tire' + r.tires.indexOf(v), to: 'car' }; }); if (r.fuel != null) out.push({ drag: 'jack', toXY: jackAt(1) }, { drag: 'pump', toXY: levelAt(r, slip ? r.trapFuel : r.fuel) }); return out; },
      check: function (r, d) { return same(d.on, r.fit) && (r.fuel == null || (d.down === 1 && d.fuel === r.fuel)); }, trap: function (r, d) { return same(d.on, r.trapFit) && (r.fuel == null || d.fuel === r.trapFuel); },
      ready: function (r, d) { return d.on.length > 0 && (r.fuel == null || (d.down === 1 && d.fuel !== r.min)); },
      scene: function (X) { return scene(X); }
    });
  });

  var scene = function (X) {
    var r = X.r, st = X.stage, d = X.d, M = X.memo, V = K.view(X, 0, 23, 100, H - 22, 4, true), run = 0, taps = 0, show = null, flat = [], items = [], cheer = false, honks = 0, live = function () { return X.started() && !X.won() && !st.locked && !show; };
    var paintOf = function () { return PAINT[M.kind % PAINT.length]; }, help = function () { return X.teach >= 2 || X.help || X.won(); }, full = r.jobs.join('\n'), total = X.total, tt = r.tires.length, slots = function () { return Math.min(6, d.on.length + (d.down || show || d.on.length >= tt ? 0 : 1)); }, axle = function () { return d.down || (show && show.drop) ? ROAD - 6 : ROAD - 10.5; }, rackX = function (i) { return 50 + (i - (tt - 1) / 2) * (tt > 5 ? 15.6 : 17); };
    M.place = M.place || total + 1;
    X.play({ html: '<div style="width:100%;height:100%"></div>', w: 84, h: 34, x: 50, y: 74, label: 'Your race car', hand: [58, 84], onTap: function (n) { taps = n; sound(n < 3 ? 'chop' : 'toot'); fx.boom(st, 'smoke', 20, 78, { n: 6 + n * 5 }); fx.shake(st, 0.4 * n); fx.note(st, 50, 52, ['Put put...', 'Put put put...', 'VROOM!'][n - 1], n < 3 ? '#ffffff' : GOLD); } });
    var touched = function () { X.wave += 1; run += 1; X.say(full); };

    /* ---- job one: tires that roll */
    st.zone({ id: 'car', x: 2, y: 56, w: 96, h: 31, z: 5, look: 'ghost', layout: 'free', showLabel: false, label: 'Your car', accepts: function (sp) { return sp.kind === 'tire' && live() && !d.down; }, onDrop: function (sp) { if (sp.fresh !== true) { sp.fresh = true; sound('chop'); X.sk.after(90, function () { sound('tick'); }); fx.boom(st, 'spark', sp.x, axle(), { n: 14, colors: [GOLD, '#ffffff'] }); } } });
    r.tires.forEach(function (v, i) {
      var sp = X.g(st.sprite({ id: 'tire' + i, html: '', w: 14, h: 14, x: rackX(i), y: 105, z: 14, drag: true, kind: 'tire', value: v, label: 'Tire ' + nice(v) })), x0 = 0; items.push(sp);
      sp.el.addEventListener('pointerdown', function () { x0 = sp.x; }); sp.el.addEventListener('pointermove', function () { if (sp.el.classList.contains('sk-held')) sp.turn(Math.round((sp.x - x0) * 9)); }); ['pointerup', 'pointercancel'].forEach(function (t) { sp.el.addEventListener(t, function () { sp.turn(0); }); });
    });
    var lay = function () { // where every tire is: on a hub of the car, or in the rack
      var on = st.zones.car.sprites, n = slots(), hide = !!show || X.won(); items.forEach(function (sp) {
        var k = on.indexOf(sp), big = k < 0, f = flat.indexOf(sp.value) >= 0, key = (big ? 'r' : 'c') + (f ? 'f' : ''); if (sp.key !== key) { sp.key = key; var w = big ? 14 : 12.4; sp.set({ html: '<svg viewBox="-6.700 -6.700 13.400 13.400" style="width:100%;height:100%;overflow:visible">' + (big ? D.oval(0, 6.5, 5, 0.8, 'rgba(20,15,40,.3)') : '') + '<g ' + (big ? '' : 'transform="scale(' + (13.4 / 12.4).toFixed(3) + ')"') + '>' + tire(sp.value, sizeOf(sp.value, r.top), { flat: f, on: !big }) + '</g></svg>', w: w, h: w }); }
        if (big) sp.fresh = false; if (X.started()) { if (hide || (big && d.down)) sp.hide(); else sp.show(); } sp.lock(!!d.down); if (!big && !sp.el.classList.contains('sk-held')) sp.moveTo(hubAt(50, n, k), axle()); });
    };
    var sync = function () { if (X.won() || !X.started()) return; var now = st.zones.car.sprites.map(function (sp) { return sp.value; }); if (now.join() === d.on.join()) return; flat = flat.filter(function (v) { return now.indexOf(v) >= 0; }); if (now.length < d.on.length) sound('tick'); d.on = now; d.moved = now.length > 0; touched(); X.draw(); };
    st.on('change', sync);

    /* ---- a thing the child pulls along: the jack (down or up) and the fuel */
    var pull = function (id, w, h, o) {
      var sp = X.g(st.sprite({ id: id, html: '<div class="lk-hot"></div>', w: w, h: h, x: 50, y: 100, z: 15, drag: true, kind: 'grip', label: o.label })), el = sp.el, on = false, slid = false, ok = function () { return live() && o.on(); };
      var go = function (n) { n = Math.max(0, Math.min(o.cap, n)); if (n === o.get()) return; var up = n > o.get(); touched(); o.set(n); d.moved = true; if (o.snd) o.snd(up); else sound(up ? 'pop' : 'tick'); X.draw(); st.changed(); };
      sp.lay = function () { if (o.on() && X.started() && !show && !X.won()) sp.show(); else sp.hide(); if (el.classList.contains('sk-held')) return; var p = o.at(o.get()); sp.setHome(p[0], p[1]); sp.moveTo(p[0], p[1], { jump: true }); };
      el.addEventListener('pointerdown', function () { on = ok(); slid = false; }); el.addEventListener('pointermove', function () { if (on && ok() && el.classList.contains('sk-held')) { slid = true; go(o.of(sp.x, sp.y)); } });
      el.addEventListener('pointerup', function () { if (on && !slid && ok()) { st._pick(null); go(o.flip ? 1 - o.get() : o.get() + 1); } on = false; sp.lay(); });
      el.addEventListener('keydown', function (e) { var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (k && ok()) { e.preventDefault(); go(o.get() + k); sp.lay(); } }); sp.go = go; return sp;
    };
    var jack = null, pump = null; if (r.fuel != null) {
      jack = pull('jack', 13, 10, { label: 'The jack. Pull it down to drop the car', flip: true, cap: 1, on: function () { return d.on.length > 0; }, get: function () { return d.down; }, set: function (n) { d.down = n; if (n) { fx.shake(st, 1); fx.boom(st, 'dust', 50, ROAD, { n: 22 }); } }, at: jackAt, of: function (x, y) { return y > 84.2 ? 1 : 0; }, snd: function (up) { sound(up ? 'chop' : 'tick'); } });
      pump = pull('pump', 12, 13, { label: 'The fuel. Pull it to the right number', cap: r.n, on: function () { return d.down === 1; }, get: function () { return Math.round((d.fuel - r.min) / r.step); }, set: function (n) { d.fuel = nice(r.min + n * r.step); }, at: function (n) { return levelAt(r, r.min + n * r.step); }, of: function (x) { return Math.round((x - 9) / 82 * r.n); } });
      K.touch(st, { x: 5, y: 101, w: 90, h: 14, z: 9, on: function () { return live() && d.down === 1; }, value: function () { return Math.round((d.fuel - r.min) / r.step); }, want: function (x) { return Math.max(0, Math.min(r.n, Math.round((x - 9) / 82 * r.n))); }, set: function (v) { pump.go(v); } });
    }

    /* ---- pictures */
    var stand = function (up) { var s = D.path('M4 33.600h92l-4 3.400H8z', '#3f6fb5') + D.rect(8, 37, 84, 15, '#dfe9f7') + D.rect(8, 42, 84, 0.8, '#b7c8e2') + D.rect(8, 47, 84, 0.8, '#b7c8e2'), i; for (i = 0; i < 4; i++) s += D.rect(9 + i * 27, 36.6, 1, 15, '#8fa8cf'); return s + P.crowd(10, 41, 80, 14, up, 9) + P.crowd(12, 46, 76, 13, up, 31) + P.crowd(10, 50.6, 80, 14, up, 77); };
    var RIVALS = ['🚜', '🚌', '🛵', '🚕', '🚛', '🚐'], spot = function (p) { return 88 - (p - 1) * 62 / total; };
    var race = function () { var s = D.rect(0, 24.6, 100, 8.6, '#565a6d') + D.rect(0, 24.6, 100, 0.7, '#ffffff', 0, 'opacity=".8"') + D.rect(0, 32.6, 100, 0.7, '#ffffff', 0, 'opacity=".8"') + D.path('M0 29h100', 'none', 'stroke="#ffffff" stroke-width=".5" stroke-dasharray="3 2.400" opacity=".5"'), p, me = show && show.place ? M.place + show.place : M.place, k = 0, i; for (i = 0; i < 8; i++) s += D.rect(95.4 + (i % 2) * 2, 25.3 + Math.floor(i / 2) * 1.85, 2, 1.85, (i + Math.floor(i / 2)) % 2 ? '#ffffff' : INK); for (p = 1; p <= total + 1; p++) if (p !== M.place) { s += '<g transform="translate(' + (2 * spot(p)).toFixed(1) + ' 0) scale(-1 1)">' + D.pic(RIVALS[k % 6], spot(p), 28.4, 6) + '</g>'; k += 1; } var x = spot(me); s += P.car(x, 32, 0.62, paintOf()) + D.pic(X.pick(), x, 26.2, 5.4) + D.rect(2, 25.4, 17, 6.6, GOLD, 3.2, 'stroke="' + INK + '" stroke-width=".5"') + K.txt(10.5, 30.2, nth(M.place), 4.4, INK); return s; };
    // flags that count: all of them with full help, only the first two in round 2, and again after a miss
    var flags = function () { if (!r.by || !(X.teach >= 1 || X.help || X.won())) return ''; var top = Math.max(r.top, r.fuel || 0), n = Math.min(7, Math.floor(top / r.by)), i, s = D.path('M6 37q44 5 88 0', 'none', 'stroke="#ffffff" stroke-width=".6"'); for (i = 0; i < n; i++) { var x = 50 + (i - (n - 1) / 2) * 12.4, y = 37.4 + 2.3 * Math.sin(Math.PI * x / 100), see = help() || i < 2; s += D.path('M' + (x - 5) + ' ' + y + 'h10v7.400l-5 2.600 -5 -2.600z', see ? (i % 2 ? CREAM : GOLD) : '#eceff5', 'stroke="' + INK + '" stroke-width=".4"') + K.txt(x, y + 6.4, see ? (i + 1) * r.by : '?', 4.8, see ? INK : '#8a8f9c'); } return s; };
    var wheels = function (spin) { return d.on.map(function (v) { var f = show && show.flat && show.flat.indexOf(v) >= 0; return '<g ' + (spin && !f ? 'transform="rotate(' + Math.round(spin) + ')"' : '') + '>' + tire(v, sizeOf(v, r.top), { flat: f, on: true }) + '</g>'; }); };
    // under every tire: how many sixes are in it
    var plates = function (cx) { var n = d.on.length, s = ''; d.on.forEach(function (v, i) { if (show.upto != null && i > show.upto) return; var x = hubAt(cx, n, i), ok = r.fit.indexOf(v) >= 0, t = !r.by ? (ok ? 'ok' : '') : ok ? v / r.by + '×' + r.by : v < r.by ? 'only ' + v : Math.floor(v / r.by) + '×' + r.by + '+' + v % r.by, w = PW - 0.9; s += D.rect(x - w / 2, 87.2, w, 6.6, INK, 1.6, 'opacity=".35"') + D.rect(x - w / 2, 86.6, w, 6.6, ok ? '#e2ffd9' : '#ffd8cf', 1.6, 'stroke="' + (ok ? '#2f9e57' : RED) + '" stroke-width=".7"') + (t === 'ok' || t === '' ? D.path(ok ? 'M' + (x - 2) + ' 90l1.500 1.600 2.800 -3.400' : 'M' + (x - 1.8) + ' 88.200l3.600 3.600m0 -3.600l-3.600 3.600', 'none', 'stroke="' + (ok ? '#2f9e57' : RED) + '" stroke-width="1.200"') : K.txt(x, 91.4, t, Math.min(4, 19 / t.length), ok ? '#1d6b3a' : '#a52a1c')); }); return s; };
    var rack = function () { var g = P.grad(['#8c93a8', '#5f667c']); return g.def + D.rect(4, 97, 2.6, 21, g.url, 0.8) + D.rect(93.4, 97, 2.6, 21, g.url, 0.8) + D.rect(2.6, 111.6, 94.8, 3, '#c98a52', 1) + D.rect(2.6, 111.6, 94.8, 0.9, '#efc08c', 0.4) + D.rect(4, 99, 92, 1.4, '#7a8197', 0.6, 'opacity=".6"'); };
    var tank = function () {
      var a = levelAt(r, d.fuel), s = '', i, x, ev = r.n <= 12 ? 1 : Math.round(r.n / 6), px = function (v) { return levelAt(r, v)[0]; }, f = P.grad(['#ff9ecf', '#f0569b', '#b92d72']);
      s += f.def + D.rect(2.6, 102.4, 94.8, 9.4, 'rgba(20,15,40,.35)', 4.7) + D.rect(3, 101.4, 94, 9.2, 'rgba(235,246,255,.92)', 4.6, 'stroke="#ffffff" stroke-width=".9"') + (d.fuel > r.min ? D.rect(4, 102.4, a[0] - 4, 7.2, f.url, 3.6) + D.circ(a[0] - 3, 104.4, 0.8, '#ffffff', 'opacity=".7"') + D.circ(a[0] - 6, 107, 0.5, '#ffffff', 'opacity=".7"') : '');
      for (i = 0; i <= r.n; i++) { x = px(r.min + i * r.step); s += D.line(x, 108, x, i % ev ? 109.2 : 110.6, INK, i % ev ? 0.3 : 0.6); if (i % ev === 0) s += D.text(x, 117.6, nice(r.min + i * r.step), 4.6, INK, 'middle', '#ffffff'); }
      if (r.by && r.min === 0 && (X.teach >= 1 || X.help || X.won())) for (i = r.by; i <= d.fuel + 1e-9; i += r.by) { var q0 = px(i - r.by), q1 = px(i); s += D.path('M' + q0.toFixed(2) + ' 102.200Q' + ((q0 + q1) / 2).toFixed(2) + ' 96 ' + q1.toFixed(2) + ' 102.200', 'none', 'stroke="#ffffff" stroke-width=".9"'); }
      return s + D.line(a[0], 99, a[0], 110, INK, 0.9) + (X.won() || show ? '' : D.pic('⛽', a[0], 98.4, 10) + D.rect(a[0] + (a[0] > 74 ? -20 : 6.4), 93, 13.8, 7, INK, 2) + K.txt(a[0] + (a[0] > 74 ? -13.1 : 13.3), 98, nice(d.fuel) + r.unit, 4.6, '#ffffff'));
    };
    var paint = function () {
      var s = stand(cheer) + race() + flags(), c = paintOf(), y = axle(), cx = 50 + (show ? show.dx || 0 : 0), won = X.won();
      if (!X.started()) { var j = taps && taps < 3 ? 1 : 0; V.set(s + D.oval(50, 91, 40, 2.6, 'rgba(20,15,40,.35)') + P.at(50, 84, 1.55, '<g class="' + (j ? 'k-shake' : 'k-bob') + '" data-n="' + taps + '">' + racer(0, 0, { n: 2, c: c, who: X.pick(), fire: taps > 1, wheels: [tire(6, 6, {}).replace(/<text.*?<\/text>/, ''), tire(6, 6, {}).replace(/<text.*?<\/text>/, '')] }) + '</g>')); return; }
      s += D.rect(0, ROAD + 0.4, 100, 0.8, 'rgba(255,255,255,.5)'); if (!show && !won && !d.down) s += D.rect(4, 57.6, 92, 25, 'none', 3, 'stroke="#ffe066" stroke-width=".8" stroke-dasharray="4 2.400" opacity=".8"');
      if (!d.down && !(show && show.drop) && !won) s += D.path('M44 84l6 -5 6 5M44 79l6 5 6 -5', 'none', 'stroke="' + RED + '" stroke-width="1.500"') + D.rect(42, 83.4, 16, 1.8, INK, 0.8) + D.rect(43, 77.6, 14, 1.6, INK, 0.8);
      if (cx < 170) s += D.oval(cx, ROAD + 0.6, d.on.length * 6.4 + 14, 1.5, 'rgba(20,15,40,.32)') + racer(cx, y + (show ? show.bump || 0 : 0), { n: Math.max(1, show || won ? d.on.length : slots()), c: c, who: X.pick(), fire: !!(show && show.fire), open: !show && !d.down && d.on.length < tt, wheels: show || won ? wheels(show ? show.spin : 0) : null }); if (show && show.plates) s += plates(cx);
      if (won && show && show.board) {
        s += D.path('M0 82h100M0 87.600h100', 'none', 'stroke="#2b2935" stroke-width="2.200" stroke-dasharray="26 1.600" opacity=".45"') + P.ribbon(50, 66, 52, 'Up to ' + nth(M.place) + ' place!', RED, 5); var W = Math.min(19, 92 / d.on.length); if (r.by) sorted(d.on).forEach(function (v, i, l) { var x = 50 + (i - (l.length - 1) / 2) * W; s += '<g class="k-pop" style="animation-delay:' + i * 0.12 + 's">' + D.rect(x - 0.8, 96, 1.6, 12, '#7a4a2a', 0.5) + D.rect(x - W / 2 + 0.7, 80.6, W - 1.4, 17.6, 'rgba(20,15,40,.35)', 2) + D.rect(x - W / 2 + 0.7, 80, W - 1.4, 17.6, CREAM, 2, 'stroke="#2f9e57" stroke-width=".9"') + K.txt(x, 88.4, nice(v), 7, INK) + K.txt(x, 95, nice(v / r.by) + ' × ' + r.by, 4.6, '#1d6b3a') + '</g>'; });
      }
      if (won && show && show.cup) s += P.glow(50, 104, 26, '#fff0a8', 0.75) + D.rect(38, 112, 24, 7, '#c98a52', 1.4) + D.rect(38, 112, 24, 1.6, '#efc08c', 0.8) + K.txt(50, 118, '1st', 4.6, '#4a2408') + D.pic('🏆', 50, 102, 20, 'class="k-bob"'); if (!won || !show || (d.down && !show.board && !show.cup)) s += d.down ? tank() : (show ? '' : rack());
      if (jack && d.on.length && !show && !won) { var q = jackAt(d.down); s += D.rect(JX - 1.4, 77, 2.8, 14.4, '#3a3f52', 1.4) + D.rect(JX - 0.7, 78, 1.4, 12.4, '#7a8197', 0.7) + knob(q[0], q[1], 'v', !d.down) + (d.down ? '' : D.rect(JX - 19, 86.4, 25, 7, INK, 2.4) + K.txt(JX - 6.5, 91.4, 'drop it!', 4.8, GOLD)); } V.set(s);
    };
    var line = function () { return r.jobs[d.down && r.jobs[1] ? 1 : 0]; };

    return {
      begin: function () { sound('ding'); },
      draw: function () { if (X.started() && X.ask.text === full) X.ask.set(line()); lay(); if (jack) { jack.lay(); pump.lay(); } paint(); },
      point: function () {
        if (show || !(X.teach >= 2 || (X.teach >= 1 && !d.moved))) return null; if (!d.down) { var bad = d.on.filter(function (v) { return r.fit.indexOf(v) < 0; })[0], next = r.fit.filter(function (v) { return d.on.indexOf(v) < 0; })[0], i; if (bad != null) return [hubAt(50, slots(), d.on.indexOf(bad)) + 1, axle() + 2]; if (next != null) { i = r.tires.indexOf(next); return [rackX(i) + 1, 108]; } return jack ? [JX - 1, 83] : null; }
        var a = levelAt(r, d.fuel); return d.fuel === r.fuel ? null : [a[0], 101];
      },
      miss: function () {
        var my = ++run, bad = d.on.filter(function (v) { return r.fit.indexOf(v) < 0; }), out = r.fit.filter(function (v) { return d.on.indexOf(v) < 0; }), tiresOff = bad.length || out.length, low = r.fuel != null && d.fuel < r.fuel; show = { drop: true, dx: 0, spin: 0, plates: tiresOff && (bad.length || r.by), upto: -1, flat: [], fire: true };
        var end = function () { if (my !== run) return; show = null; if (tiresOff) { d.down = 0; flat = X.solo ? [] : bad; } X.say(full); X.draw(); st.changed(); };
        X.say('Go go go!'); sound('chop'); fx.boom(st, 'dust', 50, ROAD, { n: 16 }); X.draw();
        d.on.forEach(function (v, i) { X.sk.after(350 + i * 260, function () { if (my !== run || !show) return; show.upto = i; if (bad.indexOf(v) >= 0) { show.flat = show.flat.concat([v]); show.fire = false; sound('air'); fx.boom(st, 'smoke', hubAt(50, d.on.length, i), ROAD - 4, { n: 9, size: 0.7 }); show.bump = Math.min(2.4, (show.bump || 0) + 0.8); } else sound('tick'); X.draw(); }); });
        X.sk.after(500 + d.on.length * 260, function () {
          if (my !== run || !show) return; if (bad.length) { X.say('Psss! ' + (X.solo ? (bad.length > 1 ? bad.length + ' tires' : 'One tire') + ' went flat.' : list(bad) + ' went flat.' + (r.by ? ' Count by ' + r.by + 's!' : ''))); fx.shake(st, 1); X.draw(); X.sk.after(3600, end); return; }
          var far = tiresOff ? 7 : low ? 16 : 9; roll(X, 900, function (k) { if (my !== run || !show) return false; show.dx = far * ease(k); show.spin = far * ease(k) * 9; if (tiresOff) show.bump = Math.sin(k * 22) * 0.9; paint(); }, function () { if (my !== run || !show) return; show.fire = false; show.bump = 0; show.spin = 0; sound('toot'); fx.boom(st, 'smoke', 50 + far - 20, ROAD - 8, { n: 16 });
            X.say(tiresOff ? (X.solo ? 'Wobble! ' + (out.length > 1 ? out.length + ' tires are' : 'One tire is') + ' still in the rack.' : 'Wobble! ' + list(out) + (out.length > 1 ? ' belong' : ' belongs') + ' on the car too.') : low ? 'Put put... stop! It needs more fuel.' : 'Burp! Too full. Only bubbles come out.'); if (!tiresOff && !low) fx.boom(st, 'bubble', 50 + far, 66, { n: 20 }); X.draw(); X.sk.after(3300, end); }); });
      },
      win: function () {
        var my = ++run, end = X.index === total - 1, n = d.on.length, to = M.place - 1; show = { drop: true, dx: 0, spin: 0, plates: !!r.by, upto: -1, flat: [], fire: false }; X.say('All set? Three, two, one...'); fx.boom(st, 'dust', 50, ROAD, { n: 18 });
        d.on.forEach(function (v, i) { X.sk.after(200 + i * 200, function () { if (my !== run || !show) return; show.upto = i; sound('ding'); X.draw(); }); });
        X.sk.after(650 + n * 200, function () { if (my !== run || !show) return; show.fire = true; cheer = true; sound('toot'); fx.shake(st, 1.2); fx.boom(st, 'smoke', 50 - n * 6 - 10, ROAD - 4, { n: 30 }); X.say(end ? 'Go go go! You take the lead!' : 'Go go go! Up to ' + nth(to) + ' place!');
          roll(X, 1100, function (k) { if (my !== run || !show) return false; show.plates = false; show.dx = 150 * k * k * k - 5 * Math.sin(Math.PI * k); show.spin = show.dx * 9; show.place = -ease(k); paint(); }, function () {
            if (my !== run) return; M.place = to; show.place = 0; fx.boom(st, 'confetti', spot(to), 30, { n: 26 }); if (!end) { show.dx = 200; show.board = true; paint(); return; }
            roll(X, 1200, function (k) { if (my !== run || !show) return false; show.fire = k < 1; show.dx = -110 * (1 - ease(k)); show.spin = show.dx * 9; paint(); }, function () { if (my !== run) return; show.cup = true; show.spin = 0; fx.finale(X, [GOLD, RED, paintOf(), '#ffffff']); paint(); }); });
        });
      }
    };
  };
})();
