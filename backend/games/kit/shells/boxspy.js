/* Sidekick game shell: boxspy. Cardboard Spy, stealth past searchlights in a museum at night. It sits on core.js, look.js, pieces.js. See KIT.md, "Game shells".
   Agent Carton brings lost things back to the museum and hides under a cardboard box. The child makes the plan, presses Go and WATCHES him run it.
   Wherever the plan is off he stands in the light, freezes and pretends to be a lamp.
     kind 'floor'  spots: [[3, 5], [5, 3]]            drop box 1 on (3, 5), box 2 on (5, 3). The floor is a grid from 0 to 6. The orders are on a note.
     kind 'plan'   spots: [[2, 6], [5, 3]]            the hallway shows a hiding place at 6 m with a clock that says 2 s. Put a dot at (2, 6) on the graph.
     kind 'read'   spots: [[2, 6], [5, 3]]            the graph is drawn. Move the hiding place with the clock 2 s to 6 m.
   The slip: floor and plan with the two numbers swapped, read with the seconds taken for the meters. Every spot needs two different numbers.
   Round keys: kind, spots (1 to 3 pairs, for plan and read up to 8), thing (the lost thing), teach, ask, why, win, say, hint or hints, tag.
   Game keys:  title, emoji, premise, outro, hint or hints, tag, play (false: no warm-up), labels (six emoji for the box), night ('green', 'violet', 'blue'). */
(function () {
  'use strict';
  var S = (typeof window !== 'undefined' ? window : globalThis).Sidekick; if (!S || !S.shell) return;
  var K = S.shell.kit, D = K.D, P = K.P, fx = K.fx, fail = K.fail, sound = K.sound, INK = '#1f1a33', NIGHT = 'green', AX = '#ff8a3c', AY = '#3aa0f0';
  var HUES = { green: ['#0c2b33', '#14505a', '#1d7a7a', '#2f6f73', '#3d8583'], violet: ['#1c1440', '#38246e', '#5b3a9c', '#4a3d86', '#5a4b9c'], blue: ['#0b1c46', '#173a80', '#2a5cb8', '#2d4f94', '#3b62ab'] };
  var wrap = function (more, body) { return more ? '<g ' + more + '>' + body + '</g>' : body; };

  // the box: 10 wide, standing on x, y. o.eyes: somebody is in there; o.legs: he runs; o.n: a number; o.pic: a sticker
  var carton = function (x, y, s, o) {
    o = o || {}; var g = P.grad(['#e8b67c', '#cf9355', '#b0753b']), b = g.def + D.oval(0, 0.4, 6, 1.2, 'rgba(5,5,20,.35)');
    if (o.legs) b += '<path d="M-2 -1.600l' + (o.legs > 0 ? '-1.600 2.600M2 -1.600l2 2.200' : '1.600 2.600M2 -1.600l-1 2.400') + '" stroke="#6b52c9" stroke-width="1.500" stroke-linecap="round"/>';
    b += '<g transform="translate(0 ' + (o.legs ? -1.4 : 0) + ')"><path d="M-5 -7.600l-1.800 -2.200 6 -.4 .8 2.600zM5 -7.600l1.800 -2.200 -6 -.4 -.8 2.600z" fill="#f2cb98" stroke="#8a5a2b" stroke-width=".35"/><rect x="-5" y="-7.800" width="10" height="7.800" rx=".6" fill="' + g.url + '" stroke="#8a5a2b" stroke-width=".4"/><rect x="-.9" y="-7.800" width="1.800" height="' + (o.n ? 1.8 : 2.4) + '" fill="#fbe7c4" opacity=".85"/>';
    if (o.eyes) b += '<rect x="-3.700" y="-5.600" width="7.400" height="2.700" rx="1.200" fill="#1c1430"/><circle cx="-1.500" cy="-4.250" r="1" fill="#fff"/><circle cx="1.500" cy="-4.250" r="1" fill="#fff"/><circle cx="-1.250" cy="-4.200" r=".5" fill="#1c1430"/><circle cx="1.750" cy="-4.200" r=".5" fill="#1c1430"/>';
    if (o.n) b += D.circ(0, -3.1, 2.6, '#ffffff') + K.txt(0, -1.5, o.n, 4.4, INK); if (o.pic) b += D.pic(o.pic, o.eyes ? 2.9 : 3.4, o.eyes ? -1.4 : -6, 2.8);
    return P.at(x, y, s, b + '</g>');
  };
  // caught in the light: he is a lamp now. Obviously
  var lamp = function (x, y, s) { return P.at(x, y, s, P.glow(0, -9, 11, '#fff2a8', 0.95) + D.oval(0, 0.4, 4.6, 1, 'rgba(5,5,20,.35)') + '<path d="M-2.400 0h4.800l-.8 -1.400h-3.200z" fill="#6b52c9"/><rect x="-1.400" y="-6" width="2.800" height="4.800" rx="1.300" fill="#9b7bf0"/><path d="M-4.800 -5.600l1.800 -6.600h6l1.800 6.600z" fill="#ffe08a" stroke="#c9962f" stroke-width=".4"/><circle cx="-1.200" cy="-7.800" r=".8" fill="#1c1430"/><circle cx="1.200" cy="-7.800" r=".8" fill="#1c1430"/><path d="M-1 -6.300q1 -.6 2 0" stroke="#1c1430" stroke-width=".5" fill="none" stroke-linecap="round"/>'); };
  var face = function (m) {
    var yay = m === 'yay', oh = m === 'oh', e = function (x, r) { return '<circle cx="' + x + '" cy="53" r="' + r + '" fill="#fff"/><circle cx="' + (x + (oh ? 0 : 2.4)) + '" cy="' + (oh ? 53 : 54) + '" r="' + r * 0.5 + '" fill="#1c1430"/>'; };
    if (oh) return '<path d="M30 102h40l-6-18H36z" fill="#6b52c9"/><rect x="40" y="58" width="20" height="30" rx="9" fill="#9b7bf0"/><path d="M12 62l16-50h44l16 50z" fill="#ffe08a" stroke="#c9962f" stroke-width="3"/><circle cx="50" cy="40" r="26" fill="#fff6c9" opacity=".7"/>' + e(40, 7) + e(60, 7) + '<path d="M43 68q7-5 14 0" stroke="#1c1430" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return (yay ? '<path d="M28 40q-2-26 22-26t22 26z" fill="#9b7bf0"/><path d="M33 30h34v5q-1 7-8 7t-9-7q-1 7-9 7t-8-7z" fill="#1c1430"/><path d="M40 47q10 8 20 0" stroke="#1c1430" stroke-width="3" fill="none"/>' : '') + '<path d="M12 40L2 26l34-3 14 17zM88 40l10-14-34-3-14 17z" fill="#f2cb98" stroke="#8a5a2b" stroke-width="2"/><rect x="12" y="38" width="76" height="58" rx="5" fill="#d79c5e" stroke="#8a5a2b" stroke-width="2.500"/><rect x="43" y="38" width="14" height="14" fill="#fbe7c4" opacity=".8"/>'
      + (yay ? '<path d="M34 66q16 16 32 0" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<rect x="22" y="44" width="56" height="19" rx="9" fill="#1c1430"/>' + e(39, 7.4) + e(61, 7.4)) + '<g transform="rotate(-8 34 82)"><rect x="18" y="74" width="34" height="14" rx="2" fill="#fff"/><path d="M22 79h26M22 83h18" stroke="#e4572e" stroke-width="2.400"/></g>';
  };
  K.look('boxspy', { world: 'none|none|0||chip|-3', host: '📦', fx: 'whoosh', face: face, art: function (p) {
    var c = HUES[NIGHT], g = P.grad([c[0], c[1], c[0]]), T = p.T, t = p.top, s = g.def, i;
    s += '<rect width="100" height="' + T + '" fill="' + g.url + '"/>';
    // the front of the museum: arched windows, columns and one sleepy moon
    s += P.moon(50, t - 7, 4.6); [12, 31, 69, 88].forEach(function (x, k) { s += '<path d="M' + (x - 5) + ' ' + (t + 4) + 'v-14a5 5 0 0 1 10 0v14z" fill="' + c[2] + '" opacity=".5"/><path d="M' + (x - 3.8) + ' ' + (t + 4) + 'v-13.600a3.800 3.800 0 0 1 7.600 0v13.600z" fill="#ffe9a8" opacity="' + [0.16, 0.5, 0.3, 0.14][k] + '"/>'; });
    [21.5, 41, 59, 78.5].forEach(function (x) { s += D.rect(x - 1.6, t - 14, 3.2, 22, P.light(c[2], 0.25), 0.6, 'opacity=".75"') + D.rect(x - 2.6, t - 15.4, 5.2, 1.8, P.light(c[2], 0.4), 0.6, 'opacity=".8"'); });
    s += D.pic('🦖', 31, t + 0.6, 9, 'opacity=".8"') + D.pic('🏺', 69, t + 1, 7, 'opacity=".8"'); for (i = 0; i < 5; i++) s += D.rect(i * 21 - 2, t + 23, 20, T, 'rgba(255,255,255,.03)', 2);
    return s + D.rect(0, T - 25, 100, 25, 'rgba(4,8,24,.45)');
  } });

  S.shell.add('boxspy', function (spec) {
    NIGHT = HUES[spec.night] ? spec.night : 'green';
    var same = function (a, b) { return !!a && a[0] === b[0] && a[1] === b[1]; }, pt = function (p) { return '(' + p[0] + ', ' + p[1] + ')'; };
    var has = function (list, p) { return list.some(function (q) { return same(q, p); }); };
    var LOST = ['👑', '🦴', '🏺', '🧸', '💎'], NAMES = { '👑': 'the crown', '🦴': 'the dino bone', '🏺': 'the old vase', '🧸': 'the royal teddy', '💎': 'the big gem' }, HIDE = ['🪴', '🗿', '🖼️'];
    var good = function (r, d) { return r.kind === 'floor' ? r.spots.every(function (p, i) { return same(d.b[i], p); }) : r.kind === 'plan' ? r.spots.every(function (p) { return has(d.b.filter(Boolean), p); }) : r.spots.every(function (p, i) { return d.b[i] === p[1]; }); };
    // where he is at every second when he follows the dots
    var ride = function (dots, t) { var l = [[0, 0]].concat(dots.filter(Boolean).slice().sort(function (a, b) { return a[0] - b[0]; })), i; for (i = 1; i < l.length; i++) if (t <= l[i][0]) { var a = l[i - 1], b = l[i]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return l[l.length - 1][1]; };
    // the floor plan and the graph, in stage units
    var F = { x: 12.8, y: 94.6, c: 10.3, n: 6 }, G = { x: 17, y: 108.4, cx: 8.4, cy: 5.7, n: 8 }, H = { x: 14, c: 9.6, y: 47.4 };
    var at = function (r, p) { return r.kind === 'floor' ? [F.x + p[0] * F.c, F.y - p[1] * F.c] : [G.x + p[0] * G.cx, G.y - p[1] * G.cy]; }, hx = function (m) { return H.x + m * H.c; };
    return K.build('boxspy', spec, {
      picks: ['⭐', '🍕', '🐟', '🧦', '🍌', '❤️'], pickKey: 'labels', pickLabel: 'Put this sticker on the box', lines: ['Pick a sticker for the box!', 'Tap the box 3 times!'], intro: 'Pick a sticker for the box. Then tap it!',
      host: '📦', hostLabel: 'Agent Carton', emoji: '📦', done: 'The museum is whole again!', last: 'Last mission. No help this time!', askSize: 4.3, cheerAt: [50, 27], finale: 5200,
      read: function (o, name) {
        var bad = function (t) { fail('boxspy', name + ' ' + t); }, m = o.kind === 'floor' ? 6 : 8; if (['floor', 'plan', 'read'].indexOf(o.kind) < 0) bad('needs `kind`: floor, plan or read');
        if (!Array.isArray(o.spots) || !o.spots.length || o.spots.length > 3 || o.spots.some(function (p) { return !Array.isArray(p) || p.length !== 2 || p[0] === p[1] || Math.min(p[0], p[1]) < 0 || Math.max(p[0], p[1]) > m || p[0] % 1 || p[1] % 1; })) bad('needs 1 to 3 `spots`, each two different whole numbers up to ' + m);
        if (o.kind !== 'floor') { if (o.spots.some(function (p, i) { return p[0] < 1 || (i && p[0] <= o.spots[i - 1][0]); })) bad(': the seconds must go up, from 1'); if (o.kind === 'plan' && o.spots.every(function (p) { return has(o.spots, [p[1], p[0]]); })) bad(': the swapped spots must not be the same plan'); }
        return { kind: o.kind, spots: o.spots, thing: o.thing || '' };
      },
      data: function (G0) { return { b: G0.r.spots.map(function () { return null; }) }; },
      say: function (G0) { return { floor: 'Drag each box to its spot on the floor!', plan: 'Drag the dots onto the graph. That is his run!', read: 'Read the graph. Drag each hiding place to its meter!' }[G0.r.kind]; },
      ask: function (G0) { var r = G0.r, t = r.thing || LOST[G0.index % 5]; return 'Bring back ' + (NAMES[t] || 'the treasure') + '! ' + (r.kind === 'floor' ? 'Put the boxes where the note says.' : r.kind === 'plan' ? 'Hide in the right place at the right second.' : 'Where will he be when each clock rings?'); },
      how: function (G0) { return { floor: ['The note has two numbers for each box.', 'The first says how far across. The second says how far up.', 'Then press Go and watch him sneak!'], plan: ['Each hiding place shows a clock and a meter.', 'Go across to the seconds, then up to the meters.', 'Drop a dot there. The line is his run.'], read: ['Every dot tells a time and a place.', 'Across is the second. Up is the meter.', 'Drag each hiding place to that meter.'] }[r0(G0)]; },
      action: 'Go!',
      win: function (G0) { var r = G0.r, p = r.spots[0]; return r.kind === 'floor' ? pt(p) + ' is ' + p[0] + ' across and ' + p[1] + ' up. Perfect hiding!' : 'The dot ' + pt(p) + ' means: after ' + p[0] + (p[0] === 1 ? ' second' : ' seconds') + ' he is at ' + p[1] + ' meters.'; },
      why: function (G0) { return { floor: 'The first number goes across. The second goes up.', plan: 'Across is time. Up is how far he got.', read: 'Go to the second at the bottom. Then go up to the dot.' }[G0.r.kind]; },
      lesson: function (G0) { var r = G0.r, p = r.spots[0]; return r.kind === 'floor' ? ['Box 1 goes to ' + pt(p) + '. Start at the corner, 0.', 'First number: ' + p[0] + ' steps across. Second: ' + p[1] + ' steps up.', 'Always across first, then up.'] : r.kind === 'plan' ? ['The first clock says ' + p[0] + '. Go ' + p[0] + ' across.', 'That hiding place is at ' + p[1] + ' meters. Go ' + p[1] + ' up.', 'The dot ' + pt(p) + ' says: at second ' + p[0] + ', be at meter ' + p[1] + '.'] : ['The first dot is ' + p[0] + ' across. That is second ' + p[0] + '.', 'It is ' + p[1] + ' up. That is meter ' + p[1] + '.', 'So the clock ' + p[0] + ' goes to meter ' + p[1] + '.']; },
      steps: function (G0, slip) { var r = G0.r; return r.spots.map(function (p, i) { var q = slip ? [p[1], p[0]] : p; return { drag: 'box' + i, toXY: r.kind === 'read' ? [hx(slip ? p[0] : p[1]), H.y - 5] : at(r, q) }; }); },
      ready: function (r, d) { return d.b.every(function (v) { return v != null; }); },
      check: good, trap: function (r, d) { return r.kind === 'read' ? r.spots.every(function (p, i) { return d.b[i] === p[0]; }) : r.kind === 'floor' ? r.spots.every(function (p, i) { return same(d.b[i], [p[1], p[0]]); }) : r.spots.every(function (p) { return has(d.b.filter(Boolean), [p[1], p[0]]); }); },
      scene: function (X) {
        var r = X.r, st = X.stage, d = X.d, V = K.view(X, 0, 24, 100, 100, 3, true), O = K.view(X, 0, 24, 100, 100, 16, true), pokes = 0, run = 0, lit = 0, clock = -1, shown = 0, busted = null, thing = r.thing || LOST[X.index % 5], shelf = X.memo.shelf = X.memo.shelf || {}, help = function () { return X.teach >= 2 || X.help; }, some = function () { return X.teach >= 1 || X.help || X.won(); }, c = HUES[NIGHT], n = r.spots.length, floor = r.kind === 'floor';
        X.play({ html: '<div style="width:100%;height:100%"></div>', w: 44, h: 44, x: 50, y: 68, label: 'The cardboard box', hand: [60, 82], onTap: function (k) { pokes = k; sound('chop'); fx.boom(st, 'dust', 50, 90, { n: 12 }); fx.boom(st, 'star', 50, 60, { n: 5 * k }); } });
        // the pieces a child drags: numbered boxes, dots, or hiding places with a clock
        var PW = floor ? 11 : r.kind === 'plan' ? 10 : 12, PH = floor ? 11.4 : r.kind === 'plan' ? 10 : 13, home = function (i) { return floor ? [22 + i * 17, 112.6] : r.kind === 'plan' ? [90.6, 66 + i * 15] : [90.4, 63 + i * 16]; };
        var looks = function (i) { return floor ? carton(5.5, 10.8, 0.96, { n: i + 1 }) : r.kind === 'plan' ? P.glow(5, 5, 5, '#ffe27a', 0.8) + D.circ(5, 5, 3, '#ffcf3f', 'stroke="#ffffff" stroke-width=".9"') + D.circ(5, 5, 1, INK) : D.pic(HIDE[i], 6, 8.4, 9.6) + D.rect(1.2, -0.4, 9.6, 4.6, '#ffffff', 1.6, 'stroke="' + AX + '" stroke-width=".6"') + K.txt(6, 3.2, r.spots[i][0] + ' s', 3.6, INK); };
        var zone = r.kind === 'read' ? st.zone({ id: 'land', x: 8, y: 32, w: 88, h: 18, look: 'ghost', layout: 'free', showLabel: false, label: 'The hallway' }) : floor ? st.zone({ id: 'land', x: F.x - 5, y: F.y - 6 * F.c - 4, w: 6 * F.c + 10, h: 6 * F.c + 8, look: 'ghost', layout: 'free', showLabel: false, label: 'The museum floor' }) : st.zone({ id: 'land', x: G.x - 4, y: G.y - 8 * G.cy - 4, w: 8 * G.cx + 2, h: 8 * G.cy + 8, look: 'ghost', layout: 'free', showLabel: false, label: 'The graph' });
        var snap = function (x, y) { return r.kind === 'read' ? Math.max(0, Math.min(8, Math.round((x - H.x) / H.c))) : floor ? [Math.max(0, Math.min(6, Math.round((x - F.x) / F.c))), Math.max(0, Math.min(6, Math.round((F.y - y) / F.c)))] : [Math.max(0, Math.min(8, Math.round((x - G.x) / G.cx))), Math.max(0, Math.min(8, Math.round((G.y - y) / G.cy)))]; };
        var rest = function (i) { var v = d.b[i]; if (v == null) return home(i); if (r.kind === 'read') return [hx(v), H.y - 5.4]; var q = at(r, v); return floor ? [q[0], q[1] - 3.6] : q; };
        var stop = function () { run += 1; lit = 0; clock = -1; shown = 0; busted = null; spy.moveTo(spy0[0], spy0[1]); costume('box'); };
        var put = function (i, v) { d.b[i] = v; d.moved = true; X.wave += 1; stop(); X.say(X.askFor()); sound(v == null ? 'tick' : 'pop'); if (v != null) { var q = rest(i); fx.boom(st, 'dust', q[0], q[1] + 3, { n: 8 }); } X.draw(); };
        var piece = r.spots.map(function (p, i) { return X.g(st.sprite({ id: 'box' + i, html: '<svg viewBox="0 0 ' + PW + ' ' + PH + '" style="width:100%;height:100%;overflow:visible">' + looks(i) + '</svg>', w: PW, h: PH, x: home(i)[0], y: home(i)[1], z: 11, drag: true, kind: 'piece', label: floor ? 'Box ' + (i + 1) : r.kind === 'plan' ? 'Dot ' + (i + 1) : 'Hiding place, clock ' + r.spots[i][0] })); });
        zone.onDrop = function (sp) { var i = +sp.id.slice(3); put(i, snap(sp.x, sp.y)); };
        st.on('change', function () { if (!X.started() || X.won()) return; piece.forEach(function (sp, i) { if (!sp.zoneRef && d.b[i] != null) put(i, null); }); });
        // a tap on the floor or on the graph drops the next piece there
        K.touch(st, { x: zone.x, y: zone.y, w: zone.w, h: zone.h, z: 8, on: function () { return X.started() && !X.won(); }, tap: function (x, y) { for (var i = 0; i < n; i++) if (d.b[i] == null) { piece[i].place('land'); put(i, snap(x, y)); st.changed(); return null; } sound('no'); return null; } });
        var spy0 = floor ? [F.x, F.y - 4] : [hx(0), H.y - 5], spy = X.g(st.sprite({ id: 'spy', html: '', w: 11, h: 12, x: spy0[0], y: spy0[1], z: 14, label: 'Agent Carton' })), wear = '';
        var costume = function (k, dir) { var key = k + (dir || 0) + X.pick(); if (key === wear) return; wear = key; spy.set({ html: '<svg viewBox="0 0 11 12" style="width:100%;height:100%;overflow:visible">' + (k === 'lamp' ? lamp(5.5, 11.2, 0.9) : k === 'gone' ? '' : carton(5.5, 11.2, 0.86, { eyes: true, legs: k === 'run' ? dir || 1 : 0, pic: X.pick() })) + '</svg>', w: 11, h: 12 }); };
        // the run itself. floor: from spot to spot, the way the note says. plan and read: second by second, the way the dots say
        var go = function (ok, done) {
          run += 1; var me = run, later = function (ms, fn) { X.sk.after(ms, function () { if (me === run) { fn(); if (!X.won() || ok) redraw(); } }); }, dots = r.kind === 'plan' ? d.b : r.spots; busted = null;
          if (floor) {
            var t = 200, stopAt = n; r.spots.forEach(function (p, i) { if (!ok && stopAt === n && !same(d.b[i], p)) stopAt = i; });
            r.spots.forEach(function (p, i) { if (i > stopAt) return; var q = at(r, p); later(t, function () { lit = 0; costume('run', i % 2 ? -1 : 1); sound('tick'); spy.moveTo(q[0], q[1] - 4); }); later(t + 520, function () { shown = i + 1; lit = 1; sound(i === stopAt ? 'no' : 'toot'); costume(i === stopAt ? 'lamp' : 'box'); fx.boom(st, i === stopAt ? 'spark' : 'dust', q[0], q[1], { n: 14 }); if (i === stopAt) { busted = p; fx.shake(st, 1.3); done(p, i); } }); t += 1150; });
            if (ok) later(t, function () { lit = 0; costume('run', 1); spy.moveTo(F.x + 6 * F.c, F.y - 6 * F.c - 2); }); if (ok) later(t + 500, function () { done(); });
          } else {
            var end = 8, step = 430, s; for (s = 0; s <= end; s++) (function (k) {
              later(200 + k * step, function () {
                if (busted) return; clock = k; var m = ride(dots, k), was = ride(dots, Math.max(0, k - 1)), i = -1; spy.moveTo(hx(m), H.y - 5); costume(Math.abs(m - was) > 0.01 ? 'run' : 'box', m < was ? -1 : 1); sound('tick');
                r.spots.forEach(function (p, j) { if (p[0] === k) i = j; }); lit = i >= 0 ? 1 : 0; if (i < 0) return;
                var place = r.kind === 'plan' ? r.spots[i][1] : d.b[i], fine = Math.abs(m - place) < 0.01; costume(fine ? 'box' : 'lamp'); sound(fine ? 'toot' : 'no'); fx.boom(st, fine ? 'dust' : 'spark', hx(m), H.y, { n: 14 }); if (!fine) { busted = [k, m]; fx.shake(st, 1.3); done([k, m], i); }
              });
            })(s);
            if (ok) later(200 + (end + 1) * step, function () { lit = 0; costume('run', 1); spy.moveTo(94, H.y - 5); done(); });
          }
        };
        var beam = function (x, y, a, b, len, w, dur) { var id = 'bs' + X.index + Math.round(x), l = '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c0" stop-opacity=".55"/><stop offset="1" stop-color="#fff6c0" stop-opacity=".04"/></linearGradient>'; return '<defs>' + l + '</defs><g transform="translate(' + x + ' ' + y + ')"><g transform="rotate(' + (a + b) / 2 + ')">' + D.poly([[-1, 0], [1, 0], [w / 2, len], [-w / 2, len]], 'url(#' + id + ')') + (fx.calm ? '' : '<animateTransform attributeName="transform" type="rotate" values="' + a + ';' + b + ';' + a + '" dur="' + dur + 's" repeatCount="indefinite"/>') + '</g>' + D.circ(0, 0, 2, '#e8edf8') + D.circ(0, 0, 1.1, '#fff6c0') + '</g>'; };
        var things = function (x, y, w) { var s = '', i, k = 0; s += D.rect(x, y, w, 1.8, '#c98a52', 0.8); for (i = 0; i < X.total; i++) if (shelf[i]) { s += D.pic(shelf[i], x + 4.6 + k * 7.4, y - 3.4, 7); k += 1; } return s; };
        var redraw = function () {
          var s = '', o = '', i, j;
          if (!X.started()) {
            s += P.glow(50, 74, 40, '#fff6c0', 0.35) + beam(16, 27, -44, -8, 72, 26, 5) + beam(84, 27, 8, 44, 72, 26, 6.4) + carton(50, 94, 3 + pokes * 0.12, { eyes: pokes > 0, pic: X.step() ? X.pick() : '', legs: pokes > 1 ? (pokes % 2 ? 1 : -1) : 0 }); V.set(s); O.set(''); return;
          }
          if (floor) {
            var x0 = F.x, y0 = F.y, w = 6 * F.c; s += D.rect(x0 - 9, y0 - w - 5.6, w + 16, w + 13, '#0a1226', 2.6) + D.rect(x0 - 3, y0 - w - 3, w + 6, w + 6, c[3], 1);
            for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) if ((i + j) % 2) s += D.rect(x0 + i * F.c, y0 - (j + 1) * F.c, F.c, F.c, c[4]);
            s += D.pic('🗿', x0 + F.c * 1.5, y0 - F.c * 2.5, 6.4, 'opacity=".38"') + D.pic('🏺', x0 + F.c * 4.5, y0 - F.c * 4.5, 6, 'opacity=".38"') + D.pic('🦖', x0 + F.c * 3.5, y0 - F.c * 1.5, 7, 'opacity=".34"') + D.pic('🖼️', x0 + F.c * 0.5, y0 - F.c * 5.5, 6, 'opacity=".38"');
            for (i = 0; i <= 6; i++) s += D.line(x0 + i * F.c, y0, x0 + i * F.c, y0 - w, 'rgba(255,255,255,.3)', 0.3) + D.line(x0, y0 - i * F.c, x0 + w, y0 - i * F.c, 'rgba(255,255,255,.3)', 0.3) + K.txt(x0 + i * F.c, y0 + 5.8, i, 4.2, AX) + (i ? K.txt(x0 - 5.6, y0 - i * F.c + 1.5, i, 4.2, '#6cc0ff') : '');
            s += D.arrow(x0, y0, x0 + w + 4, y0, AX, 0.9) + D.arrow(x0, y0, x0, y0 - w - 4, '#6cc0ff', 0.9);
            s += D.pic(thing, x0 + w, y0 - w - 1, 8, X.won() ? 'class="k-bob"' : '');
            // the note with the orders
            s += D.rect(80, 28, 18.2, 12 + n * 13.4, '#fffdf0', 1.4, 'transform="rotate(1.600 88 45)"') + K.txt(88.6, 33.4, 'ORDERS', 3.4, '#c2281a');
            r.spots.forEach(function (p, k) { var y = 44.6 + k * 13.4, ok = X.won() || shown > k; s += D.circ(83, y - 6.6, 2.1, INK) + K.txt(83, y - 5.4, k + 1, 3.2, '#ffffff') + '<text x="88.800" y="' + (y + 0.4) + '" font-size="5" font-weight="700" text-anchor="middle" font-family="Fredoka,sans-serif" fill="' + INK + '">(<tspan fill="' + (some() ? '#d9601a' : INK) + '">' + p[0] + '</tspan>, <tspan fill="' + (some() ? '#1f7fd0' : INK) + '">' + p[1] + '</tspan>)</text>' + (ok && !(busted && k === shown - 1) ? D.path('M91.400 ' + (y - 6.6) + 'l1.400 1.600 2.800 -3.600', 'none', 'stroke="#1f8a55" stroke-width="1.300"') : ''); });
            s += K.txt(79.4, y0 + 5.6, 'across', 3.4, AX, 'start') + D.text(x0 + 4.6, y0 - w - 1.2, 'up', 3.6, '#bfe4ff', 'middle', '#0a1226');
            if (some() && !X.won()) d.b.forEach(function (v) { if (!v) return; var q = at(r, v); s += D.line(x0, y0, q[0], y0, AX, 1.6, 'opacity=".9"') + D.line(q[0], y0, q[0], q[1], '#6cc0ff', 1.6, 'opacity=".9"'); });
            // after a miss: the way to the spot he looked for
            if (busted) { var b = at(r, busted); s += D.line(x0, y0, b[0], y0, '#ffffff', 1.2, 'stroke-dasharray="1.800 1.600"') + D.line(b[0], y0, b[0], b[1], '#ffffff', 1.2, 'stroke-dasharray="1.800 1.600"') + D.circ(b[0], b[1], 5, 'none', 'stroke="#ffffff" stroke-width=".8" stroke-dasharray="1.600 1.200"'); }
            s += beam(x0 - 3, y0 - w - 3, -78, -14, 60, 18, 5.4) + beam(x0 + w + 3, y0 - w - 3, 14, 74, 60, 18, 7); s += things(70.5, 119, 27.6) + D.rect(11, 102.6, 56, 19.4, 'rgba(6,10,28,.5)', 2.4, 'stroke="rgba(255,255,255,.22)" stroke-width=".5"');
            if (lit) o += D.rect(x0 - 3, y0 - w - 3, w + 6, w + 6, '#fff6b0', 1, 'opacity=".34" class="k-glow"');
          } else {
            // the hallway, in meters
            s += D.rect(4, 26, 93, 28, '#0a1226', 2.4) + D.rect(5.4, 27.4, 90.2, 20, c[2], 1.4) + D.rect(5.4, H.y, 90.2, 5.6, P.dark(c[3], 0.3), 0.6); for (i = 0; i < 4; i++) s += D.rect(15 + i * 21, 29.2, 9, 7, P.light(c[2], 0.16), 0.8, 'stroke="#d9a441" stroke-width=".7"') + D.pic(['🦖', '🐟', '🌙', '👑'][i], 19.5 + i * 21, 32.6, 5, 'opacity=".75"');
            if (r.kind === 'read') d.b.forEach(function (v) { if (v != null) s += D.rect(hx(v) - 3.6, H.y + 1, 7.2, 5, '#ffcf3f', 1.4) + P.glow(hx(v), H.y - 5, 8, '#ffcf3f', 0.5); });
            for (i = 0; i <= 8; i++) s += D.line(hx(i), H.y, hx(i), H.y + 1.6, '#ffffff', 0.5) + K.txt(hx(i), H.y + 5, i, 3.6, r.kind === 'read' && d.b.indexOf(i) >= 0 ? INK : '#8fd0ff'); s += K.txt(7, H.y + 5, 'm', 3.6, '#8fd0ff', 'middle');
            s += beam(28, 27.4, -34, 24, 22, 12, 4.6) + beam(70, 27.4, -24, 34, 22, 12, 5.8);
            if (r.kind === 'plan') r.spots.forEach(function (p, k) { var x = hx(p[1]), up = 0; for (j = 0; j < k; j++) if (r.spots[j][1] === p[1]) up += 1; if (!up) s += D.pic(HIDE[k], x, H.y - 4.8, 10); s += D.rect(x - 4.8 + up * 9.8, 27.6, 9.4, 4.8, '#ffffff', 1.6, 'stroke="' + (clock === p[0] ? '#ffcf3f' : AX) + '" stroke-width=".7"') + K.txt(x + up * 9.8, 31.3, p[0] + ' s', 3.6, INK); });
            s += D.pic(thing, 94, 42, 6, X.won() ? 'class="k-bob"' : '');
            // the graph: seconds across, meters up
            var gx = G.x, gy = G.y, W2 = 8 * G.cx, H2 = 8 * G.cy; s += D.rect(4, 56, 92.6, 63, '#fffdf0', 2); for (i = 0; i <= 8; i++) s += D.line(gx + i * G.cx, gy, gx + i * G.cx, gy - H2, '#cfd6ea', 0.35) + D.line(gx, gy - i * G.cy, gx + W2, gy - i * G.cy, '#cfd6ea', 0.35) + K.txt(gx + i * G.cx, gy + 5, i, 3.8, '#d9601a') + (i ? K.txt(gx - 3.4, gy - i * G.cy + 1.4, i, 3.8, '#1f7fd0') : '');
            s += D.arrow(gx, gy, gx + W2 - 0.4, gy, AX, 0.9) + D.arrow(gx, gy, gx, gy - H2 - 2.6, AY, 0.9) + K.txt(gx + W2 / 2, gy + 9.2, 'seconds', 3.4, '#d9601a', 'middle') + '<g transform="translate(8.400 ' + (gy - H2 / 2) + ') rotate(-90)">' + K.txt(0, 0, 'meters', 3.4, '#1f7fd0') + '</g>';
            var dots = (r.kind === 'plan' ? d.b : r.spots).filter(Boolean), end = clock >= 0 ? clock : 8, d0 = '', k2; for (k2 = 0; k2 <= 16; k2++) { var tt = k2 / 2; d0 += (k2 ? 'L' : 'M') + (gx + tt * G.cx) + ' ' + (gy - ride(dots, tt) * G.cy); } if (dots.length) s += D.path(d0, 'none', 'stroke="#9b7bf0" stroke-width="1.500"' + (r.kind === 'plan' && d.b.some(function (v) { return v == null; }) ? ' stroke-dasharray="2 1.600"' : ''));
            if (r.kind === 'read') r.spots.forEach(function (p) { var q = at(r, p); if (help()) s += D.line(q[0], gy, q[0], q[1], AX, 0.9, 'stroke-dasharray="1.600 1.200"') + D.line(gx, q[1], q[0], q[1], AY, 0.9, 'stroke-dasharray="1.600 1.200"'); s += D.circ(q[0], q[1], 2.4, '#ffcf3f', 'stroke="' + INK + '" stroke-width=".7"'); });
            else if (some()) d.b.forEach(function (v) { if (!v) return; var q = at(r, v); s += D.line(q[0], gy, q[0], q[1], AX, 0.9, 'stroke-dasharray="1.600 1.200"') + D.line(gx, q[1], q[0], q[1], AY, 0.9, 'stroke-dasharray="1.600 1.200"'); });
            if (clock >= 0) s += D.line(gx + end * G.cx, gy, gx + end * G.cx, gy - H2, '#e4572e', 0.8) + D.rect(gx + end * G.cx - 5, gy - H2 - 4.4, 10, 5, '#e4572e', 1.4) + K.txt(gx + end * G.cx, gy - H2 - 0.7, end + ' s', 3.6, '#ffffff') + D.circ(gx + end * G.cx, gy - ride(dots, end) * G.cy, 1.8, '#e4572e');
            if (busted && r.kind === 'plan') { var want = r.spots.filter(function (p) { return p[0] === busted[0]; })[0], qq = at(r, want); s += D.circ(qq[0], qq[1], 4, 'none', 'stroke="#e4572e" stroke-width=".9" stroke-dasharray="1.600 1.200"'); }
            if (lit) o += D.rect(5.4, 27.4, 90.2, 20, '#fff6b0', 1.4, 'opacity=".3" class="k-glow"');
          }
          V.set(s); O.set(o);
        };
        costume('box');
        return {
          draw: function () { redraw(); piece.forEach(function (sp, i) { var q = rest(i); if (!sp.el.classList.contains('sk-held')) { sp.moveTo(q[0], q[1]); sp.el.style.zIndex = 11; } }); if (!run && X.started()) costume('box'); },
          begin: function () { wear = ''; costume('box'); },
          point: function () { var i, p; if (!(X.teach >= 2 || X.help || (X.teach >= 1 && !d.moved))) return null; for (i = 0; i < n; i++) if (r.kind === 'read' ? d.b[i] !== r.spots[i][1] : floor ? !same(d.b[i], r.spots[i]) : !has(d.b.filter(Boolean), r.spots[i])) { p = r.kind === 'plan' ? piece.filter(function (sp, k) { return !d.b[k] || !has(r.spots, d.b[k]); })[0] : piece[i]; return p ? [p.x + 3, p.y + 6] : null; } return null; },
          miss: function () {
            X.say('Off he goes. Shhh!'); go(false, function (p, i) { X.say(floor ? 'No box at ' + pt(p) + '! Quick, he plays a lamp.' : 'Lights on at second ' + p[0] + ', and no cover! He plays a lamp.'); redraw(); });
            X.later(9000, function () { stop(); X.say(X.askFor()); });
          },
          win: function () {
            shelf[X.index] = thing; X.say('Shhh! There he goes.'); go(true, function () {
              sound('yes'); fx.boom(st, 'confetti', 50, 60, { n: 60 }); fx.boom(st, 'star', floor ? F.x + 6 * F.c : 92, floor ? 34 : 42, { n: 24 }); fx.punch(st, 60, 46, 1.07);
              X.say(X.index === X.total - 1 ? 'Everything is back. Nobody saw a thing!' : ['He made it! Nobody looks twice at a box.', 'Safe! The guard dog said hello to a box.', 'Smooth! The lights saw only cardboard.', 'Home safe! That box deserves a medal.'][X.index % 4]); if (X.index === X.total - 1) fx.finale(X, ['#ffe27a', '#ffffff', '#9b7bf0', '#6cc0ff']);
            });
          }
        };
      }
    });
  });
  function r0(G0) { return G0.r.kind; }
})();
